-- Self-manifesting (portal -> desktop). Run once in the Supabase SQL editor.
create table if not exists public.jumper_selfcfg (dz_id text primary key, enabled boolean not null default true, updated_at timestamptz not null default now());
alter table public.jumper_selfcfg enable row level security;
drop policy if exists jsc_staff_all on public.jumper_selfcfg;
create policy jsc_staff_all on public.jumper_selfcfg for all to authenticated using (true) with check (true);

create table if not exists public.jumper_requests (
  id bigint generated always as identity primary key,
  dz_id text not null, load_date text not null, load_n int not null,
  username text not null, grp text, kind text not null default 'add',
  status text not null default 'pending', reason text,
  created_at timestamptz not null default now(), done_at timestamptz);
create index if not exists jumper_requests_q on public.jumper_requests (dz_id, status, id);
create index if not exists jumper_requests_u on public.jumper_requests (lower(username), id desc);
alter table public.jumper_requests enable row level security;
drop policy if exists jr_staff_all on public.jumper_requests;
create policy jr_staff_all on public.jumper_requests for all to authenticated using (true) with check (true);

create or replace function public._jumper_is_sd(p_user text) returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.sync_rows x where x.table_name = 'skydivers' and not x.deleted and x.data is not null
    and (x.data->>'extended_json') like '{%'
    and ((x.data->>'extended_json')::jsonb->>'nationalId' = p_user or (x.data->>'extended_json')::jsonb->>'passportNumber' = p_user)
    and (x.data->>'extended_json')::jsonb->>'skydiverCategory' = 'Skydiver')
$$;

create or replace function public.jumper_self_state(p_token text, p_dz text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  return jsonb_build_object('enabled', coalesce(en, true), 'can', public._jumper_is_sd(u),
    'req', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'date', r.load_date, 'n', r.load_n, 'kind', r.kind, 'st', r.status, 'why', r.reason) order by r.id desc)
      from (select * from public.jumper_requests where lower(username) = lower(u) and dz_id = d order by id desc limit 12) r), '[]'::jsonb));
end $$;

-- p_members: usernames to add together (the caller is always included). Members must share a chat group with the caller.
create or replace function public.jumper_self_add(p_token text, p_dz text, p_date text, p_n int, p_members text[] default null, p_grp text default null) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean; m text; lst text[] := array[]::text[];
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  if not coalesce(en, true) then raise exception 'self_off'; end if;
  if not public._jumper_is_sd(u) then raise exception 'not_skydiver'; end if;
  if (select count(*) from public.jumper_requests where lower(username) = lower(u) and created_at > now() - interval '10 minutes') >= 12 then raise exception 'slow_down'; end if;
  lst := array[u];
  if p_members is not null then
    foreach m in array p_members loop
      if lower(m) <> lower(u) and public._jumper_is_sd(m)
         and exists (select 1 from public.jumper_group_member a join public.jumper_group_member b on a.group_id = b.group_id where lower(a.username) = lower(u) and lower(b.username) = lower(m)) then
        lst := lst || m;
      end if;
    end loop;
  end if;
  if array_length(lst, 1) > 12 then raise exception 'too_many'; end if;
  foreach m in array lst loop
    if not exists (select 1 from public.jumper_requests where dz_id = d and load_date = p_date and load_n = p_n and lower(username) = lower(m) and kind = 'add' and status = 'pending') then
      insert into public.jumper_requests (dz_id, load_date, load_n, username, grp, kind) values (d, p_date, p_n, m, case when array_length(lst, 1) > 1 then left(coalesce(nullif(btrim(p_grp), ''), 'Group'), 40) end, 'add');
    end if;
  end loop;
end $$;

create or replace function public.jumper_self_cancel(p_token text, p_dz text, p_date text, p_n int) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  if not coalesce(en, true) then raise exception 'self_off'; end if;
  if (select count(*) from public.jumper_requests where lower(username) = lower(u) and created_at > now() - interval '10 minutes') >= 12 then raise exception 'slow_down'; end if;
  insert into public.jumper_requests (dz_id, load_date, load_n, username, kind) values (d, p_date, p_n, u, 'cancel');
end $$;
grant execute on function public.jumper_self_state(text, text), public.jumper_self_add(text, text, text, int, text[], text), public.jumper_self_cancel(text, text, text, int) to anon, authenticated;

