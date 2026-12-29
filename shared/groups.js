/* ============================================================================
   Umumiy guruhlar va o'quvchilar (Test, Hanzi va Davomat uchun bitta ro'yxat)
   Baza:
     groups/{gid}                {name, ownerUid, ownerName, members:{uid:true}, note, createdAt, archived}
     groupStudents/{gid}/{sid}   {name, code, addedAt}          — faqat egasi/hamkor laoshi/admin
     roster/{gid}/_owner         egasi uid
     roster/{gid}/{hash}         {s:sid, n:ism}                 — kodni bilgan o'quvchi o'zini topadi
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, t = (k,v) => CI.t(k,v), esc = CI.esc;
const Lz = (uz,ru,en,zh) => ({uz,ru,en,zh})[CI.lang] || uz;
const G = CI.G = { groups:{}, students:{}, teachers:{}, loaded:false, subs:[], open:null };

CI.add({
uz:{
  'g.unfreeze':'Muzdan chiqarish', 'g.merge':"Takror yozuvni birlashtirish", 'g.mergeT':"🔗 {name} — birlashtirish", 'g.mergeWith':"Qaysi yozuv bilan? (bir odamning ikkinchi nusxasi)", 'g.mergeKeep':"Qaysi kod qolsin? (o'quvchi hozir qaysi kod bilan kiryapti — o'shani qoldiring)", 'g.mergeHint':"Ikkinchi yozuvning test natijalari, davomati, to'lovlari, HSK Xotira XP, sovg'a va nishonlari qoldiriladigan yozuvga o'tkaziladi, keyin ikkinchisi o'chiriladi. Qaytarib bo'lmaydi.", 'g.mergeNone':"Guruhda birlashtirish uchun boshqa o'quvchi yo'q.", 'g.merging':"Birlashtirilmoqda…", 'g.merged':"✅ Birlashtirildi: {r} ta natija, {a} ta davomat, HSK Xotira: {x}", 'g.mergeBtn':"🔗 Birlashtirish",
  'g.bday':"Tug'ilgan kun", 'g.bdayDay':'Kun', 'g.bdayMonth':'Oy', 'g.bdayHint':"Shu kuni ertalab o'quvchiga (botga ulangan bo'lsa) va ota-onasiga xitoycha tabrik, HSK Xotira'da 🎁 sovg'a, sizga esa eslatma keladi. Yil kerak emas.", 'g.bdayClear':"O'chirish", 'g.bdayToday':"🎉 Bugun {name}ning tug'ilgan kuni!",
  'g.cert':"🎓 Daraja sertifikati", 'g.certRO':"Bu yerda tayyor sertifikatlarni ko'rish va chop etish mumkin. Yaratish va tahrirlash — admin yoki unga ruxsat berilgan xodimda.", 'g.certDate':"Sana", 'g.certSave':"Saqlash", 'g.certSaved':"Sertifikat yangilandi", 'g.certEdited':"Tahrirlangan", 'g.certNoneYet':"Bu daraja uchun hali sertifikat yaratilmagan.", 'g.certT':"🎓 {name} — HSK {lv} sertifikatlari", 'g.certLv':"Tamomlangan daraja", 'g.certHint':"Ro'yxatni tekshiring: kimga beriladi — belgini qoldiring. Davomat va testlar o'rtachasi shu guruh bo'yicha. Imzo joyi bo'sh qoladi — chop etib, qo'lda imzolang.", 'g.certAtt':"Davomat", 'g.certTest':"Testlar", 'g.certMake':"✅ Tasdiqlash va yaratish", 'g.certDone':"{n} ta sertifikat tayyor", 'g.certAll':"🖨 Hammasini ochish / chop etish", 'g.certOpen':"Ochish", 'g.certCopy':"Havolani nusxalash", 'g.certNone':"Kamida bitta o'quvchini belgilang", 'g.certLoad':"Davomat va natijalar hisoblanmoqda…", 'g.upCert':"Keyin daraja sertifikatlarini tayyorlash", 'g.certRevoke':"Bekor qilish", 'g.certRevQ':"Bu sertifikat bekor qilinsinmi? QR tekshiruvida «bekor qilingan» deb chiqadi.",
  'g.up':"Keyingi darajaga o'tkazish", 'g.upT':"⬆️ {name} — keyingi daraja", 'g.upFrom':"Hozirgi daraja", 'g.upTo':"Yangi daraja", 'g.upName':"Guruhning yangi nomi", 'g.upClose':"Eski testlarni yopish (natijalar saqlanib qoladi)", 'g.upHint':"Saqlanadi: o'quvchilar, shaxsiy kodlar, XP, sovg'alar, eski test natijalari, davomat va to'lovlar. HSK Xotira'da HSK {to} darslari, so'zlari va testlari ochiladi; eski daraja takrorlash uchun ochiq qoladi.", 'g.upBtn':"⬆️ O'tkazish", 'g.upDone':"✅ {name}: HSK {from} → HSK {to}. O'quvchilar: {n}.", 'g.upSbErr':"Guruh nomi o'zgardi, lekin HSK Xotira'da daraja yangilanmadi: {e}", 'g.upMax':"Bu guruh allaqachon eng yuqori darajada (HSK 6).",
  'g.move':"Boshqa guruhga o'tkazish", 'g.moveTo':"{name} qaysi guruhga o'tkazilsin?", 'g.moveHint':"Shaxsiy kodi, test natijalari va HSK Xotira'dagi yutuqlari saqlanadi. Eski guruhdagi davomat va to'lov yozuvlari o'sha guruhda qoladi.", 'g.moved':"{name} → {group} ga o'tkazildi", 'g.noOther':"O'tkazish uchun boshqa guruh yo'q.",
  'g.title':"Guruhlar va o'quvchilar", 'g.new':'Yangi guruh', 'g.namePh':'Masalan: HSK1-A (dushanba, 14:00)', 'g.create':'Guruh yaratish',
  'g.none':"Hali guruh yo'q. Birinchi guruhni yarating.", 'g.students':"{n} o'quvchi", 'g.addStudents':"O'quvchilarni qo'shish",
  'g.addHint':"Har qatorga bitta ism-familiya. Har biriga avtomatik 6 belgili shaxsiy kod beriladi.", 'g.addBtn':"Qo'shish va kod berish",
  'g.code':'Kod', 'g.student':"O'quvchi", 'g.newCode':'Yangi kod', 'g.newCodeQ':"{name} uchun yangi kod berilsinmi? Eski kod ({code}) ishlamay qoladi.",
  'g.removeQ':"{name} guruhdan chiqarilsinmi? Kodi ishlamay qoladi (oldingi natijalari va davomati saqlanadi).",
  'g.deleteQ':"\"{name}\" guruhi o'chirilsinmi? O'quvchilar kodlari ishlamay qoladi. Guruh korzinkaga tushadi.",
  'g.print':"Kodlar varag'ini chop etish", 'g.csv':'Kodlar (Excel)', 'g.members':'Hamkor laoshilar',
  'g.membersHint':"Bu guruhni boshqa laoshilar ham boshqara oladi (masalan, ikki laoshi bitta guruhda dars bersa).",
  'g.owner':'Egasi', 'g.archive':'Arxivga olish', 'g.unarchive':'Arxivdan chiqarish', 'g.archived':'Arxiv', 'g.showArchived':"Arxivdagilarni ko'rsatish",
  'g.note':'Izoh', 'g.mine':'Mening guruhlarim', 'g.portal':'Guruh portali', 'g.portalHint':"O'quvchi shu havolani ochib shaxsiy kodini kiritadi va o'ziga berilgan barcha topshiriqlarni ko'radi.",
  'g.printTitle':"{group} — o'quvchi kodlari", 'g.printHint':"Kodni hech kimga bermang. U testlar va davomat uchun kerak.",
  'g.added':"{n} ta o'quvchi qo'shildi", 'g.e.name':'Guruh nomini kiriting (kamida 2 belgi).', 'g.e.students':'Kamida bitta ism kiriting.',
  'g.pick':'Guruhni tanlang', 'g.noStudents':"Guruhda hali o'quvchi yo'q.", 'g.renameStudent':"Ismini o'zgartirish",
  'g.addMember':"Laoshi qo'shish", 'g.removeMember':'Olib tashlash', 'g.count':'Guruhlar', 'g.search':"Guruh yoki o'quvchi…"
},
ru:{
  'g.unfreeze':'Разморозить', 'g.merge':'Объединить дубликат', 'g.mergeT':'🔗 {name} — объединение', 'g.mergeWith':'С какой записью? (второй экземпляр того же ученика)', 'g.mergeKeep':'Какой код оставить? (оставьте тот, которым ученик сейчас входит)', 'g.mergeHint':'Результаты тестов, посещаемость, оплаты, XP, подарки и значки HSK Xotira второй записи перейдут в оставляемую, затем вторая удалится. Отменить нельзя.', 'g.mergeNone':'В группе нет другого ученика для объединения.', 'g.merging':'Объединение…', 'g.merged':'✅ Объединено: результатов {r}, посещаемость {a}, HSK Xotira: {x}', 'g.mergeBtn':'🔗 Объединить',
  'g.bday':'День рождения', 'g.bdayDay':'День', 'g.bdayMonth':'Месяц', 'g.bdayHint':'В этот день утром ученику (если подключён к боту) и родителям придёт поздравление на китайском, в HSK Xotira — 🎁 подарок, а вам — напоминание. Год не нужен.', 'g.bdayClear':'Удалить', 'g.bdayToday':'🎉 Сегодня день рождения: {name}!',
  'g.cert':"🎓 Сертификат уровня", 'g.certRO':"Здесь можно смотреть и печатать готовые сертификаты. Создание и правка — у админа или сотрудника с этим правом.", 'g.certDate':"Дата", 'g.certSave':"Сохранить", 'g.certSaved':"Сертификат обновлён", 'g.certEdited':"Изменён", 'g.certNoneYet':"Для этого уровня сертификатов пока нет.", 'g.certT':"🎓 {name} — сертификаты HSK {lv}", 'g.certLv':"Завершённый уровень", 'g.certHint':"Проверьте список: отметьте, кому выдать. Посещаемость и средний балл — по этой группе. Место для подписи остаётся пустым — распечатайте и подпишите.", 'g.certAtt':"Посещ.", 'g.certTest':"Тесты", 'g.certMake':"✅ Подтвердить и создать", 'g.certDone':"Готово сертификатов: {n}", 'g.certAll':"🖨 Открыть / печать всех", 'g.certOpen':"Открыть", 'g.certCopy':"Копировать ссылку", 'g.certNone':"Отметьте хотя бы одного ученика", 'g.certLoad':"Считаем посещаемость и результаты…", 'g.upCert':"Затем подготовить сертификаты уровня", 'g.certRevoke':"Отменить", 'g.certRevQ':"Отменить этот сертификат? При проверке по QR он будет помечен как отменённый.",
  'g.up':"Перевести на следующий уровень", 'g.upT':"⬆️ {name} — следующий уровень", 'g.upFrom':"Текущий уровень", 'g.upTo':"Новый уровень", 'g.upName':"Новое название группы", 'g.upClose':"Закрыть старые тесты (результаты сохранятся)", 'g.upHint':"Сохраняется: ученики, личные коды, XP, подарки, прежние результаты тестов, посещаемость и оплаты. В HSK Xotira откроются уроки, слова и тесты HSK {to}; прежний уровень останется открытым для повторения.", 'g.upBtn':"⬆️ Перевести", 'g.upDone':"✅ {name}: HSK {from} → HSK {to}. Учеников: {n}.", 'g.upSbErr':"Название группы изменено, но уровень в HSK Xotira не обновился: {e}", 'g.upMax':"Группа уже на высшем уровне (HSK 6).",
  'g.move':'Перевести в другую группу', 'g.moveTo':'В какую группу перевести {name}?', 'g.moveHint':'Личный код, результаты тестов и достижения в HSK Xotira сохранятся. Посещаемость и оплаты в старой группе останутся там.', 'g.moved':'{name} → {group}: переведён(а)', 'g.noOther':'Нет другой группы для перевода.',
  'g.title':'Группы и ученики', 'g.new':'Новая группа', 'g.namePh':'Например: HSK1-A (понедельник, 14:00)', 'g.create':'Создать группу',
  'g.none':'Групп пока нет. Создайте первую группу.', 'g.students':'учеников: {n}', 'g.addStudents':'Добавить учеников',
  'g.addHint':'По одному имени на строку. Каждому автоматически выдаётся личный код из 6 символов.', 'g.addBtn':'Добавить и выдать коды',
  'g.code':'Код', 'g.student':'Ученик', 'g.newCode':'Новый код', 'g.newCodeQ':'Выдать новый код ученику {name}? Старый код ({code}) перестанет работать.',
  'g.removeQ':'Исключить {name} из группы? Код перестанет работать (прежние результаты и посещаемость сохранятся).',
  'g.deleteQ':'Удалить группу «{name}»? Коды учеников перестанут работать. Группа попадёт в корзину.',
  'g.print':'Распечатать карточки с кодами', 'g.csv':'Коды (Excel)', 'g.members':'Со-преподаватели',
  'g.membersHint':'Этой группой могут управлять и другие преподаватели (например, если в группе ведут два преподавателя).',
  'g.owner':'Владелец', 'g.archive':'В архив', 'g.unarchive':'Вернуть из архива', 'g.archived':'Архив', 'g.showArchived':'Показать архивные',
  'g.note':'Примечание', 'g.mine':'Мои группы', 'g.portal':'Портал группы', 'g.portalHint':'Ученик открывает эту ссылку, вводит личный код и видит все назначенные ему задания.',
  'g.printTitle':'{group} — коды учеников', 'g.printHint':'Никому не передавайте код. Он нужен для тестов и отметки посещаемости.',
  'g.added':'Добавлено учеников: {n}', 'g.e.name':'Введите название группы (не менее 2 символов).', 'g.e.students':'Введите хотя бы одно имя.',
  'g.pick':'Выберите группу', 'g.noStudents':'В группе пока нет учеников.', 'g.renameStudent':'Изменить имя',
  'g.addMember':'Добавить преподавателя', 'g.removeMember':'Убрать', 'g.count':'Группы', 'g.search':'Группа или ученик…'
},
en:{
  'g.unfreeze':'Unfreeze', 'g.merge':'Merge duplicate', 'g.mergeT':'🔗 {name} — merge', 'g.mergeWith':'Merge with which record? (the same student entered twice)', 'g.mergeKeep':'Which code should stay? (keep the one the student signs in with now)', 'g.mergeHint':'Test results, attendance, payments, HSK Memory XP, gifts and badges of the other record move to the kept one, then the other is deleted. This cannot be undone.', 'g.mergeNone':'No other student in this group to merge with.', 'g.merging':'Merging…', 'g.merged':'✅ Merged: {r} results, {a} attendance marks, HSK Memory: {x}', 'g.mergeBtn':'🔗 Merge',
  'g.bday':'Birthday', 'g.bdayDay':'Day', 'g.bdayMonth':'Month', 'g.bdayHint':'On that morning the student (if linked to the bot) and parents get a greeting in Chinese, a 🎁 gift in HSK Memory, and you get a reminder. No year needed.', 'g.bdayClear':'Clear', 'g.bdayToday':'🎉 Today is {name}’s birthday!',
  'g.cert':"🎓 Level certificate", 'g.certRO':"You can view and print issued certificates here. Creating and editing is for the admin or staff given this right.", 'g.certDate':"Date", 'g.certSave':"Save", 'g.certSaved':"Certificate updated", 'g.certEdited':"Edited", 'g.certNoneYet':"No certificates for this level yet.", 'g.certT':"🎓 {name} — HSK {lv} certificates", 'g.certLv':"Completed level", 'g.certHint':"Check the list: keep the tick for those who receive it. Attendance and test average are for this group. The signature space is left blank — print and sign.", 'g.certAtt':"Attend.", 'g.certTest':"Tests", 'g.certMake':"✅ Confirm and create", 'g.certDone':"{n} certificates ready", 'g.certAll':"🖨 Open / print all", 'g.certOpen':"Open", 'g.certCopy':"Copy link", 'g.certNone':"Select at least one student", 'g.certLoad':"Calculating attendance and results…", 'g.upCert':"Then prepare level certificates", 'g.certRevoke':"Revoke", 'g.certRevQ':"Revoke this certificate? The QR check will show it as revoked.",
  'g.up':"Move to next level", 'g.upT':"⬆️ {name} — next level", 'g.upFrom':"Current level", 'g.upTo':"New level", 'g.upName':"New group name", 'g.upClose':"Close old tests (results are kept)", 'g.upHint':"Kept: students, personal codes, XP, gifts, past test results, attendance and payments. HSK Memory opens HSK {to} lessons, words and tests; the old level stays open for review.", 'g.upBtn':"⬆️ Move up", 'g.upDone':"✅ {name}: HSK {from} → HSK {to}. Students: {n}.", 'g.upSbErr':"The group was renamed, but the level in HSK Memory was not updated: {e}", 'g.upMax':"This group is already at the top level (HSK 6).",
  'g.move':'Move to another group', 'g.moveTo':'Move {name} to which group?', 'g.moveHint':'The personal code, test results and HSK Memory progress are kept. Attendance and payments stay with the old group.', 'g.moved':'{name} moved to {group}', 'g.noOther':'There is no other group to move to.',
  'g.title':'Groups & students', 'g.new':'New group', 'g.namePh':'e.g. HSK1-A (Monday, 14:00)', 'g.create':'Create group',
  'g.none':'No groups yet. Create your first group.', 'g.students':'{n} students', 'g.addStudents':'Add students',
  'g.addHint':'One full name per line. Each student automatically gets a personal 6-character code.', 'g.addBtn':'Add and assign codes',
  'g.code':'Code', 'g.student':'Student', 'g.newCode':'New code', 'g.newCodeQ':'Give {name} a new code? The old code ({code}) will stop working.',
  'g.removeQ':'Remove {name} from the group? Their code will stop working (past results and attendance are kept).',
  'g.deleteQ':'Delete the group "{name}"? Student codes will stop working. The group goes to the trash.',
  'g.print':'Print code cards', 'g.csv':'Codes (Excel)', 'g.members':'Co-teachers',
  'g.membersHint':'Other teachers can also manage this group (e.g. when two teachers share a class).',
  'g.owner':'Owner', 'g.archive':'Archive', 'g.unarchive':'Unarchive', 'g.archived':'Archived', 'g.showArchived':'Show archived',
  'g.note':'Note', 'g.mine':'My groups', 'g.portal':'Group portal', 'g.portalHint':'Students open this link, enter their personal code and see all tasks assigned to them.',
  'g.printTitle':'{group} — student codes', 'g.printHint':'Do not share your code. You need it for tests and attendance.',
  'g.added':'{n} students added', 'g.e.name':'Enter a group name (at least 2 characters).', 'g.e.students':'Enter at least one name.',
  'g.pick':'Choose a group', 'g.noStudents':'No students in this group yet.', 'g.renameStudent':'Rename',
  'g.addMember':'Add teacher', 'g.removeMember':'Remove', 'g.count':'Groups', 'g.search':'Group or student…'
},
zh:{
  'g.unfreeze':'解冻', 'g.merge':'合并重复记录', 'g.mergeT':'🔗 {name}——合并', 'g.mergeWith':'与哪条记录合并？（同一学生的第二条记录）', 'g.mergeKeep':'保留哪个代码？（请保留学生现在使用的代码）', 'g.mergeHint':'另一条记录的测验成绩、考勤、缴费以及 HSK 记忆的 XP、礼物和徽章将转入保留的记录，然后删除另一条。此操作无法撤销。', 'g.mergeNone':'本班没有可合并的其他学生。', 'g.merging':'正在合并…', 'g.merged':'✅ 已合并：成绩 {r} 条，考勤 {a} 条，HSK 记忆：{x}', 'g.mergeBtn':'🔗 合并',
  'g.bday':'生日', 'g.bdayDay':'日', 'g.bdayMonth':'月', 'g.bdayHint':'当天早上，学生（如已连接机器人）和家长会收到中文祝福，HSK 记忆中会收到 🎁 礼物，您也会收到提醒。无需填写年份。', 'g.bdayClear':'清除', 'g.bdayToday':'🎉 今天是 {name} 的生日！',
  'g.cert':"🎓 结业证书", 'g.certRO':"此处可查看和打印已生成的证书。生成和修改仅限管理员或获授权的员工。", 'g.certDate':"日期", 'g.certSave':"保存", 'g.certSaved':"证书已更新", 'g.certEdited':"已修改", 'g.certNoneYet':"该级别暂无证书。", 'g.certT':"🎓 {name}——HSK {lv} 证书", 'g.certLv':"完成级别", 'g.certHint':"请核对名单：勾选获得证书的学生。出勤率和测试平均分按本班计算。签名处留空——打印后手签。", 'g.certAtt':"出勤", 'g.certTest':"测试", 'g.certMake':"✅ 确认并生成", 'g.certDone':"已生成 {n} 张证书", 'g.certAll':"🖨 打开/打印全部", 'g.certOpen':"打开", 'g.certCopy':"复制链接", 'g.certNone':"请至少选择一名学生", 'g.certLoad':"正在计算出勤和成绩…", 'g.upCert':"随后准备结业证书", 'g.certRevoke':"作废", 'g.certRevQ':"作废这张证书？扫码验证时将显示为已作废。",
  'g.up':"升到下一级", 'g.upT':"⬆️ {name}——升级", 'g.upFrom':"当前级别", 'g.upTo':"新级别", 'g.upName':"班级新名称", 'g.upClose':"关闭旧测验（成绩保留）", 'g.upHint':"保留：学生、个人代码、XP、礼物、以往测验成绩、考勤和缴费。HSK 记忆将开放 HSK {to} 的课程、词语和测验；原级别仍可用于复习。", 'g.upBtn':"⬆️ 升级", 'g.upDone':"✅ {name}：HSK {from} → HSK {to}，学生 {n} 名。", 'g.upSbErr':"班级名称已修改，但 HSK 记忆中的级别未更新：{e}", 'g.upMax':"该班级已是最高级别（HSK 6）。",
  'g.move':'转到其他班级', 'g.moveTo':'把 {name} 转到哪个班级？', 'g.moveHint':'个人代码、测验成绩和 HSK 记忆进度都会保留。原班级的考勤和缴费记录留在原班级。', 'g.moved':'{name} 已转到 {group}', 'g.noOther':'没有可转入的其他班级。',
  'g.title':'班级与学生', 'g.new':'新建班级', 'g.namePh':'例如：HSK1-A（周一 14:00）', 'g.create':'创建班级',
  'g.none':'还没有班级，请创建第一个班级。', 'g.students':'{n} 名学生', 'g.addStudents':'添加学生',
  'g.addHint':'每行一个姓名。系统会自动为每位学生生成 6 位个人代码。', 'g.addBtn':'添加并生成代码',
  'g.code':'代码', 'g.student':'学生', 'g.newCode':'新代码', 'g.newCodeQ':'要为 {name} 生成新代码吗？旧代码（{code}）将失效。',
  'g.removeQ':'要将 {name} 移出班级吗？其代码将失效（以往成绩和考勤记录会保留）。',
  'g.deleteQ':'要删除班级“{name}”吗？学生代码将失效，班级会移入回收站。',
  'g.print':'打印代码卡片', 'g.csv':'代码（Excel）', 'g.members':'合作教师',
  'g.membersHint':'其他教师也可以管理此班级（例如两位老师共同授课）。',
  'g.owner':'创建者', 'g.archive':'归档', 'g.unarchive':'取消归档', 'g.archived':'已归档', 'g.showArchived':'显示已归档',
  'g.note':'备注', 'g.mine':'我的班级', 'g.portal':'班级门户', 'g.portalHint':'学生打开此链接，输入个人代码，即可看到分配给自己的所有作业。',
  'g.printTitle':'{group} — 学生代码', 'g.printHint':'请勿把代码告诉别人。测验和考勤都需要它。',
  'g.added':'已添加 {n} 名学生', 'g.e.name':'请输入班级名称（至少 2 个字符）。', 'g.e.students':'请至少输入一个姓名。',
  'g.pick':'请选择班级', 'g.noStudents':'班级里还没有学生。', 'g.renameStudent':'修改姓名',
  'g.addMember':'添加教师', 'g.removeMember':'移除', 'g.count':'班级', 'g.search':'班级或学生…'
}
});

/* ---------------------------------------------------------------- ma'lumot */
G.canManage = g => !!g && (CI.isAdmin() || g.ownerUid === CI.me() || !!(g.members && g.members[CI.me()]));
G.mine = (withArchived) => Object.entries(G.groups).filter(([id,g]) => G.canManage(g) && (withArchived || !g.archived))
  .sort((a,b) => String(a[1].name).localeCompare(String(b[1].name), undefined, {numeric:true}));
