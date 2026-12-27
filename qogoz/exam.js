/* 🎓 Mashq HSK imtihoni: imtihon kodi, 考生序号, 模拟准考证, qatnashchilar ro'yxati, natijani e'lon qilish.
   Ism, raqam va parollar testKeys/<tid>/exam da (faqat egasi va admin o'qiydi). Ochiq tests/<tid>/pub da faqat shifrlangan natija turadi (sir.js). */
(function () {
'use strict';
const CI = window.CI, G = CI.G, Q = window.QSheet, K = window.QSir, esc = CI.esc, C = window.QZ, { S, Z, $, app, SEC, top, fail } = C;
const SITE = CI.here().replace(/qogoz\/$/, 'natija/'), dmy = d => d ? d.split('-').reverse().join('.') : '—', PASS = .6;
const ex = tid => ((S.keys[tid] || {}).exam) || {}, link = (e, c) => `${SITE}#c=${e.code}&n=${c.no}&p=${c.pw}`;
const btn = (a, t, c = 'btn-ghost', at = '') => `<button class="${c}" data-x="${a}" ${at}>${t}</button>`;

/* ---------- sozlash ---------- */
function form(E) {
  const x = E.exam; return `<div class="qz-x2"><div><label>${Z('Sana', 'Дата', 'Date', '日期')}</label><input type="date" id="qz-xd" value="${esc(x.date)}"></div><div><label>${Z('Vaqt', 'Время', 'Time', '时间')}</label><input type="time" id="qz-xt" value="${esc(x.time)}"></div></div>
   <label>${Z('Xonalar (vergul bilan)', 'Аудитории (через запятую)', 'Rooms (comma separated)', '考场（用逗号分隔）')}</label><input id="qz-xr" maxlength="120" value="${esc(x.rooms)}" placeholder="201, 202">
   <label>${Z('Qaysi guruhlar qatnashadi', 'Какие группы участвуют', 'Which groups take part', '参加的班级')}</label><div class="qz-st" id="qz-xgr">${G.mine().map(([id, g]) => `<label><input type="checkbox" data-xg="${id}" ${x.gids.includes(id) ? 'checked' : ''}>${esc(g.name)}</label>`).join('') || '—'}</div>
   <label>${Z('Tashqaridan kelganlar (har qatorda bitta ism)', 'Участники со стороны (по одному имени в строке)', 'Guests (one name per line)', '外来考生（每行一个姓名）')}</label><textarea id="qz-xg" rows="2" maxlength="4000">${esc(x.guests)}</textarea>
   ${E.id ? '' : `<label class="flex" style="gap:8px;margin-top:10px;font-weight:500"><input type="checkbox" id="qz-xm" ${x.mix ? 'checked' : ''} style="width:18px;height:18px;margin:0"> ${Z('O‘rinlarni aralashtirish (tanishlar yonma-yon tushmaydi)', 'Перемешать места (знакомые не сядут рядом)', 'Mix the seats (friends will not sit together)', '随机安排座位')}</label>`}`;
}
const guestsOf = E => [...new Set(E.exam.guests.split('\n').map(s => s.trim().replace(/\s+/g, ' ').slice(0, 80)).filter(Boolean))];
async function check(E) {
  if (!E.exam.gids.length && !guestsOf(E).length) { CI.toast(Z('Kamida bitta guruh tanlang.', 'Выберите хотя бы одну группу.', 'Choose at least one group.', '请至少选择一个班级。'), 'err'); return false; }
  if (!E.exam.date) { CI.toast(Z('Imtihon sanasini tanlang.', 'Укажите дату экзамена.', 'Choose the exam date.', '请选择考试日期。'), 'err'); return false; } return true;
}
const roomsOf = s => s.split(/[,;，；\n]+/).map(r => r.trim()).filter(Boolean).slice(0, 20);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function seat(list, rooms) { const L = Object.values(list).sort((a, b) => a.no - b.no), R = rooms.length ? rooms : [''], per = Math.ceil(L.length / R.length) || 1; L.forEach((c, i) => { c.room = R[Math.floor(i / per)] || ''; c.seat = i % per + 1; }); }
/* Nomzodlar: berilgan raqam va parol hech qachon o'zgarmaydi, yangi qo'shilgan keyingi raqamni oladi */
async function make(E, old) {
  const x = E.exam, o = (E.id && old && old.list) || {}, list = {}, add = [], rooms = roomsOf(x.rooms);
  for (const g of x.gids) { if (!G.students[g]) await G.loadStudents(g); G.sortedStudents(g).forEach(([sid, s]) => { if (o[sid]) list[sid] = { ...o[sid], name: s.name, gid: g }; else if (!list[sid] && !add.some(a => a[0] === sid)) add.push([sid, { name: s.name, gid: g }]); }); }
  const gs = Object.entries(o).filter(([, c]) => !c.gid); guestsOf(E).forEach(n => { const e = gs.find(([, c]) => c.name === n); if (e) list[e[0]] = e[1]; else add.push(['mehmon' + CI.rid(8), { name: n, gid: null }]); });
  if (E.id) { const ses = (await CI.db.ref('sessions/' + E.id).once('value')).val() || {}; Object.values(ses).forEach(s => { if (o[s.studentId] && !list[s.studentId]) list[s.studentId] = o[s.studentId]; }); }   // natijasi bor odam o'chmaydi
  if (x.mix && !E.id) shuffle(add); let no = Math.max(0, ...Object.values(o).map(c => c.no)); add.forEach(([sid, c]) => { list[sid] = { ...c, no: ++no, pw: K.newPw() }; });
  if (!E.id || roomsOf(old.rooms || '').join() !== rooms.join()) seat(list, rooms);
  else add.forEach(([sid]) => { const n = {}; (rooms.length ? rooms : ['']).forEach(r => n[r] = 0); let top = {}; Object.values(list).forEach(c => { if (c.seat) { n[c.room] = (n[c.room] || 0) + 1; top[c.room] = Math.max(top[c.room] || 0, c.seat); } }); const r = Object.keys(n).sort((a, b) => n[a] - n[b])[0]; Object.assign(list[sid], { room: r, seat: (top[r] || 0) + 1 }); });
  let code = E.id && old ? old.code : ''; while (!code) { const c = 'M' + E.lv + '-' + (1e4 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e4); if (!(await CI.db.ref('tests/' + K.tidOf(c) + '/title').once('value')).exists()) code = c; }
  return { code, date: x.date, time: x.time || '', rooms: x.rooms.trim(), gids: x.gids, list, at: (E.id && old && old.at) || null };
}

/* ---------- imtihon sahifasi ---------- */
const best = sid => { const e = Object.entries(S.ses).filter(([id, s]) => s.studentId === sid && s.paper && S.res[id])[0]; return e ? { id: e[0], s: e[1], r: S.res[e[0]] } : null; };
const secs = (x, r) => { const o = {}; Object.entries(x.questions).forEach(([id, q]) => { const a = o[q.sec] = o[q.sec] || [0, 0], v = r.verdicts[id]; a[1]++; a[0] += v === 'correct' ? 1 : typeof v === 'number' ? v : 0; }); return Object.entries(o).map(([s, [a, b]]) => [s, Math.round(a / b * 100)]); };
const left = (tid, b) => { const ov = (b.s.review || {}).overrides || {}; return C.manOf(tid).filter(m => ov[m.id] == null).length; };
async function hub(tid) {
  C.stop(); S.view = 'hub'; app.innerHTML = '<p class="muted center mt2">⏳</p>'; if (S.tid !== tid) { S.ses = {}; S.res = {}; } try { await C.watch(tid); } catch (e) { return fail(e); } S.view = 'hub'; S.tid = tid; draw(); scrollTo(0, 0);
}
function rows(tid) { return C.roster(tid).map(([sid, c]) => ({ sid, c, b: best(sid) })); }
function draw() {
  const tid = S.tid, x = S.tests[tid], e = ex(tid); if (!x || !e.code) return; let R = rows(tid); const done = R.filter(r => r.b), sc = done.map(r => r.b.r), mx = x.settings.maxScore, ok = sc.filter(r => r.score >= mx * PASS).length, un = done.filter(r => left(tid, r.b)), late = e.at && done.some(r => (r.b.r.gradedAt || 0) > e.at), SX = Object.values(x.questions).reduce((a, q) => a.includes(q.sec) ? a : [...a, q.sec], []);
  if (S.byScore) R = [...R].sort((a, b) => (b.b ? b.b.r.score : -1) - (a.b ? a.b.r.score : -1)); const y = scrollY;
  app.innerHTML = `<div class="qz notr">${top(Z('Mashq imtihoni', 'Пробный экзамен', 'Mock exam', '模拟考试'), true)}
  <div class="card qz-hub"><div class="qz-code"><small>${Z('Imtihon kodi', 'Код экзамена', 'Exam code', '考试代码')}</small><b>${esc(e.code)}</b></div><div><h2>${esc(x.title)}</h2><p class="lead" style="margin:0">${dmy(e.date)}${e.time ? ' · ' + esc(e.time) : ''}${e.rooms ? ' · ' + Z('xona', 'ауд.', 'room', '考场') + ' ' + esc(e.rooms) : ''} · ${R.length} ${Z('kishi', 'чел.', 'people', '人')}</p></div></div>
  <div class="card"><div class="qz-stp">
    <div><i>1</i><b>${Z('Tayyorlash', 'Подготовка', 'Prepare', '准备')}</b>${btn('tickets', '🎫 ' + Z('Ruxsatnoma', 'Пропуска', 'Tickets', '模拟准考证'))}${btn('list', '📋 ' + Z('Imzo ro‘yxati', 'Лист регистрации', 'Sign-in list', '签到表'))}${btn('sheet', '🖨 ' + Z('Javob varag‘i', 'Бланки ответов', 'Answer sheets', '答题卡'))}${CI.isAdmin() ? btn('bot', '📤 ' + Z('Ruxsatnomani botdan', 'Пропуска через бота', 'Tickets by bot', '机器人发准考证')) : ''}${btn('edit', '✏️ ' + Z('Tahrirlash', 'Изменить', 'Edit', '编辑'))}</div>
    <div><i>2</i><b>${Z('Tekshirish', 'Проверка', 'Check', '批改')}</b>${btn('scan', '📷 ' + Z('Kamera', 'Камера', 'Camera', '摄像头'), 'btn-p')}<span class="qz-inf">${done.length} / ${R.length}</span>${un.length ? `<span class="qz-inf warn">✍️ ${Z(un.length + ' ta varaqda yozma javoblar baholanmagan', 'Письменная часть не оценена: ' + un.length, un.length + ' sheets with unmarked writing', un.length + ' 份书写未批改')}</span>` : ''}</div>
    <div><i>3</i><b>${Z('Natija', 'Результаты', 'Results', '成绩')}</b>${btn('pub', e.at ? '🔄 ' + Z('Qayta e’lon qilish', 'Опубликовать заново', 'Publish again', '重新公布') : '📢 ' + Z('E’lon qilish', 'Опубликовать', 'Publish', '公布成绩'), e.at && !late ? 'btn-ghost' : 'btn-brand', done.length ? '' : 'disabled')}${e.at ? btn('unpub', Z('Yopish', 'Закрыть', 'Unpublish', '撤回')) + (CI.isAdmin() ? btn('botres', '📤 ' + Z('Botdan xabar berish', 'Сообщить через бота', 'Notify by bot', '机器人通知')) : '') : ''}${btn('xlsx', '⬇️ Excel', 'btn-ghost', done.length ? '' : 'disabled')}<a class="btn-ghost" href="../laoshi/#live/${tid}">📊 ${Z('Xatolar tahlili', 'Анализ ошибок', 'Mistake analysis', '错题分析')}</a>
      <span class="qz-inf ${late ? 'warn' : ''}">${e.at ? late ? Z('E’londan keyin ball o‘zgargan', 'Баллы изменились после публикации', 'Scores changed after publishing', '公布后成绩有变动') : '✓ ' + Z('E’lon qilingan', 'Опубликовано', 'Published', '已公布') : Z('O‘quvchilar hali ko‘rmaydi', 'Ученики пока не видят', 'Students cannot see them yet', '学生暂时看不到')}</span></div></div>
   ${done.length ? `<div class="qz-sec"><span>${Z('O‘rtacha', 'Средний', 'Average', '平均')}: <b>${Math.round(sc.reduce((a, r) => a + r.score, 0) / sc.length)}</b> / ${mx}</span><span>${Z('O‘tdi', 'Сдали', 'Passed', '通过')}: <b>${ok}</b> / ${done.length}</span></div>` : ''}</div>
  <div class="card" style="overflow-x:auto"><table class="qz-t"><thead><tr><th>${btn('sort', '考生序号' + (S.byScore ? '' : ' ▾'), 'qz-th', 'data-v="0"')}</th><th>${Z('Ism', 'Имя', 'Name', '姓名')}</th><th>${Z('Xona · o‘rin', 'Ауд. · место', 'Room · seat', '考场·座位')}</th>${SX.map(k => `<th>${SEC()[k][1]}</th>`).join('')}<th>${btn('sort', Z('Ball', 'Балл', 'Score', '总分') + (S.byScore ? ' ▾' : ''), 'qz-th', 'data-v="1"')}</th><th></th></tr></thead><tbody>
   ${R.map(({ sid, c, b }) => { const m = b && Object.fromEntries(secs(x, b.r)), l = b && left(tid, b); return `<tr class="${b ? '' : 'no'}"><td class="n">${Q.no5(c.no)}</td><td><b>${esc(c.name)}</b><small>${esc(c.gid ? C.gname(c.gid) : Z('mehmon', 'гость', 'guest', '外来'))}</small></td><td>${esc(c.room ? c.room + ' · ' : '')}${c.seat}</td>${SX.map(k => `<td>${b ? m[k] : ''}</td>`).join('')}<td class="s">${b ? `<b class="${b.r.score >= mx * PASS ? 'ok' : 'bad'}">${b.r.score}</b>` : '—'}</td><td>${b && C.manOf(tid).length ? btn('mark', '✍️' + (l ? ' ' + l : ''), 'btn-ghost btn-sm', `data-s="${sid}" title="${Z('Yozma javoblarni baholash', 'Оценить письменные ответы', 'Mark written answers', '批改书写题')}"`) : ''}</td></tr>`; }).join('')}</tbody></table></div></div>`;
  scrollTo(0, y);
}

/* ---------- chop etish ---------- */
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const out = h => { document.getElementById('print').innerHTML = h; setTimeout(() => window.print(), 200); };
function ticket(e, x, c) {
  const lv = x.paper.lv, r = (k, u, v) => `<div><span>${k}<i>${u}</i></span><b>${esc(v)}</b></div>`;
  return `<div class="tk"><header>HSK${lv ? '（' + '一二三四五六'[lv - 1] + '级）' : ''}模拟准考证<small>${Z('Mashq imtihoniga ruxsatnoma', 'Пропуск на пробный экзамен', 'Mock exam ticket', '仅用于校内模拟考试')}</small></header><div class="tk-b"><div class="tk-l">${r('姓名', Z('Ism', 'Имя', 'Name', ''), c.name)}${r('考生序号', Z('Raqam', 'Номер', 'Number', ''), Q.no5(c.no))}${r('考试代码', Z('Kod', 'Код', 'Code', ''), e.code)}${r('时间', Z('Vaqt', 'Время', 'Time', ''), dmy(e.date) + '  ' + (e.time || ''))}${r('考场 · 座位', Z('Xona · o‘rin', 'Ауд. · место', 'Room · seat', ''), (c.room || '—') + ' · ' + c.seat)}${r('查询密码', Z('Natija paroli', 'Пароль', 'Password', ''), c.pw)}</div><div class="tk-q">${CI.qrSvg(link(e, c), { margin: 1 })}<small>${Z('Natijani shu yerda ko‘rasiz', 'Здесь будет результат', 'See your result here', '扫码查成绩')}</small></div></div><footer>${Z('15 daqiqa oldin keling. 2B qalam va o‘chirg‘ich oling. Raqamingizni varaqqa bo‘yaysiz. Parolni hech kimga bermang.', 'Приходите за 15 минут. Возьмите карандаш 2B и ластик. Номер закрасьте на бланке. Пароль никому не давайте.', 'Come 15 minutes early. Bring a 2B pencil and an eraser. Fill in your number on the sheet. Keep the password to yourself.', '请提前 15 分钟到场，携带 2B 铅笔和橡皮，在答题卡上填涂考生序号。请勿泄露密码。')}</footer></div>`;
}
const tickets = tid => out(chunk(C.roster(tid), 6).map(p => `<section class="pg tks">${p.map(([, c]) => ticket(ex(tid), S.tests[tid], c)).join('')}</section>`).join(''));
function signList(tid) {
  const e = ex(tid), x = S.tests[tid], by = {}; C.roster(tid).forEach(([, c]) => (by[c.room] = by[c.room] || []).push(c));
  out(Object.entries(by).map(([room, L]) => chunk(L.sort((a, b) => a.seat - b.seat), 28).map(p => `<section class="pg sl"><h1>模拟考试签到表 · ${Z('Imzo ro‘yxati', 'Лист регистрации', 'Sign-in list', '签到表')}</h1><p><b>${esc(x.title)}</b> · ${esc(e.code)} · ${dmy(e.date)} ${esc(e.time || '')}${room ? ` · 考场 <b>${esc(room)}</b>` : ''}</p><table><thead><tr><th>座位</th><th>考生序号</th><th>姓名 · ${Z('Ism', 'Имя', 'Name', '')}</th><th>班级</th><th>签名 · ${Z('Imzo', 'Подпись', 'Signature', '')}</th></tr></thead><tbody>${p.map(c => `<tr><td>${c.seat}</td><td>${Q.no5(c.no)}</td><td>${esc(c.name)}</td><td>${esc(c.gid ? C.gname(c.gid) : '—')}</td><td></td></tr>`).join('')}</tbody></table></section>`).join('')).join(''));
}

/* ---------- natija ---------- */
async function publish(tid, b) {
  const x = S.tests[tid], e = ex(tid), R = rows(tid), un = R.filter(r => r.b && left(tid, r.b)).length, ab = R.filter(r => !r.b).length;
  if (!await CI.confirm(Z('Har bir o‘quvchi faqat o‘z natijasini kod, raqam va parol bilan ko‘radi.', 'Каждый ученик увидит только свой результат по коду, номеру и паролю.', 'Each student will see only their own result with the code, number and password.', '每位学生凭代码、序号和密码只能查看自己的成绩。') + (un ? '\n\n✍️ ' + Z(un + ' ta varaqda yozma javoblar baholanmagan, ular 0 ball bo‘lib chiqadi.', 'Письменная часть не оценена: ' + un + '. Она будет показана как 0.', un + ' sheets have unmarked writing, which will show as 0.', un + ' 份书写未批改，将显示为 0 分。') : '') + (ab ? '\n\n' + Z(ab + ' kishining varag‘i yo‘q: «qatnashmagan» deb chiqadi.', 'Нет бланка у ' + ab + ' чел.: будет «не участвовал».', ab + ' people have no sheet: shown as “absent”.', ab + ' 人没有答题卡，将显示“缺考”。') : ''), { ok: '📢 ' + Z('E’lon qilish', 'Опубликовать', 'Publish', '公布成绩') })) return;
  b.disabled = true; b.textContent = '⏳'; const pub = {}, at = Date.now(), num = Object.fromEntries((x.order || []).map((id, i) => [id, i + 1])), auto = new Set(C.info(tid).sp.filter(s => s.k !== 'man').map(s => s.id));
  try {
    for (const { c, b: q } of R) { const d = await K.derive(e.code, c.no, c.pw), o = { n: c.name, no: c.no, t: x.title, c: e.code, lv: x.paper.lv, d: e.date }; if (!q) o.ab = 1; else Object.assign(o, { sc: q.r.score, mx: x.settings.maxScore, ok: q.r.score >= x.settings.maxScore * PASS ? 1 : 0, s: secs(x, q.r), un: left(tid, q) ? 1 : 0, w: Object.entries(q.r.verdicts).filter(([id, v]) => auto.has(id) && v !== 'correct').map(([id]) => num[id]).sort((a, z) => a - z) }); pub[d.id] = await K.seal(d, o); }
    await CI.db.ref().update({ [`tests/${tid}/pub`]: pub, [`tests/${tid}/paper/exam/at`]: at, [`testKeys/${tid}/exam/at`]: at }); S.keys[tid].exam.at = at; CI.log('test.publish', { targetName: x.title, testId: tid }); CI.toast('📢 ' + Z('Natijalar e’lon qilindi', 'Результаты опубликованы', 'Results published', '成绩已公布'), 'ok');
  } catch (err) { fail(err); } draw();
}
async function unpub(tid) { try { await CI.db.ref().update({ [`tests/${tid}/pub`]: null, [`tests/${tid}/paper/exam/at`]: null, [`testKeys/${tid}/exam/at`]: null }); S.keys[tid].exam.at = null; draw(); } catch (e) { fail(e); } }
function xlsx(tid) {
  const x = S.tests[tid], e = ex(tid), R = rows(tid).sort((a, b) => (b.b ? b.b.r.score : -1) - (a.b ? a.b.r.score : -1)), first = R.find(r => r.b), SX = secs(x, first.b.r).map(s => s[0]);
  CI.downloadXlsx(`${e.code}.xlsx`, [{ name: e.code, cols: [6, 11, 30, 22, 12, ...SX.map(() => 10), 10, 12], rows: [['#', '考生序号', Z('Ism', 'Имя', 'Name', '姓名'), Z('Guruh', 'Группа', 'Group', '班级'), Z('Xona · o‘rin', 'Ауд. · место', 'Room · seat', '考场·座位'), ...SX.map(k => SEC()[k][1]), Z('Ball', 'Балл', 'Score', '总分'), Z('Natija', 'Итог', 'Result', '结果')], ...R.map(({ c, b }, i) => { const m = b && Object.fromEntries(secs(x, b.r)); return [b ? i + 1 : '', Q.no5(c.no), c.name, c.gid ? C.gname(c.gid) : '', (c.room ? c.room + ' · ' : '') + c.seat, ...SX.map(k => b ? m[k] : ''), b ? b.r.score : '', b ? b.r.score >= x.settings.maxScore * PASS ? Z('o‘tdi', 'сдал', 'passed', '通过') : Z('o‘tmadi', 'не сдал', 'not passed', '未通过') : Z('qatnashmadi', 'отсутствовал', 'absent', '缺考')]; })] }]);
}
/* Yozma javoblar: varaqni qo'lga olib, har savolga ball */
function mark(tid, sid) {
  const x = S.tests[tid], b = best(sid), c = ex(tid).list[sid], ov = { ...((b.s.review || {}).overrides || {}) }, M = C.manOf(tid), V = [['correct', '✓'], [.75, '¾'], [.5, '½'], [.25, '¼'], ['incorrect', '✗']];
  const body = () => M.map(m => `<div class="qz-mk"><b>${m.n}.</b>${V.map(([v, l]) => `<button class="qz-o ${v === 'incorrect' ? 'bad' : ''} ${ov[m.id] === v ? 'on' : ''}" data-m="${m.id}" data-v="${v}">${l}</button>`).join('')}</div>`).join('');
  const w = CI.modal({ title: '✍️ ' + Q.no5(c.no) + ' · ' + esc(c.name), html: `<div class="qz notr"><button class="btn-ghost btn-sm" data-rest="1" style="margin-bottom:8px">✓ ${Z('Belgilanmaganlari to‘g‘ri', 'Остальные верны', 'Mark the rest correct', '其余全对')}</button><div class="qz-mks">${body()}</div></div>`, actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: CI.t('c.save'), cls: 'btn-brand', keep: true, fn: close => { const s = { ...b.s, review: { ...(b.s.review || {}), overrides: ov, at: Date.now(), by: CI.myName() } }; C.keysOf(tid).then(k => CI.db.ref().update({ [`sessions/${tid}/${b.id}/review`]: s.review, [`results/${tid}/${b.id}`]: C.grade(x, k, s) })).then(close, fail); return false; } }] });
  w.el.addEventListener('click', ev => { const t = ev.target.closest('[data-m],[data-rest]'); if (!t) return; if (t.dataset.rest) { M.forEach(m => { if (ov[m.id] == null) ov[m.id] = 'correct'; }); w.el.querySelector('.qz-mks').innerHTML = body(); return; } ov[t.dataset.m] = +t.dataset.v ? +t.dataset.v : t.dataset.v; w.el.querySelector('.qz-mks').innerHTML = body(); });
}
/* Botga ulangan o'quvchilarga shaxsiy xabar (faqat admin, faqat tugma bosilganda) */
const TX = { t: { uz: (x, e, c) => `🎫 HSK mashq imtihoniga ruxsatnoma\n\n${c.name}\n考生序号: ${Q.no5(c.no)}\nImtihon kodi: ${e.code}\nSana: ${dmy(e.date)} ${e.time}\n${c.room ? 'Xona: ' + c.room + ', o‘rin: ' : 'O‘rin: '}${c.seat}\nNatija paroli: ${c.pw}\n\n15 daqiqa oldin keling, 2B qalam va o‘chirg‘ich oling. Parolni hech kimga bermang.`, ru: (x, e, c) => `🎫 Пропуск на пробный экзамен HSK\n\n${c.name}\n考生序号: ${Q.no5(c.no)}\nКод экзамена: ${e.code}\nДата: ${dmy(e.date)} ${e.time}\n${c.room ? 'Аудитория: ' + c.room + ', место: ' : 'Место: '}${c.seat}\nПароль для результата: ${c.pw}\n\nПриходите за 15 минут, возьмите карандаш 2B и ластик. Пароль никому не давайте.`, en: (x, e, c) => `🎫 HSK mock exam ticket\n\n${c.name}\n考生序号: ${Q.no5(c.no)}\nExam code: ${e.code}\nDate: ${dmy(e.date)} ${e.time}\n${c.room ? 'Room: ' + c.room + ', seat: ' : 'Seat: '}${c.seat}\nResult password: ${c.pw}\n\nCome 15 minutes early with a 2B pencil and an eraser. Keep the password to yourself.`, zh: (x, e, c) => `🎫 HSK 模拟准考证\n\n${c.name}\n考生序号：${Q.no5(c.no)}\n考试代码：${e.code}\n时间：${dmy(e.date)} ${e.time}\n${c.room ? '考场：' + c.room + '，' : ''}座位：${c.seat}\n查询密码：${c.pw}\n\n请提前 15 分钟到场，携带 2B 铅笔和橡皮。请勿泄露密码。` },
  r: { uz: (x, e, c) => `📊 HSK mashq imtihoni natijangiz tayyor (${e.code}).\nKo‘rish: ${link(e, c)}`, ru: (x, e, c) => `📊 Готов ваш результат пробного HSK (${e.code}).\nСмотреть: ${link(e, c)}`, en: (x, e, c) => `📊 Your HSK mock exam result is ready (${e.code}).\nSee it: ${link(e, c)}`, zh: (x, e, c) => `📊 您的 HSK 模拟考试成绩已出（${e.code}）。\n查看：${link(e, c)}` } };
