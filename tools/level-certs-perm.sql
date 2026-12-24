-- 🎓 Sertifikat huquqi: yaratish, tahrirlash va bekor qilish — admin yoki «🛡 Sertifikatlar» huquqi berilgan xodim.
-- Huquq Kabinet → Xodimlar → «🛡 Admin bo'limlarini ochish» ro'yxatida beriladi (zl_caps kind='grant').
-- Guruh laoshisi huquqsiz faqat ko'radi va chop etadi. Qaytarish — fayl oxirida.
insert into zl_caps(cap, grp, label, kind, act, ord)
values ('cert_edit', '🛡 Sertifikatlar', 'Daraja sertifikatlarini yaratish, tahrirlash va bekor qilish', 'grant', 'edit', 170)
on conflict (cap) do nothing;

create or replace function public.t_level_cert_can(p_pin text)
returns boolean language sql stable security definer set search_path = public as $$
  select _teacher(p_pin) is not null and _zl_allow(_teacher(p_pin), 'cert_edit');
$$;

create or replace function public.t_level_cert_issue(p_pin text, p_zgid text, p_level int, p_items jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); g groups; it jsonb; cid uuid; out jsonb := '[]'::jsonb; nm text;
begin
  select * into g from groups where zhuli_gid = p_zgid limit 1;
  if g.code is null or t is null or not _zl_allow(t, 'cert_edit') then raise exception 'no_access'; end if;
  if p_level not between 1 and 6 or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 120 then raise exception 'invalid'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    nm := left(trim(coalesce(it->>'name', '')), 80);
    if nm = '' then continue; end if;
    select id into cid from level_certs where group_code = g.code and level = p_level and revoked_at is null
      and coalesce(student_id, '') = coalesce(it->>'sid', '') limit 1;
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

create or replace function public.t_level_cert_list(p_pin text, p_zgid text, p_level int)
returns json language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); g groups;
begin
  select * into g from groups where zhuli_gid = p_zgid limit 1;
  if g.code is null or t is null or not (_zl_allow(t, 'cert_edit') or t in (select * from _group_teachers(g.code))) then raise exception 'no_access'; end if;
  return coalesce((select json_agg(json_build_object('id', id, 'sid', student_id, 'name', name, 'att', att, 'test', test, 'issued_at', issued_at, 'edited', edited_at is not null) order by name)
    from level_certs where group_code = g.code and level = p_level and revoked_at is null), '[]'::json);
end $$;

alter table public.level_certs add column if not exists edited_at timestamptz, add column if not exists edited_by uuid;

create or replace function public.t_level_cert_edit(p_pin text, p_id uuid, p_name text, p_att int, p_test int, p_date date)
returns boolean language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin); nm text := left(trim(coalesce(p_name, '')), 80);
begin
  if t is null or not _zl_allow(t, 'cert_edit') then raise exception 'no_access'; end if;
  if nm = '' or (p_att is not null and p_att not between 0 and 100) or (p_test is not null and p_test not between 0 and 100)
     or (p_date is not null and (p_date > current_date + 1 or p_date < date '2020-01-01')) then raise exception 'invalid'; end if;
  update level_certs set name = nm, att = p_att, test = p_test, issued_at = coalesce(p_date, issued_at), edited_at = now(), edited_by = t
    where id = p_id and revoked_at is null;
  if not found then raise exception 'queue_changed'; end if;
  return true;
end $$;

create or replace function public.t_level_cert_revoke(p_pin text, p_id uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare t uuid := _teacher(p_pin);
begin
  if t is null or not _zl_allow(t, 'cert_edit') then raise exception 'no_access'; end if;
  update level_certs c set revoked_at = now() where c.id = p_id and c.revoked_at is null;
  if not found then raise exception 'queue_changed'; end if;
  return true;
end $$;

revoke all on function public.t_level_cert_can(text), public.t_level_cert_edit(text,uuid,text,int,int,date) from public;
grant execute on function public.t_level_cert_can(text), public.t_level_cert_edit(text,uuid,text,int,int,date) to anon, authenticated, service_role;

-- ROLLBACK (oldingi holatga — tools/level-certs.sql dagi issue/list/revoke ni qayta yarating):
-- drop function public.t_level_cert_edit(text,uuid,text,int,int,date), public.t_level_cert_can(text);
-- alter table public.level_certs drop column edited_at, drop column edited_by;
-- delete from zl_caps where cap = 'cert_edit';
-- update zl_staff_limits set granted = array_remove(granted, 'cert_edit');
