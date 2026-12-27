// 🔊 shared/ovoz.js: manbalar tartibi, uzun matnni bo'lish, to'xtatish (soxta ovoz bilan)
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '../../shared/ovoz.js'), 'utf8');
function mk({ voices = [], fail = [], online = true, mute = false } = {}) {
  const log = [], w = {}, S = { getVoices: () => voices, addEventListener() {}, cancel() { log.push('cancel'); }, resume() {}, speak(u) { log.push('v:' + (u.voice ? u.voice.name : '-') + ':' + u.text); if (mute) return; setTimeout(() => { if (fail.includes(u.voice && u.voice.name)) return u.onerror(); u.onstart(); setTimeout(u.onend, 2); }, 1); } };
  class Audio { pause() {} play() { const h = new URL(this.src).host; log.push('n:' + h); setTimeout(() => { if (fail.includes(h)) return this.onerror && this.onerror(); this.onplaying && this.onplaying(); setTimeout(() => this.onended && this.onended(), 2); }, 1); return Promise.resolve(); } }
  Object.assign(w, { speechSynthesis: S, SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } } });
  const c = vm.createContext({ window: w, speechSynthesis: S, SpeechSynthesisUtterance: w.SpeechSynthesisUtterance, Audio, navigator: { onLine: online }, setTimeout: (f, t) => setTimeout(f, Math.min(t, t >= 2000 ? 60 : t)), clearTimeout, URL, Promise, Date });
  vm.runInContext(src, c); return { O: w.LZ_OVOZ, log };
}
const G = { name: 'Google 普通话（中国大陆）', lang: 'zh-CN' }, HK = { name: 'Google 粤語（香港）', lang: 'zh-HK' }, TW = { name: 'Google 國語（臺灣）', lang: 'zh-TW' }, T = { name: 'Tingting', lang: 'zh-CN' };
(async () => {
  let x = mk({ voices: [T, HK, TW, G] }); assert.equal(await x.O.say('你好'), true); assert.equal(x.O.last, 'chrome'); assert(x.log.includes('v:' + G.name + ':你好')); assert(!x.log.some(l => l.startsWith('n:')));
  x = mk({ voices: [T, HK] }); await x.O.say('你好'); assert.equal(x.O.last, 'google', 'Chrome Google ovozi bo\'lmasa — Google onlayn');
  x = mk({ voices: [G], fail: [G.name] }); await x.O.say('你好'); assert.equal(x.O.last, 'google'); await x.O.say('再见'); assert.equal(x.log.filter(l => l.startsWith('v:')).length, 1, 'ishlamagan manba darrov qayta sinalmaydi');
  x = mk({ voices: [T], fail: ['translate.google.com'] }); await x.O.say('你好'); assert.equal(x.O.last, 'google2');
  x = mk({ voices: [T], fail: ['translate.google.com', 'translate.googleapis.com'] }); await x.O.say('你好'); assert.equal(x.O.last, 'youdao');
  x = mk({ voices: [HK, T, G], online: false }); await x.O.say('你好'); assert.equal(x.O.last, 'own'); assert(x.log.some(l => l.startsWith('v:Tingting')));
  x = mk({ voices: [G], mute: true }); await x.O.say('你好'); assert.equal(x.O.last, 'google', 'jim qolgan ovoz kutib o\'tirilmaydi');
  const long = '今天天气很好，我们一起去公园散步吧。'.repeat(12); x = mk({ voices: [G] }); const L = x.O.cut(long); assert.equal(L.join(''), long); assert(L.every(p => p.length <= 60) && L.length > 3); assert.equal((x.O.cut('好'.repeat(150))).join('').length, 150); assert.equal(x.O.cut('。。').length, 0);
  await x.O.say(long); assert.equal(x.log.filter(l => l.startsWith('v:')).length, L.length);
  x = mk({ voices: [G] }); const p = x.O.say(long); await new Promise(r => setTimeout(r, 6)); x.O.stop(); assert.equal(await p, false); const n = x.log.length; await new Promise(r => setTimeout(r, 40)); assert.equal(x.log.length, n, 'to\'xtatilgach davom etmaydi');
  assert.equal(await x.O.say(''), false);
  console.log('PASS ovoz: Google 普通话 birinchi, zaxira manbalar, bo\'lish, to\'xtatish');
})().catch(e => { console.error(e); process.exit(1); });
