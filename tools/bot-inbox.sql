-- 💬 Bot suhbatlari (chat/): botga kelgan xabarlar nusxasi, admin javoblari va guruh holati.
-- Yozadi: Cloudflare worker (rest.js, _bot_tap, fonda). O'qiydi va javob yuboradi: tg-inbox edge funksiyasi (faqat admin).
-- Brauzerdan (anon/authenticated) hech qaysi jadval va funksiyaga kirish yo'q.
create table if not exists public.bot_chats(
  chat_id bigint primary key, type text not null default 'private', title text, username text,
  last_at timestamptz, last_text text, last_dir text, read_at timestamptz not null default '-infinity',
  open_until timestamptz, sent_at timestamptz);
create table if not exists public.bot_msgs(
  id bigint generated always as identity primary key, chat_id bigint not null, msg_id bigint not null, dir text not null default 'in' check (dir in ('in','out')),
  kind text not null default 'text', svc boolean not null default false, from_id bigint, from_name text, text text, file jsonb,
  reply_to bigint, at timestamptz not null default now(), by_t uuid, gone boolean not null default false, unique(chat_id, msg_id));
create index if not exists bot_msgs_chat on public.bot_msgs(chat_id, id desc);
create index if not exists bot_msgs_at on public.bot_msgs(at);
alter table public.bot_chats enable row level security;
alter table public.bot_msgs enable row level security;
revoke all on public.bot_chats, public.bot_msgs from public, anon, authenticated;

-- Worker'dan bitta xabar. Ulanmagan guruhlar va adminning o'z chati saqlanmaydi.
create or replace function public._bot_tap(p jsonb) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare c bigint := (p->>'chat')::bigint; m bigint := (p->>'msg')::bigint; ts timestamptz := to_timestamp((p->>'at')::float8); n int;
begin
  if c is null or m is null then return false; end if;
  if c < 0 and not exists(select 1 from group_chats g where g.chat_id = c) then return false; end if;
  if c > 0 and exists(select 1 from _tg_admin_chats() a where a = c) then return false; end if;
  -- 6 harfli so'z: ulanmagan odam yozgan bo'lsa, shaxsiy kod bo'lishi mumkin — saqlanmaydi
  if (p->>'code')::boolean and not exists(select 1 from student_tg s where s.chat_id = c) then p := p || jsonb_build_object('text', '•••••• (kod)', 'svc', true); end if;
  insert into bot_msgs(chat_id, msg_id, dir, kind, svc, from_id, from_name, text, file, reply_to, at)
    values (c, m, 'in', left(coalesce(p->>'kind','text'), 20), coalesce((p->>'svc')::boolean, false), (p->>'from')::bigint, left(p->>'name', 80), left(p->>'text', 4000), p->'file', (p->>'reply')::bigint, ts)
    on conflict (chat_id, msg_id) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  insert into bot_chats(chat_id, type, title, username, last_at, last_text, last_dir)
    values (c, left(coalesce(p->>'type','private'), 12), left(p->>'title', 120), left(p->>'user', 40), ts, left(p->>'text', 160), 'in')
    on conflict (chat_id) do update set title = coalesce(excluded.title, bot_chats.title), username = excluded.username,
      last_at = greatest(bot_chats.last_at, excluded.last_at), last_text = excluded.last_text, last_dir = 'in';
  return true;
end $$;

