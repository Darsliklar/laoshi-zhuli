// ppt/dialogs/hsk4a.json + hsk4b.json (o'zbekcha tarjimasi bilan) → varaq/h4.js: «Tayyor vazifalar» uchun HSK 4 dialog va matnlari
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), out = [];
for (const f of ['hsk4a', 'hsk4b']) for (const L of JSON.parse(fs.readFileSync(path.join(R, 'ppt/dialogs', f + '.json'))))
  for (const T of L.texts) out.push({ id: 'h4-' + L.lesson + '-' + T.text_number, level: 4, lesson: +L.lesson, text: T.text_number, title: T.lines[0].speaker === '课文' ? T.context : L.title, lines: T.lines.map(l => [l.speaker === '课文' ? '' : l.speaker, l.text, l.pinyin, l.uz]) });
fs.writeFileSync(path.join(R, 'varaq/h4.js'), '/* tools/gen-varaq-h4.js yaratadi */\n(window.HSK_DLG = window.HSK_DLG || []).push(...' + JSON.stringify(out) + ');\n'); console.log(out.length);
