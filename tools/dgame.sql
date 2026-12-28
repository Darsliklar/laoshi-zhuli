-- 🏹 Doggy sarguzashtlari (umidjon-userbot/DoggyGames) — server qismi.
-- O'yinchi: 's:<students.id>' | 't:<teachers.id>' | 'g:<telegram id>' (kanal obunachisi).
-- Ball → HSK 3, 4, 5 darajalarini ochadi. Suyak → do'kon. Laoshiga hammasi ochiq.
-- Natijani o'yinning o'zi yuboradi, shuning uchun bu faqat o'yin reytingi: XP va baholarga tegmaydi.
-- Hamma amal worker (/dgame) orqali, service_role bilan. Ochiq (anon) faqat ikkita chipta funksiyasi.

create table if not exists public.dgame_items(
  id text primary key, slot text not null, name text not null, price int not null default 0,
  how text not null default 'shop' check (how in ('shop','gift','win')), ord int not null default 0);
insert into public.dgame_items(id,slot,name,price,how,ord) values
 ('s0','suit','Bayram libosi',0,'shop',1),('s1','suit','Sayohatchi',20,'shop',2),('s2','suit','Olim',50,'shop',3),
 ('s3','suit','Jangchi',90,'shop',4),('s4','suit','Imperator',150,'shop',5),
 ('dou','head','Bambuk shlyapa',30,'shop',10),('peony','head','Piongul',25,'shop',11),('tiger','head','Yo‘lbars qalpoq',60,'shop',12),
 ('crown','head','Feniks toji',0,'win',13),
 ('specs','face','Olim ko‘zoynagi',20,'shop',20),('shades','face','Qora ko‘zoynak',40,'shop',21),('beard','face','Donishmand soqoli',35,'shop',22),
 ('scarf','neck','Qizil sharf',15,'shop',30),('knot','neck','Xitoy tuguni',30,'shop',31),('medal','neck','Oltin medal',0,'win',32),
 ('star','neck','Laoshi yulduzi',0,'gift',33),
 ('gourd','back','Sehrli qovoq',25,'shop',40),('cape','back','Qahramon plashi',45,'shop',41),('wings','back','Feniks qanotlari',120,'shop',42),
 ('dragon','back','Ajdar do‘st',0,'gift',43),
 ('lantern','aura','Qizil fonuslar',50,'shop',50),('moon','aura','To‘lin oy',80,'shop',51),('cloud','aura','Baxt buluti',0,'win',52)
on conflict (id) do update set slot=excluded.slot,name=excluded.name,price=excluded.price,how=excluded.how,ord=excluded.ord;

create table if not exists public.dgame_players(
  id text primary key, kind text not null check (kind in ('s','t','g')), name text not null default '',
  points int not null default 0, bones int not null default 0, lvl int not null default 2,
  owned text[] not null default '{}', worn text[] not null default '{s0}', fresh boolean not null default true,
  bonus_day date, last_round timestamptz, created_at timestamptz not null default now(), seen_at timestamptz);
create table if not exists public.dgame_sessions(
  token_hash text primary key, player text not null references public.dgame_players(id) on delete cascade, expires_at timestamptz not null);
create index if not exists dgame_sessions_player on public.dgame_sessions(player);
create table if not exists public.dgame_tickets(
  hash text primary key, kind text not null, ref text not null, expires_at timestamptz not null);
create table if not exists public.dgame_rounds(
  id bigint generated always as identity primary key, player text not null references public.dgame_players(id) on delete cascade,
  level int not null, lesson int not null, game int not null, grade int not null, points int not null, won boolean not null, at timestamptz not null default now());
create index if not exists dgame_rounds_at on public.dgame_rounds(at);
create index if not exists dgame_rounds_player on public.dgame_rounds(player, at);
create table if not exists public.dgame_good(
  player text not null references public.dgame_players(id) on delete cascade, level int not null, lesson int not null, game int not null,
  primary key(player,level,lesson,game));
