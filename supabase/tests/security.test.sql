-- Run with: supabase test db
-- These are privilege/RLS smoke tests. Full creator/recipient isolation tests
-- must additionally run with separate authenticated test users.

begin;
create extension if not exists pgtap with schema extensions;
select extensions.plan(15);

select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'public.adventures'::regclass),
  'RLS enabled on adventures'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'public.adventure_members'::regclass),
  'RLS enabled on adventure_members'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'public.adventure_invite_codes'::regclass),
  'RLS enabled on adventure_invite_codes'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'public.adventure_progress'::regclass),
  'RLS enabled on adventure_progress'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'public.adventure_surprises'::regclass),
  'RLS enabled on adventure_surprises'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'private.invite_redemption_attempts'::regclass),
  'RLS enabled on private invitation attempt records'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'private.security_events'::regclass),
  'RLS enabled on private security event records'
);
select extensions.ok(
  (select relrowsecurity from pg_class where oid = 'storage.objects'::regclass),
  'RLS enabled on storage objects'
);
select extensions.ok(
  not has_table_privilege('anon', 'public.adventure_invite_codes', 'SELECT'),
  'anonymous role cannot read invitation hashes'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.adventure_invite_codes', 'SELECT'),
  'authenticated clients cannot read invitation hashes'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.adventure_members', 'INSERT'),
  'clients cannot create recipient memberships directly'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.adventure_progress', 'UPDATE'),
  'clients cannot edit trusted progress'
);
select extensions.ok(
  not has_function_privilege('authenticated', 'public.redeem_adventure_invite(text,uuid)', 'EXECUTE'),
  'authenticated clients cannot call the privileged redemption RPC'
);
select extensions.ok(
  has_function_privilege('service_role', 'public.redeem_adventure_invite(text,uuid)', 'EXECUTE'),
  'only the service role can call the privileged redemption RPC'
);
select extensions.ok(
  exists (
    select 1 from storage.buckets
    where id = 'adventure-private-assets' and public = false
  ),
  'adventure asset bucket is private'
);

select * from extensions.finish();
rollback;
