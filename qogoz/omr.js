/* 📷 Kameradan o'qish: 6 ta qora kvadrat → perspektiva → belgilangan kataklar. Kutubxonasiz, sof funksiyalar.
   Kirish: kulrang tasvir {d:Uint8Array, w, h}. */
(function (root) {
'use strict';
const S = root.QSheet || require('./sheet.js'), P = S.P;

function gray(rgba, w, h) { const d = new Uint8Array(w * h); for (let i = 0, j = 0; i < d.length; i++, j += 4) d[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8; return { d, w, h }; }
function shrink(g, max) { const f = Math.max(1, Math.ceil(Math.max(g.w, g.h) / max)); if (f === 1) return { ...g, f }; const w = Math.floor(g.w / f), h = Math.floor(g.h / f), d = new Uint8Array(w * h), n = f * f;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < f; j++) { let o = (y * f + j) * g.w + x * f; for (let i = 0; i < f; i++) s += g.d[o++]; } d[y * w + x] = s / n; } return { d, w, h, f }; }
function integral(g) { const W = g.w + 1, I = new Float64Array(W * (g.h + 1)); for (let y = 0; y < g.h; y++) { let r = 0; for (let x = 0; x < g.w; x++) { r += g.d[y * g.w + x]; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + r; } } return I; }

/* Qora, to'la, taxminan kvadrat dog'lar */
function blobs(g) {
  const { d, w, h } = g, I = integral(g), W = w + 1, r = Math.max(8, Math.round(Math.max(w, h) / 22)), bin = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), m = (I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]) / ((y1 - y0) * (x1 - x0)), v = d[y * w + x]; if (v < m * .68) bin[y * w + x] = 1; } }
  const st = new Int32Array(w * h), out = [], lo = Math.max(5, Math.max(w, h) * .009), hi = Math.max(w, h) * .075;
  for (let i = 0; i < bin.length; i++) if (bin[i] === 1) {
    let n = 0, sp = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; st[sp++] = i; bin[i] = 2;
    while (sp) { const p = st[--sp], x = p % w, y = (p / w) | 0; n++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && bin[p - 1] === 1) { bin[p - 1] = 2; st[sp++] = p - 1; } if (x < w - 1 && bin[p + 1] === 1) { bin[p + 1] = 2; st[sp++] = p + 1; } if (y > 0 && bin[p - w] === 1) { bin[p - w] = 2; st[sp++] = p - w; } if (y < h - 1 && bin[p + w] === 1) { bin[p + w] = 2; st[sp++] = p + w; } }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < lo || bh < lo || bw > hi || bh > hi) continue;
    // kvadrat (burilgan bo'lsa ham): inersiya o'qlari teng, maydon inersiyaga mos
    const cx = sx / n, cy = sy / n, a = xx / n - cx * cx, b = yy / n - cy * cy, c = xy / n - cx * cy, t = (a + b) / 2, q = Math.sqrt((a - b) * (a - b) / 4 + c * c), l1 = t + q, l2 = t - q;
    if (l2 <= 0 || l1 / l2 > 2.9) continue; const solid = n / (12 * Math.sqrt(l1 * l2)); if (solid < .86 || solid > 1.12) continue;
    out.push({ x: cx + .5, y: cy + .5, n, s: Math.sqrt(n) });
  }
  return out;
}

/* 4+ nuqta bo'yicha gomografiya (eng kichik kvadratlar): mm → piksel */
function homography(src, dst) {
  const A = Array.from({ length: 8 }, () => new Float64Array(9));
  src.forEach(([x, y], i) => { const [u, v] = dst[i]; [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]].forEach(r => { for (let a = 0; a < 8; a++) for (let b = 0; b < 9; b++) A[a][b] += r[a] * r[b]; }); });
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-9) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
  return A.map((r, i) => r[8] / r[i]);
}
const at = (H, x, y) => { const z = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / z, (H[3] * x + H[4] * y + H[5]) / z]; };

