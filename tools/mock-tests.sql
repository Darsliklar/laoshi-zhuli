-- 📚 Tayyor HSK mock testlar kutubxonasi (qogoz/mock.js, tools/mock-files.ts). Qayta ishga tushirsa bo'ladi.
-- PDFlar yopiq 'mock-tests' omborida: <id>/q.pdf (savollar), <id>/t.pdf (audio matni va javoblar). Kalit faqat shu jadvalda, RLS yopiq.
-- vis: 'admin' — faqat admin (va yuklagan laoshining o'zi), 'all' — hamma laoshilar; buni faqat admin o'zgartiradi.
-- Bitta laoshiga ochish: Huquqlar → «Mock testlar» (mock_use), yuklashga ruxsat: «Mock test yuklash» (mock_add).
create table if not exists public.mock_tests(
  id text primary key check (id ~ '^H[1-6]-[a-z0-9]{2,8}$'),
  lv int not null check (lv between 1 and 6), std text not null default '3.0' check (std in ('2.0','3.0')), title text not null, ver text,
  rows jsonb not null, key jsonb not null, tm jsonb, wn text,
  vis text not null default 'admin' check (vis in ('admin','all')),
  by_t uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.mock_tests enable row level security;
revoke all on public.mock_tests from anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('mock-tests','mock-tests',false,15728640,array['application/pdf']) on conflict (id) do nothing;
insert into zl_caps(cap,grp,label,ord,kind,act) values('mock_use','🛡 Mock testlar','Tayyor HSK mock testlarni ko''rish va imtihon ochish',165,'grant','view'),
  ('mock_add','🛡 Mock testlar','O''z mock testini yuklash (boshqalarga faqat admin ochadi)',166,'grant','add') on conflict do nothing;

create or replace function public._mock_ok(t uuid, p_id text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select t is not null and exists(select 1 from mock_tests m where m.id=p_id and (m.vis='all' or m.by_t=t or _zl_allow(t,'mock_use')));
$$;

-- Yozish: admin; mock_add huquqli laoshi — faqat o'zinikiga, ko'pi bilan 20 ta
create or replace function public._mock_edit(t uuid, p_id text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select t is not null and (_is_admin(t) or (_zl_allow(t,'mock_add') and case when exists(select 1 from mock_tests where id=p_id) then exists(select 1 from mock_tests where id=p_id and by_t=t) else (select count(*) from mock_tests where by_t=t)<20 end));
$$;

create or replace function public.t_mock_list(p_pin text) returns json language plpgsql stable security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); adm boolean := _is_admin(t);
begin
  return json_build_object('admin',adm,'add',adm or _zl_allow(t,'mock_add'),'items',(select coalesce(json_agg(json_build_object('id',m.id,'lv',m.lv,'std',m.std,'mine',adm or m.by_t=t,'by',case when adm and m.by_t<>t then (select name from teachers where id=m.by_t) end,'title',m.title,'ver',m.ver,'rows',m.rows,'tm',m.tm,'vis',case when adm then m.vis end,'at',m.updated_at) order by m.lv,m.id),'[]') from mock_tests m where _mock_ok(t,m.id)));
end $$;

create or replace function public.t_mock_get(p_pin text, p_id text) returns json language plpgsql stable security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin);
begin
  if not _mock_ok(t,p_id) then raise exception 'no_access'; end if;
  return (select json_build_object('id',id,'lv',lv,'std',std,'ver',ver,'title',title,'rows',rows,'key',key,'tm',tm,'wn',wn) from mock_tests where id=p_id);
end $$;

create or replace function public.t_mock_save(p_pin text, p_body jsonb) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); i text := p_body->>'id'; r jsonb := p_body->'rows'; k jsonb := p_body->'key';
begin
  if not _mock_edit(t,i) then raise exception 'no_access'; end if;
  if jsonb_typeof(r) is distinct from 'array' or jsonb_typeof(k) is distinct from 'object' or length(p_body::text) > 40000 or coalesce(length(trim(p_body->>'title')),0) not between 2 and 120
    or i is null or i !~ '^H[1-6]-[a-z0-9]{2,8}$' or substr(i,2,1) is distinct from p_body->>'lv' or coalesce(p_body->>'std','') not in ('2.0','3.0') then raise exception 'invalid'; end if;
  if jsonb_array_length(r) not between 1 and 40 or exists(select 1 from jsonb_array_elements(r) x where jsonb_typeof(x)<>'array' or jsonb_array_length(x)<>3
    or coalesce(x->>0,'') !~ '^[lrwq]$' or coalesce(x->>1,'') !~ '^([1-9]\d?|100)$' or coalesce(x->>2,'') !~ '^(tf|dc|ord|abc|line|hz|gz(8|11|16)?|m?([2-9]|10))$') then raise exception 'invalid'; end if;
  insert into mock_tests(id,by_t,std,lv,title,ver,rows,key,tm,wn) values(i,t,p_body->>'std',(p_body->>'lv')::int,trim(p_body->>'title'),left(p_body->>'ver',20),r,k,p_body->'tm',left(p_body->>'wn',10))
    on conflict (id) do update set std=excluded.std,title=excluded.title,ver=excluded.ver,rows=excluded.rows,key=excluded.key,tm=excluded.tm,wn=excluded.wn,updated_at=now();
  return json_build_object('ok',true);
end $$;

create or replace function public.t_mock_vis(p_pin text, p_id text, p_vis text) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin);
begin
  if not _is_admin(t) then raise exception 'no_access'; end if; if p_vis is null or p_vis not in ('admin','all') then raise exception 'invalid'; end if;
  update mock_tests set vis=p_vis where id=p_id; if not found then raise exception 'invalid'; end if; return json_build_object('ok',true);
end $$;

create or replace function public.t_mock_del(p_pin text, p_id text) returns json language plpgsql security definer set search_path to 'public' as $$
begin
  if not exists(select 1 from mock_tests where id=p_id) or not _mock_edit(_teacher(p_pin),p_id) then raise exception 'no_access'; end if; delete from mock_tests where id=p_id; return json_build_object('ok',true);
end $$;

-- Faqat mock-files Edge funksiyasi chaqiradi: fayl amaliga ruxsat
create or replace function public.mock_file_ok(p_pin text, p_id text, p_op text) returns boolean language plpgsql stable security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin);
begin
  if p_id is null or p_id !~ '^H[1-6]-[a-z0-9]{2,8}$' then return false; end if;
  return case when p_op='get' then _mock_ok(t,p_id) when p_op in ('put','del') then _mock_edit(t,p_id) else false end;
end $$;

revoke all on function public._mock_ok(uuid,text), public._mock_edit(uuid,text), public.t_mock_list(text), public.t_mock_get(text,text), public.t_mock_save(text,jsonb), public.t_mock_vis(text,text,text), public.t_mock_del(text,text), public.mock_file_ok(text,text,text) from public, anon, authenticated;
grant execute on function public.t_mock_list(text), public.t_mock_get(text,text), public.t_mock_save(text,jsonb), public.t_mock_vis(text,text,text), public.t_mock_del(text,text) to anon, authenticated, service_role;
grant execute on function public.mock_file_ok(text,text,text) to service_role;
