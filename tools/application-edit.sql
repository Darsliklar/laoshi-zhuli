alter table public.applications add column email text;

create function public.t_app_edit(p_pin text,p_id bigint,p_seen timestamptz,p_changes jsonb)
returns json language plpgsql security definer set search_path=public,extensions as $$
declare
  t uuid:=_teacher(p_pin);
  a applications; b applications; k text; v text; oldph text; newph text;
  detached boolean:=false;
begin
  if t is null or _is_admin(t) is not true then raise exception 'no_access'; end if;
  if jsonb_typeof(p_changes) is distinct from 'object' or p_changes='{}' then raise exception 'bad_changes'; end if;
  select * into a from applications where id=p_id for update;
  if not found or a.handled_at is distinct from p_seen then raise exception 'stale'; end if;
  for k,v in select * from jsonb_each_text(p_changes) loop
    if k not in ('name','phone','email','tg','age','course','target','studied','duration','level','hsk_cert','goal','time_pref','days','source','note','lang')
       or jsonb_typeof(p_changes->k)<>'string' then raise exception 'bad_changes'; end if;
    v:=btrim(v);
    if length(v)>(case k when 'name' then 80 when 'tg' then 40 when 'note' then 1000 else 254 end) then raise exception 'too_long'; end if;
    if k='name' and length(v)<2 then raise exception 'bad_name'; end if;
    if k='lang' and v not in ('uz','ru','en','zh') then raise exception 'bad_lang'; end if;
    if k='email' and v<>'' and v !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'bad_email'; end if;
    if k='tg' and v<>'' and v !~ '^@?[A-Za-z0-9_]{4,32}$' then raise exception 'bad_tg'; end if;
    if k='phone' then
      v:=regexp_replace(v,'[ ()-]','','g');
      if v !~ '^\+?[0-9]{9,15}$' then raise exception 'bad_phone'; end if;
      newph:=replace(v,'+','');
      if length(newph)=9 then newph:='998'||newph; end if;
      if newph like '998%' and length(newph)<>12 then raise exception 'bad_phone'; end if;
      v:='+'||newph;
      oldph:=regexp_replace(a.phone,'[^0-9]','','g');
      if length(oldph)=9 then oldph:='998'||oldph; end if;
      if oldph is distinct from newph then
        delete from app_links where app_id=p_id;
        detached:=found;
      end if;
    end if;
    p_changes:=p_changes||jsonb_build_object(k,v);
  end loop;
  b:=jsonb_populate_record(a,p_changes);
  update applications set name=b.name,phone=b.phone,email=nullif(b.email,''),tg=b.tg,age=b.age,
    course=b.course,target=b.target,studied=b.studied,duration=b.duration,level=b.level,hsk_cert=b.hsk_cert,
    goal=b.goal,time_pref=b.time_pref,days=b.days,source=b.source,note=b.note,lang=b.lang,
    handled_by=(select name from teachers where id=t),handled_at=clock_timestamp() where id=p_id;
  return json_build_object('ok',true,'detached',detached);
end $$;
grant execute on function public.t_app_edit(text,bigint,timestamptz,jsonb) to anon,authenticated;
CREATE OR REPLACE FUNCTION public.t_apps(p_pin text, p_status text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare t uuid;
begin
  t := _teacher(p_pin);
  if not _is_admin(t) then raise exception 'no_access'; end if;
  return (select coalesce(json_agg(row_to_json(a) order by a.created_at desc), '[]') from
    (select id, created_at, name, phone, email, tg, age, course, target, studied, duration, level, hsk_cert, goal, time_pref, days, source, note, lang, status, admin_note, handled_by, handled_at, test_level, test, lt
     from applications where p_status is null or status = p_status order by created_at desc limit 500) a);
end $function$
;
