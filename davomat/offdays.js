/* ============================================================================
   📅 DARS YO'Q KUNLAR — bayram, ta'til, laoshi kasal, tadbir…
   Laoshi o'z guruhlari uchun, admin istalgan yoki barcha guruhlar uchun belgilaydi.
   O'sha kuni: dars oldi eslatmalari, laoshiga 5 daqiqa eslatma, xulosa so'rovi va davomat ogohlantirishlari ishlamaydi,
   «kelmadi» ham yozilmaydi (davomat qilinmaydi). O'quvchilarga: kechqurun 18:00 dan keyin «ertaga dars yo'q» xabari,
   o'sha kuni belgilangan vaqtda — «band qilish» vazifasi (HSK Xotira uy vazifasi, 3 kun muddat) Telegram va guruh chatiga.
   Server: t_offdays, t_offday_add, t_offday_del, _offday_tick (cron har 10 daqiqa).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, A = window.ATT, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('od.' + k, v);
CI.add({
uz:{ 'od.k.memory':'Xotira kartalari', 'od.k.tone':'Tonlar', 'od.k.write':'Yozish', 'od.k.speed':'Tezlik', 'od.k.build':"Ieroglif yig'ish", 'od.k.dict':'Diktant', 'a.tab.off':"Dars yo'q kunlar", 'od.title':"📅 Dars yo'q kunlar",
  'od.hint':"Bayram, ta'til yoki laoshi kasal bo'lsa, kunni shu yerda belgilang. O'sha kuni bot eslatma va davomat ogohlantirishlarini yubormaydi, hech kim «kelmadi» deb yozilmaydi. O'quvchilarga oldindan xabar boradi, xohlasangiz — uyda bajarish uchun vazifa ham.",
  'od.new':"➕ Yangi kun belgilash", 'od.from':'Sana', 'od.to':'gacha (ixtiyoriy)', 'od.rangeHint':"Oraliq tanlansa, har guruhga faqat o'z dars kunlari belgilanadi.",
  'od.reason':'Sabab', 'od.r.holiday':'🎉 Bayram', 'od.r.vacation':"🏖 Ta'til", 'od.r.sick':'🤒 Laoshi kasal', 'od.r.event':'🏫 Tadbir', 'od.r.other':'✏️ Boshqa', 'od.reasonPh':'masalan: Mustaqillik bayrami',
  'od.groups':'Guruhlar', 'od.all':'🌐 Barcha guruhlar (admin)', 'od.note':"O'quvchilarga izoh (ixtiyoriy)", 'od.notePh':"masalan: Keyingi dars payshanba kuni odatdagi vaqtda.",
  'od.busy':"🎮 O'quvchilarni band qilish", 'od.t.review':"🔁 O'tgan darslarni takrorlash", 'od.t.next':"🆕 Keyingi dars so'zlarini oldindan o'rganish", 'od.t.none':'💬 Faqat xabar',
  'od.kinds':"Topshiriqlar (HSK Xotira)", 'od.lv':'Daraja', 'od.ls':'Dars(lar)', 'od.lsAuto':"Bir nechta guruh tanlanganda dars har guruhning so'nggi dars xulosasidan avtomatik olinadi.",
  'od.notify':"O'quvchilarga Telegram orqali xabar yuborish", 'od.time':'Vazifa yuboriladigan vaqt', 'od.timeHint':"Oldindan xabar: bir kun oldin 18:00 da. Vazifa muddati — 3 kun.",
  'od.save':'💾 Saqlash', 'od.saved':"Saqlandi: {n} ta guruh-kun, {h} ta vazifa", 'od.saved0':"Hech narsa qo'shilmadi — tanlangan kunlarda bu guruhlarda dars yo'q yoki allaqachon belgilangan.",
  'od.list':'Belgilangan kunlar', 'od.none':"Hozircha belgilangan kun yo'q.", 'od.del':"🗑 Bekor qilish", 'od.delQ':"Bu belgini bekor qilasizmi? Hali yuborilmagan vazifa ham o'chadi. O'sha kuni dars odatdagidek hisoblanadi.",
  'od.pre':'✉️ oldindan xabar yuborildi', 'od.sent':'✅ vazifa yuborildi', 'od.wait':'⏳ kutilmoqda', 'od.by':'belgiladi: {n}', 'od.hw':'vazifa',
  'od.e.reason':'Sababni yozing', 'od.e.groups':'Kamida bitta guruhni tanlang', 'od.e.date':'Sanani tanlang', 'od.e.range':"Oraliq 31 kundan oshmasin", 'od.today':'bugun', 'od.tomorrow':'ertaga' },
ru:{ 'od.k.memory':'Карточки', 'od.k.tone':'Тоны', 'od.k.write':'Письмо', 'od.k.speed':'Скорость', 'od.k.build':'Сборка иероглифа', 'od.k.dict':'Диктант', 'a.tab.off':'Дни без уроков', 'od.title':'📅 Дни без уроков',
  'od.hint':'Праздник, каникулы или болезнь лаоши — отметьте день здесь. В этот день бот не шлёт напоминания и предупреждения о посещаемости, «не пришёл» не ставится. Ученикам придёт сообщение заранее и, по желанию, задание на дом.',
  'od.new':'➕ Отметить день', 'od.from':'Дата', 'od.to':'по (необязательно)', 'od.rangeHint':'Для периода каждой группе отмечаются только её дни занятий.',
  'od.reason':'Причина', 'od.r.holiday':'🎉 Праздник', 'od.r.vacation':'🏖 Каникулы', 'od.r.sick':'🤒 Лаоши болеет', 'od.r.event':'🏫 Мероприятие', 'od.r.other':'✏️ Другое', 'od.reasonPh':'например: День независимости',
  'od.groups':'Группы', 'od.all':'🌐 Все группы (админ)', 'od.note':'Комментарий для учеников', 'od.notePh':'например: Следующий урок в четверг в обычное время.',
  'od.busy':'🎮 Задание ученикам', 'od.t.review':'🔁 Повторить прошлые уроки', 'od.t.next':'🆕 Заранее выучить слова следующего урока', 'od.t.none':'💬 Только сообщение',
  'od.kinds':'Задания (HSK Xotira)', 'od.lv':'Уровень', 'od.ls':'Урок(и)', 'od.lsAuto':'Если выбрано несколько групп, урок берётся из последних итогов урока каждой группы.',
  'od.notify':'Отправить ученикам сообщение в Telegram', 'od.time':'Время отправки задания', 'od.timeHint':'Предупреждение — накануне в 18:00. Срок задания — 3 дня.',
  'od.save':'💾 Сохранить', 'od.saved':'Сохранено: {n} группо-дней, {h} заданий', 'od.saved0':'Ничего не добавлено — в эти дни у групп нет уроков или день уже отмечен.',
  'od.list':'Отмеченные дни', 'od.none':'Пока нет отмеченных дней.', 'od.del':'🗑 Отменить', 'od.delQ':'Отменить отметку? Неотправленное задание тоже удалится.',
  'od.pre':'✉️ предупреждение отправлено', 'od.sent':'✅ задание отправлено', 'od.wait':'⏳ ожидает', 'od.by':'отметил(а): {n}', 'od.hw':'задание',
  'od.e.reason':'Укажите причину', 'od.e.groups':'Выберите хотя бы одну группу', 'od.e.date':'Выберите дату', 'od.e.range':'Период не более 31 дня', 'od.today':'сегодня', 'od.tomorrow':'завтра' },
en:{ 'od.k.memory':'Memory cards', 'od.k.tone':'Tones', 'od.k.write':'Writing', 'od.k.speed':'Speed', 'od.k.build':'Character building', 'od.k.dict':'Dictation', 'a.tab.off':'No-class days', 'od.title':'📅 No-class days',
  'od.hint':'Mark holidays, vacations or a sick teacher here. On that day the bot sends no reminders or attendance alerts and nobody is marked absent. Students get a notice in advance and, optionally, homework.',
  'od.new':'➕ Mark a day', 'od.from':'Date', 'od.to':'until (optional)', 'od.rangeHint':'For a range, each group only gets its own class days.',
  'od.reason':'Reason', 'od.r.holiday':'🎉 Holiday', 'od.r.vacation':'🏖 Vacation', 'od.r.sick':'🤒 Teacher sick', 'od.r.event':'🏫 Event', 'od.r.other':'✏️ Other', 'od.reasonPh':'e.g. Independence Day',
  'od.groups':'Groups', 'od.all':'🌐 All groups (admin)', 'od.note':'Note for students', 'od.notePh':'e.g. Next class on Thursday as usual.',
  'od.busy':'🎮 Keep students busy', 'od.t.review':'🔁 Review past lessons', 'od.t.next':'🆕 Pre-learn next lesson words', 'od.t.none':'💬 Message only',
  'od.kinds':'Tasks (HSK Memory)', 'od.lv':'Level', 'od.ls':'Lesson(s)', 'od.lsAuto':'With several groups, the lesson is taken from each group\'s latest lesson summary.',
  'od.notify':'Send students a Telegram message', 'od.time':'Homework send time', 'od.timeHint':'Notice: the day before at 18:00. Homework due in 3 days.',
  'od.save':'💾 Save', 'od.saved':'Saved: {n} group-days, {h} homework', 'od.saved0':'Nothing added — no classes on those days or already marked.',
  'od.list':'Marked days', 'od.none':'No marked days yet.', 'od.del':'🗑 Cancel', 'od.delQ':'Cancel this mark? Unsent homework is removed too.',
  'od.pre':'✉️ notice sent', 'od.sent':'✅ homework sent', 'od.wait':'⏳ waiting', 'od.by':'by {n}', 'od.hw':'homework',
  'od.e.reason':'Enter a reason', 'od.e.groups':'Choose at least one group', 'od.e.date':'Choose a date', 'od.e.range':'Max 31 days', 'od.today':'today', 'od.tomorrow':'tomorrow' },
zh:{ 'od.k.memory':'记忆卡', 'od.k.tone':'声调', 'od.k.write':'书写', 'od.k.speed':'速度', 'od.k.build':'拼字', 'od.k.dict':'听写', 'a.tab.off':'停课日', 'od.title':'📅 停课日',
  'od.hint':'节假日、放假或老师生病时，在这里标记。当天机器人不发提醒和考勤警告，也不记缺勤。学生会提前收到通知，也可以布置在家完成的任务。',
  'od.new':'➕ 标记停课', 'od.from':'日期', 'od.to':'至（可选）', 'od.rangeHint':'选择时间段时，每个班只标记它自己的上课日。',
  'od.reason':'原因', 'od.r.holiday':'🎉 节日', 'od.r.vacation':'🏖 放假', 'od.r.sick':'🤒 老师生病', 'od.r.event':'🏫 活动', 'od.r.other':'✏️ 其他', 'od.reasonPh':'例如：独立日',
  'od.groups':'班级', 'od.all':'🌐 全部班级（管理员）', 'od.note':'给学生的说明', 'od.notePh':'例如：下次课周四照常上。',
  'od.busy':'🎮 给学生布置任务', 'od.t.review':'🔁 复习前几课', 'od.t.next':'🆕 预习下一课生词', 'od.t.none':'💬 只发通知',
  'od.kinds':'练习（HSK 记忆）', 'od.lv':'级别', 'od.ls':'课', 'od.lsAuto':'选择多个班时，按各班最近的课堂总结自动确定课次。',
  'od.notify':'通过 Telegram 通知学生', 'od.time':'任务发送时间', 'od.timeHint':'前一天 18:00 发停课通知。任务期限 3 天。',
  'od.save':'💾 保存', 'od.saved':'已保存：{n} 个班·天，{h} 个任务', 'od.saved0':'没有新增——这些日子没有课或已标记。',
  'od.list':'已标记', 'od.none':'暂无。', 'od.del':'🗑 取消', 'od.delQ':'取消停课标记？未发送的任务也会删除。',
  'od.pre':'✉️ 已提前通知', 'od.sent':'✅ 任务已发送', 'od.wait':'⏳ 等待中', 'od.by':'标记人：{n}', 'od.hw':'任务',
  'od.e.reason':'请填写原因', 'od.e.groups':'请至少选择一个班', 'od.e.date':'请选择日期', 'od.e.range':'最多 31 天', 'od.today':'今天', 'od.tomorrow':'明天' }
});

const tr=(uz,ru,en,zh)=>({uz,ru,en,zh}[CI.lang]||uz);
const KINDS = [['memory', '🃏'], ['tone', '🎵'], ['write', '✍️'], ['speed', '⚡'], ['build', '🧩'], ['dict', '🎧']];
const REASONS = ['holiday', 'vacation', 'sick', 'event', 'other'];
let D = null, F = null;
const S = () => F;

const loadBase = () => window.HSK_BASE ? Promise.resolve(window.HSK_BASE) : new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = '../hsk-xotira/js/data.js?v=20261226'; s.onload = () => ok(window.HSK_BASE); s.onerror = no; document.head.appendChild(s);
});
function lessonsOf(L){
  const B = window.HSK_BASE; if(!B) return [];
  const li = B.fields.indexOf('level'), ls = B.fields.indexOf('lessons'), s = new Set();
  B.rows.forEach(r => { if(r[li] === L) (r[ls] || []).forEach(x => s.add(x)); });
  return [...s].sort((a, b) => a - b);
}
const UZ_M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], UZ_W = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const dayStr = d => { const x = new Date(d + 'T00:00:00');
  if(!CI.lang || CI.lang === 'uz') return x.getDate() + '-' + UZ_M[x.getMonth()] + ', ' + UZ_W[x.getDay()];
  return x.toLocaleDateString(CI.lang === 'zh' ? 'zh-CN' : CI.lang === 'ru' ? 'ru-RU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'long' }); };
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

A.drawOff = async () => {
  A.detach && A.detach();
  const app = document.getElementById('app');
  app.innerHTML = A.shell(`<div class="card muted">⏳</div>`);
  try{ [D] = await Promise.all([CI.sbRpc('t_offdays', {}), loadBase().catch(() => null)]); }
  catch(e){ $('#att-body').innerHTML = `<div class="card err">${esc(CI.errMsg(e))}</div>`; return; }
  const tomorrow = addDays(D.today, 1);
  if(!F) F = { from: tomorrow, to: '', reason: 'holiday', text: '', codes: new Set(D.groups.length === 1 ? [D.groups[0].code] : []), all: false, note: '', task: 'review', kinds: new Set(['memory', 'tone', 'write']), notify: true, rate:'weekly', time: '09:00', lv: null, ls: new Set() };
  draw();
};

function oneGroup(){
  if(F.all || F.codes.size !== 1) return null;
  return D.groups.find(g => g.code === [...F.codes][0]) || null;
}
function prefillLessons(){
  const g = oneGroup(); if(!g) return;
  const last = g.last || {}, lv = last.level || g.level || 1;
  if(F.lv && F.lvFor === g.code) return;
  F.lv = lv; F.lvFor = g.code;
  const all = lessonsOf(lv), cur = last.lesson || 0;
  if(F.task === 'next'){ const nx = all.find(x => x > cur) || all[0]; F.ls = new Set(nx ? [nx] : []); }
  else { const prev = all.filter(x => x <= (cur || all[0] || 1)).slice(-2); F.ls = new Set(prev.length ? prev : all.slice(0, 1)); }
}

function draw(){
  prefillLessons();
  const g1 = oneGroup(), uzOnly = [...F.codes].every(c => (D.groups.find(g => g.code === c) || {}).lang === 'uz') && F.codes.size && !F.all;
  const body = $('#att-body');
  body.innerHTML = `
  <div class="card">
    <h2 style="margin-top:0">${T('title')}</h2>
    <p class="muted">${T('hint')}</p>
  </div>
  <div class="card">
    <h3 style="margin-top:0">${T('new')}</h3>
    <div class="row">
      <div><label>${T('from')}</label><input type="date" id="od-from" min="${D.today}" value="${esc(F.from)}"></div>
      <div><label>${T('to')}</label><input type="date" id="od-to" min="${D.today}" value="${esc(F.to)}"></div>
    </div>
    <p class="muted" style="font-size:12.5px;margin:4px 0 0">${tr('Oraliqda faqat jadvaldagi darslar olinadi. Jadvalsiz guruhlar o‘tkazib yuboriladi.','Только занятия по расписанию. Группы без расписания пропускаются.','Only scheduled classes. Groups without a schedule are skipped.','仅选有课日期，跳过无课表班级。')}</p>
    <label class="mt">${T('reason')}</label>
    <div class="flex" style="gap:6px;flex-wrap:wrap">${REASONS.map(r => `<button class="${F.reason === r ? 'btn-p' : 'btn-ghost'} btn-sm" data-r="${r}">${T('r.' + r)}</button>`).join('')}</div>
    <input id="od-text" class="mt" maxlength="80" placeholder="${esc(T('reasonPh'))}" value="${esc(F.text)}">
    <label class="mt">${T('groups')}</label>
    ${D.admin ? `<label class="chk"><input type="checkbox" id="od-all" ${F.all ? 'checked' : ''}> <b>${T('all')}</b></label>` : ''}
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px;${F.all ? 'opacity:.4;pointer-events:none' : ''}">
      ${D.groups.map(g => `<label class="chk" style="margin:0"><input type="checkbox" data-g="${esc(g.code)}" ${F.codes.has(g.code) ? 'checked' : ''}> ${esc(g.name)}${g.lang === 'uz' ? ' 🇺🇿' : ''}</label>`).join('')}
    </div>
    <label class="mt">${T('note')}</label>
    <textarea id="od-note" rows="2" maxlength="600" placeholder="${esc(T('notePh'))}">${esc(F.note)}</textarea>
    <label class="chk mt"><input type="checkbox" id="od-notify" ${F.notify ? 'checked' : ''}> ${T('notify')}</label>
    <div style="${F.notify ? '' : 'opacity:.45;pointer-events:none'}">
      <label class="mt">${T('busy')}</label>
      <div class="flex" style="gap:6px;flex-wrap:wrap">${['review', 'next', 'none'].map(k => `<button class="${F.task === k ? 'btn-p' : 'btn-ghost'} btn-sm" data-t="${k}" ${uzOnly && k !== 'none' ? 'disabled' : ''}>${T('t.' + k)}</button>`).join('')}</div>
      ${F.task !== 'none' && !uzOnly ? `
        <label class="mt">${T('kinds')}</label>
        <div class="flex" style="gap:6px;flex-wrap:wrap">${KINDS.map(([k, i]) => `<button class="${F.kinds.has(k) ? 'btn-p' : 'btn-ghost'} btn-sm" data-k="${k}">${i} ${T('k.' + k)}</button>`).join('')}</div>
        ${g1 ? `<div class="row mt"><div style="flex:0 0 110px"><label>${T('lv')}</label><select id="od-lv">${[1, 2, 3, 4, 5, 6].filter(l => lessonsOf(l).length).map(l => `<option ${l === F.lv ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
          <div><label>${T('ls')}</label><div class="flex" style="gap:4px;flex-wrap:wrap">${lessonsOf(F.lv).map(n => `<button class="${F.ls.has(n) ? 'btn-p' : 'btn-ghost'} btn-xs" data-ls="${n}" style="min-width:34px">${n}</button>`).join('')}</div></div></div>`
          : `<p class="muted" style="font-size:12.5px">${T('lsAuto')}</p>`}` : ''}
      <label class="mt">${tr('Vazifa takrorlanishi','Периодичность','Frequency','作业频率')}
      <select id="od-rate" ${F.task==='none'?'disabled':''}>${[['daily',tr('Har dars kuni','В каждый учебный день','Each class day','每个上课日')],['weekly',tr('Har 7 kunda birinchi dars','Первое занятие каждые 7 дней','First class each 7 days','每七天第一节课')],['once',tr('Bir marta','Один раз','Once','一次')]].map(([k,v])=>`<option value="${k}" ${F.rate===k?'selected':''}>${v}</option>`).join('')}</select></label>
      <div class="row mt"><div style="flex:0 0 150px"><label>${T('time')}</label><input type="time" id="od-time" value="${esc(F.time)}"></div></div>
      <p class="muted" style="font-size:12.5px;margin:4px 0 0">${tr('Bir chatga bitta umumiy xabar. Vazifalar tanlangan vaqtdan boshlab 10 daqiqa ichida navbatga qo‘shiladi.','Одно объявление на чат. Проверка каждые 10 минут.','One notice per chat. Tasks are checked every 10 minutes.','每个聊天一条通知，每十分钟检查作业。')}</p>
    </div>
    <div class="mt"><button class="btn-p" id="od-save">${T('save')}</button></div>
  </div>
  <div class="card"><h3 style="margin-top:0">${T('list')}</h3>${listHTML()}</div>`;

  const keep = () => { F.rate=$('#od-rate')?.value||F.rate; F.from = $('#od-from').value; F.to = $('#od-to').value; F.text = $('#od-text').value; F.note = $('#od-note').value; const tm = $('#od-time'); if(tm) F.time = tm.value || F.time; };
  body.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { keep(); F.reason = b.dataset.r; draw(); });
  body.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { keep(); F.task = b.dataset.t; F.lvFor = null; draw(); });
  body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { keep(); const k = b.dataset.k; F.kinds.has(k) ? (F.kinds.size > 1 && F.kinds.delete(k)) : F.kinds.add(k); draw(); });
  body.querySelectorAll('[data-ls]').forEach(b => b.onclick = () => { keep(); const n = +b.dataset.ls; F.ls.has(n) ? (F.ls.size > 1 && F.ls.delete(n)) : (F.ls.size < 4 && F.ls.add(n)); draw(); });
  body.querySelectorAll('[data-g]').forEach(c => c.onchange = () => { keep(); c.checked ? F.codes.add(c.dataset.g) : F.codes.delete(c.dataset.g); F.lvFor = null; draw(); });
  const all = $('#od-all'); if(all) all.onchange = () => { keep(); F.all = all.checked; draw(); };
  $('#od-notify').onchange = e => { keep(); F.notify = e.target.checked; draw(); };
  const lv = $('#od-lv'); if(lv) lv.onchange = () => { keep(); F.lv = +lv.value; const l = lessonsOf(F.lv); F.ls = new Set(l.slice(0, 1)); draw(); };
  $('#od-save').onclick = () => { keep(); save(); };
  body.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if(!await CI.confirm(T('delQ'), { danger: true })) return;
    try{ await CI.sbRpc('t_offday_del', { p_batch: b.dataset.del }); A.drawOff(); }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
  });
}

function listHTML(){
  if(!D.list.length) return `<p class="muted">${T('none')}</p>`;
  return D.list.map(x => {
    const rel = x.day === D.today ? ` · <b>${T('today')}</b>` : x.day === addDays(D.today, 1) ? ` · <b>${T('tomorrow')}</b>` : '';
    const st = x.items.every(i => i.sent) ? T('sent') : x.items.some(i => i.pre) ? T('pre') : T('wait');
    const past = x.day < D.today;
    return `<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;${past ? 'opacity:.55' : ''}">
      <div class="flex" style="justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
        <div><b>📅 ${esc(dayStr(x.day))}</b>${rel} — ${esc(x.reason)}</div>
        ${x.can_del && !past ? `<button class="btn-ghost btn-sm" data-del="${esc(x.batch)}">${T('del')}</button>` : ''}
      </div>
      <div style="font-size:13px;margin-top:4px">${x.all_groups ? '🌐 ' : '👥 '}${x.items.map(i => esc(i.name) + (i.hw ? ` <a href="../hsk-xotira/#hw/${esc(i.hw)}" target="_blank" rel="noopener">🎮</a>` : '')).join(', ')}</div>
      ${x.note ? `<div class="muted" style="font-size:13px;margin-top:2px">💬 ${esc(x.note)}</div>` : ''}
      <div class="muted" style="font-size:12px;margin-top:4px">${x.notify ? `${T('t.' + x.task)} · 🕒 ${esc(x.send_time)} · ${st}` : '🔕'}${x.by_name ? ' · ' + T('by', { n: esc(x.by_name) }) : ''}</div>
    </div>`;
  }).join('');
}

async function save(){
  if(!F.from) return CI.toast(T('e.date'), 'err');
  const reason = (F.text.trim() || (F.reason !== 'other' ? T('r.' + F.reason).replace(/^\S+\s/, '') : '')).trim();
  if(reason.length < 2) return CI.toast(T('e.reason'), 'err');
  if(!F.all && !F.codes.size) return CI.toast(T('e.groups'), 'err');
  const days = []; let d = F.from; const end = F.to && F.to > F.from ? F.to : F.from;
  while(d <= end){ days.push(d); d = addDays(d, 1); if(days.length > 31) return CI.toast(T('e.range'), 'err'); }
  const g1 = oneGroup();
  const btn = $('#od-save'); btn.disabled = true;
  try{
    const args = {p_rate:F.rate||'weekly',p_confirm:null,
      p_days: days, p_codes: F.all ? null : [...F.codes], p_reason: reason, p_note: F.note.trim(),
      p_task: F.notify ? F.task : 'none', p_kinds: [...F.kinds].map(k => ({ k })), p_notify: F.notify, p_time: F.time || '09:00',
      p_level: g1 && F.task !== 'none' ? F.lv : null, p_lessons: g1 && F.task !== 'none' ? [...F.ls] : null };
    const plan=await CI.sbRpc('t_break_plan',args);
    const prompt=[
      tr('Guruhlar','Группы','Groups','班级')+' · '+plan.groups+'  /  '+tr('Jadvalsiz','Без расписания','Unscheduled','无课表')+' · '+plan.skipped,
      tr('Umumiy xabarlar','Объявления','Notices','通知')+' · '+plan.summary,
      tr('Vazifa xabarlari','Уведомления о заданиях','Task messages','作业消息')+' · '+plan.tasks,
      tr('Jami Telegram xabarlari','Всего сообщений','Total messages','消息总数')+' · '+(plan.summary+plan.tasks),
      plan.paused?'⏸ Telegram':'',
      plan.blocked.length?tr('Xabar bormaydi','Нет доставки','No delivery','不发送')+' · '+plan.blocked.join(', '):''
    ].filter(Boolean).join('\n');
    if(!plan.n){btn.disabled=false;return CI.toast(T('saved0')+' · '+prompt,'err')}
    if(!await CI.confirm(esc(prompt),{ok:T('save')})){btn.disabled=false;return}
    const r=await CI.sbRpc('t_break_plan',{...args,p_confirm:plan});
    CI.toast(r.n ? T('saved', { n: r.n, h: r.hw || 0 }) : T('saved0'), r.n ? 'ok' : 'err');
    if(r.n){ F.text = ''; F.note = ''; F.to = ''; }
    A.drawOff();
  }catch(e){ CI.toast(CI.errMsg(e), 'err'); btn.disabled = false; }
}
})();
