/* 📷 Qog'oz test: javob varag'ining o'lchamlari (mm, A4). Bir xil hisob chop etishda ham, kamerada o'qishda ham ishlaydi.
   Sof funksiyalar — brauzer va Node (tools/tests/omr.cjs). */
(function (root) {
'use strict';
const P = { w: 210, h: 297, m: 7, mk: [[12, 12], [198, 12], [198, 285], [12, 285], [12, 148.5], [198, 148.5]],   // burchaklar soat yo'nalishida, keyin o'rtadagilar
  L: 21, R: 183, bw: 3.9, bh: 2.5, px: 5.35, row: 4.4, num: 7.2, gap: 3.6, bit: 3, bitX: 22, bitY: 53, bitN: 24, track: 187.2,
  og: 2.4, nx: 132, ny: 40.2, np: 5.05 };   // 考生序号: 5 xona × 0–9

/* 32 bitli FNV-1a */
const hash = s => { let h = 0x811c9dc5; for (const c of unescape(encodeURIComponent(String(s)))) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; return (h ^ h >>> 13) >>> 0; };
const LET = 'ABCDEFGHIJ';

/* HSK 1–6 javob varag'idagi savollar (rasmiy namuna: 1-savoldan boshlab). [bo'lim, soni, turi]; tf = ✓✗, raqam = variantlar, abc = tartib, line = yozish */
const HSK = {
  1: [['l', 5, 'tf'], ['l', 5, 3], ['l', 5, 6], ['l', 5, 3], ['r', 5, 'tf'], ['r', 15, 6]],
  2: [['l', 10, 'tf'], ['l', 10, 6], ['l', 15, 3], ['r', 10, 6], ['r', 5, 'tf'], ['r', 10, 6]],
  3: [['l', 10, 6], ['l', 10, 'tf'], ['l', 20, 3], ['r', 20, 6], ['r', 10, 3], ['w', 10, 'line']],
  4: [['l', 10, 'tf'], ['l', 35, 4], ['r', 10, 6], ['r', 10, 'abc'], ['r', 20, 4], ['w', 15, 'line']],
  5: [['l', 45, 4], ['r', 45, 4], ['w', 10, 'line']],
  6: [['l', 50, 4], ['r', 20, 4], ['r', 10, 5], ['r', 20, 4], ['w', 1, 'line']]
};
/* Yangi HSK (3.0) 1–5: rows ko'rinishida. hz — bitta ieroglif katagi, gz8/gz16 — 20 ustunli 格子, 8/16 qator. tm — daqiqalar, wn — yozma bo'lim nomi */
const NEW = {
  1: { rows: [['l', 5, '3'], ['l', 5, '3'], ['l', 5, '6'], ['l', 5, '3'], ['r', 5, '6'], ['r', 5, '6'], ['r', 5, '6'], ['r', 5, '3']], tm: { l: 12, f: 3, r: 20 } },
  2: { rows: [['l', 5, '3'], ['l', 5, '6'], ['l', 5, '5'], ['l', 10, '3'], ['r', 5, '6'], ['r', 5, '6'], ['r', 5, '6'], ['r', 5, '5'], ['r', 5, '3'], ['w', 5, '6'], ['w', 5, 'hz']], tm: { l: 17, f: 3, r: 25, w: 10 } },
  3: { rows: [['l', 5, '6'], ['l', 5, '5'], ['l', 10, '3'], ['l', 10, '3'], ['r', 5, '6'], ['r', 5, '5'], ['r', 5, '6'], ['r', 5, '6'], ['r', 10, '3'], ['w', 5, 'hz'], ['w', 5, 'line']], tm: { l: 23, f: 5, r: 30, w: 20 } },
  4: { rows: [['l', 14, '4'], ['l', 18, '4'], ['r', 5, '6'], ['r', 5, '6'], ['r', 15, '4'], ['r', 3, '3'], ['r', 4, '4'], ['w', 5, 'line'], ['w', 1, 'gz8']], tm: { l: 20, f: 5, r: 30, w: 25 }, wn: '写作' },
  5: { rows: [['l', 19, '4'], ['l', 16, '4'], ['r', 10, '4'], ['r', 10, '5'], ['r', 15, '4'], ['w', 1, 'gz8'], ['w', 1, 'gz16']], tm: { l: 25, f: 5, r: 35, w: 40 }, wn: '写作' }
};
/* Zhuli testi → varaqdagi savollar [{id,n,k:'tf'|'one'|'many'|'ord'|'man',o:variantlar soni,sec}] */
function specOf(test, order) {
  const S = (test.paper && test.paper.sec) || null;
  return order.map((id, i) => { const q = test.questions[id], sec = S ? q.sec || 'l' : 'q', n = i + 1;
    if (q.type === 'tf') return { id, n, k: 'tf', o: 2, sec };
    if (q.type === 'single' || q.type === 'multi') { const o = (q.options || []).length; if (o >= 2 && o <= 10) return { id, n, k: q.type === 'single' ? 'one' : 'many', o, sec }; }
    if (q.ord) return { id, n, k: 'ord', o: 3, sec };
    return { id, n, k: 'man', o: 0, sec, abc: !!q.abc, ...(q.gz ? { gz: q.gz > 5 ? q.gz : 1 } : {}), ...(q.hz ? { hz: 1 } : {}) };
  });
}
/* Joylashuv: { cells:[{id,n,k,b:[[x,y],…] (katak markazi)}], man:[{id,n,x,y,w,h}], bars:[{y,sec}], nums, rows:[y…], over:[sig'magan qo'lda savollar] } */
/* Yarim varaq (A4 ning yarmi, 210×148.5): o'z kvadratlari bor, o'rtadagi ikkitasi uzun tomonlarda. Bitta A4 da ikkita */
const HF = { w: 210, h: 148.5, m: 6, mk: [[11, 10], [199, 10], [199, 138], [11, 138], [105, 10], [105, 138]], L: 18, R: 186, y0: 33.5, bottom: 131, bar: 6.6, track: 190.5, bitX: 113, bitY: 7 };
const layoutH = spec => ({ ...layout(spec, HF), v: 2, track: HF.track });
function layout(spec, g0) {
  const GL = g0 ? g0.L : P.L, GR = g0 ? g0.R : P.R, BAR = g0 ? g0.bar : 8.4;
  const G = []; let g = null;
  spec.forEach(s => { const t = s.k === 'man' ? (s.gz > 1 ? 'big' : s.gz ? 'gz' : s.hz ? 'hz' : s.abc ? 'abc' : 'line') : s.o + (s.k === 'many' ? 'm' : s.k === 'ord' ? 'x' : ''); if (!g || g.t !== t || g.sec !== s.sec || g.it.length >= (t === 'abc' ? 2 : t === 'line' || t === 'gz' || t === 'big' ? 1 : t === 'hz' ? 7 : 5)) G.push(g = { t, sec: s.sec, it: [] }); g.it.push(s); });
  const W = GR - GL, wOf = q => q.t === 'line' || q.t === 'gz' || q.t === 'big' || q.t === 'hz' ? W : q.t === 'abc' ? 31 : q.it[0].k === 'ord' ? P.num + 9 * P.px + 2 * P.og + P.gap : P.num + q.it[0].o * P.px + P.gap;
  const out = { cells: [], man: [], bars: [], rows: [], over: [] };
  let y = g0 ? g0.y0 : 76, x = GL, h = 0, sec = null; const bottom = g0 ? g0.bottom : 279;
  const nl = () => { if (h) { y += h; h = 0; } x = GL; };
  G.forEach(q => {
    if (q.t === 'big') { q.it.forEach(s => out.over.push(s)); return; }   // katta insho — varaq orqasiga
    if (q.sec !== sec) { nl(); if (sec) y += 1; sec = q.sec; out.bars.push({ y, sec }); y += BAR; }
    const w = wOf(q), man = q.t === 'line' || q.t === 'abc' || q.t === 'gz' || q.t === 'hz', hh = q.t === 'gz' ? 48.5 : q.t === 'hz' ? 17.5 : q.t === 'line' ? 7.4 : q.t === 'abc' ? 15.5 : q.it.length * P.row + 3.4;
    if (x > GL && (x + w - P.gap > GR + .5)) nl();
    if (y + hh > bottom + 3) { if (man) { q.it.forEach(s => out.over.push(s)); return; } out.full = true; }
    q.it.forEach((s, i) => {
      if (q.t === 'hz') return out.man.push({ id: s.id, n: s.n, box: 1, x: x + i * 23, y: y, w: 21, h: 16.6 });
      if (man) return out.man.push({ id: s.id, n: s.n, abc: s.abc, x, y: y + (q.t === 'abc' ? i * 7.2 : 0), w: q.t === 'abc' ? 28 : W, h: q.t === 'gz' ? 47 : q.t === 'line' ? 6.8 : 6.6, ...(q.t === 'gz' ? { gz: 1 } : {}) });
      const cy = y + P.row / 2 + i * P.row; if (!out.rows.includes(cy)) out.rows.push(cy);
      // tartiblash (排列): bitta savol = 3 ta kichik katak guruhi, id_0..id_2
      if (s.k === 'ord') { for (let g = 0; g < 3; g++) { const x0 = x + g * (3 * P.px + P.og); out.cells.push({ id: s.id + '_' + g, q: s.id, g, n: s.n, k: 'one', x: x0, y: cy, b: Array.from({ length: 3 }, (_, j) => [x0 + P.num + P.bw / 2 + j * P.px, cy]) }); } return; }
      out.cells.push({ id: s.id, n: s.n, k: s.k, x, y: cy, b: Array.from({ length: s.o }, (_, j) => [x + P.num + P.bw / 2 + j * P.px, cy]) });
    });
    x += w; h = Math.max(h, hh);
  });
  nl(); out.end = y; return out;
}
/* 考生序号 kataklari: har qatorda bitta raqam. omr.read() ga {cells:NUM} qilib beriladi */
const NUM = Array.from({ length: 5 }, (_, i) => ({ id: 'd' + i, n: i, k: 'one', x: P.nx - 11, y: P.ny + i * P.row, b: Array.from({ length: 10 }, (_, j) => [P.nx + j * P.np, P.ny + i * P.row]) }));
const no5 = n => String(n).padStart(5, '0');
/* O'qilgan kataklar → raqam yoki 0 (bo'sh / noaniq / to'liq emas) */
const numOf = r => { let s = ''; for (let i = 0; i < 5; i++) { const v = r.ans['d' + i]; if (v == null || r.doubt.includes('d' + i)) return 0; s += v; } return +s; };
/* O'qilgan kataklar → sessiya javoblari: {qid:{v}} yoki tartiblashda {qid:{text:'BAC'}} */
function pack(L, ans) { const o = {}; L.cells.forEach(c => { const v = ans[c.id]; if (v == null) return; if (c.q) { const t = ((o[c.q] || {}).text || '???').split(''); t[c.g] = LET[v]; o[c.q] = { text: t.join('') }; } else o[c.id] = { v }; }); return o; }
/* Varaq belgisi: 48 bit = test (20) + o'quvchi (20, 0 = ismsiz) + nazorat (8) */
const tag = (tid, spec) => hash(tid + '|' + spec.map(s => s.k[0] + s.o).join('')) & 0xfffff;
const stag = sid => sid ? (hash('s|' + sid) & 0xfffff) || 1 : 0;
const chk = (a, b) => (hash(a + '.' + b + '#lz') >>> 5) & 0xff;
const bits = (a, b) => { const o = []; const put = (v, n) => { for (let i = n - 1; i >= 0; i--) o.push(v >>> i & 1); }; put(a, 20); put(b, 20); put(chk(a, b), 8); return o; };
function unbits(o) { const get = (s, n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 2 + o[s + i]; return v; }; const a = get(0, 20), b = get(20, 20); return get(40, 8) === chk(a, b) && a ? { t: a, s: b } : null; }
const BY = [P.bitY, 280.6];   // kod belgisi: 0 — ixcham varaqda yuqorida, 1 — rasmiy ko'rinishda pastda
const bitPos = (i, v = 0) => v === 2 ? [HF.bitX + (i % P.bitN) * P.bit + P.bit / 2, HF.bitY + Math.floor(i / P.bitN) * P.bit + P.bit / 2] : [P.bitX + (i % P.bitN) * P.bit + P.bit / 2, BY[v] + Math.floor(i / P.bitN) * P.bit + P.bit / 2];

root.QSheet = { P, HF, layoutH, BY, pack, NUM, no5, numOf, HSK, NEW, LET, hash, specOf, layout, tag, stag, bits, unbits, bitPos };
if (typeof module !== 'undefined') module.exports = root.QSheet;
})(typeof window !== 'undefined' ? window : globalThis);
