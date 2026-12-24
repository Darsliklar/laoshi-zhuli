-- 🎓 Daraja tugatish sertifikati (Laoshi → Guruhlar → «🎓 Daraja sertifikati»).
-- Laoshi/admin ro'yxatni tasdiqlaydi → har o'quvchiga yozuv; sertifikat/daraja.html?id=… QR orqali tekshiriladi.
-- Faqat yangi obyektlar. Qaytarish — fayl oxirida.
create table public.level_certs(
  id uuid primary key default gen_random_uuid(),
  group_code text not null,
  gname text not null,
  level int not null check (level between 1 and 6),
  student_id text,
  name text not null check (length(name) between 1 and 80),
  att int check (att between 0 and 100),
  test int check (test between 0 and 100),
  issued_by uuid not null,
  issued_at date not null default (now() at time zone 'Asia/Samarkand')::date,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index level_certs_group on public.level_certs(group_code, level);
alter table public.level_certs enable row level security;
revoke all on public.level_certs from public, anon, authenticated;

-- Ochiq tekshiruv (QR): faqat sertifikatdagi ma'lumot
create function public.t_level_cert(p_id uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('name', name, 'gname', gname, 'level', level, 'att', att, 'test', test,
    'issued_at', issued_at, 'revoked', revoked_at is not null) from level_certs where id = p_id;
$$;

-- Laoshi/admin: tasdiqlangan ro'yxat bo'yicha sertifikatlar (bir o'quvchiga bir daraja uchun — bitta, qayta chaqirilsa eskisi qaytadi)
create function public.t_level_cert_issue(p_pin text, p_zgid text, p_level int, p_items jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); g groups; it jsonb; cid uuid; out jsonb := '[]'::jsonb; nm text;
begin
  select * into g from groups where zhuli_gid = p_zgid limit 1;
  if g.code is null or not (_is_admin(t) or t in (select * from _group_teachers(g.code))) then raise exception 'no_access'; end if;
  if p_level not between 1 and 6 or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 120 then raise exception 'invalid'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    nm := left(trim(coalesce(it->>'name', '')), 80);
    if nm = '' then continue; end if;
    select id into cid from level_certs where group_code = g.code and level = p_level and revoked_at is null
      and coalesce(student_id, '') = coalesce(it->>'sid', '') and name = nm limit 1;
    if cid is null then
      insert into level_certs(group_code, gname, level, student_id, name, att, test, issued_by)
      values (g.code, left(g.name, 120), p_level, left(it->>'sid', 40), nm,
        case when (it->>'att') ~ '^\d{1,3}$' then least(100, (it->>'att')::int) end,
        case when (it->>'test') ~ '^\d{1,3}$' then least(100, (it->>'test')::int) end, t)
      returning id into cid;
    end if;
    out := out || jsonb_build_array(jsonb_build_object('sid', it->>'sid', 'name', nm, 'id', cid));
    cid := null;
  end loop;
  return out::json;
end $$;

-- Laoshi/admin: guruhning shu darajadagi sertifikatlari (qayta ochish uchun) va bekor qilish
create function public.t_level_cert_list(p_pin text, p_zgid text, p_level int)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); g groups;
begin
  select * into g from groups where zhuli_gid = p_zgid limit 1;
  if g.code is null or not (_is_admin(t) or t in (select * from _group_teachers(g.code))) then raise exception 'no_access'; end if;
  return coalesce((select json_agg(json_build_object('id', id, 'sid', student_id, 'name', name, 'att', att, 'test', test, 'issued_at', issued_at) order by name)
    from level_certs where group_code = g.code and level = p_level and revoked_at is null), '[]'::json);
end $$;

create function public.t_level_cert_revoke(p_pin text, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin
  update level_certs c set revoked_at = now() where c.id = p_id and c.revoked_at is null
    and (_is_admin(t) or t in (select * from _group_teachers(c.group_code)));
  if not found then raise exception 'queue_changed'; end if;
  return true;
end $$;

revoke all on function public.t_level_cert, public.t_level_cert_issue, public.t_level_cert_list, public.t_level_cert_revoke from public;
grant execute on function public.t_level_cert, public.t_level_cert_issue, public.t_level_cert_list, public.t_level_cert_revoke to anon, authenticated, service_role;

-- ROLLBACK:
-- drop function public.t_level_cert_revoke(text,uuid), public.t_level_cert_list(text,text,int),
--   public.t_level_cert_issue(text,text,int,jsonb), public.t_level_cert(uuid);
-- drop table public.level_certs;
