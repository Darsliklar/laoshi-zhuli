/* 🌐 Onlayn imtihon fayllari: savol betlari bo'lim bo'yicha bitta shifrlangan to'plamda (AES-GCM, kaliti serverda, bo'lim boshlanganda beriladi).
   Sof funksiyalar — laoshi (qogoz/onlayn.js), o'quvchi (imtihon/) va Node (tools/tests/imtihon.cjs). */
(function (root) {
'use strict';
const b64 = u => { let s = ''; u.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const newKey = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const imp = k => crypto.subtle.importKey('raw', un(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function enc(k, u8) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await imp(k), u8)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; }
const dec = async (k, u8) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.slice(0, 12) }, await imp(k), u8.subarray(12)));
/* [{p,a,b,w,h,u8}] ⇄ bitta bayt qatori: 4 bayt sarlavha uzunligi + JSON + suratlar */
function pack(L) { const h = new TextEncoder().encode(JSON.stringify(L.map(({ u8, ...x }) => ({ ...x, z: u8.length })))), o = new Uint8Array(4 + h.length + L.reduce((a, x) => a + x.u8.length, 0)); new DataView(o.buffer).setUint32(0, h.length); o.set(h, 4); let i = 4 + h.length; L.forEach(x => { o.set(x.u8, i); i += x.u8.length; }); return o; }
function unpack(o) { const n = new DataView(o.buffer, o.byteOffset).getUint32(0); let i = 4 + n; return JSON.parse(new TextDecoder().decode(o.subarray(4, i))).map(x => ({ ...x, u8: o.subarray(i, i += x.z) })); }
/* rows → savollar [{n, s, t}] */
const items = rows => { const o = []; rows.forEach(([s, c, t]) => { for (let i = 0; i < +c; i++) o.push({ n: o.length + 1, s, t: String(t) }); }); return o; };
/* Bet matnlaridan: har betdagi birinchi savol raqami. 0 — savolsiz bet (muqova), oldingisi bilan bir xil — matn davomi */
function firsts(texts, total) {
  let last = 0; return texts.map(t => {
    const L = [...t.matchAll(/第\s*(\d{1,3})\s*(?:[–—\-~～至到]\s*\d{1,3}\s*)?题/g), ...t.matchAll(/^\s*(\d{1,3})\s*(?:[–—-]\s*\d{1,3}\s*)?[.．、]/gm)].map(m => +m[1]).filter(n => n > last && n <= total);
    const n = L.length ? Math.min(...L) : 0; if (n && (last || n === 1)) return last = n; return last;
  });
}
/* birinchi raqamlar → bo'lim bo'yicha betlar {l:[{p,a,b}]}: bet ikki bo'limga tegsa, ikkalasida ham bo'ladi */
function sections(first, rows) {
  const it = items(rows), N = it.length, o = {}; first.forEach((a, i) => { if (!(a > 0)) return; const nx = first.slice(i + 1).find(f => f > a), b = nx ? nx - 1 : N; [...new Set(it.slice(a - 1, b).map(q => q.s))].forEach(s => { const q = it.slice(a - 1, b).filter(z => z.s === s); (o[s] = o[s] || []).push({ p: i + 1, a: q[0].n, b: q[q.length - 1].n }); }); }); return o;
}
/* Hech bir betga tushmagan savollar */
const missing = (first, rows) => { const S = sections(first, rows), ok = new Set(); Object.values(S).flat().forEach(x => { for (let n = x.a; n <= x.b; n++) ok.add(n); }); return items(rows).filter(q => !ok.has(q.n)).map(q => q.n); };
root.QBet = { newKey, enc, dec, pack, unpack, items, firsts, sections, missing };
if (typeof module !== 'undefined') module.exports = root.QBet;
})(typeof window !== 'undefined' ? window : globalThis);
