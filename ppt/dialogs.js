/* ============================================================================
   Make Easy PPT — 💬 Dialoglar rejimi (HSK 1–3 darslik dialoglari + o'z JSON fayllaringiz)

   Ma'lumot:
     • ppt/dialogs/index.json  — tayyor to'plamlar ro'yxati: [{ "id", "title", "file" }]
     • ppt/dialogs/hsk1.json … — har bir to'plam (format pastda)
     • O'qituvchi "＋ JSON qo'shish" tugmasi bilan o'z faylini yuklaydi — u brauzerda saqlanadi.
   Yangi tayyor to'plam qo'shish: faylni ppt/dialogs/ ga qo'ying va index.json ga bitta qator yozing.

   JSON format (namuna: ppt/dialogs/namuna.json):
     [ { "lesson": 1, "title": "你好！",
         "texts": [ { "text_number": 1, "context": "在教室里…",
                      "lines": [ { "speaker": "王老师", "text": "你好！",
                                   "pinyin": "Nǐ hǎo!"  (ixtiyoriy — bo'lmasa o'zi yasaladi),
                                   "uz": "Salom!"       (ixtiyoriy tarjima) } ] } ] } ]

   Ovoz: brauzerning xitoycha ovozi (Web Speech API). Har bir so'zlovchiga alohida ovoz/ohang beriladi.
   ============================================================================ */