// 🧊 Muzlatilgan o'quvchilar (s.frozen) ro'yxatlarda ko'rinmaydi; all=true — hammasi (guruh boshqaruvi uchun)
G.sortedStudents = (gid, all) => Object.entries(G.students[gid] || {}).filter(([, s]) => all || !s.frozen).sort((a,b) => String(a[1].name).localeCompare(String(b[1].name)));

/* Guruhlar ro'yxatiga obuna. cb() — har o'zgarishda. */
G.listen = cb => {
  if(cb) G.subs.push(cb);
  if(G._ref) return;
  G._ref = CI.db.ref('groups');
  G._ref.on('value', s => { G.groups = s.val() || {}; G.loaded = true; G.subs.forEach(f => f()); },
    e => { console.warn('groups', e); G.loaded = true; G.err = e; G.subs.forEach(f => f()); });
};
const stuRefs = {};
G.listenStudents = (gid, cb) => {
  if(stuRefs[gid]){ if(cb) stuRefs[gid].cbs.push(cb); return; }
  const ref = CI.db.ref('groupStudents/' + gid); stuRefs[gid] = { ref, cbs: cb ? [cb] : [] };
  ref.on('value', s => { G.students[gid] = s.val() || {}; stuRefs[gid].cbs.forEach(f => f(gid)); }, e => console.warn('students', e));
};
G.loadStudents = gid => CI.db.ref('groupStudents/' + gid).once('value').then(s => (G.students[gid] = s.val() || {}));
G.loadTeachers = () => CI.db.ref('teachers').once('value').then(s => (G.teachers = s.val() || {}));

