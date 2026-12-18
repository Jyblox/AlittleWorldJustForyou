-- Atomic invitation redemption, per-account throttling, and revocation of
-- recipient access associated with a specific invitation.
-- Apply after 20261219000200_harden_rls_and_immutable_publications.sql.

alter table public.adventure_members
  add column if not exists invite_code_id uuid
    references public.adventure_invite_codes(id) on delete set null,
  add column if not exists access_revoked_at timestamptz;

create index if not exists adventure_members_invite_code_id_idx
  on public.adventure_members(invite_code_id);

create table if not exists private.invite_redemption_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  attempted_at timestamptz not null default now()
);

create index if not exists invite_redemption_attempts_user_time_idx
  on private.invite_redemption_attempts(user_id, attempted_at desc);

alter table private.invite_redemption_attempts enable row level security;

revoke all on table private.invite_redemption_attempts from public, anon, authenticated, service_role;

create or replace function private.is_adventure_member(p_adventure_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.adventure_members m
    where m.adventure_id = p_adventure_id
      and m.user_id = (select auth.uid())
      and m.access_revoked_at is null
  );
$$;

revoke all on function private.is_adventure_member(uuid) from public, anon;
grant execute on function private.is_adventure_member(uuid) to authenticated;

-- The Edge Function calls this only after validating the caller's JWT.
create or replace function public.consume_invite_attempt(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempts integer;
begin
  if p_user_id is null then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select count(*)::integer
    into v_attempts
    from private.invite_redemption_attempts
   where user_id = p_user_id
     and attempted_at > now() - interval '10 minutes';

  if v_attempts >= 8 then
    return false;
  end if;

  insert into private.invite_redemption_attempts(user_id)
  values (p_user_id);

  return true;
end;
$$;

revoke all on function public.consume_invite_attempt(uuid) from public, anon, authenticated;
grant execute on function public.consume_invite_attempt(uuid) to service_role;

-- The row lock serializes concurrent attempts to redeem the same invitation.
-- Existing active members can restore a session without consuming another use.
create or replace function public.redeem_adventure_invite(
  p_code_hash text,
  p_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.adventure_invite_codes%rowtype;
  v_adventure public.adventures%rowtype;
  v_member public.adventure_members%rowtype;
begin
  if p_user_id is null or p_code_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select *
    into v_invite
    from public.adventure_invite_codes
   where code_hash = p_code_hash
   for update;

  if not found
     or v_invite.revoked_at is not null
     or (v_invite.expires_at is not null and v_invite.expires_at <= now()) then
    return null;
  end if;

  select *
    into v_adventure
    from public.adventures
   where id = v_invite.adventure_id
     and status = 'published';

  if not found then
    return null;
  end if;

  select *
    into v_member
    from public.adventure_members
   where adventure_id = v_invite.adventure_id
     and user_id = p_user_id;

  if found then
    if v_member.access_revoked_at is not null
       or v_member.invite_code_id is distinct from v_invite.id then
      return null;
    end if;

    return jsonb_build_object(
      'adventure_id', v_adventure.id,
      'title', v_adventure.title,
      'content', v_adventure.content,
      'code_prefix', v_invite.code_prefix
    );
  end if;

  if v_invite.uses_count >= v_invite.max_uses then
    return null;
  end if;

  insert into public.adventure_members(adventure_id, user_id, role, invite_code_id)
  values (v_invite.adventure_id, p_user_id, 'recipient', v_invite.id);

  update public.adventure_invite_codes
     set uses_count = uses_count + 1
   where id = v_invite.id;

  return jsonb_build_object(
    'adventure_id', v_adventure.id,
    'title', v_adventure.title,
    'content', v_adventure.content,
    'code_prefix', v_invite.code_prefix
  );
end;
$$;

revoke all on function public.redeem_adventure_invite(text, uuid) from public, anon, authenticated;
grant execute on function public.redeem_adventure_invite(text, uuid) to service_role;

-- Revoking a code immediately revokes every membership created with that code.
create or replace function public.revoke_adventure_invite(
  p_invite_id uuid,
  p_owner_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_adventure_id uuid;
begin
  update public.adventure_invite_codes c
     set revoked_at = coalesce(c.revoked_at, now())
    from public.adventures a
   where c.id = p_invite_id
     and a.id = c.adventure_id
     and a.created_by = p_owner_id
  returning c.adventure_id into v_adventure_id;

  if v_adventure_id is null then
    return false;
  end if;

  update public.adventure_members
     set access_revoked_at = coalesce(access_revoked_at, now())
   where invite_code_id = p_invite_id;

  return true;
end;
$$;

revoke all on function public.revoke_adventure_invite(uuid, uuid) from public, anon, authenticated;
grant execute on function public.revoke_adventure_invite(uuid, uuid) to service_role;

-- Revoked recipients must lose progress and surprise reads as well as adventure reads.
drop policy if exists "members and owners read progress" on public.adventure_progress;
create policy "active members and owners read progress"
  on public.adventure_progress
  for select
  to authenticated
  using (
    (user_id = (select auth.uid()) and private.is_adventure_member(adventure_id))
    or private.is_adventure_owner(adventure_id)
  );

drop policy if exists "unlocked recipients read final surprise" on public.adventure_surprises;
create policy "active unlocked recipients read final surprise"
  on public.adventure_surprises
  for select
  to authenticated
  using (
    private.is_adventure_member(adventure_id)
    and exists (
      select 1
      from public.adventure_progress p
      where p.adventure_id = adventure_surprises.adventure_id
        and p.user_id = (select auth.uid())
        and p.final_surprise_unlocked = true
    )
  );


-- Publish the immutable snapshot, protected surprise, and invitation in one
-- transaction so partial publications cannot be left behind.
create or replace function public.publish_adventure(
  p_owner_id uuid,
  p_title text,
  p_content jsonb,
  p_surprise jsonb,
  p_code_hash text,
  p_code_prefix text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_adventure_id uuid := gen_random_uuid();
  v_published_at timestamptz := now();
  v_invite_id uuid;
  v_content jsonb;
begin
  if p_owner_id is null
     or p_title is null
     or char_length(btrim(p_title)) not between 1 and 120
     or p_content is null
     or jsonb_typeof(p_content) <> 'object'
     or p_content ? 'finalSurprise'
     or p_surprise is null
     or jsonb_typeof(p_surprise) <> 'object'
     or p_code_hash !~ '^[a-f0-9]{64}$'
     or p_code_prefix is null
     or char_length(p_code_prefix) > 32 then
    raise exception using errcode = '22023', message = 'Invalid publication payload.';
  end if;

  v_content := p_content || jsonb_build_object(
    'meta',
    coalesce(p_content->'meta', '{}'::jsonb) ||
      jsonb_build_object(
        'id', v_adventure_id::text,
        'status', 'published',
        'publishedAt', floor(extract(epoch from v_published_at) * 1000)::bigint
      )
  );

  insert into public.adventures(id, created_by, title, content, status, published_at)
  values (v_adventure_id, p_owner_id, btrim(p_title), v_content, 'published', v_published_at);

  insert into public.adventure_surprises(adventure_id, content)
  values (v_adventure_id, p_surprise);

  insert into public.adventure_invite_codes(
    adventure_id, code_hash, code_prefix, max_uses
  )
  values (v_adventure_id, p_code_hash, p_code_prefix, 1)
  returning id into v_invite_id;

  return jsonb_build_object(
    'adventure_id', v_adventure_id,
    'invite_id', v_invite_id,
    'published_at', v_published_at
  );
end;
$$;

revoke all on function public.publish_adventure(uuid, text, jsonb, jsonb, text, text)
  from public, anon, authenticated;
grant execute on function public.publish_adventure(uuid, text, jsonb, jsonb, text, text)
  to service_role;


-- Published final-surprise material is immutable too. The owner must publish
-- a new adventure version to change it.
create or replace function private.prevent_published_surprise_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.adventures a
    where a.id = old.adventure_id
      and a.status = 'published'
  ) then
    raise exception using
      errcode = '55000',
      message = 'Published surprise content is immutable; publish a new version.';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.prevent_published_surprise_mutation() from public, anon, authenticated;

drop trigger if exists prevent_published_surprise_update on public.adventure_surprises;
create trigger prevent_published_surprise_update
  before update or delete on public.adventure_surprises
  for each row
  execute function private.prevent_published_surprise_mutation();


-- Rotate an invitation for an existing published adventure. All prior code
-- sessions are revoked in the same transaction before the replacement is made.
create or replace function public.rotate_adventure_invite(
  p_adventure_id uuid,
  p_owner_id uuid,
  p_code_hash text,
  p_code_prefix text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite_id uuid;
begin
  if p_adventure_id is null
     or p_owner_id is null
     or p_code_hash !~ '^[a-f0-9]{64}$'
     or p_code_prefix is null
     or char_length(p_code_prefix) > 32 then
    raise exception using errcode = '22023', message = 'Invalid invitation rotation request.';
  end if;

  perform 1
    from public.adventures a
   where a.id = p_adventure_id
     and a.created_by = p_owner_id
     and a.status = 'published'
   for update;

  if not found then
    return null;
  end if;

  update public.adventure_invite_codes
     set revoked_at = coalesce(revoked_at, now())
   where adventure_id = p_adventure_id
     and revoked_at is null;

  update public.adventure_members
     set access_revoked_at = coalesce(access_revoked_at, now())
   where adventure_id = p_adventure_id
     and access_revoked_at is null;

  insert into public.adventure_invite_codes(
    adventure_id, code_hash, code_prefix, max_uses
  )
  values (p_adventure_id, p_code_hash, p_code_prefix, 1)
  returning id into v_invite_id;

  return jsonb_build_object('invite_id', v_invite_id);
end;
$$;

revoke all on function public.rotate_adventure_invite(uuid, uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.rotate_adventure_invite(uuid, uuid, text, text)
  to service_role;