create table if not exists public.dgame_gifts(
  id bigint generated always as identity primary key, player text not null references public.dgame_players(id) on delete cascade,
  from_teacher uuid, from_name text, bones int not null default 0, item text, msg text, at timestamptz not null default now(), seen_at timestamptz);
create index if not exists dgame_gifts_player on public.dgame_gifts(player) where seen_at is null;
create table if not exists public.dgame_board(
  code text not null, day date not null, chat_id bigint not null, msg_id bigint, h text, at timestamptz not null default now(), primary key(code,day));
do $$ declare t text; begin
  foreach t in array array['dgame_items','dgame_players','dgame_sessions','dgame_tickets','dgame_rounds','dgame_good','dgame_gifts','dgame_board'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop; end $$;

create or replace function public._dgame_h(p text) returns text language sql immutable set search_path to 'public','extensions' as
$$ select encode(digest(coalesce(p,''),'sha256'),'hex') $$;
create or replace function public._dgame_day() returns date language sql stable set search_path to 'public' as
$$ select (now() at time zone 'Asia/Tashkent')::date $$;
-- Keyingi darajani ochish sharti: jami ball va oldingi darajada nechta turli bosqich yaxshi o'tilgan (O'rta/Qiyin, 80%+)
create or replace function public._dgame_need(l int) returns int[] language sql immutable set search_path to 'public' as
$$ select case l when 3 then array[2500,10] when 4 then array[7000,15] when 5 then array[14000,20] else array[0,0] end $$;

-- Sessiya egasi. Laoshi o'chirilsa yoki o'quvchi muzlatilsa, eski sessiya ham ishlamaydi.
create or replace function public._dgame_who(p_tok text) returns public.dgame_players language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players;
begin
  if p_tok is null or length(p_tok)<>64 then raise exception 'bad_session'; end if;
  select a.* into p from dgame_sessions s join dgame_players a on a.id=s.player where s.token_hash=_dgame_h(p_tok) and s.expires_at>now();
  if not found then raise exception 'bad_session'; end if;
  if p.kind='t' and not exists(select 1 from teachers where id::text=substr(p.id,3)) then raise exception 'bad_session'; end if;
  if p.kind='s' and not exists(select 1 from students where id=substr(p.id,3) and frozen_at is null) then raise exception 'bad_session'; end if;
  return p;
end $$;

