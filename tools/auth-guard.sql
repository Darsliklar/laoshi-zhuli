-- 🔐 Kirish himoyasi v2 (brute-force auditi 2026-12-25). ⚠️ TASDIQDAN KEYIN qo'llanadi. Avval jonli funksiyalar nusxasini oling.
-- Nima o'zgaradi:
--  1) Urinish AVVAL band qilinadi (_auth_try), natijasi keyin yoziladi (_auth_done) — parallel so'rovlar limitni aylanib o'tolmaydi.
--  2) O'quvchi kodi: bitta qurilmada 10 xato, bitta tarmoqda (IP, IPv6 da /64) 30 xato → blok. Butun sinf bitta Wi-Fi da bo'lsa ham
--     bir necha kishining xatosi hammani to'xtatmaydi.
--  3) Takrorlansa blok uzayadi: 15 → 30 → 60 daqiqa (24 soat ichidagi bloklar soni bo'yicha).
--  4) Laoshi ID + PIN: tarmoq bo'yicha 10 xato → blok (akkauntning o'zi bloklanmaydi, birov laoshini ataylab qulflab qo'yolmaydi).
--  5) Zaxira kodi: umumiy 60 lik limit o'rniga tarmoq bo'yicha 10 — bitta odam hammaning tiklashini to'xtatib qo'yolmaydi.
--  6) Blok yoki bitta laoshi ID ga 5 xato → adminlarga Telegram ogohlantirishi (1 manba uchun soatiga 1 marta).
--  Jurnalda kod, PIN, parol va token SAQLANMAYDI: faqat vaqt, tarmoq, qurilma/ID ning qisqa xeshi.
-- _code_gate/_code_fail nomi va javobi o'zgarmaydi (Cloudflare Worker shularni chaqiradi).
begin;
alter table public.code_tries add column if not exists scope text not null default 'code',
  add column if not exists key text, add column if not exists pending boolean not null default false;
create index if not exists code_tries_scope_net on public.code_tries(scope, net, at desc);
create index if not exists code_tries_scope_key on public.code_tries(scope, key, at desc) where key is not null;
create table if not exists public.auth_blocks(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(), until timestamptz not null,
  scope text not null, subj text not null
);
create index if not exists auth_blocks_subj on public.auth_blocks(scope, subj, until desc);
create table if not exists public.auth_alerts(k text primary key, at timestamptz not null default now());
alter table public.auth_blocks enable row level security;
alter table public.auth_alerts enable row level security;
revoke all on public.auth_blocks, public.auth_alerts from public, anon, authenticated;

-- IP matni → tarmoq; bo'sh yoki buzuq bo'lsa 0.0.0.0 (umumiy "noma'lum" chelak — cheklovsiz qolmaydi)
create or replace function public._auth_net(p_ip text) returns inet language plpgsql immutable set search_path = public, extensions as $$
begin return coalesce(_code_net(nullif(trim(p_ip), '')), '0.0.0.0'::inet); exception when others then return '0.0.0.0'::inet; end $$;

create or replace function public._auth_limit(p_scope text, p_what text, p_net inet default null) returns int language sql immutable set search_path = public as $$
  select case when p_what = 'key' then case p_scope when 'code' then 10 else null end
    when p_net = '0.0.0.0'::inet then 60
    when p_scope = 'code' then 30 else 10 end $$;

-- Ogohlantirish: har bir kalit uchun soatiga 1 marta, faqat Telegram ulangan adminlarga. Xatosi kirishni to'xtatmaydi.
create or replace function public._auth_alert(p_k text, p_text text) returns void language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  insert into auth_alerts(k, at) values (left(p_k, 120), now())
    on conflict (k) do update set at = now() where auth_alerts.at < now() - interval '1 hour';
  get diagnostics n = row_count; if n = 0 then return; end if;
  delete from auth_alerts where at < now() - interval '7 days';
  insert into notify_queue(teacher_id, text)
    select t.id, p_text from teachers t join tg_links l on l.teacher_id = t.id where t.role = 'admin' and l.chat_id is not null;
  if found then perform _kick_notify(); end if;
