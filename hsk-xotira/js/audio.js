/* Talaffuz: Chrome'dagi «Google 普通话（中国大陆）», Google (onlayn), Youdao (onlayn) va brauzerning o'z ovozlari (Web Speech API).
   Tanlov «Google» bo'lsa: Chrome Google ovozi → Google onlayn (ikki manzil) → qurilma ovozi.
   "Avto" rejimi: internet bo'lsa Google → Youdao → brauzer; internet bo'lmasa keshdagi
   Google ovozi (ilova serverda ochilgan bo'lsa) → brauzer ovozi. */
(function () {
  const SOURCES = {
    google: { name: 'Google (onlayn)', url: (t) => 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=1&q=' + encodeURIComponent(t) },
    google2: { name: 'Google (onlayn)', url: (t) => 'https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=' + encodeURIComponent(t) },
    youdao: { name: 'Youdao (onlayn)', url: (t) => 'https://dict.youdao.com/dictvoice?le=zh&audio=' + encodeURIComponent(t) }
  };
  let current = null, getSettings = () => ({}), voices = [], token = 0;
  const hasTTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function loadVoices() {
    if (!hasTTS) return [];
    voices = speechSynthesis.getVoices() || [];
    return voices;
  }
  if (hasTTS) {
    loadVoices();
    try { speechSynthesis.addEventListener('voiceschanged', () => { loadVoices(); document.dispatchEvent(new Event('hsk-voices')); }); } catch (e) {}
  }
  const isZh = (v) => /^(zh|cmn)/i.test(v.lang) || /chinese|mandarin|中文|普通话|國語|国语/i.test(v.name);

  const googleVoice = () => (hasTTS ? (voices.length ? voices : loadVoices()).find((v) => /google/i.test(v.name) && /^(zh|cmn)[-_](CN|Hans)/i.test(v.lang)) : null);

  function clean(text) {
    return String(text || '').replace(/……|…|\.\.\./g, '，').replace(/[()（）]/g, ' ').trim();
  }
  function stop() {
    token++;
    if (current) { try { current.pause(); current.src = ''; } catch (e) {} current = null; }
    if (hasTTS) { try { speechSynthesis.cancel(); } catch (e) {} }
  }

  function playUrl(url, rate, my) {
    return new Promise((resolve, reject) => {
      const a = new Audio();
      a.preload = 'auto';
      try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
      let done = false;
      const finish = (ok, err) => { if (done) return; done = true; clearTimeout(timer); ok ? resolve() : reject(err || new Error('audio')); };
      const timer = setTimeout(() => finish(false, new Error('timeout')), 6000);
      a.addEventListener('playing', () => finish(true));
      a.addEventListener('error', () => finish(false, new Error('network')));
      a.src = url;
      if (my !== token) return finish(false, new Error('cancelled'));
      current = a;
      a.playbackRate = Math.max(0.5, Math.min(1.5, rate || 1));
      const p = a.play();
      if (p && p.catch) p.catch((e) => finish(false, e));
    });
  }

  function speakBrowser(text, rate, voiceURI, strict) {
    return new Promise((resolve, reject) => {
      if (!hasTTS) return reject(new Error('Brauzerda nutq sintezi yo\'q'));
      if (!voices.length) loadVoices();
      const u = new SpeechSynthesisUtterance(text);
      let v = voiceURI && voices.find((x) => x.voiceURI === voiceURI);
      if (!v) v = voices.find((x) => /^zh[-_]CN/i.test(x.lang)) || voices.find(isZh);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'zh-CN';
      u.rate = Math.max(0.5, Math.min(1.5, rate || 1));
      let started = false;
      u.onstart = () => { started = true; resolve(); };
      u.onerror = (e) => { if (!started) reject(new Error(e.error || 'tts')); };
      try { speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { return reject(e); }
      // Ba'zi brauzerlar onstart bermaydi — gapirayotgan bo'lsa muvaffaqiyat deb hisoblaymiz
      setTimeout(() => { if (!started) { if (speechSynthesis.speaking && !strict) resolve(); else { if (strict) speechSynthesis.cancel(); reject(new Error('tts-timeout')); } } }, 2500);
    });
  }

  function chainFor(src) {
    const swActive = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    const online = navigator.onLine !== false;
    if (src === 'browser') return ['browser'];
    const gv = online && googleVoice() ? ['chrome'] : [];
    if (src === 'google') return online || swActive ? [...gv, 'google', 'google2', 'browser'] : ['browser'];
    if (src === 'youdao') return online || swActive ? [src, 'browser'] : ['browser'];
    // auto
    if (online) return [...gv, 'google', 'google2', 'youdao', 'browser'];
    return swActive ? ['google', 'browser'] : ['browser'];
  }

  const Audio_ = {
    sources: SOURCES,
    hasTTS,
    setSettingsGetter(fn) { getSettings = fn; },
    voices(all) { loadVoices(); return all ? voices.slice() : voices.filter(isZh); },
    stop,
    /* Joriy ovoz tugashini kutish (ketma-ket o'qish uchun) */
    waitEnd(max) {
      return new Promise((res) => {
        const t0 = Date.now();
        const chk = () => { const busy = (current && !current.paused && !current.ended) || (hasTTS && speechSynthesis.speaking); if (!busy || Date.now() - t0 > (max || 20000)) res(); else setTimeout(chk, 200); };
        setTimeout(chk, 300);
      });
    },
    lastUsed: null,
    async speak(text, opts) {
      const s = Object.assign({}, getSettings(), opts || {});
      if (s.muted && !(opts && opts.force)) return null;
      const t = clean(text);
      if (!t) return null;
      stop();
      const my = token;
      const chain = chainFor(s.audioSource || 'auto');
      for (const src of chain) {
        if (my !== token) return null;
        try {
          if (src === 'chrome') { await speakBrowser(t, s.rate, googleVoice().voiceURI, true); Audio_.lastUsed = 'google'; return 'google'; }
          if (src === 'browser') await speakBrowser(t, s.rate, s.voiceURI);
          else await playUrl(SOURCES[src].url(t), s.rate, my);
          Audio_.lastUsed = src === 'google2' ? 'google' : src;
          return Audio_.lastUsed;
        } catch (e) {
          if (e && e.message === 'cancelled') return null;
        }
      }
      Audio_.lastUsed = null;
      return null;
    },
    urlFor(text, src) { return SOURCES[src || 'google'].url(clean(text)); },
    /* Ovozlarni oldindan keshlash (faqat ilova http(s) orqali ochilib, Service Worker ishlayotganda) */
    async prefetch(texts, src, onProgress, signal) {
      let done = 0, failed = 0;
      const queue = texts.slice();
      const worker = async () => {
        while (queue.length) {
          if (signal && signal.aborted) return;
          const t = queue.shift();
          try { await fetch(Audio_.urlFor(t, src), { mode: 'no-cors', referrerPolicy: 'no-referrer' }); }
          catch (e) { failed++; }
          done++;
          onProgress && onProgress(done, texts.length, failed);
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      return { done, failed };
    }
  };
  window.HSKAudio = Audio_;
})();