/* mm to'rtburchak ichidagi o'rtacha yorug'lik */
function mean(g, M, x, y, w, h, nx, ny) { let s = 0, n = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [u, v] = M(x - w / 2 + (i + .5) * w / nx, y - h / 2 + (j + .5) * h / ny), a = u | 0, b = v | 0; if (a < 0 || b < 0 || a >= g.w || b >= g.h) continue; s += g.d[b * g.w + a]; n++; } return n ? s / n : 255; }
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };

/* Yarim varaqlar (ver 2): kadrdagi hammasi, yuqoridan pastga */
function halves(g, sm, B) {
  const G = S.HF, mk = G.mk.slice(0, 4), Wmm = mk[1][0] - mk[0][0], Hmm = mk[2][1] - mk[1][1], want = Wmm / Hmm, C = [], out = [], used = new Set(), f = sm.f;
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) for (let k = j + 1; k < B.length; k++) for (let l = k + 1; l < B.length; l++) {
    const q = [B[i], B[j], B[k], B[l]], ss = q.map(p => p.s), mx = Math.max(...ss); if (Math.min(...ss) < mx * .5) continue;
    const cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4; q.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    const e = q.map((p, z) => Math.hypot(q[(z + 1) % 4].x - p.x, q[(z + 1) % 4].y - p.y)), a = (e[0] + e[2]) / 2, b = (e[1] + e[3]) / 2, lg = Math.max(a, b), sh = Math.min(a, b);
    if (lg < Math.max(sm.w, sm.h) * .3 || Math.min(e[0], e[2]) < Math.max(e[0], e[2]) * .55 || Math.min(e[1], e[3]) < Math.max(e[1], e[3]) * .55) continue;
    const asp = lg / sh, avg = (ss[0] + ss[1] + ss[2] + ss[3]) / 4, exp = G.m * lg / Wmm; if (asp < want * .72 || asp > want * 1.38 || avg < exp * .7 || avg > exp * 1.45) continue;
    C.push({ q, e: Math.abs(Math.log(asp / want)) + Math.abs(Math.log(avg / exp)) });
  }
  C.sort((x, y) => x.e - y.e);
  for (const { q } of C.slice(0, 160)) { if (q.some(p => used.has(p))) continue; for (let r = 0; r < 4; r++) {
    const P4 = q.map((_, i) => q[(i + r) % 4]), pts = P4.map(p => [p.x, p.y]), H = homography(mk, pts); if (!H) continue;
    const mid = G.mk.slice(4).map(([x, y]) => { const [u, v] = at(H, x, y); let best = null; B.forEach(p => { const dd = Math.hypot(p.x - u, p.y - v); if (!P4.includes(p) && dd < p.s * 1.1 && (!best || dd < best[1])) best = [p, dd]; }); return best && best[0]; }); if (!mid[0] || !mid[1]) continue;
    const m = mid.map(p => [p.x, p.y]), lf = homography([mk[0], G.mk[4], G.mk[5], mk[3]], [pts[0], m[0], m[1], pts[3]]), rt = homography([G.mk[4], mk[1], mk[2], G.mk[5]], [m[0], pts[1], pts[2], m[1]]); if (!lf || !rt) continue;
    const M = (x, y) => { const a = at(x < G.mk[4][0] ? lf : rt, x, y); return [a[0] * f, a[1] * f]; }, v = []; for (let i = 0; i < 48; i++) { const [x, y] = S.bitPos(i, 2); v.push(mean(g, M, x, y, 1.5, 1.5, 4, 4)); }
    const wh = mean(g, M, G.bitX + 36, G.bitY + 7.6, 60, 1, 20, 2), bl = med(mk.map(([x, y]) => mean(g, M, x, y, 3.4, 3.4, 5, 5))), th = (wh + bl) / 2; if (wh - bl < 45) continue;
    const id = S.unbits(v.map(z => z < th ? 1 : 0)); if (!id) continue; [...P4, ...mid].forEach(p => used.add(p)); out.push({ M, id, ver: 2, white: wh, black: bl, corners: pts.map(p => [p[0] * f, p[1] * f]) }); break;
  } if (out.length === 2) break; }
  const c = F => F.corners.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]); return out.sort((a, b) => { const x = c(a), y = c(b); return Math.abs(x[1] - y[1]) > Math.abs(x[0] - y[0]) ? x[1] - y[1] : x[0] - y[0]; });
}
/* Varaqni topish: {M: (mm)→px, id:{t,s}} yoki null. Yarim varaqlar bo'lsa, hammasi .all da */
function find(g) {
  const sm = shrink(g, 1100), B = blobs(sm).sort((a, b) => b.n - a.n).slice(0, 26); if (B.length < 4) return null;
  const hs = B.length < 6 ? [] : halves(g, sm, B); if (hs.length) return { ...hs[0], all: hs };
  const C = [], mk = P.mk.slice(0, 4), Wmm = mk[1][0] - mk[0][0], Hmm = mk[2][1] - mk[1][1];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) for (let k = j + 1; k < B.length; k++) for (let l = k + 1; l < B.length; l++) {
    const q = [B[i], B[j], B[k], B[l]], ss = q.map(p => p.s), mx = Math.max(...ss); if (Math.min(...ss) < mx * .5) continue;
    const cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4; q.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    const e = q.map((p, z) => Math.hypot(q[(z + 1) % 4].x - p.x, q[(z + 1) % 4].y - p.y)), a = (e[0] + e[2]) / 2, b = (e[1] + e[3]) / 2, lg = Math.max(a, b), sh = Math.min(a, b);
    if (lg < Math.max(sm.w, sm.h) * .3 || Math.min(e[0], e[2]) < Math.max(e[0], e[2]) * .55 || Math.min(e[1], e[3]) < Math.max(e[1], e[3]) * .55) continue;
    const asp = lg / sh, want = Hmm / Wmm; if (asp < want * .72 || asp > want * 1.38) continue;
    const exp = P.m * lg / Hmm, avg = (ss[0] + ss[1] + ss[2] + ss[3]) / 4; if (avg < exp * .6 || avg > exp * 1.5) continue;
    C.push({ q, a: a * b, e: Math.abs(Math.log(asp / want)) + Math.abs(Math.log(avg / exp)) });
  }
  C.sort((x, y) => y.a * (1 - y.e) - x.a * (1 - x.e));
  for (const { q } of C.slice(0, 6)) for (let r = 0; r < 4; r++) {
    const pts = q.map((_, i) => q[(i + r) % 4]).map(p => [p.x, p.y]), H = homography(mk, pts); if (!H) continue;
    const mid = P.mk.slice(4).map(([x, y]) => { const [u, v] = at(H, x, y); let best = null; B.forEach(p => { const dd = Math.hypot(p.x - u, p.y - v); if (dd < p.s * 1.6 && (!best || dd < best[2])) best = [p.x, p.y, dd]; }); return best; });
    if (!mid[0] || !mid[1]) continue;
    // Qog'oz sal egilgan bo'lsa: yuqori va pastki yarmi alohida
    const up = homography([mk[0], mk[1], P.mk[5], P.mk[4]], [pts[0], pts[1], mid[1], mid[0]]), dn = homography([P.mk[4], P.mk[5], mk[2], mk[3]], [mid[0], mid[1], pts[2], pts[3]]); if (!up || !dn) continue;
    const f = sm.f, M = (x, y) => { const a = at(y < P.mk[4][1] ? up : dn, x, y); return [a[0] * f, a[1] * f]; };
    for (let ver = 0; ver < 2; ver++) {
    const v = []; for (let i = 0; i < 48; i++) { const [x, y] = S.bitPos(i, ver); v.push(mean(g, M, x, y, 1.5, 1.5, 4, 4)); }
    const wh = mean(g, M, P.bitX + 36, S.BY[ver] - 2.2, 60, 1.2, 20, 2), bl = med(P.mk.slice(0, 4).map(([x, y]) => mean(g, M, x, y, 4, 4, 5, 5))), th = (wh + bl) / 2; if (wh - bl < 45) continue;
    const id = S.unbits(v.map(z => z < th ? 1 : 0)); if (id) return { M, id, ver, white: wh, black: bl, corners: pts.map(p => [p[0] * f, p[1] * f]) };
    }
  }
  return null;
}
/* Yon chiziqlar bo'yicha aniqlik: qatorlar joyida bo'lsa 1 ga yaqin */
function quality(g, F, L) { let ok = 0; const R = L.rows, tr = L.track || P.track; R.forEach(y => { const a = mean(g, F.M, tr, y, 2.6, 1, 5, 2), b = mean(g, F.M, tr, y + (L.rh || P.row) / 2, 2.6, .8, 5, 2); if (b - a > (F.white - F.black) * .3) ok++; }); return R.length ? ok / R.length : 1; }

