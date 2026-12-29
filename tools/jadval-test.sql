-- 🗂 Pinyin testi natijalari. Test oddiy uyga vazifa: homework.tasks[0] = {k:'jadval', sc, n, tn, once}.
-- results.extra: {n, t, b:[[bo'g'in, ohang, tanlangan bo'g'in, tanlangan ohang], …]}. Qayta ishga tushirsa bo'ladi.
alter table public.results add column if not exists extra jsonb;

create or replace function public.submit_results(p_sid text, p_name text, p_avatar text, p_items jsonb)
 returns integer language plpgsql security definer set search_path to 'public' as $function$
declare s students%rowtype; it jsonb; n int := 0;
begin
  select * into s from students where id = p_sid;
  if not found then raise exception 'no_student'; end if;
  update students set last_seen = now(), name = left(coalesce(nullif(trim(p_name),''), s.name), 40), avatar = coalesce(left(p_avatar,16), s.avatar) where id = p_sid;
  if jsonb_typeof(p_items) <> 'array' then return 0; end if;
  for it in select * from jsonb_array_elements(p_items) limit 60 loop
    -- Bir marta topshiriladigan pinyin testi: birinchi natija qoladi
    if it->>'kind' = 'jadval' and it->>'hw' is not null
       and exists (select 1 from results r where r.student_id = p_sid and r.hw_code = left(it->>'hw',12) and r.task_idx = (it->>'task')::int)
       and exists (select 1 from homework h where h.code = left(it->>'hw',12) and h.tasks->((it->>'task')::int)->>'once' = '1') then
      n := n + 1; continue;
    end if;
    insert into results(student_id, group_code, kind, level, lessons, score, acc, pairs, secs, xp, missed, hw_code, task_idx, created_at, extra)
    values (p_sid, s.group_code, left(coalesce(it->>'kind','?'), 20),
      least(greatest(coalesce((it->>'level')::int, 0), 0), 6),
      coalesce((select array_agg(x::int) from jsonb_array_elements_text(case when jsonb_typeof(it->'lessons')='array' then it->'lessons' else '[]' end) x limit 60), '{}'),
      least(greatest(coalesce((it->>'score')::int,0),0),100000), least(greatest(coalesce((it->>'acc')::int,0),0),100),
      least(greatest(coalesce((it->>'pairs')::int,0),0),1000), least(greatest(coalesce((it->>'secs')::int,0),0),36000),
      least(greatest(coalesce((it->>'xp')::int,0),0),2000),
      case when jsonb_typeof(it->'missed')='array' then (select coalesce(jsonb_agg(left(v,20)),'[]') from (select jsonb_array_elements_text(it->'missed') v limit 40) q) else '[]' end,
      left(it->>'hw',12), (it->>'task')::int,
      least(coalesce((it->>'at')::timestamptz, now()), now()),
      case when it->>'kind' = 'jadval' and jsonb_typeof(it->'extra') = 'object' and length((it->'extra')::text) <= 4000 then it->'extra' end);
    n := n + 1;
  end loop;
  return n;
end $function$;

-- Bitta guruhdagi pinyin testlari: birinchi va eng yaxshi natija, urinishlar, eng ko'p adashilganlar
create or replace function public.t_jadval_results(p_pin text, p_code text)
 returns json language plpgsql stable security definer set search_path to 'public' as $function$
declare t uuid := _teacher(p_pin);
begin
  if t is null or not _can_group(t,p_code) then raise exception 'no_access'; end if; perform _zl_require(t,'reports');
  return (select coalesce(json_agg(json_build_object('code',h.code,'title',h.title,'due',h.due,'at',h.created_at,'task',h.tasks->0,
      'st',(select coalesce(json_agg(json_build_object('name',s.name,'did',x.tr>0,'ok',x.ok,'pct',x.pct,'best',x.best,'tr',x.tr,'late',coalesce(h.due is not null and (x.at at time zone 'Asia/Samarkand')::date>h.due,false)) order by s.name),'[]')
        from students s cross join lateral (select count(*)::int tr,(array_agg(r.score order by r.created_at,r.id))[1] ok,(array_agg(r.acc order by r.created_at,r.id))[1] pct,max(r.score) best,min(r.created_at) at from results r where r.student_id=s.id and r.hw_code=h.code and r.kind='jadval') x
        where s.group_code=h.group_code and (s.frozen_at is null or x.tr>0)),
      'bad',(select coalesce(json_agg(json_build_array(z.a,z.b,z.c) order by z.c desc,z.a,z.b),'[]') from (select b->>0 a,b->>2 b,count(*)::int c from results r cross join lateral jsonb_array_elements(case when jsonb_typeof(r.extra->'b')='array' then r.extra->'b' else '[]' end) b where r.hw_code=h.code and r.kind='jadval' and jsonb_typeof(b)='array' and b->>0 is not null and b->>2 is not null group by 1,2 order by 3 desc,1,2 limit 12) z)
     ) order by h.created_at desc),'[]')
     from (select * from homework where group_code=p_code and tasks->0->>'k'='jadval' order by created_at desc limit 50) h);
end $function$;

revoke all on function public.t_jadval_results(text,text) from public;
grant execute on function public.t_jadval_results(text,text) to anon, authenticated, service_role;