-- Botning darhol bergan javobi (worker, tg-notify, tg-laoshi). Ro'yxat tartibini o'zgartirmaydi; kodlar, havola kalitlari va yashirin matn saqlanmaydi
create or replace function public._bot_auto(p_chat bigint, p_msg bigint, p_text text) returns void language plpgsql security definer set search_path to 'public' as $$
declare t text := coalesce(p_text, '');
begin
  if p_chat is null or p_chat <= 0 or p_msg is null or t = '' or not exists(select 1 from bot_chats c where c.chat_id = p_chat) or exists(select 1 from _tg_admin_chats() a where a = p_chat) then return; end if;
  t := regexp_replace(t, '<tg-spoiler>.*?</tg-spoiler>', '••••••', 'g');
  t := regexp_replace(t, '<[^>]*>', '', 'g');
  t := replace(replace(replace(t, '&lt;', '<'), '&gt;', '>'), '&amp;', '&');
  t := regexp_replace(t, '(https?://[^\s?#]+)[?#]\S+', '\1…', 'g');
  t := regexp_replace(t, '\m(?!HSK)([A-Z]{6}|(?=[A-Z0-9]*[0-9])(?=[A-Z0-9]*[A-Z])[A-Z0-9]{5,12})\M', '••••••', 'g');
  insert into bot_msgs(chat_id, msg_id, dir, svc, text) values (p_chat, p_msg, 'out', true, left(t, 1500)) on conflict do nothing;
end $$;

-- Admin yozgan suhbat 24 soat ochiq: shu vaqtda oddiy matnga lug'at yoki «kod xato» javobi chiqmaydi (worker so'raydi)
create or replace function public._bot_open(p_chat bigint) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists(select 1 from bot_chats where chat_id = p_chat and open_until > now());
$$;

-- Shaxsiy chat egasi kim
create or replace function public._bot_who(p_chat bigint) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    (select jsonb_build_object('role','student','name',x.name,'group',g.name) from student_tg s join students x on x.id = s.student_id left join groups g on g.code = x.group_code
      where s.chat_id = p_chat or s.blocked_chat = p_chat order by (x.frozen_at is null) desc, s.linked_at desc nulls last limit 1),
    (select jsonb_build_object('role','teacher','name',t.name) from tg_links l join teachers t on t.id = l.teacher_id where l.chat_id = p_chat limit 1),
    (select jsonb_build_object('role','parent','name',x.name,'group',g.name) from parent_chats c join parent_tokens k on k.token = c.token join students x on x.id = k.student_id left join groups g on g.code = x.group_code where c.chat_id = p_chat limit 1),
    (select jsonb_build_object('role','applicant','name',a.name) from app_links l join applications a on a.id = l.app_id where l.chat_id = p_chat order by a.id desc limit 1),
    '{}'::jsonb);
$$;

create or replace function public._bot_list() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with g as (select gc.chat_id, string_agg(g.name, ' + ' order by g.name) nm, min(gc.title) title from group_chats gc join groups g on g.code = gc.group_code where gc.chat_id < 0 group by 1),
  l as (select coalesce(g.chat_id, c.chat_id) id, g.nm, g.title gt, c.* from bot_chats c full join g on g.chat_id = c.chat_id where c.chat_id > 0 or g.chat_id is not null)
  select coalesce(jsonb_agg(jsonb_build_object('id', l.id::text, 'type', case when l.id < 0 then 'group' else 'private' end,
      'title', coalesce(l.nm, l.title), 'tg', case when l.id < 0 then coalesce(l.title, l.gt) else l.title end, 'user', l.username, 'who', case when l.id > 0 then _bot_who(l.id) end,
      'at', l.last_at, 'text', l.last_text, 'dir', l.last_dir,
      'unread', (select count(*) from bot_msgs m where m.chat_id = l.id and m.dir = 'in' and not m.svc and m.at > l.read_at),
      'human', exists(select 1 from bot_msgs m where m.chat_id = l.id and not m.svc)) order by l.last_at desc nulls last), '[]') from l;
$$;

-- Bitta suhbat: kelgan + javoblar + avtomatik navbatdagi xabarlar (oxirgi 30 kun)
create or replace function public._bot_thread(p_chat bigint, p_before timestamptz default null) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(to_jsonb(z) order by z.at, z.k), '[]') from (select * from (
    select 'm' || m.id k, m.msg_id::text mid, m.dir, m.kind, m.svc, m.from_id::text "from", m.from_name name, m.text, m.file - 'id' file, m.reply_to::text reply, m.at, m.gone, m.dir = 'out' and m.by_t is null auto,
      m.dir = 'in' and exists(select 1 from tg_links t where t.chat_id = m.from_id) staff, (select t.name from teachers t where t.id = m.by_t) author
      from bot_msgs m where m.chat_id = p_chat
    union all
    select 'q' || q.id, null, 'out', 'text', true, null, null, left(replace(replace(replace(regexp_replace(q.text, '<[^>]*>', '', 'g'), '&lt;', '<'), '&gt;', '>'), '&amp;', '&'), 1500), null, null, q.sent_at, false, true, false, null
      from notify_queue q where q.chat_id = p_chat and q.sent_at is not null and coalesce(q.tries, 0) < 99
  ) u where p_before is null or u.at < p_before order by u.at desc, u.k desc limit 60) z;
