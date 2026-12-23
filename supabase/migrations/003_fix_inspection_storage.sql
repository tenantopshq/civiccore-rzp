-- CivicCore inspection photo storage fix
-- Run once in Supabase SQL Editor after pulling this migration.

begin;

-- Ensure the private bucket exists and is configured for inspection images.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'project-inspections',
  'project-inspections',
  false,
  10485760,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Replace prior policies with explicit authenticated CivicCore admin policies.
drop policy if exists "Admins can read project inspection files" on storage.objects;
drop policy if exists "Admins can upload project inspection files" on storage.objects;
drop policy if exists "Admins can update project inspection files" on storage.objects;
drop policy if exists "Admins can delete project inspection files" on storage.objects;

create policy "CivicCore admins can read inspection photos"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'project-inspections'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_active = true
      and p.role in ('SUPER_ADMIN','ADMIN')
  )
);

create policy "CivicCore admins can upload inspection photos"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'project-inspections'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_active = true
      and p.role in ('SUPER_ADMIN','ADMIN')
  )
);

create policy "CivicCore admins can update inspection photos"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'project-inspections'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_active = true
      and p.role in ('SUPER_ADMIN','ADMIN')
  )
)
with check (
  bucket_id = 'project-inspections'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_active = true
      and p.role in ('SUPER_ADMIN','ADMIN')
  )
);

create policy "CivicCore admins can delete inspection photos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'project-inspections'
  and exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_active = true
      and p.role in ('SUPER_ADMIN','ADMIN')
  )
);

commit;

-- Optional verification:
-- select id, name, public, file_size_limit, allowed_mime_types
-- from storage.buckets
-- where id = 'project-inspections';
--
-- select policyname, cmd, roles
-- from pg_policies
-- where schemaname = 'storage' and tablename = 'objects';
