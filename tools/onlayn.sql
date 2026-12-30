-- 🌐 Onlayn mashq imtihoni (imtihon/, qogoz/onlayn.js, tools/onlayn.ts). Qayta ishga tushirsa bo'ladi. Faqat YANGI jadvallar, mavjudlariga tegmaydi.
-- Kirish: imtihon kodi + 考生序号 + parol. Parolning o'zi serverga kelmaydi: brauzer PBKDF2 (250 000) bilan tamg'a yasaydi, bazada shu tamg'aning SHA-256 si turadi.
-- Savollar va audio 'onl-media' yopiq omborida SHIFRLANGAN turadi, bo'lim kaliti faqat o'sha bo'lim boshlanganda beriladi.
-- To'g'ri javoblar kaliti bu yerda YO'Q: javoblarni laoshi brauzeri Firebase'dagi testKeys bilan tekshiradi.
create table if not exists public.onl_media(
  mock_id text primary key check (mock_id ~ '^H[1-6]-[a-z0-9]{2,8}$'),
  pages jsonb not null default '[]', files jsonb not null default '{}', keys jsonb not null default '{}', dur int, by_t uuid, updated_at timestamptz not null default now());
create table if not exists public.onl_exams(
  tid text primary key check (tid ~ '^mk[0-6]-\d{5}$'), code text not null, title text not null, lv int not null, mock_id text not null, by_t uuid not null,
  mode text not null check (mode in ('sync','free')), from_at timestamptz, to_at timestamptz, rows jsonb not null, plan jsonb not null,
  start_at timestamptz, stop_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.onl_seats(
  tid text not null references public.onl_exams(tid) on delete cascade, no int not null check (no between 1 and 99999), sid text not null, name text not null, a_hash text not null,
  tok_hash text unique, dev int not null default 0, agreed_at timestamptz, rule_v int, ready_at timestamptz, start_at timestamptz, done_at timestamptz, seen_at timestamptz,
  plan jsonb, extra int not null default 0, ans jsonb not null default '{}', rev int not null default 0, late int not null default 0, away int not null default 0, away_s int not null default 0, hist jsonb,
  primary key(tid,no));
alter table public.onl_media enable row level security; alter table public.onl_exams enable row level security; alter table public.onl_seats enable row level security;
revoke all on public.onl_media, public.onl_exams, public.onl_seats from anon, authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('onl-media','onl-media',false,26214400,array['application/octet-stream']) on conflict (id) do nothing;

create or replace function public._onl_h(p text) returns text language sql immutable set search_path to 'public' as $$ select encode(sha256(convert_to(p,'UTF8')),'hex') $$;
create or replace function public._onl_ms(t timestamptz) returns bigint language sql immutable set search_path to 'public' as $$ select floor(extract(epoch from t)*1000)::bigint $$;

-- Savol raqami → bo'lim
create or replace function public._onl_sec(p_rows jsonb, p_n int) returns text language plpgsql immutable set search_path to 'public' as $$
declare r jsonb; k int := 0;
begin
  for r in select x from jsonb_array_elements(p_rows) with ordinality a(x,o) order by o loop k := k+(r->>1)::int; if p_n between 1 and k then return r->>0; end if; end loop; return null;
end $$;

-- Vaqt jadvali: [{s,a,b}] — bo'lim, boshlanishi va tugashi. Boshlanmagan bo'lsa null. Qo'shimcha daqiqalar oxirgi bo'limga
create or replace function public._onl_tl(e public.onl_exams, s public.onl_seats) returns table(i int, sec text, a timestamptz, b timestamptz) language plpgsql stable set search_path to 'public' as $$
declare t timestamptz := case when e.mode='sync' then e.start_at else s.start_at end; p jsonb := coalesce(s.plan,e.plan); n int := jsonb_array_length(p);
begin
  if t is null then return; end if;
  for j in 0..n-1 loop i := j; sec := p->j->>0; a := t; b := t+make_interval(secs => (p->j->>1)::int + case when j=n-1 then s.extra*60 else 0 end); t := b;
    if e.stop_at is not null then a := least(a,e.stop_at); b := least(b,e.stop_at); end if; return next; end loop;
end $$;

create or replace function public._onl_state(e public.onl_exams, s public.onl_seats, p_full boolean) returns jsonb language plpgsql stable set search_path to 'public' as $$
declare m onl_media; k jsonb := '{}'; x record; o jsonb;
begin
  select * into m from onl_media where mock_id=e.mock_id;
  if s.done_at is null and s.agreed_at is not null then
    for x in select * from _onl_tl(e,s) loop
      if x.a <= now()+interval '60 seconds' and x.b > now() then
        if x.sec='f' then k := k||jsonb_build_object('l',m.keys->'l'); else k := k||jsonb_build_object(x.sec,m.keys->x.sec); if x.sec='l' then k := k||jsonb_build_object('a',m.keys->'a'); end if; end if;
      end if; end loop;
  end if;
  o := jsonb_build_object('now',_onl_ms(clock_timestamp()),'mode',e.mode,'from',_onl_ms(e.from_at),'to',_onl_ms(e.to_at),'agreed',s.agreed_at is not null,'ready',s.ready_at is not null,'done',_onl_ms(s.done_at),'rev',s.rev,
    'tl',(select coalesce(jsonb_agg(jsonb_build_array(sec,_onl_ms(a),_onl_ms(b)) order by i),'[]') from _onl_tl(e,s)),'stop',e.stop_at is not null,'keys',jsonb_strip_nulls(k),'files',m.files);
  if p_full then o := o||jsonb_build_object('title',e.title,'code',e.code,'lv',e.lv,'name',s.name,'no',s.no,'rows',e.rows,'plan',e.plan,'pages',m.pages,'dur',m.dur,'aud',m.files ? 'a','ans',s.ans); end if;
  return o;
end $$;

-- Kirish. Parol 31^8 (≈40 bit), noto'g'ri kod va noto'g'ri parolga bir xil javob. Yangi qurilma eskisini uzadi (dev — necha marta kirilgani)
create or replace function public.s_onl_in(p_code text, p_no int, p_a text) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare e onl_exams; s onl_seats; tok text := replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
  if p_code is null or p_code !~ '^M[0-6]-\d{5}$' or p_a is null or p_a !~ '^[A-Za-z0-9_-]{40,50}$' then return jsonb_build_object('err','wrong'); end if;
  select * into e from onl_exams where tid='mk'||substr(p_code,2);
  if e.tid is not null then select * into s from onl_seats where tid=e.tid and no=p_no and a_hash=_onl_h(p_a) for update; end if;
  if s.tid is null then return jsonb_build_object('err','wrong'); end if;
  update onl_seats set tok_hash=_onl_h(tok), dev=dev+1, seen_at=now() where tid=s.tid and no=s.no returning * into s;
  return _onl_state(e,s,true)||jsonb_build_object('tok',tok);
end $$;

-- O'quvchi amallari: st — holat, ok — rozilik, rdy — tayyor, go — boshlash (erkin), nx — bo'limni erta tugatish (erkin), sv — javoblar, fin — topshirish
create or replace function public.s_onl(p_tok text, p_op text, p_d jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare e onl_exams; s onl_seats; k text; v jsonb; sc text; fin timestamptz; lim timestamptz; n int; p jsonb; x record; ch int := 0; lt int := 0; d jsonb := coalesce(p_d,'{}');
begin
  if p_tok is null or p_tok !~ '^[a-f0-9]{64}$' then return jsonb_build_object('err','token'); end if;
  select * into s from onl_seats where tok_hash=_onl_h(p_tok) for update; if s.tid is null then return jsonb_build_object('err','token'); end if;
  select * into e from onl_exams where tid=s.tid;
  if p_op='st' then if s.seen_at is null or s.seen_at < now()-interval '10 seconds' then update onl_seats set seen_at=now() where tid=s.tid and no=s.no; end if; return _onl_state(e,s,coalesce((d->>'full')::boolean,false)); end if;
  if p_op='ok' then if d->>'v' !~ '^\d{1,4}$' then raise exception 'invalid'; end if; update onl_seats set agreed_at=coalesce(agreed_at,now()), rule_v=coalesce(rule_v,(d->>'v')::int), seen_at=now() where tid=s.tid and no=s.no returning * into s; return _onl_state(e,s,false); end if;
  if s.agreed_at is null then return jsonb_build_object('err','agree'); end if;
  select max(t.b) into fin from _onl_tl(e,s) t;
  if p_op='rdy' then update onl_seats set ready_at=coalesce(ready_at,now()), seen_at=now() where tid=s.tid and no=s.no returning * into s;
  elsif p_op='go' then
    if e.mode<>'free' then raise exception 'invalid'; end if;
    if s.start_at is null then
      if e.stop_at is not null or now()>e.to_at then return jsonb_build_object('err','over'); end if; if now()<e.from_at then return jsonb_build_object('err','early'); end if;
      update onl_seats set start_at=now()+interval '4 seconds', seen_at=now() where tid=s.tid and no=s.no returning * into s; end if;
  elsif p_op='nx' then
    if e.mode='free' and s.done_at is null then
      select * into x from _onl_tl(e,s) t where now()>=t.a and now()<t.b; p := coalesce(s.plan,e.plan);
      if x.sec in ('f','r','w') and x.sec=d->>'s' and x.i < jsonb_array_length(p)-1 then
        p := jsonb_set(p,array[x.i::text,'1'],to_jsonb(greatest(1,floor(extract(epoch from now()-x.a))::int))); update onl_seats set plan=p, seen_at=now() where tid=s.tid and no=s.no returning * into s; end if; end if;
  elsif p_op in ('sv','fin') then
    if fin is null then return jsonb_build_object('err','notyet'); end if;
    if s.done_at is null and now() <= fin+interval '10 minutes' then
      if jsonb_typeof(coalesce(d->'a','{}'))<>'object' or length((d->'a')::text)>60000 then raise exception 'invalid'; end if;
      for k,v in select * from jsonb_each(coalesce(d->'a','{}')) loop
        if k !~ '^q\d{3}$' then raise exception 'invalid'; end if; sc := _onl_sec(e.rows,substr(k,2)::int); if sc is null then raise exception 'invalid'; end if;
        if jsonb_typeof(v)='null' then if s.ans ? k then s.ans := s.ans-k; else continue; end if;
        elsif jsonb_typeof(v)<>'object' or length(v::text)>8000 or not (v ? 'v' or v ? 'text') or (v ? 'text' and jsonb_typeof(v->'text')<>'string') or (v ? 'v' and jsonb_typeof(v->'v') not in ('number','boolean','array')) then raise exception 'invalid';
        elsif s.ans->k = v then continue; else s.ans := s.ans||jsonb_build_object(k,case when v ? 'text' then jsonb_build_object('text',v->'text') else jsonb_build_object('v',v->'v') end); end if;
        ch := ch+1; select max(t.b) into lim from _onl_tl(e,s) t where t.sec=sc or (sc='l' and t.sec='f'); if now() > lim+interval '90 seconds' then lt := lt+1; end if;
      end loop;
      if length(s.ans::text)>80000 then raise exception 'invalid'; end if;
      n := case when d->>'aw' ~ '^\d{1,4}$' then (d->>'aw')::int else 0 end;
      update onl_seats set ans=s.ans, rev=rev+(ch>0)::int, late=late+lt, away=greatest(away,n), away_s=greatest(away_s,case when d->>'as' ~ '^\d{1,6}$' then (d->>'as')::int else 0 end), seen_at=now(),
        done_at=case when p_op='fin' then now() end where tid=s.tid and no=s.no returning * into s;
    elsif s.done_at is null then return _onl_state(e,s,false)||jsonb_build_object('err','closed'); end if;
  else raise exception 'invalid'; end if;
  return _onl_state(e,s,false);
end $$;

-- Edge funksiyasi uchun: shu o'quvchi oladigan fayllar
create or replace function public.onl_files(p_tok text) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('id',m.mock_id,'files',m.files) from onl_seats s join onl_exams e using(tid) join onl_media m on m.mock_id=e.mock_id where s.tok_hash=_onl_h(p_tok) and s.agreed_at is not null and s.done_at is null and e.stop_at is null and (e.to_at is null or now() < e.to_at+interval '1 day');
$$;

-- ---------- laoshi ----------
create or replace function public.t_onl_media(p_pin text, p_id text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); m onl_media; ed boolean;
begin
  if not _mock_ok(t,p_id) then raise exception 'no_access'; end if; ed := _mock_edit(t,p_id); select * into m from onl_media where mock_id=p_id;
  return jsonb_build_object('edit',ed,'pages',coalesce(m.pages,'[]'),'files',coalesce(m.files,'{}'),'dur',m.dur,'at',m.updated_at)||case when ed then jsonb_build_object('keys',coalesce(m.keys,'{}')) else '{}' end;
end $$;

create or replace function public.t_onl_media_save(p_pin text, p_id text, p_body jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); f jsonb := coalesce(p_body->'files','{}'); k jsonb := coalesce(p_body->'keys','{}'); g jsonb := p_body->'pages'; q text;
begin
  if not _mock_edit(t,p_id) or not exists(select 1 from mock_tests where id=p_id) then raise exception 'no_access'; end if;
  if jsonb_typeof(f)<>'object' or jsonb_typeof(k)<>'object' or length(p_body::text)>20000 or exists(select 1 from jsonb_each(f) x where x.key not in ('l','r','w','a') or coalesce(x.value->>'n','') !~ '^[a-z0-9]{16}-[lrwa]$' or right(x.value->>'n',1)<>x.key or coalesce(x.value->>'z','') !~ '^\d{1,8}$')
    or exists(select 1 from jsonb_each_text(k) x where x.key not in ('l','r','w','a') or x.value !~ '^[A-Za-z0-9_-]{43}$') or (select coalesce(array_agg(x order by x),'{}') from jsonb_object_keys(f) x) <> (select coalesce(array_agg(x order by x),'{}') from jsonb_object_keys(k) x) then raise exception 'invalid'; end if;
  if g is not null and (jsonb_typeof(g)<>'array' or jsonb_array_length(g)>80 or exists(select 1 from jsonb_array_elements(g) x where jsonb_typeof(x)<>'array')) then raise exception 'invalid'; end if;
  insert into onl_media(mock_id,by_t) values(p_id,t) on conflict do nothing;
  if g is not null then update onl_media set files=files-'l'-'r'-'w', keys=keys-'l'-'r'-'w' where mock_id=p_id; end if;   -- savollar to'liq almashadi
  if p_body->>'del'='a' then update onl_media set files=files-'a', keys=keys-'a', dur=null where mock_id=p_id; end if;
  update onl_media set files=files||f, keys=keys||k, pages=coalesce(g,pages), dur=case when p_body->>'dur' ~ '^\d{1,5}$' then (p_body->>'dur')::int else dur end, by_t=t, updated_at=now() where mock_id=p_id;
  return t_onl_media(p_pin,p_id);
end $$;

create or replace function public._onl_mine(t uuid, p_tid text) returns boolean language sql stable security definer set search_path to 'public' as $$ select t is not null and exists(select 1 from onl_exams e where e.tid=p_tid and (e.by_t=t or _is_admin(t))) $$;

create or replace function public.t_onl_get(p_pin text, p_tid text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); e onl_exams; m onl_media;
begin
  select * into e from onl_exams where tid=p_tid; if e.tid is null then return jsonb_build_object('none',true); end if; if not _onl_mine(t,p_tid) then raise exception 'no_access'; end if;
  select * into m from onl_media where mock_id=e.mock_id;
  return jsonb_build_object('now',_onl_ms(clock_timestamp()),'mode',e.mode,'from',_onl_ms(e.from_at),'to',_onl_ms(e.to_at),'plan',e.plan,'rows',e.rows,'start',_onl_ms(e.start_at),'stop',_onl_ms(e.stop_at),'mock',e.mock_id,'aud',coalesce(m.files ? 'a',false),
    'seats',(select coalesce(jsonb_agg(jsonb_build_object('no',s.no,'sid',s.sid,'name',s.name,'dev',s.dev,'agreed',_onl_ms(s.agreed_at),'ready',_onl_ms(s.ready_at),'done',_onl_ms(s.done_at),'seen',_onl_ms(s.seen_at),'extra',s.extra,'n',(select count(*) from jsonb_object_keys(s.ans)),'rev',s.rev,'late',s.late,'away',s.away,'away_s',s.away_s,'old',coalesce(jsonb_array_length(s.hist),0),
      'tl',(select coalesce(jsonb_agg(jsonb_build_array(x.sec,_onl_ms(x.a),_onl_ms(x.b)) order by x.i),'[]') from _onl_tl(e,s) x)) order by s.no),'[]') from onl_seats s where s.tid=e.tid));
end $$;

-- Tugagan javoblar (jadvalga olish uchun)
create or replace function public.t_onl_ans(p_pin text, p_tid text, p_nos int[]) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not _onl_mine(_teacher(p_pin),p_tid) then raise exception 'no_access'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('no',s.no,'sid',s.sid,'rev',s.rev,'ans',s.ans,'away',s.away,'start',_onl_ms(coalesce(s.start_at,e.start_at)),'done',_onl_ms(s.done_at))),'[]') from onl_seats s join onl_exams e using(tid) where s.tid=p_tid and s.no=any(p_nos));
end $$;

