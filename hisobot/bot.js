/* ============================================================================
   🤖 BOT VA AVTOMATIKA (faqat administrator)
   Bitta joydan: barcha avtomatik Telegram xabarlarini to'xtatish / ishga tushirish (umumiy va turi bo'yicha),
   har guruh uchun alohida (dars oldidan isinish, laoshiga 5 daqiqa eslatma, darsdan keyin xulosa so'rash,
   davomat eslatmasi), guruhning Telegram chatini botga ulash (kod + /ulash), kim ulangan — ko'rinadi.
   Server: t_bot_auto, t_bot_auto_set (app_settings 'bot_auto'), t_group_auto (groups.sched), t_group_chat_code.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('ba.' + k, v);
const KINDS = ['warm', 'prep', 'prompt', 'attcheck', 'pause', 'report', 'dc', 'listen', 'weekly', 'bday', 'welcome', 'pay', 'parents', 'journal', 'star', 'dgame'];
const OFF_DEF = ['pay'];   // standart bo'yicha o'chiq — admin o'zi yoqadi
const GKINDS = ['warm', 'prep', 'prompt', 'attcheck'];
CI.add({
uz:{ 'ba.k.dgame':'🏹 Doggy chempionlari', 'ba.d.dgame':"Telegram guruhga kuniga bitta xabar: o'yinda eng ko'p ball yig'ganlar. Yangi natija bo'lsa, shu xabarning o'zi yangilanadi (08:00–22:00)", 'ba.k.star':'🏆 Haftaning yulduzi', 'ba.d.star':"Shanba 18:00 da Telegram guruhga eng faol 3 o'quvchi va ularga sertifikat", 'ba.k.parents':'👨‍👩‍👧 Ota-onalar', 'ba.d.parents':"Ota-onaga oylik hisobot (1-sana) va farzand 2 dars ketma-ket kelmasa — o'sha kuni xabar", 'ba.k.journal':'📜 Kunlik jurnal', 'ba.d.journal':"Har kuni 20:15 da adminlarga o'chirish, muzlatish, kod reset kabi muhim amallar ro'yxati", 'ba.k.welcome':'👋 Yangi a\'zoni kutib olish', 'ba.d.welcome':"Telegram guruhga kim qo'shilsa — salom va «botga ulaning» tugmasi", 'ba.k.pay':"💳 To'lov eslatmasi", 'ba.d.pay':"Oyning 6-sanasida to'lamaganlarga botda muloyim eslatma, adminga ro'yxat (standart: o'chiq)", 'hb.tab.bot':'🤖 Bot va avtomatika', 'hb.tab.tg':'📲 Telegram', 'ba.meOn':'✅ Telegramingiz botga ulangan', 'ba.meOff':'❌ Telegramingiz botga ulanmagan', 'ba.meLink':'📨 Telegramni ulash', 'ba.meSet':'⚙️ Sozlash', 'ba.meWhy':"Bot sizga dars oldidan eslatma, darsdan keyin xulosa so'rovi va davomat eslatmasini yuboradi. Botda lug'at, /davomat, /reja va /hisobot ham ishlaydi.", 'ba.mine':'Mening guruhlarim', 'ba.noMine':"Sizga biriktirilgan guruh yo'q.", 'ba.allOff':"Administrator barcha avtomatik xabarlarni vaqtincha to'xtatgan.",
  'ba.hint':"Bu yerda bot avtomatik yuboradigan barcha xabarlarni yoqasiz yoki to'xtatasiz. Laoshi qo'lda yuboradigan xabarlar (dars xulosasi, sovg'a, uy vazifasi) bunga bog'liq emas — ular har doim ishlaydi.",
  'ba.all':'Barcha avtomatik xabarlar', 'ba.on':'▶ Ishlayapti', 'ba.off':'⏸ To\'xtatilgan', 'ba.stopAll':'⏸ Hammasini to\'xtatish', 'ba.startAll':'▶ Ishga tushirish',
  'ba.stopQ':"Barcha avtomatik xabarlar to'xtatilsinmi? (eslatmalar, chellenj, tinglash, haftalik hisobot, tug'ilgan kun, davomat eslatmalari). Qo'lda yuboriladigan xabarlar ishlayveradi.",
  'ba.k.warm':"⏰ Dars oldidan isinish", 'ba.d.warm':"O'quvchilarga darsdan 2 soat oldin — o'tgan dars so'zlarini takrorlash",
  'ba.k.prep':'🔔 Laoshiga 5 daqiqa oldin', 'ba.d.prep':'Guruh, vaqt, xona va QR davomat tugmasi',
  'ba.k.prompt':'📨 Darsdan keyin xulosa so\'rash', 'ba.d.prompt':'Laoshi botda bir bosishda tasdiqlaydi → o\'quvchilarga dars xulosasi',
  'ba.k.attcheck':'📋 Davomat qilinmasa eslatma', 'ba.d.attcheck':'Dars tugagach 10 daqiqada laoshiga, 2,5 soatdan keyin adminga',
  'ba.k.pause':'⏸ «Davom etasizmi?» so\'rovi', 'ba.d.pause':'Ketma-ket kelmagan o\'quvchiga botda bitta savol',
  'ba.k.report':'🗒 Adminga kechki hisobot', 'ba.d.report':'Pauzadagilar va davomati tushganlar (har kuni 20:30)',
  'ba.k.dc':'🏆 Kunlik chellenj', 'ba.d.dc':'Kanalga ertalab va kechqurun post',
  'ba.k.listen':'🎧 Kunlik tinglash', 'ba.d.listen':'Kanalga har kuni audio savol',
  'ba.k.weekly':'📊 Haftalik (yakshanba)', 'ba.d.weekly':"Ota-onalarga hisobot, a'lochilar, guruh jangi",
  'ba.k.bday':'🎂 Tug\'ilgan kun tabrigi', 'ba.d.bday':"O'quvchi va ota-onasiga ertalab",
  'ba.groups':'Guruhlar', 'ba.group':'Guruh', 'ba.sched':'Jadval', 'ba.teacher':'Laoshi', 'ba.students':"O'quvchilar botda", 'ba.chat':'Telegram guruh chati',
  'ba.noSched':"jadval tasdiqlanmagan", 'ba.auto':'taxminiy', 'ba.schedHint':"Har guruhning jadvali, Telegram chati va eslatmalari — «⚙» tugmasi (Guruh sozlamalari) orqali. Bu jadval faqat umumiy ko'rinish.",
  'ba.tOk':'✅ botda', 'ba.tNo':'❌ botga ulanmagan', 'ba.chatOn':'✅ ulangan', 'ba.chatNo':'— ulanmagan', 'ba.link':'🔗 Ulash', 'ba.unlink':'Uzish', 'ba.unlinkQ':"«{g}» guruhining Telegram chati botdan uzilsinmi?",
  'ba.howT':'📲 Botni Telegram guruhiga qo\'shish',
  'ba.how':"1) Telegramda o'quvchilar guruhini oching → guruh nomi → «Qo'shish» (Add members) → <b>@{bot}</b> ni qidirib qo'shing.\n2) Shu guruhga quyidagi buyruqni yozing (24 soat amal qiladi):",
  'ba.how2':"Bot «✅ Bu chat … guruhiga ulandi» deb javob beradi. Shundan keyin dars xulosalari shu chatga ham boradi. Guruhda <b>/zuoye</b> yozsangiz, bot daraja va darsni so'raydi va o'sha dars uyga vazifasini yuboradi. Uzish: /uzish yoki shu yerdagi «Uzish» tugmasi. Buyruqlarni faqat Telegram guruh adminlari ishlata oladi; buyruq xabari o'chirilishi uchun botni guruhda admin qiling (xabarlarni o'chirish huquqi bilan).",
  'ba.copy':'📋 Nusxa olish', 'ba.copied':'Nusxa olindi', 'ba.saved':'Saqlandi', 'ba.teachersNo':"Botga ulanmagan laoshilar (ularga eslatma va xulosa so'rovi bormaydi): {list}",
  'ba.tHow':"Laoshi o'zi ulanadi: Laoshi Zhuli → yuqoridagi ⋯ menyu → «📲 Telegram bot» (yoki Hisobotlar → 📲 Telegram).", 'ba.only':"har guruh uchun alohida ham — pastdagi jadvalda", 'ba.getCode':"Kod: pastdagi jadvalda kerakli guruh qatorida «🔗 Ulash» tugmasi" },
ru:{ 'ba.k.dgame':'🏹 Чемпионы Doggy', 'ba.d.dgame':"Одно сообщение в день в группу Telegram: лучшие в игре. При новых результатах обновляется это же сообщение (08:00–22:00)", 'ba.k.star':'🏆 Звезда недели', 'ba.d.star':'В субботу в 18:00 — топ-3 активных учеников в группу Telegram и сертификаты', 'ba.k.parents':'👨‍👩‍👧 Родители', 'ba.d.parents':'Ежемесячный отчёт родителям (1-го числа) и сообщение, если ребёнок пропустил 2 урока подряд', 'ba.k.journal':'📜 Ежедневный журнал', 'ba.d.journal':'Каждый день в 20:15 — админам список важных действий (удаление, заморозка, сброс кода)', 'ba.k.welcome':'👋 Приветствие новичков', 'ba.d.welcome':'Новому участнику группы — приветствие и кнопка «подключиться к боту»', 'ba.k.pay':'💳 Напоминание об оплате', 'ba.d.pay':'6-го числа — вежливое напоминание неоплатившим, список админу (по умолчанию выкл.)', 'hb.tab.bot':'🤖 Бот и автоматизация', 'hb.tab.tg':'📲 Telegram', 'ba.meOn':'✅ Ваш Telegram подключён к боту', 'ba.meOff':'❌ Ваш Telegram не подключён к боту', 'ba.meLink':'📨 Подключить Telegram', 'ba.meSet':'⚙️ Настроить', 'ba.meWhy':'Бот присылает напоминание перед уроком, запрос итогов после урока и напоминание о посещаемости. В боте также работают словарь, /davomat, /reja и /hisobot.', 'ba.mine':'Мои группы', 'ba.noMine':'За вами не закреплено групп.', 'ba.allOff':'Администратор временно остановил все автоматические сообщения.',
  'ba.hint':'Здесь включаются и останавливаются все автоматические сообщения бота. Сообщения, которые лаоши отправляет вручную (итоги урока, подарки, ДЗ), от этого не зависят.',
  'ba.all':'Все автоматические сообщения', 'ba.on':'▶ Работает', 'ba.off':'⏸ Остановлено', 'ba.stopAll':'⏸ Остановить всё', 'ba.startAll':'▶ Запустить',
  'ba.stopQ':'Остановить все автоматические сообщения? Ручные сообщения продолжат работать.',
  'ba.k.warm':'⏰ Разминка перед уроком', 'ba.d.warm':'Ученикам за 2 часа — повтор слов прошлого урока',
  'ba.k.prep':'🔔 Лаоши за 5 минут', 'ba.d.prep':'Группа, время, кабинет и кнопка QR',
  'ba.k.prompt':'📨 Запрос итогов после урока', 'ba.d.prompt':'Лаоши подтверждает в боте одним нажатием',
  'ba.k.attcheck':'📋 Напоминание о посещаемости', 'ba.d.attcheck':'Через 10 мин после урока лаоши, через 2,5 ч админу',
  'ba.k.pause':'⏸ Опрос «Продолжите?»', 'ba.d.pause':'Ученику, пропустившему уроки подряд',
  'ba.k.report':'🗒 Вечерний отчёт админу', 'ba.d.report':'Паузы и падение посещаемости (20:30)',
  'ba.k.dc':'🏆 Ежедневный челлендж', 'ba.d.dc':'Пост в канал утром и вечером',
  'ba.k.listen':'🎧 Ежедневное аудирование', 'ba.d.listen':'Аудио-вопрос в канал',
  'ba.k.weekly':'📊 Еженедельно (вс)', 'ba.d.weekly':'Отчёты родителям, отличники, битва групп',
  'ba.k.bday':'🎂 Поздравление с ДР', 'ba.d.bday':'Ученику и родителям утром',
  'ba.groups':'Группы', 'ba.group':'Группа', 'ba.sched':'Расписание', 'ba.teacher':'Лаоши', 'ba.students':'Ученики в боте', 'ba.chat':'Чат группы в Telegram',
  'ba.noSched':'расписание не подтверждено', 'ba.auto':'примерно', 'ba.schedHint':'Расписание, чат и напоминания каждой группы — кнопка «⚙» (Настройки группы). Здесь только обзор.',
  'ba.tOk':'✅ в боте', 'ba.tNo':'❌ не подключён', 'ba.chatOn':'✅ подключён', 'ba.chatNo':'— нет', 'ba.link':'🔗 Подключить', 'ba.unlink':'Отключить', 'ba.unlinkQ':'Отключить чат группы «{g}» от бота?',
  'ba.howT':'📲 Добавить бота в группу Telegram',
  'ba.how':'1) Откройте группу учеников в Telegram → название → «Добавить участников» → найдите <b>@{bot}</b>.\n2) Напишите в группе команду (действует 24 часа):',
  'ba.how2':'Бот ответит «✅ Этот чат подключён…». После этого итоги уроков придут и в чат. Отключить: /uzish в группе или кнопка здесь.',
  'ba.copy':'📋 Копировать', 'ba.copied':'Скопировано', 'ba.saved':'Сохранено', 'ba.teachersNo':'Лаоши без бота (им не придут напоминания и запрос итогов): {list}',
  'ba.tHow':'Лаоши подключается сам: Laoshi Zhuli → меню ⋯ вверху → «📲 Telegram-бот» (или Отчёты → 📲 Telegram).', 'ba.only':'также отдельно для каждой группы — в таблице ниже', 'ba.getCode':'Код: кнопка «🔗 Подключить» в строке группы в таблице ниже' },
en:{ 'ba.k.dgame':'🏹 Doggy champions', 'ba.d.dgame':"One message a day in the Telegram group with the top game scores; the same message is updated (08:00–22:00)", 'ba.k.star':'🏆 Star of the week', 'ba.d.star':'Saturday 18:00 — top 3 active students posted to the Telegram group, with certificates', 'ba.k.parents':'👨‍👩‍👧 Parents', 'ba.d.parents':'Monthly parent report (on the 1st) and a same-day alert after 2 missed lessons in a row', 'ba.k.journal':'📜 Daily journal', 'ba.d.journal':'Every day at 20:15 — admins get a list of sensitive actions (deletes, freezes, code resets)', 'ba.k.welcome':'👋 Welcome new members', 'ba.d.welcome':'Greeting and «link the bot» button for new group members', 'ba.k.pay':'💳 Payment reminder', 'ba.d.pay':'On the 6th: polite reminder to unpaid students, list to admin (off by default)', 'hb.tab.bot':'🤖 Bot & automation', 'hb.tab.tg':'📲 Telegram', 'ba.meOn':'✅ Your Telegram is linked to the bot', 'ba.meOff':'❌ Your Telegram is not linked to the bot', 'ba.meLink':'📨 Link Telegram', 'ba.meSet':'⚙️ Settings', 'ba.meWhy':'The bot sends you a reminder before class, a summary request after class and attendance reminders. The dictionary, /davomat, /reja and /hisobot also work in the bot.', 'ba.mine':'My groups', 'ba.noMine':'No groups are assigned to you.', 'ba.allOff':'The administrator has paused all automatic messages.',
  'ba.hint':'Turn every automatic bot message on or off here. Messages a teacher sends by hand (lesson summary, gifts, homework) are not affected.',
  'ba.all':'All automatic messages', 'ba.on':'▶ Running', 'ba.off':'⏸ Stopped', 'ba.stopAll':'⏸ Stop all', 'ba.startAll':'▶ Start',
  'ba.stopQ':'Stop all automatic messages? Manual messages keep working.',
  'ba.k.warm':'⏰ Pre-class warm-up', 'ba.d.warm':'To students 2 h before class', 'ba.k.prep':'🔔 Teacher 5 min before', 'ba.d.prep':'Group, time, room, QR button',
  'ba.k.prompt':'📨 Ask for lesson summary', 'ba.d.prompt':'Teacher confirms in the bot with one tap', 'ba.k.attcheck':'📋 Attendance reminder', 'ba.d.attcheck':'Teacher after 10 min, admin after 2.5 h',
  'ba.k.pause':'⏸ «Will you continue?» poll', 'ba.d.pause':'To students who missed lessons in a row', 'ba.k.report':'🗒 Evening admin report', 'ba.d.report':'Paused students, attendance drops',
  'ba.k.dc':'🏆 Daily challenge', 'ba.d.dc':'Channel posts', 'ba.k.listen':'🎧 Daily listening', 'ba.d.listen':'Audio question in channel',
  'ba.k.weekly':'📊 Weekly (Sunday)', 'ba.d.weekly':'Parent reports, honour roll, group battle', 'ba.k.bday':'🎂 Birthday greeting', 'ba.d.bday':'Student and parents, morning',
  'ba.groups':'Groups', 'ba.group':'Group', 'ba.sched':'Schedule', 'ba.teacher':'Teacher', 'ba.students':'Students in bot', 'ba.chat':'Telegram group chat',
  'ba.noSched':'schedule not confirmed', 'ba.auto':'guessed', 'ba.schedHint':'Each group\'s schedule, chat and reminders — the «⚙» button (Group settings). This table is an overview.',
  'ba.tOk':'✅ in bot', 'ba.tNo':'❌ not linked', 'ba.chatOn':'✅ linked', 'ba.chatNo':'— none', 'ba.link':'🔗 Link', 'ba.unlink':'Unlink', 'ba.unlinkQ':'Unlink the Telegram chat of «{g}»?',
  'ba.howT':'📲 Add the bot to a Telegram group', 'ba.how':'1) Open the students\' Telegram group → its name → «Add members» → find <b>@{bot}</b>.\n2) Send this command in the group (valid 24 h):',
  'ba.how2':'The bot replies «✅ This chat is linked…». Lesson summaries will then go to the chat too. Unlink: /uzish in the group or the button here.',
  'ba.copy':'📋 Copy', 'ba.copied':'Copied', 'ba.saved':'Saved', 'ba.teachersNo':'Teachers not linked to the bot (no reminders or summary prompts): {list}',
  'ba.tHow':'Teachers link themselves: Laoshi Zhuli → ⋯ menu at the top → «📲 Telegram bot» (or Reports → 📲 Telegram).', 'ba.only':'also per group — table below', 'ba.getCode':'Code: «🔗 Link» button in the group row below' },
zh:{ 'ba.k.dgame':'🏹 Doggy 游戏冠军', 'ba.d.dgame':"每天在Telegram群发一条游戏积分榜，有新成绩时只更新这条消息（08:00–22:00）", 'ba.k.star':'🏆 本周之星', 'ba.d.star':'周六18:00在Telegram群公布最活跃的3名学生并发证书', 'ba.k.parents':'👨‍👩‍👧 家长', 'ba.d.parents':'每月1日给家长发月报；连续缺课2次当天通知家长', 'ba.k.journal':'📜 每日日志', 'ba.d.journal':'每天20:15把删除、冻结、重置代码等重要操作清单发给管理员', 'ba.k.welcome':'👋 欢迎新成员', 'ba.d.welcome':'新成员入群时发送欢迎和“绑定机器人”按钮', 'ba.k.pay':'💳 缴费提醒', 'ba.d.pay':'每月6日提醒未缴费学生，并把名单发给管理员（默认关闭）', 'hb.tab.bot':'🤖 机器人与自动化', 'hb.tab.tg':'📲 Telegram', 'ba.meOn':'✅ 您的 Telegram 已绑定机器人', 'ba.meOff':'❌ 您的 Telegram 未绑定机器人', 'ba.meLink':'📨 绑定 Telegram', 'ba.meSet':'⚙️ 设置', 'ba.meWhy':'机器人会发送课前提醒、课后总结确认和考勤提醒。机器人里还可以查词典、使用 /davomat、/reja 和 /hisobot。', 'ba.mine':'我的班级', 'ba.noMine':'您没有负责的班级。', 'ba.allOff':'管理员已暂停所有自动消息。',
  'ba.hint':'在这里开启或停止机器人的所有自动消息。老师手动发送的消息（课堂总结、礼物、作业）不受影响。',
  'ba.all':'所有自动消息', 'ba.on':'▶ 运行中', 'ba.off':'⏸ 已停止', 'ba.stopAll':'⏸ 全部停止', 'ba.startAll':'▶ 启动', 'ba.stopQ':'停止所有自动消息？手动消息照常。',
  'ba.k.warm':'⏰ 课前热身', 'ba.d.warm':'课前2小时提醒学生复习', 'ba.k.prep':'🔔 课前5分钟提醒老师', 'ba.d.prep':'班级、时间、教室、二维码',
  'ba.k.prompt':'📨 课后总结确认', 'ba.d.prompt':'老师在机器人中一键确认', 'ba.k.attcheck':'📋 未考勤提醒', 'ba.d.attcheck':'课后10分钟提醒老师，2.5小时后通知管理员',
  'ba.k.pause':'⏸ “还继续吗？”', 'ba.d.pause':'连续缺课的学生', 'ba.k.report':'🗒 管理员晚报', 'ba.d.report':'暂停学生、出勤下降',
  'ba.k.dc':'🏆 每日挑战', 'ba.d.dc':'频道早晚帖子', 'ba.k.listen':'🎧 每日听力', 'ba.d.listen':'频道音频题', 'ba.k.weekly':'📊 每周（周日）', 'ba.d.weekly':'家长报告、光荣榜、班级对战', 'ba.k.bday':'🎂 生日祝福', 'ba.d.bday':'早上发给学生和家长',
  'ba.groups':'班级', 'ba.group':'班级', 'ba.sched':'课表', 'ba.teacher':'老师', 'ba.students':'已绑定学生', 'ba.chat':'Telegram 群',
  'ba.noSched':'课表未确认', 'ba.auto':'估计', 'ba.schedHint':'各班课表、群和提醒——点「⚙」（班级设置）。此表仅为概览。',
  'ba.tOk':'✅ 已绑定', 'ba.tNo':'❌ 未绑定', 'ba.chatOn':'✅ 已绑定', 'ba.chatNo':'— 无', 'ba.link':'🔗 绑定', 'ba.unlink':'解绑', 'ba.unlinkQ':'解绑「{g}」的 Telegram 群？',
  'ba.howT':'📲 把机器人加入 Telegram 群', 'ba.how':'1) 打开学生的 Telegram 群 → 群名称 → “添加成员” → 搜索 <b>@{bot}</b>。\n2) 在群里发送以下命令（24小时有效）：',
  'ba.how2':'机器人回复“✅ 本群已绑定……”后，课堂总结也会发到群里。解绑：群里发 /uzish 或点这里的按钮。',
  'ba.copy':'📋 复制', 'ba.copied':'已复制', 'ba.saved':'已保存', 'ba.teachersNo':'未绑定机器人的老师（收不到提醒和总结确认）：{list}',
  'ba.tHow':'老师自行绑定：Laoshi Zhuli → 顶部 ⋯ 菜单 → “📲 Telegram 机器人”（或 报告 → 📲 Telegram）。', 'ba.only':'也可按班级单独设置——见下表', 'ba.getCode':'代码：在下表对应班级行点“🔗 绑定”' }
});

const DAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
let D = null, BODY = null, MODE = 'bot';
// Laoshi Zhuli'da arxivlangan guruhlar ko'rsatilmaydi (arxivdan chiqarilsa — yana ko'rinadi)
const noArch = gs => (gs || []).filter(g => !(g.zhuli_gid && (G.groups[g.zhuli_gid] || {}).archived));
const redraw = () => MODE === 'tg' ? H.drawTg(BODY) : H.drawBot(BODY);
const sw = (on, attr, dis) => `<label class="ba-sw" style="display:inline-flex;align-items:center;gap:6px;cursor:${dis ? 'default' : 'pointer'};opacity:${dis ? .45 : 1}"><input type="checkbox" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} ${attr} style="width:18px;height:18px"></label>`;

H.drawBot = async body => {
  BODY = body; MODE = 'bot';
  body.innerHTML = `<div class="card muted">${CI.t('c.loading')}</div>`;
  try{ const data = await H.rpc('t_bot_auto', {}); if(BODY!==body||!body.isConnected)return; D=data; }catch(e){ body.innerHTML = `<div class="card err">${esc(CI.errMsg(e))}</div>`; return; }
  D.groups = noArch(D.groups);
  draw();
};
function draw(){
  const c = D.cfg || {}, on = k => OFF_DEF.includes(k) ? c[k] === true : c[k] !== false, all = on('all');
  const gs = D.groups || [];
  const noT = [...new Set(gs.filter(g => g.tname && !g.t_tg).map(g => g.tname))];
  BODY.innerHTML = `
  <div class="card">
    <p class="muted">${T('hint')}</p>
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:${all ? '#ECFDF5' : '#FEF2F2'}">
      <b style="font-size:17px">${T('all')}: ${all ? T('on') : T('off')}</b>
      <button class="${all ? 'btn-ghost' : 'btn-p'}" onclick="HB.botAll(${!all})">${all ? T('stopAll') : T('startAll')}</button>
    </div>
    <div class="mt" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px;${all ? '' : 'opacity:.5'}">
      ${KINDS.map(k => `<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer">
        <input type="checkbox" ${on(k) ? 'checked' : ''} onchange="HB.botKind('${k}',this.checked)" style="width:18px;height:18px;margin-top:2px">
        <span><b>${T('k.' + k)}</b><br><span class="muted" style="font-size:12.5px">${T('d.' + k)}</span>${GKINDS.includes(k) ? `<br><span class="muted" style="font-size:11.5px">↓ ${T('only')}</span>` : ''}</span></label>`).join('')}
    </div>
  </div>
  <div class="card">
    <h3 style="margin-top:0">${T('howT')}</h3>
    <p style="white-space:pre-line;margin:0">${T('how', { bot: esc(D.bot || 'rest_osbot') })}</p>
    <p class="muted" style="margin:6px 0">↓ ${T('getCode')}</p>
    <p class="muted" style="font-size:13px;margin:0">${T('how2')}</p>
  </div>
  <div class="card">
    <h3 style="margin-top:0">${T('groups')}</h3>
    <p class="muted" style="font-size:13px">${T('schedHint')}</p>
    ${noT.length ? `<p style="font-size:13px;color:var(--red)">⚠️ ${T('teachersNo', { list: noT.map(esc).join(', ') })}<br><span class="muted">${T('tHow')}</span></p>` : ''}
    <div class="tbl"><table><thead><tr><th>${T('group')}</th><th>${T('chat')}</th><th>${T('teacher')}</th><th>${T('students')}</th>
      ${GKINDS.map(k => `<th style="font-size:12px;text-align:center" title="${esc(T('d.' + k))}">${T('k.' + k).split(' ')[0]}</th>`).join('')}<th></th></tr></thead><tbody>
    ${gs.map(g => {
      const s = g.sched || {}, ok = !!(s.time && !s.auto && (s.days || []).length);
      const sc = s.time ? `${(s.days || []).map(d => DAYS[d - 1]).join(',')} ${esc(s.time)}${s.room ? ' · 🚪' + esc(s.room) : ''}${s.auto ? ` <span class="muted">(${T('auto')})</span>` : ''}` : '';
      return `<tr><td><b>${esc(g.name)}</b>${g.lang === 'uz' ? ' <span class="muted">🇺🇿</span>' : ''}<br><span style="font-size:12px" class="muted">🗓 </span><span style="font-size:12px">${sc || `<span class="muted">${T('noSched')}</span>`}${s.time && !ok ? `<br><span class="muted" style="font-size:11.5px">${T('noSched')}</span>` : ''}</span></td>
        <td style="font-size:13px">${g.chat && g.chat.on ? `${T('chatOn')}${g.chat.title ? '<br><span class="muted">' + esc(g.chat.title) + '</span>' : ''}`
          : g.zhuli_gid ? `<span class="muted">${T('chatNo')}</span>` : '—'}</td>
        <td style="font-size:13px">${esc(g.tname || '—')}<br><span style="font-size:12px">${g.tname ? (g.t_tg ? T('tOk') : T('tNo')) : ''}</span></td>
        <td class="nowrap">${g.n_tg}/${g.n}</td>
        ${GKINDS.map(k => { const need = (k === 'prep' || k === 'prompt') ? ok : !!s.time;   // xulosa so'rovi va 5 daq eslatma — faqat tasdiqlangan jadvalda
          return `<td style="text-align:center" title="${esc(T('d.' + k))}">${need && s[k] !== false && all && on(k) ? '✅' : '<span class="muted">—</span>'}</td>`; }).join('')}
        <td>${g.zhuli_gid && CI.groupSettings ? `<button class="btn-ghost btn-sm" type="button" onclick="CI.groupSettings('${esc(g.zhuli_gid)}','tg')">⚙</button>` : ''}</td>
      </tr>`; }).join('')}
    </tbody></table></div>
  </div>`;
}
/* 📲 Telegram — har bir laoshi uchun: o'z Telegrami (CI.tgModal) va o'z guruhlari (server: t_bot_mine) */
H.drawTg = async body => {
  BODY = body; MODE = 'tg';
  body.innerHTML = `<div class="card muted">${CI.t('c.loading')}</div>`;
  let st;
  try{ const result=await Promise.all([H.rpc('t_bot_mine', {}), H.rpc('t_tg_status', {})]); if(BODY!==body||!body.isConnected)return; [D,st]=result; }catch(e){ body.innerHTML = `<div class="card err">${esc(CI.errMsg(e))}</div>`; return; }
  D.groups = noArch(D.groups);
  const c = D.cfg || {}, on = k => OFF_DEF.includes(k) ? c[k] === true : c[k] !== false, all = on('all');
  const gs = D.groups || [];
  body.innerHTML = `
  <div class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:${st.linked ? '#ECFDF5' : '#FEF2F2'}">
    <b style="font-size:17px">${st.linked ? T('meOn') : T('meOff')}</b>
    <button class="${st.linked ? 'btn-ghost' : 'btn-p'}" type="button" id="ba-account" >${st.linked ? T('meSet') : T('meLink')}</button>
    <span class="muted" style="font-size:13px;flex-basis:100%">${T('meWhy')}</span>
  </div>
  <div class="card">
    <h3 style="margin-top:0">${T('howT')}</h3>
    <p style="white-space:pre-line;margin:0">${T('how', { bot: esc(D.bot || 'rest_osbot') })}</p>
    <p class="muted" style="margin:6px 0">↓ ${T('getCode')}</p>
    <p class="muted" style="font-size:13px;margin:0">${T('how2')}</p>
  </div>
  <div class="card">
    <h3 style="margin-top:0">${T('mine')}</h3>
    <p class="muted" style="font-size:13px">${T('schedHint')}</p>
    ${all ? '' : `<p style="font-size:13px;color:var(--red)">⏸ ${T('allOff')}</p>`}
    ${gs.length ? `<div class="tbl"><table><thead><tr><th>${T('group')}</th><th>${T('chat')}</th><th>${T('students')}</th>
      ${GKINDS.map(k => `<th style="font-size:12px;text-align:center" title="${esc(T('d.' + k))}">${T('k.' + k).split(' ')[0]}</th>`).join('')}<th></th></tr></thead><tbody>
    ${gs.map(g => {
      const s = g.sched || {}, ok = !!(s.time && !s.auto && (s.days || []).length);
      const sc = s.time ? `${(s.days || []).map(d => DAYS[d - 1]).join(',')} ${esc(s.time)}${s.room ? ' · 🚪' + esc(s.room) : ''}${s.auto ? ` <span class="muted">(${T('auto')})</span>` : ''}` : '';
      return `<tr><td><b>${esc(g.name)}</b><br><span style="font-size:12px" class="muted">🗓 </span><span style="font-size:12px">${sc || `<span class="muted">${T('noSched')}</span>`}</span></td>
        <td style="font-size:13px">${g.chat && g.chat.on ? `${T('chatOn')}${g.chat.title ? '<br><span class="muted">' + esc(g.chat.title) + '</span>' : ''}`
          : g.zhuli_gid ? `<span class="muted">${T('chatNo')}</span>` : '—'}</td>
        <td class="nowrap">${g.n_tg}/${g.n}</td>
        ${GKINDS.map(k => { const need = (k === 'prep' || k === 'prompt') ? ok : !!s.time;
          return `<td style="text-align:center" title="${esc(T('d.' + k))}">${need && s[k] !== false && all && on(k) ? '✅' : '<span class="muted">—</span>'}</td>`; }).join('')}
        <td>${g.zhuli_gid && CI.groupSettings ? `<button class="btn-ghost btn-sm" type="button" onclick="CI.groupSettings('${esc(g.zhuli_gid)}','tg')">⚙</button>` : ''}</td>
      </tr>`; }).join('')}
    </tbody></table></div>` : `<p class="muted">${T('noMine')}</p>`}
  </div>`;
  body.querySelector('#ba-account').onclick=()=>CI.tgModal(()=>{if(body.isConnected&&MODE==='tg')H.drawTg(body)});
};
const save = async cfg => { try{ D.cfg = await H.rpc('t_bot_auto_set', { p_cfg: cfg }); CI.toast(T('saved'), 'ok'); draw(); }catch(e){ CI.toast(CI.errMsg(e), 'err'); } };
H.botAll = async on => { if(!on && !await CI.confirm(T('stopQ'), { danger: true })) return; save({ all: on }); };
H.botKind = (k, on) => save({ [k]: on });
H.botG = async (code, k, on) => {
  try{ const s = await H.rpc('t_group_auto', { p_code: code, p_key: k, p_on: on }); const g = D.groups.find(x => x.code === code); if(g) g.sched = s; CI.toast(T('saved'), 'ok'); }
  catch(e){ CI.toast(CI.errMsg(e), 'err'); redraw(); }
};
document.addEventListener('click',async event=>{
  const b=event.target.closest('button[data-group-action]');
  if(!b||b.disabled||!BODY?.contains(b))return;
  const {gid,name,groupAction}=b.dataset;
  const caption=b.textContent;
  b.disabled=true;b.textContent=CI.t('c.loading');
  try{await (groupAction==='link'?H.botLink:H.botUnlink)(gid,name)}
  finally{b.disabled=false;b.textContent=caption}
});
H.botLink = async (gid, name) => {
  let r; try{ r = await H.rpc('t_group_chat_code', { p_gid: gid }); }catch(e){ return CI.toast(CI.errMsg(e), 'err'); }
  if(!r?.code)return CI.toast(CI.t('c.error'),'err');
  const cmd = '/ulash ' + r.code;
  const modal=CI.modal({ title: '📲 ' + esc(name), html: `<p style="white-space:pre-line">${T('how', { bot: esc(r.bot || D.bot || 'rest_osbot') })}</p>
    <div style="display:flex;gap:8px;align-items:center;margin:10px 0"><code style="font-size:22px;padding:8px 14px;background:#F3F4F6;border-radius:10px;user-select:all">${esc(cmd)}</code>
    <button class="btn-ghost btn-sm" id="ba-cp">${T('copy')}</button></div><p class="muted" style="font-size:13px">${T('how2')}</p>`,
    actions: [{ label: 'OK', cls: 'btn-p', fn: () => redraw() }] });
  const copy=modal.el.querySelector('#ba-cp');
  copy.onclick=()=>CI.copy(cmd,copy);
};
H.botUnlink = async (gid, name) => {
  if(!await CI.confirm(T('unlinkQ', { g: esc(name) }), { danger: true })) return;
  try{ await H.rpc('t_group_chat_code', { p_gid: gid, p_unlink: true }); redraw(); }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
};
})();
