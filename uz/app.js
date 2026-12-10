/* 乌兹别克语记忆 · O'zbekcha Xotira — Samarqand Konfutsiy instituti, o'zbek tili guruhi uchun.
   So'zlar Laoshi Zhuli testlaridan olingan (Supabase: uz_vocab). Kirish — Laoshi Zhuli shaxsiy kodi. */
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

  /* ---------- server ---------- */
  async function rpc(fn, args) {
    const r = await fetch(SB_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    const j = await r.json().catch(() => null);
    if (!r.ok) { const m = (j && (j.message || j.error)) || ('HTTP ' + r.status); throw Object.assign(new Error(m), { code: m }); }
    return j;
  }
  async function login(code) {
    const r = await fetch(SB_URL + '/functions/v1/student-auth', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.token) throw new Error(j.error === 'bad_code' ? '代码不正确 · Kod topilmadi' : '登录失败 · Kirib bo\'lmadi (' + (j.error || r.status) + ')');
    return j;
  }

  /* ---------- holat ---------- */
  let TOK = LS.get('uzx_tok', null), ME = null, W = [], BY = new Map();
  let ST = { box: {}, due: {}, miss: {}, seen: {} }, GAIN = 0, saveT = null;
  const known = () => W.filter((w) => (ST.box[w.id] || 0) >= 3).length;
  const dueList = () => { const now = Date.now(); return W.filter((w) => ST.seen[w.id] && (ST.due[w.id] || 0) <= now); };
  function mark(w, ok) {
    const b = ST.box[w.id] || 0;
    ST.seen[w.id] = 1;
    if (ok) { ST.box[w.id] = Math.min(5, b + 1); }
    else { ST.box[w.id] = 1; ST.miss[w.id] = (ST.miss[w.id] || 0) + 1; }
    ST.due[w.id] = Date.now() + BOXD[ST.box[w.id]] * DAY - 60000;
  }
  function xp(n) { GAIN += n; ME.xp += n; schedSave(); }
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

  /* ---------- ovoz: laoshi yozgan audio (bazada) yoki audio/ papkasidagi mp3 ---------- */
  let AU = null, AUIDX = null; const AUC = {}; let VOICE = LS.get('uzx_voice', 'f');
  async function audioIndex() { if (AUIDX) return AUIDX; try { AUIDX = new Set(await (await fetch('audio/index.json', { cache: 'no-cache' })).json()); } catch (e) { AUIDX = new Set(); } return AUIDX; }
  const fileOf = (w) => (w.k === 's' ? 'gap-' : 'soz-') + String(w.id).padStart(3, '0') + '.mp3';
  const hasAudio = (w) => w.a || (AUIDX && AUIDX.has(fileOf(w)));
  async function say(w, btn) {
    try {
      if (AU) AU.pause();
      let src = AUC[w.id];
      if (!src && w.a) { const r = await rpc('uz_audio', { p_tok: TOK, p_id: w.id }); if (r && r.a) src = AUC[w.id] = 'data:' + (r.m || 'audio/mpeg') + ';base64,' + r.a; }
      if (!src && (await audioIndex()).has(fileOf(w))) src = 'audio/' + VOICE + '/' + fileOf(w);
      if (!src) return toast('暂无录音 · Hali ovoz yozilmagan');
      AU = new Audio(src); if (btn) btn.classList.add('on'); await AU.play();
    } catch (e) { toast('无法播放 · Ovoz ochilmadi', 'bad'); }
  }
  const sayBtn = (w) => '<button class="say' + (hasAudio(w) ? '' : ' off') + '" data-say="' + w.id + '" title="Tinglash">🔊</button>';
  const bindSay = (root) => $$('[data-say]', root).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); say(BY.get(+b.dataset.say), b); }));

  /* ---------- kirish ---------- */
  function vLogin(err) {
    $('#topR').innerHTML = '';
    app.innerHTML = '<div class="card center" style="margin-top:30px"><div style="font-size:54px">🇺🇿</div><h2 style="margin:6px 0 4px">欢迎！Xush kelibsiz!</h2>' +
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
    W = ME.words || []; BY = new Map(W.map((w) => [w.id, w]));
    ST = Object.assign({ box: {}, due: {}, miss: {}, seen: {} }, ME.state || {});
    const loc = LS.get('uzx_state_' + ME.sid, null);
    if (loc && loc.gain > 0) { ST = loc.st; GAIN = loc.gain; flush(); }        // internetsiz yig'ilgan XP
    await audioIndex();
    $('#topR').innerHTML = '<button class="btn sm" id="voice" title="声音 · Ovoz">' + (VOICE === 'f' ? '👩' : '👨') + '</button><span class="pill">⭐ <b id="xpTop">' + ME.xp + '</b> XP</span><button class="btn sm" id="out" title="退出 · Chiqish">退出</button>';
    $('#voice').onclick = () => { VOICE = VOICE === 'f' ? 'm' : 'f'; LS.set('uzx_voice', VOICE); $('#voice').textContent = VOICE === 'f' ? '👩' : '👨'; toast(VOICE === 'f' ? '👩 女声 · Ayol ovozi' : '👨 男声 · Erkak ovozi'); const w = W.find((x) => hasAudio(x)); if (w) say(w); };
    $('#out').onclick = () => { if (!confirm('退出？Chiqasizmi?')) return; flush(); LS.del('uzx_tok'); TOK = null; ME = null; vLogin(); };
    route();
  }

  /* ---------- yo'nalish ---------- */
  const go = (h) => { location.hash = h; };
  addEventListener('hashchange', () => ME && route());
  function route() {
    if (AU) AU.pause();
    const h = location.hash.slice(1);
    const v = { cards: vCards, mem: vMem, quiz: vQuiz, build: vBuild, review: vReview, list: vList }[h] || vHome;
    v(); scrollTo(0, 0);
    const x = $('#xpTop'); if (x) x.textContent = ME.xp;
  }
  const head = (t, s) => '<div class="head"><button class="icon-btn" data-home>‹</button><div class="t"><b>' + t + '</b><span>' + (s || '') + '</span></div></div>';
  const bindHome = () => $$('[data-home]').forEach((b) => (b.onclick = () => { flush(); go(''); }));
  const pool = (k) => W.filter((w) => !k || w.k === k);

  /* ---------- bosh sahifa ---------- */
  function vHome() {
    const words = pool('w'), sents = pool('s'), due = dueList().length, kn = known();
    const r = ME.rank || [];
    app.innerHTML =
      '<div class="card"><div class="hello"><div class="ava">' + esc(ME.avatar || '🙂') + '</div><div><b style="font-size:18px">你好，' + esc(ME.name) + '！</b><div class="small muted">' + esc(ME.group ? ME.group.name : '') + '</div></div></div>' +
        '<div class="stats"><div class="stat"><b>' + ME.xp + '</b><span>XP</span></div><div class="stat"><b>' + kn + '/' + W.length + '</b><span>已掌握 · bilaman</span></div><div class="stat"><b>' + due + '</b><span>待复习 · takror</span></div></div>' +
        '<div class="bar"><i style="width:' + (W.length ? Math.round(100 * kn / W.length) : 0) + '%"></i></div></div>' +
      '<div class="modes">' +
        (due ? '<button class="mode hot" data-go="review"><span class="ic">🔁</span><b>复习 · Takrorlash</b><span>' + due + ' 个词今天要复习</span></button>' : '') +
        '<button class="mode" data-go="cards"><span class="ic">🃏</span><b>单词卡 · Kartochkalar</b><span>翻卡记单词 · ' + words.length + ' 词</span></button>' +
        '<button class="mode" data-go="mem"><span class="ic">🧠</span><b>记忆配对 · Juftlash</b><span>乌兹别克语 ↔ 中文</span></button>' +
        '<button class="mode" data-go="quiz"><span class="ic">✅</span><b>小测验 · Test</b><span>选择正确的意思</span></button>' +
        '<button class="mode" data-go="build"><span class="ic">🧩</span><b>连词成句 · Gap tuzish</b><span>' + sents.length + ' 个句子</span></button>' +
        '<button class="mode" data-go="list"><span class="ic">📖</span><b>词表 · Lug\'at</b><span>全部单词和句子</span></button>' +
      '</div>' +
      (r.length ? '<div class="sec"><h3>🏆 本周排行 · Haftalik reyting</h3></div><div class="card rank">' + r.slice(0, 10).map((x, i) => '<div class="r' + (x.me ? ' me' : '') + '"><span class="n">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span>' + esc(x.avatar || '🙂') + '</span><span class="nm">' + esc(x.name) + '</span><b>' + x.wxp + '</b><span class="small muted">/ ' + x.xp + '</span></div>').join('') + '</div>' : '') +
      '<p class="small muted center">单词来自老师的测验 · So\'zlar ustozingiz testlaridan olingan</p>';
    $$('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));
  }

  /* ---------- 🃏 kartochkalar ---------- */
  function vCards() {
    const L = shuffle(pool('w')).sort((a, b) => (ST.box[a.id] || 0) - (ST.box[b.id] || 0)).slice(0, 15);
    let i = 0, flip = false, okN = 0;
    const draw = () => {
      if (i >= L.length) return finish('🃏', '复习了 ' + L.length + ' 张卡 · ' + L.length + ' ta karta', okN);
      const w = L[i];
      app.innerHTML = head('🃏 单词卡 · Kartochkalar', (i + 1) + ' / ' + L.length) +
        '<div class="card flash" id="fc">' + (flip
          ? '<div class="uzw">' + esc(w.uz) + '</div><div class="zhw">' + esc(w.zh) + '</div>' + sayBtn(w)
          : '<div class="uzw">' + esc(w.uz) + '</div>' + sayBtn(w) + '<div class="hint">点击翻卡 · bosing — tarjimasi</div>') + '</div>' +
        (flip ? '<div class="row"><button class="btn" id="no">😕 不认识 · Bilmayman</button><button class="btn primary" id="yes">😊 认识 · Bilaman</button></div>' : '');
      bindHome(); bindSay(app);
      $('#fc').onclick = () => { if (!flip) { flip = true; draw(); } };
      if (flip) {
        $('#no').onclick = () => { mark(w, false); next(); };
        $('#yes').onclick = () => { mark(w, true); okN++; xp(1); next(); };
      }
      if (!flip && hasAudio(w)) say(w);
    };
    const next = () => { i++; flip = false; schedSave(); draw(); };
    draw();
  }

  /* ---------- 🧠 xotira o'yini: o'zbekcha ↔ xitoycha juftlari ---------- */
  function vMem() {
    const N = 6;
    const L = shuffle(pool('w')).slice(0, N);
    if (L.length < 3) return notEnough();
    const cards = shuffle(L.flatMap((w) => [{ w, s: 'uz', t: w.uz }, { w, s: 'zh', t: w.zh }]));
    let open = [], done = 0, moves = 0, lock = false; const t0 = Date.now();
    app.innerHTML = head('🧠 记忆配对 · Juftlash', '找到乌兹别克语和中文的配对') + '<div class="prog"><span id="mv">步数 0</span><span id="pr">0 / ' + L.length + '</span></div><div class="mem" id="mg">' +
      cards.map((c, k) => '<button class="mc' + (c.s === 'zh' ? ' zh' : '') + '" data-k="' + k + '">' + esc(c.t) + '</button>').join('') + '</div>';
    bindHome();
    $$('.mc').forEach((b) => (b.onclick = () => {
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      const c = cards[+b.dataset.k]; b.classList.add('open'); open.push([b, c]);
      if (c.s === 'uz' && hasAudio(c.w)) say(c.w);
      if (open.length < 2) return;
      moves++; $('#mv').textContent = '步数 ' + moves;
      const [[b1, c1], [b2, c2]] = open; open = [];
      if (c1.w.id === c2.w.id && c1.s !== c2.s) {
        b1.classList.add('done'); b2.classList.add('done'); done++; mark(c1.w, true); $('#pr').textContent = done + ' / ' + L.length;
        if (done === L.length) { const g = Math.max(6, 20 - Math.max(0, moves - L.length)); xp(g); setTimeout(() => finish('🧠', moves + ' 步 · ' + Math.round((Date.now() - t0) / 1000) + ' 秒', null, g), 500); }
      } else {
        lock = true; b1.classList.add('bad'); b2.classList.add('bad');
        setTimeout(() => { b1.classList.remove('open', 'bad'); b2.classList.remove('open', 'bad'); lock = false; }, 850);
      }
    }));
  }

  /* ---------- ✅ test: ikki yo'nalishda ---------- */
  function vQuiz(list, title) {
    const src = list || shuffle(pool('w')).slice(0, 10);
    if (src.length < 1 || pool('w').length < 4) return notEnough();
    let dir = LS.get('uzx_dir', 'uz'), i = 0, ok = 0, answered = false;
    const draw = () => {
      if (i >= src.length) return finish('✅', ok + ' / ' + src.length + ' 正确 · to\'g\'ri', ok);
      const w = src[i];
      const others = shuffle(pool(w.k).filter((x) => x.id !== w.id && x.zh !== w.zh && x.uz !== w.uz)).slice(0, 3);
      const opts = shuffle([w, ...others]);
      const q = dir === 'uz' ? '<div class="uzw">' + esc(w.uz) + '</div>' : '<div class="zhw">' + esc(w.zh) + '</div>';
      app.innerHTML = head(title || '✅ 小测验 · Test', (i + 1) + ' / ' + src.length + ' · ✔ ' + ok) +
        (list ? '' : '<div class="seg"><button data-d="uz" class="' + (dir === 'uz' ? 'on' : '') + '">O\'zbekcha → 中文</button><button data-d="zh" class="' + (dir === 'zh' ? 'on' : '') + '">中文 → O\'zbekcha</button></div>') +
        '<div class="card center">' + q + '<div style="margin-top:8px">' + sayBtn(w) + '</div></div>' +
        '<div class="opts">' + opts.map((o) => '<button class="opt' + (dir === 'uz' ? ' zh' : '') + '" data-o="' + o.id + '">' + esc(dir === 'uz' ? o.zh : o.uz) + '</button>').join('') + '</div><div id="fb"></div>';
      bindHome(); bindSay(app);
      $$('[data-d]').forEach((b) => (b.onclick = () => { dir = b.dataset.d; LS.set('uzx_dir', dir); draw(); }));
      $$('[data-o]').forEach((b) => (b.onclick = () => {
        if (answered) return; answered = true;
        const right = +b.dataset.o === w.id;
        $$('[data-o]').forEach((x) => { if (+x.dataset.o === w.id) x.classList.add('right'); });
        if (!right) b.classList.add('wrong');
        mark(w, right); if (right) { ok++; xp(2); }
        if (hasAudio(w)) say(w);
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
      if (i >= L.length) return finish('🧩', ok + ' / ' + L.length + ' 句正确', ok);
      const s = L[i], parts = tok(s.uz), bank = shuffle(parts.map((t, k) => ({ t, k })));
      let ans = [], checked = false;
      const paint = () => {
        app.innerHTML = head('🧩 连词成句 · Gap tuzish', (i + 1) + ' / ' + L.length) +
          '<div class="card center"><div class="zhw">' + esc(s.zh) + '</div><div class="small muted" style="margin-top:6px">用乌兹别克语说 · O\'zbekcha tuzing</div></div>' +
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
          bindSay(app); if (hasAudio(s)) say(s);
          $('#nx').onclick = () => { i++; schedSave(); draw(); };
        };
      };
      paint();
    };
    draw();
  }

  /* ---------- 🔁 takrorlash: muddati kelgan + ko'p xato qilinganlar ---------- */
  function vReview() {
    const due = shuffle(dueList()).sort((a, b) => (ST.miss[b.id] || 0) - (ST.miss[a.id] || 0)).slice(0, 12);
    if (!due.length) { app.innerHTML = head('🔁 复习 · Takrorlash', '') + '<div class="card done-box"><div class="big">🎉</div><b>今天没有要复习的单词！</b><p class="muted">Bugun takrorlash yo\'q — yangi so\'zlarni o\'ynang.</p><button class="btn primary" data-home>返回 · Orqaga</button></div>'; bindHome(); return; }
    vQuiz(due.filter((w) => w.k === 'w').concat(due.filter((w) => w.k === 's')), '🔁 复习 · Takrorlash');
  }

  /* ---------- 📖 lug'at ---------- */
  function vList() {
    let tab = 'w', q = '';
    const draw = () => {
      const L = pool(tab).filter((w) => !q || (w.uz + ' ' + w.zh).toLowerCase().includes(q.toLowerCase()));
      app.innerHTML = head('📖 词表 · Lug\'at', W.length + ' 条') +
        '<div class="seg"><button data-t="w" class="' + (tab === 'w' ? 'on' : '') + '">单词 · So\'zlar (' + pool('w').length + ')</button><button data-t="s" class="' + (tab === 's' ? 'on' : '') + '">句子 · Gaplar (' + pool('s').length + ')</button></div>' +
        '<input class="input" id="q" style="font-size:16px;letter-spacing:0;text-transform:none;text-align:left" placeholder="🔍 搜索 · Qidirish" value="' + esc(q) + '">' +
        '<div class="card list" style="margin-top:10px">' + (L.map((w) => { const b = ST.box[w.id] || 0;
          return '<div class="w">' + sayBtn(w) + '<div style="flex:1;min-width:0"><div class="uz">' + esc(w.uz) + '</div><div class="zh">' + esc(w.zh) + '</div></div><span class="bx">' + (b >= 3 ? '✅' : b ? '★'.repeat(b) : '') + '</span></div>'; }).join('') || '<p class="muted center">没有结果 · Topilmadi</p>') + '</div>';
      bindHome(); bindSay(app);
      $$('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
      const inp = $('#q'); inp.oninput = () => { q = inp.value; const p = inp.selectionStart; draw(); const n = $('#q'); n.focus(); n.setSelectionRange(p, p); };
    };
    draw();
  }

  function finish(ic, line, ok, g) {
    schedSave(true);
    app.innerHTML = '<div class="card done-box"><div class="big">' + ic + '</div><h2 style="margin:6px 0">太棒了！Barakalla!</h2><p class="muted">' + esc(line) + '</p>' +
      (g ? '<p class="res ok">+' + g + ' XP</p>' : '') + '<div class="row" style="max-width:360px;margin:14px auto 0"><button class="btn" data-home>🏠 首页</button><button class="btn primary" id="again">🔄 再来一次</button></div></div>';
    bindHome(); $('#again').onclick = () => route();
  }
  function notEnough() { app.innerHTML = head('', '') + '<div class="empty">单词还不够 · So\'zlar hali yetarli emas</div>'; bindHome(); }

  boot();
})();
