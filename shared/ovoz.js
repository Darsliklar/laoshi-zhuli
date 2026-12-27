/* 🔊 Xitoycha ovoz — bitta tartib hamma sahifada: Chrome'dagi «Google 普通话（中国大陆）» → Google onlayn (ikki manzil) → Youdao → qurilma ovozi.
   LZ_OVOZ.say(matn, {rate, pitch}) → Promise<bo'ldimi>, LZ_OVOZ.stop(), LZ_OVOZ.google() — Chrome ovozi (bo'lsa). */
(function () {
  'use strict';
  var S = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? speechSynthesis : null, tok = 0, el = null, rest = {}, live = null;
  var Q = encodeURIComponent, NET = {
    google: function (t) { return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=1&q=' + Q(t); },
    google2: function (t) { return 'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=' + Q(t); },
    youdao: function (t) { return 'https://dict.youdao.com/dictvoice?le=zh&audio=' + Q(t); } };
  function all() { return S ? S.getVoices() || [] : []; }
  function google() { return all().find(function (v) { return /google/i.test(v.name) && /^(zh|cmn)[-_](CN|Hans)/i.test(v.lang); }) || null; }
  function own() { var L = all().filter(function (v) { return /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang); }); return L.find(function (v) { return /Tingting|Xiaoxiao/i.test(v.name); }) || L.find(function (v) { return /CN|Hans/i.test(v.lang); }) || L[0] || null; }
  if (S) { all(); try { S.addEventListener('voiceschanged', all); } catch (e) {} }
  // Chrome'ning Google ovozi uzun gapni 15 soniyada uzib qo'yadi — matn tinish belgilaridan bo'linadi
  function cut(s) {
    var out = [], c = '';
    String(s || '').trim().split(/(?<=[。！？!?；;，,、\n])/).forEach(function (p) {
      if (c && (c + p).length > 45) { out.push(c); c = ''; } c += p;
      while (c.length > 60) { out.push(c.slice(0, 60)); c = c.slice(60); }
    });
    if (c.trim()) out.push(c);
    return out.filter(function (x) { return /[\p{L}\p{N}]/u.test(x); });
  }
  function voice(t, v, o, wait) {
    return new Promise(function (ok, bad) {
      if (!S) return bad();
      var u = new SpeechSynthesisUtterance(t), on = false, done = false, tm, fin = function (y) { if (done) return; done = true; clearTimeout(tm); if (live === fin) live = null; y ? ok() : bad(); };
      live = fin; if (v) u.voice = v; u.lang = v ? v.lang : 'zh-CN'; u.rate = o.rate; u.pitch = o.pitch;
      u.onstart = function () { on = true; clearTimeout(tm); tm = setTimeout(function () { S.cancel(); fin(true); }, 6000 + t.length * 900 / o.rate); };
      u.onend = function () { fin(true); }; u.onerror = function () { fin(on); };
      tm = setTimeout(function () { if (!on) { S.cancel(); fin(false); } }, wait);
      try { S.speak(u); if (S.paused) S.resume(); } catch (e) { fin(false); }
    });
  }
  function net(url, o) {
    return new Promise(function (ok, bad) {
      el = el || new Audio(); var a = el, on = false, done = false, tm, fin = function (y) { if (done) return; done = true; clearTimeout(tm); a.onplaying = a.onended = a.onerror = null; if (live === fin) live = null; y ? ok() : bad(); };
      live = fin; a.preload = 'auto'; try { a.preservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
      a.onplaying = function () { on = true; clearTimeout(tm); tm = setTimeout(function () { fin(true); }, 40000); };
      a.onended = function () { fin(true); }; a.onerror = function () { fin(on); };
      tm = setTimeout(function () { a.pause(); fin(false); }, 5000);
      a.src = url; a.defaultPlaybackRate = a.playbackRate = o.rate; var p = a.play(); if (p && p.catch) p.catch(function () { fin(false); });
    });
  }
  function stop() { tok++; if (el) { try { el.pause(); } catch (e) {} } if (S) { try { S.cancel(); } catch (e) {} } if (live) { var f = live; live = null; f(true); } }
  async function say(text, opt) {
    stop(); var my = tok, o = { rate: Math.max(.4, Math.min(1.6, (opt && opt.rate) || 1)), pitch: (opt && opt.pitch) || 1 }, L = cut(text);
    if (!L.length) return false;
    for (var i = 0; i < L.length; i++) {
      var ok = false, on = navigator.onLine !== false, g = google(), W = [];
      if (on && g) W.push('chrome'); if (on) W.push('google', 'google2', 'youdao'); W.push('own');
      for (var k = 0; k < W.length && !ok; k++) {
        var w = W[k]; if (rest[w] > Date.now()) continue;
        try { await (w === 'chrome' ? voice(L[i], g, o, 2500) : w === 'own' ? voice(L[i], own(), o, 4000) : net(NET[w](L[i]), o)); ok = true; LZ_OVOZ.last = w; }
        catch (e) { if (my !== tok) return false; if (w !== 'own') rest[w] = Date.now() + 30000; }   // javob bermagan manba 30 soniya chetlab o'tiladi
        if (my !== tok) return false;
      }
      if (!ok) return false;
    }
    return true;
  }
  var LZ_OVOZ = window.LZ_OVOZ = { say: say, stop: stop, google: google, last: null, cut: cut };
})();