(function () {
  'use strict';

  var BASE = new URL('dialogs/', document.currentScript ? document.currentScript.src : location.href).href;
  var LS_STATE = 'ds:dlg-state', LS_CUSTOM = 'ds:dlg-custom';
  var COLORS = ['#2F5750', '#A5332B', '#AD8A4F', '#3D6B8E', '#7A3FD1', '#00865A', '#C2185B', '#5D4037'];
  var PITCH = [1, 0.82, 1.18, 0.92, 1.28, 0.75, 1.1, 1.0];

  var sources = [];        // [{id,title,file|data,custom}]
  var cache = {};          // id -> data
  var st = { src: 'hsk1', li: 0, ti: 0, py: true, uz: true, rate: 0.9, voice: '', me: '' };
  var data = null, playing = false, playIdx = -1, playToken = 0;
  var zhVoices = [];

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast("Brauzerda saqlab bo'lmadi"); } }
  function toast(m) { var t = $('#toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600); }
  /* 📲 O'quvchilarga yuborish: Telegram guruh chatiga (yoki ulangan o'quvchilarga shaxsan) — talaba sahifasi ../dialog/ */
  function sendDialog() {
    var src = (sources.filter(function (x) { return x.id === st.src; })[0]) || {};
    if (src.custom) return toast("Bu to'plam faqat sizning brauzeringizda. O'quvchilar ko'rishi uchun uni saytga qo'shish kerak (ppt/dialogs/).");
    if (!window.CI || !CI.sbRpc) return toast("Kirish tizimi yuklanmadi — sahifani yangilang");
    var L = data && data[st.li]; if (!L) return;
    var T = L.texts[st.ti] || L.texts[0];
    var url = 'https://darsliklar.github.io/laoshi-zhuli/dialog/?s=' + encodeURIComponent(src.id) + '&l=' + (L.lesson || st.li + 1) + '&t=' + (st.ti + 1);
    var title = (src.title || '') + ' · ' + L.lesson + '-dars «' + L.title + '» · 课文' + (T.text_number || st.ti + 1);
    if (!document.getElementById('dlSendCss')) { var cs = document.createElement('style'); cs.id = 'dlSendCss'; cs.textContent = '.dl-send-ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}.dl-send{background:var(--paper,#fbf8f2);color:inherit;border-radius:18px;padding:18px;max-width:520px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.3)}.dl-send h3{margin:0 0 6px}.dl-muted{color:#7a7f7c;font-size:13px}.dl-g{display:block;padding:8px 10px;border:1px solid rgba(0,0,0,.1);border-radius:12px;margin:6px 0;cursor:pointer}.dl-g.off{opacity:.5}'; document.head.appendChild(cs); }
    var ov = document.createElement('div'); ov.className = 'dl-send-ov';
    ov.innerHTML = '<div class="dl-send"><h3>📲 O\'quvchilarga yuborish</h3><p class="dl-muted">' + esc(title) + '</p><div id="dsG">Yuklanmoqda…</div>' +
      '<p class="dl-muted" style="font-size:12px">O\'quvchi sahifasida faqat matn, pinyin va ovoz bor; nusxa olish yopiq. Faqat Telegram botga ulanganlar ochadi.</p>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button class="btn" data-x>Bekor</button><button class="btn" data-copy>🔗 Havola</button><button class="btn pri" data-go disabled>📲 Yuborish</button></div></div>';
    document.body.appendChild(ov);
    var close = function () { ov.remove(); };
    ov.querySelector('[data-x]').onclick = close; ov.onclick = function (e) { if (e.target === ov) close(); };
    ov.querySelector('[data-copy]').onclick = function () { try { navigator.clipboard.writeText(url); toast('🔗 Havola nusxalandi'); } catch (e) { prompt('Havola:', url); } };
    CI.sbRpc('t_dialog_targets', {}).then(function (G) {
      var box = ov.querySelector('#dsG');
      if (!G || !G.length) { box.textContent = "Guruh topilmadi"; return; }
      box.innerHTML = G.map(function (g) { var ok = g.chat || g.stu > 0; return '<label class="dl-g' + (ok ? '' : ' off') + '"><input type="checkbox" value="' + esc(g.code) + '"' + (ok ? '' : ' disabled') + '> <b>' + esc(g.name) + '</b> <span class="dl-muted">' + (g.chat ? '· guruh chati' : g.stu ? '· ' + g.stu + ' o\'quvchiga shaxsan' : '· Telegram ulanmagan') + '</span></label>'; }).join('');
      var go = ov.querySelector('[data-go]');
      box.onchange = function () { go.disabled = !box.querySelector('input:checked'); };
      go.onclick = function () {
        var codes = [].map.call(box.querySelectorAll('input:checked'), function (x) { return x.value; }); if (!codes.length) return;
        go.disabled = true; go.textContent = '⏳';
        CI.sbRpc('t_dialog_send', { p_codes: codes, p_title: title, p_url: url }).then(function (r) { toast('📲 Yuborildi: ' + (r && r.sent || 0) + ' ta xabar navbatga qo\'yildi'); close(); })
          .catch(function (e) { toast(e.message); go.disabled = false; go.textContent = '📲 Yuborish'; });
      };
    }).catch(function (e) { ov.querySelector('#dsG').textContent = '⚠ ' + e.message; });
  }
  function pinyinOf(text) {
    try { if (window.pinyinPro && window.pinyinPro.pinyin) return window.pinyinPro.pinyin(text, { toneType: 'symbol', nonZh: 'consecutive' }).replace(/\s+([，。！？、；：…”’）,.!?;:])/g, '$1').replace(/([“‘（])\s+/g, '$1')
        .replace(/[，、]/g, ',').replace(/。/g, '.').replace(/！/g, '!').replace(/？/g, '?').replace(/[；]/g, ';').replace(/[：]/g, ':'); } catch (e) {}
    return '';
  }

  /* ---------------- validation ---------------- */
  function normalize(raw) {
    var arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.lessons) ? raw.lessons : null);
    if (!arr || !arr.length) throw new Error("Fayl bo'sh yoki ro'yxat ([ ... ]) emas");
    return arr.map(function (L, i) {
      var texts = Array.isArray(L.texts) ? L.texts : (Array.isArray(L.lines) ? [{ text_number: 1, context: L.context, lines: L.lines }] : null);
      if (!texts) throw new Error((i + 1) + "-darsda \"texts\" yo'q");
      return {
        lesson: L.lesson != null ? L.lesson : i + 1, title: String(L.title || ''), title_uz: String(L.title_uz || ''),
        texts: texts.map(function (T, j) {
          if (!Array.isArray(T.lines) || !T.lines.length) throw new Error((i + 1) + '-dars, ' + (j + 1) + "-matnda \"lines\" yo'q");
          return {
            text_number: T.text_number != null ? T.text_number : j + 1, context: String(T.context || ''), context_pinyin: String(T.context_pinyin || ''), context_uz: String(T.context_uz || ''),
            lines: T.lines.map(function (l) {
              if (!l || !l.text) throw new Error((i + 1) + "-darsda bo'sh gap bor");
              return { speaker: String(l.speaker || ''), text: String(l.text), pinyin: l.pinyin ? String(l.pinyin) : '', uz: l.uz ? String(l.uz) : '' };
            })
          };
        })
      };
    });
  }

  /* ---------------- sources ---------------- */
  async function loadSources() {
    var list = [];
    try { list = await (await fetch(BASE + 'index.json', { cache: 'no-cache' })).json(); } catch (e) {}
    sources = (list || []).map(function (s) { return { id: s.id, title: s.title, file: s.file }; });
    load(LS_CUSTOM, []).forEach(function (c) { sources.push({ id: c.id, title: c.title, custom: true }); cache[c.id] = c.data; });
  }
  async function getData(id) {
    if (cache[id]) return cache[id];
    var s = sources.filter(function (x) { return x.id === id; })[0];
    if (!s) return null;
    var d = normalize(await (await fetch(BASE + s.file, { cache: 'no-cache' })).json());
    cache[id] = d; return d;
  }

  /* ---------------- TTS ---------------- */
  function refreshVoices() {
    if (!('speechSynthesis' in window)) return;
    var all = speechSynthesis.getVoices();
    zhVoices = all.filter(function (v) { return /^zh[-_]?(CN|Hans)?$/i.test(v.lang) || /^zh-CN/i.test(v.lang); });
    if (!zhVoices.length) zhVoices = all.filter(function (v) { return /^zh/i.test(v.lang) && !/HK|yue/i.test(v.lang); });
    // Rollar uchun turli, sifatli ovozlar oldinda (ayol/erkak almashib); hazil ovozlari (Bubbles va h.k.) oxirida
    var ORDER = ['Tingting', 'Eddy', 'Flo', 'Reed', 'Sandy', 'Rocko', 'Shelley', 'Xiaoxiao', 'Yunxi', 'Xiaoyi', 'Yunyang', 'Huihui', 'Kangkang', 'Yaoyao', 'Google', 'Lili', 'Grandpa', 'Grandma'];
    function rank(v) { for (var i = 0; i < ORDER.length; i++) if (v.name.indexOf(ORDER[i]) >= 0) return i; return 50; }
    zhVoices.sort(function (a, b) { return rank(a) - rank(b); });
  }
  function speakersOf(T) { var s = []; T.lines.forEach(function (l) { if (s.indexOf(l.speaker) < 0) s.push(l.speaker); }); return s; }
  function voiceFor(speaker, T) {
    var i = Math.max(0, speakersOf(T).indexOf(speaker));
    if (st.voice) { var v = zhVoices.filter(function (x) { return x.name === st.voice; })[0]; if (v) return { v: v, p: PITCH[i % PITCH.length] }; }
    // ovozlar yetarli bo'lsa — har rolga o'z ovozi (tabiiy ohangda); yetmasa — ohang bilan farqlaymiz
    if (zhVoices.length > i) return { v: zhVoices[i], p: 1 };
    return { v: zhVoices.length ? zhVoices[i % zhVoices.length] : null, p: PITCH[i % PITCH.length] };
  }
  function say(text, speaker, T, onend) {
    text = text.replace(/[（(][^）)]*[）)]/g, '');
    if (!st.voice || !('speechSynthesis' in window)) {   // standart: hamma rol Google 普通话, ohang balandligi bilan farqlanadi
      LZ_OVOZ.say(text, { rate: st.rate, pitch: PITCH[Math.max(0, speakersOf(T).indexOf(speaker)) % PITCH.length] }).then(function () { onend && onend(); });
      return;
    }
    LZ_OVOZ.stop();
    var u = new SpeechSynthesisUtterance(text);
    var vp = voiceFor(speaker, T);
    u.lang = 'zh-CN'; if (vp.v) u.voice = vp.v; u.pitch = vp.p; u.rate = st.rate;
    var done = false; var fin = function () { if (done) return; done = true; onend && onend(); };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
  }
  function stop() {
    playToken++; playing = false; playIdx = -1;
    LZ_OVOZ.stop();
    mark(); setPlayBtn();
  }
  function playFrom(i) {
    var T = curText(); if (!T) return;
    stop(); playing = true; var tok = playToken; setPlayBtn();
    (function step(k) {
      if (tok !== playToken) return;
      if (k >= T.lines.length) { stop(); return; }
      playIdx = k; mark();
      var l = T.lines[k];
      if (st.me && l.speaker === st.me) {
        // "Rollarda o'qish": bu gapni o'quvchi o'qiydi — ovoz chiqmaydi, gap uzunligiga qarab kutadi
        var ms = Math.max(1800, l.text.length * 420 / st.rate);
        setTimeout(function () { step(k + 1); }, ms);
      } else {
        say(l.text, l.speaker, T, function () { setTimeout(function () { step(k + 1); }, 350); });
      }
    })(i || 0);
  }

  /* ---------------- render ---------------- */
  function curText() { return data && data[st.li] ? data[st.li].texts[st.ti] : null; }
  function mark() {
    document.querySelectorAll('#dlgLines .dl-line').forEach(function (el, i) { el.classList.toggle('now', i === playIdx); });
    var now = $('#dlgLines .dl-line.now'); if (now && now.scrollIntoView) now.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function setPlayBtn() { var b = $('#dlgPlay'); if (b) b.innerHTML = playing ? '⏹ To\'xtatish' : '▶ Hammasini o\'qish'; }

  function renderSelectors() {
    $('#dlgSrc').innerHTML = sources.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === st.src ? ' selected' : '') + '>' + esc(s.title) + (s.custom ? ' ★' : '') + '</option>'; }).join('');
    $('#dlgDel').hidden = !(sources.filter(function (s) { return s.id === st.src; })[0] || {}).custom;
    $('#dlgLesson').innerHTML = (data || []).map(function (L, i) { return '<option value="' + i + '"' + (i === st.li ? ' selected' : '') + '>' + esc(L.lesson) + '. ' + esc(L.title) + '</option>'; }).join('');
    var L = data && data[st.li];
    $('#dlgTexts').innerHTML = L ? L.texts.map(function (T, i) { return '<button type="button" data-t="' + i + '" class="' + (i === st.ti ? 'on' : '') + '">课文' + esc(T.text_number) + '</button>'; }).join('') : '';
  }

  function render() {
    stop();
    renderSelectors();
    var L = data && data[st.li], T = curText(), box = $('#dlgStage');
    if (!T) { box.innerHTML = '<div class="dl-empty">Dialog topilmadi.</div>'; return; }
    var sp = speakersOf(T);
    $('#dlgMe').innerHTML = '<option value="">🎭 Rollarda o\'qish: o\'chiq</option>' + sp.map(function (s) { return '<option value="' + esc(s) + '"' + (s === st.me ? ' selected' : '') + '>' + esc(s) + ' — o\'quvchi o\'qiydi</option>'; }).join('');
    if (st.me && sp.indexOf(st.me) < 0) st.me = '';
    var hasUz = T.lines.some(function (l) { return l.uz; });
    box.innerHTML =
      '<div class="dl-head"><span class="dl-seal">' + esc((sources.filter(function (s) { return s.id === st.src; })[0] || {}).title || '') + '</span>' +
      '<span class="dl-pos">' + esc(L.lesson) + '-dars · 课文' + esc(T.text_number) + '</span></div>' +
      '<h2 class="dl-title">第' + esc(L.lesson) + '课 · ' + esc(L.title) + '</h2>' + (st.uz && L.title_uz ? '<div class="dl-tuz notr">' + esc(L.title_uz) + '</div>' : '') +
      (T.context ? '<div class="dl-ctx">' + esc(T.context) + (st.py ? '<div class="dl-ctx-py">' + esc(T.context_pinyin || pinyinOf(T.context)) + '</div>' : '') + (st.uz && T.context_uz ? '<div class="dl-ctx-py notr">' + esc(T.context_uz) + '</div>' : '') + '</div>' : '') +
      '<div id="dlgLines">' + T.lines.map(function (l, i) {
        var c = COLORS[Math.max(0, sp.indexOf(l.speaker)) % COLORS.length];
        var py = l.pinyin || pinyinOf(l.text);
        return '<div class="dl-line' + (sp.indexOf(l.speaker) % 2 ? ' alt' : '') + (st.me && l.speaker === st.me ? ' mine' : '') + '" data-i="' + i + '">' +
          '<span class="dl-who" style="background:' + c + '">' + esc(l.speaker || '—') + '</span>' +
          '<div class="dl-bubble" style="border-color:' + c + '">' +
            '<div class="dl-zh">' + esc(l.text) + '</div>' +
            (st.py && py ? '<div class="dl-py">' + esc(py) + '</div>' : '') +
            (st.uz && l.uz ? '<div class="dl-uz notr">' + esc(l.uz) + '</div>' : '') +
          '</div>' +
          '<button type="button" class="dl-say" data-say="' + i + '" title="Shu gapni o\'qish">▶</button>' +
        '</div>';
      }).join('') + '</div>';
    $('#dlgUzWrap').hidden = !hasUz;
    save(LS_STATE, st);
  }

  async function selectSource(id, keepPos) {
    st.src = id; if (!keepPos) { st.li = 0; st.ti = 0; }
    try { data = await getData(id); } catch (e) { data = null; toast('Faylni ochib bo\'lmadi: ' + e.message); }
    if (!data && sources.length && id !== sources[0].id) return selectSource(sources[0].id);
    if (data) { st.li = Math.min(st.li, data.length - 1); st.ti = Math.min(st.ti, data[st.li].texts.length - 1); }
    render();
  }
  function step(d) {
    if (!data) return;
    var L = data[st.li];
    if (d > 0) { if (st.ti < L.texts.length - 1) st.ti++; else if (st.li < data.length - 1) { st.li++; st.ti = 0; } else return; }
    else { if (st.ti > 0) st.ti--; else if (st.li > 0) { st.li--; st.ti = data[st.li].texts.length - 1; } else return; }
    render();
    var s = $('#dlgStage'); s.classList.remove('slide-fade'); void s.offsetWidth; s.classList.add('slide-fade');
  }

  /* ---------------- import ---------------- */
  function importFile(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = normalize(JSON.parse(r.result));
        var title = file.name.replace(/\.json$/i, '').replace(/[-_]+/g, ' ').trim() || 'Mening dialoglarim';
        var id = 'c' + Date.now();
        var list = load(LS_CUSTOM, []); list.push({ id: id, title: title, data: d }); save(LS_CUSTOM, list);
        sources.push({ id: id, title: title, custom: true }); cache[id] = d;
        selectSource(id);
        toast('✓ "' + title + '" qo\'shildi: ' + d.length + ' ta dars, ' + d.reduce(function (n, L) { return n + L.texts.length; }, 0) + ' ta matn');
      } catch (e) { alertBox('JSON faylda xato: ' + e.message + "\n\nNamuna faylga qarang (⬇ Namuna)."); }
    };
    r.readAsText(file, 'utf-8');
  }
  function alertBox(m) { toast(m.split('\n')[0]); console.warn(m); }
  function deleteCustom() {
    var s = sources.filter(function (x) { return x.id === st.src; })[0]; if (!s || !s.custom) return;
    if (!confirm('"' + s.title + '" to\'plamini o\'chirasizmi?')) return;
    save(LS_CUSTOM, load(LS_CUSTOM, []).filter(function (c) { return c.id !== s.id; }));
    sources = sources.filter(function (x) { return x.id !== s.id; }); delete cache[s.id];
    selectSource(sources[0] ? sources[0].id : '');
  }

  /* ---------------- mode switch ---------------- */
  var inited = false;
  async function setMode(m) {
    var app = $('#app');
    app.classList.toggle('dlg-mode', m === 'dlg');
    document.querySelectorAll('#modeTabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === m); });
    try { localStorage.setItem('ds:mode', m); } catch (e) {}
    if (m === 'dlg' && !inited) {
      inited = true;
      await loadSources();
      await selectSource(sources.some(function (s) { return s.id === st.src; }) ? st.src : (sources[0] && sources[0].id), true);
    }
    if (m !== 'dlg') stop();
  }

  function build() {
    var saved = load(LS_STATE, null); if (saved) for (var k in saved) st[k] = saved[k];
    var css = document.createElement('style');
    css.textContent =
      '#modeTabs{display:flex;gap:4px;padding:3px;border-radius:12px;background:var(--paper-sunk);border:1px solid var(--line)}' +
      '#modeTabs button{border:0;background:none;color:var(--ink-soft);font:600 13px Inter,sans-serif;padding:7px 12px;border-radius:9px;cursor:pointer}' +
      '#modeTabs button.on{background:var(--paper-raised);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.12)}' +
      '#dlgApp{display:none}' +
      '#app.dlg-mode #dlgApp{display:block}' +
      '#app.dlg-mode .stage,#app.dlg-mode .rail,#app.dlg-mode .about-link,#app.dlg-mode .topbar-actions .word-only{display:none!important}' +
      '.dl-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}' +
      '.dl-bar select,.dl-bar .btn{height:36px;border-radius:10px;border:1px solid var(--line);background:var(--paper-raised);color:var(--ink);font:500 13.5px Inter,sans-serif;padding:0 10px;cursor:pointer}' +
      '.dl-bar select{max-width:100%}.dl-bar .grow{flex:1;min-width:180px}' +
      '.dl-bar .btn.pri{background:var(--jade);color:var(--paper-raised);border-color:var(--jade)}' +
      '.dl-bar label{font-size:13px;color:var(--ink-soft);display:inline-flex;align-items:center;gap:5px}' +
      '#dlgTexts{display:flex;gap:6px;flex-wrap:wrap}#dlgTexts button{height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--paper-raised);color:var(--ink);font:600 13px "Noto Serif SC",serif;cursor:pointer}' +
      '#dlgTexts button.on{background:var(--seal);border-color:var(--seal);color:#fff}' +
      '.dl-wrap{display:flex;align-items:center;gap:8px}.dl-wrap .nav-arrow{flex:none}' +
      '#dlgStage{flex:1;min-width:0;background:var(--paper-raised);border:1px solid var(--line);border-radius:18px;box-shadow:var(--shadow);padding:22px 22px 26px;position:relative}' +
      '.dl-head{display:flex;justify-content:space-between;color:var(--ink-faint);font-size:12.5px;margin-bottom:6px}' +
      '.dl-seal{background:var(--seal);color:#fff;border-radius:6px;padding:3px 8px;font-weight:600}' +
      '.dl-title{font-family:"Noto Serif SC",serif;font-size:30px;margin:6px 0 10px;color:var(--ink)}' +
      '.dl-ctx{background:var(--jade-tint);color:var(--ink);border-radius:12px;padding:10px 14px;font-family:"Noto Serif SC",serif;font-size:16px;margin-bottom:16px}' +
      '.dl-ctx-py{font-family:Inter,sans-serif;font-size:12.5px;color:var(--ink-soft);margin-top:3px}' +
      '.dl-line{display:flex;align-items:flex-start;gap:10px;margin:12px 0;transition:opacity .2s}' +
      '.dl-who{flex:none;color:#fff;font:600 13px "Noto Serif SC",serif;border-radius:999px;padding:6px 11px;margin-top:6px;white-space:nowrap}' +
      '.dl-bubble{flex:1;min-width:0;background:var(--paper);border:1px solid var(--line);border-left:4px solid;border-radius:14px;padding:10px 14px;cursor:pointer;transition:transform .15s,box-shadow .15s}' +
      '.dl-bubble:hover{box-shadow:0 4px 14px rgba(0,0,0,.08)}' +
      '.dl-zh{font-family:"Noto Serif SC",serif;font-size:22px;line-height:1.5;color:var(--ink)}' +
      '.dl-py{font-size:14px;color:var(--jade);margin-top:2px}.dl-uz{font-size:14px;color:var(--ink-soft);margin-top:4px}.dl-tuz{font-size:clamp(15px,1.4vw,24px);color:var(--ink-soft);margin:-8px 0 14px}' +
      '.dl-say{flex:none;width:34px;height:34px;margin-top:6px;border-radius:50%;border:0;background:var(--jade);color:#fff;cursor:pointer;font-size:13px}' +
      '.dl-line.now .dl-bubble{transform:scale(1.015);box-shadow:0 6px 22px rgba(0,0,0,.14);background:var(--paper-raised)}' +
      '.dl-line.now .dl-zh{color:var(--seal)}' +
      '.dl-line.mine .dl-bubble{background:repeating-linear-gradient(135deg,var(--paper),var(--paper) 8px,var(--paper-sunk) 8px,var(--paper-sunk) 16px)}' +
      '.dl-empty{padding:50px;text-align:center;color:var(--ink-faint)}' +
      '#dlgApp:fullscreen{background:var(--paper);padding:24px 4vw;overflow:auto}' +
      '#dlgApp:fullscreen .dl-zh{font-size:34px}#dlgApp:fullscreen .dl-py{font-size:19px}#dlgApp:fullscreen .dl-title{font-size:42px}' +
      '#dlgApp:fullscreen .dl-ctx{font-size:20px}#dlgApp:fullscreen .dl-who{font-size:17px}' +
      '@media (min-width:1000px){#app.dlg-mode{max-width:min(1500px,96vw)}' +
      '#app.dlg-mode .dl-bar select,#app.dlg-mode .dl-bar .btn{height:clamp(36px,2.6vw,44px);font-size:clamp(13.5px,1vw,16px)}' +
      '#app.dlg-mode .dl-bar label{font-size:clamp(13px,1vw,16px)}#app.dlg-mode #dlgTexts button{height:clamp(32px,2.4vw,40px);font-size:clamp(13px,1vw,17px);padding:0 16px}' +
      '#app.dlg-mode #dlgStage{padding:clamp(22px,2.2vw,40px) clamp(22px,3vw,56px)}' +
      '#app.dlg-mode .dl-head{font-size:clamp(12.5px,.95vw,16px)}#app.dlg-mode .dl-title{font-size:clamp(30px,2.8vw,52px)}' +
      '#app.dlg-mode .dl-ctx{font-size:clamp(16px,1.35vw,24px);padding:clamp(10px,1vw,18px) clamp(14px,1.4vw,24px)}#app.dlg-mode .dl-ctx-py{font-size:clamp(12.5px,1vw,17px)}' +
      '#app.dlg-mode .dl-line{margin:clamp(12px,1.1vw,20px) 0;gap:clamp(10px,1vw,18px)}' +
      '#app.dlg-mode .dl-who{font-size:clamp(13px,1.1vw,19px);padding:clamp(6px,.5vw,9px) clamp(11px,1vw,16px)}' +
      '#app.dlg-mode .dl-bubble{padding:clamp(10px,1vw,18px) clamp(14px,1.4vw,24px)}' +
      '#app.dlg-mode .dl-zh{font-size:clamp(22px,2.2vw,40px)}#app.dlg-mode .dl-py,#app.dlg-mode .dl-uz{font-size:clamp(14px,1.25vw,22px)}' +
      '#app.dlg-mode .dl-say{width:clamp(34px,2.8vw,48px);height:clamp(34px,2.8vw,48px);font-size:clamp(13px,1vw,18px)}' +
      '#app.dlg-mode .dl-help{font-size:clamp(12.5px,.9vw,15px)}}' +
      '#dlgApp:fullscreen .dl-zh{font-size:clamp(30px,2.8vw,54px)}#dlgApp:fullscreen .dl-py,#dlgApp:fullscreen .dl-uz{font-size:clamp(18px,1.5vw,28px)}' +
      '.dl-help{font-size:12.5px;color:var(--ink-faint);margin-top:10px;line-height:1.5}' +
      '@media (max-width:560px){.dl-wrap .nav-arrow{display:none}.dl-zh{font-size:19px}#dlgStage{padding:16px}}' +
      '@media print{#modeTabs,.dl-bar,.dl-say,.dl-help{display:none!important}}';
    document.head.appendChild(css);

    // topbar: rejim tugmalari; so'z rejimiga oid tugmalar dialog rejimida yashiriladi
    var brand = $('.topbar .brand');
    var tabs = document.createElement('div'); tabs.id = 'modeTabs';
    tabs.innerHTML = '<button type="button" data-mode="words" class="on">汉 So\'zlar</button><button type="button" data-mode="dlg">💬 Dialoglar</button>';
    brand.insertAdjacentElement('afterend', tabs);
    ['#lessonBtn', '#searchBtn', '#bulkBtn', '#exportBtn', '#presentBtn', '#printBtn'].forEach(function (s) { var b = $(s); if (b) b.classList.add('word-only'); });
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.dataset.mode); });

    var box = document.createElement('section'); box.id = 'dlgApp';
    box.innerHTML =
      '<div class="dl-bar">' +
        '<select id="dlgSrc" title="To\'plam"></select>' +
        '<select id="dlgLesson" class="grow" title="Dars"></select>' +
        '<button type="button" class="btn" id="dlgImport" title="O\'z JSON faylingizni qo\'shing">＋ JSON</button>' +
        '<a class="btn" id="dlgSample" href="' + BASE + 'namuna.json" download="dialog-namuna.json" style="display:inline-flex;align-items:center;text-decoration:none" title="JSON namunasi">⬇ Namuna</a>' +
        '<button type="button" class="btn pri" id="dlgSend" title="O\'quvchilarga Telegram orqali yuborish">📲 O\'quvchilarga</button>' +
        '<button type="button" class="btn" id="dlgDel" hidden title="Shu to\'plamni o\'chirish">🗑</button>' +
        '<input type="file" id="dlgFile" accept=".json,application/json" hidden>' +
      '</div>' +
      '<div class="dl-bar"><div id="dlgTexts"></div></div>' +
      '<div class="dl-bar">' +
        '<button type="button" class="btn pri" id="dlgPlay">▶ Hammasini o\'qish</button>' +
        '<select id="dlgMe" class="grow" title="Rollarda o\'qish: tanlangan rol ovozsiz qoladi"></select>' +
        '<label>Tezlik <input type="range" id="dlgRate" min="0.5" max="1.3" step="0.1"> <span id="dlgRateL"></span></label>' +
        '<label><input type="checkbox" id="dlgPy"> pinyin</label>' +
        '<label id="dlgUzWrap"><input type="checkbox" id="dlgUz"> o\'zbekcha</label>' +
        '<select id="dlgVoice" title="Ovoz"></select>' +
        '<button type="button" class="btn" id="dlgFull" title="Katta ekran (F)">⛶</button>' +
      '</div>' +
      '<div class="dl-wrap"><button class="nav-arrow" id="dlgPrev" title="Oldingi matn (←)">‹</button><section id="dlgStage"></section><button class="nav-arrow" id="dlgNext" title="Keyingi matn (→)">›</button></div>' +
      '<div class="dl-help">Gapni bosing — o\'qiladi. ← → — oldingi/keyingi matn, Probel — hammasini o\'qish/to\'xtatish, F — katta ekran. ' +
      '"Rollarda o\'qish"da tanlangan rol ovozsiz qoladi — o\'sha gaplarni o\'quvchi o\'qiydi. O\'z dialoglaringizni qo\'shish: ⬇ Namuna faylidagidek JSON tayyorlang va ＋ JSON bilan yuklang.</div>';
    $('.topbar').insertAdjacentElement('afterend', box);

    $('#dlgPy').checked = st.py; $('#dlgUz').checked = st.uz; $('#dlgRate').value = st.rate; $('#dlgRateL').textContent = st.rate.toFixed(1) + 'x';
    $('#dlgSrc').onchange = function () { selectSource(this.value); };
    $('#dlgLesson').onchange = function () { st.li = +this.value; st.ti = 0; render(); };
    $('#dlgTexts').onclick = function (e) { var b = e.target.closest('button'); if (b) { st.ti = +b.dataset.t; render(); } };
    $('#dlgPrev').onclick = function () { step(-1); }; $('#dlgNext').onclick = function () { step(1); };
    $('#dlgPlay').onclick = function () { playing ? stop() : playFrom(0); };
    $('#dlgMe').onchange = function () { st.me = this.value; render(); };
    $('#dlgPy').onchange = function () { st.py = this.checked; render(); };
    $('#dlgUz').onchange = function () { st.uz = this.checked; render(); };
    $('#dlgRate').oninput = function () { st.rate = parseFloat(this.value); $('#dlgRateL').textContent = st.rate.toFixed(1) + 'x'; save(LS_STATE, st); };
    $('#dlgVoice').onchange = function () { st.voice = this.value; save(LS_STATE, st); };
    $('#dlgImport').onclick = function () { $('#dlgFile').click(); };
    $('#dlgSend').onclick = sendDialog;
    $('#dlgFile').onchange = function () { if (this.files[0]) importFile(this.files[0]); this.value = ''; };
    $('#dlgDel').onclick = deleteCustom;
    $('#dlgFull').onclick = function () {
      var el = $('#dlgApp');
      if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
    };
    $('#dlgStage').onclick = function (e) {
      var b = e.target.closest('[data-say]'), bub = e.target.closest('.dl-bubble');
      var i = b ? +b.dataset.say : (bub ? +bub.parentNode.dataset.i : -1);
      if (i < 0) return;
      var T = curText(), l = T.lines[i];
      stop(); playIdx = i; mark(); say(l.text, l.speaker, T, function () { playIdx = -1; mark(); });
    };

    function fillVoices() {
      refreshVoices();
      $('#dlgVoice').innerHTML = '<option value="">Ovoz: Google 普通话</option><option value="*"' + (st.voice === '*' ? ' selected' : '') + '>Har rolga boshqa ovoz</option>' +
        zhVoices.filter(function (v) { return !/^Google .*普通话/.test(v.name); }).map(function (v) { return '<option value="' + esc(v.name) + '"' + (v.name === st.voice ? ' selected' : '') + '>' + esc(v.name) + '</option>'; }).join('');
    }
    fillVoices(); if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = fillVoices;

    addEventListener('keydown', function (e) {
      if (!$('#app').classList.contains('dlg-mode')) return;
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); step(-1); }
      else if (e.key === ' ') { e.preventDefault(); playing ? stop() : playFrom(0); }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); $('#dlgFull').click(); }
    }, true);

    // pinyin kutubxonasi (CDN) keyinroq yuklansa — dialogni bir marta qayta chizamiz
    var waited = 0, pyTimer = setInterval(function () {
      waited += 500;
      if (window.pinyinPro && window.pinyinPro.pinyin) { clearInterval(pyTimer); if (inited && !playing && $('#app').classList.contains('dlg-mode')) render(); }
      else if (waited > 20000) clearInterval(pyTimer);
    }, 500);

    var m = 'words'; try { m = localStorage.getItem('ds:mode') || 'words'; } catch (e) {}
    if (m === 'dlg') setMode('dlg');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
