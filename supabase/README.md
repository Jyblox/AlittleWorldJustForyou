# Supabase backend

This directory contains the initial database schema and a follow-up hardening migration. These files are source-controlled only; they have **not** been applied to a live Supabase project.

## Migration order

Apply these files in order in a disposable Supabase development project first:

1. `migrations/20261219000100_initial_secure_adventures.sql`
2. `migrations/20261219000200_harden_rls_and_immutable_publications.sql`
3. `migrations/20261219000300_secure_invite_redemption.sql`
4. `migrations/20261219000400_private_adventure_storage.sql`
5. `migrations/20261219000500_security_audit_log.sql`

Do not apply directly to production before running the RLS tests with separate creator, recipient, and unauthorized accounts.

## Current database foundation

- `adventures`: owner-managed draft/published records; recipients can read only published adventures after membership is created by trusted backend code.
- `adventure_members`: recipient membership; clients can read authorized membership rows but cannot insert, update, or delete memberships.
- `adventure_invite_codes`: stores only a SHA-256 hash; all direct client SQL privileges are revoked.
- `adventure_progress`: clients can read their own progress (or the owner can inspect progress for their own adventure); no client writes are granted.
- `adventure_surprises`: separate protected content; recipient reads require a server-written unlocked progress row.
- `private.is_adventure_owner(uuid)` and `private.is_adventure_member(uuid)`: non-exposed SECURITY DEFINER helpers prevent recursive RLS policy evaluation.
- Published adventure rows cannot be updated or deleted in place. Publish changes as a new version.
- Invitation redemption is serialized by a database row lock; per-account attempts are throttled in a private table.
- Revoking an invitation revokes recipient membership created by that invitation.
- Publishing the shared snapshot, separate final surprise, and hashed invitation occurs in one database transaction.
- Edge Functions currently authored: `publish-adventure`, `redeem-invite`, and `revoke-invite`; JWT verification is explicitly enabled in `config.toml`.
- Redemption requires an authenticated Supabase user, rate-limits attempts per account, and returns generic invalid/expired/revoked responses.
- Revocation invalidates recipient membership created by the revoked invitation.
- Publishing separates the final surprise into its protected table and stores only a code hash. The publish transaction is atomic.
- The private `adventure-private-assets` bucket and owner/active-recipient read policies are defined. Client-side direct writes are denied.
- The current publish function rejects inline data-URL photos until the validating private Storage upload flow is implemented.

## Important implementation gaps

The SQL foundation is not a complete backend yet. The app is not connected to Supabase, and no live database has been configured.

Still required before production:

1. Supabase Auth integration in the app.
2. Edge Functions for publishing, invitation redemption, revocation, private asset upload/download, and trusted progression.
3. Atomic, server-side invitation rate limiting and redemption.
4. Private Storage bucket and object-level authorization.
5. A versioned activity/objective model and progression validation.
6. Adaptation of the existing creator and recipient services while preserving the Phaser game and local drafts.
7. Automated RLS, Edge Function, storage, and client-bundle security tests.
8. Dependency and secret scanning.

## Environment variables

The browser app may contain only the Supabase project URL and public anon/publishable key. Never put the service-role key, database password, signing secret, or other administrative secret in a `VITE_*` variable, source code, GitHub, or an Android build.

Configure privileged secrets only in Supabase Edge Function secrets. The functions require the platform-provided `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`, plus `ALLOWED_ORIGINS` containing the exact web and Capacitor origins separated by commas. Never put the service-role key in the app. Use placeholders in `.env.example`; never commit real values.

## Progression security limitation

A modified client can forge any event that exists only inside a local Phaser/browser session. The backend can enforce access, one-time rewards, objective prerequisites, and server-observable conditions, but it cannot prove a purely local interaction genuinely occurred without an authoritative server-side game simulation or another trusted proof mechanism.

## Deployment status

- Database migrations: authored, not applied to a live project.
- Auth / client integration: not implemented.
- Edge Functions: publish, redeem, and revoke handlers authored; not deployed or integration-tested.
- Private Storage: private bucket and read policies authored; upload/download Edge Functions not implemented. Publish currently rejects inline uploaded images.
- Opening adventure gate: wired into the existing app.
- Creator Studio: existing editor is reachable and saves drafts locally; secure publish and live Phaser preview remain disabled until their cloud adapters are connected.
- Invitation entry: deliberately disabled in the UI until Auth and server redemption are connected.
- Recipient cloud session and progression UI: not integrated.
- Storage: not implemented.
- Security tests: not run.
- Production readiness: **not established**.
