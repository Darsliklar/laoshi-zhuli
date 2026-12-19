-- Group delivery defaults. Queue pause applies to automatic queued sends only.
-- Retry states 80..84 hold prior attempt counts. 96 is claimed by the worker.
create table public.zl_routes(code text primary key references public.groups(code) on delete cascade, mode text not null check(mode in ('group','private','both','none')));
create table public.zl_dispatch(event text, dest bigint, primary key(event,dest));
create table public.zl_switch(id boolean primary key check(id),paused boolean not null);
insert into public.zl_switch values(true,false);
alter table public.zl_routes enable row level security;
alter table public.zl_dispatch enable row level security;
alter table public.zl_switch enable row level security;
revoke all on public.zl_routes,public.zl_dispatch,public.zl_switch from public,anon,authenticated;
create function public._zl_hold() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.sent_at is null and new.tries<5 and (select paused from zl_switch where id for share) then
  new.tries:=80+new.tries;
 end if;
 return new;
end $$;
create trigger zl_hold before insert or update of tries on public.notify_queue for each row execute function public._zl_hold();
create function public.t_zl_control(p_pin text,p_pause boolean default null,p_group text default null,p_mode text default null)
returns json language plpgsql security definer set search_path=public,extensions as $$
declare t uuid:=_teacher(p_pin);
begin
 if not _is_admin(t) then raise exception 'no_access';end if;
 if p_pause is not null then
  update zl_switch set paused=p_pause where id;
  if p_pause then update notify_queue set tries=80+tries where sent_at is null and tries<5;
  else update notify_queue set tries=tries-80 where sent_at is null and tries between 80 and 84;end if;
 end if;
 if p_group is not null then
  insert into zl_routes values(p_group,p_mode) on conflict(code) do update set mode=excluded.mode;
 end if;
 return json_build_object('paused',(select paused from zl_switch),'held',(select count(*) from notify_queue where tries between 80 and 84 and sent_at is null),
 'groups',(select json_agg(json_build_object('code',g.code,'name',g.name,'mode',coalesce(r.mode,'group'),'linked',exists(select 1 from group_chats c where c.group_code=g.code and c.chat_id<0)) order by g.name) from groups g left join zl_routes r on r.code=g.code));
end $$;
create function public._zl_targets(c text) returns table(dest bigint) language sql stable security definer set search_path=public as $$
 with route as (select coalesce((select mode from zl_routes where code=c),'group') mode)
 select chat_id from group_chats,route where group_code=c and chat_id<0 and mode in ('group','both')
 union
 select st.chat_id from students s join student_tg st on st.student_id=s.id cross join route where s.group_code=c and st.chat_id>0 and s.frozen_at is null and not _paused(s.id) and mode in ('private','both')
$$;
create function public._zl_queue(c text,k text,tx text,url text default null) returns integer language plpgsql security definer set search_path=public as $$
declare n int;
begin
 with fresh as (insert into zl_dispatch select k,dest from _zl_targets(c) on conflict do nothing returning dest)
 insert into notify_queue(chat_id,text,btn_text,btn_url) select dest,tx,case when url is not null then '🎮 Vazifani boshlash' end,url from fresh;
 get diagnostics n=row_count;return n;
end $$;
create or replace function public._trg_hw_stg() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if current_setting('zhuli.break_hw',true)=new.code or new.students is not null then return new;end if;
 if _zl_queue(new.group_code,'hw:'||new.code,'📝 <b>Yangi uyga vazifa</b> · '||_h(new.title)||coalesce(E'\n⏰ '||to_char(new.due,'DD.MM.YYYY'),''),'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/#hw/'||new.code)>0 then perform _kick_notify(); end if;
 return new;
end $$;
create or replace function public._offday_tick() returns integer language plpgsql security definer set search_path=public as $$
declare r record;n int:=0;loc timestamp:=now() at time zone 'Asia/Tashkent';
begin
 for r in select a.id,a.group_code,a.hw_code,h.title,h.due,g.name from no_lesson a join homework h on h.code=a.hw_code join groups g on g.code=a.group_code
 where a.notify and a.sent_at is null and a.day=loc::date and loc::time>=a.send_time::time for update of a skip locked loop
  n:=n+_zl_queue(r.group_code,'hw:'||r.hw_code,'🎮 <b>'||_h(r.name)||'</b> · '||_h(r.title)||E'\n⏰ '||to_char(r.due,'DD.MM.YYYY'),'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/#hw/'||r.hw_code);
  update no_lesson set sent_at=now() where id=r.id;
 end loop;
 if n>0 then perform _kick_notify();end if;
 return n;