/* Kataklar → javoblar: {ans:{id:idx|bool|[idx]}, doubt:[id], blank:[id], dark:{id:[…]}} */
function read(g, F, L) {
  const span = Math.max(40, F.white - F.black), DY = [-1.5, -1, -.5, 0, .5, 1, 1.5], RH = L.rh || P.row;
  // Qog'oz egilsa qator 1–2 mm siljiydi: har katak o'z atrofida tik yo'nalishda qidiriladi; oq fon — qatorlar orasi
  const D0 = L.cells.map(c => { const W = c.b.map(([x, y]) => Math.max(...[-1, 1].flatMap(k => [-.9, 0, .9].map(e => mean(g, F.M, x, y + k * RH / 2 + e, P.bw, .7, 6, 2))))), wh = med(W);
    const T = DY.map(e => c.b.map(([x, y]) => Math.max(0, (wh - mean(g, F.M, x, y + e, P.bw * .74, P.bh * .6, 9, 5)) / Math.min(span, Math.max(40, wh - F.black)))));
    let e = 0; T.forEach((r, i) => { if (Math.max(...r) > Math.max(...T[e])) e = i; }); return { T, e, m: Math.max(...T[e]) }; });
  // Qator qancha siljigani aniq bo'yalgan qo'shnilardan olinadi: bo'sh savolga yuqori/pastdagi belgi soyasi tushib qolmasin
  const sure = D0.map((q, i) => ({ ...q, c: L.cells[i] })).filter(q => q.m > .55);
  const D = D0.map((q, i) => { const c = L.cells[i], N = sure.filter(z => z.c !== c).map(z => [Math.hypot((z.c.x - c.x) * .5, z.c.y - c.y), DY[z.e]]).sort((a, b) => a[0] - b[0]).slice(0, 7); if (N.length < 3) return q.T[q.e]; const o = med(N.map(z => z[1])); let b = null; q.T.forEach((r, k) => { if (Math.abs(DY[k] - o) <= .55 && (!b || Math.max(...r) > Math.max(...b))) b = r; }); return b || q.T[q.e]; });
  // Bo'sh katakdagi bosma harfning o'zi beradigan qoralik (varaq bo'yicha o'rtacha) ayiriladi
  const base = med(D.flatMap(r => { const s = [...r].sort((a, b) => a - b); return s.slice(0, Math.max(1, s.length - 1)); }));
  const ans = {}, doubt = [], blank = [], dark = {};
  L.cells.forEach((c, i) => {
    const v = D[i].map(z => Math.max(0, (z - base) / (1 - Math.min(.6, base)))), o = v.map((z, j) => [z, j]).sort((a, b) => b[0] - a[0]), [m, j] = o[0], s = o[1][0]; dark[c.id] = v;
    if (c.k === 'many') { const p = v.map((z, q) => z > .34 ? q : -1).filter(q => q >= 0); if (v.some(z => z > .2 && z <= .34)) doubt.push(c.id); if (p.length) ans[c.id] = p; else blank.push(c.id); return; }
    if (m < .17) return blank.push(c.id);
    if (s > .3 && s > m * .55) { doubt.push(c.id); return; }        // ikkita belgi
    if (m < .3 || m - s < .16) doubt.push(c.id);                    // juda och belgi
    ans[c.id] = c.k === 'tf' ? j === 0 : j;
  });
  return { ans, doubt, blank, dark };
}
root.QOmr = { gray, shrink, blobs, homography, at, find, quality, read, mean };
if (typeof module !== 'undefined') module.exports = root.QOmr;
})(typeof window !== 'undefined' ? window : globalThis);
