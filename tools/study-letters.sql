-- 📄 Ma'lumotnoma (在读证明): o'quvchi haqiqatan o'qiyotgani haqida hujjat. QR → sertifikat/malumotnoma.html?id=… shu yozuvni ko'rsatadi.
-- Beruvchi: admin yoki «🛡 Sertifikatlar» (cert_edit) huquqi bor xodim. Pasport, telefon va tug'ilgan sana saqlanmaydi.
create table if not exists public.study_letters(
  id uuid primary key default gen_random_uuid(), yr int not null, num int not null,
  group_code text not null, gname text not null, sid text not null, name text not null,
  course text not null default 'zh' check (course in ('zh','uz')), level int check (level between 1 and 6),
  since date not null, sched jsonb, issued_by uuid, issued_at date not null, until date not null,
  revoked_at timestamptz, created_at timestamptz not null default now(), unique(yr,num));
create index if not exists study_letters_group on public.study_letters(group_code, created_at desc);
alter table public.study_letters enable row level security;
revoke all on public.study_letters from anon, authenticated;
grant all on public.study_letters to service_role;

create or replace function public.t_letter_issue(p_pin text,p_zgid text,p_sid text,p_name text,p_course text,p_level int,p_since date,p_days int) returns json
language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin); g groups; nm text:=left(trim(regexp_replace(coalesce(p_name,''),'\s+',' ','g')),80); d date:=(now() at time zone 'Asia/Tashkent')::date; n int; i uuid; y int;
begin
  if t is null or not _zl_allow(t,'cert_edit') then raise exception 'no_access'; end if;
  select * into g from groups where zhuli_gid=p_zgid limit 1;
  if g.code is null then raise exception 'not_found'; end if;
  if g.frozen_at is not null or not exists(select 1 from students where group_code=g.code and zhuli_sid=p_sid and frozen_at is null) then raise exception 'not_studying'; end if;
  if length(nm)<3 or p_course is null or p_course not in ('zh','uz') or (p_level is not null and p_level not between 1 and 6)
     or p_since is null or p_since>d or p_since<date '2005-01-01' or p_days is null or p_days not between 7 and 365 then raise exception 'invalid'; end if;
  y:=extract(year from d); perform pg_advisory_xact_lock(hashtext('study_letters'));
  select coalesce(max(num),0)+1 into n from study_letters where yr=y;
  insert into study_letters(yr,num,group_code,gname,sid,name,course,level,since,sched,issued_by,issued_at,until)
  values(y,n,g.code,left(g.name,120),p_sid,nm,p_course,p_level,p_since,
    case when jsonb_typeof(g.sched->'days')='array' and jsonb_array_length(g.sched->'days')>0 then jsonb_build_object('days',g.sched->'days','time',left(coalesce(g.sched->>'time',''),5)) end,t,d,d+p_days) returning id into i;
  return json_build_object('id',i,'no',y||'/'||lpad(n::text,3,'0'));
end $$;

create or replace function public.t_letter_list(p_pin text) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin);
begin
  if t is null or not _zl_allow(t,'cert_edit') then raise exception 'no_access'; end if;
  return coalesce((select json_agg(z) from (select l.id,l.yr||'/'||lpad(l.num::text,3,'0') as no,l.name,l.gname,l.issued_at,l.until,l.revoked_at is not null as revoked,(select name from teachers where id=l.issued_by) as by
    from study_letters l order by l.created_at desc limit 40) z),'[]'::json);
end $$;

create or replace function public.t_letter_revoke(p_pin text,p_id uuid) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin);
begin
  if t is null or not _zl_allow(t,'cert_edit') then raise exception 'no_access'; end if;
  update study_letters set revoked_at=now() where id=p_id and revoked_at is null; if not found then raise exception 'queue_changed'; end if; return true;
end $$;

-- Hamma uchun: faqat to'liq havola (tasodifiy id) bilan, hujjatda yozilganidan ortig'i berilmaydi
create or replace function public.study_letter(p_id uuid) returns json language sql stable security definer set search_path to 'public' as $$
  select json_build_object('no',yr||'/'||lpad(num::text,3,'0'),'name',name,'course',course,'level',level,'since',since,'sched',sched,'issued_at',issued_at,'until',until,
    'revoked',revoked_at is not null,'expired',until<(now() at time zone 'Asia/Tashkent')::date) from study_letters where id=p_id $$;
revoke all on function public.t_letter_issue(text,text,text,text,text,int,date,int), public.t_letter_list(text), public.t_letter_revoke(text,uuid), public.study_letter(uuid) from public;
grant execute on function public.t_letter_issue(text,text,text,text,text,int,date,int), public.t_letter_list(text), public.t_letter_revoke(text,uuid), public.study_letter(uuid) to anon, authenticated, service_role;