G.create = (name, note) => {
  name = String(name||'').trim(); if(name.length < 2) return Promise.reject(new Error(t('g.e.name')));
  const gid = CI.rid(10);
  return CI.db.ref().update({
    ['groups/' + gid]: { name, note: note || '', ownerUid: CI.me(), ownerName: CI.myName(), createdAt: Date.now() },
    ['roster/' + gid + '/_owner']: CI.me()
  }).then(() => { CI.log('group.create', { targetName: name, groupId: gid }); return gid; });
};
/* Kodlar butun tizim bo'yicha yagona: codes/{sha('code:'+KOD)} = {g: gid}. Shunda o'quvchi bosh sahifada faqat kodini
   kiritib, o'z guruhi portaliga kira oladi. */
CI.codeIdx = code => CI.sha('code:' + String(code||'').trim().toUpperCase());
/* Yangi kod boshqa kodlarga o'xshamasin: ko'rinadigan har bir koddan ≥3 belgida (bir xil o'rinda), eski koddan ≥4 belgida farq qiladi,
   3 xil belgidan kam yoki ketma-ket 3 bir xil belgi bo'lmaydi. Admin butun tizim kodlarini, laoshi o'z guruhlarinikini ko'radi;
   aynan bir xil kod (band) esa butun tizim bo'yicha codes/ indeksida tekshiriladi. Botdagi /secret_code ham shu qoidada. */
const codeDiff = (a, b) => { let d = Math.abs(a.length - b.length); for(let i = 0; i < Math.min(a.length, b.length); i++) if(a[i] !== b[i]) d++; return d; };
let allCodes = null, allAt = 0;
async function visibleCodes(){
  const set = new Set();
  Object.values(G.students || {}).forEach(st => Object.values(st || {}).forEach(x => x && x.code && set.add(String(x.code).toUpperCase())));
  if(CI.isAdmin && CI.isAdmin()){
    if(!allCodes || Date.now() - allAt > 60000){
      // qoidalar groupStudents ni faqat guruhma-guruh o'qishga ruxsat beradi
      try{ const gids = Object.keys((await CI.db.ref('groups').once('value')).val() || {}); const all = await Promise.all(gids.map(g => CI.db.ref('groupStudents/' + g).once('value').then(x => x.val()).catch(() => null)));
        allCodes = []; all.forEach(st => Object.values(st || {}).forEach(x => x && x.code && allCodes.push(String(x.code).toUpperCase()))); allAt = Date.now(); }catch(e){ allCodes = allCodes || []; }
    }
    allCodes.forEach(c => set.add(c));
  }
  return set;
}
G.freeCode = (used, old) => freeCode(used, old);
async function freeCode(used, old){
  const others = [...await visibleCodes(), ...used].map(c => String(c).toUpperCase()).filter(c => c !== String(old || '').toUpperCase());
  const oldU = String(old || '').toUpperCase();
  for(let i = 0, db = 0; i < 400 && db < 20; i++){
    const c = CI.newCode();
    if(used.has(c) || new Set(c).size < 3 || /(.)\1\1/.test(c)) continue;
    if(oldU && codeDiff(c, oldU) < 4) continue;
    if(others.some(o => codeDiff(c, o) < 3)) continue;
    db++;
    const ex = await CI.db.ref('codes/' + (await CI.codeIdx(c))).once('value').then(s => s.exists()).catch(() => false);
    if(!ex){ used.add(c); return c; }
  }
  throw new Error('code');
}
async function uniqueCode(gid, old){ return freeCode(new Set(Object.values(G.students[gid] || {}).map(s => s.code)), old); }
G.addStudents = async (gid, names) => {
  names = names.map(s => s.trim().replace(/\s+/g,' ')).filter(s => s.length >= 2);
  if(!names.length) throw new Error(t('g.e.students'));
  await G.loadStudents(gid);
  const up = {}, added = []; const used = new Set(Object.values(G.students[gid] || {}).map(s => s.code));
  for(const name of names){
    const code = await freeCode(used);
    const sid = CI.rid(10);
    up['groupStudents/' + gid + '/' + sid] = { name, code, addedAt: Date.now() };
    up['roster/' + gid + '/' + (await CI.codeHash(gid, code))] = { s: sid, n: name };
    up['codes/' + (await CI.codeIdx(code))] = { g: gid };
    added.push({ sid, name, code });
  }
  await CI.db.ref().update(up);
  G.lastAdded = added;
  CI.log('group.students', { targetName: (G.groups[gid]||{}).name, groupId: gid, note: '+' + names.length });
  return names.length;
};
G.newCode = async (gid, sid) => {
  const s = G.students[gid][sid]; const code = await uniqueCode(gid, s.code);
  await CI.db.ref().update({
    ['groupStudents/' + gid + '/' + sid + '/code']: code,
    ['roster/' + gid + '/' + (await CI.codeHash(gid, s.code))]: null,
    ['roster/' + gid + '/' + (await CI.codeHash(gid, code))]: { s: sid, n: s.name },
    ['codes/' + (await CI.codeIdx(s.code))]: null,
    ['codes/' + (await CI.codeIdx(code))]: { g: gid }
  });
  CI.log('group.newCode', { targetName: s.name, groupId: gid });   // kodning o'zi jurnalga yozilmaydi
  return code;
};
G.renameStudent = async (gid, sid, name) => {
  const s = G.students[gid][sid]; name = String(name||'').trim(); if(name.length < 2) return;
  await CI.db.ref().update({
    ['groupStudents/' + gid + '/' + sid + '/name']: name,
    ['roster/' + gid + '/' + (await CI.codeHash(gid, s.code)) + '/n']: name
  });
  if(name !== s.name) CI.log('group.studentRename', { targetName: name, groupId: gid, note: s.name + ' → ' + name });
};
G.removeStudent = async (gid, sid) => {
  const s = G.students[gid][sid];
  await CI.db.ref().update({ ['groupStudents/' + gid + '/' + sid]: null, ['roster/' + gid + '/' + (await CI.codeHash(gid, s.code))]: null,
    ['codes/' + (await CI.codeIdx(s.code))]: null });
  CI.log('group.studentRemove', { targetName: s.name, groupId: gid, note: (G.groups[gid]||{}).name });
};
/* 🧊 Muzlatish: kodi ishlamay qoladi (roster va codes olib tashlanadi), ro'yxatlarda ko'rinmaydi,
   lekin hamma ma'lumoti (test natijalari, davomat, to'lov, HSK Xotira) saqlanadi. Qaytarish — kod yana ishlaydi. */
