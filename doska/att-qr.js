/* TeachBoard → Laoshi Zhuli tugmalari (doskaning chap pastki burchagi):
     ✓ Davomat  (Alt+D) — davomat doska ichida ochiladi, oxirgi guruh uchun QR darhol tayyorlanadi
     🎲 Tanlov va taymer (Alt+T) — tasodifiy o'quvchi g'ildiragi, taymer, guruhlarga bo'lish, tasodifiy tartib
   Oyna doska ustida ochiladi; yopilganda doska o'z holatida qoladi. To'liq ekranda ham ishlaydi. */
(function () {
  'use strict';
  if (window.LZ_ATT_QR) return; window.LZ_ATT_QR = true;
  var lang = ''; try { lang = localStorage.getItem('ci.lang') || ''; } catch (e) {}
  var TX = {
    uz: { att: 'Davomat', attT: 'Davomat QR (Alt+D)', tl: 'Tanlov va taymer', tlT: "Tasodifiy o'quvchi, taymer, guruhlarga bo'lish (Alt+T)", back: 'Doskaga qaytish' },
    ru: { att: 'Посещаемость', attT: 'QR посещаемости (Alt+D)', tl: 'Выбор и таймер', tlT: 'Колесо, таймер, команды (Alt+T)', back: 'Вернуться к доске' },
    en: { att: 'Attendance', attT: 'Attendance QR (Alt+D)', tl: 'Picker & timer', tlT: 'Wheel, timer, teams (Alt+T)', back: 'Back to the board' },
    zh: { att: '考勤', attT: '考勤二维码 (Alt+D)', tl: '点名与计时', tlT: '转盘、计时器、分组 (Alt+T)', back: '返回白板' }
  }[lang] || { att: 'Davomat', attT: 'Davomat QR (Alt+D)', tl: 'Tanlov va taymer', tlT: "Tasodifiy o'quvchi, taymer, guruhlarga bo'lish (Alt+T)", back: 'Doskaga qaytish' };
  var BASE = (document.currentScript && document.currentScript.src) || location.href;
  var SRC = { att: new URL('../davomat/?embed=1&qr=1', BASE).href, tl: new URL('../asboblar/?embed=1', BASE).href };
  var css =
    '.lz-fab{position:fixed;left:12px;z-index:9998;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 10px;' +
    'border-radius:999px;color:#fff;font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:0;cursor:pointer;transition:transform .15s}' +
    '.lz-fab:hover{transform:translateY(-1px)}.lz-fab b{font-size:16px}' +
    '#lz-att{bottom:calc(58px + env(safe-area-inset-bottom,0px));background:#00865A;box-shadow:0 4px 14px rgba(0,80,50,.3)}' +
    '#lz-tl{bottom:calc(104px + env(safe-area-inset-bottom,0px));background:#7A3FD1;box-shadow:0 4px 14px rgba(70,20,140,.3)}' +
    '#lz-att-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,25,.55);display:flex;flex-direction:column;padding:12px}' +
    '#lz-att-ov .bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px}' +
    '#lz-att-ov .bar button{height:36px;padding:0 16px;border-radius:999px;border:0;background:#fff;color:#1f2124;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.2)}' +
    '#lz-att-ov iframe{flex:1;width:100%;border:0;border-radius:14px;background:#FBFAF6;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
    '@media print{.lz-fab,#lz-att-ov{display:none!important}}';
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
  function fab(id, ic, label, title, kind) {
    var b = document.createElement('button'); b.id = id; b.className = 'lz-fab'; b.type = 'button'; b.title = title; b.setAttribute('aria-label', title);
    b.innerHTML = '<b>' + ic + '</b>' + label; b.onclick = function () { open(kind); };
    document.body.appendChild(b); return b;
  }
  function add() {
    if (document.getElementById('lz-att')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bs = [fab('lz-tl', '🎲', TX.tl, TX.tlT, 'tl'), fab('lz-att', '✓', TX.att, TX.attT, 'att')];
    var move = function () { var h = host(); bs.forEach(function (b) { if (b.parentNode !== h) h.appendChild(b); }); if (ov && ov.parentNode !== h) h.appendChild(ov); };
    document.addEventListener('fullscreenchange', move); document.addEventListener('webkitfullscreenchange', move);
  }
  addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyD' || e.code === 'KeyT')) { e.preventDefault(); e.stopImmediatePropagation(); open(e.code === 'KeyD' ? 'att' : 'tl'); }
    else if (e.key === 'Escape' && ov) { close(); }
  }, true);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
