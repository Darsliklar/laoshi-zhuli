// 👂 O'xshash tovushlar: juftlar to'g'riligi (bir xil ohang, faqat bitta tovush farqi) va tools/juft.sql
const fs = require('fs'), path = require('path'), assert = require('assert'); const R = path.join(__dirname, '../..');
const window = {}; new Function('window', fs.readFileSync(R + '/hsk-xotira/js/juft.js', 'utf8'))(window);   // global.window PGlite'ni brauzer deb aldaydi
const dict = {}; { const w = {}; new Function('window', fs.readFileSync(R + '/hsk-xotira/js/i18n-dict.js', 'utf8'))(w); Object.assign(dict, w.HSK_I18N); }
const nf = p => p.normalize('NFD'), tone = p => nf(p).replace(/[^\u0304\u0301\u030c\u0300]/g, ''), base = p => nf(p).replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC');
const ids = new Set();
for (const g of window.HSK_JUFT) {
  assert.match(g.id, /^[a-z]{1,4}-[a-z]{1,4}$/); assert(!ids.has(g.id)); ids.add(g.id); assert(g.p.length >= 5, g.id); assert(dict[g.tip] && dict[g.tip].length === 3, 'tarjima: ' + g.id);
  for (const [h1, p1, h2, p2] of g.p) {
    const w = g.id + ' ' + h1 + h2; assert(h1 !== h2 && [...h1].length === 1 && [...h2].length === 1, w); assert(tone(p1) && tone(p1) === tone(p2), w);
    const a = base(p1), b = base(p2);
    if (g.k === 'i') assert(a.startsWith(g.a) && b.startsWith(g.b) && !(g.b.length === 1 && b.startsWith(g.b + 'h')) && !(g.a.length === 1 && a.startsWith(g.a + 'h')), w);
    if (g.k === 'f') assert(a.endsWith(g.a) && b.endsWith(g.b) && a + 'g' === b, w);
  }
}
(async () => {
  const { PGlite } = require('@electric-sql/pglite'), { pgcrypto } = require('@electric-sql/pglite/contrib/pgcrypto'); const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(`create extension pgcrypto; create role anon; create role authenticated; create role service_role;
   create table students(id text primary key,name text,group_code text,frozen_at timestamptz); insert into students values('s1','Test A','G',null),('s2','Test B','G',null),('s3','Test C','G',now()),('s4','Test D','H',null);
   create table student_sessions(token_hash text,student_id text,expires_at timestamptz); insert into student_sessions select encode(digest(repeat(x,64),'sha256'),'hex'),i,now()+interval '1 day' from (values('a','s1'),('b','s2'),('c','s3'),('d','s4')) v(x,i);
   create function _teacher(p text) returns uuid language sql as $$select '00000000-0000-0000-0000-000000000001'::uuid$$; create function _zl_require(t uuid,c text) returns void language sql as $$select null$$; create function _can_group(t uuid,c text) returns boolean language sql as $$select c='G'$$;`);
  const sql = fs.readFileSync(R + '/tools/juft.sql', 'utf8'); await db.exec(sql); await db.exec(sql);
  const save = (t, s) => db.query('select juft_save($1,$2::jsonb)', [t.repeat(64), JSON.stringify(s)]), bad = (p, re) => assert.rejects(p, re);
  await save('a', [{ g: 'zh-z', n: 10, ok: 4 }, { g: 'an-ang', n: 4, ok: 4 }]); await save('b', [{ g: 'zh-z', n: 10, ok: 10 }]); await save('d', [{ g: 'zh-z', n: 9, ok: 0 }]);
  await bad(save('z', [{ g: 'zh-z', n: 1, ok: 1 }]), /bad_session/); await bad(save('c', [{ g: 'zh-z', n: 1, ok: 1 }]), /bad_session/);
  for (const s of [{}, [{ g: "x'", n: 1, ok: 1 }], [{ g: 'zh-z', n: 1, ok: 2 }], [{ g: 'zh-z', n: 0, ok: 0 }], [{ g: 'zh-z', n: -1, ok: 0 }], Array(41).fill({ g: 'zh-z', n: 1, ok: 1 })]) await bad(save('a', s), /invalid/);
  const t = (await db.query("select t_juft('p','G') v")).rows[0].v; assert.equal(t.all, 2); assert.equal(t.did, 2); assert.deepEqual(t.rows.map(r => [r.g, r.n, r.pct]), [['zh-z', 20, 70], ['an-ang', 4, 100]]); assert.deepEqual(t.rows[0].weak, [{ name: 'Test A', pct: 40 }]); await bad(db.query("select t_juft('p','H')"), /no_access/);
  for (let i = 0; i < 9; i++) await save('a', [{ g: 'zh-z', n: 10, ok: 10 }]); const w = (await db.query("select n,ok from juft_stats where student_id='s1' and grp='zh-z'")).rows[0]; assert(w.n < 90 && w.ok / w.n > 0.93, 'eski xatolar unutiladi');
  assert.equal((await db.query("select has_table_privilege('anon','juft_stats','select') v")).rows[0].v, false);
  console.log('PASS juft: ' + ids.size + ' tur, ' + window.HSK_JUFT.reduce((n, g) => n + g.p.length, 0) + ' juft, server');
})().catch(e => { console.error(e); process.exit(1); });