G.freezeStudent = async (gid, sid, on) => {
  const s = (G.students[gid] || {})[sid]; if(!s) return;
  const h = await CI.codeHash(gid, s.code), ci = await CI.codeIdx(s.code);
  await CI.db.ref().update(on
    ? { ['groupStudents/' + gid + '/' + sid + '/frozen']: { at: Date.now(), by: CI.me() }, ['roster/' + gid + '/' + h]: null, ['codes/' + ci]: null }
    : { ['groupStudents/' + gid + '/' + sid + '/frozen']: null, ['roster/' + gid + '/' + h]: { s: sid, n: s.name }, ['codes/' + ci]: { g: gid } });
  CI.log(on ? 'group.studentFreeze' : 'group.studentUnfreeze', { targetName: s.name, groupId: gid, note: (G.groups[gid]||{}).name });
};
/* O'quvchini boshqa guruhga o'tkazish: sid va kod o'zgarmaydi → natijalar (results/{tid}/{sid}-n) va HSK Xotira yutuqlari saqlanadi */
G.moveStudent = async (gid, sid, to) => {
  const s = (G.students[gid] || {})[sid]; if(!s || !to || to === gid) return;
  await G.loadStudents(to);
  let code = s.code;
  const used = new Set(Object.values(G.students[to] || {}).map(x => x.code));
  if(used.has(code)) code = await uniqueCode(to);
  const up = {
    ['groupStudents/' + to + '/' + sid]: Object.assign({ name: s.name, code, addedAt: Date.now(), movedFrom: gid, movedAt: Date.now() }, s.bday ? { bday: s.bday } : {}, s.since ? { since: s.since } : {}),
    ['roster/' + to + '/' + (await CI.codeHash(to, code))]: { s: sid, n: s.name },
    ['codes/' + (await CI.codeIdx(code))]: { g: to },
    ['groupStudents/' + gid + '/' + sid]: null,
    ['roster/' + gid + '/' + (await CI.codeHash(gid, s.code))]: null
  };
  if(code !== s.code) up['codes/' + (await CI.codeIdx(s.code))] = null;
  await CI.db.ref().update(up);
  CI.log('group.studentMove', { targetName: s.name, groupId: to, note: (G.groups[gid]||{}).name + ' → ' + (G.groups[to]||{}).name });
  return code;
};
G.remove = async gid => {
  const g = G.groups[gid]; await G.loadStudents(gid);
  await CI.trashPut('group', g.ownerUid, g.name, { group: g, students: G.students[gid] || {} }, { refId: gid });
  const up = { ['groups/' + gid]: null, ['groupStudents/' + gid]: null, ['roster/' + gid]: null };
  for(const s of Object.values(G.students[gid] || {})) up['codes/' + (await CI.codeIdx(s.code))] = null;
  await CI.db.ref().update(up);
  CI.log('group.delete', { targetName: g.name, groupId: gid });
};
/* Korzinkadan tiklash (laoshi/ admin paneli chaqiradi) */
G.restore = async (gid, payload) => {
  const up = { ['groups/' + gid]: payload.group, ['roster/' + gid + '/_owner']: payload.group.ownerUid };
  for(const [sid, s] of Object.entries(payload.students || {})){
    up['groupStudents/' + gid + '/' + sid] = s;
    up['roster/' + gid + '/' + (await CI.codeHash(gid, s.code))] = { s: sid, n: s.name };
    up['codes/' + (await CI.codeIdx(s.code))] = { g: gid };
  }
  return CI.db.ref().update(up);
};
G.setField = (gid, f, v) => CI.db.ref('groups/' + gid + '/' + f).set(v);

