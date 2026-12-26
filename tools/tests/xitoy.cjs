// 🏮 Qamariy sana, bayramlar va kun hikmatlari (shared/xitoy.js)
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const w = { matchMedia: () => ({}) }, el = { appendChild() {}, insertAdjacentHTML() {} };
const c = { window: w, location: { search: '' }, localStorage: { getItem: () => null }, document: { createElement: () => ({}), head: el, body: el, addEventListener() {} }, Date, Math, console };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../shared/xitoy.js'), 'utf8'), c);
const X = w.LZ_CN._, L = s => { const l = X.lunar(X.dn(s)); return [l.y, l.m, l.leap, l.d].join('/'); };
for (const [s, r] of [['2026-12-26', '2026/11/false/18'], ['2027-02-05', '2026/12/false/29'], ['2027-02-06', '2027/1/false/1'], ['2027-02-20', '2027/1/false/15'], ['2027-09-15', '2027/8/false/15'], ['2028-06-23', '2028/5/true/1'], ['2028-07-22', '2028/6/false/1'], ['2034-01-20', '2033/12/false/1']]) assert.equal(L(s), r, s);
const day = (id, y) => new Date(X.F.find(f => f[0] === id)[1](y) * 864e5).toISOString().slice(0, 10);
for (const [id, y, r] of [['chunjie', 2027, '2027-02-06'], ['duanwu', 2027, '2027-06-09'], ['duanwu', 2028, '2028-05-28'], ['zhongqiu', 2028, '2028-10-03'], ['qingming', 2027, '2027-04-05'], ['dongzhi', 2026, '2026-12-22']]) assert.equal(day(id, y), r, id);
assert.equal(X.gz(2026), '丙午'); assert.equal(X.gz(2027), '丁未'); assert.equal(X.dName(20), '二十'); assert.equal(X.dName(18), '十八'); assert.equal(X.dName(29), '廿九');
X.Q.forEach(q => { assert.equal(q.length, 6, q[0]); q.forEach(x => assert(x && x.trim(), q[0])); const han = (q[0].match(/[\u4e00-\u9fff]/g) || []).length, py = q[1].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[bpmfdtnlgkhjqxrzcsyw]*h?[aeiou]+(?:ng(?![aeiou])|n(?![aeiou])|r(?![aeiou]))?/g).length; if (han !== py) console.log('  bo‘g‘in farqi:', q[0], han, py); });
assert.equal(new Set(X.Q.map(q => q[0])).size, X.Q.length);
console.log('PASS Chinese layer: lunar dates, festivals, ' + X.Q.length + ' sayings');
