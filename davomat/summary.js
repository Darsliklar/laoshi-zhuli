/* ============================================================================
   📨 DARSDAN KEYINGI XULOSA — «⏹ Darsni tugatish» dan keyin (yoki «📨 Dars xulosasi» tugmasi bilan) ochiladi.
   Laoshi tayyor matnni ko'radi, tahrirlaydi va bir bosishda yuboradi:
     • o'quvchilarga — HSK Xotira e'loni + Telegram bot (kelmaganlarga alohida matn)
     • ota-onalarga — botga ulanganlarga (farzandi kelmagan bo'lsa, ogohlantirish bilan)
     • guruhning Telegram chatiga — botni guruhga qo'shib «/ulash KOD» bilan ulanadi
   Mazmun: mavzu, darslikdagi o'sha dars so'zlari, uy vazifasi, doska rasmi (3 tagacha), «So'zlarni mashq qilish» tugmasi.
   Server: Supabase t_lesson_info / t_lesson_summary / t_group_chat_code (shared/sb.js orqali).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, A = window.ATT, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('ls.' + k, v);

CI.add({
uz:{ 'log.att.summary':'Dars xulosasi', 'ls.btn':'Dars xulosasi', 'ls.title':'Darsdan keyingi xulosa', 'ls.load':'Yuklanmoqda…', 'ls.noSb':"Bu guruh HSK Xotira bilan bog'lanmagan — xulosa yuborib bo'lmaydi.",
  'ls.cards':'🖨 Kartochkalar', 'ls.cardsS':'Kartochkalar', 'ls.level':'Daraja', 'ls.lesson':'Dars', 'ls.topic':'Mavzu', 'ls.words':"Yangi so'zlar", 'ls.wordsN':"{n} ta so'z (darslikdan)", 'ls.noWords':"So'zsiz", 'ls.hw':'Uy vazifasi', 'ls.hwExtra':"Qo'shimcha (ixtiyoriy)", 'ls.hwExtraPh':"Masalan: 25-betdagi 3-mashq",
  'ls.photos':'Doska rasmi', 'ls.addPhoto':"📷 Rasm qo'shish", 'ls.msgLang':'Xabar tili', 'ls.preview':'Xabar (tahrirlash mumkin)', 'ls.absPreview':'Kelmaganlarga', 'ls.regen':'↻ Qayta tuzish',
  'ls.to':'Kimga', 'ls.toSt':"O'quvchilarga — ilovada hammaga, Telegramda {n} kishi", 'ls.toAbs':'Kelmaganlarga alohida matn ({n} kishi)', 'ls.toPar':'Ota-onalarga ({n} ta ulangan)', 'ls.toChat':'Guruh Telegram chatiga', 'ls.chatOn':'ulangan: {t}', 'ls.chatOff':'ulanmagan',
  'ls.link':'Ulash', 'ls.unlink':'Uzish', 'ls.linkHow':"1) @{bot} ni guruh chatiga qo'shing.<br>2) Guruhda shu buyruqni yozing: <b class=\"code\">/ulash {code}</b><br>Kod 24 soat amal qiladi. Ulangach, shu oynani qayta oching.",
  'ls.send':'📨 Yuborish', 'ls.skip':"Hozir emas", 'ls.sent':'✅ Yuborildi: {s} o\'quvchi, {p} ota-ona{c}', 'ls.sentChat':', guruh chati', 'ls.e.empty':"Xabar bo'sh", 'ls.e.fast':'Hozirgina yuborildi — 2 daqiqadan keyin qayta urinib ko\'ring', 'ls.last':'Oxirgi xulosa: {d} · HSK {l}, {n}-dars', 'ls.maxPhotos':"Ko'pi bilan 3 ta rasm", 'ls.cu':"📝 Kelmaganlarga shu dars so'zlaridan shaxsiy vazifa (5 kun)", 'ls.tgSt':'📲 ulangan: {ok} · ⛔ bloklagan: {bl} · ulanmagan: {no}', 'ls.tgWho':'Kimlar?', 'ls.sched':'🗓 Dars jadvali', 'ls.time':'Soat', 'ls.warm':"⏰ Dars oldidan eslatma (2 soat oldin, Telegramda — o'tgan dars so'zlarini takrorlash)", 'ls.schedSave':'Saqlash', 'ls.room':'Xona', 'ls.roomPh':'ixtiyoriy, masalan 204', 'ls.prep':"🔔 Darsdan 5 daqiqa oldin menga eslatma (guruh, soat, xona + QR davomat tugmasi)", 'ls.schedAuto':"davomatdan taxmin qilingan, tekshirib saqlang (saqlanguncha o'quvchilarga dars oldidan eslatma bormaydi)", 'ls.schedOk':'Jadval saqlandi', 'ls.days':'Du,Se,Ch,Pa,Ju,Sh,Ya', 'ls.sentCu':' · {n} kishiga vazifa', 'ls.part':'Qism', 'ls.partAll':'Butun dars', 'ls.parts':"🔢 Darsni matnlar bo'yicha qismlab o'taman (HSK 1: 3 qism, HSK 2–3: 4 qism) — eslatma, /zuoye va kartochkalar qism bo'yicha", 'ls.pe':"✏️ Qismlarni o'zgartirish", 'ls.peHint':"So'zlar darslikdagi tartibda. Ikki so'z orasidagi ✂ ni bosib qism chegarasini qo'ying yoki olib tashlang (1–4 qism). O'zgarish barcha laoshilar uchun bir xil bo'ladi.", 'ls.peSave':'Saqlash', 'ls.peReset':'Asl holiga qaytarish', 'ls.peBy':"Oxirgi o'zgartirgan: {n}", 'ls.peMax':'Ko\'pi bilan 4 qism', 'ls.peOk':'Qismlar saqlandi' },
ru:{ 'log.att.summary':'Итоги урока', 'ls.btn':'Итоги урока', 'ls.title':'Итоги урока', 'ls.load':'Загрузка…', 'ls.noSb':'Группа не связана с HSK Xotira — отправить итоги нельзя.',
  'ls.cards':'🖨 Карточки', 'ls.cardsS':'Карточки', 'ls.level':'Уровень', 'ls.lesson':'Урок', 'ls.topic':'Тема', 'ls.words':'Новые слова', 'ls.wordsN':'{n} слов (из учебника)', 'ls.noWords':'Без слов', 'ls.hw':'Домашнее задание', 'ls.hwExtra':'Дополнительно (необязательно)', 'ls.hwExtraPh':'Например: упр. 3 на стр. 25',
  'ls.photos':'Фото доски', 'ls.addPhoto':'📷 Добавить фото', 'ls.msgLang':'Язык сообщения', 'ls.preview':'Сообщение (можно править)', 'ls.absPreview':'Отсутствовавшим', 'ls.regen':'↻ Собрать заново',
  'ls.to':'Кому', 'ls.toSt':'Ученикам — в приложении всем, в Telegram {n}', 'ls.toAbs':'Отсутствовавшим — отдельный текст ({n})', 'ls.toPar':'Родителям ({n} подключено)', 'ls.toChat':'В Telegram-чат группы', 'ls.chatOn':'подключён: {t}', 'ls.chatOff':'не подключён',
  'ls.link':'Подключить', 'ls.unlink':'Отключить', 'ls.linkHow':'1) Добавьте @{bot} в чат группы.<br>2) Напишите в группе: <b class="code">/ulash {code}</b><br>Код действует 24 часа. После подключения откройте это окно заново.',
  'ls.send':'📨 Отправить', 'ls.skip':'Не сейчас', 'ls.sent':'✅ Отправлено: {s} учеников, {p} родителей{c}', 'ls.sentChat':', чат группы', 'ls.e.empty':'Сообщение пустое', 'ls.e.fast':'Только что отправлено — попробуйте через 2 минуты', 'ls.last':'Последние итоги: {d} · HSK {l}, урок {n}', 'ls.maxPhotos':'Не больше 3 фото', 'ls.cu':'📝 Отсутствовавшим — личное задание по словам урока (5 дней)', 'ls.tgSt':'📲 подключено: {ok} · ⛔ заблокировали: {bl} · не подключены: {no}', 'ls.tgWho':'Кто?', 'ls.sched':'🗓 Расписание', 'ls.time':'Время', 'ls.warm':'⏰ Напоминание перед уроком (за 2 часа, в Telegram — повторить слова прошлого урока)', 'ls.schedSave':'Сохранить', 'ls.room':'Кабинет', 'ls.roomPh':'необязательно, напр. 204', 'ls.prep':'🔔 Напоминать мне за 5 минут до урока (группа, время, кабинет + кнопка QR)', 'ls.schedAuto':'угадано по посещаемости — проверьте и сохраните', 'ls.schedOk':'Расписание сохранено', 'ls.days':'Пн,Вт,Ср,Чт,Пт,Сб,Вс', 'ls.sentCu':' · задание {n} ученикам', 'ls.part':'Часть', 'ls.partAll':'Весь урок', 'ls.parts':'🔢 Прохожу урок по частям (по текстам учебника) — напоминания, /zuoye и карточки по частям', 'ls.pe':'✏️ Изменить части', 'ls.peHint':'Слова в порядке учебника. Нажмите ✂ между словами, чтобы поставить или убрать границу (1–4 части). Изменение общее для всех учителей.', 'ls.peSave':'Сохранить', 'ls.peReset':'Вернуть как было', 'ls.peBy':'Последнее изменение: {n}', 'ls.peMax':'Не больше 4 частей', 'ls.peOk':'Части сохранены' },
en:{ 'log.att.summary':'Lesson summary', 'ls.btn':'Lesson summary', 'ls.title':'Lesson summary', 'ls.load':'Loading…', 'ls.noSb':'This group is not linked to HSK Memory — cannot send a summary.',
  'ls.cards':'🖨 Flashcards', 'ls.cardsS':'Flashcards', 'ls.level':'Level', 'ls.lesson':'Lesson', 'ls.topic':'Topic', 'ls.words':'New words', 'ls.wordsN':'{n} words (from the textbook)', 'ls.noWords':'No words', 'ls.hw':'Homework', 'ls.hwExtra':'Extra (optional)', 'ls.hwExtraPh':'E.g. exercise 3 on page 25',
  'ls.photos':'Board photo', 'ls.addPhoto':'📷 Add photo', 'ls.msgLang':'Message language', 'ls.preview':'Message (editable)', 'ls.absPreview':'For absent students', 'ls.regen':'↻ Rebuild',
  'ls.to':'Send to', 'ls.toSt':'Students — everyone in the app, {n} on Telegram', 'ls.toAbs':'Absent students — separate text ({n})', 'ls.toPar':'Parents ({n} linked)', 'ls.toChat':'Group Telegram chat', 'ls.chatOn':'linked: {t}', 'ls.chatOff':'not linked',
  'ls.link':'Link', 'ls.unlink':'Unlink', 'ls.linkHow':'1) Add @{bot} to the group chat.<br>2) Send in the group: <b class="code">/ulash {code}</b><br>The code is valid for 24 hours. Reopen this window after linking.',
  'ls.send':'📨 Send', 'ls.skip':'Not now', 'ls.sent':'✅ Sent: {s} students, {p} parents{c}', 'ls.sentChat':', group chat', 'ls.e.empty':'The message is empty', 'ls.e.fast':'Just sent — try again in 2 minutes', 'ls.last':'Last summary: {d} · HSK {l}, lesson {n}', 'ls.maxPhotos':'Up to 3 photos', 'ls.cu':'📝 Absent students get a personal task on this lesson\'s words (5 days)', 'ls.tgSt':'📲 linked: {ok} · ⛔ blocked: {bl} · not linked: {no}', 'ls.tgWho':'Who?', 'ls.sched':'🗓 Class schedule', 'ls.time':'Time', 'ls.warm':'⏰ Reminder before class (2 hours before, on Telegram — review last lesson\'s words)', 'ls.schedSave':'Save', 'ls.room':'Room', 'ls.roomPh':'optional, e.g. 204', 'ls.prep':'🔔 Remind me 5 minutes before class (group, time, room + QR button)', 'ls.schedAuto':'guessed from attendance — check and save', 'ls.schedOk':'Schedule saved', 'ls.days':'Mo,Tu,We,Th,Fr,Sa,Su', 'ls.sentCu':' · task for {n}', 'ls.part':'Part', 'ls.partAll':'Whole lesson', 'ls.parts':'🔢 I teach each lesson in parts (by textbook texts) — reminders, /zuoye and cards by part', 'ls.pe':'✏️ Edit parts', 'ls.peHint':'Words in textbook order. Tap ✂ between two words to add or remove a part boundary (1–4 parts). The change is shared by all teachers.', 'ls.peSave':'Save', 'ls.peReset':'Restore original', 'ls.peBy':'Last changed by {n}', 'ls.peMax':'At most 4 parts', 'ls.peOk':'Parts saved' },
zh:{ 'log.att.summary':'课后总结', 'ls.btn':'课后总结', 'ls.title':'课后总结', 'ls.load':'加载中…', 'ls.noSb':'该班未关联HSK记忆，无法发送总结。',
  'ls.cards':'🖨 生词卡片', 'ls.cardsS':'生词卡片', 'ls.level':'级别', 'ls.lesson':'课', 'ls.topic':'主题', 'ls.words':'生词', 'ls.wordsN':'{n}个生词（课本）', 'ls.noWords':'不发生词', 'ls.hw':'作业', 'ls.hwExtra':'补充（选填）', 'ls.hwExtraPh':'例如：第25页练习3',
  'ls.photos':'板书照片', 'ls.addPhoto':'📷 添加照片', 'ls.msgLang':'消息语言', 'ls.preview':'消息（可修改）', 'ls.absPreview':'发给缺课学生', 'ls.regen':'↻ 重新生成',
  'ls.to':'发送给', 'ls.toSt':'学生——App内全部，Telegram {n}人', 'ls.toAbs':'缺课学生单独发送（{n}人）', 'ls.toPar':'家长（已绑定{n}个）', 'ls.toChat':'班级Telegram群', 'ls.chatOn':'已绑定：{t}', 'ls.chatOff':'未绑定',
  'ls.link':'绑定', 'ls.unlink':'解绑', 'ls.linkHow':'1) 把 @{bot} 拉进班级群。<br>2) 在群里发送：<b class="code">/ulash {code}</b><br>代码24小时内有效。绑定后重新打开此窗口。',
  'ls.send':'📨 发送', 'ls.skip':'暂不', 'ls.sent':'✅ 已发送：学生{s}人，家长{p}人{c}', 'ls.sentChat':'，班级群', 'ls.e.empty':'消息为空', 'ls.e.fast':'刚刚已发送，请2分钟后再试', 'ls.last':'上次总结：{d} · HSK {l} 第{n}课', 'ls.maxPhotos':'最多3张照片', 'ls.cu':'📝 给缺课学生布置本课生词的个人作业（5天）', 'ls.tgSt':'📲 已绑定：{ok} · ⛔ 已屏蔽：{bl} · 未绑定：{no}', 'ls.tgWho':'名单', 'ls.sched':'🗓 上课时间', 'ls.time':'时间', 'ls.warm':'⏰ 课前提醒（提前2小时，Telegram——复习上节课生词）', 'ls.schedSave':'保存', 'ls.room':'教室', 'ls.roomPh':'选填，如204', 'ls.prep':'🔔 课前5分钟提醒我（班级、时间、教室＋二维码考勤按钮）', 'ls.schedAuto':'根据考勤推测，请核对并保存', 'ls.schedOk':'已保存', 'ls.days':'一,二,三,四,五,六,日', 'ls.sentCu':' · {n}人收到作业', 'ls.part':'部分', 'ls.partAll':'整课', 'ls.parts':'🔢 按课文分部分上课——提醒、/zuoye和卡片按部分', 'ls.pe':'✏️ 调整部分', 'ls.peHint':'生词按课本顺序排列。点击两个词之间的 ✂ 添加或取消分界（1–4部分）。修改对所有老师生效。', 'ls.peSave':'保存', 'ls.peReset':'恢复原样', 'ls.peBy':'最后修改：{n}', 'ls.peMax':'最多4部分', 'ls.peOk':'已保存' }
});

/* Xabar shablonlari — laoshi tanlagan tilda (o'zbek guruhidagi xitoyliklar uchun — xitoycha) */
const TPL = {
  uz: { head: '📚 Bugungi dars — {d}', topic: '📖 Mavzu: {t}', words: '🈶 HSK {l}, {n}-dars{q} — yangi so\'zlar:', part: ' ({p}/{t}-qism)', hw: '📝 Uy vazifasi: {t}', due: ' (muddat: {d})', play: '👇 So\'zlarni HSK Xotira\'da mashq qiling!', abs: '⚠️ Siz bugungi darsda bo\'lmadingiz — mana nima o\'tildi:', more: '… va yana {n} ta so\'z' },
  ru: { head: '📚 Сегодняшний урок — {d}', topic: '📖 Тема: {t}', words: '🈶 HSK {l}, урок {n}{q} — новые слова:', part: ' (часть {p}/{t})', hw: '📝 Домашнее задание: {t}', due: ' (срок: {d})', play: '👇 Повторите слова в HSK Xotira!', abs: '⚠️ Вас не было на уроке — вот что мы прошли:', more: '… и ещё {n} слов' },
  zh: { head: '📚 今天的课 — {d}', topic: '📖 主题：{t}', words: '🈶 HSK {l} 第{n}课{q} — 生词：', part: '（第{p}/{t}部分）', hw: '📝 作业：{t}', due: '（截止：{d}）', play: '👇 去HSK记忆练习生词吧！', abs: '⚠️ 你今天没来上课，这是今天学的内容：', more: '……还有{n}个词' }
};
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);

