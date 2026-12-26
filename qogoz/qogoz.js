/* 📷 Qog'oz test: javob varag'ini chop etish, telefon kamerasi bilan o'qish, natijani Zhuli jadvaliga yozish.
   Suratlar hech qayerga yuborilmaydi va saqlanmaydi — hammasi shu qurilmada o'qiladi. */
(function () {
'use strict';
const CI = window.CI, G = CI.G, Q = window.QSheet, O = window.QOmr, P = Q.P, esc = CI.esc, app = document.getElementById('app'), $ = s => app.querySelector(s);
const Z = (u, r, e, z) => ({ uz: u, ru: r, en: e, zh: z })[CI.lang] || u;
const SEC = () => ({ l: ['一、听力', Z('Tinglash', 'Аудирование', 'Listening', '听力')], r: ['二、阅读', Z('O‘qish', 'Чтение', 'Reading', '阅读')], w: ['三、书写', Z('Yozish', 'Письмо', 'Writing', '书写')], q: ['答题区', Z('Javoblar', 'Ответы', 'Answers', '答题区')] });
const COL = { 1: '#d8452f', 2: '#d63d86', 3: '#4457b8', 4: '#2b8fcf', 5: '#4fa63a', 6: '#d23a4e' };
const S = { view: 'home', tests: {}, tid: null, q: '', keys: {}, ses: {}, res: {}, gid: null };
const list = () => Object.entries(S.tests).filter(([, x]) => x.ownerUid === CI.me() || CI.isAdmin() && x.paper).sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
const order = x => (x.order && x.order.length ? x.order.filter(id => x.questions && x.questions[id]) : Object.keys(x.questions || {}).sort());
const IC = {}; const info = tid => { const x = S.tests[tid]; if (IC[tid] && IC[tid].x === x) return IC[tid]; const sp = Q.specOf(x, order(x)); return IC[tid] = { x, sp, L: Q.layout(sp), t: Q.tag(tid, sp), auto: sp.filter(s => s.k !== 'man').length, man: sp.filter(s => s.k === 'man') }; };
const gname = gid => (G.groups[gid] || {}).name || '';
const ap = t => t.replace(/‘/g, "'");   // sarlavha shriftida ‘ keng chiqadi
const top = (t, back) => CI.topbar({ title: ap(t), right: CI.userMenu() }) + (back ? `<button class="btn-ghost btn-sm" data-a="home" style="margin:0 0 12px">← ${Z('Testlar', 'Тесты', 'Tests', '测试列表')}</button>` : '');
const fail = e => CI.toast(CI.errMsg(e), 'err');

/* ================================================================ BOSH RO'YXAT */
function home() {
  stop(); S.view = 'home'; const q = S.q.toLowerCase(), all = list().map(([id, x]) => [id, x, info(id)]).filter(([, x, i]) => i.auto && (!q || x.title.toLowerCase().includes(q)));
  app.innerHTML = `<div class="qz notr">${top(Z('Qog‘oz testni kamera bilan tekshirish', 'Проверка бумажных тестов камерой', 'Check paper tests with the camera', '用摄像头批改纸质试卷'))}
  <div class="card"><p class="lead">${Z('Javob varag‘ini chop eting, o‘quvchilar 2B qalam bilan bo‘yasin. Keyin telefonni varaq ustiga tuting: ball o‘zi chiqadi va jadvalga tushadi.', 'Распечатайте бланк, ученики закрашивают ответы карандашом 2B. Затем наведите телефон: балл посчитается и попадёт в таблицу.', 'Print the answer sheet and have students fill it in with a 2B pencil. Then hold the phone over it: the score is worked out and saved.', '打印答题卡，学生用 2B 铅笔填涂，然后用手机对准答题卡，成绩会自动计算并写入表格。')}</p>
   <div class="qz-top"><button class="btn-brand" data-a="new" id="qz-new">＋ ${Z('HSK varag‘i', 'Бланк HSK', 'HSK sheet', 'HSK 答题卡')}</button><button class="btn-p" data-a="scan" id="qz-scan">📷 ${Z('Tekshirishni boshlash', 'Начать проверку', 'Start checking', '开始批改')}</button><input type="search" id="qz-q" value="${esc(S.q)}" placeholder="${Z('Test nomi', 'Название теста', 'Test name', '测试名称')}"></div></div>
  <div class="card" id="qz-list">${S.loaded ? all.slice(0, 80).map(([id, x, i]) => `<div class="qz-r"><div><b>${esc(x.title)}</b><small>${[x.groupId ? gname(x.groupId) : '', Z(i.auto + ' ta savol kamera bilan', i.auto + ' вопр. камерой', i.auto + ' questions by camera', i.auto + ' 题自动批改'), i.man.length ? Z(i.man.length + ' ta qo‘lda', i.man.length + ' вручную', i.man.length + ' by hand', i.man.length + ' 题手动') : ''].filter(Boolean).map(esc).join(' · ')}</small></div>
    <div class="act">${x.paper ? `<button class="btn-ghost btn-sm" data-a="key" data-t="${id}">🔑 ${Z('Kalit', 'Ключ', 'Key', '答案')}</button>` : ''}<button class="btn-ghost btn-sm" data-a="print" data-t="${id}">🖨 ${Z('Varaq', 'Бланк', 'Sheet', '答题卡')}</button><button class="btn-ghost btn-sm" data-a="scan" data-t="${id}">📷 ${Z('Tekshirish', 'Проверить', 'Check', '批改')}</button><a class="btn-ghost btn-sm" style="text-decoration:none" href="../laoshi/#live/${id}">📊 ${Z('Jadval', 'Таблица', 'Results', '成绩表')}</a></div></div>`).join('') || `<p class="lead">${Z('Hali mos test yo‘q. «HSK varag‘i»ni bosing yoki Testlar bo‘limida variantli test tuzing.', 'Подходящих тестов пока нет. Создайте бланк HSK или тест с вариантами ответов.', 'No suitable tests yet. Create an HSK sheet or a multiple-choice test.', '还没有合适的测试。请创建 HSK 答题卡或选择题测试。')}</p>` : `<p class="lead">⏳</p>`}</div></div>`;
}

/* ================================================================ HSK VARAG'I: KALIT */
const TY = () => [['tf', '✓ ✗'], ['3', 'A–C'], ['4', 'A–D'], ['5', 'A–E'], ['6', 'A–F'], ['line', Z('yozma', 'письменно', 'written', '书写')]];
const rowsOf = lv => Q.HSK[lv].map(r => [...r]);
function newSheet() {
  S.view = 'edit'; S.E = { id: null, lv: 1, title: '', gid: S.gid || '', rows: rowsOf(1), key: {}, open: false }; edit();
}
function editKey(tid) {
  const x = S.tests[tid]; S.view = 'edit'; app.innerHTML = '<p class="muted center mt2">⏳</p>';
  CI.db.ref('testKeys/' + tid).once('value').then(v => { const K = (v.val() || {}).answers || {}, key = {}, ids = order(x); ids.forEach((id, i) => { if (K[id] && K[id].c != null) key[i + 1] = K[id].c; });
    S.E = { id: tid, lv: x.paper.lv, title: x.title, gid: x.groupId || '', rows: x.paper.rows, key, pin: (v.val() || {}).pin }; edit(); }).catch(e => { fail(e); home(); });
}
const items = E => { let n = 0; const o = []; E.rows.forEach(([sec, c, t]) => { for (let i = 0; i < c; i++) { n++; o.push({ n, sec, t: String(t) }); } }); return o; };
const optN = t => t === 'tf' ? 2 : +t || 0;
function edit() {
  const E = S.E, it = items(E), need = it.filter(q => optN(q.t)), have = need.filter(q => E.key[q.n] != null).length; let sec = '';
  app.innerHTML = `<div class="qz notr">${top(E.id ? Z('Javoblar kaliti', 'Ключ ответов', 'Answer key', '答案') : Z('Yangi HSK varag‘i', 'Новый бланк HSK', 'New HSK sheet', '新建 HSK 答题卡'), true)}
  <div class="card">${E.id ? '' : `<label>${Z('Daraja', 'Уровень', 'Level', '级别')}</label><div class="qz-lv">${[1, 2, 3, 4, 5, 6].map(l => `<button data-lv="${l}" class="${E.lv === l ? 'on' : ''}">HSK ${l}</button>`).join('')}<button data-lv="0" class="${E.lv === 0 ? 'on' : ''}">${Z('Boshqa', 'Другой', 'Custom', '自定义')}</button></div>`}
   ${E.lv === 0 && !E.id ? `<div>${E.rows.map((r, i) => `<div class="qz-row" style="margin:0 0 6px"><select data-ri="${i}" data-rk="0" style="width:auto;margin:0">${Object.entries(SEC()).map(([k, v]) => `<option value="${k}" ${r[0] === k ? 'selected' : ''}>${v[1]}</option>`).join('')}</select><input type="number" min="1" max="100" value="${r[1]}" data-ri="${i}" data-rk="1" style="width:90px;margin:0" aria-label="${Z('Savollar soni', 'Число вопросов', 'Number of questions', '题数')}"><select data-ri="${i}" data-rk="2" style="width:auto;margin:0">${TY().map(([k, v]) => `<option value="${k}" ${String(r[2]) === k ? 'selected' : ''}>${v}</option>`).join('')}</select>${E.rows.length > 1 ? `<button class="btn-ghost btn-sm" data-rd="${i}">✕</button>` : ''}</div>`).join('')}<button class="btn-ghost btn-sm" data-ra="1">＋ ${Z('Qator', 'Строка', 'Row', '添加一行')}</button></div>` : ''}
   <label>${Z('Nomi', 'Название', 'Name', '名称')}</label><input id="qz-t" maxlength="120" value="${esc(E.title)}" placeholder="HSK ${E.lv || ''} · H1${E.lv || 1}001">
   <label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-g"><option value="">${Z('Tanlanmagan', 'Не выбрана', 'Not chosen', '未选择')}</option>${G.mine().map(([id, g]) => `<option value="${id}" ${E.gid === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></div>
  <div class="card"><h2>🔑 ${Z("To'g'ri javoblar", 'Правильные ответы', 'Correct answers', '正确答案')} <small class="muted" id="qz-n">${have}/${need.length}</small></h2>
   <p class="lead">${Z('Javoblarni bosib belgilang yoki bittada yozib qo‘ying: √×ACBDF… Bo‘shliq va raqamlar hisobga olinmaydi.', 'Отметьте ответы или вставьте строкой: √×ACBDF… Пробелы и номера не учитываются.', 'Tap the answers or paste them as one line: √×ACBDF… Spaces and numbers are ignored.', '点选答案，或一次粘贴：√×ACBDF……空格和题号会被忽略。')}</p>
   <div class="qz-row" style="margin-top:0"><input id="qz-p" style="flex:1 1 260px;margin:0" placeholder="√×√√× ACBBA FBDCA …" autocomplete="off" spellcheck="false"><button class="btn-ghost" data-a="paste">${Z('Qo‘yish', 'Вставить', 'Fill in', '填入')}</button></div>
   <div class="qz-key">${it.map(q => { const n = optN(q.t), hd = q.sec !== sec ? (sec = q.sec, `<h4>${SEC()[q.sec][0]} · ${SEC()[q.sec][1]}</h4>`) : ''; return hd + (n ? `<div class="q"><i>${q.n}.</i>${Array.from({ length: n }, (_, j) => { const v = q.t === 'tf' ? j === 0 : j; return `<button class="qz-o ${E.key[q.n] === v ? 'on' : ''}" data-k="${q.n}" data-v="${q.t === 'tf' ? (j ? 'f' : 't') : j}">${q.t === 'tf' ? (j ? '✗' : '✓') : Q.LET[j]}</button>`; }).join('')}</div>` : ''); }).join('')}</div>
   ${it.some(q => !optN(q.t)) ? `<p class="lead mt">✍️ ${Z('Yozma savollar varaqda bo‘ladi, ularni surat bo‘yicha o‘zingiz baholaysiz.', 'Письменные задания будут на бланке, их вы оцените сами по снимку.', 'Written questions are on the sheet; you mark those yourself from the picture.', '书写题在答题卡上，由您根据照片评分。')}</p>` : ''}
   <div class="qz-row"><button class="btn-brand btn-lg" data-a="save">${Z('Saqlash', 'Сохранить', 'Save', '保存')}</button></div></div></div>`;
}
/* √×ABC… → javoblar; raqam, bo'shliq, nuqta tashlab ketiladi. Yozma savollar o'tkaziladi */
function parseKey(str, need) {
  const T = [...String(str).toUpperCase().replace(/[АВСЕ]/g, c => ({ 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E' })[c])].map(c => '√✓✔对T'.includes(c) ? 't' : '×✗✘X错'.includes(c) ? 'f' : /[A-J]/.test(c) ? c : '').filter(Boolean), key = {}; let i = 0;
  for (const c of T) { if (i >= need.length) return { key, err: need.length + 1, over: true }; const q = need[i++], n = optN(q.t); if (q.t === 'tf') { const v = c === 't' ? true : c === 'f' ? false : null; if (v === null) return { key, err: q.n }; key[q.n] = v; } else { const j = Q.LET.indexOf(c); if (j < 0 || j >= n) return { key, err: q.n }; key[q.n] = j; } }
  return { key, n: T.length };
}
window.QZ_parseKey = parseKey;
async function save() {
  const E = S.E; E.title = $('#qz-t').value.trim(); E.gid = $('#qz-g').value; const it = items(E), need = it.filter(q => optN(q.t)), miss = need.filter(q => E.key[q.n] == null);
  if (E.title.length < 2) return CI.toast(Z('Nomini yozing.', 'Введите название.', 'Enter a name.', '请输入名称。'), 'err');
  if (!need.length) return CI.toast(Z('Kamida bitta variantli savol kerak.', 'Нужен хотя бы один вопрос с вариантами.', 'At least one multiple-choice question is needed.', '至少需要一道选择题。'), 'err');
  if (miss.length) return CI.toast(Z('Javobi belgilanmagan: ', 'Нет ответа: ', 'No answer set: ', '未设置答案：') + miss.slice(0, 8).map(q => q.n).join(', ') + (miss.length > 8 ? '…' : ''), 'err');
  const id = E.id || CI.rid(10), old = E.id ? S.tests[E.id] : null, cnt = {}, qs = {}, keys = {}, ord = []; it.forEach(q => cnt[q.sec] = (cnt[q.sec] || 0) + 1); const secs = Object.keys(cnt).length;
  it.forEach(q => { const k = 'q' + String(q.n).padStart(3, '0'), n = optN(q.t); ord.push(k); qs[k] = { type: q.t === 'tf' ? 'tf' : n ? 'single' : 'text', text: String(q.n), sec: q.sec, points: Math.round(1e4 / cnt[q.sec]) / 100, ...(q.t === 'tf' || !n ? {} : { options: Array.from({ length: n }, (_, j) => Q.LET[j]) }), ...(q.t === 'abc' ? { abc: true } : {}) }; keys[k] = n ? { c: E.key[q.n] } : { accepted: ['—'] }; });
  const doc = { title: E.title, desc: null, groupId: E.gid || null, status: 'closed', startAt: null, endAt: null, settings: { timeLimit: 0, attempts: 0, shuffleQ: false, shuffleOpt: false, onLeave: 'off', unlockCode: false, showScore: 'now', showAnswers: 'never', maxScore: E.lv ? (E.lv < 3 ? 200 : 300) : 100, partial: false, zmissOff: true }, order: ord, questions: qs,
    paper: { lv: E.lv, sec: secs, rows: E.rows }, ownerUid: old ? old.ownerUid : CI.me(), ownerName: old ? old.ownerName || '' : CI.myName(), createdAt: old ? old.createdAt : Date.now(), updatedAt: Date.now() };
  try {
    await CI.db.ref().update({ ['tests/' + id]: doc, ['testKeys/' + id]: { answers: keys, pin: E.pin || String(Math.floor(1e5 + Math.random() * 9e5)) } });
    CI.log(E.id ? 'test.edit' : 'test.create', { targetName: E.title, testId: id }); S.tests[id] = doc; delete S.keys[id];
    if (E.id) await regrade(id); CI.toast(Z('Saqlandi', 'Сохранено', 'Saved', '已保存'), 'ok'); printView(id);
  } catch (e) { fail(e); }
}
/* Kalit o'zgarsa, oldin tekshirilgan qog'oz natijalar qayta hisoblanadi */
async function regrade(tid) { const x = S.tests[tid], K = await keysOf(tid), ses = (await CI.db.ref('sessions/' + tid).once('value')).val() || {}, up = {}; Object.entries(ses).forEach(([sid, s]) => { if (s.paper && s.status === 'done') up['results/' + tid + '/' + sid] = grade(x, K, s); }); if (Object.keys(up).length) await CI.db.ref().update(up); }
const keysOf = async tid => S.keys[tid] || (S.keys[tid] = (await CI.db.ref('testKeys/' + tid).once('value')).val() || {});
const grade = (x, K, s) => { const y = { ...x, settings: { ...(x.settings || {}), pick: 0 } }, r = LZGrade.gradeSession(y, K, s, s.review && s.review.overrides); return { ...r, gradedAt: Date.now(), by: 'teacher' }; };

/* ================================================================ CHOP ETISH */
const T = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" ${o}>${esc(t)}</text>`;
function svg(tid, st) {
  const { x, L, t } = info(tid), lv = x.paper && x.paper.lv, C = COL[lv] || '#3b6f62', H = 'font-family="Noto Serif SC,Songti SC,SimSun,serif"', B = 'font-weight="700"', M = 'text-anchor="middle"', out = [], a = s => out.push(s);
  P.mk.forEach(([u, v]) => a(`<rect x="${u - P.m / 2}" y="${v - P.m / 2}" width="${P.m}" height="${P.m}" fill="#000"/>`));
  a(T(105, 14.6, 5.6, lv ? `HSK（${'一二三四五六'[lv - 1]}级）模拟答题卡` : '答题卡', `${M} ${H} ${B} fill="${C}"`));
  const nm = String(x.title); a(T(105, 19.6, 3.1, nm.length > 80 ? nm.slice(0, 79) + '…' : nm, `${M} fill="#333"`));
  a(`<path d="M21 23.5h97v12h-97zM121 23.5h62v12h-62zM40 23.5v12M137 23.5v12" fill="none" stroke="${C}" stroke-width=".3"/>`);
  a(T(30.5, 30.8, 3.6, '姓名', `${M} ${H}`)); a(T(129, 30.8, 3.6, '班级', `${M} ${H}`));
  if (st) a(T(43, 31.2, st.name.length > 32 ? 3.6 : 4.8, st.name.slice(0, 46), B)); const gr = gname(S.pg || x.groupId); if (gr) a(T(139.5, 30.8, gr.length > 20 ? 2.4 : 3.4, gr.slice(0, 30)));
  a(T(21, 42, 2.9, Z('Kataklarni 2B qalam bilan to‘liq bo‘yang. O‘zgartirsangiz, eskisini toza o‘chiring.', 'Полностью закрашивайте ячейки карандашом 2B. Исправляя, чисто стирайте.', 'Fill the boxes completely with a 2B pencil. Erase cleanly if you change an answer.', '请用 2B 铅笔将方框涂满，修改时请擦干净。'), 'fill="#333"'));
  a(T(21, 46.6, 2.9, Z('Burchakdagi qora kvadratlarga yozmang.', 'Не пишите на чёрных квадратах по краям.', 'Do not write on the black squares at the edges.', '请勿在边角的黑色方块上书写。'), 'fill="#333"'));
  Q.bits(t, st ? Q.stag(st.sid) : 0).forEach((b, i) => { if (b) { const [u, v] = Q.bitPos(i); a(`<rect x="${u - P.bit / 2 - .02}" y="${v - P.bit / 2 - .02}" width="${P.bit + .04}" height="${P.bit + .04}" fill="#000"/>`); } });
  a(T(100, 58, 2.6, t.toString(36).toUpperCase() + (st ? ' · ' + Q.stag(st.sid).toString(36).toUpperCase() : ''), 'fill="#777"'));
  a(`<rect x="21" y="63" width="162" height="8.6" fill="none" stroke="${C}" stroke-width=".35"/>`); a(T(25, 68.6, 3.7, '注意　请用 2B 铅笔这样写：', H)); a(`<rect x="75.5" y="66" width="4.4" height="2.5" fill="#000"/>`);
  a(T(86, 68.5, 2.8, Z('to‘g‘ri', 'верно', 'right', '正确'), 'fill="#333"')); [[104, 'M-1.4 0l1 1 2-2.2'], [116, 'M-1.2-1.1l2.4 2.2M1.2-1.1l-2.4 2.2'], [128, 'M0-1.3a1.6 1.3 0 1 0 .01 0']].forEach(([u, d]) => a(`<g transform="translate(${u} 67.3)" fill="none"><path d="M-1.5-1.3h-.7v2.6h.7M1.5-1.3h.7v2.6h-.7" stroke="${C}" stroke-width=".22"/><path d="${d}" stroke="#222" stroke-width=".4"/></g>`)); a(T(134, 68.5, 2.8, Z('noto‘g‘ri', 'неверно', 'wrong', '错误'), 'fill="#333"'));
  L.bars.forEach(b => { a(`<rect x="21" y="${b.y}" width="162" height="6" fill="${C}" opacity=".22"/>`); a(T(102, b.y + 4.3, 3.7, SEC()[b.sec][0], `${M} ${H}`)); });
  L.rows.forEach(y => a(`<rect x="${P.track - 1.7}" y="${y - .85}" width="3.4" height="1.7" fill="#000"/>`));
  L.cells.forEach(c => { a(T(c.x + P.num - 1.2, c.y + 1.05, 3, c.n + '.', `text-anchor="end" ${B} fill="#111"`)); c.b.forEach(([u, v], j) => { const w = P.bw / 2 - .15, h = P.bh / 2; a(`<path d="M${(u - w + .65).toFixed(2)} ${v - h}h-.65v${P.bh}h.65M${(u + w - .65).toFixed(2)} ${v - h}h.65v${P.bh}h-.65" fill="none" stroke="${C}" stroke-width=".22"/>`);
    if (c.k === 'tf') a(`<path transform="translate(${u.toFixed(2)} ${v})" d="${j ? 'M-.7-.7l1.4 1.4M.7-.7l-1.4 1.4' : 'M-.8 0l.6.7 1.1-1.5'}" fill="none" stroke="${C}" stroke-width=".25"/>`); else a(T(u.toFixed(2), (v + .75).toFixed(2), 2.1, Q.LET[j], `${M} fill="${C}"`)); }); });
  L.man.forEach(m => { a(T(m.x + (m.abc ? 6 : 6.6), m.y + (m.abc ? 5.6 : 5.6), 3, m.n + '.', `text-anchor="end" ${B} fill="#111"`)); a(m.abc ? `<path d="M${m.x + 8} ${m.y + 6}h5M${m.x + 15} ${m.y + 6}h5M${m.x + 22} ${m.y + 6}h5" stroke="${C}" stroke-width=".25"/>` : `<path d="M${m.x + 8} ${m.y + 6.5}H183" stroke="${C}" stroke-width=".25"/>`); });
  const back = L.over.length ? L.over[0].n + (L.over.length > 1 ? '–' + L.over.at(-1).n : '') : lv === 5 ? '99–100' : lv === 6 ? '101' : '';   // insho qatorga sig'maydi
  if (back) a(T(102, 287, 3, `${back}: ${Z('varaq orqasiga yozing', 'пишите на обороте', 'write on the back', '请写在背面')}`, `${M} fill="${C}"`));
  return `<svg class="qs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Inter,Arial,sans-serif" fill="#111">${out.join('')}</svg>`;
}
window.QZ_svg = svg;
async function printView(tid) {
  S.view = 'print'; S.tid = tid; const { x, L } = info(tid); S.pg = S.pg && G.groups[S.pg] ? S.pg : x.groupId || ''; if (x.groupId) S.pg = x.groupId; if (S.pg && !G.students[S.pg]) await G.loadStudents(S.pg).catch(() => {}); if (S.view !== 'print') return;
  const st = S.pg ? G.sortedStudents(S.pg) : [];
  app.innerHTML = `<div class="qz notr">${top(Z('Javob varag‘ini chop etish', 'Печать бланка', 'Print answer sheets', '打印答题卡'), true)}<div class="qz-cam"><div class="card"><h2>${esc(x.title)}</h2>${L.full ? `<div class="note red">${Z('Savollar bitta varaqqa sig‘madi. Testni ikkiga bo‘ling.', 'Вопросы не помещаются на один лист. Разделите тест.', 'The questions do not fit on one sheet. Split the test in two.', '题目超出一页，请拆分测试。')}</div>` : ''}
   ${x.groupId ? '' : `<label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-pg"><option value="">—</option>${G.mine().map(([id, g]) => `<option value="${id}" ${S.pg === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`}
   ${st.length ? `<label class="flex" style="gap:8px;margin-top:10px"><input type="checkbox" id="qz-all" checked style="width:18px;height:18px;margin:0"> <b>${Z('Hammasi', 'Все', 'All', '全选')} (${st.length})</b></label><div class="qz-st">${st.map(([sid, s]) => `<label><input type="checkbox" data-st="${sid}" checked>${esc(s.name)}</label>`).join('')}</div><p class="lead">${Z('Ismi yozilgan varaqni kamera o‘zi taniydi.', 'Именной бланк камера узнаёт сама.', 'The camera recognises sheets with a printed name.', '印有姓名的答题卡可自动识别学生。')}</p>` : ''}
   <label>${Z('Ismsiz varaqlar soni', 'Бланков без имени', 'Blank sheets', '空白答题卡份数')}</label><input type="number" id="qz-b" min="0" max="60" value="${st.length ? 0 : 1}" style="width:120px">
   <div class="qz-row"><button class="btn-brand btn-lg" data-a="doprint" ${L.full ? 'disabled' : ''}>🖨 ${Z('Chop etish', 'Печать', 'Print', '打印')}</button><button class="btn-p btn-lg" data-a="scan" data-t="${tid}">📷 ${Z('Tekshirish', 'Проверить', 'Check', '批改')}</button></div>
   <p class="lead mt">${Z('Printerda A4 va 100% masshtabni tanlang.', 'В печати выберите A4 и масштаб 100%.', 'Choose A4 and 100% scale in the print window.', '打印时请选择 A4 和 100% 缩放。')}${x.paper ? '' : ' ' + Z('Savollar varag‘ini Testlar bo‘limidan chop etasiz.', 'Лист с вопросами печатается в разделе «Тесты».', 'Print the question paper from the Tests section.', '试题卷请在“测试”中打印。')}</p>${phoneQr(tid)}</div><div class="qz-pv">${svg(tid, st.length ? { sid: st[0][0], name: st[0][1].name } : null)}</div></div></div>`;
}
function doPrint() {
  const o = [...app.querySelectorAll('[data-st]:checked')].map(c => ({ sid: c.dataset.st, name: G.students[S.pg][c.dataset.st].name })), n = Math.max(0, Math.min(60, +$('#qz-b').value || 0)); for (let i = 0; i < n; i++) o.push(null);
  if (!o.length) return CI.toast(Z('Kamida bitta varaq tanlang.', 'Выберите хотя бы один бланк.', 'Choose at least one sheet.', '请至少选择一份。'), 'err');
  document.getElementById('print').innerHTML = o.map(s => svg(S.tid, s)).join(''); setTimeout(() => window.print(), 150);
}

/* ================================================================ KAMERA */
let cam = null;
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
function stop() { if (!cam) return; cancelAnimationFrame(cam.raf); clearTimeout(cam.to); if (cam.stream) cam.stream.getTracks().forEach(t => t.stop()); if (cam.off) cam.off(); if (cam.wl) cam.wl.release().catch(() => {}); cam = null; }
let AC; const beep = (f, d = .12) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.value = .12; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} };
/* Varaqdagi belgi qaysi testniki ekanini o'zi topadi */
const byTag = t => { if (S.tid && S.tests[S.tid] && info(S.tid).t === t) return S.tid; const e = list().find(([id]) => { const i = info(id); return i.auto && i.t === t; }); return e ? e[0] : null; };
async function watch(tid) {   // shu testning natijalari
  if (S.tid === tid && cam && cam.off) return; if (cam && cam.off) { cam.off(); cam.off = null; } S.tid = tid; S.ses = {}; S.res = {}; await keysOf(tid); const x = S.tests[tid]; if (x.groupId) S.gid = x.groupId; if (S.gid && !G.students[S.gid]) await G.loadStudents(S.gid).catch(() => {});
  const a = CI.db.ref('sessions/' + tid), b = CI.db.ref('results/' + tid), f1 = s => { S.ses = s.val() || {}; side(); }, f2 = s => { S.res = s.val() || {}; side(); }; a.on('value', f1, () => {}); b.on('value', f2, () => {}); if (cam) cam.off = () => { a.off('value', f1); b.off('value', f2); }; title();
}
async function scan(tid) {
  stop(); S.view = 'scan'; S.hold = null; S.last = null; S.seen = {}; cam = { n: 0 }; if (!tid) S.tid = null;
  app.innerHTML = `<div class="qz notr">${top(Z('Kamera bilan tekshirish', 'Проверка камерой', 'Check with the camera', '摄像头批改'), true)}<div class="qz-cam"><div class="qz-v" id="qz-v"><video playsinline muted autoplay></video><canvas></canvas><div class="qz-tl"><button data-a="torch" id="qz-torch" hidden aria-label="${Z('Chiroq', 'Фонарик', 'Torch', '手电筒')}">🔦</button><label id="qz-file">🖼 ${Z('Rasmdan', 'Из фото', 'From photos', '从照片')}<input type="file" accept="image/*" multiple></label></div><div class="qz-hint" id="qz-h">⏳</div></div><div><div class="card" id="qz-ti"></div><div class="card" id="qz-side"></div></div></div></div>`;
  title(); if (tid) await watch(tid).catch(fail); side();
  try {
    if (!navigator.mediaDevices) throw new Error('nocam');
    const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, resizeMode: { ideal: 'none' } } });
    if (!cam || S.view !== 'scan') return st.getTracks().forEach(t => t.stop());
    cam.stream = st; const v = $('video'), tr = st.getVideoTracks()[0]; v.srcObject = st; await v.play().catch(() => {});
    try { const c = tr.getCapabilities ? tr.getCapabilities() : {}; if (c.torch) $('#qz-torch').hidden = false; if (c.focusMode && c.focusMode.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); } catch (e) {}
    try { cam.wl = await navigator.wakeLock.request('screen'); } catch (e) {}
    hint(Z('Varaqni to‘liq kadrga oling', 'Поместите весь бланк в кадр', 'Fit the whole sheet in the frame', '请让整张答题卡进入画面')); loop();
  } catch (e) { hint(/NotAllowed|Permission/i.test(e.name) ? Z('Kameraga ruxsat berilmadi. Brauzer sozlamasidan ruxsat bering yoki «Rasmdan»ni bosing.', 'Нет доступа к камере. Разрешите его в браузере или нажмите «Из фото».', 'Camera access was denied. Allow it in the browser or use “From photos”.', '无法使用摄像头。请在浏览器中允许，或使用“从照片”。') : Z('Kamera topilmadi. Bu sahifani telefonda oching yoki «Rasmdan»ni bosing.', 'Камера не найдена. Откройте страницу на телефоне или нажмите «Из фото».', 'No camera found. Open this page on a phone or use “From photos”.', '未找到摄像头。请在手机上打开，或使用“从照片”。'), 'warn'); }
}
const hint = (t, c) => { const h = $('#qz-h'); if (h && h._t !== t + c) { h._t = t + c; h.textContent = t; h.className = 'qz-hint ' + (c || ''); } };
function outline(F, w, h, c) { const o = $('.qz-v canvas'); if (!o) return; o.width = w; o.height = h; const k = o.getContext('2d'); k.clearRect(0, 0, w, h); const v = $('video'); o.style.objectFit = 'contain'; if (!F) return; k.lineWidth = Math.max(4, w / 200); k.strokeStyle = c || '#2bd98f'; k.lineJoin = 'round'; k.beginPath(); F.corners.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); k.stroke(); }
function loop() {
  if (!cam || S.view !== 'scan') return; const again = ms => { cam.to = setTimeout(() => { if (cam) cam.raf = requestAnimationFrame(loop); }, ms); };
  if (S.hold || document.hidden) return again(300); const v = $('video'); if (!v || !v.videoWidth) return again(200);
  const w = v.videoWidth, h = v.videoHeight; cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h); const r = analyse(cx.getImageData(0, 0, w, h), w, h); outline(r && r.F, w, h, r && r.bad ? '#e8a13a' : '');
  if (!r) { if (++cam.n > 12) cam.lastTag = null; if (cam.n > 6) { cam.buf = null; hint(Z('Varaqni to‘liq kadrga oling: 6 ta qora kvadrat ko‘rinsin', 'Весь бланк в кадр: видны 6 чёрных квадратов', 'Whole sheet in frame: all 6 black squares visible', '整张入镜：六个黑色方块都要看见')); } return again(60); }
  cam.n = 0; const tagk = r.F.id.t + '.' + r.F.id.s;
  if (r.bad) { hint(r.bad, 'warn'); return again(120); }
  if (cam.lastTag === tagk + (r.F.id.s ? '' : r.sig)) { hint(Z('✓ Yozildi. Keyingi varaqni qo‘ying', '✓ Записано. Следующий бланк', '✓ Saved. Next sheet', '✓ 已保存，请放下一张'), 'ok'); return again(160); }
  // Ikki kadr bir xil bo'lsa — qabul; shubhali katak bo'lsa yana bir necha kadr kutiladi
  const b = cam.buf && cam.buf.k === tagk ? cam.buf : cam.buf = { k: tagk, n: 0, sig: '', best: null }; b.n++; if (!b.best || r.R.doubt.length < b.best.R.doubt.length) { b.best = r; b.img = cx.getImageData(0, 0, w, h); }
  const same = b.sig === r.sig; b.sig = r.sig; hint(Z('Qimirlatmang…', 'Не двигайте…', 'Hold still…', '请保持不动…'), 'ok');
  if (same && !r.R.doubt.length || b.n >= 7) { const z = same && !r.R.doubt.length ? { ...r, img: cx.getImageData(0, 0, w, h) } : { ...b.best, img: b.img }; cam.buf = null; cam.lastTag = tagk + (z.F.id.s ? '' : z.sig); accept(z).catch(fail); return again(500); }
  again(50);
}
function analyse(im, w, h) {
  const g = O.gray(im.data, w, h), F = O.find(g); if (!F) return null; const tid = byTag(F.id.t); if (!tid) return { F, bad: Z('Bu varaq sizning testlaringizga mos kelmadi (test keyin o‘zgartirilgan bo‘lishi mumkin)', 'Бланк не подходит к вашим тестам (возможно, тест изменён)', 'This sheet matches none of your tests (the test may have been edited)', '答题卡与您的测试不匹配（测试可能已修改）') };
  const I = info(tid), q = O.quality(g, F, I.L); if (q < .8) return { F, bad: Z('Varaq egilgan yoki xira. Tekis qo‘yib, yaqinroq tuting', 'Бланк согнут или размыт. Положите ровно, поднесите ближе', 'Sheet is bent or blurry. Lay it flat and move closer', '答题卡弯曲或模糊，请放平并靠近') };
  const R = O.read(g, F, I.L); return { F, tid, I, R, g, sig: JSON.stringify(R.ans) + R.doubt.length };
}
/* mm to'rtburchakni suratdan kesib olish */
function crop(z, x, y, w, h, k = 7) { const c = document.createElement('canvas'), W = Math.round(w * k), H = Math.round(h * k); c.width = W; c.height = H; const q = c.getContext('2d'), o = q.createImageData(W, H), d = z.img.data, iw = z.img.width, ih = z.img.height; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const [u, v] = z.F.M(x + i / k, y + j / k), a = Math.min(iw - 1, Math.max(0, u | 0)), b = Math.min(ih - 1, Math.max(0, v | 0)), s = (b * iw + a) * 4, t = (j * W + i) * 4; o.data[t] = d[s]; o.data[t + 1] = d[s + 1]; o.data[t + 2] = d[s + 2]; o.data[t + 3] = 255; } q.putImageData(o, 0, 0); return c.toDataURL('image/jpeg', .8); }
async function accept(z) {
  await watch(z.tid); const gid = z.I.x.groupId || S.gid; let who = null;
  if (z.F.id.s) { const pool = gid ? [gid] : G.mine().map(([id]) => id); for (const g of pool) { if (!G.students[g]) await G.loadStudents(g).catch(() => {}); const e = Object.keys(G.students[g] || {}).find(sid => Q.stag(sid) === z.F.id.s); if (e) { who = { sid: e, gid: g, name: G.students[g][e].name }; S.gid = g; break; } } }
  const H = { z, who, ans: { ...z.R.ans }, fix: z.R.doubt.slice(), ov: {}, unk: !!z.F.id.s && !who };
  z.I.L.cells.forEach(c => { if (H.fix.includes(c.id)) H['c' + c.id] = crop(z, c.x, c.y - 2.4, P.num + c.b.length * P.px + 1, 4.8, 9); }); z.I.L.man.forEach(m => H['c' + m.id] = crop(z, m.x, m.y - 1, m.w, m.h + 1.2, m.abc ? 9 : 7)); z.img = null; z.g = null; z.F = { id: z.F.id };
  if (who && !H.fix.length) { await commit(H); return; }
  beep(420, .2); S.hold = H; panel();
}
const up = () => { const v = $('#qz-v'); if (v && innerWidth < 820) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
const paperSid = sid => Object.entries(S.ses).filter(([, s]) => s.studentId === sid);
async function commit(H) {
  const { tid, I } = H.z, x = I.x, K = await keysOf(tid), mine = paperSid(H.who.sid), prev = mine.find(([, s]) => s.paper), att = prev ? prev[1].attempt : mine.reduce((a, [, s]) => Math.max(a, +s.attempt || 0), 0) + 1, id = H.who.sid + '-' + att, answers = {};
  Object.entries(H.ans).forEach(([k, v]) => answers[k] = { v }); const ov = { ...(prev && prev[1].review && prev[1].review.overrides || {}), ...H.ov };
  const ses = { name: H.who.name, status: 'done', attempt: att, startedAt: CI.serverNow(), finishedAt: CI.serverNow(), violations: 0, order: order(x), studentId: H.who.sid, gid: H.who.gid || null, paper: true, answers: Object.keys(answers).length ? answers : null, review: Object.keys(ov).length ? { overrides: ov, at: Date.now(), by: CI.myName() } : null };
  const res = grade(x, K, ses); await CI.db.ref().update({ ['sessions/' + tid + '/' + id]: ses, ['results/' + tid + '/' + id]: res });
  if (!prev) CI.log('test.paper', { targetName: H.who.name, testId: tid, note: x.title }); S.ses[id] = ses; S.res[id] = res; S.last = { sid: H.who.sid, id, name: H.who.name, res, H, again: !!prev }; S.hold = null; up(); beep(880); setTimeout(() => beep(1175, .16), 110); if (navigator.vibrate) navigator.vibrate(60); side();
}
const secScore = (x, r) => { const o = {}; if (!x.paper) return null; Object.entries(x.questions).forEach(([id, q]) => { const a = o[q.sec] = o[q.sec] || [0, 0], v = r.verdicts[id]; a[1]++; a[0] += v === 'correct' ? 1 : typeof v === 'number' ? v : 0; }); return Object.entries(o).map(([s, [a, b]]) => `<span>${SEC()[s][1]}: <b>${Math.round(a / b * 100)}</b></span>`).join(''); };
const title = () => { const t = $('#qz-ti'); if (!t) return; const x = S.tid && S.tests[S.tid]; t.innerHTML = x ? `<b>${esc(x.title)}</b><p class="lead" style="margin:4px 0 0">${esc(gname(x.groupId || S.gid))} · <a href="../laoshi/#live/${S.tid}">${Z('to‘liq jadval', 'вся таблица', 'full results', '完整成绩表')} →</a></p>` : `<p class="lead" style="margin:0">${Z('Istalgan varaqni ko‘rsating, testni o‘zi topadi.', 'Покажите любой бланк, тест определится сам.', 'Show any sheet; the test is found automatically.', '出示任意答题卡，会自动识别测试。')}</p>`; t.innerHTML += phoneQr(S.tid); };
const phoneQr = tid => innerWidth < 820 ? '' : `<div class="qz-qr">${CI.qrSvg(CI.here() + (tid ? '#' + tid : ''), { size: 118 })}<p class="lead">${Z('Telefonda tekshirish uchun shu kodni skanerlang va laoshi hisobingiz bilan kiring.', 'Чтобы проверять телефоном, отсканируйте код и войдите под своим аккаунтом.', 'To check with your phone, scan this code and sign in with your teacher account.', '用手机批改：扫码后用教师账号登录。')}</p></div>`;
function side() {
  if (S.hold) return; const b = $('#qz-side'); if (!b) return; const x = S.tid && S.tests[S.tid]; if (!x) { b.hidden = true; return; } b.hidden = false;
  const gid = x.groupId || S.gid, st = gid ? G.sortedStudents(gid) : [], res = {}; Object.entries(S.ses).forEach(([id, s]) => { if (S.res[id] && s.studentId && (!res[s.studentId] || s.paper)) res[s.studentId] = [id, S.res[id], s]; });
  const L = S.last, n = st.filter(([s]) => res[s]).length, man = info(S.tid).man;
  b.innerHTML = `${L ? `<div class="qz-big"><div class="sc">${L.res.score}<small style="font-size:18px;color:#7a857f">/${L.res.maxScore}</small></div><div><b>${esc(L.name)}</b><br><span class="muted">${L.res.correct} / ${L.res.total}${L.again ? ' · ' + Z('yangilandi', 'обновлено', 'updated', '已更新') : ''}</span></div>${window.LZ_CN ? LZ_CN.seal(L.res.percent) : ''}</div>${secScore(x, L.res) ? `<div class="qz-sec">${secScore(x, L.res)}</div>` : ''}${man.length ? `<button class="btn-ghost btn-sm" data-a="man">✍️ ${Z('Yozma javoblarni baholash', 'Оценить письменные ответы', 'Mark written answers', '批改书写题')}</button>` : ''}<hr style="border:0;border-top:1px solid #ece8dd;margin:14px 0">` : ''}
   <h2 style="font-size:17px">${Z('Tekshirildi', 'Проверено', 'Checked', '已批改')}: ${n}${st.length ? ' / ' + st.length : ''}</h2><div class="qz-ls">${st.map(([sid, s]) => `<div class="qz-s ${res[sid] ? '' : 'no'} ${L && L.sid === sid ? 'new' : ''}"><span>${esc(s.name)}</span>${res[sid] ? `<b>${res[sid][1].score}</b>` : '—'}</div>`).join('') || `<p class="lead">${Z('Natijalar shu yerda chiqadi.', 'Результаты появятся здесь.', 'Results will appear here.', '成绩会显示在这里。')}</p>`}</div>`;
}
/* Shubhali katak, ismsiz varaq yoki yozma javoblar */
function panel() {
  const H = S.hold, b = $('#qz-side'); if (!H || !b) return; b.hidden = false; const { I } = H.z, x = I.x, gid = (H.who && H.who.gid) || x.groupId || S.gid, st = gid ? G.sortedStudents(gid) : [];
  const btn = c => Array.from({ length: c.b.length }, (_, j) => { const v = c.k === 'tf' ? j === 0 : j, a = H.ans[c.id], on = c.k === 'many' ? (a || []).includes(j) : a === v; return `<button class="qz-o ${on ? 'on' : ''}" data-fx="${c.id}" data-j="${j}">${c.k === 'tf' ? (j ? '✗' : '✓') : Q.LET[j]}</button>`; }).join('');
  b.innerHTML = `${H.unk ? `<div class="note red">${Z('Varaqdagi o‘quvchi guruhda topilmadi. Ismini tanlang.', 'Ученик с бланка не найден в группе. Выберите имя.', 'The student on this sheet is not in the group. Choose a name.', '班级中找不到此答题卡的学生，请选择姓名。')}</div>` : ''}
   ${x.groupId || H.who ? '' : `<label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-sg"><option value="">—</option>${G.mine().map(([id, g]) => `<option value="${id}" ${gid === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`}
   ${H.lock ? `<h2>${esc(H.who.name)}</h2>` : `<label>${Z('O‘quvchi', 'Ученик', 'Student', '学生')}</label><select id="qz-sn"><option value="">${Z('Tanlang', 'Выберите', 'Choose', '请选择')}</option>${st.map(([sid, s]) => `<option value="${sid}" ${H.who && H.who.sid === sid ? 'selected' : ''}>${esc(s.name)}${paperSid(sid).length ? ' ✓' : ''}</option>`).join('')}</select>`}
   ${H.fix.length && !H.lock ? `<h2 style="font-size:17px;margin-top:14px">⚠️ ${Z("Aniq ko'rinmagan javoblar", 'Неясные ответы', 'Unclear answers', '不清楚的答案')} (${H.fix.length})</h2>${I.L.cells.filter(c => H.fix.includes(c.id)).map(c => `<div class="qz-fix">${H['c' + c.id] ? `<img class="qz-crop" src="${H['c' + c.id]}" alt="">` : ''}<div class="f"><b>${c.n}.</b>${btn(c)}<button class="qz-o ${H.ans[c.id] == null ? 'on' : ''}" data-fx="${c.id}" data-j="-1">${Z('bo‘sh', 'пусто', 'blank', '空')}</button></div></div>`).join('')}` : ''}
   ${H.lock ? I.man.map(m => { const v = H.ov['' + m.id]; return `<div class="qz-fix">${H['c' + m.id] ? `<div class="qz-w"><img src="${H['c' + m.id]}" alt=""></div>` : ''}<div class="f"><b>${m.n}.</b>${[['correct', '✓'], [.5, '½'], ['incorrect', '✗']].map(([k, l]) => `<button class="qz-o ${k === 'incorrect' ? 'bad' : ''} ${v === k ? 'on' : ''}" data-mn="${m.id}" data-v="${k}">${l}</button>`).join('')}</div></div>`; }).join('') : ''}
   <div class="qz-row"><button class="btn-brand btn-lg" data-a="ok">${Z('Saqlash', 'Сохранить', 'Save', '保存')}</button><button class="btn-ghost btn-lg" data-a="skip">${Z('Bekor qilish', 'Отмена', 'Cancel', '取消')}</button></div>`;
  hint(Z('Pastda (yonda) javoblarni tasdiqlang', 'Подтвердите ответы в панели', 'Confirm the answers in the panel', '请在面板中确认答案'), 'warn'); if (innerWidth < 820) b.scrollIntoView({ behavior: 'smooth' });
}
async function files(fs) {
  let ok = 0, bad = 0; for (const f of fs) { while (S.hold) await new Promise(r => setTimeout(r, 300)); if (S.view !== 'scan') return;
    try { const bm = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 2400 / Math.max(bm.width, bm.height)), w = Math.round(bm.width * k), h = Math.round(bm.height * k); cv.width = w; cv.height = h; cx.drawImage(bm, 0, 0, w, h); const im = cx.getImageData(0, 0, w, h), r = analyse(im, w, h); if (!r || r.bad) { bad++; CI.toast(f.name + ': ' + ((r && r.bad) || Z('varaq topilmadi', 'бланк не найден', 'sheet not found', '未找到答题卡')), 'err', 5000); continue; } r.img = im; await accept(r); ok++; } catch (e) { bad++; fail(e); } }
  while (S.hold) await new Promise(r => setTimeout(r, 300)); if (S.view === 'scan') hint(`✓ ${ok}${bad ? ' · ✗ ' + bad : ''}`, bad ? 'warn' : 'ok');
}

/* ================================================================ HODISALAR */
app.addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b || !app.contains(b)) return; const d = b.dataset, E = S.E, H = S.hold;
  if (d.a === 'home') return home(); if (d.a === 'new') return newSheet(); if (d.a === 'key') return editKey(d.t); if (d.a === 'print') return printView(d.t); if (d.a === 'scan') return scan(d.t); if (d.a === 'doprint') return doPrint();
  if (d.a === 'save') { b.disabled = true; await save(); b.disabled = false; return; }
  if (d.lv != null) { E.title = $('#qz-t').value; E.gid = $('#qz-g').value; E.lv = +d.lv; E.rows = E.lv ? rowsOf(E.lv) : [['q', 20, '4']]; E.key = {}; return edit(); }
  if (d.rd != null) { E.rows.splice(+d.rd, 1); E.key = {}; return edit(); } if (d.ra) { E.rows.push(['q', 10, '4']); return edit(); }
  if (d.k) { E.key[d.k] = d.v === 't' ? true : d.v === 'f' ? false : +d.v; b.parentNode.querySelectorAll('.qz-o').forEach(o => o.classList.toggle('on', o === b)); const need = items(E).filter(q => optN(q.t)); $('#qz-n').textContent = need.filter(q => E.key[q.n] != null).length + '/' + need.length; return; }
  if (d.a === 'paste') { const need = items(E).filter(q => optN(q.t)), r = parseKey($('#qz-p').value, need); E.title = $('#qz-t').value; E.gid = $('#qz-g').value; const str = $('#qz-p').value; Object.assign(E.key, r.key); edit(); $('#qz-p').value = str;
    return r.err ? CI.toast(r.over ? Z('Javoblar savollardan ko‘p.', 'Ответов больше, чем вопросов.', 'More answers than questions.', '答案多于题目。') : Z(r.err + '-savolda mos kelmadi. Undan oldingilari qo‘yildi.', 'Не подходит вопрос ' + r.err + '. Предыдущие заполнены.', 'Question ' + r.err + ' does not fit. The ones before it are filled in.', '第 ' + r.err + ' 题不匹配，之前的已填入。'), 'err', 5000) : CI.toast('✓ ' + r.n, 'ok'); }
  if (d.fx) { const c = H.z.I.L.cells.find(q => q.id === d.fx), j = +d.j; if (j < 0) delete H.ans[c.id]; else if (c.k === 'many') { const s = new Set(H.ans[c.id] || []); s.has(j) ? s.delete(j) : s.add(j); if (s.size) H.ans[c.id] = [...s].sort((a, q) => a - q); else delete H.ans[c.id]; } else H.ans[c.id] = c.k === 'tf' ? j === 0 : j; return panel(); }
  if (d.mn) { const v = d.v === '0.5' ? .5 : d.v; H.ov[d.mn] = v; return panel(); }
  if (d.a === 'ok') { if (!H.who) return CI.toast(Z('O‘quvchini tanlang.', 'Выберите ученика.', 'Choose the student.', '请选择学生。'), 'err'); b.disabled = true; try { await commit(H); title(); } catch (e) { fail(e); b.disabled = false; } return; }
  if (d.a === 'skip') { S.hold = null; up(); if (!H.lock && cam) cam.lastTag = null; return side(); }
  if (d.a === 'man') { S.hold = { ...S.last.H, lock: true, ov: { ...((S.ses[S.last.id] || {}).review || {}).overrides || {} } }; return panel(); }
  if (d.a === 'torch') { cam.torch = !cam.torch; cam.stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: cam.torch }] }).catch(() => {}); }
});
app.addEventListener('change', async ev => {
  const t = ev.target, d = t.dataset; if (t.type === 'file') { const f = [...t.files]; t.value = ''; return files(f); }
  if (d.ri != null) { const r = S.E.rows[+d.ri], k = +d.rk; r[k] = k === 1 ? Math.max(1, Math.min(100, +t.value || 1)) : t.value; S.E.title = $('#qz-t').value; S.E.gid = $('#qz-g').value; S.E.key = {}; return edit(); }
  if (t.id === 'qz-pg') { S.pg = t.value; return printView(S.tid); } if (t.id === 'qz-all') return app.querySelectorAll('[data-st]').forEach(c => c.checked = t.checked);
  if (t.id === 'qz-sg') { S.gid = t.value; if (S.gid && !G.students[S.gid]) await G.loadStudents(S.gid).catch(fail); return panel(); }
  if (t.id === 'qz-sn') { const g = S.hold.z.I.x.groupId || S.gid; S.hold.who = t.value ? { sid: t.value, gid: g, name: G.students[g][t.value].name } : null; }
});
app.addEventListener('input', ev => { if (ev.target.id === 'qz-q') { S.q = ev.target.value; const p = ev.target.selectionStart; home(); const i = $('#qz-q'); i.focus(); i.setSelectionRange(p, p); } });
addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (!document.hidden && S.view === 'scan' && cam && cam.stream && cam.stream.getVideoTracks()[0].readyState === 'ended') scan(S.tid); });

/* ================================================================ BOSHLASH */
let refs = [];
CI.initFirebase();
CI.requireTeacher(app, () => {
  refs.forEach(r => r.off()); const ref = CI.db.ref('tests').orderByChild('ownerUid').equalTo(CI.me()); refs = [ref]; let go = (location.hash.match(/^#([\w-]{4,})$/) || [])[1];
  G.listen(() => { if (S.view === 'home') home(); });
  ref.on('value', s => { S.tests = { ...s.val() || {} }; S.loaded = true; if (go && S.tests[go]) { const t = go; go = null; return /Mobi|Android/i.test(navigator.userAgent) ? scan(t) : printView(t); } go = null; if (S.view === 'home') home(); }, fail); home();
}, { onLogout: () => { stop(); refs.forEach(r => r.off()); refs = []; } });
document.addEventListener('ci:lang', () => { if (!CI.user || !CI.profile) return; if (S.view === 'home') home(); else if (S.view === 'print') printView(S.tid); });
})();
