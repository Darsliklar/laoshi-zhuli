-- Private server RPC. Publishing homework in the cabinet must not enqueue Telegram messages.
create function public.zl_mini_assign(p_chat bigint,p_group text,p_title text,p_level integer,p_lesson integer,p_tasks jsonb,p_due date)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare t uuid; c text;
begin
 select teacher_id into strict t from tg_links where chat_id=p_chat and chat_id>0;
 if not coalesce(_can_group(t,p_group),false) then raise exception 'no_access';end if;
 perform _zl_require(t,'homework');
 if p_level is null or p_level not between 1 and 6 or p_lesson is null or p_lesson not between 1 and (array[15,15,18,20,32,36])[p_level]
 or p_due is null or p_due not between _today() and _today()+180
 or length(trim(coalesce(p_title,''))) not between 1 and 80
 or p_tasks is null or jsonb_typeof(p_tasks)<>'array' or jsonb_array_length(p_tasks) not between 1 and 6
 or exists(select 1 from jsonb_array_elements(p_tasks) x where coalesce(x->>'k','') not in ('memory','tone','write','speed','build','dict'))
 then raise exception 'invalid';end if;
 perform pg_advisory_xact_lock(hashtext('mini.hw.'||p_group));
 if exists(select 1 from homework where group_code=p_group and title=p_title and level=p_level and lessons=array[p_lesson] and tasks=p_tasks and due=p_due and created_at>now()-interval '10 minutes')
 then return jsonb_build_object('duplicate',true);end if;
 loop c:=_rand_code(6);exit when not exists(select 1 from homework where code=c);end loop;
 perform set_config('zhuli.break_hw',c,true);
 insert into homework(code,group_code,title,level,lessons,tasks,due) values(c,p_group,p_title,p_level,array[p_lesson],p_tasks,p_due);
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.zl_mini_assign from public,anon,authenticated;
grant execute on function public.zl_mini_assign to service_role;
