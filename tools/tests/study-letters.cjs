// 📄 Ma'lumotnoma (tools/study-letters.sql): PGlite'da, o'ylab topilgan ismlar bilan
const fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  const { PGlite } = require('@electric-sql/pglite'); const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
   create table teachers(id uuid,name text); insert into teachers values('00000000-0000-0000-0000-000000000001','Admin'),('00000000-0000-0000-0000-000000000002','Laoshi');
   create table groups(code text,name text,zhuli_gid text,sched jsonb,frozen_at timestamptz); insert into groups values('A','HSK 2','g1','{"days":[2,4,6],"time":"16:00","room":"5"}',null),('B','Arxiv','g2',null,now()),('C','HSK 1','g3','{}',null);
   create table students(id text,zhuli_sid text,group_code text,frozen_at timestamptz); insert into students values('z1','s1','A',null),('z2','s2','A',now()),('z3','s3','B',null),('z4','s4','C',null);
   create function _teacher(p text) returns uuid language sql as $$select case p when 'adm' then '00000000-0000-0000-0000-000000000001'::uuid when 'tch' then '00000000-0000-0000-0000-000000000002'::uuid end$$;
   create function _zl_allow(t uuid,c text) returns boolean language sql as $$select t='00000000-0000-0000-0000-000000000001'::uuid and c='cert_edit'$$;`);
  const sql = fs.readFileSync(path.join(__dirname, '../study-letters.sql'), 'utf8'); await db.exec(sql); await db.exec(sql);
  const q = async (s, a) => Object.values((await db.query(s, a)).rows[0])[0], bad = (p, re) => assert.rejects(p, re);
  const iss = o => { const r = { p: 'adm', g: 'g1', s: 's1', n: '  Aliyeva   Test ', c: 'zh', l: 2, d: '2025-09-02', k: 30, ...o }; return q('select t_letter_issue($1,$2,$3,$4,$5,$6,$7,$8)', [r.p, r.g, r.s, r.n, r.c, r.l, r.d, r.k]); };
  const a = await iss(), y = a.no.slice(0, 4); assert.equal(a.no, y + '/001'); assert.equal((await iss({ g: 'g3', s: 's4', l: null })).no, y + '/002');
  const L = await q('select study_letter($1)', [a.id]); assert.equal(L.name, 'Aliyeva Test'); assert.deepEqual(L.sched, { days: [2, 4, 6], time: '16:00' }); assert.equal(L.expired, false); assert.deepEqual(Object.keys(L).sort(), ['course', 'expired', 'issued_at', 'level', 'name', 'no', 'revoked', 'sched', 'since', 'until']);
  for (const p of ['tch', 'x']) await bad(iss({ p }), /no_access/); await bad(iss({ s: 's2' }), /not_studying/); await bad(iss({ g: 'g2', s: 's3' }), /not_studying/); await bad(iss({ s: 's4' }), /not_studying/); await bad(iss({ g: 'zz' }), /not_found/);
  for (const o of [{ n: 'A' }, { c: 'xx' }, { l: 7 }, { d: '2099-01-01' }, { d: null }, { k: 0 }, { k: 900 }]) await bad(iss(o), /invalid/);
  assert.equal((await q("select t_letter_list('adm')")).length, 2); await bad(q("select t_letter_list('tch')"), /no_access/); await bad(q('select t_letter_revoke($1,$2)', ['tch', a.id]), /no_access/);
  await q('select t_letter_revoke($1,$2)', ['adm', a.id]); assert.equal((await q('select study_letter($1)', [a.id])).revoked, true); await bad(q('select t_letter_revoke($1,$2)', ['adm', a.id]), /queue_changed/); assert.equal((await iss()).no, y + '/003', 'bekor qilingan raqam qayta ishlatilmaydi');
  await db.exec("update study_letters set until=current_date-3 where num=2"); assert.equal((await q("select study_letter((select id from study_letters where num=2))")).expired, true); assert.equal((await db.query("select study_letter('00000000-0000-0000-0000-000000000009') v")).rows[0].v, null);
  assert.equal(await q("select has_table_privilege('anon','study_letters','select')"), false);
  console.log("PASS study letters: numbering, access, validation, revoke, expiry");
})().catch(e => { console.error(e); process.exit(1); });
