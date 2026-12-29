-- 📷 Javob varag'i shablonlari (qogoz/): laoshi o'zi tuzgan savol tartibini saqlaydi, istasa boshqa laoshilarga ochadi.
-- body = {"lv":0–6,"rows":[[bo'lim, soni, turi], …]}. Javoblar kaliti saqlanmaydi. Qaytarish: drop function t_paper_tpl_*; drop table paper_tpl.
create table if not exists public.paper_tpl (
  id uuid primary key default gen_random_uuid(), teacher_id uuid not null references public.teachers(id) on delete cascade,
  name text not null check (length(name) between 1 and 80), body jsonb not null, shared boolean not null default false, at timestamptz not null default now());
create index if not exists paper_tpl_teacher on public.paper_tpl(teacher_id);
alter table public.paper_tpl enable row level security;
revoke all on public.paper_tpl from public, anon, authenticated;

create or replace function public._paper_tpl_ok(b jsonb) returns boolean language sql immutable set search_path = public as $$
  select coalesce(jsonb_typeof(b) = 'object' and (b->>'lv') ~ '^[0-6]$' and jsonb_typeof(b->'rows') = 'array' and jsonb_array_length(b->'rows') between 1 and 40
    and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(b->'rows') = 'array' then b->'rows' else '[]' end) r
      where jsonb_typeof(r) <> 'array' or jsonb_array_length(r) <> 3 or coalesce(r->>0, '') !~ '^[lrwq]$' or coalesce(r->>1, '') !~ '^([1-9]\d?|100)$' or coalesce(r->>2, '') !~ '^(tf|dc|ord|abc|line|hz|gz(8|11|16)?|m?([2-9]|10))$'), false);
$$;
create or replace function public.t_paper_tpl_list(p_pin text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'body', x.body, 'shared', x.shared, 'mine', x.teacher_id = t, 'by', case when x.teacher_id <> t then u.name end) order by x.teacher_id <> t, x.name), '[]')
    from paper_tpl x left join teachers u on u.id = x.teacher_id where x.teacher_id = t or x.shared);
end $$;
create or replace function public.t_paper_tpl_save(p_pin text, p_id uuid, p_name text, p_body jsonb, p_shared boolean) returns uuid language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); n text := trim(coalesce(p_name, '')); r uuid;
begin
  if length(n) not between 1 and 80 or not _paper_tpl_ok(p_body) then raise exception 'invalid'; end if;
  if p_id is not null then
    update paper_tpl set name = n, body = jsonb_build_object('lv', p_body->'lv', 'rows', p_body->'rows'), shared = coalesce(p_shared, false), at = now() where id = p_id and teacher_id = t returning id into r;
    if r is null then raise exception 'no_access'; end if; return r;
  end if;
  if (select count(*) from paper_tpl where teacher_id = t) >= 60 then raise exception 'limit'; end if;
  insert into paper_tpl(teacher_id, name, body, shared) values (t, n, jsonb_build_object('lv', p_body->'lv', 'rows', p_body->'rows'), coalesce(p_shared, false)) returning id into r; return r;
end $$;
create or replace function public.t_paper_tpl_del(p_pin text, p_id uuid) returns boolean language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin delete from paper_tpl where id = p_id and teacher_id = t; return found; end $$;
revoke all on function public._paper_tpl_ok(jsonb) from public, anon, authenticated;
do $$ declare f text; begin
  for f in select oid::regprocedure::text from pg_proc where pronamespace = 'public'::regnamespace and proname like 't\_paper\_tpl\_%' loop
    execute 'revoke all on function ' || f || ' from public'; execute 'grant execute on function ' || f || ' to anon, authenticated, service_role'; end loop;
end $$;
