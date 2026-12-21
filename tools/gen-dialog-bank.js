// Darslik dialoglari bankini yaratadi: chinese-content-manager/data/series/dialogs.json → laoshi/bank-dialogs.js
// Ishlatish: node tools/gen-dialog-bank.js ../chinese-content-manager/data/series/dialogs.json
const fs = require('fs'), path = require('path');
const src = process.argv[2];
if (!src) { console.error('dialogs.json yo\'lini bering'); process.exit(1); }
const posts = JSON.parse(fs.readFileSync(src, 'utf8')).posts || [];
const out = posts.filter(p => p.type === 'dialog' && Array.isArray(p.lines) && p.lines.length).map(p => ({
  id: p.id, level: +p.hsk_level, lesson: +p.lesson, text: +p.text_number, title: p.lesson_title, ctx: p.context_uz || '',
  lines: p.lines.map(l => [l.speaker_uz || l.speaker || '', l.zh || '', l.pinyin || '', l.uz || '']),
}));
const file = path.join(__dirname, '..', 'laoshi', 'bank-dialogs.js');
fs.writeFileSync(file, `/* Darslik dialoglari (新HSK教程 1–3) — chinese-content-manager/data/series/dialogs.json dan, tools/gen-dialog-bank.js yaratadi. lines: [so'zlovchi, gap, pinyin, o'zbekcha] */\nwindow.HSK_DLG=${JSON.stringify(out)};\n`);
console.log(`${out.length} ta dialog → ${file}`);
