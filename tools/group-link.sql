-- Only tg-notify can claim a chat. Never detach or replace an existing link here.
begin;
create function public._zl_link_teacher(p_chat bigint,p_actor bigint,p_code text,p_title text)
returns boolean language plpgsql security definer set search_path=public,extensions as $$
declare c text;
begin
 if p_chat is null or p_chat>=0 or p_actor is null or p_actor<=0 or p_code is null then return false; end if;
 perform pg_advisory_xact_lock(p_chat);
 if exists(select 1 from group_chats where chat_id=p_chat) then return false; end if;
 select x.group_code into strict c from group_chats x
 join groups g on g.code=x.group_code
 join tg_links t on t.teacher_id=g.teacher_id
 where x.link_code=p_code and x.link_at between now()-interval '24 hours' and now()
 and x.chat_id is null and t.chat_id=p_actor and g.frozen_at is null
 for update of x,g,t;
 update group_chats set chat_id=p_chat,title=left(p_title,120),link_code=null,linked_at=now()
 where group_code=c and link_code=p_code and chat_id is null;
 return found;
exception when no_data_found or too_many_rows or unique_violation then return false;
end $$;
revoke all on function public._zl_link_teacher from public,anon,authenticated;
grant execute on function public._zl_link_teacher to service_role;

-- Deduplicate join updates without retaining message text or link codes.
create table public.zl_join_hint(chat_id bigint primary key,at timestamptz not null);
alter table public.zl_join_hint enable row level security;
revoke all on public.zl_join_hint from public,anon,authenticated;
create function public._zl_join_hint(p_chat bigint) returns boolean
language plpgsql security definer set search_path=public as $$
begin
 if p_chat is null or p_chat>=0 or not coalesce(zl_auto_open(),false)
 or exists(select 1 from group_chats where chat_id=p_chat) then return false; end if;
 insert into zl_join_hint values(p_chat,now()) on conflict(chat_id) do update set at=now()
 where zl_join_hint.at<now()-interval '24 hours';
 return found;
end $$;
revoke all on function public._zl_join_hint from public,anon,authenticated;
grant execute on function public._zl_join_hint to service_role;

create function public._zl_teacher_code(p_actor bigint,p_group text)
returns text language plpgsql security definer set search_path=public,extensions as $$
declare v text;
begin
 if p_actor is null or p_actor<=0 or not exists(
   select 1 from groups g join tg_links t on t.teacher_id=g.teacher_id
   where g.code=p_group and t.chat_id=p_actor and g.frozen_at is null
 ) then return null; end if;
 insert into group_chats(group_code,link_code,link_at)
 values(p_group,upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),now())
 on conflict(group_code) do update set
 link_code=case when group_chats.link_at>now()-interval '23 hours' and group_chats.link_code is not null then group_chats.link_code else excluded.link_code end,
 link_at=case when group_chats.link_at>now()-interval '23 hours' and group_chats.link_code is not null then group_chats.link_at else excluded.link_at end
 where group_chats.chat_id is null returning link_code into v;
 return v;
end $$;
revoke all on function public._zl_teacher_code from public,anon,authenticated;
grant execute on function public._zl_teacher_code to service_role;
commit;
