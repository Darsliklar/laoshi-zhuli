-- 👂 O'xshash tovushlar mashqi (hsk-xotira/js/juft.js): o'quvchining har juft bo'yicha natijasi, laoshi guruhda qaysi juft qiyinligini ko'radi
create table if not exists public.juft_stats(
  student_id text not null references public.students(id) on delete cascade, grp text not null, n int not null default 0, ok int not null default 0,
  updated_at timestamptz not null default now(), primary key(student_id,grp));
alter table public.juft_stats enable row level security;
revoke all on public.juft_stats from anon, authenticated;
grant all on public.juft_stats to service_role;

create or replace function public.juft_save(p_tok text, p_stats jsonb) returns boolean language plpgsql security definer set search_path to 'public','extensions' as $$
declare i text; x jsonb; a int; b int;
begin
  if p_tok is null or length(p_tok)<>64 then raise exception 'bad_session'; end if;
  select s.id into i from student_sessions z join students s on s.id=z.student_id
    where z.token_hash=encode(digest(p_tok,'sha256'),'hex') and z.expires_at>now() and s.frozen_at is null;
  if i is null then raise exception 'bad_session'; end if;
  if p_stats is null or jsonb_typeof(p_stats)<>'array' or jsonb_array_length(p_stats)>40 then raise exception 'invalid'; end if;
  for x in select * from jsonb_array_elements(p_stats) loop
    if coalesce(x->>'g','') !~ '^[a-z]{1,4}-[a-z]{1,4}$' or coalesce(x->>'n','') !~ '^\d{1,3}$' or coalesce(x->>'ok','') !~ '^\d{1,3}$' then raise exception 'invalid'; end if;
    a:=(x->>'n')::int; b:=(x->>'ok')::int; if a<1 or b>a then raise exception 'invalid'; end if;
    -- eski xatolar asta-sekin unutiladi: 60 tadan oshsa, avvalgi natija yarmiga tushadi
    insert into juft_stats values(i,x->>'g',a,b,now())
      on conflict(student_id,grp) do update set n=case when juft_stats.n>60 then juft_stats.n/2 else juft_stats.n end+excluded.n,
        ok=case when juft_stats.n>60 then juft_stats.ok/2 else juft_stats.ok end+excluded.ok, updated_at=now();
  end loop;
  return true;
end $$;

create or replace function public.t_juft(p_pin text, p_code text) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin);
begin
  perform _zl_require(t,'reports');
  if t is null or not _can_group(t,p_code) then raise exception 'no_access'; end if;
  return json_build_object(
    'all',(select count(*) from students where group_code=p_code and frozen_at is null),
    'did',(select count(distinct j.student_id) from juft_stats j join students s on s.id=j.student_id where s.group_code=p_code and s.frozen_at is null),
    'rows',(select coalesce(json_agg(z order by z.pct,z.n desc),'[]') from (select j.grp g,sum(j.n)::int n,round(sum(j.ok)*100.0/sum(j.n))::int pct,
      (select coalesce(json_agg(json_build_object('name',q.name,'pct',q.p) order by q.p),'[]') from (select s2.name,round(k.ok*100.0/k.n)::int p from juft_stats k join students s2 on s2.id=k.student_id
        where s2.group_code=p_code and s2.frozen_at is null and k.grp=j.grp and k.n>=6 and k.ok*100<k.n*75 order by 2 limit 8) q) weak
      from juft_stats j join students s on s.id=j.student_id where s.group_code=p_code and s.frozen_at is null group by j.grp) z));
end $$;
revoke all on function public.juft_save(text,jsonb), public.t_juft(text,text) from public;
grant execute on function public.juft_save(text,jsonb), public.t_juft(text,text) to anon, authenticated, service_role;
