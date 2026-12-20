-- Chat upgrade (applied 2026-11-04): public chat-files bucket, seen ticks, delete own message.
-- See the Supabase SQL editor history; kept here for reference.
insert into storage.buckets (id, name, public, file_size_limit) values ('chat-files', 'chat-files', true, 15728640) on conflict (id) do update set public = true, file_size_limit = 15728640;
-- policies chatf_anon_upload / chatf_staff_all / chatf_public_read on storage.objects (bucket chat-files)
-- functions: jumper_messages_list (adds seen), jumper_ping (adds sig), jumper_delete_msg(p_token, p_id)
