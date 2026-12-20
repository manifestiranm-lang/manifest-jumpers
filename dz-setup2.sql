-- Manifest: drop zone name = ID, renaming, "drop zone is open" signal for the portal (already run once)
create table if not exists public.jumper_dz_alias (old_id text primary key, new_id text not null, at timestamptz not null default now());
alter table public.jumper_dz_alias enable row level security;
drop policy if exists jda_staff_all on public.jumper_dz_alias;
create policy jda_staff_all on public.jumper_dz_alias for all to authenticated using (true) with check (true);

create or replace function public.dz_rename(p_old text, p_new text) returns void language plpgsql security definer set search_path = public as $$
declare n text := btrim(coalesce(p_new,''));
begin
  if n = '' or length(n) > 40 or position(':' in n) > 0 then raise exception 'bad_name'; end if;
  if n = p_old then return; end if;
  if exists (select 1 from jumper_dz where dz_id = n) then raise exception 'exists'; end if;
  update jumper_dz set dz_id = n, name = n, updated_at = now() where dz_id = p_old;
  update sync_rows set data = jsonb_set(data, '{dz_id}', to_jsonb(n)) where table_name = 'app_users' and data->>'dz_id' = p_old;
  update sync_rows set dz_id = n where dz_id = p_old;
  update activity_log set dz_id = n where dz_id = p_old;
  update jumper_feed set dz_id = n where dz_id = p_old;
  update jumper_wx set dz_id = n where dz_id = p_old;
  update registration_requests set dz_id = n where dz_id = p_old;
  update jumper_dz_alias set new_id = n where new_id = p_old;
  insert into jumper_dz_alias (old_id, new_id) values (p_old, n) on conflict (old_id) do update set new_id = excluded.new_id, at = now();
end $$;
grant execute on function public.dz_rename(text, text) to authenticated;

create or replace function public.jumper_dzs(p_token text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := public._jumper_user(p_token); mine text;
begin
  if u is null then raise exception 'bad_session'; end if;
  select dz_id into mine from public.registration_requests where lower(username) = lower(u) and status = 'imported' limit 1;
  return jsonb_build_object('mine', mine, 'now', now(), 'list', coalesce((select jsonb_agg(jsonb_build_object('id', dz_id, 'name', dz_id, 'at', updated_at) order by dz_id) from public.jumper_dz), '[]'::jsonb));
end $$;
grant execute on function public.jumper_dzs(text) to anon, authenticated;

create or replace function public.reg_dropzones() returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', dz_id, 'name', dz_id) order by dz_id), '[]'::jsonb) from public.jumper_dz
$$;
grant execute on function public.reg_dropzones() to anon, authenticated;
