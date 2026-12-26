/* 📄 Tayyor vazifalar: laoshi uchun ko'rish / chop etish / guruhga yuborish, o'quvchi uchun telefonda bajarish (?o=1). */
(function () {
'use strict';
const V = window.VARAQ, app = document.getElementById('app'), q = new URLSearchParams(location.search), e = CI.esc;
const Z = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz;
const LSK = 'varaq.s', kept = (() => { try { return JSON.parse(localStorage.getItem(LSK) || '{}'); } catch (x) { return {}; } })();
const S = Object.assign({ L: 1, n: 1, seed: 1, k: 'abc', r: '', py: false, big: false, key: true }, kept);
if (q.get('l')) { S.L = +q.get('l'); S.r = ''; } if (q.get('n')) S.n = +q.get('n'); if (/^[abc]{1,3}$/.test(q.get('k') || '')) S.k = q.get('k'); if (q.get('s')) S.seed = Math.max(1, Math.min(99, +q.get('s') || 1)); if (V.stories().some(x => x.id === q.get('r'))) S.r = q.get('r');
if (!V.levels().includes(S.L)) S.L = 1; if (!V.lessons(S.L).includes(S.n)) S.n = V.lessons(S.L)[0];
const opt = () => S.r ? { r: S.r, seed: S.seed } : { L: S.L, n: S.n, seed: S.seed, k: S.k };
const story = () => V.stories().find(x => x.id === S.r);
const name = () => S.r ? `HSK ${story().level} · 《${story().title}》` : `HSK ${S.L} · ${S.n}-dars`;
const link = () => { const p = new URLSearchParams(S.r ? { r: S.r, s: S.seed, o: 1 } : { l: S.L, n: S.n, k: S.k, s: S.seed, o: 1 }); return location.origin + location.pathname + '?' + p; };
const skills = secs => [...new Set(secs.map(s => s.skill))];
const SK = { a: ['👂', 'Eshitish', '听力'], b: ['📖', 'O‘qish', '阅读'], c: ['✍️', 'Yozish', '书写'] };
const py = t => S.py && t ? `<span class="py">${e(t)}</span>` : '';

/* ---------------------------------------------------------------- qog'oz */
function secPaper(s, no) {
  const h = `<h2>${no}. ${e(s.uz)}<span>${e(s.zh)}</span></h2>`; let b = '';
  const text = s.text ? (s.title ? `<div class="ttl">${e(s.title)}</div>` : '') + s.text.map(l => l.sp ? `<div class="ln"><small>${e(l.sp)}</small><div class="hz">${l.no ? `<span class="ul" data-n="${l.no}">${e(l.zh)}</span>` : e(l.zh)}${py(l.py)}</div></div>` : `<div class="hz" style="text-indent:2em">${e(l.zh)}${py(l.py)}</div>`).join('') : '';
  if (s.type === 'pick') b = s.items.map((i, k) => `<div class="it"><b>${k + 1}.</b><div class="op ${i.opts.every(o => o.length < 30) ? 'r' : ''}">${i.opts.map(o => `<div>${e(o)}</div>`).join('')}</div></div>`).join('');
  if (s.type === 'quiz') b = text + '<div style="height:3mm"></div>' + s.items.map((i, k) => `<div class="it"><b>${k + 1}.</b><div>${e(i.q)}<div class="op r">${i.opts.map(o => `<div>${e(o)}</div>`).join('')}</div></div></div>`).join('');
  if (s.type === 'gap') b = `<div class="bx">${s.box.map(w => `<span>${e(w)}</span>`).join('')}</div>` + s.items.map(i => `<div class="ln"><small>${e(i.sp)}</small><div class="hz">${i.ans ? e(i.pre) + '<i class="gp"></i>' + e(i.post) : e(i.text)}</div></div>`).join('');
  if (s.type === 'match') b = text + `<div class="mt"><div class="q">${s.items.map((i, k) => `<div>${k + 1}. ${s.text ? '' : `<span class="hz">${e(i.q)}</span>`}<i></i></div>`).join('')}</div><div class="o">${s.opts.map((o, k) => `<div><b>${V.AB[k]}.</b> ${e(o)}</div>`).join('')}</div></div>`;
  if (s.type === 'order') b = s.items.map(i => `<div class="it" style="grid-template-columns:11mm 1fr"><span class="ox"></span><div class="hz">${e(i.q)}${py(i.py)}</div></div>`).join('');
  if (s.type === 'hanzi') b = `<div class="wr">${s.items.map(i => `<div><span class="py">${e(i.py)}</span><small>${e(i.uz)}</small>${[...i.ans].map(() => '<span class="tz"></span>').join('')}</div>`).join('')}</div>`;
  if (s.type === 'build') b = s.items.map((i, k) => `<div class="it"><b>${k + 1}.</b><div><div class="hz">${i.toks.map(t => `<span class="tk">${e(t)}</span>`).join('')}</div><div class="wl"></div></div></div>`).join('');
  if (s.type === 'trans') b = s.items.map((i, k) => `<div class="it"><b>${k + 1}.</b><div>${e(i.q)}<div class="wl"></div></div></div>`).join('');
  return `<section class="sec">${h}${b}</section>`;
}
function keyPaper(secs) {
  return secs.map((s, no) => {
    const L = s.items.map((i, k) => {
      if (s.type === 'pick') return `<p>${k + 1}. <span class="hz">${e(i.say)}</span> — ${e(i.opts[i.ans])} <span class="sc">${e(i.py)}</span></p>`;
      if (s.type === 'quiz') return `<p>${k + 1}. ${e(i.opts[i.ans])}</p>`;
      if (s.type === 'hanzi') return `<span class="hz" style="margin-right:6mm">${k + 1}. ${e(i.ans)}</span>`;
      if (s.type === 'build' || s.type === 'trans') return `<p>${k + 1}. <span class="hz">${e(i.ans)}</span></p>`;
      return '';
    }).join('');
    if (s.type === 'gap') return `<h2>${no + 1}</h2><p class="hz">${s.items.filter(i => i.ans).map(i => e(i.ans)).join(' · ')}</p>` + s.items.map(i => `<p class="sc">${e(i.sp)}: <span class="hz" style="font-size:11pt">${e(i.say)}</span></p>`).join('');
    if (s.type === 'match') return `<h2>${no + 1}</h2><p>${s.items.map((i, k) => `${k + 1} — <b>${V.AB[i.ans]}</b>`).join(' &nbsp; ')}</p>`;
    if (s.type === 'order') return `<h2>${no + 1}</h2><p>${Z('Yuqoridan pastga', 'Сверху вниз', 'Top to bottom', '从上到下')}: <b>${s.items.map(i => i.ans).join(' · ')}</b></p>`;
    return `<h2>${no + 1}</h2>${L}${s.type === 'build' || s.type === 'trans' ? '<p class="sc">Namuna. Ma’nosi to‘g‘ri boshqa variant ham qabul qilinadi.</p>' : ''}`;
  }).join('');
}
function paper(secs) {
  const listen = secs.some(s => s.skill === 'a' || s.listen);
  return `<article class="paper ${S.big ? 'big' : ''}"><div class="p-top"><div><h1>${e(name())}</h1><p>${skills(secs).map(k => `${SK[k][1]} ${SK[k][2]}`).join(' · ')} · Uyga vazifa 作业 · ${V.points(secs)} ball</p>
   <div class="nm">Ism 姓名: <i style="width:58mm"></i> &nbsp; Sana: <i style="width:24mm"></i> &nbsp; Ball: <i style="width:15mm"></i></div></div>
   <div class="p-qr">${CI.qrSvg(link(), { margin: 0 })}${listen ? 'Ovozi va onlayn varianti' : 'Onlayn varianti'}</div></div>
   ${secs.map((s, i) => secPaper(s, i + 1)).join('')}<div class="p-foot"><span>Samarqand Konfutsiy instituti · Laoshi Zhuli</span><span>№ ${S.r || S.L + '-' + S.n}/${S.seed}</span></div></article>` +
   (S.key ? `<article class="paper key"><h1>🔑 Javoblar 答案 — ${e(name())}</h1><p class="sc">Faqat laoshi uchun · № ${S.r || S.L + '-' + S.n}/${S.seed}</p>${keyPaper(secs)}</article>` : '');
}

/* ---------------------------------------------------------------- laoshi */
function teacher() {
  try { localStorage.setItem(LSK, JSON.stringify(S)); } catch (x) {}
  const secs = V.build(opt()), full = S.r ? [] : V.build({ L: S.L, n: S.n, seed: S.seed }), has = skills(full);
  const kinds = [['abc', '📄', Z('Aralash vazifa', 'Смешанное задание', 'Mixed worksheet', '综合练习'), Z('eshitish, o‘qish, yozish', 'слушание, чтение, письмо', 'listening, reading, writing', '听、读、写')], ['a', '👂', Z('Eshitish', 'Слушание', 'Listening', '听力'), ''], ['b', '📖', Z('O‘qish', 'Чтение', 'Reading', '阅读'), ''], ['c', '✍️', Z('Yozish', 'Письмо', 'Writing', '书写'), '']];
  const st = V.stories(), y = (document.querySelector('.vq-side') || {}).scrollTop || 0;
  app.innerHTML = CI.topbar({ title: '📄 ' + Z('Tayyor vazifalar', 'Готовые задания', 'Ready worksheets', '现成作业'), right: CI.userMenu ? CI.userMenu([]) : '' }) + `<div class="vq"><aside class="vq-side">
   <div class="card" id="vq-pick"><h3>${Z('Daraja', 'Уровень', 'Level', '级别')}</h3><div class="chips">${V.levels().map(l => `<button data-l="${l}" class="${!S.r && S.L === l ? 'on' : ''}">HSK ${l}</button>`).join('')}</div>
    <h3 style="margin-top:13px">${Z('Dars', 'Урок', 'Lesson', '课')}</h3><div class="chips">${V.lessons(S.L).map(n => `<button data-n="${n}" class="${!S.r && S.n === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
   <div class="card" id="vq-kind"><h3>${Z('Vazifa turi', 'Тип задания', 'Worksheet type', '作业类型')}</h3><div class="kinds">${kinds.map(([k, i, a, b]) => k.length > 1 || S.r || has.includes(k) ? `<button data-k="${k}" class="${!S.r && S.k === k ? 'on' : ''}"><em>${i}</em><span>${a}${b ? `<small>${b}</small>` : ''}</span></button>` : '').join('')}</div>
    <label style="margin-top:12px">${Z('Yoki hikoya', 'Или рассказ', 'Or a story', '或短文')}</label><select id="vq-r"><option value="">—</option>${st.map(x => `<option value="${x.id}" ${S.r === x.id ? 'selected' : ''}>HSK ${x.level} · ${e(x.title)} — ${e(x.uz)}</option>`).join('')}</select></div>
   <div class="card" id="vq-act"><label class="ck"><input type="checkbox" data-c="py" ${S.py ? 'checked' : ''}> ${Z('Matnda pinyin', 'Пиньинь в тексте', 'Pinyin in the text', '课文加拼音')}</label><label class="ck"><input type="checkbox" data-c="big" ${S.big ? 'checked' : ''}> ${Z('Yirik ieroglif', 'Крупные иероглифы', 'Larger characters', '大字')}</label><label class="ck"><input type="checkbox" data-c="key" ${S.key ? 'checked' : ''}> ${Z('Javoblar varag‘i', 'Лист ответов', 'Answer sheet', '答案页')}</label>
    <div class="vq-act mt"><button class="btn-brand wide" data-a="print">🖨 ${Z('Chop etish / PDF', 'Печать / PDF', 'Print / PDF', '打印 / PDF')}</button><button class="btn-p wide" data-a="send">📤 ${Z('Guruhga yuborish', 'Отправить группе', 'Send to group', '发到班级群')}</button><button class="btn-ghost btn-sm" data-a="seed">🔀 ${Z('Boshqa variant', 'Другой вариант', 'Another version', '换一套')} · ${S.seed}</button><a class="btn btn-ghost btn-sm" href="${e(link())}" target="_blank" rel="noopener">📱 ${Z('Telefonda', 'На телефоне', 'On a phone', '手机版')}</a></div></div>
   <div class="card vq-more" id="vq-more"><h3>${Z('Boshqa varaqlar', 'Другие листы', 'Other printables', '其他打印资料')}</h3>${[['kartochka/?t=cards', '🃏', Z('So‘z kartochkalari', 'Карточки слов', 'Word cards', '词卡')], ['kartochka/?t=write', '田', Z('Ieroglif yozish daftari', 'Прописи иероглифов', 'Character writing sheets', '汉字练习本')], ['kartochka/?t=dict', '📝', Z('Diktant varag‘i', 'Лист диктанта', 'Dictation sheet', '听写纸')], ['krossvord/?', '🧩', Z('Krossvord', 'Кроссворд', 'Crossword', '填字游戏')]].map(([u, i, t]) => `<a href="../${u}${u.endsWith('?') ? `l=${S.L}&d=${S.n}` : `&l=${S.L}&n=${S.n}`}" target="_blank" rel="noopener">${i} ${t}</a>`).join('')}</div>
  </aside><main class="vq-main">${secs.length ? paper(secs) : `<div class="card">${Z('Bu darsda bunday topshiriq yo‘q.', 'Для этого урока такого задания нет.', 'No such worksheet for this lesson.', '本课没有这类作业。')}</div>`}</main></div>`;
  document.title = 'Vazifa ' + name().replace(/[《》]/g, '') + ' · ' + S.seed;
  const side = document.querySelector('.vq-side'); side.scrollTop = y;
}
app.addEventListener('click', ev => {
  const b = ev.target.closest('.vq button'); if (!b) return; const d = b.dataset;
  if (d.l) { S.L = +d.l; S.r = ''; if (!V.lessons(S.L).includes(S.n)) S.n = V.lessons(S.L)[0]; if (!V.build(opt()).length) S.k = 'abc'; }
  else if (d.n) { S.n = +d.n; S.r = ''; if (!V.build(opt()).length) S.k = 'abc'; }
  else if (d.k) { S.k = d.k; S.r = ''; }
  else if (d.a === 'seed') S.seed = S.seed % 99 + 1;
  else if (d.a === 'print') return print(); else if (d.a === 'send') return send(); else return;
  teacher();
});
app.addEventListener('change', ev => { const c = ev.target.dataset.c; if (c) { S[c] = ev.target.checked; teacher(); } else if (ev.target.id === 'vq-r') { S.r = ev.target.value; teacher(); } });

/* 📤 Guruh chatiga: Kabinet e'lonlari bilan bir xil yo'l (review → publish / schedule), pauza va jim vaqt serverda tekshiriladi */
const ERR = { denied: ['Ruxsat yo‘q', 'Нет доступа', 'No access', '没有权限'], paused: ['Bot pauzada yoki jim vaqt. Vaqtini belgilab, rejalashtiring.', 'Бот на паузе или тихие часы. Запланируйте отправку.', 'The bot is paused or it is quiet hours. Schedule it instead.', '机器人已暂停或处于静默时段，请定时发送。'], duplicate: ['Shu xabar hozirgina yuborilgan. Birozdan keyin urinib ko‘ring.', 'Это сообщение уже отправлено. Попробуйте чуть позже.', 'This was just sent. Try again shortly.', '刚刚已发送，请稍后再试。'], unlinked: ['Bu guruhning Telegram chati botga ulanmagan.', 'Чат группы не подключён к боту.', 'This group’s Telegram chat is not linked to the bot.', '该班级群未绑定机器人。'], time: ['Vaqt kelajakda bo‘lsin.', 'Время должно быть в будущем.', 'The time must be in the future.', '时间必须是将来。'], language: ['Guruh tili mos kelmadi. Qayta oching.', 'Язык группы не совпал. Откройте заново.', 'Group language mismatch. Reopen this window.', '班级语言不符，请重新打开。'] };
const err = x => { const m = ERR[x.message]; return m ? Z(...m) : Z('Yuborilmadi. Internetni tekshirib, qayta urinib ko‘ring.', 'Не отправлено. Проверьте интернет и попробуйте снова.', 'Not sent. Check the connection and try again.', '发送失败，请检查网络后重试。'); };
async function api(d) { const r = await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, action: 'groupPost', idToken: await CI.user.getIdToken() }), signal: AbortSignal.timeout(25000) }); const j = await r.json(); if (!j.ok) throw Error(j.reason || 'unknown'); return j; }
const TXT = { uz: s => [`📄 Uyga vazifa: ${name()}\n${s.map(k => SK[k].slice(0, 2).join(' ')).join(' · ')}\n\nTugmani bosing, telefonda bajaring va natijangizni ko‘ring. Ovozini shu yerda eshitasiz.`, '📄 Vazifani ochish'],
  ru: s => [`📄 Домашнее задание: ${name().replace('-dars', '-й урок')}\n${s.map(k => ({ a: '👂 Слушание', b: '📖 Чтение', c: '✍️ Письмо' })[k]).join(' · ')}\n\nНажмите кнопку, выполните на телефоне и посмотрите результат.`, '📄 Открыть задание'],
  en: s => [`📄 Homework: ${name().replace(/(\d+)-dars/, 'Lesson $1')}\n${s.map(k => ({ a: '👂 Listening', b: '📖 Reading', c: '✍️ Writing' })[k]).join(' · ')}\n\nTap the button, do it on your phone and see your result.`, '📄 Open homework'],
  zh: s => [`📄 作业：${name().replace(/(\d+)-dars/, '第$1课')}\n${s.map(k => SK[k][0] + ' ' + SK[k][2]).join(' · ')}\n\n点击按钮，在手机上完成并查看结果。`, '📄 打开作业'] };
async function send() {
  let G; try { G = (await api({ op: 'list' })).groups; } catch (x) { return CI.toast(err(x), 'err'); }
  if (!G.length) return CI.toast(Z('Sizda guruh yo‘q.', 'У вас нет групп.', 'You have no groups.', '您没有班级。'), 'err');
  const s = skills(V.build(opt())), url = link();
  const m = CI.modal({ title: '📤 ' + Z('Guruhga yuborish', 'Отправить группе', 'Send to group', '发到班级群'), html: `<div class="gsend"><label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="gs-g">${G.map((g, i) => `<option value="${i}">${e(g.name)}</option>`).join('')}</select><label>${Z('Xabar', 'Сообщение', 'Message', '消息')}</label><textarea id="gs-t" maxlength="850"></textarea><label>⏰ ${Z('Vaqti (bo‘sh qoldirsangiz, hozir ketadi)', 'Время (пусто — отправить сейчас)', 'Time (leave empty to send now)', '时间（留空则立即发送）')}</label><input type="datetime-local" id="gs-w"><p id="gs-m" class="muted" role="status"></p></div>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送'), cls: 'btn-brand', keep: true, fn: close => { go(close); return false; } }] });
  const el = m.el, $ = x => el.querySelector(x), fill = () => { $('#gs-t').value = (TXT[G[$('#gs-g').value].lang] || TXT.uz)(s)[0]; }; $('#gs-g').onchange = fill; fill(); let busy = false;
  async function go(close) {
    if (busy) return; const g = G[$('#gs-g').value], text = $('#gs-t').value.trim(), w = $('#gs-w').value, at = w ? new Date(w).getTime() : 0, say = t => { $('#gs-m').textContent = t; };
    if (!text) return; if (w && !(at > Date.now() + 60000)) return say(err(Error('time')));
    busy = true; say('…');
    try { const d = { code: g.code, lang: g.lang, variants: { [g.lang]: { text, label: (TXT[g.lang] || TXT.uz)(s)[1] } }, url, photo: '', pin: false }, v = await api({ ...d, op: 'review' });
      await api({ ...d, op: at ? 'schedule' : 'publish', ...(at ? { at } : {}), confirm: true, token: v.token, expires: v.expires }); close(); CI.toast(at ? '⏰ ' + Z('Rejalashtirildi', 'Запланировано', 'Scheduled', '已定时') : '✅ ' + Z('Guruhga yuborildi', 'Отправлено в группу', 'Sent to the group', '已发到班级群'), 'ok'); }
    catch (x) { say('⚠️ ' + err(x)); } busy = false;
  }
}

/* ---------------------------------------------------------------- o'quvchi */
function student() {
  const secs = V.build(opt()), A = {}; let done = false, run = 0;
  const same = (a, b) => V.plain(a) === V.plain(b);
  document.title = name();
  if (!secs.length) { app.innerHTML = `<div class="st"><div class="card">${Z('Vazifa topilmadi. Havolani laoshidan qayta so‘rang.', 'Задание не найдено. Попросите ссылку ещё раз.', 'Homework not found. Ask your teacher for the link again.', '未找到作业，请向老师重新索取链接。')}</div></div>`; return; }
  const play = (t, id, slow) => `<button class="play ${slow ? 's' : ''}" data-say="${e(id)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Sekin' : 'Tinglash'}">${slow ? '🐢' : '🔊 ' + t}</button>`;
  const lines = t => t.map(l => `<div class="hz" style="margin:0 0 8px">${l.sp ? `<small class="muted" style="font:13px system-ui">${e(l.sp)}:</small> ` : ''}${l.no ? `<b style="font:700 13px system-ui;color:#a5332b">${l.no}</b> ` : ''}${e(l.zh)}<span class="py" ${S.py ? '' : 'hidden'}>${e(l.py)}</span></div>`).join('');
  const T = Z('Tinglash', 'Слушать', 'Listen', '听');
  function sec(s, si) {
    const id = k => si + '.' + k; let b = '';
    if (s.type === 'pick' || s.type === 'quiz') b = (s.text ? `<div class="hz" style="font-weight:700;text-align:center">${e(s.title)}</div><p>${play(T, si + '.all')} ${play('', si + '.all', 1)} <button class="play s" data-py>pinyin</button></p>${lines(s.text)}` : '') + s.items.map((i, k) => `<div class="q" data-q="${id(k)}">${s.type === 'pick' ? `<div>${k + 1}. ${play(T, id(k))} ${play('', id(k), 1)}</div>` : `<b>${k + 1}. ${e(i.q)}</b>`}${i.opts.map((o, x) => `<button class="opt" data-o="${id(k)}" data-x="${x}">${e(o)}</button>`).join('')}</div>`).join('');
    if (s.type === 'gap') b = `<p>${play(T, si + '.all')} ${play('', si + '.all', 1)}</p><div class="box">${s.box.map(w => `<b>${e(w)}</b>`).join('')}</div>` + s.items.map((i, k) => `<div class="hz" style="margin:0 0 8px" data-q="${id(k)}"><small class="muted" style="font:13px system-ui">${e(i.sp)}:</small> ${i.ans ? `${e(i.pre)}<select data-i="${id(k)}"><option value="">…</option>${s.box.map(w => `<option>${e(w)}</option>`).join('')}</select>${e(i.post)}` : e(i.text)}</div>`).join('');
    if (s.type === 'match') b = (s.text ? `<div class="hz" style="font-weight:700;text-align:center">${e(s.title)}</div><p><button class="play s" data-py>pinyin</button></p>${lines(s.text)}` : '') + s.opts.map((o, k) => `<p style="margin:4px 0"><b>${V.AB[k]}.</b> ${e(o)}</p>`).join('') + '<div style="margin-top:12px">' + s.items.map((i, k) => `<label data-q="${id(k)}" style="display:inline-flex;align-items:center;margin:0 12px 6px 0;font-weight:600">${k + 1}${s.text ? '' : ` <span class="hz" style="margin-left:6px">${e(i.q)}</span>`}<select data-i="${id(k)}"><option value="">…</option>${s.opts.map((_, x) => `<option value="${x}">${V.AB[x]}</option>`).join('')}</select></label>`).join('') + '</div>';
    if (s.type === 'order') b = s.items.map((i, k) => `<div class="q" data-q="${id(k)}" style="display:flex;gap:8px;align-items:flex-start"><select data-i="${id(k)}"><option value="">…</option>${s.items.map((_, x) => `<option>${x + 1}</option>`).join('')}</select><div class="hz">${e(i.q)}</div></div>`).join('');
    if (s.type === 'hanzi') b = s.items.map((i, k) => `<div class="q" data-q="${id(k)}"><b>${e(i.py)}</b> <span class="muted">— ${e(i.uz)}</span><input type="text" class="full" data-i="${id(k)}" autocomplete="off" lang="zh" placeholder="汉字"></div>`).join('');
    if (s.type === 'build') b = s.items.map((i, k) => `<div class="q" data-q="${id(k)}"><div class="box" style="margin:0">${i.toks.map(t => `<button class="tok" data-t="${id(k)}">${e(t)}</button>`).join('')}</div><input type="text" class="full" data-i="${id(k)}" readonly placeholder="${Z('So‘zlarni ketma-ket bosing', 'Нажимайте слова по порядку', 'Tap the words in order', '按顺序点击词语')}"></div>`).join('');
    if (s.type === 'trans') b = s.items.map((i, k) => `<div class="q" data-q="${id(k)}"><b>${k + 1}. ${e(i.q)}</b><input type="text" class="full" data-i="${id(k)}" autocomplete="off" lang="zh" placeholder="汉字"></div>`).join('');
    return `<section class="card"><h2>${SK[s.skill][0]} ${si + 1}. ${e(s.uz)}<span>${e(s.zh)}</span></h2>${b}</section>`;
  }
  app.innerHTML = `<div class="st"><div class="st-top"><img src="../shared/logo.svg" alt=""><div><h1>${e(name())}</h1><p>${skills(secs).map(k => SK[k][1] + ' ' + SK[k][2]).join(' · ')}</p></div></div>${secs.map(sec).join('')}</div><div class="st-bar"><b id="sc" role="status"></b><button class="btn-brand" id="chk">✅ ${Z('Tekshirish', 'Проверить', 'Check', '检查')}</button></div>`;
  const it = id => { const [a, b] = id.split('.'); return b === 'all' ? null : secs[a].items[b]; };
  async function say(btn) {
    const my = ++run; HSKAudio.stop(); app.querySelectorAll('.play.now').forEach(x => x.classList.remove('now')); if (btn.dataset.on) { delete btn.dataset.on; return; }
    app.querySelectorAll('.play[data-on]').forEach(x => delete x.dataset.on); btn.dataset.on = 1; btn.classList.add('now');
    const [a, b] = btn.dataset.say.split('.'), s = secs[a], list = b === 'all' ? (s.text ? s.text.map(l => l.zh) : s.items.map(i => i.say)) : [s.items[b].say], rate = btn.dataset.slow ? .65 : .9; let ok = false;
    for (const t of list) { if (my !== run) return; ok = await HSKAudio.speak(t, { force: true, rate }) || ok; if (my !== run) return; await HSKAudio.waitEnd(30000); await new Promise(r => setTimeout(r, 350)); }
    if (my === run) { btn.classList.remove('now'); delete btn.dataset.on; if (!ok) CI.toast(Z('Ovoz chiqmadi. Internetni tekshiring.', 'Нет звука. Проверьте интернет.', 'No sound. Check your connection.', '没有声音，请检查网络。'), 'err'); }
  }
  app.onclick = ev => {
    const p = ev.target.closest('[data-say]'), o = ev.target.closest('.opt'), t = ev.target.closest('.tok');
    if (p) return say(p);
    if (ev.target.closest('[data-py]')) return ev.target.closest('.card').querySelectorAll('.py').forEach(x => { x.hidden = !x.hidden; });
    if (done && (o || t)) return;
    if (o) { A[o.dataset.o] = +o.dataset.x; app.querySelectorAll(`.opt[data-o="${o.dataset.o}"]`).forEach(x => x.classList.toggle('on', x === o)); }
    if (t) { const id = t.dataset.t, inp = app.querySelector(`input[data-i="${id}"]`), L = inp._l || (inp._l = []); if (t.classList.contains('used')) { L.splice(L.indexOf(t), 1); t.classList.remove('used'); } else { L.push(t); t.classList.add('used'); } inp.value = L.map(x => x.textContent).join(''); A[id] = inp.value; }
    if (ev.target.closest('#chk')) done ? again() : check();
  };
  app.onchange = app.oninput = ev => { if (ev.target.dataset.i) A[ev.target.dataset.i] = ev.target.value; };
  function check() {
    let n = 0, all = 0; const empty = secs.reduce((a, s, si) => a + s.items.filter((i, k) => i.ans !== undefined && (A[si + '.' + k] === undefined || A[si + '.' + k] === '')).length, 0);
    if (empty && !confirm(Z(`${empty} ta savol bo‘sh. Baribir tekshiraymi?`, `Без ответа: ${empty}. Всё равно проверить?`, `${empty} left blank. Check anyway?`, `还有 ${empty} 题未答，仍要检查吗？`))) return;
    done = true;
    secs.forEach((s, si) => s.items.forEach((i, k) => { if (i.ans === undefined) return; all++; const id = si + '.' + k, v = A[id], box = app.querySelector(`[data-q="${id}"]`);
      const ok = ['pick', 'quiz', 'match', 'order'].includes(s.type) ? v !== undefined && v !== '' && +v === i.ans : same(v || '', i.ans); if (ok) n++;
      if (s.type === 'pick' || s.type === 'quiz') box.querySelectorAll('.opt').forEach((x, j) => { if (j === i.ans) x.classList.add('ok'); else if (j === v) x.classList.add('bad'); });
      else { const inp = box.querySelector('[data-i]'); inp.classList.add(ok ? 'ok' : 'bad'); inp.disabled = true; }
      const right = s.type === 'match' ? V.AB[i.ans] : ['pick', 'quiz'].includes(s.type) ? '' : i.ans;
      if (!ok && right !== '') box.insertAdjacentHTML(s.type === 'match' ? 'beforeend' : 'beforeend', `<${s.type === 'match' || s.type === 'gap' ? 'span' : 'div'} class="sam"> ${s.type === 'build' || s.type === 'trans' ? Z('Namuna', 'Образец', 'Sample', '参考') + ': ' : '✔ '}<b>${e(right)}</b></${s.type === 'match' || s.type === 'gap' ? 'span' : 'div'}>`);
      if (s.type === 'pick') box.insertAdjacentHTML('beforeend', `<div class="sam"><b>${e(i.say)}</b> ${e(i.py)}</div>`); }));
    app.querySelector('#sc').textContent = (n / all >= .8 ? '🎉 ' : '💪 ') + n + ' / ' + all; if (window.LZ_CN) app.querySelector('.st-top').insertAdjacentHTML('afterend', `<div class="card" style="text-align:center">${LZ_CN.seal(Math.round(n / all * 100))}</div>`); app.querySelector('#chk').textContent = '🔄 ' + Z('Qaytadan', 'Заново', 'Try again', '再做一遍'); scrollTo({ top: 0, behavior: 'smooth' });
  }
  function again() { run++; HSKAudio.stop(); student(); scrollTo(0, 0); }
}

/* ---------------------------------------------------------------- boshlash */
if (q.get('o')) { window.LZ_NO_HOME = true; student(); }
else {
  const need = ['firebase-app-compat', 'firebase-auth-compat', 'firebase-database-compat'].map(x => '../shared/vendor/' + x + '.js').concat('../shared/sb.js?v=pay1');
  (async () => { for (const u of need) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); if (CI.initFirebase) CI.initFirebase(); CI.requireTeacher(app, teacher); })().catch(() => { app.innerHTML = '<div class="card narrow mt2">⚠️ Internetni tekshirib, sahifani yangilang.</div>'; });
  document.addEventListener('ci:lang', () => { if (CI.user && CI.profile) teacher(); });
}
})();
