create extension if not exists pgcrypto with schema extensions;

create table if not exists public.jumper_sessions (token text primary key, username text not null, created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '60 days');
alter table public.jumper_sessions enable row level security;
create table if not exists public.jumper_attempts (username text not null, at timestamptz not null default now());
alter table public.jumper_attempts enable row level security;

create table if not exists public.jumper_feed (dz_id text not null, load_date text not null, loads jsonb not null default '[]'::jsonb, updated_at timestamptz not null default now(), primary key (dz_id, load_date));
alter table public.jumper_feed enable row level security;
drop policy if exists jf_staff_all on public.jumper_feed;
create policy jf_staff_all on public.jumper_feed for all to authenticated using (true) with check (true);

create table if not exists public.jumper_messages (id bigint generated always as identity primary key, username text not null, from_staff boolean not null, body text not null default '', attach jsonb, staff_name text, created_at timestamptz not null default now(), read_at timestamptz, handled boolean not null default false);
create index if not exists jm_user on public.jumper_messages (lower(username), id);
alter table public.jumper_messages enable row level security;
drop policy if exists jm_staff_all on public.jumper_messages;
create policy jm_staff_all on public.jumper_messages for all to authenticated using (true) with check (true);

create or replace function public._jumper_user(p_token text) returns text language sql security definer set search_path = public as $$
  select username from public.jumper_sessions where token = p_token and expires_at > now() limit 1
$$;
revoke all on function public._jumper_user(text) from public, anon, authenticated;

create or replace function public.jumper_login(p_user text, p_pass text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r public.registration_requests; t text; u text := btrim(coalesce(p_user, ''));
begin
  if (select count(*) from public.jumper_attempts where lower(username) = lower(u) and at > now() - interval '15 minutes') >= 8 then raise exception 'locked'; end if;
  select * into r from public.registration_requests where lower(username) = lower(u) and status in ('imported','pending') order by (status = 'imported') desc limit 1;
  if r.id is null or r.password_hash <> crypt(coalesce(p_pass, ''), r.password_hash) then
    insert into public.jumper_attempts (username) values (u);
    perform pg_sleep(0.4);
    raise exception 'bad_login';
  end if;
  if r.status = 'pending' then raise exception 'pending'; end if;
  t := encode(gen_random_bytes(32), 'hex');
  delete from public.jumper_sessions where expires_at < now();
  delete from public.jumper_attempts where lower(username) = lower(u);
  insert into public.jumper_sessions (token, username) values (t, r.username);
  return jsonb_build_object('token', t, 'username', r.username, 'lang', r.lang);
end $$;

create or replace function public.jumper_logout(p_token text) returns void language sql security definer set search_path = public as $$
  delete from public.jumper_sessions where token = p_token
$$;

create or replace function public.jumper_me(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); s public.sync_rows; ext jsonb; docs jsonb;
begin
  if u is null then raise exception 'bad_session'; end if;
  select * into s from public.sync_rows x where x.table_name = 'skydivers' and not x.deleted and x.data is not null
    and (case when (x.data->>'extended_json') like '{%' then ((x.data->>'extended_json')::jsonb->>'nationalId' = u or (x.data->>'extended_json')::jsonb->>'passportNumber' = u) else false end) limit 1;
  if s.uid is null then return jsonb_build_object('found', false, 'username', u); end if;
  ext := case when (s.data->>'extended_json') like '{%' then (s.data->>'extended_json')::jsonb else '{}'::jsonb end;
  select coalesce(jsonb_agg(jsonb_build_object('type', d.data->>'document_type', 'name', d.data->>'filename', 'at', d.data->>'uploaded_at') order by d.data->>'uploaded_at'), '[]'::jsonb) into docs
    from public.sync_rows d where d.table_name = 'skydiver_documents' and not d.deleted and d.data->>'skydiver_uid' = s.uid;
  return jsonb_build_object('found', true, 'uid', s.uid, 'username', u,
    'profile', (s.data - 'profile_photo' - 'extended_json'), 'ext', ext, 'docs', docs,
    'hasPhoto', coalesce(length(s.data->>'profile_photo'), 0) > 10);
end $$;

create or replace function public.jumper_photo(p_token text) returns text language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); r text;
begin
  if u is null then raise exception 'bad_session'; end if;
  select x.data->>'profile_photo' into r from public.sync_rows x where x.table_name = 'skydivers' and not x.deleted and x.data is not null
    and (case when (x.data->>'extended_json') like '{%' then ((x.data->>'extended_json')::jsonb->>'nationalId' = u or (x.data->>'extended_json')::jsonb->>'passportNumber' = u) else false end) limit 1;
  return r;
end $$;

create or replace function public.jumper_loads(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token);
begin
  if u is null then raise exception 'bad_session'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('date', f.load_date, 'loads', f.loads, 'at', f.updated_at) order by f.load_date desc)
    from public.jumper_feed f where f.load_date >= to_char(now() at time zone 'Asia/Tehran' - interval '1 day', 'YYYY-MM-DD')), '[]'::jsonb);
end $$;

create or replace function public.jumper_messages_list(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token);
begin
  if u is null then raise exception 'bad_session'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'staff', m.from_staff, 'body', m.body, 'attach', m.attach, 'name', m.staff_name, 'at', m.created_at, 'read', m.read_at is not null) order by m.id)
    from (select * from public.jumper_messages where lower(username) = lower(u) order by id desc limit 100) m), '[]'::jsonb);
end $$;

create or replace function public.jumper_mark_read(p_token text) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token);
begin
  if u is null then raise exception 'bad_session'; end if;
  update public.jumper_messages set read_at = now() where lower(username) = lower(u) and from_staff and read_at is null;
end $$;

create or replace function public.jumper_send(p_token text, p_body text, p_attach jsonb) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token);
begin
  if u is null then raise exception 'bad_session'; end if;
  if length(coalesce(p_body, '')) > 1000 then raise exception 'too_long'; end if;
  if length(coalesce(p_body, '')) = 0 and p_attach is null then raise exception 'empty'; end if;
  if (select count(*) from public.jumper_messages where lower(username) = lower(u) and not from_staff and created_at > now() - interval '1 minute') >= 10 then raise exception 'slow_down'; end if;
  if p_attach is not null and coalesce(p_attach->>'path', '') not like 'jumper/' || u || '/%' then raise exception 'bad_attach'; end if;
  insert into public.jumper_messages (username, from_staff, body, attach) values (u, false, coalesce(p_body, ''), p_attach);
end $$;

grant execute on function public.jumper_login(text, text), public.jumper_logout(text), public.jumper_me(text), public.jumper_photo(text), public.jumper_loads(text),
  public.jumper_messages_list(text), public.jumper_mark_read(text), public.jumper_send(text, text, jsonb) to anon, authenticated;
