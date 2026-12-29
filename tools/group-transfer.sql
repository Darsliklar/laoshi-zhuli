-- 🔁 Guruhni laoshidan laoshiga o'tkazish. Egasi Firebase'da (groups/{gid}/ownerUid), o'tkazishni bot serveri bajaradi (chinese-content-manager worker/rest.js, /transfer).
-- groups_give (cheklov): laoshi o'z guruhini taklif qiladi, ikkinchi laoshi tasdiqlaydi. groups_transfer (alohida ruxsat): tasdiqsiz, istalgan guruh.
insert into zl_caps(cap,grp,label,kind,act,ord) values
 ('groups_give','Guruhlar','O''z guruhini boshqa laoshiga taklif qilish','limit','edit',13),
 ('groups_transfer','🛡 Guruhlar','Istalgan guruhni boshqa laoshiga o''tkazish (tasdiqsiz)','grant','edit',145)
on conflict (cap) do update set grp=excluded.grp,label=excluded.label,kind=excluded.kind,act=excluded.act,ord=excluded.ord;

create table if not exists public.group_transfers(
  id uuid primary key default gen_random_uuid(), zgid text not null, gname text not null,
  from_uid text not null, from_name text not null, to_uid text not null, to_name text not null, by_uid text not null, by_name text not null,
  kind text not null check (kind in ('ask','direct')), keep boolean not null default false, note text,
  status text not null default 'pending' check (status in ('pending','claimed','accepted','declined','cancelled','failed')),
  created_at timestamptz not null default now(), claimed_at timestamptz, decided_at timestamptz, expires_at timestamptz not null default now()+interval '7 days');
create unique index if not exists group_transfers_open on public.group_transfers(zgid) where status in ('pending','claimed');
create index if not exists group_transfers_time on public.group_transfers(created_at desc);
alter table public.group_transfers enable row level security;
revoke all on public.group_transfers from anon, authenticated;
grant all on public.group_transfers to service_role;

-- Kim so'rayapti: sayt sessiyasi (p_pin) yoki Telegram (p_t)
create or replace function public.gt_me(p_pin text default null, p_t uuid default null) returns json language plpgsql security definer set search_path to 'public' as $$
declare t uuid:=coalesce(p_t,_teacher(p_pin));
begin
  return (select json_build_object('uid',x.fb_uid,'name',x.name,'admin',_is_admin(t),'transfer',_zl_allow(t,'groups_transfer'),
    'give',_is_admin(t) or not exists(select 1 from zl_staff_limits b where b.uid=x.fb_uid and 'groups_give'=any(b.blocked))) from teachers x where x.id=t and x.fb_uid is not null);
end $$;

create or replace function public.gt_new(p jsonb) returns uuid language plpgsql security definer set search_path to 'public' as $$
declare i uuid; k text:=p->>'kind';
begin
  if k='ask' and (select count(*) from group_transfers where by_uid=p->>'by_uid' and created_at>now()-interval '1 day')>=20 then raise exception 'too_many'; end if;
  update group_transfers set status='cancelled',decided_at=now() where zgid=p->>'zgid' and ((status='pending' and (k='direct' or expires_at<now())) or (status='claimed' and claimed_at<now()-interval '2 minutes'));
  begin
    insert into group_transfers(zgid,gname,from_uid,from_name,to_uid,to_name,by_uid,by_name,kind,keep,note,status,claimed_at)
    values(p->>'zgid',left(p->>'gname',120),p->>'from_uid',left(p->>'from_name',80),p->>'to_uid',left(p->>'to_name',80),p->>'by_uid',left(p->>'by_name',80),k,coalesce((p->>'keep')::boolean,false),nullif(left(trim(p->>'note'),300),''),
      case when k='direct' then 'claimed' else 'pending' end,case when k='direct' then now() end) returning id into i;
  exception when unique_violation then raise exception 'pending_exists'; end;
  return i;
end $$;

-- Qabul qilish ikki marta bosilsa ham bir marta bajariladi
create or replace function public.gt_claim(p_id uuid, p_uid text) returns json language sql security definer set search_path to 'public' as $$
  with u as (update group_transfers set status='claimed',claimed_at=now() where id=p_id and to_uid=p_uid and expires_at>now()
    and (status='pending' or (status='claimed' and kind='ask' and claimed_at<now()-interval '2 minutes')) returning *) select row_to_json(u) from u $$;

create or replace function public.gt_close(p_id uuid, p_uid text, p_any boolean, p_to text) returns json language sql security definer set search_path to 'public' as $$
  with u as (update group_transfers set status=p_to,decided_at=now() where id=p_id and status='pending'
    and ((p_to='declined' and to_uid=p_uid) or (p_to='cancelled' and (p_any or p_uid in (from_uid,by_uid)))) returning *) select row_to_json(u) from u $$;

create or replace function public.gt_finish(p_id uuid, p_ok boolean) returns void language plpgsql security definer set search_path to 'public' as $$
declare r group_transfers; c text;
begin
  select * into r from group_transfers where id=p_id and status='claimed' for update; if not found then return; end if;
  if not p_ok then update group_transfers set status=case when kind='ask' then 'pending' else 'failed' end,decided_at=case when kind='ask' then null else now() end where id=p_id; return; end if;
  update group_transfers set status='accepted',decided_at=now() where id=p_id;
  select code into c from groups where zhuli_gid=r.zgid limit 1; if c is null then return; end if;
  update groups set teacher_id=(select id from teachers where fb_uid=r.to_uid limit 1),
    zhuli_members=(select coalesce(array_agg(distinct m),'{}') from unnest(array_remove(array_remove(coalesce(zhuli_members,'{}'),r.to_uid),r.from_uid)||case when r.keep then array[r.from_uid] else '{}'::text[] end) m) where code=c;
  delete from group_access where group_code=c and ((fb_uid=r.to_uid and mode='block') or (fb_uid=r.from_uid and mode=case when r.keep then 'block' else 'add' end));
end $$;

create or replace function public.gt_list(p_uid text, p_all boolean) returns json language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'inn',(select coalesce(json_agg(x order by x.created_at),'[]') from (select id,zgid,gname,from_name,by_name,keep,note,created_at,expires_at from group_transfers where to_uid=p_uid and status='pending' and expires_at>now()) x),
    'out',(select coalesce(json_agg(x order by x.created_at desc),'[]') from (select id,zgid,gname,from_name,to_name,created_at,expires_at from group_transfers where (p_all or p_uid in (from_uid,by_uid)) and status='pending' and expires_at>now() limit 50) x),
    'log',(select coalesce(json_agg(x),'[]') from (select gname,from_name,to_name,by_name,kind,case when status='pending' then 'expired' else status end as status,coalesce(decided_at,expires_at) as at from group_transfers
      where (p_all or p_uid in (from_uid,by_uid,to_uid)) and (status not in ('pending','claimed') or (status='pending' and expires_at<=now())) order by coalesce(decided_at,expires_at) desc limit 15) x)) $$;
revoke all on function public.gt_me(text,uuid), public.gt_new(jsonb), public.gt_claim(uuid,text), public.gt_close(uuid,text,boolean,text), public.gt_finish(uuid,boolean), public.gt_list(text,boolean) from public, anon, authenticated;
grant execute on function public.gt_me(text,uuid), public.gt_new(jsonb), public.gt_claim(uuid,text), public.gt_close(uuid,text,boolean,text), public.gt_finish(uuid,boolean), public.gt_list(text,boolean) to service_role;