$$;

-- Guruh holati: ulanganlar, faollik, javobsiz savollar, oxirgi davomat
create or replace function public._bot_group(p_chat bigint) returns jsonb language sql stable security definer set search_path to 'public' as $$
  with gs as (select g.* from group_chats c join groups g on g.code = c.group_code where c.chat_id = p_chat),
  m as (select b.*, exists(select 1 from tg_links t where t.chat_id = b.from_id) staff, (b.at at time zone 'Asia/Tashkent')::date d from bot_msgs b where b.chat_id = p_chat and b.at > now() - interval '7 days'),
  today as (select (now() at time zone 'Asia/Tashkent')::date t)
  select jsonb_build_object(
   'groups', (select jsonb_agg(jsonb_build_object('name', g.name, 'level', g.level, 'sched', g.sched, 'teacher', (select name from teachers where id = g.teacher_id), 'frozen', g.frozen_at is not null)) from gs g),
   'linked', (select count(*) filter (where s.chat_id is not null) from students x join gs on gs.code = x.group_code left join student_tg s on s.student_id = x.id where x.frozen_at is null),
   'total', (select count(*) from students x join gs on gs.code = x.group_code where x.frozen_at is null),
   'missing', (select coalesce(jsonb_agg(x.name order by x.name), '[]') from students x join gs on gs.code = x.group_code left join student_tg s on s.student_id = x.id where x.frozen_at is null and s.chat_id is null),
   'days', (select jsonb_agg(jsonb_build_object('d', q.d, 'n', (select count(*) from m where m.d = q.d and m.dir = 'in' and m.kind not in ('join','left'))) order by q.d) from (select t - i d from today, generate_series(0, 6) i) q),
   'top', (select coalesce(jsonb_agg(jsonb_build_object('name', r.nm, 'n', r.n) order by r.n desc), '[]') from (select max(from_name) nm, count(*) n from m where dir = 'in' and not staff and not svc and kind not in ('join','left') and from_id is not null group by from_id order by 2 desc limit 5) r),
   'asks', (select coalesce(jsonb_agg(jsonb_build_object('mid', a.msg_id::text, 'name', a.from_name, 'text', left(a.text, 200), 'at', a.at) order by a.at desc), '[]') from (select * from m a where a.dir = 'in' and not a.staff and not a.svc and a.text ~ '[?？]'
       and not exists(select 1 from bot_msgs r where r.chat_id = a.chat_id and (r.reply_to = a.msg_id or (r.id > a.id and (r.dir = 'out' or exists(select 1 from tg_links t where t.chat_id = r.from_id))))) order by a.at desc limit 10) a),
   'moves', (select coalesce(jsonb_agg(jsonb_build_object('k', m.kind, 'text', m.text, 'at', m.at) order by m.at desc), '[]') from m where m.kind in ('join','left')),
   'att', (select jsonb_build_object('day', l.day, 'marked', l.marked, 'total', l.total, 'absent', coalesce(array_length(l.absent, 1), 0), 'missed', l.missed) from att_lessons l join gs on gs.code = l.code order by l.day desc, l.ltime desc nulls last limit 1),
   'hw', (select coalesce(jsonb_agg(jsonb_build_object('title', h.title, 'due', h.due) order by h.due), '[]') from (select h.* from homework h join gs on gs.code = h.group_code, today where h.due >= t order by h.due limit 5) h),
   'quiet', (select not bool_and(_zl_chat_open(gs.code, 'notice')) from gs),
   'since', (select min(at) from bot_msgs where chat_id = p_chat));
