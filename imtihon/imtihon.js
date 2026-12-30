/* 🌐 Onlayn mashq imtihoni (o'quvchi). Kirish: imtihon kodi + 考生序号 + parol; server: tools/onlayn.sql, fayllar: tools/onlayn.ts.
   Savol betlari va audio telefonga SHIFRLANGAN holda oldindan yuklanadi, bo'lim kaliti bo'lim boshlanganda keladi. Vaqtni server sanaydi.
   Skrinshotni sayt to'xtata olmaydi: betda ism va raqam xira turadi, oynadan chiqishlar laoshiga ko'rinadi. */
(function () {
'use strict';
const root = document.getElementById('n'), K = window.QSir, B = window.QBet, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), RV = 1, LET = 'ABCDEFGHIJ';
const SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', KEY = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
const LG = { uz: 'O‘zb', ru: 'Рус', en: 'Eng', zh: '中文' }; let L = 'uz';
try { L = localStorage.getItem('ci.lang') || ({ ru: 'ru', en: 'en', zh: 'zh' })[navigator.language.slice(0, 2)] || 'uz'; } catch (e) {} if (!LG[L]) L = 'uz'; document.documentElement.lang = L;
const Z = (uz, ru, en, zh) => ({ uz, ru, en, zh })[L], ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const SEC = () => ({ l: ['听力', Z('Tinglash', 'Аудирование', 'Listening', '')], f: ['检查答案', Z('Tinglash javoblarini tekshirish', 'Проверка ответов аудирования', 'Check your listening answers', '')], r: ['阅读', Z('O‘qish', 'Чтение', 'Reading', '')], w: ['书写', Z('Yozish', 'Письмо', 'Writing', '')] }), sn = k => SEC()[k][0] + (L === 'zh' ? '' : ' · ' + SEC()[k][1]);
let V = { c: '', n: '', p: '' }, tok = '', M = null, X = null, off = 0, rtt = 1e9, view = 'form', ent = false, timer = 0, poll = 0, A = {}, dirty = {}, out = 0, aw = 0, as = 0, busy = false, bad = false, page = {}, zoom = +ls.get('lz.onl.z') || 1, now = null, wl = null;
const F = {}, PG = {}, T = () => Date.now() + off;   // F: shifrlangan fayllar; PG: ochilgan betlar

/* ---------- server ---------- */
async function rpc(fn, a) {
  const t0 = Date.now(), r = await fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(a), signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error('net');
  const j = await r.json(), t1 = Date.now(); if (j.now && t1 - t0 < rtt + 40) { rtt = Math.min(rtt, t1 - t0); off = j.now - (t0 + t1) / 2; } return j;
}
const op = async (o, d) => { const j = await rpc('s_onl', { p_tok: tok, p_op: o, p_d: d || {} }); if (j.err === 'token') { kicked(); throw Error('token'); } take(j); return j; };
const sk = () => 'lz.onl.' + M.code + '.' + M.no;
function take(j) {
  if (!j.tl) return; const was = X && X.tl[0] && X.tl[0][1], nx = j.tl[0] && j.tl[0][1]; X = { ...X, ...j, keys: { ...(X && X.keys), ...j.keys } };
  if (M && nx !== was) { const s = ls.get(sk()); if (nx && s && s.t === nx) { aw = s.aw || 0; as = s.as || 0; dirty = { ...s.d }; A = { ...A, ...s.d }; } else if (was) { A = {}; dirty = {}; aw = as = 0; } }   // laoshi «boshidan» qilsa eski javoblar qaytmaydi
}
const keepLocal = () => { if (X && X.tl[0]) ls.set(sk(), { t: X.tl[0][1], d: dirty, aw, as }); };
async function flush(fin) {
  if (busy && !fin) return; while (busy) await new Promise(r => setTimeout(r, 150)); clearTimeout(flush.t); const d = { ...dirty }; if (!fin && !Object.keys(d).length && flush.w === aw) return; busy = true;
  try { const j = await op(fin ? 'fin' : 'sv', { a: d, aw, as: Math.round(as) }); if (j.err === 'closed') bad = false; Object.keys(d).forEach(k => { if (dirty[k] === d[k]) delete dirty[k]; }); flush.w = aw; keepLocal(); bad = false; return j; }
  catch (e) { if (e.message !== 'token') { bad = true; flush.t = setTimeout(flush, 4000); } if (fin) throw e; } finally { busy = false; saved(); if (!bad && Object.keys(dirty).length) { clearTimeout(flush.t); flush.t = setTimeout(flush, 800); } }
}
const saved = () => { const e = document.getElementById('sv'); if (!e) return; const n = Object.keys(dirty).length; e.className = 'sv' + (bad ? ' n' : ''); e.textContent = bad ? '⚠ ' + Z('Internet yo‘q', 'Нет сети', 'Offline', '网络断开') : n ? '…' : '✓ ' + Z('Saqlandi', 'Сохранено', 'Saved', '已保存'); };
function set(n, v) { const k = 'q' + String(n).padStart(3, '0'), empty = v == null || Array.isArray(v) && !v.length || v.text === ''; if (empty) { delete A[k]; dirty[k] = null; } else { A[k] = v.text != null ? v : { v }; dirty[k] = A[k]; } keepLocal(); saved(); clearTimeout(flush.t); flush.t = setTimeout(flush, v && v.text != null ? 1800 : 900); }
const val = n => { const a = A['q' + String(n).padStart(3, '0')]; return a ? a.text != null ? a.text : a.v : null; };

/* ---------- kirish ---------- */
const tabs = () => `<nav class="lg">${Object.entries(LG).map(([k, n]) => `<button data-l="${k}" class="${k === L ? 'on' : ''}">${n}</button>`).join('')}</nav>`;
function form(err) {
  view = 'form'; document.body.className = ''; root.innerHTML = tabs() + `<form class="c"><h1>${Z('HSK mashq imtihoni', 'Пробный экзамен HSK', 'HSK mock exam', 'HSK 模拟考试')}<small>${L === 'zh' ? '在线考试' : 'HSK 模拟考试 · 在线'}</small></h1><p>${Z('Uchalasi ham ruxsatnomangizda yozilgan.', 'Все три указаны в вашем пропуске.', 'All three are printed on your ticket.', '以下信息均印在准考证上。')}</p>
  <label for="c">${Z('Imtihon kodi', 'Код экзамена', 'Exam code', '考试代码')}</label><input id="c" value="${esc(V.c)}" placeholder="M4-00000" autocomplete="off" autocapitalize="characters" maxlength="10">
  <label for="k">${Z('Raqamingiz', 'Ваш номер', 'Your number', '考生序号')}${L === 'zh' ? '' : ' (考生序号)'}</label><input id="k" value="${esc(V.n)}" placeholder="00001" inputmode="numeric" autocomplete="off" maxlength="5">
  <label for="p">${Z('Parol', 'Пароль', 'Password', '密码')}</label><input id="p" value="${esc(V.p)}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10">
  <div class="e" role="alert">${esc(err || '')}</div><button class="b">${Z('Kirish', 'Войти', 'Sign in', '进入')}</button></form>`;
}
async function login() {
  const c = K.normCode(V.c), n = parseInt(V.n, 10), p = K.normPw(V.p), b = root.querySelector('.b'); if (!c || !(n > 0) || p.length !== 8) return form(Z('Kod, raqam va parolni ruxsatnomadagidek yozing.', 'Введите код, номер и пароль как в пропуске.', 'Enter the code, number and password exactly as on your ticket.', '请按准考证填写代码、序号和密码。'));
  if (b) { b.disabled = true; b.textContent = '⏳'; }
  try {
    const j = await rpc('s_onl_in', { p_code: c, p_no: n, p_a: await K.pass(c, n, p) }); if (j.err) return form(Z('Kod, raqam yoki parol noto‘g‘ri, yoki sizga onlayn imtihon ochilmagan.', 'Неверный код, номер или пароль, либо онлайн-экзамен вам не открыт.', 'Wrong code, number or password, or the online exam is not open for you.', '代码、序号或密码错误，或未为您开通在线考试。'));
    V = { c, n: String(n).padStart(5, '0'), p }; tok = j.tok; ls.set('lz.onl', { c, n: V.n, tok }); try { sessionStorage.setItem('lz.onl.p', p); } catch (e) {} open(j);
  } catch (e) { form(Z('Internetga ulanib bo‘lmadi. Qayta urinib ko‘ring.', 'Нет соединения. Попробуйте ещё раз.', 'Could not connect. Try again.', '网络连接失败，请重试。')); }
}
function open(j) { M = { code: j.code, title: j.title, lv: j.lv, name: j.name, no: j.no, mode: j.mode, plan: j.plan, rows: j.rows, aud: j.aud, dur: j.dur, q: B.items(j.rows) }; X = null; A = { ...j.ans }; dirty = {}; aw = as = 0; ent = false; take(j); clearInterval(timer); timer = setInterval(tick, 250); route(); loop(); }
function logout() { ls.set('lz.onl', null); try { sessionStorage.removeItem('lz.onl.p'); } catch (e) {} clearInterval(timer); clearTimeout(poll); stopAud(); tok = ''; M = X = null; V = { c: V.c, n: '', p: '' }; for (const k in F) delete F[k]; for (const k in PG) delete PG[k]; form(); }
function kicked() { clearInterval(timer); clearTimeout(poll); stopAud(); view = 'kick'; document.body.className = ''; root.innerHTML = tabs() + `<div class="c"><h1>${Z('Imtihon boshqa qurilmada ochildi', 'Экзамен открыт на другом устройстве', 'The exam was opened on another device', '考试已在其他设备上打开')}</h1><p>${Z('Bitta kod bir vaqtda faqat bitta qurilmada ishlaydi. Shu yerda davom etsangiz, u yerdagisi yopiladi. Javoblaringiz saqlangan.', 'Один код работает только на одном устройстве. Если продолжить здесь, там экзамен закроется. Ответы сохранены.', 'One code works on one device at a time. If you continue here, the other one closes. Your answers are saved.', '一个代码同时只能在一台设备上使用。在此继续后，另一台将关闭。您的答案已保存。')}</p><button class="b" data-a="re">${Z('Shu yerda davom etish', 'Продолжить здесь', 'Continue here', '在此设备继续')}</button><button class="b g" data-a="out">${Z('Chiqish', 'Выйти', 'Sign out', '退出')}</button></div>`; }

/* ---------- yo'nalish ---------- */
const st = () => { if (!X || !X.tl.length) return null; const t = T(), i = X.tl.findIndex(x => t < x[2]); return i < 0 ? { end: true } : t < X.tl[0][1] ? { pre: X.tl[0][1] - t } : { i, s: X.tl[i][0], a: X.tl[i][1], b: X.tl[i][2] }; };
function route() {
  if (!M) return form(); if (X.done) return done(); if (!X.agreed) return rules(); const s = st(); if (s && s.end) return over(); if (!ent) return prep(); if (!s || s.pre != null) return wait(); return exam(s);
}
async function loop() {
  clearTimeout(poll); if (!M || view === 'kick') return; try { if (view !== 'form' && !X.done && !busy) { const was = [X.done, X.tl.length, X.stop, JSON.stringify(X.tl)].join(); await op('st'); if (was !== [X.done, X.tl.length, X.stop, JSON.stringify(X.tl)].join()) route(); if (bad) flush(); } } catch (e) { if (e.message === 'token') return; }
  const s = st(), need = s && s.s && !X.keys[s.s === 'f' ? 'l' : s.s]; poll = setTimeout(loop, need ? 2000 : s && s.s ? s.b - T() < 40000 ? 6000 : 20000 : view === 'rules' ? 15000 : 3000);
}
let last = '';
function tick() {
  if (!M || !X) return; const s = st(), k = JSON.stringify([view === 'exam' || view === 'wait' || view === 'prep', s && (s.s || (s.end ? 'end' : 'pre')), s && s.i]); if (s && s.s && ent && view === 'exam') return k !== last ? (last = k, stage(s)) : live(s);
  if (k !== last) { last = k; if (view === 'wait' || view === 'prep' || view === 'exam') route(); }
  if (view === 'wait' && s && s.pre != null) { const e = document.getElementById('cd'); if (e) e.textContent = Math.ceil(s.pre / 1000); }
}

/* ---------- qoidalar va rozilik ---------- */
const mins = s => Math.round(s / 60) || 1, dt = ms => { const d = new Date(ms), z = n => String(n).padStart(2, '0'); return `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}`; };
const who = () => `<div class="who"><div><b>${esc(M.name)}</b><small>考生序号 ${V.n} · ${esc(M.code)}</small></div><button data-a="out">${Z('Bu men emas', 'Это не я', 'This is not me', '不是我')}</button></div>`;
function rules() {
  view = 'rules'; document.body.className = ''; const fr = M.mode === 'free', R = [
    fr ? Z(`Imtihonni ${dt(X.from)} dan ${dt(X.to)} gacha istalgan vaqtda o‘zingiz boshlaysiz, faqat bir marta.`, `Вы сами начинаете экзамен в любое время с ${dt(X.from)} до ${dt(X.to)}, только один раз.`, `You start the exam yourself any time from ${dt(X.from)} to ${dt(X.to)}, once only.`, `您可在 ${dt(X.from)} 至 ${dt(X.to)} 之间自行开始，仅限一次。`) : Z('Imtihonni laoshi boshlaydi, hammada bir vaqtda ochiladi.', 'Экзамен начинает преподаватель, он откроется у всех одновременно.', 'The teacher starts the exam and it opens for everyone at once.', '由老师统一开始，所有考生同时进入。'),
    Z('Vaqtni server sanaydi. Internet uzilsa yoki sahifa yopilsa ham vaqt to‘xtamaydi, shu kod bilan qayta kirib davom etasiz.', 'Время считает сервер. Оно не останавливается, даже если пропал интернет или закрылась страница. Войдите с тем же кодом и продолжайте.', 'The server keeps the time. It does not stop if you lose the internet or close the page; sign in with the same code and carry on.', '由服务器计时。断网或关闭页面时计时不停，可用同一代码重新进入继续作答。'),
    fr ? Z('Bo‘lim vaqti tugasa yoki uni o‘zingiz tugatsangiz, unga qaytib bo‘lmaydi.', 'Когда время раздела вышло или вы завершили его сами, вернуться нельзя.', 'Once a section’s time is up, or you finish it yourself, you cannot go back.', '某部分时间到或您自行结束后，不能返回。') : Z('Bo‘lim vaqti tugagach, keyingisi o‘zi ochiladi. Orqaga qaytib bo‘lmaydi.', 'Когда время раздела выходит, следующий открывается сам. Вернуться нельзя.', 'When a section’s time is up, the next one opens by itself. You cannot go back.', '每部分时间到后自动进入下一部分，不能返回。'),
    ...(M.plan.some(p => p[0] === 'l') ? [Z('Tinglash audiosi bir marta yangraydi. Uni to‘xtatib yoki orqaga qaytarib bo‘lmaydi.', 'Аудио звучит один раз. Его нельзя остановить или перемотать.', 'The listening audio plays once. It cannot be paused or rewound.', '听力只播放一次，不能暂停或倒回。')] : []),
    Z('Javoblarni o‘zim topaman: lug‘at, tarjimon, sun’iy intellekt va boshqa odam yordamisiz.', 'Отвечаю сам(а): без словаря, переводчика, ИИ и чужой помощи.', 'I answer on my own: no dictionary, translator, AI or help from others.', '独立作答：不使用词典、翻译、人工智能，也不求助他人。'),
    Z('Imtihon oynasidan chiqsam (boshqa ilova yoki varaq), bu yozib boriladi va laoshiga ko‘rinadi.', 'Если я выйду из окна экзамена (другое приложение или вкладка), это записывается и видно преподавателю.', 'If I leave the exam window (another app or tab), it is recorded and the teacher sees it.', '离开考试页面（切换应用或标签页）会被记录，老师可以看到。'),
    Z('Savollarni suratga olmayman, ko‘chirmayman va boshqalarga bermayman.', 'Не фотографирую, не копирую и не передаю вопросы другим.', 'I will not photograph, copy or share the questions.', '不拍摄、不复制、不外传试题。'),
    Z('Laoshi mening ismim, javoblarim, topshirgan vaqtim va oynadan chiqishlarimni ko‘radi. Kamera va mikrofon ishlatilmaydi.', 'Преподаватель видит моё имя, ответы, время сдачи и выходы из окна. Камера и микрофон не используются.', 'The teacher sees my name, answers, times and window exits. The camera and microphone are not used.', '老师可看到我的姓名、答案、作答时间和离开页面记录。不使用摄像头和麦克风。'),
    Z('Bu mashq imtihoni. Natijada «onlayn topshirilgan» deb yoziladi, u rasmiy HSK natijasi emas.', 'Это пробный экзамен. В результате будет указано «сдано онлайн», это не официальный результат HSK.', 'This is a practice exam. The result is marked “taken online” and is not an official HSK result.', '本考试为模拟考试，成绩会注明“在线完成”，非 HSK 官方成绩。')];
  root.innerHTML = tabs() + `<div class="c"><h1>${esc(M.title)}</h1>${who()}<h2>⏱ ${Z('Vaqt', 'Время', 'Time', '时间')}</h2><table class="tm">${M.plan.map(([s, d]) => `<tr><td>${sn(s)}</td><td>${mins(d)} ${Z('daqiqa', 'мин', 'min', '分钟')}</td></tr>`).join('')}<tr><td><b>${Z('Jami', 'Всего', 'Total', '合计')}</b></td><td>${mins(M.plan.reduce((a, p) => a + p[1], 0))} ${Z('daqiqa', 'мин', 'min', '分钟')}</td></tr></table>
  <h2>📋 ${Z('Qoidalar', 'Правила', 'Rules', '考试规则')}</h2><ol class="ru">${R.map(r => `<li>${r}</li>`).join('')}</ol><label class="ok"><input type="checkbox" id="ag"><span>${Z('Bu menman. Vaqt va qoidalarni o‘qidim, roziman.', 'Это я. Я прочитал(а) время и правила и согласен(на).', 'This is me. I have read the timing and the rules, and I agree.', '本人确认身份无误，已阅读考试时间和规则并同意遵守。')}</span></label><div class="e" role="alert"></div><button class="b" data-a="agree" id="agb" disabled>${Z('Roziman, davom etish', 'Согласен(на), продолжить', 'I agree, continue', '同意并继续')}</button></div>`;
}

/* ---------- tayyorlik: fayllar va ovoz ---------- */
const aud = new Audio(); aud.preload = 'auto'; aud.setAttribute('playsinline', ''); let snd = false, tested = false;
const beep = () => { const r = 8000, n = r * 1.4 | 0, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) { const t = i / r, f = [523, 659, 784][Math.min(2, t / .45 | 0)], e = Math.exp(-3 * (t % .45)); b[44 + i] = 128 + 90 * e * Math.sin(6.2832 * f * t); } return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
const total = () => Object.values(X.files || {}).reduce((a, f) => a + +f.z, 0), got = () => Object.keys(X.files || {}).reduce((a, k) => a + (F[k] && F[k].n === X.files[k].n ? F[k].got : 0), 0), full = () => Object.keys(X.files || {}).every(k => F[k] && F[k].n === X.files[k].n && F[k].u8);
let dl = null; const cache = () => window.caches ? caches.open('lz-onl').catch(() => null) : null;
function load() {
  if (dl || full()) return dl; return dl = (async () => {
    const C = await cache(); let url = null; for (const [k, f] of Object.entries(X.files)) { if (F[k] && F[k].n === f.n && F[k].u8) continue; F[k] = { n: f.n, got: 0 }; const id = 'https://onl.local/' + f.n, h = C && await C.match(id).catch(() => null); if (h) { F[k].u8 = new Uint8Array(await h.arrayBuffer()); F[k].got = F[k].u8.length; paintLoad(); continue; }
      if (!url) { const r = await (await fetch(SB + '/functions/v1/onlayn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'files', tok }), signal: AbortSignal.timeout(20000) })).json(); if (!r.ok) throw Error('files'); url = r.url; }
      const r = await fetch(url[k], { referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error('file'); const P = [], rd = r.body.getReader(); for (;;) { const { done: d, value: v } = await rd.read(); if (d) break; P.push(v); F[k].got += v.length; paintLoad(); }
      const u = new Uint8Array(F[k].got); let i = 0; P.forEach(p => { u.set(p, i); i += p.length; }); if (u.length !== +f.z) throw Error('short'); F[k].u8 = u; if (C) C.put(id, new Response(u)).catch(() => {}); }
  })().then(() => { load.bad = false; }, () => { load.bad = true; setTimeout(() => { if (view === 'prep' || view === 'wait' || view === 'exam') load(); }, 4000); }).finally(() => { dl = null; paintLoad(); });
}
function paintLoad() {
  if (view !== 'prep') return; const t = total(), g = got(), f = full(), e = document.getElementById('ld'); if (!e) return; const mb = n => (n / 1048576).toFixed(1); e.querySelector('i').textContent = f ? '✅' : load.bad ? '⚠️' : '⏳'; e.querySelector('small').textContent = f ? Z('Yuklandi. Internet uzilsa ham ochiladi.', 'Загружено. Откроется даже без интернета.', 'Downloaded. It will open even if the internet drops.', '已下载，断网也能打开。') : (load.bad ? Z('Internet sekin, qayta uriniyapti. ', 'Слабый интернет, пробуем снова. ', 'Slow internet, trying again. ', '网络较慢，正在重试。') : '') + `${mb(g)} / ${mb(t)} MB`; e.querySelector('u').style.width = (t ? g / t * 100 : 0) + '%'; const b = document.getElementById('go'); if (b) b.disabled = !f || M.aud && !tested;
}
function prep() {
  view = 'prep'; document.body.className = ''; const s = st(), on = s && s.s, cont = on && X.ready, fr = M.mode === 'free' && !X.tl.length;
  root.innerHTML = tabs() + `<div class="c"><h1>${cont ? Z('Imtihonni davom ettirish', 'Продолжить экзамен', 'Continue the exam', '继续考试') : Z('Tayyorlanish', 'Подготовка', 'Get ready', '考前准备')}</h1>${who()}${on ? `<div class="e">⏱ ${Z('Imtihon ketyapti, vaqt sanalyapti.', 'Экзамен идёт, время считается.', 'The exam is running and the clock is ticking.', '考试进行中，正在计时。')}</div>` : ''}
  <div class="st" id="ld"><i>⏳</i><div><b>${Z('Imtihon fayllari', 'Файлы экзамена', 'Exam files', '考试文件')}</b><small></small><div class="pb"><u></u></div></div></div>
  ${M.aud ? `<div class="st"><i id="sdi">${tested ? '✅' : '🔊'}</i><div><b>${Z('Ovoz', 'Звук', 'Sound', '声音')}</b><small id="sdt">${tested ? Z('Eshitildi', 'Слышно', 'Working', '正常') : Z('Quloqchin taqing yoki ovozni ko‘taring', 'Наденьте наушники или прибавьте звук', 'Put on headphones or turn up the volume', '请戴耳机或调高音量')}</small></div><button class="b s o" data-a="snd">${Z('Sinash', 'Проверить', 'Test', '试音')}</button></div>` : M.plan.some(p => p[0] === 'l') ? `<p>🔊 ${Z('Tinglash audiosini laoshi o‘zi qo‘yadi (masalan, ovozli chatda).', 'Аудио включит преподаватель (например, в голосовом чате).', 'Your teacher will play the listening audio (for example in a voice chat).', '听力音频由老师播放（例如在语音聊天中）。')}</p>` : ''}
  <p class="m">${Z('Telefon ekranini o‘chirmang, bildirishnomalarni yopib qo‘ying, zaryadni tekshiring.', 'Не выключайте экран, отключите уведомления и проверьте заряд.', 'Keep the screen on, silence notifications and check your battery.', '请保持屏幕常亮，关闭通知，并检查电量。')}</p>
  <button class="b" id="go" data-a="${fr ? 'start' : 'ready'}" disabled>${cont ? Z('Davom etish', 'Продолжить', 'Continue', '继续') : on ? Z('Imtihonga kirish', 'Войти в экзамен', 'Enter the exam', '进入考试') : fr ? '▶ ' + Z('Imtihonni boshlash', 'Начать экзамен', 'Start the exam', '开始考试') : '✓ ' + Z('Tayyorman', 'Я готов(а)', 'I am ready', '我准备好了')}</button></div>`; load(); paintLoad();
}
async function test() { try { if (!snd) { aud.src = beep(); snd = true; } aud.currentTime = 0; await aud.play(); tested = true; } catch (e) { return toast(Z('Ovoz chiqmadi. Telefon ovozini tekshiring.', 'Звук не включился. Проверьте громкость.', 'No sound. Check your volume.', '无法播放，请检查音量。')); } const i = document.getElementById('sdi'); if (i) { i.textContent = '✅'; document.getElementById('sdt').textContent = Z('Uch marta «ding» eshitilgan bo‘lsa, hammasi joyida', 'Если вы слышали три сигнала, всё в порядке', 'If you heard three chimes, you are all set', '听到三声提示音即为正常'); } paintLoad(); }
function wait() {
  view = 'wait'; document.body.className = ''; const s = st(); root.innerHTML = tabs() + `<div class="c">${who()}${s && s.pre != null ? `<div class="big"><p>${Z('Boshlanishiga', 'До начала', 'Starting in', '距开始')}</p><b id="cd">${Math.ceil(s.pre / 1000)}</b><p>${Z('soniya', 'сек', 'seconds', '秒')}</p></div>` : `<div class="big"><p style="font-size:44px;margin:0">✅</p><h1>${Z('Tayyorsiz', 'Вы готовы', 'You are ready', '准备完毕')}</h1><p>${Z('Laoshi boshlashini kuting. Imtihon o‘zi ochiladi, sahifani yopmang.', 'Ждите, когда преподаватель начнёт. Экзамен откроется сам, не закрывайте страницу.', 'Wait for the teacher to start. The exam opens by itself; keep this page open.', '请等待老师开始。考试会自动打开，请勿关闭页面。')}</p></div>`}</div>`; load();
}
async function lock() { try { wl = await navigator.wakeLock.request('screen'); } catch (e) {} }

/* ---------- imtihon ---------- */
const sec = s => s === 'f' ? 'l' : s;
async function pages(s) {   // bo'lim to'plamini ochish
  const k = sec(s); if (PG[k]) return PG[k]; const f = F[k], key = X.keys[k]; if (!key || !f || !f.u8 || f.n !== (X.files[k] || {}).n) { load(); return null; } try { return PG[k] = B.unpack(await B.dec(key, f.u8)); } catch (e) { delete F[k]; const C = await cache(); if (C) C.delete('https://onl.local/' + f.n).catch(() => {}); load(); return null; }
}
let shown = '';
function exam(s) {
  view = 'exam'; document.body.className = 'ex'; shown = ''; root.innerHTML = `<div class="eh"><div class="a"><b id="et"></b><small>${esc(M.name)} · ${V.n}</small></div><span class="sv" id="sv"></span><span class="t" id="tt"></span></div><div class="au" id="au" hidden></div><div class="eb" id="eb"><p>⏳</p></div><div class="ef"><button class="b s o" data-a="prev" aria-label="${Z('Oldingi bet', 'Предыдущая страница', 'Previous page', '上一页')}">‹</button><button class="b s g" data-a="grid" id="pn"></button><button class="b s o" data-a="next" aria-label="${Z('Keyingi bet', 'Следующая страница', 'Next page', '下一页')}">›</button><button class="b s" data-a="fin" id="fb"></button></div>`; saved(); lock(); if (location.hash !== '#e') history.pushState(null, '', '#e'); stage(s);
}
async function stage(s) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (now && now !== s.s) flush(); const chg = now && now !== s.s && !(now === 'l' && s.s === 'f'); now = s.s; document.getElementById('et').textContent = sn(s.s); const lastS = s.i === X.tl.length - 1, fb = document.getElementById('fb'), nx = M.mode === 'free' && s.s !== 'l' && !lastS; fb.hidden = !lastS && !nx; fb.dataset.a = lastS ? 'fin' : 'nx'; fb.textContent = lastS ? Z('Topshirish', 'Сдать', 'Submit', '交卷') : Z('Bo‘limni tugatish', 'Завершить раздел', 'Finish section', '结束本部分');
  document.body.classList.toggle('sp', s.s !== 'w'); if (chg) { toast(sn(s.s), 'ok'); scrollTo(0, 0); } if (s.s === 'l') playAud(s); else stopAud(); if (page[sec(s.s)] == null) page[sec(s.s)] = 0; shown = ''; await draw(); live(s);
}
async function draw() {
  const k = sec(now), P = await pages(now), e = document.getElementById('eb'); if (view !== 'exam' || k !== sec(now) || !e) return; if (!P) { shown = ''; e.innerHTML = `<div class="c" style="grid-column:1/-1"><p>⏳ ${Z('Savollar ochilyapti. Internetni tekshiring.', 'Открываем вопросы. Проверьте интернет.', 'Opening the questions. Check your internet.', '正在打开试题，请检查网络。')}</p></div>`; return; }
  const i = page[k] = Math.max(0, Math.min(P.length - 1, page[k])), p = P[i]; if (shown === k + i) return; shown = k + i;
  e.innerHTML = `<div class="pw"><button class="zm" data-a="zoom">🔍 ${zoom}×</button><div class="pg"><canvas width="${p.w}" height="${p.h}" role="img" aria-label="${Z('Savollar beti', 'Страница вопросов', 'Question page', '试题页')} ${i + 1}" style="width:${zoom * 100}%"></canvas></div></div><div class="an" id="an">${M.q.filter(q => q.n >= p.a && q.n <= p.b && q.s === k).map(row).join('')}</div>`; nav(P);
  const c = e.querySelector('canvas'), g = c.getContext('2d'), b = await createImageBitmap(new Blob([p.u8], { type: 'image/jpeg' })); g.drawImage(b, 0, 0, p.w, p.h); g.save(); g.translate(p.w / 2, p.h / 2); g.rotate(-.5); g.font = `600 ${p.w / 34 | 0}px system-ui,sans-serif`; g.fillStyle = 'rgba(6,99,79,.085)'; g.textAlign = 'center'; const tx = `${M.name} · ${V.n} · ${M.code}`; for (let y = -6; y <= 6; y++) for (let x = -1; x <= 1; x++) g.fillText(tx, x * p.w * .72 + (y % 2) * p.w * .3, y * p.w * .15); g.restore();
}
const nav = P => { const i = page[sec(now)], n = document.getElementById('pn'); if (!n) return; n.textContent = `${i + 1} / ${P.length}`; const [a, , c] = document.querySelectorAll('.ef button'); a.disabled = i === 0; c.disabled = i === P.length - 1; };
const nopt = t => t === 'tf' || t === 'dc' ? 2 : /^m?\d+$/.test(t) ? +t.replace('m', '') : 0, sq = t => t === 'ord' || t === 'abc', han = s => [...String(s || '').replace(/\s/g, '')].length;
function row(q) {
  const v = val(q.n), t = q.t, n = nopt(t), o = (k, l, on) => `<button class="o ${on ? 'on' : ''}" data-q="${q.n}" data-v="${k}" aria-pressed="${!!on}">${l}</button>`; let h;
  if (t === 'tf' || t === 'dc') h = o(1, t === 'dc' ? '对' : '✓', v === true) + o(0, t === 'dc' ? '错' : '✗', v === false); else if (n) h = Array.from({ length: n }, (_, j) => o(j, LET[j], t[0] === 'm' ? (v || []).includes(j) : v === j)).join('');
  else if (sq(t)) { const w = v || ''; h = ['A', 'B', 'C'].map(l => o(l, l + (w.includes(l) ? `<small style="color:inherit"> ${w.indexOf(l) + 1}</small>` : ''), w.includes(l))).join('') + `<small>${w ? esc(w) : Z('Tartib bilan bosing', 'Нажимайте по порядку', 'Tap in order', '按顺序点选')}</small>`; }
  else if (t === 'hz') h = `<input class="h" data-t="${q.n}" value="${esc(v)}" maxlength="8" lang="zh" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${q.n}">`; else { const gz = /^gz/.test(t); h = `<textarea data-t="${q.n}" lang="zh" rows="${gz ? 10 : 2}" maxlength="${gz ? 1500 : 200}" autocomplete="off" spellcheck="false" aria-label="${q.n}">${esc(v)}</textarea>${gz ? `<small id="n${q.n}">${han(v)} 字</small>` : ''}`; }
  return `<div class="q ${v != null ? 'd' : ''}" id="q${q.n}"><b>${q.n}</b>${h}</div>`;
}
const mm = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
function live(s) {
  const l = s.b - T(), t = document.getElementById('tt'); if (t) { t.textContent = mm(l); t.className = 't' + (l < 60000 ? ' l' : ''); } if (!shown && T() % 2000 < 260) draw(); if (s.s === 'l') syncAud(s); if (s.i === X.tl.length - 1 && l < 400 && !live.e) { live.e = true; setTimeout(() => { live.e = false; const z = st(); if (z && z.end) over(); }, l + 300); }
}
/* Tinglash: hammada server vaqti bo'yicha bir joydan, bir marta */
let ab = null, an = 0;
async function playAud(s) { if (!M.aud || ab === 'x') return bar(s); if (ab) return; const f = F.a; if (!X.keys.a || !f || !f.u8) return; ab = 'x'; try { const u = await B.dec(X.keys.a, f.u8); ab = URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' })); aud.src = ab; aud.loop = false; try { ['pause', 'stop', 'seekbackward', 'seekforward', 'seekto', 'previoustrack'].forEach(a => navigator.mediaSession.setActionHandler(a, () => {})); } catch (e) {} } catch (e) { ab = null; delete F.a; load(); } }
function stopAud() { if (ab) { aud.pause(); aud.removeAttribute('src'); aud.load(); if (ab !== 'x') URL.revokeObjectURL(ab); ab = null; } const b = document.getElementById('au'); if (b) b.hidden = true; }
function syncAud(s) {
  if (!M.aud) return bar(s); if (!ab) { playAud(s); return bar(s); } if (ab === 'x' || Date.now() - an < 900) return; an = Date.now(); const at = (T() - s.a) / 1000, d = aud.duration || M.dur || 0; if (!(d && at >= d)) { if (Math.abs(aud.currentTime - at) > 2 && aud.readyState > 0) aud.currentTime = at; if (aud.paused && !syncAud.w) { syncAud.w = true; aud.play().then(() => { syncAud.no = false; }, e => { syncAud.no = e.name === 'NotAllowedError'; }).finally(() => { syncAud.w = false; }); } } bar(s, at, d);
}
function bar(s, at, d) { const b = document.getElementById('au'); if (!b) return; const k = !M.aud ? 'ext' : syncAud.no ? 'no' : d && at >= d ? 'end' : ab && ab !== 'x' ? 'on' : 'ld'; b.hidden = false; if (b.dataset.k !== k + L) { b.dataset.k = k + L; b.className = 'au' + (k === 'no' || k === 'ld' ? ' x' : ''); b.innerHTML = { ext: '🔊 ' + Z('Audioni laoshi qo‘yadi', 'Аудио включает преподаватель', 'Your teacher plays the audio', '听力由老师播放'), no: `<button class="b s" data-a="aplay">▶ ${Z('Audioni yoqish', 'Включить аудио', 'Turn on the audio', '播放听力')}</button>`, end: '✓ ' + Z('Audio tugadi', 'Аудио закончилось', 'The audio has finished', '听力播放完毕'), on: `🔊 <span>${Z('Audio ketmoqda', 'Идёт аудио', 'Audio playing', '听力播放中')}</span><u><i></i></u>`, ld: '⏳ ' + Z('Audio ochilyapti', 'Открываем аудио', 'Opening the audio', '正在加载听力') }[k]; } const i = b.querySelector('u i'); if (i && d) i.style.width = Math.min(100, at / d * 100) + '%'; }

/* ---------- topshirish ---------- */
function ask(h, ok, fn, red) { const d = document.createElement('div'); d.className = 'ov'; d.innerHTML = `<div class="c" role="dialog" aria-modal="true">${h}<div class="rw"><button class="b g" data-n="1">${ok ? Z('Orqaga', 'Назад', 'Back', '返回') : Z('Yopish', 'Закрыть', 'Close', '关闭')}</button>${ok ? `<button class="b ${red ? 'w' : ''}" data-y="1">${ok}</button>` : ''}</div></div>`; d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b && b.dataset.n) d.remove(); else if (b && b.dataset.y) { d.remove(); fn(); } else if (b && b.dataset.go) { d.remove(); fn(+b.dataset.go); } }; document.body.append(d); }
const empty = k => M.q.filter(q => (!k || q.s === k) && val(q.n) == null).map(q => q.n);
function grid() { const P = PG[sec(now)]; if (!P) return; ask(`<h1>${sn(now)}</h1><div class="gr">${M.q.filter(q => q.s === sec(now)).map(q => `<button data-go="${q.n}" class="${val(q.n) != null ? 'on' : ''}">${q.n}</button>`).join('')}</div>`, '', n => { page[sec(now)] = P.findIndex(p => n >= p.a && n <= p.b); draw().then(() => { const e = document.getElementById('q' + n); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); }); }
function askEnd(all) { const e = empty(sec(now)); ask(`<h1>${all ? Z('Imtihonni topshirasizmi?', 'Сдать экзамен?', 'Submit the exam?', '确定交卷吗？') : Z('Bu bo‘limni tugatasizmi?', 'Завершить этот раздел?', 'Finish this section?', '结束本部分吗？')}</h1>${e.length ? `<p><b>${Z('Javobsiz savollar', 'Без ответа', 'Unanswered', '未作答')}: ${e.slice(0, 20).join(', ')}${e.length > 20 ? '…' : ''}</b></p>` : `<p>✓ ${Z('Hamma savolga javob berilgan.', 'На все вопросы есть ответы.', 'All questions are answered.', '所有题目均已作答。')}</p>`}<p>${all ? Z('Topshirgandan keyin javobni o‘zgartirib bo‘lmaydi.', 'После сдачи ответы изменить нельзя.', 'You cannot change your answers after submitting.', '交卷后不能修改答案。') : Z('Bo‘limga qaytib bo‘lmaydi.', 'Вернуться в раздел будет нельзя.', 'You cannot come back to this section.', '结束后不能返回本部分。')}</p>`, all ? Z('Topshirish', 'Сдать', 'Submit', '交卷') : Z('Tugatish', 'Завершить', 'Finish', '结束'), all ? over : async () => { try { await flush(); await op('nx', { s: now }); const s = st(); last = ''; if (s && s.s) stage(s); } catch (e) { toast(Z('Internet yo‘q. Qayta urinib ko‘ring.', 'Нет сети. Попробуйте снова.', 'Offline. Try again.', '网络断开，请重试。')); } }, e.length > 0); }
async function over() {
  if (view === 'over') return; view = 'over'; stopAud(); document.body.className = ''; document.querySelectorAll('.ov,.ts').forEach(o => o.remove()); root.innerHTML = tabs() + `<div class="c"><div class="big"><p style="font-size:44px;margin:0">⏳</p><h1>${Z('Javoblar yuborilmoqda', 'Отправляем ответы', 'Sending your answers', '正在提交答案')}</h1><p id="om">${Z('Sahifani yopmang.', 'Не закрывайте страницу.', 'Do not close this page.', '请勿关闭页面。')}</p></div></div>`;
  for (let i = 0; view === 'over'; i++) { try { const j = await flush(true); if (j.err === 'closed') { X.late = true; break; } if (j.done) break; } catch (e) { if (e.message === 'token') return; const m = document.getElementById('om'); if (m) m.innerHTML = '⚠️ ' + Z('Internet yo‘q. Ulanishi bilan o‘zi yuboradi, sahifani yopmang. Javoblar shu telefonda saqlanib turibdi.', 'Нет интернета. Отправим сами, как только он появится, не закрывайте страницу. Ответы сохранены на этом телефоне.', 'You are offline. The answers will be sent as soon as you reconnect; keep this page open. They are saved on this phone.', '网络断开，恢复后会自动提交，请勿关闭页面。答案已保存在本机。'); } await new Promise(r => setTimeout(r, Math.min(8000, 1500 + i * 800))); }
  if (view === 'over') done();
}
function done() {
  view = 'done'; clearInterval(timer); clearTimeout(poll); stopAud(); document.body.className = ''; if (wl) wl.release().catch(() => {}); if (window.caches) caches.delete('lz-onl').catch(() => {}); const n = M.q.length - empty().length, p = V.p; if (X.done) ls.set(sk(), null);
  root.innerHTML = tabs() + `<div class="c"><div class="big"><p style="font-size:44px;margin:0">${X.done ? '✅' : '⚠️'}</p><h1>${X.done ? Z('Imtihon topshirildi', 'Экзамен сдан', 'Exam submitted', '已交卷') : Z('Vaqt tugagan', 'Время вышло', 'Time is up', '时间已到')}</h1><p><b style="font:inherit;font-weight:700;display:inline">${esc(M.name)}</b> · ${n} / ${M.q.length} ${Z('javob', 'ответов', 'answers', '题已答')}</p>${X.done ? '' : `<p>${Z('Oxirgi javoblar kech yetib keldi va qabul qilinmadi. Laoshiga ayting.', 'Последние ответы пришли слишком поздно и не приняты. Сообщите преподавателю.', 'The last answers arrived too late and were not accepted. Tell your teacher.', '最后的答案提交过晚，未被接收，请联系老师。')}</p>`}</div><p>${Z('Laoshi yozma javoblarni tekshirib, natijani e’lon qilgach, uni shu kod va parol bilan ko‘rasiz.', 'Когда преподаватель проверит письменную часть и опубликует результаты, вы увидите свой по тому же коду и паролю.', 'Once the teacher has marked the written part and published the results, you can see yours with the same code and password.', '老师批改书写并公布成绩后，您可用同一代码和密码查询。')}</p><button class="b" data-a="res">${Z('Natija sahifasi', 'Страница результата', 'Result page', '成绩页面')}</button><button class="b g" data-a="out">${Z('Chiqish', 'Выйти', 'Sign out', '退出')}</button></div>`;
}
let tt = 0; function toast(t, c) { let e = document.querySelector('.ts'); if (!e) { e = document.createElement('div'); e.className = 'ts'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.style.background = c === 'ok' ? '#06634f' : ''; clearTimeout(tt); tt = setTimeout(() => e.remove(), 4500); }

/* ---------- oynadan chiqish ---------- */
const leave = () => { if (view === 'exam' && !out) out = Date.now(); }, back = () => { if (!out) return; const s = (Date.now() - out) / 1000; out = 0; if (view !== 'exam' || s < 2) return; aw++; as += s; keepLocal(); flush(); toast('⚠️ ' + Z(`Imtihon oynasidan chiqdingiz (${aw}). Laoshi buni ko‘radi.`, `Вы вышли из окна экзамена (${aw}). Преподаватель это видит.`, `You left the exam window (${aw}). The teacher can see this.`, `您离开了考试页面（${aw} 次），老师可以看到。`)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { leave(); flush(); } else { back(); if (view === 'exam') lock(); if (M) loop(); } });
if (matchMedia('(pointer:fine)').matches) { addEventListener('blur', leave); addEventListener('focus', () => { if (!document.hidden) back(); }); }
addEventListener('popstate', () => { if (view === 'exam') { history.pushState(null, '', '#e'); toast(Z('Imtihon ketyapti. Tugatish uchun «Topshirish»ni bosing.', 'Идёт экзамен. Чтобы закончить, нажмите «Сдать».', 'The exam is running. Press “Submit” to finish.', '考试进行中，请点击“交卷”结束。')); } });
addEventListener('beforeunload', e => { if (view === 'exam' || view === 'over') e.preventDefault(); }); addEventListener('hashchange', () => { if (/[#&]c=/.test(location.hash) && view !== 'exam' && view !== 'over') location.reload(); }); addEventListener('online', () => { if (M) loop(); });
['contextmenu', 'copy', 'cut', 'dragstart'].forEach(t => document.addEventListener(t, e => { if (view === 'exam' && !(e.target.closest && e.target.closest('input,textarea'))) e.preventDefault(); }));

/* ---------- hodisalar ---------- */
const keep = () => { const v = i => { const e = document.getElementById(i); return e ? e.value : null; }; if (v('c') != null) V = { c: v('c'), n: v('k'), p: v('p') }; };
root.addEventListener('submit', e => { e.preventDefault(); keep(); login(); });
root.addEventListener('input', e => { const n = +e.target.dataset.t; if (!n) return; const t = e.target.value; set(n, { text: t.trim() ? t : '' }); const q = document.getElementById('q' + n); q.classList.toggle('d', !!t.trim()); const c = document.getElementById('n' + n); if (c) c.textContent = han(t) + ' 字'; });
root.addEventListener('change', e => { if (e.target.id === 'ag') document.getElementById('agb').disabled = !e.target.checked; });
root.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.l) { keep(); L = d.l; try { localStorage.setItem('ci.lang', L); } catch (x) {} document.documentElement.lang = L; return view === 'form' ? form() : view === 'kick' ? kicked() : view === 'over' ? null : route(); }
  if (d.q) { const n = +d.q, q = M.q[n - 1], v = val(n); if (q.t === 'tf' || q.t === 'dc') set(n, v === (d.v === '1') ? null : d.v === '1'); else if (sq(q.t)) { const w = v || ''; set(n, { text: w.includes(d.v) ? '' : w + d.v }); } else if (q.t[0] === 'm') { const s = new Set(v || []); s.has(+d.v) ? s.delete(+d.v) : s.add(+d.v); set(n, [...s].sort((x, y) => x - y)); } else set(n, v === +d.v ? null : +d.v); document.getElementById('q' + n).outerHTML = row(q); return; }
  switch (d.a) {
    case 'out': return view === 'done' || view === 'kick' || !X.tl.length || confirm(Z('Chiqasizmi? Vaqt to‘xtamaydi.', 'Выйти? Время не остановится.', 'Sign out? The clock will not stop.', '确定退出？计时不会停止。')) ? logout() : null; case 're': V.p ? (tok = '', login()) : form(); return;
    case 'agree': b.disabled = true; try { await op('ok', { v: RV }); last = ''; route(); loop(); } catch (x) { b.disabled = false; const m = root.querySelector('.e'); if (m) m.textContent = Z('Internetga ulanib bo‘lmadi. Qayta bosing.', 'Нет соединения. Нажмите ещё раз.', 'Could not connect. Press again.', '网络连接失败，请重试。'); } return;
    case 'snd': return test();
    case 'ready': case 'start': b.disabled = true; try { if (M.aud && aud.paused) aud.play().then(() => aud.pause()).catch(() => {}); const j = await op(d.a === 'start' ? 'go' : 'rdy'); if (j.err === 'early' || j.err === 'over') { b.disabled = false; return toast(j.err === 'early' ? Z('Imtihon ochilish vaqti: ', 'Экзамен откроется: ', 'The exam opens: ', '开放时间：') + dt(X.from) : Z('Imtihon muddati tugagan.', 'Срок экзамена закончился.', 'The exam period has ended.', '考试已截止。')); } ent = true; last = ''; lock(); route(); loop(); } catch (x) { b.disabled = false; toast(Z('Internet yo‘q. Qayta bosing.', 'Нет сети. Нажмите ещё раз.', 'Offline. Press again.', '网络断开，请重试。')); } return;
    case 'prev': page[sec(now)]--; await draw(); return scrollTo(0, 0); case 'next': page[sec(now)]++; await draw(); return scrollTo(0, 0); case 'grid': return grid(); case 'zoom': zoom = zoom >= 2.5 ? 1 : zoom >= 1.7 ? 2.5 : 1.7; ls.set('lz.onl.z', zoom); b.textContent = `🔍 ${zoom}×`; root.querySelector('.pg canvas').style.width = zoom * 100 + '%'; return;
    case 'fin': return askEnd(true); case 'nx': return askEnd(false); case 'aplay': return aud.play().then(() => { syncAud.no = false; an = 0; }).catch(() => {});
    case 'res': location.href = `../natija/#c=${encodeURIComponent(M.code)}&n=${V.n}${V.p ? '&p=' + V.p : ''}`; return; }
});

/* ---------- boshlash ---------- */
(async () => {
  const h = new URLSearchParams(location.hash.slice(1)); if (location.hash) history.replaceState(null, '', location.pathname); if (h.get('c')) { V = { c: h.get('c') || '', n: h.get('n') || '', p: h.get('p') || '' }; form(); if (V.n && V.p) login(); return; }
  const s = ls.get('lz.onl'); if (s && s.tok) { V = { c: s.c, n: s.n, p: '' }; try { V.p = sessionStorage.getItem('lz.onl.p') || ''; } catch (e) {} root.innerHTML = '<div class="c"><p>⏳</p></div>'; tok = s.tok; try { const j = await rpc('s_onl', { p_tok: tok, p_op: 'st', p_d: { full: true } }); if (!j.err) return open(j); } catch (e) { form(Z('Internetga ulanib bo‘lmadi. Qayta kiring.', 'Нет соединения. Войдите снова.', 'Could not connect. Sign in again.', '网络连接失败，请重新进入。')); return; } }
  form();
})();
})();
