begin;
create table public.zl_student_phone (
 zhuli_sid text primary key,
 phone text check(phone ~ '^\+[1-9][0-9]{7,14}$'),
 gift_id bigint,
 version int not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.zl_student_phone enable row level security;
revoke all on public.zl_student_phone from public,anon,authenticated;
grant select on public.zl_student_phone to service_role;

create function public._zl_student_phone(p_gid text,p_sid text,p_op text,p_phone text,p_version int)
returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare student text; grp text; rec public.zl_student_phone; awarded boolean:=false;
begin
 select s.id,s.group_code into strict student,grp from public.students s join public.groups g on g.code=s.group_code
 where s.zhuli_sid=p_sid and g.zhuli_gid=p_gid and s.frozen_at is null and g.frozen_at is null;
 if p_op='read' then
   select * into rec from public.zl_student_phone where zhuli_sid=p_sid;
 else
   if p_op is null or p_op not in ('save','remove') or (p_op='save' and
     (p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$')) then raise exception 'invalid'; end if;
   insert into public.zl_student_phone(zhuli_sid) values(p_sid) on conflict do nothing;
   select * into strict rec from public.zl_student_phone where zhuli_sid=p_sid for update;
   if p_version is distinct from rec.version then return jsonb_build_object('ok',false); end if;
   if p_op='save' and rec.gift_id is null then
     insert into public.gifts(group_code,student_id,from_name,kind,amount,msg)
     values(grp,student,'Doggy','bones',50,'🎁 +50 🦴') returning id into rec.gift_id;
     awarded:=true;
   end if;
   update public.zl_student_phone set phone=case when p_op='save' then p_phone end,
    gift_id=rec.gift_id,version=version+1,updated_at=now() where zhuli_sid=p_sid returning * into rec;
 end if;
 return jsonb_build_object('ok',true,'version',coalesce(rec.version,0),'last',right(rec.phone,3),
   'rewarded',rec.gift_id is not null,'awarded',awarded);
end $$;
revoke all on function public._zl_student_phone(text,text,text,text,int) from public,anon,authenticated;
grant execute on function public._zl_student_phone(text,text,text,text,int) to service_role;
commit;
