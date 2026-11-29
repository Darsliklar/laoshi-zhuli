# Sertifikat generatori

Excel ro‘yxatidan yuzlab sertifikatni (PDF, PNG, JPG, ZIP) bir necha daqiqada yaratadigan veb-ilova.
Hammasi **brauzerda** ishlaydi: server, ma’lumotlar bazasi, API kalit yoki internet kerak emas.
Ishtirokchilar ma’lumoti hech qayerga yuborilmaydi.

- Excel / CSV import (.xlsx, .xls, .csv), ustunlarni avtomatik aniqlash (Ism, F.I.Sh, ФИО, 姓名 …)
- O‘z sertifikat rasmingizni yuklash **yoki** 7 ta tayyor shablondan tanlash
- Vizual muharrir: ism, kurs, sana, QR, logotip, imzo, muhr — sichqoncha bilan sudrash, o‘lchamini o‘zgartirish, aylantirish
- `{{name}}`, `{{course}}`, `{{date}}` … o‘zgaruvchilar, Excel’dagi har bir ustun avtomatik o‘zgaruvchi bo‘ladi
- Sertifikat raqamlari generatori (`CERT-2026-0001`), takroriy raqamlarni bloklash
- Har bir ishtirokchi uchun alohida QR kod va `verify.html` tekshirish sahifasi
- Lotin, kirill va xitoy harflari PDF’da to‘g‘ri chiqadi (shriftlar loyiha ichida)
- UZ / RU / EN interfeys, yorug‘ va qorong‘i rejim, telefon va planshetda ishlaydi

---

## 1. Loyihani yuklab olish

ZIP faylni oching. Ichida shu papka tuzilishi bo‘ladi:

```
index.html          ← asosiy ilova
verify.html         ← sertifikatni tekshirish sahifasi
css/  js/  lib/     ← dastur kodi va kutubxonalar
assets/fonts/       ← shriftlar (Noto Sans, Noto Serif, Noto Sans SC, Montserrat, ...)
sample/sample.xlsx  ← 10 ta ishtirokchili namuna
sample/sample-template.png ← namuna sertifikat foni
```

Kompyuterda sinab ko‘rish uchun `index.html` faylini ikki marta bosib brauzerda ochish kifoya.
(«Namuna rasmdan foydalanish» tugmasi va `verify.html` faqat sayt orqali ochilganda ishlaydi — pastga qarang.)

## 2. GitHub’ga yuklash

1. <https://github.com> saytida ro‘yxatdan o‘ting va **New repository** tugmasini bosing.
2. Nom bering, masalan `certificates`, **Public** ni tanlang va **Create repository** bosing.
3. Ochilgan sahifada **uploading an existing file** havolasini bosing.
4. ZIP ichidagi **barcha fayl va papkalarni** (ZIP’ning o‘zini emas) sudrab tashlang.
   `index.html` repozitoriyning eng yuqori qismida (ildizda) bo‘lishi kerak.
5. **Commit changes** tugmasini bosing.

## 3. GitHub Pages’ni yoqish

1. Repozitoriyda **Settings → Pages** bo‘limiga kiring.
2. **Source**: *Deploy from a branch*, **Branch**: `main`, papka: `/ (root)` → **Save**.
3. 1–2 daqiqadan so‘ng sayt manzili chiqadi: `https://LOGIN.github.io/certificates/`

Barcha yo‘llar nisbiy (relative), shuning uchun boshqa hech narsa sozlash shart emas.

## 4. Excel import qilish

1. **Excel ma’lumotlar** bo‘limiga o‘ting.
2. Faylni maydonga sudrab tashlang yoki bosib tanlang (.xlsx, .xls, .csv).
3. Birinchi qator — sarlavhalar (masalan: `F.I.Sh | Kurs | Daraja | Sana`). Tepada sarlavha ustida jadval nomi bo‘lsa ham dastur uni o‘tkazib yuboradi.
4. Jadvalda kataklarni to‘g‘ridan-to‘g‘ri tahrirlash, qator qo‘shish/nusxalash/o‘chirish, qidirish, saralash va filtrlash mumkin.
5. Xatolar (ism yo‘q, takroriy sertifikat raqami, takroriy qator) qizil/sariq bilan ko‘rsatiladi. Bo‘sh qatorlar avtomatik olib tashlanadi.

Namuna: `sample/sample.xlsx`. CSV fayllar UTF-8 yoki Windows-1251 kodlashda bo‘lishi mumkin.

## 5. Sertifikat yaratish (shablon)

