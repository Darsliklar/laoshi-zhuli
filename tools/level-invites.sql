-- One invitation per selected student, test and issuer. No student codes in URLs.
create table public.lt_invites(
 token uuid primary key default gen_random_uuid(), issuer uuid not null references public.teachers(id) on delete cascade,
 gid text not null, sid text not null, test text not null,
 expires timestamptz not null default now()+interval '24 hours', used_at timestamptz
);
alter table public.lt_invites enable row level security;
revoke all on public.lt_invites from public,anon,authenticated;
alter table public.lt_results add column issuer uuid, add column student_ref text;
create index lt_by_teacher on public.lt_results(issuer,created_at desc) where not hidden;
create function public.t_lt_invite(p_pin text,p_gid text,p_sid text,p_test text) returns uuid
language plpgsql security definer set search_path=public as $$
declare t uuid:=_teacher(p_pin); u uuid;
begin
 if not exists(select from teachers where id=t and role='teacher') or
    not exists(select from groups where zhuli_gid=p_gid and teacher_id=t) then raise exception 'own_group_only'; end if;
 if not exists(select from lt_keys where test=p_test) or coalesce(p_sid,'') !~ '^[A-Za-z0-9_-]{1,40}$' then raise exception 'bad_test'; end if;
 insert into lt_invites(issuer,gid,sid,test) values(t,p_gid,p_sid,p_test) returning token into u;
 return u;
end $$;
create function public.lt_begin(p_invite uuid,p_token text) returns json
language plpgsql security definer set search_path=public,extensions as $$
declare v record;
begin
 select i.test,s.name,g.name grp,i.issuer,i.sid into v from lt_invites i
 join groups g on g.zhuli_gid=i.gid and g.teacher_id=i.issuer
 join teachers t on t.id=i.issuer and t.role='teacher'
 join students s on s.group_code=g.code and s.zhuli_sid=i.sid and s.frozen_at is null
 join student_sessions ss on ss.student_id=s.id
 where i.token=p_invite and i.used_at is null and i.expires>now()
 and ss.token_hash=encode(digest(p_token,'sha256'),'hex') and ss.expires_at>now()
 and ss.created_at>now()-interval '4 hours';
 if not found then raise exception 'invalid_invitation'; end if;
 return json_build_object('test',v.test,'name',v.name,'grp',v.grp);
end $$;
CREATE OR REPLACE FUNCTION public.lt_submit(p jsonb)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare inv lt_invites; verified json; k jsonb; it record; a text; ok boolean; ap int := 0; am int := 0; mm int := 0; det jsonb := '{}'; nm text; grp text; id bigint; c int; tx text; ttl text; r record; man text := '';
begin
  select * into inv from lt_invites where token=(p->>'invite')::uuid and used_at is null and expires>now() for update;
  if not found then raise exception 'invalid_invitation'; end if;
  verified:=lt_begin(inv.token,p->>'token');
  nm:=verified->>'name'; grp:=verified->>'grp';
  update lt_invites set used_at=now() where token=inv.token;
  select keys into k from lt_keys where test=inv.test;
  if k is null or jsonb_typeof(p->'answers') is distinct from 'object' or length((p->'answers')::text)>60000 then raise exception 'bad_answers'; end if;
  for it in select key, value from jsonb_each(k) loop
    a := left(coalesce(p->'answers'->>it.key, ''), 400);
    if it.value->>'t' in ('write','speak') then
      mm := mm + (it.value->>'p')::int;
      det := det || jsonb_build_object(it.key, null);
      if btrim(a) <> '' then man := man || chr(10) || '✍️ ' || it.key || ': ' || replace(replace(a,'<',''),'>',''); end if;
    else
      am := am + (it.value->>'p')::int;
      ok := exists (select 1 from jsonb_array_elements_text(it.value->'a') x where
              case when it.value->>'t' = 'order' then _lt_norm(x) = _lt_norm(a) else upper(btrim(x)) = upper(btrim(a)) end);
      if ok then ap := ap + (it.value->>'p')::int; end if;
      det := det || jsonb_build_object(it.key, ok);
    end if;
  end loop;
  insert into lt_results(test,name,grp,issuer,student_ref,secs,answers,detail,auto_pts,auto_max,manual_max)
    values(inv.test,nm,grp,inv.issuer,inv.sid,least(greatest(coalesce((p->>'secs')::int,0),0),36000),p->'answers',det,ap,am,mm)
    returning lt_results.id into id;
  return json_build_object('ok', true, 'id', id, 'auto', ap, 'auto_max', am, 'manual_max', mm, 'detail', det);