-- O'quvchining o'z guruhi darajasi ham ochiq turadi (HSK 3 da o'qiydigan bola HSK 3 so'zlarini o'ynay olsin)
create or replace function public._dgame_lvl(p public.dgame_players) returns int language sql stable security definer set search_path to 'public' as $$
  select case when p.kind='t' then 5 else least(5,greatest(2,p.lvl,
    coalesce((select g.level from students s join groups g on g.code=s.group_code where p.kind='s' and s.id=substr(p.id,3) and coalesce(g.lang,'')<>'uz'),0))) end $$;

create or replace function public._dgame_state(p_id text, p_seen boolean default false) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players; l int; nx int; nd int[]; gf json;
begin
  select * into p from dgame_players where id=p_id;
  l:=_dgame_lvl(p); nx:=case when l<5 then l+1 end; nd:=_dgame_need(coalesce(nx,0));
  select coalesce(json_agg(json_build_object('bones',g.bones,'item',g.item,'msg',g.msg,'from',g.from_name) order by g.id),'[]') into gf from dgame_gifts g where g.player=p_id and g.seen_at is null;
  if p_seen then update dgame_gifts set seen_at=now() where player=p_id and seen_at is null; end if;
  return json_build_object('kind',p.kind,'name',p.name,'all',p.kind='t','points',p.points,'bones',p.bones,'lvl',l,
    'owned',case when p.kind='t' then (select json_agg(id order by ord) from dgame_items) else to_json(array_append(array_remove(p.owned,'s0'),'s0')) end,
    'worn',p.worn,'gifts',gf,
    'good',(select count(*) from dgame_good where player=p_id),
    'stages',(select coalesce(json_object_agg(level,a),'{}') from (select level,json_agg(lesson*10+game) a from dgame_good where player=p_id group by level) q),   -- yaxshi o'tilgan bosqichlar: dars*10+o'yin
    'next',case when nx is null then null else json_build_object('lvl',nx,'points',nd[1],'good',nd[2],'have',(select count(*) from dgame_good where player=p_id and level=nx-1)) end,
    'items',(select json_agg(json_build_object('id',id,'slot',slot,'name',name,'price',price,'how',how) order by ord) from dgame_items));
end $$;

-- O'yinchini yaratish/yangilash va sessiya ochish. p_init — brauzerda oldin yig'ilgan suyak va liboslar (faqat birinchi kirishda, cheklangan)
create or replace function public._dgame_open(p_id text,p_kind text,p_name text,p_tok text,p_init jsonb) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players;
begin
  if length(coalesce(p_tok,''))<>64 then raise exception 'bad_token'; end if;
  insert into dgame_players(id,kind,name) values(p_id,p_kind,left(coalesce(nullif(trim(p_name),''),'Mehmon'),60))
    on conflict(id) do update set name=excluded.name;
  select * into p from dgame_players where id=p_id for update;
  if p.fresh then
    update dgame_players set fresh=false,
      bones=bones+case when p_kind<>'t' and jsonb_typeof(p_init->'bones')='number' then greatest(0,least(150,(p_init->>'bones')::numeric))::int else 0 end,
      owned=case when p_kind<>'t' and jsonb_typeof(p_init->'owned')='array' then
        array(select distinct x from unnest(owned||array(select 's'||v from jsonb_array_elements_text(p_init->'owned') v where v in ('1','2','3','4'))) x) else owned end
    where id=p_id;
  end if;
  update dgame_players set seen_at=now() where id=p_id;
  delete from dgame_sessions where expires_at<now() or token_hash in (select token_hash from dgame_sessions where player=p_id order by expires_at desc offset 7);
  insert into dgame_sessions values(_dgame_h(p_tok),p_id,now()+interval '30 days');
  return json_build_object('ok',true,'state',_dgame_state(p_id,true));
end $$;

-- Telegram orqali kirish. p_chat worker'da imzo (initData) bilan tekshirilgan. p_member: null — kanal hali tekshirilmagan
create or replace function public.dgame_tg(p_chat bigint,p_name text,p_member boolean,p_tok text,p_init jsonb default null) returns json language plpgsql security definer set search_path to 'public' as $$
declare i text; n text;
begin
  select t.id::text,t.name into i,n from tg_links l join teachers t on t.id=l.teacher_id where l.chat_id=p_chat limit 1;
  if found then return _dgame_open('t:'||i,'t',n,p_tok,p_init); end if;
  select s.id,s.name into i,n from student_tg k join students s on s.id=k.student_id where k.chat_id=p_chat and s.frozen_at is null order by k.linked_at desc nulls last limit 1;
  if found then return _dgame_open('s:'||i,'s',n,p_tok,p_init); end if;
  if p_member is null then return json_build_object('ok',false,'need','check'); end if;
  if not p_member then return json_build_object('ok',false,'need','sub'); end if;
  return _dgame_open('g:'||p_chat,'g',p_name,p_tok,p_init);
end $$;

-- Bir martalik chipta: HSK Xotira va Kabinet o'yinni ochganda (kod o'yinga berilmaydi)
create or replace function public.dgame_ticket_s(p_tok text) returns text language plpgsql security definer set search_path to 'public','extensions' as $$
declare i text; k text:=encode(gen_random_bytes(32),'hex');
begin
  if p_tok is null or length(p_tok)<>64 then raise exception 'bad_session'; end if;
  select s.id into i from student_sessions x join students s on s.id=x.student_id
    where x.token_hash=_dgame_h(p_tok) and x.expires_at>now() and s.frozen_at is null;
  if i is null then raise exception 'bad_session'; end if;
  delete from dgame_tickets where expires_at<now() or (kind='s' and ref=i);
  insert into dgame_tickets values(_dgame_h(k),'s',i,now()+interval '3 minutes'); return k;
