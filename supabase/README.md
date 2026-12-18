# Supabase backend

This directory contains the first database migration for the cloud-backed adventure system.

## Apply the database foundation

1. Create a Supabase project (use a parent/guardian's help if the service's age or billing terms require it).
2. Open the project's SQL Editor.
3. Run the migration in `migrations/20261219000100_initial_secure_adventures.sql`.
4. Keep the project's service-role key private. It must never be added to the app, a Vite `VITE_*` variable, GitHub, or a mobile build.

## Security model

- `adventures`: owner-managed adventure metadata and recipient-readable published content.
- `adventure_members`: membership created only by trusted server-side invitation redemption.
- `adventure_invite_codes`: stores only a SHA-256 code hash; no client RLS policies are granted.
- `adventure_progress`: server-written completion records; clients can read their own progress but cannot write completion flags.
- `adventure_surprises`: separate protected content. Recipients can read it only after trusted progress logic marks the final surprise unlocked.

The frontend may use only the Supabase project URL and public anon/publishable key. Row Level Security remains mandatory. Sensitive publish, redeem, revoke, membership, and progress operations belong in Supabase Edge Functions using server-side secrets.

## Not implemented yet

This migration is only the database foundation. The app is not connected to Supabase yet. The next implementation stages are:

1. Add the Supabase client using public environment variables.
2. Add Edge Functions for publishing, redeeming, and revoking invitation codes.
3. Move photos to a private Storage bucket and use scoped access.
4. Adapt the existing creator/recipient services while preserving local drafts and offline play.
5. Add server-validated activity completion and unlock checks.

A client-side game event can be forged by a modified client. The backend can protect access and validate server-observable conditions, but cannot prove that a purely local interaction genuinely happened.
