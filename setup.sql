-- Manifest: online registration (run ONCE in Supabase > SQL Editor).
-- The public page can only SEND a request (through submit_registration) and upload files.
-- It can never read anything back. Passwords are stored only as a bcrypt hash, so nobody (not even the developer) can read them.
-- Only signed-in Manifest accounts can read, approve or delete requests.
-- NOTE: do not let jumpers sign up as Supabase "authenticated" users until the staff-only policies are narrowed (phase 2).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.registration_requests (
  id uuid primary key,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','imported','rejected')),
  lang text not null default 'fa',
  username text not null,
  password_hash text not null,
  data jsonb not null,
  files jsonb not null default '[]'::jsonb,
  constraint reg_data_size check (octet_length(data::text) < 30000)
);

-- One username (national ID or passport number) can only have one open request.
create unique index if not exists reg_username_open on public.registration_requests (lower(username)) where status <> 'rejected';

alter table public.registration_requests enable row level security;
drop policy if exists reg_public_insert on public.registration_requests;   -- direct inserts are closed; only the function below can add rows
drop policy if exists reg_staff_all on public.registration_requests;
create policy reg_staff_all on public.registration_requests
  for all to authenticated using (true) with check (true);

create or replace function public.submit_registration(p_id uuid, p_lang text, p_data jsonb, p_files jsonb, p_password text)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user text;
begin
  v_user := btrim(coalesce(
    case when p_data->>'nationalityType' = 'Iranian' then p_data->>'nationalId' else p_data->>'passportNumber' end, ''));
  if length(v_user) < 5 or length(v_user) > 30 then raise exception 'bad_username'; end if;
  if length(coalesce(p_password, '')) < 6 or length(p_password) > 100 then raise exception 'bad_password'; end if;
  if exists (select 1 from registration_requests where lower(username) = lower(v_user) and status <> 'rejected') then
    raise exception 'duplicate_username';
  end if;
  insert into registration_requests (id, status, lang, username, password_hash, data, files)
  values (p_id, 'pending', case when p_lang = 'en' then 'en' else 'fa' end, v_user, crypt(p_password, gen_salt('bf')), p_data, coalesce(p_files, '[]'::jsonb));
end;
$$;

revoke all on function public.submit_registration(uuid, text, jsonb, jsonb, text) from public;
grant execute on function public.submit_registration(uuid, text, jsonb, jsonb, text) to anon, authenticated;

-- Private bucket for the documents (5 MB each; photos and PDF only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('registration-docs', 'registration-docs', false, 5242880,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types, public = false;

drop policy if exists regdocs_public_upload on storage.objects;
create policy regdocs_public_upload on storage.objects
  for insert to anon with check (bucket_id = 'registration-docs');
drop policy if exists regdocs_staff_read on storage.objects;
create policy regdocs_staff_read on storage.objects
  for select to authenticated using (bucket_id = 'registration-docs');
drop policy if exists regdocs_staff_delete on storage.objects;
create policy regdocs_staff_delete on storage.objects
  for delete to authenticated using (bucket_id = 'registration-docs');