-- v2 (applied): group add now takes the chat group id instead of member usernames
drop function if exists public.jumper_self_add(text, text, text, int, text[], text);
create or replace function public.jumper_self_add(p_token text, p_dz text, p_date text, p_n int, p_gid bigint default null) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean; m text; gname text; lst text[] := array[]::text[];
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  if not coalesce(en, true) then raise exception 'self_off'; end if;
  if not public._jumper_is_sd(u) then raise exception 'not_skydiver'; end if;
  if (select count(*) from public.jumper_requests where lower(username) = lower(u) and created_at > now() - interval '10 minutes') >= 12 then raise exception 'slow_down'; end if;
  lst := array[u];
  if p_gid is not null then
    if not exists (select 1 from public.jumper_group_member where group_id = p_gid and lower(username) = lower(u)) then raise exception 'no_group'; end if;
    select name into gname from public.jumper_group where id = p_gid;
    for m in select username from public.jumper_group_member where group_id = p_gid and lower(username) <> lower(u) loop
      if public._jumper_is_sd(m) then lst := lst || m; end if;
    end loop;
  end if;
  if array_length(lst, 1) > 12 then raise exception 'too_many'; end if;
  foreach m in array lst loop
    if not exists (select 1 from public.jumper_requests where dz_id = d and load_date = p_date and load_n = p_n and lower(username) = lower(m) and kind = 'add' and status = 'pending') then
      insert into public.jumper_requests (dz_id, load_date, load_n, username, grp, kind) values (d, p_date, p_n, m, case when array_length(lst, 1) > 1 then left(coalesce(nullif(btrim(gname), ''), 'Group'), 40) end, 'add');
    end if;
  end loop;
end $$;
grant execute on function public.jumper_self_add(text, text, text, int, bigint) to anon, authenticated;

-- v3: full slot options, check-in, one-place-at-a-time rules
alter table public.jumper_requests add column if not exists opts jsonb;
create table if not exists public.jumper_checkin (day text not null, username text not null, dz_id text not null, at timestamptz not null default now(), primary key (day, username));
alter table public.jumper_checkin enable row level security;
drop policy if exists jci_staff_all on public.jumper_checkin;
create policy jci_staff_all on public.jumper_checkin for all to authenticated using (true) with check (true);

create or replace function public._jumper_today() returns text language sql stable as $$ select to_char(now() at time zone 'Asia/Tehran', 'YYYY-MM-DD') $$;
create or replace function public._jumper_uid(p_user text) returns text language sql security definer set search_path = public as $$
  select x.uid from public.sync_rows x where x.table_name = 'skydivers' and not x.deleted and x.data is not null and (x.data->>'extended_json') like '{%'
    and ((x.data->>'extended_json')::jsonb->>'nationalId' = p_user or (x.data->>'extended_json')::jsonb->>'passportNumber' = p_user) limit 1
$$;
create or replace function public._jumper_busy(p_user text, p_date text) returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.jumper_requests r where r.kind = 'add' and r.status = 'pending' and r.load_date = p_date and (lower(r.username) = lower(p_user) or coalesce(r.opts->'members', '[]'::jsonb) ? p_user))
  or exists (select 1 from public.jumper_feed f, jsonb_array_elements(f.loads) l, jsonb_array_elements(coalesce(l->'slots', '[]'::jsonb)) s
     where f.load_date = p_date and coalesce(l->>'st', '') not in ('Completed', 'Cancelled') and s->>'u' = public._jumper_uid(p_user))
$$;

create or replace function public.jumper_checkin_do(p_token text, p_dz text) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; t text := public._jumper_today(); cur text;
begin
  if u is null then raise exception 'bad_session'; end if;
  if not public._jumper_is_sd(u) then raise exception 'not_skydiver'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select dz_id into cur from public.jumper_checkin where day = t and lower(username) = lower(u);
  if cur is not null and cur <> d then raise exception 'checked_elsewhere'; end if;
  insert into public.jumper_checkin (day, username, dz_id) values (t, u, d) on conflict do nothing;
end $$;
create or replace function public.jumper_checkin_undo(p_token text) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token);
begin
  if u is null then raise exception 'bad_session'; end if;
  if public._jumper_busy(u, public._jumper_today()) then raise exception 'busy'; end if;
  delete from public.jumper_checkin where day = public._jumper_today() and lower(username) = lower(u);
end $$;