end $$;
create or replace function public.dgame_ticket_t(p_pin text) returns text language plpgsql security definer set search_path to 'public','extensions' as $$
declare t uuid; k text:=encode(gen_random_bytes(32),'hex');
begin
  t:=_teacher(p_pin);
  delete from dgame_tickets where expires_at<now() or (kind='t' and ref=t::text);
  insert into dgame_tickets values(_dgame_h(k),'t',t::text,now()+interval '3 minutes'); return k;
end $$;
create or replace function public.dgame_ticket_use(p_ticket text,p_tok text,p_init jsonb default null) returns json language plpgsql security definer set search_path to 'public' as $$
declare k dgame_tickets; n text;
begin
  delete from dgame_tickets where hash=_dgame_h(p_ticket) and expires_at>now() returning * into k;
  if not found then return json_build_object('ok',false,'need','login'); end if;
  if k.kind='t' then select name into n from teachers where id::text=k.ref; else select name into n from students where id=k.ref and frozen_at is null; end if;
  if n is null then return json_build_object('ok',false,'need','login'); end if;
  return _dgame_open(k.kind||':'||k.ref,k.kind,n,p_tok,p_init);
end $$;

create or replace function public.dgame_state(p_tok text) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok);
begin update dgame_players set seen_at=now() where id=p.id; return json_build_object('ok',true,'state',_dgame_state(p.id,true)); end $$;

