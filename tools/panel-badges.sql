-- Return counts only. Teacher inbox counts come from the signed-in user's own Firebase subscription.
create or replace function public.t_panel_badges(p_pin text) returns jsonb
language plpgsql security definer set search_path=public,extensions as $$
declare t uuid:=_teacher(p_pin); h jsonb; bad integer; warn integer;
begin
 if t is null or _is_admin(t) is not true then raise exception 'no_access'; end if;
 select v::jsonb into h from app_secrets where k='health_last';
 select count(*) filter(where c->>'ok'='false'),
        count(*) filter(where c->>'ok'='true' and c->>'warn'='true')
 into bad,warn from jsonb_array_elements(case when jsonb_typeof(h->'checks')='array' then h->'checks' else '[]'::jsonb end) c;
 if h->>'ok'='false' and bad=0 then bad:=1; end if;
 if h->>'warn'='true' and warn=0 and bad=0 then warn:=1; end if;
 if h is null or (h->>'at')::timestamptz < now()-interval '30 hours' then warn:=warn+1; end if;
 return jsonb_build_object(
  'apps',(select count(*) from applications where status='new'),
  'failed',(select count(*) from notify_queue where tries=99 or (sent_at is null and tries>=5 and tries not between 80 and 84 and tries<>96)),
  'bad',bad,'warn',warn,'paused',(select paused from zl_switch where id));
end $$;
revoke all on function public.t_panel_badges(text) from public;
grant execute on function public.t_panel_badges(text) to anon,authenticated;
