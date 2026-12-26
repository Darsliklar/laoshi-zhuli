/* 📱 Telefon pult — telefon tomoni. Kirish shart emas: kompyuterdagi QR va 3 xonali raqam bilan ulanadi. */
(function () {
  'use strict';
  var N = window.PultNet, root = document.getElementById('p'), $ = function (s) { return root.querySelector(s); }, C = null, net = null, ch = null, sid = '', nonce = '', st = null, view = 'wait', seen = 0, num = 0, sheet = '', pad = '', list = null, tx = Promise.resolve(), rx = Promise.resolve();
  var ls = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var lang = 'uz', LI = { uz: 0, ru: 1, en: 2, zh: 3 }, T = {
    title: ['Pult', 'Пульт', 'Remote', '遥控器'], off: ['Aloqa uzildi, qayta ulanmoqda…', 'Связь прервалась, подключаемся…', 'Connection lost, reconnecting…', '连接中断，正在重连…'],
    conn: ['Ulanmoqda…', 'Подключение…', 'Connecting…', '正在连接…'], conn2: ['Kompyuterda slayd, doska yoki asboblar sahifasi ochiq tursin.', 'На компьютере должна быть открыта страница слайдов, доски или инструментов.', 'Keep the slides, board or tools page open on the computer.', '请在电脑上打开幻灯片、白板或工具页面。'],
    num: ['Shu raqamni kompyuterda bosing', 'Нажмите это число на компьютере', 'Click this number on the computer', '请在电脑上点击这个数字'], num2: ['Telefon ekranini boshqalarga ko‘rsatmang.', 'Не показывайте экран телефона другим.', 'Do not show your phone screen to others.', '请勿让他人看到手机屏幕。'],
    how: ['Telefonni pultga aylantirish', 'Телефон как пульт', 'Use your phone as a remote', '把手机变成遥控器'], h1: ['Kompyuterda Make Easy PPT, doska yoki «Tanlov va taymer»ni oching.', 'Откройте на компьютере Make Easy PPT, доску или «Выбор и таймер».', 'On the computer open Make Easy PPT, the board or Picker & timer.', '在电脑上打开 Make Easy PPT、白板或“点名与计时”。'], h2: ['«📱 Pult» tugmasini bosing.', 'Нажмите «📱 Пульт».', 'Press “📱 Remote”.', '点击“📱 手机遥控”。'], h3: ['Chiqqan QR kodni telefon kamerasi bilan oching.', 'Откройте появившийся QR-код камерой телефона.', 'Open the QR code with your phone camera.', '用手机相机扫描出现的二维码。'],
    shut: ['Kompyuterda «📱 Pult» oynasini oching', 'Откройте на компьютере окно «📱 Пульт»', 'Open the “📱 Remote” window on the computer', '请在电脑上打开“📱 手机遥控”窗口'], shut2: ['Yangi QR chiqsa, uni skanerlang.', 'Если QR новый, отсканируйте его.', 'If the QR code is new, scan it.', '如果二维码已更新，请重新扫描。'], bad: ['Kod mos kelmadi. QR kodni qayta skanerlang.', 'Код не совпал. Отсканируйте QR ещё раз.', 'The code does not match. Scan the QR code again.', '代码不匹配，请重新扫描二维码。'], old: ['Bu brauzer pultni qo‘llamaydi. Chrome yoki Safari’da oching.', 'Этот браузер не поддерживается. Откройте в Chrome или Safari.', 'This browser is not supported. Use Chrome or Safari.', '此浏览器不支持，请用 Chrome 或 Safari 打开。'],
    mute: ['Ovoz chiqishi uchun kompyuterda sahifani bir marta bosing.', 'Чтобы был звук, один раз щёлкните по странице на компьютере.', 'Click the page once on the computer to allow sound.', '请在电脑页面上点击一次以启用声音。'], next: ['Keyingi', 'Далее', 'Next', '下一个'], timer: ['Taymer', 'Таймер', 'Timer', '计时'], laser: ['Lazer', 'Лазер', 'Laser', '激光'], pen: ['Qalam', 'Перо', 'Pen', '画笔'], black: ['Qora', 'Чёрный', 'Black', '黑屏'], text: ['Matn', 'Текст', 'Text', '文字'], sound: ['Effekt', 'Звуки', 'Sounds', '音效'], list: ['Ro‘yxat', 'Список', 'List', '目录'],
    done: ['Tayyor', 'Готово', 'Done', '完成'], wipe: ['Tozalash', 'Стереть', 'Clear', '清除'], min: ['daq', 'мин', 'min', '分'], show: ['Ekranga chiqarish', 'Показать на экране', 'Show on screen', '显示到屏幕'], hide: ['Olib tashlash', 'Убрать', 'Remove', '移除'], tph: ['Ekranda katta harflar bilan chiqadi', 'Появится на экране крупно', 'Appears on the screen in large letters', '将以大字显示在屏幕上'], bye: ['Pultni uzish', 'Отключить пульт', 'Disconnect', '断开遥控'], buz: ['Tebranish', 'Вибрация', 'Vibration', '振动'],
    ok: ['To‘g‘ri', 'Верно', 'Right', '正确'], no: ['Noto‘g‘ri', 'Неверно', 'Wrong', '错误'], bell: ['Qo‘ng‘iroq', 'Звонок', 'Bell', '铃声'], clap: ['Qarsak', 'Аплодисменты', 'Applause', '掌声'], win: ['G‘alaba', 'Победа', 'Win', '胜利'], start: ['Boshlash uchun ekranda sahifa oching', 'Откройте страницу на экране', 'Open a page on the screen to begin', '请在屏幕上打开页面'] },
    ACT = { say: ['🔊 Talaffuz', '🔊 Произношение', '🔊 Say it', '🔊 发音'], write: ['✍️ Yozilishi', '✍️ Написание', '✍️ Writing', '✍️ 笔顺'], anim: ['▶ Chiziqlar', '▶ Черты', '▶ Strokes', '▶ 播放笔画'], full: ['⛶ Taqdimot', '⛶ Показ', '⛶ Present', '⛶ 放映'], skip: ['⏭ O‘tkazish', '⏭ Пропустить', '⏭ Skip', '⏭ 跳过'], mix: ['🔀 Aralashtirish', '🔀 Перемешать', '🔀 Shuffle', '🔀 打乱'], all: ['▦ Hammasi', '▦ Все', '▦ All', '▦ 全部'], first: ['⏮ Boshiga', '⏮ В начало', '⏮ First', '⏮ 首页'], last: ['⏭ Oxiriga', '⏭ В конец', '⏭ Last', '⏭ 末页'], spot: ['🔦 Projektor', '🔦 Прожектор', '🔦 Spotlight', '🔦 聚光灯'], ppt: ['🎞 Slaydlar', '🎞 Слайды', '🎞 Slides', '🎞 幻灯片'], tl: ['🎲 Asboblar', '🎲 Инструменты', '🎲 Tools', '🎲 工具'], att: ['✓ Davomat QR', '✓ QR посещаемости', '✓ Attendance QR', '✓ 考勤码'], wheel: ['🎡 G‘ildirak', '🎡 Колесо', '🎡 Wheel', '🎡 转盘'], spin: ['🎯 Aylantirish', '🎯 Крутить', '🎯 Spin', '🎯 转动'], teams: ['👥 Guruhlar', '👥 Команды', '👥 Teams', '👥 分组'], split: ['✂️ Bo‘lish', '✂️ Разделить', '✂️ Split', '✂️ 开始分组'], order: ['📋 Tartib', '📋 Порядок', '📋 Order', '📋 顺序'], shuffle: ['🔀 Navbat', '🔀 Очередь', '🔀 Shuffle', '🔀 随机顺序'], pairs: ['👫 Juftlik', '👫 Пары', '👫 Pairs', '👫 配对'] },
    PG = { ppt: ['Make Easy PPT', 'Make Easy PPT', 'Make Easy PPT', 'Make Easy PPT'], doska: ['Doska', 'Доска', 'Board', '白板'], takror: ['Takrorlash', 'Повторение', 'Review', '复习'], asboblar: ['Tanlov va taymer', 'Выбор и таймер', 'Picker & timer', '点名与计时'] };
  var t = function (k) { return (T[k] || ACT[k] || PG[k] || [k])[LI[lang] || 0] || k; }, buz = ls.get('pult.buz') !== 0, vib = function (n) { if (buz && navigator.vibrate) navigator.vibrate(n || 14); };
  function setLang(l) { if (LI[l] != null) { lang = l; document.documentElement.lang = l; document.title = t('title') + ' · Laoshi Zhuli'; } }

  /* ---------- aloqa ---------- */
  function send(c, x) { if (!ch || !sid) return; var d = Object.assign({ c: c, sid: sid }, x), me = C.pub; tx = tx.then(function () { return ch.seal('p', d); }).then(function (s) { net.send({ t: 'c', p: me, x: s }); }).catch(function () {}); }
  function hi() { if (net && C) { net.send({ t: 'hi', p: C.pub, r: nonce }); } }
  async function msg(m) {
    if (!m) return; if (m.t === 'here') { sid = ''; nonce = N.rnd(9); return hi(); } if (m.p !== C.pub) return;
    if (m.t === 'wait') { if (sid) return; if (await N.fp(m.k) !== C.fp) return go('bad'); if (!C.host) { C.host = m.k; ch = await N.pair(C.jwk, m.k, C.room); keep(); } num = ch.num; if (view !== 'num') { go('num'); vib([40, 60, 40]); } return; }
    if (m.t === 'shut') { if (!sid) go('shut'); return; }
    if (m.t !== 's' || !ch) return; var d = await ch.open('h', m.x); if (!d) return; seen = Date.now();
    if (d.ok) { if (d.ok !== nonce) return; sid = d.sid; setLang(d.l); C.at = Date.now(); keep(); if (view !== 'on') { go('on'); vib([30, 50, 30]); } wake(); return; }
    if (d.list) { list = d.list; if (sheet === 'list') draw(); return; }
    if (d.s && sid) { var o = st; st = d.s; st.at = Date.now(); if (view !== 'on') go('on'); else draw(!!(o && o.i !== st.i)); }
  }
  function keep() { ls.set('pult.phone', C); }
  async function start() {
    var h = new URLSearchParams(location.hash.slice(1)), r = h.get('r'), k = h.get('k'), old = ls.get('pult.phone'); if (h.get('l')) setLang(h.get('l')); else { try { setLang((old && old.l) || localStorage.getItem('ci.lang') || navigator.language.slice(0, 2)); } catch (e) {} }
    if (!N || !N.ok) return go('old');
    if (r && k && /^[\w-]{8,20}$/.test(r) && /^[\w-]{22}$/.test(k)) { if (old && old.room === r && old.fp === k) C = old; else { var g = await N.newKey(); C = { room: r, fp: k, jwk: g.jwk, pub: g.pub, l: lang }; } history.replaceState(null, '', location.pathname); }
    else if (old && Date.now() - (old.at || 0) < 12 * 3600e3) C = old; else return go('how');
    if (C.host) ch = await N.pair(C.jwk, C.host, C.room); keep(); go('wait'); nonce = N.rnd(9);
    net = N.open(C.room, { msg: function (m) { rx = rx.then(function () { return msg(m); }).catch(function () {}); }, link: function (v) { if (v) { sid = ''; nonce = N.rnd(9); hi(); } dot(); } });
    setInterval(function () { if (document.hidden) return; if (!sid) hi(); else if (Date.now() - seen > 32000) { sid = ''; nonce = N.rnd(9); hi(); } dot(); }, 2500);
    setInterval(function () { if (!document.hidden) send('ping'); }, 12000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && net) { net.kick(); if (sid) send('ping'); wake(); } }); addEventListener('online', function () { net && net.kick(); });
  var wl; function wake() { try { if (!wl && navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then(function (w) { wl = w; w.addEventListener('release', function () { wl = null; }); }, function () {}); } catch (e) {} }

  /* ---------- ekran ---------- */
  function go(v) { view = v; if (v !== 'on') { sheet = pad = ''; } draw(); }
  function dot() { var i = $('.hd i'); if (i) { i.className = sid ? 'on' : ''; } var w = $('#wn'); if (w) { var m = !sid ? t('off') : st && st.mute ? t('mute') : ''; w.hidden = !m; if (w.textContent !== m) w.textContent = m; } }
  var word = function (w) { return lang === 'ru' ? w.r || w.u : lang === 'en' ? w.e || w.u : w.u; };
  function card() {
    var s = st || {}, w = s.cur; if (s.tx) return '<div class="big"><b>' + esc(s.tx) + '</b></div>'; if (s.res) return '<div class="big"><b>' + esc(s.res) + '</b></div>';
    if (w) return '<div class="h">' + esc(w.h) + '</div><div class="py">' + esc(w.p) + '</div><div class="u">' + esc(word(w)) + '</div>' + (w.ex || []).map(function (x, i) { return '<div class="e"><div>' + esc(x[0]) + '<small>' + esc(x[1]) + '<br>' + esc(lang === 'ru' ? x[3] || x[2] : lang === 'en' ? x[4] || x[2] : x[2]) + '</small></div><button data-c="act" data-id="ex" data-x="' + i + '" aria-label="' + esc(t('say')) + '">🔊</button></div>'; }).join('');
    return '<div class="big"><div>' + (s.n ? '<em>' + (s.i + 1) + '</em><p>/ ' + s.n + '</p>' : '<b>' + esc(s.page ? t(s.page) : t('start')) + '</b>') + '</div></div>';
  }
  function draw(moved) {
    var M = { wait: [t('conn'), t('conn2')], shut: [t('shut'), t('shut2')], bad: ['⚠️ ' + t('bad'), ''], old: ['⚠️ ' + t('old'), ''] }[view];
    if (M) { root.innerHTML = '<div class="mid"><h1>' + esc(M[0]) + '</h1><p>' + esc(M[1]) + '</p></div>'; return; }
    if (view === 'num') { root.innerHTML = '<div class="mid"><h1>' + esc(t('num')) + '</h1><div class="no">' + num + '</div><p>' + esc(t('num2')) + '</p></div>'; return; }
    if (view === 'how') { root.innerHTML = '<div class="mid"><h1>📱 ' + esc(t('how')) + '</h1><ol><li>' + esc(t('h1')) + '</li><li>' + esc(t('h2')) + '</li><li>' + esc(t('h3')) + '</li></ol></div>'; return; }
    var s = st || {}, on = s.on || {}, tm = s.t || [0];
    if (!$('.hd')) root.innerHTML = '<div class="hd"><i></i><b></b><span></span><button data-m="menu" aria-label="≡">⋮</button></div><div class="wn" id="wn" hidden></div><div id="tm"></div><div id="bd" style="flex:1;min-height:0;display:flex;flex-direction:column"></div><div id="sh"></div>';
    $('.hd b').textContent = (s.host ? t(s.host) + ' · ' : '') + (s.page ? t(s.page) : t('title')); $('.hd span').textContent = s.n && s.i != null ? (s.i + 1) + ' / ' + s.n : ''; dot(); tmDraw(true);
    if (pad) { if (!$('.pad')) padDraw(); else { var pb = $('.pad .in>b'); if (pb) pb.textContent = s.cur ? s.cur.h : s.n ? s.i + 1 : ''; if (pad === 'pen' && moved) inkClear(); } return sheetDraw(); }
    var acts = (s.acts || []).map(function (a) { return b(a, on[a]); }).join('') + (s.up ? s.up.map(function (a) { return b(a, on[a] || (a === 'ppt' && s.page === 'ppt') || (a === 'tl' && s.page === 'asboblar')); }).join('') : '');
    var tl = [['timer', '⏱', tm[0]], ['laser', '🔴'], ['pen', '✏️', s.dr], ['black', '⬛', s.bk], ['text', '📝', s.tx], ['sound', '🔔']].concat(s.n > 1 ? [['list', '📋']] : []);
    var old = $('.row'), sx = old ? old.scrollLeft : 0, html = '<div class="wd">' + card() + '</div>' + (s.next ? '<div class="nx">' + esc(t('next')) + ': <b>' + esc(s.next.h) + '</b>' + esc(s.next.p) + '</div>' : '') + '<div class="row">' + acts + '</div><div class="grid">' + tl.map(function (x) { return '<button data-m="' + x[0] + '" class="' + (x[2] ? 'on' : '') + '"><span>' + x[1] + '</span>' + esc(t(x[0])) + '</button>'; }).join('') + '</div><div class="nav"><button data-c="prev" aria-label="←">◀</button><button data-c="next" aria-label="→">▶</button></div>';
    var bd = $('#bd'); if (bd._h !== html) { bd._h = html; bd.innerHTML = html; $('.row').scrollLeft = sx; } sheetDraw();
  }
  var b = function (a, on) { return '<button data-c="act" data-id="' + esc(a) + '" class="' + (on ? 'on' : '') + '">' + esc(t(a)) + '</button>'; };
  var left = function () { var m = st && st.t; return !m || !m[0] ? null : Math.ceil(Math.max(0, m[1] - (m[2] ? Date.now() - st.at : 0)) / 1000); }, was = null;
  function tmDraw(full) { var e = $('#tm'), l = left(); if (!e) return; if (l == null) { e.innerHTML = ''; was = null; return; } if (was > 0 && l === 0) vib([200, 100, 200, 100, 400]); was = l; var c = 'tm' + (l === 0 ? ' end' : l <= 10 ? ' low' : ''), run = st.t[2]; if (full || !e.firstChild) e.innerHTML = '<div><b></b><button data-tm="tg">' + (run && l ? '❚❚' : '▶') + '</button><button data-tm="add">+30</button><button data-tm="big">⤢</button><button data-tm="off">✕</button></div>'; e.firstChild.className = c; e.querySelector('b').textContent = (l / 60 | 0) + ':' + String(l % 60).padStart(2, '0'); }
  setInterval(function () { if (view === 'on') tmDraw(); }, 250);
  function sheetDraw() {
    var e = $('#sh'); if (!e) return; if (!sheet) { e.innerHTML = ''; e._k = ''; return; } var k = sheet + (sheet === 'list' ? (list ? list.length : '-') + '.' + (st && st.i) : sheet === 'menu' ? buz : ''); if (e._k === k) return; e._k = k; var h = '';
    if (sheet === 'timer') h = '<h3>⏱ ' + t('timer') + '</h3><div class="g">' + [.5, 1, 2, 3, 5, 10, 15, 20, 30].map(function (m) { return '<button data-set="' + m * 60 + '">' + (m < 1 ? '30 s' : m + ' ' + t('min')) + '</button>'; }).join('') + '</div>';
    else if (sheet === 'sound') h = '<h3>🔔 ' + t('sound') + '</h3><div class="g">' + [['ok', '✅'], ['no', '❌'], ['bell', '🔔'], ['clap', '👏'], ['win', '🏆']].map(function (x) { return '<button data-snd="' + x[0] + '">' + x[1] + '<br>' + esc(t(x[0])) + '</button>'; }).join('') + '</div>';
    else if (sheet === 'text') h = '<h3>📝 ' + t('text') + '</h3><textarea maxlength="300" placeholder="' + esc(t('tph')) + '">' + esc((st && st.tx) || '') + '</textarea><button class="pri" data-m="show">' + esc(t('show')) + '</button><button class="pri" style="background:#24382f" data-m="hide">' + esc(t('hide')) + '</button>';
    else if (sheet === 'list') h = '<h3>📋 ' + t('list') + '</h3><div class="l">' + (list ? list.length ? list.map(function (x, i) { return '<button data-go="' + i + '" class="' + (st && st.i === i ? 'on' : '') + '">' + esc(x[0]) + '<small>' + esc(x[1]) + '</small></button>'; }).join('') : Array.from({ length: Math.min(300, st.n) }, function (_, i) { return '<button data-go="' + i + '" class="' + (st.i === i ? 'on' : '') + '">' + (i + 1) + '</button>'; }).join('') : '⏳') + '</div>';
    else h = '<h3>' + t('title') + '</h3><button class="pri" style="background:#24382f" data-m="buz">' + (buz ? '✓ ' : '') + esc(t('buz')) + '</button><button class="pri" style="background:#8d2f25" data-m="bye">' + esc(t('bye')) + '</button>';
    e.innerHTML = '<div class="sh"><div>' + h + '</div></div>'; var on = e.querySelector('.l .on'); if (on) on.scrollIntoView({ block: 'center' });
  }

  /* ---------- lazer va qalam ---------- */
  var ink = '#e02b20', str = 0, buf = [], lastTx = 0, prev = null, tmr;
  function padDraw() {
    $('#bd')._h = ''; $('#bd').innerHTML = '<div class="pad"><div class="scr"><div class="in"><b></b><canvas></canvas><div class="d"></div></div></div><div class="col">' + (pad === 'pen' ? ['#e02b20', '#1565d8', '#0b8f4d', '#ffb300'].map(function (c) { return '<button class="c ' + (c === ink ? 'on' : '') + '" data-ink="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join('') + '<button data-m="wipe">' + esc(t('wipe')) + '</button>' : '') + '<button data-m="done" style="background:#0a8a62">' + esc(t('done')) + '</button></div><div class="nav" style="--h:60px"><button data-c="prev" style="height:62px">◀</button><button data-c="next" style="height:62px">▶</button></div></div>';
    var sc = $('.scr'), i = $('.in'), ar = (st && st.ar) || 1.7, w = Math.min(sc.clientWidth, sc.clientHeight * ar); i.style.width = w + 'px'; i.style.height = w / ar + 'px'; var c = $('.in canvas'); c.width = i.clientWidth * 2; c.height = i.clientHeight * 2; var bb = $('.in>b'); bb.textContent = st && st.cur ? st.cur.h : st && st.n ? st.i + 1 : '';
    var pos = function (e) { var r = i.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; }, down = false;
    var put = function (p) { var q = [+p[0].toFixed(4), +p[1].toFixed(4)]; if (pad === 'laser') { var d = $('.d'); d.style.display = 'block'; d.style.left = q[0] * 100 + '%'; d.style.top = q[1] * 100 + '%'; buf = [q]; } else { var x = c.getContext('2d'); x.strokeStyle = ink; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); var o = prev || q; x.moveTo(o[0] * c.width, o[1] * c.height); x.lineTo(q[0] * c.width + .1, q[1] * c.height); x.stroke(); prev = q; buf.push(q); } flush(); };
    i.onpointerdown = function (e) { e.preventDefault(); try { i.setPointerCapture(e.pointerId); } catch (x) {} down = true; prev = null; str = Math.random().toString(36).slice(2, 8); put(pos(e)); };
    i.onpointermove = function (e) { if (!down) return; (pad === 'pen' && e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(function (v) { put(pos(v)); }); };
    i.onpointerup = i.onpointercancel = function () { if (!down) return; down = false; flush(true); if (pad === 'laser') { $('.d').style.display = 'none'; send('laser', { x: null }); } };
  }
  function flush(now) { clearTimeout(tmr); if (!buf.length) return; var w = 85 - (Date.now() - lastTx); if (!now && w > 0) { tmr = setTimeout(flush, w); return; } lastTx = Date.now(); if (pad === 'laser') send('laser', { x: buf[0][0], y: buf[0][1] }); else send('ink', { s: str, k: ink, p: buf }); buf = []; }
  function inkClear() { var c = $('.in canvas'); if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); }

  /* ---------- bosishlar ---------- */
  root.addEventListener('click', function (e) {
    if (e.target.classList.contains('sh')) { sheet = ''; return draw(); } var x = e.target.closest('button'); if (!x) return; var d = x.dataset; vib(); wake();
    if (d.c) { if (d.c !== 'act') return send(d.c); return send('act', { id: d.id, x: d.x == null ? undefined : +d.x }); }
    if (d.tm) return send('tm', d.tm === 'add' ? { add: 30 } : { [d.tm]: 1 });
    if (d.set) { sheet = ''; send('tm', { set: +d.set }); return draw(); } if (d.snd) return send('snd', { id: d.snd }); if (d.go) { sheet = ''; send('go', { i: +d.go }); return draw(); }
    if (d.ink) { ink = d.ink; root.querySelectorAll('.c').forEach(function (c) { c.classList.toggle('on', c === x); }); return; }
    switch (d.m) {
      case 'laser': case 'pen': pad = d.m; return draw(); case 'done': pad = ''; $('#bd').innerHTML = ''; return draw(); case 'wipe': inkClear(); return send('wipe'); case 'black': return send('black');
      case 'list': list = null; sheet = 'list'; send('list'); return draw(); case 'show': case 'hide': var v = d.m === 'show' ? $('textarea').value.trim() : ''; sheet = ''; send('text', { t: v }); return draw();
      case 'buz': buz = !buz; ls.set('pult.buz', buz ? 1 : 0); return draw(); case 'bye': send('bye'); try { localStorage.removeItem('pult.phone'); } catch (z) {} setTimeout(function () { net.close(); net = null; }, 400); sid = ''; C = Object.assign({}, C, { pub: '' }); root.innerHTML = ''; return go('how');
      default: sheet = d.m; draw();
    }
  });
  var sx0 = null; root.addEventListener('touchstart', function (e) { var w = e.target.closest('.wd'); sx0 = w && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  root.addEventListener('touchend', function (e) { if (!sx0) return; var c = e.changedTouches[0], dx = c.clientX - sx0[0], dy = c.clientY - sx0[1]; sx0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) { vib(); send(dx < 0 ? 'next' : 'prev'); } }, { passive: true });
  addEventListener('resize', function () { if (pad && view === 'on') { $('#bd').innerHTML = ''; draw(); } });
  start().catch(function () { go('old'); });
})();
