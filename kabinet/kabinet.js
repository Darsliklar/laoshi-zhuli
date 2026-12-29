'use strict';
(()=>{
const D={
movePlan:'Vaqtni ko‘chirish|Перенести|Reschedule|改期',
badPlanTime:'Kelajakdagi, vazifa muddatidan kech bo‘lmagan vaqtni tanlang|Выберите будущее время до срока задания|Choose a future time within the deadline|请选择截止日前的未来时间',
kanal:'📢 Kanal|📢 Канал|📢 Channel|📢 频道',
tasks:'Vazifalar|Задания|Assignments|作业',tGroup:'Guruh|Группа|Group|班级',tGive:'＋ Vazifa berish|＋ Задать|＋ Assign|＋ 布置',
tWords:'📝 Dars so‘zlari vazifasi + PDF varaqlar (guruh chatiga)|📝 Задание по словам урока + PDF (в чат группы)|📝 Lesson words task + PDF sheets (to group chat)|📝 课文生词作业 + PDF（发到班级群）',
tTest:'🧪 Dars testi havolasi (guruh chatiga)|🧪 Ссылка на тест урока (в чат)|🧪 Lesson test link (to group chat)|🧪 课文测验链接（发到班级群）',
tLaoshi:'📚 Laoshi Zhuli testi (Testlar va Hanzi)|📚 Тест Laoshi Zhuli|📚 Laoshi Zhuli test|📚 Laoshi Zhuli 测试',
tLevelUp:'⬆️ Daraja o‘tish testi|⬆️ Тест перехода на уровень|⬆️ Level-up test|⬆️ 升级测试',
tHsk:'🎮 HSK Xotira paneli — diktant, talaffuz, bellashuv, rag‘bat, sovg‘alar|🎮 Панель HSK Xotira|🎮 HSK Xotira panel — dictation, pronunciation, battles, rewards|🎮 HSK Xotira 面板',
tList:'Berilgan vazifalar|Выданные задания|Assigned tasks|已布置作业',tDone:'bajardi|выполнили|done|完成',tDue:'muddat|срок|due|截止',
tNoChat:'Guruhning Telegram chati ulanmagan — ⚙ Guruh sozlamalari → 📲 Telegram|Чат группы не подключён — ⚙ Настройки группы|Group chat not linked — ⚙ Group settings|班级群未绑定——⚙ 班级设置',
tSent:'✅ Guruh chatiga yuborildi|✅ Отправлено в чат группы|✅ Sent to the group chat|✅ 已发送到班级群',tLevel:'Daraja|Уровень|Level|级别',tLesson:'Dars|Урок|Lesson|课',tPart:'Qism|Часть|Part|部分',tAll:'Butun dars|Весь урок|Whole lesson|整课',tSend:'📨 Yuborish|📨 Отправить|📨 Send|📨 发送',
tEmpty:'Hali vazifa berilmagan|Заданий пока нет|No tasks yet|暂无作业',tBot:'Botda ham bor: guruhda /zuoye va /test|В боте: /zuoye и /test в группе|Also in the bot: /zuoye and /test in the group|机器人里也可以：群里发 /zuoye 和 /test',
sysSettings:'Sozlamalar|Настройки|Settings|设置',sStaff:'👥 Xodimlar|👥 Сотрудники|👥 Staff|👥 员工',sBot:'🤖 Bot va avtomatika|🤖 Бот и автоматизация|🤖 Bot & automation|🤖 机器人与自动化',sApply:'📝 Qabul|📝 Приём|📝 Admissions|📝 招生',sPause:'⏸ Davomat qoidalari|⏸ Правила посещаемости|⏸ Attendance rules|⏸ 考勤规则',sSys:'🖥 Tizim|🖥 Система|🖥 System|🖥 系统',
sHealth:'🩺 Holati|🩺 Состояние|🩺 Health|🩺 状态',sLimits:'📈 Limitlar|📈 Лимиты|📈 Limits|📈 限额',sBackup:'🗄 Zaxira|🗄 Резервные копии|🗄 Backup|🗄 备份',sAudit:'📜 Amallar tarixi|📜 Журнал|📜 Audit log|📜 操作记录',
applyTest:'Ariza formasida tezkor daraja testi|Тест уровня в форме заявки|Level test in the application form|报名表中的水平测试',applyHint:'Testli va testsiz QR kodlar, arizalar ro‘yxati — Hisobotlar → Arizalar.|QR-коды и список заявок — Отчёты → Заявки.|QR codes and the list — Reports → Applications.|二维码与报名列表——报表 → 报名。',
openApps:'📝 Arizalarni ochish ↗|📝 Открыть заявки ↗|📝 Open applications ↗|📝 打开报名 ↗',mySettings:'Mening sozlamalarim|Мои настройки|My settings|我的设置',
qManage:'Xabarlar navbati|Очередь сообщений|Message queue|消息队列',qAll:'Barchasi|Все|All|全部',duplicate:'Takroriy|Повторные|Duplicates|重复',history:'Bekor qilinganlar|Отменённые|Cancelled|已取消',
qArchive:'Bekor qilgan admin va vaqt|Кто и когда отменил|Cancelled by and time|取消人和时间',qHint:'Takroriy belgi bir kun ichida bir manzilga bir xil xabarni bildiradi. Asl nusxa alohida qoladi.|Повторы определяются по совпадению получателя и содержимого за день.|Duplicates match the same recipient and content on the same day. The first copy stays separate.|同一天内收件人和内容相同的消息标记为重复。',
qCancel:'Tanlanganlarni bekor qilish|Отменить выбранные|Cancel selected|取消所选',qConfirm:'Tanlangan xabarlar navbatdan olinib, tarixda saqlansinmi?|Убрать выбранные из очереди и сохранить в истории?|Remove selected messages from the queue and keep them in history?|从队列移除所选消息并保留历史记录？',qChanged:'Navbat o‘zgardi. Tanlovni tekshiring.|Очередь изменилась. Проверьте выбор.|Queue changed. Check your selection.|队列已更新，请重新选择。',
q_private:'Shaxsiy|Личные|Private|私聊',q_channel:'Kanal|Канал|Channel|频道',q_group:'Guruh|Группа|Group|群组',
auditHub:'Audit|Аудит|Audit|审计',limitsHub:'Limitlar|Лимиты|Limits|限额',promoHub:'Promokodlar|Промокоды|Promo codes|优惠码',duplicatesHub:'Takrorlangan talabalar|Дубликаты учеников|Duplicate students|重复学生',pausedStudents:'Pauzadagi talabalar|Приостановленные ученики|Paused students|暂停学员',localCopy:'Mahalliy nusxa|Локальная копия|Local backup|本地备份',
hub:'Bo‘limlar|Разделы|Sections|模块',alerts:'Bildirishnomalar|Уведомления|Notifications|通知',urgent:'Shoshilinch|Срочно|Urgent|紧急',normal:'Yangi|Новое|New|新',emptyAlerts:'Yangi ogohlantirish yo‘q|Нет уведомлений|No new alerts|暂无通知',
training:'Dars va topshiriqlar|Занятия и задания|Lessons and tasks|教学与任务',print:'Chop etish va uyga vazifa|Печать и домашние задания|Printables and homework|打印与作业',resources:'Dars materiallari|Материалы|Resources|教学资源',office:'Boshqaruv va hisobotlar|Управление и отчёты|Management and reports|管理与报告',system:'Tizim va arxiv|Система и архив|System and archive|系统与档案',
apps:'Arizalar|Заявки|Applications|申请',health:'Tizim holati|Состояние системы|System health|系统状态',archiveHub:'Tarix va korzinka|История и корзина|History and trash|历史与回收站',
botHub:'Bot boshqaruvi|Управление ботом|Bot management|机器人管理',paymentHub:'To‘lovlar|Платежи|Payments|付款',libraryHub:'Institut kutubxonasi|Библиотека|Library|学院资源库',qgenHub:'Takrorlash savollarini tuzish|Составить вопросы для повторения|Make review questions|生成复习题',monthHub:'Oylik hisobot|Месячный отчёт|Monthly report|月报',backupHub:'Zaxira nusxalari|Резервные копии|Backups|备份',riskHub:'Xavf guruhidagi talabalar|Студенты группы риска|Students at risk|风险学生',
unavailable:'Hisoblagichlar yangilanmadi|Не удалось обновить счётчики|Counts unavailable|计数更新失败',pausedHub:'Yuborish pauzada|Отправка приостановлена|Delivery paused|发送已暂停',
deskCards:'Bugun|Сегодня|Today|今天',unread:'o‘qilmagan|непрочитано|unread|未读',myTg:'Telegram|Telegram|Telegram|Telegram',favHint:'yulduzcha (☆) bosib tez havolalarga qo‘shing|нажмите ☆, чтобы добавить в быстрые ссылки|tap ☆ to pin|点 ☆ 加入快捷方式',
allSections:'Barcha bo‘limlar|Все разделы|All sections|全部板块',tgMine:'Mening ulanishim va guruhlarim|Мой Telegram и группы|My link and groups|我的绑定与班级',tgAuto:'Avtomatik xabarlar|Автосообщения|Automatic messages|自动消息',tgQueue:'Navbat va yo‘nalishlar|Очередь и маршруты|Queue and routes|队列与路由',
newStaff:'Yangi xodim|Новый сотрудник|New staff member|新员工',newStaffHint:'Email va boshlang‘ich parol bilan hisob ochiladi. Kirgandan keyin parolni o‘zi almashtiradi. Telegram uchun «Yangi kod va PIN» bering.|Создаётся аккаунт с email и паролем.|Creates an account with email and a starting password.|使用邮箱和初始密码创建账户。',
name:'Ism|Имя|Name|姓名',email:'Email|Email|Email|邮箱',password:'Parol|Пароль|Password|密码',add:'Qo‘shish|Добавить|Add|添加',created:'Hisob ochildi|Аккаунт создан|Account created|账户已创建',
restricted:'Cheklangan|Ограничен|Restricted|已限制',you:'siz|вы|you|你',restrict:'⛔ Cheklash|⛔ Ограничить|⛔ Restrict|⛔ 限制',allowIn:'✓ Ruxsat berish|✓ Разрешить|✓ Allow|✓ 允许',
makeAdmin:'🛡 Admin qilish|🛡 Сделать админом|🛡 Make admin|🛡 设为管理员',makeTeacher:'👤 Oddiy xodim qilish|👤 Сделать сотрудником|👤 Make staff|👤 设为普通员工',resetLink:'🔑 Parol tiklash xati|🔑 Письмо для сброса|🔑 Reset email|🔑 重置邮件',
force111:'🔑 Vaqtinchalik parol berish|🔑 Временный пароль|🔑 Issue temporary password|🔑 生成临时密码',delStaff:'🗑 O‘chirish|🗑 Удалить|🗑 Delete|🗑 删除',sure:'Ishonchingiz komilmi?|Вы уверены?|Are you sure?|确定吗？',
settings:'⚙ Rol, ruxsatlar va kirish|⚙ Роль, права и вход|⚙ Role, rights and access|⚙ 角色、权限与登录',noGas:'Bu amal uchun Apps Script sozlanmagan|Не настроен Apps Script|Apps Script not configured|未配置 Apps Script',
seeAs:'👁 Boshqa xodim ko‘zi bilan ko‘rish|👁 Посмотреть глазами сотрудника|👁 See it as staff|👁 以员工视角查看',
seeAsHint:'Admin sifatida sizga hamma narsa ochiq — rol tanlash shart emas. Bu tugmalar faqat sinov uchun: laoshi, moderator yoki direktor panelda nimani ko‘rishini tekshirasiz. Hech narsa o‘zgarmaydi.|Админу открыто всё — выбирать роль не нужно. Эти кнопки только для проверки: увидите, что видит учитель, модератор или директор. Ничего не меняется.|As admin you see everything — no role needed. These buttons only preview what a teacher, moderator or director sees. Nothing changes.|管理员可以看到一切，无需选择角色。这些按钮仅用于预览教师、协调员或校长看到的内容，不会更改任何设置。',
previewNow:'Sinov ko‘rinishi: siz hozir panelni «{r}» ko‘zi bilan ko‘ryapsiz|Режим просмотра: панель глазами «{r}»|Preview: you see the panel as «{r}»|预览：您正以「{r}」视角查看',
backAdmin:'Admin ko‘rinishiga qaytish|Вернуться к админу|Back to admin|返回管理员',
rolesHelp:'Rollar nima qiladi|Что дают роли|What roles do|角色说明',
rTeacher:'o‘z guruhlari, kundalik, e’lonlarni o‘qiydi|свои группы, дневник, читает объявления|own groups, diary, reads notices|自己的班级、日志、阅读通知',
rModerator:'+ «Nazorat» bo‘limi, xodimlarga e’lon yubora oladi|+ раздел «Обзор», может отправлять объявления|+ Overview, can post notices|+ 概览，可发布通知',
rDirector:'+ moderator imkoniyatlari va oylik hisobot|+ права модератора и месячный отчёт|+ moderator rights and monthly report|+ 协调员权限和月度报告',
staffRole:'Rol|Роль|Role|角色',
previewStaff:'Panel ko‘rinishi|Вид панели|Panel preview|面板预览',
visits:'Sahifa tashriflari · oxirgi 500 amal|Посещения · последние 500 действий|Visits · last 500 events|页面访问 · 最近500条记录',
devices:'Faol ulanishlar|Активные подключения|Active connections|在线连接',
endSessions:'Barcha qurilmalardan chiqarish|Завершить все сеансы|Sign out all devices|退出所有设备',
partial:'Firebase sessiyalari yopildi. Supabase uchun qayta urining.|Firebase закрыт. Повторите для Supabase.|Firebase signed out. Retry Supabase.|Firebase 已退出，请重试 Supabase。',
backup_last:'Haftalik zaxira|Еженедельная копия|Weekly backup|每周备份',
restore_last:'Tiklash sinovi|Проверка восстановления|Restore test|还原测试',

refresh:'Yangilash|Обновить|Refresh|刷新',online:'Bot ishlayapti|Бот работает|Bot online|机器人在线',unknown:'Ulanish tasdiqlanmadi|Нет подтверждения связи|Connection unconfirmed|未确认连接',
selfTest:'Faqat o‘zimga sinov|Тест только себе|Test only to me|仅发给我测试',testOk:'Shaxsiy chatga yuborildi|Отправлено в личный чат|Sent to your private chat|已发到私聊',noChat:'Shaxsiy Telegram hisobingizni ulang|Подключите личный Telegram|Link your Telegram account|请绑定个人账号',
running:'Yuborish faol|Отправка активна|Sending enabled|发送已开启',queue:'Telegram xabarlar navbati|Очередь Telegram|Telegram queue|消息队列',todaySent:'Bugun yuborilgan|Отправлено сегодня|Sent today|今日已发',waiting:'Kutilmoqda|Ожидают|Waiting|等待中',sending:'Yuborilmoqda|Отправляются|Sending|发送中',failed:'Yetkazilmagan|Не доставлены|Undelivered|未送达',planned:'Rejalashtirilgan vazifa xabarlari|Плановые задания|Scheduled task messages|定时作业消息',
quiet:'Tungi jim rejim|Тихие часы|Quiet hours|夜间静音',fromHour:'Boshlanishi|Начало|From|开始',toHour:'Tugashi|Конец|Until|结束',hoursError:'Ikki xil vaqt tanlang|Укажите разное время|Choose different times|请选择不同时间',
nightHint:'Navbatdagi xabarlar kutadi. Bot buyruqlari va shaxsiy sinov ishlaydi.|Очередь ждёт. Команды и личный тест доступны.|Queued messages wait. Commands and self-tests remain available.|队列暂停，指令和个人测试可用。',
confirmAll:'Barchaga yuborilsinmi?|Отправить всем?|Send to everyone?|发送给所有人？',
breaks:'Ta’til belgilash|Каникулы|Schedule breaks|设置假期',announce:'Guruhga e’lon|Объявления группе|Group announcements|班级通知',summary:'Dars xulosasi|Итоги занятия|Class summaries|课堂总结',homework:'HSK vazifa berish|Задания HSK|Assign HSK tasks|布置HSK作业',
limitHint:'Guruhlar bo‘yicha mavjud huquqlar doirasida|В пределах доступа к группам|Within assigned group access|仅限有权访问的班级',

makeKey:'Yangi kod va PIN|Новый код и PIN|New code and PIN|生成代码和密码',dropKey:'Kodni bekor qilish|Отозвать код|Revoke code|撤销代码',
routes:'Telegram|Telegram|Telegram|Telegram',leave:'Dars yo‘q kunlar|Выходные|Days off|停课',
stop:'Xabarlar navbatini to‘xtatish|Остановить очередь|Pause queue|暂停队列',resume:'Navbatni davom ettirish|Возобновить очередь|Resume queue|继续发送',held:'To‘xtatilgan|Приостановлено|Held|已暂停',
group:'Faqat guruh|Только группа|Group only|仅群聊',private:'Faqat shaxsiy|Только лично|Private only|仅私聊',both:'Ikkalasiga|Оба|Both|两者',none:'Yuborilmasin|Не отправлять|Off|不发送',
missing:'Guruh ulanmagan|Группа не подключена|No linked group|未绑定群聊',
routeInfo:'Oddiy uy vazifalari va ta’til xabarlari|Задания и каникулы|Homework and breaks|作业和假期',
editDiary:'Kundalikni tahrirlash|Редактировать дневник|Edit diary|编辑日志',
postNotice:'Xodimlarga e’lon yuborish|Рассылка сотрудникам|Post staff notices|发布内部通知',
defaults:'Rol bo‘yicha|По роли|Role default|按角色',allow:'Ruxsat|Разрешить|Allow|允许',deny:'Taqiqlash|Запретить|Deny|禁止',

partial:'Saqlandi. Telegram yetkazilishi tasdiqlanmadi.|Сохранено. Доставка не подтверждена.|Saved. Telegram delivery unconfirmed.|已保存，未确认送达。',
home:'Bosh sahifa|Главная|Home|首页',teacher:'Laoshi|Учитель|Teacher|教师',moderator:'Moderator|Модератор|Moderator|协调员',director:'Direktor|Директор|Director|校长',admin:'Admin|Администратор|Admin|管理员',
roles:'Xodimlar va ruxsatlar|Сотрудники и права|Staff access|员工权限',workspace:'Ishchi panel|Рабочая панель|Workspace|工作台',exit:'Chiqish|Выход|Sign out|退出',search:'Qidirish|Поиск|Search|搜索',
diary:'Kundalik|Дневник|Diary|学习日志',staffMsg:'Xodimlarga|Сотрудникам|Staff|教职工',groupMsg:'Guruhlarga|Группам|Groups|班级通知',general:'Umumiy|Общее|General|全体',board:'Ichki e’lonlar|Объявления|Notices|内部通知',archive:'Tarix va korzinka|История и корзина|History & trash|历史和回收站',groups:'Guruhlar|Группы|Groups|班级',fav:'Sevimlilar|Избранное|Favorites|收藏',recent:'Oxirgi|Недавние|Recent|最近',modules:'Bo‘limlar|Разделы|Modules|模块',
empty:'Ma’lumot yo‘q|Нет данных|No entries|暂无数据',error:'Yuklash yoki saqlash imkonsiz. Ulanish va ruxsatlarni tekshiring.|Ошибка доступа или сети|Check connection and permissions|检查网络或权限',
save:'Saqlash|Сохранить|Save|保存',saved:'Saqlandi|Сохранено|Saved|已保存',grade:'Baho (1–5)|Оценка (1–5)|Grade (1–5)|评分 (1–5)',work:'Uy vazifasi|Домашнее задание|Homework|作业',note:'Izoh|Комментарий|Comment|评语',duration:'Daqiqa|Минуты|Minutes|分钟',att:'Davomat|Посещение|Attendance|出勤',
msg:'Topshiriq|Задание|Task|任务',due:'Muddat|Срок|Deadline|截止日期',all:'Barcha xodimlar|Всем|All staff|全体员工',ack:'Tanishdim|Прочитано|Acknowledged|已读',done:'Bajardim|Выполнено|Completed|已完成',pending:'Kutilmoqda|Ожидание|Pending|待办',sent:'Yuborilgan|Отправлено|Sent|已发送',status:'Holat|Статус|Status|状态',
stats:'Nazorat|Обзор|Overview|概览',staff:'Xodimlar|Сотрудники|Staff|员工',today:'Bugun|Сегодня|Today|今天',active:'Faol guruhlar|Активные группы|Active groups|活跃班级',tools:'Dars vositalari|Инструменты|Class tools|课堂工具',cards:'Kartochkalar|Карточки|Flashcards|卡片',cert:'Sertifikat|Сертификат|Certificates|证书',offline:'Oflayn|Нет сети|Offline|离线',retry:'Yangilash|Обновить|Refresh|刷新',conflict:'Yozuv o‘zgargan. Qayta yuklang.|Запись изменилась|Record changed. Reload.|记录已更改，请刷新'};
const t=k=>D[k].split('|')[['uz','ru','en','zh'].indexOf(CI.lang)]||D[k].split('|')[0];
const app=document.querySelector('#app'), $=s=>app.querySelector(s),e=v=>CI.esc(String(v??'')),roles=['teacher','moderator','director','admin'];
const diagnostics=[];
function record(type){
 diagnostics.push({type,at:Date.now(),view});
 try{sessionStorage.setItem('zhuli.diagnostics',JSON.stringify(diagnostics.slice(-30)))}catch{}
}
window.addEventListener('error',()=>record('error'));
window.addEventListener('unhandledrejection',()=>record('promise'));
window.addEventListener('offline',()=>{if($('#status'))$('#status').textContent=t('offline')});
window.addEventListener('online',()=>{if($('#status'))$('#status').textContent=''});
const read=async p=>(await CI.db.ref(p).once('value')).val(),stamp=()=>firebase.database.ServerValue.TIMESTAMP;
let access={};
const can=(k,fallback)=>actual==='admin'?fallback:access[k]==='allow'||(access[k]!=='deny'&&fallback);
let view='home',role,actual,uid,epoch=0,off,legacy={},historyRows=[],notices={},groups={},student='',gid='',day=CI.dayKey(),lesson='1';
const key=k=>'panel.'+uid+'.'+k, get=k=>CI.ls.json(key(k),[]),set=(k,v)=>CI.ls.set(key(k),JSON.stringify(v));
const options=(rows,v)=>rows.map(([k,n])=>`<option value="${e(k)}" ${k===v?'selected':''}>${e(n)}</option>`).join('');
const button=(k,title,attr='')=>`<button type="button" data-action="${k}" ${attr}>${e(title)}</button>`;
const entries=x=>Object.entries(x||{}), active=()=>entries(groups).filter(([,g])=>!g.archived);
const bucketIds={
 training:['laoshi','qgen','groups','transfer','davomat','break','library','daraja'],
 print:['exam','mock','baoming','qogoz','varaq','wnote','cards','wdict','wcross','wsheet'],
 resources:['doska','jadval','ppt','hsk','tools','pult','pinyin','pyjad','tovush','dgames','uzx','frame'],
 office:['chat','apps','hisobot','month','risk','pay','pause','dups','promo','kanal'],
 system:['bugs','health','backup','copy','limits','audit','archive','cert']
};
const Z=(uz,ru,en,zh)=>({uz,ru,en,zh})[CI.lang]||uz;
// 🏹 Doggy o'yinlari Kabinetdan ochilsa: laoshi 3 daqiqalik bir martalik chipta bilan kiradi (faqat o'sha manzilga beriladi)
const DGAMES='https://umidjon-userbot.github.io/DoggyGames/';
window.addEventListener('message',async e=>{
 if(e.origin!==new URL(DGAMES).origin||!e.data||e.data.t!=='doggy-hi'||!e.source||!CI.user||!CI.profile)return;
 let k=null;try{if(!CI.sbRpc)await CI.loadScript(CI.root+'shared/sb.js');k=await CI.sbRpc('dgame_ticket_t',{})}catch{}
 e.source.postMessage(k?{t:'doggy-ok',k}:{t:'doggy-no'},e.origin);
});
// To'liq manzil (boshqa sayt) o'zicha va yangi oynada, qolgani shu sayt ichida
const linkTo=p=>/^https:/.test(p)?`href="${p}" target="_blank" rel="${p.startsWith(DGAMES)?'opener':'noopener'}"`:`href="../${p}"`;
function directory(list){
 return entries(bucketIds).map(([label,ids])=>{
   const group=ids.map(id=>list.find(x=>x[0]===id)).filter(Boolean);
   return group.length?'<section class="hub-group"><h2>'+t(label)+'</h2>'+tiles(group)+'</section>':'';
 }).join('');
}
let totals={},badgesError=false,requestId=0,lastCheck=0;
function numbers(){
 const pending=entries(notices).filter(([,x])=>!x.removed&&x.state!=='done');
 const urgent=pending.some(([,x])=>x.important||(x.due&&x.due<CI.dayKey()));
 const d=role==='admin'?totals:{}, failed=Number(d.failed)||0,bad=Number(d.bad)||0;
 return {transfer:[CI.GT?CI.GT.count():0,true],board:[pending.length,urgent],apps:[Number(d.apps)||0,false],routes:[failed,failed>0],health:[bad+(Number(d.warn)||0),bad>0]};
}
function badge(id){return '<span data-counter="'+id+'" class="hub-count" hidden></span>'}
function alertList(){
 const rows=numbers(),data={transfer:[Z('Sizga guruh topshirilmoqda','Вам передают группу','A group is being handed to you','有班级要交给您'),'#home'],board:[t('board'),'#board'],apps:[t('apps'),'../hisobot/?tab=apps&filter=new'],routes:[t('failed'),'#routes/queue'],health:[t('health'),'../hisobot/?tab=health']};
 const visible=entries(rows).filter(([,v])=>v[0]).sort((x,y)=>Number(y[1][1])-Number(x[1][1]));
 return '<div class="hub-alerts">'+visible.map(([k,[n,red]])=>`<a href="${data[k][1]}" class="${red?'severe':''}"><b>${data[k][0]}</b><span>${red?'! '+t('urgent'):t('normal')} · ${n}</span></a>`).join('')+
 (badgesError&&role==='admin'?'<small>'+t('unavailable')+'</small>':visible.length?'':'<p>'+t('emptyAlerts')+'</p>')+'</div>';
}
function paintCounters(){
 const map=numbers();map.alerts=[Object.values(map).reduce((n,[x])=>n+x,0),Object.values(map).some(([,x])=>x)];
 app.querySelectorAll('[data-counter]').forEach(el=>{
   const [n,red]=map[el.dataset.counter]||[0,false];
   el.hidden=!n;el.textContent=n?(red?'! ':'')+n:'';el.classList.toggle('severe',red);
   el.title=red?t('urgent'):t('normal');
 });
 if($('#alertList'))$('#alertList').innerHTML=alertList();
 if($('#hubPaused'))$('#hubPaused').hidden=role!=='admin'||!totals.paused;
 if($('#badgeError'))$('#badgeError').hidden=role!=='admin'||!badgesError;
 if($('#boardSub'))$('#boardSub').textContent=count()+' '+t('unread');
 if($('#czN'))$('#czN').innerHTML=czNote(map.alerts[0]);
}
async function refreshCounters(force=false){
 paintCounters();
 if(role!=='admin'||!CI.isAdmin()||document.hidden||!navigator.onLine||(!force&&Date.now()-lastCheck<60000))return;
 const id=++requestId;lastCheck=Date.now();
 try{
   const d=await CI.sbRpc('t_panel_badges',{});
   if(id!==requestId||role!=='admin'||uid!==CI.me())return;
   totals=d;badgesError=false;
 }catch{if(id!==requestId)return;badgesError=true}
 paintCounters();
}
setInterval(()=>refreshCounters(),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCounters()});
window.addEventListener('online',()=>refreshCounters(true));
window.addEventListener('pageshow',ev=>{if(ev.persisted)refreshCounters(true)});
function parseView(){
 const [name,tab]=location.hash.slice(1).split('/');
 if(name==='routes')tgTab=['mine','auto','queue'].includes(tab)?tab:'mine';
 if(name==='settings'){const p=location.hash.slice(1).split('/');sTab=['staff','bot','apply','pause','sys'].includes(p[1])?p[1]:'staff';if(sTab==='bot')tgTab=p[2]==='queue'?'queue':'auto';if(sTab==='sys')sysTab=['health','limits','backup','audit'].includes(p[2])?p[2]:'health'}
 return name||'home';
}
function links(){
 const all=CI_MODULES.filter(m=>!m.admin||role==='admin').map(m=>[m.id,CI.t('mod.'+m.id+'.t'),m.id==='kanal'?'kabinet/#kanal':m.path,m.icon]);
 return [...all,['qgen',t('qgenHub'),'laoshi/#qgen','复'],['library',t('libraryHub'),'laoshi/#library','典'],['month',t('monthHub'),'hisobot/?tab=month','月'],['risk',t('riskHub'),'hisobot/?tab=risk','!'],
 ['baoming',Z('HSK ro‘yxati (报名表): .xls import va eksport','Список на HSK (报名表): импорт и экспорт .xls','HSK registration list (报名表): .xls import and export','HSK 批量报名表：导入与导出'),'qogoz/#royxat','报'],
 ...(gr('mock_use')||gr('mock_add')?[['mock',Z('Tayyor mock testlar: HSK 2.0 va 3.0','Готовые пробные тесты: HSK 2.0 и 3.0','Ready mock tests: HSK 2.0 and 3.0','现成模拟试卷：HSK 2.0 / 3.0'),'qogoz/#mock','卷']]:[]),
 ...(role==='admin'?[['chat',Z('Suhbatlar: botga kelgan xabarlar','Чаты: сообщения боту','Chats: messages to the bot','聊天：发给机器人的消息'),'chat/','聊'],['promo',t('promoHub'),'hisobot/?tab=promo','券'],['dups',t('duplicatesHub'),'hisobot/?tab=dups','双'],['apps',t('apps'),'hisobot/?tab=apps&filter=all','申'],['pay',t('paymentHub'),'davomat/?tab=pay','费']]:[...(gr('channel_view')?[['promo',t('promoHub'),'hisobot/?tab=promo','券']]:[]),...(gr('students_admin')?[['dups',t('duplicatesHub'),'hisobot/?tab=dups','双']]:[]),...(gr('apps_view')?[['apps',t('apps'),'hisobot/?tab=apps&filter=all','申']]:[]),...(CI.canPay&&CI.canPay()?[['pay',t('paymentHub'),'davomat/?tab=pay','费']]:[])]),['break',t('leave'),'davomat/?tab=off','📅'],['groups',t('groups'),'laoshi/#groups','班'],['tools',t('tools'),'asboblar/','具'],['pult',Z('Telefon pult: slayd, taymer, lazer','Телефон-пульт: слайды, таймер, лазер','Phone remote: slides, timer, laser','手机遥控：翻页、计时、激光'),'pult/','控'],['exam',Z('Mashq HSK imtihoni: kod, raqam, natija','Пробный HSK: код, номер, результат','HSK mock exam: code, number, result','HSK 模拟考试：代码、序号、成绩'),'qogoz/#exam','考'],['qogoz',Z('Qog‘oz testni kamera bilan tekshirish','Проверка бумажных тестов камерой','Check paper tests with the camera','用摄像头批改纸质试卷'),'qogoz/','阅'],['cards',Z('So‘z kartochkalari','Карточки слов','Word cards','词卡'),'kartochka/?t=cards','卡'],['varaq',Z('Tayyor vazifalar: eshitish, o‘qish, yozish','Готовые задания: слушание, чтение, письмо','Ready worksheets: listening, reading, writing','现成作业：听、读、写'),'varaq/','卷'],['wnote',Z('Ieroglif yozish daftari 田字格','Прописи иероглифов 田字格','Character writing sheets 田字格','田字格练习本'),'kartochka/?t=write','田'],['wdict',Z('Diktant varag‘i','Лист диктанта','Dictation sheet','听写纸'),'kartochka/?t=dict','听'],['wcross',Z('Krossvord','Кроссворд','Crossword','填字游戏'),'krossvord/','字'],['wsheet',Z('Chizish tartibi varag‘i','Лист порядка черт','Stroke order sheet','笔顺练习纸'),'hsk-xotira/#sheet','笔'],['pinyin',Z('Pinyin kursi (6 dars)','Курс пиньинь (6 уроков)','Pinyin course (6 lessons)','拼音入门（6课）'),'hsk-xotira/#pinyin','拼'],['pyjad',Z('Pinyin jadvali: sinf ekrani uchun ham','Таблица пиньинь, в том числе для экрана в классе','Pinyin chart, also for the classroom screen','拼音表（可投屏）'),'hsk-xotira/#jadval','表'],['tovush',Z('O‘xshash tovushlar: zh/z, sh/s, n/ng','Похожие звуки: zh/z, sh/s, n/ng','Similar sounds: zh/z, sh/s, n/ng','听音辨音：zh/z、sh/s、n/ng'),'hsk-xotira/#tovush','音'],['bugs',Z('Muammo bor: xabar berish','Сообщить о проблеме','Report a problem','反馈问题'),'kabinet/#bugs','🐞'],...(role==='admin'||gr('groups_transfer')?[['transfer',Z('Guruhni boshqa laoshiga o‘tkazish','Передать группу другому преподавателю','Transfer a group to another teacher','把班级转给其他老师'),'kabinet/#transfer','转']]:[]),['uzx',Z('O‘zbekcha Xotira','Узбекская Память','Uzbek Memory','乌兹别克语记忆'),'uz/','乌'],['frame',Z('Rasm ramkasi','Фоторамка','Photo frame','照片相框'),'ramka/','框'],['dgames',Z('Doggy o‘yinlari: afsonalar bilan so‘z o‘rganish','Игры Doggy: слова через легенды','Doggy games: words through legends','Doggy 小游戏：在神话中学词语'),'https://umidjon-userbot.github.io/DoggyGames/','戏'],['archive',t('archiveHub'),'laoshi/#trash','↺'],...(role==='admin'?[['cert',t('cert'),'sertifikat/','证']]:[])];
}
function tiles(items){
 return '<div class="tiles">'+items.map(([id,name,path,icon])=>`<article class="line"><em style="background:${CI_MODULES.find(m=>m.id===id)?.color||'#00865a'}">${icon}</em><a ${`${linkTo(path)} data-link="${id}"`}>${e(name)}${['apps','health'].includes(id)?badge(id):''}${CI_MODULES.some(m=>m.id===id)?'<small>'+e(CI.t('mod.'+id+'.d'))+'</small>':''}</a>${button('fav',get('fav').includes(id)?'★':'☆',`data-id="${id}" aria-label="${t('fav')}"`)}</article>`).join('')+'</div>';
}
function home(q=''){
 const list=links(),find=id=>list.find(a=>a[0]===id),fav=get('fav').map(find).filter(Boolean);
 const rec=get('recent').filter(id=>!fav.some(p=>p[0]===id)).map(find).filter(Boolean);
 const quick=['board',...(can('diary',true)?['diary']:[]),...(role==='admin'||SETG.some(gr)?['settings']:[]),...(role!=='teacher'?['stats']:[]),'alerts'];
 const matches=s=>s.toLowerCase().includes(q.toLowerCase());
 const shortcuts=quick.filter(k=>matches(t(k)+(k==='settings'?t('sysSettings')+t('botHub')+t('tgAuto')+t('tgQueue')+t('roles')+t('health'):'')));
 const top=shortcuts.map(k=>`<a href="#${k}">${e(k==='settings'?'⚙ '+t('sysSettings'):t(k))}${badge(k==='settings'?'routes':k)}</a>`).join('');
 const sections=list.filter(([id,name])=>matches(name+' '+id));
 if(q&&!top&&!sections.length)return '<p>'+e(t('empty'))+'</p>';
 const strip=(rows,heading)=>rows.length?`<section class="strip"><b>${heading}</b>${rows.map(([id,name,path])=>`<a data-link="${id}" ${linkTo(path)}>${e(name)}${badge(id)}</a>`).join('')}</section>`:'';
 const guide=`<a href="../qollanma/" target="_blank" rel="noopener">📘 ${({uz:'Qo‘llanma',ru:'Руководство',en:'Guide',zh:'使用指南'})[CI.lang]||'Qo‘llanma'}</a>`;
 return `<nav class="jump ${q?'':'default'}">${top}${q?'':guide+`<a href="../krossvord/" target="_blank" rel="noopener">🧩 ${Z('Krossvord','Кроссворд','Crossword','填字游戏')}</a><a href="${DGAMES}" target="_blank" rel="opener">🏹 ${Z('Doggy o‘yinlari','Игры Doggy','Doggy games','Doggy 小游戏')}</a>`}</nav>
 ${q?'':strip(fav,'★ '+t('fav'))+strip(rec,'↻ '+t('recent'))}
 <div class="directory">${directory(sections)}</div>`;
}
// ⏰ Rejalashtirilgan testlar (Telegram) — ko'rish, vaqtini o'zgartirish, hozir yuborish, bekor qilish
const tsPad=n=>String(n).padStart(2,'0'),tsLocal=iso=>{const d=new Date(Date.parse(iso)+5*3600e3);return d.getUTCFullYear()+'-'+tsPad(d.getUTCMonth()+1)+'-'+tsPad(d.getUTCDate())+'T'+tsPad(d.getUTCHours())+':'+tsPad(d.getUTCMinutes())};
const tsErr=x=>{const m=String(x&&x.message||x);return /invalid_time/.test(m)?Z('Vaqt noto‘g‘ri: kelajakda va 90 kundan oshmasin','Неверное время: в будущем и не дальше 90 дней','Invalid time: must be in the future and within 90 days','时间无效：须为将来且不超过 90 天'):/queue_changed/.test(m)?Z('Holat o‘zgardi — ro‘yxat yangilandi','Статус изменился — список обновлён','Status changed — list refreshed','状态已变化——列表已刷新'):m};
async function tsPlanned(el){
 if(!el)return;
 let L;try{L=await CI.sbRpc('t_ts_upcoming',{})}catch(x){el.hidden=true;return}
 if(!el.isConnected)return;
 const up=L.filter(r=>!r.sent_at&&!r.cancelled_at),old=L.filter(r=>r.sent_at||r.cancelled_at);
 if(!L.length){el.innerHTML=`<details><summary>⏰ ${Z('Rejalashtirilgan testlar','Запланированные тесты','Scheduled tests','定时测验')} · 0</summary><p class="muted">${Z('Test rejalashtirish: Testlar va Hanzi → test → ⏰ Telegram’ga rejalashtirish','Запланировать тест: Тесты и Ханзи → тест → ⏰ В Telegram по расписанию','To schedule a test: Tests & Hanzi → test → ⏰ Schedule to Telegram','定时发送测验：测验与汉字 → 测验 → ⏰ 定时发到 Telegram')}</p></details>`;return}
 const who=r=>[r.to_group?'👥 '+e(r.gname||Z('guruh','группа','group','班级')):'',r.to_me?'👤 '+Z('menga','мне','me','我'):''].filter(Boolean).join(' · ')+(role==='admin'&&!r.mine&&r.teacher?' · '+e(r.teacher):'');
 el.innerHTML=`<details open><summary>⏰ ${Z('Rejalashtirilgan testlar','Запланированные тесты','Scheduled tests','定时测验')} · ${up.length}</summary>
  ${up.map(r=>`<form class="line ts-row" data-ts="${r.id}"><div class="ts-t"><b><a href="../laoshi/#tests" title="${e(r.test)}">📝 ${e(r.title)}</a></b><small>${who(r)}</small></div><label>${Z('Vaqti (Toshkent)','Время (Ташкент)','Time (Tashkent)','时间（塔什干）')}<input type="datetime-local" name="at" step="300" required value="${tsLocal(r.at)}"></label><button type="submit">💾 ${t('save')}</button><button type="button" data-tsnow>⚡ ${Z('Hozir','Сейчас','Now','立即')}</button><button type="button" data-tsx>🚫 ${Z('Bekor qilish','Отменить','Cancel','取消')}</button></form>`).join('')||`<p class="muted">${Z('Kutilayotgan test yo‘q','Ожидающих тестов нет','No pending tests','没有待发送的测验')}</p>`}
  ${old.length?`<p class="muted small" style="margin-top:10px">${old.map(r=>`${r.cancelled_at?'🚫':/unlinked/.test(r.result||'')?'⚠️':'✅'} ${e(r.title)} · ${tsLocal(r.sent_at||r.cancelled_at).replace('T',' ')}`).join('<br>')}</p>`:''}</details>`;
 for(const f of el.querySelectorAll('form[data-ts]')){
  const id=Number(f.dataset.ts),run=async(fn,args,ok)=>{try{await CI.sbRpc(fn,Object.assign({p_id:id},args||{}));CI.toast(ok,'ok')}catch(x){CI.toast(tsErr(x),'err')}tsPlanned(el)};
  f.onsubmit=ev=>{ev.preventDefault();const v=f.elements.at.value;run('t_ts_move',{p_at:new Date(Date.parse(v+':00+05:00')).toISOString()},'⏰ '+Z('Vaqt o‘zgartirildi','Время изменено','Time changed','时间已修改'))};
  f.querySelector('[data-tsnow]').onclick=async()=>{if(await CI.confirm(Z('Hozir yuborilsinmi?','Отправить сейчас?','Send now?','现在发送吗？')))run('t_ts_now',{},'⚡ '+Z('Yuborildi — 1 daqiqada Telegramda','Отправлено — через минуту в Telegram','Sent — in Telegram within a minute','已发送——1 分钟内到达 Telegram'))};
  f.querySelector('[data-tsx]').onclick=async()=>{if(await CI.confirm(Z('Bu reja bekor qilinsinmi?','Отменить этот план?','Cancel this schedule?','取消这个定时吗？'),{danger:true}))run('t_ts_cancel',{},Z('Bekor qilindi','Отменено','Cancelled','已取消'))};
 }
}
// 📋 Arizalar bildirishnomalar bilan bitta joyda (yangi arizalar ro'yxati)
async function czApps(){
 if(!(role==='admin'||gr('apps_view')))return;const el=$('#czApps');if(!el)return;
 let L=[];try{L=await CI.sbRpc('t_apps',{p_status:'new'})}catch(x){return}
 const box=$('#czApps');if(!box)return;box.hidden=false;
 const ago=d=>{try{return new Date(d).toLocaleString({uz:'ru-RU',ru:'ru-RU',en:'en-GB',zh:'zh-CN'}[CI.lang]||'ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(x){return ''}};
 box.innerHTML=`<h2>📋 ${t('apps')} <small>${Z('yangi','новые','new','新')}: ${L.length}</small></h2>`+(L.length?'<div class="cz-app-list">'+L.slice(0,12).map(a=>`<a href="../hisobot/?tab=apps&filter=new"><b>${e(a.name||'—')}</b><span>${e([a.course,a.level,a.time_pref].filter(Boolean).join(' · '))}</span><small>${e(ago(a.created_at))}</small></a>`).join('')+'</div>':`<p class="muted">${Z('Yangi ariza yo‘q','Новых заявок нет','No new applications','暂无新报名')}</p>`)+`<p><a class="cz-more" href="../hisobot/?tab=apps&filter=all">${Z('Barcha arizalar →','Все заявки →','All applications →','全部报名 →')}</a></p>`;
}
// 🪟 Oddiy rejim: oltita katta tugma (xitoychasi doim ko'rinadi), qolgan hamma bo'lim «Hammasi» ichida. Tanlov shu qurilmada, har xodimga alohida.
// Hali tanlamagan bo'lsa: xitoy tilida ishlaydigan laoshiga oddiy, qolganlarga to'liq. Boshqaruvchi va adminga — to'liq.
let allOpen=false;
const simple=()=>{const v=CI.ls.get(key('mode'));return v?v==='simple':role==='teacher'&&actual==='teacher'&&CI.lang==='zh'};
function modeSwitch(){const s=simple();return `<div class="mode-sw" role="group" aria-label="${Z('Ko‘rinish','Вид','View','显示模式')}">${[['simple',Z('Oddiy','Простой','Simple','简洁')],['full',Z('To‘liq','Полный','Full','完整')]].map(([k,l])=>`<button type="button" data-action="mode" data-id="${k}" aria-pressed="${(k==='simple')===s}">${l}</button>`).join('')}</div>`}
function simpleHome(q){
 if(q)return home(q);
 const B=[['../davomat/','考勤','勤',['Davomat','Посещаемость','Attendance','点名、扫码签到'],'#00865a'],
  ['#tasks','布置作业','作',['Vazifa berish','Задать задание','Give homework','把作业和测验发给班级'],'#a8471f'],
  ['../ppt/','课件','课',['Slaydlar','Слайды','Slides','做课件、上课放映'],'#2f5750'],
  ['../laoshi/#tests','测验','考',['Test','Тесты','Tests','出题、看成绩'],'#be3a2b'],
  ['../laoshi/#groups','我的班级','班',['Guruhim','Моя группа','My class','学生名单和代码'],'#2f5f8a']];
 const i=Math.max(0,['uz','ru','en','zh'].indexOf(CI.lang));
 return `<nav class="sm-grid">${B.map(([u,zh,ic,l,c])=>`<a href="${u}" style="--c:${c}"><i aria-hidden="true">${ic}</i><b lang="zh">${zh}</b><span>${e(l[i])}</span></a>`).join('')}
 <button type="button" data-action="simpleAll" aria-expanded="${allOpen}" style="--c:#8a6a1c"><i aria-hidden="true">${allOpen?'收':'全'}</i><b lang="zh">${allOpen?'收起':'全部功能'}</b><span>${allOpen?Z('Yopish','Свернуть','Close','只看常用功能'):Z('Hammasi','Все разделы','Everything','查看所有栏目')}</span></button></nav>
 ${allOpen?`<div id="smAll">${home()}</div>`:''}`;
}
const homeBox=(q='')=>simple()?simpleHome(q):home(q);
// 🎨 Bosh sahifa: salomlashish paneli va tezkor tugmalar
function czNote(n){return n?`🔔 <a href="#alerts">${Z(n+' ta yangi bildirishnoma',n+' новых уведомлений',n+' new notifications','新通知 '+n+' 条')}</a>`:Z('✨ Yangi bildirishnoma yo‘q','✨ Новых уведомлений нет','✨ No new notifications','✨ 暂无新通知')}
function czHero(){
 const h=new Date().getHours(),g=h<5?Z('Xayrli tun','Доброй ночи','Good night','晚上好'):h<11?Z('Xayrli tong','Доброе утро','Good morning','早上好'):h<17?Z('Xayrli kun','Добрый день','Good afternoon','下午好'):Z('Xayrli kech','Добрый вечер','Good evening','晚上好');
 const now=new Date();let d=CI.dayKey();
 if(CI.lang==='uz'||!CI.lang){const W=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'],M=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];d=W[now.getDay()]+', '+now.getDate()+'-'+M[now.getMonth()]}
 else try{d=now.toLocaleDateString({ru:'ru-RU',en:'en-GB',zh:'zh-CN'}[CI.lang],{weekday:'long',day:'numeric',month:'long'})}catch(x){}
 const nm=(CI.myName()||'').trim();
 const q=[['../davomat/','✓',Z('Davomat','Посещаемость','Attendance','考勤')],['#tasks','📝',t('tasks')],['../ppt/','课','Make Easy PPT'],['../hsk-xotira/','记','HSK Xotira'],['../varaq/','🖨',Z('Tayyor vazifalar','Готовые задания','Worksheets','现成作业')],['../qollanma/','📘',Z('Qo‘llanma','Руководство','Guide','使用指南'),1]];
 const sm=simple();
 return `<section class="hero2 cz-hero${sm?' sm-hero':''}"><div><small>${e(d)} · ${t(role)}</small><h1>${e(g)}${nm?', '+e(nm):''}!</h1><p id="czN">${czNote(0)}</p><small id="badgeError" hidden>${t('unavailable')}</small></div>
 ${sm?'':`<nav class="cz-quick">${q.map(([u,i,l,nw])=>`<a href="${u}"${nw?' target="_blank" rel="noopener"':''}><span>${i}</span>${e(l)}</a>`).join('')}</nav>`}${window.LZ_CN?LZ_CN.lan():''}</section>${!sm&&window.LZ_CN?LZ_CN.card():''}`;
}
function count(){return entries(notices).filter(([,x])=>!x.state&&!x.removed).length}
function error(){record('operation');if($('#status'))$('#status').textContent=t('error')}
/* 🤖 Avtomatik bot xabarlari: admin bir bosishda Pauza qiladi / yoqadi (t_zl_control). Pauzada xabarlar navbatda kutadi. */
/* 🖼 Rasm ramkasi: admin yangi ramka yuklaydi (eskisi arxivda qoladi), o'quvchilar ../ramka/ sahifasida ishlatadi */
const FR_URL='https://darsliklar.github.io/laoshi-zhuli/ramka/';
function fileToImg(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(Z("Rasm ochilmadi","Не удалось открыть изображение","Image could not be opened","图片无法打开")));i.src=u})}
async function frameAdmin(el){
 el.innerHTML='<div class="card"><p class="muted">'+Z("Yuklanmoqda…","Загрузка…","Loading…","加载中…")+'</p></div>';
 let L=[];try{L=await CI.sbRpc('t_frame_list',{})}catch(x){el.innerHTML='<div class="card"><p>⚠ '+e(x.message)+'</p></div>';return}
 const act=L.find(x=>x.active);
 el.innerHTML='<div class="card fr-card"><div class="fr-prev"><img id="frImg" alt="" src="'+(act?'':'../ramka/frame.webp')+'"></div><div class="fr-side">'+
  '<h3 style="margin-top:0">🖼 '+Z("Rasm ramkasi","Фоторамка","Photo frame","照片相框")+'</h3><p class="muted">'+Z("O'quvchilar havolani ochib, o'z rasmini shu ramkaga joylaydi, ismini yozadi va yuklab oladi. Yangi ramka yuklasangiz, sahifa darrov o'shani ko'rsatadi. Ramka o'rtasi <b>shaffof</b> (PNG) yoki <b>oq</b> bo'lishi kerak.","Ученики открывают ссылку, вставляют своё фото в рамку, пишут имя и скачивают. Новая рамка сразу появляется на странице. Середина рамки должна быть <b>прозрачной</b> (PNG) или <b>белой</b>.","Students open the link, place their photo in the frame, add their name and download it. A newly uploaded frame appears on the page right away. The frame centre must be <b>transparent</b> (PNG) or <b>white</b>.","学员打开链接，把自己的照片放进相框，写上名字并下载。上传新相框后页面会立即显示新相框。相框中间须为<b>透明</b>（PNG）或<b>白色</b>。")+'</p>'+
  '<p><b>'+Z("Hozirgi:","Текущая:","Current:","当前：")+'</b> '+(act?e(act.title||Z("Nomsiz","Без названия","Untitled","未命名"))+' · '+e(String(act.at).slice(0,10)):Z("standart (Yangi yil)","стандартная (Новый год)","default (New Year)","默认（新年）"))+'</p>'+
  '<div class="row" style="gap:6px;flex-wrap:wrap"><a class="btn sm" href="../ramka/" target="_blank" rel="noopener">↗ '+Z("Sahifani ochish","Открыть страницу","Open page","打开页面")+'</a><button class="btn sm" id="frCopy">🔗 '+Z("Havolani nusxalash","Копировать ссылку","Copy link","复制链接")+'</button><button class="btn sm primary" id="frPost">📣 '+Z("Kanalga e'lon","Пост в канал","Post to channel","发布到频道")+'</button></div>'+
  '<hr><label>'+Z("Yangi ramka nomi (sahifa sarlavhasi)","Название новой рамки (заголовок страницы)","New frame title (page heading)","新相框名称（页面标题）")+'</label><input id="frT" maxlength="80" placeholder="'+Z("Masalan: ❄️ Yangi Yilda Yangi Marralar!","Например: ❄️ С Новым годом!","e.g. ❄️ Happy New Year!","例如：❄️ 新年新目标！")+'"><input type="file" id="frF" accept="image/png,image/webp,image/jpeg" hidden><button class="btn primary" id="frUp" style="margin-top:8px">⬆ '+Z("Yangi ramka yuklash","Загрузить новую рамку","Upload new frame","上传新相框")+'</button>'+
  (L.length?'<h4>'+Z("Oldingi ramkalar","Предыдущие рамки","Previous frames","以前的相框")+'</h4><div class="fr-list">'+L.map(x=>'<div class="fr-it"><span>'+(x.active?'✅ ':'')+e(x.title||Z("Nomsiz","Без названия","Untitled","未命名"))+' <small class="muted">'+e(String(x.at).slice(0,10))+' · '+x.kb+' KB</small></span>'+(x.active?'':'<button class="btn sm" data-fra="'+x.id+'">'+Z("Faol qilish","Сделать активной","Make active","设为当前")+'</button>')+'</div>').join('')+'</div>':'')+'</div></div>';
 if(act){CI.sbRpc&&fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/rest/v1/rpc/frame_current',{method:'POST',headers:{apikey:'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj',Authorization:'Bearer sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj','Content-Type':'application/json'},body:'{}'}).then(r=>r.json()).then(d=>{if(d&&d.data)$('#frImg').src='data:'+d.mime+';base64,'+d.data}).catch(()=>{})}
 $('#frCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(FR_URL);CI.toast&&CI.toast('🔗 '+Z("Nusxalandi","Скопировано","Copied","已复制"),'ok')};
 el.querySelectorAll('[data-fra]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await CI.sbRpc('t_frame_activate',{p_id:+b.dataset.fra});frameAdmin(el)}catch(x){CI.toast(x.message,'err');b.disabled=false}});
 $('#frUp').onclick=()=>$('#frF').click();
 $('#frF').onchange=async ev=>{const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f)return;const up=$('#frUp');up.disabled=true;up.textContent='⏳ '+Z("Tayyorlanmoqda…","Подготовка…","Preparing…","准备中…");
  try{const img=await fileToImg(f),k=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   let mime='image/webp',url=c.toDataURL(mime,.92);if(!url.startsWith('data:image/webp')){mime='image/png';url=c.toDataURL(mime)}
   await CI.sbRpc('t_frame_upload',{p_title:$('#frT').value.trim(),p_data:url.split(',')[1],p_mime:mime});CI.toast('✅ '+Z("Yangi ramka faol","Новая рамка активна","New frame is live","新相框已启用"),'ok');frameAdmin(el)}
  catch(x){CI.toast(x.message,'err');up.disabled=false;up.textContent='⬆ '+Z("Yangi ramka yuklash","Загрузить новую рамку","Upload new frame","上传新相框")}};
 $('#frPost').onclick=()=>{const im=$('#frImg');const def="🖼 Yangi rasm ramkasi!\n\nRasmingizni yuklang, ismingizni yozing va tayyor rasmni yuklab oling 👇\n\n"+FR_URL+"\n\n#xiaogou_hsk";
  const m=CI.modal({title:'📣 '+Z("Kanalga e'lon","Пост в канал","Post to channel","发布到频道"),html:'<label class="chk"><input type="checkbox" id="fpImg" checked> 🖼 '+Z("Ramka rasmi bilan","С изображением рамки","With the frame image","附带相框图片")+'</label><div class="pp-wrap"><textarea id="fpTx" rows="9" style="width:100%">'+e(def)+'</textarea><div><div class="muted" style="font-size:12px">👁 '+Z("Kanalda shunday ko'rinadi","Так будет в канале","Preview in the channel","频道中显示效果")+'</div><div class="tgpost"><img id="fpI" src="'+im.src+'" style="display:block;width:100%"><div class="tgtx" id="fpPv"></div><div class="tgbtn">🖼 Ramkani ochish</div></div></div></div>',
   actions:[{label:CI.t('c.cancel'),cls:'btn-ghost'},{label:'📣 '+Z("Yuborish","Отправить","Send","发送"),cls:'btn-brand',keep:true,fn:close=>{send(close);return false}}]});
  const me=m.el,tx=me.querySelector('#fpTx'),ck=me.querySelector('#fpImg'),upd=()=>{me.querySelector('#fpPv').textContent=tx.value;me.querySelector('#fpI').style.display=ck.checked?'':'none'};tx.oninput=upd;ck.onchange=upd;upd();
  async function send(close){const t0=tx.value.trim();if(ck.checked&&t0.length>1024)return CI.toast(Z("Rasm izohi 1024 belgidan oshmasin","Подпись к фото — не более 1024 символов","Photo caption must be 1024 characters or less","图片说明不能超过 1024 个字符"),'err');
   try{let b64=null;if(ck.checked){const c=document.createElement('canvas'),w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,1280/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);b64=c.toDataURL('image/jpeg',.86).split(',')[1]}
    await CI.sbRpc('t_channel_post',{p_text:t0,p_img:b64,p_btn_text:'🖼 Ramkani ochish',p_btn_url:FR_URL,p_preview:true});CI.toast('📣 '+Z("Navbatga qo'yildi","Поставлено в очередь","Queued","已加入发送队列"),'ok');close()}catch(x){CI.toast(x.message,'err')}}};
}
/* 🔑 Bitta GitHub kaliti: Kabinetda bir marta saqlanadi va Content Manager Kabinet ichida ochilganda unga beriladi.
   Javob faqat umidjon-userbot.github.io dagi Content Manager sahifasiga, faqat shu iframe'ga yuboriladi. */
const GH_K='zhuli.gh.v1',CCM_ORIGIN='https://umidjon-userbot.github.io';
const ghKey=()=>{try{return localStorage.getItem(GH_K)||''}catch(x){return ''}};
function ghKeyBar(){const k=ghKey();return '<div class="card gh-key" style="padding:8px 12px;margin-bottom:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>🔑 '+Z("GitHub kaliti:","Ключ GitHub:","GitHub key:","GitHub 密钥：")+' '+(k?'<b>✅ '+Z("saqlangan","сохранён","saved","已保存")+'</b> <span class="muted">('+e(k.slice(0,11))+'••••)</span>':'<b>'+Z("kiritilmagan","не введён","not set","未填写")+'</b>')+'</span>'+
 (k?'<button class="btn sm" id="ghChg">'+Z("Almashtirish","Заменить","Replace","更换")+'</button><button class="btn sm ghost" id="ghDel">'+Z("O'chirish","Удалить","Remove","删除")+'</button>':'<input type="password" id="ghIn" placeholder="github_pat_… / ghp_…" autocomplete="off" style="flex:1;min-width:200px"><button class="btn sm primary" id="ghSave">'+t('save')+'</button>')+
 '<span class="muted small" style="flex-basis:100%">'+Z("Bitta kalit: Darsliklar akkauntining <b>classic token</b>i (repo + workflow) — laoshi-zhuli va chinese-content-manager ikkalasiga ishlaydi. Content Manager bu yerda parolsiz ochiladi.","Один ключ: <b>classic token</b> аккаунта Darsliklar (repo + workflow) — подходит и для laoshi-zhuli, и для chinese-content-manager. Content Manager здесь открывается без пароля.","One key: the Darsliklar account <b>classic token</b> (repo + workflow) — works for both laoshi-zhuli and chinese-content-manager. Content Manager opens here without a password.","一个密钥：Darsliklar 账号的 <b>classic token</b>（repo + workflow），laoshi-zhuli 和 chinese-content-manager 都能用。在这里打开 Content Manager 无需密码。")+'</span></div>'}
function ghKeyWire(box){
 const re=()=>render();
 const sv=box.querySelector('#ghSave');if(sv)sv.onclick=()=>{const v=(box.querySelector('#ghIn').value||'').trim();if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(v))return CI.toast&&CI.toast(Z("Kalit formati noto'g'ri","Неверный формат ключа","Invalid key format","密钥格式不正确"),'err');try{localStorage.setItem(GH_K,v)}catch(x){}re()};
 const ch=box.querySelector('#ghChg');if(ch)ch.onclick=()=>{try{localStorage.removeItem(GH_K)}catch(x){}re()};
 const dl=box.querySelector('#ghDel');if(dl)dl.onclick=()=>{if(confirm(Z("GitHub kalitini shu brauzerdan o'chiramizmi?","Удалить ключ GitHub из этого браузера?","Remove the GitHub key from this browser?","要从此浏览器删除 GitHub 密钥吗？"))){try{localStorage.removeItem(GH_K)}catch(x){}re()}};
}
window.addEventListener('message',ev=>{
 if(ev.origin!==CCM_ORIGIN||!ev.data||ev.data.type!=='ccm:hello')return;
 const fr=document.getElementById('kbFrame');if(!fr||ev.source!==fr.contentWindow)return;
 if(!(window.CI&&CI.role&&CI.role()==='admin')&&!document.getElementById('botSw'))return;
 fr.contentWindow.postMessage({type:'ccm:auth',ok:true,gh:ghKey()},CCM_ORIGIN);
});
/* 🎉 Guruh yakuni kartasi (oy / yil): jami ko'rsatkichlar va eng faol 3 o'quvchi — yuklab olish yoki kanalga e'lon */
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('#tk-wrap');if(b&&b.dataset.code)groupWrap(b.dataset.code)});
async function groupWrap(code){
 const now=new Date(),Y=now.getMonth()===0&&now.getDate()<=15?now.getFullYear()-1:now.getFullYear(),UZ=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const P={year:[Y+'-01-01',Y+'-12-31',Y+'-yil yakuni',Y+'年'],month:[iso(new Date(now.getFullYear(),now.getMonth(),1)),iso(now),UZ[now.getMonth()]+' '+now.getFullYear(),now.getMonth()+1+'月'],prev:[iso(new Date(now.getFullYear(),now.getMonth()-1,1)),iso(new Date(now.getFullYear(),now.getMonth(),0)),UZ[(now.getMonth()+11)%12]+' '+(now.getMonth()?now.getFullYear():now.getFullYear()-1),((now.getMonth()+11)%12+1)+'月']};
 let per='year',names=true,D=null;
 const m=CI.modal({title:'🎉 '+Z("Guruh yakuni","Итоги группы","Group summary","班级总结"),html:'<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" data-gp="year">'+Z("Yil","Год","Year","全年")+'</button><button class="btn sm" data-gp="month">'+Z("Shu oy","Этот месяц","This month","本月")+'</button><button class="btn sm" data-gp="prev">'+Z("O'tgan oy","Прошлый месяц","Last month","上个月")+'</button><label class="chk" style="margin-left:auto"><input type="checkbox" id="gwN" checked> '+Z("Ismlar ko'rinsin","Показывать имена","Show names","显示姓名")+'</label></div><canvas id="gwC" style="width:100%;max-width:420px;display:block;margin:0 auto;border-radius:12px"></canvas>',
  actions:[{label:'⬇ '+Z("Yuklab olish","Скачать","Download","下载"),cls:'btn-ghost',keep:true,fn:()=>{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='guruh-yakuni-'+code+'.png';a.click();return false}},
   ...(document.getElementById('botSw')?[{label:'📣 '+Z("Kanalga","В канал","To channel","发到频道"),cls:'btn-brand',keep:true,fn:close=>{post(close);return false}}]:[])]});
 const el=m.el,cv=el.querySelector('#gwC');
 async function load(){el.querySelectorAll('[data-gp]').forEach(b=>b.classList.toggle('primary',b.dataset.gp===per));
  try{D=await CI.sbRpc('t_group_wrap',{p_code:code,p_from:P[per][0],p_to:P[per][1]})}catch(x){CI.toast(x.message,'err');return}draw()}
 function draw(){if(!D)return;const X=cv.getContext('2d'),w=1080,h=1350;cv.width=w;cv.height=h;
  const g=X.createLinearGradient(0,0,w,h);g.addColorStop(0,'#C62828');g.addColorStop(.55,'#8E0E0E');g.addColorStop(1,'#4A0606');X.fillStyle=g;X.fillRect(0,0,w,h);
  X.fillStyle='#FFD54F';X.font='900 58px "Noto Serif SC","Songti SC",serif';X.textAlign='left';X.fillText(P[per][3],70,120);
  X.fillStyle='#fff';X.font='800 60px system-ui,sans-serif';const nm=String(D.name||'');X.fillText(nm.length>24?nm.slice(0,23)+'…':nm,70,200);
  X.fillStyle='rgba(255,255,255,.8)';X.font='600 34px system-ui,sans-serif';X.fillText(P[per][2][0].toUpperCase()+P[per][2].slice(1)+' · HSK Xotira',70,252);
  const fN=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' '),hrs=Math.round(D.secs/360)/10;
  const T=[['👥',D.students+' / '+D.total,'faol o\'quvchi'],['🧠',fN(D.pairs),'marta so\'z mashqi'],['⏱',String(hrs).replace('.',',')+' soat','birga o\'qidik'],D.write>=10?['✍️',fN(D.write),'ieroglif yozildi']:['🎮',fN(D.games),'mashq bajarildi'],['📅',D.days,'faol kun'],['📝',D.hw,'uy vazifasi']];
  T.forEach((tl,i)=>{const x=70+(i%2)*485,y=300+Math.floor(i/2)*190;X.fillStyle='#FFFDF7';X.beginPath();X.roundRect?X.roundRect(x,y,455,170,28):X.rect(x,y,455,170);X.fill();
   X.fillStyle='#000';X.font='44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';X.fillText(tl[0],x+26,y+58);
   X.fillStyle='#B71C1C';let fs=70;X.font='900 '+fs+'px system-ui,sans-serif';while(X.measureText(String(tl[1])).width>400&&fs>36){fs-=6;X.font='900 '+fs+'px system-ui,sans-serif'}X.fillText(String(tl[1]),x+26,y+128);
   X.fillStyle='#5b5f66';X.font='600 28px system-ui,sans-serif';X.fillText(tl[2],x+26,y+158)});
  const ty=880;X.fillStyle='#FFD54F';X.font='800 40px system-ui,sans-serif';X.fillText('🏆 Eng faol o\'quvchilar',70,ty);
  (D.top||[]).forEach((s,i)=>{const y=ty+40+i*95;X.fillStyle='rgba(255,255,255,'+(i?'.12':'.22')+')';X.beginPath();X.roundRect?X.roundRect(70,y,w-140,80,22):X.rect(70,y,w-140,80);X.fill();
   X.fillStyle='#fff';X.font='800 40px system-ui,sans-serif';X.fillText(['🥇','🥈','🥉'][i]+'  '+(names?String(s.name||'').split(' ').slice(0,2).join(' ').slice(0,26):(s.avatar||'🐼')+' O\'quvchi '+(i+1)),96,y+54);
   X.textAlign='right';X.font='700 32px system-ui,sans-serif';X.fillText(fN(s.xp||0)+' XP · '+s.days+' kun',w-96,y+52);X.textAlign='left'});
  X.textAlign='center';X.fillStyle='#fff';X.font='700 32px system-ui,sans-serif';X.fillText('❤️ Xiaogou guruhimiz bilan faxrlanadi! 加油！',w/2,h-120);
  X.fillStyle='rgba(255,255,255,.75)';X.font='500 26px system-ui,sans-serif';X.fillText('Samarqand Konfutsiy instituti · @xiaogou_hsk',w/2,h-70);X.textAlign='left'}
 el.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>{per=b.dataset.gp;load()});
 el.querySelector('#gwN').onchange=ev=>{names=ev.target.checked;draw()};
 async function post(close){if(!D)return;const tx='🎉 '+D.name+' — '+P[per][2]+'!\n\n👥 '+D.students+' faol o\'quvchi · 🧠 '+D.pairs+' marta so\'z mashqi · ⏱ '+String(Math.round(D.secs/360)/10).replace('.',',')+' soat\n'+(D.top&&D.top[0]&&names?'🥇 '+D.top.map(s=>String(s.name).split(' ')[0]).join(', ')+'\n':'')+'\n❤️ Xiaogou guruhimiz bilan faxrlanadi! 加油！';
  if(!confirm('Kanalga yuboramizmi?\n\n'+tx))return;
  const c2=document.createElement('canvas');c2.width=864;c2.height=1080;c2.getContext('2d').drawImage(cv,0,0,864,1080);
  try{await CI.sbRpc('t_channel_post',{p_text:tx,p_img:c2.toDataURL('image/jpeg',.86).split(',')[1],p_btn_text:'🎮 HSK Xotira',p_btn_url:'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/',p_preview:true});CI.toast('📣 '+Z("Navbatga qo'yildi","Поставлено в очередь","Queued","已加入发送队列"),'ok');close()}catch(x){CI.toast(x.message,'err')}}
 load();
}
async function botSwitch(){
 const b=document.getElementById('botSw');if(!b)return;
 const paint=d=>{b.dataset.p=d.paused?'1':'0';b.classList.toggle('off',!!d.paused);b.textContent=d.paused?'⏸ '+Z("Bot pauzada","Бот на паузе","Bot paused","机器人已暂停")+(d.held?' · '+d.held:''):'🤖 '+Z("Bot yoqiq","Бот включён","Bot on","机器人已开启");
  b.title=d.paused?Z("Avtomatik xabarlar to'xtatilgan","Автосообщения остановлены","Automatic messages are paused","自动消息已暂停")+(d.held?' — '+Z("navbatda","в очереди","queued","排队中")+' '+d.held:'')+'. '+Z("Bosing — yoqish","Нажмите — включить","Click to turn on","点击开启"):Z("Avtomatik xabarlar ishlayapti. Bosing — vaqtincha to'xtatish (Pauza)","Автосообщения работают. Нажмите — пауза","Automatic messages are running. Click to pause","自动消息运行中。点击可暂停")};
 try{paint(await CI.sbRpc('t_zl_control',{}))}catch(e){b.textContent='🤖 ?';return}
 b.onclick=async()=>{const off=b.dataset.p==='1';
  if(!confirm(off?Z("Bot xabarlarini YOQAMIZMI? Navbatda kutayotgan xabarlar ham yuboriladi.","Включить сообщения бота? Сообщения из очереди тоже будут отправлены.","Turn bot messages ON? Queued messages will be sent too.","要开启机器人消息吗？排队中的消息也会发送。"):Z("Bot xabarlarini PAUZA qilamizmi? Yangi xabarlar navbatda kutib turadi, yoqqaningizda yuboriladi.","Поставить сообщения бота на ПАУЗУ? Новые сообщения подождут в очереди и уйдут после включения.","PAUSE bot messages? New messages will wait in the queue and go out when you turn it back on.","要暂停机器人消息吗？新消息会在队列中等待，开启后再发送。")))return;
  b.disabled=true;try{paint(await CI.sbRpc('t_zl_control',{p_pause:!off}));CI.toast&&CI.toast(off?'🤖 '+Z("Bot yoqildi","Бот включён","Bot turned on","机器人已开启"):'⏸ '+Z("Bot pauzada","Бот на паузе","Bot paused","机器人已暂停"),'ok')}catch(e){CI.toast&&CI.toast(e.message,'err')}finally{b.disabled=false}};
}
const SETG=['bot_view','att_view','system_view','backup'],gr=c=>!!(CI.granted&&CI.granted(c));
function render(){
 unwatch();unwatch=()=>{};
 if(uid!==CI.user?.uid||!CI.profile||!role||CI.profile.active===false)return;
 const tick=++epoch,nav=['home','alerts',...(can('diary',true)?['diary']:[]),'board','tasks',...(role==='teacher'?[]:['stats']),...(role==='admin'?['kanal','settings']:[...(gr('channel_view')?['kanal']:[]),...(SETG.some(gr)?['settings']:[])])];
 if(view==='bugs'){view='home';setTimeout(()=>window.LZ_REPORT&&LZ_REPORT(),300)}
 if(view==='transfer'){view='home';if(CI.GT)setTimeout(()=>CI.GT.open(),50)}
 if(view==='roles'){view='settings';sTab='staff'} if(view==='routes'){if(role==='admin'||gr('bot_view')){view='settings';sTab='bot'}else{view='home';setTimeout(()=>CI.mySettings&&CI.mySettings(),50)}}
 if(view==='login'||view==='welcome'||view==='hub'||!nav.includes(view))view='home';
 if(role!=='admin'&&!gr('bot_view'))tgTab='mine';
 const hash='#'+view+(view==='settings'?'/'+sTab+(sTab==='bot'&&tgTab==='queue'?'/queue':sTab==='sys'?'/'+sysTab:''):'');
 if(location.hash!==hash)history.replaceState(null,'',hash);
 app.classList.remove('srch');const sm=simple(),side=sm?nav.filter(k=>['home','alerts','tasks',view].includes(k)):nav;app.classList.toggle('sm',sm);
 app.innerHTML=`<aside><img src="../shared/logo.svg" alt="Laoshi Zhuli"><b>老师助理<br>Laoshi Zhuli</b>${side.map(k=>`<a href="#${k}" class="${k===view?'on':''}" data-view="${k}">${k==='settings'?'⚙ '+t('sysSettings'):t(k)}${badge(k==='settings'?'routes':k)}</a>`).join('')}${sm?'':`<a href="../laoshi/#qgen">🎲 ${t('qgenHub')}</a>`}</aside>
 <main><header><a class="brand-m" href="#home" title="Laoshi Zhuli"><img src="../shared/logo.svg" alt=""><b>Laoshi Zhuli</b></a><input type="search" id="find" placeholder="⌘ / Ctrl K · ${Z('Bo‘lim yoki o‘quvchi ismi','Раздел или имя ученика','Section or student name','栏目或学生姓名')}">${modeSwitch()}<button data-view="alerts" id="bell" aria-label="${t('alerts')}">🔔${badge('alerts')}</button>${role==='admin'?'<button type="button" id="botSw" class="bot-sw" title="Avtomatik bot xabarlari">🤖 …</button>':''}${CI.mySettings?`<button type="button" onclick="CI.mySettings()" title="${e(t('mySettings'))}" aria-label="${e(t('mySettings'))}">⚙</button>`:button('theme','◐')}${CI.langSwitcher()}${button('exit',t('exit'))}</header>
 ${view==='home'?czHero():`<section class="hero2"><small>${e(CI.myName())} · ${CI.dayKey()} · ${t(role)}</small><h1>${view==='settings'?'⚙ '+t('sysSettings'):t(view)}</h1><small id="badgeError" hidden>${t('unavailable')}</small>
</section>`}
 ${actual==='admin'&&role!==actual?`<div class="preview-bar">👁 ${e(t('previewNow').replace('{r}',t(role)))} ${button('backAdmin','↩ '+t('backAdmin'))}</div>`:''}
 ${view==='home'?'<div id="gtBox"></div>':''}<div id="status" role="status">${navigator.onLine?'':t('offline')}</div><section id="content" class="stack"></section></main>`;
 window.dispatchEvent(new Event('ci:visit'));
 if(role==='admin'||gr('bot_manage'))botSwitch();
 { const on=app.querySelector('aside a.on'),as=app.querySelector('aside'); if(on&&as&&as.scrollWidth>as.clientWidth)as.scrollLeft=Math.max(0,on.offsetLeft-(as.clientWidth-on.offsetWidth)/2); }
 const box=$('#content');
 if(view==='home'){box.innerHTML=homeBox();if(CI.GT)CI.GT.banner($('#gtBox')).then(paintCounters)}

 if(view==='alerts'){box.innerHTML='<div id="alertList"></div><section id="czApps" class="cz-apps" hidden></section>'+button('alertsRefresh',t('refresh'));czApps()}
 refreshCounters();
 if(['home','alerts'].includes(view))return;
 box.textContent='…';
 load(box,tick).catch(()=>{if(tick===epoch){box.innerHTML=button('retry',t('retry'));error()}});
}
function manageQueue(root,tick,refresh){
 let filter='all',pages=[null],token=0;
 const valid=()=>root.isConnected&&tick===epoch&&role==='admin'&&CI.isAdmin();
 async function draw(){
  const seq=++token;
  root.innerHTML='<p role="status">…</p>';
  try{
   const rows=await CI.sbRpc('t_zl_queue',{p_filter:filter,p_before:pages.at(-1)});
   if(!valid()||seq!==token)return;
   const history=filter==='history',page=rows.slice(0,50);
   root.innerHTML=`<div class="line"><h3>${t('qManage')}</h3><select aria-label="${t('qManage')}">${options(['all','failed','waiting','duplicate','history'].map(k=>[k,t(k==='all'?'qAll':k)]),filter)}</select></div>
   <p>${t(history?'qArchive':'qHint')}</p>
   <div class="q-scroll">${page.map(x=>`<label class="q-item">${history?'':`<input type="checkbox" value="${e(x.id)}">`}
   <span><b>#${e(x.id)} · ${history?e(x.actor_name):e(x.recipient||'')+' '+e(t('q_'+x.destination))}</b>
   <small>${e(localTime(x.created_at))} · ${history?'↪ '+e(localTime(x.cancelled_at)):t(x.state)}</small>
   ${x.duplicate_of?`<strong>${t('duplicate')} · #${e(x.duplicate_of)}</strong>`:''}
   <span>${e(x.preview||'—')}</span></span></label>`).join('')||e(t('empty'))}</div>
   <div class="line">${pages.length>1?'<button data-prev>‹</button>':''}${rows.length>50?'<button data-next>›</button>':''}
   ${history?'':'<button class="btn-red" id="qCancel" disabled></button>'}</div>`;
   root.querySelector('select').onchange=ev=>{filter=ev.target.value;pages=[null];draw()};
   const next=root.querySelector('[data-next]'),prev=root.querySelector('[data-prev]');
   if(next)next.onclick=()=>{pages.push(page.at(-1).id);draw()};
   if(prev)prev.onclick=()=>{pages.pop();draw()};
   if(history)return;
   const cancel=root.querySelector('#qCancel'),selected=()=>Array.from(root.querySelectorAll('input:checked'),x=>x.value);
   function update(){const n=selected().length;cancel.disabled=!n;cancel.textContent=t('qCancel')+' · '+n}
   root.querySelectorAll('input').forEach(el=>el.onchange=update);update();
   cancel.onclick=async()=>{
    const ids=selected();
    if(!valid()||!ids.length||!confirm(t('qConfirm')+' · '+ids.length+'\n#'+ids.join(', #')))return;
    root.querySelectorAll('input,button,select').forEach(x=>x.disabled=true);
    try{
     await CI.sbRpc('t_zl_cancel',{p_ids:ids});
     if(!valid())return;
     CI.toast(t('saved'),'ok');await refresh();refreshCounters(true);
    }catch(err){if(valid()){CI.toast(err.message==='queue_changed'?t('qChanged'):t('error'),'err');draw()}}
   };
  }catch{if(valid()&&seq===token){root.innerHTML='<button>'+t('retry')+'</button>';root.querySelector('button').onclick=draw}}
 }
 draw();
}
async function botConsole(box,tick){
 const call=async action=>{
  const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error();return r.json();
 };
 async function refresh(args={}){
  const data=await CI.sbRpc('t_zl_panel',args);
  if(tick!==epoch||role!=='admin')return;
  totals.failed=data.failed;totals.paused=data.paused;paintCounters();
  const schedule=data.schedule||[],total=schedule.reduce((n,x)=>n+x.count,0);
  box.innerHTML=`<article class="bot-head"><div><b id="botHealth">…</b><small>Asia/Tashkent · ${new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Tashkent'})}</small></div>
  <button id="refreshBot">${t('refresh')}</button><button id="selfTest">${t('selfTest')}</button>
  <button id="pauseQueue" class="${data.paused?'btn-brand':'btn-red'}">${t(data.paused?'resume':'stop')}</button>
  <small id="deliveryMode">${data.paused?'⏸ '+t('held'):data.open?t('running'):'🌙 '+t('quiet')} · ${t('held')} ${data.held}</small></article>
  <article id="backupStatus" hidden></article><h2>${t('queue')}</h2><div class="bot-grid">${[['todaySent',data.sent],['waiting',data.waiting],['sending',data.sending],['failed',data.failed],['planned',total]].map(([k,v])=>`<article><small>${t(k)}</small><strong>${Number(v)||0}</strong></article>`).join('')}</div>
  <article id="queueManager"></article>
  <article><form id="night" class="line"><label><input type="checkbox" name="enabled" ${data.enabled?'checked':''}> ${t('quiet')}</label><label>${t('fromHour')}<input required type="time" name="start" value="${e(data.start)}"></label><label>${t('toHour')}<input required type="time" name="end" value="${e(data.end)}"></label><button>${t('save')}</button></form><small>${t('nightHint')}</small></article>
  <article><details><summary>${t('planned')} · ${total}</summary>${schedule.map((x,i)=>`<form class="line" data-move="${i}"><label>${e(x.name)} · ${Number(x.count)} · Asia/Tashkent<input type="datetime-local" required name="next" value="${e(x.day)}T${e(x.time.slice(0,5))}"></label><button type="submit" ${x.id?'':'disabled'}>${t('movePlan')}</button></form>`).join('')||t('empty')}</details></article><article id="tsPlan" class="ts-plan"></article>
  <h2>${t('routeInfo')}</h2>`+(data.groups||[]).map(g=>`<article><form class="line" data-route="${e(g.code)}"><b>${e(g.name)}</b> ${g.linked?'':'⚠ '+t('missing')}<select name="mode">${options(['group','private','both','none'].map(k=>[k,t(k)]),g.mode)}</select><button>${t('save')}</button></form></article>`).join('');
  tsPlanned($('#tsPlan'));
  for(const route of box.querySelectorAll('form[data-route]'))window.chatOptions(route.parentElement,route.dataset.route,refresh);
  for(const form of box.querySelectorAll('form[data-move]'))form.onsubmit=ev=>{
    ev.preventDefault();
    const x=schedule[Number(form.dataset.move)],old=x.day+'T'+x.time.slice(0,5),next=form.elements.next.value;
    if(!next||old===next||!confirm(x.name+' · Asia/Tashkent\n'+old.replace('T',' ')+' → '+next.replace('T',' ')+'?'))return;
    const btn=form.querySelector('button');btn.disabled=true;
    CI.sbRpc('t_zl_move',{p_id:x.id,p_old:old,p_new:next}).then(refresh).catch(err=>{
      if(tick!==epoch)return;
      btn.disabled=false;
      CI.toast(/invalid_time/.test(err.message)?t('badPlanTime'):t('qChanged'),'err');
    });
  };
  manageQueue(box.querySelector('#queueManager'),tick,refresh);
  const health=$('#botHealth');
  call('botStatus').then(s=>{
    const backup=box.querySelector('#backupStatus');
    if(backup&&s.checks&&tick===epoch){
      backup.hidden=false;
      backup.innerHTML=['backup_last','restore_last'].map(k=>{
        const v=s.checks[k];return '<p>'+t(k)+' · '+(v?(v.ok?'✅ ':'⚠ ')+e(localTime(v.at)):t('unknown'))+'</p>'
      }).join('');
    }
    health.textContent=(s.online?'🟢 ':'⚠ ')+(s.bot?'@'+s.bot+' · ':'')+t(s.online?'online':'unknown')}).catch(()=>health.textContent=t('unknown'));
  const change=async(el,fn)=>{el.disabled=true;try{await fn()}catch{error()}finally{el.disabled=false}};
  $('#refreshBot').onclick=ev=>change(ev.currentTarget,()=>refresh());
  $('#selfTest').onclick=ev=>change(ev.currentTarget,async()=>{
    const r=await call('selfTest');if(tick===epoch)$('#status').textContent=t(r.ok?'testOk':r.unlinked?'noChat':'error')
  });
  $('#pauseQueue').onclick=ev=>{if(!data.paused||confirm(t('resume')+' · '+data.held+'?'))change(ev.currentTarget,async()=>{await CI.sbRpc('t_zl_control',{p_pause:!data.paused});await refresh()})};
  $('#night').onsubmit=ev=>{ev.preventDefault();const f=ev.currentTarget,x=f.elements;
   if(x.start.value===x.end.value){$('#status').textContent=t('hoursError');return}
   if(data.enabled&&!data.open&&!data.paused&&!confirm(t('resume')+' · '+data.waiting+'?'))return;
   change(f.querySelector('button'),()=>refresh({p_enabled:x.enabled.checked,p_from:x.start.value,p_to:x.end.value}))};
  for(const f of box.querySelectorAll('[data-route]'))f.onsubmit=ev=>{ev.preventDefault();const mode=f.elements.mode.value;if(['private','both'].includes(mode)&&!confirm(f.querySelector('b').textContent+' · '+t(mode)+'?'))return;change(f.querySelector('button'),async()=>{await CI.sbRpc('t_zl_control',{p_group:f.dataset.route,p_mode:mode});await refresh()})};
 }
 await refresh();
}
let tgTab='mine',sTab='staff',sysTab='health';
function loadOnce(src){return new Promise((ok,no)=>{if(document.querySelector('script[data-src="'+src+'"]'))return ok();const s=document.createElement('script');s.src=src;s.dataset.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.appendChild(s)})}
async function hbReady(){
 if(!window.HB)window.HB={rpc:(fn,a)=>CI.sbRpc(fn,a)};
 window.HB.draw=window.HB.draw||(()=>render());window.HB.counts=window.HB.counts||(()=>refreshCounters&&refreshCounters(true));
 if(!CI.G)CI.G={groups:{}};
 if(!document.querySelector('link[data-hb]')){const l=document.createElement('link');l.rel='stylesheet';l.href='../hisobot/hisobot.css?v=5';l.dataset.hb=1;document.head.appendChild(l)}
 await loadOnce('../hisobot/i18n.js?v=gs1');
}
let tGid='';
async function tasksView(box,tick){
 groups=await read('groups')||{};
 if(tick!==epoch)return;
 const mine=active().filter(([,g])=>CI.isAdmin()||g.ownerUid===uid||g.members?.[uid]===true);
 if(!mine.length){box.textContent=t('empty');return}
 if(!mine.some(([id])=>id===tGid))tGid=get('tgid')[0]||mine[0][0];
 if(!mine.some(([id])=>id===tGid))tGid=mine[0][0];
 box.innerHTML=`<article class="line" style="gap:10px;align-items:end"><label style="flex:1;min-width:200px">${t('tGroup')}<select id="tk-g">${options(mine.map(([id,g])=>[id,g.name]),tGid)}</select></label>${CI.groupSettings?CI.groupSettingsBtn(tGid,''):''}</article><article id="tsPlan" class="ts-plan"></article><div id="tk-body">…</div>`;tsPlanned($('#tsPlan'));
 $('#tk-g').onchange=ev=>{tGid=ev.target.value;set('tgid',[tGid]);tasksView(box,tick)};
 const body=$('#tk-body');
 let info,st;
 try{info=await CI.sbRpc('t_lesson_info',{p_gid:tGid});if(info?.code)st=await CI.sbRpc('t_group_stats',{p_code:info.code}).catch(()=>null)}catch{error();body.textContent=t('error');return}
 if(tick!==epoch)return;
 if(!info?.code){body.innerHTML=`<article>${t('empty')}</article>`;return}
 const chat=!!(info.chat&&info.chat.on),hw=(st&&st.homework)||[],n=(st&&(st.students||[]).length)||0;
 const due=d=>d?new Date(d).toLocaleDateString('uz-UZ',{day:'2-digit',month:'2-digit'}):'';
 body.innerHTML=`<div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">${t('tGive')}</h2><button class="btn sm" id="tk-wrap" data-code="${e(info.code)}">🎉 ${Z("Guruh yakuni kartasi","Карточка итогов группы","Group summary card","班级总结卡片")}</button></div>
 ${chat?'':`<p class="muted">⚠ ${t('tNoChat')}</p>`}
 <div class="tk-give">
  <details class="tk-card" ${chat?'':'disabled'}><summary>${t('tWords')}</summary><div class="line" style="gap:8px;align-items:end;margin-top:8px">
   <label>${t('tLevel')}<select id="tk-l">${[1,2,3,4,5,6].map(l=>`<option ${l===(+info.level||1)?'selected':''}>${l}</option>`).join('')}</select></label>
   <label>${t('tLesson')}<input id="tk-n" type="number" min="1" max="40" value="${(info.last&&info.last.lesson)||1}" style="width:90px"></label>
   <label>${t('tPart')}<select id="tk-p"><option value="">${t('tAll')}</option>${[1,2,3,4].map(i=>`<option value="${i}">${i}</option>`).join('')}</select></label>
   <button type="button" id="tk-zy" ${chat?'':'disabled'}>${t('tSend')}</button></div></details>
  <details class="tk-card"><summary>${t('tTest')}</summary><div id="tk-tests" class="line" style="gap:6px;margin-top:8px">…</div></details>
  <a class="tk-card" href="../hsk-xotira/#jadval/yubor-${encodeURIComponent(info.code)}">🗂 ${Z('Pinyin testi yuborish','Отправить тест по пиньиню','Send a pinyin test','发送拼音测试')} ↗</a>
  <a class="tk-card" href="../laoshi/#tests">${t('tLaoshi')} ↗</a>
  <a class="tk-card" href="../daraja-test/natijalar.html">${t('tLevelUp')} ↗</a>
 </div>
 <p class="muted small">🤖 ${t('tBot')}</p>
 <h2>${t('tList')}</h2>
 ${hw.length?hw.map(h=>{const full=(h.done||[]).filter(d=>d.tasks>=(h.tasks||[]).length).length;return `<article class="line" style="justify-content:space-between;gap:8px"><div><b>${e(h.title)}</b><br><small class="muted">${h.due?t('tDue')+' '+due(h.due)+' · ':''}${full}/${n||'?'} ${t('tDone')}</small></div><span>${h.tasks?.[0]?.k==='jadval'?`<a href="../hsk-xotira/#jadval/natija-${e(h.code)}">📊 ${Z('Natijalar','Результаты','Results','成绩')}</a> · `:''}<a href="../hsk-xotira/#hw/${e(h.code)}" target="_blank" rel="noopener">↗</a></span></article>`}).join(''):`<p class="muted">${t('tEmpty')}</p>`}
 <details class="tk-hsk" id="tk-hsk"><summary><h2 style="display:inline">${t('tHsk')}</h2></summary><iframe title="HSK Xotira" style="width:100%;height:80vh;border:1px solid var(--line);border-radius:14px;background:#fff" data-src="../hsk-xotira/?embed=1#teacher/${encodeURIComponent(info.code)}"></iframe></details>`;
 const hk=$('#tk-hsk');hk.addEventListener('toggle',()=>{const f=hk.querySelector('iframe');if(hk.open&&!f.src)f.src=f.dataset.src});
 const zy=$('#tk-zy');if(zy)zy.onclick=async()=>{zy.disabled=true;try{await CI.sbRpc('t_zy_send',{p_gid:tGid,p_level:+$('#tk-l').value,p_lesson:+$('#tk-n').value,p_part:$('#tk-p').value?+$('#tk-p').value:null});$('#status').textContent=t('tSent');setTimeout(()=>tasksView(box,tick),1200)}catch(err){alert(err.message)}zy.disabled=false};
 const tl=$('#tk-tests');
 CI.sbRpc('t_zl_tests_list',{}).then(L=>{if(tick!==epoch)return;tl.innerHTML=(L||[]).length?L.map(x=>`<button type="button" data-zt="${e(x.id)}" ${chat?'':'disabled'} title="${e(x.title||'')}">HSK ${x.level} · ${x.lesson}</button>`).join(''):t('empty');
  tl.querySelectorAll('[data-zt]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await CI.sbRpc('t_zt_send',{p_gid:tGid,p_test:b.dataset.zt});$('#status').textContent=t('tSent')+' · '+b.textContent}catch(err){alert(err.message)}b.disabled=false})}).catch(()=>{tl.textContent=t('error')});
}
async function settingsView(box,tick){
 const tabs=['staff','bot','apply','pause','sys'].filter(k=>role==='admin'||({bot:gr('bot_view'),pause:gr('att_view'),sys:gr('system_view')||gr('backup')})[k]);
 if(!tabs.length){box.textContent=t('empty');return}
 if(!tabs.includes(sTab))sTab=tabs[0];
 box.innerHTML=`<div class="line tg-tabs">${tabs.map(k=>`<button type="button" data-st="${k}" class="${k===sTab?'selected':''}">${t({staff:'sStaff',bot:'sBot',apply:'sApply',pause:'sPause',sys:'sSys'}[k])}${k==='bot'?badge('routes'):''}</button>`).join('')}</div><div id="st-body"></div>`;
 box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{sTab=b.dataset.st;location.hash='settings/'+sTab});
 const body=$('#st-body');
 if(sTab==='staff'){const v=view;view='roles';try{await load(body,tick)}finally{view=v}return}
 if(sTab==='bot')return telegram(body,tick,true);
 if(sTab==='apply'){
  body.innerHTML=`<article><label class="line" style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="st-apply" style="width:auto"> <b>${t('applyTest')}</b></label><p class="muted">${t('applyHint')}</p><a class="btn" href="../hisobot/?tab=apps&filter=all">${t('openApps')}</a></article>`;
  const c=$('#st-apply');
  try{const r=await CI.sbRpc('t_apply_cfg',{});c.checked=!!r.test}catch{error()}
  c.onchange=async()=>{c.disabled=true;try{const r=await CI.sbRpc('t_apply_cfg',{p_test:c.checked});c.checked=!!r.test;$('#status').textContent=t('saved')}catch{c.checked=!c.checked;error()}c.disabled=false};
  return;
 }
 await hbReady();
 if(tick!==epoch)return;
 if(sTab==='pause'){await loadOnce('../hisobot/pause.js?v=gs4');body.innerHTML='<div id="hb-body"></div>';return HB.drawPause($('#hb-body'))}
 await loadOnce('../hisobot/admin.js?v=caps1');
 if(tick!==epoch)return;
 const sys=['health','limits','backup','audit'].filter(k=>role==='admin'||(k==='backup'?gr('backup'):gr('system_view')));
 if(!sys.includes(sysTab))sysTab=sys[0];
 body.innerHTML=`<div class="line tg-tabs">${sys.map(k=>`<button type="button" data-sy="${k}" class="${k===sysTab?'selected':''}">${t({health:'sHealth',limits:'sLimits',backup:'sBackup',audit:'sAudit'}[k])}${k==='health'?badge('health'):''}</button>`).join('')}</div><div id="hb-body"></div>`;
 body.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{sysTab=b.dataset.sy;location.hash='settings/sys/'+sysTab});
 const fn={health:HB.drawHealth,limits:HB.drawLimits,backup:HB.drawBackup,audit:HB.drawAudit}[sysTab];
 return fn&&fn($('#hb-body'));
}
let botScript;
function loadJs(src){
 if(!botScript)botScript=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src=src;s.onload=ok;
  s.onerror=()=>{s.remove();botScript=null;no(Error('load'))};
  document.head.appendChild(s);
 });
 return botScript;
}
async function telegram(box,tick,adminOnly){
 if(!window.HB)window.HB={rpc:(fn,a)=>CI.sbRpc(fn,a)};
 if(!CI.G)CI.G={groups:{}};
 CI.G.groups=groups&&Object.keys(groups).length?groups:(await read('groups')||{});
 if(!document.querySelector('link[data-hb]')){const l=document.createElement('link');l.rel='stylesheet';l.href='../hisobot/hisobot.css?v=5';l.dataset.hb=1;document.head.appendChild(l)}
 await loadJs('../hisobot/bot.js?v=dg1');
 if(tick!==epoch)return;
 const tabs=adminOnly?['auto','queue']:(role==='admin'||gr('bot_view'))?['mine','auto','queue']:['mine'];if(!tabs.includes(tgTab))tgTab=tabs[0];
 box.innerHTML='<div class="hub-links"><span id="hubPaused" hidden>⏸ '+t('pausedHub')+'</span><a href="#board">'+t('board')+badge('board')+'</a><a href="../laoshi/#groups">'+t('groups')+'</a>'+(role==='admin'?'<a href="#kanal">'+CI.t('mod.kanal.t')+'</a>':'')+'</div>'+(tabs.length>1?`<div class="line tg-tabs">${tabs.map(k=>`<button type="button" data-tg="${k}" class="${k===tgTab?'selected':''}">${t({mine:'tgMine',auto:'tgAuto',queue:'tgQueue'}[k])}${k==='queue'?badge('routes'):''}</button>`).join('')}</div>`:'')+'<div id="hb-body"></div>';
 box.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{if(adminOnly){tgTab=b.dataset.tg;location.hash='settings/bot'+(tgTab==='queue'?'/queue':'')}else location.hash='routes/'+b.dataset.tg});
 paintCounters();
 const body=$('#hb-body');
 if(tgTab==='queue')return botConsole(body,tick);
 return tgTab==='auto'?HB.drawBot(body):HB.drawTg(body);
}
const localTime=at=>new Date(at).toLocaleString('en-GB',{timeZone:'Asia/Tashkent'});
function staffTools(box,staff,tick){
 const names=entries(staff).map(([id,x])=>[id,x.name]);
 box.insertAdjacentHTML('afterbegin',`<article><h2>${t('devices')}</h2><div id="presence">…</div>
 <details><summary>${t('visits')}</summary><select id="visitUser">${options([['',t('all')],...names],'')}</select>
 <div id="visits" style="max-height:22rem;overflow:auto"></div></details>
 <details id="ipBox"><summary>🌐 ${({uz:'Kirishlar va IP manzillar',ru:'Входы и IP-адреса',en:'Sign-ins and IP addresses',zh:'登录记录与 IP'})[CI.lang]||'Kirishlar va IP manzillar'}</summary>
 <div class="line" style="gap:6px;flex-wrap:wrap;margin:6px 0"><select id="ipKind"><option value="">${t('all')}</option><option value="staff">👩‍🏫 ${({uz:'Xodimlar',ru:'Сотрудники',en:'Staff',zh:'员工'})[CI.lang]||'Xodimlar'}</option><option value="student">🎓 ${({uz:"O'quvchilar",ru:'Ученики',en:'Students',zh:'学生'})[CI.lang]||"O'quvchilar"}</option></select>
 <input id="ipFind" placeholder="IP / ism" style="max-width:180px"></div>
 <div id="ipLog" style="max-height:24rem;overflow:auto"><p class="muted">…</p></div>
 <small class="muted">${({uz:"IP faqat server tomonidan yoziladi va 90 kun saqlanadi. Telegram bot orqali kirishda IP bo'lmaydi.",ru:'IP записывает только сервер, хранится 90 дней. При входе через Telegram-бот IP нет.',en:'IPs are recorded by the server only and kept for 90 days. Telegram bot sign-ins have no IP.',zh:'IP 仅由服务器记录，保存 90 天。通过 Telegram 机器人登录没有 IP。'})[CI.lang]||''}</small></details></article>`);
 for(const form of box.querySelectorAll('[data-role]')){
   const id=form.dataset.role,article=form.closest('.staff-more')||form.closest('article');
   article.insertAdjacentHTML('beforeend',' '+button('endSessions',t('endSessions'),`data-id="${e(id)}"`)+
     `<details><summary>${t('previewStaff')}</summary><div class="staffPreview"></div></details>`);
   const preview=()=>{
     const f=new FormData(form),r=f.get('role');
     const allowed=(k,def)=>f.get(k)==='allow'||(f.get(k)!=='deny'&&def);
     const screens=['home',...(allowed('diary',true)?['diary']:[]),'board',...(r==='teacher'?[]:['stats'])];
     const caps={editDiary:allowed('diary',true)&&allowed('editDiary',true),postNotice:allowed('postNotice',r!=='teacher')};
     for(const field of article.querySelectorAll('[data-caps] input[name]'))caps[field.name]=field.checked;
     article.querySelector('.staffPreview').innerHTML=`<h3>${e(staff[id].name)} · ${t(r)}</h3><div class="line">${screens.map(k=>'<b>'+t(k)+'</b>').join(' · ')}</div>
     <p>${entries(caps).map(([k,v])=>(v?'✅ ':'⛔ ')+(window.__capL?.[k]||t(k))).join(' · ')}</p><small>${t('limitHint')}</small>`;
   };
   article.addEventListener('change',preview);article.querySelector('details').addEventListener('toggle',preview);preview();
 }
 const online=CI.db.ref('staffOnline'),log=CI.db.ref('logs').limitToLast(500);
 let sessions={},events={},devIp={},ipRows=null;
 // 🌐 IP: qurilmalar (rest-osbot /auth/ips, har sahifa ochilganda yangilanadi) va kirish jurnali (Supabase login_ips)
 const loadIps=async()=>{
  try{const tk=await CI.user.getIdToken();const j=await(await fetch(CI.SEC_URL.replace('/auth/device','/auth/ips'),{headers:{Authorization:'Bearer '+tk},signal:AbortSignal.timeout(10000)})).json();
   if(j.ok){devIp={};for(const[u,ds]of entries(j.devices||{}))if(ds[0]&&ds[0].ip)devIp[u]=ds[0].ip;show()}}catch(x){}
 };
 const browser=ua=>{ua=String(ua||'');const os=/iPhone|iPad|Android|Windows|Macintosh|Linux/.exec(ua)?.[0]||'';const b=/Edg/.test(ua)?'Edge':/YaBrowser/.test(ua)?'Yandex':/Chrome|CriOS/.test(ua)?'Chrome':/Firefox/.test(ua)?'Firefox':/Safari/.test(ua)?'Safari':/Telegram/.test(ua)?'Telegram':'';return [os,b].filter(Boolean).join(' · ')||'—'};
 const drawIps=()=>{
  if(tick!==epoch||!ipRows)return;const k=$('#ipKind').value,q=$('#ipFind').value.trim().toLowerCase();
  const rows=ipRows.filter(r=>(!k||r.kind===k)&&(!q||String(r.ip||'').includes(q)||String(r.name||'').toLowerCase().includes(q)));
  $('#ipLog').innerHTML=rows.length?`<table class="tbl" style="width:100%;font-size:13px"><tbody>${rows.map(r=>`<tr><td style="white-space:nowrap">${e(localTime(Date.parse(r.at)))}</td><td>${r.kind==='staff'?'👩‍🏫':'🎓'} ${e(r.name||r.who)}</td><td><code>${e(r.ip||'—')}</code></td><td class="muted">${e(r.src==='server'?'bot/server':browser(r.ua))}</td></tr>`).join('')}</tbody></table>`:`<p class="muted">${t('empty')}</p>`;
 };
 const loadLog=async()=>{
  if(!CI.sbRpc||CI.cfg?.emulator){$('#ipLog').innerHTML=`<p class="muted">${t('empty')}</p>`;return}
  try{ipRows=await CI.sbRpc('t_login_ips',{p_limit:300})||[];drawIps()}catch(x){$('#ipLog').innerHTML=`<p class="muted">${e(CI.errMsg(x))}</p>`}
 };
 $('#ipBox').addEventListener('toggle',()=>{if($('#ipBox').open&&!ipRows)loadLog()});
 $('#ipKind').onchange=drawIps;$('#ipFind').oninput=drawIps;
 loadIps();
 const show=()=>{
   if(tick!==epoch)return;
   const rows=entries(sessions).flatMap(([id,x])=>entries(x).filter(([,v])=>v.at>Date.now()-240000).map(([,v])=>
    `<p>🟢 ${e(staff[id]?.name)} · ${e(v.device)} · ${e(v.page)} · ${e(localTime(v.at))}${devIp[id]?` · 🌐 <code>${e(devIp[id])}</code>`:''}</p>`));
   $('#presence').innerHTML=rows.join('')||t('empty');
 };
 const history=()=>{
   if(tick!==epoch)return;
   const id=$('#visitUser').value;
   $('#visits').innerHTML=Object.values(events).filter(x=>x.action==='page.view'&&(!id||id===x.byUid)).sort((a,b)=>b.at-a.at)
     .map(x=>`<p>${e(localTime(x.at))} · ${e(staff[x.byUid]?.name)} · ${e(x.note)}</p>`).join('')||t('empty');
 };
 $('#visitUser').onchange=history;
 const update=s=>{sessions=s.val()||{};show()},refresh=s=>{events=s.val()||{};history()};
 online.on('value',update,error);log.on('value',refresh,error);
 const timer=setInterval(show,60000),ipTimer=setInterval(loadIps,180000);
 unwatch=()=>{clearInterval(ipTimer);online.off('value',update);log.off('value',refresh);clearInterval(timer)};
}
async function load(box,tick){
 if(view==='board')return board(box,tick);
 if(view==='routes')return telegram(box,tick);
 if(view==='settings')return settingsView(box,tick);
 if(view==='tasks')return tasksView(box,tick);
 if(view==='kanal'){const KS=[['mgr','📢 Kanal menejeri','../kanal/'],['ccm','🤖 Content Manager','https://umidjon-userbot.github.io/chinese-content-manager/'],['frame','🖼 Rasm ramkasi','../ramka/']];let ks='mgr';try{ks=sessionStorage.getItem('kb.kanalTab')||'mgr'}catch(e){}if(!KS.some(k=>k[0]===ks))ks='mgr';const cur=KS.find(k=>k[0]===ks);
 if(ks==='frame'){box.innerHTML='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">'+KS.map(k=>'<button class="btn sm'+(k[0]===ks?' primary':'')+'" data-kt="'+k[0]+'">'+k[1]+'</button>').join('')+'</div><div id="frBox"></div>';
  box.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{try{sessionStorage.setItem('kb.kanalTab',b.dataset.kt)}catch(e){}render()});frameAdmin($('#frBox'));return}
 box.innerHTML='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">'+KS.map(k=>'<button class="btn sm'+(k[0]===ks?' primary':'')+'" data-kt="'+k[0]+'">'+k[1]+'</button>').join('')+'<a class="btn sm ghost" target="_blank" rel="noopener" href="'+cur[2]+'" style="margin-left:auto">↗ '+Z("Alohida oynada","В отдельном окне","In a new window","在新窗口打开")+'</a></div>'+(ks==='ccm'?ghKeyBar():'')+'<iframe id="kbFrame" title="'+cur[1]+'" src="'+cur[2]+'" style="width:100%;height:calc(100vh - 240px);min-height:560px;border:1px solid var(--line);border-radius:14px;background:#fff"></iframe>';
 if(ks==='ccm')ghKeyWire(box);
 box.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{try{sessionStorage.setItem('kb.kanalTab',b.dataset.kt)}catch(e){}render()});return}
 if(view==='roles'){
  const [staff,rights,access]=await Promise.all([read('teachers'),read('panelRoles'),read('panelAccess')]);
  if(tick!==epoch)return;
  const me=CI.me(),list=entries(staff).sort((x,y)=>(x[1].role==='admin'?0:1)-(y[1].role==='admin'?0:1)||(x[1].active===false)-(y[1].active===false)||String(x[1].name).localeCompare(String(y[1].name)));
  const acct=(id,s)=>id===me?'':`<div class="line staff-acts">${s.active===false?button('stActive',t('allowIn'),`data-id="${e(id)}" data-v="1"`):button('stActive',t('restrict'),`data-id="${e(id)}" data-v="0"`)}
    <details class="more"><summary>⋯</summary><div class="line">${button('stRole',s.role==='admin'?t('makeTeacher'):t('makeAdmin'),`data-id="${e(id)}" data-v="${s.role==='admin'?'teacher':'admin'}"`)}${s.email?button('stReset',t('resetLink'),`data-id="${e(id)}"`):''}${button('stForce',t('force111'),`data-id="${e(id)}"`)}${button('stDel',t('delStaff'),`data-id="${e(id)}"`)}</div></details></div>`;
  box.innerHTML=`<article class="new-staff"><details><summary><b>➕ ${t('newStaff')}</b></summary><p class="muted small">${t('newStaffHint')}</p>
   <form id="newStaff" class="staff-form"><label>${t('name')}<input name="n" required minlength="2"></label><label>${t('email')}<input name="e" type="email" required></label><label>${t('password')}<input name="p" value="${CI.tempPass()}" minlength="10" autocomplete="off" required></label><button>${t('add')}</button></form></details></article>
   <article class="roles-help"><details><summary><b>${t('rolesHelp')}</b></summary><ul><li><b>${t('teacher')}</b> — ${t('rTeacher')}</li><li><b>${t('moderator')}</b> — ${t('rModerator')}</li><li><b>${t('director')}</b> — ${t('rDirector')}</li></ul>
   <p class="muted">${t('seeAsHint')}</p><div class="line">${roles.slice(0,3).map(k=>button('preview','👁 '+t(k),`data-id="${k}"`)).join('')}</div></details></article>`+
   list.map(([id,s])=>`<article class="staff-card ${s.active===false?'off':''}"><div class="staff-head"><div><b class="staff-name">${e(s.name)}</b> ${s.role==='admin'?'<span class="pill">🛡 '+t('admin')+'</span>':'<span class="pill g">'+t(rights?.[id]||'teacher')+'</span>'}${s.active===false?' <span class="pill r">⛔ '+t('restricted')+'</span>':''}${id===me?' <span class="pill">'+t('you')+'</span>':''}<br><small class="muted">${e(s.email||'')}</small></div>${acct(id,s)}</div>
   ${s.role!=='admin'&&s.active!==false?`<details class="staff-more"><summary>${t('settings')}</summary><form class="staff-form" data-role="${e(id)}"><label>${t('staffRole')}<select name="role">${options(roles.slice(0,3).map(k=>[k,t(k)]),rights?.[id]||'teacher')}</select></label>${['diary','editDiary','postNotice'].map(k=>`<label>${t(k)}<select name="${k}">${options(['defaults','allow','deny'].map(v=>[v,t(v)]),access?.[id]?.[k]||'defaults')}</select></label>`).join('')}<button>${t('save')}</button></form><div data-caps="${e(id)}"></div>${['makeKey','dropKey'].map(k=>button(k,t(k),`data-id="${e(id)}"`)).join(' ')}</details>`:''}</article>`).join('')||t('empty');
  $('#newStaff').onsubmit=newStaff;
  window.__staff=staff;
  staffTools(box,staff,tick);
  if(CI.sbRpc&&!CI.cfg?.emulator){
   const [limits,CP]=await Promise.all([CI.sbRpc('t_zl_limits',{}).catch(()=>null),CI.sbRpc('t_zl_caps',{}).catch(()=>null)]);
   if(tick!==epoch)return;
   if(!limits||!CP){error();return}
   const caps=CP.caps||[],lim=caps.filter(c=>c.kind!=='grant'),gra=caps.filter(c=>c.kind==='grant'),GR=limits._granted||{};window.__capL=Object.fromEntries(caps.map(c=>[c.cap,c.label]));
   const when=d=>{try{return new Date(d).toLocaleString('uz-UZ',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(x){return ''}};
   const ACT={view:'👁',edit:'✏️',delete:'🗑',grade:'✅'};
   const sets=(list,on)=>[...new Set(list.map(c=>c.grp))].map(g=>`<fieldset><legend><label><input type="checkbox" data-grp="${e(g)}"> ${e(g)}</label></legend>${list.filter(c=>c.grp===g).map(c=>`<label title="${e(c.act||'')}"><input type="checkbox" name="${e(c.cap)}" data-k="${e(c.kind||'limit')}" data-g="${e(g)}" ${on(c)?'checked':''}> <span>${ACT[c.act]||'•'} ${e(c.label)}</span></label>`).join('')}</fieldset>`).join('');
   for(const item of box.querySelectorAll('[data-caps]')){
    const u=item.dataset.caps,bl=limits[u]||[],gl=GR[u]||[],last=(CP.log||[]).find(l=>l.uid===u);
    item.innerHTML=`<form class="caps-form"><div class="caps-top"><b>🔐 ${Z("Nimalarga kira oladi","Доступ к разделам","What they can access","可访问的内容")}</b> <span class="muted small" data-cnt></span><span class="caps-acts"><button type="button" class="sm" data-all="1">✅ ${Z("Hammasini ochish","Открыть всё","Allow all","全部开放")}</button><button type="button" class="sm" data-all="0">⛔ ${Z("Hammasini yopish","Закрыть всё","Block all","全部关闭")}</button></span></div>
     <p class="muted small">${Z("👁 ko‘rish · ✏️ yaratish/o‘zgartirish · 🗑 o‘chirish · ✅ baholash","👁 просмотр · ✏️ создание/изменение · 🗑 удаление · ✅ оценивание","👁 view · ✏️ create/edit · 🗑 delete · ✅ grade","👁 查看 · ✏️ 新建/修改 · 🗑 删除 · ✅ 评分")}</p>
     <div class="caps-grid">${sets(lim,c=>!bl.includes(c.cap))}</div>
     <details class="caps-grant"${gl.length?' open':''}><summary><b>🛡 ${Z("Admin bo‘limlarini ochish","Открыть разделы админа","Open admin sections","开放管理员板块")}</b> <span class="muted small" data-gcnt></span></summary><p class="muted small">${Z("Odatda faqat admin ko‘radi. Belgilangan bo‘lim shu xodimga ham ochiladi. Xodimlar huquqi va tizim sozlamalari doim faqat adminda qoladi.","Обычно видит только админ. Отмеченный раздел откроется и этому сотруднику. Права сотрудников всегда остаются только у админа.","Normally only the admin sees these. A ticked section opens to this staff member too. Staff permissions always stay with the admin only.","这些通常只有管理员可见。勾选的板块也会对该员工开放。员工权限设置始终只归管理员。")}</p><div class="caps-grid">${sets(gra,c=>gl.includes(c.cap))}<fieldset><legend>🛡 To‘lovlar</legend><label><input type="checkbox" data-pay ${access?.[u]?.pay==='allow'?'checked':''}> <span>💰 To‘lovlarni adminga o‘xshab ko‘rish va belgilash</span></label></fieldset></div></details>
     <small class="muted">${t('limitHint')}. ${Z("Server har bir amalda tekshiradi.","Сервер проверяет каждое действие.","The server checks every action.","服务器会检查每一项操作。")}${last?' · '+Z("Oxirgi o‘zgarish:","Последнее изменение:","Last change:","最近修改：")+' '+e(last.by||'')+', '+when(last.at):''}</small> <button>${t('save')}</button></form>`;
    const f=item.querySelector('form'),boxes=[...f.querySelectorAll('input[name]')],L=boxes.filter(b=>b.dataset.k!=='grant'),G=boxes.filter(b=>b.dataset.k==='grant');
    const sync=()=>{for(const gb of f.querySelectorAll('[data-grp]')){const xs=boxes.filter(b=>b.dataset.g===gb.dataset.grp),n=xs.filter(b=>b.checked).length;gb.checked=n===xs.length;gb.indeterminate=n>0&&n<xs.length}
     f.querySelector('[data-cnt]').textContent=L.filter(b=>b.checked).length+'/'+L.length+' '+Z("ruxsat","разрешено","allowed","项允许");f.querySelector('[data-gcnt]').textContent=G.filter(b=>b.checked).length?'('+Z("ochilgan: ","открыто: ","opened: ","已开放：")+G.filter(b=>b.checked).length+')':''};
    f.addEventListener('change',ev=>{const g=ev.target.dataset.grp;if(g!=null)boxes.filter(b=>b.dataset.g===g).forEach(b=>b.checked=ev.target.checked);sync()});
    f.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{L.forEach(x=>x.checked=b.dataset.all==='1');sync();f.dispatchEvent(new Event('change',{bubbles:true}))});
    sync();
    f.onsubmit=submit(async fd=>{await CI.sbRpc('t_zl_limits',{p_uid:u,p_blocked:L.filter(b=>!b.checked).map(b=>b.name),p_granted:G.filter(b=>b.checked).map(b=>b.name)});const pc=f.querySelector('[data-pay]');if(pc&&(pc.checked!==(access?.[u]?.pay==='allow'))){await CI.db.ref('panelAccess/'+u+'/pay').set(pc.checked?'allow':null);if(access){access[u]=access[u]||{};access[u].pay=pc.checked?'allow':null}}CI.log('staff.limits',{note:u})});
   }
  }
  return;
 }
 groups=await read('groups')||{};
 if(tick!==epoch)return;
 if(view==='stats'){
  const teachers=await read('teachers');
  box.innerHTML=(role==='director'?'<h2>'+t('director')+' · '+t('stats')+'</h2>'+tiles([['month',t('stats'),'hisobot/?tab=month','月']]):'')+`<div class="tiles"><article>${t('active')}<h1>${active().length}</h1></article><article>${t('staff')}<h1>${entries(teachers).filter(([,s])=>s.active!==false).length}</h1></article></div>`+active().map(([,g])=>`<article>${e(g.name)} · ${e(g.ownerName)}</article>`).join('');return;
 }
 const mine=active().filter(([,g])=>CI.isAdmin()||g.ownerUid===uid||g.members?.[uid]===true);
 if(!mine.length){box.textContent=t('empty');return}
 if(!mine.some(([id])=>id===gid))gid=mine[0][0];
 const kids=entries(await read('groupStudents/'+gid)).filter(([,s])=>!s.frozen);
 if(tick!==epoch)return;
 if(!kids.some(([id])=>id===student))student=kids[0]?.[0];
 box.innerHTML=`<article class="line"><select id="group">${options(mine.map(([id,s])=>[id,s.name]),gid)}</select><select id="student">${options(kids.map(([id,s])=>[id,s.name]),student)}</select><select id="lesson">${options(['1','2','3','4'].map(n=>[n,'№ '+n]),lesson)}</select><input type="date" id="day" value="${day}"></article>`;
 if(!student){box.insertAdjacentText('beforeend',t('empty'));return}
 if(role==='admin'&&CI.isAdmin()&&CI.studentCard){
   const open=document.createElement('button');open.type='button';open.textContent='👤 '+CI.cardTitle();
   open.onclick=()=>CI.studentCard(gid,student);box.querySelector('#student').after(open);
 }
 const date=day+(lesson==='1'?'':'_'+lesson);const path='diary/'+gid+'/'+student+'/'+date,att='attendance/'+gid+'/'+date;
 const [old,a]=await Promise.all([read(path),read(att)]);
 if(tick!==epoch)return;
 const st=a?.rec?.[student]?.st;
 const label={p:['Keldi','Был','Present','出席'],a:['Kelmadi','Отсутствовал','Absent','缺席'],l:['Kechikdi','Опоздал','Late','迟到'],e:['Sababli','Уважительная','Excused','请假']}[st]?.[['uz','ru','en','zh'].indexOf(CI.lang)]||'—';
 box.insertAdjacentHTML('beforeend',`<article><form id="entry"><b>${t('att')} · ${label}</b>
 ${a?.meta?`<label>${t('duration')}<input name="mins" type="number" min="1" max="720" value="${Number(a.meta.durationMin)||90}"></label>`:''}
 <label>${t('grade')}<input name="grade" type="number" min="1" max="5" value="${e(old?.grade)}"></label>
 ${['work','note'].map(k=>`<label>${t(k)}<textarea rows="3" maxlength="800" name="${k}">${e(old?.[k])}</textarea></label>`).join('')}
 <button class="btn-brand">${t('save')}</button></form></article>`);
 if(!can('editDiary',true)){for(const el of $('#entry').elements)el.disabled=true;return}
 $('#entry').onsubmit=submit(async f=>{
  const row={grade:f.get('grade'),work:f.get('work'),note:f.get('note'),by:uid,at:stamp()};
  const res=await CI.db.ref(path).transaction(x=>(x?.at??null)===(old?.at??null)?row:undefined);
  if(!res.committed)throw Error('conflict');
  if(f.has('mins')&&Number(f.get('mins'))!==(Number(a.meta.durationMin)||90))await CI.db.ref(att+'/meta/durationMin').set(Number(f.get('mins')));
  CI.log('diary.save',{groupId:gid,note:day});return notify([path]);
 });
}
async function board(box,tick){
 let html='';
 const center=`<div id="noticeTabs" class="noticeActions"></div><input type="search" id="noticeFind" placeholder="${t('search')}" value="${e(noticeQuery)}"><div id="inbox" class="stack"></div>`;
 sentRows={};checks={};
 if(can('postNotice',role!=='teacher')){
  const staff=entries(await read('teachers')).filter(([,s])=>s.active!==false);
  if(tick!==epoch)return;
  html=`<article><b>${t('staffMsg')}</b> ${role==='admin'?` · <a href="https://t.me/rest_osbot?text=%2Felon" target="_blank" rel="noopener">${t('groupMsg')} ↗ /elon</a>`:''}<form id="notice"><select name="target">${options([['*',t('all')],...staff.map(([id,s])=>[id,s.name])],uid)}</select><label>${t('msg')}<textarea name="text" maxlength="900" required></textarea></label><label>${t('due')}<input type="date" name="due" required></label><label><input type="checkbox" name="important"> ${t('important')}</label><label><input type="checkbox" name="autoReminder"> ${t('autoReminder')}</label><label>${t('attach')}<input type="url" name="url" maxlength="480" pattern="https://.+" placeholder="https://"></label><button class="btn-brand">${t('save')}</button></form></article>`;
  box.innerHTML=html+center;
  const outRef=CI.db.ref('outbox/'+uid).limitToLast(100),receiptRef=CI.db.ref('receipts/'+uid);
  outRef.on('value',snap=>{if(tick===epoch){sentRows=snap.val()||{};inbox()}},error);
  receiptRef.on('value',snap=>{if(tick===epoch){checks=snap.val()||{};inbox()}},error);
  unwatch=()=>{outRef.off();receiptRef.off()};
  box.querySelector('#notice').onsubmit=submit(async f=>{
   const id=CI.db.ref('outbox/'+uid).push().key,targets=staff.filter(([u])=>f.get('target')==='*'||u===f.get('target'));
   if(!targets.length||!f.get('text').trim())throw Error();
   if(f.get('target')==='*'&&!confirm(t('confirmAll')+' · '+targets.length+'\n'+f.get('text').trim()+'\n'+f.get('due')))return null;
   const row={text:f.get('text').trim(),due:f.get('due'),important:f.has('important'),autoReminder:f.has('autoReminder'),url:safeFile(f.get('url')),byName:CI.myName(),by:uid,at:stamp()},patch={};
   patch['outbox/'+uid+'/'+id]={...row,to:Object.fromEntries(targets.map(([u,s])=>[u,s.name||u]))};
   for(const [u] of targets)patch['inbox/'+u+'/'+id]=row;
   await CI.db.ref().update(patch);CI.log('notice.post',{note:id});return notify(Object.keys(patch).filter(p=>p.startsWith('inbox/')));
  });
 }else box.innerHTML=center;
 if(role==='admin'||role==='teacher'){
  const host=document.createElement('article');host.id='groupPost';box.prepend(host);window.mountGroupPost(host);
 }
 $('#noticeFind').oninput=ev=>{noticeQuery=ev.target.value.trim();inbox()};
 inbox();
 const ticket=epoch;
 if(role==='admin'&&!CI.cfg?.emulator&&CI.user?.getIdToken){
  try{
   const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'noticeHistory',idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(12000)});
   const result=await res.json();
   if(!result.ok)throw Error();
   if(ticket===epoch){historyRows=result.rows;inbox()}
  }catch{if(ticket===epoch)error()}
 }
}
let noticeTab='mine',noticeQuery='',sentRows={},checks={},unwatch=()=>{};
const labels={
 autoReminder:'24 soatdan keyin tanishmaganlarga bir marta eslatish (09:00–18:00)|Одно напоминание через сутки (09:00–18:00)|Remind unread recipients once after 24 hours (09:00–18:00)|24小时后提醒未读者一次（09:00–18:00）',
 mine:'Shaxsiy|Личные|Personal|个人',lessons:'Dars xulosalari|Итоги уроков|Class summaries|课程总结',bin:'Korzinka|Корзина|Trash|回收站',
 completed:'Bajarilgan|Выполнены|Completed|已完成',reply:'Javob yozish|Ответить|Reply|回复',approve:'Tasdiqlash|Подтвердить|Approve|确认',
 approved:'Tasdiqlangan|Подтверждено|Approved|已确认',important:'Muhim|Важно|Important|重要',attach:'Biriktirma havolasi|Ссылка на файл|Attachment link|附件链接',
 change:'Tahrirlash|Изменить|Edit|编辑',undo:'Tiklash|Вернуть|Restore|恢复',recall:'Qaytarib olish|Отозвать|Recall|撤回',
 remind:'Tanishmaganlarga eslatish|Напомнить непрочитавшим|Remind unread|提醒未读',
 waitingAck:'Tanishilmagan|Не прочитано|Unread|未读',accepted:'Tanishilgan|Прочитано|Acknowledged|已读',
 delivered:'Telegramga yetkazildi|Доставлено в Telegram|Delivered to Telegram|已送达',
 changelog:'O‘zgarishlar|Изменения|Changes|修改记录',limit:'Eslatma soatiga bir marta. Ro‘yxatni yangilang.|Раз в час. Обновите список.|Once per hour. Refresh the list.|每小时一次，请刷新。',
 exportRows:'Excel uchun CSV|CSV для Excel|Excel CSV|导出 CSV'
};
Object.assign(D,labels);
const when=v=>v?new Date(v).toLocaleString(CI.lang,{timeZone:'Asia/Tashkent'}):'';
const safeFile=u=>{try{const link=new URL(u);return link.protocol==='https:'?link.href:''}catch{return ''}};
const fileLink=x=>safeFile(x.url)?`<a href="${e(safeFile(x.url))}" target="_blank" rel="noopener noreferrer">📎 ${t('attach')}</a>`:'';
const receiptRows=(id,x)=>entries(x.to).map(([u,name])=>{
 const p=x.progress?.[u]||{},status=checks[id]?.[u]||'pending';
 return {u,name,p,status,label:p.approved?t('approved'):t(status==='done'?'completed':status==='ack'?'accepted':'waitingAck')};
});
function sentCard(id,x){
 const rows=receiptRows(id,x),n=rows.length,unread=rows.filter(r=>r.status==='pending').length,done=rows.filter(r=>r.status==='done').length;
 const action=(op,k,extra='')=>button(op,t(k),`data-id="${e(id)}" ${extra}`);
 return `<article class="noticeCard"><small>${when(x.at)} · ${t('due')} ${e(x.due)}</small>
 <p>${x.important?'🔴 ':''}${e(x.text)}</p>${fileLink(x)}
 ${x.removed?action('restore','undo'):`<div class="noticeActions">${action('edit','change')}${action('remove','recall')}${unread?action('remind','remind'):''}${action('csv','exportRows')}</div>`}
 <details data-watch="${e(id)}"><summary>${t('status')} · 👁 ${n-unread}/${n} · ✅ ${done}/${n}</summary>
 ${rows.map(({u,name,p,status,label})=>`<section><b>${e(name)}</b> · ${label} ${e(when(p.done||p.ack))}<br><small>${t('delivered')} · ${e(when(p.delivered)||'—')}</small>${p.reply?`<p>💬 ${e(p.reply)} · ${when(p.replyAt)}</p>`:''}${status==='done'&&!p.approved&&!x.removed?action('approve','approve',`data-target="${e(u)}"`):''}</section>`).join('')}
 ${entries(x.history).length?`<b>${t('changelog')}</b>`+entries(x.history).reverse().map(([,h])=>`<p>${when(h.at)} · ${e(h.due)} · ${e(h.text)}</p>`).join(''):''}</details></article>`;
}
function reportCsv(id){
 const x=sentRows[id],lines=[['Name','Status','Telegram','Acknowledged','Done','Approved','Reply','Due','Notice'],...receiptRows(id,x).map(({name,p,label})=>[name,label,when(p.delivered),when(p.ack),when(p.done),when(p.approved),p.reply,x.due,x.text])];
 const cell=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='Zhuli-'+x.due+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
async function manageNotice(op,id,el){
 if(op==='csv')return reportCsv(id);
 const data={action:'noticeAction',op,id},x=sentRows[id];
 if(op==='reply'){data.text=prompt(t('reply'),notices[id]?.reply||'')?.trim();if(!data.text||data.text.length>900)return}
 if(op==='edit'){
  data.text=prompt(t('msg'),x.text)?.trim();if(!data.text)return;
  data.due=prompt(t('due')+' · YYYY-MM-DD',x.due);if(!data.due||!confirm(t('change')+' · '+entries(x.to).length+'?\n'+data.text+'\n'+data.due))return;
 }
 if(op==='remind'){data.count=receiptRows(id,x).filter(r=>r.status==='pending').length;if(!data.count||!confirm(t('remind')+' · '+data.count+'?\n'+x.text))return}
 if(op==='approve')data.target=el.dataset.target;
 if(['remove','restore','approve'].includes(op)&&!confirm(t(op==='remove'?'recall':op==='restore'?'undo':'approve')+'?\n'+x.text))return;
 el.disabled=true;
 try{
  if(CI.cfg?.emulator||!CI.user?.getIdToken){
   if(!['ack','done'].includes(op))throw Error();
   await CI.db.ref().update({['inbox/'+uid+'/'+id+'/state']:op,['receipts/'+notices[id].by+'/'+id+'/'+uid]:op});return
  }
  const resp=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,idToken:await CI.user.getIdToken()}),signal:AbortSignal.timeout(25000)});
  if(resp.status===409&&op==='remind'){$('#status').textContent=t('limit');return}
  const result=await resp.json();if(!result.ok)throw Error();
  if(!['ack','done','reply'].includes(op))CI.log('notice.'+op,{note:id});
  if($('#status'))$('#status').textContent=t('saved')+(op==='remind'?' · '+result.count:'');
 }catch{error()}finally{if(el.isConnected)el.disabled=false}
}
function inbox(){
 if(!$('#inbox')||!$('#noticeTabs'))return;
 const open=new Set(Array.from(app.querySelectorAll('details[open][data-watch]'),el=>el.dataset.watch));
 const mine=entries(notices).filter(([,x])=>!x.removed),sent=entries(sentRows);
 const tabs={mine:mine.filter(([,x])=>x.state!=='done'),general:entries(legacy),completed:mine.filter(([,x])=>x.state==='done')};
 if(role==='admin'){
  const lessons=x=>/bugungi dars|dars xulosasi|yangi so.zlar|今日课程|今日课堂|сегодняшний урок/i.test(x.text);
  tabs.groups=historyRows.filter(x=>!lessons(x)).map(x=>['',x]);tabs.lessons=historyRows.filter(lessons).map(x=>['',x]);
 }
 if(can('postNotice',role!=='teacher')){tabs.sent=sent.filter(([,x])=>!x.removed);tabs.bin=sent.filter(([,x])=>x.removed)}
 if(!Object.hasOwn(tabs,noticeTab))noticeTab='mine';
 $('#noticeTabs').innerHTML=entries(tabs).map(([k,rows])=>button('filterNotice',t(k)+' · '+rows.length,`data-id="${k}" aria-pressed="${k===noticeTab}"`)).join('');
 const list=tabs[noticeTab].filter(([,x])=>[x.title,x.text,x.group,x.byName,x.due,...Object.values(x.to||{})].join(' ').toLowerCase().includes(noticeQuery.toLowerCase())).sort((a,b)=>b[1].at-a[1].at);
 $('#inbox').innerHTML=list.map(([id,x])=>{
  if(['sent','bin'].includes(noticeTab))return sentCard(id,x);
  const own=['mine','completed'].includes(noticeTab);
  return `<article class="noticeCard"><small>${e(x.byName||x.group||t(noticeTab))} · ${e(when(x.at))} ${x.due?' · '+t('due')+' '+e(x.due):''}</small>
  ${x.title?`<h3>${e(x.title)}</h3>`:''}<p>${x.important?'🔴 ':''}${e(x.text||'')}</p>${fileLink(x)}
  ${noticeTab==='lessons'?'<a href="../hsk-xotira/">🎮 HSK Xotira</a>':''}
  ${own?`<div class="noticeActions">${x.state==='done'?'✅ '+t(x.approved?'approved':'completed'):['ack','done'].map(k=>button(k,t(k),`data-id="${e(id)}" ${x.state===k?'disabled':''}`)).join(' ')}${button('reply',t('reply'),`data-id="${e(id)}"`)}</div>${x.reply?`<p>💬 ${e(x.reply)}</p>`:''}`:role==='admin'&&noticeTab==='general'?button('removeLegacy','🗑',`data-id="${e(id)}"`):''}</article>`;
 }).join('')||t('empty');
 for(const el of app.querySelectorAll('details[data-watch]'))el.open=open.has(el.dataset.watch);
}
async function notify(paths){
 if(CI.cfg?.emulator || !CI.user?.getIdToken)return true;
 try{
  const idToken=await CI.user.getIdToken();
  const queue=[...paths];
  let success=true;
  async function worker(){
   while(queue.length){
    const path=queue.shift();
    const r=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'panelAlert',path,idToken}),
      signal:AbortSignal.timeout(12000)
    });
    if(!r.ok||!(await r.json()).ok)success=false;
   }
  }
  await Promise.all(Array.from({length:Math.min(paths.length,4)},worker));
  return success;
 }catch{record('telegram');return false}
}
let secApp=null;
async function newStaff(ev){
 ev.preventDefault();const f=new FormData(ev.currentTarget),b=ev.currentTarget.querySelector('button'),n=String(f.get('n')).trim(),em=String(f.get('e')).trim(),p=String(f.get('p'));
 b.disabled=true;
 try{
  if(!secApp)secApp=firebase.initializeApp(CI.cfg.firebase,'secondary');
  const sa=secApp.auth(),cred=await sa.createUserWithEmailAndPassword(em,p),u=cred.user.uid;await sa.signOut();
  await CI.db.ref('teachers/'+u).set({name:n,email:em,role:'teacher',active:true,createdAt:Date.now(),createdBy:CI.myName()});
  CI.log('teacher.create',{targetName:n,note:em});
  alert(t('created')+'\n\n'+location.origin+location.pathname+'\n'+em+'\n'+p);render();
 }catch(err){b.disabled=false;alert((CI.authErr?CI.authErr(err):err.message))}
}
async function staffAction(action,id,el){
 const s=(window.__staff||{})[id];if(!s)return;
 const gas=body=>CI.cfg.appsScriptUrl?fetch(CI.cfg.appsScriptUrl,{method:'POST',body:JSON.stringify(body)}).then(r=>r.json()):Promise.reject(new Error(t('noGas')));
 el.disabled=true;
 try{
  if(action==='stActive'){const v=el.dataset.v==='1';await CI.db.ref('teachers/'+id+'/active').set(v);CI.log(v?'teacher.allow':'teacher.restrict',{targetName:s.name})}
  else if(action==='stRole'){if(!confirm(s.name+' → '+t(el.dataset.v==='admin'?'admin':'teacher')+'?'))return;await CI.db.ref('teachers/'+id+'/role').set(el.dataset.v);CI.log('teacher.role',{targetName:s.name,note:el.dataset.v})}
  else if(action==='stReset'){await CI.auth.sendPasswordResetEmail(s.email);alert('✓ '+s.email);return}
  else if(action==='stForce'){if(!confirm(t('force111')+' · '+s.name+'?'))return;const r=await gas({action:'resetPassword',idToken:await CI.user.getIdToken(),targetUid:id});if(!r.ok)throw new Error(r.error);CI.log('teacher.force111',{targetName:s.name});
   // 🔐 parol tiklanganda Supabase (HSK Xotira) sessiyalari ham yopiladi — staffCutoff ularga ta'sir qilmaydi
   await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'endSessions',idToken:await CI.user.getIdToken(),uid:id}),signal:AbortSignal.timeout(12000)}).catch(()=>{});
   alert(r.temp?'✓ '+s.name+'\n\n🔑 '+r.temp+'\n\n'+Z('Vaqtinchalik parol — faqat shu xodimga shaxsan bering. U kirgach parolini almashtirsin.','Временный пароль — передайте лично. Пусть сменит после входа.','Temporary password — give it in person. They should change it after signing in.','临时密码——请当面交给本人，登录后修改。'):'✓');return}
  else if(action==='stDel'){if(!confirm(t('delStaff')+' · '+s.name+'. '+t('sure')))return;await CI.trashPut('teacher',CI.me(),s.name,{uid:id,profile:s},{refId:id});await CI.db.ref('teachers/'+id).remove();gas({action:'deleteUser',idToken:await CI.user.getIdToken(),targetUid:id}).catch(()=>{});CI.log('teacher.delete',{targetName:s.name,note:s.email})}
  render();
 }catch(err){alert(err.message||t('error'))}finally{el.disabled=false}
}
function submit(fn){return async ev=>{
 ev.preventDefault();if(!navigator.onLine){error();return}
 const form=ev.currentTarget,b=form.querySelector('button');b.disabled=true;
 try{const sent=await fn(new FormData(form));if(sent===null){b.disabled=false;return}render();if($('#status'))$('#status').textContent=t(sent===false?'partial':'saved')}
 catch(err){b.disabled=false;if(err.message==='conflict')$('#status').textContent=t('conflict');else error()}
}}
app.addEventListener('submit',ev=>{
 const id=ev.target.dataset.role;
 if(id&&role==='admin'&&CI.isAdmin())submit(async f=>{const patch={['panelRoles/'+id]:f.get('role')};for(const k of ['diary','editDiary','postNotice'])patch['panelAccess/'+id+'/'+k]=f.get(k);await CI.db.ref().update(patch);CI.log('panel.role',{note:id})})(ev);
});
app.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-view],[data-link],[data-action]');if(!el)return;
 const {action,id,link}=el.dataset;
 if(action==='alertsRefresh')return refreshCounters(true);
 if(link)set('recent',[link,...get('recent').filter(x=>x!==link)].slice(0,4));
 if(['makeKey','dropKey','endSessions'].includes(action)&&role==='admin'&&CI.isAdmin()){
  if(!confirm(el.closest('article').querySelector('b').textContent+' · '+t(action)+'?'))return;
  el.disabled=true;
  try{
   if(CI.cfg?.emulator)throw Error();
   const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:action==='endSessions'?action:'staffKey',idToken:await CI.user.getIdToken(),uid:id,revoke:action==='dropKey'})});
   const data=await res.json();if(data.partial){alert(t('partial'));return}if(!data.ok)throw Error();
   alert(data.code?'Laoshi ID · '+data.code+'\nPIN · '+data.pin:t('saved'));
  }catch{error()}finally{el.disabled=false}
  return;
 }
 if(action==='removeLegacy'&&role==='admin'){
  const id=el.dataset.id,a=legacy[id];
  if(a&&confirm(a.title||a.text)){
   try{await CI.trashPut('announce',uid,a.title||'',{id,a});await CI.db.ref('announcements/'+id).remove()}catch{error()}
  }
  return;
 }
 if(el.dataset.view||action==='board'){ev.preventDefault();view=el.dataset.view||'board';if(view==='routes')tgTab='mine';render();return}
 if(action==='exit'){el.disabled=true;try{await CI.logout()}catch{el.disabled=false;error()}return}
 if(['stActive','stRole','stReset','stForce','stDel'].includes(action)&&actual==='admin'&&CI.isAdmin())return staffAction(action,id,el);
 if(action==='preview'&&actual==='admin'&&roles.includes(id)){requestId++;lastCheck=0;role=id;view='home';gid=student='';historyRows=[];render();scrollTo(0,0);return}
 if(action==='backAdmin'&&actual==='admin'){role=actual;view='roles';gid=student='';historyRows=[];render();return}
 if(action==='theme'){CI.ls.set('darkPanel',document.body.classList.toggle('dark'));return}
 if(action==='retry')render();
 if(action==='fav'){const ids=get('fav');set('fav',ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);$('#content').innerHTML=homeBox($('#find').value.trim());paintCounters();$('#find').dispatchEvent(new Event('input',{bubbles:true}))}
 if(action==='mode'){CI.ls.set(key('mode'),id==='simple'?'simple':'full');allOpen=false;view='home';render();scrollTo(0,0);return}
 if(action==='simpleAll'){allOpen=!allOpen;$('#content').innerHTML=homeBox();paintCounters();if(allOpen)$('#smAll')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});else $('[data-action=simpleAll]')?.focus();return}
 if(action==='filterNotice'){noticeTab=id;noticeQuery='';$('#noticeFind').value='';inbox();return}
 if(['ack','done','edit','reply','approve','csv','remind','remove','restore'].includes(action))return manageNotice(action,id,el);
});
app.addEventListener('change',ev=>{
 const {id,value}=ev.target;
 if(id==='role'&&actual==='admin'&&roles.includes(value)){role=value;gid=student='';historyRows=[]}
 else if(id==='group')gid=value;
 else if(id==='lesson')lesson=value;else if(id==='student')student=value;
 else if(id==='day'&&value)day=value;
 else return;
 render();
});
let findT=0;
app.addEventListener('input',ev=>{
 if(ev.target.id!=='find')return;
 const q=ev.target.value;
 if(view!=='home'){view='home';render();$('#find').value=q;$('#find').focus()}
 $('#content').innerHTML=(q.trim()?'<section id="stuRes" aria-live="polite"></section>':'')+homeBox(q.trim());paintCounters();
 app.classList.toggle('srch',!!q.trim());clearTimeout(findT);if(window.FS&&q.trim().length>1)findT=setTimeout(()=>FS.paint($('#stuRes'),q),180);
});
document.addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'&&$('#find')){ev.preventDefault();$('#find').focus()}});
window.addEventListener('ci:transfer',()=>{if(role&&CI.GT)CI.GT.load(true).then(paintCounters,()=>{})});
window.addEventListener('hashchange',()=>{if(role){view=parseView();if(view==='board')noticeTab='mine';render()}});
document.addEventListener('ci:lang',render);
document.body.classList.toggle('dark',CI.ls.get('darkPanel')==='true');
function reset(){totals={};requestId++;lastCheck=0;badgesError=false;tgTab='mine';unwatch();unwatch=()=>{};noticeTab='mine';noticeQuery='';sentRows={};checks={};epoch++;off?.();role=null;notices={};legacy={};historyRows=[];gid=student='';view='home';}
function start(){
 hideEntry();reset();uid=CI.me();view=parseView();
 const perms=CI.db.ref('panelAccess/'+uid);access={};perms.on('value',s=>{access=s.val()||{};if(role)render()},error);
 const r=CI.db.ref('panelRoles/'+uid),n=CI.db.ref('inbox/'+uid).limitToLast(100);
 function apply(v){actual=role=CI.isAdmin()?'admin':(['director','moderator'].includes(v)?v:'teacher');render();if(role!=='admin'&&CI.loadCaps)Promise.all([CI.loadCaps(true),CI.loadPay?CI.loadPay():0]).then(()=>{if(role)render()})}
 r.on('value',s=>apply(s.val()),()=>apply('teacher'));
 n.on('value',s=>{notices=s.val()||{};paintCounters();inbox()},error);
 const a=CI.db.ref('announcements').limitToLast(100);
 a.on('value',s=>{legacy=s.val()||{};inbox()},error);
 off=()=>{perms.off();r.off();n.off();a.off()};
}
const entry=document.getElementById('entry'),back=document.getElementById('return');
const choose=Z;
const icons=[
 '<path d="M4 17V4h20v13H14M9 22v-3a4 4 0 0 0-8 0v3m9-9 6-5"/><circle cx="5" cy="11" r="2.5"/>',
 '<path d="m1 9 12-6 12 6-12 6L1 9Zm5 3v6q7 6 14 0v-6m4-2v8"/>',
 '<path d="M14 4H4v18h17V12M9 16l1-4L21 1l4 4-11 11-5 1Z"/>'
];
function entryText(){
 const labels=[
 [choose('Laoshi','Преподаватель','Teacher','老师'),choose('Xodimlar kabineti','Кабинет сотрудников','Staff workspace','教职工工作台')],
 [choose('Talaba','Студент','Student','学生'),choose('O‘quvchi kodi bilan kirish','Войти по коду','Enter with a student code','使用学员码登录')],
 [choose('Yangi ariza berish','Подать заявку','Apply for a course','新生报名'),choose('Kursga yozilish','Записаться на курс','Course registration','课程申请')]
 ];
 const urls=['#login','../laoshi/?portal','../ariza/'];
 entry.innerHTML=`<div class="entry-head"><img src="../shared/logo.svg" alt=""><b>${CI.esc(CI.t('inst.name'))}</b>${CI.langSwitcher()}</div>
 <div class="welcome"><h1>Laoshi Zhuli</h1><p lang="zh">老师助理</p>
 <nav class="choices">${labels.map(([title,hint],i)=>`<a href="${urls[i]}"><svg aria-hidden="true" viewBox="0 0 26 26">${icons[i]}</svg><span><b>${title}</b><small>${hint}</small></span><i>↗</i></a>`).join('')}</nav></div>`;
 back.textContent='← '+choose('Orqaga','Назад','Back','返回');
}
function showEntry(){
 if(CI.user)return;
 const login=location.hash==='#login';
 document.body.classList.toggle('at-entry',!login);
 entry.hidden=login;app.hidden=!login;back.hidden=!login;window.LZ_SCENE?.show(login);
 if(!login){const pass=$('#a-pass');if(pass)pass.value=''}
}
function hideEntry(){
 document.body.classList.remove('at-entry');entry.hidden=back.hidden=true;app.hidden=false;window.LZ_SCENE?.hide();
}
function signedOut(){
 const wasSignedIn=!!uid||!!app.querySelector('[onclick*=logout]');
 reset();uid=null;actual=null;groups={};access={};
 try{sessionStorage.removeItem('hb.pin')}catch{}
 if(wasSignedIn){
  history.replaceState(null,'',location.pathname+location.search);
  document.querySelectorAll('.modal-bg,.menu-pop,.toast').forEach(x=>x.remove());
 }
 entryText();showEntry();
}
window.addEventListener('hashchange',()=>{if(!CI.user)showEntry()});
document.addEventListener('ci:lang',()=>{if(!CI.user)entryText()});
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
if(CI.initFirebase())CI.auth.onAuthStateChanged(user=>{
 if(user){app.innerHTML='<div class="lz-boot" role="status"><div class="lz-ring"><img src="../shared/logo.svg" alt=""></div><b>老师助理</b><span>Laoshi Zhuli · Kabinet</span></div>';hideEntry()}
});
window.LZ_DOG?.watch(app,'.login-card');
CI.requireTeacher(app,start,{onProfile:start,onLogout:signedOut,brand:`<div class="login-brand"><img src="../shared/logo.svg" alt=""><b>老师助理 · Laoshi Zhuli</b><small>Samarqand Konfutsiy instituti · xodimlar kabineti</small></div>`});
})();