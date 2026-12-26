// HSK 4 so'zlarini 新HSK教程 4 (上 1–10, 下 11–20) darsliklariga aynan moslaydi.
// Kirish: tools/hsk4-textbook-words.json — [[dars, qism, so'z, pinyin, turkum, o'zbekcha, inglizcha]]  (darslik fayllaridan, dars_01…20.json)
// Chiqish: hsk-xotira/js/data.js (4-daraja), hsk-xotira/js/parts.js (4.1–4.20), tools/lesson-words.json, tools/hsk4-textbook-parts.json, /tmp/hsk4.sql
// Mavjud qatorlar id sini saqlaydi — o'quvchilar natijasi (learned, mistakes) yo'qolmaydi. Darslikda yo'q so'zlar 21+ to'plamlarga o'tadi (50 tadan).
const fs = require('fs'), path = require('path'); const R = path.join(__dirname, '..');
global.window = {};
const DF = R + '/hsk-xotira/js/data.js', PF = R + '/hsk-xotira/js/parts.js';
const dsrc = fs.readFileSync(DF, 'utf8'), psrc = fs.readFileSync(PF, 'utf8'); eval(dsrc); eval(psrc);
const B = window.HSK_BASE, P = window.HSK_PARTS;
const T = JSON.parse(fs.readFileSync(R + '/tools/hsk4-textbook-words.json', 'utf8'));
const np = (s) => String(s).toLowerCase().replace(/[\s'’\-]/g, ''), flat = (s) => np(s).normalize('NFD').replace(/[\u0300-\u0304\u0306-\u0307\u0309-\u036f]/g, '');
const old4 = B.rows.filter((r) => r[5] === 4), rest = B.rows.filter((r) => r[5] !== 4); old4.forEach((r) => { r[2] = r[2].split('/')[0]; });   // «shú/shóu» → «shú»
let nid = Math.max(...B.rows.map((r) => r[0]));
const used = new Set(), out = new Map(), miss = [];
for (const [les, , hz, py, , uz, en] of T) {
  const key = hz + '|' + np(py); let r = out.get(key);
  if (r) { if (!r[6].includes(les)) r[6].push(les); if (!r[3].includes(uz)) r[3] += '; ' + uz; continue; }
  const o = old4.find((x) => x[1] === hz && !used.has(x[0]) && np(x[2]) === np(py)) || old4.find((x) => x[1] === hz && !used.has(x[0]) && flat(x[2]) === flat(py) && !T.some((t) => t[2] === hz && np(t[3]) === np(x[2])));
  const alt = rest.find((x) => x[1] === hz && np(x[2]) === np(py));
  const eng = en || (o && o[4]) || (alt && alt[4]) || '';
  if (!eng) miss.push(hz + ' — ' + uz);
  if (o) used.add(o[0]);
  r = [o ? o[0] : ++nid, hz, py, uz, eng, 4, [les], 'w']; out.set(key, r);
}
const extra = old4.filter((r) => !used.has(r[0]) && ![...out.values()].some((x) => x[1] === r[1] && np(x[2]) === np(r[2])));
const lost = old4.filter((r) => !used.has(r[0]) && !extra.includes(r));
extra.sort((a, b) => np(a[2]).normalize('NFD').localeCompare(np(b[2]).normalize('NFD')) || a[0] - b[0]);
extra.forEach((r, i) => { r[6] = [21 + Math.floor(i / 50)]; });
const rows4 = [...out.values(), ...extra];
console.log('darslik', out.size, 'yangi qator', [...out.values()].filter((r) => !old4.some((o) => o[0] === r[0])).length, "qo'shimcha", extra.length, "yo'qolgan", lost.length, 'jami 4:', rows4.length);
if (miss.length) { console.log('INGLIZCHA YO\'Q', miss.length + '\n' + miss.join('\n')); process.exit(1); }
if (process.argv[2] !== '--write') process.exit(0);
const order = B.rows.filter((r) => r[5] < 4).concat(rows4, B.rows.filter((r) => r[5] > 4));
B.version = '2026.12.26-1';
fs.writeFileSync(DF, dsrc.slice(0, dsrc.indexOf('window.HSK_BASE=')) + 'window.HSK_BASE={version:' + JSON.stringify(B.version) + ',fields:' + JSON.stringify(B.fields) + ',rows:' + JSON.stringify(order) + '};\n');
const tp = {};
for (let l = 1; l <= 20; l++) { const a = [[], [], [], []]; T.filter((t) => t[0] === l).forEach((t) => { if (!a.some((q) => q.includes(t[2]))) a[t[1] - 1].push(t[2]); }); if (a.some((q) => !q.length)) throw new Error('bo\'sh qism ' + l); tp[l] = a; P['4.' + l] = a; }
fs.writeFileSync(PF, psrc.slice(0, psrc.indexOf('window.HSK_PARTS=')) + 'window.HSK_PARTS=' + JSON.stringify(P) + ';\n');
fs.writeFileSync(R + '/tools/hsk4-textbook-parts.json', JSON.stringify(tp) + '\n');
const words = []; T.forEach((t) => { if (!words.some((w) => w[1] === t[0] && w[2] === t[2])) words.push([4, t[0], t[2], t[3], t[5]]); });
extra.forEach((r) => words.push([4, r[6][0], r[1], r[2], r[3]]));
const LW = R + '/tools/lesson-words.json', lw = JSON.parse(fs.readFileSync(LW, 'utf8')); const i4 = lw.findIndex((x) => x[0] === 4), kept = lw.filter((x) => x[0] !== 4); kept.splice(i4, 0, ...words); fs.writeFileSync(LW, JSON.stringify(kept) + '\n');
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const parts = []; for (const l in tp) { let o = 0; tp[l].forEach((a, i) => a.forEach((h) => parts.push(`(4,${l},${i + 1},${q(h)},${++o},${i + 1})`))); }
fs.writeFileSync('/tmp/hsk4.sql', `create table if not exists public.hsk_lesson_words_bak_20261226 as select * from public.hsk_lesson_words where level = 4;
create table if not exists public.hsk_lesson_parts_bak_20261226 as select * from public.hsk_lesson_parts where level = 4;
alter table public.hsk_lesson_words_bak_20261226 enable row level security; alter table public.hsk_lesson_parts_bak_20261226 enable row level security;
delete from public.hsk_lesson_words where level = 4; delete from public.hsk_lesson_parts where level = 4;
insert into public.hsk_lesson_words(level, lesson, hanzi, pinyin, uz) values\n${words.map((w) => `(4,${w[1]},${q(w[2])},${q(w[3])},${q(w[4])})`).join(',\n')};
insert into public.hsk_lesson_parts(level, lesson, part, hanzi, ord, orig_part) values\n${parts.join(',\n')};\n`);
console.log('yozildi:', words.length, "so'z", parts.length, 'qism qatori');
