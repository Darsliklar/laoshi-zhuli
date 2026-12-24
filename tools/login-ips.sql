-- 🌐 Kirish IP jurnali: o'quvchi (student_sessions) va xodim (teacher_sessions) har kirganda IP, brauzer va vaqt.
-- IP PostgREST so'rov sarlavhalaridan olinadi (cf-connecting-ip / x-forwarded-for). Edge function orqali kirishda
-- sarlavha mijozniki bo'lmasa src='server' deb belgilanadi va IP yozilmaydi. 90 kundan eski yozuvlar o'chiriladi.
-- Faqat yangi obyektlar. Ko'rish — faqat admin (t_login_ips). Qaytarish — fayl oxirida.
create table public.login_ips(
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('student', 'staff')),
  who text not null,
  ip inet,
  ua text,
  src text
);
create index login_ips_who on public.login_ips(kind, who, at desc);
create index login_ips_ip on public.login_ips(ip);
alter table public.login_ips enable row level security;
revoke all on public.login_ips from public, anon, authenticated;

create function public._login_ip_trg()
returns trigger language plpgsql security definer set search_path = public as $$
declare h json; ip text; ua text; src text := 'web';
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  if h is not null then
    ip := coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), h->>'x-real-ip');
    ua := left(h->>'user-agent', 200);
    if ua ilike 'Deno%' or ua ilike 'supabase-%' or ua ilike 'node%' then src := 'server'; ip := null; end if;
  else src := 'server'; end if;
  begin
    insert into login_ips(kind, who, ip, ua, src)
    values (case when TG_TABLE_NAME = 'student_sessions' then 'student' else 'staff' end,
      case when TG_TABLE_NAME = 'student_sessions' then new.student_id else new.teacher_id::text end,
      nullif(trim(ip), '')::inet, ua, src);
  exception when others then null;   -- jurnal kirishni hech qachon to'xtatmasin
  end;
  if random() < 0.02 then delete from login_ips where at < now() - interval '90 days'; end if;
  return null;
end $$;
create trigger login_ip_trg after insert on public.student_sessions for each row execute function public._login_ip_trg();
create trigger login_ip_trg after insert on public.teacher_sessions for each row execute function public._login_ip_trg();

-- Admin: oxirgi kirishlar (o'quvchi yoki xodim bo'yicha, yoki IP bo'yicha qidirish)
create function public.t_login_ips(p_pin text, p_who text default null, p_ip text default null, p_limit int default 100)
returns json language plpgsql stable security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin
  if t is null or not _is_admin(t) then raise exception 'no_access'; end if;
  return coalesce((select json_agg(x order by x.at desc) from (
    select l.at, l.kind, l.who, host(l.ip) ip, l.ua, l.src,
      coalesce((select s.name from students s where s.id = l.who), (select te.name from teachers te where te.id::text = l.who)) name
    from login_ips l
    where (p_who is null or l.who = p_who) and (p_ip is null or l.ip = p_ip::inet)
    order by l.at desc limit least(greatest(coalesce(p_limit, 100), 1), 500)) x), '[]'::json);
end $$;
revoke all on function public.t_login_ips(text,text,text,int), public._login_ip_trg() from public;
grant execute on function public.t_login_ips(text,text,text,int) to anon, authenticated, service_role;

-- 2026-12-24 yangilanishlari (jonli bazadagi oxirgi holat):
-- 1) trigger to_jsonb(new) bilan (ikki jadval ustunlari bitta ifodada xato bergan),
-- 2) edge function x-client-ip / x-client-ua sarlavhalari (src='edge'), 3) t_login_ips: grp, fb_uid, volatile.
create or replace function public._login_ip_trg()
returns trigger language plpgsql security definer set search_path = public as $$
declare h json; ip text; ua text; src text := 'web'; r jsonb := to_jsonb(new);
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  if h is not null then
    ua := left(h->>'user-agent', 200);
    if (h->>'x-client-ip') is not null then
      src := 'edge'; ip := h->>'x-client-ip'; ua := coalesce(left(nullif(h->>'x-client-ua', ''), 200), ua);
    elsif ua ilike 'Deno%' or ua ilike 'supabase-%' or ua ilike 'node%' or coalesce(h->>'x-client-info','') ilike '%deno%' then
      src := 'server'; ip := null;
    else
      ip := coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), h->>'x-real-ip');
    end if;
  else src := 'server'; end if;
  begin
    insert into login_ips(kind, who, ip, ua, src)
    values (case when TG_TABLE_NAME = 'student_sessions' then 'student' else 'staff' end,
      coalesce(r->>'student_id', r->>'teacher_id', '?'), nullif(trim(ip), '')::inet, ua, src);
  exception when others then raise warning 'login_ips: %', sqlerrm;
  end;
  if random() < 0.02 then delete from login_ips where at < now() - interval '90 days'; end if;
  return null;
end $$;
create or replace function public.t_login_ips(p_pin text, p_who text default null, p_ip text default null, p_limit int default 100)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin
  if t is null or not _is_admin(t) then raise exception 'no_access'; end if;
  return coalesce((select json_agg(x order by x.at desc) from (
    select l.at, l.kind, l.who, host(l.ip) ip, l.ua, l.src,
      coalesce((select s.name from students s where s.id = l.who), (select te.name from teachers te where te.id::text = l.who)) name,
      (select s.group_code from students s where s.id = l.who) grp,
      (select te.fb_uid from teachers te where te.id::text = l.who) fb_uid
    from login_ips l
    where (p_who is null or l.who = p_who) and (p_ip is null or l.ip = p_ip::inet)
    order by l.at desc limit least(greatest(coalesce(p_limit, 100), 1), 500)) x), '[]'::json);
end $$;
revoke all on function public._login_ip_trg() from public;

-- ROLLBACK:
-- drop trigger login_ip_trg on public.student_sessions; drop trigger login_ip_trg on public.teacher_sessions;
-- drop function public.t_login_ips(text,text,text,int), public._login_ip_trg();
-- drop table public.login_ips;
