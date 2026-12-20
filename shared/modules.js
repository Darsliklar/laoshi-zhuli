/* ============================================================================
   Portal bo'limlari ro'yxati. YANGI BO'LIM QO'SHISH:
     1) papka yarating (masalan  kutubxona/index.html);
     2) shu ro'yxatga bitta obyekt qo'shing;
     3) pastdagi CI.add(...) ga nom va izohni 4 tilda yozing.
   ============================================================================ */
window.CI_MODULES = [
  { id:'laoshi',  path:'laoshi/',  icon:'考', color:'#BE3A2B', tags:['test','hanzi','online'] },
  { id:'davomat', path:'davomat/', icon:'✓',  color:'#00865A', tags:['qr','online'] },
  { id:'doska',   path:'doska/',   icon:'板', color:'#1f2124', tags:['offline','board'] },
  { id:'jadval',  path:'jadval/',  icon:'表', color:'#3D6B8E', tags:['offline','schedule'] },
  { id:'hsk',     path:'hsk-xotira/', icon:'记', color:'#5B4FF0', tags:['game','hanzi','offline'] },
  { id:'ppt',     path:'ppt/',     icon:'课', color:'#2F5750', tags:['hanzi','board'], teacher:true },   // faqat laoshi kirgan qurilmada
  { id:'hisobot', path:'hisobot/', icon:'报', color:'#8A5A00', tags:['test','report'] },
  { id:'daraja',  path:'daraja-test/natijalar.html', icon:'升', color:'#0E7C66', tags:['test','online'], teacher:true },
  { id:'kanal',   path:'kanal/',   icon:'孔', color:'#C8102E', tags:['tg','admin'], admin:true }   // faqat admin kirgan qurilmada ko'rinadi
];

