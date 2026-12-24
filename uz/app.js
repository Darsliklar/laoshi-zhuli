/* 乌兹别克语记忆 · O'zbekcha Xotira — Samarqand Konfutsiy instituti, o'zbek tili guruhi uchun.
   So'zlar: (1) Laoshi Zhuli testlaridan (Supabase: uz_vocab), (2) HSK 1–2 so'zlari teskari — xitoycha → o'zbekcha (hsk.js).
   Kirish — Laoshi Zhuli shaxsiy kodi. Kuchukcha — HSK Xotira'dagi bilan bir xil (doggy.js). */
(() => {
  'use strict';
  const SB_URL = 'https://tpxxsijbrgmtjjynzkqs.supabase.co';
  const SB_KEY = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const app = $('#app');
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
  const toast = (t, cls) => { const el = document.createElement('div'); el.className = 'toast ' + (cls || ''); el.textContent = t; $('#toasts').appendChild(el); setTimeout(() => el.remove(), 2600); };
  const DAY = 864e5, BOXD = [0, 0, 1, 3, 7, 16];   // Leitner: quti → necha kundan keyin takrorlash
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const DOG = window.UZDOG || null;

  /* ---------- server ---------- */
  async function rpc(fn, args) {
    const r = await fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    const j = await r.json().catch(() => null);
    if (!r.ok) { const m = (j && (j.message || j.error)) || ('HTTP ' + r.status); throw Object.assign(new Error(m), { code: m }); }
    return j;
  }
  async function login(code) {
    const r = await fetch(SB_URL + '/functions/v1/student-auth', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ code, dev: (()=>{try{let d=localStorage.getItem('ci.dev');if(!/^[A-Za-z0-9_-]{6,40}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');localStorage.setItem('ci.dev',d)}return d}catch(e){return ''}})() }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.token) throw new Error(j.error === 'bad_code' ? '代码不正确 · Kod topilmadi' : '登录失败 · Kirib bo\'lmadi (' + (j.error || r.status) + ')');
    return j;
  }

  /* ---------- so'zlar: dars so'zlari (raqamli id) + HSK (h…, e…) ---------- */
  let TOK = LS.get('uzx_tok', null), ME = null, W = [], H = [], BY = new Map();
  const key = (w) => String(w.id);
  function loadHsk() {
    const D = window.UZ_HSK || { w: [], s: [] };
    H = D.w.map((x) => ({ id: 'h' + x[0], raw: x[0], k: 'w', zh: x[1], py: x[2], uz: x[3], full: x[4] || null, lv: x[5], ls: x[6], hsk: true }))
      .concat(D.s.map((x) => ({ id: 'e' + x[0], raw: x[0], k: 's', zh: x[1], py: x[2], uz: x[3], lv: x[4], ls: x[5], hsk: true })));
  }
  let DECK = LS.get('uzx_deck', 'class'), LES = LS.get('uzx_les', 0);
  const DECKS = { class: '课堂 · Dars', hsk1: 'HSK 1', hsk2: 'HSK 2' };
  function deckItems(d) {
    d = d || DECK;
    if (d === 'class') return W;
    const lv = d === 'hsk2' ? 2 : 1;
    return H.filter((w) => w.lv === lv && (!LES || w.ls === LES));
  }
  const pool = (k) => deckItems().filter((w) => !k || w.k === k);
  const lessonsOf = (d) => [...new Set(H.filter((w) => w.lv === (d === 'hsk2' ? 2 : 1)).map((w) => w.ls))].filter(Boolean).sort((a, b) => a - b);

  /* ---------- holat (serverda saqlanadi) ---------- */
  let ST = { box: {}, due: {}, miss: {}, seen: {}, days: {}, dog: null }, GAIN = 0, saveT = null;
  const known = (L) => (L || deckItems()).filter((w) => (ST.box[key(w)] || 0) >= 3).length;
  const dueList = () => { const now = Date.now(); return W.concat(H).filter((w) => ST.seen[key(w)] && (ST.due[key(w)] || 0) <= now); };
  function mark(w, ok) {
    const k = key(w), b = ST.box[k] || 0;
    ST.seen[k] = 1;
    if (ok) ST.box[k] = Math.min(5, b + 1);
    else { ST.box[k] = 1; ST.miss[k] = (ST.miss[k] || 0) + 1; }
    ST.due[k] = Date.now() + BOXD[ST.box[k]] * DAY - 60000;
  }
  function xp(n) {
    GAIN += n; ME.xp += n;
    ST.days[today()] = (ST.days[today()] || 0) + n;
    const d = dog(); d.bones = (d.bones || 0) + Math.ceil(n / 2);          // XP'ning yarmi — 🦴 suyak
    schedSave();
  }
  function schedSave(now) {
    LS.set('uzx_state_' + ME.sid, { st: ST, gain: GAIN });
    clearTimeout(saveT); saveT = setTimeout(flush, now ? 0 : 2500);
  }
  async function flush() {
    if (!ME) return;
    const g = GAIN; GAIN = 0;
    try { const r = await rpc('uz_save', { p_tok: TOK, p_state: ST, p_gain: g }); ME.xp = r.xp; LS.set('uzx_state_' + ME.sid, { st: ST, gain: 0 }); }
    catch (e) { GAIN += g; LS.set('uzx_state_' + ME.sid, { st: ST, gain: GAIN }); }
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && ME) flush(); });

  /* ---------- ovoz: laoshi yozgan audio (bazada) yoki audio/ papkasidagi mp3 (ayol/erkak) ---------- */
  let AU = null, AUIDX = null; const AUC = {}; let VOICE = LS.get('uzx_voice', 'f');
  async function audioIndex() { if (AUIDX) return AUIDX; try { AUIDX = new Set(await (await fetch('audio/index.json', { cache: 'no-cache' })).json()); } catch (e) { AUIDX = new Set(); } return AUIDX; }
  const idxName = (w) => (w.hsk ? 'hsk/' + (w.k === 's' ? 's-' : 'w-') + w.raw + '.mp3' : (w.k === 's' ? 'gap-' : 'soz-') + String(w.id).padStart(3, '0') + '.mp3');
  const srcOf = (w) => (w.hsk ? 'audio/hsk/' + VOICE + '/' + (w.k === 's' ? 's-' : 'w-') + w.raw + '.mp3' : 'audio/' + VOICE + '/' + idxName(w));
  const hasAudio = (w) => !!(w && (w.a || (AUIDX && AUIDX.has(idxName(w)))));
  async function say(w, quiet) {
    if (!w) return;
    try {
      if (AU) AU.pause();
      let src = AUC[key(w)];
      if (!src && w.a) { const r = await rpc('uz_audio', { p_tok: TOK, p_id: w.id }); if (r && r.a) src = AUC[key(w)] = 'data:' + (r.m || 'audio/mpeg') + ';base64,' + r.a; }
      if (!src && (await audioIndex()).has(idxName(w))) src = srcOf(w);
      if (!src) { if (!quiet) toast('暂无录音 · Hali ovoz yozilmagan'); return; }
      AU = new Audio(src); await AU.play();
    } catch (e) { if (!quiet) toast('无法播放 · Ovoz ochilmadi', 'bad'); }
  }
  const sayBtn = (w) => '<button class="say' + (hasAudio(w) ? '' : ' off') + '" data-say="' + esc(key(w)) + '" title="Tinglash">🔊</button>';
  const bindSay = (root) => $$('[data-say]', root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); say(BY.get(b.dataset.say)); }));
  const zhHTML = (w, big) => '<span class="zhw' + (big ? '' : ' sm') + '">' + esc(w.zh) + '</span>' + (w.py ? '<span class="py">' + esc(w.py) + '</span>' : '');

  /* ---------- 🐶 kuchukcha ---------- */
  function dog() { if (!ST.dog || typeof ST.dog !== 'object') ST.dog = { bones: 20, items: {}, wear: [], name: '', love: 60, loveAt: Date.now() }; ST.dog.items = ST.dog.items || {}; ST.dog.wear = ST.dog.wear || []; return ST.dog; }
  const activeDays = () => Object.keys(ST.days || {}).length;
  const STAGES = [[0, '小狗 · Kuchukcha', 0.82], [7, '少年狗 · O\'smir', 0.92], [30, '大狗 · Katta', 1], [100, '冠军狗 · Chempion', 1.06]];
  function stage() { const n = activeDays(); let i = 0; STAGES.forEach((s, k) => { if (n >= s[0]) i = k; }); return { i, name: STAGES[i][1], scale: STAGES[i][2], days: n, next: STAGES[i + 1] }; }
  function love(d) { const days = d.loveAt ? Math.floor((Date.now() - d.loveAt) / DAY) : 0; return Math.max(0, Math.min(100, (d.love || 0) - days * 15)); }
  function mood() {
    const t = ST.days[today()] || 0; if (t >= 30) return 'cheer'; if (t > 0) return 'happy';
    const y = new Date(Date.now() - DAY), yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    return ST.days[yk] ? 'wave' : (activeDays() ? 'sad' : 'wave');
  }
  const SHOP = DOG ? DOG.DOG_ITEMS.filter((x) => !x.gift && !x.ev && !x.adv && !x.notif) : [];
  const dogSvg = (m, size, wear) => (DOG ? DOG.doggy(m, size, wear || dog().wear) : '🐶');
  const MOOD_TXT = { cheer: ['今天完成得很好！', 'Bugun zo\'r bo\'ldi!'], happy: ['今天一起学了！再来一点？', 'Bugun birga o\'qidik! Yana ozgina?'], wave: ['你好！今天一起学习吧！', 'Salom! Bugun birga o\'qiymizmi?'], sad: ['我想你了……', 'Seni sog\'indim…'] };
  // kuchukcha o'zbekcha so'z aytadi — o'rganilgan so'zlardan
  function dogWord() {
    const L = W.concat(H).filter((w) => w.k === 'w' && (ST.box[key(w)] || 0) >= 1);
    const src = L.length >= 5 ? L : W.filter((w) => w.k === 'w');
    return src[Math.floor(Math.random() * src.length)];
  }

  /* ---------- kirish ---------- */
  function vLogin(err) {
    $('#topR').innerHTML = '';
    app.innerHTML = '<div class="card center" style="margin-top:30px"><div class="login-dog">' + dogSvg('wave', 120, []) + '</div><h2 style="margin:6px 0 4px">欢迎！Xush kelibsiz!</h2>' +
      '<p class="muted">请输入老师给你的个人代码<br><span class="small">Ustozingiz bergan shaxsiy kodni kiriting</span></p>' +
      '<input class="input" id="code" maxlength="12" autocomplete="one-time-code" placeholder="ABC123"><div style="height:10px"></div>' +
      '<button class="btn primary block" id="go">进入 · Kirish</button>' + (err ? '<p class="res bad">' + esc(err) + '</p>' : '') + '</div>';
    const go = async () => {
      const code = $('#code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length < 4) return toast('代码太短 · Kod qisqa', 'bad');
      $('#go').disabled = true; $('#go').textContent = '⏳';
      try { const j = await login(code); TOK = j.token; LS.set('uzx_tok', TOK); await boot(); }
      catch (e) { vLogin(e.message); }
    };
    $('#go').onclick = go; $('#code').onkeydown = (e) => { if (e.key === 'Enter') go(); }; $('#code').focus();
  }
  async function boot() {
    if (!TOK) return vLogin();
    try {
      ME = await rpc('uz_me', { p_tok: TOK });
    } catch (e) {
      if (/bad_session/.test(e.message)) { LS.del('uzx_tok'); TOK = null; return vLogin(); }
      if (/not_uz_group/.test(e.message)) { LS.del('uzx_tok'); TOK = null; return vLogin('这个代码不属于乌兹别克语班 · Bu kod o\'zbek tili guruhiga tegishli emas'); }
      app.innerHTML = '<div class="empty">📡 网络错误 · Internet yo\'q<br><br><button class="btn" id="re">重试 · Qayta</button></div>'; $('#re').onclick = boot; return;
    }
    W = (ME.words || []).map((w) => Object.assign(w, { id: w.id })); loadHsk();
    BY = new Map(W.concat(H).map((w) => [key(w), w]));
    ST = Object.assign({ box: {}, due: {}, miss: {}, seen: {}, days: {} }, ME.state || {});
    const loc = LS.get('uzx_state_' + ME.sid, null);
    if (loc && loc.gain > 0) { ST = loc.st; GAIN = loc.gain; flush(); }        // internetsiz yig'ilgan XP
    dog(); if (!DECKS[DECK]) DECK = 'class';
    await audioIndex();
    drawTop();
    route();
  }
  function drawTop() {
    $('#topR').innerHTML = '<button class="btn sm" id="voice" title="声音 · Ovoz">' + (VOICE === 'f' ? '👩' : '👨') + '</button><span class="pill">⭐ <b id="xpTop">' + ME.xp + '</b> · 🦴 <b id="boneTop">' + (dog().bones || 0) + '</b></span><button class="btn sm" id="out" title="退出 · Chiqish">退出</button>';
    $('#voice').onclick = () => { VOICE = VOICE === 'f' ? 'm' : 'f'; LS.set('uzx_voice', VOICE); $('#voice').textContent = VOICE === 'f' ? '👩' : '👨'; toast(VOICE === 'f' ? '👩 女声 · Ayol ovozi' : '👨 男声 · Erkak ovozi'); const w = W.find((x) => hasAudio(x)); if (w) say(w, true); };
    $('#out').onclick = () => { if (!confirm('退出？Chiqasizmi?')) return; flush(); LS.del('uzx_tok'); TOK = null; ME = null; vLogin(); };
  }
  const refreshTop = () => { const x = $('#xpTop'); if (x) x.textContent = ME.xp; const b = $('#boneTop'); if (b) b.textContent = dog().bones || 0; };

  /* ---------- yo'nalish ---------- */
  const go = (h) => { location.hash = h; };
  addEventListener('hashchange', () => ME && route());
  function route() {
    if (AU) AU.pause();
    const h = location.hash.slice(1);
    const v = { cards: vCards, mem: vMem, quiz: vQuiz, build: vBuild, review: vReview, list: vList, dog: vDog }[h] || vHome;
    v(); scrollTo(0, 0); refreshTop();
  }
  const head = (t, s) => '<div class="head"><button class="icon-btn" data-home>‹</button><div class="t"><b>' + t + '</b><span>' + (s || '') + '</span></div></div>';
  const bindHome = () => $$('[data-home]').forEach((b) => (b.onclick = () => { flush(); go(''); }));
  const deckLabel = () => DECKS[DECK] + (DECK !== 'class' && LES ? ' · 第' + LES + '课' : '');

  /* ---------- bosh sahifa ---------- */
  function vHome() {
    const L = deckItems(), words = L.filter((w) => w.k === 'w'), sents = L.filter((w) => w.k === 's'), due = dueList().length, kn = known(L);
    const r = ME.rank || [], m = mood(), st = stage(), dw = dogWord();
    app.innerHTML =
      '<div class="card home-top"><div class="dog-mini" id="dogGo">' + dogSvg(m, Math.round(86 * st.scale)) + '</div><div style="flex:1;min-width:0"><b style="font-size:18px">你好，' + esc(ME.name) + '！</b>' +
        '<div class="bubble" id="dogSay">' + (dw ? '🐾 <b>' + esc(dw.uz) + '</b> = ' + esc(dw.zh) : esc(MOOD_TXT[m][0])) + '</div><div class="small muted">' + esc(MOOD_TXT[m][0]) + ' · ' + esc(MOOD_TXT[m][1]) + '</div></div></div>' +
      '<div class="card"><div class="sec" style="margin:0 0 8px"><h3>📚 学习内容 · Nima o\'rganamiz</h3></div>' +
        '<div class="seg">' + Object.keys(DECKS).map((d) => '<button data-deck="' + d + '" class="' + (DECK === d ? 'on' : '') + '">' + DECKS[d] + '<small>' + deckItems(d).filter((w) => w.k === 'w').length + '</small></button>').join('') + '</div>' +
        (DECK !== 'class' ? '<select class="sel" id="les"><option value="0">全部课 · Barcha darslar</option>' + lessonsOf(DECK).map((n) => '<option value="' + n + '"' + (LES === n ? ' selected' : '') + '>第' + n + '课 · ' + n + '-dars</option>').join('') + '</select>' : '<p class="small muted" style="margin:2px 0 0">老师测验里的单词和句子 · Ustozingiz testlaridagi so\'zlar</p>') +
        '<div class="stats"><div class="stat"><b>' + ME.xp + '</b><span>XP</span></div><div class="stat"><b>' + kn + '/' + L.length + '</b><span>已掌握 · bilaman</span></div><div class="stat"><b>' + due + '</b><span>待复习 · takror</span></div></div>' +
        '<div class="bar"><i style="width:' + (L.length ? Math.round(100 * kn / L.length) : 0) + '%"></i></div></div>' +
      '<div class="modes">' +
        (due ? '<button class="mode hot" data-go="review"><span class="ic">🔁</span><b>复习 · Takrorlash</b><span>' + due + ' 个词今天要复习</span></button>' : '') +
        '<button class="mode" data-go="cards"><span class="ic">🃏</span><b>单词卡 · Kartochkalar</b><span>翻卡记单词 · ' + words.length + ' 词</span></button>' +
        '<button class="mode" data-go="mem"><span class="ic">🧠</span><b>记忆配对 · Juftlash</b><span>中文 ↔ O\'zbekcha</span></button>' +
        '<button class="mode" data-go="quiz"><span class="ic">✅</span><b>小测验 · Test</b><span>选择正确的意思</span></button>' +
        '<button class="mode" data-go="build"' + (sents.length ? '' : ' disabled') + '><span class="ic">🧩</span><b>连词成句 · Gap tuzish</b><span>' + sents.length + ' 个句子</span></button>' +
        '<button class="mode" data-go="list"><span class="ic">📖</span><b>词表 · Lug\'at</b><span>全部单词和句子</span></button>' +
        '<button class="mode dogm" data-go="dog"><span class="ic">🐶</span><b>我的小狗 · Kuchukcham</b><span>🦴 ' + (dog().bones || 0) + ' · ' + esc(st.name) + '</span></button>' +
      '</div>' +
      (r.length ? '<div class="sec"><h3>🏆 本周排行 · Haftalik reyting</h3></div><div class="card rank">' + r.slice(0, 10).map((x, i) => '<div class="r' + (x.me ? ' me' : '') + '"><span class="n">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span>' + esc(x.avatar || '🙂') + '</span><span class="nm">' + esc(x.name) + '</span><b>' + x.wxp + '</b><span class="small muted">/ ' + x.xp + '</span></div>').join('') + '</div>' : '');
    $$('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));
    $$('[data-deck]').forEach((b) => (b.onclick = () => { DECK = b.dataset.deck; LES = 0; LS.set('uzx_deck', DECK); LS.set('uzx_les', 0); vHome(); }));
    const ls = $('#les'); if (ls) ls.onchange = () => { LES = +ls.value; LS.set('uzx_les', LES); vHome(); };
    $('#dogGo').onclick = () => go('dog');
    $('#dogSay').onclick = () => { if (dw) say(dw); };
  }

  /* ---------- 🃏 kartochkalar: o'zbekcha ↔ xitoycha ---------- */
  function vCards() {
    const L = shuffle(pool('w')).sort((a, b) => (ST.box[key(a)] || 0) - (ST.box[key(b)] || 0)).slice(0, 15);
    if (!L.length) return notEnough();
    let i = 0, flip = false, okN = 0;
    const draw = () => {
      if (i >= L.length) return finish('🃏', '复习了 ' + L.length + ' 张卡 · ' + L.length + ' ta karta');
      const w = L[i], uzFirst = !w.hsk;      // dars so'zlari: o'zbekcha → 中文; HSK: 中文 → o'zbekcha
      const front = uzFirst ? '<div class="uzw">' + esc(w.uz) + '</div>' + sayBtn(w) : '<div>' + zhHTML(w, true) + '</div>';
      const back = uzFirst ? '<div class="uzw">' + esc(w.uz) + '</div><div>' + zhHTML(w, true) + '</div>' + sayBtn(w)
        : '<div>' + zhHTML(w, true) + '</div><div class="uzw">' + esc(w.uz) + '</div>' + (w.full ? '<div class="small muted">' + esc(w.full) + '</div>' : '') + sayBtn(w);
      app.innerHTML = head('🃏 单词卡 · Kartochkalar', deckLabel() + ' · ' + (i + 1) + ' / ' + L.length) +
        '<div class="card flash" id="fc">' + (flip ? back : front + '<div class="hint">' + (uzFirst ? '点击翻卡 · bosing — tarjimasi' : '用乌兹别克语怎么说？点击看答案') + '</div>') + '</div>' +
        (flip ? '<div class="row"><button class="btn" id="no">😕 不认识 · Bilmayman</button><button class="btn primary" id="yes">😊 认识 · Bilaman</button></div>' : '');
      bindHome(); bindSay(app);
      $('#fc').onclick = () => { if (!flip) { flip = true; draw(); if (!uzFirst) say(w, true); } };
      if (flip) {
        $('#no').onclick = () => { mark(w, false); next(); };
        $('#yes').onclick = () => { mark(w, true); okN++; xp(1); next(); };
      } else if (uzFirst) say(w, true);
    };
    const next = () => { i++; flip = false; schedSave(); draw(); };
    draw();
  }

  /* ---------- 🧠 juftlash ---------- */
  function vMem() {
    const L = shuffle(pool('w')).slice(0, 6);
    if (L.length < 3) return notEnough();
    const cards = shuffle(L.flatMap((w) => [{ w, s: 'uz', t: w.uz }, { w, s: 'zh', t: w.zh }]));
    let open = [], done = 0, moves = 0, lock = false; const t0 = Date.now();
    app.innerHTML = head('🧠 记忆配对 · Juftlash', deckLabel()) + '<div class="prog"><span id="mv">步数 0</span><span id="pr">0 / ' + L.length + '</span></div><div class="mem" id="mg">' +
      cards.map((c, k) => '<button class="mc' + (c.s === 'zh' ? ' zh' : '') + '" data-k="' + k + '">' + esc(c.t) + '</button>').join('') + '</div>';
    bindHome();
    $$('.mc').forEach((b) => (b.onclick = () => {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      const c = cards[+b.dataset.k]; b.classList.add('open'); open.push([b, c]);
      if (c.s === 'uz') say(c.w, true);
      if (open.length < 2) return;
      moves++; $('#mv').textContent = '步数 ' + moves;
      const [[b1, c1], [b2, c2]] = open; open = [];
      if (c1.w === c2.w && c1.s !== c2.s) {
        b1.classList.add('done'); b2.classList.add('done'); done++; mark(c1.w, true); $('#pr').textContent = done + ' / ' + L.length;
        if (done === L.length) { const g = Math.max(6, 20 - Math.max(0, moves - L.length)); xp(g); setTimeout(() => finish('🧠', moves + ' 步 · ' + Math.round((Date.now() - t0) / 1000) + ' 秒', g), 500); }
      } else {
        lock = true; b1.classList.add('bad'); b2.classList.add('bad');
        setTimeout(() => { b1.classList.remove('open', 'bad'); b2.classList.remove('open', 'bad'); lock = false; }, 850);
      }
    }));
  }

  /* ---------- ✅ test: ikki yo'nalishda ---------- */
  function vQuiz(list, title) {
    const src = list || shuffle(pool('w')).slice(0, 10);
    if (!src.length || (!list && pool('w').length < 4)) return notEnough();
    let dir = LS.get('uzx_dir', 'uz'), i = 0, ok = 0, answered = false;
    const draw = () => {
      if (i >= src.length) return finish('✅', ok + ' / ' + src.length + ' 正确 · to\'g\'ri');
      const w = src[i];
      const same = (w.hsk ? H.filter((x) => x.lv === w.lv) : W).filter((x) => x.k === w.k);
      const others = shuffle(same.filter((x) => x !== w && x.zh !== w.zh && x.uz !== w.uz)).slice(0, 3);
      const opts = shuffle([w, ...others]);
      const q = dir === 'uz' ? '<div class="uzw">' + esc(w.uz) + '</div>' : '<div>' + zhHTML(w, true) + '</div>';
      app.innerHTML = head(title || '✅ 小测验 · Test', (title ? '' : deckLabel() + ' · ') + (i + 1) + ' / ' + src.length + ' · ✔ ' + ok) +
        '<div class="seg"><button data-d="uz" class="' + (dir === 'uz' ? 'on' : '') + '">O\'zbekcha → 中文</button><button data-d="zh" class="' + (dir === 'zh' ? 'on' : '') + '">中文 → O\'zbekcha</button></div>' +
        '<div class="card center">' + q + (dir === 'uz' ? '<div style="margin-top:8px">' + sayBtn(w) + '</div>' : '') + '</div>' +
        '<div class="opts">' + opts.map((o) => '<button class="opt' + (dir === 'uz' ? ' zh' : '') + '" data-o="' + esc(key(o)) + '">' + esc(dir === 'uz' ? o.zh : o.uz) + '</button>').join('') + '</div><div id="fb"></div>';
      bindHome(); bindSay(app);
      if (dir === 'uz') say(w, true);
      $$('[data-d]').forEach((b) => (b.onclick = () => { dir = b.dataset.d; LS.set('uzx_dir', dir); draw(); }));
      $$('[data-o]').forEach((b) => (b.onclick = () => {
        if (answered) return; answered = true;
        const right = b.dataset.o === key(w);
        $$('[data-o]').forEach((x) => { if (x.dataset.o === key(w)) x.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        mark(w, right); if (right) { ok++; xp(2); }
        if (dir === 'zh') say(w, true);
        $('#fb').innerHTML = '<div class="res ' + (right ? 'ok' : 'bad') + '">' + (right ? '🎉 对了！To\'g\'ri! +2 XP' : '😕 ' + esc(w.uz) + ' = ' + esc(w.zh)) + '</div><button class="btn primary block" style="margin-top:10px" id="nx">下一题 · Keyingi →</button>';
        $('#nx').onclick = () => { i++; answered = false; schedSave(); draw(); };
      }));
    };
    draw();
  }

  /* ---------- 🧩 gap tuzish: xitoycha gap → o'zbekcha so'zlarni tartib bilan ---------- */
  function vBuild() {
    const L = shuffle(pool('s').filter((s) => s.uz.split(/\s+/).length >= 2)).slice(0, 8);
    if (!L.length) return notEnough();
    let i = 0, ok = 0;
    const tok = (s) => s.replace(/[.!?,]/g, (m) => ' ' + m).split(/\s+/).filter((x) => x && !/^[.!?,]$/.test(x));
    const norm = (s) => s.toLowerCase().replace(/[.!?,]/g, '').replace(/\s+/g, ' ').trim();
    const draw = () => {
      if (i >= L.length) return finish('🧩', ok + ' / ' + L.length + ' 句正确');
      const s = L[i], parts = tok(s.uz), bank = shuffle(parts.map((t, k) => ({ t, k })));
      let ans = [], checked = false;
      const paint = () => {
        app.innerHTML = head('🧩 连词成句 · Gap tuzish', deckLabel() + ' · ' + (i + 1) + ' / ' + L.length) +
          '<div class="card center"><div>' + zhHTML(s, true) + '</div><div class="small muted" style="margin-top:6px">用乌兹别克语说 · O\'zbekcha tuzing</div></div>' +
          '<div class="chips ans" id="ans">' + ans.map((x, j) => '<button class="chip" data-a="' + j + '">' + esc(x.t) + '</button>').join('') + '</div>' +
          '<div class="chips" id="bank">' + bank.map((x) => '<button class="chip' + (ans.includes(x) ? ' used' : '') + '" data-b="' + x.k + '">' + esc(x.t) + '</button>').join('') + '</div>' +
          (checked ? '' : '<button class="btn primary block" id="ck"' + (ans.length === parts.length ? '' : ' disabled') + '>检查 · Tekshirish</button>') + '<div id="fb"></div>';
        bindHome();
        if (checked) return;
        $$('[data-b]', app).forEach((b) => (b.onclick = () => { const x = bank.find((y) => y.k === +b.dataset.b); if (!ans.includes(x)) { ans.push(x); paint(); } }));
        $$('[data-a]', app).forEach((b) => (b.onclick = () => { ans.splice(+b.dataset.a, 1); paint(); }));
        $('#ck').onclick = () => {
          checked = true; const right = norm(ans.map((x) => x.t).join(' ')) === norm(s.uz);
          mark(s, right); if (right) { ok++; xp(5); }
          paint();
          $('#fb').innerHTML = '<div class="card center" style="margin-top:6px"><div class="res ' + (right ? 'ok' : 'bad') + '">' + (right ? '🎉 完全正确！+5 XP' : '😕 正确答案 · To\'g\'ri javob:') + '</div><div class="uzw" style="font-size:21px;margin-top:6px">' + esc(s.uz) + '</div><div style="margin-top:8px">' + sayBtn(s) + '</div></div><button class="btn primary block" id="nx">下一句 · Keyingi →</button>';
          bindSay(app); say(s, true);
          $('#nx').onclick = () => { i++; schedSave(); draw(); };
        };
      };
      paint();
    };
    draw();
  }

  /* ---------- 🔁 takrorlash: barcha to'plamlardan muddati kelganlar ---------- */
  function vReview() {
    const due = shuffle(dueList()).sort((a, b) => (ST.miss[key(b)] || 0) - (ST.miss[key(a)] || 0)).slice(0, 12);
    if (!due.length) { app.innerHTML = head('🔁 复习 · Takrorlash', '') + '<div class="card done-box"><div class="big">' + dogSvg('cheer', 110) + '</div><b>今天没有要复习的单词！</b><p class="muted">Bugun takrorlash yo\'q — yangi so\'zlarni o\'ynang.</p><button class="btn primary" data-home>返回 · Orqaga</button></div>'; bindHome(); return; }
    vQuiz(due.filter((w) => w.k === 'w').concat(due.filter((w) => w.k === 's')), '🔁 复习 · Takrorlash');
  }

  /* ---------- 📖 lug'at ---------- */
  function vList() {
    let tab = 'w', q = '';
    const draw = () => {
      const L = pool(tab).filter((w) => !q || (w.uz + ' ' + w.zh + ' ' + (w.py || '')).toLowerCase().includes(q.toLowerCase()));
      app.innerHTML = head('📖 词表 · Lug\'at', deckLabel() + ' · ' + deckItems().length + ' 条') +
        '<div class="seg"><button data-t="w" class="' + (tab === 'w' ? 'on' : '') + '">单词 · So\'zlar (' + pool('w').length + ')</button><button data-t="s" class="' + (tab === 's' ? 'on' : '') + '">句子 · Gaplar (' + pool('s').length + ')</button></div>' +
        '<input class="input" id="q" style="font-size:16px;letter-spacing:0;text-transform:none;text-align:left" placeholder="🔍 搜索 · Qidirish" value="' + esc(q) + '">' +
        '<div class="card list" style="margin-top:10px">' + (L.slice(0, 400).map((w) => { const b = ST.box[key(w)] || 0;
          return '<div class="w">' + sayBtn(w) + '<div style="flex:1;min-width:0"><div class="uz">' + esc(w.uz) + '</div><div class="zh">' + esc(w.zh) + (w.py ? ' <span class="py">' + esc(w.py) + '</span>' : '') + '</div></div><span class="bx">' + (b >= 3 ? '✅' : b ? '★'.repeat(b) : '') + '</span></div>'; }).join('') || '<p class="muted center">没有结果 · Topilmadi</p>') + '</div>';
      bindHome(); bindSay(app);
      $$('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
      const inp = $('#q'); inp.oninput = () => { q = inp.value; const p = inp.selectionStart; draw(); const n = $('#q'); n.focus(); n.setSelectionRange(p, p); };
    };
    draw();
  }

  /* ---------- 🐶 kuchukcha sahifasi ---------- */
  let dogTab = 'hat', dogTry = null;
  const TREAT_UZ = { bone: 'suyak', jiaozi: 'chuchvara', bao: 'somsa', meat: 'go\'sht' };
  const EAT = [['Mazali!', '好吃！'], ['Rahmat!', '谢谢！'], ['Qornim to\'q.', '我吃饱了。'], ['Yana bering!', '还要！'], ['Sizni yaxshi ko\'raman!', '我爱你！'], ['Zo\'r!', '太棒了！']];
  function vDog() {
    if (!DOG) { app.innerHTML = head('🐶', '') + '<div class="empty">—</div>'; bindHome(); return; }
    const d = dog(), st = stage(), m = mood(), lv = love(d);
    let wear = d.wear.slice();
    const tr = dogTry && SHOP.find((x) => x.id === dogTry);
    if (tr) { wear = wear.filter((w) => DOG.slotOf(w) !== tr.cat); wear.push(tr.id); }
    const pct = st.next ? Math.round(((st.days - STAGES[st.i][0]) / (st.next[0] - STAGES[st.i][0])) * 100) : 100;
    const list = SHOP.filter((x) => x.cat === dogTab);
    app.innerHTML = head('🐶 ' + esc(d.name || '我的小狗') + ' <button class="btn sm" id="dName">✏️</button>', st.name + ' · ' + st.days + ' 天 · ' + st.days + ' kun') +
      '<div class="card dog-hero"><div class="dog-big" id="dBig">' + dogSvg(tr ? 'wow' : m, Math.round(190 * st.scale), wear) + '</div>' +
        '<div class="bubble big" id="dSay">' + (tr ? '👀 ' + esc(tr.name) + (d.items[tr.id] ? '' : ' — 🦴' + tr.price) : esc(MOOD_TXT[m][0]) + '<br><small>' + esc(MOOD_TXT[m][1]) + '</small>') + '</div>' +
        '<div class="mt-bar"><div class="small"><b>❤️ 亲密度 · Mehr</b> ' + lv + '/100</div><div class="bar"><i style="width:' + lv + '%;background:#ff6b8a"></i></div></div>' +
        '<div class="mt-bar"><div class="small"><b>🌱 ' + esc(st.name) + '</b> → ' + (st.next ? esc(st.next[1]) + ' (' + st.next[0] + ' 天)' : '🏆') + '</div><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="treats">' + DOG.TREATS.map(([id, ic, nm, pr]) => '<button class="treat" data-feed="' + id + '"' + ((d.bones || 0) < pr ? ' disabled' : '') + '><span>' + ic + '</span><b>' + esc(TREAT_UZ[id] || nm) + '</b><small>🦴' + pr + '</small></button>').join('') + '</div>' +
        '<p class="small muted center" style="margin:8px 0 0">每天学习，小狗就会长大 · Har kuni o\'qisangiz kuchukcha o\'sadi. XP → 🦴 suyak.</p></div>' +
      '<div class="sec"><h3>🛍 小狗商店 · Do\'kon</h3><span class="small muted">🦴 ' + (d.bones || 0) + ' · ' + SHOP.filter((x) => d.items[x.id]).length + '/' + SHOP.length + '</span></div>' +
      '<div class="dtabs">' + DOG.DOG_CATS.filter(([k]) => SHOP.some((x) => x.cat === k)).map(([k, n]) => '<button data-tab="' + k + '" class="' + (k === dogTab ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '</div>' +
      '<div class="shop">' + list.map((x) => {
        const has = !!d.items[x.id], on = d.wear.indexOf(x.id) >= 0;
        return '<div class="shop-it' + (on ? ' on' : '') + (dogTry === x.id ? ' try' : '') + '" data-try="' + x.id + '"><div class="pv">' + dogSvg('happy', 74, [x.id]) + '</div><b>' + esc(x.name) + '</b>' +
          (has ? '<button class="btn sm' + (on ? ' primary' : '') + '" data-wear="' + x.id + '">' + (on ? '已穿 ✓' : '穿上 · Kiyish') + '</button>' : '<button class="btn sm" data-buy="' + x.id + '"' + ((d.bones || 0) < x.price ? ' disabled' : '') + '>🦴 ' + x.price + '</button>') + '</div>';
      }).join('') + '</div><p class="small muted">点击物品可以试穿 · Buyumni bosing — kiyib ko\'rasiz. Buyum nomlari o\'zbekcha!</p>';
    bindHome();
    $('#dName').onclick = (e) => { e.stopPropagation(); const n = prompt('给小狗起名字 · Kuchukchaga ism qo\'ying', d.name || ''); if (n == null) return; d.name = n.trim().slice(0, 16); schedSave(); vDog(); };
    $('#dBig').onclick = () => { const w = dogWord(); if (!w) return; $('#dSay').innerHTML = '🐾 <b>' + esc(w.uz) + '</b> = ' + esc(w.zh); say(w, true); const b = $('#dBig'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); };
    $$('[data-tab]').forEach((b) => (b.onclick = () => { dogTab = b.dataset.tab; dogTry = null; vDog(); }));
    $$('[data-try]').forEach((el) => (el.onclick = () => { dogTry = dogTry === el.dataset.try ? null : el.dataset.try; vDog(); }));
    $$('[data-wear]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const id = b.dataset.wear; const cat = DOG.slotOf(id);
      if (d.wear.indexOf(id) >= 0) d.wear = d.wear.filter((w) => w !== id); else { d.wear = d.wear.filter((w) => DOG.slotOf(w) !== cat); d.wear.push(id); }
      dogTry = null; schedSave(); vDog(); }));
    $$('[data-buy]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const x = SHOP.find((y) => y.id === b.dataset.buy); if (!x || (d.bones || 0) < x.price) return;
      d.bones -= x.price; d.items[x.id] = Date.now(); d.wear = d.wear.filter((w) => DOG.slotOf(w) !== x.cat); d.wear.push(x.id); dogTry = null; schedSave(); toast('🎉 ' + x.name, 'ok'); vDog(); refreshTop(); }));
    $$('[data-feed]').forEach((b) => (b.onclick = () => {
      const t = DOG.TREATS.find((x) => x[0] === b.dataset.feed); if (!t || (d.bones || 0) < t[3]) return;
      d.bones -= t[3]; d.love = Math.min(100, love(d) + t[4]); d.loveAt = Date.now(); schedSave();
      const ph = EAT[Math.floor(Math.random() * EAT.length)];
      vDog(); refreshTop();
      $('#dSay').innerHTML = t[1] + ' <b>' + esc(ph[0]) + '</b> — ' + esc(ph[1]);
      const bg = $('#dBig'); bg.classList.add('hop');
    }));
  }

  function finish(ic, line, g) {
    schedSave(true);
    app.innerHTML = '<div class="card done-box"><div class="big">' + dogSvg('cheer', 120) + '</div><h2 style="margin:6px 0">' + ic + ' 太棒了！Barakalla!</h2><p class="muted">' + esc(line) + '</p>' +
      (g ? '<p class="res ok">+' + g + ' XP · 🦴 +' + Math.ceil(g / 2) + '</p>' : '') + '<div class="row" style="max-width:360px;margin:14px auto 0"><button class="btn" data-home>🏠 首页</button><button class="btn primary" id="again">🔄 再来一次</button></div></div>';
    bindHome(); $('#again').onclick = () => route(); refreshTop();
  }
  function notEnough() { app.innerHTML = head('', deckLabel()) + '<div class="empty">单词还不够 · So\'zlar hali yetarli emas<br><br><button class="btn" data-home>返回 · Orqaga</button></div>'; bindHome(); }

  boot();
})();
