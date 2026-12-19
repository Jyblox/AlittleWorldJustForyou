-- Publish with a caller-generated UUID so private photo objects can be
-- moved into their final adventure folder before the immutable record is created.
create or replace function public.publish_adventure_with_id(
  p_adventure_id uuid,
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
  v_published_at timestamptz := now();
  v_invite_id uuid;
  v_content jsonb;
begin
  if p_adventure_id is null
     or p_owner_id is null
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
        'id', p_adventure_id::text,
        'status', 'published',
        'publishedAt', floor(extract(epoch from v_published_at) * 1000)::bigint
      )
  );
  insert into public.adventures(id, created_by, title, content, status, published_at)
  values (p_adventure_id, p_owner_id, btrim(p_title), v_content, 'published', v_published_at);
  insert into public.adventure_surprises(adventure_id, content)
  values (p_adventure_id, p_surprise);
  insert into public.adventure_invite_codes(adventure_id, code_hash, code_prefix, max_uses)
  values (p_adventure_id, p_code_hash, p_code_prefix, 1)
  returning id into v_invite_id;
  return jsonb_build_object('adventure_id', p_adventure_id, 'invite_id', v_invite_id, 'published_at', v_published_at);
end;
$$;
revoke all on function public.publish_adventure_with_id(uuid, uuid, text, jsonb, jsonb, text, text)
  from public, anon, authenticated;
grant execute on function public.publish_adventure_with_id(uuid, uuid, text, jsonb, jsonb, text, text)
  to service_role;