end $function$
;
CREATE OR REPLACE FUNCTION public.t_lt_list(p_pin text, p_days integer DEFAULT 120)
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t uuid := _teacher(p_pin);
begin
  if t is null then raise exception 'bad_session'; end if;
  return coalesce((select json_agg(row_to_json(x) order by x.created_at desc) from (
    select r.id, (select name from teachers where id=r.issuer) issued_by, r.app_id, r.created_at, r.test, r.name, r.grp, r.secs, r.answers, r.detail, r.auto_pts, r.auto_max, r.manual_max, r.manual_pts, r.graded_at, r.note,
      (select name from teachers where id = r.graded_by) graded_name,
      (select role from teachers where id = t) = 'admin' can_delete
    from lt_results r where (issuer=t or exists(select from teachers where id=t and role='admin')) and not r.hidden and r.created_at > now() - make_interval(days => least(greatest(p_days, 1), 730)) order by r.created_at desc limit 500) x), '[]');
end $function$
;
CREATE OR REPLACE FUNCTION public.t_lt_grade(p_pin text, p_id bigint, p_pts integer, p_note text DEFAULT NULL::text)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare t uuid := _teacher(p_pin); r lt_results;
begin
  if t is null then raise exception 'bad_session'; end if;
  select * into r from lt_results where id = p_id and not hidden and (issuer=t or exists(select from teachers where id=t and role='admin')); if r.id is null then raise exception 'not_found'; end if;
  if p_pts is null or p_pts < 0 or p_pts > r.manual_max then raise exception 'bad_pts'; end if;
  update lt_results set manual_pts = p_pts, graded_by = t, graded_at = now(), note = nullif(left(btrim(coalesce(p_note,'')), 300), '') where id = p_id and not hidden and (issuer=t or exists(select from teachers where id=t and role='admin'));
  return json_build_object('ok', true);
end $function$
;
-- Only the private Telegram worker can begin and confirm a contact challenge.
create table public.app_contact_pending(chat bigint primary key, target bigint not null, expires timestamptz not null);
alter table public.app_contact_pending enable row level security;
revoke all on public.app_contact_pending from public,anon,authenticated;
create function public.bot_app_contact(p_chat bigint,p_target bigint,p_phone text) returns json
language plpgsql security definer set search_path=public as $$
declare aid bigint; owner_chat bigint; ph text; actual text; fresh boolean:=false;
begin
 if p_chat is null or p_chat<=0 then raise exception 'private_only'; end if;
 if p_phone is null then
   delete from app_contact_pending where chat=p_chat;
   if p_target is null or not exists(select from applications where id=p_target) then return json_build_object('state','missing'); end if;
   if exists(select from app_links where app_id=p_target and chat_id=p_chat) then return json_build_object('state','known','id',p_target); end if;
   insert into app_contact_pending values(p_chat,p_target,now()+interval '10 minutes')
   on conflict(chat) do update set target=excluded.target,expires=excluded.expires;
   return json_build_object('state','ask');
 end if;
 select target into aid from app_contact_pending where chat=p_chat and expires>now() for update;
 if aid is null then return json_build_object('state','restart'); end if;
 select regexp_replace(phone,'[^0-9]','','g') into ph from applications where id=aid for update;
 actual:=regexp_replace(p_phone,'[^0-9]','','g');
 if length(ph)=9 then ph:='998'||ph; end if;
 if length(actual)=9 then actual:='998'||actual; end if;
 if ph is null or length(ph)<10 or ph<>actual then return json_build_object('state','wrong','id',aid); end if;
 insert into app_links(app_id,chat_id) values(aid,p_chat) on conflict(app_id) do nothing;
 fresh:=found;
 select chat_id into owner_chat from app_links where app_id=aid;
 delete from app_contact_pending where chat=p_chat;
 if owner_chat is distinct from p_chat then return json_build_object('state','conflict'); end if;
 return json_build_object('state',case when fresh then 'linked' else 'known' end,'id',aid);
end $$;
revoke all on function public.bot_app_contact(bigint,bigint,text) from public,anon,authenticated;
grant execute on function public.bot_app_contact(bigint,bigint,text) to service_role;
grant execute on function public.t_lt_invite(text,text,text,text),public.lt_begin(uuid,text) to anon,authenticated;
