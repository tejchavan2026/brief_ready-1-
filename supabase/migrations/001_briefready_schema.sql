-- ============================================================================
-- BriefReady – Complete Supabase Backend Schema, RLS, Triggers & Storage
-- ============================================================================

-- 1. Private schema for internal trigger functions (not exposed via Data API)
create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Replace any earlier unauthenticated draft table cleanly
drop table if exists public.project_attachments cascade;
drop table if exists public.project_briefs cascade;

-- 3. User Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role_title text not null default '',
  company_name text not null default '',
  avatar_path text,
  total_analyses_count integer not null default 0 check (total_analyses_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon, public;
grant select, insert, update on public.profiles to authenticated;

create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function private.set_updated_at();

-- Automatically create a profile row whenever a new user signs up via Supabase Auth
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = case
          when public.profiles.full_name = '' then excluded.full_name
          else public.profiles.full_name
        end;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

-- 4. Project Briefs Table
create table public.project_briefs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null default 'To be confirmed',
  project_type text not null default 'To be confirmed',
  original_request text not null,
  analysis jsonb not null,
  is_ready boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_project_briefs_user_updated
  on public.project_briefs (user_id, updated_at desc);

alter table public.project_briefs enable row level security;

revoke all on public.project_briefs from anon, public;
grant select, insert, update, delete on public.project_briefs to authenticated;

create policy "Users can view own project briefs"
  on public.project_briefs
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own project briefs"
  on public.project_briefs
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own project briefs"
  on public.project_briefs
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own project briefs"
  on public.project_briefs
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_project_briefs_updated_at on public.project_briefs;
create trigger trg_project_briefs_updated_at
  before update on public.project_briefs
  for each row
  execute function private.set_updated_at();

-- 5. Project Attachments Table (metadata pointing to Supabase Storage objects)
create table public.project_attachments (
  id bigint generated always as identity primary key,
  brief_id bigint not null references public.project_briefs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_path text not null unique,
  mime_type text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 10485760),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_project_attachments_brief_id
  on public.project_attachments (brief_id);

create index idx_project_attachments_user_id
  on public.project_attachments (user_id);

alter table public.project_attachments enable row level security;

revoke all on public.project_attachments from anon, public;
grant select, insert, update, delete on public.project_attachments to authenticated;

create policy "Users can view own attachments"
  on public.project_attachments
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert attachments for own briefs"
  on public.project_attachments
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.project_briefs b
      where b.id = brief_id and b.user_id = (select auth.uid())
    )
  );

create policy "Users can update own attachments"
  on public.project_attachments
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.project_briefs b
      where b.id = brief_id and b.user_id = (select auth.uid())
    )
  );

create policy "Users can delete own attachments"
  on public.project_attachments
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop trigger if exists trg_project_attachments_updated_at on public.project_attachments;
create trigger trg_project_attachments_updated_at
  before update on public.project_attachments
  for each row
  execute function private.set_updated_at();

-- 6. RPC to atomically increment the authenticated user's total analyses count
create or replace function public.increment_analyses_count()
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_count integer;
begin
  update public.profiles
  set total_analyses_count = total_analyses_count + 1
  where id = (select auth.uid())
  returning total_analyses_count into new_count;

  return coalesce(new_count, 0);
end;
$$;

revoke execute on function public.increment_analyses_count() from public, anon;
grant execute on function public.increment_analyses_count() to authenticated;

-- 7. Supabase Storage Buckets & RLS Policies
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'avatars',
    'avatars',
    false,
    2097152,
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'brief-attachments',
    'brief-attachments',
    false,
    10485760,
    array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
      'text/plain',
      'text/markdown',
      'text/csv',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  )
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies (scoped to user's own <auth.uid()>/ folder)
drop policy if exists "Users can read own avatars and brief attachments" on storage.objects;
create policy "Users can read own avatars and brief attachments"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('avatars', 'brief-attachments')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can upload own avatars and brief attachments" on storage.objects;
create policy "Users can upload own avatars and brief attachments"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id in ('avatars', 'brief-attachments')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update own avatars and brief attachments" on storage.objects;
create policy "Users can update own avatars and brief attachments"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id in ('avatars', 'brief-attachments')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('avatars', 'brief-attachments')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete own avatars and brief attachments" on storage.objects;
create policy "Users can delete own avatars and brief attachments"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id in ('avatars', 'brief-attachments')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
