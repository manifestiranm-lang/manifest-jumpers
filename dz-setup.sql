-- Manifest: multi drop zone + registration corrections (run once)
create table if not exists public.jumper_dz (dz_id text primary key, name text not null default '', updated_at timestamptz not null default now());
alter table public.jumper_dz enable row level security;
drop policy if exists jdz_staff_all on public.jumper_dz;
create policy jdz_staff_all on public.jumper_dz for all to authenticated using (true) with check (true);

alter table public.registration_requests add column if not exists dz_id text;
alter table public.registration_requests add column if not exists fixes jsonb;
alter table public.registration_requests drop constraint if exists registration_requests_status_check;
alter table public.registration_requests add constraint registration_requests_status_check check (status in ('pending','imported','rejected','revision'));

create or replace function public.reg_dropzones() returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', dz_id, 'name', case when btrim(name) = '' then dz_id else name end) order by name), '[]'::jsonb) from public.jumper_dz
$$;
grant execute on function public.reg_dropzones() to anon, authenticated;

drop function if exists public.submit_registration(uuid, text, jsonb, jsonb, text);
create or replace function public.submit_registration(p_id uuid, p_lang text, p_data jsonb, p_files jsonb, p_password text, p_dz text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_user text;
begin
  v_user := btrim(coalesce(case when p_data->>'nationalityType' = 'Iranian' then p_data->>'nationalId' else p_data->>'passportNumber' end, ''));
  if length(v_user) < 5 or length(v_user) > 30 then raise exception 'bad_username'; end if;
  if length(coalesce(p_password, '')) < 6 or length(p_password) > 100 then raise exception 'bad_password'; end if;
  if exists (select 1 from registration_requests where lower(username) = lower(v_user) and status <> 'rejected') then raise exception 'duplicate_username'; end if;
  insert into registration_requests (id, status, lang, username, password_hash, data, files, dz_id)
  values (p_id, 'pending', case when p_lang = 'en' then 'en' else 'fa' end, v_user, crypt(p_password, gen_salt('bf')), p_data, coalesce(p_files, '[]'::jsonb), nullif(btrim(coalesce(p_dz, '')), ''));
end $$;
revoke all on function public.submit_registration(uuid, text, jsonb, jsonb, text, text) from public;
grant execute on function public.submit_registration(uuid, text, jsonb, jsonb, text, text) to anon, authenticated;

-- login: people whose form was sent back get a clear message
create or replace function public.jumper_login(p_user text, p_pass text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r public.registration_requests; t text; u text := btrim(public._jnorm(p_user)); n text := public._jnorm(p_pass); main_ok boolean := false; reset_ok boolean := false;
begin
  if (select count(*) from public.jumper_attempts where lower(username) = lower(u) and at > now() - interval '15 minutes') >= 8 then raise exception 'locked'; end if;
  select * into r from public.registration_requests where lower(username) = lower(u) and status in ('imported','pending','revision') order by (status = 'imported') desc limit 1;
  if r.id is not null then
    main_ok := r.password_hash = crypt(coalesce(p_pass, ''), r.password_hash) or r.password_hash = crypt(n, r.password_hash);
    if not main_ok and r.reset_hash is not null and r.reset_expires > now() then reset_ok := r.reset_hash = crypt(n, r.reset_hash); end if;
  end if;
  if r.id is null or not (main_ok or reset_ok) then
    insert into public.jumper_attempts (username) values (u);
    perform pg_sleep(0.4);
    raise exception 'bad_login';
  end if;
  if r.status = 'pending' then raise exception 'pending'; end if;
  if r.status = 'revision' then raise exception 'revision'; end if;
  if main_ok and r.reset_hash is not null then update public.registration_requests set reset_hash = null, reset_expires = null where id = r.id; end if;
  t := encode(gen_random_bytes(32), 'hex');
  delete from public.jumper_sessions where expires_at < now();
  delete from public.jumper_attempts where lower(username) = lower(u);
  insert into public.jumper_sessions (token, username) values (t, r.username);
  return jsonb_build_object('token', t, 'username', r.username, 'lang', r.lang, 'must_change', reset_ok);
end $$;

-- corrections: the person fetches the form that was sent back, then sends it again
create or replace function public.reg_fetch(p_user text, p_pass text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r public.registration_requests; u text := btrim(public._jnorm(p_user)); n text := public._jnorm(p_pass);
begin
  if (select count(*) from public.jumper_attempts where lower(username) = lower(u) and at > now() - interval '15 minutes') >= 8 then raise exception 'locked'; end if;
  select * into r from public.registration_requests where lower(username) = lower(u) and status = 'revision' limit 1;
  if r.id is null or not (r.password_hash = crypt(coalesce(p_pass, ''), r.password_hash) or r.password_hash = crypt(n, r.password_hash)) then
    insert into public.jumper_attempts (username) values (u); perform pg_sleep(0.4); raise exception 'bad_login';
  end if;
  return jsonb_build_object('id', r.id, 'lang', r.lang, 'data', r.data, 'files', r.files, 'fixes', coalesce(r.fixes, '{}'::jsonb), 'dz', r.dz_id);
end $$;
create or replace function public.reg_resubmit(p_user text, p_pass text, p_data jsonb, p_files jsonb) returns void language plpgsql security definer set search_path = public, extensions as $$
declare r public.registration_requests; u text := btrim(public._jnorm(p_user)); n text := public._jnorm(p_pass);
begin
  select * into r from public.registration_requests where lower(username) = lower(u) and status = 'revision' limit 1;
  if r.id is null or not (r.password_hash = crypt(coalesce(p_pass, ''), r.password_hash) or r.password_hash = crypt(n, r.password_hash)) then raise exception 'bad_login'; end if;
  update public.registration_requests set data = p_data, files = coalesce(p_files, files), status = 'pending', fixes = null where id = r.id;
end $$;
grant execute on function public.reg_fetch(text, text), public.reg_resubmit(text, text, jsonb, jsonb) to anon, authenticated;

-- portal: drop zones + loads of the chosen drop zone
create or replace function public.jumper_dzs(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); mine text;
begin
  if u is null then raise exception 'bad_session'; end if;
  select dz_id into mine from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1;
  return jsonb_build_object('mine', mine, 'list', coalesce((select jsonb_agg(jsonb_build_object('id', dz_id, 'name', case when btrim(name) = '' then dz_id else name end) order by name) from public.jumper_dz), '[]'::jsonb));
end $$;
drop function if exists public.jumper_loads(text);
create or replace function public.jumper_loads(p_token text, p_dz text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  return coalesce((select jsonb_agg(jsonb_build_object('date', f.load_date, 'loads', f.loads, 'at', f.updated_at) order by f.load_date desc)
    from public.jumper_feed f where f.load_date >= to_char(now() at time zone 'Asia/Tehran' - interval '1 day', 'YYYY-MM-DD') and (d is null or f.dz_id = d)), '[]'::jsonb);
end $$;
grant execute on function public.jumper_dzs(text), public.jumper_loads(text, text) to anon, authenticated;