/* ---------------------------------------------------------------- chop etish va eksport */
G.portalLink = gid => CI.siteRoot() + 'laoshi/?portal=' + gid;
G.printCodes = async gid => {
  const g = G.groups[gid]; await G.loadStudents(gid);
  const link = G.portalLink(gid); const qr = CI.qrSvg(link, {margin:1});
  const w = window.open('', '_blank');
  if(!w) return CI.toast('Pop-up?', 'err');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(t('g.printTitle',{group:g.name}))}</title>
  <style>body{font-family:Inter,system-ui,sans-serif;margin:14mm}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 10px;color:#555;font-size:12px}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.c{border:1px dashed #888;border-radius:8px;padding:10px;display:flex;gap:10px;align-items:center;break-inside:avoid}
  .c svg{width:76px;height:76px;flex:none}.c b{font-size:15px}.k{font-family:ui-monospace,monospace;font-size:22px;font-weight:800;letter-spacing:2px}
  .u{font-size:9.5px;color:#666;word-break:break-all}</style>
  <h1>${esc(t('g.printTitle',{group:g.name}))}</h1><p>${esc(t('g.printHint'))}</p><div class="g">
  ${G.sortedStudents(gid).map(([sid,s]) => `<div class="c">${qr}<div><b>${esc(s.name)}</b><div class="k">${esc(s.code)}</div><div class="u">${esc(link)}</div></div></div>`).join('')}
  </div><script>setTimeout(()=>print(),300)<\/script>`);
  w.document.close();
};
G.exportCodes = async gid => {
  const g = G.groups[gid]; await G.loadStudents(gid);
  const rows = [[t('g.student'), t('g.code'), t('g.portal')]].concat(G.sortedStudents(gid).map(([sid,s]) => [s.name, s.code, G.portalLink(gid)]));
  CI.downloadXlsx(CI.safeName(g.name + '-codes') + '.xlsx', [{ name: g.name, rows, cols: [32, 10, 50] }]);
};

/* ---------------------------------------------------------------- boshqaruv UI */
/* G.renderManager(el) — guruhlar sahifasini chizadi (Laoshi va Davomat ichida bir xil) */
let host = null, showArch = false, q = '';
/* 🔁 Guruhni boshqa laoshiga o'tkazish — shared/transfer.js */
let gtP = null;
G.gt = () => CI.GT ? Promise.resolve() : (gtP = gtP || CI.loadScript(CI.root + 'shared/transfer.js?v=1').catch(e => { gtP = null; throw e; }));
G.uiMergeGroup = gid => (CI.GM ? Promise.resolve() : CI.loadScript(CI.root + 'shared/gmerge.js?v=1')).then(() => CI.GM.open(gid)).catch(e => CI.toast(CI.errMsg(e), 'err'));
G.uiTransfer = gid => G.gt().then(() => CI.GT.open(gid)).catch(e => CI.toast(CI.errMsg(e), 'err'));
G.renderManager = el => {
  host = el;
  try{ const o = sessionStorage.getItem('g.open'); if(o){ G.open = o; sessionStorage.removeItem('g.open'); } }catch(e){}   // Kabinet qidiruvidan kelganda guruh ochiq turadi
  G.listen(draw);
  if(!Object.keys(G.teachers).length) G.loadTeachers().then(draw).catch(() => {});
  draw();
};
function draw(){
  if(!host || !document.body.contains(host)) return;
  // Qayta chizishda yozilayotgan matn yo'qolmasligi uchun maydonlar qiymatini saqlab qolamiz
  const keep = {}; host.querySelectorAll('textarea[id^="gs-"], #g-name').forEach(el => { if(el.value) keep[el.id] = el.value; });
  const focused = document.activeElement && document.activeElement.id;
  const list = G.mine(showArch).filter(([id,g]) => !q || String(g.name).toLowerCase().includes(q) ||
    Object.values(G.students[id]||{}).some(s => String(s.name).toLowerCase().includes(q)));
  host.innerHTML = `<div id="gt-in"></div>
    <div class="card"><h2>👥 ${t('g.title')}</h2>
      <div class="row"><div style="flex:3"><label>${t('g.new')}</label><input id="g-name" placeholder="${esc(t('g.namePh'))}"></div>
      <div style="flex:0 0 auto"><label>&nbsp;</label><button class="btn-brand" onclick="CI.G.uiCreate()">➕ ${t('g.create')}</button></div></div>
    </div>
    <div class="flex mb"><input id="g-q" placeholder="${esc(t('g.search'))}" value="${esc(q)}" style="max-width:320px" oninput="CI.G.uiSearch(this.value)">
      <label class="chk" style="margin:0"><input type="checkbox" ${showArch?'checked':''} onchange="CI.G.uiArch(this.checked)"> ${t('g.showArchived')}</label></div>
    ${!G.loaded ? `<p class="muted">${t('c.loading')}</p>` : G.err ? `<div class="note red">${CI.errMsg(G.err)}</div>` :
      !list.length ? `<div class="card"><div class="empty"><span class="ico">👥</span>${t('g.none')}</div></div>` :
      list.map(([gid,g]) => groupCard(gid, g)).join('')}`;
  Object.entries(keep).forEach(([id, v]) => { const el = document.getElementById(id); if(el) el.value = v; });
  { const bx = host.querySelector('#gt-in'); if(bx && G.loaded) G.gt().then(() => CI.GT.banner(bx)).catch(() => {}); }   // 🔁 menga taklif qilingan guruhlar
  if(focused && keep[focused] != null){ const el = document.getElementById(focused); if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
  const nameIn = CI.$('#g-name'); if(nameIn) nameIn.addEventListener('keydown', e => { if(e.key === 'Enter') G.uiCreate(); });
  if(G.open && G.groups[G.open]) G.listenStudents(G.open, draw);
}
function groupCard(gid, g){
  const open = G.open === gid; const st = G.students[gid];
  const n = st ? Object.keys(st).length : null;
  const members = Object.keys(g.members || {});
  return `<div class="lrow" style="display:block">
    <div class="flex" style="justify-content:space-between">
      <div class="lrow-main" style="cursor:pointer" onclick="CI.G.uiToggle('${gid}')">
        <div class="lrow-title">${open?'▾':'▸'} ${esc(g.name)} ${n!=null?CI.pill('p-gray', t('g.students',{n})):''} ${g.archived?CI.pill('p-yellow', t('g.archived')):''}
          ${g.ownerUid!==CI.me()?CI.pill('p-blue', '👤 '+esc(g.ownerName||'')):''}</div>
        ${g.note?`<div class="lrow-sub">${esc(g.note)}</div>`:''}
      </div>
      <div class="lrow-act">
        ${CI.groupSettings && !g.archived ? CI.groupSettingsBtn(gid) : ''}
        <button class="btn-ghost btn-sm" onclick="CI.G.printCodes('${gid}')">🖨 ${t('g.print')}</button>
        ${CI.menuHtml('gm-'+gid, [
          {label:'⬇ '+t('g.csv'), fn:`CI.G.exportCodes('${gid}')`},
          {label:'🔗 '+t('g.portal'), fn:`CI.G.uiPortal('${gid}')`},
          {label:'✏️ '+t('c.rename'), fn:`CI.G.uiRename('${gid}')`},
          {label:'⬆️ '+t('g.up'), fn:`CI.G.uiPromote('${gid}')`},
          {label:t('g.cert'), fn:`CI.G.uiCerts('${gid}')`},
          {label:Lz('📊 Qachondan beri keladi, davomat %','📊 С какого дня ходит, посещаемость %','📊 Since when, attendance %','📊 学习时长与出勤率'), fn:`CI.G.uiSince('${gid}')`},
          {label:'📝 '+t('g.note'), fn:`CI.G.uiNote('${gid}')`},
          g.ownerUid===CI.me()||CI.isAdmin() ? {label:'🤝 '+t('g.members'), fn:`CI.G.uiMembers('${gid}')`} : null,
          !g.archived && (g.ownerUid===CI.me()||CI.isAdmin()||(CI.granted&&CI.granted('groups_transfer'))) ? {label:Lz("🔁 Boshqa laoshiga o'tkazish",'🔁 Передать другому преподавателю','🔁 Transfer to another teacher','🔁 转给其他老师'), fn:`CI.G.uiTransfer('${gid}')`} : null,
          !g.archived && CI.isAdmin() ? {label:Lz("🧬 Boshqa guruhga qo'shib yuborish",'🧬 Объединить с другой группой','🧬 Merge into another group','🧬 合并到其他班级'), fn:`CI.G.uiMergeGroup('${gid}')`} : null,
          {label:(g.archived?'📤 '+t('g.unarchive'):'📦 '+t('g.archive')), fn:`CI.G.setField('${gid}','archived',${g.archived?'null':'true'})`},
          g.ownerUid===CI.me()||CI.isAdmin() ? {label:'🗑 '+t('c.delete'), fn:`CI.G.uiDelete('${gid}')`, danger:true} : null
        ])}
      </div>
    </div>
    ${open ? `<div class="mt">
      ${members.length?`<p class="muted">🤝 ${t('g.members')}: ${members.map(u => esc((G.teachers[u]||{}).name || u)).join(', ')}</p>`:''}
      ${!st ? `<p class="muted">${t('c.loading')}</p>` : !n ? `<p class="muted">${t('g.noStudents')}</p>` :
        `<div class="tbl"><table><tr><th>#</th><th>${t('g.student')}</th><th>${t('g.code')}</th><th></th></tr>
        ${G.sortedStudents(gid, true).map(([sid,s],i) => `<tr${s.frozen ? ' style="opacity:.55"' : ''}><td class="muted">${i+1}</td><td>${s.frozen ? `🧊 ` : ''}${CI.isAdmin()&&CI.studentCard?`<button type="button" class="btn-ghost btn-xs" title="${esc(CI.cardTitle())}" onclick="CI.studentCard(${CI.jsq(gid)},${CI.jsq(sid)})">👤 ${esc(s.name)}</button>`:esc(s.name)}${s.frozen ? ` <button class="btn-ghost btn-xs" onclick="CI.G.freezeStudent('${gid}','${sid}',false).then(()=>CI.toast('♻️','ok'))">♻️ ${esc(t('g.unfreeze'))}</button>` : ''}${s.bday ? ` <span class="muted" style="font-size:12px;white-space:nowrap" title="${esc(t('g.bday'))}">${G.isBdayToday(s.bday) ? '🎉' : '🎂'} ${esc(s.bday.slice(3) + '.' + s.bday.slice(0, 2))}</span>` : ''}</td><td><b class="code" style="font-size:14px">${esc(s.code)}</b></td>
          <td class="nowrap" style="text-align:right">
            <button class="btn-ghost btn-xs" title="${esc(t('g.renameStudent'))}" onclick="CI.G.uiRenameSt('${gid}','${sid}')">✏️</button>
            <button class="btn-ghost btn-xs" title="${esc(t('g.newCode'))}" onclick="CI.G.uiNewCode('${gid}','${sid}')">🔁</button>
            <button class="btn-ghost btn-xs" title="${esc(t('g.bday'))}" onclick="CI.G.uiBday('${gid}','${sid}')">🎂</button>
            <button class="btn-ghost btn-xs" title="${esc(t('g.move'))}" onclick="CI.G.uiMoveSt('${gid}','${sid}')">↪️</button>
            <button class="btn-ghost btn-xs" title="${esc(t('g.merge'))}" onclick="CI.G.uiMerge('${gid}','${sid}')">🔗</button>
            <button class="btn-ghost btn-xs" title="${esc(t('c.delete'))}" onclick="CI.G.uiRemoveSt('${gid}','${sid}')">🗑</button></td></tr>`).join('')}
        </table></div>`}
      <label>${t('g.addStudents')} <span class="muted" style="font-weight:400">— ${t('g.addHint')}</span></label>
      <textarea id="gs-${gid}" rows="3" placeholder="Aziza Karimova&#10;Wang Fang&#10;Bobur Aliyev"></textarea>
      <button class="btn-p btn-sm mt" onclick="CI.G.uiAdd('${gid}')">➕ ${t('g.addBtn')}</button>
    </div>` : ''}
  </div>`;
}
G.uiSearch = v => { q = v.trim().toLowerCase(); draw(); const i = CI.$('#g-q'); if(i){ i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  if(q) G.mine(showArch).forEach(([id]) => { if(!G.students[id]) G.listenStudents(id, draw); }); };
G.uiArch = v => { showArch = v; draw(); };
G.uiToggle = gid => { G.open = G.open === gid ? null : gid; draw(); };
G.uiCreate = () => { const v = CI.$('#g-name').value; G.create(v).then(gid => { G.open = gid; const i = CI.$('#g-name'); if(i) i.value = ''; draw(); CI.toast(t('c.saved'), 'ok'); }, e => CI.toast(e.message, 'err')); };
G.uiAdd = gid => { const v = CI.$('#gs-'+gid).value.split('\n');
  G.addStudents(gid, v).then(n => { const ta = CI.$('#gs-'+gid); if(ta) ta.value = ''; CI.toast(t('g.added',{n}), 'ok'); }, e => CI.toast(CI.errMsg(e), 'err')); };
G.uiRename = async gid => { const v = await CI.prompt(t('c.rename'), G.groups[gid].name); if(v && v.trim().length >= 2) G.setField(gid, 'name', v.trim()); };
G.uiNote = async gid => { const v = await CI.prompt(t('g.note'), G.groups[gid].note || ''); if(v != null) G.setField(gid, 'note', v.trim()); };
G.uiRenameSt = async (gid, sid) => { const v = await CI.prompt(t('g.renameStudent'), G.students[gid][sid].name); if(v) G.renameStudent(gid, sid, v).catch(e => CI.toast(CI.errMsg(e),'err')); };
G.uiNewCode = async (gid, sid) => { const s = G.students[gid][sid];
  if(await CI.confirm(t('g.newCodeQ', {name: esc(s.name), code: s.code}))) G.newCode(gid, sid).then(c => CI.toast(s.name + ': ' + c, 'ok'), e => CI.toast(CI.errMsg(e),'err')); };
G.uiRemoveSt = async (gid, sid) => { const s = G.students[gid][sid];
  if(await CI.confirm(t('g.removeQ', {name: esc(s.name)}), {danger:true})) G.removeStudent(gid, sid).catch(e => CI.toast(CI.errMsg(e),'err')); };
/* Tug'ilgan kun ('MM-DD', yilsiz). Firebase'ga yoziladi va HSK Xotira serveriga darhol yuboriladi (tabrik u yerdan ketadi). */
G.isBdayToday = b => { const d = new Date(); return b === String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
G.setBday = async (gid, sid, bday) => {
  await CI.db.ref('groupStudents/' + gid + '/' + sid + '/bday').set(bday || null);
  try{
    if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js');
    await CI.sbRpc('t_set_bday', { p_zsid: sid, p_bday: bday || null });
  }catch(e){ console.warn('bday sync', e.message); }   // keyingi sinxronda baribir yetib boradi
};
G.uiBday = (gid, sid) => { const s = G.students[gid][sid]; const cur = s.bday || '';
  const months = Array.from({length: 12}, (_, i) => { try{ return new Date(2000, i, 1).toLocaleString(CI.lang === 'uz' ? 'uz-UZ' : CI.lang, { month: 'long' }); }catch(e){ return String(i + 1); } });
  CI.modal({ title: '🎂 ' + t('g.bday') + ' — ' + esc(s.name), html: `<div class="row">
      <div style="flex:0 0 110px"><label>${t('g.bdayDay')}</label><select id="g-bd">${Array.from({length: 31}, (_, i) => `<option ${+cur.slice(3) === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></div>
      <div><label>${t('g.bdayMonth')}</label><select id="g-bm">${months.map((m, i) => `<option value="${i + 1}" ${+cur.slice(0, 2) === i + 1 ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div></div>
    <p class="muted mt" style="font-size:13px">${t('g.bdayHint')}</p>`,
    actions: [cur ? { label: t('g.bdayClear'), cls: 'btn-ghost', fn: () => { G.setBday(gid, sid, null).catch(e => CI.toast(CI.errMsg(e), 'err')); } } : { label: t('c.cancel'), cls: 'btn-ghost' },
      { label: '💾 ' + t('c.save'), cls: 'btn-brand', fn: () => {
        const d = +CI.$('#g-bd').value, m = +CI.$('#g-bm').value;
        if(d > new Date(2000, m, 0).getDate()) { CI.toast('✗ ' + d + '/' + m, 'err'); return false; }
        const v = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        G.setBday(gid, sid, v).then(() => CI.toast(t('c.saved'), 'ok'), e => CI.toast(CI.errMsg(e), 'err')); } }] });
};

/* ⬆️ Guruhni keyingi HSK darajaga o'tkazish: gid, kodlar, natijalar o'zgarmaydi; nom yangilanadi, HSK Xotira'da yangi daraja ochiladi */
G.levelOf = name => { const m = String(name || '').match(/hsk\s*-?\s*([1-6])/i); return m ? +m[1] : 1; };
G.renameLevel = (name, to) => /hsk\s*-?\s*[1-6]/i.test(name) ? String(name).replace(/(hsk\s*-?\s*)[1-6]/i, (x, p) => p + to) : 'HSK ' + to + ' · ' + name;
G.uiPromote = gid => {
  const g = G.groups[gid]; if(!g) return;
  const from = G.levelOf(g.name); if(from >= 6) return CI.toast(t('g.upMax'), 'err');
  const m = CI.modal({ title: t('g.upT', { name: esc(g.name) }), html: `
    <div class="row"><div style="flex:0 0 130px"><label>${t('g.upFrom')}</label><input value="HSK ${from}" disabled></div>
      <div style="flex:0 0 130px"><label>${t('g.upTo')}</label><select id="g-ut">${[1,2,3,4,5,6].filter(x => x > from).map(x => `<option value="${x}">HSK ${x}</option>`).join('')}</select></div></div>
    <label class="mt">${t('g.upName')}</label><input id="g-un" maxlength="60" value="${esc(G.renameLevel(g.name, from + 1))}">
    <label class="chk mt"><input type="checkbox" id="g-uc"> ${t('g.upClose')}</label>
    <label class="chk"><input type="checkbox" id="g-ucert" checked> 🎓 ${t('g.upCert')}</label>
    <div class="note mt" style="font-size:13px" id="g-uh">${t('g.upHint', { to: from + 1 })}</div>`,
    actions: [{ label: t('c.cancel'), cls: 'btn-ghost' }, { label: t('g.upBtn'), cls: 'btn-brand', keep: true, fn: (close, bg) => { run(close); return false; } }] });
  const el = m.el, $ = x => CI.$(x, el);
  $('#g-ut').onchange = () => { const to = +$('#g-ut').value; $('#g-un').value = G.renameLevel(g.name, to); $('#g-uh').textContent = t('g.upHint', { to }); };
  let busy = false;
  async function run(close){
    if(busy) return; busy = true;
    const to = +$('#g-ut').value, name = $('#g-un').value.trim() || g.name;
    try{
      if(name !== g.name) await G.setField(gid, 'name', name);
      let sx = null, sErr = null;
      try{ if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); sx = await CI.sbRpc('t_group_promote', { p_zgid: gid, p_to: to, p_name: name }); }catch(e){ sErr = e.message; }
      let closed = 0;
      if($('#g-uc').checked){
        const tests = (await CI.db.ref('tests').orderByChild('groupId').equalTo(gid).once('value').catch(() => CI.db.ref('tests').once('value'))).val() || {};
        for(const [tid, x] of Object.entries(tests)){ if(x && x.groupId === gid && x.status === 'open'){ try{ await CI.db.ref('tests/' + tid).update({ status: 'closed', updatedAt: Date.now() }); closed++; }catch(e){} } }
      }
      CI.log('group.levelUp', { targetName: name, groupId: gid, note: 'HSK ' + from + ' → HSK ' + to + (closed ? ' · closed ' + closed : '') });
      const wantCert = $('#g-ucert') && $('#g-ucert').checked;
      close();
      if(wantCert) setTimeout(() => G.uiCerts(gid, from), 300);
      if(sErr) CI.toast(t('g.upSbErr', { e: sErr }), 'err');
      else CI.toast(t('g.upDone', { name, from, to, n: sx ? sx.students : Object.keys(G.students[gid] || {}).length }), 'ok');
    }catch(e){ busy = false; CI.toast(CI.errMsg(e), 'err'); }
  }
};
/* 🎓 Daraja tugatish sertifikati: davomat va testlar o'rtachasi hisoblanadi, laoshi/admin ro'yxatni tasdiqlaydi,
   Supabase (t_level_cert_issue) yozuv yaratadi, sertifikat/daraja.html?id=… — QR bilan tekshiriladi, imzo joyi bo'sh */
G.certStats = async gid => {
  await G.loadStudents(gid);
  const [att, tests] = await Promise.all([
    CI.db.ref('attendance/' + gid).once('value').then(x => x.val() || {}).catch(() => ({})),
    CI.db.ref('tests').orderByChild('groupId').equalTo(gid).once('value').then(x => x.val() || {}).catch(() => ({}))]);
  const keys = Object.keys(att).filter(k => att[k] && att[k].rec);
  const res = {};
  await Promise.all(Object.keys(tests).filter(tid => tests[tid] && tests[tid].groupId === gid).map(tid =>
    CI.db.ref('results/' + tid).once('value').then(x => { res[tid] = x.val() || {}; }).catch(() => {})));
  const pct = r => r == null ? null : r.percent != null ? Math.round(+r.percent) : r.maxScore ? Math.round(r.score / r.maxScore * 100) : null;
  return G.sortedStudents(gid).map(([sid, st]) => {
    let pr = 0, mk = 0;
    keys.forEach(k => { const r = att[k].rec[sid]; if(!r) return; if(r.st === 'p' || r.st === 'l'){ pr++; mk++; } else if(r.st === 'a') mk++; });
    const best = {};
    for(const [tid, rs] of Object.entries(res)) for(const [k, r] of Object.entries(rs)){ if(k.replace(/-\d+$/, '') !== sid) continue; const p = pct(r); if(p != null) best[tid] = Math.max(best[tid] ?? 0, p); }
    const tv = Object.values(best);
    return { sid, name: st.name || '', att: mk ? Math.round(pr / mk * 100) : null, test: tv.length ? Math.round(tv.reduce((a, b) => a + b, 0) / tv.length) : null, n: tv.length };
  });
};
G.uiCerts = async (gid, level) => {
  const g = G.groups[gid]; if(!g) return;
  let lv = level || Math.max(1, G.levelOf(g.name) - 0);
  const sb = async (fn, a) => { if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); return CI.sbRpc(fn, a); };
  // Yaratish, tahrirlash, bekor qilish — admin yoki «🛡 Sertifikatlar» huquqi berilgan xodim (server ham tekshiradi)
  const can = await sb('t_level_cert_can', {}).catch(() => false) === true;
  const m = CI.modal({ title: t('g.certT', { name: esc(g.name), lv }), wide: true, sticky: true, html: `<div id="gc"><p class="muted">${t('g.certLoad')}</p></div>`,
    actions: can ? [{ label: t('c.close'), cls: 'btn-ghost' }, { label: t('g.certMake'), cls: 'btn-brand', keep: true, fn: () => { make(); return false; } }] : [{ label: t('c.close'), cls: 'btn-ghost' }] });
  const el = m.el, box = () => CI.$('#gc', el);
  let rows = [], issued = {};
  const link = id => CI.root + 'sertifikat/daraja.html?id=' + id;
  const num = v => { v = String(v ?? '').trim(); return v === '' ? null : Math.max(0, Math.min(100, Math.round(+v) || 0)); };
  const draw = () => {
    box().innerHTML = `<div class="row"><div style="flex:0 0 160px"><label style="margin-top:0">${t('g.certLv')}</label>
      <select id="gc-lv">${[1,2,3,4,5,6].map(x => `<option value="${x}" ${x === lv ? 'selected' : ''}>HSK ${x}</option>`).join('')}</select></div></div>
      <div class="note mt" style="font-size:13px">${can ? t('g.certHint') : t('g.certRO')}</div>
      <table class="tbl mt" style="width:100%"><thead><tr>${can ? `<th style="width:34px"><input type="checkbox" id="gc-all" checked></th>` : ''}<th>${t('c.name') || 'Ism'}</th><th>${t('g.certAtt')}</th><th>${t('g.certTest')}</th>${can ? `<th>${t('g.certDate')}</th>` : ''}<th></th></tr></thead><tbody>
      ${rows.map((r, i) => { const c = issued[r.sid]; const v = c || r; if(!can && !c) return '';
        const cell = (k, w) => can ? `<input class="gc-${k}" data-i="${i}" value="${v[k] == null ? '' : v[k]}" inputmode="numeric" maxlength="3" style="width:${w}px">%` : (v[k] == null ? '—' : v[k] + '%');
        return `<tr>${can ? `<td><input type="checkbox" class="gc-cb" data-i="${i}" ${r.on ? 'checked' : ''} ${c ? 'disabled title="✓"' : ''}></td>` : ''}
        <td>${can ? `<input class="gc-nm" data-i="${i}" value="${esc(v.name)}" maxlength="80" style="min-width:160px">` : esc(v.name)}${c && c.edited ? ' <span class="muted" style="font-size:11px" title="' + esc(t('g.certEdited')) + '">✏️</span>' : ''}</td>
        <td>${cell('att', 52)}</td><td>${cell('test', 52)}${c ? '' : ` <span class="muted" style="font-size:12px">(${r.n})</span>`}</td>
        ${can ? `<td>${c ? `<input type="date" class="gc-dt" data-i="${i}" value="${esc(c.issued_at || '')}" style="width:140px">` : '<span class="muted">—</span>'}</td>` : ''}
        <td style="white-space:nowrap">${c ? `<a class="btn-ghost btn-xs" href="${esc(link(c.id))}" target="_blank" rel="noopener">${t('g.certOpen')}</a>${can ? ` <button class="btn-ghost btn-xs" data-sv="${i}">💾 ${t('g.certSave')}</button> <button class="btn-ghost btn-xs" data-rv="${esc(c.id)}">${t('g.certRevoke')}</button>` : ''}` : ''}</td></tr>`; }).join('')}</tbody></table>
      ${!can && !Object.keys(issued).length ? `<p class="muted mt">${t('g.certNoneYet')}</p>` : ''}
      ${Object.keys(issued).length ? `<p class="mt"><a class="btn-brand btn-sm" target="_blank" rel="noopener" href="${esc(CI.root + 'sertifikat/daraja.html?ids=' + Object.values(issued).map(c => c.id).join(','))}">${t('g.certAll')}</a></p>` : ''}`;
    CI.$('#gc-lv', el).onchange = e => { lv = +e.target.value; m.el.querySelector('h2, .m-title') && (m.el.querySelector('h2, .m-title').innerHTML = t('g.certT', { name: esc(g.name), lv })); loadIssued().then(draw); };
    if(!can) return;
    CI.$('#gc-all', el).onchange = e => { rows.forEach(r => { r.on = e.target.checked; }); draw(); };
    el.querySelectorAll('.gc-cb').forEach(x => x.onchange = () => { rows[+x.dataset.i].on = x.checked; });
    const tgt = i => issued[rows[i].sid] || rows[i];
    el.querySelectorAll('.gc-nm').forEach(x => x.oninput = () => { tgt(+x.dataset.i).name = x.value; });
    el.querySelectorAll('.gc-att').forEach(x => x.oninput = () => { tgt(+x.dataset.i).att = num(x.value); });
    el.querySelectorAll('.gc-test').forEach(x => x.oninput = () => { tgt(+x.dataset.i).test = num(x.value); });
    el.querySelectorAll('.gc-dt').forEach(x => x.oninput = () => { tgt(+x.dataset.i).issued_at = x.value; });
    el.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => {
      const c = issued[rows[+b.dataset.sv].sid]; if(!c) return;
      if(!String(c.name || '').trim()) return CI.toast(t('g.certNone'), 'warn');
      try{ await sb('t_level_cert_edit', { p_id: c.id, p_name: c.name.trim(), p_att: c.att, p_test: c.test, p_date: c.issued_at || null });
        CI.log('group.certEdit', { targetName: c.name, groupId: gid, note: 'HSK ' + lv });
        CI.toast(t('g.certSaved'), 'ok'); await loadIssued(); draw(); }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
    });
    el.querySelectorAll('[data-rv]').forEach(b => b.onclick = async () => {
      if(!await CI.confirm(t('g.certRevQ'), { danger: true })) return;
      try{ await sb('t_level_cert_revoke', { p_id: b.dataset.rv }); CI.log('group.certRevoke', { groupId: gid, note: 'HSK ' + lv }); await loadIssued(); draw(); }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
    });
  };
  const loadIssued = async () => { issued = {}; try{ (await sb('t_level_cert_list', { p_zgid: gid, p_level: lv }) || []).forEach(c => { issued[c.sid || c.name] = c; }); }catch(e){ CI.toast(CI.errMsg(e), 'err'); } };
  async function make(){
    const items = rows.filter(r => r.on && !issued[r.sid] && r.name.trim()).map(r => ({ sid: r.sid, name: r.name.trim(), att: r.att, test: r.test }));
    if(!items.length) return CI.toast(t('g.certNone'), 'warn');
    try{
      const out = await sb('t_level_cert_issue', { p_zgid: gid, p_level: lv, p_items: items });
      CI.log('group.certs', { targetName: g.name, groupId: gid, note: 'HSK ' + lv + ' · ' + (out || []).length });
      CI.toast(t('g.certDone', { n: (out || []).length }), 'ok'); await loadIssued(); draw();
    }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
  }
  try{ rows = (await G.certStats(gid)).map(r => ({ ...r, on: r.att == null || r.att >= 50 })); await loadIssued();
    // ro'yxatda yo'q (o'chirilgan) o'quvchi sertifikati ham ko'rinsin
    Object.entries(issued).forEach(([k, c]) => { if(!rows.some(r => r.sid === k)) rows.push({ sid: k, name: c.name, att: c.att, test: c.test, n: 0, on: false }); });
    draw(); }
  catch(e){ box().innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
};

/* 📊 Kim qachondan beri keladi va davomati necha foiz. Sana: laoshi yozgan `since`, bo'lmasa tizimga qo'shilgan kun va birinchi kelgan darsning ertarog'i.
   Boshqa guruhdan o'tgan bo'lsa, o'sha guruhdagi davomati ham qo'shiladi. Foiz jurnaldagidek: (keldi + kechikdi) / (keldi + kechikdi + kelmadi), sababli hisobga kirmaydi. */
G.sinceStats = async (gid, only) => {
  await G.loadStudents(gid);
  const list = G.sortedStudents(gid, !!only).filter(([id]) => !only || id === only), ids = [...new Set([gid, ...list.map(([, s]) => s.movedFrom).filter(Boolean)])], att = {};
  await Promise.all(ids.map(async g => { const r = CI.db.ref('attendance/' + g).once('value').then(x => x.val() || {}); att[g] = g === gid ? await r : await r.catch(() => ({})); }));
  return list.map(([sid, s]) => {
    const seen = new Set();   // birlashtirilgan guruhda bir kunlik davomat ikki jurnalda turishi mumkin — bir marta sanaladi
    let came = 0, all = 0, last = '', first = s.addedAt ? CI.dayKey(new Date(s.addedAt)) : '';
    for(const g of new Set([gid, s.movedFrom].filter(Boolean))) for(const [k, v] of Object.entries(att[g] || {})){
      const st = v && v.rec && v.rec[sid] && v.rec[sid].st; if(!st || seen.has(k)) continue; seen.add(k); if(st === 'e') continue;
      all++; if(st === 'p' || st === 'l'){ came++; const d = k.slice(0, 10); if(!first || d < first) first = d; if(d > last) last = d; }
    }
    return { sid, name: s.name || '', frozen: !!s.frozen, manual: !!s.since, since: s.since || first, last, came, all, pct: all ? Math.round(came * 100 / all) : null };
  });
};
G.howLong = (from, to) => {
  const a = String(from).split('-').map(Number), b = String(to || CI.dayKey()).split('-').map(Number);
  let m = (b[0] - a[0]) * 12 + b[1] - a[1]; if(b[2] < a[2]) m--;
  if(m < 1){ const d = Math.max(0, Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5)); return Lz(d + ' kun', d + ' дн.', d + (d === 1 ? ' day' : ' days'), d + ' 天'); }
  const y = Math.floor(m / 12), r = m % 12;
  return [y ? Lz(y + ' yil', y + ' г.', y + (y === 1 ? ' year' : ' years'), y + ' 年') : '', r ? Lz(r + ' oy', r + ' мес.', r + (r === 1 ? ' month' : ' months'), r + ' 个月') : ''].filter(Boolean).join(' ');
};
G.uiSince = async gid => {
  const g = G.groups[gid]; if(!g) return;
  const m = CI.modal({ title: '📊 ' + esc(g.name), wide: true, html: `<p class="muted">${t('c.loading')}</p>` }), box = m.el.querySelector('.m-body'), dm = v => v.split('-').reverse().join('.');
  let edit = '';
  const draw = async () => {
    let L; try{ L = await G.sinceStats(gid); }catch(x){ box.innerHTML = `<div class="note red">${esc(CI.errMsg(x))}</div>`; return; }
    if(!L.length){ box.innerHTML = `<p class="muted">${t('g.noStudents')}</p>`; return; }
    box.innerHTML = `<div class="tbl"><table><tr><th>${t('g.student')}</th><th>${Lz('Davomat', 'Посещ.', 'Attendance', '出勤率')}</th><th>${Lz('Qachondan beri', 'С какого дня', 'Since', '开始日期')}</th></tr>
      ${L.map((r, i) => `<tr style="${r.frozen ? 'opacity:.55' : ''}"><td><span class="muted">${i + 1}.</span> ${r.frozen ? '🧊 ' : ''}${esc(r.name)}</td>
        <td class="nowrap">${r.pct == null ? '—' : `<b style="color:${r.pct >= 80 ? 'var(--ok,#0b7a4b)' : r.pct >= 60 ? '#a86a00' : '#c0392b'}">${r.pct}%</b> <div class="muted small">${r.came}/${r.all}</div>`}</td>
        <td class="nowrap">${edit === r.sid ? `<input type="date" id="gs-d" value="${esc(r.since)}" max="${CI.dayKey()}" style="width:112px;padding:6px 4px;font-size:13px"><br><button class="btn-p btn-xs" style="margin-top:6px" data-ok="${esc(r.sid)}">✓</button> <button class="btn-ghost btn-xs" data-no>✕</button>` : `${r.since ? `<span style="display:inline-block;vertical-align:middle">${esc(dm(r.since))}<br><span class="muted small">${G.howLong(r.since)}</span></span>` : '—'} <button class="btn-ghost btn-xs" data-ed="${esc(r.sid)}" title="${Lz("Sanani to'g'rilash", 'Исправить дату', 'Correct the date', '修改日期')}" aria-label="${Lz("Sanani to'g'rilash", 'Исправить дату', 'Correct the date', '修改日期')}">✏️</button>`}</td></tr>`).join('')}</table></div>
      <p class="muted small mt">${Lz("Sana avtomatik qo'yiladi. Oldinroq boshlagan bo'lsa, ✏️ bilan to'g'rilang. Davomat: kelgan darslar / belgilangan darslar, sababli kunlar hisobga kirmaydi.", 'Дата ставится автоматически. Если ученик начал раньше, исправьте её через ✏️. Посещаемость: посещённые / отмеченные уроки, уважительные пропуски не считаются.', 'The date is set automatically. If the student started earlier, correct it with ✏️. Attendance: lessons attended / lessons marked; excused days are not counted.', '日期自动填写，如更早入学请点 ✏️ 修改。出勤率：出席课次 / 已登记课次，请假不计入。')}</p>`;
    box.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => { edit = b.dataset.ed; draw(); });
    const no = box.querySelector('[data-no]'); if(no) no.onclick = () => { edit = ''; draw(); };
    const ok = box.querySelector('[data-ok]'); if(ok) ok.onclick = async () => {
      const v = box.querySelector('#gs-d').value; if(v && (v > CI.dayKey() || v < '2005-01-01')) return CI.toast(Lz("Sana noto'g'ri", 'Неверная дата', 'Wrong date', '日期不正确'), 'warn');
      ok.disabled = true;
      try{ await CI.db.ref('groupStudents/' + gid + '/' + ok.dataset.ok + '/since').set(v || null); edit = ''; CI.toast(t('c.saved'), 'ok'); draw(); }catch(x){ ok.disabled = false; CI.toast(CI.errMsg(x), 'err'); }
    };
  };
  draw();
};

/* Bir o'quvchining ikki yozuvini birlashtirish (keep qoladi, drop o'chadi). Natijalar results/{tid}/{sid}-n — qayta nomlanadi;
   sessions (urinish tarixi) Firebase qoidalari sababli ko'chmaydi — o'qituvchi hisobotlari natijalardan hisoblanadi. */
G.mergeStudents = async (gid, keep, drop, onStep, cache) => {   // cache: ko'p juft ketma-ket birlashganda natijalar bir marta o'qiladi
  const S = G.students[gid] || {}; if(!S[keep] || !S[drop] || keep === drop) throw new Error('?');
  let nRes = 0, nAtt = 0;
  const C = cache || {}, tests = C.tests || (C.tests = (await CI.db.ref('tests').once('value')).val() || {}); C.res = C.res || {};
  const tids = Object.keys(tests);
  for(let i = 0; i < tids.length; i++){
    const tid = tids[i]; onStep && onStep(i + 1, tids.length);
    let res; if(tid in C.res) res = C.res[tid]; else { try{ res = C.res[tid] = (await CI.db.ref('results/' + tid).once('value')).val(); }catch(e){ C.res[tid] = null; continue; } }
    if(!res) continue;
    const dk = Object.keys(res).filter(k => k.replace(/-\d+$/, '') === drop); if(!dk.length) continue;
    let n = Math.max(0, ...Object.keys(res).filter(k => k.replace(/-\d+$/, '') === keep).map(k => +(k.match(/-(\d+)$/) || [0, 0])[1]));
    const up = {};
    dk.sort().forEach(k => { n++; const v = Object.assign({}, res[k]); if('studentId' in v) v.studentId = keep; up[keep + '-' + n] = v; up[k] = null; nRes++; });
    try{ await CI.db.ref('results/' + tid).update(up); for(const [k, v] of Object.entries(up)){ if(v == null) delete res[k]; else res[k] = v; } }catch(e){ console.warn('merge results', tid, e.message); nRes -= dk.length; }
  }
  try{
    const att = (await CI.db.ref('attendance/' + gid).once('value')).val() || {};
    const up = {};
    for(const [k, s] of Object.entries(att)){ const rec = (s && s.rec) || {}; if(rec[drop]){ if(!rec[keep]){ up[k + '/rec/' + keep] = rec[drop]; nAtt++; } up[k + '/rec/' + drop] = null; } }
    if(Object.keys(up).length) await CI.db.ref('attendance/' + gid).update(up);
  }catch(e){ console.warn('merge att', e.message); }
  if(CI.isAdmin()){ try{
    const pay = (await CI.db.ref('payments').once('value')).val() || {}; const up = {};
    for(const [m, gs] of Object.entries(pay)){ const p = (gs || {})[gid] || {}; if(p[drop]){ if(!p[keep]) up[m + '/' + gid + '/' + keep] = p[drop]; up[m + '/' + gid + '/' + drop] = null; } }
    if(Object.keys(up).length) await CI.db.ref('payments').update(up);
  }catch(e){ console.warn('merge pay', e.message); } }
  let sx = null;
  try{ if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); sx = await CI.sbRpc('t_merge_students', { p_keep_zsid: keep, p_drop_zsid: drop }); }catch(e){ console.warn('merge sb', e.message); sx = { error: e.message }; }
  if(S[drop].since && (!S[keep].since || S[drop].since < S[keep].since)) await CI.db.ref('groupStudents/' + gid + '/' + keep + '/since').set(S[drop].since).catch(() => {});
  if(!S[keep].bday && S[drop].bday) await CI.db.ref('groupStudents/' + gid + '/' + keep + '/bday').set(S[drop].bday).catch(() => {});
  await G.removeStudent(gid, drop);
  CI.log('group.studentMerge', { targetName: S[keep].name, groupId: gid, note: drop + ' → ' + keep });
  return { nRes, nAtt, sx };
};
G.uiMerge = (gid, sid) => {
  const S = G.students[gid] || {}, me0 = S[sid];
  const norm = x => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const others = G.sortedStudents(gid).filter(([id]) => id !== sid);
  if(!others.length) return CI.toast(t('g.mergeNone'), 'err');
  const pre = (others.find(([, s]) => norm(s.name) === norm(me0.name)) || others[0])[0];
  const m = CI.modal({ title: t('g.mergeT', { name: esc(me0.name) }), html: `
    <label>${t('g.mergeWith')}</label><select id="g-mo">${others.map(([id, s]) => `<option value="${id}" ${id === pre ? 'selected' : ''}>${esc(s.name)} · ${esc(s.code)}</option>`).join('')}</select>
    <label class="mt">${t('g.mergeKeep')}</label><div id="g-mk" class="mt"></div>
    <div class="note mt" style="font-size:13px">${t('g.mergeHint')}</div><div id="g-mp" class="muted mt" style="font-size:13px"></div>`,
    actions: [{ label: t('c.cancel'), cls: 'btn-ghost' }, { label: t('g.mergeBtn'), cls: 'btn-red', keep: true, fn: (close, bg) => { run(close, bg); return false; } }] });
  const el = m.el;
  const drawKeep = () => { const o = CI.$('#g-mo', el).value;
    CI.$('#g-mk', el).innerHTML = [[sid, me0], [o, S[o]]].map(([id, s], i) => `<label class="chk" style="margin:4px 0"><input type="radio" name="g-keep" value="${id}" ${i === 0 ? 'checked' : ''}> <b class="code">${esc(s.code)}</b> — ${esc(s.name)}</label>`).join(''); };
  drawKeep(); CI.$('#g-mo', el).onchange = drawKeep;
  async function run(close, bg){
    const o = CI.$('#g-mo', el).value, keep = (el.querySelector('input[name="g-keep"]:checked') || {}).value || sid, drop = keep === sid ? o : sid;
    if(!(await CI.confirm(t('g.mergeHint'), { danger: true }))) return;
    bg.querySelectorAll('.m-act button').forEach(b => b.disabled = true);
    try{
      const r = await G.mergeStudents(gid, keep, drop, (i, n) => { const p = CI.$('#g-mp', el); if(p) p.textContent = t('g.merging') + ' ' + i + '/' + n; });
      close();
      const x = r.sx && !r.sx.error ? (r.sx.note === 'drop_not_synced' ? '—' : '✓ ' + (r.sx.moved || 0)) : '⚠️ ' + ((r.sx && r.sx.error) || '');
      CI.toast(t('g.merged', { r: r.nRes, a: r.nAtt, x }), 'ok');
    }catch(e){ bg.querySelectorAll('.m-act button').forEach(b => b.disabled = false); CI.toast(CI.errMsg(e), 'err'); }
  }
};
G.uiMoveSt = (gid, sid) => { const s = G.students[gid][sid];
  const others = Object.entries(G.groups).filter(([id, g]) => id !== gid && !g.archived && G.canManage(g)).sort((a,b) => String(a[1].name).localeCompare(String(b[1].name), undefined, {numeric:true}));
  if(!others.length) return CI.toast(t('g.noOther'), 'err');
  CI.modal({ title: '↪️ ' + t('g.move'), html: `<p>${t('g.moveTo', {name: '<b>' + esc(s.name) + '</b>'})}</p>
    <select id="g-mv">${others.map(([id, g]) => `<option value="${id}">${esc(g.name)}</option>`).join('')}</select><p class="muted mt" style="font-size:13px">${t('g.moveHint')}</p>`,
    actions: [{ label: t('c.cancel'), cls: 'btn-ghost' }, { label: '↪️ ' + t('g.move'), cls: 'btn-brand', fn: () => { const to = CI.$('#g-mv').value;
      G.moveStudent(gid, sid, to).then(code => CI.toast(t('g.moved', {name: s.name, group: G.groups[to].name}) + (code !== s.code ? ' · ' + t('g.code') + ': ' + code : ''), 'ok'), e => CI.toast(CI.errMsg(e), 'err')); } }] });
};
G.uiDelete = async gid => { if(await CI.confirm(t('g.deleteQ', {name: esc(G.groups[gid].name)}), {danger:true})) G.remove(gid).catch(e => CI.toast(CI.errMsg(e),'err')); };
G.uiPortal = gid => { const link = G.portalLink(gid);
  CI.modal({ title: '🔗 ' + t('g.portal') + ' — ' + esc(G.groups[gid].name), html: `<p class="muted">${t('g.portalHint')}</p>
    <div class="center mt"><div class="qrbox" style="width:240px">${CI.qrSvg(link)}</div></div>
    <div class="linkbox mt"><input readonly value="${esc(link)}"><button class="btn-ghost btn-sm" onclick="CI.copy(${CI.jsq(link)}, this)">${t('c.copy')}</button></div>` });
};
G.uiMembers = async gid => {
  await G.loadTeachers().catch(() => {});
  const g = G.groups[gid], mem = g.members || {};
  const others = Object.entries(G.teachers).filter(([u,x]) => u !== g.ownerUid && x.active !== false);
  CI.modal({ title: '🤝 ' + t('g.members'), html: `<p class="muted">${t('g.membersHint')}</p>
    ${others.map(([u,x]) => `<label class="chk"><input type="checkbox" class="gm-cb" value="${u}" ${mem[u]?'checked':''}> ${esc(x.name)} <span class="muted">${esc(x.email||'')}</span></label>`).join('') || `<p class="muted">${t('c.none')}</p>`}`,
    actions: [{label:t('c.cancel'), cls:'btn-ghost'}, {label:t('c.save'), fn: () => {
      const m = {}; CI.$$('.gm-cb').forEach(c => { if(c.checked) m[c.value] = true; });
      G.setField(gid, 'members', Object.keys(m).length ? m : null).then(() => CI.toast(t('c.saved'),'ok'), e => CI.toast(CI.errMsg(e),'err'));
    }}] });
};
/* Guruh tanlash <select> */
G.selectHtml = (id, cur, opts) => {
  opts = opts || {};
  const list = G.mine(false);
  return `<select id="${id}" ${opts.onchange?`onchange="${opts.onchange}"`:''}>
    <option value="">${opts.empty || '— ' + t('g.pick') + ' —'}</option>
    ${list.map(([gid,g]) => `<option value="${gid}" ${gid===cur?'selected':''}>${esc(g.name)}${g.ownerUid!==CI.me()?' · '+esc(g.ownerName||''):''}</option>`).join('')}</select>`;
};
document.addEventListener('ci:lang', () => draw());
})();