**Sertifikat shabloni** bo‘limida ikki usul bor:

- **A usul — o‘z rasmingiz.** Dizayner tayyorlagan sertifikatni PNG/JPG qilib yuklang (yaxshisi 3508×2480 px — A4, 300 dpi).
  Rasm fon bo‘ladi, sahifa o‘lchami rasm nisbatiga avtomatik moslanadi, ustiga ism, kurs, sana, raqam va QR joylashtiriladi.
- **B usul — tayyor shablon.** Klassik, Akademik, Zamonaviy, Xitoy tili, Konferensiya, O‘quv kursi, Minnatdorchilik yoki bo‘sh sahifa.

So‘ng **Dizayn** bo‘limida:

- elementni **sudrang** — joyini o‘zgartiradi; markazga kelganda qizil chiziq bilan «yopishadi»;
- **burchak/yon kvadratchalar** — o‘lcham; yuqoridagi **doiracha** — aylantirish (Shift — 15° qadam);
- o‘ng paneldan shrift, o‘lcham, rang, qalin/kursiv/tagiga chizilgan, tekislash, harflar oralig‘i, qator balandligi, shaffoflik;
- aniq joylashuv uchun X/Y/eni/bo‘yi **millimetrda** kiritiladi; strelkalar 1 px, Shift+strelka 10 px;
- **«Sig‘masa shriftni kichraytirish»** — uzun ismlar (masalan, «Abdurahmonov Abdulazizxon Abdulloh o‘g‘li») qutidan chiqmaydi;
- Ctrl+Z / Ctrl+Y — bekor qilish/qaytarish, Ctrl+D — nusxa, Delete — o‘chirish;
- yuqoridagi ◀ ▶ tugmalari bilan har bir ishtirokchida qanday chiqishini shu zahoti ko‘rasiz;
- **Umumiy o‘zgartirishlar**: barcha matnlar shriftini/rangini bir bosishda almashtirish, logotipni almashtirish, sahifa o‘lchamini o‘zgartirish (elementlar mutanosib ko‘chadi).

## 6. Maydonlarni moslash

**Maydonlarni moslash** bo‘limida har bir maydon (ism, sertifikat raqami, kurs, daraja, sana, tashkilot, o‘qituvchi, ball, davomiylik) qaysi Excel ustunidan olinishini tanlaysiz. Dastur o‘zbek, rus, ingliz va xitoycha sarlavhalarni o‘zi taniydi.

Excel’dagi **har bir ustun** ham o‘zgaruvchi bo‘ladi: `Shahar` ustuni → `{{shahar}}`, `Hours` → `{{hours}}`.
Qo‘shimcha: `{{today}}`, `{{year}}`, `{{index}}`, `{{total}}`.

**Sertifikat raqami**: avtomatik (`{{PREFIX}}-{{YEAR}}-{{NUMBER}}` → `CERT-2026-0001`) yoki Excel ustunidan. `{{RANDOM}}` qo‘shilsa raqamni taxmin qilib bo‘lmaydi (masalan `CERT-2026-0001-K7PQ2`). Takroriy raqam bo‘lsa, yaratish bloklanadi.

**QR kod**: tekshirish sahifasi havolasi (tavsiya), faqat raqam, boshqa URL yoki ixtiyoriy matn.

## 7. 500 ta sertifikat yaratish

1. **Ko‘rib chiqish** bo‘limida bir nechta ishtirokchini tekshiring (◀ ▶, masshtab 25–150%).
2. **Yaratish** bo‘limida: format **PDF**, natija **ZIP arxiv**, sifat **Standart (150 dpi)** yoki **Yuqori (300 dpi)**.
3. Fayl nomi shabloni: `{{certificate_id}}_{{name}}` → `CERT-2026-0001_Aliyev_Ali.pdf`
   (`\ / : * ? " < > |` kabi belgilar avtomatik olib tashlanadi, bir xil nomlarga `(2)` qo‘shiladi).
4. **SERTIFIKATLARNI YARATISH** tugmasini bosing. Jarayon: «Yaratilmoqda 245 / 500», progress, qolgan vaqt, **Pauza** va **Bekor qilish**.
   Brauzer qotib qolmaydi — sertifikatlar bittadan chizilib, xotira tozalanib boriladi.
5. Oxirida: «Muvaffaqiyatli: 500 · Xato: 0» va ZIP avtomatik yuklanadi.

Bir qismini qayta yaratish uchun **Oraliq** (masalan 120–180) ni tanlang.

## 8. ZIP yaratish

