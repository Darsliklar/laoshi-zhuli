-- 🐞 «Muammo bor» (shared/bug.js): xodim xabari bot orqali adminlarga boradi (chinese-content-manager worker/rest.js, /bug), ro'yxat Kabinetda
create table if not exists public.bug_reports(
  id uuid primary key default gen_random_uuid(), num bigint generated always as identity, by_t uuid, by_name text not null, page text not null, text text not null, info jsonb,
  has_img boolean not null default false, status text not null default 'open' check (status in ('open','done')), answer text, created_at timestamptz not null default now(), done_at timestamptz, done_by uuid);
create index if not exists bug_reports_time on public.bug_reports(status, created_at desc);
alter table public.bug_reports enable row level security;
revoke all on public.bug_reports from anon, authenticated;
grant all on public.bug_reports to service_role;

create or replace function public.bug_new(p_pin text, p_page text, p_text text, p_info jsonb, p_img boolean) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin); nm text; i uuid; n bigint;
begin
  select name into nm from teachers where id=t; if nm is null then raise exception 'no_access'; end if;
  if length(btrim(coalesce(p_text,'')))<3 or length(coalesce(p_info,'{}')::text)>6000 then raise exception 'invalid'; end if;
  if (select count(*) from bug_reports where by_t=t and created_at>now()-interval '1 day')>=20 then raise exception 'too_many'; end if;
  insert into bug_reports(by_t,by_name,page,text,info,has_img) values(t,nm,left(coalesce(p_page,''),120),left(btrim(p_text),1000),p_info,coalesce(p_img,false)) returning id,num into i,n;
  return json_build_object('id',i,'num',n,'name',nm);
end $$;
create or replace function public.bug_close(p_pin text, p_t uuid, p_id uuid, p_answer text) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=coalesce(p_t,_teacher(p_pin)); r bug_reports;
begin
  if not coalesce(_is_admin(t),false) then raise exception 'no_access'; end if;
  update bug_reports set status='done',done_at=now(),done_by=t,answer=nullif(left(btrim(coalesce(p_answer,'')),500),'') where id=p_id and status='open' returning * into r;
  if r.id is null then return null; end if;
  return json_build_object('num',r.num,'by_t',r.by_t,'text',r.text,'answer',r.answer);
end $$;
-- Admin hammasini, xodim faqat o'zinikini ko'radi
create or replace function public.t_bugs(p_pin text) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin); adm boolean:=coalesce(_is_admin(t),false);
begin
  return json_build_object('admin',adm,'open',(select count(*) from bug_reports where status='open' and (adm or by_t=t)),
    'rows',(select coalesce(json_agg(x),'[]') from (select id,num,by_name,page,text,case when adm then info end as info,has_img,status,answer,created_at,done_at from bug_reports where adm or by_t=t order by (status='open') desc, created_at desc limit 60) x));
end $$;
revoke all on function public.bug_new(text,text,text,jsonb,boolean), public.bug_close(text,uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.bug_new(text,text,text,jsonb,boolean), public.bug_close(text,uuid,uuid,text) to service_role;
revoke all on function public.t_bugs(text) from public; grant execute on function public.t_bugs(text) to anon, authenticated, service_role;
