// 🔁 Guruhni o'tkazish: tools/group-transfer.sql (worker tomoni chinese-content-manager'da)
const fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const { PGlite } = require('@electric-sql/pglite'); const db = new PGlite(), U = n => '00000000-0000-0000-0000-00000000000' + n;
  await db.exec(`create role anon; create role authenticated; create role service_role; create table zl_caps(cap text primary key,grp text,label text,ord int,kind text,act text); create table zl_staff_limits(uid text primary key,blocked text[],granted text[]);
   create table teachers(id uuid primary key,name text,fb_uid text,role text); insert into teachers values('${U(1)}','Admin','adm','admin'),('${U(2)}','A','a','teacher'),('${U(3)}','B','b','teacher');
   create table groups(code text,name text,zhuli_gid text,teacher_id uuid,zhuli_members text[]); insert into groups values('AAA','HSK1','g1','${U(2)}','{b,x}'); create table group_access(group_code text,fb_uid text,mode text);
   create function _teacher(p text) returns uuid language sql as $$select id from teachers where fb_uid=p$$; create function _is_admin(t uuid) returns boolean language sql as $$select role='admin' from teachers where id=t$$;
   create function _zl_allow(t uuid,cap text) returns boolean language sql as $$select _is_admin(t) or exists(select 1 from teachers a join zl_staff_limits b on a.fb_uid=b.uid where a.id=t and $2=any(b.granted))$$;`);
  const sql = fs.readFileSync(path.join(__dirname, '../group-transfer.sql'), 'utf8'); await db.exec(sql); await db.exec(sql);
  const q = async (s, a) => Object.values((await db.query(s, a)).rows[0] || { v: null })[0], N = o => q('select gt_new($1::jsonb)', [JSON.stringify({ zgid: 'g1', gname: 'HSK1', from_uid: 'a', from_name: 'A', to_uid: 'b', to_name: 'B', by_uid: 'a', by_name: 'A', kind: 'ask', keep: true, ...o })]);
  assert.deepEqual((await db.query("select cap,kind from zl_caps order by 1")).rows, [{ cap: 'groups_give', kind: 'limit' }, { cap: 'groups_transfer', kind: 'grant' }]);
  let m = await q("select gt_me('a')"); assert(m.give && !m.transfer); await db.exec("insert into zl_staff_limits values('a','{groups_give}','{groups_transfer}')"); m = await q("select gt_me('a')"); assert(!m.give && m.transfer);
  const i = await N(); await assert.rejects(N(), /pending_exists/); assert.equal(await q('select gt_claim($1,$2)', [i, 'a']), null); assert.equal((await q('select gt_claim($1,$2)', [i, 'b'])).to_uid, 'b'); assert.equal(await q('select gt_claim($1,$2)', [i, 'b']), null, 'ikki marta bosilmaydi');
  await db.query('select gt_finish($1,false)', [i]); assert(await q('select gt_claim($1,$2)', [i, 'b'])); await db.query('select gt_finish($1,true)', [i]);
  const g = (await db.query('select * from groups')).rows[0]; assert.equal(g.teacher_id, U(3)); assert.deepEqual(g.zhuli_members.sort(), ['a', 'x']);
  const j = await N({ from_uid: 'b', to_uid: 'a' }); assert.equal(await q("select gt_close($1,'x',false,'cancelled')", [j]), null); assert.equal(await q("select gt_close($1,'b',false,'declined')", [j]), null); assert(await q("select gt_close($1,'a',false,'declined')", [j]));
  const k = await N(); const d = await N({ kind: 'direct', by_uid: 'adm' }); assert(d); assert.equal(await q('select gt_claim($1,$2)', [k, 'b']), null, "to'g'ridan o'tkazish ochiq taklifni bekor qiladi"); await db.query('select gt_finish($1,false)', [d]);
  const L = await q("select gt_list('adm',true)"); assert.equal(L.log.length, 4); assert.deepEqual(L.log.map(x => x.status).sort(), ['accepted', 'cancelled', 'declined', 'failed']);
  assert.equal(await q("select bool_or(has_function_privilege('anon',oid,'execute')) from pg_proc where proname like 'gt\\_%'"), false);
  console.log('PASS group transfer: caps, claim once, retry, decline, direct');
})().catch(e => { console.error(e); process.exit(1); });
