-- Private bucket for published adventure photographs and media.
-- Uploads are intentionally reserved for a validating Edge Function; clients
-- receive read access only when they own or are an active member of an adventure.

insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'adventure-private-assets',
  'adventure-private-assets',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "adventure owners read private assets" on storage.objects;
create policy "adventure owners read private assets"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'adventure-private-assets'
    and case
      when (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      then private.is_adventure_owner(((storage.foldername(name))[1])::uuid)
      else false
    end
  );

drop policy if exists "active recipients read private assets" on storage.objects;
create policy "active recipients read private assets"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'adventure-private-assets'
    and case
      when (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      then private.is_adventure_member(((storage.foldername(name))[1])::uuid)
      else false
    end
  );

-- There are deliberately no INSERT, UPDATE, or DELETE policies for clients.
-- A future upload Edge Function must validate file signatures, size, ownership,
-- and safe object names before using the service role to write to this bucket.