end $$;
revoke execute on function public._zl_targets(text),public._zl_queue(text,text,text,text),public._zl_hold() from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.t_break_plan(p_pin text,p_rate text,p_confirm jsonb, p_days date[], p_codes text[], p_reason text, p_note text, p_task text, p_kinds jsonb, p_notify boolean, p_time text, p_level integer DEFAULT NULL::integer, p_lessons integer[] DEFAULT NULL::integer[])
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t uuid; adm boolean; codes text[]; c text; d date; b uuid := gen_random_uuid(); lv int; ls int[]; hw text; n int := 0; nh int := 0; allg boolean := false; g record; kinds jsonb; nx int;
used text[]:='{}'; seen text[]:='{}'; blocked text[]:='{}'; skipped int:=0; period text; nout int:=0; total int:=0; targets bigint[]:='{}'; dests bigint[]; plan jsonb; groupname text; first_day date; last_day date;
begin
  if p_rate is null or p_rate not in ('daily','weekly','once') then raise exception 'bad_rate';end if;
  perform pg_advisory_xact_lock(822304);
  t := _teacher(p_pin); adm := _is_admin(t);
  if p_notify is null or p_reason is null or p_task is null then raise exception 'invalid_input';end if;
  if p_days is null or array_length(p_days, 1) is null or array_length(p_days, 1) > 31 then raise exception 'bad_days'; end if;
  if exists (select 1 from unnest(p_days) x where x < _today() or x > _today() + 180) then raise exception 'bad_days'; end if;
  if length(trim(coalesce(p_reason, ''))) < 2 then raise exception 'reason'; end if;
  if p_task not in ('review', 'next', 'none') then raise exception 'bad_task'; end if;
  if coalesce(p_time, '') !~ '^([01]\d|2[0-3]):[0-5]\d$' then raise exception 'bad_time'; end if;
  kinds := case when jsonb_typeof(p_kinds) = 'array' and jsonb_array_length(p_kinds) between 1 and 6 then p_kinds else '[{"k":"memory"},{"k":"tone"},{"k":"write"}]'::jsonb end;
  if p_codes is null or array_length(p_codes, 1) is null then
    if not adm then raise exception 'no_access'; end if;
    select count(*) filter(where not ok) into skipped from (select code,coalesce(jsonb_array_length(nullif(sched->'days','null')),0)>0 ok from groups) a;
    select array_agg(code order by code) into codes from groups where coalesce(jsonb_array_length(nullif(sched->'days','null')),0)>0; allg := true;
  else
    select array_agg(distinct x order by x) into codes from unnest(p_codes) x;
    if array_length(p_days,1)>1 then
      select count(*) into skipped from groups where code=any(codes) and coalesce(jsonb_array_length(nullif(sched->'days','null')),0)=0;
      select array_agg(code order by code) into codes from groups where code=any(codes) and coalesce(jsonb_array_length(nullif(sched->'days','null')),0)>0;
    end if;
    if exists (select 1 from unnest(codes) x where not _can_group(t, x)) then raise exception 'no_access'; end if;
  end if;
  codes:=coalesce(codes,'{}');
  select array_agg(distinct x order by x),min(x),max(x) into p_days,first_day,last_day from unnest(p_days) x;
  if last_day-first_day+1<>cardinality(p_days) then raise exception 'bad_days';end if;
  foreach d in array p_days loop
    foreach c in array codes loop
      select * into g from groups where code = c;
      if g.code is null or exists (select 1 from no_lesson where group_code = c and day = d) then continue; end if;
      -- oraliq tanlansa: faqat guruhning dars kunlari (jadvali bo'lsa)
      if (allg or array_length(p_days, 1) > 1) and jsonb_typeof(g.sched->'days') = 'array' and jsonb_array_length(g.sched->'days') > 0
         and not (g.sched->'days') @> to_jsonb(extract(isodow from d)::int) then continue; end if;
      hw := null; ls := null;
      select coalesce(array_agg(dest order by dest),'{}') into dests from _zl_targets(c);
      if not c=any(seen) then
        seen:=array_append(seen,c);
        if p_notify then
          if cardinality(dests)=0 then blocked:=array_append(blocked,g.name);end if;
          targets:=targets||dests;
        end if;
      end if;
      period:=c||':'||case p_rate when 'daily' then (d-first_day) when 'weekly' then (d-first_day)/7 else 0 end;
      if p_notify and not period=any(used) and p_task <> 'none' and coalesce(g.lang, 'zh') <> 'uz' then
        -- bitta guruh: laoshi tanlagan daraja/darslar; aks holda — so'nggi dars xulosasidan taxmin
        if array_length(codes, 1) = 1 and p_level between 1 and 6 and p_lessons is not null and array_length(p_lessons, 1) between 1 and 4 then
          lv := p_level; ls := p_lessons;
        else
          lv := _off_level(c); nx := _next_lesson(c, lv);
          if p_task = 'next' then ls := array[nx];
          else
            select array_agg(distinct x.lesson) into ls from (select l.lesson from lesson_log l where l.group_code = c and l.level = lv and l.lesson is not null order by l.created_at desc limit 2) x;
          end if;
        end if;
        if ls is not null and exists (select 1 from hsk_lesson_words w where w.level = lv and w.lesson = any(ls)) then
          used:=array_append(used,period);total:=total+cardinality(dests);
          if p_confirm is not null then
          loop hw := _rand_code(6); exit when not exists (select 1 from homework where code = hw); end loop;
          perform set_config('zhuli.break_hw',hw,true);
          insert into homework(code, group_code, title, level, lessons, tasks, due)
            values (hw, c, left(case when p_task = 'review' then '📅 Dam olish kuni: takrorlash' else '📅 Dam olish kuni: yangi so''zlar' end || ' · HSK ' || lv || ', ' || array_to_string(ls, ', ') || '-dars', 80), lv, ls, kinds, d + 3);perform set_config('zhuli.break_hw','',true);end if;
          nh := nh + 1;
        end if;
      end if;
      if p_confirm is not null then insert into no_lesson(batch, day, group_code, reason, note, task, kinds, hw_code, notify, send_time, by_teacher, all_groups)
        values (b, d, c, left(trim(p_reason), 80), nullif(left(trim(coalesce(p_note, '')), 600), ''), p_task, kinds, hw, coalesce(p_notify, true), p_time, t, allg);end if;
      n := n + 1;
    end loop;
  end loop;
  select count(distinct x) into nout from unnest(targets) x;
  plan:=jsonb_build_object('n',n,'hw',nh,'groups',cardinality(seen),'skipped',skipped,'blocked',blocked,'summary',nout,'tasks',total,'paused',(select paused from zl_switch),'rate',p_rate,'signature',md5(row(seen,targets,used,p_days,p_reason,p_note,p_time,p_task,kinds,p_lessons,p_level,p_notify)::text));
  if p_confirm is null then return plan;end if;
  if p_confirm<>plan then raise exception 'preview_changed';end if;
  if p_notify and n>0 then
   foreach c in array seen loop
    perform _zl_queue(c,'break:'||b,'📅 <b>'||_h(p_reason)||'</b> · '||to_char(first_day,'DD.MM.YYYY')||
       case when last_day>first_day then ' – '||to_char(last_day,'DD.MM.YYYY') else '' end||
       E'\nShu davrda dars bo‘lmaydi.'||coalesce(E'\n'||_h(nullif(trim(p_note),'')),''));
   end loop;
   update no_lesson set pre_sent_at=now(),sent_at=case when hw_code is null then now() end where batch=b;
   if nout>0 then perform _kick_notify(); end if;
  end if;
  return plan||jsonb_build_object('ok',true,'batch',b);
end $function$;
CREATE OR REPLACE FUNCTION public.t_offday_add(p_pin text, p_days date[], p_codes text[], p_reason text, p_note text, p_task text, p_kinds jsonb, p_notify boolean, p_time text, p_level integer DEFAULT NULL::integer, p_lessons integer[] DEFAULT NULL::integer[])
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ begin raise exception 'preview_required';end $function$;
revoke all on function public.t_break_plan,public.t_zl_control from public;
grant execute on function public.t_break_plan,public.t_zl_control to anon,authenticated,service_role;
