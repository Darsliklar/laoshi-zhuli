/* 📱 Telefon pult — kompyuter tomoni. Laoshi telefonidan slayd almashtiradi, ovoz, taymer, lazer, qalam ishlatadi.
   Ulash: <script src="../shared/pult.js?v=1" defer></script>
   Sahifa imkoniyati: window.LZ_PULT_A = { page, state(), next(), prev(), go(i), list(), act(id, x), sub() }.
   Ulanish: QR (xona + kompyuter kaliti izi), telefonda 3 xonali raqam chiqadi va u SHU KOMPYUTERDA bosiladi:
   ekrandagi QR'ni o'quvchi ham skanerlashi mumkin, lekin raqamni laoshi tasdiqlamasa ulanmaydi. */
(function () {
  'use strict';
  if (window.LZ_PULT || window.top !== window || /[?&]presenter/.test(location.search)) return;
  var me = document.currentScript.src, ROOT = new URL('../', me).href, VER = (me.match(/v=([^&]+)/) || [])[1] || '1', at = document.currentScript.dataset.at || '';
  var KEEP = 12 * 3600e3, ID = Math.random().toString(36).slice(2), N = null, net = null, cfg = null, phones = {}, ask = {}, box = null, sid = '', active = false, lastSig = '', q = Promise.resolve();
  var lang = 'uz'; try { lang = localStorage.getItem('ci.lang') || 'uz'; } catch (e) {}
  var Z = function (u, r, e, z) { return { uz: u, ru: r, en: e, zh: z }[lang] || u; }, $ = function (i) { return document.getElementById(i); };
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var fsHost = function () { return document.fullscreenElement || document.webkitFullscreenElement || document.body; };

  /* ================= ko'rinish ================= */
  var css = '#lzp-b{position:fixed;' + (at || 'right:12px;bottom:12px') + ';z-index:99990;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px 0 11px;border-radius:999px;border:1px solid rgba(0,0,0,.1);background:#fff;color:#22302c;font:600 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 14px rgba(20,10,40,.18);cursor:pointer;width:auto;margin:0}' +
    '#lzp-b i{width:9px;height:9px;border-radius:50%;background:#19a974}#lzp-b.on{opacity:.78}#lzp-b.on:hover{opacity:1}' +
    '#lzp-d{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:rgba(14,26,22,.58);padding:16px;font:500 16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#22302c}' +
    '#lzp-d .c{background:#fffdf8;border-radius:22px;padding:24px 26px;width:min(720px,100%);max-height:94%;overflow:auto;display:grid;grid-template-columns:270px 1fr;gap:24px;box-shadow:0 24px 70px rgba(0,0,0,.35);position:relative;box-sizing:border-box}' +
    '#lzp-d h2{margin:0 0 10px;font:700 23px/1.2 system-ui,sans-serif;color:#22302c}#lzp-d ol{margin:0 0 14px;padding-left:20px}#lzp-d li{margin:5px 0}#lzp-d svg{display:block;width:270px;height:270px;border-radius:14px;border:1px solid #e6e0d2}' +
    '#lzp-d button{font:700 16px/1 system-ui,sans-serif;border-radius:12px;border:1px solid #d9d3c3;background:#fff;color:#22302c;padding:12px 16px;cursor:pointer;width:auto;margin:0}#lzp-d .n{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}#lzp-d .n button{font-size:32px;letter-spacing:3px;background:#06634f;color:#fff;border-color:#06634f;padding:14px 22px}' +
    '#lzp-d .x{position:absolute;right:14px;top:12px;border:0;background:none;font-size:22px;padding:8px}#lzp-d small{color:#6a756f;display:block}#lzp-d .p{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid #ece6d8}#lzp-d .p button{padding:9px 12px;font-size:14px}' +
    '@media(max-width:640px){#lzp-d .c{grid-template-columns:1fr;justify-items:center}}' +
    '#lzp-o{position:fixed;inset:0;z-index:99980;pointer-events:none;overflow:hidden}#lzp-o canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#lzp-k{position:absolute;inset:0;background:#000;display:none}#lzp-l{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:radial-gradient(circle,#fff 0 14%,#ff2a1a 32%,rgba(255,42,26,.55) 58%,rgba(255,42,26,0) 72%);left:0;top:0;opacity:0;transition:transform .09s linear,opacity .25s;will-change:transform}' +
    '#lzp-t{position:absolute;right:24px;top:20px;background:rgba(16,28,24,.86);color:#fff;border-radius:18px;padding:12px 22px;font:700 calc(7vh/var(--z,1))/1 ui-monospace,"SF Mono",Menlo,monospace;font-variant-numeric:tabular-nums;display:none}#lzp-t.big{inset:0;right:0;top:0;border-radius:0;background:#0e1a16;display:grid!important;place-items:center;font-size:calc(min(38vh,24vw)/var(--z,1))}#lzp-t.low{color:#ffc94d}#lzp-t.end{background:#c63a2c!important;color:#fff}' +
    '#lzp-x{position:absolute;inset:0;background:#fffdf6;color:#1c2723;display:none;place-items:center;text-align:center;padding:4%;box-sizing:border-box;font:700 calc(16vh/var(--z,1))/1.2 "Noto Serif SC","Songti SC",Georgia,serif;overflow-wrap:anywhere;white-space:pre-wrap}' +
    '#lzp-m{position:absolute;left:50%;top:18px;transform:translateX(-50%);background:#06634f;color:#fff;border-radius:999px;padding:11px 20px;font:600 15px/1.2 system-ui,sans-serif;opacity:0;transition:opacity .25s}@media print{#lzp-b,#lzp-o,#lzp-d{display:none!important}}';
  var btn, ov, cv, cx, tmT;
  function ui() {
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    btn = document.createElement('button'); btn.id = 'lzp-b'; btn.type = 'button'; btn.className = 'notr'; btn.onclick = function () { dialog(); }; document.body.appendChild(btn);
    ov = document.createElement('div'); ov.id = 'lzp-o'; ov.className = 'notr'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<div id="lzp-x"></div><canvas></canvas><div id="lzp-t"></div><div id="lzp-k"></div><div id="lzp-l"></div><div id="lzp-m"></div>'; document.body.appendChild(ov);
    cv = ov.querySelector('canvas'); cx = cv.getContext('2d'); label();
    var mv = function () { var h = fsHost(); [btn, ov, box].forEach(function (e) { if (e && e.parentNode !== h) h.appendChild(e); }); btn.style.visibility = document.fullscreenElement && live().length ? 'hidden' : ''; };
    document.addEventListener('fullscreenchange', mv); document.addEventListener('webkitfullscreenchange', mv); addEventListener('resize', wipe);
  }
  function label() { var on = live().length; btn.classList.toggle('on', !!on); btn.innerHTML = on ? '<i></i>' + Z('Pult ulangan', 'Пульт подключён', 'Remote on', '遥控已连接') : '📱 ' + Z('Pult', 'Пульт', 'Remote', '手机遥控'); btn.title = Z('Telefonni pult qilish', 'Телефон как пульт', 'Use your phone as a remote', '用手机当遥控器'); }
  var msgT; function toast(t) { var m = $('lzp-m'); m.textContent = t; m.style.opacity = 1; clearTimeout(msgT); msgT = setTimeout(function () { m.style.opacity = 0; }, 2200); }

  /* ================= umumiy asboblar ================= */
  var AC; function tone(f, t0, d, v, type) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0; o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v || .2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} }
  function clap() { tone(1, 0, .01, .001); if (!AC) return; var n = AC.sampleRate * 2.6, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (var k = 0; k < 170; k++) { var p = Math.random() * n * .86 | 0, a = (.25 + Math.random() * .5) * Math.min(1, (n - p) / n * 1.8); for (var i = 0; i < 900 && p + i < n; i++) d[p + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / 160); } var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .6; g.gain.value = .7; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
  var SND = { ok: function () { tone(660, 0, .16); tone(990, .13, .34); }, no: function () { tone(200, 0, .28, .2, 'sawtooth'); tone(150, .22, .4, .2, 'sawtooth'); }, bell: function () { tone(1318, 0, 1.4, .25, 'sine'); tone(2637, 0, .8, .09, 'sine'); }, clap: clap, win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * .13, i > 2 ? .7 : .2); }); }, end: function () { for (var i = 0; i < 3; i++) { tone(880, i * .42, .3, .25, 'sine'); tone(1174, i * .42 + .1, .3, .2, 'sine'); } } };
  var TM = ls.get('pult.tm') || { total: 0, left: 0, end: 0, run: false, big: false };
  if (TM.run && Date.now() - TM.end > 6e4 || !TM.run && Date.now() - (TM.at || 0) > 3600e3) TM = { total: 0, left: 0, end: 0, run: false, big: false };
  var tmLeft = function () { return TM.run ? Math.max(0, TM.end - Date.now()) : TM.left; };
  function tmSave() { TM.at = Date.now(); ls.set('pult.tm', TM.total ? TM : null); clearInterval(tmT); if (TM.run) tmT = setInterval(tmDraw, 200); tmDraw(); push(); }
  function tmDraw() { var e = $('lzp-t'); if (!e) return; if (!TM.total) { e.style.display = 'none'; e.className = ''; return; } var l = Math.ceil(tmLeft() / 1000); e.style.display = 'block'; e.className = (TM.big ? 'big ' : '') + (l <= 0 ? 'end' : l <= 10 ? 'low' : ''); e.textContent = (l / 60 | 0) + ':' + String(l % 60).padStart(2, '0'); if (l <= 0 && TM.run) { TM.run = false; TM.left = 0; SND.end(); tmSave(); } }
  function timer(m) { if (m.set) { TM.total = TM.left = Math.min(180 * 60, +m.set || 60) * 1000; TM.end = Date.now() + TM.left; TM.run = true; } else if (m.add) { if (TM.run) TM.end = Math.max(Date.now() + 1000, TM.end + m.add * 1000); else TM.left = Math.max(1000, TM.left + m.add * 1000); TM.total = Math.max(TM.total, tmLeft()); } else if (m.tg) { if (!TM.total) return; if (TM.run) { TM.left = tmLeft(); TM.run = false; } else { if (TM.left <= 0) TM.left = TM.total; TM.end = Date.now() + TM.left; TM.run = true; } } else if (m.big) TM.big = !TM.big; else if (m.off) { TM = { total: 0, left: 0, end: 0, run: false, big: false }; } tmSave(); }
  var black = false, text = '', lz; function blank(v) { black = v; $('lzp-k').style.display = v ? 'block' : 'none'; }
  function big(t) { text = String(t || '').slice(0, 300); var e = $('lzp-x'); e.style.display = text ? 'grid' : 'none'; e.textContent = text; var n = Array.from(text).length; e.style.fontSize = 'calc(' + (n < 7 ? 26 : n < 16 ? 17 : n < 50 ? 11 : 6.5) + 'vh/var(--z,1))'; }
  function laser(m) { var e = $('lzp-l'); if (m.x == null) { e.style.opacity = 0; return; } e.style.transform = 'translate(' + m.x * ov.clientWidth + 'px,' + m.y * ov.clientHeight + 'px)'; e.style.opacity = 1; clearTimeout(lz); lz = setTimeout(function () { e.style.opacity = 0; }, 1600); }
  function wipe() { if (cv) { cv.width = ov.clientWidth; cv.height = ov.clientHeight; drawn = false; pen = {}; } }
  var pen = {}, drawn = false; function ink(m) { if (cv.width !== ov.clientWidth || cv.height !== ov.clientHeight) wipe(); var W = cv.width, H = cv.height, p = (m.p || []).slice(0, 200), l = pen[m.s]; cx.strokeStyle = /^#[0-9a-f]{6}$/i.test(m.k) ? m.k : '#e02b20'; cx.lineWidth = Math.max(4, H / 130); cx.lineCap = cx.lineJoin = 'round'; cx.beginPath(); if (l) cx.moveTo(l[0] * W, l[1] * H); p.forEach(function (a, i) { if (!l && !i) { cx.moveTo(a[0] * W, a[1] * H); cx.lineTo(a[0] * W + .1, a[1] * H); } else cx.lineTo(a[0] * W, a[1] * H); }); cx.stroke(); if (p.length) pen[m.s] = p[p.length - 1]; drawn = true; }

  /* ================= sahifa ================= */
  var base = function () { return window.LZ_PULT_A || { page: '', next: function () { key('ArrowRight'); }, prev: function () { key('ArrowLeft'); }, state: function () { return {}; } }; };
  var A = function () { var b = base(), s = null; try { s = b.sub && b.sub(); } catch (e) {} return s || b; };
  function key(k) { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true })); }
  function state() { var a = A(), s = {}; try { s = a.state() || {}; } catch (e) {} s.page = a.page; if (a !== base()) { s.host = base().page; } if (base().page && base().acts) s.up = base().acts(); s.t = [TM.total, TM.run ? TM.end : TM.left, TM.run, TM.big]; s.bk = black; s.tx = text; s.dr = drawn; s.ar = +(innerWidth / innerHeight).toFixed(3); s.mute = !!(navigator.userActivation && !navigator.userActivation.hasBeenActive); return s; }
  function push(force) { if (!net || !active) return; var on = live(); if (!on.length) return; var s = state(), g = JSON.stringify(s); if (g === lastSig && !force) return; lastSig = g; s.t[1] = Math.round(tmLeft()); on.forEach(function (p) { say(p, { s: s }); }); }
  function run(m, p) {
    var a = A(), was = lastSig;
    switch (m.c) {
      case 'ping': return;
      case 'next': case 'prev': if (black) blank(false); if (text) big(''); if (drawn) wipe(); a[m.c] && a[m.c](); break;
      case 'go': if (drawn) wipe(); if (a.go) a.go(m.i | 0); break;
      case 'act': var t = base().up && base().up(m.id) ? base() : a; if (t.act) t.act(m.id, m.x); break;
      case 'list': say(p, { list: a.list ? a.list().slice(0, 300) : [] }); return;
      case 'tm': timer(m); return;
      case 'black': blank(!black); break;
      case 'text': big(m.t); break;
      case 'laser': laser(m); return;
      case 'ink': ink(m); break;
      case 'wipe': wipe(); break;
      case 'snd': if (SND[m.id]) SND[m.id](); break;
      case 'bye': delete phones[p.k]; cfg.ph = cfg.ph.filter(function (x) { return x.k !== p.k; }); save(); label(); return;
    }
    setTimeout(push, 60);
  }

  /* ================= ulanish ================= */
  var live = function () { return Object.keys(phones).map(function (k) { return phones[k]; }).filter(function (p) { return Date.now() - p.seen < 35000; }); };
  function save() { if (cfg) { cfg.at = Date.now(); ls.set('pult.v1', cfg); } }
  function say(p, d) { p.out = (p.out || Promise.resolve()).then(function () { return p.ch.seal('h', d); }).then(function (x) { net && net.send({ t: 's', p: p.k, x: x }); }).catch(function () {}); }
  async function hi(m) {
    if (!active || typeof m.p !== 'string' || m.p.length > 100 || typeof m.r !== 'string' || m.r.length > 60) return;
    var known = cfg.ph.some(function (x) { return x.k === m.p; }), p = phones[m.p] || ask[m.p];
    if (!known && !box) return net.send({ t: 'shut', p: m.p });
    if (!p) { if (!known && Object.keys(ask).length >= 8) return; try { p = { k: m.p, ch: await N.pair(cfg.jwk, m.p, cfg.room) }; } catch (e) { return; } if (phones[m.p] || ask[m.p]) p = phones[m.p] || ask[m.p]; }
    if (known) { p.seen = Date.now(); var fresh = !phones[m.p]; phones[m.p] = p; delete ask[m.p]; say(p, { ok: m.r, sid: sid, l: lang }); if (fresh) label(); lastSig = ''; setTimeout(push, 30); return; }
    if (!ask[m.p]) { if (Object.keys(ask).some(function (k) { return ask[k].ch.num === p.ch.num; })) return; ask[m.p] = p; } p.r = m.r; p.seen = Date.now(); net.send({ t: 'wait', p: m.p, k: cfg.pub }); asks();
  }
  async function msg(m) {
    if (!m || !cfg) return; if (m.t === 'hi') return hi(m); var p = phones[m.p]; if (m.t !== 'c' || !p) return;
    var d = await p.ch.open('p', m.x); if (!d || d.sid !== sid || !active) return; p.seen = Date.now(); run(d, p);
  }
  async function start() {
    if (net) return; if (!cfg) { cfg = ls.get('pult.v1'); if (!cfg || Date.now() - cfg.at > KEEP) { var k = await N.newKey(); cfg = { room: N.rnd(9), jwk: k.jwk, pub: k.pub, ph: [] }; save(); } }
    sid = N.rnd(9); net = N.open(cfg.room, { msg: function (m) { q = q.then(function () { return msg(m); }).catch(function () {}); }, link: function (v) { if (v) { net && active && net.send({ t: 'here' }); lastSig = ''; } var e = $('lzp-net'); if (e) e.textContent = v ? '' : Z('Ulanmoqda…', 'Подключение…', 'Connecting…', '连接中…'); } });
  }
  function stop() { if (net) net.close(); net = null; phones = {}; ask = {}; if (btn) label(); }
  function grab() { if (document.hidden) return; var was = active; active = true; ls.set('pult.act', ID); if (!was && net) { net.send({ t: 'here' }); lastSig = ''; } }
  var hid; document.addEventListener('visibilitychange', function () { clearTimeout(hid); if (document.hidden) { active = false; hid = setTimeout(function () { if (!box) stop(); }, 6e4); } else { grab(); if (remembered()) boot(); } });
  addEventListener('focus', grab); addEventListener('storage', function (e) { if (e.key === 'pult.act' && ls.get('pult.act') !== ID) active = false; if (e.key === 'pult.v1' && cfg) { var c = ls.get('pult.v1'); if (!c || c.room !== cfg.room) { cfg = null; stop(); } else cfg.ph = c.ph; } });
  var remembered = function () { var c = ls.get('pult.v1'); return c && c.ph && c.ph.length && Date.now() - c.at < KEEP; };
  function load(src, ok) { return ok() ? Promise.resolve() : new Promise(function (y, n) { var s = document.createElement('script'); s.src = ROOT + src; s.onload = y; s.onerror = function () { n(new Error('load')); }; document.head.appendChild(s); }); }
  var booting; function boot() { return booting = booting || load('shared/pult-net.js?v=' + VER, function () { return !!window.PultNet; }).then(function () { N = window.PultNet; if (!N.ok) throw new Error('crypto'); return start(); }).finally(function () { booting = null; }); }

  /* ================= QR oynasi ================= */
  async function dialog() {
    if (box) return close(); grab(); box = document.createElement('div'); box.id = 'lzp-d'; box.className = 'notr'; box.innerHTML = '<div class="c" role="dialog" aria-modal="true"><button class="x" aria-label="' + Z('Yopish', 'Закрыть', 'Close', '关闭') + '">✕</button><div id="lzp-q">⏳</div><div><h2>📱 ' + Z('Telefonni pult qilish', 'Телефон как пульт', 'Phone as a remote', '用手机当遥控器') + '</h2><ol><li>' + Z('Telefon kamerasi bilan QR kodni oching.', 'Откройте QR-код камерой телефона.', 'Open the QR code with your phone camera.', '用手机相机扫描二维码。') + '</li><li>' + Z('Telefonda chiqqan 3 xonali raqamni shu yerda bosing.', 'Нажмите здесь трёхзначное число с телефона.', 'Click the 3-digit number shown on your phone here.', '在此点击手机上显示的三位数字。') + '</li></ol><small id="lzp-net"></small><div id="lzp-a"></div><div id="lzp-p"></div></div></div>';
    fsHost().appendChild(box); box.onclick = function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (e.target === box || b && b.classList.contains('x')) return close(); if (b && b.dataset.k) return allow(b.dataset.k); if (b && b.dataset.f) forget(); }; box.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') close(); }); box.querySelector('.x').focus();
    try { await Promise.all([boot(), load('shared/vendor/qrcode.js', function () { return !!window.qrcode; })]); if (!box) return; var u = ROOT + 'pult/#r=' + cfg.room + '&k=' + await N.fp(cfg.pub) + '&l=' + lang, c = window.qrcode(0, 'M'); c.addData(u, 'Byte'); c.make(); var n = c.getModuleCount(), d = ''; for (var r = 0; r < n; r++) for (var j = 0; j < n; j++) if (c.isDark(r, j)) d += 'M' + (j + 2) + ' ' + (r + 2) + 'h1v1h-1z'; $('lzp-q').innerHTML = '<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#10211b"/></svg>'; window.LZ_PULT.url = u; asks(); }
    catch (e) { if (box) $('lzp-q').textContent = Z('Ulanib bo‘lmadi. Internetni tekshirib, oynani qayta oching.', 'Не удалось подключиться. Проверьте интернет и откройте окно снова.', 'Could not connect. Check the internet and open this window again.', '无法连接，请检查网络后重试。'); }
  }
  function close() { if (box) box.remove(); box = null; ask = {}; if (!remembered()) stop(); }
  function asks() {
    if (!box || !$('lzp-a')) return; var ks = Object.keys(ask).filter(function (k) { return Date.now() - ask[k].seen < 12000; }), h = ks.length ? '<b>' + Z('Telefoningizdagi raqamni bosing:', 'Нажмите число с вашего телефона:', 'Click the number on your phone:', '点击您手机上的数字：') + '</b><div class="n">' + ks.map(function (k) { return '<button data-k="' + k.replace(/[^\w-]/g, '') + '">' + ask[k].ch.num + '</button>'; }).join('') + '</div>' + (ks.length > 1 ? '<small>' + Z('Boshqa raqamlar begona telefonlarniki, ularga tegmang.', 'Другие числа — чужие телефоны, не нажимайте их.', 'The other numbers belong to other phones. Leave them.', '其他数字来自别人的手机，请勿点击。') + '</small>' : '') : '';
    if ($('lzp-a')._h !== h) { $('lzp-a')._h = h; $('lzp-a').innerHTML = h; }
    var n = cfg ? cfg.ph.length : 0, g = n ? '<div class="p"><span>' + Z('Eslab qolingan telefon: ', 'Запомнено телефонов: ', 'Remembered phones: ', '已记住的手机：') + n + '<small>' + Z('12 soatgacha QR so‘ralmaydi', 'QR не нужен до 12 часов', 'No QR needed for up to 12 hours', '12 小时内无需再扫码') + '</small></span><button data-f="1">' + Z('Unutish', 'Забыть', 'Forget', '清除') + '</button></div>' : ''; if ($('lzp-p')._h !== g) { $('lzp-p')._h = g; $('lzp-p').innerHTML = g; }
  }
  function allow(k) { var p = ask[k]; if (!p) return; delete ask[k]; cfg.ph = cfg.ph.filter(function (x) { return x.k !== k; }).concat({ k: k }).slice(-4); save(); phones[k] = p; p.seen = Date.now(); say(p, { ok: p.r, sid: sid, l: lang }); close(); label(); lastSig = ''; setTimeout(push, 60); toast('✓ ' + Z('Telefon ulandi', 'Телефон подключён', 'Phone connected', '手机已连接')); SND.ok(); }
  function forget() { ls.set('pult.v1', null); stop(); cfg = null; close(); toast(Z('Telefonlar uzildi', 'Телефоны отключены', 'Phones disconnected', '已断开手机')); }

  window.LZ_PULT = { open: dialog, run: run, state: state, net: function () { return { live: live().length, active: active, ph: cfg && cfg.ph.length }; } };
  var last = 0; setInterval(function () { if (!net) return; if (box) asks(); var n = live().length; if (n !== last) { last = n; label(); } if (n) push(Date.now() - (push.hb || 0) > 15000 && (push.hb = Date.now())); }, 350);
  setInterval(function () { if (net && live().length) save(); }, 6e5);
  function init() { ui(); grab(); tmSave(); if (remembered()) boot().catch(function () {}); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