async function bot(tid, k, b) {
  const x = S.tests[tid], e = ex(tid), L = C.roster(tid).filter(([, c]) => c.gid), call = async d => { const pin = await CI.sbSession(), r = await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin, op: 'exam', ...d }), signal: AbortSignal.timeout(90000) }), j = await r.json(); if (!j.ok) throw Error(j.reason || 'server'); return j; };
  const say = r => CI.toast({ quiet: Z('Jim vaqt (22:00–07:00). Ertalab yuboring.', 'Тихие часы (22:00–07:00). Отправьте утром.', 'Quiet hours (22:00–07:00). Send it in the morning.', '静默时段（22:00–07:00），请早上再发。') }[r] || Z('Yuborilmadi. Qayta urinib ko‘ring.', 'Не отправлено. Попробуйте снова.', 'Not sent. Try again.', '发送失败，请重试。'), 'err', 5000);
  b.disabled = true; try {
    const { on } = await call({ check: L.map(([sid]) => sid) }); b.disabled = false; if (!on.length) return CI.toast(Z('Bu imtihondan hech kim botga ulanmagan.', 'Никто из участников не подключён к боту.', 'None of the participants is linked to the bot.', '考生均未绑定机器人。'), 'err');
    if (!await CI.confirm(Z(`${L.length} kishidan ${on.length} tasi botga ulangan. Shu ${on.length} kishining har biriga o‘ziniki yuboriladi.`, `К боту подключены ${on.length} из ${L.length}. Каждому из них уйдёт его собственное сообщение.`, `${on.length} of ${L.length} are linked to the bot. Each of them will get their own message.`, `${L.length} 人中有 ${on.length} 人绑定了机器人，每人将收到自己的消息。`) + '\n\n' + esc(TX[k][CI.lang](x, e, ex(tid).list[on[0]])), { ok: '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送') })) return;
    b.disabled = true; let n = 0; for (const p of chunk(on, 25)) n += (await call({ items: p.map(sid => ({ sid, t: Object.fromEntries(Object.entries(TX[k]).map(([l, f]) => [l, f(x, e, ex(tid).list[sid])])) })) })).sent.length;
    CI.log('test.bot', { targetName: x.title, testId: tid, note: String(n) }); CI.toast('📤 ' + n + ' / ' + on.length, n === on.length ? 'ok' : 'err', 5000);
  } catch (er) { say(er.message); } b.disabled = false;
}
async function click(d, b) {
  const t = S.tid; switch (d.x) {
    case 'tickets': tickets(t); return true; case 'list': signList(t); return true; case 'sheet': C.printView(t); return true; case 'scan': C.scan(t); return true; case 'edit': C.editKey(t); return true;
    case 'pub': await publish(t, b); return true; case 'unpub': await unpub(t); return true; case 'xlsx': xlsx(t); return true; case 'mark': mark(t, d.s); return true; case 'sort': S.byScore = d.v === '1'; draw(); return true; case 'bot': bot(t, 't', b); return true; case 'botres': bot(t, 'r', b); return true; }
  return false;
}
window.QX = { form, check, make, hub, draw, click, ticket };
})();
