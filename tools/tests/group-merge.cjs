// 🧬 Guruhlarni birlashtirish va 🐞 muammo xabarlari: PGlite, o'ylab topilgan ma'lumot
const fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const { PGlite } = require('@electric-sql/pglite'); const db = new PGlite(), U = n => '00000000-0000-0000-0000-00000000000' + n;
  await db.exec(`create role anon; create role authenticated; create role service_role;
   create table teachers(id uuid primary key,name text,role text); insert into teachers values('${U(1)}','Admin','admin'),('${U(2)}','Laoshi','teacher'),('${U(3)}','Boshqa','teacher');
   create table groups(code text primary key,name text,zhuli_gid text unique,frozen_at timestamptz,frozen_by uuid,frozen_note text); insert into groups values('A','Eski','ga'),('B','Yangi','gb'),('C','Uchinchi','gc');
   create table students(id text primary key,zhuli_sid text,group_code text); insert into students values('z_1','1','A'),('z_2','2','A'),('z_3','3','B'),('z_9','9','C');
   create table homework(code text,group_code text,students text[]); insert into homework values('h1','A',null),('h2','A','{z_1}'),('h3','B',null);
   create table results(id int,student_id text,group_code text); insert into results values(1,'z_1','A'),(2,'z_3','B'),(3,'z_9','C');
   create table excuses(gid text,group_code text,applied_at timestamptz); insert into excuses values('ga','A',null),('ga','A',now());
   create table att_pause(gid text,group_name text,resolved_at timestamptz); insert into att_pause values('ga','Eski',null),('ga','Eski',now());
   create table att_stats(zsid text primary key,gid text); insert into att_stats values('1','ga'),('3','gb');
   create table pay_receipts(gid text,group_code text,decided_at timestamptz); insert into pay_receipts values('ga','A',null),('ga','A',now());
   create table group_chats(group_code text primary key,chat_id bigint,title text,link_code text,linked_at timestamptz); insert into group_chats values('A',-5,'Eski chat',null,now()),('B',null,null,'kod',null);
   create function _teacher(p text) returns uuid language plpgsql as $$begin if p not in('1','2','3') then raise exception 'bad_session'; end if; return ('00000000-0000-0000-0000-00000000000'||p)::uuid; end$$;
   create function _is_admin(t uuid) returns boolean language sql as $$select role='admin' from teachers where id=t$$;`);
  for (const f of ['group-merge', 'bug-reports']) { const s = fs.readFileSync(path.join(__dirname, '../' + f + '.sql'), 'utf8'); await db.exec(s); await db.exec(s); }
  const q = async (s, a) => Object.values((await db.query(s, a)).rows[0])[0], bad = (p, re) => assert.rejects(p, re), all = async s => (await db.query(s)).rows;
  const start = (p, a, b, k = { students: { 1: { name: 'x' }, 2: { name: 'y' } } }) => q('select t_group_merge_start($1,$2,$3,$4::jsonb)', [p, a, b, JSON.stringify(k)]);
  await bad(start('2', 'ga', 'gb'), /no_access/); await bad(start('1', 'ga', 'ga'), /invalid/); await bad(start('1', 'ga', 'gb', {}), /invalid/); await bad(start('1', 'ga', 'zz'), /not_synced/);
  const i = await start('1', 'ga', 'gb'); assert.equal((await all("select 1 from students where group_code='A'")).length, 2, 'start hech narsani o\'zgartirmaydi'); await bad(q("select t_group_merge_done('2',$1)", [i]), /no_access/);
  const r = await q("select t_group_merge_done('1',$1)", [i]); assert.deepEqual(r, { ok: true, students: 2, homework: 2, results: 1, chat: true }); assert.deepEqual(await q("select t_group_merge_done('1',$1)", [i]), r);
  assert.deepEqual((await all('select id,group_code g from students order by 1')).map(x => x.id + x.g), ['z_1B', 'z_2B', 'z_3B', 'z_9C']);
  const h = await all('select code,group_code g,students s from homework order by 1'); assert.deepEqual(h[0].s.sort(), ['z_1', 'z_2']); assert.deepEqual(h[1].s, ['z_1']); assert.equal(h[2].s, null); assert(h.every(x => x.g === 'B'));
  assert.deepEqual((await all("select gid from excuses order by applied_at nulls first")).map(x => x.gid), ['gb', 'ga']); assert.deepEqual((await all("select gid from pay_receipts order by decided_at nulls first")).map(x => x.gid), ['gb', 'ga']);
  assert.deepEqual((await all('select group_code g,chat_id c from group_chats order by 1')).map(x => x.g + x.c), ['Anull', 'B-5']); const a = (await all("select * from groups where code='A'"))[0]; assert(a.frozen_at && a.frozen_note === '→ Yangi');
  // serverda yo'q (faqat Firebase'dagi) eski guruh
  const j = await start('1', 'yoq', 'gb', { students: { 77: {} } }); assert.equal((await q("select t_group_merge_done('1',$1)", [j])).students, 0); assert.equal((await all('select * from groups where frozen_at is not null')).length, 1);
  const N = (p, t = 'tugma ishlamadi', inf = {}) => q('select bug_new($1,$2,$3,$4::jsonb,false)', [p, 'davomat/', t, JSON.stringify(inf)]); const b = await N('2'); assert.equal(b.num, 1); assert.equal(b.name, 'Laoshi'); await bad(N('2', 'a'), /invalid/); await bad(N('2', 'abc', { x: 'y'.repeat(7000) }), /invalid/); await bad(N('x'), /bad_session/); await N('3');
  let L = await q("select t_bugs('1')"); assert(L.admin && L.open === 2 && L.rows.length === 2 && L.rows[0].info); L = await q("select t_bugs('2')"); assert(!L.admin && L.rows.length === 1 && L.rows[0].info == null);
  await bad(q("select bug_close('2',null,$1,'')", [b.id]), /no_access/); const c = await q("select bug_close('1',null,$1,'  Tuzatildi ')", [b.id]); assert.equal(c.answer, 'Tuzatildi'); assert.equal(c.by_t, U(2)); assert.equal(await q("select bug_close('1',null,$1,'')", [b.id]), null);
  for (let k = 0; k < 19; k++) await N('2'); await bad(N('2'), /too_many/);
  for (const f of ['bug_new', 'bug_close']) assert.equal(await q(`select bool_or(has_function_privilege('anon',oid,'execute')) from pg_proc where proname='${f}'`), false); assert.equal(await q("select has_table_privilege('anon','bug_reports','select') or has_table_privilege('anon','group_merges','select')"), false);
  console.log('PASS group merge and bug reports: access, idempotent, homework scope, chat, limits');
})().catch(e => { console.error(String(e.message || e).slice(0, 600), String(e.stack).split('\n').filter(x => /group-merge/.test(x)).join()); process.exit(1); });
