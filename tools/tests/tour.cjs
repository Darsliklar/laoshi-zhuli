// ❓ Yo'riqnoma (shared/tour.js, shared/tour-data.js): matnlar to'liqligi, manzillar va sahifalarga ulanganligi
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '../..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const w = {}; new Function('window', read('shared/tour-data.js'))(w);
const T = w.LZ_TOUR, src = {};
const four = (a, at) => { assert(Array.isArray(a) && a.length === 4 && a.every(x => typeof x === 'string' && x.trim()), 'til yetishmaydi: ' + at); };
for (const [k, p] of Object.entries(T)) {
  four(p.t, k); four(p.d, k); assert(p.s.length, 'bo\'sh: ' + k);
  const f = p.u.split(/[?#]/)[0], file = f.endsWith('/') ? f + 'index.html' : f;
  assert(fs.existsSync(path.join(ROOT, file)), 'sahifa yo\'q: ' + p.u);
  assert(/shared\/tour\.js\?v=/.test(src[file] ??= read(file)), 'tour.js ulanmagan: ' + file);
  if (p.more) assert(fs.existsSync(path.join(ROOT, p.more)), p.more);
  for (const [sel, t, d, a] of p.s) {
    four(t, k + ' ' + sel); four(d, k + ' ' + sel); assert(a === undefined || a === 'a');
    const out = sel.replace(/"[^"]*"/g, ''); for (const [o, c] of ['[]', '()']) assert.equal(out.split(o).length, out.split(c).length, 'selektor: ' + sel);
    assert.equal(sel.split('"').length % 2, 1, 'selektor: ' + sel);
    // #id sahifa papkasidagi yoki shared kodda bo'lishi kerak
    const dir = file.split('/')[0], code = src['dir:' + dir] ??= [dir, dir + '/js', 'shared', ...(dir === 'kabinet' ? ['hisobot'] : [])].filter(d => fs.existsSync(path.join(ROOT, d))).flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(x => /\.(js|html)$/.test(x) && !/^tour/.test(x)).map(x => read(d + '/' + x))).join('\n');
    for (const m of sel.matchAll(/#([A-Za-z][\w-]*)(?![^\[]*\])/g)) assert([`"${m[1]}"`, `'${m[1]}'`].some(x => code.includes(x)), 'id topilmadi: #' + m[1] + ' (' + k + ')');
  }
}
console.log('PASS page guide: 4 languages, selectors, page links');