drop function if exists public.jumper_self_state(text, text);
create or replace function public.jumper_self_state(p_token text, p_dz text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean; ci text;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  select dz_id into ci from public.jumper_checkin where day = public._jumper_today() and lower(username) = lower(u);
  return jsonb_build_object('enabled', coalesce(en, true), 'can', public._jumper_is_sd(u), 'ci', ci, 'dz', d,
    'req', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'date', r.load_date, 'n', r.load_n, 'kind', r.kind, 'st', r.status, 'why', r.reason) order by r.id desc)
      from (select * from public.jumper_requests where lower(username) = lower(u) and dz_id = d order by id desc limit 12) r), '[]'::jsonb));
end $$;

-- people from my chat groups who are checked in at this drop zone today (for group jumps)
create or replace function public.jumper_self_cands(p_token text, p_dz text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  return coalesce((select jsonb_agg(jsonb_build_object('h', public._jh(m.username), 'n', coalesce((select btrim(coalesce(x.data->>'first_name', '') || ' ' || coalesce(x.data->>'last_name', '')) from public.sync_rows x where x.uid = public._jumper_uid(m.username) limit 1), m.username)))
    from (select distinct b.username from public.jumper_group_member a join public.jumper_group_member b on a.group_id = b.group_id
          join public.jumper_checkin c on c.day = public._jumper_today() and lower(c.username) = lower(b.username) and c.dz_id = d
          where lower(a.username) = lower(u) and lower(b.username) <> lower(u) and public._jumper_is_sd(b.username)) m), '[]'::jsonb);
end $$;

drop function if exists public.jumper_self_add(text, text, text, int, bigint);
create or replace function public.jumper_self_add(p_token text, p_dz text, p_date text, p_n int, p_opts jsonb default '{}'::jsonb) returns void language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); d text; en boolean; m text; h text; mem text[] := array[]::text[]; o jsonb := coalesce(p_opts, '{}'::jsonb); disc text; ex text; alt int; tp text;
begin
  if u is null then raise exception 'bad_session'; end if;
  d := coalesce(nullif(btrim(coalesce(p_dz, '')), ''), (select dz_id from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1));
  select enabled into en from public.jumper_selfcfg where dz_id = d;
  if not coalesce(en, true) then raise exception 'self_off'; end if;
  if not public._jumper_is_sd(u) then raise exception 'not_skydiver'; end if;
  if p_date <> public._jumper_today() then raise exception 'closed'; end if;
  if not exists (select 1 from public.jumper_checkin where day = p_date and lower(username) = lower(u) and dz_id = d) then raise exception 'need_checkin'; end if;
  if public._jumper_busy(u, p_date) then raise exception 'busy'; end if;
  if (select count(*) from public.jumper_requests where lower(username) = lower(u) and created_at > now() - interval '10 minutes') >= 12 then raise exception 'slow_down'; end if;
  disc := o->>'disc'; ex := coalesce(o->>'exit', 'full'); alt := coalesce((o->>'alt')::int, 0); tp := coalesce(o->>'track', 'After Freefly');
  if disc is null or disc not in ('Belly','Tracking','Freefly','Wingsuit','Canopy Piloting','Canopy Formation','Accuracy','Camera Flyer') then raise exception 'bad_opts'; end if;
  if ex not in ('full','hop') or (ex = 'hop' and alt not in (3500,4000,4500,5500,7500,9000)) then raise exception 'bad_opts'; end if;
  if jsonb_typeof(o->'members') = 'array' then
    for h in select jsonb_array_elements_text(o->'members') loop
      select c.username into m from public.jumper_checkin c join public.jumper_group_member a on lower(a.username) = lower(u)
        join public.jumper_group_member b on b.group_id = a.group_id and lower(b.username) = lower(c.username)
        where c.day = p_date and c.dz_id = d and public._jh(c.username) = h and lower(c.username) <> lower(u) and public._jumper_is_sd(c.username) limit 1;
      if m is null then raise exception 'bad_member'; end if;
      if public._jumper_busy(m, p_date) then raise exception 'busy_member'; end if;
      if not (m = any (mem)) then mem := mem || m; end if;
    end loop;
  end if;
  if array_length(mem, 1) > 11 then raise exception 'too_many'; end if;
  insert into public.jumper_requests (dz_id, load_date, load_n, username, kind, opts)
    values (d, p_date, p_n, u, 'add', jsonb_build_object('disc', disc, 'exit', ex, 'alt', alt, 'track', tp, 'members', to_jsonb(mem)));
end $$;
grant execute on function public.jumper_checkin_do(text, text), public.jumper_checkin_undo(text), public.jumper_self_state(text, text), public.jumper_self_cands(text, text), public.jumper_self_add(text, text, text, int, jsonb) to anon, authenticated;
