/* ✂️ Yarim varaq (1 qog'ozda 2 ta yoki bitta o'quvchiga 2 ta test), kutubxona testlari va varaqni Telegramga yuborish */
(function () {
'use strict';
const CI = window.CI, esc = CI.esc, C = window.QZ, Q = window.QSheet, { P, HF } = Q, { S, Z, $, app, fail } = C;
const FN = 'https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/varaq-send', INBOX = FN.replace('varaq-send', 'tg-inbox');

/* ---------- chizish: yarim varaq o'z koordinatasida (210×148.5) ---------- */
function half(I, st) {
  const { x, H: L, t } = I, c = C.color(x), T = C.T, F = 'font-family="Noto Serif SC,Songti SC,SimSun,serif"', B = 'font-weight="700"', M = 'text-anchor="middle"', o = [], a = s => o.push(s), box = C.boxer(c), cut = (s, n) => { s = String(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  HF.mk.forEach(([u, v]) => a(`<rect x="${u - HF.m / 2}" y="${v - HF.m / 2}" width="${HF.m}" height="${HF.m}" fill="#000"/>`));
  a(T(18, 12.2, 4.4, '答题卡', `${F} ${B} fill="${c}"`)); a(T(34, 12, 3.2, cut(x.title, 38), B));
  Q.bits(t, st ? Q.stag(st.sid) : 0).forEach((b, i) => { if (b) { const [u, v] = Q.bitPos(i, 2); a(`<rect x="${u - P.bit / 2 - .02}" y="${v - P.bit / 2 - .02}" width="${P.bit + .04}" height="${P.bit + .04}" fill="#000"/>`); } });
  a(`<path d="M18 17.5h100v9h-100zM121 17.5h65v9h-65zM32 17.5v9M135 17.5v9" fill="none" stroke="${c}" stroke-width=".3"/>`); a(T(25, 23.3, 3.3, '姓名', `${M} ${F}`)); a(T(128, 23.3, 3.3, '班级', `${M} ${F}`));
  if (st) a(T(34.5, 23.6, st.name.length > 34 ? 3.2 : 4.4, st.name.slice(0, 48), B)); const gr = C.gname(S.pg || x.groupId); if (gr) a(T(137, 23.2, gr.length > 20 ? 2.4 : 3.2, gr.slice(0, 32)));
  a(`<rect x="18" y="28.7" width="4.2" height="2.4" fill="#000"/>`); a(T(24, 30.8, 2.7, Z('Katakni 2B qalam bilan shunday to‘liq bo‘yang. Qora kvadratlarga yozmang.', 'Полностью закрашивайте ячейку карандашом 2B. Не пишите на чёрных квадратах.', 'Fill the whole box with a 2B pencil. Do not write on the black squares.', '请用 2B 铅笔这样涂满方框，勿在黑色方块上书写。'), 'fill="#333"')); a(T(186, 30.8, 2.3, t.toString(36).toUpperCase() + (st ? ' · ' + Q.stag(st.sid).toString(36).toUpperCase() : ''), 'text-anchor="end" fill="#777"'));
  L.bars.forEach(b => { a(`<rect x="18" y="${b.y}" width="168" height="4.8" fill="${c}" opacity=".22"/>`); a(T(102, b.y + 3.6, 3.2, C.SEC()[b.sec][0], `${M} ${F}`)); }); L.rows.forEach(y => a(`<rect x="${HF.track - 1.7}" y="${y - .85}" width="3.4" height="1.7" fill="#000"/>`));
  L.cells.forEach(k => { if (!k.g) a(T(k.x + P.num - 1.2, k.y + 1.05, 3, k.n + '.', `text-anchor="end" ${B} fill="#111"`)); k.b.forEach(([u, v], j) => a(box(u, v, k.k === 'tf' ? x.questions[k.id].dc ? '对错'[j] : j ? '×' : '√' : Q.LET[j]))); });
  L.man.forEach(m => { a(T(m.x + 6.6, m.y + 5.6, 3, m.n + '.', `text-anchor="end" ${B} fill="#111"`)); a(m.abc ? `<path d="M${m.x + 8} ${m.y + 6}h5M${m.x + 15} ${m.y + 6}h5M${m.x + 22} ${m.y + 6}h5" stroke="${c}" stroke-width=".25"/>` : m.box ? `<rect x="${m.x + 8}" y="${m.y + .6}" width="12.5" height="14.5" fill="none" stroke="${c}" stroke-width=".25"/>` : `<path d="M${m.x + 8} ${m.y + 6.5}H186" stroke="${c}" stroke-width=".25"/>`); });
  return o.join('');
}
const CUT = '<path d="M4 148.5h202" stroke="#999" stroke-width=".25" stroke-dasharray="2 1.6"/>', page = (a, b, cut) => `<svg class="qs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" font-family="Inter,Arial,sans-serif" fill="#111">${a ? `<g>${a}</g>` : ''}${b ? `<g transform="translate(0 148.5)">${b}</g>` : ''}${cut ? CUT : ''}</svg>`;
/* O'quvchilar ro'yxati (null — ismsiz) → A4 betlar */
function pages(tid, L, t2) { const I = C.info(tid); if (t2) { const J = C.info(t2); return L.map(s => page(half(I, s), half(J, s))); } const o = []; for (let i = 0; i < L.length; i += 2) o.push(page(half(I, L[i]), i + 1 < L.length ? half(I, L[i + 1]) : '', true)); return o; }

/* ---------- chop etish oynasi ---------- */
const fits = tid => !!C.info(tid).H, on = tid => S.sz !== 'f' && fits(tid);
/* Ikkinchi testga nomzodlar: yarim varaqqa sig'adigan, shu guruhniki yoki guruhsiz */
const mates = tid => { const g = S.tests[tid].groupId || S.pg || ''; return C.list().filter(([id, x]) => id !== tid && !C.isEx(x) && (!x.groupId || !g || x.groupId === g) && C.info(id).auto && fits(id)); };
function bar(tid) {
  if (!fits(tid)) return ''; const h = on(tid), M = h ? mates(tid) : []; if (S.t2 && !M.some(([id]) => id === S.t2)) S.t2 = '';
  return `<label>${Z('Varaq hajmi', 'Размер бланка', 'Sheet size', '答题卡大小')}</label><div class="qz-lv" id="yr-sz"><button data-a="yr-sz" data-v="h" class="${h ? 'on' : ''}">½ · ${Z('1 qog‘ozda 2 ta', '2 на одном листе', '2 per page', '一页两份')}</button><button data-a="yr-sz" data-v="f" class="${h ? '' : 'on'}">A4</button></div>
   ${h ? `<label for="yr-t2">${Z('Shu qog‘ozga ikkinchi test', 'Второй тест на том же листе', 'Second test on the same page', '同一页的第二份测试')}</label><select id="yr-t2"><option value="">${Z('Yo‘q, qog‘oz ikki o‘quvchiga bo‘linadi', 'Нет, лист делится на двух учеников', 'None, the page is split between two students', '无，一页裁给两名学生')}</option>${M.map(([id, x]) => `<option value="${esc(id)}" ${S.t2 === id ? 'selected' : ''}>${esc(x.title)}</option>`).join('')}</select><p class="lead">${S.t2 ? Z('Bitta o‘quvchiga ikkala test bitta qog‘ozda chiqadi, kesish shart emas. Kamera ikkalasini o‘qiydi va har birini o‘z jadvaliga yozadi.', 'Оба теста ученика на одном листе, резать не нужно. Камера прочитает оба и запишет каждый в свою таблицу.', 'Both tests for one student are on one page, no cutting. The camera reads both and saves each to its own table.', '同一名学生的两份测试印在一页上，无需裁开。摄像头会分别识别并记入各自的成绩表。') : Z('Chop etgach, o‘rtadagi chiziqdan kesing.', 'После печати разрежьте по линии посередине.', 'After printing, cut along the middle line.', '打印后沿中线裁开。')}</p>` : ''}`;
}
const preview = (tid, st) => S.t2 ? page(half(C.info(tid), st[0]), half(C.info(S.t2), st[0])) : page(half(C.info(tid), st[0]), half(C.info(tid), st[1] || null), true);

/* ---------- 📤 Telegramga ---------- */
const sendBar = tid => { const adm = CI.isAdmin(), x = S.tests[tid], g = C.isEx(x) ? '' : S.pg, b = (v, t) => `<button class="btn-ghost" data-a="yr-send" data-v="${v}">${t}</button>`; return `<div class="qz-row" id="yr-snd"><b>📤 Telegram:</b>${b('me', adm ? Z('O‘zimga', 'Себе', 'To me', '发给我') : Z('O‘zimga', 'Себе', 'To me', '发给我'))}${adm ? '' : b('admin', Z('Adminga', 'Админу', 'To the admin', '发给管理员'))}${g ? b('group', Z('Guruh chatiga', 'В чат группы', 'To the group chat', '发到班级群')) : ''}</div>`; };
const WHY = { unlinked: () => Z('Bu manzil botga ulanmagan.', 'Этот получатель не подключён к боту.', 'This recipient is not linked to the bot.', '该收件方未绑定机器人。'), quiet: () => Z('Guruhda hozir jim vaqt. «Ovozsiz» yoki «Rejalashtirish»ni tanlang.', 'В группе сейчас тихие часы. Выберите «Без звука» или «Запланировать».', 'The group is in quiet hours. Choose “Silently” or “Schedule”.', '班级群现为免打扰时段，请选择“静音发送”或“定时发送”。'), no_access: () => Z('Bu guruhga yuborishga ruxsat yo‘q.', 'Нет доступа к этой группе.', 'You cannot send to this group.', '您没有该班级群的权限。'), big: () => Z('Fayl juda katta. Kamroq o‘quvchi tanlang.', 'Файл слишком большой. Выберите меньше учеников.', 'The file is too large. Choose fewer students.', '文件过大，请减少学生人数。'), fast: () => Z('Ko‘p yuborildi. 10 daqiqadan keyin urinib ko‘ring.', 'Слишком часто. Повторите через 10 минут.', 'Too many sends. Try again in 10 minutes.', '发送过于频繁，请 10 分钟后再试。') };
async function pdf(L, tick) { const { PDFDocument } = await QM.PDFL(), d = await PDFDocument.create(), A = [595.276, 841.89]; for (let i = 0; i < L.length; i++) { tick(i + 1); const p = d.addPage(A); p.drawImage(await d.embedPng(await QM.png(L[i])), { x: 0, y: 0, width: A[0], height: A[1] }); } return d.save(); }
/* Vaqtlar Toshkent bo'yicha (UTC+5) */
const loc = ms => new Date(ms + 5 * 3600e3).toISOString().slice(0, 16), unloc = v => v ? Date.parse(v + ':00+05:00') : NaN, night = () => { const h = new Date(Date.now() + 5 * 3600e3).getUTCHours(); return h >= 22 || h < 7; };
const morning = () => { let d = Math.floor((Date.now() + 5 * 3600e3) / 864e5) * 864e5 + 8 * 3600e3 - 5 * 3600e3; if (d < Date.now() + 600e3) d += 864e5; return d; };
const OFF = () => Z('Bu yuborish usuli serverda hali yoqilmagan.', 'Этот способ отправки ещё не включён на сервере.', 'This way of sending is not switched on yet.', '服务器尚未开通此发送方式。');
const why = r => { const f = { ...WHY, time: () => Z('Vaqt noto‘g‘ri: o‘tib ketgan yoki 60 kundan uzoq.', 'Неверное время: прошло или дальше 60 дней.', 'Wrong time: in the past or more than 60 days ahead.', '时间有误：已过或超过 60 天。'), many: () => Z('Rejalashtirilgan xabarlar ko‘p (20 ta). Avval birini bekor qiling.', 'Слишком много запланированных (20). Сначала отмените одно.', 'Too many scheduled messages (20). Cancel one first.', '计划消息过多（20 条），请先取消一条。') }[r]; return Error((f || (() => Z('Yuborilmadi. Qayta urinib ko‘ring.', 'Не отправлено. Попробуйте снова.', 'Not sent. Try again.', '发送失败，请重试。')))()); };
/* varaq-send: javob yoki null (serverda hali yo'q) */
async function post(body) { const o = body instanceof FormData ? { body } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, r = await fetch(FN, { method: 'POST', signal: AbortSignal.timeout(150000), ...o }).catch(e => { if (e.name === 'TimeoutError') throw e; return null; }); if (!r || r.status === 404) return null; const j = await r.json().catch(() => ({})); if (!j.ok) throw why(j.reason); return j; }
/* Uch tanlov: hozir, ovozsiz, rejalashtirish → {mode, at} yoki null */
function when(html, o = {}) {
  const q = o.quiet, opt = (v, ic, t, h) => `<label class="yr-w"><input type="radio" name="yr-m" value="${v}" ${v === (q ? 'at' : 'now') ? 'checked' : ''}><span><b>${ic} ${t}</b><small>${h}</small></span></label>`;
  return new Promise(done => {
    let ok = false; const w = CI.modal({ title: '📤 ' + Z('Yuborish', 'Отправка', 'Send', '发送'), sticky: true, html: `<div class="qz notr"><div style="white-space:pre-line">${html}</div>${q ? `<div class="note">🌙 ${Z('Hozir jim vaqt. Qanday yuboramiz?', 'Сейчас тихие часы. Как отправить?', 'It is quiet hours now. How should it be sent?', '现在是免打扰时段，请选择发送方式。')}</div>` : ''}
      ${o.lock ? '' : opt('now', '🔔', Z('Hozir', 'Сейчас', 'Now', '立即发送'), Z('Odatdagidek, ovozi bilan', 'Как обычно, со звуком', 'As usual, with a sound', '正常发送，有提示音'))}${opt('silent', '🔕', Z('Ovozsiz', 'Без звука', 'Silently', '静音发送'), Z('Hozir boradi, telefon jiringlamaydi', 'Придёт сейчас, телефон не зазвонит', 'Arrives now, the phone stays silent', '立即送达，手机不响铃'))}${opt('at', '⏰', Z('Rejalashtirish', 'Запланировать', 'Schedule', '定时发送'), Z('Belgilangan vaqtda bot o‘zi yuboradi', 'Бот отправит сам в указанное время', 'The bot sends it at the chosen time', '机器人在指定时间自动发送'))}
      <input type="datetime-local" id="yr-at" value="${loc(q ? morning() : Math.ceil((Date.now() + 3600e3) / 300e3) * 300e3)}" ${q ? '' : 'hidden'}><div id="yr-pl"></div></div>`, onClose: () => { if (!ok) done(null); }, actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost', fn: () => done(null) }, { label: '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送'), cls: 'btn-brand', keep: true, fn: close => { const mode = w.el.querySelector('[name=yr-m]:checked').value, t = unloc(w.el.querySelector('#yr-at').value); if (mode === 'at' && !(t > Date.now() + 60e3)) { CI.toast(why('time').message, 'err'); return false; } ok = true; close(); done({ mode, at: mode === 'at' ? new Date(t).toISOString() : '' }); return false; } }] });
    const ba = w.el.querySelector('.btn-brand'), up = () => { const v = w.el.querySelector('[name=yr-m]:checked').value; w.el.querySelector('#yr-at').hidden = v !== 'at'; ba.textContent = v === 'at' ? '⏰ ' + Z('Rejalashtirish', 'Запланировать', 'Schedule', '定时发送') : '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送'); }; w.el.addEventListener('change', up); up(); plan(w.el.querySelector('#yr-pl'));
  });
}
/* Kutayotgan rejalar, bekor qilish */
async function plan(box) {
  try { const j = await post({ op: 'list', pin: await CI.sbSession() }), L = (j && j.items) || []; if (!L.length || !box.isConnected) { box.innerHTML = ''; return; } const T = { me: Z('o‘zimga', 'себе', 'to me', '发给我'), admin: Z('adminga', 'админу', 'to the admin', '发给管理员'), group: Z('guruhga', 'в группу', 'to the group', '发到班级群') };
    box.innerHTML = `<p class="lead" style="margin:14px 0 4px"><b>${Z('Rejalashtirilgan', 'Запланировано', 'Scheduled', '已计划')}</b></p>${L.map(x => `<div class="yr-p"><span>${x.status === 'failed' ? '⚠️' : x.silent ? '🔕' : '⏰'} <b>${loc(Date.parse(x.at)).replace('T', ' ')}</b> ${esc(x.title)}${x.to ? ' · ' + T[x.to] : ''}${x.status === 'failed' ? ' · ' + Z('yuborilmadi', 'не отправлено', 'not sent', '未发送') : ''}</span><button class="btn-ghost btn-sm" data-pc="${x.id}">${Z('Bekor qilish', 'Отменить', 'Cancel', '取消')}</button></div>`).join('')}`;
    box.onclick = async e => { const b = e.target.closest('[data-pc]'); if (!b) return; b.disabled = true; try { await post({ op: 'cancel', id: +b.dataset.pc, pin: await CI.sbSession() }); } catch (er) { fail(er); } plan(box); };
  } catch (e) { box.innerHTML = ''; }
}
const done = (m, n) => CI.toast(m.mode === 'at' ? '⏰ ' + loc(Date.parse(m.at)).replace('T', ' ') + ' ' + Z('da yuboriladi', '— будет отправлено', '— scheduled', ' 将发送') : '📤 ' + (n || Z('Yuborildi', 'Отправлено', 'Sent', '已发送')), 'ok', 5000);
/* Imtihon xabarlari (exam.js): items → yuborilganlar soni; null — reja */
async function exam(items, m, name, tick) {
  const pin = await CI.sbSession(); if (m.mode === 'at') { if (!await post({ op: 'exam', pin, items, mode: 'at', at: m.at, title: name })) throw Error(OFF()); return null; }
  let n = 0; for (let i = 0; i < items.length; i += 25) { const p = items.slice(i, i + 25); let j = await post({ op: 'exam', pin, items: p, mode: m.mode }); if (!j) { if (m.mode !== 'now' || night()) throw Error(OFF()); const r = await fetch(INBOX, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin, op: 'exam', items: p.map(x => ({ sid: x.sid, t: Object.fromEntries(Object.entries(x.t).map(([l, t]) => [l, x.u ? t + '\n\n' + x.b[l] + ': ' + x.u : t])) })) }), signal: AbortSignal.timeout(90000) }); j = await r.json(); if (!j.ok) throw why(j.reason); } n += j.sent.length; tick(n); } return n;
}
async function send(to, b) {
  const tid = S.tid, x = S.tests[tid], gid = S.pg, h = !C.isEx(x) && on(tid), t2 = h ? S.t2 : '', nm = x.title + (t2 ? ' + ' + S.tests[t2].title : '');
  let L; if (to === 'group') L = h ? pages(tid, t2 ? [null] : [null, null], t2) : C.svgs(C.info(tid), null); else { const o = C.picked(); if (!o.length) return CI.toast(Z('Kamida bitta varaq tanlang.', 'Выберите хотя бы один бланк.', 'Choose at least one sheet.', '请至少选择一份。'), 'err'); if (o.length > 60) return CI.toast(WHY.big(), 'err'); L = h ? pages(tid, o, t2) : o.flatMap(s => C.svgs(C.info(tid), s)); }
  const m = to === 'me' ? { mode: 'now', at: '' } : await when(to === 'group' ? Z('Guruh chatiga ismsiz javob varag‘i (PDF): ', 'В чат группы, бланк без имени (PDF): ', 'To the group chat, a blank answer sheet (PDF): ', '发到班级群，空白答题卡（PDF）：') + '<b>' + esc(C.gname(gid)) + '</b>' : Z('Adminga javob varag‘i (PDF)', 'Админу, бланк ответов (PDF)', 'To the admin, the answer sheet (PDF)', '发给管理员，答题卡（PDF）') + ': <b>' + esc(nm) + '</b>', { quiet: to === 'group' && night(), lock: to === 'group' && night() && !CI.isAdmin() }); if (!m) return;
  const was = b.innerHTML, all = [...app.querySelectorAll('#yr-snd button')]; all.forEach(q => q.disabled = true); try {
    const u = await pdf(L, i => { b.textContent = `⏳ ${i} / ${L.length}`; }), f = new FormData(); b.textContent = '⏳'; f.set('pin', await CI.sbSession()); f.set('to', to); f.set('mode', m.mode); f.set('at', m.at); f.set('title', nm.slice(0, 160)); const link = CI.here().replace(/^https?:\/\/[^/]+/, 'https://darsliklar.github.io') + '#' + tid; f.set('link', link); f.set('btn', '📷 ' + Z('Tekshirish', 'Проверить', 'Check', '批改')); if (to === 'group') f.set('gid', gid); f.set('caption', `📝 ${nm}\n${Z('Javob varag‘i. A4, 100% masshtabda chop eting.', 'Бланк ответов. Печатайте на A4, масштаб 100%.', 'Answer sheet. Print on A4 at 100% scale.', '答题卡，请用 A4 纸按 100% 比例打印。')}${L.length > 1 ? ` · ${L.length} ${Z('bet', 'стр.', 'pages', '页')}` : ''}`.slice(0, 400)); f.set('file', new Blob([u], { type: 'application/pdf' }), (nm.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 44) || 'varaq') + '_javob_varagi.pdf');
    /* varaq-send serverda bo'lmasa: o'ziga — ishlab turgan zip yo'li (tg-inbox), boshqa manzillar kutadi */
    if (!await post(f)) { if (to !== 'me') throw Error(OFF() + ' ' + Z('«O‘zimga» yuborib, o‘zingiz uzating.', 'Отправьте «Себе» и перешлите.', 'Send it to yourself and forward it.', '请先发给自己再转发。')); const n = f.get('file').name, g = new FormData(); g.set('pin', f.get('pin')); g.set('caption', f.get('caption').slice(0, 200) + '\n📷 ' + Z('Tekshirish', 'Проверить', 'Check', '批改') + ': ' + link); g.set('file', window.QN.zip([{ name: n, data: u }]), n.replace(/\.pdf$/, '').slice(0, 60) + '.zip'); const r = await fetch(INBOX, { method: 'POST', body: g, signal: AbortSignal.timeout(120000) }), j = await r.json().catch(() => ({})); if (!j.ok) throw why(j.reason); }
    CI.log('test.sheet', { targetName: x.title, testId: tid, note: to }); done(m);
  } catch (e) { fail(e); } finally { all.forEach(q => { q.disabled = false; }); b.innerHTML = was; }
}

/* ---------- kutubxona ---------- */
const lvl = x => { const m = String(x.title).match(/hsk\s*-?\s*([1-6])/i); return m ? +m[1] : 0; }, les = x => { const s = String(x.title), m = s.match(/\/\s*(\d+)/) || s.match(/(\d+)\s*[-–]?\s*(?:dars|урок|lesson|课)/i); return m ? +m[1] : 999; };
let LB = null; async function lib() { if (LB) return LB; const s = await CI.db.ref('tests').orderByChild('shared').equalTo(true).once('value'); return LB = s.val() || {}; }
/* Birovning kutubxona testi: natija yozilishi uchun avval o'z nusxangiz ochiladi */
async function own(id) {
  const x = LB[id], g = async p => { try { return (await CI.db.ref(p + id).once('value')).val(); } catch (e) { return null; } }, K = await g('testKeys/') || await g('libKeys/'); if (!K || !K.answers) throw Error(Z('Bu testning javoblar kaliti sizga ochiq emas.', 'Ключ этого теста вам недоступен.', 'You do not have access to this test’s answer key.', '您没有该测试的答案权限。'));
  const had = Object.entries(S.tests).find(([, t]) => t.sourceId === id && t.ownerUid === CI.me() && JSON.stringify(t.questions) === JSON.stringify(x.questions)); if (had) return had[0];
  const c = JSON.parse(JSON.stringify(x)), nid = CI.rid(10); ['shared', 'updatedBy', 'pub'].forEach(k => delete c[k]); if (c.paper) delete c.paper.exam; Object.assign(c, { ownerUid: CI.me(), ownerName: CI.myName(), createdAt: Date.now(), updatedAt: Date.now(), status: 'draft', sourceId: id, groupId: null });
  await CI.db.ref().update({ ['tests/' + nid]: c, ['testKeys/' + nid]: { answers: K.answers, pin: String(1e5 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e5) } }); CI.log('test.copy', { targetName: x.title, testId: nid }); S.tests[nid] = c; return nid;
}
/* Bosh ro'yxat uchun: {rows:[[id,x,mine]], chips} */
function rows(q) {
  const src = S.src === 'lib' && LB ? Object.entries(LB).map(([id, x]) => [id, S.tests[id] || x, !!S.tests[id] && S.tests[id].ownerUid === CI.me()]) : C.list().map(([id, x]) => [id, x, true]), has = src.filter(([, x]) => !q || x.title.toLowerCase().includes(q)), lv = [...new Set(has.map(r => lvl(r[1])))].sort((a, b) => (a || 9) - (b || 9)); if (S.hl != null && !lv.includes(S.hl)) S.hl = null;
  let R = S.hl == null ? has : has.filter(r => lvl(r[1]) === S.hl); if (S.src === 'lib' || S.hl) R = [...R].sort((a, b) => lvl(a[1]) - lvl(b[1]) || les(a[1]) - les(b[1]) || String(a[1].title).localeCompare(b[1].title)); return { R, lv };
}
const chips = lv => `<div class="qz-lv" id="yr-src"><button data-a="yr-src" data-v="me" class="${S.src === 'lib' ? '' : 'on'}">${Z('Mening testlarim', 'Мои тесты', 'My tests', '我的测试')}</button><button data-a="yr-src" data-v="lib" class="${S.src === 'lib' ? 'on' : ''}">🏫 ${Z('Kutubxona', 'Библиотека', 'Library', '题库')}</button></div>${lv.length > 1 ? `<div class="qz-lv yr-l" id="yr-lv"><button data-a="yr-lv" data-v="" class="${S.hl == null ? 'on' : ''}">${Z('Hammasi', 'Все', 'All', '全部')}</button>${lv.map(l => `<button data-a="yr-lv" data-v="${l}" class="${S.hl === l ? 'on' : ''}">${l ? 'HSK ' + l : Z('Boshqa', 'Другие', 'Other', '其他')}</button>`).join('')}</div>` : ''}`;

async function click(d, b) {
  try {
    if (d.a === 'yr-sz') { S.sz = d.v; return C.printView(S.tid); } if (d.a === 'yr-send') return await send(d.v, b);
    if (d.a === 'yr-lv') { S.hl = d.v === '' ? null : +d.v; S.lim = 80; return C.home(); } if (d.a === 'yr-more') { S.lim = (S.lim || 80) + 80; return C.home(); }
    if (d.a === 'yr-src') { if (d.v === 'lib') { b.disabled = true; await lib(); } S.src = d.v; S.lim = 80; if (S.view === 'home') C.home(); return; }
    if (d.a === 'yr-own') { b.disabled = true; const id = await own(d.t); return C.printView(id); }
  } catch (e) { fail(e); } finally { if (b.isConnected && !d.a.startsWith('yr-send')) b.disabled = false; }
}
app.addEventListener('change', ev => { if (ev.target.id !== 'yr-t2') return; ev.stopImmediatePropagation(); S.t2 = ev.target.value; C.printView(S.tid); }, true);
window.QY = { when, exam, done, night, plan, half, page, pages, bar, on, fits, preview, sendBar, rows, chips, click, lvl, les, reset: () => { LB = null; S.src = 'me'; S.hl = null; S.t2 = ''; } };
})();
