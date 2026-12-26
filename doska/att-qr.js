/* TeachBoard → Laoshi Zhuli tugmalari (doskaning chap pastki burchagi):
     ✓ Davomat  (Alt+D) — davomat doska ichida ochiladi, oxirgi guruh uchun QR darhol tayyorlanadi
     🎲 Tanlov va taymer (Alt+T) — tasodifiy o'quvchi g'ildiragi, taymer, guruhlarga bo'lish, tasodifiy tartib
     🎞 Make Easy PPT (Alt+P) — so'z slaydlari. Bu oyna YOPILMAYDI, faqat yashiriladi va doska ochilgach fonda
        oldindan yuklab qo'yiladi: doska ↔ slayd o'rtasida o'tish bir zumda, ikkalasining holati ham o'zgarmaydi.
   Oyna doska ustida ochiladi; yopilganda doska o'z holatida qoladi. To'liq ekranda ham ishlaydi. */
(function () {
  'use strict';
  if (window.LZ_ATT_QR) return; window.LZ_ATT_QR = true;
  var lang = ''; try { lang = localStorage.getItem('ci.lang') || ''; } catch (e) {}
  var TX = {
    uz: { att: 'Davomat', attT: 'Davomat QR (Alt+D)', tl: 'Tanlov va taymer', tlT: "Tasodifiy o'quvchi, taymer, guruhlarga bo'lish (Alt+T)", back: 'Doskaga qaytish', ppt: 'Slaydlar', pptT: "Make Easy PPT — so'z slaydlari (Alt+P)" },
    ru: { att: 'Посещаемость', attT: 'QR посещаемости (Alt+D)', tl: 'Выбор и таймер', tlT: 'Колесо, таймер, команды (Alt+T)', back: 'Вернуться к доске', ppt: 'Слайды', pptT: 'Make Easy PPT — слайды слов (Alt+P)' },
    en: { att: 'Attendance', attT: 'Attendance QR (Alt+D)', tl: 'Picker & timer', tlT: 'Wheel, timer, teams (Alt+T)', back: 'Back to the board', ppt: 'Slides', pptT: 'Make Easy PPT — word slides (Alt+P)' },
    zh: { att: '考勤', attT: '考勤二维码 (Alt+D)', tl: '点名与计时', tlT: '转盘、计时器、分组 (Alt+T)', back: '返回白板', ppt: '幻灯片', pptT: 'Make Easy PPT — 词语幻灯片 (Alt+P)' }
  }[lang] || { att: 'Davomat', attT: 'Davomat QR (Alt+D)', tl: 'Tanlov va taymer', tlT: "Tasodifiy o'quvchi, taymer, guruhlarga bo'lish (Alt+T)", back: 'Doskaga qaytish', ppt: 'Slaydlar', pptT: "Make Easy PPT — so'z slaydlari (Alt+P)" };
  // Mac'da Alt tugmasi yo'q — u "⌥ Option" deb ataladi (ishlashi bir xil: ⌥+P, ⌥+D, ⌥+T)
  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (MAC) for (var k in TX) if (typeof TX[k] === 'string') TX[k] = TX[k].replace(/Alt\+/g, '⌥ Option+');
  var BASE = (document.currentScript && document.currentScript.src) || location.href;
  var SRC = { att: new URL('../davomat/?embed=1&qr=1', BASE).href, tl: new URL('../asboblar/?embed=1', BASE).href };
  var css =
    '.lz-fab{position:fixed;left:12px;z-index:9998;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 10px;' +
    'border-radius:999px;color:#fff;font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:0;cursor:pointer;transition:transform .15s}' +
    '.lz-fab:hover{transform:translateY(-1px)}.lz-fab b{font-size:16px}' +
    '#lz-att{bottom:calc(58px + env(safe-area-inset-bottom,0px));background:#00865A;box-shadow:0 4px 14px rgba(0,80,50,.3)}' +
    '#lz-tl{bottom:calc(104px + env(safe-area-inset-bottom,0px));background:#7A3FD1;box-shadow:0 4px 14px rgba(70,20,140,.3)}' +
    '#lz-ppt{bottom:calc(150px + env(safe-area-inset-bottom,0px));background:#2F5750;box-shadow:0 4px 14px rgba(20,60,50,.3)}' +
    /* Slayd oynasi: doim DOM'da turadi (iframe qayta yuklanmaydi), faqat ko'rinishi almashadi */
    '#lz-ppt-ov{position:fixed;inset:0;z-index:2147483001;background:#F1ECDF;opacity:0;visibility:hidden;pointer-events:none;' +
    'transition:opacity .18s ease,visibility 0s linear .18s;contain:strict}' +
    '#lz-ppt-ov.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .18s ease,visibility 0s}' +
    '#lz-ppt-ov iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#F1ECDF}' +
    '#lz-att-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,25,.55);display:flex;flex-direction:column;padding:12px}' +
    '#lz-att-ov .bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px}' +
    '#lz-att-ov .bar button{height:36px;padding:0 16px;border-radius:999px;border:0;background:#fff;color:#1f2124;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.2)}' +
    '#lz-att-ov iframe{flex:1;width:100%;border:0;border-radius:14px;background:#FBFAF6;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
    '@media print{.lz-fab,#lz-att-ov,#lz-ppt-ov{display:none!important}}';
  var ov = null, ovKind = null;
  function host() { return document.fullscreenElement || document.webkitFullscreenElement || document.body; }
  function open(kind) {
    if (ov) { var same = ovKind === kind; close(); if (same) return; }
    ov = document.createElement('div'); ov.id = 'lz-att-ov'; ovKind = kind;
    ov.innerHTML = '<div class="bar"><button type="button" data-x="1">✕ ' + TX.back + '</button></div><iframe allow="fullscreen; wake-lock; autoplay" title="' + (kind === 'tl' ? TX.tl : TX.att) + '"></iframe>';
    ov.querySelector('iframe').src = SRC[kind];
    ov.querySelector('[data-x]').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    host().appendChild(ov);
  }
  function close() { if (ov) { ov.remove(); ov = null; ovKind = null; } }

  /* ---- Make Easy PPT: bitta doimiy iframe ---- */
  var PPT_SRC = new URL('../ppt/?embed=1', BASE).href, ppt = null, pptPrevFocus = null;
  function pptEnsure() {
    if (ppt) return ppt;
    ppt = document.createElement('div'); ppt.id = 'lz-ppt-ov';
    var f = document.createElement('iframe');
    f.title = 'Make Easy PPT'; f.setAttribute('allow', 'fullscreen; autoplay; clipboard-write'); f.setAttribute('allowfullscreen', '');
    f.src = PPT_SRC; ppt.appendChild(f);
    ppt.inert = true;   // yashirin paytda fokusni o'g'irlamasin — aks holda doskadagi ⌥/Alt tugmalari ishlamay qoladi
    f.addEventListener('load', function () { if (!pptShown() && document.activeElement === f) { try { f.blur(); window.focus(); } catch (e) {} } });
    document.body.appendChild(ppt);   // body'da qoladi: doska to'liq ekrani <html> da, shuning uchun ko'rinaveradi; ko'chirilmaydi
    return ppt;
  }
  function pptShown() { return !!(ppt && ppt.classList.contains('on')); }
  function pptShow() {
    pptEnsure(); if (ov) close();
    pptPrevFocus = document.activeElement;
    ppt.inert = false; ppt.classList.add('on');
    var f = ppt.querySelector('iframe'); setTimeout(function () { try { f.focus(); f.contentWindow.focus(); } catch (e) {} }, 30);
  }
  function pptHide() {
    if (!pptShown()) return;
    ppt.classList.remove('on'); ppt.inert = true;
    try {
      var f = ppt.querySelector('iframe'); if (document.activeElement === f) f.blur();
      (pptPrevFocus && pptPrevFocus.focus && pptPrevFocus !== f && pptPrevFocus !== document.body) ? pptPrevFocus.focus() : window.focus();
    } catch (e) {}
  }
  function pptToggle() { pptShown() ? pptHide() : pptShow(); }
  addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.lz === 'ppt-hide') pptHide();
    else if (e.data.lz === 'ppt-key' && (e.data.k === 'D' || e.data.k === 'T')) { pptHide(); open(e.data.k === 'D' ? 'att' : 'tl'); }
  });
  // Doska yuklangach, bo'sh paytda slaydni fonda tayyorlab qo'yamiz — birinchi ochilish ham bir zumda bo'ladi
  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 2500); };
  addEventListener('load', function () { idle(function () { pptEnsure(); }, { timeout: 6000 }); });
  function fab(id, ic, label, title, kind) {
    var b = document.createElement('button'); b.id = id; b.className = 'lz-fab'; b.type = 'button'; b.title = title; b.setAttribute('aria-label', title);
    b.innerHTML = '<b>' + ic + '</b>' + label; b.onclick = function () { kind === 'ppt' ? pptToggle() : open(kind); };
    document.body.appendChild(b); return b;
  }
  /* 📱 Telefon pult: doska slaydi, ustidagi Make Easy PPT yoki asboblar oynasi */
  var pin = function () { return document.querySelector('.page-input input'); }, bkey = function (k) { dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); };
  var inner = function (box) { try { return box.querySelector('iframe').contentWindow.LZ_PULT_A || null; } catch (e) { return null; } };
  window.LZ_PULT_A = { page: 'doska',
    sub: function () { return ov ? inner(ov) : pptShown() ? inner(ppt) : null; },
    up: function (id) { return id === 'ppt' || id === 'tl' || id === 'att'; }, acts: function () { return ['ppt', 'tl', 'att']; },
    state: function () { var i = pin(), o = i && i.parentNode.querySelector('.of'), n = o ? parseInt(o.textContent.replace(/\D/g, ''), 10) || 0 : 0; return { i: i ? (parseInt(i.value, 10) || 1) - 1 : null, n: n, acts: ['first', 'last', 'full', 'spot'], on: { ppt: pptShown(), tl: ovKind === 'tl', att: ovKind === 'att' } }; },
    next: function () { bkey('PageDown'); }, prev: function () { bkey('PageUp'); },
    go: function (n) { var i = pin(); if (!i) return; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, String(n + 1)); i.dispatchEvent(new Event('input', { bubbles: true })); setTimeout(function () { i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, 30); },
    act: function (id) { if (id === 'ppt') pptToggle(); else if (id === 'tl' || id === 'att') { pptHide(); open(id); } else bkey({ first: 'Home', last: 'End', full: 'F5', spot: 's' }[id]); } };
  function add() {
    if (document.getElementById('lz-att')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bs = [fab('lz-ppt', '🎞', TX.ppt, TX.pptT, 'ppt'), fab('lz-tl', '🎲', TX.tl, TX.tlT, 'tl'), fab('lz-att', '✓', TX.att, TX.attT, 'att')];
    var move = function () { var h = host(); bs.forEach(function (b) { if (b.parentNode !== h) h.appendChild(b); }); if (ov && ov.parentNode !== h) h.appendChild(ov); };
    document.addEventListener('fullscreenchange', move); document.addEventListener('webkitfullscreenchange', move);
  }
  addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyP') { e.preventDefault(); e.stopImmediatePropagation(); pptToggle(); }
    else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyD' || e.code === 'KeyT')) { e.preventDefault(); e.stopImmediatePropagation(); pptHide(); open(e.code === 'KeyD' ? 'att' : 'tl'); }
    else if (e.key === 'Escape' && ov) { close(); }
    else if (e.key === 'Escape' && pptShown()) { pptHide(); }
  }, true);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
