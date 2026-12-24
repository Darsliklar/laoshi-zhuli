-- 📝 Testni Telegram'ga rejalashtirib yuborish (Laoshi → test → «⏰ Rejalashtirish»).
-- Faqat YANGI obyektlar: zl_test_sends jadvali, t_ts_* RPC'lar, _ts_tick() va cron «test-send».
-- Mavjud funksiyalar o'zgarmaydi. Yuborish oddiy notify_queue orqali: umumiy pauza (zl_auto_open)
-- va guruh jim vaqti (_zl_ready) amal qiladi — yopiq bo'lsa xabar navbatda kutadi.
-- Qaytarish (rollback) — fayl oxirida.
begin;
create table public.zl_test_sends(
  id bigserial primary key,
  teacher_id uuid not null,
  test_id text not null check (test_id ~ '^[A-Za-z0-9_-]{4,40}$'),
  title text not null check (length(title) between 1 and 200),
  group_code text,
  to_group boolean not null default false,
  to_me boolean not null default false,
  send_at timestamptz not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  cancelled_at timestamptz,
  result text
);
create index zl_test_sends_due on public.zl_test_sends(send_at) where sent_at is null and cancelled_at is null;
alter table public.zl_test_sends enable row level security;
revoke all on public.zl_test_sends from public,anon,authenticated;

-- Laoshi shu guruhga kira oladimi (biriktirilgan / hamkor laoshi yoki admin)
create function public._ts_group(p_teacher uuid,p_zgid text)
returns groups language sql stable security definer set search_path=public as $$
 select g.* from groups g where g.zhuli_gid=p_zgid and g.frozen_at is null
  and (_is_admin(p_teacher) or p_teacher in (select * from _group_teachers(g.code))) limit 1
$$;
revoke all on function public._ts_group from public,anon,authenticated;

-- Qayerga yubora olamiz: guruh chati ulanganmi, laoshining o'z Telegrami ulanganmi
create function public.t_ts_targets(p_pin text,p_zgid text)
returns json language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin); g groups; gl boolean:=false; me boolean;
begin
 if p_zgid is not null and p_zgid<>'' then
   g:=_ts_group(t,p_zgid);
   if g.code is not null then gl:=exists(select 1 from group_chats c where c.group_code=g.code and c.chat_id<0); end if;
 end if;
 me:=exists(select 1 from tg_links l where l.teacher_id=t and l.chat_id>0);
 return json_build_object('group',g.code is not null,'gname',g.name,'group_linked',gl,'me_linked',me,
   'bot',(select v from app_secrets where k='bot_username'));
end $$;

create function public.t_ts_add(p_pin text,p_test text,p_title text,p_zgid text,p_to_group boolean,p_to_me boolean,p_at timestamptz)
returns bigint language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin); g groups; id bigint;
begin
 if p_test !~ '^[A-Za-z0-9_-]{4,40}$' or coalesce(length(trim(p_title)),0) not between 1 and 200 then raise exception 'invalid'; end if;
 if p_at is null or p_at < now()-interval '2 minutes' or p_at > now()+interval '90 days' then raise exception 'invalid_time'; end if;
 if not coalesce(p_to_group,false) and not coalesce(p_to_me,false) then raise exception 'no_target'; end if;
 if p_to_group then
   g:=_ts_group(t,p_zgid);
   if g.code is null then raise exception 'no_access'; end if;
   if not exists(select 1 from group_chats c where c.group_code=g.code and c.chat_id<0) then raise exception 'group_unlinked'; end if;
 end if;
 if p_to_me and not exists(select 1 from tg_links l where l.teacher_id=t and l.chat_id>0) then raise exception 'me_unlinked'; end if;
 if (select count(*) from zl_test_sends s where s.teacher_id=t and s.sent_at is null and s.cancelled_at is null)>=60 then raise exception 'too_many'; end if;
 insert into zl_test_sends(teacher_id,test_id,title,group_code,to_group,to_me,send_at)
 values(t,p_test,trim(p_title),case when p_to_group then g.code end,coalesce(p_to_group,false),coalesce(p_to_me,false),date_trunc('minute',p_at))
 returning zl_test_sends.id into id;
 return id;
end $$;

create function public.t_ts_list(p_pin text,p_test text)
returns json language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin);
begin
 return coalesce((select json_agg(json_build_object('id',s.id,'at',s.send_at,'to_group',s.to_group,'to_me',s.to_me,
   'gname',(select name from groups where code=s.group_code),'sent_at',s.sent_at,'cancelled_at',s.cancelled_at,'result',s.result) order by s.send_at desc)
  from zl_test_sends s where s.test_id=p_test and (s.teacher_id=t or _is_admin(t)) and s.created_at>now()-interval '120 days'),'[]'::json);
end $$;

create function public.t_ts_cancel(p_pin text,p_id bigint)
returns boolean language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin);
begin
 update zl_test_sends set cancelled_at=now() where id=p_id and sent_at is null and cancelled_at is null and (teacher_id=t or _is_admin(t));
 if not found then raise exception 'queue_changed'; end if;
 return true;
end $$;