create or replace function public.t_onl_save(p_pin text, p_body jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare t uuid := _teacher(p_pin); i text := p_body->>'tid'; e onl_exams; m onl_media; r jsonb := p_body->'rows'; p jsonb := p_body->'plan'; md text := p_body->>'mode'; st jsonb := p_body->'seats'; f timestamptz; z timestamptz; live boolean; nos int[];
begin
  if t is null or i is null or i !~ '^mk[0-6]-\d{5}$' then raise exception 'invalid'; end if;
  select * into e from onl_exams where tid=i for update; if e.tid is not null and not _onl_mine(t,i) then raise exception 'no_access'; end if; if not _mock_ok(t,p_body->>'mock') then raise exception 'no_access'; end if;
  if md is null or md not in ('sync','free') or length(p_body::text)>200000 or coalesce(length(trim(p_body->>'title')),0) not between 2 and 200 or jsonb_typeof(r) is distinct from 'array' or jsonb_typeof(p) is distinct from 'array' or jsonb_typeof(st) is distinct from 'array' then raise exception 'invalid'; end if;
  if jsonb_array_length(r) not between 1 and 40 or exists(select 1 from jsonb_array_elements(r) x where jsonb_typeof(x)<>'array' or coalesce(x->>0,'') !~ '^[lrw]$' or coalesce(x->>1,'') !~ '^([1-9]\d?|100)$' or coalesce(x->>2,'') !~ '^[a-z0-9]{1,4}$') then raise exception 'invalid'; end if;
  if jsonb_array_length(p) not between 1 and 4 or exists(select 1 from jsonb_array_elements(p) x where jsonb_typeof(x)<>'array' or coalesce(x->>0,'') !~ '^[lfrw]$' or coalesce(x->>1,'') !~ '^\d{2,5}$' or (x->>1)::int not between 30 and 10800) or (select count(distinct x->>0) from jsonb_array_elements(p) x)<>jsonb_array_length(p) then raise exception 'invalid'; end if;
  if jsonb_array_length(st) not between 1 and 400 or exists(select 1 from jsonb_array_elements(st) x where coalesce(x->>'no','') !~ '^\d{1,5}$' or coalesce(x->>'sid','') !~ '^[\w-]{1,60}$' or coalesce(length(x->>'name'),0) not between 1 and 120 or (x ? 'a' and x->>'a' !~ '^[A-Za-z0-9_-]{40,50}$')) then raise exception 'invalid'; end if;
  if md='free' then begin f := (p_body->>'from')::timestamptz; z := (p_body->>'to')::timestamptz; exception when others then raise exception 'invalid'; end; if f is null or z is null or z<=f or z>f+interval '60 days' then raise exception 'dates'; end if; end if;
  select * into m from onl_media where mock_id=p_body->>'mock';
  if m.mock_id is null or exists(select 1 from jsonb_array_elements(r) x where not m.files ? (x->>0)) then raise exception 'media'; end if;
  if md='free' and exists(select 1 from jsonb_array_elements(r) x where x->>0='l') and not m.files ? 'a' then raise exception 'audio'; end if;
  live := e.tid is not null and (e.start_at is not null or exists(select 1 from onl_seats where tid=i and start_at is not null));
  if live and (e.mode<>md or e.plan<>p or e.rows<>r or e.mock_id<>p_body->>'mock') then raise exception 'started'; end if;   -- boshlangach vaqt va savollar o'zgarmaydi
  select array_agg((x->>'no')::int) into nos from jsonb_array_elements(st) x;
  if exists(select 1 from onl_seats where tid=i and no<>all(nos) and (ans<>'{}' or start_at is not null)) then raise exception 'seat_used'; end if;
  insert into onl_exams(tid,code,title,lv,mock_id,by_t,mode,from_at,to_at,rows,plan) values(i,'M'||substr(i,3),trim(p_body->>'title'),substr(i,3,1)::int,p_body->>'mock',t,md,f,z,r,p)
    on conflict (tid) do update set title=excluded.title,mock_id=excluded.mock_id,mode=excluded.mode,from_at=excluded.from_at,to_at=excluded.to_at,rows=excluded.rows,plan=excluded.plan,updated_at=now();
  delete from onl_seats where tid=i and no<>all(nos);
  if exists(select 1 from jsonb_array_elements(st) x where not x ? 'a' and not exists(select 1 from onl_seats s where s.tid=i and s.no=(x->>'no')::int)) then raise exception 'invalid'; end if;
  insert into onl_seats(tid,no,sid,name,a_hash) select i,(x->>'no')::int,x->>'sid',x->>'name',_onl_h(x->>'a') from jsonb_array_elements(st) x where x ? 'a' on conflict (tid,no) do nothing;
  update onl_seats s set name=x->>'name', sid=x->>'sid' from jsonb_array_elements(st) x where s.tid=i and s.no=(x->>'no')::int and (s.name<>x->>'name' or s.sid<>x->>'sid');
  return t_onl_get(p_pin,i);
end $$;

-- Boshqarish: start/cancel (birga), stop — hammaga tugatish, extra — +daqiqa, reset — o'quvchi boshidan, again — hammasi boshidan. Eski javoblar hist da qoladi
create or replace function public.t_onl_go(p_pin text, p_tid text, p_op text, p_no int default null, p_v int default null) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare e onl_exams;
begin
  if not _onl_mine(_teacher(p_pin),p_tid) then raise exception 'no_access'; end if; select * into e from onl_exams where tid=p_tid for update;
  if p_op='start' then if e.mode<>'sync' then raise exception 'invalid'; end if; update onl_exams set start_at=now()+interval '15 seconds', stop_at=null where tid=p_tid and start_at is null;
  elsif p_op='cancel' then update onl_exams set start_at=null where tid=p_tid and start_at>now();
  elsif p_op='stop' then update onl_exams set stop_at=now() where tid=p_tid and stop_at is null;
  elsif p_op='extra' then if p_v is null or p_v not between 1 and 60 then raise exception 'invalid'; end if; update onl_seats s set extra=least(180,s.extra+p_v) where s.tid=p_tid and (p_no is null or s.no=p_no) and s.done_at is null;
  elsif p_op='reset' or p_op='again' then
    if p_op='reset' and p_no is null then raise exception 'invalid'; end if;
    update onl_seats s set hist=case when s.ans<>'{}' then coalesce(s.hist,'[]')||jsonb_build_array(jsonb_build_object('at',now(),'ans',s.ans,'away',s.away,'late',s.late)) else s.hist end, ans='{}', rev=s.rev+1, plan=null, extra=0, start_at=null, done_at=null, ready_at=null, late=0, away=0, away_s=0, tok_hash=case when p_op='reset' then null else s.tok_hash end
      where s.tid=p_tid and (p_op='again' or s.no=p_no);
    if p_op='again' then update onl_exams set start_at=null, stop_at=null where tid=p_tid; end if;
  else raise exception 'invalid'; end if;
  return t_onl_get(p_pin,p_tid);
end $$;

revoke all on function public._onl_h(text), public._onl_ms(timestamptz), public._onl_sec(jsonb,int), public._onl_tl(public.onl_exams,public.onl_seats), public._onl_state(public.onl_exams,public.onl_seats,boolean), public._onl_mine(uuid,text), public.s_onl_in(text,int,text), public.s_onl(text,text,jsonb), public.onl_files(text),
  public.t_onl_media(text,text), public.t_onl_media_save(text,text,jsonb), public.t_onl_get(text,text), public.t_onl_ans(text,text,int[]), public.t_onl_save(text,jsonb), public.t_onl_go(text,text,text,int,int) from public, anon, authenticated;
grant execute on function public.s_onl_in(text,int,text), public.s_onl(text,text,jsonb), public.t_onl_media(text,text), public.t_onl_media_save(text,text,jsonb), public.t_onl_get(text,text), public.t_onl_ans(text,text,int[]), public.t_onl_save(text,jsonb), public.t_onl_go(text,text,text,int,int) to anon, authenticated, service_role;
grant execute on function public.onl_files(text) to service_role;
