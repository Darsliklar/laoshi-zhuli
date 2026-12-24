/* ============================================================================
   ⏸ PAUZADAGILAR (faqat administrator)
   Laoshi Zhuli davomati har soatda serverga o'qiladi (att-sync). N marta ketma-ket kelmagan o'quvchiga
   avtomatik xabarlar (dars xulosasi, yetib olish vazifasi, dars oldidan eslatma) to'xtatiladi va botda
   «Davom etasizmi?» so'raladi. Darsga kelsa — o'zi qaytadi. Admin: chegara, davom ettirish, arxiv guruhga
   o'tkazish, to'lovni to'xtatish (payCfg/stopped/{gid}/{sid}). Kechki hisobot Telegramga keladi.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('ps.' + k, v);
CI.add({
uz:{ 'ps.risk':"⚠️ Xavf ostida — keyingi darsga kelmasa pauza ({n})", 'ps.riskHint':"Ketma-ket {k} dars kelmagan. Botga ulanganlarga kunduzi (09:00–20:00) bir marta yumshoq eslatma boradi.", 'ps.warned':"🙂 eslatildi {t}", 'ps.notWarned':"— hali eslatilmagan", 'ps.rep':"📊 To'xtatish sabablari (6 oy)", 'ps.repNone':"Hali sabab yozilmagan", 'ps.month':"Oy", 'ps.total':"Jami", 'ps.k._p':"⏸ sababsiz «to'xtadim»", 'ps.k._n':"🚪 sababsiz «o'qimayman»", 'ps.hard':"📚 Dars qiyin signali: «{g}» guruhida 30 kunda {c} ta o'quvchi «Dars qiyin» dedi — guruh ustoziga xabar yuborildi.", 'ps.welcomed':"🎉 xush kelibsiz xabari ketdi", 'ps.reaskAll':"🔁 Hammadan qayta so'rash", 'ps.reaskAllQ':"Pauzadagi va botga ulangan {n} ta o'quvchining hammasiga «Davom etasizmi?» qayta yuborilsinmi?", 'ps.reaskAllRes':"Yuborildi: {sent} · bugun so'ralgan: {soon} · botga ulanmagan: {no}", 'ps.reaskAllForceQ':"Bugun allaqachon so'ralganlarga ({n} ta) ham baribir yuborilsinmi?", 'ps.reaskForceQ':"{name} dan bugun allaqachon so'ralgan. Baribir yana yuborilsinmi?", 'ps.reason':"📝 Sabab", 'ps.why.vaqt':"⏰ vaqti yo'q", 'ps.why.pul':"💰 to'lov", 'ps.why.sog':"🤒 sog'lig'i", 'ps.why.safar':"✈️ safarda", 'ps.why.qiyin':"📚 dars qiyin", 'ps.why.boshqa':"💬 boshqa", 'ps.reask':"🔁 Yana so'rash", 'ps.reaskQ':"{name} ga botda «Davom etasizmi?» savoli qayta yuborilsinmi?", 'ps.reasked':"🔁 Qayta so'raldi — javob shu yerda chiqadi", 'ps.reaskN':"🔁 {n} marta qayta so'raldi · {t}", 'ps.reaskSoon':"Bugun allaqachon so'ralgan — ertaga qayta so'rash mumkin", 'ps.reaskNoTg':"O'quvchi botga ulanmagan", 'hb.tab.pause':'⏸ Pauzadagilar', 'ps.hint':"{n} marta ketma-ket darsga kelmagan o'quvchiga avtomatik xabarlar (dars xulosasi, yetib olish vazifasi, dars oldidan eslatma) to'xtatiladi va botda «Davom etasizmi?» deb so'raladi. Darsga kelsa — o'zi qaytadi. Har kuni 20:30 da yangiliklar Telegramingizga keladi.",
  'ps.n':'Necha marta ketma-ket kelmasa pauza', 'ps.save':'Saqlash', 'ps.saved':'Saqlandi', 'ps.sync':'Davomat oxirgi marta o\'qilgan: {t}', 'ps.active':'Pauzada', 'ps.none':"Hozir pauzada hech kim yo'q 🎉",
  'ps.student':"O'quvchi", 'ps.group':'Guruh', 'ps.streak':'Ketma-ket', 'ps.since':'Pauzadan beri', 'ps.answer':'Javobi', 'ps.att':'Davomat (oldin → hozir)',
  'ps.a.y':'✅ «kelaman»', 'ps.a.p':'⏸ «vaqtincha to\'xtadim»', 'ps.a.n':'🚪 «endi o\'qimayman»', 'ps.a.none':'— javob yo\'q', 'ps.noTg':'📵 botga ulanmagan — so\'ralmadi',
  'ps.resume':'▶ Davom ettirish', 'ps.archive':'📦 Arxivga', 'ps.payStop':"💰 To'lovni to'xtatish", 'ps.payOn':"💰 To'lov to'xtatilgan — qaytarish", 'ps.payStopped':"To'lov to'xtatildi", 'ps.payBack':"To'lov qaytarildi",
  'ps.resumeQ':"{name} uchun avtomatik xabarlar qayta yoqilsinmi? Eski qoldirilgan darslar hisobdan chiqadi.", 'ps.archT':'Arxiv guruhga o\'tkazish', 'ps.archHint':"O'quvchi kodi va natijalari saqlanadi, faqat guruhi o'zgaradi.", 'ps.archTo':'Qaysi guruhga',
  'ps.recent':'Oxirgi 14 kunda hal qilinganlar', 'ps.st.resumed':'▶ qaytdi', 'ps.st.archived':'📦 arxivga o\'tkazildi', 'ps.st.left':'🚪 ketdi', 'ps.by':'{who}', 'ps.byAuto':'darsga keldi', 'ps.byStudent':'o\'quvchi «kelaman» dedi',
  'ps.drops':'📉 Davomati keskin tushganlar (oxirgi 30 kun)', 'ps.les':'📋 Davomat qilinmagan darslar (30 kun)', 'ps.lesHint':"Dars tugaganidan 10 daqiqa keyin laoshiga, yana 2,5 soatdan keyin adminga xabar boradi. Kun oxirigacha belgilanmasa — dars davomatsiz qoladi: hech kim «keldi» ham, «kelmadi» ham deb yozilmaydi va ketma-ket kelmaslikka qo'shilmaydi.", 'ps.date':'Sana', 'ps.marked':'Belgilangan', 'ps.lesMissed':'davomatsiz qoldi', 'ps.lesLate':'keyin belgilandi', 'ps.lesAdmin':'adminga xabar berildi', 'ps.lesTeacher':'laoshiga eslatildi', 'ps.noDrops':"Yo'q", 'ps.days':'{n} kun' },
ru:{ 'ps.risk':"⚠️ Под угрозой — пауза, если пропустит ещё урок ({n})", 'ps.riskHint':"Пропущено уроков подряд: {k}. Подключённым к боту днём (09:00–20:00) один раз уходит мягкое напоминание.", 'ps.warned':"🙂 напомнили {t}", 'ps.notWarned':"— ещё не напоминали", 'ps.rep':"📊 Причины остановки (6 месяцев)", 'ps.repNone':"Причин пока нет", 'ps.month':"Месяц", 'ps.total':"Всего", 'ps.k._p':"⏸ «на паузе» без причины", 'ps.k._n':"🚪 «бросаю» без причины", 'ps.hard':"📚 Сигнал «сложно»: в группе «{g}» за 30 дней {c} учеников выбрали «Сложно» — учителю отправлено сообщение.", 'ps.welcomed':"🎉 отправлено приветствие", 'ps.reaskAll':"🔁 Спросить всех снова", 'ps.reaskAllQ':"Снова отправить «Продолжите?» всем {n} ученикам на паузе, подключённым к боту?", 'ps.reaskAllRes':"Отправлено: {sent} · уже спрошены сегодня: {soon} · без бота: {no}", 'ps.reaskAllForceQ':"Отправить и тем, кого уже спросили сегодня ({n})?", 'ps.reaskForceQ':"{name} уже спрашивали сегодня. Всё равно отправить?", 'ps.reason':"📝 Причина", 'ps.why.vaqt':"⏰ нет времени", 'ps.why.pul':"💰 оплата", 'ps.why.sog':"🤒 здоровье", 'ps.why.safar':"✈️ в поездке", 'ps.why.qiyin':"📚 сложно", 'ps.why.boshqa':"💬 другое", 'ps.reask':'🔁 Спросить ещё раз', 'ps.reaskQ':'Снова отправить {name} в боте вопрос «Продолжите заниматься?»?', 'ps.reasked':'🔁 Спросили снова — ответ появится здесь', 'ps.reaskN':'🔁 спрошено повторно {n} раз · {t}', 'ps.reaskSoon':'Сегодня уже спрашивали — можно снова завтра', 'ps.reaskNoTg':'Ученик не подключён к боту', 'hb.tab.pause':'⏸ На паузе', 'ps.hint':'Ученику, пропустившему {n} урока подряд, автоматические сообщения (итоги урока, задание «догнать», напоминание перед уроком) приостанавливаются, а бот спрашивает «Продолжите?». Придёт на урок — всё вернётся само. Каждый день в 20:30 новости приходят вам в Telegram.',
  'ps.n':'Сколько пропусков подряд до паузы', 'ps.save':'Сохранить', 'ps.saved':'Сохранено', 'ps.sync':'Посещаемость обновлена: {t}', 'ps.active':'На паузе', 'ps.none':'Сейчас на паузе никого нет 🎉',
  'ps.student':'Ученик', 'ps.group':'Группа', 'ps.streak':'Подряд', 'ps.since':'На паузе с', 'ps.answer':'Ответ', 'ps.att':'Посещаемость (раньше → сейчас)',
  'ps.a.y':'✅ «приду»', 'ps.a.p':'⏸ «временно»', 'ps.a.n':'🚪 «больше не учусь»', 'ps.a.none':'— нет ответа', 'ps.noTg':'📵 не подключён к боту',
  'ps.resume':'▶ Возобновить', 'ps.archive':'📦 В архив', 'ps.payStop':'💰 Остановить оплату', 'ps.payOn':'💰 Оплата остановлена — вернуть', 'ps.payStopped':'Оплата остановлена', 'ps.payBack':'Оплата возвращена',
  'ps.resumeQ':'Снова включить автосообщения для {name}? Старые пропуски не будут учитываться.', 'ps.archT':'Перевести в архивную группу', 'ps.archHint':'Код и результаты ученика сохраняются, меняется только группа.', 'ps.archTo':'В какую группу',
  'ps.recent':'Решено за 14 дней', 'ps.st.resumed':'▶ вернулся', 'ps.st.archived':'📦 в архиве', 'ps.st.left':'🚪 ушёл', 'ps.by':'{who}', 'ps.byAuto':'пришёл на урок', 'ps.byStudent':'ученик ответил «приду»',
  'ps.drops':'📉 Резко упала посещаемость (30 дней)', 'ps.les':'📋 Уроки без посещаемости (30 дней)', 'ps.lesHint':'Через 10 минут после урока — напоминание учителю, ещё через 2,5 часа — администратору. Если до конца дня не отмечено — урок остаётся без посещаемости.', 'ps.date':'Дата', 'ps.marked':'Отмечено', 'ps.lesMissed':'без посещаемости', 'ps.lesLate':'отмечено позже', 'ps.lesAdmin':'сообщено админу', 'ps.lesTeacher':'напомнили учителю', 'ps.noDrops':'Нет', 'ps.days':'{n} дн.' },
en:{ 'ps.risk':"⚠️ At risk — paused if they miss one more lesson ({n})", 'ps.riskHint':"Missed {k} lessons in a row. Students on the bot get one gentle reminder during the day (09:00–20:00).", 'ps.warned':"🙂 reminded {t}", 'ps.notWarned':"— not reminded yet", 'ps.rep':"📊 Reasons for stopping (6 months)", 'ps.repNone':"No reasons yet", 'ps.month':"Month", 'ps.total':"Total", 'ps.k._p':"⏸ «break» with no reason", 'ps.k._n':"🚪 «quitting» with no reason", 'ps.hard':"📚 «Too hard» signal: in «{g}» {c} students chose «Too hard» in 30 days — the teacher was notified.", 'ps.welcomed':"🎉 welcome-back message sent", 'ps.reaskAll':"🔁 Ask everyone again", 'ps.reaskAllQ':"Send «Will you continue?» again to all {n} paused students linked to the bot?", 'ps.reaskAllRes':"Sent: {sent} · already asked today: {soon} · not on the bot: {no}", 'ps.reaskAllForceQ':"Also send to those already asked today ({n})?", 'ps.reaskForceQ':"{name} was already asked today. Send again anyway?", 'ps.reason':"📝 Reason", 'ps.why.vaqt':"⏰ no time", 'ps.why.pul':"💰 payment", 'ps.why.sog':"🤒 health", 'ps.why.safar':"✈️ travelling", 'ps.why.qiyin':"📚 too hard", 'ps.why.boshqa':"💬 other", 'ps.reask':'🔁 Ask again', 'ps.reaskQ':'Send {name} the «Will you continue?» question in the bot again?', 'ps.reasked':'🔁 Asked again — the answer will appear here', 'ps.reaskN':'🔁 asked again {n}× · {t}', 'ps.reaskSoon':'Already asked today — you can ask again tomorrow', 'ps.reaskNoTg':'The student is not linked to the bot', 'hb.tab.pause':'⏸ Paused', 'ps.hint':'After {n} missed lessons in a row a student stops getting automatic messages (lesson summary, catch-up task, pre-class reminder) and the bot asks «Will you continue?». Coming back to class resumes everything. News reaches your Telegram daily at 20:30.',
  'ps.n':'Missed lessons in a row before pause', 'ps.save':'Save', 'ps.saved':'Saved', 'ps.sync':'Attendance last read: {t}', 'ps.active':'Paused', 'ps.none':'Nobody is paused now 🎉',
  'ps.student':'Student', 'ps.group':'Group', 'ps.streak':'In a row', 'ps.since':'Paused since', 'ps.answer':'Answer', 'ps.att':'Attendance (before → now)',
  'ps.a.y':'✅ «I\'ll come»', 'ps.a.p':'⏸ «taking a break»', 'ps.a.n':'🚪 «quitting»', 'ps.a.none':'— no answer', 'ps.noTg':'📵 not on the bot',
  'ps.resume':'▶ Resume', 'ps.archive':'📦 Archive', 'ps.payStop':'💰 Stop payments', 'ps.payOn':'💰 Payments stopped — restore', 'ps.payStopped':'Payments stopped', 'ps.payBack':'Payments restored',
  'ps.resumeQ':'Turn automatic messages back on for {name}? Old absences will not count.', 'ps.archT':'Move to archive group', 'ps.archHint':'The student keeps code and results; only the group changes.', 'ps.archTo':'Target group',
  'ps.recent':'Resolved in the last 14 days', 'ps.st.resumed':'▶ back', 'ps.st.archived':'📦 archived', 'ps.st.left':'🚪 left', 'ps.by':'{who}', 'ps.byAuto':'came to class', 'ps.byStudent':'student said «I\'ll come»',
  'ps.drops':'📉 Sharp attendance drop (30 days)', 'ps.les':'📋 Lessons without attendance (30 days)', 'ps.lesHint':'10 minutes after class the teacher is reminded, 2.5 hours later the admin. If still unmarked by the end of the day, the lesson stays without attendance.', 'ps.date':'Date', 'ps.marked':'Marked', 'ps.lesMissed':'no attendance', 'ps.lesLate':'marked later', 'ps.lesAdmin':'admin notified', 'ps.lesTeacher':'teacher reminded', 'ps.noDrops':'None', 'ps.days':'{n} d' },
zh:{ 'ps.risk':"⚠️ 有风险——再缺一次课将暂停（{n}）", 'ps.riskHint':"已连续缺课{k}次。已绑定机器人的学生会在白天（09:00–20:00）收到一次温和提醒。", 'ps.warned':"🙂 已提醒 {t}", 'ps.notWarned':"— 尚未提醒", 'ps.rep':"📊 停课原因（6个月）", 'ps.repNone':"暂无原因", 'ps.month':"月份", 'ps.total':"合计", 'ps.k._p':"⏸ 未说明原因的“暂停”", 'ps.k._n':"🚪 未说明原因的“不学了”", 'ps.hard':"📚 “太难”信号：«{g}» 班30天内有{c}名学生选择“课程太难”——已通知该班老师。", 'ps.welcomed':"🎉 已发送欢迎回来消息", 'ps.reaskAll':"🔁 全部再问一次", 'ps.reaskAllQ':"要向暂停名单中已绑定机器人的全部{n}名学生再次发送“还继续上课吗？”吗？", 'ps.reaskAllRes':"已发送：{sent} · 今天已问过：{soon} · 未绑定：{no}", 'ps.reaskAllForceQ':"今天已问过的（{n}人）也照样发送吗？", 'ps.reaskForceQ':"今天已经问过{name}了。仍要再发送吗？", 'ps.reason':"📝 原因", 'ps.why.vaqt':"⏰ 没时间", 'ps.why.pul':"💰 费用", 'ps.why.sog':"🤒 健康", 'ps.why.safar':"✈️ 外出", 'ps.why.qiyin':"📚 太难", 'ps.why.boshqa':"💬 其他", 'ps.reask':'🔁 再问一次', 'ps.reaskQ':'要在机器人中再次向{name}发送“还继续上课吗？”吗？', 'ps.reasked':'🔁 已再次询问——回复会显示在这里', 'ps.reaskN':'🔁 已再次询问 {n} 次 · {t}', 'ps.reaskSoon':'今天已问过——明天可再问', 'ps.reaskNoTg':'该学生未绑定机器人', 'hb.tab.pause':'⏸ 暂停名单', 'ps.hint':'连续缺课{n}次的学生将暂停自动消息（课后总结、补课作业、课前提醒），机器人会询问“还继续上课吗？”。来上课后自动恢复。每天20:30把新情况发到您的Telegram。',
  'ps.n':'连续缺课几次后暂停', 'ps.save':'保存', 'ps.saved':'已保存', 'ps.sync':'考勤最后读取：{t}', 'ps.active':'暂停中', 'ps.none':'目前没有暂停的学生 🎉',
  'ps.student':'学生', 'ps.group':'班级', 'ps.streak':'连续', 'ps.since':'暂停时间', 'ps.answer':'回答', 'ps.att':'出勤率（之前 → 现在）',
  'ps.a.y':'✅“会来”', 'ps.a.p':'⏸“暂时停课”', 'ps.a.n':'🚪“不学了”', 'ps.a.none':'— 未回答', 'ps.noTg':'📵 未绑定机器人',
  'ps.resume':'▶ 恢复', 'ps.archive':'📦 移入存档', 'ps.payStop':'💰 停止收费', 'ps.payOn':'💰 已停止收费——恢复', 'ps.payStopped':'已停止收费', 'ps.payBack':'已恢复收费',
  'ps.resumeQ':'为{name}重新开启自动消息？之前的缺课不再计算。', 'ps.archT':'移入存档班', 'ps.archHint':'学生代码和成绩保留，只改变班级。', 'ps.archTo':'目标班级',
  'ps.recent':'近14天已处理', 'ps.st.resumed':'▶ 已回来', 'ps.st.archived':'📦 已存档', 'ps.st.left':'🚪 已离开', 'ps.by':'{who}', 'ps.byAuto':'来上课了', 'ps.byStudent':'学生回答“会来”',
  'ps.drops':'📉 出勤率骤降（30天）', 'ps.les':'📋 未考勤的课（30天）', 'ps.lesHint':'下课10分钟后提醒老师，再过2.5小时通知管理员。当天未考勤的课不计考勤。', 'ps.date':'日期', 'ps.marked':'已标记', 'ps.lesMissed':'未考勤', 'ps.lesLate':'后来补记', 'ps.lesAdmin':'已通知管理员', 'ps.lesTeacher':'已提醒老师', 'ps.noDrops':'无', 'ps.days':'{n}天' }
});

const fmtD = s => s ? CI.fmtKey(CI.dayKey(new Date(s))) : '—';
const ans = a => a ? T('a.' + a) : T('a.none');
let D = null, STOP = {};

H.drawPause = async body => {
  body.innerHTML = `<p class="muted center">${CI.t('hb.load')}</p>`;
  try{
    let L; [D, STOP, L] = await Promise.all([H.rpc('t_att_pauses', {}), CI.db.ref('payCfg/stopped').once('value').then(s => s.val() || {}).catch(() => ({})), H.rpc('t_att_lessons', {}).catch(() => [])]);
    D.lessons = L;
  }catch(e){ body.innerHTML = `<div class="note red">${esc(CI.t('hb.sbErr', { e: e.message || e }))}</div>`; return; }
  paint(body);
};
function repHtml(){
  const R = D.reasons || [], keys = ['vaqt','pul','sog','safar','qiyin','boshqa','_p','_n'];
  if(!R.length) return `<h2 style="font-size:16px">${T('rep')}</h2><p class="muted">${T('repNone')}</p>`;
  const months = [...new Set(R.map(r => r.m))].sort().reverse(), used = keys.filter(k => R.some(r => r.k === k));
  const cell = (m, k) => (R.find(r => r.m === m && r.k === k) || {}).c || 0;
  const lab = k => k[0] === '_' ? T('k.' + k) : T('why.' + k);
  const tot = k => months.reduce((a, m) => a + cell(m, k), 0), max = Math.max(...used.map(tot), 1);
  return `<h2 style="font-size:16px">${T('rep')}</h2>
    <div class="card" style="padding:12px 14px">${used.sort((a, b) => tot(b) - tot(a)).map(k => `<div style="display:flex;align-items:center;gap:10px;margin:5px 0;font-size:13.5px"><span style="width:190px;flex:none">${esc(lab(k))}</span>
      <span style="flex:1;background:rgba(127,127,127,.12);border-radius:4px;height:12px"><span style="display:block;height:12px;border-radius:4px;background:${k === 'qiyin' ? '#BE3A2B' : '#2E7D5B'};width:${Math.round(100 * tot(k) / max)}%"></span></span><b style="width:28px;text-align:right">${tot(k)}</b></div>`).join('')}</div>
    <div class="tbl mb"><table><thead><tr><th>${T('month')}</th>${used.map(k => `<th style="font-size:12px">${esc(lab(k))}</th>`).join('')}<th>${T('total')}</th></tr></thead><tbody>
    ${months.map(m => `<tr><td class="nowrap">${m}</td>${used.map(k => `<td>${cell(m, k) || '·'}</td>`).join('')}<td><b>${used.reduce((a, k) => a + cell(m, k), 0)}</b></td></tr>`).join('')}</tbody></table></div>`;
}
function paint(body){
  D.paused = (D.paused || []).filter(p => !(G.groups[p.gid] || {}).archived);   // arxivdagi guruhlar ko'rsatilmaydi
  const act = D.paused.filter(p => p.status === 'paused'), done = D.paused.filter(p => p.status !== 'paused');
  const isStop = p => !!((STOP[p.gid] || {})[p.zsid]);
  body.innerHTML = `<div class="card"><p class="muted" style="margin-top:0">${esc(T('hint', { n: D.n }))}</p>
      <div class="flex" style="gap:8px;align-items:flex-end;flex-wrap:wrap"><div><label>${T('n')}</label><input type="number" id="ps-n" min="2" max="20" value="${D.n}" style="width:90px"></div>
        <button class="btn-p btn-sm" id="ps-save">${T('save')}</button><span class="spacer"></span><span class="muted" style="font-size:12.5px">${esc(T('sync', { t: D.synced ? new Date(D.synced).toLocaleString() : '—' }))}</span></div></div>
    ${(D.hard || []).map(h => `<div class="note red" style="margin:10px 0">${esc(T('hard', { g: h.group_name, c: h.c }))}</div>`).join('')}
    <div class="flex" style="gap:8px;align-items:center;flex-wrap:wrap"><h2 style="font-size:18px">⏸ ${T('active')} (${act.length})</h2><span class="spacer"></span>${act.some(p => p.tg === true) ? `<button class="btn-p btn-sm" id="ps-askall">${T('reaskAll')}</button>` : ''}</div>
    ${act.length ? `<div class="tbl mb"><table><thead><tr><th>${T('student')}</th><th>${T('group')}</th><th>${T('streak')}</th><th>${T('since')}</th><th>${T('answer')}</th><th>${T('att')}</th><th></th></tr></thead><tbody>
      ${act.map(p => `<tr><td><b>${esc(p.name)}</b></td><td class="muted" style="font-size:13px">${esc(p.group_name || '')}</td><td><span class="sc g2">${p.cur_streak != null ? p.cur_streak : p.streak}</span></td>
        <td class="nowrap">${fmtD(p.paused_at)}</td><td style="font-size:13px">${p.tg === true || p.answer ? ans(p.answer) : `<span class="muted">${T('noTg')}</span>`}${p.reason ? `<div style="font-size:12px">${T('reason')}: ${esc(T('why.' + p.reason))}</div>` : ''}${p.reask_n ? `<div class="muted" style="font-size:11.5px">${esc(T('reaskN', { n: p.reask_n, t: fmtD(p.reasked_at) }))}</div>` : ''}</td>
        <td class="nowrap">${p.prev30 != null ? p.prev30 + '%' : '—'} → <b>${p.att30 != null ? p.att30 + '%' : '—'}</b></td>
        <td class="nowrap">${p.tg === true ? `<button class="btn-ghost btn-sm" data-ask="${p.id}">${T('reask')}</button> ` : ''}<button class="btn-ghost btn-sm" data-res="${p.id}">${T('resume')}</button> <button class="btn-ghost btn-sm" data-arc="${p.id}">${T('archive')}</button>
          <button class="btn-ghost btn-sm" data-pay="${p.id}">${isStop(p) ? T('payOn') : T('payStop')}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="card center muted">${T('none')}</div>`}
    ${(D.risk || []).length ? `<h2 style="font-size:18px">${esc(T('risk', { n: D.risk.length }))}</h2><p class="muted" style="font-size:12.5px;margin-top:-6px">${esc(T('riskHint', { k: D.n - 1 }))}</p>
    <div class="tbl mb"><table><tbody>${D.risk.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="muted" style="font-size:13px">${esc(r.group_name || '')}</td><td><span class="sc g2">${r.streak}</span></td>
      <td class="muted" style="font-size:12.5px">${r.tg ? (r.warn_at ? esc(T('warned', { t: fmtD(r.warn_at) })) : T('notWarned')) : T('noTg')}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <h2 style="font-size:18px">${T('les')}</h2><p class="muted" style="font-size:12.5px;margin-top:-6px">${T('lesHint')}</p>
    ${(D.lessons || []).length ? `<div class="tbl mb"><table><thead><tr><th>${T('date')}</th><th>${T('group')}</th><th>Laoshi</th><th>${T('marked')}</th><th></th></tr></thead><tbody>${D.lessons.map(l => `<tr><td class="nowrap">${CI.fmtKey(l.day)} · ${esc(l.ltime || '')}</td><td>${esc(l.gname || '')}</td><td>${esc(l.tname || '—')}</td>
      <td>${l.marked != null ? l.marked + '/' + l.total : '—'}</td><td style="font-size:12.5px">${l.missed ? '❌ ' + T('lesMissed') : l.marked >= l.total ? '✅ ' + T('lesLate') : l.stage >= 2 ? '🚨 ' + T('lesAdmin') : '⚠️ ' + T('lesTeacher')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${T('noDrops')}</p>`}
    <h2 style="font-size:18px">${T('drops')}</h2>
    ${D.drops.length ? `<div class="tbl mb"><table><tbody>${D.drops.map(d => `<tr><td><b>${esc(d.name)}</b></td><td class="muted" style="font-size:13px">${esc(d.group_name)}</td><td class="nowrap">${d.prev30}% → <b style="color:#BE3A2B">${d.att30}%</b></td><td class="muted nowrap">${fmtD(d.drop_at)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${T('noDrops')}</p>`}
    ${done.length ? `<h2 style="font-size:16px" class="muted">${T('recent')}</h2><div class="tbl"><table><tbody>${done.map(p => `<tr style="opacity:.75"><td>${esc(p.name)}</td><td class="muted" style="font-size:13px">${esc(p.group_name || '')}</td>
      <td>${T('st.' + p.status)}</td><td class="muted" style="font-size:12.5px">${esc(p.resolved_by === 'auto' ? T('byAuto') : p.resolved_by === 'student' ? T('byStudent') : p.resolved_by || '')} · ${fmtD(p.resolved_at)}</td><td style="font-size:12.5px">${p.answer ? ans(p.answer) : ''}${p.reason ? ' · ' + esc(T('why.' + p.reason)) : ''}${p.welcomed_at && p.resolved_by === 'auto' ? `<div class="muted" style="font-size:11.5px">${T('welcomed')}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${repHtml()}`;
  $('#ps-save').onclick = async () => { try{ D = await H.rpc('t_att_pauses', { p_n: +$('#ps-n').value || 3 }); CI.toast(T('saved'), 'ok'); paint(body); }catch(e){ CI.toast(e.message, 'err'); } };
  const byId = id => D.paused.find(p => p.id === +id);
  body.querySelectorAll('[data-res]').forEach(b => b.onclick = async () => {
    const p = byId(b.dataset.res); if(!(await CI.confirm(T('resumeQ', { name: p.name })))) return;
    try{ await H.rpc('t_att_set', { p_id: p.id, p_status: 'resumed' }); H.drawPause(body); }catch(e){ CI.toast(e.message, 'err'); }
  });
  body.querySelectorAll('[data-ask]').forEach(b => b.onclick = async () => {
    const p = byId(b.dataset.ask); if(!(await CI.confirm(T('reaskQ', { name: p.name })))) return;
    b.disabled = true;
    const go = f => H.rpc('t_att_reask', { p_id: p.id, p_force: f });
    try{
      try{ await go(false); }
      catch(e){ if(!/too_soon/.test(String(e.message || e)) || !(await CI.confirm(T('reaskForceQ', { name: p.name })))) throw e; await go(true); }
      CI.toast(T('reasked'), 'ok'); H.drawPause(body);
    }catch(e){ const m = String(e.message || e); CI.toast(/too_soon/.test(m) ? T('reaskSoon') : /no_tg/.test(m) ? T('reaskNoTg') : m, 'err'); b.disabled = false; }
  });
  const all = $('#ps-askall');
  if(all) all.onclick = async () => {
    const tg = act.filter(p => p.tg === true), soon = tg.filter(p => p.reasked_at && Date.now() - new Date(p.reasked_at) < 20 * 3600e3).length;
    if(!(await CI.confirm(T('reaskAllQ', { n: tg.length })))) return;
    const force = soon > 0 && await CI.confirm(T('reaskAllForceQ', { n: soon }));
    all.disabled = true;
    try{ const r = await H.rpc('t_att_reask_all', { p_force: !!force }); CI.toast(T('reaskAllRes', { sent: r.sent, soon: r.soon, no: r.no_tg }), r.sent ? 'ok' : 'err'); H.drawPause(body); }
    catch(e){ CI.toast(String(e.message || e), 'err'); all.disabled = false; }
  };
  body.querySelectorAll('[data-pay]').forEach(b => b.onclick = async () => {
    const p = byId(b.dataset.pay), on = isStop(p), path = 'payCfg/stopped/' + p.gid + '/' + p.zsid;
    try{
      await CI.db.ref(path).set(on ? null : { at: Date.now(), by: CI.me(), n: p.name });
      STOP[p.gid] = STOP[p.gid] || {}; if(on) delete STOP[p.gid][p.zsid]; else STOP[p.gid][p.zsid] = 1;
      CI.log('pay.stop', { targetName: p.name, groupId: p.gid, note: on ? 'resume' : 'stop' });
      CI.toast(on ? T('payBack') : T('payStopped'), 'ok'); paint(body);
    }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
  });
  body.querySelectorAll('[data-arc]').forEach(b => b.onclick = () => {
    const p = byId(b.dataset.arc);
    const gs = Object.entries(G.groups).filter(([gid]) => gid !== p.gid).sort((a, c) => (/(存档|arxiv|архив|archive)/i.test(c[1].name) ? 1 : 0) - (/(存档|arxiv|архив|archive)/i.test(a[1].name) ? 1 : 0));
    CI.modal({ title: '📦 ' + T('archT'), html: `<p><b>${esc(p.name)}</b> · ${esc(p.group_name || '')}</p><p class="muted" style="font-size:13px">${T('archHint')}</p>
      <label>${T('archTo')}</label><select id="ps-to">${gs.map(([gid, g]) => `<option value="${gid}">${esc(g.name)}${g.archived ? ' (arxiv)' : ''}</option>`).join('')}</select>`,
      actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '📦 ' + T('archive'), cls: 'btn-brand', keep: true, fn: (close, bg) => { go(close, bg); return false; } }] });
    async function go(close, bg){
      const to = $('#ps-to', bg).value; bg.querySelectorAll('.m-act button').forEach(x => x.disabled = true);
      try{ await G.loadStudents(p.gid); await G.moveStudent(p.gid, p.zsid, to); await H.rpc('t_att_set', { p_id: p.id, p_status: 'archived' }); close(); H.drawPause(body); }
      catch(e){ bg.querySelectorAll('.m-act button').forEach(x => x.disabled = false); CI.toast(CI.errMsg(e), 'err'); }
    }
  });
}
})();
