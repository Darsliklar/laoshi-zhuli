/* 📷 Qog'oz test: javob varag'ini chop etish, telefon kamerasi bilan o'qish, natijani Zhuli jadvaliga yozish.
   Suratlar hech qayerga yuborilmaydi va saqlanmaydi — hammasi shu qurilmada o'qiladi. */
(function () {
'use strict';
const CI = window.CI, G = CI.G, Q = window.QSheet, O = window.QOmr, P = Q.P, X = () => window.QX, esc = CI.esc, app = document.getElementById('app'), $ = s => app.querySelector(s);
const Z = (u, r, e, z) => ({ uz: u, ru: r, en: e, zh: z })[CI.lang] || u;
const SEC = () => ({ l: ['一、听力', Z('Tinglash', 'Аудирование', 'Listening', '听力')], r: ['二、阅读', Z('O‘qish', 'Чтение', 'Reading', '阅读')], w: ['三、书写', Z('Yozish', 'Письмо', 'Writing', '书写')], q: ['答题区', Z('Javoblar', 'Ответы', 'Answers', '答题区')] });
const COL = { 1: '#d8452f', 2: '#d63d86', 3: '#4457b8', 4: '#2b8fcf', 5: '#4fa63a', 6: '#d23a4e' };
const S = { view: 'home', tests: {}, tid: null, q: '', keys: {}, ses: {}, res: {}, gid: null, tpl: null };
const isEx = x => !!(x && x.paper && x.paper.exam);
/* Varaq egalari: imtihonda — nomzodlar (raqam tartibida), oddiy testda — guruh */
const roster = tid => { const x = S.tests[tid]; if (isEx(x)) return Object.entries(((S.keys[tid] || {}).exam || {}).list || {}).sort((a, b) => a[1].no - b[1].no); const g = x.groupId || S.gid; return g ? G.sortedStudents(g) : []; };
const who5 = s => s.no ? Q.no5(s.no) + ' · ' + s.name : s.name;
const list = () => Object.entries(S.tests).filter(([, x]) => x.ownerUid === CI.me() || CI.isAdmin() && x.paper).sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
const order = x => (x.order && x.order.length ? x.order.filter(id => x.questions && x.questions[id]) : Object.keys(x.questions || {}).sort());
const IC = {}; /* Varaq ko'rinishi (paper.st): of — standart HSK rasmiy joylashuvda; fl — o'sha blanka, tuzilishi qo'lda; ix — ixcham. Eski 'of' + o'zgargan tuzilish ixcham chop etilgan */
const RS = window.QRas, look = p => p && p.st === 'fl' ? 'fl' : p && p.st === 'of' && p.lv && RS.fits(p.lv, p.rows) ? 'of' : 'ix', stOf = E => E.st === 'ix' ? 'ix' : E.lv && RS.fits(E.lv, outRows(E)) ? 'of' : 'fl';
const mk = (tid, x) => { const sp = Q.specOf(x, order(x)), lk = look(x.paper), of = lk !== 'ix', L = lk === 'of' ? RS.layout(x.paper.lv, sp) : of ? RS.flow(x.paper.lv, sp) : Q.layout(sp), tg = lk === 'fl' ? tid + '|' + x.paper.rows.map(r => r.join()).join(';') : tid; return { x, sp, L, of, t: Q.tag(tg, sp), t2: L.back ? Q.tag(tg + '#2', sp) : 0, auto: sp.filter(s => s.k !== 'man').length, man: sp.filter(s => s.k === 'man') }; };
const info = tid => { const x = S.tests[tid]; return IC[tid] && IC[tid].x === x ? IC[tid] : IC[tid] = mk(tid, x); };
const gname = gid => (G.groups[gid] || {}).name || '';
const ap = t => t.replace(/‘/g, "'");   // sarlavha shriftida ‘ keng chiqadi
const top = (t, back) => CI.topbar({ title: ap(t), right: CI.userMenu() }) + (back ? `<button class="btn-ghost btn-sm" data-a="home" style="margin:0 0 12px">← ${Z('Testlar', 'Тесты', 'Tests', '测试列表')}</button>` : '');
const fail = e => CI.toast(CI.errMsg(e), 'err');

/* ================================================================ BOSH RO'YXAT */
function home() {
  if (S.view === 'screen' && !X().leave()) return; stop(); unwatch(); S.view = 'home'; const q = S.q.toLowerCase(), all = list().map(([id, x]) => [id, x, info(id)]).filter(([, x, i]) => i.auto && (!q || x.title.toLowerCase().includes(q)));
  app.innerHTML = `<div class="qz notr">${top(Z('Qog‘oz testni kamera bilan tekshirish', 'Проверка бумажных тестов камерой', 'Check paper tests with the camera', '用摄像头批改纸质试卷'))}
  <div class="card"><p class="lead">${Z('Javob varag‘ini chop eting, o‘quvchilar 2B qalam bilan bo‘yasin. Keyin telefonni varaq ustiga tuting: ball o‘zi chiqadi va jadvalga tushadi.', 'Распечатайте бланк, ученики закрашивают ответы карандашом 2B. Затем наведите телефон: балл посчитается и попадёт в таблицу.', 'Print the answer sheet and have students fill it in with a 2B pencil. Then hold the phone over it: the score is worked out and saved.', '打印答题卡，学生用 2B 铅笔填涂，然后用手机对准答题卡，成绩会自动计算并写入表格。')}</p>
   <div class="qz-top"><button class="btn-brand" data-a="new" id="qz-new">＋ ${Z('Varaq', 'Бланк', 'Sheet', '答题卡')}</button><button class="btn-brand" data-a="newex" id="qz-ex">🎓 ${Z('Mashq imtihoni', 'Пробный экзамен', 'Mock exam', '模拟考试')}</button><button class="btn-p" data-a="scan" id="qz-scan">📷 ${Z('Tekshirishni boshlash', 'Начать проверку', 'Start checking', '开始批改')}</button><input type="search" id="qz-q" value="${esc(S.q)}" placeholder="${Z('Test nomi', 'Название теста', 'Test name', '测试名称')}"></div></div>
  <div class="card" id="qz-list">${S.loaded ? all.slice(0, 80).map(([id, x, i]) => `<div class="qz-r"><div><b>${isEx(x) ? '🎓 ' : ''}${esc(x.title)}</b><small>${[isEx(x) ? x.paper.exam.code + (x.paper.exam.date ? ' · ' + x.paper.exam.date.split('-').reverse().join('.') : '') : '', x.groupId ? gname(x.groupId) : '', Z(i.auto + ' ta savol kamera bilan', i.auto + ' вопр. камерой', i.auto + ' questions by camera', i.auto + ' 题自动批改'), i.man.length ? Z(i.man.length + ' ta qo‘lda', i.man.length + ' вручную', i.man.length + ' by hand', i.man.length + ' 题手动') : ''].filter(Boolean).map(esc).join(' · ')}</small></div>
    <div class="act">${isEx(x) ? `<button class="btn-p btn-sm" data-a="hub" data-t="${id}">👥 ${Z('Imtihon', 'Экзамен', 'Exam', '考试')}</button>` : x.paper ? `<button class="btn-ghost btn-sm" data-a="toex" data-t="${id}" title="${Z('Shu varaqdan mashq imtihoni ochish', 'Сделать пробный экзамен', 'Make a mock exam from this sheet', '用此答题卡创建模拟考试')}">🎓</button>` : ''}${x.paper ? `<button class="btn-ghost btn-sm" data-a="key" data-t="${id}">✏️ ${Z('Tahrirlash', 'Изменить', 'Edit', '编辑')}</button>` : ''}<button class="btn-ghost btn-sm" data-a="print" data-t="${id}">🖨 ${Z('Varaq', 'Бланк', 'Sheet', '答题卡')}</button><button class="btn-ghost btn-sm" data-a="scan" data-t="${id}">📷 ${Z('Tekshirish', 'Проверить', 'Check', '批改')}</button><a class="btn-ghost btn-sm" style="text-decoration:none" href="../laoshi/#live/${id}">📊 ${Z('Jadval', 'Таблица', 'Results', '成绩表')}</a></div></div>`).join('') || `<p class="lead">${Z('Hali mos test yo‘q. «HSK varag‘i»ni bosing yoki Testlar bo‘limida variantli test tuzing.', 'Подходящих тестов пока нет. Создайте бланк HSK или тест с вариантами ответов.', 'No suitable tests yet. Create an HSK sheet or a multiple-choice test.', '还没有合适的测试。请创建 HSK 答题卡或选择题测试。')}</p>` : `<p class="lead">⏳</p>`}</div></div>`;
}

/* ================================================================ VARAQ MUHARRIRI: tuzilish, shablon, kalit */
/* E.rows = [{s:bo'lim, c:soni, t:turi, k:[javoblar]}] — kalit o'z qatorida turadi, orasiga qator qo'shilsa ham siljimaydi */
const TY = () => [['tf', '√ ×'], ['dc', '对 错'], ['3', 'A B C'], ['4', 'A B C D'], ['5', 'A–E'], ['6', 'A–F'], ['2', 'A B'], ['7', 'A–G'], ['8', 'A–H'], ['10', 'A–J'], ...['3', '4', '5', '6'].map(n => ['m' + n, 'A–' + Q.LET[n - 1] + ' · ' + Z('bir nechta javob', 'несколько ответов', 'several answers', '多选')]),
  ['ord', 'ABC ABC ABC · ' + Z('tartib (kamera)', 'порядок (камера)', 'ordering (camera)', '排序（自动）')], ['abc', '__ __ __ · ' + Z('tartib (qo‘lda)', 'порядок (вручную)', 'ordering (by hand)', '排序（手动）')], ['line', '✍️ ' + Z('yozma qator', 'строка для письма', 'written line', '书写')], ['gz', '格子 · ' + Z('insho, 100 katak', 'сочинение, 100 клеток', 'essay, 100 squares', '作文 100 格')]];
const toRows = a => a.map(([s, c, t]) => ({ s, c: +c, t: String(t), k: [] })), outRows = E => E.rows.map(r => [r.s, r.c, r.t]);
const isTf = t => t === 'tf' || t === 'dc', isMany = t => /^m\d/.test(t), isOrd = t => t === 'ord', PERM = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'], optN = t => isTf(t) ? 2 : isOrd(t) ? 3 : +String(t).replace('m', '') || 0, has = v => v != null && (!Array.isArray(v) || v.length > 0);
const items = E => { let n = 0; const o = []; E.rows.forEach((r, ri) => { for (let i = 0; i < r.c; i++) o.push({ n: ++n, sec: r.s, t: r.t, r: ri, i, v: r.k[i] }); }); return o; };
const need = E => items(E).filter(q => optN(q.t));
const blank = (lv, ex) => ({ id: null, lv, st: 'of', title: '', gid: S.gid || '', rows: toRows(Q.HSK[lv]), open: false, exam: ex ? { date: '', time: '10:00', rooms: '', pass: 60, gids: S.gid ? [S.gid] : [], guests: '', mix: true } : null });
function newSheet(ex) { S.view = 'edit'; S.E = blank(ex ? 4 : 1, ex); edit(); loadTpl(); }
async function editKey(tid, toExam) {
  const x = S.tests[tid]; S.view = 'edit'; app.innerHTML = '<p class="muted center mt2">⏳</p>';
  try {
    delete S.keys[tid]; const K = await keysOf(tid), A = K.answers || {}, rows = toRows(x.paper.rows), ids = order(x); let n = 0; rows.forEach(r => { for (let i = 0; i < r.c; i++) { const a = A[ids[n++]] || {}, v = isOrd(r.t) ? (a.accepted || [])[0] : a.c; if (v != null && optN(r.t)) r.k[i] = v; } });
    const ex = K.exam; S.E = { id: toExam ? null : tid, lv: x.paper.lv, st: toExam || look(x.paper) !== 'ix' ? 'of' : 'ix', title: x.title, gid: x.groupId || '', rows, open: !x.paper.lv, pin: K.pin, old: JSON.stringify(x.paper.rows.map(r => r.map(String))),
      exam: toExam ? { ...blank(1, 1).exam, gids: x.groupId ? [x.groupId] : [] } : isEx(x) ? { date: ex.date || '', time: ex.time || '', rooms: ex.rooms || '', kd: ex.kd || '', gj: ex.gj || '', pass: ex.pass || 60, gids: ex.gids || [], guests: Object.values(ex.list || {}).filter(c => !c.gid).map(c => c.name).join('\n'), mix: false } : null };
    if (toExam) S.E.old = null; edit(); loadTpl();
  } catch (e) { fail(e); home(); }
}
/* E → Zhuli testi. Bo'limlar teng: har biri 100 ball */
function build(E) {
  const cnt = {}, qs = {}, keys = {}, ord = [], it = items(E); it.forEach(q => cnt[q.sec] = (cnt[q.sec] || 0) + 1); const secs = Object.keys(cnt).length;
  it.forEach(q => { const k = 'q' + String(q.n).padStart(3, '0'), n = optN(q.t), tf = isTf(q.t); ord.push(k); qs[k] = { type: tf ? 'tf' : isOrd(q.t) ? 'text' : isMany(q.t) ? 'multi' : n ? 'single' : 'text', text: String(q.n), sec: q.sec, points: Math.round(1e4 / cnt[q.sec]) / 100, ...(isOrd(q.t) ? { ord: true } : {}), ...(tf || !n || isOrd(q.t) ? {} : { options: Array.from({ length: n }, (_, j) => Q.LET[j]) }), ...(q.t === 'abc' ? { abc: true } : {}), ...(q.t === 'gz' ? { gz: true } : {}), ...(q.t === 'dc' ? { dc: true } : {}) }; keys[k] = isOrd(q.t) ? { accepted: [q.v || '—'] } : n ? { c: has(q.v) ? q.v : null } : { accepted: ['—'] }; });
  return { qs, keys, ord, secs };
}
const draft = E => { const b = build(E); return { title: E.title || '…', groupId: E.gid || null, order: b.ord, questions: b.qs, paper: { lv: E.lv, sec: b.secs, rows: outRows(E), st: stOf(E), ...(E.exam ? { exam: { code: E.id ? S.tests[E.id].paper.exam.code : 'M' + E.lv + '-00000', date: E.exam.date } } : {}) } }; };
function keep() { const E = S.E, v = id => { const e = $(id); return e ? e.value : null; }; if (!E || !$('#qz-t')) return; E.title = v('#qz-t'); if ($('#qz-g')) E.gid = v('#qz-g'); if (E.exam) { Object.assign(E.exam, { date: v('#qz-xd'), time: v('#qz-xt'), rooms: v('#qz-xr'), pass: +v('#qz-xp') || 60, guests: v('#qz-xg') }); if ($('#qz-xk')) Object.assign(E.exam, { kd: v('#qz-xk').trim(), gj: v('#qz-xn').trim() }); const m = $('#qz-xm'); if (m) E.exam.mix = m.checked; } }
async function loadTpl(force) { if (S.tpl && !force) return; try { S.tpl = await CI.sbRpc('t_paper_tpl_list', {}) || []; } catch (e) { S.tpl = null; } if (S.view === 'edit') { keep(); edit(); } }
function edit() {
  const E = S.E, it = items(E), nd = it.filter(q => optN(q.t)), have = nd.filter(q => has(q.v)).length, y = scrollY, x = draft(E), I = mk(E.id || 'x', x); let sec = '', n = 0;
  const opt = (L, v) => L.map(([k, t]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${t}</option>`).join(''), secs = Object.entries(SEC()).map(([k, v]) => [k, v[0].replace(/^.、/, '') + ' · ' + v[1]]);
  app.innerHTML = `<div class="qz notr">${top(E.exam ? E.id ? Z('Mashq imtihoni', 'Пробный экзамен', 'Mock exam', '模拟考试') : Z('Yangi mashq imtihoni', 'Новый пробный экзамен', 'New mock exam', '新建模拟考试') : E.id ? Z('Varaqni tahrirlash', 'Изменить бланк', 'Edit sheet', '编辑答题卡') : Z('Yangi varaq', 'Новый бланк', 'New sheet', '新建答题卡'), true)}
  <div class="qz-cam"><div>
  <div class="card"><label>${Z('Shablon', 'Шаблон', 'Template', '模板')}</label><div class="qz-lv">${[1, 2, 3, 4, 5, 6].map(l => `<button data-lv="${l}" class="${E.lv === l && !E.tpl ? 'on' : ''}">HSK ${l}</button>`).join('')}<button data-lv="0" class="${E.lv === 0 && !E.tpl ? 'on' : ''}">${Z('Bo‘sh', 'Пустой', 'Blank', '空白')}</button></div>
   ${S.tpl && S.tpl.length ? `<div class="qz-tp" id="qz-tpl">${S.tpl.map(p => `<span class="${E.tpl === p.id ? 'on' : ''}"><button data-tp="${p.id}">${esc(p.name)}${p.by ? ` <small>${esc(p.by)}</small>` : p.shared ? ' <small>👥</small>' : ''}</button>${p.mine ? `<button data-tpx="${p.id}" aria-label="${Z('O‘chirish', 'Удалить', 'Delete', '删除')}">✕</button>` : ''}</span>`).join('')}</div>` : ''}
   <label>${Z('Ko‘rinishi', 'Вид', 'Layout', '版式')}</label><div class="qz-lv" id="qz-of"><button data-of="of" class="${I.of ? 'on' : ''}">${Z('Rasmiydagidek', 'Как официальный', 'Like the official one', '仿官方版式')}</button><button data-of="ix" class="${I.of ? '' : 'on'}">${Z('Ixcham', 'Компактный', 'Compact', '紧凑版')}</button></div>
   <label>${Z('Nomi', 'Название', 'Name', '名称')}</label><input id="qz-t" maxlength="120" value="${esc(E.title)}" placeholder="HSK ${E.lv || ''} · H${E.lv || 1}1001">
   ${E.exam ? X().form(E) : `<label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-g"><option value="">${Z('Tanlanmagan', 'Не выбрана', 'Not chosen', '未选择')}</option>${G.mine().map(([id, g]) => `<option value="${id}" ${E.gid === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`}</div>
  <div class="card"><button class="qz-fold" data-a="fold" aria-expanded="${E.open}" id="qz-struct"><b>✏️ ${Z('Varaq tuzilishi', 'Структура бланка', 'Sheet structure', '答题卡结构')}</b><small>${it.length} ${Z('ta savol', 'вопр.', 'questions', '题')} · ${E.open ? '▲' : '▼'}</small></button>
   ${E.open ? `<div class="qz-rows">${E.rows.map((r, i) => { const a = n + 1; n += r.c; return `<div class="qz-rw"><b>${a}${r.c > 1 ? '–' + n : ''}</b><select data-ri="${i}" data-rk="s" aria-label="${Z('Bo‘lim', 'Раздел', 'Section', '部分')}">${opt(secs, r.s)}</select><select data-ri="${i}" data-rk="t" aria-label="${Z('Javob turi', 'Тип ответа', 'Answer type', '题型')}">${opt(TY(), r.t)}</select><span class="qz-nm"><button data-rn="${i}" data-by="-1" aria-label="−">−</button><input type="number" min="1" max="100" value="${r.c}" data-ri="${i}" data-rk="c" aria-label="${Z('Savollar soni', 'Число вопросов', 'Number of questions', '题数')}"><button data-rn="${i}" data-by="1" aria-label="+">＋</button></span><span class="qz-ra"><button data-rm="${i}" data-by="-1" ${i ? '' : 'disabled'} aria-label="↑">↑</button><button data-rm="${i}" data-by="1" ${i < E.rows.length - 1 ? '' : 'disabled'} aria-label="↓">↓</button><button data-rd="${i}" ${E.rows.length > 1 ? '' : 'disabled'} aria-label="${Z('O‘chirish', 'Удалить', 'Delete', '删除')}">✕</button></span></div><button class="qz-ins" data-ra="${i}">＋ ${Z('shu yerga qo‘shish', 'вставить здесь', 'insert here', '在此添加')}</button>`; }).join('')}</div>
   <div class="qz-row"><button class="btn-ghost" data-a="tpsave" id="qz-tps">💾 ${Z('Shablon qilib saqlash', 'Сохранить как шаблон', 'Save as template', '保存为模板')}</button></div>` : ''}</div>
  <div class="card"><h2>🔑 ${Z("To'g'ri javoblar", 'Правильные ответы', 'Correct answers', '正确答案')} <small class="muted" id="qz-n">${have}/${nd.length}</small></h2>
   <p class="lead">${Z('Javoblarni bosib belgilang yoki bittada yozib qo‘ying: √×ACBDF… Bo‘shliq va raqamlar hisobga olinmaydi. Bir nechta javob: (AC).', 'Отметьте ответы или вставьте строкой: √×ACBDF… Пробелы и номера не учитываются. Несколько ответов: (AC).', 'Tap the answers or paste them as one line: √×ACBDF… Spaces and numbers are ignored. Several answers: (AC).', '点选答案，或一次粘贴：√×ACBDF……空格和题号会被忽略。多选写作 (AC)。')}</p>
   <div class="qz-row" style="margin-top:0"><input id="qz-p" style="flex:1 1 220px;margin:0" placeholder="√×√√× ACBBA FBDCA …" autocomplete="off" spellcheck="false"><button class="btn-ghost" data-a="paste">${Z('Qo‘yish', 'Вставить', 'Fill in', '填入')}</button></div>
   <div class="qz-key">${it.map(q => { const c = optN(q.t), tf = isTf(q.t), hd = q.sec !== sec ? (sec = q.sec, `<h4>${SEC()[q.sec][0]} · ${SEC()[q.sec][1]}</h4>`) : ''; return hd + (c && isOrd(q.t) ? `<div class="q o"><i>${q.n}.</i>${PERM.map(v => `<button class="qz-o ${q.v === v ? 'on' : ''}" data-k="${q.r}.${q.i}" data-j="${v}">${v}</button>`).join('')}</div>` : c ? `<div class="q"><i>${q.n}.</i>${Array.from({ length: c }, (_, j) => `<button class="qz-o ${tf ? q.v === (j === 0) ? 'on' : '' : isMany(q.t) ? (q.v || []).includes(j) ? 'on' : '' : q.v === j ? 'on' : ''}" data-k="${q.r}.${q.i}" data-j="${j}">${lab(q.t === 'dc', tf, j)}</button>`).join('')}</div>` : ''); }).join('')}</div>
   ${it.some(q => !optN(q.t)) ? `<p class="lead mt">✍️ ${Z('Yozma savollar varaqda bo‘ladi, ularni surat bo‘yicha o‘zingiz baholaysiz.', 'Письменные задания будут на бланке, их вы оцените сами по снимку.', 'Written questions are on the sheet; you mark those yourself from the picture.', '书写题在答题卡上，由您根据照片评分。')}</p>` : ''}
   ${E.rows.some(r => r.t === 'abc') ? `<div class="note">排列 · ${Z('Tartiblash savollarini o‘quvchi qo‘lda yozadi, siz baholaysiz. Katakli qilsangiz, kamera o‘zi tekshiradi.', 'Задания на порядок ученик пишет от руки, а оцениваете вы. С ячейками их проверит камера.', 'Ordering answers are handwritten and marked by you. With boxes, the camera checks them.', '排序题由学生手写、您来批改。改为填涂后可自动批改。')} <button class="btn-ghost btn-sm" data-a="ord" id="qz-ord">${Z('Katakli qilish', 'Сделать ячейками', 'Use boxes', '改为填涂')}</button></div>` : ''}
   <div class="qz-row"><button class="btn-brand btn-lg" data-a="save">${Z('Saqlash', 'Сохранить', 'Save', '保存')}</button></div></div></div>
  <div class="qz-stick">${I.L.full ? `<div class="note red">${Z('Savollar bitta varaqqa sig‘madi. Kamaytiring.', 'Вопросы не помещаются на лист. Уменьшите их число.', 'The questions do not fit on one sheet. Reduce them.', '题目超出一页，请减少题量。')}${I.of && !Q.layout(I.sp).full ? ' ' + Z('Yoki «Ixcham» ko‘rinishni tanlang.', 'Или выберите вид «Компактный».', 'Or choose the compact layout.', '或选择“紧凑版”。') : ''}</div>` : ''}<div class="qz-pv">${svgs(I, null).join('')}</div></div></div></div>`;
  scrollTo(0, y);
}
const lab = (dc, tf, j) => dc ? (j ? '错' : '对') : tf ? (j ? '✗' : '✓') : Q.LET[j];
/* √×ABC… → javoblar; raqam, bo'shliq, nuqta tashlab ketiladi. Yozma savollar o'tkaziladi. (AC) — bir nechta javob */
function parseKey(str, nd) {
  const T = String(str).toUpperCase().replace(/[АВСЕ]/g, c => ({ 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E' })[c]).match(/\([A-J\s,]+\)|[√✓✔对T×✗✘X错A-J]/g) || [], key = {}; let i = 0;
  for (let z = 0; z < T.length; z++) { let c = T[z]; if (i >= nd.length) return { key, err: nd.length + 1, over: true }; const q = nd[i++], n = optN(q.t), t = '√✓✔对T'.includes(c), f = '×✗✘X错'.includes(c);
    if (isOrd(q.t)) { if (c.length === 1) { c = T.slice(z, z + 3).join(''); z += 2; } else c = c.replace(/[^A-J]/g, ''); if (!PERM.includes(c)) return { key, err: q.n }; key[q.n] = c; continue; }
    if (isTf(q.t)) { if (!t && !f && c !== 'F') return { key, err: q.n }; key[q.n] = t; continue; }
    const js = [...c.replace(/[^A-J]/g, '')].map(z => Q.LET.indexOf(z)); if (!js.length || js.some(j => j >= n) || (!isMany(q.t) && js.length > 1)) return { key, err: q.n }; key[q.n] = isMany(q.t) ? [...new Set(js)].sort((a, z) => a - z) : js[0]; }
  return { key, n: T.length };
}
async function save() {
  keep(); const E = S.E; E.title = E.title.trim(); const nd = need(E), miss = nd.filter(q => !has(q.v)), er = (...a) => CI.toast(Z(...a), 'err');
  if (E.title.length < 2) return er('Nomini yozing.', 'Введите название.', 'Enter a name.', '请输入名称。');
  if (!nd.length) return er('Kamida bitta variantli savol kerak.', 'Нужен хотя бы один вопрос с вариантами.', 'At least one multiple-choice question is needed.', '至少需要一道选择题。');
  if (mk('x', draft(E)).L.full) return er('Savollar bitta varaqqa sig‘madi.', 'Вопросы не помещаются на лист.', 'The questions do not fit on one sheet.', '题目超出一页。');
  if (miss.length) return CI.toast(Z('Javobi belgilanmagan: ', 'Нет ответа: ', 'No answer set: ', '未设置答案：') + miss.slice(0, 8).map(q => q.n).join(', ') + (miss.length > 8 ? '…' : ''), 'err');
  try {
    if (E.exam && !await X().check(E)) return;
    if (E.id && (E.old !== JSON.stringify(outRows(E).map(r => r.map(String))) || look(S.tests[E.id].paper) !== stOf(E))) {   // tuzilish o'zgargan: eski varaqlar mos kelmaydi
      const used = (await CI.db.ref('sessions/' + E.id).once('value')).exists();
      if (!await CI.confirm(used ? Z('Bu varaq bo‘yicha natijalar bor. O‘zgargan tuzilish yangi varaq sifatida saqlanadi, eskisi joyida qoladi.', 'По этому бланку уже есть результаты. Изменённая структура сохранится как новый бланк, старый останется.', 'This sheet already has results. The changed structure will be saved as a new sheet; the old one stays.', '此答题卡已有成绩。更改后的结构将另存为新答题卡，原答题卡保留。') : Z('Tuzilish o‘zgardi: oldin chop etilgan varaqlarni kamera tanimaydi. Davom etamizmi?', 'Структура изменилась: ранее напечатанные бланки камера не узнает. Продолжить?', 'The structure changed: sheets printed earlier will not be recognised. Continue?', '结构已更改，之前打印的答题卡将无法识别。是否继续？'))) return;
      if (used) { E.id = null; E.old = null; }
    }
    const { qs, keys, ord, secs } = build(E), old = E.id ? S.tests[E.id] : null, oldK = E.id ? (delete S.keys[E.id], await keysOf(E.id)) : {}, ex = E.exam ? await X().make(E, oldK.exam) : null, id = E.id || (ex ? QSir.tidOf(ex.code) : CI.rid(10));
    const doc = { title: E.title, desc: null, groupId: ex ? null : E.gid || null, status: 'closed', startAt: null, endAt: null, settings: { timeLimit: 0, attempts: 0, shuffleQ: false, shuffleOpt: false, onLeave: 'off', unlockCode: false, showScore: ex ? 'never' : 'now', showAnswers: 'never', maxScore: E.lv ? secs * 100 : 100, partial: false, zmissOff: true }, order: ord, questions: qs,
      paper: { lv: E.lv, sec: secs, rows: outRows(E), st: stOf(E), ...(ex ? { exam: { code: ex.code, date: ex.date, time: ex.time, at: ex.at || null } } : {}) }, pub: (old && old.pub) || null, ownerUid: old ? old.ownerUid : CI.me(), ownerName: old ? old.ownerName || '' : CI.myName(), createdAt: old ? old.createdAt : Date.now(), updatedAt: Date.now() };
    await CI.db.ref().update({ ['tests/' + id]: doc, ['testKeys/' + id]: { answers: keys, pin: E.pin || String(1e5 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e5), ...(ex ? { exam: ex } : {}) } });
    CI.log(E.id ? 'test.edit' : 'test.create', { targetName: E.title, testId: id }); S.tests[id] = JSON.parse(JSON.stringify(doc)); delete S.keys[id]; await keysOf(id);
    if (E.id) await regrade(id); CI.toast(Z('Saqlandi', 'Сохранено', 'Saved', '已保存'), 'ok'); ex ? X().hub(id) : printView(id);
  } catch (e) { fail(e); }
}
function saveTpl() {
  keep(); const E = S.E, own = (S.tpl || []).find(p => p.id === E.tpl && p.mine);
  CI.modal({ title: '💾 ' + Z('Shablon qilib saqlash', 'Сохранить как шаблон', 'Save as template', '保存为模板'), html: `<div class="notr"><label>${Z('Shablon nomi', 'Название шаблона', 'Template name', '模板名称')}</label><input id="qt-n" maxlength="80" value="${esc(own ? own.name : '')}"><label class="flex" style="gap:8px;margin-top:12px;font-weight:500"><input type="checkbox" id="qt-s" ${own && own.shared ? 'checked' : ''} style="width:18px;height:18px;margin:0"> ${Z('Boshqa laoshilar ham ko‘rsin', 'Доступен другим учителям', 'Let other teachers use it', '其他老师也可使用')}</label>${own ? `<label class="flex" style="gap:8px;margin-top:8px;font-weight:500"><input type="checkbox" id="qt-o" checked style="width:18px;height:18px;margin:0"> ${Z('Eskisi ustiga yozish', 'Перезаписать', 'Overwrite the old one', '覆盖原模板')}</label>` : ''}<p class="muted">${Z('Savollar tartibi saqlanadi, javoblar kaliti saqlanmaydi.', 'Сохраняется структура вопросов, без ключа ответов.', 'The question structure is saved, not the answer key.', '只保存题目结构，不保存答案。')}</p></div>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: CI.t('c.save'), cls: 'btn-brand', keep: true, fn: (close, el) => { const n = el.querySelector('#qt-n').value.trim(), o = el.querySelector('#qt-o'); if (!n) return false; CI.sbRpc('t_paper_tpl_save', { p_id: own && o && o.checked ? own.id : null, p_name: n, p_body: { lv: E.lv, rows: outRows(E) }, p_shared: el.querySelector('#qt-s').checked }).then(id => { E.tpl = id; close(); CI.toast(Z('Shablon saqlandi', 'Шаблон сохранён', 'Template saved', '模板已保存'), 'ok'); return loadTpl(true); }).catch(() => CI.toast(Z('Shablon saqlanmadi. Internetni tekshirib, qayta urinib ko‘ring.', 'Шаблон не сохранён. Проверьте интернет.', 'Template not saved. Check the internet and try again.', '模板未保存，请检查网络后重试。'), 'err')); return false; } }] });
}
/* Muharrir tugmalari; true — shu yerda ishlandi */
async function editClick(d, b) {
  const E = S.E, redo = () => { edit(); return true; };
  if (d.lv != null) { keep(); E.lv = +d.lv; E.tpl = null; E.st = 'of'; E.rows = E.lv ? toRows(Q.HSK[E.lv]) : [{ s: 'q', c: 10, t: '4', k: [] }]; E.open = !E.lv; return redo(); }
  if (d.of) { keep(); E.st = d.of; return redo(); }
  if (d.tp) { const p = S.tpl.find(q => q.id === d.tp); keep(); E.lv = +p.body.lv; E.st = 'of'; E.rows = toRows(p.body.rows); E.tpl = p.id; E.open = true; return redo(); }
  if (d.tpx) { const p = S.tpl.find(q => q.id === d.tpx); if (!await CI.confirm(Z('Shablon o‘chirilsinmi: ', 'Удалить шаблон: ', 'Delete template: ', '删除模板：') + esc(p.name) + '?', { danger: true })) return true; keep(); await CI.sbRpc('t_paper_tpl_del', { p_id: p.id }).catch(fail); await loadTpl(true); return true; }
  if (d.a === 'ord') { keep(); E.rows.forEach(r => { if (r.t === 'abc') { r.t = 'ord'; r.k = []; } }); E.tpl = null; return redo(); }
  if (d.a === 'fold') { keep(); E.open = !E.open; return redo(); } if (d.a === 'tpsave') { saveTpl(); return true; }
  if (d.rn != null) { keep(); const r = E.rows[+d.rn]; r.c = Math.max(1, Math.min(100, r.c + +d.by)); r.k.length = Math.min(r.k.length, r.c); return redo(); }
  if (d.rm != null) { keep(); const i = +d.rm, j = i + +d.by; [E.rows[i], E.rows[j]] = [E.rows[j], E.rows[i]]; return redo(); }
  if (d.rd != null) { keep(); E.rows.splice(+d.rd, 1); return redo(); }
  if (d.ra != null) { keep(); const r = E.rows[+d.ra]; E.rows.splice(+d.ra + 1, 0, { s: r.s, c: 5, t: r.t === 'line' || r.t === 'abc' ? '4' : r.t, k: [] }); return redo(); }
  if (d.k) { const [ri, i] = d.k.split('.').map(Number), r = E.rows[ri], j = isOrd(r.t) ? d.j : +d.j; if (isMany(r.t)) { const s = new Set(r.k[i] || []); s.has(j) ? s.delete(j) : s.add(j); r.k[i] = [...s].sort((a, z) => a - z); b.classList.toggle('on', s.has(j)); } else { r.k[i] = isTf(r.t) ? j === 0 : j; b.parentNode.querySelectorAll('.qz-o').forEach(o => o.classList.toggle('on', o === b)); } const nd = need(E); $('#qz-n').textContent = nd.filter(q => has(q.v)).length + '/' + nd.length; return true; }
  if (d.a === 'paste') { const str = $('#qz-p').value, nd = need(E), r = parseKey(str, nd); keep(); nd.forEach(q => { if (q.n in r.key) E.rows[q.r].k[q.i] = r.key[q.n]; }); edit(); $('#qz-p').value = str;
    r.err ? CI.toast(r.over ? Z('Javoblar savollardan ko‘p.', 'Ответов больше, чем вопросов.', 'More answers than questions.', '答案多于题目。') : Z(r.err + '-savolda mos kelmadi. Undan oldingilari qo‘yildi.', 'Не подходит вопрос ' + r.err + '. Предыдущие заполнены.', 'Question ' + r.err + ' does not fit. The ones before it are filled in.', '第 ' + r.err + ' 题不匹配，之前的已填入。'), 'err', 5000) : CI.toast('✓ ' + r.n, 'ok'); return true; }
  return false;
}
/* Kalit o'zgarsa, oldin tekshirilgan qog'oz natijalar qayta hisoblanadi */
async function regrade(tid) { const x = S.tests[tid], K = await keysOf(tid), ses = (await CI.db.ref('sessions/' + tid).once('value')).val() || {}, up = {}; Object.entries(ses).forEach(([sid, s]) => { if (s.paper && s.status === 'done') up['results/' + tid + '/' + sid] = grade(x, K, s); }); if (Object.keys(up).length) await CI.db.ref().update(up); }
const keysOf = async tid => S.keys[tid] || (S.keys[tid] = (await CI.db.ref('testKeys/' + tid).once('value')).val() || {});
const grade = (x, K, s) => { const y = { ...x, settings: { ...(x.settings || {}), pick: 0 } }, r = LZGrade.gradeSession(y, K, s, s.review && s.review.overrides); return { ...r, gradedAt: Date.now(), by: 'teacher' }; };

/* ================================================================ CHOP ETISH */
const T = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" ${o}>${esc(t)}</text>`;
/* Varaqning hamma betlari: [oldi, orqasi?] */
const svgs = (I, st) => { if (!I.of) return [svgOf(I, st)]; const e = isEx(I.x) ? I.x.paper.exam : null; return RS.svg({ L: I.L, t: I.t, t2: I.t2, title: I.x.title, code: e ? '考试代码 ' + e.code : '', lab: (c, j) => c.k === 'tf' ? ((I.x.questions[c.id] || {}).dc ? '对错' : '√×')[j] : Q.LET[j] }, st); };
const svg = (tid, st) => svgs(info(tid), st).join('');
function svgOf({ x, L, t }, st) {
  const EX = isEx(x) && x.paper.exam, lv = x.paper && x.paper.lv, C = COL[lv] || '#3b6f62', H = 'font-family="Noto Serif SC,Songti SC,SimSun,serif"', B = 'font-weight="700"', M = 'text-anchor="middle"', out = [], a = s => out.push(s);
  /* bitta javob katagi: [A] */
  const box = (u, v, l, on) => { const w = P.bw / 2 - .15, h = P.bh / 2; if (on) return `<rect x="${(u - P.bw / 2 + .2).toFixed(2)}" y="${(v - h).toFixed(2)}" width="${P.bw - .4}" height="${P.bh}" fill="#000"/>`; const br = `<path d="M${(u - w + .65).toFixed(2)} ${(v - h).toFixed(2)}h-.65v${P.bh}h.65M${(u + w - .65).toFixed(2)} ${(v - h).toFixed(2)}h.65v${P.bh}h-.65" fill="none" stroke="${C}" stroke-width=".22"/>`;
    return br + (l === '×' || l === '√' ? `<path transform="translate(${u.toFixed(2)} ${v})" d="${l === '×' ? 'M-.7-.7l1.4 1.4M.7-.7l-1.4 1.4' : 'M-.8 0l.6.7 1.1-1.5'}" fill="none" stroke="${C}" stroke-width=".25"/>` : T(u.toFixed(2), (v + .75).toFixed(2), 2.1, l, `${M} fill="${C}"${/[对错]/.test(l) ? ' ' + H : ''}`)); };
  P.mk.forEach(([u, v]) => a(`<rect x="${u - P.m / 2}" y="${v - P.m / 2}" width="${P.m}" height="${P.m}" fill="#000"/>`));
  a(T(105, 14.6, 5.6, lv ? `HSK（${'一二三四五六'[lv - 1]}级）模拟答题卡` : '答题卡', `${M} ${H} ${B} fill="${C}"`));
  const nm = String(x.title); a(T(105, 19.6, 3.1, nm.length > 80 ? nm.slice(0, 79) + '…' : nm, `${M} fill="#333"`));
  a(`<path d="M21 23.5h97v12h-97zM121 23.5h62v12h-62zM40 23.5v12M${EX ? 142 : 137} 23.5v12" fill="none" stroke="${C}" stroke-width=".3"/>`);
  a(T(30.5, 30.8, 3.6, '姓名', `${M} ${H}`)); a(EX ? T(131.5, 30.8, 3.6, '考试代码', `${M} ${H}`) : T(129, 30.8, 3.6, '班级', `${M} ${H}`));
  if (st) a(T(43, 31.2, st.name.length > 32 ? 3.6 : 4.8, st.name.slice(0, 46), B)); const gr = EX ? '' : gname(S.pg || x.groupId); if (EX) a(T(147, 31.4, 5.2, EX.code, `${B} letter-spacing=".4"`)); if (gr) a(T(139.5, 30.8, gr.length > 20 ? 2.4 : 3.4, gr.slice(0, 30)));
  const how = Z('Kataklarni 2B qalam bilan to‘liq bo‘yang. O‘zgartirsangiz, eskisini toza o‘chiring.', 'Полностью закрашивайте ячейки карандашом 2B. Исправляя, чисто стирайте.', 'Fill the boxes completely with a 2B pencil. Erase cleanly if you change an answer.', '请用 2B 铅笔将方框涂满，修改时请擦干净。'), noMk = Z('Burchakdagi qora kvadratlarga yozmang.', 'Не пишите на чёрных квадратах по краям.', 'Do not write on the black squares at the edges.', '请勿在边角的黑色方块上书写。');
  (EX ? [...how.split(/(?<=[.。，])\s*/).filter(Boolean), noMk] : [how, noMk]).slice(0, 3).forEach((l, i) => a(T(21, EX ? 40.6 + i * 4 : 42 + i * 4.6, EX ? 2.7 : 2.9, l, 'fill="#333"')));
  if (EX) { [...'考生序号'].forEach((c, i) => a(T(116.5, 42 + i * 4.7, 3.7, c, `${M} ${H}`))); const no = st && st.no ? Q.no5(st.no) : ''; Q.NUM.forEach((c, r) => { a(`<rect x="120" y="${(c.y - 2.05).toFixed(2)}" width="6.4" height="4.1" fill="none" stroke="${C}" stroke-width=".25"/>`); if (no) a(T(123.2, (c.y + 1.3).toFixed(2), 3.8, no[r], `${M} ${B}`)); c.b.forEach(([u, v], j) => a(box(u, v, String(j), no && +no[r] === j))); }); }
  Q.bits(t, st ? Q.stag(st.sid) : 0).forEach((b, i) => { if (b) { const [u, v] = Q.bitPos(i); a(`<rect x="${u - P.bit / 2 - .02}" y="${v - P.bit / 2 - .02}" width="${P.bit + .04}" height="${P.bit + .04}" fill="#000"/>`); } });
  a(T(97, 58, 2.6, t.toString(36).toUpperCase() + (st && !EX ? ' · ' + Q.stag(st.sid).toString(36).toUpperCase() : ''), 'fill="#777"'));
  a(`<rect x="21" y="63" width="162" height="8.6" fill="none" stroke="${C}" stroke-width=".35"/>`); a(T(25, 68.6, 3.7, '注意　请用 2B 铅笔这样写：', H)); a(`<rect x="75.5" y="66" width="4.4" height="2.5" fill="#000"/>`);
  a(T(86, 68.5, 2.8, Z('to‘g‘ri', 'верно', 'right', '正确'), 'fill="#333"')); [[104, 'M-1.4 0l1 1 2-2.2'], [116, 'M-1.2-1.1l2.4 2.2M1.2-1.1l-2.4 2.2'], [128, 'M0-1.3a1.6 1.3 0 1 0 .01 0']].forEach(([u, d]) => a(`<g transform="translate(${u} 67.3)" fill="none"><path d="M-1.5-1.3h-.7v2.6h.7M1.5-1.3h.7v2.6h-.7" stroke="${C}" stroke-width=".22"/><path d="${d}" stroke="#222" stroke-width=".4"/></g>`)); a(T(134, 68.5, 2.8, Z('noto‘g‘ri', 'неверно', 'wrong', '错误'), 'fill="#333"'));
  L.bars.forEach(b => { a(`<rect x="21" y="${b.y}" width="162" height="6" fill="${C}" opacity=".22"/>`); a(T(102, b.y + 4.3, 3.7, SEC()[b.sec][0], `${M} ${H}`)); });
  L.rows.forEach(y => a(`<rect x="${P.track - 1.7}" y="${y - .85}" width="3.4" height="1.7" fill="#000"/>`));
  L.cells.forEach(c => { if (!c.g) a(T(c.x + P.num - 1.2, c.y + 1.05, 3, c.n + '.', `text-anchor="end" ${B} fill="#111"`)); c.b.forEach(([u, v], j) => a(box(u, v, c.k === 'tf' ? x.questions[c.id].dc ? '对错'[j] : j ? '×' : '√' : Q.LET[j]))); });
  L.man.filter(m => m.gz).forEach(m => { a(T(m.x + 6.6, m.y + 6, 3, m.n + '.', `text-anchor="end" ${B} fill="#111"`)); let p = ''; for (let r = 0; r < 5; r++) { const y = (m.y + .6 + r * 9.3).toFixed(2); p += `M${m.x + 8} ${y}h154v7.7h-154z`; for (let c = 1; c < 20; c++) p += `M${(m.x + 8 + c * 7.7).toFixed(2)} ${y}v7.7`; } a(`<path d="${p}" fill="none" stroke="${C}" stroke-width=".18"/>`); });
  L.man.filter(m => !m.gz).forEach(m => { a(T(m.x + (m.abc ? 6 : 6.6), m.y + (m.abc ? 5.6 : 5.6), 3, m.n + '.', `text-anchor="end" ${B} fill="#111"`)); a(m.abc ? `<path d="M${m.x + 8} ${m.y + 6}h5M${m.x + 15} ${m.y + 6}h5M${m.x + 22} ${m.y + 6}h5" stroke="${C}" stroke-width=".25"/>` : `<path d="M${m.x + 8} ${m.y + 6.5}H183" stroke="${C}" stroke-width=".25"/>`); });
  const back = L.over.length ? L.over[0].n + (L.over.length > 1 ? '–' + L.over.at(-1).n : '') : lv === 5 ? '99–100' : lv === 6 ? '101' : '';   // insho qatorga sig'maydi
  if (back) a(T(102, 287, 3, `${back}: ${Z('varaq orqasiga yozing', 'пишите на обороте', 'write on the back', '请写在背面')}`, `${M} fill="${C}"`));
  return `<svg class="qs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Inter,Arial,sans-serif" fill="#111">${out.join('')}</svg>`;
}
window.QZ_svg = svg;
async function printView(tid) {
  unwatch(); S.view = 'print'; S.tid = tid; const { x, L } = info(tid); const ex = isEx(x); if (ex) await keysOf(tid); S.pg = ex ? '' : S.pg && G.groups[S.pg] ? S.pg : x.groupId || ''; if (x.groupId) S.pg = x.groupId; if (S.pg && !G.students[S.pg]) await G.loadStudents(S.pg).catch(() => {}); if (S.view !== 'print') return;
  const st = ex ? roster(tid) : S.pg ? G.sortedStudents(S.pg) : [], named = !ex || S.pn;
  app.innerHTML = `<div class="qz notr">${top(Z('Javob varag‘ini chop etish', 'Печать бланка', 'Print answer sheets', '打印答题卡'), true)}<div class="qz-cam"><div class="card"><h2>${esc(x.title)}</h2>${L.full ? `<div class="note red">${Z('Savollar bitta varaqqa sig‘madi. Testni ikkiga bo‘ling.', 'Вопросы не помещаются на один лист. Разделите тест.', 'The questions do not fit on one sheet. Split the test in two.', '题目超出一页，请拆分测试。')}</div>` : ''}
   ${ex ? `<div class="qz-lv" id="qz-pn"><button data-pn="0" class="${named ? '' : 'on'}">${Z('Raqamni o‘quvchi bo‘yaydi', 'Номер закрашивает ученик', 'Student fills in the number', '学生自己填涂序号')}</button><button data-pn="1" class="${named ? 'on' : ''}">${Z('Ism va raqam tayyor', 'Имя и номер напечатаны', 'Name and number printed', '印好姓名和序号')}</button></div><p class="lead">${named ? '' : Z('Hamma varaq bir xil: bittasini chop etib, nusxa ko‘paytirsangiz ham bo‘ladi. Kamera o‘quvchini 考生序号 bo‘yicha taniydi.', 'Все бланки одинаковы: можно напечатать один и размножить. Камера узнаёт ученика по 考生序号.', 'All sheets are the same, so you can print one and photocopy it. The camera recognises students by their 考生序号.', '所有答题卡相同，可打印一份后复印。摄像头根据考生序号识别学生。')}</p>` : x.groupId ? '' : `<label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-pg"><option value="">—</option>${G.mine().map(([id, g]) => `<option value="${id}" ${S.pg === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`}
   ${st.length && named ? `<label class="flex" style="gap:8px;margin-top:10px"><input type="checkbox" id="qz-all" checked style="width:18px;height:18px;margin:0"> <b>${Z('Hammasi', 'Все', 'All', '全选')} (${st.length})</b></label><div class="qz-st">${st.map(([sid, s]) => `<label><input type="checkbox" data-st="${sid}" checked>${esc(who5(s))}</label>`).join('')}</div><p class="lead">${Z('Ismi yozilgan varaqni kamera o‘zi taniydi.', 'Именной бланк камера узнаёт сама.', 'The camera recognises sheets with a printed name.', '印有姓名的答题卡可自动识别学生。')}</p>` : ''}
   <label>${Z('Ismsiz varaqlar soni', 'Бланков без имени', 'Blank sheets', '空白答题卡份数')}</label><input type="number" id="qz-b" min="0" max="120" value="${!named ? st.length || 1 : st.length ? 0 : 1}" style="width:120px">
   <div class="qz-row"><button class="btn-brand btn-lg" data-a="doprint" ${L.full ? 'disabled' : ''}>🖨 ${Z('Chop etish', 'Печать', 'Print', '打印')}</button><button class="btn-p btn-lg" data-a="scan" data-t="${tid}">📷 ${Z('Tekshirish', 'Проверить', 'Check', '批改')}</button></div>
   ${info(tid).L.back ? `<div class="note">📄 ${Z('Varaq ikki betli. Printerda ikki tomonlama (duplex), uzun tomoni bo‘yicha chop eting.', 'Бланк двусторонний. Печатайте с двух сторон с переворотом по длинному краю.', 'The sheet has two sides. Print double-sided, flipped on the long edge.', '答题卡为双面，请选择双面打印（长边翻转）。')}</div>` : ''}
   <p class="lead mt">${Z('Printerda A4 va 100% masshtabni tanlang.', 'В печати выберите A4 и масштаб 100%.', 'Choose A4 and 100% scale in the print window.', '打印时请选择 A4 和 100% 缩放。')}${x.paper ? '' : ' ' + Z('Savollar varag‘ini Testlar bo‘limidan chop etasiz.', 'Лист с вопросами печатается в разделе «Тесты».', 'Print the question paper from the Tests section.', '试题卷请在“测试”中打印。')}</p>${phoneQr(tid)}</div><div class="qz-pv">${svg(tid, named && st.length ? { sid: st[0][0], name: st[0][1].name, no: st[0][1].no } : null)}</div></div></div>`;
}
function doPrint() {
  const by = Object.fromEntries(isEx(S.tests[S.tid]) ? roster(S.tid) : S.pg ? G.sortedStudents(S.pg) : []), o = [...app.querySelectorAll('[data-st]:checked')].map(c => ({ sid: c.dataset.st, name: by[c.dataset.st].name, no: by[c.dataset.st].no })), n = Math.max(0, Math.min(120, +$('#qz-b').value || 0)); for (let i = 0; i < n; i++) o.push(null);
  if (!o.length) return CI.toast(Z('Kamida bitta varaq tanlang.', 'Выберите хотя бы один бланк.', 'Choose at least one sheet.', '请至少选择一份。'), 'err');
  document.getElementById('print').innerHTML = o.map(s => svg(S.tid, s)).join(''); setTimeout(() => window.print(), 150);
}

/* ================================================================ KAMERA */
let cam = null;
const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
function unwatch() { if (S.off) S.off(); S.off = null; }
function stop() { if (!cam) return; cancelAnimationFrame(cam.raf); clearTimeout(cam.to); if (cam.stream) cam.stream.getTracks().forEach(t => t.stop()); if (cam.wl) cam.wl.release().catch(() => {}); cam = null; }
let AC; const beep = (f, d = .12) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.value = .12; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} };
/* Varaqdagi belgi qaysi testniki ekanini o'zi topadi */
const byTag = t => { if (S.tid && S.tests[S.tid] && (info(S.tid).t === t || info(S.tid).t2 === t)) return S.tid; const e = list().find(([id]) => { const i = info(id); return i.auto && (i.t === t || i.t2 === t); }); return e ? e[0] : null; };
async function watch(tid) {   // shu testning natijalari
  if (S.tid === tid && S.off) return; unwatch(); S.tid = tid; S.ses = {}; S.res = {}; await keysOf(tid); const x = S.tests[tid]; if (x.groupId) S.gid = x.groupId; if (S.gid && !G.students[S.gid]) await G.loadStudents(S.gid).catch(() => {});
  const a = CI.db.ref('sessions/' + tid), b = CI.db.ref('results/' + tid), up2 = () => X().redraw() || side(), f1 = s => { S.ses = s.val() || {}; up2(); }, f2 = s => { S.res = s.val() || {}; up2(); }; const c = isEx(x) ? CI.db.ref('testKeys/' + tid + '/exam/list') : null, f3 = s => { const e = (S.keys[tid] || {}).exam; if (e && s.val()) { e.list = s.val(); up2(); } }; a.on('value', f1, () => {}); b.on('value', f2, () => {}); if (c) c.on('value', f3, () => {}); S.off = () => { a.off('value', f1); b.off('value', f2); if (c) c.off('value', f3); }; title();
}
async function scan(tid) {
  stop(); unwatch(); S.view = 'scan'; S.hold = null; S.last = null; S.seen = {}; cam = { n: 0 }; if (!tid) S.tid = null;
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
  const ok = same && !r.R.doubt.length && (r.no || r.F.id.s || !isEx(r.I.x)); if (ok || b.n >= 7) { const z = ok ? { ...r, img: cx.getImageData(0, 0, w, h) } : { ...b.best, img: b.img }; cam.buf = null; cam.lastTag = tagk + (z.F.id.s ? '' : z.sig); accept(z).catch(fail); return again(500); }
  again(50);
}
function analyse(im, w, h) {
  const g = O.gray(im.data, w, h), F = O.find(g); if (!F) return null; const tid = byTag(F.id.t); if (!tid) return { F, bad: Z('Bu varaq sizning testlaringizga mos kelmadi (test keyin o‘zgartirilgan bo‘lishi mumkin)', 'Бланк не подходит к вашим тестам (возможно, тест изменён)', 'This sheet matches none of your tests (the test may have been edited)', '答题卡与您的测试不匹配（测试可能已修改）') };
  const I = info(tid); if (I.t2 && F.id.t === I.t2) return { F, tid, I, back: true, g, no: 1, R: { ans: {}, doubt: [] }, sig: 'orqa' + n2 };
  if (F.ver !== (I.L.v || 0)) return { F, bad: Z('Varaq oldingi ko‘rinishda chop etilgan, test esa keyin o‘zgargan', 'Бланк напечатан в прежнем виде, а тест потом изменили', 'This sheet was printed in an earlier layout; the test was changed later', '此答题卡为旧版式，测试之后已修改') };
  const q = O.quality(g, F, I.L); if (q < .8) return { F, bad: Z('Varaq egilgan yoki xira. Tekis qo‘yib, yaqinroq tuting', 'Бланк согнут или размыт. Положите ровно, поднесите ближе', 'Sheet is bent or blurry. Lay it flat and move closer', '答题卡弯曲或模糊，请放平并靠近') };
  const R = O.read(g, F, I.L), no = isEx(I.x) && !F.id.s ? Q.numOf(O.read(g, F, { cells: I.L.num || Q.NUM, rh: I.L.rh })) : 0; return { F, tid, I, R, g, no, sig: JSON.stringify(R.ans) + R.doubt.length + '.' + no };
}
/* Orqa bet: javob katagi yo'q, faqat yozma ishlar surati olinadi. Ismli varaqda egasi belgidan, bir xil varaqda — hozirgina tekshirilgan oldi beti bo'yicha */
let n2 = 0;   // har saqlangan betdan keyin oshadi: keyingi orqa bet yangi hisoblanadi
async function acceptBack(z) {
  await watch(z.tid); const L = S.last && S.last.tid === z.tid ? S.last : null, R = roster(z.tid), f = z.F.id.s ? R.find(([sid]) => Q.stag(sid) === z.F.id.s) : L && !L.back ? [L.sid, { name: L.name, no: L.no }] : null;
  const H = { z, back: true, ans: {}, fix: [], ov: {}, imgs: shots(z, z.I.L.back.man), who: f ? { sid: f[0], name: f[1].name, no: f[1].no } : null }; z.img = null; z.g = null; z.F = { id: z.F.id };
  if (H.who) return saveBack(H); beep(420, .2); S.hold = H; panel();
}
async function saveBack(H) {
  n2++; const tid = H.z.tid; if (isEx(H.z.I.x)) await X().keepImg(tid, H.who.sid, H.imgs, 1); if (S.last && S.last.tid === tid && S.last.sid === H.who.sid) { S.last.back = true; Object.entries(H.imgs).forEach(([k, v]) => { S.last.H['c' + k] = [S.last.H['c' + k], v].flat().filter(Boolean); }); }
  S.hold = null; up(); beep(660); setTimeout(() => beep(880, .16), 110); if (navigator.vibrate) navigator.vibrate(60); CI.toast('✓ ' + Z('Orqa bet', 'Оборот', 'Back side', '背面') + ': ' + esc(H.who.name), 'ok'); side();
}
const shots = (z, man) => Object.fromEntries(man.map(m => [m.id, crop(z, m.x, m.y - (z.I.of ? 0 : 1), m.w, m.h + 1.2, m.abc || m.box ? 9 : m.h > 100 ? 5 : m.h > 40 ? 6 : 7)]));
/* Rasmiy varaqdagi shaxsiy ma'lumot: qaysi bandlar to'ldirilmagan (mashq uchun izoh, ballga ta'sir qilmaydi) */
const headMiss = (g, F, L) => !L.head ? [] : Object.entries(L.head).filter(([, c]) => { const r = O.read(g, F, { cells: c, rh: L.rh }); return c.some(q => r.ans[q.id] == null || r.doubt.includes(q.id)); }).map(([k]) => k);
/* mm to'rtburchakni suratdan kesib olish */
function crop(z, x, y, w, h, k = 7) { const c = document.createElement('canvas'), W = Math.round(w * k), H = Math.round(h * k); c.width = W; c.height = H; const q = c.getContext('2d'), o = q.createImageData(W, H), d = z.img.data, iw = z.img.width, ih = z.img.height; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const [u, v] = z.F.M(x + i / k, y + j / k), a = Math.min(iw - 1, Math.max(0, u | 0)), b = Math.min(ih - 1, Math.max(0, v | 0)), s = (b * iw + a) * 4, t = (j * W + i) * 4; o.data[t] = d[s]; o.data[t + 1] = d[s + 1]; o.data[t + 2] = d[s + 2]; o.data[t + 3] = 255; } q.putImageData(o, 0, 0); return c.toDataURL('image/jpeg', .8); }
async function accept(z) {
  if (z.back) return acceptBack(z);
  await watch(z.tid); const ex = isEx(z.I.x), gid = z.I.x.groupId || S.gid; let who = null;
  if (ex) { const e = roster(z.tid).find(([sid, c]) => z.F.id.s ? Q.stag(sid) === z.F.id.s : c.no === z.no); if (e) who = { sid: e[0], gid: e[1].gid || null, name: e[1].name, no: e[1].no }; }
  else if (z.F.id.s) { const pool = gid ? [gid] : G.mine().map(([id]) => id); for (const g of pool) { if (!G.students[g]) await G.loadStudents(g).catch(() => {}); const e = Object.keys(G.students[g] || {}).find(sid => Q.stag(sid) === z.F.id.s); if (e) { who = { sid: e, gid: g, name: G.students[g][e].name }; S.gid = g; break; } } }
  const H = { z, who, ans: { ...z.R.ans }, fix: z.R.doubt.slice(), ov: {}, unk: !!z.F.id.s && !who, miss: headMiss(z.g, z.F, z.I.L) };
  if (ex && !who) H.num = z.I.L.num ? crop(z, z.I.L.num[0].b[0][0] - 24, z.I.L.num[0].y - 2.4, 80, 21, 6) : crop(z, P.nx - 13, P.ny - 3, 62, P.row * 5 + 1.6, 6);
  if (who) { const p = Object.entries(S.ses).find(([, s]) => s.studentId === who.sid && s.paper); if (p) { const A = p[1].answers || {}, N = Q.pack(z.I.L, H.ans), J = JSON.stringify, df = z.I.sp.filter(q => q.k !== 'man' && J((A[q.id] || {}).v ?? (A[q.id] || {}).text) !== J((N[q.id] || {}).v ?? (N[q.id] || {}).text)).length; if (df > 3) H.dup = p[0]; } }   // boshqa varaq shu odam nomi bilan
  z.I.L.cells.forEach(c => { if (H.fix.includes(c.id)) H['c' + c.id] = crop(z, c.x, c.y - 2.4, P.num + c.b.length * P.px + 1, 4.8, 9); }); Object.entries(shots(z, z.I.L.man)).forEach(([k, v]) => H['c' + k] = v); z.img = null; z.g = null; z.F = { id: z.F.id };
  if (who && !H.fix.length && !H.dup) { await commit(H); return; }
  beep(420, .2); S.hold = H; panel();
}
const up = () => { const v = $('#qz-v'); if (v && innerWidth < 820) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
const paperSid = sid => Object.entries(S.ses).filter(([, s]) => s.studentId === sid);
async function commit(H) {
  const { tid, I } = H.z, x = I.x, K = await keysOf(tid), mine = paperSid(H.who.sid), prev = mine.find(([, s]) => s.paper), att = prev ? prev[1].attempt : mine.reduce((a, [, s]) => Math.max(a, +s.attempt || 0), 0) + 1, id = H.who.sid + '-' + att, answers = Q.pack(I.L, H.ans); const ov = { ...(prev && prev[1].review && prev[1].review.overrides || {}), ...H.ov };
  const ses = { name: H.who.name, status: 'done', attempt: att, startedAt: CI.serverNow(), finishedAt: CI.serverNow(), violations: 0, order: order(x), studentId: H.who.sid, gid: H.who.gid || null, paper: true, answers: Object.keys(answers).length ? answers : null, review: Object.keys(ov).length ? { overrides: ov, at: Date.now(), by: CI.myName() } : null };
  const res = grade(x, K, ses); await CI.db.ref().update({ ['sessions/' + tid + '/' + id]: ses, ['results/' + tid + '/' + id]: res });
  if (!prev) CI.log('test.paper', { targetName: H.who.name, testId: tid, note: x.title }); if (isEx(x) && I.man.length) X().keepImg(tid, H.who.sid, Object.fromEntries(I.man.filter(m => H['c' + m.id]).map(m => [m.id, H['c' + m.id]]))); S.ses[id] = ses; S.res[id] = res; if (S.last && S.last.tid === tid && I.L.back && !S.last.back && S.last.sid !== H.who.sid) CI.toast('⚠️ ' + Z('Orqa beti olinmadi: ', 'Нет оборота: ', 'Back side missing: ', '缺背面：') + esc(S.last.name), 'err', 5000); n2++; S.last = { tid, sid: H.who.sid, id, name: H.who.name, no: H.who.no, res, H, again: !!prev }; S.hold = null; up(); beep(880); setTimeout(() => beep(1175, .16), 110); if (navigator.vibrate) navigator.vibrate(60); side();
}
const secScore = (x, r) => { const o = {}; if (!x.paper) return null; Object.entries(x.questions).forEach(([id, q]) => { const a = o[q.sec] = o[q.sec] || [0, 0], v = r.verdicts[id]; a[1]++; a[0] += v === 'correct' ? 1 : typeof v === 'number' ? v : 0; }); return Object.entries(o).map(([s, [a, b]]) => `<span>${SEC()[s][1]}: <b>${Math.round(a / b * 100)}</b></span>`).join(''); };
const title = () => { const t = $('#qz-ti'); if (!t) return; const x = S.tid && S.tests[S.tid]; t.innerHTML = x ? `<b>${esc(x.title)}</b><p class="lead" style="margin:4px 0 0">${esc(isEx(x) ? x.paper.exam.code : gname(x.groupId || S.gid))} · <a href="../laoshi/#live/${S.tid}">${Z('to‘liq jadval', 'вся таблица', 'full results', '完整成绩表')} →</a></p>` : `<p class="lead" style="margin:0">${Z('Istalgan varaqni ko‘rsating, testni o‘zi topadi.', 'Покажите любой бланк, тест определится сам.', 'Show any sheet; the test is found automatically.', '出示任意答题卡，会自动识别测试。')}</p>`; t.innerHTML += phoneQr(S.tid); };
const phoneQr = tid => innerWidth < 820 ? '' : `<div class="qz-qr">${CI.qrSvg(CI.here() + (tid ? '#' + tid : ''), { size: 118 })}<p class="lead">${Z('Telefonda tekshirish uchun shu kodni skanerlang va laoshi hisobingiz bilan kiring.', 'Чтобы проверять телефоном, отсканируйте код и войдите под своим аккаунтом.', 'To check with your phone, scan this code and sign in with your teacher account.', '用手机批改：扫码后用教师账号登录。')}</p></div>`;
function side() {
  if (S.hold) return; const b = $('#qz-side'); if (!b) return; const x = S.tid && S.tests[S.tid]; if (!x) { b.hidden = true; return; } b.hidden = false;
  const st = roster(S.tid), res = {}; Object.entries(S.ses).forEach(([id, s]) => { if (S.res[id] && s.studentId && (!res[s.studentId] || s.paper)) res[s.studentId] = [id, S.res[id], s]; });
  const L = S.last, n = st.filter(([s]) => res[s]).length, man = info(S.tid).man;
  b.innerHTML = `${L ? `<div class="qz-big"><div class="sc">${L.res.score}<small style="font-size:18px;color:#7a857f">/${L.res.maxScore}</small></div><div><b>${esc(L.no ? Q.no5(L.no) + ' · ' + L.name : L.name)}</b><br><span class="muted">${L.res.correct} / ${L.res.total}${L.again ? ' · ' + Z('yangilandi', 'обновлено', 'updated', '已更新') : ''}</span></div>${window.LZ_CN ? LZ_CN.seal(L.res.percent) : ''}</div>${info(S.tid).L.back && !L.back ? `<div class="note">🔄 ${Z('Endi shu varaqning orqa betini ko‘rsating (yozma javoblar surati uchun).', 'Теперь покажите оборот этого бланка (для снимка письменных ответов).', 'Now show the back of this sheet (to capture the written answers).', '请出示这张答题卡的背面（用于拍摄书写答案）。')}</div>` : ''}${L.H.miss && L.H.miss.length ? `<div class="note">✏️ ${Z('Varaqda to‘ldirilmagan', 'Не заполнено на бланке', 'Not filled in', '未填涂')}: <b>${L.H.miss.join(', ')}</b></div>` : ''}${secScore(x, L.res) ? `<div class="qz-sec">${secScore(x, L.res)}</div>` : ''}${man.length ? `<button class="btn-ghost btn-sm" data-a="man">✍️ ${Z('Yozma javoblarni baholash', 'Оценить письменные ответы', 'Mark written answers', '批改书写题')}</button>` : ''}<hr style="border:0;border-top:1px solid #ece8dd;margin:14px 0">` : ''}
   <h2 style="font-size:17px">${Z('Tekshirildi', 'Проверено', 'Checked', '已批改')}: ${n}${st.length ? ' / ' + st.length : ''}</h2><div class="qz-ls">${st.map(([sid, s]) => `<div class="qz-s ${res[sid] ? '' : 'no'} ${L && L.sid === sid ? 'new' : ''}"><span>${esc(who5(s))}</span>${res[sid] ? `<b>${res[sid][1].score}</b>` : '—'}</div>`).join('') || `<p class="lead">${Z('Natijalar shu yerda chiqadi.', 'Результаты появятся здесь.', 'Results will appear here.', '成绩会显示在这里。')}</p>`}</div>`;
}
/* Shubhali katak, ismsiz varaq yoki yozma javoblar */
function panel() {
  const H = S.hold, b = $('#qz-side'); if (!H || !b) return; b.hidden = false; const { I } = H.z, x = I.x, gid = (H.who && H.who.gid) || x.groupId || S.gid, st = roster(H.z.tid), ex = isEx(x);
  const btn = c => Array.from({ length: c.b.length }, (_, j) => { const v = c.k === 'tf' ? j === 0 : j, a = H.ans[c.id], on = c.k === 'many' ? (a || []).includes(j) : a === v; return `<button class="qz-o ${on ? 'on' : ''}" data-fx="${c.id}" data-j="${j}">${lab((x.questions[c.id] || {}).dc, c.k === 'tf', j)}</button>`; }).join('');
  b.innerHTML = `${H.dup && !H.lock ? `<div class="note red"><b>${esc(who5(H.who))}</b><br>${Z('Shu raqam bilan boshqa varaq allaqachon tekshirilgan. Raqamni varaqdan tekshiring. Saqlasangiz, eski natija almashadi.', 'Под этим номером уже проверен другой бланк. Сверьте номер. При сохранении старый результат заменится.', 'A different sheet with this number has already been checked. Verify the number. Saving replaces the old result.', '此序号已批改过另一张答题卡。请核对序号，保存将覆盖原成绩。')}</div>` : ''}${H.num ? `<div class="note">${Z('考生序号 o‘qilmadi yoki ro‘yxatda yo‘q. O‘quvchini tanlang.', '考生序号 не прочитан или его нет в списке. Выберите ученика.', 'The 考生序号 could not be read or is not on the list. Choose the student.', '考生序号无法识别或不在名单中，请选择学生。')}</div><img class="qz-crop" src="${H.num}" alt="">` : ''}${H.back && !H.lock ? `<div class="note">🔄 ${Z('Orqa bet kimniki? O‘quvchini tanlang.', 'Чей это оборот? Выберите ученика.', 'Whose back side is this? Choose the student.', '这是谁的背面？请选择学生。')}</div><img class="qz-crop" src="${Object.values(H.imgs)[0]}" alt="">` : ''}${H.unk ? `<div class="note red">${Z('Varaqdagi o‘quvchi guruhda topilmadi. Ismini tanlang.', 'Ученик с бланка не найден в группе. Выберите имя.', 'The student on this sheet is not in the group. Choose a name.', '班级中找不到此答题卡的学生，请选择姓名。')}</div>` : ''}
   ${ex || x.groupId || H.who ? '' : `<label>${Z('Guruh', 'Группа', 'Group', '班级')}</label><select id="qz-sg"><option value="">—</option>${G.mine().map(([id, g]) => `<option value="${id}" ${gid === id ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`}
   ${H.lock ? `<h2>${esc(H.who.name)}</h2>` : `<label>${Z('O‘quvchi', 'Ученик', 'Student', '学生')}</label><select id="qz-sn"><option value="">${Z('Tanlang', 'Выберите', 'Choose', '请选择')}</option>${st.map(([sid, s]) => `<option value="${sid}" ${H.who && H.who.sid === sid ? 'selected' : ''}>${esc(who5(s))}${paperSid(sid).length ? ' ✓' : ''}</option>`).join('')}</select>`}
   ${H.fix.length && !H.lock ? `<h2 style="font-size:17px;margin-top:14px">⚠️ ${Z("Aniq ko'rinmagan javoblar", 'Неясные ответы', 'Unclear answers', '不清楚的答案')} (${H.fix.length})</h2>${I.L.cells.filter(c => H.fix.includes(c.id)).map(c => `<div class="qz-fix">${H['c' + c.id] ? `<img class="qz-crop" src="${H['c' + c.id]}" alt="">` : ''}<div class="f"><b>${c.n}${c.q ? ' (' + (c.g + 1) + ')' : ''}.</b>${btn(c)}<button class="qz-o ${H.ans[c.id] == null ? 'on' : ''}" data-fx="${c.id}" data-j="-1">${Z('bo‘sh', 'пусто', 'blank', '空')}</button></div></div>`).join('')}` : ''}
   ${H.lock ? I.man.map(m => { const v = H.ov['' + m.id]; return `<div class="qz-fix">${H['c' + m.id] ? [H['c' + m.id]].flat().map(u => `<div class="qz-w"><img src="${u}" alt=""></div>`).join('') : ''}<div class="f"><b>${m.n}.</b>${[['correct', '✓'], [.75, '¾'], [.5, '½'], [.25, '¼'], ['incorrect', '✗']].map(([k, l]) => `<button class="qz-o ${k === 'incorrect' ? 'bad' : ''} ${v === k ? 'on' : ''}" data-mn="${m.id}" data-v="${k}">${l}</button>`).join('')}</div></div>`; }).join('') : ''}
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
  if (d.a === 'home') return home(); if (d.a === 'new') return newSheet(); if (d.a === 'newex') return newSheet(true); if (d.a === 'toex') return editKey(d.t, true); if (d.a === 'key') return editKey(d.t); if (d.a === 'hub') return X().hub(d.t); if (d.pn) { S.pn = d.pn === '1'; return printView(S.tid); } if (d.a === 'print') return printView(d.t); if (d.a === 'scan') return scan(d.t); if (d.a === 'doprint') return doPrint();
  if (d.a === 'save') { b.disabled = true; await save(); b.disabled = false; return; }
  if (S.view === 'edit' && await editClick(d, b)) return; if (d.x && await X().click(d, b)) return;
  if (d.fx) { const c = H.z.I.L.cells.find(q => q.id === d.fx), j = +d.j; if (j < 0) delete H.ans[c.id]; else if (c.k === 'many') { const s = new Set(H.ans[c.id] || []); s.has(j) ? s.delete(j) : s.add(j); if (s.size) H.ans[c.id] = [...s].sort((a, q) => a - q); else delete H.ans[c.id]; } else H.ans[c.id] = c.k === 'tf' ? j === 0 : j; return panel(); }
  if (d.mn) { H.ov[d.mn] = +d.v ? +d.v : d.v; return panel(); }
  if (d.a === 'ok' && H.back && H.who) { b.disabled = true; return saveBack(H).catch(fail); }
  if (d.a === 'ok') { if (!H.who) return CI.toast(Z('O‘quvchini tanlang.', 'Выберите ученика.', 'Choose the student.', '请选择学生。'), 'err'); b.disabled = true; try { await commit(H); title(); } catch (e) { fail(e); b.disabled = false; } return; }
  if (d.a === 'skip') { S.hold = null; up(); if (!H.lock && cam) cam.lastTag = null; return side(); }
  if (d.a === 'man') { S.hold = { ...S.last.H, lock: true, num: null, dup: null, ov: { ...((S.ses[S.last.id] || {}).review || {}).overrides || {} } }; return panel(); }
  if (d.a === 'torch') { cam.torch = !cam.torch; cam.stream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: cam.torch }] }).catch(() => {}); }
});
app.addEventListener('change', async ev => {
  const t = ev.target, d = t.dataset; if (t.id === 'sc-f') return; if (t.type === 'file') { const f = [...t.files]; t.value = ''; return files(f); }
  if (d.ri != null) { keep(); const r = S.E.rows[+d.ri], k = d.rk; if (k === 'c') { r.c = Math.max(1, Math.min(100, +t.value || 1)); r.k.length = Math.min(r.k.length, r.c); } else { if (k === 't' && (optN(r.t) !== optN(t.value) || isTf(r.t) !== isTf(t.value) || isMany(r.t) !== isMany(t.value) || isOrd(r.t) !== isOrd(t.value))) r.k = []; r[k] = t.value; } return edit(); }
  if (d.xg) { const g = S.E.exam.gids; t.checked ? g.push(d.xg) : g.splice(g.indexOf(d.xg), 1); return; }
  if (t.id === 'qz-pg') { S.pg = t.value; return printView(S.tid); } if (t.id === 'qz-all') return app.querySelectorAll('[data-st]').forEach(c => c.checked = t.checked);
  if (t.id === 'qz-sg') { S.gid = t.value; if (S.gid && !G.students[S.gid]) await G.loadStudents(S.gid).catch(fail); return panel(); }
  if (t.id === 'qz-sn') { const H = S.hold, e = roster(H.z.tid).find(([sid]) => sid === t.value), was = H.dup; H.who = e ? { sid: e[0], gid: isEx(H.z.I.x) ? e[1].gid || null : H.z.I.x.groupId || S.gid, name: e[1].name, no: e[1].no } : null; H.dup = e && paperSid(e[0]).some(([, s]) => s.paper); if (was || H.dup) panel(); }
});
app.addEventListener('input', ev => { if (ev.target.id === 'qz-q') { S.q = ev.target.value; const p = ev.target.selectionStart; home(); const i = $('#qz-q'); i.focus(); i.setSelectionRange(p, p); } });
addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (!document.hidden && S.view === 'scan' && cam && cam.stream && cam.stream.getVideoTracks()[0].readyState === 'ended') scan(S.tid); });

window.QZ = { gradeAll: regrade, stopCam: stop, S, Z, $, app, SEC, top, fail, info, order, gname, isEx, roster, who5, keysOf, grade, watch, stop, svgs, home, scan, printView, editKey, manOf: tid => info(tid).man };

/* ================================================================ BOSHLASH */
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && i.closest('.qz-w')) { const w = i.naturalWidth, r = i.naturalHeight / w; i.classList.toggle('t', w > 500 && r > .13); i.classList.toggle('s', w <= 500 && r > .3); } }, true);   // insho kataklari to'liq, qatorlar past bo'yli, kichik kataklar (排列, bitta ieroglif) o'rtacha
let refs = [];
CI.initFirebase();
CI.requireTeacher(app, () => {
  refs.forEach(r => r.off()); const ref = CI.db.ref('tests').orderByChild('ownerUid').equalTo(CI.me()); refs = [ref]; let go = (location.hash.match(/^#([\w-]{4,})$/) || [])[1], ed = 0, exam = 0; if (go === 'exam') { exam = 1; go = null; } else if (/^k-/.test(go || '')) { ed = 1; go = go.slice(2); }
  G.listen(() => { if (S.view === 'home') home(); });
  ref.on('value', s => { S.tests = { ...s.val() || {} }; S.loaded = true; if (go && S.tests[go]) { const t = go; go = null; if (ed && S.tests[t].paper) return editKey(t); return /Mobi|Android/i.test(navigator.userAgent) ? scan(t) : printView(t); } go = null; if (exam) { exam = 0; if (!list().some(([, x]) => isEx(x))) return newSheet(true); } if (S.view === 'home') home(); }, fail); home();
}, { onLogout: () => { stop(); unwatch(); refs.forEach(r => r.off()); refs = []; } });
document.addEventListener('ci:lang', () => { if (!CI.user || !CI.profile) return; if (S.view === 'home') home(); else if (S.view === 'print') printView(S.tid); });
})();
