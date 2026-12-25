/* 🔤 Pinyin kursi (6 dars) — Umidjon Narzullayev (吴敏俊) darsliklari asosida, HSK Xotira uchun.
   pts: [sarlavha, matn, misollar [[iyeroglif, pinyin, o'zbekcha]]]
   words: [iyeroglif, pinyin, o'zbekcha]
   qs: [savol, [variantlar], to'g'ri javob indeksi]  — darslikdagi testlar (javoblar darslikdagidek)
   listen: [iyeroglif, to'g'ri pinyin, [chalg'ituvchi pinyinlar]] — eshitish mashqi (ovoz iyeroglifdan) */
window.HSK_PINYIN = [
{
  n: 1, title: "Tovushlar, tonlar va rasm-iyerogliflar", zh: "声调和象形字", py: "shēngdiào hé xiàngxíngzì",
  pts: [
    ["Bo'g'in tuzilishi", "Har bir iyeroglif — bitta bo'g'in. Bo'g'in = inisial (声母, boshidagi undosh) + final (韵母, qolgan qism) + ton (声调). Ba'zi bo'g'inlarda inisial bo'lmaydi: è, ài.", [["妈", "mā", "m + a + 1-ton — ona"], ["好", "hǎo", "h + ao + 3-ton — yaxshi"], ["八", "bā", "b + a + 1-ton — sakkiz"]]],
    ["To'rt ton", "1-ton tekis va baland, 2-ton ko'tariluvchi, 3-ton pasayib ko'tariluvchi, 4-ton keskin tushuvchi. Har tonni qo'l bilan havoda chizib ayting.", [["妈", "mā", "ona"], ["麻", "má", "kanop"], ["马", "mǎ", "ot"], ["骂", "mà", "urishmoq"]]],
    ["Ton belgisi qayerga qo'yiladi", "a bo'lsa — a ustiga (hǎo, mài). a bo'lmasa — o yoki e ustiga (duō, hēi). i va u birga kelsa — ikkinchisiga (liù, duì). Ton qo'yilganda i nuqtasi tushadi: nǐ. Yengil ton belgisiz: māma, bàba, xièxie.", [["六", "liù", "olti"], ["对", "duì", "to'g'ri"], ["妈妈", "māma", "ona (yengil ton)"]]],
    ["Olti oddiy unli", "a — og'iz keng ochiq. o — lablar dumaloq. e — «ə» ga yaqin, til orqada. i — kulib turgandek. u — lablar naycha. ü — lablarni «u» qilib «i» deng. Yolg'iz kelganda i → yi, u → wu, ü → yu.", [["八", "bā", "sakkiz"], ["饿", "è", "och"], ["一", "yī", "bir"], ["五", "wǔ", "besh"], ["鱼", "yú", "baliq"]]],
    ["b p m f", "b — havosiz, «b» va «p» o'rtasi. p — havoni puflab. m va f — o'zbekchadagidek. Qog'oz tajribasi: pà desangiz qog'oz tebranadi, bà desangiz — deyarli tebranmaydi.", [["爸", "bà", "dada"], ["怕", "pà", "qo'rqmoq"], ["妈", "mā", "ona"], ["飞", "fēi", "uchmoq"]]],
    ["Rasm-iyerogliflar (象形字)", "Eng qadimgi yozuv 甲骨文 — 3000 yildan ko'proq oldin suyaklarga o'yilgan. Avval rasm edi, keyin chiziqlarga aylandi. Ikki belgi qo'shilsa yangi ma'no chiqadi (会意字): 木+木=林, 日+月=明, 人+木=休.", [["日", "rì", "quyosh, kun"], ["月", "yuè", "oy"], ["山", "shān", "tog'"], ["水", "shuǐ", "suv"], ["火", "huǒ", "olov"], ["木", "mù", "daraxt"], ["人", "rén", "odam"], ["口", "kǒu", "og'iz"]]]
  ],
  words: [["妈", "mā", "ona"], ["马", "mǎ", "ot"], ["好", "hǎo", "yaxshi"], ["八", "bā", "sakkiz"], ["爸", "bà", "dada"], ["怕", "pà", "qo'rqmoq"], ["飞", "fēi", "uchmoq"], ["一", "yī", "bir"], ["五", "wǔ", "besh"], ["鱼", "yú", "baliq"], ["雨", "yǔ", "yomg'ir"], ["日", "rì", "quyosh, kun"], ["月", "yuè", "oy"], ["山", "shān", "tog'"], ["水", "shuǐ", "suv"], ["火", "huǒ", "olov"], ["木", "mù", "daraxt"], ["人", "rén", "odam"], ["口", "kǒu", "og'iz"], ["林", "lín", "o'rmoncha"], ["明", "míng", "yorug'"], ["休", "xiū", "dam olmoq"]],
  qs: [
    ["mǎ — nechanchi ton?", ["1-ton", "3-ton", "4-ton"], 1],
    ["bà — nechanchi ton?", ["4-ton", "2-ton", "1-ton"], 0],
    ["fēi — nechanchi ton?", ["2-ton", "3-ton", "1-ton"], 2],
    ["yú — nechanchi ton?", ["2-ton", "4-ton", "3-ton"], 0],
    ["Ton belgisi qayerda to'g'ri?", ["hǎo", "haǒ", "hǎó"], 0],
    ["Ton belgisi qayerda to'g'ri?", ["lìu", "liù", "lìù"], 1],
    ["山 (shān) ma'nosi?", ["daraxt", "tog'", "olov"], 1],
    ["水 (shuǐ) ma'nosi?", ["suv", "oy", "odam"], 0],
    ["日 (rì) ma'nosi?", ["og'iz", "quyosh, kun", "tog'"], 1],
    ["木 (mù) ma'nosi?", ["olov", "suv", "daraxt"], 2],
    ["口 (kǒu) ma'nosi?", ["og'iz", "odam", "oy"], 0],
    ["明 = 日 + ?", ["人", "月", "火"], 1],
    ["hǎo — inisial qaysi?", ["h", "ao", "ǎ"], 0],
    ["bā — final qaysi?", ["b", "ā", "a"], 2],
    ["Havo puflab aytiladigani:", ["b", "p", "m"], 1],
    ["yú da qaysi unli bor?", ["u", "i", "ü"], 2],
    ["Yengil ton qaysi so'zda?", ["māma", "mǎ", "mā"], 0],
    ["人 (rén) ma'nosi?", ["og'iz", "odam", "daraxt"], 1]
  ],
  listen: [["妈", "mā", ["má", "mǎ"]], ["马", "mǎ", ["mā", "mà"]], ["骂", "mà", ["mǎ", "má"]], ["八", "bā", ["pā", "bà"]], ["怕", "pà", ["bà", "fà"]], ["爸", "bà", ["pà", "bā"]], ["飞", "fēi", ["pēi", "féi"]], ["鱼", "yú", ["yǔ", "wú"]], ["五", "wǔ", ["wù", "yǔ"]], ["雨", "yǔ", ["yú", "wǔ"]], ["饿", "è", ["ē", "ě"]], ["波", "bō", ["pō", "bó"]]],
  tw: null
},
{
  n: 2, title: "d t n l · g k h · oila so'zlari", zh: "我的家", py: "wǒ de jiā",
  pts: [
    ["d t n l", "d — havosiz, «t» ga o'xshab eshitiladi. t — kuchli, havoni puflab. n va l — o'zbekchadagidek. b–p, d–t, g–k juftliklarida birinchisi havosiz, ikkinchisi havoli — ma'noni aynan shu farq o'zgartiradi.", [["大", "dà", "katta"], ["他", "tā", "u (erkak)"], ["你", "nǐ", "sen"], ["来", "lái", "kelmoq"]]],
    ["g k h", "g — havosiz, «k» ga yaqin. k — havo bilan. h — inglizcha «h» emas, o'zbekcha yumshoq «x»: hǎo = «xao».", [["哥", "gē", "aka"], ["渴", "kě", "chanqoq"], ["喝", "hē", "ichmoq"], ["好", "hǎo", "yaxshi"]]],
    ["Qo'shma unlilar: ai ei ao ou", "Ikki unli bitta bo'g'inda, sirpanib aytiladi. ai — «choy» dagi «ay», ei — «ey», ao — «a» dan «o» ga, ou — lablar asta dumaloqlanadi. Ton belgisi birinchi unliga: ài, hēi, hǎo, dōu.", [["爱", "ài", "sevmoq"], ["黑", "hēi", "qora"], ["好", "hǎo", "yaxshi"], ["都", "dōu", "hammasi"]]],
    ["3-ton qoidalari", "3 + 3 → 2 + 3: 你好 «ní hǎo» deb aytiladi, lekin yozuvda o'zgarmaydi. 3-ton boshqa ton oldida faqat pastga tushadi (你们, 好看). Yolg'iz yoki oxirida to'liq aytiladi.", [["你好", "nǐ hǎo", "salom (aytilishi ní hǎo)"], ["你们", "nǐmen", "sizlar"], ["很好", "hěn hǎo", "juda yaxshi"]]],
    ["Mening oilam", "Oila so'zlari ikki marta takrorlanadi, ikkinchi bo'g'in yengil ton. Xitoychada ham aka va uka, opa va singil alohida so'z — xuddi o'zbek tilidagidek.", [["爸爸", "bàba", "dada"], ["妈妈", "māma", "ona"], ["哥哥", "gēge", "aka"], ["姐姐", "jiějie", "opa"], ["弟弟", "dìdi", "uka"], ["妹妹", "mèimei", "singil"]]]
  ],
  words: [["大", "dà", "katta"], ["他", "tā", "u (erkak)"], ["你", "nǐ", "sen"], ["来", "lái", "kelmoq"], ["哥哥", "gēge", "aka"], ["渴", "kě", "chanqoq"], ["喝", "hē", "ichmoq"], ["爱", "ài", "sevmoq"], ["黑", "hēi", "qora"], ["都", "dōu", "hammasi"], ["爸爸", "bàba", "dada"], ["妈妈", "māma", "ona"], ["姐姐", "jiějie", "opa"], ["弟弟", "dìdi", "uka"], ["妹妹", "mèimei", "singil"], ["我", "wǒ", "men"], ["家", "jiā", "oila, uy"], ["你好", "nǐ hǎo", "salom"], ["你们", "nǐmen", "sizlar"]],
  qs: [
    ["大 (dà) — inisial?", ["t", "d", "n"], 1],
    ["他 (tā) — inisial?", ["t", "d", "l"], 0],
    ["哥 (gē) — inisial?", ["k", "h", "g"], 2],
    ["喝 (hē) — inisial?", ["h", "g", "k"], 0],
    ["Havoli undosh:", ["d", "g", "k"], 2],
    ["Pinyindagi h qaysi tovushga yaqin?", ["o'zbekcha «x»", "inglizcha «h»", "«g»"], 0],
    ["好 (hǎo) — final?", ["ou", "ao", "ai"], 1],
    ["都 (dōu) — final?", ["ou", "ao", "o"], 0],
    ["黑 (hēi) — final?", ["ai", "ei", "i"], 1],
    ["来 (lái) — final?", ["ei", "ao", "ai"], 2],
    ["Ton qayerda to'g'ri?", ["haǒ", "hǎo", "hǎó"], 1],
    ["你好 qanday aytiladi?", ["ní hǎo", "nǐ háo", "nì hǎo"], 0],
    ["gēge — qaysi iyeroglif?", ["哥哥", "弟弟", "爸爸"], 0],
    ["mèimei — qaysi iyeroglif?", ["妈妈", "妹妹", "姐姐"], 1],
    ["弟弟 (dìdi) ma'nosi?", ["aka", "uka", "opa"], 1],
    ["爸爸 (bàba) ma'nosi?", ["dada", "bobo", "aka"], 0],
    ["«Salom!» xitoycha:", ["再见", "谢谢", "你好"], 2],
    ["大 (dà) ma'nosi?", ["kichik", "katta", "yaxshi"], 1]
  ],
  listen: [["大", "dà", ["tà", "dā"]], ["他", "tā", ["dā", "tà"]], ["你", "nǐ", ["lǐ", "ní"]], ["来", "lái", ["nái", "lài"]], ["哥", "gē", ["kē", "gé"]], ["渴", "kě", ["gě", "hě"]], ["喝", "hē", ["kē", "hé"]], ["好", "hǎo", ["hǒu", "kǎo"]], ["黑", "hēi", ["hāi", "hèi"]], ["都", "dōu", ["dāo", "tōu"]], ["爱", "ài", ["èi", "āi"]], ["弟弟", "dìdi", ["tìti", "dīdi"]]],
  tw: ["大兔子，大肚子，大肚子的大兔子。", "dà tùzi, dà dùzi, dà dùzi de dà tùzi.", "Katta quyon, katta qorin, katta qorinli katta quyon. d va t ni farqlang!"]
},
{
  n: 3, title: "j q x · zh ch sh r · z c s · sonlar", zh: "一二三四五", py: "yī èr sān sì wǔ",
  pts: [
    ["j q x — tilning old qismi", "j — yumshoq «dj». q — yumshoq «ch» + havo. x — «si» va «shi» o'rtasi, kulib turib. Muhim: q — «k» emas, x — «ks» emas! 七 = «chi», 西 = «si».", [["鸡", "jī", "tovuq"], ["七", "qī", "yetti"], ["西", "xī", "g'arb"], ["谢谢", "xièxie", "rahmat"]]],
    ["ü qoidasi", "j q x y dan keyin ü ning ikki nuqtasi yozilmaydi, lekin ü deb o'qiladi: 去 qù, 鱼 yú, 学 xué. n va l bilan nuqtalar qoladi: 女 nǚ (ayol) va 努 nǔ, 绿 lǜ (yashil) va 路 lù (yo'l).", [["去", "qù", "bormoq"], ["学", "xué", "o'qimoq"], ["女", "nǚ", "ayol"], ["绿", "lǜ", "yashil"]]],
    ["zh ch sh r — til orqaga buriladi", "Til uchini tanglayga burib aytiladi. zh — qattiq «dj», ch — «ch» + havo, sh — burilgan «sh», r — «j» va «r» o'rtasi. O'zbek tilida bu tovushlar yo'q.", [["中", "zhōng", "o'rta"], ["吃", "chī", "yemoq"], ["是", "shì", "-dir, bo'lmoq"], ["热", "rè", "issiq"]]],
    ["z c s — til tekis", "z — «dz», c — doim «ts» + havo («k» ham, «s» ham emas!), s — o'zbekcha «s».", [["字", "zì", "iyeroglif"], ["菜", "cài", "taom"], ["四", "sì", "to'rt"], ["草", "cǎo", "o't, maysa"]]],
    ["Maxsus -i", "zhi chi shi ri zi ci si da i — «i» emas, faqat undoshni cho'zadi: 是 ≈ «shr», 四 ≈ «ss». 西 xī da esa haqiqiy «i». 四 (4) — til tekis, 十 (10) — til burilgan.", [["是", "shì", "-dir"], ["四", "sì", "to'rt"], ["十", "shí", "o'n"], ["西", "xī", "g'arb"]]],
    ["Sonlar 1–10", "一 二 三 — chiziqlar soni sonning o'zi. Katta sonlar oson: 十一 = 11, 二十 = 20, 九十九 = 99. 八 — baxtli son, 四 — yoqtirilmaydi.", [["一", "yī", "1"], ["二", "èr", "2"], ["三", "sān", "3"], ["四", "sì", "4"], ["五", "wǔ", "5"], ["六", "liù", "6"], ["七", "qī", "7"], ["八", "bā", "8"], ["九", "jiǔ", "9"], ["十", "shí", "10"]]]
  ],
  words: [["鸡", "jī", "tovuq"], ["七", "qī", "yetti"], ["西", "xī", "g'arb"], ["谢谢", "xièxie", "rahmat"], ["去", "qù", "bormoq"], ["学", "xué", "o'qimoq"], ["女", "nǚ", "ayol"], ["绿", "lǜ", "yashil"], ["中", "zhōng", "o'rta"], ["吃", "chī", "yemoq"], ["是", "shì", "-dir"], ["热", "rè", "issiq"], ["字", "zì", "iyeroglif"], ["菜", "cài", "taom"], ["四", "sì", "to'rt"], ["草", "cǎo", "o't, maysa"], ["二", "èr", "ikki"], ["三", "sān", "uch"], ["六", "liù", "olti"], ["九", "jiǔ", "to'qqiz"], ["十", "shí", "o'n"]],
  qs: [
    ["七 (qī) — inisial?", ["ch", "q", "j"], 1],
    ["是 (shì) — inisial?", ["s", "x", "sh"], 2],
    ["字 (zì) — inisial?", ["z", "zh", "j"], 0],
    ["菜 (cài) — inisial?", ["ch", "c", "z"], 1],
    ["吃 (chī) — inisial?", ["q", "c", "ch"], 2],
    ["c qanday o'qiladi?", ["«k»", "«ts»", "«s»"], 1],
    ["去 (qù) da qaysi unli?", ["u", "ü", "i"], 1],
    ["鱼 (yú) da qaysi unli?", ["ü", "u", "o"], 0],
    ["女 (ayol) — qaysi yozuv to'g'ri?", ["nü", "nǚ", "nu"], 1],
    ["是 (shì) dagi i:", ["haqiqiy «i»", "faqat ovoz", "«e»"], 1],
    ["西 (xī) dagi i:", ["haqiqiy «i»", "faqat ovoz", "yozilmaydi"], 0],
    ["Qaysi biri 4?", ["十", "四", "是"], 1],
    ["七 (qī) — qaysi son?", ["1", "7", "9"], 1],
    ["九 (jiǔ) — qaysi son?", ["6", "9", "10"], 1],
    ["六 (liù) — qaysi son?", ["6", "4", "8"], 0],
    ["«3» xitoycha:", ["山", "三", "四"], 1],
    ["十五 (shíwǔ) — qaysi son?", ["50", "15", "5"], 1],
    ["Baxtli son:", ["四", "八", "七"], 1]
  ],
  listen: [["鸡", "jī", ["zhī", "qī"]], ["七", "qī", ["chī", "jī"]], ["西", "xī", ["shī", "sī"]], ["中", "zhōng", ["zōng", "chōng"]], ["吃", "chī", ["qī", "cī"]], ["是", "shì", ["sì", "xì"]], ["热", "rè", ["lè", "ré"]], ["字", "zì", ["zhì", "jì"]], ["菜", "cài", ["chài", "zài"]], ["四", "sì", ["shì", "xì"]], ["十", "shí", ["sí", "shì"]], ["去", "qù", ["chù", "qì"]], ["九", "jiǔ", ["jiù", "qiǔ"]], ["六", "liù", ["niù", "lù"]]],
  tw: ["四是四，十是十，十四是十四，四十是四十。", "sì shì sì, shí shì shí, shísì shì shísì, sìshí shì sìshí.", "To'rt — to'rt, o'n — o'n, o'n to'rt — o'n to'rt, qirq — qirq. s va sh ni aniq ajrating!"]
},
{
  n: 4, title: "Burunli unlilar · 不 va 一 tonlari", zh: "你忙吗？", py: "nǐ máng ma?",
  pts: [
    ["-n bilan: an en in", "-n da til uchi tishlar orqasiga tegadi. an — «an», en — «ən», in — kulib turib «in».", [["山", "shān", "tog'"], ["门", "mén", "eshik"], ["您", "nín", "Siz (hurmat)"], ["人", "rén", "odam"]]],
    ["-ng bilan: ang eng ing ong", "-ng da til tishga tegmaydi, tovush tomoqdan chiqadi — o'zbekcha «tong», «ming» dagi kabi. ong — «ung» ga yaqin, lablar dumaloq.", [["忙", "máng", "band"], ["冷", "lěng", "sovuq"], ["听", "tīng", "tinglamoq"], ["红", "hóng", "qizil"]]],
    ["不 ning toni", "Odatda bù (4-ton). 4-ton oldida bú (2-ton) bo'ladi: 不是 bú shì, 不对 bú duì, 不去 bú qù. 1, 2, 3-ton oldida o'zgarmaydi: 不好 bù hǎo, 不来 bù lái.", [["不是", "bú shì", "emas"], ["不对", "bú duì", "noto'g'ri"], ["不好", "bù hǎo", "yomon"]]],
    ["一 ning toni", "Yolg'iz, sanashda va tartib sonda yī. 1, 2, 3-ton oldida yì: 一天 yì tiān. 4-ton oldida yí: 一个 yí gè. Qisqa qoida: 4-ton oldida 不 ham, 一 ham 2-tonga o'tadi.", [["一天", "yì tiān", "bir kun"], ["一起", "yìqǐ", "birga"], ["一个", "yí gè", "bitta"], ["十一", "shíyī", "11"]]],
    ["吗 — savol yuklamasi", "Gap oxiriga 吗 qo'shilsa, savol bo'ladi: 你好 → 你好吗? (Yaxshimisan?). 很好 aytishda hén hǎo bo'ladi (3 + 3).", [["你忙吗？", "nǐ máng ma?", "Bandmisan?"], ["我不忙。", "wǒ bù máng.", "Band emasman."], ["冷吗？", "lěng ma?", "Sovuqmi?"]]]
  ],
  words: [["很", "hěn", "juda"], ["忙", "máng", "band"], ["冷", "lěng", "sovuq"], ["热", "rè", "issiq"], ["吗", "ma", "savol yuklamasi"], ["不", "bù", "emas, yo'q"], ["您", "nín", "Siz (hurmat)"], ["中文", "Zhōngwén", "xitoy tili"], ["山", "shān", "tog'"], ["门", "mén", "eshik"], ["听", "tīng", "tinglamoq"], ["红", "hóng", "qizil"], ["天", "tiān", "kun, osmon"], ["个", "gè", "dona (hisob so'zi)"]],
  qs: [
    ["山 (shān) — final?", ["an", "ang", "en"], 0],
    ["忙 (máng) — final?", ["an", "ang", "ong"], 1],
    ["听 (tīng) — final?", ["in", "eng", "ing"], 2],
    ["红 (hóng) — final?", ["ong", "ang", "eng"], 0],
    ["门 (mén) — final?", ["eng", "en", "in"], 1],
    ["冷 (lěng) — final?", ["en", "ang", "eng"], 2],
    ["不是 qanday aytiladi?", ["bù shì", "bú shì", "bǔ shì"], 1],
    ["不好 qanday aytiladi?", ["bù hǎo", "bú hǎo", "bū hǎo"], 0],
    ["一个 qanday aytiladi?", ["yì gè", "yī gè", "yí gè"], 2],
    ["一天 qanday aytiladi?", ["yí tiān", "yì tiān", "yī tiān"], 1],
    ["十一 (11) qanday aytiladi?", ["shí yī", "shí yí", "shí yì"], 0],
    ["你好 qanday aytiladi?", ["nǐ hǎo", "ní hǎo", "nì hǎo"], 1],
    ["忙 (máng) ma'nosi?", ["band", "sovuq", "issiq"], 0],
    ["冷 (lěng) ma'nosi?", ["issiq", "sovuq", "juda"], 1],
    ["很 (hěn) ma'nosi?", ["juda", "emas", "Siz"], 0],
    ["您 (nín) ma'nosi?", ["sen", "sizlar", "Siz (hurmat)"], 2],
    ["你忙吗? ma'nosi?", ["Bandman.", "Bandmisan?", "Band emasman."], 1],
    ["红 (hóng) ma'nosi?", ["qora", "qizil", "oq"], 1]
  ],
  listen: [["山", "shān", ["shāng", "sān"]], ["上", "shàng", ["shàn", "sàng"]], ["门", "mén", ["méng", "mín"]], ["冷", "lěng", ["lěn", "něng"]], ["听", "tīng", ["tīn", "dīng"]], ["红", "hóng", ["háng", "héng"]], ["忙", "máng", ["mán", "méng"]], ["您", "nín", ["níng", "lín"]], ["很", "hěn", ["hěng", "hǎn"]], ["不是", "bú shì", ["bù shì", "bǔ shì"]], ["一个", "yí gè", ["yì gè", "yī gè"]], ["一天", "yì tiān", ["yí tiān", "yī tiān"]]],
  tw: null
},
{
  n: 5, title: "i · u · ü guruhlari · y va w · radikallar", zh: "谢谢！再见！", py: "xièxie! zàijiàn!",
  pts: [
    ["i bilan boshlanadiganlar", "ia «ya», ie «ye», iao «yao», iu «yu» (aslida iou), ian «yen» — a bu yerda «e» ga yaqin, iang «yang», iong «yung». Sirpanib, bitta bo'g'in qilib aytiladi.", [["家", "jiā", "uy, oila"], ["谢", "xiè", "rahmat aytmoq"], ["小", "xiǎo", "kichik"], ["天", "tiān", "osmon, kun"], ["熊", "xióng", "ayiq"]]],
    ["u va ü bilan boshlanadiganlar", "ua, uo, uai «uay», ui «uey» (aslida uei), uan, un «uən» (aslida uen), uang. ü-guruh: üe, üan «üen», ün.", [["花", "huā", "gul"], ["快", "kuài", "tez"], ["对", "duì", "to'g'ri"], ["问", "wèn", "so'ramoq"], ["月", "yuè", "oy"]]],
    ["y va w qoidasi", "Bo'g'in boshida: i, in, ing → yi, yin, ying; boshqa i-unlilarda i → y (ya, ye, yao, you, yan). u → wu; boshqa u-unlilarda u → w (wa, wo, wei, wen). ü → yu, yue, yuan, yun (nuqtalar tushadi). Qisqartmalar: iou → iu, uei → ui, uen → un, ton oxirgi unliga: liù, duì.", [["有", "yǒu", "bor"], ["我", "wǒ", "men"], ["王", "wáng", "Van (familiya)"], ["云", "yún", "bulut"]]],
    ["Odob so'zlari", "Har biriga to'g'ri javob bor: 谢谢 → 不客气, 对不起 → 没关系.", [["谢谢", "xièxie", "rahmat"], ["不客气", "bú kèqi", "arzimaydi"], ["对不起", "duìbuqǐ", "kechirasiz"], ["没关系", "méi guānxi", "hechqisi yo'q"], ["再见", "zàijiàn", "xayr"]]],
    ["Radikal — iyeroglifning «kaliti»", "Radikal ma'noni ko'rsatadi, ikkinchi qism ko'pincha talaffuzga ishora qiladi: 妈 = 女 (ayol) + 马 («ma» tovushi). 亻 — odam, 口 — og'iz, 女 — ayol, 氵 — suv, 木 — daraxt, 日 — quyosh.", [["你", "nǐ", "亻 — sen"], ["喝", "hē", "口 — ichmoq"], ["姐", "jiě", "女 — opa"], ["海", "hǎi", "氵 — dengiz"], ["校", "xiào", "木 — maktab"], ["晚", "wǎn", "日 — kech"]]]
  ],
  words: [["谢谢", "xièxie", "rahmat"], ["不客气", "bú kèqi", "arzimaydi"], ["再见", "zàijiàn", "xayr"], ["对不起", "duìbuqǐ", "kechirasiz"], ["没关系", "méi guānxi", "hechqisi yo'q"], ["欢迎", "huānyíng", "xush kelibsiz"], ["学校", "xuéxiào", "maktab"], ["晚上", "wǎnshang", "kechqurun"], ["小", "xiǎo", "kichik"], ["想", "xiǎng", "o'ylamoq"], ["熊", "xióng", "ayiq"], ["钱", "qián", "pul"], ["花", "huā", "gul"], ["快", "kuài", "tez"], ["对", "duì", "to'g'ri"], ["问", "wèn", "so'ramoq"], ["黄", "huáng", "sariq"], ["月", "yuè", "oy"], ["海", "hǎi", "dengiz"], ["河", "hé", "daryo"]],
  qs: [
    ["小 (xiǎo) — final?", ["ao", "iao", "iu"], 1],
    ["快 (kuài) — final?", ["uai", "ai", "ua"], 0],
    ["天 (tiān) qanday o'qiladi?", ["«tyan»", "«tyen»", "«tan»"], 1],
    ["月 (yuè) da qaysi unli?", ["u", "ü", "o"], 1],
    ["iou + l + 4-ton qanday yoziladi?", ["lioù", "liù", "lìu"], 1],
    ["对 (duì) — ton belgisi qayerda?", ["i ustida", "u ustida", "yo'q"], 0],
    ["i yolg'iz qanday yoziladi?", ["i", "yi", "wi"], 1],
    ["u yolg'iz qanday yoziladi?", ["wu", "yu", "u"], 0],
    ["ü yolg'iz qanday yoziladi?", ["wü", "yü", "yu"], 2],
    ["uo yolg'iz qanday yoziladi?", ["wo", "yo", "uo"], 0],
    ["iou yolg'iz qanday yoziladi?", ["yiu", "you", "iu"], 1],
    ["üe yolg'iz qanday yoziladi?", ["ye", "wue", "yue"], 2],
    ["谢谢! — javob?", ["再见", "不客气", "对不起"], 1],
    ["对不起! — javob?", ["没关系", "谢谢", "你好"], 0],
    ["海 (dengiz) qaysi radikalli?", ["口", "亻", "氵"], 2],
    ["喝 (ichmoq) qaysi radikalli?", ["口", "日", "女"], 0],
    ["姐 (jiě) ma'nosi?", ["aka", "opa", "dada"], 1],
    ["欢迎 (huānyíng) ma'nosi?", ["xush kelibsiz", "xayr", "rahmat"], 0]
  ],
  listen: [["家", "jiā", ["jiē", "zhā"]], ["谢", "xiè", ["xià", "shè"]], ["小", "xiǎo", ["xiǔ", "shǎo"]], ["天", "tiān", ["tān", "tiāng"]], ["想", "xiǎng", ["xiǎn", "shǎng"]], ["熊", "xióng", ["xiáng", "shóng"]], ["花", "huā", ["huō", "fā"]], ["快", "kuài", ["guài", "kuà"]], ["对", "duì", ["tuì", "dòu"]], ["晚", "wǎn", ["wǎng", "yǎn"]], ["问", "wèn", ["wèng", "mèn"]], ["黄", "huáng", ["huán", "wáng"]], ["月", "yuè", ["yè", "yuàn"]], ["钱", "qián", ["chán", "qiáng"]]],
  tw: ["吃葡萄不吐葡萄皮，不吃葡萄倒吐葡萄皮。", "chī pútao bù tǔ pútao pí, bù chī pútao dào tǔ pútao pí.", "Uzum yeganda po'chog'ini tupurmaydi, uzum yemaganda esa po'chog'ini tupuradi. p va t — havoli undoshlar!"]
},
{
  n: 6, title: "Katta takrorlash · HSK 1 ga ko'prik", zh: "我是学生", py: "wǒ shì xuésheng",
  pts: [
    ["21 ta undosh", "Lab: b p m f · til uchi: d t n l · tomoq: g k h · til old qismi: j q x · til burilgan: zh ch sh r · til tekis: z c s. Havoli juftliklar: b–p, d–t, g–k, j–q, zh–ch, z–c. y va w — faqat yozuv belgisi.", [["爸", "bà", "b"], ["他", "tā", "t"], ["哥", "gē", "g"], ["七", "qī", "q"], ["吃", "chī", "ch"], ["菜", "cài", "c"]]],
    ["Unlilar (finallar)", "Oddiy: a o e i u ü er · qo'shma: ai ei ao ou · burunli: an en in ang eng ing ong · i-guruh: ia ie iao iu ian iang iong · u-guruh: ua uo uai ui uan un uang · ü-guruh: üe üan ün. Yangi: er — «ər», til uchi yuqoriga buriladi.", [["二", "èr", "ikki"], ["儿子", "érzi", "o'g'il"]]],
    ["Sinf iboralari (课堂用语)", "Darsda eshitadigan gaplar.", [["老师好！", "lǎoshī hǎo!", "Assalomu alaykum, ustoz!"], ["请跟我读。", "qǐng gēn wǒ dú.", "Men bilan takrorlang."], ["请再说一遍。", "qǐng zài shuō yí biàn.", "Yana bir marta ayting."], ["请慢一点儿。", "qǐng màn yìdiǎnr.", "Sekinroq, iltimos."], ["懂了吗？", "dǒng le ma?", "Tushundingizmi?"], ["下课！", "xià kè!", "Dars tugadi!"]]],
    ["O'zimizni tanishtiramiz", "我叫… — mening ismim… 我是学生 — men talabaman. Ikki haftada siz 21 undosh, 35 unli, 4 ton va 40 dan ortiq iyeroglifni o'rgandingiz. 加油！ — «Olg'a!»", [["你好！我叫阿里。", "nǐ hǎo! wǒ jiào Ālǐ.", "Salom! Mening ismim Ali."], ["你是学生吗？", "nǐ shì xuésheng ma?", "Sen talabamisan?"], ["是，我是学生。", "shì, wǒ shì xuésheng.", "Ha, men talabaman."], ["很高兴认识你！", "hěn gāoxìng rènshi nǐ!", "Tanishganimdan xursandman!"]]]
  ],
  words: [["你好", "nǐ hǎo", "salom"], ["您", "nín", "Siz"], ["你们", "nǐmen", "sizlar"], ["大家", "dàjiā", "hamma"], ["老师", "lǎoshī", "ustoz"], ["学生", "xuésheng", "talaba"], ["同学", "tóngxué", "sinfdosh"], ["谢谢", "xièxie", "rahmat"], ["对", "duì", "to'g'ri"], ["不对", "bú duì", "noto'g'ri"], ["懂了吗", "dǒng le ma", "tushundingizmi"], ["下课", "xià kè", "dars tugadi"], ["我叫", "wǒ jiào", "mening ismim"], ["我是学生", "wǒ shì xuésheng", "men talabaman"], ["加油", "jiāyóu", "olg'a!"]],
  qs: [
    ["七 qanday o'qiladi?", ["«ki»", "«chi»", "«si»"], 1],
    ["菜 (cài) — inisial qanday o'qiladi?", ["«ts»", "«k»", "«ch»"], 0],
    ["山 (shān) — tog', 上 (shàng) — final oxiri?", ["-n", "-ng", "ikkalasi -n"], 1],
    ["Havoli undosh:", ["b", "t", "g"], 1],
    ["去 (qù) dagi unli:", ["u", "ü", "i"], 1],
    ["是 (shì) — inisial?", ["s", "x", "sh"], 2],
    ["不是 qanday aytiladi?", ["bù shì", "bú shì", "bǔ shì"], 1],
    ["一个 qanday aytiladi?", ["yī gè", "yì gè", "yí gè"], 2],
    ["你好 aytilishi:", ["ní hǎo", "nǐ hǎo", "nǐ háo"], 0],
    ["Ton qayerda to'g'ri?", ["gùi", "guì", "gúì"], 1],
    ["ü + e yolg'iz:", ["yue", "ye", "wue"], 0],
    ["日 (rì) ma'nosi?", ["oy", "quyosh, kun", "tog'"], 1],
    ["谢谢! — javob:", ["没关系", "不客气", "再见"], 1],
    ["妹妹 (mèimei) ma'nosi?", ["opa", "singil", "ona"], 1],
    ["«8» xitoycha:", ["八", "六", "十"], 0],
    ["我是学生 ma'nosi?", ["Men ustozman.", "Men talabaman.", "U talaba."], 1],
    ["请再说一遍 ma'nosi?", ["Sekinroq!", "Yana bir marta ayting.", "Dars tugadi."], 1],
    ["海 (radikali 氵) ma'nosi?", ["tog'", "dengiz", "olov"], 1]
  ],
  listen: [["学生", "xuésheng", ["xuéshēng", "xiéshēng"]], ["老师", "lǎoshī", ["lǎosī", "nǎoshī"]], ["谢谢", "xièxie", ["xiàxia", "shèshe"]], ["同学", "tóngxué", ["tángxué", "tóngxié"]], ["大家", "dàjiā", ["tàjiā", "dàzhā"]], ["你们", "nǐmen", ["nǐmén", "lǐmen"]], ["对不起", "duìbuqǐ", ["tuìbuqǐ", "duìbuchǐ"]], ["再见", "zàijiàn", ["zhàijiàn", "càijiàn"]], ["中国", "Zhōngguó", ["Zōngguó", "Zhōngkuó"]], ["二", "èr", ["ér", "ài"]]],
  tw: ["妈妈骑马，马慢，妈妈骂马。", "māma qí mǎ, mǎ màn, māma mà mǎ.", "Onam otga mindi, ot sekin yurdi, onam otni urishdi. 4 tonni aniq ajrating!"]
}
];