CI.add({
uz:{
  'mod.daraja.t':"Daraja o'tish testi", 'mod.daraja.d':"HSK 1→2, 2→3, 3→4上, 4上→4下, 4下→5上 onlayn testlari: o'quvchiga havola, avtomatik tekshirish, yozma/og'zaki qismni baholash, natijalar.",
  'mod.hisobot.t':'Natijalar va hisobotlar', 'mod.hisobot.d':"Guruh bo'yicha HSK dars testlari natijalari jadvali (Excel), testni guruhga ochish, oylik hisobot (darslar, davomat, testlar, to'lovlar), kursga arizalar, promokodlar.", 'tag.report':'Hisobot', 'portal.apply':'Kursga yozilish', 'portal.applyText':"Hali o'qimaysizmi? Qisqa formani to'ldiring — biz siz bilan bog'lanamiz.",
  'mod.kanal.t':'Kanal menejeri', 'mod.kanal.d':"@samarkand_confucius_institute kanali uchun post tayyorlash, rejalashtirish va yuborish: rasm/video albomlar, shablonlar, tugmalar, Telegram ko'rinishi. Parol bilan himoyalangan, hamma narsa shifrlangan.", 'tag.tg':'Telegram', 'tag.admin':'Faqat admin',
  'mod.ppt.t':'Make Easy PPT', 'mod.ppt.d':"So'zlarni yozing — Doggy rasmi, pinyin, o'zbekcha tarjima va misollar bilan slaydlar tayyor bo'ladi. Ierogliflarning yozilish tartibi, ovoz, katta ekran va PDF. 💬 HSK 1–3 dialoglari ovoz bilan, rollarda o'qish, o'z JSON dialoglaringiz. Doskadan Alt+P (Mac: ⌥ Option+P).",
  'mod.hsk.t':'HSK Xotira', 'mod.hsk.d':"HSK 1–6 so'zlari uchun o'yinlar: xotira kartalari, talaffuz, diktant, gap tuzish, onlayn duel va sinf viktorinasi. O'qituvchi paneli va uyga vazifalar.", 'tag.game':"O'yin",
  'mod.laoshi.t':'Testlar va Hanzi', 'mod.laoshi.d':"Test va ieroglif topshiriqlari: yozish, pinyin, tarjima, diktant. Jonli natijalar, antichit sozlamalari, guruhlar va o'quvchi kodlari.",
  'mod.davomat.t':'Davomat', 'mod.davomat.d':"O'quvchi QR kodni skanerlab o'zini belgilaydi yoki laoshi qo'lda kiritadi. Guruh va sana bo'yicha hisobot, Excel.",
  'mod.doska.t':'Interaktiv doska', 'mod.doska.d':"TeachBoard Studio: dars uchun doska, PDF ustida yozish, formulalar, musiqa va effektlar, qo'l harakati bilan boshqarish.",
  'mod.jadval.t':'Dars jadvali', 'mod.jadval.d':"Avtomatik dars jadvali: o'qituvchilar, guruhlar, xonalar, almashtirishlar va imtihonlar.",
  'tag.test':'Test', 'tag.hanzi':'汉字', 'tag.online':'Onlayn', 'tag.qr':'QR', 'tag.offline':'Oflayn ishlaydi', 'tag.board':'Doska', 'tag.schedule':'Jadval',
  'portal.hello':'Xush kelibsiz!', 'portal.pick':"Kerakli bo'limni tanlang", 'portal.student':"O'quvchimisiz?",
  'portal.studentText':"Laoshi bergan havola yoki QR kod orqali kiring. Shaxsiy kodingiz bo'lsa — guruh portalini oching.",
  'portal.studentBtn':"Kod bilan kirish", 'portal.guide':"Qo'llanma"
},
ru:{
  'mod.daraja.t':'Тест перехода на уровень', 'mod.daraja.d':'Онлайн-тесты HSK 1→2, 2→3, 3→4上, 4上→4下, 4下→5上: ссылка ученику, автопроверка, оценка письменной/устной части, результаты.',
  'mod.hisobot.t':'Результаты и отчёты', 'mod.hisobot.d':'Таблица результатов тестов HSK по группе (Excel), открытие теста группе, месячный отчёт (уроки, посещаемость, тесты, оплаты), заявки, промокоды.', 'tag.report':'Отчёт', 'portal.apply':'Записаться на курс', 'portal.applyText':'Ещё не учитесь у нас? Заполните короткую форму — мы свяжемся с вами.',
  'mod.kanal.t':'Менеджер канала', 'mod.kanal.d':'Подготовка, планирование и отправка постов в канал @samarkand_confucius_institute: альбомы фото/видео, шаблоны, кнопки, предпросмотр Telegram. Защищён паролем, всё зашифровано.', 'tag.tg':'Telegram', 'tag.admin':'Только админ',
  'mod.ppt.t':'Make Easy PPT', 'mod.ppt.d':'Введите слова — получите слайды с картинкой Doggy, пиньинем, переводом и примерами. Порядок черт, озвучка, большой экран и PDF. 💬 Диалоги HSK 1–3 с озвучкой, чтение по ролям, свои диалоги в JSON. С доски — Alt+P (Mac: ⌥ Option+P).',
  'mod.hsk.t':'HSK Память', 'mod.hsk.d':'Игры для слов HSK 1–6: карточки на память, произношение, диктант, составление фраз, онлайн-дуэль и викторина для класса. Панель преподавателя и домашние задания.', 'tag.game':'Игра',
  'mod.laoshi.t':'Тесты и Ханьцзы', 'mod.laoshi.d':'Тесты и задания по иероглифам: письмо, пиньинь, перевод, диктант. Живые результаты, настройки античита, группы и коды учеников.',
  'mod.davomat.t':'Посещаемость', 'mod.davomat.d':'Ученик отмечается, отсканировав QR-код, или преподаватель вносит вручную. Отчёты по группам и датам, Excel.',
  'mod.doska.t':'Интерактивная доска', 'mod.doska.d':'TeachBoard Studio: доска для урока, пометки поверх PDF, формулы, музыка и эффекты, управление жестами.',
  'mod.jadval.t':'Расписание', 'mod.jadval.d':'Автоматическое расписание: преподаватели, группы, аудитории, замены и экзамены.',
  'tag.test':'Тест', 'tag.hanzi':'汉字', 'tag.online':'Онлайн', 'tag.qr':'QR', 'tag.offline':'Работает офлайн', 'tag.board':'Доска', 'tag.schedule':'Расписание',
  'portal.hello':'Добро пожаловать!', 'portal.pick':'Выберите нужный раздел', 'portal.student':'Вы ученик?',
  'portal.studentText':'Войдите по ссылке или QR-коду от преподавателя. Если у вас есть личный код — откройте портал группы.',
  'portal.studentBtn':'Войти по коду', 'portal.guide':'Инструкция'
},
en:{
  'mod.daraja.t':'Level-up test', 'mod.daraja.d':'Online tests HSK 1→2, 2→3, 3→4A, 4A→4B, 4B→5A: student link, auto-checking, grading written/oral parts, results.',
  'mod.hisobot.t':'Results & reports', 'mod.hisobot.d':'Group results table for HSK lesson tests (Excel), open a test to a group, monthly report (lessons, attendance, tests, payments), applications, promo codes.', 'tag.report':'Reports', 'portal.apply':'Apply for a course', 'portal.applyText':'Not studying with us yet? Fill in a short form and we will contact you.',
  'mod.kanal.t':'Channel manager', 'mod.kanal.d':'Prepare, schedule and send posts to the @samarkand_confucius_institute channel: photo/video albums, templates, buttons, Telegram preview. Password-protected, everything encrypted.', 'tag.tg':'Telegram', 'tag.admin':'Admin only',
  'mod.ppt.t':'Make Easy PPT', 'mod.ppt.d':'Type the words and get slides with a Doggy picture, pinyin, translations and examples. Stroke order, audio, big screen and PDF. 💬 HSK 1–3 dialogues with audio, role reading and your own JSON dialogues. From the board: Alt+P (Mac: ⌥ Option+P).',
  'mod.hsk.t':'HSK Memory', 'mod.hsk.d':'Games for HSK 1–6 vocabulary: memory cards, pronunciation, dictation, sentence building, online duel and class quiz. Teacher dashboard and homework.', 'tag.game':'Game',
  'mod.laoshi.t':'Tests & Hanzi', 'mod.laoshi.d':'Tests and character tasks: writing, pinyin, translation, dictation. Live results, anti-cheat settings, groups and student codes.',
  'mod.davomat.t':'Attendance', 'mod.davomat.d':'Students check in by scanning a QR code, or the teacher marks them manually. Reports by group and date, Excel.',
  'mod.doska.t':'Interactive board', 'mod.doska.d':'TeachBoard Studio: a lesson whiteboard, annotate PDFs, formulas, music and sound effects, hand-gesture control.',
  'mod.jadval.t':'Timetable', 'mod.jadval.d':'Automatic timetable: teachers, groups, rooms, substitutions and exams.',
  'tag.test':'Tests', 'tag.hanzi':'汉字', 'tag.online':'Online', 'tag.qr':'QR', 'tag.offline':'Works offline', 'tag.board':'Board', 'tag.schedule':'Timetable',
  'portal.hello':'Welcome!', 'portal.pick':'Choose a section', 'portal.student':'Are you a student?',
  'portal.studentText':'Use the link or QR code from your teacher. If you have a personal code, open your group portal.',
  'portal.studentBtn':'Enter with a code', 'portal.guide':'Guide'
},
zh:{
  'mod.daraja.t':'升级测试', 'mod.daraja.d':'HSK 1→2、2→3、3→4上、4上→4下、4下→5上在线测试：学生链接、自动批改、书面/口语评分、成绩。',
  'mod.hisobot.t':'成绩与报表', 'mod.hisobot.d':'按班级查看 HSK 课程测验成绩表（Excel）、向班级开放测验、月度报告（课次、出勤、测验、缴费）、报名申请、优惠码。', 'tag.report':'报表', 'portal.apply':'报名课程', 'portal.applyText':'还没有在这里学习？填写简短表格，我们会联系您。',
  'mod.kanal.t':'频道管理', 'mod.kanal.d':'为 @samarkand_confucius_institute 频道撰写、定时和发布帖子：图片/视频相册、模板、按钮、Telegram 预览。密码保护，全部加密。', 'tag.tg':'Telegram', 'tag.admin':'仅限管理员',
  'mod.ppt.t':'Make Easy PPT', 'mod.ppt.d':'输入词语，即可生成带 Doggy 插图、拼音、翻译和例句的幻灯片。笔顺动画、朗读、大屏展示和 PDF。💬 HSK 1–3 课文对话朗读、分角色朗读，可导入自己的 JSON 对话。白板中按 Alt+P (Mac: ⌥ Option+P) 打开。',
  'mod.hsk.t':'HSK 记忆', 'mod.hsk.d':'HSK 1–6 词汇游戏：记忆卡片、发音、听写、连词成句、在线对战和课堂抢答。教师面板与家庭作业。', 'tag.game':'游戏',
  'mod.laoshi.t':'测验与汉字', 'mod.laoshi.d':'测验和汉字作业：书写、拼音、翻译、听写。实时成绩、防作弊设置、班级和学生代码。',
  'mod.davomat.t':'考勤', 'mod.davomat.d':'学生扫描二维码自行签到，或由老师手动记录。按班级和日期统计，可导出 Excel。',
  'mod.doska.t':'互动白板', 'mod.doska.d':'TeachBoard Studio：课堂白板、PDF 批注、公式、音乐与音效、手势控制。',
  'mod.jadval.t':'课程表', 'mod.jadval.d':'自动排课：教师、班级、教室、代课和考试安排。',
  'tag.test':'测验', 'tag.hanzi':'汉字', 'tag.online':'在线', 'tag.qr':'二维码', 'tag.offline':'可离线使用', 'tag.board':'白板', 'tag.schedule':'课程表',
  'portal.hello':'欢迎！', 'portal.pick':'请选择功能', 'portal.student':'您是学生吗？',
  'portal.studentText':'请通过老师提供的链接或二维码进入。如果您有个人代码，请打开班级门户。',
  'portal.studentBtn':'用代码进入', 'portal.guide':'使用说明'
}
});