-- Raund natijasi. Ballni server hisoblaydi: 100 × bajarilgan qism × aniqlik × qiyinlik, g'alabaga ×1,5
create or replace function public.dgame_round(p_tok text,p_level int,p_lesson int,p_game int,p_grade int,p_hits int,p_tries int,p_won boolean) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); goal int; acc numeric; pts int; b int:=0; today int; l int; nl int; nd int[]; opened int; won_items text[]:='{}'; tot int; w boolean; rep int; pct int;
begin
  if p.kind='t' then return json_build_object('ok',true,'points',0,'bones',0,'state',_dgame_state(p.id)); end if;
  select * into p from dgame_players where id=p.id for update;
  l:=_dgame_lvl(p);
  if p_level is null or p_level<1 or p_level>5 or p_game is null or p_game<0 or p_game>9 or p_grade is null or p_grade<0 or p_grade>2 or p_lesson is null or p_lesson<0 or p_lesson>40 then raise exception 'bad_round'; end if;
  if p_level>l then return json_build_object('ok',false,'err','locked','state',_dgame_state(p.id)); end if;
  if p.last_round>now()-interval '8 seconds' then return json_build_object('ok',false,'err','fast','state',_dgame_state(p.id)); end if;
  goal:=(array[9,5,10,10,10,15,10,10,10,8])[p_game+1];
  p_hits:=least(goal,greatest(0,coalesce(p_hits,0))); p_tries:=greatest(p_hits,coalesce(p_tries,0),1); w:=coalesce(p_won,false) and p_hits=goal;
  acc:=p_hits::numeric/p_tries;
  pts:=round(100*p_hits::numeric/goal*acc*(array[0.5,1,1.5])[p_grade+1]*case when w then 1.5 else 1 end);
  -- Bitta bosqich (daraja, dars, o'yin) bir kunda qayta yutilsa: 1–2-marta to'liq, 3-marta 50%, 4-marta 25%, keyin 10%. Yutqazilgan raund sanalmaydi
  select count(*)+1 into rep from dgame_rounds where player=p.id and level=p_level and lesson=p_lesson and game=p_game and won and (at at time zone 'Asia/Tashkent')::date=_dgame_day();
  pct:=case when rep<=2 then 100 when rep=3 then 50 when rep=4 then 25 else 10 end;
  pts:=ceil(pts*pct/100.0);
  select coalesce(sum(points),0) into today from dgame_rounds where player=p.id and (at at time zone 'Asia/Tashkent')::date=_dgame_day();
  pts:=greatest(0,least(pts,3000-today));   -- kunlik chegara
  if w and today<3000 then
    b:=p_grade+1+case when p_hits=p_tries then 1 else 0 end;
    if p.bonus_day is distinct from _dgame_day() then b:=b+3; end if;
  end if;
  insert into dgame_rounds(player,level,lesson,game,grade,points,won) values(p.id,p_level,p_lesson,p_game,p_grade,pts,w);
  if w and p_grade>0 and acc>=0.8 then insert into dgame_good values(p.id,p_level,p_lesson,p_game) on conflict do nothing; end if;
  p.points:=p.points+pts;
  nl:=l;
  if l<5 then nd:=_dgame_need(l+1);
    if p.points>=nd[1] and (select count(*) from dgame_good where player=p.id and level=l)>=nd[2] then nl:=l+1; opened:=nl; end if; end if;
  select count(*) into tot from dgame_good where player=p.id;
  if tot>=10 and not 'medal'=any(p.owned) then won_items:=won_items||'medal'::text; end if;
  if tot>=30 and not 'cloud'=any(p.owned) then won_items:=won_items||'cloud'::text; end if;
  if p.points>=14000 and not 'crown'=any(p.owned) then won_items:=won_items||'crown'::text; end if;
  update dgame_players set points=p.points,bones=bones+b,lvl=greatest(lvl,nl),owned=owned||won_items,last_round=now(),
    bonus_day=case when w then _dgame_day() else bonus_day end where id=p.id;
  if random()<0.01 then delete from dgame_rounds where at<now()-interval '120 days'; end if;
  return json_build_object('ok',true,'points',pts,'bones',b,'rep',rep,'pct',pct,'opened',opened,'won',to_json(won_items),'state',_dgame_state(p.id));
end $$;

create or replace function public.dgame_buy(p_tok text,p_item text) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); i dgame_items;
begin
  select * into p from dgame_players where id=p.id for update;
  select * into i from dgame_items where id=p_item;
  if not found then raise exception 'bad_item'; end if;
  if p.kind<>'t' and i.id<>'s0' and not i.id=any(p.owned) then
    if i.how<>'shop' then return json_build_object('ok',false,'err',i.how); end if;
    if p.bones<i.price then return json_build_object('ok',false,'err','bones','lack',i.price-p.bones); end if;
    update dgame_players set bones=bones-i.price,owned=owned||i.id where id=p.id;
  end if;
  return json_build_object('ok',true,'state',_dgame_state(p.id));
end $$;

-- Kiyish: har joyga bittadan, faqat o'ziniki
create or replace function public.dgame_wear(p_tok text,p_items text[]) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); w text[];
begin
  select array_agg(id) into w from (select distinct on (slot) id from dgame_items where id=any(p_items[1:12]) and (p.kind='t' or id='s0' or id=any(p.owned)) order by slot,ord) z;
  update dgame_players set worn=coalesce(w,'{s0}') where id=p.id;
  return json_build_object('ok',true,'worn',coalesce(w,'{s0}'));
end $$;

