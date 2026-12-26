// 📄 Tayyor vazifalar (varaq/gen.js): har dars va hikoya uchun topshiriqlar to'g'ri tuzilishi, bir xil havola — bir xil varaq
const path = require('path'), assert = require('assert'), ROOT = path.join(__dirname, '../..');
globalThis.window = {};
for (const f of ['hsk-xotira/js/data.js', 'hsk-xotira/js/examples.js', 'hsk-xotira/js/reading.js', 'laoshi/bank-dialogs.js', 'varaq/h4.js']) require(path.join(ROOT, f));
const V = require(path.join(ROOT, 'varaq/gen.js')); let n = 0;
function check(secs, at) {
  assert(secs.length, 'bo\'sh: ' + at);
  for (const s of secs) { n++; assert(s.uz && s.zh && s.items.length, at + s.id);
    for (const i of s.items) {
      if (s.type === 'pick' || s.type === 'quiz') { assert(i.opts.length >= 2 && new Set(i.opts).size === i.opts.length && i.opts[i.ans], at + s.id); }
      if (s.type === 'gap' && i.ans) { assert.equal(i.pre + i.ans + i.post, i.say, at); assert(s.box.includes(i.ans)); }
      if (s.type === 'match') assert(s.opts[i.ans], at + s.id);
      if (s.type === 'build') { assert.equal(V.plain(i.ans).split('').sort().join(''), i.toks.join('').split('').sort().join(''), at + i.ans); assert.notEqual(i.toks.join(''), V.plain(i.ans), at); }
      if (s.type === 'hanzi' || s.type === 'trans') assert(i.ans, at);
    }
    if (s.type === 'order') assert.deepEqual(s.items.map(i => i.ans).sort((a, b) => a - b), s.items.map((_, i) => i + 1), at);
    if (s.type === 'gap') assert.equal(new Set(s.box).size, s.items.filter(i => i.ans).length, at);
  }
}
for (const L of V.levels()) for (const l of V.lessons(L)) for (const seed of [1, 2, 3]) { const at = `HSK${L}/${l}#${seed} `, a = V.build({ L, n: l, seed }); check(a, at); assert.deepEqual(a, V.build({ L, n: l, seed })); if (L <= 3 && l <= 15 || L === 4 && l <= 20) assert(['a', 'b', 'c'].every(k => a.some(s => s.skill === k)), at); }
for (const s of V.stories()) for (const seed of [1, 2]) check(V.build({ r: s.id, seed }), s.id + ' ');
assert.notDeepEqual(V.build({ L: 1, n: 3, seed: 1 }), V.build({ L: 1, n: 3, seed: 2 }));
console.log('PASS ready worksheets: ' + n + ' sections, answers, stable links');