-- Har 5 daqiqada: vaqti kelganlarni notify_queue'ga o'tkazadi
create function public._ts_tick()
returns integer language plpgsql security definer set search_path=public,extensions as $$
declare s record; n int:=0; chat bigint; me bigint; txt text; url text; res text;
begin
 for s in select * from zl_test_sends where sent_at is null and cancelled_at is null and send_at<=now() order by send_at for update skip locked limit 50 loop
   chat:=null; me:=null;
   url:='https://darsliklar.github.io/laoshi-zhuli/laoshi/?t='||s.test_id;
   txt:='📝 <b>'||_h(s.title)||'</b>'||chr(10)||chr(10)||'Yangi test! Tugmani bosing va shaxsiy kodingizni kiriting. Omad! 🍀';
   res:='';
   if s.to_group then
     select c.chat_id into chat from group_chats c where c.group_code=s.group_code and c.chat_id<0 limit 1;
     if chat is not null then
       insert into notify_queue(chat_id,text,btn_text,btn_url) values(chat,txt,'📝 Testni ochish',url); n:=n+1; res:=res||'group ';
     else res:=res||'group_unlinked '; end if;
   end if;
   if s.to_me then
     select l.chat_id into me from tg_links l where l.teacher_id=s.teacher_id and l.chat_id>0;
     if me is not null then
       insert into notify_queue(teacher_id,text,btn_text,btn_url)
       values(s.teacher_id,'⏰ Rejalashtirilgan test'||case when s.to_group then ' (guruhga ham yuborildi)' else '' end||':'||chr(10)||txt,'📝 Testni ochish',url);
       n:=n+1; res:=res||'me ';
     else res:=res||'me_unlinked '; end if;
   end if;
   if res like '%unlinked%' then
     insert into notify_queue(teacher_id,text) select s.teacher_id,'⚠️ «'||_h(s.title)||'» testi rejalashtirilgan vaqtda yuborilmadi: Telegram ulanmagan. Kabinetda botni ulang.'
     where exists(select 1 from tg_links l where l.teacher_id=s.teacher_id and l.chat_id>0);
   end if;
   update zl_test_sends set sent_at=now(),result=trim(res) where id=s.id;
 end loop;
 if n>0 then perform _kick_notify(); end if;
 return n;
end $$;
revoke all on function public._ts_tick from public,anon,authenticated;
revoke all on function public.t_ts_targets,public.t_ts_add,public.t_ts_list,public.t_ts_cancel from public;
grant execute on function public.t_ts_targets,public.t_ts_add,public.t_ts_list,public.t_ts_cancel to anon,authenticated,service_role;
select cron.schedule('test-send','*/5 * * * *','select public._ts_tick()');
commit;

-- ⚡ Hozir yuborish (2-migratsiya)
create function public.t_ts_now(p_pin text,p_id bigint)
returns integer language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin);
begin
 update zl_test_sends set send_at=now() where id=p_id and sent_at is null and cancelled_at is null and (teacher_id=t or _is_admin(t));
 if not found then raise exception 'queue_changed'; end if;
 return _ts_tick();
end $$;
revoke all on function public.t_ts_now from public;
grant execute on function public.t_ts_now to anon,authenticated,service_role;

-- ROLLBACK:
-- drop function public.t_ts_now(text,bigint);
-- select cron.unschedule('test-send');
-- drop function public._ts_tick(), public.t_ts_cancel(text,bigint), public.t_ts_list(text,text),
--   public.t_ts_add(text,text,text,text,boolean,boolean,timestamptz), public.t_ts_targets(text,text), public._ts_group(uuid,text);
-- drop table public.zl_test_sends;

-- ⏰ Kabinet: barcha rejalashtirilgan testlar va vaqtini o'zgartirish (3-migratsiya, 2026-12-24)
create or replace function public.t_ts_upcoming(p_pin text)
returns json language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin); adm boolean:=_is_admin(t);
begin
 return coalesce((select json_agg(json_build_object('id',s.id,'test',s.test_id,'title',s.title,'at',s.send_at,'to_group',s.to_group,'to_me',s.to_me,
   'gname',(select name from groups where code=s.group_code),'teacher',(select name from teachers where id=s.teacher_id),'mine',s.teacher_id=t,
   'sent_at',s.sent_at,'cancelled_at',s.cancelled_at,'result',s.result) order by (s.sent_at is null and s.cancelled_at is null) desc, s.send_at)
  from zl_test_sends s where (s.teacher_id=t or adm)
   and ((s.sent_at is null and s.cancelled_at is null) or coalesce(s.sent_at,s.cancelled_at)>now()-interval '3 days')),'[]'::json);
end $$;
create or replace function public.t_ts_move(p_pin text,p_id bigint,p_at timestamptz)
returns boolean language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin);
begin
 if p_at is null or p_at<now()+interval '1 minute' or p_at>now()+interval '90 days' then raise exception 'invalid_time'; end if;
 update zl_test_sends set send_at=p_at where id=p_id and sent_at is null and cancelled_at is null and (teacher_id=t or _is_admin(t));
 if not found then raise exception 'queue_changed'; end if;
 return true;
end $$;
revoke all on function public.t_ts_upcoming(text), public.t_ts_move(text,bigint,timestamptz) from public;
grant execute on function public.t_ts_upcoming(text), public.t_ts_move(text,bigint,timestamptz) to anon,authenticated,service_role;