-- Reyting: o'z guruhi (o'quvchi) va hammasi. Boshqa guruh va mehmonlar faqat ismi bilan ko'rinadi
create or replace function public.dgame_top(p_tok text,p_days int default 1) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); gc text; d date:=_dgame_day()-(case when p_days=7 then 6 else 0 end);
begin
  if p.kind='s' then select group_code into gc from students where id=substr(p.id,3); end if;
  return (with z as (select r.player,sum(r.points)::int pts from dgame_rounds r where r.at>=d::timestamp at time zone 'Asia/Tashkent' group by 1 having sum(r.points)>0),
    n as (select z.pts,z.player=p.id me,a.name,s.group_code from z join dgame_players a on a.id=z.player left join students s on a.kind='s' and s.id=substr(a.id,3))
    select json_build_object('ok',true,
      'group',case when gc is null then null else (select coalesce(json_agg(json_build_object('n',name,'p',pts,'me',me) order by pts desc),'[]') from (select * from n where group_code=gc order by pts desc limit 20) x) end,
      'all',(select coalesce(json_agg(json_build_object('n',split_part(name,' ',1),'p',pts,'me',me) order by pts desc),'[]') from (select * from n order by pts desc limit 20) y)));
end $$;

-- 🎁 Laoshi sovg'asi: suyak yoki buyum, bitta o'quvchiga yoki butun guruhga
create or replace function public.dgame_groups(p_tok text) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); t uuid;
begin
  if p.kind<>'t' then raise exception 'no_access'; end if; t:=substr(p.id,3)::uuid;
  return json_build_object('ok',true,'groups',(select coalesce(json_agg(json_build_object('code',g.code,'name',g.name,
      'students',(select coalesce(json_agg(json_build_object('id',s.id,'name',s.name,'pts',coalesce(a.points,0),'owned',coalesce(a.owned,'{}')) order by s.name),'[]')
        from students s left join dgame_players a on a.id='s:'||s.id where s.group_code=g.code and s.frozen_at is null)) order by g.name),'[]')
    from groups g where g.zhuli_gid is not null and g.frozen_at is null and _can_group(t,g.code)));
end $$;
create or replace function public.dgame_gift(p_tok text,p_group text,p_sid text,p_bones int,p_item text,p_msg text) returns json language plpgsql security definer set search_path to 'public' as $$
declare p dgame_players:=_dgame_who(p_tok); t uuid; i dgame_items; r record; n int:=0; b int; m text:=nullif(left(trim(coalesce(p_msg,'')),160),'');
begin
  if p.kind<>'t' then raise exception 'no_access'; end if; t:=substr(p.id,3)::uuid;
  perform _zl_require(t,'rewards');
  if not coalesce(_can_group(t,p_group),false) then raise exception 'no_access'; end if;
  if p_item is not null then select * into i from dgame_items where id=p_item and id<>'s0'; if not found then raise exception 'bad_item'; end if; end if;
  b:=case when p_item is null then least(500,greatest(1,coalesce(p_bones,0))) else 0 end;
  for r in select s.id,s.name,k.chat_id from students s left join student_tg k on k.student_id=s.id where s.group_code=p_group and s.frozen_at is null and (p_sid is null or s.id=p_sid) loop
    insert into dgame_players(id,kind,name) values('s:'||r.id,'s',left(r.name,60)) on conflict do nothing;
    if p_item is not null and exists(select 1 from dgame_players where id='s:'||r.id and p_item=any(owned)) then continue; end if;
    update dgame_players set bones=bones+b,owned=case when p_item is null then owned else owned||p_item end where id='s:'||r.id;
    insert into dgame_gifts(player,from_teacher,from_name,bones,item,msg) values('s:'||r.id,t,p.name,b,p_item,m);
    n:=n+1;
    if r.chat_id is not null then
      insert into notify_queue(chat_id,text,btn_text,btn_url) values(r.chat_id,'🎁 <b>Doggy o''yinida sovg''angiz bor!</b>'||E'\n'||case when p_item is null then '🦴 '||b||' ta suyakcha' else '🏮 '||i.name end||
        E'\n👩‍🏫 '||replace(replace(replace(p.name,'&','&amp;'),'<','&lt;'),'>','&gt;')||coalesce(E'\n💬 '||replace(replace(replace(m,'&','&amp;'),'<','&lt;'),'>','&gt;'),''),'🏹 O''yinni ochish','https://t.me/rest_osbot?start=doggy');
    end if;
  end loop;
  return json_build_object('ok',true,'n',n);