exception when others then raise warning 'auth_alert: %', sqlerrm;
end $$;

-- Faol blok: qolgan soniya (0 — blok yo'q)
create or replace function public._auth_wait(p_scope text, p_subj text) returns int language sql stable security definer set search_path = public as $$
  select case when max(until) is null then 0 else greatest(1, ceil(extract(epoch from max(until) - now())))::int end from auth_blocks where scope = p_scope and subj = p_subj and until > now() $$;

-- Tasdiqlangan xatolar (oxirgi 15 daqiqa, oxirgi blokdan keyingilari). 30 soniyadan eski "kutilayotgan" ham xato hisoblanadi.
create or replace function public._auth_count(p_scope text, p_net inet, p_key text, p_pending boolean) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from code_tries c where c.scope = p_scope
    and ((p_key is null and c.net = p_net) or (p_key is not null and c.key = p_key))
    and c.at > now() - interval '15 minutes'
    and c.at > coalesce((select max(b.at) from auth_blocks b where b.scope = p_scope and b.subj = case when p_key is null then 'net:' || host(p_net) else 'key:' || p_key end), '-infinity')
    and (p_pending or not c.pending or c.at < now() - interval '30 seconds') $$;

-- Limitga yetgan bo'lsa blok ochadi (progressiv) → kutish soniyasi
create or replace function public._auth_block(p_scope text, p_net inet, p_key text) returns int language plpgsql security definer set search_path = public as $$
declare s text := case when p_key is null then 'net:' || host(p_net) else 'key:' || p_key end;
  lim int := case when p_key is null then _auth_limit(p_scope, 'net', p_net) else _auth_limit(p_scope, 'key') end; prev int; mins int; w int;
begin
  w := _auth_wait(p_scope, s); if w > 0 then return w; end if;
  if lim is null or _auth_count(p_scope, p_net, p_key, false) < lim then return 0; end if;
  select count(*) into prev from auth_blocks where scope = p_scope and subj = s and at > now() - interval '24 hours';
  mins := case when prev = 0 then 15 when prev = 1 then 30 else 60 end;
  insert into auth_blocks(at, until, scope, subj) values (clock_timestamp(), now() + make_interval(mins => mins), p_scope, s);
  delete from auth_blocks where at < now() - interval '90 days';
  perform _auth_alert('block:' || p_scope || ':' || s, '🔐 <b>Kirish vaqtincha cheklandi</b>' || E'\n' ||
    case p_scope when 'code' then 'O''quvchi kodi' when 'staff' then 'Laoshi ID + PIN' when 'backup' then 'Zaxira kodi' else p_scope end ||
    ' · ' || lim || ' ta xato · ' || case when p_key is null then 'tarmoq ' || host(p_net) else 'bitta qurilma (tarmoq ' || host(p_net) || ')' end || E'\n' ||
    'Blok: ' || mins || ' daqiqa.' || case when prev > 0 then ' 24 soatda ' || (prev + 1) || '-marta.' else '' end);
  if (select count(distinct subj) from auth_blocks where scope = p_scope and subj like 'net:%' and at > now() - interval '1 hour') >= 5 then
    perform _auth_alert('spread:' || p_scope, '🚨 <b>Ko''p tarmoqdan urinish</b>' || E'\n' || '1 soatda 5 yoki undan ko''p tarmoq bloklandi. Bu taqsimlangan hujum bo''lishi mumkin.');
  end if;
  return mins * 60;
end $$;

-- Urinishni band qilish → {blocked, wait, left, id}
create or replace function public._auth_try(p_scope text, p_ip text, p_key text default null) returns json language plpgsql security definer set search_path = public as $$
declare n inet := _auth_net(p_ip); k text := nullif(left(p_key, 64), ''); w int; i bigint; ln int; lk int;
begin
  perform pg_advisory_xact_lock(hashtextextended('auth:' || p_scope || ':' || host(n), 0));
  if k is not null then perform pg_advisory_xact_lock(hashtextextended('authk:' || p_scope || ':' || k, 0)); end if;
  w := greatest(_auth_block(p_scope, n, null), case when k is null then 0 else _auth_block(p_scope, n, k) end);
  if w > 0 then return json_build_object('blocked', true, 'wait', w, 'left', 0); end if;
  ln := _auth_limit(p_scope, 'net', n) - _auth_count(p_scope, n, null, true);
  lk := case when k is null or _auth_limit(p_scope, 'key') is null then ln else _auth_limit(p_scope, 'key') - _auth_count(p_scope, n, k, true) end;
  -- joylar hozir tekshirilayotgan so'rovlar bilan band: blok OCHILMAYDI, bir necha soniyadan keyin qayta urinadi
  if least(ln, lk) <= 0 then return json_build_object('blocked', true, 'busy', true, 'wait', 3, 'left', 0); end if;
  insert into code_tries(at, net, src, scope, key, pending) values (clock_timestamp(), n, left(p_scope, 20), p_scope, k, true) returning id into i;
  if random() < 0.05 then delete from code_tries where at < now() - interval '1 day'; end if;
  return json_build_object('blocked', false, 'id', i, 'left', least(ln, lk));
end $$;

-- Natija: to'g'ri bo'lsa urinish o'chadi, xato bo'lsa hisoblanadi → {blocked, wait, left, n}
create or replace function public._auth_done(p_id bigint, p_ok boolean) returns json language plpgsql security definer set search_path = public as $$
declare r code_tries%rowtype; w int; c int; lk int; cn int;
begin
  select * into r from code_tries where id = p_id;
  if not found then return json_build_object('blocked', false); end if;
  if p_ok then delete from code_tries where id = p_id; return json_build_object('blocked', false); end if;
  perform pg_advisory_xact_lock(hashtextextended('auth:' || r.scope || ':' || host(r.net), 0));
  if r.key is not null then perform pg_advisory_xact_lock(hashtextextended('authk:' || r.scope || ':' || r.key, 0)); end if;
  update code_tries set pending = false where id = p_id;
  cn := _auth_count(r.scope, r.net, null, false); c := case when r.key is null then cn else _auth_count(r.scope, r.net, r.key, false) end;
  lk := case when r.key is null then null else _auth_limit(r.scope, 'key') end;
  if r.scope = 'staff' and r.key is not null and c >= 5 then
    perform _auth_alert('staff:' || r.key, '⚠️ <b>Bitta Laoshi ID ga ketma-ket xato PIN</b>' || E'\n' || '15 daqiqada 5 yoki undan ko''p xato · tarmoq ' || host(r.net) || E'\n' ||
      'O''zingiz yoki xodim bo''lmasa: Kabinet → Xodimlar → «Yangi kod va PIN».');
  end if;
  w := greatest(_auth_block(r.scope, r.net, null), case when r.key is null then 0 else _auth_block(r.scope, r.net, r.key) end);
  return json_build_object('blocked', w > 0, 'wait', w, 'n', c,
    'left', case when w > 0 then 0 else greatest(0, least(_auth_limit(r.scope, 'net', r.net) - cn, coalesce(lk - c, 1000))) end);
end $$;

-- Cloudflare Worker (/code/check) bilan moslik: nomi, parametrlari va javobi avvalgidek
create or replace function public._code_gate(p_ip text) returns json language plpgsql security definer set search_path = public as $$
declare n inet := _auth_net(p_ip); w int;
begin
  w := _auth_block('code', n, null);
  return json_build_object('blocked', w > 0, 'wait', w, 'left', case when w > 0 then 0 else greatest(0, _auth_limit('code', 'net', n) - _auth_count('code', n, null, false)) end);
end $$;
create or replace function public._code_fail(p_ip text, p_src text default null) returns json language plpgsql security definer set search_path = public as $$
declare n inet := _auth_net(p_ip);
begin
  perform pg_advisory_xact_lock(hashtextextended('auth:code:' || host(n), 0));
  insert into code_tries(at, net, src, scope) values (clock_timestamp(), n, left(p_src, 20), 'code');
  if random() < 0.05 then delete from code_tries where at < now() - interval '1 day'; end if;
  return _code_gate(p_ip);
end $$;

-- Zaxira kodi: tarmoq bo'yicha 10 xato (oldin hamma uchun umumiy 60 edi)
create or replace function public.backup_load(p_code text) returns json language plpgsql security definer set search_path = public as $$
declare b backups%rowtype; h json; g json;
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  g := _auth_try('backup', coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1)), null);
  if (g->>'blocked')::boolean then raise exception 'too_many_attempts'; end if;
  select * into b from backups where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if not found then perform _auth_done((g->>'id')::bigint, false); return null; end if;
  perform _auth_done((g->>'id')::bigint, true);
  return json_build_object('sid', b.student_id, 'code', b.code, 'name', b.name, 'data', b.data, 'at', b.updated_at);