**Natija → ZIP arxiv** tanlansa, barcha PDF (yoki PNG/JPG) fayllar bitta ZIP’ga yig‘iladi — 500 ta faylni alohida yuklash shart emas.
Boshqa variantlar: **Bitta umumiy PDF** (chop etish uchun qulay) va **Alohida fayllar**.

## 9. Tekshirish sahifasi (verify.html)

GitHub Pages’da backend yo‘q, shuning uchun tekshirish bazasi — oddiy `certificates.json` fayl.

1. Maydonlarni moslash → QR kod → «Tekshirish sahifasi havolasi». Manzil: `https://LOGIN.github.io/certificates/verify.html`
   (sayt orqali ochganingizda avtomatik to‘ldiriladi).
2. Yaratish bo‘limida **certificates.json eksport** tugmasini bosing.
3. Faylni GitHub’da repozitoriy ildiziga (`verify.html` yoniga) yuklang: **Add file → Upload files → Commit**.
4. QR kodni skanerlang yoki `…/verify.html?id=CERT-2026-0001` ni oching → **HAQIQIY** yoki **TOPILMADI**.

**Himoyalangan rejim** (standart yoqilgan): JSON ichida ism-familiyalar AES-GCM bilan shifrlangan, kalit — sertifikat raqamining o‘zi.
Faylni yuklab olgan odam ro‘yxatni o‘qiy olmaydi; faqat aniq raqamni bilgan kishi o‘sha bitta sertifikatni ko‘radi.
Raqamlar ketma-ket bo‘lgani uchun ularni taxmin qilish mumkin — maxfiylik muhim bo‘lsa, formatga `{{RANDOM}}` qo‘shing.

Yangi sertifikatlar qo‘shilganda JSON’ni qayta eksport qilib, eski faylni almashtiring.

## 10. Offline rejim

Barcha kutubxonalar (`lib/`) va shriftlar (`assets/fonts/`) loyiha ichida — CDN ishlatilmaydi.
Sahifa bir marta ochilgandan keyin internet uzilsa ham ishlashda davom etadi, loyihangiz brauzerda (IndexedDB) avtomatik saqlanadi.
Loyihani **Sozlamalar → Loyihani eksport** orqali `project.json` qilib saqlab, boshqa kompyuterda import qilishingiz mumkin.

> O‘rnatiladigan ilova (PWA, service worker) va to‘liq offline birinchi ochilish keyingi bosqichda qo‘shiladi.

## 11. Shablonlarni moslashtirish va yangi shablon qo‘shish

**Oddiy yo‘l (kod yozmasdan):** shablonni tanlang → Dizayn’da o‘zgartiring → **Sozlamalar → Loyihani eksport**. `project.json` ichida butun dizayn (fon rasmi, elementlar, shriftlar) saqlanadi — uni istalgan vaqtda import qilasiz.

**Dasturga doimiy shablon qo‘shish:** `js/template.js` faylida `TEMPLATES` massiviga yangi obyekt qo‘shing:

```js
{
  id: 'myschool', name: 'My School', build(l) {
    return { bgColor: '#ffffff', elements: [
      R({ x: 20, y: 20, w: W - 40, h: H - 40, stroke: '#0d9488', strokeWidth: 8 }),     // ramka
      T({ x: 161, y: 150, w: 800, h: 70, text: l.certificate, fontFamily: 'Montserrat', fontSize: 56, bold: true }),
      T({ x: 161, y: 300, w: 800, h: 90, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 72 }),
      T({ x: 211, y: 420, w: 700, h: 40, text: '{{course}}', fontSize: 28 }),
      Q({ x: 950, y: 580, w: 110, h: 110 }),                                             // QR
      IMG({ role: 'logo', x: 60, y: 60, w: 120, h: 90 }),                                // logotip joyi
    ] };
  },
},
```

Koordinatalar A4 albom sahifasida pikselda (1122×794, 96 dpi). So‘ng `js/i18n.js` ga `tpl_myschool: 'Nomi'` ni uch tilda qo‘shing.

---

## Arxitektura

