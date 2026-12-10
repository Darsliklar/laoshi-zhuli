// HSK 1–2 so'zlari va misol gaplarini O'zbekcha Xotira uchun teskari yo'nalishga tayyorlaydi (xitoycha → o'zbekcha).
// Chiqish: uz/hsk.js va uz/hsk-audio.json (audio yasatish uchun). Ishga tushirish: node tools/gen-uz-hsk.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
global.window = {};
require(path.join(R, 'hsk-xotira/js/data.js')); require(path.join(R, 'hsk-xotira/js/examples.js'));
const B = window.HSK_BASE, EX = window.HSK_EX;
const rows = B.rows.map((r) => { const o = {}; B.fields.forEach((k, i) => (o[k] = r[i])); return o; }).filter((o) => o.level <= 2 && o.type === 'w');
const GRAM = /qo'shimcha|yuklama|hisob so'zi|ko'rsatkich|bog'lovchi|ko'makchi/i;
const W = [], S = [], seenUz = new Set(), seenS = new Set();
for (const o of rows) {
  const full = String(o.uz || '').trim();
  const main = full.split(/[;(]/)[0].replace(/\s+/g, ' ').trim();
  if (!main || /^-/.test(main) || GRAM.test(full) || main.length > 40) continue;
  const les = (o.lessons || [])[0] || 0;
  W.push([o.id, o.hanzi, o.pinyin, main, full === main ? 0 : full, o.level, les]);
  for (const e of (EX[o.hanzi] || []).slice(0, 1)) {
    const uz = String(e[2] || '').trim(), n = uz.split(/\s+/).length;
    if (!e[0] || seenS.has(e[0]) || uz.length > 70 || n < 2 || n > 9 || /[()]/.test(uz)) continue;
    seenS.add(e[0]); S.push([S.length + 1, e[0], e[1] || '', uz, o.level, les]);
  }
}
fs.writeFileSync(path.join(R, 'uz/hsk.js'), '/* HSK 1–2 so\'zlari va gaplari — xitoycha → o\'zbekcha (tools/gen-uz-hsk.js) */\nwindow.UZ_HSK = ' + JSON.stringify({ w: W, s: S }) + ';\n');
const items = W.map((x) => ({ turi: 'soz', uz: x[3], zh: x[1], tts: x[3], fayl: 'w-' + x[0] + '.mp3' }))
  .concat(S.map((x) => ({ turi: 'gap', uz: x[3], zh: x[1], tts: x[3], fayl: 's-' + x[0] + '.mp3' })));
fs.writeFileSync('/home/claude/out/uzbek-hsk-sozlar.json', JSON.stringify({ guruh: "O'zbek tili — HSK 1–2 so'zlari (teskari)", soni: { soz: W.length, gap: S.length },
  izoh: "Faqat o'zbekcha matn (tts) ovozlanadi. Audio faylni 'fayl' nomi bilan saqlang; ayol va erkak ovozini alohida papkalarda (audio_ayol, audio_erkak) yuboring.", items }, null, 1));
console.log('so\'z', W.length, 'gap', S.length, 'L1', W.filter((x) => x[5] === 1).length, 'L2', W.filter((x) => x[5] === 2).length);
