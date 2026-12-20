begin;
-- The calendar day stays unchanged. Only the notification moves.
alter table public.no_lesson add column delivery_day date;
create function public.t_zl_move(p_pin text,p_id bigint,p_old timestamp,p_new timestamp)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
declare who uuid:=_teacher(p_pin); n no_lesson; deadline date;
begin
 if not coalesce(_is_admin(who),false) then raise exception 'no_access';end if;
 select * into strict n from no_lesson where id=p_id for update;
 if n.sent_at is not null or n.notify is not true or n.hw_code is null
    or (coalesce(n.delivery_day,n.day)+n.send_time::time) is distinct from p_old
    then raise exception 'queue_changed';end if;
 select due into strict deadline from homework where code=n.hw_code;
 if p_new is null or not isfinite(p_new) or p_new<>date_trunc('minute',p_new)
   or p_new<=clock_timestamp() at time zone 'Asia/Tashkent'
   or p_new::date>deadline then raise exception 'invalid_time';end if;
 update no_lesson set delivery_day=p_new::date,send_time=to_char(p_new,'HH24:MI') where id=p_id;
 return true;
end $$;
revoke all on function public.t_zl_move from public;
grant execute on function public.t_zl_move to anon,authenticated,service_role;
do $patch$
declare src text;
begin
 src:=pg_get_functiondef('public._offday_tick()'::regprocedure);
 if position('a.day=loc::date' in src)=0 then raise exception 'unexpected timer';end if;
 execute replace(src,'a.day=loc::date','coalesce(a.delivery_day,a.day)=loc::date');
 select pg_get_functiondef(oid) into strict src from pg_proc where proname='t_zl_panel' and pronamespace='public'::regnamespace;
 if position('''day'',n.day' in src)=0 or position('n.day>=_today()' in src)=0 then raise exception 'unexpected panel';end if;
 src:=replace(src,'''day'',n.day','''id'',n.id,''day'',coalesce(n.delivery_day,n.day)');
 src:=replace(src,'order by n.day,','order by coalesce(n.delivery_day,n.day),');
 execute replace(src,'n.day>=_today()','coalesce(n.delivery_day,n.day)>=_today()');
end $patch$;

-- One alert per confirmed departure. A new join starts a new cycle.
create table public.zl_departures(chat_id bigint,actor bigint,at timestamptz default now(),primary key(chat_id,actor));
alter table public.zl_departures enable row level security;
revoke all on public.zl_departures from public,anon,authenticated;
create function public._zl_membership(p_chat bigint,p_actor bigint,p_present boolean)
returns boolean language plpgsql security definer set search_path=public as $$
declare group_name text;
begin
 if p_chat>=0 or p_actor<=0 or p_present is null then return false;end if;
 if p_present then
   delete from zl_departures where chat_id=p_chat and actor=p_actor;
   return false;
 end if;
 select g.name into group_name from group_chats c join groups g on g.code=c.group_code
 join tg_links l on l.teacher_id=g.teacher_id where c.chat_id=p_chat and l.chat_id=p_actor and g.frozen_at is null;
 if group_name is null then return false;end if;
 insert into zl_departures(chat_id,actor) values(p_chat,p_actor) on conflict do nothing;
 if not found then return false;end if;
 insert into notify_queue(teacher_id,text)
 select t.id,'⚠️ '||_h(group_name)||' — biriktirilgan laoshi Telegram guruhidan chiqdi. Kabinetda guruhni tekshiring.'
 from teachers t where _is_admin(t.id) and exists(select 1 from tg_links l where l.teacher_id=t.id and l.chat_id>0);
 return true;
end $$;
revoke all on function public._zl_membership from public,anon,authenticated;
grant execute on function public._zl_membership to service_role;
-- Per-chat options and an explicit transfer handshake. No default changes to existing groups.
create table public.zl_chat_policy(
 code text primary key,lang text check(lang in ('uz','zh','ru','en')),
 quiet boolean not null,starts time not null,ends time not null,
 reminders boolean not null, homework boolean not null, pin boolean not null,version int default 1 not null);
create table public.zl_chat_move(
 code text primary key,old_chat bigint not null,token text unique not null,
 expires timestamptz not null, new_chat bigint,title text,actor bigint);
create table public.zl_chat_log(
 code text,at timestamptz default now(),author uuid,previous jsonb,next_chat bigint,title text,decision text,ids bigint[]);
alter table public.zl_chat_policy enable row level security;
alter table public.zl_chat_move enable row level security;
alter table public.zl_chat_log enable row level security;
revoke all on public.zl_chat_policy,public.zl_chat_move,public.zl_chat_log from public,anon,authenticated;
grant select on public.zl_chat_policy to service_role;
grant delete,select on public.zl_departures to service_role;

create function public._zl_chat_open(p_code text,p_kind text) returns boolean
language sql stable security definer set search_path=public as $$
 select coalesce((select
 (case p_kind when 'hw' then homework when 'reminder' then reminders else true end)
 and not (quiet and (case when starts<ends then clk>=starts and clk<ends else clk>=starts or clk<ends end))
 from zl_chat_policy cross join (select (now() at time zone 'Asia/Tashkent')::time clk) t where code=p_code),true)
$$;
revoke all on function public._zl_chat_open from public,anon,authenticated;
grant execute on function public._zl_chat_open to service_role;
-- Exclude quiet groups before limiting the batch. Recheck before claiming.
create function public._zl_ready(q notify_queue) returns boolean language sql stable security definer set search_path=public as $$
 select not exists(select 1 from group_chats c where c.chat_id=q.chat_id and not _zl_chat_open(c.group_code,
 case when coalesce(q.btn_url,'') like '%#hw/%' or coalesce(q.kb::text,'') like '%#hw/%' then 'hw' else 'reminder' end))
$$;
create function public._zl_batch() returns setof notify_queue language sql stable security definer set search_path=public as $$
 select q.* from notify_queue q where q.sent_at is null and q.tries<5 and _zl_ready(q) and zl_auto_open() order by id limit 80
$$;
revoke all on function public._zl_ready,public._zl_batch from public,anon,authenticated;
grant execute on function public._zl_batch to service_role;
create function public._zl_check_claim() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.tries=96 and not _zl_ready(new) then return null; end if;
 return new;
end $$;
create trigger zl_check_policy before update of tries on public.notify_queue for each row execute function public._zl_check_claim();

create function public._zl_pair(p_token text,p_actor bigint,p_chat bigint,p_title text)
returns boolean language plpgsql security definer set search_path=public as $$
begin
 if p_actor is null or p_actor<=0 or p_chat is null or p_chat>=0 then return false;end if;
 update zl_chat_move m set new_chat=p_chat,title=left(p_title,120),actor=p_actor
 where m.token=p_token and m.expires>now() and m.new_chat is null and p_chat<>m.old_chat
 and not exists(select 1 from group_chats where chat_id=p_chat)
 and exists(select 1 from groups g join tg_links l on g.teacher_id=l.teacher_id
 where g.code=m.code and l.chat_id=p_actor and g.frozen_at is null);
 return found;
end $$;
revoke all on function public._zl_pair from public,anon,authenticated;
grant execute on function public._zl_pair to service_role;

create function public.t_zl_chat(p_pin text,p_code text,p_op text default 'read',p_args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare t uuid:=_teacher(p_pin); g groups; c group_chats; m zl_chat_move; pref zl_chat_policy;
 ids bigint[]; revision text; old_title text;
begin
 if _is_admin(t) is not true then raise exception 'no_access';end if;
 select * into strict g from groups where code=p_code for update;
 select * into c from group_chats where group_code=p_code for update;
 select * into pref from zl_chat_policy where code=p_code;
 if p_op='save' then
  if (p_args->>'version')::int is distinct from coalesce(pref.version,0) or p_args->>'lang' is null
  or ((p_args->>'quiet')::boolean and (p_args->>'from')::time=(p_args->>'to')::time)
  then raise exception 'changed';end if;
  insert into zl_chat_policy values(p_code,p_args->>'lang',(p_args->>'quiet')::boolean,
    (p_args->>'from')::time,(p_args->>'to')::time,(p_args->>'reminders')::boolean,(p_args->>'homework')::boolean,(p_args->>'pin')::boolean,coalesce(pref.version,0)+1)
  on conflict(code) do update set lang=excluded.lang,quiet=excluded.quiet,starts=excluded.starts,ends=excluded.ends,
   reminders=excluded.reminders,homework=excluded.homework,pin=excluded.pin,version=excluded.version returning * into pref;
 elsif p_op='begin' then
  if c.chat_id is null or c.chat_id>=0 or g.teacher_id is null or c.chat_id is distinct from (p_args->>'old')::bigint then raise exception 'changed';end if;
  insert into zl_chat_move(code,old_chat,token,expires)
   values(p_code,c.chat_id,upper(replace(gen_random_uuid()::text,'-','')),now()+interval '15 minutes')
   on conflict(code) do update set old_chat=excluded.old_chat,token=excluded.token,expires=excluded.expires,new_chat=null,title=null,actor=null;
 elsif p_op='cancel' then
  delete from zl_chat_move where code=p_code and token=p_args->>'token';
 end if;
 select * into m from zl_chat_move where code=p_code and expires>now() and old_chat=c.chat_id for update;
 if m.new_chat is not null then
  if p_op in ('archive','move') then
   perform pg_advisory_xact_lock(m.new_chat);
   lock table notify_queue in share row exclusive mode;
   if m.token is distinct from p_args->>'token' or m.new_chat is distinct from (p_args->>'next')::bigint
   or c.chat_id is distinct from (p_args->>'old')::bigint or exists(select 1 from group_chats where chat_id=m.new_chat)
   or not exists(select 1 from tg_links where teacher_id=g.teacher_id and chat_id=m.actor)
   or exists(select 1 from notify_queue where chat_id=c.chat_id and tries=96 and sent_at is null)
   then raise exception 'changed';end if;
  end if;
  select coalesce(array_agg(id order by id),'{}') into ids from notify_queue
   where chat_id=c.chat_id and sent_at is null and (tries<5 or tries between 80 and 84);
  revision:=array_to_string(ids,',');
  if p_op in ('archive','move') then
   if revision is distinct from p_args->>'revision' then raise exception 'changed';end if;
   insert into zl_chat_log(code,author,previous,next_chat,title,decision,ids) values(p_code,t,to_jsonb(c)-'link_code',m.new_chat,m.title,p_op,ids);
   if p_op='move' then
     update notify_queue set chat_id=m.new_chat where id=any(ids);
   else
     with archived as (delete from notify_queue where id=any(ids) returning *)
      insert into zl_queue_archive(id,snapshot,actor,actor_name) select a.id,to_jsonb(a),t,(select name from teachers where id=t) from archived a;
   end if;
   update group_chats set chat_id=m.new_chat,title=m.title,linked_at=now(),link_code=null where group_code=p_code;
   delete from zl_chat_move where code=p_code;
   return jsonb_build_object('ok',true);
  end if;
 elsif p_op in ('archive','move') then raise exception 'changed';
 end if;
 return jsonb_build_object('lang',coalesce(pref.lang,g.lang,'uz'),'prefs',to_jsonb(pref),'old',c.chat_id,'title',c.title,
  'pair',to_jsonb(m),'pending',cardinality(ids),'revision',revision,
  'log',(select jsonb_agg(x) from (select previous->>'title' as old,title,at,decision from zl_chat_log where code=p_code order by at desc limit 10)x));
end $$;
revoke all on function public.t_zl_chat from public;
grant execute on function public.t_zl_chat to anon,authenticated,service_role;
commit;