end $$;

-- Telegram: parallel xabarlar 6 lik limitdan o'tmasin; to'g'ri kod urinish hisobidan chiqariladi
create or replace function public._tg_try(p_chat bigint) returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('tgtry:' || p_chat, 0));
  delete from tg_code_tries where at < now() - interval '1 day';
  if (select count(*) from tg_code_tries where chat_id = p_chat and at > now() - interval '1 hour') >= 6 then return false; end if;
  insert into tg_code_tries(chat_id, at) values (p_chat, clock_timestamp());
  return true;
end $$;
create or replace function public._tg_ok(p_chat bigint) returns void language sql security definer set search_path = public as $$
  delete from tg_code_tries where ctid in (select ctid from tg_code_tries where chat_id = p_chat order by at desc limit 1) $$;

-- Ulash, zaxira va guruh kodlari kriptografik tasodif bilan (oldin random() edi)
create or replace function public._rand_code(n integer, alphabet text default 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') returns text language sql volatile set search_path = public, extensions as $$
  select string_agg(substr(alphabet, 1 + ((get_byte(b, 2 * i) * 256 + get_byte(b, 2 * i + 1)) % length(alphabet)), 1), '' order by i)
  from (select gen_random_bytes(2 * n) b) x, generate_series(0, n - 1) i $$;

revoke all on function public._auth_net(text), public._auth_limit(text, text, inet), public._auth_alert(text, text), public._auth_wait(text, text),
  public._auth_count(text, inet, text, boolean), public._auth_block(text, inet, text), public._auth_try(text, text, text), public._auth_done(bigint, boolean),
  public._code_gate(text), public._code_fail(text, text), public._tg_try(bigint), public._tg_ok(bigint) from public, anon, authenticated;
grant execute on function public._auth_try(text, text, text), public._auth_done(bigint, boolean), public._code_gate(text), public._code_fail(text, text),
  public._tg_try(bigint), public._tg_ok(bigint) to service_role;
grant execute on function public.backup_load(text) to anon, authenticated, service_role;
commit;

-- ROLLBACK: tools/code-tries.sql dagi _code_gate/_code_fail va zaxiradagi backup_load, _tg_try, _rand_code ni qayta yarating, so'ng:
-- drop function public._auth_try(text,text,text), public._auth_done(bigint,boolean), public._auth_block(text,inet,text), public._auth_count(text,inet,text,boolean),
--   public._auth_wait(text,text), public._auth_alert(text,text), public._auth_limit(text,text,inet), public._auth_net(text), public._tg_ok(bigint);
-- drop table public.auth_blocks, public.auth_alerts; alter table public.code_tries drop column scope, drop column key, drop column pending;
