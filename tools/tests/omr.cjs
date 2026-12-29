// 📷 Qog'oz test o'quvchisi (qogoz/sheet.js, qogoz/omr.js): sun'iy suratlar — qiyshiq, soyali, xira, egilgan, teskari
const path = require('path'), assert = require('assert'); const S = require(path.join(__dirname, '../../qogoz/sheet.js')), QR = require(path.join(__dirname, '../../qogoz/rasmiy.js')), O = require(path.join(__dirname, '../../qogoz/omr.js')), P = S.P;
let sd = 7; const R = () => { sd = Math.imul(sd ^ sd >>> 15, 1 | sd); sd = sd + Math.imul(sd ^ sd >>> 7, 61 | sd) ^ sd; return ((sd ^ sd >>> 14) >>> 0) / 4294967296; }, rr = (a, b) => a + (b - a) * R();
const specHSK = lv => { let n = 0; const o = []; S.HSK[lv].forEach(([sec, c, t]) => { for (let i = 0; i < c; i++) { n++; o.push({ id: 'q' + n, n, k: t === 'tf' ? 'tf' : typeof t === 'number' ? 'one' : 'man', o: t === 'tf' ? 2 : +t || 0, sec, abc: t === 'abc' }); } }); return o; };
const K = 8;   // px/mm
function paper(spec, L, id, marks, pencil) {
  const w = P.w * K, h = P.h * K, d = new Uint8Array(w * h).fill(244);
  const box = (cx, cy, bw, bh, v, a = 1) => { for (let y = Math.round((cy - bh / 2) * K); y < (cy + bh / 2) * K; y++) for (let x = Math.round((cx - bw / 2) * K); x < (cx + bw / 2) * K; x++) if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = d[y * w + x] * (1 - a) + v * a; };
  P.mk.forEach(([x, y]) => box(x, y, P.m, P.m, 22)); S.bits(id.t, id.s).forEach((b, i) => { const [x, y] = S.bitPos(i, L.v || 0); if (b) box(x, y, P.bit, P.bit, 22); });
  if (L.v) { for (let k = 0; k < 64; k++) box(P.track, QR.Y(k), 4, 2, 22); [L.num, ...Object.values(L.head)].flat().forEach(c => { box((c.b[0][0] + c.b.at(-1)[0]) / 2, c.y, 52, L.rh, 225); c.b.forEach(([x, y]) => box(x, y, 1.3, 1.6, 165, .55)); }); box(97, 274.4, 160, .7, 22); }
  else { L.rows.forEach(y => box(P.track, y, 3, 1.6, 22)); L.bars.forEach(b => box(102, b.y + 3, 162, 5.6, 205)); box(60, 30, 70, 10, 120, .4); }
  L.cells.forEach(c => { box(c.x + 3, c.y, 3.4, 1.6, 90, .5); c.b.forEach(([x, y]) => { box(x - P.bw / 2 + .2, y, .3, P.bh, 150); box(x + P.bw / 2 - .2, y, .3, P.bh, 150); box(x, y, 1.3, 1.6, 165, .55); }); });
  L.man.forEach(m => box(m.x + m.w / 2, m.y + m.h, m.w, .25, 150));
  L.cells.forEach(c => (marks[c.id] || []).forEach(j => { const [x, y] = c.b[j], v = pencil(); box(x + rr(-.5, .5), y + rr(-.3, .3), P.bw * rr(.72, 1), P.bh * rr(.68, 1), v, .93); }));
  return { d, w, h };
}
function shoot(p, o) {   // o: {W,H,c:[4 burchak], curl, light, blur, noise}
  const Hm = O.homography(o.c, [[0, 0], [P.w, 0], [P.w, P.h], [0, P.h]]), d = new Float32Array(o.W * o.H);
  for (let y = 0; y < o.H; y++) for (let x = 0; x < o.W; x++) { const [u, v0] = O.at(Hm, x, y), v = v0 + o.curl * Math.sin(Math.PI * u / P.w), a = u * K | 0, b = v * K | 0; let z = a >= 0 && b >= 0 && a < p.w && b < p.h ? p.d[b * p.w + a] : 95 + 25 * Math.sin(x / 37) * Math.cos(y / 53); z *= 1 - o.light * (x / o.W * .7 + y / o.H * .3); d[y * o.W + x] = z; }
  let s = d; for (let k = 0; k < o.blur; k++) { const t = new Float32Array(s.length); for (let y = 1; y < o.H - 1; y++) for (let x = 1; x < o.W - 1; x++) { const i = y * o.W + x; t[i] = (s[i] * 4 + (s[i - 1] + s[i + 1] + s[i - o.W] + s[i + o.W]) * 2 + s[i - o.W - 1] + s[i - o.W + 1] + s[i + o.W - 1] + s[i + o.W + 1]) / 16; } s = t; }
  const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = Math.max(0, Math.min(255, s[i] + (R() + R() + R() - 1.5) * o.noise)); return { d: out, w: o.W, h: o.H };
}
let shots = 0, missed = 0, cells = 0, wrong = 0, flagged = 0, ms = 0;
const N = +process.env.N || 4;
// Qo'lda tuzilgan blankalar (QRas.flow)
const FL = [[0, [['q', 10, '4']]], [0, [['q', 60, '4'], ['q', 2, 'gz']]], [4, [['l', 10, 'tf'], ['l', 4, 'dc'], ['l', 35, '4'], ['r', 10, '6'], ['r', 10, 'ord'], ['r', 22, '4'], ['w', 15, 'line']]], [3, [['l', 7, 'dc'], ['l', 8, '10'], ['r', 9, 'm5'], ['r', 10, 'abc'], ['w', 5, 'line']]], [1, [['l', 5, 'tf'], ['l', 12, '3'], ['r', 6, '6']]], [6, [['l', 50, '4'], ['r', 53, '5'], ['w', 3, 'line']]]];
const specRows = rows => { const o = []; rows.forEach(([sec, c, t]) => { const n = t === 'tf' || t === 'dc' ? 2 : t === 'ord' ? 3 : +t.replace('m', '') || 0, k = n === 0 ? 'man' : t === 'tf' || t === 'dc' ? 'tf' : t === 'ord' ? 'ord' : t[0] === 'm' ? 'many' : 'one'; for (let i = 0; i < c; i++) o.push({ id: 'q' + (o.length + 1), n: o.length + 1, k, o: n, sec, abc: t === 'abc', ...(/^gz/.test(t) ? { gz: +t.slice(2) || 1 } : t === 'hz' ? { hz: 1 } : {}) }); }); return o; };
for (const of of [0, 1, 2, 3]) for (const lv of [1, 2, 3, 4, 5, 6]) for (let it = 0; it < N; it++) {
  if (of === 3 && !S.NEW[lv]) continue;   // 3 — yangi HSK (3.0) varaqlari
  const spec = of === 3 ? specRows(S.NEW[lv].rows) : of === 2 ? specRows(FL[lv - 1][1]) : specHSK(lv); if (of === 1 && lv === 4 && it % 2) spec.forEach(s => { if (s.abc) { s.k = 'ord'; s.o = 3; s.abc = false; } });
  const L = of === 3 ? QR.flow(lv, spec, S.NEW[lv].wn) : of === 2 ? QR.flow(FL[lv - 1][0], spec) : of ? QR.layout(lv, spec) : S.layout(spec), id = { t: S.tag('test' + lv, spec), s: it % 3 ? S.stag('stu' + it) : 0 }, marks = {}, truth = {};
  L.cells.forEach(c => { if (R() < .06) return; const j = Math.floor(R() * c.b.length); if (c.k === 'many') { const m = c.b.map((_, z) => z).filter(z => z === j || R() < .3); marks[c.id] = m; truth[c.id] = m; return; } marks[c.id] = [j]; truth[c.id] = c.k === 'tf' ? j === 0 : j; });
  const base = rr(45, 105), p = paper(spec, L, id, marks, () => base + rr(-12, 18)), W = 1080, H = 1440, sc = rr(.8, .95), pw = W * sc, ph = pw * P.h / P.w > H * .97 ? H * .97 : pw * P.h / P.w, qw = ph * P.w / P.h, j = () => rr(-45, 45), x0 = (W - qw) / 2, y0 = (H - ph) / 2;
  let c = [[x0 + j(), y0 + j()], [x0 + qw + j(), y0 + j()], [x0 + qw + j(), y0 + ph + j()], [x0 + j(), y0 + ph + j()]].map(([a, b]) => [Math.max(4, Math.min(W - 4, a)), Math.max(4, Math.min(H - 4, b))]);
  const turn = it % 4 === 3; if (turn) c = [c[2], c[3], c[0], c[1]];   // teskari ushlangan
  const g = shoot(p, { W, H, c, curl: rr(-1.6, 1.6), light: rr(0, .45), blur: Math.floor(rr(0, 3)), noise: rr(4, 22) });
  shots++; const t0 = Date.now(), F = O.find(g); if (!F) { missed++; ms += Date.now() - t0; continue; }
  assert.deepEqual(F.id, id); assert.equal(F.ver, of ? 1 : 0); const q = O.quality(g, F, L), r = O.read(g, F, L); ms += Date.now() - t0;
  if (process.env.V) console.log(lv, it, 'sifat', q.toFixed(2), 'shubha', r.doubt.length, turn ? 'teskari' : '');
  L.cells.forEach(k => { cells++; if (r.doubt.includes(k.id)) { flagged++; return; } if (String(r.ans[k.id]) !== String(truth[k.id])) { wrong++; if (process.env.V) console.log('  xato', k.id, r.ans[k.id], truth[k.id], r.dark[k.id].map(z => z.toFixed(2)).join(' ')); } });
}
// ✂️ Yarim varaqlar: bitta A4 da ikkitasi (ikki test yoki ikki o'quvchi) va kesilgan yarmi alohida
let hs = 0, hm = 0, hc = 0, hw = 0, hf = 0; {
  const F = S.HF, hp = (w, h) => { const d = new Uint8Array(w * K * h * K).fill(244); return { d, w: w * K, h: h * K }; }, put = (p, dy, L, id, marks, pc) => {
    const box = (cx, cy, bw, bh, v, a = 1) => { cy += dy; for (let y = Math.round((cy - bh / 2) * K); y < (cy + bh / 2) * K; y++) for (let x = Math.round((cx - bw / 2) * K); x < (cx + bw / 2) * K; x++) if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = p.d[y * p.w + x] * (1 - a) + v * a; };
    F.mk.forEach(([x, y]) => box(x, y, F.m, F.m, 22)); S.bits(id.t, id.s).forEach((b, i) => { const [x, y] = S.bitPos(i, 2); if (b) box(x, y, P.bit, P.bit, 22); }); L.rows.forEach(y => box(L.track, y, 3.4, 1.7, 22)); L.bars.forEach(b => box(102, b.y + 2.4, 168, 4.8, 205)); box(60, 11, 70, 4, 120, .4); box(68, 22, 60, 4, 60, .5); box(20, 30, 4.2, 2.4, 22);
    L.cells.forEach(c => { box(c.x + 3, c.y, 3.4, 1.6, 90, .5); c.b.forEach(([x, y], j) => { box(x - P.bw / 2 + .2, y, .3, P.bh, 150); box(x + P.bw / 2 - .2, y, .3, P.bh, 150); box(x, y, 1.3, 1.6, 165, .55); if (marks[c.id] === j) box(x + rr(-.5, .5), y + rr(-.3, .3), P.bw * rr(.72, 1), P.bh * rr(.68, 1), pc(), .93); }); }); };
  const mkT = (n, o, name) => { const sp = Array.from({ length: n }, (_, i) => ({ id: 'q' + i, n: i + 1, k: 'one', o, sec: 'q' })); return { L: S.layoutH(sp), t: S.tag(name, sp) }; };
  for (let it = 0; it < N * 6; it++) { const one = it % 3 === 2, T = [mkT(29, 4, 'a'), it % 2 ? mkT(75, 4, 'b') : mkT(33, 3, 'b')], p = hp(210, one ? 148.5 : 297), base = rr(45, 105), W = [], pc = () => base + rr(-12, 18);
    T.slice(0, one ? 1 : 2).forEach((t, k) => { assert(!t.L.full); const m = {}; t.L.cells.forEach(c => { if (R() > .06) m[c.id] = Math.floor(R() * c.b.length); }); const id = { t: t.t, s: it % 4 ? S.stag('s' + it) : 0 }; put(p, k * 148.5, t.L, id, m, pc); W.push({ id, m, L: t.L }); });
    const pH = one ? 148.5 : 297, w = one ? 1440 : 1080, h = one ? 1080 : 1440, k = Math.min(w / 210, h / pH) * rr(.86, .95), x0 = (w - 210 * k) / 2, y0 = (h - pH * k) / 2, j = () => rr(-32, 32); let c = [[x0 + j(), y0 + j()], [x0 + 210 * k + j(), y0 + j()], [x0 + 210 * k + j(), y0 + pH * k + j()], [x0 + j(), y0 + pH * k + j()]].map(([a, b]) => [Math.max(3, Math.min(w - 3, a)), Math.max(3, Math.min(h - 3, b))]); if (it % 5 === 4) c = [c[2], c[3], c[0], c[1]];
    const Hm = O.homography(c, [[0, 0], [210, 0], [210, pH], [0, pH]]), d = new Uint8Array(w * h), li = rr(0, .4), cu = rr(-1.3, 1.3), ns = rr(4, 18); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [u, v0] = O.at(Hm, x, y), v = v0 + cu * Math.sin(Math.PI * u / 210), a = u * K | 0, b = v * K | 0; let z = a >= 0 && b >= 0 && a < p.w && b < p.h ? p.d[b * p.w + a] : 95 + 25 * Math.sin(x / 37) * Math.cos(y / 53); d[y * w + x] = Math.max(0, Math.min(255, z * (1 - li * x / w) + (R() + R() + R() - 1.5) * ns)); }
    const g = { d, w, h }, f = O.find(g); hs += W.length; const A = (f && f.all) || []; W.forEach(q => { const z = A.find(a => a.id.t === q.id.t); if (!z) { hm++; return; } assert.deepEqual(z.id, q.id); assert.equal(z.ver, 2); if (O.quality(g, z, q.L) < .8) { hm++; return; } const r = O.read(g, z, q.L); q.L.cells.forEach(c => { hc++; if (r.doubt.includes(c.id)) hf++; else if (r.ans[c.id] !== q.m[c.id]) hw++; }); }); }
  console.log(`PASS half sheets: ${hs} sheets, ${hm} not read, ${hc} cells, ${hw} wrong, ${hf} flagged`); assert(hm <= hs * .1 && hw === 0 && hf <= hc * .02); }
