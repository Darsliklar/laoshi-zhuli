/* 🐶 Doggy kirish oynasida: login yoki kod yozilganda yozuvga qarab turadi, parolda ko'zini panjasi bilan yopadi.
   Rasm — o'zimizning Doggy (hsk-xotira/js/app.js dagi doggy()). LZ_DOG.mount(karta, {secret:'#parol'}) */
(function () {
  'use strict';
  if (window.LZ_DOG) return;
  var CSS = '.ldog-on{position:relative!important;margin-top:112px!important;overflow:visible!important}.ldog{position:absolute;left:50%;bottom:calc(100% - 2px);width:168px;margin-left:-84px;pointer-events:none;line-height:0}.ldog svg{display:block;width:100%;height:auto;overflow:hidden}' +
    '.ldog g{transition:transform .28s cubic-bezier(.3,.9,.4,1.15);transform-box:view-box}.ldog .eye{transition:transform .12s ease-out}.ldog .hd{transform-origin:60px 92px}' +
    '.ldog .shut,.ldog .sadm{display:none}.ldog .lid{transform-origin:60px 55px;animation:ldbl 5.2s infinite}@keyframes ldbl{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}' +
    '.ldog.hide .open{display:none}.ldog.hide .shut{display:inline}.ldog.hide .pl{transform:translate(18px,-31px) rotate(9deg)}.ldog.hide .pr{transform:translate(-18px,-31px) rotate(-9deg)}.ldog.hide .el{transform:rotate(-9deg)}.ldog.hide .er{transform:rotate(9deg)}' +
    '.ldog .pl{transform-origin:30px 86px}.ldog .pr{transform-origin:90px 86px}.ldog .el{transform-origin:40px 48px}.ldog .er{transform-origin:80px 48px}' +
    '.ldog.sad .sadm{display:inline}.ldog.sad .okm{display:none}.ldog.sad{animation:ldno .5s}@keyframes ldno{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}' +
    '.ldog-on .login-brand img{width:58px!important;height:58px!important;margin-bottom:6px!important}' +
    '@media(max-width:560px){.ldog{width:140px;margin-left:-70px}.ldog-on{margin-top:94px!important}}@media(max-height:760px){.ldog{width:116px;margin-left:-58px}.ldog-on{margin-top:74px!important}.ldog-on .login-brand img{display:none!important}#app .ldog-on.login-card{padding:18px 24px 14px}#app .ldog-on .login-brand{margin-bottom:6px}#app .ldog-on.login-card h2{margin:4px 0 6px}}@media(prefers-reduced-motion:reduce){.ldog,.ldog *{animation:none!important;transition:none!important}}@media print{.ldog{display:none}}';
  var PAW = function (c, x) { return '<g class="' + c + '"><path d="M' + (x - 11) + ' 140V91q0-10 11-10t11 10v49z"/><path d="M' + (x - 4) + ' 83v6M' + (x + 4) + ' 83v6" fill="none" stroke-width="1.6"/></g>'; };
  var SVG = '<svg viewBox="0 14 120 80" aria-hidden="true" fill="#fff" stroke="#1c1a33" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M38 124c-7-14-3-32 10-37h24c13 5 17 23 10 37z"/><g class="hd">' +
    '<g class="el"><path d="M31 50c-4-14-2-26 6-33c7 4 13 11 16 19z"/><path d="M36 42c-2-8-1-15 2-19c4 3 8 8 10 13z" fill="#ffc2c7" stroke="none"/></g><g class="er"><path d="M89 50c4-14 2-26-6-33c-7 4-13 11-16 19z"/><path d="M84 42c2-8 1-15-2-19c-4 3-8 8-10 13z" fill="#ffc2c7" stroke="none"/></g>' +
    '<path d="M60 30c-20 0-32 11-33 26c-1 4-4 6-3 9c2-1 3 0 3 2c-1 3 1 5 4 5c0 4 4 7 8 6c5 5 13 7 21 7s16-2 21-7c4 1 8-2 8-6c3 0 5-2 4-5c0-2 1-3 3-2c1-3-2-5-3-9c-1-15-13-26-33-26z"/>' +
    '<g class="open"><g class="lid"><g class="eye" fill="#1c1a33" stroke="none"><circle cx="48" cy="55" r="5"/><circle cx="72" cy="55" r="5"/><circle cx="49.7" cy="53.2" r="1.6" fill="#fff"/><circle cx="73.7" cy="53.2" r="1.6" fill="#fff"/></g></g></g><path class="shut" d="M43 57q5-6 10 0M67 57q5-6 10 0" fill="none"/>' +
    '<ellipse cx="39" cy="65" rx="5.6" ry="3.4" fill="#ff8a95" stroke="none" opacity=".8"/><ellipse cx="81" cy="65" rx="5.6" ry="3.4" fill="#ff8a95" stroke="none" opacity=".8"/><ellipse cx="60" cy="63.4" rx="4.6" ry="3.2" fill="#1c1a33"/><ellipse cx="58.4" cy="62.5" rx="1.4" ry=".8" fill="#fff" stroke="none"/>' +
    '<g class="okm" fill="none"><path d="M60 66.5v2.5M53 69q3.5 3.5 7 0q3.5 3.5 7 0"/><path d="M57 71q3 8 6 0" fill="#ff8fa3"/></g><path class="sadm" d="M60 66.5v3M54 73.5q6-4.5 12 0" fill="none"/></g>' + PAW('pl', 30) + PAW('pr', 90) + '</svg>';
  var cv = document.createElement('canvas').getContext('2d');
  // Yozuv oxiri (kursor) ekranda qayerda: Doggy o'sha tomonga qaraydi
  function caretX(i) {
    var r = i.getBoundingClientRect(), s = getComputedStyle(i), v = i.value, n = i.selectionStart == null ? v.length : i.selectionStart; cv.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
    if (s.textTransform === 'uppercase') v = v.toUpperCase(); var ls = parseFloat(s.letterSpacing) || 0, z = r.width / (i.offsetWidth || r.width) || 1, w = function (t) { return (cv.measureText(t).width + ls * t.length) * z; };
    var x0 = s.textAlign === 'center' ? r.left + (r.width - w(v)) / 2 : r.left + parseFloat(s.paddingLeft) * z; return Math.min(r.right - 6, x0 + w(v.slice(0, n)));
  }
  window.LZ_DOG = { mount: function (card, o) {
    if (!card || card.querySelector('.ldog')) return; o = o || {};
    if (!document.getElementById('ldog-css')) { var st = document.createElement('style'); st.id = 'ldog-css'; st.textContent = CSS; document.head.appendChild(st); }
    var d = document.createElement('div'); d.className = 'ldog'; d.innerHTML = SVG; card.classList.add('ldog-on'); card.insertBefore(d, card.firstChild);
    var eye = d.querySelector('.eye'), hd = d.querySelector('.hd');
    function look(x, y) { var r = d.getBoundingClientRect(), a = (x - r.left - r.width / 2) / 170, b = (y - r.top - r.height * .55) / 150, c = function (v) { return Math.max(-1, Math.min(1, v)); }; a = c(a); b = c(b); eye.style.transform = 'translate(' + (a * 2.6).toFixed(2) + 'px,' + (b * 2.2).toFixed(2) + 'px)'; hd.style.transform = 'rotate(' + (a * 5).toFixed(2) + 'deg) translateY(' + (b * 1.6).toFixed(2) + 'px)'; }
    var secret = function (e) { return e && e.type === 'password'; }, typing = function () { var a = document.activeElement; return a && card.contains(a) && a.tagName === 'INPUT' ? a : null; };
    function sync() { var a = typing(); d.classList.toggle('hide', !!secret(a)); if (!a) return; if (secret(a)) { hd.style.transform = 'translateY(2px)'; return; } var r = a.getBoundingClientRect(); look(caretX(a), r.top + r.height / 2); }
    ['focusin', 'focusout', 'input', 'keyup', 'click'].forEach(function (e) { card.addEventListener(e, function () { d.classList.remove('sad'); setTimeout(sync, 0); }); });
    var mv = function (e) { if (!d.isConnected) return document.removeEventListener('pointermove', mv); if (!typing() && e.pointerType !== 'touch') look(e.clientX, e.clientY); }; document.addEventListener('pointermove', mv, { passive: true });
    // Xato chiqsa — xafa bo'ladi
    var bad = function () { if (!card.querySelector('.note.red')) return; d.classList.remove('sad'); void d.offsetWidth; d.classList.add('sad'); };
    if (window.MutationObserver) new MutationObserver(function (L) { if (L.some(function (m) { return [].some.call(m.addedNodes, function (n) { return n.nodeType === 1 && (n.matches('.note.red') || n.querySelector('.note.red')); }); })) setTimeout(bad, 30); }).observe(card, { childList: true, subtree: true });
    bad(); sync();
  },
  /* root ichida kirish oynasi paydo bo'lishi bilan o'zi joylashadi */
  watch: function (root, sel) { var go = function () { var c = root.querySelector(sel); if (c) window.LZ_DOG.mount(c); }; go(); if (window.MutationObserver) new MutationObserver(go).observe(root, { childList: true, subtree: true }); } };
})();
