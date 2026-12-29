-- 🧬 Guruhlarni birlashtirish (faqat admin). Firebase qismi shared/groups.js (G.mergeGroups) da: avval start (zaxira), keyin Firebase, oxirida done.
-- Hech narsa o'chirilmaydi: eski guruh arxivlanadi va muzlatiladi, o'quvchilar ro'yxati group_merges.backup ichida qoladi.
create table if not exists public.group_merges(
  id uuid primary key default gen_random_uuid(), from_gid text not null, to_gid text not null, from_name text, to_name text, by_t uuid,
  backup jsonb not null, status text not null default 'open' check (status in ('open','done')), result jsonb, created_at timestamptz not null default now(), done_at timestamptz);
alter table public.group_merges enable row level security;
revoke all on public.group_merges from anon, authenticated;
grant all on public.group_merges to service_role;

create or replace function public.t_group_merge_start(p_pin text, p_from text, p_to text, p_backup jsonb) returns uuid language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin); a groups; b groups; i uuid;
begin
  if t is null or not _is_admin(t) then raise exception 'no_access'; end if;
  if p_from=p_to or jsonb_typeof(p_backup->'students') is distinct from 'object' or length(p_backup::text)>2000000 then raise exception 'invalid'; end if;
  select * into a from groups where zhuli_gid=p_from; select * into b from groups where zhuli_gid=p_to;
  if b.code is null then raise exception 'not_synced'; end if;
  insert into group_merges(from_gid,to_gid,from_name,to_name,by_t,backup) values(p_from,p_to,a.name,b.name,t,p_backup) returning id into i;
  return i;
end $$;

-- Qayta chaqirilsa ham natija bir xil
create or replace function public.t_group_merge_done(p_pin text, p_id uuid) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=_teacher(p_pin); m group_merges; a groups; b groups; ids text[]; zs text[]; r jsonb; n1 int; n2 int; n3 int; ch boolean:=false; c1 bigint; ti text;
begin
  if t is null or not _is_admin(t) then raise exception 'no_access'; end if;
  select * into m from group_merges where id=p_id for update; if not found then raise exception 'not_found'; end if;
  if m.status='done' then return m.result; end if;
  select * into a from groups where zhuli_gid=m.from_gid; select * into b from groups where zhuli_gid=m.to_gid; if b.code is null then raise exception 'not_synced'; end if;
  select coalesce(array_agg(k),'{}') into zs from jsonb_object_keys(m.backup->'students') k;
  select coalesce(array_agg(id),'{}') into ids from students where zhuli_sid=any(zs) and (group_code=a.code or group_code is null or group_code=b.code);
  -- eski guruhning vazifalari faqat o'sha o'quvchilarga ko'rinadi, yangi guruhnikiga qo'shilib ketmaydi
  update homework set students=coalesce(students,ids), group_code=b.code where group_code=a.code; get diagnostics n2=row_count;
  update results set group_code=b.code where group_code=a.code; get diagnostics n3=row_count;
  update students set group_code=b.code where id=any(ids); get diagnostics n1=row_count;
  update excuses set gid=m.to_gid, group_code=b.code where gid=m.from_gid and applied_at is null;
  update att_pause set gid=m.to_gid, group_name=b.name where gid=m.from_gid and resolved_at is null;
  update att_stats set gid=m.to_gid where gid=m.from_gid and zsid=any(zs);
  update pay_receipts set gid=m.to_gid, group_code=b.code where gid=m.from_gid and decided_at is null;
  -- yangi guruhda Telegram chat bo'lmasa, eskisiniki o'tadi
  if a.code is not null and not exists(select 1 from group_chats where group_code=b.code and chat_id is not null) then
    select chat_id,title into c1,ti from group_chats where group_code=a.code and chat_id is not null;
    if c1 is not null then
      update group_chats set chat_id=null where group_code=a.code;
      insert into group_chats(group_code,chat_id,title,linked_at) values(b.code,c1,ti,now()) on conflict(group_code) do update set chat_id=excluded.chat_id,title=excluded.title,linked_at=now(); ch:=true;
    end if;
  end if;
  update groups set frozen_at=coalesce(frozen_at,now()), frozen_by=t, frozen_note=left('→ '||b.name,200) where code=a.code;
  r:=jsonb_build_object('ok',true,'students',n1,'homework',n2,'results',n3,'chat',ch);
  update group_merges set status='done',done_at=now(),result=r where id=p_id; return r;
end $$;
revoke all on function public.t_group_merge_start(text,text,text,jsonb), public.t_group_merge_done(text,uuid) from public;
grant execute on function public.t_group_merge_start(text,text,text,jsonb), public.t_group_merge_done(text,uuid) to anon, authenticated, service_role;