let BASE = null;
const loadBase = () => BASE ? Promise.resolve(BASE) : new Promise((ok, no) => {
  if(window.HSK_BASE){ BASE = window.HSK_BASE; return ok(BASE); }
  const s = document.createElement('script'); s.src = '../hsk-xotira/js/data.js?v=20261220'; s.onload = () => { BASE = window.HSK_BASE; ok(BASE); }; s.onerror = no; document.head.appendChild(s);
}).then(b => window.HSK_PARTS ? b : new Promise(ok => { const s = document.createElement('script'); s.src = '../hsk-xotira/js/parts.js?v=2'; s.onload = s.onerror = () => ok(b); document.head.appendChild(s); }))
  .then(b => window.HSK_PARTS_READY ? b : new Promise(ok => { const s = document.createElement('script'); s.src = '../hsk-xotira/js/parts-live.js?v=1'; s.onload = () => Promise.race([window.HSK_PARTS_READY, new Promise(r => setTimeout(r, 2500))]).then(() => ok(b)); s.onerror = () => ok(b); document.head.appendChild(s); }));
const partsOf = (L, ls) => ((window.HSK_PARTS || {})[L + '.' + ls] || []);
function lessonWords(L, ls, pt){
  if(!BASE || !L || !ls) return [];
  const F = BASE.fields, ix = k => F.indexOf(k), P = pt ? partsOf(L, ls)[pt - 1] : null;
  if(P){ const m = new Map(); BASE.rows.forEach(r => { if(r[ix('level')] === L && r[ix('type')] === 'w' && P.includes(r[ix('hanzi')]) && !m.has(r[ix('hanzi')])) m.set(r[ix('hanzi')], r); });
    return P.filter(h => m.has(h)).map(h => m.get(h)).map(r => ({ h: r[ix('hanzi')], p: r[ix('pinyin')], uz: String(r[ix('uz')] || '').split(/[;,]/)[0].trim(), en: String(r[ix('en')] || '').split(/[;,]/)[0].trim() })); }
  return BASE.rows.filter(r => r[ix('level')] === L && (r[ix('lessons')] || []).includes(ls) && r[ix('type')] === 'w')
    .map(r => ({ h: r[ix('hanzi')], p: r[ix('pinyin')], uz: String(r[ix('uz')] || '').split(/[;,]/)[0].trim(), en: String(r[ix('en')] || '').split(/[;,]/)[0].trim() }));
}
function lessonsOf(L){
  if(!BASE) return [];
  const F = BASE.fields, li = F.indexOf('level'), ls = F.indexOf('lessons'), s = new Set();
  BASE.rows.forEach(r => { if(r[li] === L) (r[ls] || []).forEach(x => s.add(x)); });
  return [...s].sort((a, b) => a - b);
}
// Rasmni kichraytirish: eng uzun tomoni 1600px, JPEG 0.82 → odatda 150–350 KB
const shrink = file => new Promise((ok, no) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82)); };
  img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); }; img.src = url;
});

