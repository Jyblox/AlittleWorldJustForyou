-- A Little World Made for You: secure Supabase foundation
-- Apply this migration in the Supabase SQL editor or with the Supabase CLI.
-- Client access is restricted by RLS. Sensitive invite-code and progress writes
-- are reserved for trusted Edge Functions using the service-role key.

create table public.adventures (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index adventures_created_by_idx on public.adventures(created_by);
create index adventures_status_idx on public.adventures(status);

create table public.adventure_members (
  adventure_id uuid not null references public.adventures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'recipient' check (role in ('recipient')),
  joined_at timestamptz not null default now(),
  primary key (adventure_id, user_id)
);

create index adventure_members_user_id_idx on public.adventure_members(user_id);

-- Only a hash of an invitation code is stored. This table has no client policies.
create table public.adventure_invite_codes (
  id uuid primary key default gen_random_uuid(),
  adventure_id uuid not null references public.adventures(id) on delete cascade,
  code_hash text not null unique check (code_hash ~ '^[a-f0-9]{64}$'),
  code_prefix text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  max_uses integer not null default 1 check (max_uses between 1 and 100),
  uses_count integer not null default 0 check (uses_count >= 0),
  check (uses_count <= max_uses)
);

create index adventure_invite_codes_adventure_id_idx
  on public.adventure_invite_codes(adventure_id);

-- Progress is written only by trusted server-side code. Never accept arbitrary
-- client-submitted "complete" flags as proof that an activity was completed.
create table public.adventure_progress (
  adventure_id uuid not null references public.adventures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  verified_completions text[] not null default '{}',
  final_surprise_unlocked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (adventure_id, user_id),
  foreign key (adventure_id, user_id)
    references public.adventure_members(adventure_id, user_id) on delete cascade
);

-- Keep the final surprise out of the recipient-readable adventure document.
create table public.adventure_surprises (
  adventure_id uuid primary key references public.adventures(id) on delete cascade,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.adventures enable row level security;
alter table public.adventure_members enable row level security;
alter table public.adventure_invite_codes enable row level security;
alter table public.adventure_progress enable row level security;
alter table public.adventure_surprises enable row level security;

-- Adventure owners may manage their own records. Recipients may read only
-- adventures to which a trusted redemption function added their membership.
create policy "owners manage their adventures"
  on public.adventures
  for all
  to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));

create policy "members read shared adventures"
  on public.adventures
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.adventure_members m
      where m.adventure_id = id
        and m.user_id = (select auth.uid())
        and status = 'published'
    )
  );

-- Members can see their own membership row. Owners can see membership lists
-- for adventures they own. No client-side membership insertion is permitted.
create policy "users and owners read memberships"
  on public.adventure_members
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.adventures a
      where a.id = adventure_id
        and a.created_by = (select auth.uid())
    )
  );

-- Recipients can read only their own server-verified progress. Owners may read
-- progress for their own adventures. There are intentionally no client writes.
create policy "members and owners read progress"
  on public.adventure_progress
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.adventures a
      where a.id = adventure_id
        and a.created_by = (select auth.uid())
    )
  );

-- The owner may manage the surprise. A recipient may read it only after the
-- trusted backend has marked their final-surprise requirement as satisfied.
create policy "owners manage final surprise"
  on public.adventure_surprises
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.adventures a
      where a.id = adventure_id
        and a.created_by = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.adventures a
      where a.id = adventure_id
        and a.created_by = (select auth.uid())
    )
  );

create policy "unlocked recipients read final surprise"
  on public.adventure_surprises
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.adventure_progress p
      where p.adventure_id = adventure_id
        and p.user_id = (select auth.uid())
        and p.final_surprise_unlocked = true
    )
  );

-- Intentionally no policies on adventure_invite_codes: only trusted
-- Edge Functions using the service-role key may inspect or modify invite codes.
