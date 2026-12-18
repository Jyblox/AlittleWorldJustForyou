-- Minimal security audit trail. Never store invitation plaintext, hashes,
-- tokens, uploaded file bytes, letters, or arbitrary request bodies here.

create table if not exists private.security_events (
  id bigint generated always as identity primary key,
  event_type text not null check (event_type in (
    'invite_redeem_failed',
    'invite_redeem_rate_limited',
    'invite_redeem_succeeded',
    'adventure_published',
    'invite_revoked',
    'invite_rotated',
    'asset_upload_rejected',
    'unauthorized_request'
  )),
  actor_id uuid,
  adventure_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists security_events_created_at_idx
  on private.security_events(created_at desc);
create index if not exists security_events_actor_time_idx
  on private.security_events(actor_id, created_at desc);

alter table private.security_events enable row level security;
revoke all on table private.security_events from public, anon, authenticated, service_role;

create or replace function public.record_security_event(
  p_event_type text,
  p_actor_id uuid,
  p_adventure_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_event_type not in (
    'invite_redeem_failed',
    'invite_redeem_rate_limited',
    'invite_redeem_succeeded',
    'adventure_published',
    'invite_revoked',
    'invite_rotated',
    'asset_upload_rejected',
    'unauthorized_request'
  ) then
    raise exception using errcode = '22023', message = 'Invalid security event type.';
  end if;

  insert into private.security_events(event_type, actor_id, adventure_id)
  values (p_event_type, p_actor_id, p_adventure_id);
end;
$$;

revoke all on function public.record_security_event(text, uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.record_security_event(text, uuid, uuid)
  to service_role;
