// 🎓 Mashq imtihoni: 考生序号 o'qish, natija shifri, shablon bazasi (PGlite)
const fs = require('fs'), path = require('path'), assert = require('assert'), ROOT = path.join(__dirname, '../..');
const S = require(path.join(ROOT, 'qogoz/sheet.js')), O = require(path.join(ROOT, 'qogoz/omr.js')), K = require(path.join(ROOT, 'qogoz/sir.js')), P = S.P;
(async () => {
  // raqam kataklari: to'g'ri, ikki belgi, bo'sh qator
  const k = 7, w = P.w * k, h = P.h * k, draw = (marks, id) => { const d = new Uint8Array(w * h).fill(240), box = (cx, cy, bw, bh, v) => { for (let y = Math.round((cy - bh / 2) * k); y < (cy + bh / 2) * k; y++) for (let x = Math.round((cx - bw / 2) * k); x < (cx + bw / 2) * k; x++) d[y * w + x] = v; };
    P.mk.forEach(([x, y]) => box(x, y, P.m, P.m, 20)); S.bits(id.t, id.s).forEach((b, i) => { if (b) box(...S.bitPos(i), P.bit, P.bit, 20); }); S.NUM.forEach((c, r) => { box(123, c.y, 6.4, .3, 150); c.b.forEach(([x, y], j) => { box(x - 1.8, y, .3, P.bh, 150); box(x + 1.8, y, .3, P.bh, 150); box(x, y, 1, 1.4, 180); if ((marks[r] || []).includes(j)) box(x, y, 3.3, 2.1, 70); }); }); return { d, w, h }; };
  const rd = m => { const g = draw(m, { t: 77, s: 0 }), F = O.find(g); assert(F); return S.numOf(O.read(g, F, { cells: S.NUM })); };
  for (const n of [1, 27, 10305, 99999]) assert.equal(rd([...S.no5(n)].map(c => [+c])), n); assert.equal(rd([[0], [0], [0], [1, 4], [2]]), 0); assert.equal(rd([[0], [0], [], [1], [2]]), 0);
  // raqam kataklari belgi (ID) va javob maydoniga tegmaydi
  assert(S.NUM[0].b[9][0] + P.bw / 2 < P.R && S.NUM[0].x + 2 > P.bitX + P.bitN * P.bit && S.NUM[4].y + P.row / 2 < 62);
  // tartiblash: bitta savol = 3 katak guruhi → 'BAC'
  { const sp = S.specOf({ questions: { a: { type: 'text', ord: true, sec: 'r' }, b: { type: 'single', options: ['1', '2'], sec: 'r' }, c: { type: 'text', sec: 'r' } }, paper: { sec: 1 } }, ['a', 'b', 'c']), L = S.layout(sp); assert.deepEqual(sp.map(q => q.k), ['ord', 'one', 'man']); assert.equal(L.cells.length, 4); assert.deepEqual(S.pack(L, { a_0: 1, a_1: 0, a_2: 2, b: 1 }), { a: { text: 'BAC' }, b: { v: 1 } }); assert.deepEqual(S.pack(L, { a_2: 2 }), { a: { text: '??C' } });
    const h4 = []; for (let i = 0; i < 100; i++) h4.push({ id: 'q' + i, n: i + 1, sec: i < 45 ? 'l' : i < 85 ? 'r' : 'w', k: i < 10 ? 'tf' : i >= 85 ? 'man' : i >= 55 && i < 65 ? 'ord' : 'one', o: i < 10 ? 2 : i >= 45 && i < 55 ? 6 : i >= 55 && i < 65 ? 3 : 4 }); const H = S.layout(h4); assert(!H.full); H.cells.forEach(c => c.b.forEach(([x, y]) => assert(x + P.bw / 2 <= P.R + .6 && y < 282))); }
  // rasmiy ko'rinish: hamma savol joyida, ramkadan chiqmaydi, bir-birini bosmaydi; tuzilish o'zgarsa mos emas
  { const R = require(path.join(ROOT, 'qogoz/rasmiy.js')); for (const lv of [1, 2, 3, 4, 5, 6]) for (const ord of lv === 4 ? [0, 1] : [0]) { const sp = [], rows = S.HSK[lv].map(([a, b, t]) => [a, b, ord && t === 'abc' ? 'ord' : String(t)]); assert(R.fits(lv, rows)); rows.forEach(([sec, c, t]) => { for (let i = 0; i < c; i++) sp.push({ id: 'q' + (sp.length + 1), n: sp.length + 1, sec, k: t === 'tf' ? 'tf' : t === 'ord' ? 'ord' : +t ? 'one' : 'man', o: t === 'tf' ? 2 : t === 'ord' ? 3 : +t || 0 }); });
      const L = R.layout(lv, sp), ids = new Set([...L.cells.map(c => c.q || c.id), ...L.man.map(m => m.id), ...(L.back ? L.back.man : []).map(m => m.id)]); assert.equal(ids.size, sp.length, 'HSK ' + lv); const all = [...L.cells, ...L.num, ...Object.values(L.head).flat()].flatMap(c => c.b); all.forEach(([x, y], i) => { assert(x > 24 && x < 182.5 && y > 24 && y < 275); for (let j = 0; j < i; j++) assert(Math.abs(all[j][0] - x) > 4.2 || Math.abs(all[j][1] - y) > 3.5, `HSK ${lv}: kataklar ustma-ust`); });
      const pg = R.svg({ L, t: 5, t2: 6, title: 'x', code: '', lab: () => 'A' }, { sid: 'a', name: 'A', no: 7 }); assert.equal(pg.length, lv > 3 ? 2 : 1); assert(pg.every(p => p.includes('模拟') && p.includes('非官方答题卡'))); }
    assert(!R.fits(4, [['l', 10, 'tf'], ['l', 34, '4']])); assert(!R.fits(0, [])); }
  // shifr
  assert.equal(K.normCode(' m4 38215'), 'M4-38215'); assert.equal(K.normCode('m938215'), ''); assert.equal(K.tidOf('M4-38215'), 'mk4-38215');
  const pw = K.newPw(); assert(/^[A-HJ-NP-Z2-9]{8}$/.test(pw)); const a = await K.derive('M4-38215', 12, pw), b = await K.derive('m438215', '00012', pw.toLowerCase()), c = await K.derive('M4-38215', 13, pw);
  assert.equal(a.id, b.id); assert.notEqual(a.id, c.id); assert(/^[\w-]{22}$/.test(a.id)); const s = await K.seal(a, { sc: 210 }); assert.deepEqual(await K.open(b, s), { sc: 210 }); await assert.rejects(K.open(c, s)); assert(!s.includes('210'));
  // shablonlar
  const { PGlite } = require('@electric-sql/pglite'); const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create table teachers(id uuid primary key, name text); insert into teachers values('00000000-0000-0000-0000-000000000001','A'),('00000000-0000-0000-0000-000000000002','B');
    create function _teacher(p_pin text) returns uuid language plpgsql as $$begin if p_pin not in ('1','2') then raise exception 'bad_session'; end if; return ('00000000-0000-0000-0000-00000000000' || p_pin)::uuid; end$$;`);
  await db.exec(fs.readFileSync(path.join(ROOT, 'tools/paper-tpl.sql'), 'utf8')); const q = async (x, y) => Object.values((await db.query(x, y)).rows[0])[0];
  const B = rows => JSON.stringify({ lv: 4, rows }), save = (p, id, n, body, sh) => q('select t_paper_tpl_save($1,$2,$3,$4::jsonb,$5)', [p, id, n, body, sh]);
  const id = await save('1', null, ' Mening ', B([['l', 10, 'tf'], ['r', 5, 'dc'], ['r', 5, 'ord'], ['r', 5, 'm4'], ['w', 3, 'line']]), false);
  assert.equal((await q("select t_paper_tpl_list('2')")).length, 0); await save('1', id, 'Mening', B([['l', 9, '3']]), true); const L = await q("select t_paper_tpl_list('2')"); assert.equal(L[0].by, 'A'); assert.equal(L[0].mine, false); assert.equal(L[0].body.rows[0][1], 9);
  await assert.rejects(save('2', id, 'x', B([['l', 9, '3']]), true), /no_access/); assert.equal(await q('select t_paper_tpl_del($1,$2)', ['2', id]), false);
  for (const bad of [B([]), B([['z', 5, '3']]), B([['l', 0, '3']]), B([['l', 5, '11']]), B([['l', 5]]), '{"lv":4}', '{"lv":4,"rows":7}', '[]', B('x')]) await assert.rejects(save('1', null, 'x', bad, false), /invalid/, bad);
  assert.equal(await q('select t_paper_tpl_del($1,$2)', ['1', id]), true); await assert.rejects(q("select t_paper_tpl_list('9')"), /bad_session/);
  await db.exec('set role anon'); await assert.rejects(db.query('select * from paper_tpl'));
  console.log('PASS mock exam: number bubbles, sealed results, sheet templates');
})().catch(e => { console.error(e); process.exit(1); });
