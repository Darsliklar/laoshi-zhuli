// Ariza daraja testi uchun savollar banki: HSK Xotira lug'ati + misol gaplar → "bo'sh joyni to'ldiring".
// Natija: ariza/test-bank.js  (window.ARIZA_TEST = {1:[[gap_with_＿, javob, [variantlar]], ...], 2:..., ...})
// Ishga tushirish: node tools/gen-ariza-test.js
const fs = require('fs'); global.window = {};
require('../hsk-xotira/js/data.js'); require('../hsk-xotira/js/examples.js');
const B = window.HSK_BASE, EX = window.HSK_EX;
const F = B.fields, ix = k => F.indexOf(k);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const words = B.rows.filter(r => r[ix('type')] === 'w' && r[ix('level')] <= 5 && /^[一-鿿]+$/.test(r[ix('hanzi')]));
const byLv = {}; words.forEach(r => { (byLv[r[ix('level')]] = byLv[r[ix('level')]] || []).push(r[ix('hanzi')]); });
const out = {}; const seen = new Set();
for (const r of shuffle(words)) {
  const w = r[ix('hanzi')], lv = r[ix('level')]; if (seen.has(w)) continue;
  const ex = (EX[w] || []).map(e => e[0]).filter(s => s.split(w).length === 2 && s.length >= w.length + 6 && s.length <= 30);
  if (!ex.length) continue;
  const s = ex[0];
  const pool = shuffle((byLv[lv] || []).filter(x => x !== w && x.length === w.length && !s.includes(x) && !x.includes(w) && !w.includes(x)));
  if (pool.length < 3) continue;
  (out[lv] = out[lv] || []).push([s.replace(w, '＿＿'), w, shuffle([w, ...pool.slice(0, 3)])]);
  seen.add(w);
}
// HSK 4–5 uchun misol gaplar kam — "pinyin → ieroglif" savollari bilan to'ldiriladi (4-element: 'p')
for (const lv of [4, 5]) {
  for (const r of shuffle(words.filter(x => x[ix('level')] === lv && x[ix('hanzi')].length >= 2))) {
    if ((out[lv] = out[lv] || []).length >= 30) break;
    const w = r[ix('hanzi')]; if (seen.has(w)) continue;
    const pool = shuffle(byLv[lv].filter(x => x !== w && x.length === w.length && x[0] !== w[0]));
    if (pool.length < 3) continue;
    out[lv].push([r[ix('pinyin')], w, shuffle([w, ...pool.slice(0, 3)]), 'p']); seen.add(w);
  }
}
Object.keys(out).forEach(k => { out[k] = out[k].slice(0, 45); });
fs.writeFileSync(__dirname + '/../ariza/test-bank.js', '/* Daraja testi savollari — tools/gen-ariza-test.js yaratadi, qo\'lda tahrirlamang */\nwindow.ARIZA_TEST=' + JSON.stringify(out) + ';\n');
console.log(Object.entries(out).map(([k, v]) => k + ':' + v.length).join(' '));