$$;

create or replace function public._bot_people(p_q text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', z.chat_id::text, 'name', z.name, 'group', z.g) order by z.name), '[]') from (
    select distinct on (s.chat_id) s.chat_id, x.name, g.name g from student_tg s join students x on x.id = s.student_id left join groups g on g.code = x.group_code
    where s.chat_id is not null and x.frozen_at is null and (coalesce(p_q, '') = '' or x.name ilike '%' || replace(replace(p_q, '%', ''), '_', '') || '%' or g.name ilike '%' || replace(replace(p_q, '%', ''), '_', '') || '%') order by s.chat_id limit 60) z;
$$;

-- Yuborish mumkin bo'lgan manzil: suhbati bor, ulangan o'quvchi yoki ulangan guruh
create or replace function public._bot_target(p_chat bigint) returns boolean language sql stable security definer set search_path to 'public' as $$
  select case when p_chat < 0 then exists(select 1 from group_chats where chat_id = p_chat)
    else exists(select 1 from bot_msgs where chat_id = p_chat and dir = 'in') or exists(select 1 from student_tg where chat_id = p_chat) end;
$$;

create or replace function public._bot_sent(p_t uuid, p_chat bigint, p_msg bigint, p_text text, p_reply bigint) returns void language plpgsql security definer set search_path to 'public' as $$
declare w jsonb := case when p_chat > 0 then _bot_who(p_chat) else '{}'::jsonb end;
begin
  insert into bot_msgs(chat_id, msg_id, dir, text, reply_to, by_t) values (p_chat, p_msg, 'out', left(p_text, 4000), p_reply, p_t) on conflict do nothing;
  insert into bot_chats(chat_id, type, title, last_at, last_text, last_dir, read_at, open_until, sent_at)
    values (p_chat, case when p_chat < 0 then 'group' else 'private' end, w->>'name', now(), left(p_text, 160), 'out', now(), now() + interval '24 hours', now())
    on conflict (chat_id) do update set last_at = now(), last_text = excluded.last_text, last_dir = 'out', read_at = now(), open_until = excluded.open_until, sent_at = now();
  if p_reply is not null then update tg_questions set answered_at = now() where student_chat = p_chat and student_msg = p_reply and answered_at is null; end if;
  perform _audit_add('chat', p_t, 'bot.reply', coalesce(w->>'name', p_chat::text), null, jsonb_build_object('chat', p_chat, 'msg', p_msg, 'len', length(p_text)));
end $$;

create or replace function public._bot_read(p_chat bigint) returns void language sql security definer set search_path to 'public' as $$
  update bot_chats set read_at = now() where chat_id = p_chat;
$$;

-- Saqlash muddati: guruh 30 kun, shaxsiy 90 kun
create or replace function public._bot_clean() returns void language sql security definer set search_path to 'public' as $$
  delete from bot_msgs where at < now() - case when chat_id < 0 then interval '30 days' else interval '90 days' end;
  delete from bot_chats c where last_at < now() - interval '90 days' and not exists(select 1 from bot_msgs m where m.chat_id = c.chat_id);
$$;

do $$ declare f record; begin
  for f in select oid::regprocedure p from pg_proc where pronamespace = 'public'::regnamespace and proname in ('_bot_tap','_bot_auto','_bot_open','_bot_who','_bot_list','_bot_thread','_bot_group','_bot_people','_bot_target','_bot_sent','_bot_read','_bot_clean') loop
    execute 'revoke all on function ' || f.p || ' from public, anon, authenticated'; execute 'grant execute on function ' || f.p || ' to service_role';
  end loop;
end $$;
grant select, insert, update, delete on public.bot_chats, public.bot_msgs to service_role;
-- Kunlik tozalash (faqat Supabase'da, pg_cron): select cron.schedule('bot-inbox-clean', '40 21 * * *', 'select public._bot_clean()');
