/* 🏮 Xitoycha kolorit: kun hikmati, qamariy sana, bayram sanog'i, fonuslar va 优 muhri.
   LZ_CN.card() — kun hikmati kartasi; LZ_CN.lan() — bayramda fonuslar; LZ_CN.seal(foiz) — natija muhri.
   Sinash: ?bayram=chunjie (yuandan, yuanxiao, duanwu, zhongqiu, guoqing…) */
(function () {
  'use strict';
  if (window.LZ_CN) return;
  var LG = function () { return (window.CI && CI.lang) || localStorage.getItem('ci.lang') || 'uz'; };
  var tr = function (a) { var i = ['uz', 'ru', 'en'].indexOf(LG()); return i < 0 ? '' : a[i]; };
  var Z = function (u, r, e, z) { return { uz: u, ru: r, en: e, zh: z }[LG()] || u; };
  /* matn, pinyin, manba, uz, ru, en — hammasi qadimgi (mualliflik huquqi yo'q) matnlar, tarjimalar o'zimizniki */
  var Q = [
    ['学而时习之，不亦说乎？', 'Xué ér shí xí zhī, bù yì yuè hū?', '《论语·学而》', 'O‘rganib, uni vaqti-vaqti bilan takrorlash — quvonch emasmi?', 'Учиться и вовремя повторять — разве это не радость?', 'To learn and practise it in due time — is that not a joy?'],
    ['有朋自远方来，不亦乐乎？', 'Yǒu péng zì yuǎnfāng lái, bù yì lè hū?', '《论语·学而》', 'Uzoqdan do‘st kelsa — baxt emasmi?', 'Друг приехал издалека — разве это не счастье?', 'A friend comes from afar — is that not a delight?'],
    ['三人行，必有我师焉。', 'Sān rén xíng, bì yǒu wǒ shī yān.', '《论语·述而》', 'Uch kishi yo‘lga chiqsa, ulardan biri albatta menga ustoz bo‘ladi.', 'Среди троих идущих найдётся тот, у кого мне есть чему поучиться.', 'Among three people walking, one can surely be my teacher.'],
    ['温故而知新，可以为师矣。', 'Wēn gù ér zhī xīn, kěyǐ wéi shī yǐ.', '《论语·为政》', 'Eskini takrorlab, yangisini anglagan odam ustoz bo‘la oladi.', 'Кто, повторяя старое, узнаёт новое, тот может быть учителем.', 'One who reviews the old and finds the new can be a teacher.'],
    ['学而不思则罔，思而不学则殆。', 'Xué ér bù sī zé wǎng, sī ér bù xué zé dài.', '《论语·为政》', 'O‘ylamay o‘qish — besamar, o‘qimay o‘ylash — xatarli.', 'Учёба без размышления бесполезна, размышление без учёбы опасно.', 'Study without thought is wasted; thought without study is risky.'],
    ['知之为知之，不知为不知，是知也。', 'Zhī zhī wéi zhī zhī, bù zhī wéi bù zhī, shì zhì yě.', '《论语·为政》', 'Bilganni bilaman, bilmaganni bilmayman deyish — mana shu bilim.', 'Знаешь — скажи «знаю», не знаешь — скажи «не знаю»: это и есть мудрость.', 'Know what you know, admit what you don’t: that is wisdom.'],
    ['己所不欲，勿施于人。', 'Jǐ suǒ bú yù, wù shī yú rén.', '《论语·颜渊》', 'O‘zingga ravo ko‘rmaganni birovga ham ravo ko‘rma.', 'Чего не желаешь себе, того не делай другим.', 'What you do not want for yourself, do not do to others.'],
    ['知之者不如好之者，好之者不如乐之者。', 'Zhī zhī zhě bùrú hào zhī zhě, hào zhī zhě bùrú lè zhī zhě.', '《论语·雍也》', 'Bilgandan sevgan afzal, sevgandan zavq olgan afzal.', 'Любящий дело выше знающего, а находящий в нём радость — выше любящего.', 'Loving it beats knowing it; enjoying it beats loving it.'],
    ['欲速则不达。', 'Yù sù zé bù dá.', '《论语·子路》', 'Shoshilgan manzilga yetolmaydi.', 'Поспешишь — не достигнешь цели.', 'Rush, and you will not arrive.'],
    ['敏而好学，不耻下问。', 'Mǐn ér hàoxué, bù chǐ xià wèn.', '《论语·公冶长》', 'Zehnli bo‘lsa ham o‘qishni sevadi, o‘zidan kichikdan so‘rashdan uyalmaydi.', 'Способен, но любит учиться и не стыдится спрашивать младших.', 'Bright yet eager to learn, never ashamed to ask those below.'],
    ['学而不厌，诲人不倦。', 'Xué ér bú yàn, huì rén bú juàn.', '《论语·述而》', 'O‘qishdan to‘ymaslik, o‘rgatishdan charchamaslik.', 'Учиться без пресыщения, учить без усталости.', 'Learn without tiring of it, teach without wearying.'],
    ['君子和而不同。', 'Jūnzǐ hé ér bù tóng.', '《论语·子路》', 'Oliyjanob odam ahil yashaydi, lekin o‘z fikriga ega.', 'Благородный муж живёт в согласии, но сохраняет своё мнение.', 'The noble person seeks harmony, not sameness.'],
    ['见贤思齐焉。', 'Jiàn xián sī qí yān.', '《论语·里仁》', 'Fazilatli odamni ko‘rsang, unga tenglashishni o‘yla.', 'Увидев достойного, стремись сравняться с ним.', 'When you meet the worthy, strive to equal them.'],
    ['德不孤，必有邻。', 'Dé bù gū, bì yǒu lín.', '《论语·里仁》', 'Fazilat yolg‘iz qolmaydi, unga albatta hamroh topiladi.', 'Добродетель не бывает одинока — у неё всегда есть соседи.', 'Virtue is never alone; it always finds neighbours.'],
    ['工欲善其事，必先利其器。', 'Gōng yù shàn qí shì, bì xiān lì qí qì.', '《论语·卫灵公》', 'Usta ishini yaxshi qilmoqchi bo‘lsa, avval asbobini charxlaydi.', 'Чтобы сделать дело хорошо, мастер сначала точит инструмент.', 'To do good work, a craftsman first sharpens his tools.'],
    ['有教无类。', 'Yǒu jiào wú lèi.', '《论语·卫灵公》', 'Ta’lim hammaga — hech kim ajratilmaydi.', 'Обучение — для всех, без различий.', 'Teaching is for everyone, without distinction.'],
    ['岁寒，然后知松柏之后凋也。', 'Suì hán, ránhòu zhī sōngbǎi zhī hòu diāo yě.', '《论语·子罕》', 'Qarag‘ay va sarvning yashilligi qahratonda bilinadi.', 'Лишь в холода видно, что сосна и кипарис увядают последними.', 'Only in the cold do we see that pine and cypress fade last.'],
    ['逝者如斯夫，不舍昼夜。', 'Shì zhě rú sī fú, bù shě zhòuyè.', '《论语·子罕》', 'Vaqt mana shu suvdek kechayu kunduz to‘xtovsiz oqadi.', 'Время течёт, как эта вода, — ни днём ни ночью не останавливаясь.', 'Time flows on like this river, never resting day or night.'],
    ['四海之内，皆兄弟也。', 'Sìhǎi zhī nèi, jiē xiōngdì yě.', '《论语·颜渊》', 'To‘rt dengiz orasida barcha — aka-uka.', 'В пределах четырёх морей все люди — братья.', 'Within the four seas, all are brothers.'],
    ['言必信，行必果。', 'Yán bì xìn, xíng bì guǒ.', '《论语·子路》', 'So‘zing ishonchli, ishing qat’iy bo‘lsin.', 'Слово должно быть верным, дело — решительным.', 'Be true in word and resolute in deed.'],
    ['千里之行，始于足下。', 'Qiān lǐ zhī xíng, shǐ yú zú xià.', '《道德经》', 'Ming chaqirimlik yo‘l ham bir qadamdan boshlanadi.', 'Путь в тысячу ли начинается с одного шага.', 'A journey of a thousand li begins with a single step.'],
    ['上善若水。', 'Shàng shàn ruò shuǐ.', '《道德经》', 'Eng oliy ezgulik suvga o‘xshaydi.', 'Высшее добро подобно воде.', 'The highest good is like water.'],
    ['知人者智，自知者明。', 'Zhī rén zhě zhì, zì zhī zhě míng.', '《道德经》', 'Boshqalarni bilgan — aqlli, o‘zini bilgan — dono.', 'Знающий людей умён, знающий себя мудр.', 'Knowing others is clever; knowing yourself is wise.'],
    ['不积跬步，无以至千里。', 'Bù jī kuǐbù, wú yǐ zhì qiān lǐ.', '《荀子·劝学》', 'Kichik qadamlarsiz ming chaqirimga yetib bo‘lmaydi.', 'Без малых шагов не пройти тысячи ли.', 'Without small steps, no one covers a thousand li.'],
    ['锲而不舍，金石可镂。', 'Qiè ér bù shě, jīn shí kě lòu.', '《荀子·劝学》', 'To‘xtamay o‘ysang, metall va toshga ham naqsh tushadi.', 'Если резать не переставая, поддадутся и металл, и камень.', 'Keep carving, and even metal and stone will yield.'],
    ['青，取之于蓝，而青于蓝。', 'Qīng, qǔ zhī yú lán, ér qīng yú lán.', '《荀子·劝学》', 'Ko‘k bo‘yoq niloldan olinadi, lekin undan to‘qroq: shogird ustozdan o‘zadi.', 'Синюю краску берут из индиго, но она синее его: ученик превосходит учителя.', 'Blue comes from indigo yet is bluer: the pupil outshines the teacher.'],
    ['玉不琢，不成器；人不学，不知道。', 'Yù bù zhuó, bù chéng qì; rén bù xué, bù zhī dào.', '《礼记·学记》', 'Yo‘nilmagan nefrit buyum bo‘lmaydi, o‘qimagan odam yo‘lni bilmaydi.', 'Без огранки нефрит не станет изделием, без учёбы человек не познает путь.', 'Uncut jade makes no vessel; without study, no one knows the Way.'],
    ['教学相长。', 'Jiào xué xiāng zhǎng.', '《礼记·学记》', 'O‘rgatish va o‘rganish bir-birini o‘stiradi.', 'Обучая — учимся: учитель и ученик растут вместе.', 'Teaching and learning help each other grow.'],
    ['书山有路勤为径，学海无涯苦作舟。', 'Shū shān yǒu lù qín wéi jìng, xué hǎi wú yá kǔ zuò zhōu.', '古训', 'Kitob tog‘iga yo‘l — tirishqoqlik, bilim dengizida qayiq — mehnat.', 'К горе книг ведёт тропа усердия, по морю знаний везёт лодка труда.', 'Diligence is the path up the mountain of books; effort, the boat on the sea of learning.'],
    ['读书破万卷，下笔如有神。', 'Dú shū pò wàn juàn, xià bǐ rú yǒu shén.', '杜甫', 'O‘n ming kitob o‘qigan qo‘liga qalam olsa, ilhom o‘zi keladi.', 'Прочтёшь десять тысяч свитков — и кисть запишет сама.', 'Read ten thousand scrolls, and your brush moves as if inspired.'],
    ['海内存知己，天涯若比邻。', 'Hǎinèi cún zhījǐ, tiānyá ruò bǐlín.', '王勃', 'Dilkash do‘sting bo‘lsa, dunyoning narigi chekkasi ham qo‘shnidek.', 'Когда есть близкий друг, и край света — как соседний двор.', 'With a true friend, even the edge of the world is next door.'],
    ['路漫漫其修远兮，吾将上下而求索。', 'Lù mànmàn qí xiūyuǎn xī, wú jiāng shàng xià ér qiúsuǒ.', '屈原《离骚》', 'Yo‘l uzoq, juda uzoq — men esa har tomondan izlayveraman.', 'Путь далёк и долог, но я буду искать повсюду.', 'The road is long and far, yet I will search high and low.'],
    ['欲穷千里目，更上一层楼。', 'Yù qióng qiān lǐ mù, gèng shàng yì céng lóu.', '王之涣', 'Ming chaqirimni ko‘rmoqchi bo‘lsang, yana bir qavat yuqoriga chiq.', 'Хочешь увидеть на тысячу ли — поднимись ещё на один этаж.', 'To see a thousand li further, climb one more storey.'],
    ['业精于勤，荒于嬉。', 'Yè jīng yú qín, huāng yú xī.', '韩愈《进学解》', 'Bilim tirishqoqlik bilan charxlanadi, o‘yin-kulgi bilan yo‘qoladi.', 'Мастерство растёт от усердия и гибнет от праздности.', 'Skill is honed by diligence and lost in idle play.'],
    ['水滴石穿。', 'Shuǐ dī shí chuān.', '成语', 'Tomchi toshni teshadi.', 'Капля камень точит.', 'Dripping water wears through stone.'],
    ['熟能生巧。', 'Shú néng shēng qiǎo.', '成语', 'Takror mahorat keltiradi.', 'Навык рождает мастерство.', 'Practice makes perfect.'],
    ['有志者，事竟成。', 'Yǒu zhì zhě, shì jìng chéng.', '《后汉书》', 'Irodali odamning ishi oxiri amalga oshadi.', 'У кого есть воля, у того дело завершится успехом.', 'Where there is a will, there is a way.'],
    ['活到老，学到老。', 'Huó dào lǎo, xué dào lǎo.', '俗语', 'Umr bo‘yi yasha — umr bo‘yi o‘rgan.', 'Век живи — век учись.', 'Live and learn, however old you are.'],
    ['百闻不如一见。', 'Bǎi wén bùrú yí jiàn.', '《汉书》', 'Yuz marta eshitgandan bir marta ko‘rgan afzal.', 'Лучше один раз увидеть, чем сто раз услышать.', 'Seeing once is better than hearing a hundred times.'],
    ['只要功夫深，铁杵磨成针。', 'Zhǐyào gōngfu shēn, tiěchǔ mó chéng zhēn.', '俗语', 'Sabr bilan ishqalasang, temir tayoq ham ignaga aylanadi.', 'При упорстве и железный пест сточится в иголку.', 'With enough effort, an iron rod can be ground into a needle.']
  ];
  /* Qamariy taqvim: yil boshi, oylar uzunligi (1 = 30 kun, 0 = 29), kabisa oyi (nechanchi oydan keyin).
     lunar_python va zhdate bir xil natija bergan; 2036-yil yanvarigacha yetadi */
  var LU = { 2026: ['2026-02-17', '101001001110', 0], 2027: ['2027-02-06', '110100100110', 0], 2028: ['2028-01-26', '1110100100110', 5], 2029: ['2029-02-13', '110101010011', 0], 2030: ['2030-02-03', '010110101010', 0], 2031: ['2031-01-23', '0110101101010', 3], 2032: ['2032-02-11', '100101101101', 0], 2033: ['2033-01-31', '0100101011101', 11], 2034: ['2034-02-19', '010010101101', 0], 2035: ['2035-02-08', '101001001101', 0] };
  var DAY = 864e5, dn = function (s) { return Math.round(Date.parse(s + 'T00:00:00Z') / DAY); }, iso = function (y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); };
  function today() { var n = new Date(); return dn(iso(n.getFullYear(), n.getMonth() + 1, n.getDate())); }
  function lunar(t) { for (var y = 2035; y >= 2026; y--) { var L = LU[y], k = t - dn(L[0]); if (k < 0) continue; for (var i = 0; i < L[1].length; i++) { var len = 29 + +L[1][i]; if (k < len) { var leap = L[2] && i === L[2]; return { y: y, m: L[2] && i >= L[2] ? i : i + 1, leap: !!leap, d: k + 1 }; } k -= len; } return null; } return null; }
  function lunarDay(y, m, d) { var L = LU[y]; if (!L) return null; var idx = L[2] && m > L[2] ? m : m - 1, k = dn(L[0]); for (var i = 0; i < idx; i++) k += 29 + +L[1][i]; return k + d - 1; }
  var MN = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'], DG = ['日', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function dName(d) { return d <= 10 ? '初' + DG[d] : d < 20 ? '十' + DG[d - 10] : d === 20 ? '二十' : d < 30 ? '廿' + DG[d - 20] : '三十'; }
  function gz(y) { return '甲乙丙丁戊己庚辛壬癸'[(y - 4) % 10] + '子丑寅卯辰巳午未申酉戌亥'[(y - 4) % 12]; }
  var ANZ = '鼠牛虎兔龙蛇马羊猴鸡狗猪', AN = [['Sichqon', 'Крысы', 'Rat'], ['Sigir', 'Быка', 'Ox'], ['Yo‘lbars', 'Тигра', 'Tiger'], ['Quyon', 'Кролика', 'Rabbit'], ['Ajdar', 'Дракона', 'Dragon'], ['Ilon', 'Змеи', 'Snake'], ['Ot', 'Лошади', 'Horse'], ['Qo‘y', 'Козы', 'Goat'], ['Maymun', 'Обезьяны', 'Monkey'], ['Xo‘roz', 'Петуха', 'Rooster'], ['It', 'Собаки', 'Dog'], ['To‘ng‘iz', 'Свиньи', 'Pig']];
  var term = function (y, m, c) { var a = y % 100; return dn(iso(y, m, Math.floor(a * .2422 + c) - Math.floor(a / 4))); };
  /* id, sana(yil), necha kun oldin/keyin, belgi, fonus yozuvi, nomi zh/uz/ru/en, tabrik */
  var F = [
    ['yuandan', function (y) { return dn(iso(y, 1, 1)); }, 7, 2, '🏮', '元旦', '元旦', 'Yangi yil', 'Новый год', 'New Year’s Day', '元旦快乐！', 'Yuándàn kuàilè!'],
    ['laba', function (y) { return lunarDay(y, 12, 8); }, 1, 0, '🥣', '', '腊八节', 'Laba bayrami', 'Праздник Лаба', 'Laba Festival', '腊八节快乐！', 'Làbā Jié kuàilè!'],
    ['chunjie', function (y) { return lunarDay(y, 1, 1); }, 14, 9, '🧧', '春福', '春节', 'Bahor bayrami', 'Праздник Весны', 'Spring Festival', '新春快乐！', 'Xīnchūn kuàilè!'],
    ['yuanxiao', function (y) { return lunarDay(y, 1, 15); }, 4, 0, '🏮', '元宵', '元宵节', 'Fonuslar bayrami', 'Праздник фонарей', 'Lantern Festival', '元宵节快乐！', 'Yuánxiāo Jié kuàilè!'],
    ['qingming', function (y) { return term(y, 4, 4.81); }, 2, 0, '🌿', '', '清明节', 'Sinmin — ajdodlarni xotirlash kuni', 'Цинмин — день поминовения', 'Qingming Festival', '', ''],
    ['zhongwen', function (y) { return dn(iso(y, 4, 20)); }, 3, 0, '✍️', '', '国际中文日', 'Xalqaro xitoy tili kuni', 'День китайского языка', 'Chinese Language Day', '国际中文日快乐！', 'Guójì Zhōngwén Rì kuàilè!'],
    ['duanwu', function (y) { return lunarDay(y, 5, 5); }, 4, 0, '🐉', '端午', '端午节', 'Ajdar qayiqlar bayrami', 'Праздник драконьих лодок', 'Dragon Boat Festival', '端午安康！', 'Duānwǔ ānkāng!'],
    ['qixi', function (y) { return lunarDay(y, 7, 7); }, 2, 0, '🌌', '', '七夕', 'Tsisi bayrami', 'Праздник Циси', 'Qixi Festival', '七夕快乐！', 'Qīxī kuàilè!'],
    ['jiaoshi', function (y) { return dn(iso(y, 9, 10)); }, 2, 0, '🌷', '', '教师节', 'Xitoyda ustozlar kuni', 'День учителя в Китае', 'Teachers’ Day in China', '老师，节日快乐！', 'Lǎoshī, jiérì kuàilè!'],
    ['zhongqiu', function (y) { return lunarDay(y, 8, 15); }, 6, 1, '🥮', '中秋', '中秋节', 'Kuz o‘rtasi bayrami', 'Праздник середины осени', 'Mid-Autumn Festival', '中秋节快乐！', 'Zhōngqiū Jié kuàilè!'],
    ['kongzi', function (y) { return dn(iso(y, 9, 28)); }, 2, 0, '📜', '', '孔子诞辰', 'Konfutsiy tavallud kuni', 'День рождения Конфуция', 'Birthday of Confucius', '', ''],
    ['guoqing', function (y) { return dn(iso(y, 10, 1)); }, 0, 6, '🏮', '国庆', '国庆节', 'Xitoy milliy bayrami', 'Национальный день Китая', 'National Day of China', '国庆节快乐！', 'Guóqìng Jié kuàilè!'],
    ['chongyang', function (y) { return lunarDay(y, 9, 9); }, 2, 0, '🌼', '', '重阳节', 'Chunyan bayrami', 'Праздник Чунъян', 'Double Ninth Festival', '重阳节快乐！', 'Chóngyáng Jié kuàilè!'],
    ['dongzhi', function (y) { return term(y, 12, 21.94); }, 1, 0, '🥟', '', '冬至', 'Qishki quyosh turishi', 'Зимнее солнцестояние', 'Winter Solstice', '冬至快乐！', 'Dōngzhì kuàilè!']
  ];
  function days(t) { var y = new Date(t * DAY).getUTCFullYear(), o = []; F.forEach(function (f) { [y - 1, y, y + 1].forEach(function (Y) { var d = f[1](Y); if (d != null) o.push({ f: f, n: d - t }); }); }); return o.sort(function (a, b) { return a.n - b.n; }); }
  var FORCE = (location.search.match(/[?&]bayram=(\w+)/) || [])[1];
  function now(t) { t = t || today(); if (FORCE) { var x = F.filter(function (f) { return f[0] === FORCE; })[0]; if (x) return { f: x, n: 0 }; } var a = days(t).filter(function (x) { return x.n <= x.f[2] && x.n >= -x.f[3]; }); a.sort(function (p, q) { return Math.abs(p.n) - Math.abs(q.n); }); return a[0] || null; }
  function next(t, k) { return days(t || today()).filter(function (x) { return x.n > 0; }).slice(0, k || 1); }

  var MEI = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='12' fill='none' stroke='%23c9a45c' stroke-width='1.3'%3E%3Cpath d='M0 11H22V1H4V8H16V4H9'/%3E%3C/svg%3E\")";
  var CSS = '.lzcn{--g:#087556;--k:#1d2a26;--s:#5f6d68;--b:#fffefb;--l:#e6dcc6;--o:#c9a45c;position:relative;display:flex;align-items:center;gap:18px;margin:0 0 22px;padding:26px 22px 18px;background:var(--b);border:1px solid var(--l);border-radius:18px;color:var(--k);overflow:hidden;box-shadow:0 1px 2px #1d2a260a,0 6px 18px #1d2a260d;text-align:left}' +
    '.lzcn::before{content:"";position:absolute;left:0;right:0;top:0;height:12px;background:' + MEI + ' repeat-x 0 0/24px 12px;opacity:.75}' +
    '.lzcn .sg{flex:none;writing-mode:vertical-rl;background:#b3392f;color:#fff6e8;font:700 17px/1.15 "Noto Serif SC","Songti SC",serif;letter-spacing:.1em;padding:9px 6px 8px;border-radius:5px 6px 4px 7px;box-shadow:inset 0 0 0 2px #b3392f,inset 0 0 0 3px #ffe9d2aa}' +
    '.lzcn .qt{flex:1 1 300px;min-width:0}.lzcn .qt b{display:block;font:700 clamp(20px,1.9vw,27px)/1.35 "Noto Serif SC","Songti SC",serif;letter-spacing:.04em}.lzcn .qt i{display:block;font:italic 14px/1.4 Georgia,serif;color:var(--g);margin:3px 0 5px}.lzcn .qt p{margin:0;font-size:15px;line-height:1.45}.lzcn .qt p small{color:var(--s);white-space:nowrap}' +
    '.lzcn .bt{display:flex;gap:6px;margin-top:8px}.lzcn .bt button{all:unset;cursor:pointer;box-sizing:border-box;font-size:13px;font-weight:600;color:var(--g)!important;background:#08755612!important;border-radius:99px;padding:5px 12px}.lzcn .bt button:hover{background:#08755626!important}.lzcn .bt button:focus-visible{outline:2px solid var(--g)}' +
    '.lzcn .dt{flex:none;max-width:260px;border-left:1px dashed var(--o);padding-left:18px;display:grid;gap:3px;font-size:13.5px;color:var(--s)}.lzcn .dt b{font:700 20px/1.3 "Noto Serif SC","Songti SC",serif;color:var(--k)}.lzcn .dt .fs{color:var(--k)}.lzcn .dt .fs em{font-style:normal;font-weight:700;color:#b3392f}.lzcn .dt .hi{font:700 19px/1.3 "Noto Serif SC","Songti SC",serif;color:#b3392f}' +
    'body.dark .lzcn{--g:#4fd1a1;--k:#eef2ee;--s:#a9b5af;--b:#1f262a;--l:#3b4340}body.dark .lzcn .dt .fs em,body.dark .lzcn .dt .hi{color:#f07a6e}body.dark .lzcn .bt button{background:#4fd1a11f!important}' +
    '@media(max-width:760px){.lzcn{flex-wrap:wrap;gap:12px;padding:24px 16px 14px;margin-bottom:14px}.lzcn .sg{font-size:14px;padding:7px 4px}.lzcn .qt{flex:1 1 200px}.lzcn .dt{flex:1 1 100%;max-width:none;border-left:0;border-top:1px dashed var(--o);padding:10px 0 0}}' +
    /* fonuslar */
    '.cn-lan{position:absolute;z-index:0;top:-6px;right:20px;display:flex;gap:14px;pointer-events:none}.cn-lan svg{width:52px;height:auto;display:block;transform-origin:50% 0;animation:cnsw 4.6s ease-in-out infinite alternate}.cn-lan svg+svg{animation-duration:5.4s;animation-delay:-2s;margin-top:-14px}@keyframes cnsw{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}' +
    '.cn-lan.fix{display:none;position:fixed;left:3.2vw;right:auto;top:calc(66px + 1vw);gap:clamp(6px,1.2vw,22px);z-index:0}body.lz-scenic .cn-lan.fix{display:flex}.cn-lan.fix svg{width:clamp(38px,5vw,84px)}@media(max-width:760px){.cn-lan.fix{top:54px}}' +
    /* 优 muhri */
    '.cn-seal{display:inline-flex;flex-direction:column;align-items:center;gap:6px;margin:10px auto 4px;vertical-align:middle}.cn-seal b{display:grid;place-items:center;min-width:76px;height:76px;padding:0 8px;box-sizing:border-box;background:#b3392f;color:#fff6e8;font:700 46px/1 "Noto Serif SC","Songti SC",serif;border-radius:9px 12px 8px 13px;box-shadow:inset 0 0 0 4px #b3392f,inset 0 0 0 6px #ffe9d2cc;transform:rotate(-5deg);animation:cnst .5s cubic-bezier(.2,1.4,.5,1) both}.cn-seal b.w2{font-size:30px}.cn-seal small{font-size:13px;color:#8d5b3a}body.dark .cn-seal small{color:#e2c27d}@keyframes cnst{from{transform:rotate(-14deg) scale(1.9);opacity:0}}' +
    '@media(prefers-reduced-motion:reduce){.cn-lan svg,.cn-seal b{animation:none}}@media print{.cn-lan,.lzcn{display:none!important}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  function lantern(c) { return '<svg viewBox="0 0 60 118" aria-hidden="true"><path d="M30 0v16" stroke="#c9a45c" stroke-width="2"/><path d="M20 16h20v7H20zM20 68h20v7H20z" fill="#c9a45c"/><ellipse cx="30" cy="45" rx="28" ry="24" fill="#c8322b"/><path d="M30 21v48M17 24c-9 12-9 30 0 42M43 24c9 12 9 30 0 42" fill="none" stroke="#e8796a" stroke-width="1.3"/><ellipse cx="22" cy="37" rx="7" ry="9" fill="#fff" opacity=".12"/><text x="30" y="54" text-anchor="middle" font-family="Noto Serif SC,Songti SC,serif" font-weight="700" font-size="25" fill="#ffe9b8">' + c + '</text><path d="M30 75v8M24 84v30M28 84v34M32 84v34M36 84v30" stroke="#c8322b" stroke-width="2" stroke-linecap="round"/><path d="M22 80h16v6H22z" fill="#c9a45c"/></svg>'; }
  function lan(fix) { var x = now(); if (!x || !x.f[5]) return ''; return '<div class="cn-lan' + (fix ? ' fix' : '') + '" aria-hidden="true">' + lantern(x.f[5][0]) + lantern(x.f[5][1]) + '</div>'; }
  var off = 0;
  function quote() { return Q[(((today() + off) % Q.length) + Q.length) % Q.length]; }
  var fname = function (f) { return f[6] + (LG() === 'zh' ? '' : ' · ' + tr([f[7], f[8], f[9]])); };
  function inner() {
    var q = quote(), t = today(), l = lunar(t), x = now(t); if (x && x.n > 2) x = null; var up = next(t, 2).filter(function (n) { return !x || n.f !== x.f; }), a = l && (l.y - 4) % 12;
    return '<div class="sg" aria-hidden="true">每日一句</div><div class="qt"><b lang="zh-CN">' + q[0] + '</b><i>' + q[1] + '</i><p>' + (tr(q.slice(3)) ? tr(q.slice(3)) + ' ' : '') + '<small>— ' + q[2] + '</small></p><div class="bt"><button type="button" data-cn="say">🔊 ' + Z('Tinglash', 'Слушать', 'Listen', '听') + '</button><button type="button" data-cn="next">↻ ' + Z('Yana bittasi', 'Ещё одна', 'Another', '换一句') + '</button></div></div>' +
      '<div class="dt">' + (x && x.f[10] ? '<span class="hi" lang="zh-CN">' + x.f[4] + ' ' + x.f[10] + '</span><span>' + x.f[11] + '</span>' : x ? '<span class="fs">' + x.f[4] + ' ' + fname(x.f) + '</span>' : '') +
      (l ? '<b lang="zh-CN">' + (l.leap ? '闰' : '') + MN[l.m - 1] + '月' + dName(l.d) + '</b><span>' + gz(l.y) + '年' + (LG() === 'zh' ? ' · ' + ANZ[a] + '年' : ' · ' + { uz: AN[a][0] + ' yili', ru: 'год ' + AN[a][1], en: 'Year of the ' + AN[a][2] }[LG()]) + '</span>' : '') +
      up.map(function (n) { return '<span class="fs">' + n.f[4] + ' ' + fname(n.f) + ' — <em>' + Z(n.n + ' kun', n.n + ' дн.', n.n + (n.n === 1 ? ' day' : ' days'), n.n + ' 天') + '</em></span>'; }).join('') + '</div>';
  }
  function say(s) {
    var url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=0.8&q=' + encodeURIComponent(s), own = function () { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(s); u.lang = 'zh-CN'; u.rate = .8; speechSynthesis.speak(u); };
    var a = new Audio(), L = [url, 'https://dict.youdao.com/dictvoice?le=zh&audio=' + encodeURIComponent(s)], go = function () { var u = L.shift(), once = false, f = function () { if (once) return; once = true; go(); }; if (!u) return own(); a.onerror = f; a.src = u; a.play().catch(f); }; go();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-cn]'); if (!b) return; e.preventDefault(); if (b.dataset.cn === 'say') return say(quote()[0]); off++; var c = b.closest('.lzcn'); c.innerHTML = inner(); var n = c.querySelector('[data-cn=next]'); if (n) n.focus({ preventScroll: true }); });
  window.LZ_CN = {
    card: function () { return '<section class="lzcn notr">' + inner() + '</section>'; }, lan: function () { return lan(false); },
    seal: function (p) { if (p == null || isNaN(p)) return ''; var s = p >= 90 ? ['优', 'yōu', 'a’lo', 'отлично', 'excellent'] : p >= 75 ? ['良', 'liáng', 'yaxshi', 'хорошо', 'good'] : p >= 56 ? ['及格', 'jígé', 'o‘tdi', 'сдано', 'passed'] : ['加油', 'jiāyóu', 'bo‘sh kelmang!', 'не сдавайся!', 'keep going!']; return '<div class="cn-seal notr"><b lang="zh-CN"' + (s[0].length > 1 ? ' class="w2"' : '') + '>' + s[0] + '</b><small>' + s[1] + (tr(s.slice(2)) ? ' — ' + tr(s.slice(2)) : '') + '</small></div>'; },
    _: { lunar: lunar, dn: dn, dName: dName, days: days, now: now, F: F, Q: Q, MN: MN, gz: gz }
  };
  var h = lan(true); if (h) { var add = function () { document.body.insertAdjacentHTML('beforeend', h); }; document.body ? add() : document.addEventListener('DOMContentLoaded', add); }
})();