// Ikki belgi, och belgi, ko'p javobli savol va varaqsiz kadr
{ const spec = [{ id: 'a', n: 1, k: 'one', o: 4, sec: 'q' }, { id: 'b', n: 2, k: 'many', o: 4, sec: 'q' }, { id: 'c', n: 3, k: 'one', o: 4, sec: 'q' }, { id: 'd', n: 4, k: 'tf', o: 2, sec: 'q' }], L = S.layout(spec), id = { t: S.tag('x', spec), s: 0 };
  const g = shoot(paper(spec, L, id, { a: [1, 3], b: [0, 2], d: [1] }, () => 60), { W: 1080, H: 1440, c: [[60, 40], [1010, 60], [1020, 1390], [50, 1400]], curl: 0, light: .1, blur: 1, noise: 6 }), F = O.find(g), r = O.read(g, F, L);
  assert(r.doubt.includes('a')); assert.deepEqual(r.ans.b, [0, 2]); assert.deepEqual(r.blank, ['c']); assert.equal(r.ans.d, false);
  const e = new Uint8Array(1080 * 1440); for (let i = 0; i < e.length; i++) e[i] = 90 + R() * 120; assert.equal(O.find({ d: e, w: 1080, h: 1440 }), null); }
assert.equal(S.unbits(S.bits(5, 9)).s, 9); { const b = S.bits(5, 9); b[3] ^= 1; assert.equal(S.unbits(b), null); }
console.log(`PASS paper scan: ${shots} shots, ${missed} not found, ${cells} cells, ${wrong} wrong, ${flagged} flagged, ${Math.round(ms / shots)} ms each`);
assert(missed <= shots * .1 && wrong === 0 && flagged <= cells * .02);
