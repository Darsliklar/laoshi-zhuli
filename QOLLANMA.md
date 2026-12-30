# Laoshi Zhuli — to'liq qo'llanma

Mundarija:
1. [Umumiy tushuncha](#1-umumiy-tushuncha)
2. [O'rnatish: Firebase (yangi akkaunt)](#2-ornatish-firebase-yangi-akkaunt)
3. [GitHub'ga joylash](#3-githubga-joylash)
4. [Birinchi kirish va laoshilar](#4-birinchi-kirish-va-laoshilar)
5. [Guruhlar va o'quvchi kodlari](#5-guruhlar-va-oquvchi-kodlari)
6. [Testlar va Hanzi](#6-testlar-va-hanzi)
7. [Himoya (antichit) va blokdan chiqarish kodi](#7-himoya-antichit-va-blokdan-chiqarish-kodi)
8. [Natijalar, tekshirish, Excel](#8-natijalar-tekshirish-excel)
9. [Davomat](#9-davomat)
10. [O'quvchi uchun](#10-oquvchi-uchun)
11. [Doska va Dars jadvali](#11-doska-va-dars-jadvali)
12. [Apps Script (bepul server)](#12-apps-script-bepul-server)
13. [Administrator: zaxira, korzinka, qaydlar, eski bazadan ko'chirish](#13-administrator)
14. [Xavfsizlik — nima himoyalangan](#14-xavfsizlik)
15. [Ko'p so'raladigan savollar](#15-kop-soraladigan-savollar)

---

## 1. Umumiy tushuncha

Bosh sahifada 4 ta bo'lim bor. **Testlar va Hanzi** hamda **Davomat** bitta Firebase bazasidan foydalanadi: laoshi bir marta kiradi,
guruhlar va o'quvchilar ikkala bo'limda umumiy. **Doska** va **Dars jadvali** internet/akkauntsiz, kompyuterning o'zida ishlaydi.

Har bir o'quvchiga guruhga qo'shilganda **6 belgili shaxsiy kod** beriladi (masalan `K7M2QX`). Shu kod bilan u:
- guruhga berilgan testlarni topshiradi;
- davomat QR kodini skanerlab o'zini belgilaydi;
- **O'quvchi portali**da o'ziga berilgan barcha topshiriqlar va natijalarini ko'radi.

Til: yuqori o'ngdagi **UZ / RU / EN / 中文** tugmalari. Tanlangan til barcha bo'limlarda saqlanadi.

## 2. O'rnatish: Firebase (yangi akkaunt)

Firebase bepul "Spark" rejasida ishlaydi; to'lov kartasi kerak emas.

1. https://console.firebase.google.com → yangi Google akkaunt bilan kiring → **Add project** → nom (masalan `laoshi-zhuli`) → Analytics shart emas.
2. Chap menyu **Build → Realtime Database → Create database** → joylashuv (Europe-west1 tavsiya) → **Start in locked mode**.
3. **Rules** varag'ini oching, ichidagini o'chirib, repodagi `database.rules.json` faylining **butun matnini** joylang → **Publish**.
4. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
5. **Authentication → Settings → Authorized domains → Add domain**: `SIZNING-LOGIN.github.io` (GitHub sahifangiz manzili).
6. ⚙️ **Project settings → General → Your apps → `</>` (Web)** → nom bering → **Register app**. Chiqqan `firebaseConfig` qiymatlarini
   `config.js` fayliga ko'chiring:

```js
window.CI_CONFIG = {
  firebase: {
    apiKey: "AIza...", authDomain: "laoshi-zhuli.firebaseapp.com",
    databaseURL: "https://laoshi-zhuli-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "laoshi-zhuli", storageBucket: "laoshi-zhuli.appspot.com",
    messagingSenderId: "...", appId: "..."
  },
  appsScriptUrl: ""     // 12-bo'limdan keyin to'ldiriladi
};
```

> `databaseURL` firebaseConfig'da bo'lmasa, Realtime Database sahifasining tepasidagi manzilni qo'ying.
> Bu qiymatlar parol emas, ular brauzerda baribir ko'rinadi. Himoyani **Rules** ta'minlaydi, shuning uchun 3-qadamni albatta bajaring.

## 3. GitHub'ga joylash

**A. Brauzer orqali (eng oson):** github.com/Darsliklar/laoshi-zhuli → **Add file → Upload files** → ZIP ichidagi barcha fayl va papkalarni
sudrab tashlang → **Commit**. `doska/index.html` taxminan 30 MB. GitHub 100 MB gacha ruxsat beradi, muammo yo'q.

**B. Git orqali:**
```bash
git clone https://github.com/Darsliklar/laoshi-zhuli.git && cd laoshi-zhuli
# ZIP ichidagini shu papkaga ko'chiring
git add . && git commit -m "Laoshi Zhuli" && git push
```

Keyin: repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save**.
1–2 daqiqadan so'ng sayt `https://darsliklar.github.io/laoshi-zhuli/` manzilida ochiladi.

## 4. Birinchi kirish va laoshilar

1. Saytni oching → **Testlar va Hanzi**. Bazada hali hech kim bo'lmagani uchun **"Administrator hisobini yaratish"** formasi chiqadi.
   Uni institutdagi mas'ul shaxs birinchi bo'lib to'ldirsin. Bu forma boshqa hech qachon chiqmaydi.
2. **👩‍🏫 Laoshilar** bo'limi → ism, email, vaqtinchalik parol (tasodifiy yaratiladi: 10+ belgi, kichik harf va raqam) → **Qo'shish**. Chiqqan oynadagi manzil/email/parolni laoshiga yuboring.
3. Laoshi kirgach, yuqori o'ngdagi **⋯ → 🔑 Parolni almashtirish** orqali o'z parolini o'rnatadi.
4. Laoshi qatoridagi tugmalar: **Cheklash** (kira olmay qoladi) / **Ruxsat berish**, **⋯** menyusida: parol tiklash havolasi,
   vaqtinchalik parol berish (Apps Script kerak), administrator qilish, o'chirish (korzinkaga).

> O'zi ro'yxatdan o'tish yo'q, hisoblarni faqat administrator ochadi.
> Laoshi o'zini administrator qila olmaydi (qoidalar buni taqiqlaydi).

## 5. Guruhlar va o'quvchi kodlari

**👥 Guruhlar** (Testlar va Davomat ichida bir xil):
1. Guruh nomini yozing → **Guruh yaratish**.
2. Guruhni oching → o'quvchilarni har qatorga bittadan yozing → **Qo'shish va kod berish**.
3. **🖨 Kodlar varag'ini chop etish**: har bir o'quvchi uchun ism, kod va guruh portali QR kodi bor kartochka. Qirqib tarqating.
4. **⋯** menyusi: kodlarni Excel'ga yuklab olish, guruh portali havolasi, nomini/izohni o'zgartirish, **🤝 Hamkor laoshilar**
   (bitta guruhda ikki laoshi dars bersa, ikkalasi ham boshqaradi), arxivga olish, o'chirish.
5. O'quvchi qatorida: ✏️ ismini o'zgartirish, 🔁 yangi kod (eski kod ishlamay qoladi), 🗑 guruhdan chiqarish (eski natijalari saqlanadi).

**📊 Qachondan beri keladi va davomat.** Guruhlar → guruh yonidagi «⋯» → «Qachondan beri keladi, davomat %». Har o'quvchining boshlagan sanasi, qancha vaqt o'tgani va davomat foizi chiqadi. Sana avtomatik (tizimga qo'shilgan kun yoki birinchi kelgan dars). Oldinroq boshlagan bo'lsa, ✏️ bilan to'g'rilang.

**🔁 Guruhni boshqa laoshiga o'tkazish.** Guruhlar → guruh yonidagi «⋯» → «Boshqa laoshiga o'tkazish». Laoshi o'z guruhini taklif qiladi, yangi laoshiga Telegramda va Kabinetda «Qabul qilaman / Yo'q» so'rovi boradi. U tasdiqlagachgina guruh o'tadi, so'rov 7 kun amal qiladi. Admin istalgan guruhni darhol o'tkaza oladi (Kabinet → «Guruhni boshqa laoshiga o'tkazish»). Moderatorga ham shu huquqni berish: Sozlamalar → Xodimlar → xodim → «🛡 Admin bo'limlarini ochish» → «🛡 Guruhlar». Guruh, o'quvchilar, kodlar, davomat va guruh chati o'tadi, eski laoshining testlari o'zida qoladi.

**🔎 O'quvchini topish.** Kabinet tepasidagi qidiruvga ism yozing (kamida 2 harf). Topilgan o'quvchini bossangiz, guruhi, davomati va qachondan beri kelishi chiqadi. Admin hamma guruhdan, laoshi o'z guruhlaridan topadi.

**🧬 Guruhlarni birlashtirish (admin).** Guruhlar → eski guruh yonidagi «⋯» → «Boshqa guruhga qo'shib yuborish». Yangi guruhni tanlang va ro'yxatni tekshiring: ikkala guruhda bor o'quvchi «Shu odam» deb belgilanadi, bir ismli boshqa odam bo'lsa «Yangi o'quvchi»ni tanlang. Eski guruh o'chmaydi, arxivga tushadi. Takrorlar birlashgach qayta ajratib bo'lmaydi.

**🐞 Muammo bor.** Istalgan sahifada «Yo'riqnoma» tugmasi → «Muammo bor». Nima ishlamaganini yozing, xohlasangiz skrinshot qo'shing. Adminga Telegramda boradi, hal bo'lgach sizga xabar keladi.

**🗂 Pinyin jadvali.** Kabinet → «Pinyin jadvali» (o'quvchida: HSK Xotira bosh sahifasi). Bo'g'inni bossangiz, 4 ohangda o'qiladi. Chapdagi undosh yoki tepadagi unlini bossangiz, butun qator yoki ustun o'qiladi; «Pauza bilan» tanlansa, sinf ortidan takrorlaydi. Darsda «Katta ekran» va «🎲 Tasodifiy»: o'quvchi avval o'qiydi, keyin «Tekshirish» bosiladi. «🎙 O'zim aytaman» o'quvchining ohang chizig'ini namuna bilan yonma-yon ko'rsatadi. «Chop etish» ikki betli A4 jadval beradi.

**📤 Pinyin testi yuborish.** Pinyin jadvali → «Test yuborish» (yoki Kabinet → Vazifalar → «Pinyin testi yuborish»). Guruh, bo'lim, savollar soni va muddatni tanlang, «Sinab ko'rish»da o'zingiz ko'ring, keyin yuboring. Guruh Telegramga ulangan bo'lsa, havola o'sha yerga boradi, ulanmagan bo'lsa «Havola»ni o'zingiz yuborasiz. «📊 Natijalar»da har kimning birinchi natijasi, eng yaxshisi va necha marta topshirgani, pastida esa guruh eng ko'p adashgan bo'g'inlar ko'rinadi.

**👂 O'xshash tovushlar.** HSK Xotira → «O'xshash tovushlar» yoki pinyin darslari ichida. Laoshi shu sahifada guruhini tanlasa, qaysi juft qiyin ekanini va kim qiynalayotganini ko'radi.

**🪟 Oddiy va to'liq rejim.** Kabinet tepasidagi «Oddiy / To'liq». Oddiy rejimda oltita katta tugma: davomat, vazifa berish, slaydlar, test, guruhim va hammasi. Xitoy tilida ishlaydigan laoshida boshida oddiy rejim turadi, tanlov shu qurilmada saqlanadi.

## 6. Testlar va Hanzi

Test va Hanzi endi **bitta tushuncha: "topshiriq"**. Bitta topshiriqda oddiy savollar va ieroglif savollari aralash bo'lishi mumkin.

### Yangi topshiriq
**➕ Yangi** →
- **Nomi**, ixtiyoriy izoh.
- **Kim topshiradi**: *Ochiq havola* (o'quvchi ismini yozadi) yoki **guruh** (faqat ro'yxatdagilar shaxsiy kodi bilan; natijalar ismga aniq bog'lanadi).
- Boshlanish/tugash vaqti (ixtiyoriy).
- **Topshiriq turi — tayyor sozlamalar**: 📝 Oddiy test · 🎓 Imtihon · 🏋️ Mashq · 🏠 Uy vazifasi · ✍️ Hanzi mashqi.
  Bittasini tanlang, keyin pastdagi **Sozlamalar**da istalgan bandni alohida yoqing/o'chiring.

### Savol turlari
| Tur | Qanday tekshiriladi |
|---|---|
| 🔘 Bitta javob | tanlangan variant |
| ☑️ Bir nechta javob | hammasi to'g'ri bo'lsa ball (yoki *qisman ball* sozlamasi) |
| ⚖️ To'g'ri / Noto'g'ri | — |
| ✏️ Qisqa javob | qabul qilinadigan javoblar ro'yxati (katta-kichik harf, tinish belgilari e'tiborga olinmaydi) |
| ✍️ Ieroglif yozish | HanziWriter chiziqma-chiziq tekshiradi; erkin yozuvni laoshi baholaydi |
| ⌨️ Ieroglif kiritish | ieroglif matn sifatida |
| 🔤 Pinyin | `nǐ hǎo` = `ni3 hao3`; ton majburiyligi sozlanadi |
| 🌐 Tarjima | bir nechta to'g'ri tarjima (`;` bilan) |
| 🔊 Diktant | so'z qurilma ovozida o'qiladi, o'quvchi ieroglifda yozadi |

Har bir savolga ball, rasm (havola), tartib (↑↓), nusxa (⧉) beriladi.

### Savollarni tez kiritish
- **📥 Matn / fayldan**: savollar `---` bilan ajratiladi, to'g'ri variant oldiga `#` qo'yiladi. Bir nechta `#` bo'lsa, ko'p javobli savol bo'ladi.
  Variantlar `To'g'ri`/`Noto'g'ri` bo'lsa, tf savol. `= javob` qatorlari qisqa javobli savol yasaydi. CSV: `Savol, A, B, C, D, To'g'ri`
  (oxirgi ustun `B` yoki `A,C`). Namuna fayllar tugmalari bor.
- **汉字 So'zlar bazasidan**: so'zlarni tanlang, savol turlarini belgilang. Har bir so'z × tur uchun savol avtomatik yasaladi.
- **📖 So'zlar** bo'limi: umumiy lug'at (ieroglif, pinyin, tarjima, HSK, teglar), CSV import/eksport, HSK 1 namuna so'zlari.

### Saqlash va tarqatish
**▶ Saqlash va ochish** bosilgach havola va QR chiqadi: **⛶ Katta QR** proyektorda ko'rsatish uchun.
Guruhli topshiriq o'quvchi portalida ham avtomatik ko'rinadi.

Ro'yxatdagi **⋯** menyusida: tahrirlash, ko'rib chiqish (o'quvchi ko'zi bilan, javoblar saqlanmaydi), yopish/ochish, nusxa, **🖥 Sinfda ko'rsatish**
(ieroglif kartochkalari, ovoz, chiziq tartibi animatsiyasi), **🖨 Qog'ozga chop etish** (javoblar kaliti alohida varaqda), o'chirish (korzinkaga).

**🌐 Kutubxona**: administrator topshiriqni umumiy qiladi, boshqa laoshilar **⧉ Nusxa olish** bilan o'ziga oladi.

## 7. Himoya (antichit) va blokdan chiqarish kodi

**Sozlamalar → 🛡 Himoya**:

| Sozlama | Ma'nosi |
|---|---|
| **O'quvchi testdan chiqib ketsa** | *Hech narsa qilmaslik*: chiqishlar faqat sanaladi. *Ogohlantirish*: oyna chiqadi, N-chiqishda blok. *Darhol bloklash*: birinchi chiqishdayoq blok |
| **Nechanchi chiqishda bloklansin** | Ogohlantirish rejimida. `0` = hech qachon bloklanmaydi |
| **Blokdan chiqarish kodi** | Yoqilgan bo'lsa, bloklangan o'quvchi **laoshi aytgan 4 xonali kod**ni kiritib, o'zi davom etadi. Laoshi ruxsatini kutish shart emas |
| **To'liq ekran majburiy** | To'liq ekrandan chiqish ham "chiqib ketish" hisoblanadi |
| **Nusxalash va qo'yishni taqiqlash** | Matnni belgilash, Ctrl+C/V va o'ng tugma o'chiriladi |

Kod muharrirda (🔁 bilan yangilanadi) va **📊 Natijalar** sahifasining tepasida katta harflarda ko'rinadi.
Kod serverda tekshiriladi: o'quvchi uni brauzer kodidan topa olmaydi.

Bloklangan o'quvchini laoshi **📊 Natijalar** sahifasidagi **🔓 Ruxsat** tugmasi bilan ham ochadi, yoki **Hammasini ochish** bilan barchasini birdaniga.
Ruxsat berilganda o'quvchi sahifasi o'zi ochiladi, yangilash shart emas.

Boshqa sozlamalar: vaqt, urinishlar soni, savollar/variantlarni aralashtirish, savollarni bittadan ko'rsatish (orqaga qaytish ruxsati bilan),
ball va to'g'ri javoblarni ko'rsatish (*darhol / test yopilgach / yo'q*), maksimal ball, baho mezoni (`86=5` kabi), ieroglif sozlamalari
(ton majburiyligi, ruxsat etilgan xatolar, necha xatodan keyin ko'rsatma, 田/米 katakcha).

## 8. Natijalar, tekshirish, Excel

**📊 Natijalar** → topshiriqni tanlang:
- **Jonli** jadval: holat (ishlamoqda / bloklangan / tugatdi / vaqt tugadi), jarayon, chiqishlar soni ⚠️, vaqt, ball.
  **⋯**: majburan yakunlash, +5 daqiqa, qayta topshirishga ruxsat, o'chirish.
- **🔍** — batafsil: har bir savolda o'quvchi javobi, to'g'ri javob, avtomatik baho. Laoshi ✓/✗ bilan bahoni o'zgartiradi, izoh yozadi,
  **Bahoni saqlash** yoki **Qayta ishlashga qaytarish** (o'quvchi javoblarini tuzatib qayta yuboradi). Ieroglif yozuvlari rasm sifatida ko'rinadi.
- **Savollar tahlili**: har bir savolga to'g'ri javob foizi va ko'p uchragan xato javob. Eng qiyin savollar tepada.
- **Tekshirish**: ieroglif yozish savollari bor, hali tekshirilmagan natijalar.
- **⬇ Excel**: 1-varaq — umumiy natijalar; 2-varaq — har bir savolga javoblar (✓/✗).

Apps Script sozlanmagan bo'lsa, natijalarni laoshi paneli **avtomatik** hisoblaydi (panel ochiq turganda).
**🧮 Qayta baholash** hammasini qayta hisoblaydi.

## 9. Davomat

**Davomat** bo'limi → **✅ Dars**:
1. Guruh, sana va dars raqamini tanlang (kuniga bir nechta dars bo'lsa, 2-dars, 3-dars).
2. **📱 QR bilan belgilash** → mavzu (ixtiyoriy), *necha daqiqadan keyin "kechikdi"*, *QR necha daqiqadan keyin yopilsin* → **Boshlash**.
3. Ekranda katta QR chiqadi va **har 15 soniyada almashadi**. O'quvchi telefon kamerasi bilan skanerlaydi → shaxsiy kodini kiritadi
   (birinchi marta; keyin telefon eslab qoladi) → **Belgilanish**. Laoshi ekranida ism shu zahoti paydo bo'ladi.
4. Qo'lda: har bir o'quvchi yonida **✓ Keldi / K Kechikdi / ✗ Kelmadi / S Sababli**, 📝 izoh. **✓ Hammasini "keldi"** tugmasi ham bor.
5. **⏹ Darsni yakunlash**: QR o'chadi, belgilanmaganlarni "kelmadi" deb belgilash taklif qilinadi.

Nega aldab bo'lmaydi:
- QR rasmini uydagi do'stga yuborsa, u ochguncha QR eskirgan bo'ladi.
- Har bir o'quvchi faqat o'z kodi bilan belgilanadi.
- Vaqt server bo'yicha yoziladi, kechikish chegarasidan keyin faqat "kechikdi" deb yoziladi.
- Bitta telefondan bir necha o'quvchi belgilansa, laoshi ro'yxatida ⚠️ belgisi chiqadi.

**📒 Jurnal**: oy bo'yicha jadval (o'quvchi × sana), har bir katakni bosib o'zgartirish, davomat foizi, **⬇ Excel** (izohlar alohida varaqda).
**📊 Hisobot**: tanlangan davr uchun barcha guruhlar bo'yicha statistika va davomati 75% dan past o'quvchilar ro'yxati.

### 💰 To'lovlar (faqat administrator)

Bu yorliqni **faqat administrator** ko'radi. Oddiy laoshilar ham, o'quvchilar ham ko'rmaydi: Firebase qoidalari bu ma'lumotni
boshqalarga umuman bermaydi (shuning uchun `database.rules.json` ni yangilash shart — pastga qarang).

1. **Oy** — ← va → tugmalari bilan tanlanadi. Har bir oy **alohida** saqlanadi.
2. **Guruh** — *Barcha guruhlar* tanlansa, umumiy jadval chiqadi: har bir guruhda nechta o'quvchi to'lagan, qisman to'lagan,
   to'lamagan, ozod; tushgan summa va qarz. Guruh qatorini bosing — o'sha guruh ochiladi.
3. Guruh ichida avval **Oylik to'lov** miqdorini kiriting → **Saqlash**. U shu oy va keyingi oylarga qo'llanadi;
   o'tgan oylardagi narx o'zgarmaydi.
4. Har bir o'quvchi yonida:
   - **✓ To'ladi** — bir bosishda "to'lagan" (oylik to'lov miqdori, bugungi sana);
   - **📝** — faqat izoh qo'shish (masalan, "otasi bilan gaplashildi, 1-dekabrgacha");
   - **✎ Tahrirlash** — holat (*To'lagan / Qisman / To'lamagan / Ozod*), miqdor, to'lov sanasi va izoh.
     Miqdor yozilganda holat o'zi tanlanadi (to'liq → to'lagan, kamroq → qisman). Yozuvni o'chirish ham shu yerda.
5. Izoh ostida kim va qachon kiritgani ko'rinadi.
6. **Faqat to'lamaganlar** — ro'yxatda faqat qarzdorlar qoladi. **⬇ Excel** — oy hisobi (umumiy varaq + har bir guruh alohida varaqda).

Eslatma yuborish hozircha yo'q.

## 10. O'quvchi uchun

- **Test**: laoshi bergan havola yoki QR → (guruhli bo'lsa) shaxsiy kod → **Boshlash**. Javoblar har bosishda saqlanadi.
  Internet uzilsa yoki telefon o'chsa, xuddi shu qurilmada havolani qayta ochsangiz, test davom etadi.
- **O'quvchi portali**: bosh sahifa → **Kod bilan kirish** → kod. Barcha topshiriqlar: yangi / boshlangan / topshirilgan / qayta ishlash, ballar.
- **Davomat**: dars boshida ekrandagi QR'ni skanerlang.

## 11. Doska va Dars jadvali

**Interaktiv doska** (TeachBoard Studio) to'liq kompyuterda ishlaydi: fayllar internetga yuklanmaydi. Xitoy tili qo'shildi.
Portalda tanlangan til doskaga o'tadi. Pastki chap burchakdagi logo bosh sahifaga qaytaradi. Qo'l harakati bilan boshqarish uchun
birinchi marta MediaPipe fayllari kerak, doska o'zi ko'rsatma beradi.

**Dars jadvali** (Smart Schedule Builder) ham brauzerda ishlaydi (localStorage). Muntazam **JSON backup** oling.
Bir nechta kompyuterda umumiy ishlash uchun ichidagi "Umumiy saqlash" funksiyasi bor: `jadval/backend/Code.gs` ni
alohida Apps Script sifatida joylab, jadval Sozlamalariga URL kiriting. Bu laoshi-zhuli serveridan alohida.

## 12. Apps Script (bepul server)

Sozlanmasa ham sayt ishlaydi. Sozlansa:
- natija o'quvchiga **darhol** chiqadi, laoshi paneli ochiq bo'lishi shart emas;
- admin **vaqtinchalik parol berish** va o'chirilgan laoshining login hisobini butunlay o'chirish imkoniga ega bo'ladi.

**1) Service account**
1. https://console.cloud.google.com → yuqorida Firebase loyihangizni tanlang.
2. **IAM & Admin → Service Accounts → Create service account** (nom: `laoshi-server`).
3. Rollar: **Firebase Realtime Database Admin** va **Firebase Authentication Admin** → Done.
4. Hisobni oching → **Keys → Add key → Create new key → JSON**. Fayl yuklanadi, uni hech kimga bermang.

**2) Apps Script**
1. https://script.google.com → **New project** → `Code.gs` ichini o'chirib, repodagi `apps-script/Code.gs` ni to'liq joylang.
2. Fayl boshidagi 3 qatorni to'ldiring: `FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY`, `FIREBASE_DB_URL` (config.js dagi bilan bir xil).
3. ⚙️ **Project Settings → Script Properties → Add**: nomi `SERVICE_ACCOUNT_JSON`, qiymati — JSON faylning butun matni.
4. Ro'yxatdan **testSetup** ni tanlab ▷ **Run** → ruxsat bering → *Execution log*da ✅ belgilar chiqishi kerak.
5. **Deploy → New deployment → ⚙️ Web app** → *Execute as: Me*, *Who has access: Anyone* → **Deploy** → URL'ni nusxalang.
6. `config.js` → `appsScriptUrl: "https://script.google.com/macros/s/…/exec"` → GitHub'ga qayta yuklang.

Kod o'zgarsa: **Deploy → Manage deployments → ✏️ → Version: New version** (URL o'zgarmaydi).

## 13. Administrator

- **📋 Barcha testlar**: barcha laoshilarning topshiriqlari, filtrlar, natijalar soni.
- **📢 E'lonlar**: barcha laoshilar panelida ko'rinadi.
- **🧾 Qaydlar**: kim, qachon, nima qildi. Qidiruv, filtr, CSV/JSON. Jurnalni faqat qo'shish mumkin, laoshi o'z izini o'chira olmaydi.
- **🗑 Korzinka**: o'chirilgan topshiriqlar (natijalari bilan), natijalar, guruhlar, hisoblar, e'lonlar 90 kun saqlanadi, ↺ tiklanadi.
  Laoshi faqat o'z korzinkasini ko'radi.
- **💾 Zaxira**: butun bazani bitta JSON faylga yuklab olish va undan tiklash. Login/parollar Firebase Authentication'da turadi va faylga kirmaydi.
- **📦 Eski "Laoshi Test" dan ko'chirish**: eski saytning 💾 Zaxira bo'limidan olingan JSON. Quyidagilar ko'chadi:
  - testlar;
  - Hanzi guruhlari (o'quvchi kodlari **o'zgarmaydi**);
  - so'zlar va Hanzi topshiriqlari.

  Egasi email bo'yicha topiladi, shuning uchun avval laoshilarni xuddi o'sha emaillar bilan oching. Eski o'quvchi natijalari ko'chmaydi,
  ularni eski saytdan Excel'ga saqlab oling.
- **🔐 Kirishlarim** (⋯ menyusida): qachon, qaysi qurilma/brauzer/IP dan kirilgan.

## 14. Xavfsizlik

Firebase emulyatorida haqiqiy hujum urinishlari bilan tekshirilgan:
- O'quvchi **to'g'ri javoblarni o'qiy olmaydi**: ular alohida `testKeys` bo'limida, faqat egasi va admin uchun ochiq.
- O'quvchi **o'ziga ball yoza olmaydi**: natija alohida `results` bo'limida, uni faqat laoshi yoki server yozadi.
- O'quvchi **chiqishlar sonini kamaytira olmaydi** va o'zini blokdan **kodsiz chiqara olmaydi**.
- Guruhli testni **kodsiz** boshlab bo'lmaydi va urinishlar soni server tomonda cheklangan. Vaqt chegarasi ham server vaqti bo'yicha.
- Boshqa o'quvchi nomidan davomat belgilab bo'lmaydi. Eskirgan QR ishlamaydi.
- O'quvchi kodlari ochiq saqlanmaydi, faqat SHA-256 xeshi ochiq.
- Laoshi o'zini admin qila olmaydi. Cheklangan laoshi hech narsa yoza olmaydi.

Qoidalarni o'zgartirish: `tools/build-rules.py` va `tools/rules-laoshi.py` → `python3 tools/build-rules.py` → yangi `database.rules.json` ni Firebase'ga joylang.

## 15. Ko'p so'raladigan savollar

**Firebase bepul rejasi yetadimi?** 7–8 laoshi va ~200 o'quvchi uchun saqlash (1 GB) va trafik (oyiga 10 GB) bemalol yetadi.
Asosiy cheklov — **bir vaqtda 100 ta ulanish** (har bir ochiq varaq = 1 ulanish). Sayt buni tejaydi: o'quvchi davomatga belgilangach,
testni yuborib natijasini ko'rgach yoki portalda ro'yxatni ochgach, uning sahifasi bazadan avtomatik uziladi. Bir nechta guruh bir vaqtda
katta imtihon topshiradigan bo'lsa, loyihani **Blaze** rejasiga o'tkazing (bepul limitlar o'sha-o'sha, ulanishlar 200 000 gacha;
bu hajmda to'lov amalda 0). Google Cloud'da byudjet ogohlantirishini qo'yib qo'ying. Holatni Realtime Database → **Usage** da kuzatasiz.

**"Ruxsat yo'q (Database Rules)" xatosi.** `database.rules.json` Firebase'ga joylanmagan yoki eski. 2-bo'lim, 3-qadam.

**Kirishda "auth/unauthorized-domain".** Firebase → Authentication → Settings → Authorized domains ga `…github.io` ni qo'shing.

**O'quvchi kodini unutdi.** Guruhlar → o'quvchi qatoridagi kodga qarang yoki 🔁 bilan yangisini bering.

**Natija o'quvchiga chiqmayapti.** "Ball ko'rsatilsinmi" sozlamasini tekshiring. Apps Script yo'q bo'lsa, laoshi Natijalar sahifasini ochganda hisoblanadi.

**Ieroglif yozish maydoni yuklanmayapti.** HanziWriter internetdan (jsDelivr) yuklanadi. Internet bo'lmasa, maydon avtomatik
erkin yozish rejimiga o'tadi va uni laoshi baholaydi.

**Telefon ovozi xitoychani o'qimayapti.** Telefonda xitoy (zh-CN) ovozi o'rnatilmagan. Sozlamalar → Til → Matnni ovozga aylantirish.

**Doska juda sekin ochiladi.** Fayl 30 MB, birinchi ochilishda yuklanadi, keyin brauzer keshlaydi.

## 15a. Qog'oz test va telefon kamerasi (`qogoz/`)

1. Kabinet → «Qog'oz testni kamera bilan tekshirish» → «＋ Varaq». HSK darajasini yoki o'z shabloningizni tanlang, to'g'ri javoblarni bosing yoki bittada yozing (`√×ACB…`, bir nechta javob: `(AC)`). «✏️ Varaq tuzilishi»da istalgan joyga savol qo'shasiz: √ ×, 对 错, A B C, A–F, A–J, bir nechta javob, tartib, yozma qator. «💾 Shablon qilib saqlash» tuzilishni keyingi safarga qoldiradi.
   Ko'rinish ikki xil: «Rasmiydagidek» va «Ixcham» (bir bet). HSK 1–6 rasmiy 答题卡 joylashuvida chiqadi (HSK 4–6 ikki betli, insho uchun 格子). Tuzilishni o'zgartirsangiz yoki o'zingiz tuzsangiz (masalan, yangi HSK uchun), blanka o'sha-o'sha qoladi, ichidagi savollar o'zi qayta joylashadi; sig'magan yozma savollar orqa betga o'tadi. Tekshirishda oldi betidan keyin darrov orqasini ko'rsating.
   Ikki betli varaqni chop etish: «1. Oldi betlari», keyin qog'ozlarni toza tomoni bilan qayta qo'yib «2. Orqa betlari». Orqa betlar hammaga bir xil, tartibi muhim emas. Printer o'zi ikki tomonlama bo'lsa, «duplex» tugmasi bor.
   Har mashq imtihoni — alohida sessiya: o'z kodi, raqamlari va varaqlari. Imtihondan ochilgan kamera boshqa sessiya varag'ini olmaydi. Varaq chop etilgach tuzilishini o'zgartirsangiz, yangi sessiya ochiladi, eskisi qoladi. «🔁 Shu varaqdan yangi sessiya» varaq va javoblarni ko'chiradi; «🔒 Sessiyani yakunlash» kamera va tahrirlashni yopadi (qayta ochsa bo'ladi).
2. «🖨 Varaq»: har bir o'quvchiga ismi yozilgan varaq. Printerda A4, 100% masshtab.
   Qisqa testga «½ · 1 qog'ozda 2 ta»: bitta A4 ikki o'quvchiga bo'linadi. «Shu qog'ozga ikkinchi test» tanlansa, bitta o'quvchiga ikkala test bitta qog'ozda chiqadi va kesilmaydi: kamera ikkalasini bir kadrda o'qib, har birini o'z jadvaliga yozadi (75 tagacha savol sig'adi).
   «📤 Telegram»: varaq PDF bo'lib o'zingizga, adminga yoki guruh chatiga boradi. Guruhga doim ismsiz varaq ketadi.
   Adminga, guruhga va o'quvchilarga (ruxsatnoma, natija) yuborishda uch tanlov bor: 🔔 hozir, 🔕 ovozsiz, ⏰ rejalashtirish (Toshkent vaqti). Jim vaqtda (22:00–07:00) rejalashtirish ertalab 08:00 ga tayyor turadi. Rejani shu oynada bekor qilasiz.
   Xabar ostida tugma boradi: varaq bilan «📷 Tekshirish» (telefonda bossangiz, kamera ochiladi), ruxsatnoma va natijada «📊 Natijani ko'rish». Guruhga ketgan varaqda tekshirish tugmasi yo'q, chunki u laoshi hisobini so'raydi.
   Ro'yxatda «Mening testlarim» va «🏫 Kutubxona» bor, HSK darajasi bo'yicha dars tartibida turadi.
3. O'quvchilar kataklarni 2B qalam bilan to'liq bo'yaydi.
4. Telefonda «📷 Tekshirish»: varaqni to'liq kadrga oling. Signal chiqsa, ball Natijalar jadvaliga yozilgan bo'ladi. Aniq ko'rinmagan katakni sahifa so'raydi. Yozma savollarni surat bo'yicha o'zingiz baholaysiz.
   Suratga olib qo'yganingiz bo'lsa: «🖼 Rasmdan tekshirish», bir nechta suratni birdan tanlasangiz bo'ladi. Varaq to'liq, 6 ta qora kvadrati bilan ko'rinsin.

Varaq surati bazaga yozilmaydi. Mashq imtihonida ikki narsa skanerlagan qurilmaning o'zida vaqtincha turadi: yozma javob qatorlari (natija e'lon qilinganda yoki 30 kunda o'chadi) va varaq nusxasi (ustida to'g'ri/xato belgilangan; «📤 Nusxalarni Telegramimga» bosilganda zip bo'lib o'zingizning Telegramingizga boradi va qurilmadan o'chadi, yuborilmasa 30 kunda). Varaq chop etilgandan keyin testga savol qo'shilsa yoki olib tashlansa, eski varaq mos kelmaydi. HSK varag'i mashq uchun, rasmiy blank emas.

### Mashq HSK imtihoni (kod va raqam bilan)

1. Kabinet → «Mashq HSK imtihoni». Daraja, sana, xonalar, guruhlar va mehmonlarni tanlab saqlang. Tizim imtihon kodini (`M4-38215`), har kimga 考生序号 va natija parolini beradi. Berilgan raqam keyin o'zgarmaydi.
2. «🎫 Ruxsatnoma»ni chop eting yoki botdan yuboring (admin). «📋 Imzo ro'yxati» har xona uchun alohida chiqadi.
   «📦 Imtihon paketi» hammasini xonama-xona tayyorlaydi: nazoratchi varag'i, imzo ro'yxati, ruxsatnomalar, zaxirasi bilan javob varaqlari (oldi, keyin orqa).
3. Imtihon kuni: «🚪 Qabul»da kelganlarni belgilang (Android Chrome'da ruxsatnoma QRini skanerlash ham bor). «🖥 Imtihon ekrani»ni proyektorga chiqaring: bo'limlar rasmiy HSK vaqti bilan o'zi almashadi, MP3 tanlansa tinglash audio bilan birga tugaydi.
4. «🖨 Javob varag'i»: hamma uchun bir xil varaq, o'quvchi raqamini o'zi bo'yaydi. Kamera uni raqamidan taniydi. Raqam noto'g'ri yoki takror bo'lsa, sahifa sizdan so'raydi.
5. Yozma javoblarni «✍️» bilan baholang (skanerlagan qurilmada javobning surati ham chiqadi) va «📢 E'lon qilish»ni bosing. O'quvchi `natija/` sahifasida kod, raqam va parol bilan faqat o'z natijasini ko'radi. O'tish chegarasi 60%, imtihon sozlamasida o'zgaradi.
6. «📊 Savollar tahlili»: eng qiyin savollar, ko'p tanlangan xato javob, guruhlar taqqosi. «🧾 Natija varag'i»: telefoni yo'qlarga qog'ozda.

### HSK ro'yxati (批量报名表)

Kabinet → «HSK ro'yxati (报名表)». Rasmiy ro'yxat fayli bilan ishlaydi.

1. Ro'yxat uch yo'l bilan yig'iladi: «📥 Fayldan» (.xls, .xlsx), «👥 Bazadan» (guruh yoki alohida o'quvchi, HSK darajasi bo'yicha), «✍️ Qo'lda». Har daraja alohida ro'yxat.
2. ⚠️ belgisi yetishmagan yoki noto'g'ri maydonni ko'rsatadi. «🪄 Bo'shlarini birdan to'ldirish» fuqarolik, ona tili va turini hammaga qo'yadi (O'zbekiston 545, o'zbek tili 495).
3. «⬇️ .xls yuklab olish»: rasmiy shablonning o'zi to'ldiriladi, varaq nomlari, sarlavha va tanlov ro'yxatlari o'zgarmaydi.
4. «🎓 Shu ro'yxatga mashq imtihoni» yoki imtihon formasidagi «📥 报名表 dan olish» / «👥 Bazadan tanlash»: qatnashchilar tanlanadi. Ismi bazadagi bitta o'quvchiga mos kelsa, unga bog'lanadi, qolganlari mehmon bo'ladi.

Hujjat raqami, tug'ilgan sana va telefon serverga yuborilmaydi va brauzerda saqlanmaydi: oynani yopishdan oldin faylni yuklab oling.

### Tayyor mock testlar

Kabinet → «Tayyor mock testlar» (yoki Qog'oz test sahifasida «📚»). Hozircha faqat adminga ochiq.

1. «＋ Test yuklash»: savollar PDFini tanlang (15 MB gacha), kerak bo'lsa audio matni va javoblar PDFini ham. Keyin tanlanadi: imtihon HSK 2.0 yoki 3.0, daraja, javob varag'i eski, yangi namuna yoki qo'lda, nomi, bo'lim vaqtlari, to'g'ri javoblar. Yozma savollarga namuna javob yozsangiz, baholashda surat yonida chiqadi. PDF tuzilishi tanish bo'lsa, daraja, vaqt va javoblar o'zi to'ladi, saqlashdan oldin ko'zdan kechiring.
2. PDF oxiridagi eski javob varag'i olib tashlanadi: «Savollar nechanchi betgacha». O'rniga kamera o'qiydigan varaq qo'yiladi.
3. «🎓 Imtihon ochish»: tuzilish va kalit tayyor, sana va guruh tanlanadi. Imtihon sahifasida «📑 Savollar + javob varag'i» bitta PDF bo'lib yuklanadi (ikki tomonlama chopga mos).
4. Boshqalarga ochish: har testda «Kimga ochiq» → «Hamma laoshilar». Bitta laoshiga: Huquqlar → «Mock testlar» (ko'rish) yoki «Mock test yuklash» (o'zinikini yuklash, 20 tagacha).

### Onlayn topshirish (`imtihon/`)

Bitta imtihonda ba'zilar qog'ozda, ba'zilar onlayn topshiradi, natijalar bitta jadvalga tushadi. Savollar PDFini faqat admin va testga ruxsati bor laoshi oladi.

1. **Fayllar (har testga bir marta).** «Tayyor mock testlar» → testda «🌐 Onlayn fayllar» → «Tayyorlash». Betlar suratga aylanadi, har bet ostida undagi birinchi savol raqami turadi: ko'zdan kechirib, «Shifrlab yuklash»ni bosing. Keyin MP3 ni tanlang: bitta fayl, boshidan oxirigacha, takror va pauzalari bilan, 80 MB gacha. Bir nechta test uchun: «🎧 Audiolar (MP3)» tugmasi, fayllarni birdan tanlaysiz, testini nomidan o'zi topadi (`HSK1_…`, `HSK3_02`). Audio yuklashda o'zi kichrayadi.
2. **Kim onlayn.** Imtihon sahifasi → «🌐 Onlayn»: o'quvchilarni belgilang, tartibni tanlang va saqlang. **Birga** — siz «Boshlash»ni bosasiz, hammada 15 soniyadan keyin bir vaqtda ochiladi. **Erkin** — muddat ichida har kim o'zi boshlaydi, bir marta (audio shart).
3. **Ruxsatnoma.** «🎫 Ruxsatnoma» (chop etish), «📤 Ruxsatnomani botdan» yoki har qatordagi 🔗 (matn va havolani nusxalash). Havolada parol bor: faqat o'sha o'quvchining o'ziga yuboring.
4. **O'quvchi.** Kod, raqam va parol bilan kiradi, vaqt va qoidalarga rozilik beradi, fayllarni yuklaydi, ovozni sinaydi va «Tayyorman»ni bosadi. Roziliksiz savollar ham, fayllar ham ochilmaydi.
5. **Imtihon paytida.** Vaqtni server sanaydi. Internet uzilsa javoblar telefonda turadi va ulangach o'zi yuboriladi. Sizda jonli holat ko'rinadi: 👁 oynadan chiqishlar, 📱 necha marta kirgani, 🕓 kech kelgan javoblar. «+5′», «Tugatish», «↺ boshidan» tugmalari bor, eski javoblar arxivda qoladi.
6. **Tekshirish.** Topshirilganlar imtihon yoki onlayn sahifasi ochiq turganda jadvalga o'zi tushadi. Bitta ieroglif va tartib savollari namunaga qarab tekshiriladi, gap va insholarni «✍️» da o'zingiz baholaysiz.

Audio bo'lmasa, «Birga» tartibda uni o'zingiz qo'yib berasiz (masalan, ovozli chatda). Skrinshotni sayt to'xtata olmaydi: betda o'quvchining ismi va raqami xira turadi. Natijada «onlayn topshirilgan» deb yoziladi.

HSK 5 (3.0) varag'ida insho kataklari 160 va 320 ta: ikkalasi bitta orqa betga sig'ishi uchun.

HSK 4 dagi 排列 savollarini kamera tekshirishi uchun muharrirda «Katakli qilish»ni bosing.

Ballni e'londan keyin o'zgartirsangiz, «Qayta e'lon qilish»ni bosing. Ruxsatnoma va natija mashq uchun, rasmiy HSK hujjati emas.

## 15b. Telefon pult (`pult/`)

Make Easy PPT, doska, «Tanlov va taymer» yoki takrorlash sahifasida «📱 Pult»ni bosing, QR kodni telefon bilan oching va telefonda chiqqan 3 xonali raqamni **kompyuterda** bosing. Boshqa raqamlar begona telefonlarniki. Kompyuter telefonni 12 soat eslab qoladi, «Unutish» tugmasi uzadi. To'liq ekranni telefondan yoqib bo'lmasa (brauzer qoidasi), kompyuterda bir marta bosing.

## 16. Telegram bot (@rest_osbot)

Laoshi ko'p ishni telefondan, botda qiladi. Hammasi Laoshi Zhuli'ga yoziladi. To'liq rasmli qo'llanma (4 tilda): `hsk-xotira/qollanma/oqituvchi.html`.

**Ulanish.** Laoshi Zhuli → yuqoridagi ⋯ menyu → «📲 Telegram bot» → «📨 Telegramni ulash» → botda START → «🔄 Ulandimi? Tekshirish». Til: botda `/til` (o'zbekcha yoki 中文; Telegram tili xitoycha bo'lsa — avtomatik).

| Buyruq | Nima qiladi | Kim uchun |
| --- | --- | --- |
| `/davomat` | Bugungi dars davomati: ism bosilsa ▫️ → ✅ → ⏰ → ❌; «🔒 Yakunlash» — Laoshi Zhuli'ga yoziladi. Guruh chatida ham ishlaydi | Laoshi |
| `/reja` | HSK 1–6 dars rejasi (80 daqiqa), 🧪 test qoralamasi, 🔊 dialog audiosi (HSK 1–3) | Laoshi |
| `/hisobot` | Yangi kelgan, ketgan va ketib qolayotgan o'quvchilar (7/30/90 kun); dushanba 09:00 da o'zi keladi | Laoshi (admin — hammasi) |
| `/sessiyalar` | O'quvchilarning botga ulanishi, keraksiz akkauntni uzish | Laoshi |
| `/sinov`, `/sinovlar` | Kurs o'quvchisi bo'lmaganga muddatli sinov kirishi; uzaytirish/yopish | Admin va ruxsat berilgan laoshi |
| `/testlar` | Bloklangan o'quvchini ochish, +5/+10 daqiqa, qayta topshirish, sozlamalar | Admin |
| `/arizalar` | Saytdagi arizalar: qo'ng'iroq / yangi guruh / mavjud guruhga qo'shish / rad | Admin |
| `/elon` | E'lon: hamma, HSK darajasi yoki guruhlar (guruh chatlariga ham) | Admin |
| `/soatlar` | Har ustozning oylik dars soni, Excel; 1-sanada o'zi keladi | Admin |

**Saytda:** Hisobotlar → «📲 Telegram» — laoshining o'z Telegrami, guruh chatini ulash (`/ulash KOD` guruhga yoziladi) va 4 ta avtomatik xabar kaliti. Admin hammasini «🤖 Bot va avtomatika» da boshqaradi.

**🤖 Guruhlarni botga ulash.** Admin botga shaxsiy chatda `/guruhlar` yozadi: qaysi guruhda bot admin emas, nechta o'quvchi ulangan, egasi va laoshisi kim ekani chiqadi. Guruh tugmasi bosilsa, o'sha guruhga «Botga ulanish» tugmali xabar ketadi.

**🏹 Doggy sarguzashtlari (o'yin).** Botda yoki guruh chatida `/oyin`, yoki HSK Xotira → «Doggy o'yinlari», laoshilar uchun Kabinet → «Dars materiallari». Kod so'ralmaydi. O'quvchi bo'lmaganlar kanalga obuna bo'lsa o'ynaydi.
- HSK 1 va 2 hammaga ochiq, o'quvchining o'z guruhi darajasi ham ochiq. HSK 3: 2500 ball va HSK 2 da 10 ta bosqich; HSK 4: 7000 ball va HSK 3 da 15 ta; HSK 5: 14 000 ball va HSK 4 da 20 ta. Bosqich — bitta dars va bitta o'yin, O'rta yoki Qiyin darajada 80% aniqlik bilan yutilgan. Kuniga ko'pi bilan 3000 ball.
- G'alabadan keyin «Keyingi bosqich» tugmasi hali o'tilmagan o'yinni taklif qiladi. Bitta bosqich bir kunda qayta yutilsa, 3-martadan ball kamayadi: 50%, 25%, keyin 10%. Ertasi kuni yana to'liq.
- Suyakcha g'alaba uchun beriladi va do'konda libos, aksessuarlarga sarflanadi. Ayrim buyumlar faqat yutuq yoki laoshi sovg'asi.
- Laoshiga hamma daraja va buyum ochiq. Sovg'a: o'yin ichida Do'kon → «🎁 O'quvchiga sovg'a berish».
- Guruhda `/oyin` Telegram O'yinini chiqaradi (BotFather'dagi qisqa nomi `doggy`): tugma o'yinni darrov ochadi, kimdir rekordini yangilasa, Telegram'ning o'zi guruhga bir qator yozadi (08:00–22:00).
- Guruh chatiga kuniga bitta «🏆 Bugungi Doggy chempionlari» xabari keladi va o'zi yangilanadi. O'chirish: Bot va avtomatika → «🏹 Doggy chempionlari».
- O'yin balli XP va baholarga qo'shilmaydi.

**Arxiv.** Arxivga olingan guruh bot ro'yxatlarida, «Bir xil ismlilar», «Pauzadagilar» va Telegram bo'limlarida ko'rinmaydi; arxivdan chiqarilsa — yana ko'rinadi.
