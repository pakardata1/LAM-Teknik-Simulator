create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  unit text not null default '',
  role text not null default 'prodi' check (role in ('prodi', 'auditor', 'admin')),
  status text not null default 'nonaktif' check (status in ('aktif', 'nonaktif')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, unit) on public.profiles to authenticated;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.status = 'aktif'
$$;

revoke all on function public.current_profile_role() from public, anon;
grant execute on function public.current_profile_role() to authenticated;

create or replace function public.create_profile_for_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, unit)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'unit', '')
  )
  on conflict (id) do update
  set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.create_profile_for_auth_user();

drop policy if exists "profiles_read_self_or_admin" on public.profiles;
drop policy if exists "profiles_read_self_or_reviewers" on public.profiles;
create policy "profiles_read_self_or_admin"
  on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or public.current_profile_role() = 'admin'
  );

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  indicator_id text not null,
  indicator_code text not null,
  indicator_title text not null,
  criterion_code text not null default '',
  criterion_name text not null default '',
  owner_id uuid not null references auth.users (id) on delete restrict,
  object_path text not null unique,
  file_name text not null,
  mime_type text not null default 'application/octet-stream',
  file_size bigint not null check (file_size >= 0),
  uploader_name text not null default '',
  uploader_email text not null default '',
  created_at timestamptz not null default now(),
  constraint evidence_owner_path check (object_path like (owner_id::text || '/%'))
);

create index if not exists evidence_files_indicator_idx
  on public.evidence_files (indicator_id, created_at);
create index if not exists evidence_files_owner_idx
  on public.evidence_files (owner_id, created_at);

alter table public.evidence_files enable row level security;
revoke all on public.evidence_files from anon, authenticated;
grant select, insert, delete on public.evidence_files to authenticated;

create or replace function public.set_evidence_uploader()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select p.full_name, p.email
    into new.uploader_name, new.uploader_email
  from public.profiles p
  where p.id = new.owner_id;
  return new;
end;
$$;

drop trigger if exists evidence_files_set_uploader on public.evidence_files;
create trigger evidence_files_set_uploader
  before insert on public.evidence_files
  for each row execute function public.set_evidence_uploader();

drop policy if exists "evidence_read_owner_and_reviewers" on public.evidence_files;
create policy "evidence_read_owner_and_reviewers"
  on public.evidence_files for select to authenticated
  using (
    public.current_profile_role() is not null
    and (
      owner_id = (select auth.uid())
      or public.current_profile_role() in ('auditor', 'admin')
    )
  );

drop policy if exists "evidence_insert_owner" on public.evidence_files;
create policy "evidence_insert_owner"
  on public.evidence_files for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and public.current_profile_role() in ('prodi', 'admin')
    and object_path like ((select auth.uid())::text || '/%')
  );

drop policy if exists "evidence_delete_owner_or_admin" on public.evidence_files;
create policy "evidence_delete_owner_or_admin"
  on public.evidence_files for delete to authenticated
  using (
    public.current_profile_role() is not null
    and (
      owner_id = (select auth.uid())
      or public.current_profile_role() = 'admin'
    )
  );

insert into storage.buckets (id, name, public, file_size_limit)
values ('lam-evidence', 'lam-evidence', false, 52428800)
on conflict (id) do update
set public = false, file_size_limit = 52428800;

drop policy if exists "evidence_objects_read_owner_and_reviewers" on storage.objects;
create policy "evidence_objects_read_owner_and_reviewers"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'lam-evidence'
    and public.current_profile_role() is not null
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.current_profile_role() in ('auditor', 'admin')
    )
  );

drop policy if exists "evidence_objects_insert_owner" on storage.objects;
create policy "evidence_objects_insert_owner"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'lam-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.current_profile_role() in ('prodi', 'admin')
  );

drop policy if exists "evidence_objects_delete_owner_or_admin" on storage.objects;
create policy "evidence_objects_delete_owner_or_admin"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'lam-evidence'
    and public.current_profile_role() is not null
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.current_profile_role() = 'admin'
    )
  );
