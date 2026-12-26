// 📱 Telefon pult: kalit almashish, raqam, begona va takroriy xabarlar rad etilishi; sahifalarga ulanganligi
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '../..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const w = { crypto: globalThis.crypto, WebSocket: function () {} }; new Function('window', 'crypto', read('shared/pult-net.js'))(w, globalThis.crypto);
(async () => {
  const N = w.PultNet, room = N.rnd(9), pc = await N.newKey(), ph = await N.newKey(), bad = await N.newKey();
  assert.equal((await N.fp(pc.pub)).length, 22); assert.equal(room.length, 12); assert(!JSON.parse(JSON.stringify(pc)).pub.includes('='));
  const a = await N.pair(pc.jwk, ph.pub, room), b = await N.pair(ph.jwk, pc.pub, room), c = await N.pair(bad.jwk, pc.pub, room);
  assert.equal(a.num, b.num); assert(a.num >= 100 && a.num < 1000);
  const m = await b.seal('p', { c: 'next' }); assert.deepEqual(await a.open('p', m), { c: 'next' });
  assert.equal(await a.open('p', m), null, 'takroriy xabar'); assert.equal(await b.open('h', m), null, 'yo\'nalish');
  assert.equal(await a.open('p', await c.seal('p', { c: 'black' })), null, 'begona kalit');
  const m2 = await b.seal('p', { c: 1 }), m3 = await b.seal('p', { c: 2 }); assert(await a.open('p', m3)); assert.equal(await a.open('p', m2), null, 'eski xabar');
  assert.equal(await (await N.pair(pc.jwk, ph.pub, 'boshqa')).open('p', await b.seal('p', { c: 3 })), null, 'boshqa xona');
  for (const d of ['ppt', 'doska', 'asboblar', 'takror']) assert(/shared\/pult\.js\?v=/.test(read(d + '/index.html')), d);
  for (const f of ['ppt/index.html', 'doska/att-qr.js', 'asboblar/tools.js', 'takror/index.html']) assert(read(f).includes('window.LZ_PULT_A'), f);
  // Telefonda har bir amalning nomi 4 tilda bo'lishi kerak
  const src = read('pult/phone.js'); for (const f of ['ppt/index.html', 'doska/att-qr.js', 'asboblar/tools.js', 'takror/index.html']) for (const g of read(f).matchAll(/acts:\s*(?:function \(\) \{ return )?\[([^\]]+)\]/g)) for (const k of g[1].match(/\w+/g)) assert(new RegExp('\\b' + k + ": \\[('[^']+',? ?){4}\\]").test(src), 'nomi yo\'q: ' + k);
  console.log('PASS phone remote: pairing number, foreign/replayed messages, page adapters');
})().catch(e => { console.error(e); process.exit(1); });
