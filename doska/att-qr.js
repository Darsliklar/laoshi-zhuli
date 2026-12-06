/* TeachBoard → Davomat QR.
   Doska ustida «✓ Davomat» tugmasi (yoki Alt+D): Davomat bo'limi doska ichida ochiladi,
   oxirgi tanlangan guruh uchun QR darhol tayyorlanadi. Yopilganda doska o'z holatida qoladi.
   Doska to'liq ekranda bo'lsa ham ishlaydi (oyna to'liq ekran elementiga qo'shiladi). */
(function () {
  'use strict';
  if (window.LZ_ATT_QR) return; window.LZ_ATT_QR = true;
  var lang = ''; try { lang = localStorage.getItem('ci.lang') || ''; } catch (e) {}
  var TX = {
    uz: ['Davomat', 'Davomat QR (Alt+D)', 'Yopish', 'Doskaga qaytish'],
    ru: ['Посещаемость', 'QR посещаемости (Alt+D)', 'Закрыть', 'Вернуться к доске'],
    en: ['Attendance', 'Attendance QR (Alt+D)', 'Close', 'Back to the board'],
    zh: ['考勤', '考勤二维码 (Alt+D)', '关闭', '返回白板']
  }[lang] || ['Davomat', 'Davomat QR (Alt+D)', 'Yopish', 'Doskaga qaytish'];
  var css =
    '#lz-att{position:fixed;left:12px;bottom:calc(58px + env(safe-area-inset-bottom,0px));z-index:9998;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 10px;' +
    'border-radius:999px;background:#00865A;color:#fff;font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:0;cursor:pointer;' +
    'box-shadow:0 4px 14px rgba(0,80,50,.3);transition:transform .15s}' +
    '#lz-att:hover{transform:translateY(-1px)}#lz-att b{font-size:16px}' +
    '#lz-att-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,25,.55);display:flex;flex-direction:column;padding:12px}' +
    '#lz-att-ov .bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px}' +
    '#lz-att-ov .bar button{height:36px;padding:0 16px;border-radius:999px;border:0;background:#fff;color:#1f2124;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.2)}' +
    '#lz-att-ov iframe{flex:1;width:100%;border:0;border-radius:14px;background:#FBFAF6;box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
    '@media print{#lz-att,#lz-att-ov{display:none!important}}';
  var ov = null;
  var SRC = new URL('../davomat/?embed=1&qr=1', (document.currentScript && document.currentScript.src) || location.href).href;
  function host() { return document.fullscreenElement || document.webkitFullscreenElement || document.body; }
  function open() {
    if (ov) { close(); return; }
    ov = document.createElement('div'); ov.id = 'lz-att-ov';
    ov.innerHTML = '<div class="bar"><button type="button" data-x="1">✕ ' + TX[3] + '</button></div><iframe allow="fullscreen; wake-lock" title="' + TX[0] + '"></iframe>';
    ov.querySelector('iframe').src = SRC;
    ov.querySelector('[data-x]').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    host().appendChild(ov);
  }
  function close() { if (ov) { ov.remove(); ov = null; } }
  function add() {
    if (document.getElementById('lz-att')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'lz-att'; b.type = 'button'; b.title = TX[1]; b.setAttribute('aria-label', TX[1]);
    b.innerHTML = '<b>✓</b>' + TX[0]; b.onclick = open;
    document.body.appendChild(b);
    // to'liq ekranga o'tilganda tugma ham ko'rinib tursin
    var move = function () { var h = host(); if (b.parentNode !== h) h.appendChild(b); if (ov && ov.parentNode !== h) h.appendChild(ov); };
    document.addEventListener('fullscreenchange', move); document.addEventListener('webkitfullscreenchange', move);
  }
  addEventListener('keydown', function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyD') { e.preventDefault(); e.stopImmediatePropagation(); open(); }
    else if (e.key === 'Escape' && ov) { close(); }
  }, true);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