end $$;

-- 🏆 Guruhga kuniga bitta xabar: birinchi natijada yuboriladi, keyin faqat tahrirlanadi. 08:00–22:00, pauza va guruh tinch soatlariga bo'ysunadi
create or replace function public.dgame_board_due() returns json language plpgsql security definer set search_path to 'public' as $$
declare h int:=extract(hour from now() at time zone 'Asia/Tashkent');
begin
  if h<8 or h>=22 or not _auto_on('dgame') then return '[]'; end if;
  return (with d as (select _dgame_day() dd union all select _dgame_day()-1),
    z as (select s.group_code code,d.dd,s.id,s.name,sum(r.points)::int pts from d join dgame_rounds r on (r.at at time zone 'Asia/Tashkent')::date=d.dd
        join students s on r.player='s:'||s.id and s.frozen_at is null where r.at>now()-interval '49 hours' group by 1,2,3,4 having sum(r.points)>0),
    k as (select code,dd,name,pts,row_number() over(partition by code,dd order by pts desc,id) rn,count(*) over(partition by code,dd) n from z),
    t as (select code,dd,max(n)::int n,json_agg(json_build_object('n',name,'p',pts) order by rn)::text top from k where rn<=5 group by 1,2)
    select coalesce(json_agg(json_build_object('code',t.code,'day',t.dd,'chat',c.chat_id,'msg',case when b.chat_id=c.chat_id then b.msg_id end,'n',t.n,'top',t.top::json,'h',md5(t.top||t.n))),'[]')
    from t join group_chats c on c.group_code=t.code and c.chat_id<0 join groups g on g.code=t.code and g.frozen_at is null
      left join dgame_board b on b.code=t.code and b.day=t.dd
    where b.h is distinct from md5(t.top||t.n) and (t.dd=_dgame_day() or b.msg_id is not null) and _zl_chat_open(t.code,'reminder'));
end $$;
create or replace function public.dgame_board_sent(p_code text,p_day date,p_chat bigint,p_msg bigint,p_h text) returns void language sql security definer set search_path to 'public' as $$
  insert into dgame_board(code,day,chat_id,msg_id,h) values(p_code,p_day,p_chat,p_msg,p_h)
  on conflict(code,day) do update set chat_id=excluded.chat_id,msg_id=excluded.msg_id,h=excluded.h,at=now();
$$;

do $$ declare f record; begin
  for f in select oid::regprocedure sig,proname from pg_proc where pronamespace='public'::regnamespace and proname ~ '^_?dgame_' loop
    execute format('revoke all on function %s from public, anon, authenticated',f.sig);
    execute format('grant execute on function %s to service_role',f.sig);
    if f.proname in ('dgame_ticket_s','dgame_ticket_t') then execute format('grant execute on function %s to anon, authenticated',f.sig); end if;
  end loop; end $$;

-- «Bot va avtomatika» sozlamasida 🏹 kaliti (faqat 'dgame' qo'shildi, qolgani avvalgidek)
create or replace function public.t_bot_auto_set(p_pin text, p_cfg jsonb) returns json language plpgsql security definer set search_path to 'public' as $function$
declare t uuid; v jsonb;
begin
  t := _teacher(p_pin);
  if not _zl_allow(t,'bot_manage') then raise exception 'no_access'; end if;
  select jsonb_object_agg(key, value) into v from jsonb_each(p_cfg)
    where key in ('all','warm','prep','prompt','attcheck','pause','report','dc','listen','weekly','bday','pay','welcome','parents','journal','star','dgame') and jsonb_typeof(value) = 'boolean';
  insert into app_settings(k, v) values ('bot_auto', coalesce(v, '{}')) on conflict (k) do update set v = app_settings.v || excluded.v, updated_at = now();
  return (select v from app_settings where k = 'bot_auto');
end $function$;
