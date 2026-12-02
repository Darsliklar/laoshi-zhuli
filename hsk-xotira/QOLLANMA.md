# HSK Xotira O'yini — qo'llanma

## Ishga tushirish
**Kompyuterda (hozircha):** papkani oching va `index.html` faylini Chrome, Edge yoki Safari'da oching.
O'yin, lug'at, takrorlash, import/eksport va saqlash internetsiz ishlaydi.
Ovoz internet bo'lsa Google orqali chiqadi, bo'lmasa qurilmaning o'z xitoycha ovozi bilan.

**To'liq oflayn rejim va telefonga o'rnatish:** papkani https saytga joylang (masalan GitHub Pages).
Sayt bir marta ochilgandan keyin ilova internetsiz ham ochiladi. Eshitilgan ovozlar saqlab qo'yiladi.
Sozlamalar bo'limida butun darajaning ovozini oldindan yuklab olish ham mumkin.
Telefonda brauzer menyusidan "Bosh ekranga qo'shish" tugmasini bosing.

## Fayllar
- `index.html` — ilova
- `js/data.js` — asosiy lug'at:
  - HSK 1–3 — darslik ro'yxati, 1234 yozuv: pinyin, o'zbekcha, inglizcha tarjima va dars raqami
  - HSK 4–6 — 4395 so'z, hozircha faqat inglizcha tarjima bilan
- `js/app.js`, `js/audio.js`, `js/db.js`, `css/app.css` — dastur kodi
- `sw.js`, `manifest.json`, `icons/` — oflayn rejim va o'rnatish uchun

## TXT import formati
```
===== HSK 1 =====

1-dars
你好|nǐ hǎo|salom|hello
王|Wáng|Van (familiya)|Wang (surname)|n
一……就……|yī……jiù……|... bilanoq ...|as soon as|g
学习
```
Ustunlar: iyeroglif | pinyin | o'zbekcha | inglizcha | tur.
Tur: `w` — so'z, `n` — ism yoki joy nomi, `g` — grammatika.
Faqat iyeroglif yozilsa, pinyin va tarjima bazadan olinadi.
JSON ham qabul qilinadi: `hanzi`, `pinyin`, `uz`, `en`, `level`, `lessons` maydonlari bilan.

Qo'shilgan va tahrirlangan so'zlar IndexedDB'da alohida saqlanadi. Asl baza o'zgarmaydi.
"Ma'lumotlar → Asl holatga qaytarish" tugmasi barcha o'zgarishlarni bekor qiladi.

## Profillar (shaxsiy foydalanish)
Birinchi ochilganda ism, avatar, kunlik maqsad va daraja so'raladi.
Har bir o'quvchining o'z sahifasi bor: XP darajasi, ketma-ket kunlar, kunlik maqsad halqasi, haftalik grafik, 12 haftalik faollik va 16 ta yutuq.
Bitta qurilmada bir nechta o'quvchi bo'lishi mumkin ("Profil → O'quvchilar").
Natijalarni faylga eksport qilib, boshqa qurilmada import qilsa bo'ladi.

## Telefonda
- **O'yin paytida:** to'liq ekran rejimi, ekran o'chmaydi.
- **Yon tomonga burilganda:** kartalar ko'proq ustunda joylashadi.
- **Kartochkalarni surish:** o'ngga — "bilaman", chapga — "bilmayman".
- **O'rnatish:** sayt orqali ochilganda Android'da "O'rnatish" tugmasi chiqadi, iPhone'da qanday o'rnatish yo'riqnomasi ko'rsatiladi.

## Mashq turlari (o'yinni sozlash oynasida)
- **🃏 Xotira o'yini:** kartalarni ochib, juftini topish.
- **⚡ Tezkor 60 s:** 60 soniyada iloji boricha ko'p juft topish. Ketma-ket to'g'ri topilsa, ball ×2…×5 ga ko'payadi.
- **🧩 Iyeroglif yig'ish:** iyeroglifni ikki bo'lagidan yig'ish. Bo'laklar va kalitning (部首) o'zbekcha ma'nosi ko'rsatiladi.
- **🎵 Ohangni topish:** so'z eshittiriladi, har bir bo'g'inning ohangini (1–4 yoki yengil) tanlash kerak. Sekin tinglash ham bor.
- **✍️ Yozish:** iyeroglifni to'g'ri tartibda chizish. Kontur va namunani ko'rsatish mumkin, xato qilinganda maslahat chiqadi.

Har bir mashqdagi xatolar "Takrorlash" bo'limiga tushadi va XP hamda kunlik maqsadga qo'shiladi.

## Ovoz
Standart ovoz — Google (onlayn). Internet bo'lmasa, qurilmaning o'z ovozi ishlaydi.
Sozlamalarda Avto, Youdao yoki qurilmadagi istalgan xitoycha ovozni tanlash mumkin.

## Kunlik eslatma (ixtiyoriy)
Sozlamalar → Kunlik eslatma: vaqtni tanlab yoqasiz.
- **Android:** ilova o'rnatilgan bo'lsa, ilova yopiq paytda ham bildirishnoma keladi.
- **iPhone va kompyuter:** ilova ochiq bo'lganda eslatadi va bosh sahifada ogohlantirish chiqadi.

## Telegram
Bosh sahifada, sozlamalarda va har bir natija oynasida @xiaogou_hsk kanalimiz havolasi bor.

## Litsenziyalar
- **Chizish tartibi va iyeroglif tarkibi:** Make Me A Hanzi ma'lumotlari (Arphic PL, LGPL).
- **Yozish mashqi:** Hanzi Writer kutubxonasi (MIT).
- Litsenziya matnlari `LICENSES/` papkasida.

## 👥 Onlayn o'yin (2+ telefon)
Bosh sahifa → "👥 Onlayn". Barcha telefonlarda internet bo'lishi kerak.

**Xona ochish:** rejim, daraja va darsni tanlang → "Xona ochish". Ekranda 4 xonali kod va QR-kod chiqadi.
**Xonaga kirish:** QR-kodni telefon kamerasi bilan skanerlang yoki "Onlayn → Xonaga kirish" ga kodni kiriting.

- **🏁 Poyga** (2+ o'yinchi): hammaga bir xil so'zlar beriladi, har kim o'z telefonida juftlarni topadi.
  - Ekranning yuqorisida jonli reyting turadi.
  - Birinchi tugatgan g'olib bo'ladi, oxirida shohsupa chiqadi.
  - Vaqt chegarasi 90 soniya (12 juftda 150 soniya). Xona egasi "Yana raund" tugmasini bosib, keyingi raundni boshlaydi.
- **🎓 Sinf viktorinasi:** o'qituvchi xona ochadi va savollarni proyektorda ko'rsatadi. O'quvchilar telefonda 4 ta rangli tugmadan javobni tanlaydi.
  - Savol turlari aralash keladi: iyeroglif → ma'no, ma'no → iyeroglif, ovoz → iyeroglif.
  - Tez va to'g'ri javob ko'proq ball beradi (500–1000).
  - Har savoldan keyin javoblar taqsimoti va reyting ko'rsatiladi, oxirida shohsupa chiqadi.

Server — Supabase loyihasi **hsk-xotira** (bepul tarif: bir vaqtda 200 tagacha ulanish).
Bepul loyiha uzoq vaqt ishlatilmasa, Supabase uni to'xtatib qo'yishi mumkin. Shunda supabase.com → hsk-xotira → "Restore" tugmasini bosing.
