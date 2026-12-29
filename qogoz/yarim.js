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
const WHY = { unlinked: () => Z('Bu manzil botga ulanmagan.', 'Этот получатель не подключён к боту.', 'This recipient is not linked to the bot.', '该收件方未绑定机器人。'), quiet: () => Z('Guruhda hozir jim vaqt. Keyinroq yuboring.', 'В группе сейчас тихие часы. Отправьте позже.', 'The group is in quiet hours. Send it later.', '班级群现为免打扰时段，请稍后发送。'), no_access: () => Z('Bu guruhga yuborishga ruxsat yo‘q.', 'Нет доступа к этой группе.', 'You cannot send to this group.', '您没有该班级群的权限。'), big: () => Z('Fayl juda katta. Kamroq o‘quvchi tanlang.', 'Файл слишком большой. Выберите меньше учеников.', 'The file is too large. Choose fewer students.', '文件过大，请减少学生人数。'), fast: () => Z('Ko‘p yuborildi. 10 daqiqadan keyin urinib ko‘ring.', 'Слишком часто. Повторите через 10 минут.', 'Too many sends. Try again in 10 minutes.', '发送过于频繁，请 10 分钟后再试。') };
async function pdf(L, tick) { const { PDFDocument } = await QM.PDFL(), d = await PDFDocument.create(), A = [595.276, 841.89]; for (let i = 0; i < L.length; i++) { tick(i + 1); const p = d.addPage(A); p.drawImage(await d.embedPng(await QM.png(L[i])), { x: 0, y: 0, width: A[0], height: A[1] }); } return d.save(); }
async function send(to, b) {
  const tid = S.tid, x = S.tests[tid], gid = S.pg, h = !C.isEx(x) && on(tid), t2 = h ? S.t2 : '', nm = x.title + (t2 ? ' + ' + S.tests[t2].title : '');
  let L; if (to === 'group') L = h ? pages(tid, t2 ? [null] : [null, null], t2) : C.svgs(C.info(tid), null); else { const o = C.picked(); if (!o.length) return CI.toast(Z('Kamida bitta varaq tanlang.', 'Выберите хотя бы один бланк.', 'Choose at least one sheet.', '请至少选择一份。'), 'err'); if (o.length > 60) return CI.toast(WHY.big(), 'err'); L = h ? pages(tid, o, t2) : o.flatMap(s => C.svgs(C.info(tid), s)); }
  if (to === 'group' && !await CI.confirm(Z('Guruh chatiga ismsiz javob varag‘i (PDF) yuboriladi: ', 'В чат группы уйдёт бланк без имени (PDF): ', 'A blank answer sheet (PDF) will be sent to the group chat: ', '将向班级群发送空白答题卡（PDF）：') + '<b>' + esc(C.gname(gid)) + '</b>', { ok: '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送') })) return;
  const was = b.innerHTML, all = [...app.querySelectorAll('#yr-snd button')]; all.forEach(q => q.disabled = true); try {
    const u = await pdf(L, i => { b.textContent = `⏳ ${i} / ${L.length}`; }), f = new FormData(); b.textContent = '⏳'; f.set('pin', await CI.sbSession()); f.set('to', to); if (to === 'group') f.set('gid', gid); f.set('caption', `📝 ${nm}\n${Z('Javob varag‘i. A4, 100% masshtabda chop eting.', 'Бланк ответов. Печатайте на A4, масштаб 100%.', 'Answer sheet. Print on A4 at 100% scale.', '答题卡，请用 A4 纸按 100% 比例打印。')}${L.length > 1 ? ` · ${L.length} ${Z('bet', 'стр.', 'pages', '页')}` : ''}`.slice(0, 400)); f.set('file', new Blob([u], { type: 'application/pdf' }), (nm.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 44) || 'varaq') + '_javob_varagi.pdf');
    let r = await fetch(FN, { method: 'POST', body: f, signal: AbortSignal.timeout(120000) }).catch(e => { if (e.name === 'TimeoutError') throw e; return null; });
    /* varaq-send serverda bo'lmasa: o'ziga — ishlab turgan zip yo'li (tg-inbox), boshqa manzillar kutadi */
    if (!r || r.status === 404) { if (to !== 'me') throw Error(Z('Bu manzilga yuborish hali yoqilmagan. «O‘zimga» yuborib, o‘zingiz uzating.', 'Отправка этому получателю ещё не включена. Отправьте «Себе» и перешлите.', 'Sending to this recipient is not switched on yet. Send it to yourself and forward it.', '尚未开通发送给该收件方，请先发给自己再转发。')); const n = f.get('file').name, g = new FormData(); g.set('pin', f.get('pin')); g.set('caption', f.get('caption').slice(0, 300)); g.set('file', window.QN.zip([{ name: n, data: u }]), n.replace(/\.pdf$/, '').slice(0, 60) + '.zip'); r = await fetch(INBOX, { method: 'POST', body: g, signal: AbortSignal.timeout(120000) }); }
    const j = await r.json().catch(() => ({})); if (!j.ok) throw Error((WHY[j.reason] || (() => Z('Yuborilmadi. Qayta urinib ko‘ring.', 'Не отправлено. Попробуйте снова.', 'Not sent. Try again.', '发送失败，请重试。')))());
    CI.log('test.sheet', { targetName: x.title, testId: tid, note: to }); CI.toast('📤 ' + Z('Yuborildi', 'Отправлено', 'Sent', '已发送'), 'ok');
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
window.QY = { half, page, pages, bar, on, fits, preview, sendBar, rows, chips, click, lvl, les, reset: () => { LB = null; S.src = 'me'; S.hl = null; S.t2 = ''; } };
})();