```
index.html ─┬─ js/app.js          sahifalar, navigatsiya, loyiha holati, avtosaqlash
            ├─ js/excel.js        Excel/CSV o‘qish, ustunlarni aniqlash, validatsiya, ID, o‘zgaruvchilar
            ├─ js/template.js     sahifa o‘lchamlari, shriftlar, 7 shablon, YAGONA renderer (canvas)
            ├─ js/designer.js     vizual muharrir: sudrash, o‘lcham, aylantirish, undo/redo, qatlamlar
            ├─ js/qr.js           QR matritsa → canvas
            ├─ js/pdf.js          canvas → PNG/JPG/PDF (jsPDF)
            ├─ js/generator.js    paketli yaratish: progress, pauza, bekor qilish, ZIP (JSZip)
            ├─ js/verification.js certificates.json (AES-GCM) eksport + verify.html mantiqi
            ├─ js/storage.js      IndexedDB (loyiha) + localStorage (sozlamalar)
            ├─ js/i18n.js         UZ / RU / EN matnlar
            └─ js/utils.js        yordamchi funksiyalar, ikonalar
```

- **Bitta renderer** muharrirda, ko‘rib chiqishda, PNG va PDF’da ishlatiladi — ekranda nima ko‘rsangiz, faylda ham shu.
- Sertifikat avval canvas’da chiziladi, keyin PDF’ga rasm sifatida joylanadi. Shu tufayli istalgan yozuv (lotin, kirill, xitoy) aniq chiqadi. Kamchiligi: PDF’dagi matnni belgilab nusxalab bo‘lmaydi.
- Elementlar koordinatasi sahifa birliklarida saqlanadi (millimetrga bog‘langan), shuning uchun 150 va 300 dpi’da joylashuv bir xil.
- Paketli yaratishda **bitta** canvas qayta ishlatiladi, har bir sertifikatdan keyin brauzerga «nafas» beriladi — 1000+ sertifikatda ham sahifa qotmaydi.
- Xavfsizlik: foydalanuvchi ma’lumotlari hech qachon HTML sifatida qo‘yilmaydi (faqat `textContent`), SVG rasmlar rastrlashtiriladi, import qilingan loyihada faqat `data:image/...` rasmlar qabul qilinadi, sahifada qat’iy Content-Security-Policy bor, analitika va kuzatuv yo‘q.

## Kutubxonalar

| Kutubxona | Versiya | Litsenziya | Vazifasi |
|---|---|---|---|
| SheetJS (xlsx) | 0.18.5 | Apache-2.0 | Excel/CSV o‘qish |
| jsPDF | 2.5.2 | MIT | PDF yaratish |
| JSZip | 3.x | MIT / GPLv3 | ZIP arxiv |
| qrcode-generator | 1.4 | MIT | QR kod |
| Noto Sans, Noto Serif, Noto Sans SC, Montserrat, Playfair Display, Lora, Great Vibes, Marck Script | — | SIL OFL 1.1 | Shriftlar (lotin, kirill, xitoy) |

Hammasi `lib/` va `assets/fonts/` papkalarida — tashqi CDN’ga bog‘liqlik yo‘q.

## Sinov natijalari (Chromium, headless)

| Sinov | Natija |
|---|---|
| `sample.xlsx` import (o‘zbekcha sarlavhalar) | 10 qator; F.I.Sh, Kurs, Daraja, Sana, O‘qituvchi, Ball, Soat, Tashkilot avtomatik aniqlandi; Excel sanasi → 20.09.2026 |
| 10 ta → ZIP (PDF) | 10 fayl, nomlar `CERT-2026-0001_Aliyev_Ali.pdf` …, ZIP butun, PDF 297×210 mm |
| 10 ta → umumiy PDF | 10 sahifa |
| 10 ta → ZIP (PNG) | 10 fayl; QR skanerlandi: `…/verify.html?id=CERT-2026-0006` ✔ |
| 100 ta → ZIP (PDF, 150 dpi) | 100 fayl, takrorsiz, ~2,4 s |
| 500 ta → ZIP (PDF, 150 dpi) | 500 fayl, takrorsiz, ~12 s, ~76 MB |
| 500 ta → umumiy PDF | 500 sahifa, ~10 s |
| Xitoycha (李明) va kirillcha ismlar | to‘g‘ri chiqdi |
| verify.html + himoyalangan certificates.json | mavjud raqam → HAQIQIY, noto‘g‘ri raqam → TOPILMADI; JSON ichida ismlar ochiq ko‘rinmaydi |
| Sudrash, o‘lcham, undo/redo | ishladi |
| project.json eksport → import | ma’lumot va fon rasmi tiklandi |
| UZ/RU/EN | barcha sahifalarda tarjimasi yo‘q matn topilmadi |
| Mobil (390 px) | gorizontal skroll yo‘q, menyu ochiladi |
| `file://` orqali ochish | ishlaydi, JavaScript xatolari yo‘q |

Tezlik kompyuterga bog‘liq; 300 dpi taxminan 3–4 barobar sekinroq va fayllar kattaroq.
