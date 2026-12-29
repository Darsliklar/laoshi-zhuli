/* 📄 HSK 1–6 javob varag'i — rasmiy namuna (答题卡) joylashuvida, ikki betli. «模拟» deb yozilgan mashq varag'i.
   O'lchov: rasmiy varaqdagi yon chiziqlar (tick) — k-chiziq Y(k) mm da. Kamera uchun 6 kvadrat va pastdagi kod belgisi qo'shilgan.
   Sof funksiyalar: joylashuv (kamera va chop etish uchun bitta) va SVG. */
(function (root) {
'use strict';
const S = root.QSheet || require('./sheet.js'), P = S.P, RH = 3.97, Y = k => +(24 + RH * k).toFixed(2), X = p => +(18 + (p - 12) * .3525).toFixed(2), XB = p => +(26 + (p - 34) * .3525).toFixed(2);
/* Ustunlar: [1-savol, birinchi katak x (namunadagi px), birinchi chiziq k, qadam] — har ustunda 5 savol */
const five = [43, 134, 224, 314, 405], C5 = (n, k, xs) => xs.map((x, i) => [n + i * 5, x, k]);
const COLS = {
  1: [[1, 87, 30, 2], [6, 166, 30, 2], [11, 239, 30, 2], [16, 389, 30, 2], [21, 73, 48, 2], [26, 132, 48, 2], [31, 251, 48, 2], [36, 374, 48, 2]],
  2: [[1, 58, 29], [6, 148, 29], [11, 239, 29], [16, 375, 29], [21, 58, 35], [26, 148, 35], [31, 239, 35], [36, 58, 47], [41, 209, 47], [46, 360, 47], [51, 58, 53], [56, 209, 53]],
  3: [[1, 43, 23], [6, 148, 23], [11, 43, 29], [16, 118, 29], [21, 193, 29], [26, 43, 35], [31, 118, 35], [36, 193, 35], [41, 266, 23], [46, 393, 23], [51, 266, 29], [56, 393, 29], [61, 266, 35], [66, 393, 35]],
  4: [...C5(1, 25, five), ...C5(26, 32, five.slice(0, 4)), [46, 43, 41], [51, 194, 41], ...C5(66, 57, [43, 164, 284, 405])],
  5: [...C5(1, 23, five), ...C5(26, 29, five.slice(0, 4)), ...C5(46, 37, five), ...C5(71, 43, five.slice(0, 4))],
  6: [...C5(1, 23, five), ...C5(26, 29, five), ...C5(51, 37, five), ...C5(76, 43, [43, 147, 238, 329, 420])]
};
/* Ramkalar: [x1,x2,k1,k2,sarlavha, sarlavha pasti k] */
const FR = {
  1: [[12, 481, 24.2, 41, '一、听　力', 26.1], [12, 481, 42.9, 59.6, '二、阅　读', 44.8]], 2: [[12, 481, 24.2, 41, '一、听　力', 26.1], [12, 481, 42.9, 59.6, '二、阅　读', 44.8]],
  3: [[12, 232, 20.2, 40.2, '一、听力', 21.7], [239, 481, 20.2, 40.2, '二、阅读', 21.7], [12, 481, 40.9, 62.3, '三、书写', 42.4]],
  4: [[12, 481, 21, 37.3, '一、听力', 23], [12, 481, 38, 62.5, '二、阅读', 39.9]],
  5: [[12, 481, 20.2, 34, '一、听力', 21.7], [12, 481, 34, 48.2, '二、阅读', 35.5], [12, 481, 48.2, 62.5, '三、书写', 49.7]],
  6: [[12, 481, 20.2, 34, '一、听力', 21.7], [12, 481, 34, 48.2, '二、阅读', 35.5], [12, 481, 48.2, 62.6, '三、书写', 49.7]]
};
const CN = '一二三四五六';
const flat = rows => rows.flatMap(([s, c, t]) => Array(+c).fill(s + (String(t) === 'ord' ? 'abc' : t)));
const fits = (lv, rows) => !!S.HSK[lv] && JSON.stringify(flat(rows)) === JSON.stringify(flat(S.HSK[lv]));
const cellAt = (s, bx, y) => ({ id: s.id, n: s.n, k: s.k, x: +(bx - P.bw / 2 - P.num).toFixed(2), y, b: Array.from({ length: s.o }, (_, j) => [+(bx + j * 5.3).toFixed(2), y]) });
/* Raqamli kataklar: qator boshi (k), ustun x, qadam */
const dig = (id, k, n, x0, st) => Array.from({ length: n }, (_, i) => ({ id: id + i, k: 'one', n: i, x: x0 - 11, y: Y(k + i), b: Array.from({ length: 10 }, (_, j) => [+(x0 + j * st).toFixed(2), Y(k + i)]) }));
const head = h => ({ num: dig('d', 12 + h, 5, X(82), 5.62), head: { '考点代码': dig('p', 1 + h, 7, X(331), 5.33), '国籍': dig('c', 9 + h, 3, X(331), 5.33), '年龄': dig('a', 13 + h, 2, X(331), 5.33),
  '性别': [{ id: 'g0', k: 'one', n: 0, x: X(330), y: Y(16 + h), b: [[X(361), Y(16 + h)], [X(421), Y(16 + h)]] }] } });
function layout(lv, spec) {
  const h = lv < 3 ? 1 : 0, L = { v: 1, lv, rh: RH, h, cells: [], man: [], rows: [], over: [], bars: [], back: null }, by = n => spec[n - 1];
  COLS[lv].forEach(([n, x, k, st = 1]) => { for (let i = 0; i < 5; i++) { const y = Y(k + i * st); if (!L.rows.includes(y)) L.rows.push(y); L.cells.push(cellAt(by(n + i), X(x), y)); } });
  if (lv === 4) for (let i = 0; i < 10; i++) { const s = by(56 + i);
    if (s.k === 'ord') { const y = Y(48 + i % 5), x0 = X(i < 5 ? 43 : 270); if (!L.rows.includes(y)) L.rows.push(y); for (let g = 0; g < 3; g++) { const bx = x0 + g * (3 * 5.3 + 2.6); L.cells.push({ ...cellAt({ id: s.id + '_' + g, n: s.n, k: 'one', o: 3 }, bx, y), q: s.id, g }); } }
    else L.man.push({ id: s.id, n: s.n, abc: 1, x: X([18, 110, 201, 291, 382][i >> 1]), y: Y(i % 2 ? 51.2 : 47.2), w: 29, h: 13.4 }); }
  if (lv === 3) for (let i = 0; i < 10; i++) { const s = by(71 + i); L.man.push(i < 5 ? { id: s.id, n: s.n, line: 1, x: X(18), y: Y(42.5 + i * 2.95), w: X(470) - X(18), h: 2.95 * RH } : { id: s.id, n: s.n, box: 1, x: X(18 + (i - 5) * 91), y: Y(57.5), w: 21, h: 4.4 * RH }); }
  const bk = () => L.back || (L.back = { man: [] });
  if (lv === 4) for (let i = 0; i < 15; i++) { const s = by(86 + i); bk().man.push({ id: s.id, n: s.n, line: 1, x: XB(40), y: Y(1.4 + i * 4), w: XB(490) - XB(40), h: 4 * RH }); }
  if (lv === 5) { for (let i = 0; i < 4; i++) { const s = by(91 + i); L.man.push({ id: s.id, n: s.n, line: 1, x: X(18), y: Y(49.8 + i * 3.1), w: X(470) - X(18), h: 3.1 * RH }); }
    for (let i = 0; i < 4; i++) { const s = by(95 + i); bk().man.push({ id: s.id, n: s.n, line: 1, x: XB(40), y: Y(-.5 + i * 3.2), w: XB(490) - XB(40), h: 3.2 * RH }); }
    [99, 100].forEach((n, i) => bk().man.push({ id: by(n).id, n, grid: [16, 7, 9.63, 9.9, 12.6], cnt: { 2: 48, 4: 80 }, x: XB(38), y: Y(15 + i * 24.6), gx: XB(58), w: XB(500) - XB(38), h: 23 * RH })); }
  if (lv === 6) { const s = by(101); L.man.push({ id: s.id, n: 101, grid: [20, 5, 8.05, 8, 9.4], cnt: { 4: 100 }, x: X(14), y: Y(50.2), gx: X(20), w: X(480) - X(14), h: 12.2 * RH }); bk().man.push({ id: s.id, n: 0, grid: [20, 22, 8, 8.7, 11.05], cnt: { 4: 200, 9: 300, 14: 400, 19: 500 }, x: XB(28), y: Y(1.4), gx: XB(35), w: XB(497) - XB(28), h: 61.6 * RH }); }
  return Object.assign(L, head(h));
}

/* ---------- Qo'lda tuzilgan varaq: o'sha blanka (bosh qism, ramkalar, yon chiziqlar), ichidagi savollar o'zi joylashadi ----------
   Kamera o'qiydigan savollar faqat oldi betda; yozma ishlar sig'maganidan orqa betga o'tadi.
   DIQQAT: bu yerdagi o'lchamlar o'zgarsa, oldin chop etilgan qo'lda tuzilgan varaqlar (paper.st = 'fl') o'qilmaydi — yangi st qiymati kerak. */
const NM = { l: '听力', r: '阅读', w: '书写' }, W0 = 161.75, up = v => Math.ceil(v - 1e-6), r2 = v => +v.toFixed(2);
/* st — qator qadami, g — bloklar orasi, bar — sarlavha, pad — ramka osti, sep — ramkalar orasi, wide — ustunlar rasmiydagidek bir xil (4 variantli) */
const TIER = [{ st: 2, g: 2, bar: 1.9, pad: 1.7, sep: .8, wide: 1 }, { st: 2, g: 1, bar: 1.9, pad: 1.3, sep: .8, wide: 1 }, { st: 1, g: 2, bar: 1.9, pad: 1.3, sep: .8, wide: 1 }, { st: 1, g: 1, bar: 1.9, pad: 1.3, sep: .8, wide: 1 }, { st: 1, g: 1, bar: 1.5, pad: .5, sep: 0, wide: 1 }, { st: 1, g: 1, bar: 1.5, pad: .5, sep: 0 }, { st: 1, g: 1, bar: 1.3, pad: .2, sep: 0 }];
const wOf = (s, wide) => s.k === 'ord' ? 7.2 + 3 * 15.9 + 2 * 2.6 + 3.9 : 7.2 + P.bw + (Math.max(s.o, wide ? 4 : 2) - 1) * 5.3 + 1.95;
const ty = s => s.k === 'man' ? (s.gz ? 'gz' + (s.gz > 1 ? s.gz : '') : s.hz ? 'hz' : s.abc ? 'abc' : 'line') : s.k + s.o;
/* Bir betga ketma-ket terish. dx — orqa bet surilishi (mm) */
function put(items, T, top, bot, dx, tl) {
  const o = { cells: [], man: [], rows: [], fr: [] }; let c = top, i = 0, f = null, sec = null, fresh = true;
  const close = () => { if (f) { f[3] = r2(c + T.pad); c = f[3] + T.sep; } };
  while (i < items.length) {
    const s = items[i]; if (s.sec !== sec) { close(); sec = s.sec; o.fr.push(f = [12, 481, r2(c), 0, tl[sec], r2(c + T.bar)]); c += T.bar; fresh = true; }
    let j = i; const t = ty(s);
    if (s.k !== 'man') {
      // bitta qatorga sig'adigan bloklar: har blok bir xil turdagi 5 tagacha savol
      const B = []; let w = 0; while (j < items.length && items[j].sec === sec && items[j].k !== 'man') { const q = items[j], bw = wOf(q, T.wide); if (w + bw > W0) break; let n = 1; while (n < 5 && items[j + n] && items[j + n].sec === sec && ty(items[j + n]) === ty(q)) n++; B.push([j, n, bw]); w += bw + 3; j += n; }
      const bw = B[0][2], same = B.every(b => b[2] === bw), N = same ? Math.floor((W0 + 3) / (bw + 3)) : B.length, gap = N > 1 ? Math.min(4.9, (W0 - (same ? N * bw : B.reduce((a, b) => a + b[2], 0))) / (N - 1)) : 0;
      const k0 = up(fresh ? c + (T.st > 1 ? 1.4 : 1.1) : c + .5 + T.g); let x = 19.75 + dx, m = 0;
      B.forEach(([a, n, bw]) => { for (let e = 0; e < n; e++) { const q = items[a + e], y = Y(k0 + e * T.st), bx = r2(x + 9.15); if (!o.rows.includes(y)) o.rows.push(y);
        if (q.k === 'ord') for (let g = 0; g < 3; g++) o.cells.push({ ...cellAt({ id: q.id + '_' + g, n: q.n, k: 'one', o: 3 }, r2(bx + g * (15.9 + 2.6)), y), q: q.id, g }); else o.cells.push(cellAt(q, bx, y)); } x += bw + gap; m = Math.max(m, n); });
      c = k0 + (m - 1) * T.st + .5;
    } else {
      if (!fresh) c += .4; const L = X(18) + dx, y = r2(24 + RH * (c + .1));
      if (t === 'abc') { let n = 0; while (n < 10 && items[i + n] && items[i + n].sec === sec && ty(items[i + n]) === 'abc') n++; const two = n > 5; for (let e = 0; e < n; e++) o.man.push({ id: items[i + e].id, n: items[i + e].n, abc: 1, x: r2(L + (two ? e >> 1 : e) * 32.2), y: r2(y + (two && e % 2 ? 4 * RH : 0)), w: 29, h: 13.4 }); j = i + n; c += two ? 7.4 : 3.4; }
      else if (t === 'hz') { let n = 0; while (n < 7 && items[i + n] && items[i + n].sec === sec && ty(items[i + n]) === 'hz') n++; for (let e = 0; e < n; e++) o.man.push({ id: items[i + e].id, n: items[i + e].n, box: 1, x: r2(L + e * 23), y, w: 21, h: r2(4.4 * RH) }); j = i + n; c += 4.5; }
      else if (s.gz > 1) { const h = 4.8 + 9.4 * s.gz; o.man.push({ id: s.id, n: s.n, grid: [20, s.gz, 8.05, 8, 9.4], cnt: { ...(s.gz === 8 ? { 3: 80 } : {}), 4: 100, 9: 200, 14: 300, 19: 400 }, top: 1, x: r2(X(14) + dx), y, gx: r2(X(20) + dx), w: r2(X(480) - X(14)), h: r2(h) }); j = i + 1; c += h / RH + .1; }
      else if (t === 'gz') { o.man.push({ id: s.id, n: s.n, grid: [20, 5, 8.05, 8, 9.4], cnt: { 4: 100 }, top: 1, x: r2(X(14) + dx), y, gx: r2(X(20) + dx), w: r2(X(480) - X(14)), h: r2(13.1 * RH) }); j = i + 1; c += 13.2; }
      else { o.man.push({ id: s.id, n: s.n, line: 1, x: L, y, w: r2(X(470) - X(18)), h: r2(3.1 * RH) }); j = i + 1; c += 3.1; }
      c += .1;
    }
    i = j; fresh = false;
  }
  close(); if (f) o.fr[o.fr.length - 1][3] = r2(Math.min(f[3], bot + .3)); o.end = f ? c - T.sep : top; o.ok = o.end <= bot + .3; return o;
}
function flow(lv, spec, wn) {
  const h = lv === 1 || lv === 2 ? 1 : 0, top = h ? 24.2 : 20.2, bot = h ? 60.4 : 62.5, tl = { q: '答题区' }; let z = 0; spec.forEach(s => { if (!tl[s.sec]) tl[s.sec] = CN[z++] + '、' + (s.sec === 'w' && wn || NM[s.sec]); });
  const M = spec.filter(s => s.k === 'man'), cut = M.map((s, i) => i).filter(i => !i || ty(M[i]) !== ty(M[i - 1]) || M[i].sec !== M[i - 1].sec), seen = new Set(), ms = [M.length, ...cut.reverse(), ...M.map((s, i) => M.length - 1 - i)].filter(m => !seen.has(m) && seen.add(m));
  let A = null, B = null;
  // avval bir betga; bo'lmasa yozma ishlar turkumi bilan orqaga; so'ng bittalab
  for (const m of ms) { const bk = M.slice(m), hid = new Set(bk); B = bk.length ? TIER.slice(3).map(T => put(bk, T, -.6, 61.9, 8, tl)).find(b => b.ok) : null; if (bk.length && !B) continue; A = TIER.map(T => put(spec.filter(s => !hid.has(s)), T, top, bot, 0, tl)).find(a => a.ok); if (A) break; }
  const full = !A; if (full) { A = put(spec.filter(s => s.k !== 'man'), TIER[6], top, bot, 0, tl); B = null; A.cells = A.cells.filter(c => c.y < Y(bot)); }
  return { v: 1, flow: 1, lv, rh: RH, h, cells: A.cells, man: A.man, rows: A.rows, fr: A.fr, over: [], bars: [], full, back: B && B.man.length ? { man: B.man, fr: B.fr } : null, ...head(h) };
}

/* ---------- SVG ---------- */
const COL = { 0: '#178a63', 1: '#e2502f', 2: '#e0368c', 3: '#26389c', 4: '#1d86d6', 5: '#45b52f', 6: '#dd2f49' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const T = (x, y, s, t, o = '') => `<text x="${(+x).toFixed(2)}" y="${(+y).toFixed(2)}" font-size="${s}" ${o}>${esc(t)}</text>`, H = 'font-family="Noto Serif SC,Songti SC,SimSun,serif"', HB = 'font-family="Noto Sans SC,PingFang SC,Heiti SC,SimHei,sans-serif"', M = 'text-anchor="middle"', B = 'font-weight="700"';
const rect = (x, y, w, h, o) => `<rect x="${(+x).toFixed(2)}" y="${(+y).toFixed(2)}" width="${(+w).toFixed(2)}" height="${(+h).toFixed(2)}" ${o}/>`;
function bub(u, v, l, C, on) {
  const w = P.bw / 2 - .15, h = P.bh / 2; if (on) return rect(u - P.bw / 2 + .2, v - h, P.bw - .4, P.bh, 'fill="#000"');
  return `<path d="M${(u - w + .65).toFixed(2)} ${(v - h + .15).toFixed(2)}h-.65v${(P.bh - .3).toFixed(2)}h.65M${(u + w - .65).toFixed(2)} ${(v - h + .15).toFixed(2)}h.65v${(P.bh - .3).toFixed(2)}h-.65" fill="none" stroke="${C}" stroke-width=".2"/>` +
    (l === '×' || l === '√' ? `<path transform="translate(${u} ${v})" d="${l === '×' ? 'M-.65-.65l1.3 1.3M.65-.65l-1.3 1.3' : 'M-.75 0l.55.65 1-1.4'}" fill="none" stroke="${C}" stroke-width=".25"/>` : T(u, v + .72, 2, l, `${M} fill="${C}"`));
}
const page = a => `<svg class="qs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Inter,Arial,sans-serif" fill="#111">${a.join('')}</svg>`;
function frame(a, C, L, t, s, back) {
  P.mk.forEach(([u, v]) => a.push(rect(u - P.m / 2, v - P.m / 2, P.m, P.m, 'fill="#000"')));
  a.push(`<text x="105" y="16.4" font-size="6.6" ${HB} ${M} fill="${C}" ${B} letter-spacing="1.6">${L.lv ? `汉语水平考试 <tspan fill="#111">HSK（${CN[L.lv - 1]}级）</tspan>模拟答题卡` : '汉语模拟练习答题卡'}</text>`);
  S.bits(t, s).forEach((b, i) => { if (b) { const [u, v] = S.bitPos(i, 1); a.push(rect(u - P.bit / 2 - .02, v - P.bit / 2 - .02, P.bit + .04, P.bit + .04, 'fill="#000"')); } });
  a.push(T(114, 280.6, 3.1, '不要写到框线以外！', `${M} ${HB} ${B} fill="${C}"`)); a.push(T(114, 286.4, 2.2, '模拟练习用，非官方答题卡', `${M} ${HB} fill="#888"`));
}
/* d = {L, C?, t, t2, title, code, lab(id,j)}, st = {sid,name,no}|null → [oldi, orqa?] */
function svg(d, st) {
  const { L, lab } = d, lv = L.lv, C = COL[lv], h = L.h, sid = st ? S.stag(st.sid) : 0, a = [], ln = (x1, y1, x2, y2, w = .25, c = C) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`, box = (x1, k1, x2, k2, w = .3) => rect(x1, Y(k1 + h), x2 - x1, (k2 - k1) * RH, `fill="none" stroke="${C}" stroke-width="${w}"`);
  frame(a, C, L, d.t, sid);
  /* shaxsiy ma'lumot */
  const xm = X(247); a.push(box(X(12), -.5, X(481), 17.3, .45), box(xm, -.5, X(481), 7.9, .45));
  [[128, '请填写考生信息'], [364, '请填写考点信息']].forEach(([p, t]) => { a.push(rect(X(p) - 13.5, Y(-.5 + h) - 2, 27, 4, 'fill="#fff"')); a.push(T(X(p), Y(-.5 + h) + 1.2, 3.4, t, `${M} ${H}`)); });
  a.push(T(X(20), Y(.95 + h), 2.4, '按照考试证件上的姓名填写：', `${H} ${B}`), box(X(20), 1.4, X(240), 6.2, .2), T(X(46), Y(4.1 + h), 3.5, '姓名', `${M} ${H}`), ln(X(73), Y(1.4 + h), X(73), Y(6.2 + h), .2));
  a.push(T(X(20), Y(7 + h), 2.4, '如果有中文姓名，请填写：', `${H} ${B}`), box(X(20), 7.4, X(240), 10.4, .2), T(X(46), Y(9.2 + h), 3.5, '中文姓名', `${M} ${H}`), ln(X(73), Y(7.4 + h), X(73), Y(10.4 + h), .2));
  if (st && st.name) { const z = st.name.length > 26 ? 3.6 : 4.8; if (/^[\u3400-\u9fff·]+$/.test(st.name)) a.push(T(X(78), Y(9.35 + h), 5, st.name, `${H} ${B}`)); else a.push(T(X(78), Y(4.2 + h), z, st.name.slice(0, 40), B)); }
  const grid = (cells, x1, xl, xb, x2, name, val) => { const y1 = cells[0].y - RH / 2, n = cells.length; cells.forEach((c, i) => { if (i % 2 === 0) a.push(rect(xb, c.y - RH / 2, x2 - xb, RH, `fill="${C}" opacity=".15"`)); if (i) a.push(ln(xl, (c.y - RH / 2).toFixed(2), x2, (c.y - RH / 2).toFixed(2), .12)); if (val) a.push(T((xl + xb) / 2, c.y + 1.2, 3.5, val[i], `${M} ${B}`)); c.b.forEach(([u, v], j) => a.push(bub(u, v, j, C, val && +val[i] === j))); });
    a.push(rect(x1, y1, x2 - x1, n * RH, `fill="none" stroke="${C}" stroke-width=".2"`), ln(xl, y1, xl, y1 + n * RH, .2), ln(xb, y1, xb, y1 + n * RH, .2)); const cx = (x1 + xl) / 2, cy = y1 + n * RH / 2; if (name.length > 2) [...name].forEach((q, i) => a.push(T(cx, cy + (i - (name.length - 1) / 2) * 3.9 + 1.2, 3.4, q, `${M} ${H}`))); else a.push(T(cx, cy + 1.2, 3.5, name, `${M} ${H}`)); };
  grid(L.num, X(20), X(50), X(73), X(240), '考生序号', st && st.no ? S.no5(st.no) : null);
  Object.entries(L.head).forEach(([k, c]) => { if (k !== '性别') return grid(c, X(254), X(292), X(315), X(474), k, null); const y = c[0].y; a.push(rect(X(254), y - RH / 2, X(474) - X(254), RH, `fill="none" stroke="${C}" stroke-width=".2"`), ln(X(292), y - RH / 2, X(292), y + RH / 2, .2), T(X(273), y + 1.2, 3.4, '性别', `${M} ${H}`)); c[0].b.forEach(([u, v], j) => a.push(T(u - 7, y + 1.2, 3.4, '男女'[j], `${M} ${H}`), bub(u, v, j + 1, C))); });
  const kr = 17.75 + h * 1.9; a.push(rect(X(12), Y(kr), X(474) - X(12), .7, 'fill="#000"'));
  const k1 = h ? 21.2 : 18.25, k2 = h ? 23.2 : 19.75, ky = Y((k1 + k2) / 2); a.push(rect(X(12), Y(k1), X(481) - X(12), (k2 - k1) * RH, `fill="none" stroke="${C}" stroke-width=".3"`), T(X(32), ky + 1.25, 3.5, '注意', `${M} ${H} ${B}`), ln(X(51), Y(k1), X(51), Y(k2), .2), T(X(64), ky + 1.25, 3.5, '请用 2B 铅笔这样写：', `${H} ${B}`), rect(X(163), ky - 1.1, 3.6, 2.2, 'fill="#000"'));
  (L.fr || FR[lv]).forEach(([x1, x2, a1, a2, t, tb]) => a.push(rect(X(x1), Y(a1), X(x2) - X(x1), (tb - a1) * RH, `fill="${C}" opacity=".28"`), rect(X(x1), Y(a1), X(x2) - X(x1), (a2 - a1) * RH, `fill="none" stroke="${C}" stroke-width=".4"`), T((X(x1) + X(x2)) / 2, Y((a1 + tb) / 2) + 1.3, 3.8, t, `${M} ${H} ${B}`)));
  L.cells.forEach(c => { if (!c.g) a.push(T(c.b[0][0] - P.bw / 2 - 1, c.y + 1.05, 3, c.n + '.', `text-anchor="end" ${H} ${B}`)); c.b.forEach(([u, v], j) => a.push(bub(u, v, lab(c, j), C))); });
  const last = h ? 61 : 63; for (let k = 0; k <= last; k++) a.push(rect(P.track - 2, Y(k) - 1, 4, 2, 'fill="#000"')); a.push(rect(X(12), Y(last) + 1.2 - .7, X(474) - X(12), .7, 'fill="#000"'));
  const man = (o, m) => { const gx = m.gx || 0;
    if (m.line) { const ly = m.y + m.h - 1.1; o.push(T(m.x + 6, m.y + 4.2, 3, m.n + '.', `text-anchor="end" ${H} ${B}`), ln(m.x + 1.6, ly - 3.6, m.x + 5, ly - 3.6, .15), ln(m.x + 1.6, ly, m.x + 5, ly, .15), ln(m.x + 8, ly, m.x + m.w, ly, .2)); }
    else if (m.box) o.push(T(m.x + 5.6, m.y + 4, 3, m.n + '.', `text-anchor="end" ${H} ${B}`), ln(m.x + 1.6, m.y + 8.5, m.x + 5, m.y + 8.5, .15), ln(m.x + 1.6, m.y + 13, m.x + 5, m.y + 13, .15), rect(m.x + 7, m.y + 1.2, 13, 14.6, `fill="none" stroke="${C}" stroke-width=".18" stroke-dasharray=".6 .5"`));
    else if (m.abc) { const ly = m.y + 11.4; o.push(T(m.x + 6, m.y + 4, 3, m.n + '.', `text-anchor="end" ${H} ${B}`), ln(m.x + 2, ly - 3.6, m.x + 5, ly - 3.6, .15), ln(m.x + 2, ly, m.x + 5, ly, .15)); for (let i = 0; i < 3; i++) o.push(ln(m.x + 9 + i * 6, ly, m.x + 13.8 + i * 6, ly, .25)); }
    else if (m.grid) { const [cx, cy, w, hh, st2] = m.grid; if (m.top) o.push(T(gx, m.y + 3.2, 3, m.n + '.', `${H} ${B}`)); else if (m.n) o.push(m.n === 101 ? T(gx, m.y - .1 + .9, 2.6, '101.', `${H} ${B}`) : T(m.x + 6.2, m.y + 6, 3, m.n + '.', `text-anchor="end" ${H} ${B}`)); const y0 = m.y + (m.top ? 4.4 : m.n === 101 ? 1.2 : 1); for (let r = 0; r < cy; r++) { const y = y0 + r * st2; let p = `M${gx} ${y.toFixed(2)}h${(cx * w).toFixed(2)}v${hh}h-${(cx * w).toFixed(2)}z`; for (let c = 1; c < cx; c++) p += `M${(gx + c * w).toFixed(2)} ${y.toFixed(2)}v${hh}`; o.push(`<path d="${p}" fill="none" stroke="${C}" stroke-width=".16"/>`); if (m.cnt && m.cnt[r]) o.push(T(gx + cx * w + .3, y + hh + 1.4, 2.2, m.cnt[r], `text-anchor="end" ${B}`)); } } };
  L.man.forEach(m => man(a, m));
  const bn = L.flow && L.back ? L.back.man.map(m => m.n) : [], nx = L.flow ? bn.length ? (bn.length > 1 && bn[bn.length - 1] - bn[0] === bn.length - 1 ? bn[0] + '-' + bn[bn.length - 1] + '题' : bn.length === 1 ? bn[0] + '题' : '') + '接背面' : '' : { 4: '86-100题接背面', 5: '95-100题接背面', 6: '接背面' }[lv]; if (nx) a.push(T(X(474), 280.6, 3.1, nx, `text-anchor="end" ${HB} ${B} fill="${C}"`));
  const foot = d.code || d.title; a.push(T(X(474), 286.4, 2.4, (st && st.rs ? '[' + st.rs + '] · ' : '') + String(foot).slice(0, 44) + ' · ' + d.t.toString(36).toUpperCase(), 'text-anchor="end" fill="#666"'));
  const out = [page(a)];
  if (L.back) { const b = []; frame(b, C, L, d.t2, sid, true); const F = (x1, k1, x2, k2) => rect(XB(x1), Y(k1), XB(x2) - XB(x1), (k2 - k1) * RH, `fill="none" stroke="${C}" stroke-width=".4"`);
    if (L.flow) L.back.fr.forEach(([, , a1, a2, t, tb]) => b.push(rect(XB(34), Y(a1), XB(503) - XB(34), (tb - a1) * RH, `fill="${C}" opacity=".28"`), F(34, a1, 503, a2), T(XB(268), Y((a1 + tb) / 2) + 1.3, 3.8, t, `${M} ${H} ${B}`)));
    else if (lv === 4) { b.push(rect(XB(34), Y(-.7), XB(503) - XB(34), 2 * RH, `fill="${C}" opacity=".28"`), T(XB(268), Y(.3) + 1.3, 3.8, '三、书写', `${M} ${H} ${B}`), rect(XB(34), Y(41.4), XB(503) - XB(34), 20.4 * RH, `fill="${C}" opacity=".1"`), F(34, -.7, 503, 61.8)); }
    else if (lv === 5) b.push(F(34, -.7, 503, 12.8), rect(XB(42), Y(13.6), XB(503) - XB(42), .7, 'fill="#000"'), F(34, 14.4, 503, 38.4), F(34, 39, 503, 63));
    else if (lv === 6) b.push(F(28, -.2, 497, 63.2), T(XB(35), Y(.9), 2.6, '接正面', `${HB} ${B} fill="${C}"`));
    const tk = lv === 4 || L.flow ? 63 : lv === 5 ? 13 : -1; for (let k = 0; k <= tk; k++) b.push(rect(18.6, Y(k) - 1, 4, 2, 'fill="#000"')); if (tk === 63) b.push(rect(XB(42), Y(62.8), XB(503) - XB(42), .7, 'fill="#000"'));
    L.back.man.forEach(m => man(b, m)); b.push(T(XB(494), 286.4, 2.4, (st && st.name ? (st.no ? S.no5(st.no) + ' ' : '') + st.name.slice(0, 30) + ' · ' : '') + String(foot).slice(0, 30), 'text-anchor="end" fill="#666"')); out.push(page(b)); }
  return out;
}
root.QRas = { fits, layout, flow, svg, Y };
if (typeof module !== 'undefined') module.exports = root.QRas;
})(typeof window !== 'undefined' ? window : globalThis);
