create table public.zl_quiet(id boolean primary key check(id), enabled boolean not null, starts time not null, ends time not null,check(starts<>ends));
insert into public.zl_quiet values(true,false,'22:00','08:00');
create table public.zl_staff_limits (uid text primary key,blocked text[] not null default '{}');
alter table public.zl_quiet enable row level security;
alter table public.zl_staff_limits enable row level security;
revoke all on public.zl_quiet,public.zl_staff_limits from public,anon,authenticated;

create function public.zl_auto_open() returns boolean language sql stable security definer set search_path=public as $$
 with clock as (select (now() at time zone 'Asia/Tashkent')::time as t)
 select not paused and not (enabled and case when starts<ends then t>=starts and t<ends else t>=starts or t<ends end)
 from zl_switch cross join zl_quiet cross join clock
$$;
revoke all on function public.zl_auto_open() from public,anon,authenticated;
grant execute on function public.zl_auto_open() to service_role;
create or replace function public._zl_hold() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.sent_at is null and new.tries=96 and not zl_auto_open() then return null;end if;
 if new.sent_at is null and new.tries<5 and (select paused from zl_switch where id for share) then new.tries:=80+new.tries;end if;
 return new;
end $$;

create function public._zl_require(t uuid,cap text) returns void language plpgsql security definer set search_path=public as $$
begin
 if not _is_admin(t) and exists(select 1 from teachers a join zl_staff_limits b on a.fb_uid=b.uid where a.id=t and cap=any(b.blocked)) then raise exception 'no_access';end if;
end $$;
revoke all on function public._zl_require(uuid,text) from public,anon,authenticated;
do $$
declare f record; original text;
begin
 for f in select p.oid,p.proname,case p.proname when 't_break_plan' then 'breaks' when 't_announce' then 'announce' when 't_lesson_summary' then 'summary' else 'homework' end cap from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('t_break_plan','t_create_homework','t_hw_words','t_announce','t_lesson_summary') loop
  original:=pg_get_functiondef(f.oid);
  if position('t := _teacher(p_pin);' in original)=0 then raise exception 'signature changed %',f.proname;end if;
  execute replace(original,'t := _teacher(p_pin);',format('t := _teacher(p_pin); perform _zl_require(t,%L);',f.cap));
 end loop;
end $$;
create function public.t_zl_limits(p_pin text,p_uid text default null,p_blocked text[] default null) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare t uuid:=_teacher(p_pin);
begin
 if not _is_admin(t) then raise exception 'no_access';end if;
 if p_uid is not null then
  if p_uid!~'^[a-zA-Z0-9_-]{1,128}$' or p_blocked is null or not (p_blocked <@ array['breaks','announce','summary','homework']) then raise exception 'invalid_limits';end if;
  insert into zl_staff_limits values(p_uid,p_blocked) on conflict(uid) do update set blocked=excluded.blocked;
 end if;
 return coalesce((select jsonb_object_agg(uid,blocked) from zl_staff_limits),'{}'::jsonb);
end $$;

create function public.t_zl_panel(p_pin text,p_enabled boolean default null,p_from time default null,p_to time default null) returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare t uuid:=_teacher(p_pin); midnight timestamptz:=date_trunc('day',now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent';
begin
 if not _is_admin(t) then raise exception 'no_access'; end if;
 if p_enabled is not null then
  if p_from is null or p_to is null or p_from=p_to then raise exception 'invalid_hours';end if;
  update zl_quiet set enabled=p_enabled,starts=p_from,ends=p_to where id;
 end if;
 return t_zl_control(p_pin)::jsonb || (select jsonb_build_object('enabled',enabled,'start',to_char(starts,'HH24:MI'),'end',to_char(ends,'HH24:MI'),'open',zl_auto_open()) from zl_quiet)
 || (select jsonb_build_object('sent',count(*)filter(where sent_at>=midnight and tries<>99),
 'waiting',count(*)filter(where sent_at is null and (tries<5 or tries between 80 and 84)),
 'sending',count(*)filter(where sent_at is null and tries=96),
 'failed',count(*)filter(where tries=99 or (sent_at is null and tries>=5 and tries not between 80 and 84 and tries<>96))) from notify_queue)
 || jsonb_build_object('schedule',coalesce((select jsonb_agg(jsonb_build_object('name',g.name,'day',n.day,'time',n.send_time,'count',(select count(*) from _zl_targets(n.group_code))) order by n.day,n.send_time,g.name) from no_lesson n join groups g on g.code=n.group_code where n.notify and n.hw_code is not null and n.sent_at is null and n.day>=_today()),'[]'::jsonb));
end $$;
revoke all on function public.t_zl_panel,public.t_zl_limits from public;
grant execute on function public.t_zl_panel,public.t_zl_limits to anon,authenticated,service_role;