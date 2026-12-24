-- Faqat sun'iy ma'lumotlar. Auditgacha jonli bo'lgan _tg_try, backup_load, _rand_code nusxalari bilan (migratsiya shular ustiga tushadi).
create role anon; create role authenticated; create role service_role;
create schema extensions; create extension pgcrypto schema extensions;
create table app_secrets(k text primary key, v text);
create table teachers(id uuid primary key default gen_random_uuid(), name text not null default 'O''qituvchi', created_at timestamptz not null default now(), fb_uid text, email text, role text);
create table tg_links(teacher_id uuid primary key, chat_id bigint, link_code text, link_at timestamptz, linked_at timestamptz);
create table notify_queue(id bigserial primary key, teacher_id uuid, text text not null, created_at timestamptz default now(), sent_at timestamptz, tries int default 0, chat_id bigint, btn_text text, btn_url text);
create table tg_code_tries(chat_id bigint not null, at timestamptz not null default now());
create table auth_fail(ts timestamptz default now());
create table backups(student_id text primary key, code text not null, group_code text, name text, data jsonb not null, updated_at timestamptz default now());
create function _kick_notify() returns void language sql as $$ select $$;
create function _rand_code(n integer, alphabet text default 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') returns text language sql set search_path to public as $f$ select string_agg(substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1), '') from generate_series(1, n); $f$;
create function _tg_try(p_chat bigint) returns boolean language plpgsql security definer set search_path to public as $f$ begin
  delete from tg_code_tries where at < now() - interval '1 day';
  if (select count(*) from tg_code_tries where chat_id = p_chat and at > now() - interval '1 hour') >= 6 then return false; end if;
  insert into tg_code_tries(chat_id) values (p_chat); return true; end $f$;
create function backup_load(p_code text) returns json language plpgsql security definer set search_path to public as $f$
declare b backups%rowtype; fails int; begin
  select count(*) into fails from auth_fail where ts > now() - interval '10 minutes';
  if fails > 60 then raise exception 'too_many_attempts'; end if;
  select * into b from backups where code = upper(regexp_replace(coalesce(p_code,''), '[^A-Za-z0-9]', '', 'g'));
  if not found then insert into auth_fail default values; return null; end if;
  return json_build_object('sid', b.student_id, 'code', b.code, 'name', b.name, 'data', b.data, 'at', b.updated_at); end $f$;
-- soxta: haqiqiysi guruh/o'quvchi yozadi, bu yerda faqat kirish bo'lgani muhim
create function _zhuli_student(p_gid text, p_sid text, p_name text, p_token text, p_dev text default null) returns json language sql as $f$ select json_build_object('sid','z_'||p_sid,'name',p_name) $f$;
insert into teachers(id,name,role,fb_uid) values('00000000-0000-0000-0000-000000000001','Admin','admin','adm');
insert into tg_links(teacher_id,chat_id) values('00000000-0000-0000-0000-000000000001',555);
insert into backups values('demo_student','DEMOCODE22','g','Demo','{}');
