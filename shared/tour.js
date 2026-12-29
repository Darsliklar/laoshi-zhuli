/* ❓ Laoshi Zhuli — sahifadagi yo'riqnoma (faqat xodimlarga).
   Ulash: <script src="../shared/tour.js?v=1" defer></script>   Matnlar: shared/tour-data.js
   • Har sahifada «?» tugmasi: bo'limlar ro'yxati, bosilsa joyini yoritib ko'rsatadi, barcha sahifalar bo'yicha qidiruv.
   • Sahifaga birinchi kirganda bir marta taklif chiqadi (localStorage lz.tour.seen; lz.tour.off=1 — takliflar o'chirilgan). */
(function () {
  'use strict';
  if (window.LZ_TOUR_ON) return; window.LZ_TOUR_ON = true;
  // 🐞 «Muammo bor» uchun: shu sahifadagi oxirgi xatolar (faqat xodim o'zi yuborsa ketadi)
  var ER = window.LZ_ERR = window.LZ_ERR || [], er = function (t) { ER.push(String(t).slice(0, 300)); if (ER.length > 6) ER.shift(); };
  addEventListener('error', function (e) { if (e.message) er(e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0)); }); addEventListener('unhandledrejection', function (e) { er((e.reason && e.reason.message) || e.reason); });
  var qs = location.search;
  // O'quvchi sahifalari va boshqa sahifa ichiga joylangan ko'rinish — yo'riqnoma yo'q
  if (/[?&](t|portal|embed|k|o)(=|&|$)/.test(qs)) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var me = document.currentScript && document.currentScript.src;
  if (!me) return;
  var ROOT = new URL('../', me).href, VER = (me.match(/[?&]v=([^&]+)/) || [])[1] || '1';
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) {} return ''; };
  var LG = ['uz', 'ru', 'en', 'zh'];
  function li() { var i = LG.indexOf((window.CI && CI.lang) || ls('ci.lang')); return i < 0 ? 0 : i; }
  function L(a) { return a[li()] || a[0]; }
  var W = {
    bug: ['Muammo bor', 'Есть проблема', 'Report a problem', '反馈问题'],
    help: ['Yo‘riqnoma', 'Подсказки', 'Guide', '使用指南'], show: ['▶ Ko‘rsatib bering', '▶ Показать', '▶ Show me', '▶ 带我看'],
    no: ['Kerak emas', 'Не нужно', 'No thanks', '不用了'], hi: ['Bu sahifa bilan tanishasizmi?', 'Познакомиться с этой страницей?', 'New to this page?', '第一次使用这个页面？'],
    hi2: ['Nima qayerda ekanini 1 daqiqada ko‘rsataman.', 'За минуту покажу, что где находится.', 'A one-minute look at what is where.', '一分钟带您了解各功能的位置。'],
    next: ['Keyingi', 'Далее', 'Next', '下一步'], prev: ['Orqaga', 'Назад', 'Back', '上一步'], done: ['Tayyor', 'Готово', 'Done', '完成'], close: ['Yopish', 'Закрыть', 'Close', '关闭'],
    find: ['Nimani qidiryapsiz? Masalan: to‘lov', 'Что ищете? Например: оплата', 'What are you looking for? E.g. payment', '您在找什么？例如：缴费'],
    here: ['Shu sahifada', 'На этой странице', 'On this page', '本页'], all: ['Boshqa sahifalar', 'Другие страницы', 'Other pages', '其他页面'], none: ['Topilmadi', 'Ничего не найдено', 'Nothing found', '没有找到'],
    miss: ['Hozir ko‘rinmayapti: avval guruh tanlang yoki kerakli oynani oching.', 'Сейчас не видно: сначала выберите группу или откройте нужное окно.', 'Not visible now: choose a group or open the right panel first.', '当前不可见：请先选择班级或打开相应页面。'],
    pdf: ['📘 To‘liq qo‘llanma (PDF)', '📘 Полное руководство (PDF)', '📘 Full guide (PDF)', '📘 完整手册（PDF）'], more: ['📖 Batafsil', '📖 Подробнее', '📖 More details', '📖 详细说明'],
    auto: ['Yangi sahifada taklif chiqsin', 'Предлагать на новых страницах', 'Offer on new pages', '在新页面提示'], again: ['Keyin ham shu «?» tugmasidan ochasiz.', 'Позже откройте кнопкой «?».', 'Open it any time with the “?” button.', '以后可随时点“?”打开。']
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rel = location.pathname.slice(new URL(ROOT).pathname.length).replace(/index\.html$/, '');
  var dir = rel.split('/')[0];
  function isStaff() { return ls('ci.staff') === '1'; }
  function isAdm() { try { if (window.CI && CI.isAdmin && CI.user) { var a = !!CI.isAdmin(); ls('lz.tour.adm', a ? '1' : ''); return a; } } catch (e) {} return ls('lz.tour.adm') === '1'; }
  function tab() { var t = document.querySelector('.tabs .tab.on'), m = t && /\('([a-z]+)'/.exec(t.getAttribute('onclick') || ''); return m ? m[1] : ''; }
  function key() {
    var T = window.LZ_TOUR; if (!T) return '';
    var h = location.hash.slice(1), k = '';
    if (dir === 'kabinet') { if (!document.querySelector('#app aside')) return ''; k = 'kabinet/' + h.split('/').slice(0, h.indexOf('settings') === 0 ? 2 : 1).join('/'); if (k === 'kabinet/' ) k = 'kabinet/home'; if (k === 'kabinet/home' && document.querySelector('#app .sm-grid')) k = 'kabinet/simple'; }
    else if (dir === 'laoshi') { if (!tab()) return ''; k = 'laoshi/' + tab(); if (!T[k]) k = 'laoshi/tests'; }
    else if (dir === 'davomat') { if (!tab()) return ''; k = 'davomat/lesson'; }
    else if (dir === 'hisobot') { if (!tab()) return ''; k = 'hisobot/' + tab(); if (!T[k]) k = 'hisobot/res'; }
    else if (dir === 'daraja-test') k = /natijalar/.test(rel) && document.getElementById('ft') ? 'daraja' : '';
    else if (dir === 'hsk-xotira') k = !/^hsk-xotira\/$/.test(rel) ? '' : /^teacher/.test(h) || document.getElementById('lgT') ? 'hsk' : '';
    else if (dir === 'ppt') k = document.documentElement.classList.contains('lz-ok') ? 'ppt' : '';
    else if (dir === 'varaq') k = document.querySelector('.vq') ? 'varaq' : '';
    else if (rel === dir + '/') k = dir;
    return T[k] ? k : '';
  }
  function steps(k) { var a = isAdm(), p = window.LZ_TOUR[k]; return !p || (p.a && !a) ? [] : p.s.map(function (s, i) { return { i: i, sel: s[0], t: s[1], d: s[2], a: s[3] }; }).filter(function (s) { return !s.a || a; }); }
  function el(sel) {
    var L0; try { L0 = document.querySelectorAll(sel); } catch (e) { return null; }
    for (var i = 0; i < L0.length; i++) { var r = L0[i].getBoundingClientRect(); if (r.width > 4 && r.height > 4 && getComputedStyle(L0[i]).visibility !== 'hidden' && r.right > 0) return L0[i]; }
    return null;
  }
  var CSS = '#lz-help{position:fixed;z-index:150;display:inline-flex;align-items:center;gap:7px;height:38px;min-width:38px;justify-content:center;padding:0 12px;margin:0;border-radius:999px;border:1px solid rgba(0,0,0,.08);background:#fff;color:#0b5b46;font:700 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC",sans-serif;box-shadow:0 4px 14px rgba(20,10,40,.18);cursor:pointer;width:auto}' +
    '#lz-help:hover{background:#eef7f2}#lz-help i{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#08755f;color:#fff;font:800 13px/1 system-ui;font-style:normal}#lz-help.c{padding:0 8px}#lz-help.c span{display:none}#lz-help.n::after{content:"";position:absolute;top:-2px;right:0;width:11px;height:11px;border-radius:50%;background:#d6452e;border:2px solid #fff;box-sizing:border-box}' +
    '.lzt{position:fixed;inset:0;z-index:100000;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC",sans-serif;color:#1d2b27;text-align:left}' +
    '.lzt *{box-sizing:border-box}.lzt button{font:600 14px/1.2 inherit;font-family:inherit;width:auto;min-height:40px;margin:0;border:1px solid #d5ddd8;background:#fff;color:#1d2b27;border-radius:11px;padding:9px 14px;cursor:pointer;box-shadow:none}.lzt button.p{background:#08755f;border-color:#08755f;color:#fff}.lzt button:focus-visible,.lzt a:focus-visible,.lzt input:focus-visible,#lz-help:focus-visible{outline:3px solid #c9a45c;outline-offset:2px}' +
    '.lzt-h{position:absolute;border-radius:12px;box-shadow:0 0 0 3px #f1c66b,0 0 0 9999px rgba(12,28,23,.62);transition:left .22s,top .22s,width .22s,height .22s;pointer-events:none}.lzt-dim{position:absolute;inset:0;background:rgba(12,28,23,.62)}' +
    '.lzt-c{position:absolute;width:340px;max-width:calc(100% - 24px);background:#fff;border-radius:16px;padding:16px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.3)}.lzt-c h3{margin:0 0 4px;font:700 18px/1.3 Georgia,"Noto Serif SC",serif;color:#0b5b46}.lzt-c p{margin:0;color:#3c4a45}.lzt-c .m{color:#9a5a12;margin-top:6px;font-size:13.5px}.lzt-b{display:flex;align-items:center;gap:8px;margin-top:14px}.lzt-b small{margin-right:auto;color:#6a7772;font-variant-numeric:tabular-nums}' +
    '.lzt-p{position:absolute;right:0;top:0;bottom:0;width:390px;max-width:100%;background:#fbfaf6;display:flex;flex-direction:column;box-shadow:-14px 0 44px rgba(0,0,0,.24)}.lzt-top{padding:16px 18px 12px;border-bottom:1px solid #e6e3d9}.lzt-top div{display:flex;align-items:flex-start;gap:10px}.lzt-top h2{margin:0;flex:1;font:700 21px/1.25 Georgia,"Noto Serif SC",serif;color:#0b5b46}.lzt-top p{margin:3px 0 12px;color:#56645f}.lzt-top input{display:block;width:100%;height:42px;margin:0;padding:0 13px;border:1px solid #cfd8d3;border-radius:11px;background:#fff;color:#1d2b27;font:15px system-ui,sans-serif}' +
    '.lzt-l{flex:1;overflow:auto;padding:6px 10px 14px}.lzt-l h4{margin:12px 8px 4px;font:700 13px/1.3 system-ui,sans-serif;color:#6a7772}.lzt-l a,.lzt-l button.i{display:block;width:100%;text-align:left;text-decoration:none;color:#1d2b27;border:0;background:none;border-radius:11px;padding:9px 10px;font-weight:400}.lzt-l a:hover,.lzt-l button.i:hover{background:#e7f1ec}.lzt-l b{display:block;font-size:15px}.lzt-l span{display:block;color:#56645f;font-size:13.5px;line-height:1.4}.lzt-l em{font-style:normal;color:#08755f;font-size:12.5px}.lzt-f{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;padding:12px 18px;border-top:1px solid #e6e3d9;font-size:13.5px}.lzt-f a{color:#08755f}.lzt-f label{display:flex;gap:7px;align-items:center;margin:0;font-weight:400;font-size:13.5px;cursor:pointer}.lzt-f input{width:16px;height:16px;margin:0}' +
    '#lz-inv{position:fixed;z-index:151;width:330px;max-width:calc(100vw - 24px);background:#fff;color:#1d2b27;border-radius:16px;padding:15px 16px 13px;box-shadow:0 16px 44px rgba(0,0,0,.26);border:1px solid #e3e6e1;font:14.5px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans SC",sans-serif;text-align:left}#lz-inv b{display:block;font:700 17px/1.3 Georgia,"Noto Serif SC",serif;color:#0b5b46}#lz-inv p{margin:3px 0 11px}#lz-inv button{font:600 14px/1.2 system-ui,sans-serif;width:auto;min-height:40px;margin:0 6px 0 0;border-radius:11px;border:1px solid #d5ddd8;background:#fff;color:#1d2b27;padding:9px 13px;cursor:pointer}#lz-inv button.p{background:#08755f;color:#fff;border-color:#08755f}' +
    '@media(max-width:560px){.lzt-c{left:12px!important;right:12px;width:auto;top:auto!important;bottom:12px}.lzt-c.up{bottom:auto;top:12px!important}.lzt-b{flex-wrap:wrap}}' +
    '@media(prefers-reduced-motion:reduce){.lzt-h{transition:none}}@media print{#lz-help,#lz-inv,.lzt{display:none!important}}:fullscreen #lz-help,:fullscreen #lz-inv{display:none}';
  var box = null, cur = null, onKey = null, back = null;
  function mk(html) { shut(); box = document.createElement('div'); box.className = 'lzt notr'; box.setAttribute('data-notr', ''); box.innerHTML = html; document.body.appendChild(box); return box; }
  function shut() { if (box) box.remove(); box = null; cur = null; if (onKey) document.removeEventListener('keydown', onKey, true); onKey = null; if (back && back.isConnected) try { back.focus({ preventScroll: true }); } catch (e) {} back = null; }
  function keys(f) { onKey = function (e) { if (f(e) !== false) return; e.preventDefault(); e.stopPropagation(); }; document.addEventListener('keydown', onKey, true); }
  /* <html zoom> bo'lsa ham to'g'ri joylashsin: overlay'ning o'z px birligiga o'tkazamiz */
  function rate() { var w = box.offsetWidth; return w ? box.getBoundingClientRect().width / w : 1; }
  function seen(k, set) { var a = ls('lz.tour.seen').split(',').filter(Boolean); if (set && a.indexOf(k) < 0) { a.push(k); ls('lz.tour.seen', a.join(',')); } return a.indexOf(k) >= 0; }

  // Taklif har bo'limda (papkada) bir marta: Kabinetning har bir ichki sahifasida qayta chiqavermasin — u yerda qizil nuqta qoladi
  function met(k) { var d = k.split('/')[0]; return ls('lz.tour.seen').split(',').some(function (x) { return x.split('/')[0] === d; }); }

  /* ---- yoritib ko'rsatish ---- */
  function play(k, at, one) {
    var all = steps(k), S = one ? all.filter(function (s) { return s.i === at; }) : all.filter(function (s) { return el(s.sel); });
    if (!S.length) return; hideInv(); seen(k, true); dot();
    mk('<div class="lzt-dim"></div><div class="lzt-h" hidden></div><div class="lzt-c" role="dialog" aria-modal="true" aria-live="polite"></div>');
    var n = 0, hole = box.querySelector('.lzt-h'), dim = box.querySelector('.lzt-dim'), card = box.querySelector('.lzt-c');
    cur = { place: place }; back = document.getElementById('lz-help');
    function draw() {
      var s = S[n], e = el(s.sel), last = n === S.length - 1;
      card.innerHTML = '<h3>' + esc(L(s.t)) + '</h3><p>' + esc(L(s.d)) + '</p>' + (e ? '' : '<p class="m">' + esc(L(W.miss)) + '</p>') + (last && !one ? '<p class="m" style="color:#56645f">' + esc(L(W.again)) + '</p>' : '') +
        '<div class="lzt-b"><small>' + (S.length > 1 ? (n + 1) + ' / ' + S.length : '') + '</small>' + (last ? '' : '<button data-a="x">' + esc(L(W.close)) + '</button>') + (n ? '<button data-a="b">' + esc(L(W.prev)) + '</button>' : '') + '<button class="p" data-a="n">' + esc(L(last ? W.done : W.next)) + '</button></div>';
      if (e) { var r = e.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 40 || r.left < 0 || r.right > innerWidth) e.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'center', inline: 'center' }); }
      place(); requestAnimationFrame(place); setTimeout(place, 260); card.querySelector('[data-a="n"]').focus({ preventScroll: true });
    }
    function place() {
      if (!box) return; var e = el(S[n].sel), q = rate(), W0 = box.offsetWidth, H0 = box.offsetHeight, cw = card.offsetWidth, ch = card.offsetHeight;
      hole.hidden = !e; dim.style.display = e ? 'none' : '';
      if (!e) { card.classList.remove('up'); card.style.left = (W0 - cw) / 2 + 'px'; card.style.top = (H0 - ch) / 2 + 'px'; return; }
      var r = e.getBoundingClientRect(), p = 6, x = Math.max(4, r.left / q - p), y = Math.max(4, r.top / q - p), x2 = Math.min(W0 - 4, r.right / q + p), y2 = Math.min(H0 - 4, r.bottom / q + p);
      hole.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, x2 - x) + 'px;height:' + Math.max(0, y2 - y) + 'px';
      var cx, cy, g = 14;
      if (y2 + g + ch < H0) { cy = y2 + g; cx = (x + x2 - cw) / 2; } else if (y - g - ch > 0) { cy = y - g - ch; cx = (x + x2 - cw) / 2; }
      else if (x2 + g + cw < W0) { cx = x2 + g; cy = (y + y2 - ch) / 2; } else if (x - g - cw > 0) { cx = x - g - cw; cy = (y + y2 - ch) / 2; } else { cx = W0 - cw - 24; cy = H0 - ch - 24; }
      card.style.left = Math.min(Math.max(12, cx), W0 - cw - 12) + 'px'; card.style.top = Math.min(Math.max(12, cy), H0 - ch - 12) + 'px';
      card.classList.toggle('up', (y + y2) / 2 > H0 / 2);
    }
    function go(d) { if (d > 0 && n === S.length - 1) return shut(); n = Math.min(S.length - 1, Math.max(0, n + d)); draw(); }
    card.onclick = function (ev) { var a = ev.target.closest('[data-a]'); if (!a) return; a = a.dataset.a; a === 'x' ? shut() : go(a === 'n' ? 1 : -1); };
    dim.onclick = shut; box.onclick = function (ev) { if (ev.target === box) shut(); };
    keys(function (e) { if (e.key === 'Escape') { shut(); return false; } if (e.key === 'ArrowRight') { go(1); return false; } if (e.key === 'ArrowLeft') { go(-1); return false; } if (e.key === 'Tab') { var b = card.querySelectorAll('button'), i = [].indexOf.call(b, document.activeElement); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); return false; } });
    draw();
  }

  /* ---- ro'yxat va qidiruv ---- */
  var nrm = function (s) { return String(s).toLowerCase().replace(/[‘’`ʻʼ']/g, '').replace(/ё/g, 'е'); };
  function bug() { if (window.LZ_BUG) return LZ_BUG.open(); var s = document.createElement('script'); s.src = ROOT + 'shared/bug.js?v=' + VER; s.onload = function () { LZ_BUG.open(); }; document.head.appendChild(s); }
  window.LZ_REPORT = bug;
  function panel() {
    var k = key(), p = window.LZ_TOUR[k]; hideInv();
    mk('<div class="lzt-dim" style="background:rgba(12,28,23,.4)"></div><aside class="lzt-p" role="dialog" aria-modal="true"><div class="lzt-top"><div><h2>' + esc(p ? L(p.t) : L(W.help)) + '</h2><button data-a="x" aria-label="' + esc(L(W.close)) + '">✕</button></div><p>' + esc(p ? L(p.d) : '') + '</p><input type="search" autocomplete="off" placeholder="' + esc(L(W.find)) + '" aria-label="' + esc(L(W.find)) + '"></div><div class="lzt-l"></div>' +
      '<div class="lzt-f">' + (p && p.more ? '<a href="' + ROOT + p.more + '" target="_blank" rel="noopener">' + esc(L(W.more)) + '</a>' : '') + '<a href="' + ROOT + 'qollanma/" target="_blank" rel="noopener">' + esc(L(W.pdf)) + '</a><label><input type="checkbox"' + (ls('lz.tour.off') === '1' ? '' : ' checked') + '>' + esc(L(W.auto)) + '</label><button type="button" data-bug>🐞 ' + esc(L(W.bug)) + '</button></div></aside>');
    back = document.getElementById('lz-help');
    var list = box.querySelector('.lzt-l'), inp = box.querySelector('.lzt-top input'), T = window.LZ_TOUR;
    function draw() {
      var q = nrm(inp.value.trim()), h = '';
      var mine = p ? steps(k).filter(function (s) { return !q || nrm(L(s.t) + ' ' + L(s.d)).indexOf(q) >= 0; }) : [];
      if (mine.length) h += (q ? '<h4>' + esc(L(W.here)) + '</h4>' : '<div style="padding:8px 8px 4px"><button class="p" data-play>' + esc(L(W.show)) + '</button></div>') + mine.map(function (s) { return '<button class="i" data-i="' + s.i + '"><b>' + esc(L(s.t)) + '</b><span>' + esc(L(s.d)) + '</span></button>'; }).join('');
      var o = '';
      for (var x in T) { if (x === k || (T[x].a && !isAdm()) || (/^kabinet\/(home|simple)$/.test(x) && (/^kabinet\/(home|simple)$/.test(k) || x === 'kabinet/simple'))) continue; if (x === 'kabinet/stats' && !isAdm() && !document.querySelector('aside [data-view="stats"]')) continue; var S = steps(x); if (!S.length) continue;
        if (!q) { o += '<a href="' + ROOT + T[x].u + '"><b>' + esc(L(T[x].t)) + '</b><span>' + esc(L(T[x].d)) + '</span></a>'; continue; }
        if (nrm(L(T[x].t) + ' ' + L(T[x].d)).indexOf(q) >= 0) o += '<a href="' + ROOT + T[x].u + '"><b>' + esc(L(T[x].t)) + '</b><span>' + esc(L(T[x].d)) + '</span></a>';
        S.forEach(function (s) { if (nrm(L(s.t) + ' ' + L(s.d)).indexOf(q) >= 0) o += '<a href="' + ROOT + T[x].u + '" data-k="' + x + '" data-i="' + s.i + '"><b>' + esc(L(s.t)) + '</b><span>' + esc(L(s.d)) + '</span><em>' + esc(L(T[x].t)) + ' →</em></a>'; }); }
      if (o) h += '<h4>' + esc(L(W.all)) + '</h4>' + o;
      list.innerHTML = h || '<p style="padding:10px">' + esc(L(W.none)) + '</p>';
    }
    inp.oninput = draw; draw(); seen(k, true); dot();
    box.querySelector('.lzt-f input').onchange = function (e) { ls('lz.tour.off', e.target.checked ? '0' : '1'); };
    box.onclick = function (ev) {
      if (ev.target.closest('[data-a="x"]') || ev.target.classList.contains('lzt-dim')) return shut();
      if (ev.target.closest('[data-bug]')) { shut(); return bug(); }
      if (ev.target.closest('[data-play]')) return play(k, 0);
      var b = ev.target.closest('button[data-i]'); if (b) return play(k, +b.dataset.i, true);
      var a = ev.target.closest('.lzt-l a'); if (!a) return;
      if (a.dataset.k) try { sessionStorage.setItem('lz.tour.go', a.dataset.k + '|' + a.dataset.i + '|' + Date.now()); } catch (e) {}
      if (a.href.split('#')[0] === location.href.split('#')[0]) { shut(); setTimeout(resume, 500); }
    };
    keys(function (e) { if (e.key === 'Escape') { shut(); return false; } if (e.key === 'Tab') { var f = box.querySelectorAll('button,a,input'), i = [].indexOf.call(f, document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { f[e.shiftKey ? f.length - 1 : 0].focus(); return false; } } });
    if (innerWidth > 700) inp.focus(); else box.querySelector('[data-a="x"]').focus();
  }
  /* boshqa sahifadan qidiruv orqali kelganda o'sha joyni ko'rsatish */
  function resume(n) {
    var g = ''; try { g = sessionStorage.getItem('lz.tour.go') || ''; } catch (e) {} if (!g) return;
    g = g.split('|'); n = n || 0;
    var fin = function () { try { sessionStorage.removeItem('lz.tour.go'); } catch (e) {} };
    if (Date.now() - g[2] > 60000) return fin();
    var s = key() === g[0] && steps(g[0]).filter(function (x) { return x.i === +g[1]; })[0];
    if (s && (el(s.sel) || n > 12)) { fin(); return play(g[0], +g[1], true); }
    if (n < 60) setTimeout(function () { resume(n + 1); }, 400); else fin();
  }

  /* ---- tugma va taklif ---- */
  var btn = null, inv = null;
  function dot() { if (btn) btn.classList.toggle('n', !!key() && !seen(key())); }
  function hideInv() { if (inv) inv.remove(); inv = null; }
  function corner(e, up) {
    var h = document.getElementById('lz-home'), r = h && h.getBoundingClientRect();
    if (dir === 'kabinet' || (dir === 'kanal')) { e.style.right = '14px'; e.style.bottom = up ? '62px' : '14px'; return; }
    if (dir === 'doska' && up) { e.style.left = '50%'; e.style.transform = 'translateX(-50%)'; e.style.bottom = '76px'; return; }
    var z = h ? (r.width / h.offsetWidth || 1) : 1;
    e.style.bottom = (r && r.width ? parseFloat(getComputedStyle(h).bottom) || 12 : 12) + (up ? 48 : 0) + 'px'; e.style.left = (up || !(r && r.width) ? 12 : r.right / z + 8) + 'px';
  }
  function invite(k) {
    if (inv || box || ls('lz.tour.off') === '1') return;
    inv = document.createElement('div'); inv.id = 'lz-inv'; inv.className = 'notr'; inv.setAttribute('role', 'status');
    inv.innerHTML = '<b>👋 ' + esc(L(W.hi)) + '</b><p>' + esc(L(W.hi2)) + '</p><button class="p">' + esc(L(W.show)) + '</button><button>' + esc(L(W.no)) + '</button>';
    corner(inv, true); document.body.appendChild(inv);
    var b = inv.querySelectorAll('button'); b[0].onclick = function () { play(key() || k, 0); }; b[1].onclick = function () { seen(k, true); hideInv(); dot(); };
  }
  var asked = {};
  function tick() {
    var k = isStaff() ? key() : '', full = document.fullscreenElement;
    if (k && !steps(k).length) k = '';
    if (!k || full) { if (btn) btn.hidden = true, btn.style.display = 'none'; hideInv(); return; }
    if (!btn) { btn = document.createElement('button'); btn.id = 'lz-help'; btn.type = 'button'; btn.className = 'notr'; btn.onclick = panel; document.body.appendChild(btn); }
    btn.hidden = false; btn.style.display = '';
    if (btn.dataset.l !== String(li())) { btn.dataset.l = li(); btn.innerHTML = '<i>?</i><span>' + esc(L(W.help)) + '</span>'; btn.title = L(W.help); btn.setAttribute('aria-label', L(W.help)); }
    btn.classList.toggle('c', dir === 'doska' || innerWidth < 560); corner(btn); dot();
    if (inv && inv.dataset.k !== k) hideInv();
    if (!inv && !box && !met(k) && !asked[k] && !document.querySelector('.modal-bg') && steps(k).some(function (s) { return el(s.sel); })) {
      asked[k] = 1; setTimeout(function () { if (key() === k && !document.querySelector('.modal-bg')) { invite(k); if (inv) inv.dataset.k = k; } else asked[k] = 0; }, 700);
    }
  }
  function start() {
    if (!isStaff() && /^(hsk-xotira|krossvord|takror|kartochka|varaq)$/.test(dir)) return; // o'quvchi ham ochadigan sahifalar
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var s = document.createElement('script'); s.src = ROOT + 'shared/tour-data.js?v=' + VER;
    s.onload = function () { tick(); setInterval(tick, 900); setTimeout(resume, 600); };
    document.head.appendChild(s);
    addEventListener('resize', function () { if (cur) cur.place(); }); addEventListener('scroll', function () { if (cur) cur.place(); }, true);
    addEventListener('hashchange', function () { if (cur) shut(); setTimeout(tick, 150); });
  }
  window.LZ_HELP = function () { if (key()) panel(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
