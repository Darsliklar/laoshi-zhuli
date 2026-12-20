-- Cancel only unclaimed or failed deliveries. Keep the original row and admin in a private archive.
create table public.zl_queue_archive(
 id bigint primary key, snapshot jsonb not null, cancelled_at timestamptz not null default now(),
 actor uuid not null, actor_name text
);
alter table public.zl_queue_archive enable row level security;
revoke all on public.zl_queue_archive from public,anon,authenticated;

create function public.t_zl_queue(p_pin text,p_filter text default 'all',p_before bigint default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin);
begin
 if _is_admin(t) is not true then raise exception 'no_access'; end if;
 if p_filter='history' then
  return (select coalesce(jsonb_agg(x order by x.sort_id desc),'[]') from (
   select id sort_id,id::text id,actor_name, cancelled_at, snapshot->>'created_at' created_at,
    left(snapshot->>'text',240) preview,'history' state
   from zl_queue_archive where p_before is null or id<p_before order by id desc limit 51
  ) x);
 end if;
 if p_filter not in ('all','failed','duplicate','waiting') then raise exception 'bad_filter'; end if;
 return (with eligible as (
  select q.*,case when q.tries=99 or (q.tries>=5 and q.tries not between 80 and 84) then 'failed' else 'waiting' end state,
   first_value(q.id) over(partition by q.teacher_id,q.chat_id,q.to_channel,q.text,q.voice_id,q.photo_id,q.btn_text,q.btn_url,q.kb::text,
       (q.created_at at time zone 'Asia/Tashkent')::date order by q.id) original
  from notify_queue q where q.tries=99 or (q.sent_at is null and q.tries<>96)
 ), page as (
  select q.id sort_id,q.id::text id,q.created_at,q.state,left(q.text,240) preview,
    case when q.original<>q.id then q.original::text end duplicate_of,
    case when q.to_channel then 'channel' when q.chat_id<0 then 'group' else 'private' end destination,
    coalesce((select title from group_chats where chat_id=q.chat_id limit 1),
             (select name from teachers where id=q.teacher_id),
             case when q.chat_id is not null then '…'||right(q.chat_id::text,4) end) recipient
  from eligible q where (p_before is null or q.id<p_before) and
   (p_filter='all' or p_filter=q.state or (p_filter='duplicate' and q.id<>q.original))
  order by q.id desc limit 51
 ) select coalesce(jsonb_agg(page order by sort_id desc),'[]') from page);
end $$;

create function public.t_zl_cancel(p_pin text,p_ids bigint[]) returns integer
language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin); n int;
begin
 if _is_admin(t) is not true then raise exception 'no_access'; end if;
 if coalesce(cardinality(p_ids),0) not between 1 and 50 then raise exception 'bad_selection'; end if;
 with moved as (
  delete from notify_queue where id=any(p_ids) and (tries=99 or (sent_at is null and tries<>96))
  returning *
 )
 insert into zl_queue_archive(id,snapshot,actor,actor_name)
 select m.id,to_jsonb(m),t,(select name from teachers where id=t) from moved m;
 get diagnostics n=row_count;
 if n<>cardinality(p_ids) then raise exception 'queue_changed'; end if;
 return n;
end $$;
revoke all on function public.t_zl_cancel(text,bigint[]),public.t_zl_queue(text,text,bigint) from public;
grant execute on function public.t_zl_cancel(text,bigint[]),public.t_zl_queue(text,text,bigint) to anon,authenticated;