// Guruh nomidan jadvalni taxmin qilish: «16:00 seshanba-payshanba-shanba», «周一三五9:00», «周2/4/6»
function guessSched(name){
  const s = String(name || '').toLowerCase(), days = new Set();
  const UZ = [['dush', 1], ['sesh', 2], ['chor', 3], ['pay', 4], ['jum', 5], ['shan', 6], ['yak', 7]];
  UZ.forEach(([k, d]) => { if(s.includes(k)) days.add(d); });
  const zh = s.match(/周([一二三四五六日天1-7\/、,，]+)/);
  if(zh) [...zh[1]].forEach(c => { const d = '一二三四五六'.indexOf(c) + 1 || ('日天'.includes(c) ? 7 : +c || 0); if(d >= 1 && d <= 7) days.add(d); });
  const tm = (s.match(/(\d{1,2})[:.](\d{2})/) || []);
  return { days: [...days].sort(), time: tm[1] ? tm[1].padStart(2, '0') + ':' + tm[2] : '', warm: true };
}
/* ✏️ Qism chegaralarini o'zgartirish (barcha laoshilar uchun umumiy; server: t_parts_info / t_parts_set / t_parts_reset) */
async function partsEditor(L, ls, done){
  const key = L + '.' + ls;
  const m = CI.modal({ title: `✏️ HSK ${L} · ${ls}-dars`, wide: true, html: `<p class="muted">${T('load')}</p>`, sticky: true,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: T('peReset'), cls: 'btn-ghost', keep: true, fn: () => { save(true); return false; } }, { label: '💾 ' + T('peSave'), cls: 'btn-p', keep: true, fn: () => { save(false); return false; } }] });
  const body = m.el.querySelector('.m-body');
  let info; try{ info = await CI.sbRpc('t_parts_info', { p_level: L, p_lesson: ls }); }catch(e){ body.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; return; }
  const words = (info.parts || []).flat(); let cuts = []; let n = 0; (info.parts || []).forEach(p => { cuts.push(n); n += p.length; });
  const COL = ['#e3f3eb', '#e6eefc', '#fdf0d9', '#f6e3f1'];
  const draw = () => {
    let pi = -1;
    body.innerHTML = `<p class="muted" style="font-size:13.5px">${T('peHint')}</p>${info.edited && info.by ? `<p class="muted" style="font-size:12.5px">${esc(T('peBy', { n: info.by }))}</p>` : ''}
      <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;line-height:1">${words.map((w, i) => { const cut = cuts.includes(i); if(cut) pi++;
        return (i ? `<button class="btn-ghost btn-xs" data-cut="${i}" title="✂" style="padding:4px 3px;min-width:18px;${cut ? 'background:#00744a;color:#fff;border-color:#00744a' : 'opacity:.45'}">${cut ? '✂' : '·'}</button>` : '') +
          (cut ? `<b style="font-size:12px;color:#00744a;margin:0 2px">${pi + 1}-qism</b>` : '') +
          `<span style="background:${COL[pi % 4]};border-radius:8px;padding:6px 9px;font:18px var(--serif,serif)">${esc(w)}</span>`; }).join('')}</div>
      <p class="muted" style="font-size:12.5px;margin-top:10px">${cuts.map((c, i) => `${i + 1}-qism: ${(cuts[i + 1] ?? words.length) - c} ta`).join(' · ')}</p>`;
    body.querySelectorAll('[data-cut]').forEach(b => b.onclick = () => { const i = +b.dataset.cut;
      if(cuts.includes(i)) cuts = cuts.filter(x => x !== i); else { if(cuts.length >= 4) return CI.toast(T('peMax'), 'warn'); cuts = cuts.concat(i).sort((a, b) => a - b); }
      draw(); });
  };
  async function save(reset){
    try{
      const r = reset ? await CI.sbRpc('t_parts_reset', { p_level: L, p_lesson: ls }) : await CI.sbRpc('t_parts_set', { p_level: L, p_lesson: ls, p_cuts: cuts.map(i => i + 1) });
      if(window.HSK_PARTS_SET) window.HSK_PARTS_SET(key, r.parts); else (window.HSK_PARTS || {})[key] = r.parts;
      CI.toast(T('peOk'), 'ok'); m.close(); done && done();
    }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
  }
  draw();
}
A.summary = async () => {
  const gid = A.gid, g = G.groups[gid]; if(!g) return;
  const m = CI.modal({ title: '📨 ' + T('title'), wide: true, html: `<p class="muted">${T('load')}</p>`, actions: [{ label: CI.t('c.close'), cls: 'btn-ghost' }] });
  const body = m.el.querySelector('.m-body'), act = m.el.querySelector('.m-act');
  let info;
  try{ [info] = await Promise.all([CI.sbRpc('t_lesson_info', { p_gid: gid }), loadBase().catch(() => null)]); }
  catch(e){ body.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; return; }
  if(!info || !info.code){ body.innerHTML = `<div class="note">${T('noSb')}</div>`; return; }
  const meta = A.meta || {};
  const absent = G.sortedStudents(gid).filter(([sid]) => A.rec[sid] && A.rec[sid].st === 'a');
  const lvFromName = (String(g.name).match(/hsk\s*-?\s*([1-6])/i) || [])[1];
  const S = {
    L: +(info.level || lvFromName || 1), ls: 1, topic: meta.topic || '', useWords: info.lang !== 'uz', useHw: !!info.hw, extra: '', photos: [],
    lang: info.lang === 'uz' ? 'zh' : (['uz', 'ru', 'zh'].includes(CI.lang) ? CI.lang : 'uz'),
    toSt: true, toAbs: absent.length > 0, catchup: absent.length > 0, sched: info.sched || guessSched(g.name), toPar: (info.parents || 0) > 0, toChat: !!(info.chat && info.chat.on), dirty: false, absDirty: false
  };
  S.pt = 0;
  if(info.last && info.last.level === S.L && info.last.lesson){ const L = lessonsOf(S.L), lp = info.last.part, np = partsOf(S.L, info.last.lesson).length;
    if(S.sched && S.sched.parts && lp && lp < np){ S.ls = info.last.lesson; S.pt = lp + 1; }
    else { S.ls = L.find(x => x > info.last.lesson) || info.last.lesson; if(S.sched && S.sched.parts && partsOf(S.L, S.ls).length) S.pt = 1; } }
  else if(S.sched && S.sched.parts && partsOf(S.L, S.ls).length) S.pt = 1;
  const tgLine = () => {
    const L = info.tgs || [], c = { ok: 0, blocked: 0, none: 0 }; L.forEach(x => c[x.st] = (c[x.st] || 0) + 1);
    const bad = L.filter(x => x.st !== 'ok');
    return `<div class="muted" style="font-size:12.5px;margin:-2px 0 6px 28px">${esc(T('tgSt', { ok: c.ok, bl: c.blocked, no: c.none }))}${bad.length ? ` <details style="display:inline"><summary style="display:inline;cursor:pointer;text-decoration:underline">${T('tgWho')}</summary> ${bad.map(x => (x.st === 'blocked' ? '⛔ ' : '') + esc(x.name)).join(', ')}</details>` : ''}</div>`;
  };
  const playUrl = () => CI.siteRoot() + 'hsk-xotira/#setup/' + S.L + '.' + S.ls + (S.pt ? 'p' + S.pt : '');
  function build(){
    const P = TPL[S.lang] || TPL.uz, out = [fill(P.head, { d: CI.fmtKey(A.date) })];
    if(S.topic.trim()) out.push(fill(P.topic, { t: S.topic.trim() }));
    if(S.useWords){
      const W = lessonWords(S.L, S.ls, S.pt);
      if(W.length){ out.push('', fill(P.words, { l: S.L, n: S.ls, q: S.pt ? fill(P.part, { p: S.pt, t: partsOf(S.L, S.ls).length }) : '' }));
        W.slice(0, 20).forEach(w => out.push(`${w.h} (${w.p})` + (S.lang === 'zh' ? '' : ' — ' + (S.lang === 'uz' ? w.uz : (w.en || w.uz)))));
        if(W.length > 20) out.push(fill(P.more, { n: W.length - 20 })); }
    }
    const hw = [];
    if(S.useHw && info.hw) hw.push(info.hw.title + (info.hw.due ? fill(P.due, { d: CI.fmtKey(info.hw.due) }) : ''));
    if(S.extra.trim()) hw.push(S.extra.trim());
    if(hw.length) out.push('', fill(P.hw, { t: hw.join('; ') }));
    if(S.useWords) out.push('', P.play);
    return out.join('\n');
  }
  const absBuild = txt => (TPL[S.lang] || TPL.uz).abs + '\n\n' + txt;
  function regen(force){
    const ta = $('#ls-msg', body), ab = $('#ls-abs', body);
    if(ta && (force || !S.dirty)){ ta.value = build(); S.dirty = false; }
    if(ab && (force || !S.absDirty)){ ab.value = absBuild(ta ? ta.value : build()); S.absDirty = false; }
  }
  function draw(){
    const lvls = [1, 2, 3, 4, 5, 6].filter(l => lessonsOf(l).length);
    const W = lessonWords(S.L, S.ls, S.pt), NP = partsOf(S.L, S.ls).length;
    const chat = info.chat && info.chat.on;
    body.innerHTML = `
      ${info.last ? `<p class="muted" style="font-size:12.5px;margin:0 0 6px">${esc(T('last', { d: CI.fmtKey(info.last.day), l: info.last.level || '—', n: info.last.lesson || '—' }))}</p>` : ''}
      <div class="row"><div><label>${T('level')}</label><select id="ls-L">${lvls.map(l => `<option ${l === S.L ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div><label>${T('lesson')}</label><select id="ls-n">${lessonsOf(S.L).map(n => `<option ${n === S.ls ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${NP ? `<div><label>${T('part')}</label><select id="ls-pt"><option value="0">${T('partAll')}</option>${Array.from({ length: NP }, (_, i) => `<option value="${i + 1}" ${i + 1 === S.pt ? 'selected' : ''}>${i + 1}/${NP} · ${esc(partsOf(S.L, S.ls)[i].slice(0, 3).join(' '))}</option>`).join('')}</select><a href="#" id="ls-pe" class="muted" style="font-size:12.5px;display:inline-block;margin-top:3px">${T('pe')}</a></div>` : ''}
        <div><label>${T('msgLang')}</label><select id="ls-lang">${[['uz', "O'zbekcha"], ['ru', 'Русский'], ['zh', '中文']].map(([k, n]) => `<option value="${k}" ${k === S.lang ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
      <label>${T('topic')}</label><input id="ls-topic" maxlength="200" value="${esc(S.topic)}">
      ${W.length ? `<a class="btn btn-ghost btn-sm mt" style="float:right;margin-left:8px" target="_blank" rel="noopener" href="../kartochka/?l=${S.L}&n=${S.ls}${S.pt ? '&q=' + S.pt : ''}&g=${encodeURIComponent((G.groups[gid] || {}).name || '')}">${T('cards')}</a>` : ''}<label class="chk mt"><input type="checkbox" id="ls-w" ${S.useWords ? 'checked' : ''}> ${T('words')}: ${W.length ? T('wordsN', { n: W.length }) + ` <span class="muted" style="font-family:var(--serif)">${esc(W.slice(0, 8).map(w => w.h).join(' · '))}${W.length > 8 ? ' …' : ''}</span>` : '—'}</label>
      ${info.hw ? `<label class="chk"><input type="checkbox" id="ls-hw" ${S.useHw ? 'checked' : ''}> ${T('hw')}: <b>${esc(info.hw.title)}</b>${info.hw.due ? ' · ' + esc(CI.fmtKey(info.hw.due)) : ''}</label>` : ''}
      <label>${T('hwExtra')}</label><input id="ls-x" maxlength="300" placeholder="${esc(T('hwExtraPh'))}" value="${esc(S.extra)}">
      <label>${T('photos')}</label><div class="flex" style="gap:8px;flex-wrap:wrap;align-items:center" id="ls-ph">
        ${S.photos.map((p, i) => `<div style="position:relative"><img src="${p}" style="height:74px;border-radius:10px;border:1px solid var(--line)"><button class="btn-ghost btn-sm" data-rm="${i}" style="position:absolute;top:-8px;right:-8px;padding:2px 7px;border-radius:99px;background:#fff">✕</button></div>`).join('')}
        ${S.photos.length < 3 ? `<label class="btn btn-ghost btn-sm" style="margin:0;cursor:pointer">${T('addPhoto')}<input type="file" id="ls-file" accept="image/*" multiple hidden></label>` : ''}</div>
      <div class="flex mt" style="justify-content:space-between;align-items:flex-end"><label style="margin:0">${T('preview')}</label><button class="btn-ghost btn-sm" id="ls-re">${T('regen')}</button></div>
      <textarea id="ls-msg" rows="10" style="width:100%;font-size:14px"></textarea>
      ${absent.length ? `<details ${S.absDirty ? 'open' : ''}><summary class="muted" style="cursor:pointer;margin-top:6px">${T('absPreview')}: ${esc(absent.map(([, s]) => s.name).join(', '))}</summary><textarea id="ls-abs" rows="6" style="width:100%;font-size:14px"></textarea></details>` : ''}
      <label class="mt">${T('to')}</label>
      <label class="chk"><input type="checkbox" id="ls-tSt" ${S.toSt ? 'checked' : ''}> ${T('toSt', { n: info.tg || 0 })}</label>
      ${tgLine()}
      ${absent.length ? `<label class="chk"><input type="checkbox" id="ls-tAbs" ${S.toAbs ? 'checked' : ''}> ${T('toAbs', { n: absent.length })}</label>` : ''}
      ${absent.length && S.useWords ? `<label class="chk"><input type="checkbox" id="ls-cu" ${S.catchup ? 'checked' : ''}> ${T('cu')}</label>` : ''}
      <label class="chk"><input type="checkbox" id="ls-tPar" ${S.toPar ? 'checked' : ''} ${info.parents ? '' : 'disabled'}> ${T('toPar', { n: info.parents || 0 })}</label>
      <div class="flex" style="gap:8px;align-items:center;flex-wrap:wrap"><label class="chk" style="margin:0"><input type="checkbox" id="ls-tCh" ${S.toChat && chat ? 'checked' : ''} ${chat ? '' : 'disabled'}> ${T('toChat')} <span class="muted">— ${chat ? esc(T('chatOn', { t: info.chat.title || '✓' })) : T('chatOff')}</span></label>
        <button class="btn-ghost btn-sm" id="ls-link">${chat ? T('unlink') : '🔗 ' + T('link')}</button></div><div id="ls-how"></div>
      <details class="mt" ${info.sched && !info.sched.auto ? '' : 'open'}><summary style="cursor:pointer;font-weight:600">${T('sched')}${info.sched && info.sched.auto ? ` <span style="color:#BE3A2B;font-weight:500">— ${T('schedAuto')}</span>` : ''}${S.sched && S.sched.days && S.sched.days.length ? ` <span class="muted" style="font-weight:400">— ${esc(S.sched.days.map(d => T('days').split(',')[d - 1]).join(', '))} · ${esc(S.sched.time || '')}${S.sched.room ? ' · 🚪 ' + esc(S.sched.room) : ''}</span>` : ''}</summary>
        <div class="flex mt" style="gap:6px;flex-wrap:wrap;align-items:center">${T('days').split(',').map((d, i) => `<label class="chk" style="margin:0;padding:4px 10px;border:1px solid var(--line);border-radius:99px"><input type="checkbox" data-day="${i + 1}" ${(S.sched.days || []).includes(i + 1) ? 'checked' : ''}> ${esc(d)}</label>`).join('')}
          <span>${T('time')}</span><input type="time" id="ls-tm" value="${esc(S.sched.time || '')}" style="width:auto"></div>
        <div class="flex" style="gap:8px;align-items:center;margin-top:6px"><span>🚪 ${T('room')}</span><input id="ls-room" maxlength="40" placeholder="${esc(T('roomPh'))}" value="${esc(S.sched.room || '')}" style="width:160px"></div>
        <label class="chk"><input type="checkbox" id="ls-warm" ${S.sched.warm !== false && !S.sched.auto ? 'checked' : ''}> ${T('warm')}</label>
        <label class="chk"><input type="checkbox" id="ls-parts" ${S.sched.parts ? 'checked' : ''}> ${T('parts')}</label>
        <label class="chk"><input type="checkbox" id="ls-prep" ${S.sched.prep !== false ? 'checked' : ''}> ${T('prep')}</label>
        <button class="btn-ghost btn-sm" id="ls-ssave">💾 ${T('schedSave')}</button></details>
      <div id="ls-err"></div>`;
    regen(false);
    const on = (id, ev, fn) => { const e = $('#' + id, body); if(e) e[ev] = fn; };
    const pt0 = () => (S.sched && S.sched.parts && partsOf(S.L, S.ls).length ? 1 : 0);
    on('ls-L', 'onchange', e => { S.L = +e.target.value; S.ls = lessonsOf(S.L)[0] || 1; S.pt = pt0(); draw(); });
    on('ls-n', 'onchange', e => { S.ls = +e.target.value; S.pt = pt0(); draw(); });
    on('ls-pt', 'onchange', e => { S.pt = +e.target.value; draw(); });
    on('ls-pe', 'onclick', e => { e.preventDefault(); keep(); partsEditor(S.L, S.ls, () => { const np = partsOf(S.L, S.ls).length; if(S.pt > np) S.pt = np; draw(); }); });
    on('ls-lang', 'onchange', e => { S.lang = e.target.value; S.dirty = S.absDirty = false; draw(); });
    on('ls-topic', 'oninput', e => { S.topic = e.target.value; regen(false); });
    on('ls-x', 'oninput', e => { S.extra = e.target.value; regen(false); });
    on('ls-w', 'onchange', e => { S.useWords = e.target.checked; regen(false); });
    on('ls-hw', 'onchange', e => { S.useHw = e.target.checked; regen(false); });
    on('ls-msg', 'oninput', e => { S.dirty = true; regen(false); });
    on('ls-abs', 'oninput', () => { S.absDirty = true; });
    on('ls-re', 'onclick', () => regen(true));
    on('ls-cu', 'onchange', e => { S.catchup = e.target.checked; });
    on('ls-ssave', 'onclick', async e => {
      const days = [...body.querySelectorAll('[data-day]')].filter(x => x.checked).map(x => +x.dataset.day), tm = $('#ls-tm', body).value;
      if(!days.length || !tm) return CI.toast(T('sched') + ': ?', 'err');
      try{ S.sched = await CI.sbRpc('t_group_sched', { p_gid: gid, p_sched: { days, time: tm, warm: $('#ls-warm', body).checked, prep: $('#ls-prep', body).checked, room: $('#ls-room', body).value.trim(), parts: $('#ls-parts', body).checked } }); info.sched = S.sched; CI.toast(T('schedOk'), 'ok'); keep(); draw(); }catch(err){ CI.toast(CI.errMsg(err), 'err'); }
    });
    ['tSt', 'tAbs', 'tPar', 'tCh'].forEach(k => on('ls-' + k, 'onchange', e => { S['to' + k.slice(1)] = e.target.checked; }));
    body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.photos.splice(+b.dataset.rm, 1); keep(); draw(); });
    on('ls-file', 'onchange', async e => {
      const files = [...e.target.files].slice(0, 3 - S.photos.length);
      if(e.target.files.length > files.length) CI.toast(T('maxPhotos'), 'warn');
      keep(); for(const f of files){ try{ S.photos.push(await shrink(f)); }catch(_){} } draw();
    });
    on('ls-link', 'onclick', async () => {
      try{
        if(chat){ if(!(await CI.confirm(T('unlink') + '?'))) return; await CI.sbRpc('t_group_chat_code', { p_gid: gid, p_unlink: true }); info.chat = null; S.toChat = false; keep(); draw(); return; }
        const r = await CI.sbRpc('t_group_chat_code', { p_gid: gid });
        $('#ls-how', body).innerHTML = `<div class="note mt" style="font-size:13.5px">${fill(T('linkHow'), { bot: esc(r.bot || 'bot'), code: esc(r.code) })}</div>`;
      }catch(err){ CI.toast(CI.errMsg(err), 'err'); }
    });
  }
  // Qayta chizishdan oldin qo'lda yozilgan matnni saqlab qolish
  function keep(){ const ta = $('#ls-msg', body), ab = $('#ls-abs', body); S._msg = ta && S.dirty ? ta.value : null; S._abs = ab && S.absDirty ? ab.value : null; }
  const _draw = draw; draw = function(){ keep(); _draw(); if(S._msg != null){ $('#ls-msg', body).value = S._msg; } regen(false); if(S._abs != null && $('#ls-abs', body)){ $('#ls-abs', body).value = S._abs; } };
  draw();
  act.innerHTML = `<button class="btn-ghost" id="ls-skip">${T('skip')}</button><button class="btn-brand" id="ls-send">${T('send')}</button>`;
  $('#ls-skip', act).onclick = () => m.close();
  $('#ls-send', act).onclick = async e => {
    const btn = e.currentTarget, txt = $('#ls-msg', body).value.trim(), ab = $('#ls-abs', body);
    if(txt.length < 5) return ($('#ls-err', body).innerHTML = `<div class="note red mt">${T('e.empty')}</div>`);
    const audience=[S.toSt&&'👥',S.toPar&&'👪',S.toChat&&info.chat?.on&&'💬',S.toAbs&&absent.length&&'📩'].filter(Boolean);
    if(audience.length&&!confirm(T('send')+'? '+audience.join(' ')+'\n'+txt))return;
    btn.disabled = true; btn.textContent = '⏳';
    try{
      const r = await CI.sbRpc('t_lesson_summary', { p_gid: gid, p_text: txt, p_absent_text: S.toAbs && ab ? ab.value.trim() : '', p_absent: S.toAbs ? absent.map(([sid]) => sid) : [],
        p_students: S.toSt, p_parents: S.toPar, p_chat: S.toChat && !!(info.chat && info.chat.on), p_photos: S.photos.map(p => p.split(',')[1]),
        p_btn_url: S.useWords ? playUrl() : null, p_level: S.L, p_lesson: S.ls, p_part: S.pt || null, p_topic: S.topic.trim() || null, p_catchup: !!(S.catchup && S.useWords && absent.length) });
      m.close();
      CI.toast(T('sent', { s: r.students, p: r.parents, c: r.chat ? T('sentChat') : '' }) + (r.catchup ? T('sentCu', { n: r.catchup }) : ''), 'ok', 6000);
      CI.log && CI.log('att.summary', { targetName: g.name, groupId: gid, note: A.date + ' · HSK ' + S.L + '/' + S.ls });
    }catch(err){
      btn.disabled = false; btn.textContent = T('send');
      $('#ls-err', body).innerHTML = `<div class="note red mt">${esc(/too_fast/.test(err.message) ? T('e.fast') : CI.errMsg(err))}</div>`;
    }
  };
};
})();
