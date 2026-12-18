-- Harden the initial RLS foundation before any production deployment.
-- Fixes policy recursion and prevents published snapshots being edited in place.
-- Apply after 20261219000100_initial_secure_adventures.sql.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_adventure_owner(p_adventure_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.adventures a
    where a.id = p_adventure_id
      and a.created_by = (select auth.uid())
  );
$$;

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
  );
$$;

revoke all on function private.is_adventure_owner(uuid) from public, anon;
revoke all on function private.is_adventure_member(uuid) from public, anon;
grant execute on function private.is_adventure_owner(uuid) to authenticated;
grant execute on function private.is_adventure_member(uuid) to authenticated;

-- Replace cross-referencing policies with non-recursive SECURITY DEFINER helpers.
drop policy if exists "owners manage their adventures" on public.adventures;
drop policy if exists "members read shared adventures" on public.adventures;
create policy "owners manage their adventures"
  on public.adventures
  for all
  to authenticated
  using (private.is_adventure_owner(id))
  with check (created_by = (select auth.uid()));

create policy "members read shared adventures"
  on public.adventures
  for select
  to authenticated
  using (
    status = 'published'
    and private.is_adventure_member(id)
  );

drop policy if exists "users and owners read memberships" on public.adventure_members;
create policy "users and owners read memberships"
  on public.adventure_members
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_adventure_owner(adventure_id)
  );

drop policy if exists "members and owners read progress" on public.adventure_progress;
create policy "members and owners read progress"
  on public.adventure_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_adventure_owner(adventure_id)
  );

drop policy if exists "owners manage final surprise" on public.adventure_surprises;
create policy "owners manage final surprise"
  on public.adventure_surprises
  for all
  to authenticated
  using (private.is_adventure_owner(adventure_id))
  with check (private.is_adventure_owner(adventure_id));

drop policy if exists "unlocked recipients read final surprise" on public.adventure_surprises;
create policy "unlocked recipients read final surprise"
  on public.adventure_surprises
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.adventure_progress p
      where p.adventure_id = adventure_surprises.adventure_id
        and p.user_id = (select auth.uid())
        and p.final_surprise_unlocked = true
    )
  );

-- Start from deny-by-default SQL privileges, then grant only operations
-- that have a matching RLS policy. Edge Functions use the server role.
revoke all on table public.adventures from anon, authenticated;
revoke all on table public.adventure_members from anon, authenticated;
revoke all on table public.adventure_invite_codes from anon, authenticated;
revoke all on table public.adventure_progress from anon, authenticated;
revoke all on table public.adventure_surprises from anon, authenticated;

grant select, insert, update, delete on table public.adventures to authenticated;
grant select on table public.adventure_members to authenticated;
grant select on table public.adventure_progress to authenticated;
grant select, insert, update, delete on table public.adventure_surprises to authenticated;

-- Published snapshots are immutable. A creator publishes changes as a new
-- adventure/version row; revocation is performed on the invite record.
create or replace function private.prevent_published_adventure_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status = 'published' then
    raise exception using
      errcode = '55000',
      message = 'Published adventures are immutable; publish a new version.';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke all on function private.prevent_published_adventure_mutation() from public, anon, authenticated;

drop trigger if exists prevent_published_adventure_update on public.adventures;
create trigger prevent_published_adventure_update
  before update or delete on public.adventures
  for each row
  execute function private.prevent_published_adventure_mutation();

comment on schema private is
  'Non-exposed helper functions used by RLS policies. Do not add client-readable tables here.';
comment on function private.is_adventure_owner(uuid) is
  'RLS helper; checks the authenticated owner without recursively invoking table policies.';
comment on function private.is_adventure_member(uuid) is
  'RLS helper; checks authenticated recipient membership without recursive policy evaluation.';
