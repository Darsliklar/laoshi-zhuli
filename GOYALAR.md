# G'oyalar ro'yxati (backlog)

Bu fayl — kelajakda qilinadigan ishlar ro'yxati. **Bu yerdagi g'oyalar foydalanuvchi aytmaguncha QILINMAYDI.**
Codex / Claude: boshlashdan oldin foydalanuvchidan tasdiq oling. Qilinganini «✅ Qilingan» bo'limiga ko'chiring.

## ⏳ Kutishda (tasdiqlangan g'oya, lekin hali boshlanmasin)

### 1. 🎓 Daraja sertifikati
- Guruh bir darajani tugatganda (masalan, HSK 1 → HSK 2) har bir o'quvchiga QR kodli «HSK 1 kursini tamomladi» sertifikati.
- Sertifikatda davomat va test natijalari ko'rsatiladi.
- **Ro'yxatni admin yoki laoshi tasdiqlaydi** (kim oladi / kim olmaydi), shundan keyin yuboriladi.
- **Imzo joyi bo'sh qoladi** (qo'lda imzolash uchun).
- Asos: `sertifikat/yulduz.html` (QR + `t_star` uslubidagi tekshirish).

### 2. 🏮 Madaniy tadbirlar
- Tadbir (choy marosimi, xattotlik, kino kechasi …) kanalga «Qatnashaman» tugmasi bilan e'lon qilinadi.
- Ishtirokchilar ro'yxati adminga keladi; tadbir kuni eslatma.
- Tadbirdan keyin ishtirokchilarga sertifikat; **imzo bor-yo'qligi har bir tadbirda tanlanadi**.

### 3. 🗂 Laoshi oylik ish hisoboti
- ⚠️ Asosiy qismi **allaqachon bor**: botda `/soatlar` (har ustozning oylik dars soni, o'rinbosarlik bilan, Excel, har oyning 1-sanasida).
- Qo'shilishi mumkin bo'lgan qism: madaniy tadbirlar soati (2-g'oya qilingandan keyin) va guruhlar davomati.

### 4. 🧠 Xato daftari (bot orqali)
- HSK Xotira'da o'yin xatolari va takrorlash qutilari (`mistakes`, `box`, `due`) **allaqachon bor**.
- Yangi qism: Laoshi Zhuli testlaridagi xato so'zlarni ham yig'ish va bot haftada 2 marta shu so'zlardan 5 savollik mashq yuborishi.

### 5. 🧩 Darajani aniqlash testi — 6 darajaga kengaytirish
- Test **allaqachon bor**: `ariza/` (?test=1), savollar `ariza/test-bank.js` (`tools/gen-ariza-test.js` yaratadi). Hozir HSK 1–4 da 45/45/45/30, HSK 5 da 30 savol; **HSK 6 yo'q**.
- Foydalanuvchi 6 daraja uchun savollar faylini yuboradi → shu fayldan bankni yangilash va HSK 6 ni qo'shish.
- ⏳ Fayl kelishini kutyapmiz.

### 6. 👁 Dars kuzatuvi (听课) — faqat admin ko'radi
- Metodist / admin darsga kirib telefonda mezonlar bo'yicha baholaydi: tayyorgarlik, metodika, o'quvchilar faolligi, vaqtni boshqarish (+ izoh).
- Laoshiga fikr boradi; yil oxirida attestatsiya uchun tarix.
- **Natijalar va tarix faqat adminga ko'rinadi.**

### 7. 📂 Testlar papkalari — umumiy va o'zimniki
- HSK 1, HSK 2, HSK 3 va O'zbek tili testlari alohida papkalarga ajratiladi va **hamma laoshiga ochiq** bo'ladi.
- Laoshi kirganda: **«🌐 Umumiy»** va **«👤 O'zimniki»** bo'limlari.
- Admin kirganda: **«👤 O'zimniki»** va **«🗂 Hammasi»**.
- Hozir qisman bor: `laoshi/core.js` — admin testni «🌐 umumiy» (shared) qila oladi, laoshi kutubxonadan nusxa oladi; admin uchun `showAll`. Yetishmaydi: papkalar (daraja bo'yicha), bo'lim nomlari, HSK 1–3 va O'zbek testlarini birdaniga umumiy qilish.

### 8a. 🔐 Yangi qurilmadan kirishni Telegram orqali tasdiqlash
- **Admin yoki laoshi** yangi qurilmadan kirsa, botga «Siz kiryapsizmi? ✅ / ❌» xabari keladi; **tasdiqlanmaguncha ruxsat berilmaydi**.
- Maqsad: parol o'g'irlansa ham begona kira olmasin.

### 8b. 🚨 Shubhali harakat haqida darhol xabar
- Kimdir qisqa vaqtda ko'p o'quvchini o'chirsa, to'lovni o'zgartirsa yoki ko'p kodni yangilasa — adminga **darhol** xabar.
- (Hozirgi kunlik jurnal faqat kechqurun keladi.)

### 9. Oxirgi ro'yxatdan (20-dekabr) yozib qo'yilganlar
- 📖 Darajalangan o'qish (分级阅读): matnlar, pinyin yoqish/o'chirish, so'z bosilsa tarjima, audio.
- 🗣 HSKK tayyorlovi: og'zaki imtihon formatida ovozli javob, laoshi baholaydi.
- 🃏 Anki / Quizlet eksport.
- 🎬 Xitoy film klubi: oldindan so'zlar, keyin muhokama va test.
- 🧭 O'quv yo'l xaritasi (HSK 1 → 6).
- ✅ «Men ... qila olaman» o'z-o'zini baholash.
- 🎟 Qo'shimcha dars (otrabotka) — yozilish, eslatma.
- 🔁 Ketganlarni qaytarish (1–2 oydan keyin taklif).
- 📚 Laoshilar bilim bazasi (ishlanmalar almashish).
- 📦 Darslik buyurtmasi (kim to'ladi, kim oldi).
- Undan oldingi ro'yxatdan: ✍️ onlayn rozilik (qoidalar + to'lov sharti), 🪪 o'quvchi ID kartasi, 🤖 bot FAQ avto-javob, 📅 /bugun, 💵 ish haqi hisobi, 🗓 navbatchilik (值班), 📋 kurs yakunida anonim so'rovnoma, 📈 kanal o'sishi statistikasi.

### 10. Boshqa kutayotgan g'oyalar
- 🔁 Darsdagi so'zlarni 1-3-7 kun keyin botda qaytarish (interval takrorlash).
- 🎯 HSK imtihoniga sanoq va kunlik reja.
- 🤝 «Do'stingni olib kel» taklif havolasi.
- 📋 Guruh to'lsa — kutish ro'yxati.
- 🏆 Guruhlararo oylik kubok.
- 📸 Dars fotosi → admin tasdig'i → kanal.
- 🎯 /mashq — botda 5 savollik viktorina; 🎤 talaffuz vazifasi; 📅 每日一词; 🛡 guruhda anti-spam.

### 11. Telegram guruhini ulash va bot diagnostikasi
- [ ] Har bir guruhda bot a’zoligini, chiqarilganini, administrator maqomini va kerakli huquqlarini ko‘rsatish. Yetishmayotgan huquqlarni alohida sanash.
- [ ] Botni laoshi qo‘shsa yoki admin qo‘shgan guruhda biriktirilgan laoshi bo‘lsa, guruhga ulash kodini o‘sha laoshiga shaxsiy xabarda yuborish.
- [ ] Laoshi hali /start bosmagan bo‘lsa, guruhda unga botni ochish uchun bitta eslatma qoldirish. Kodni guruhga chiqarmaslik. /start dan keyin kodni shaxsiy chatga berish.
- [ ] /ulash buyrug‘ini faqat shu guruhga biriktirilgan laoshining tasdiqlangan Telegram hisobidan qabul qilish. Botni qo‘shgan admin uchun ham istisno yo‘q. Guruh yoki laoshi noaniq bo‘lsa, avtomatik ulamaslik. Takroriy bildirishnomalarni cheklash.

### 12. Xodimlar huquqlarini kengaytirish
- [~] (2026-12-24: 23 ta amal bo‘yicha individual cheklov qo‘shildi) Rol bo‘yicha standart huquqlar va har bir xodimga individual ruxsat yoki cheklov. Qamrovni o‘z guruhlari, tanlangan guruhlar yoki barcha guruhlar bo‘yicha ajratish.
- [ ] Davomat, baho, test, vazifa, ariza, talaba, to‘lov, hisobot, bot, kanal, xodimlar va zaxira bo‘yicha alohida sozlash.
- [ ] Ko‘rish, yaratish, tahrirlash, o‘chirish, tiklash, eksport, tasdiqlash va ommaviy yuborishni alohida boshqarish. Serverda tekshirish, o‘zgarishlar tarixini saqlash va xodim ko‘rinishini oldindan ko‘rish.

### 13. HSK Xotira — Doggy
- [ ] Doggy’ni telefon va kompyuterda kattaroq ko‘rsatish. Kiyimlari va aksessuarlari kesilmasin, boshqaruv tugmalarini to‘smasin.

## ❌ Allaqachon bor (takror taklif qilinmasin)
- O'rinbosar laoshi — `jadval/` almashtirishlar + `/soatlar`.
- Sinov darsi / sinov kirishi — botda `/sinov`, `/sinovlar`.
- Ketib qolayotgan o'quvchilar — `/hisobot`; «Davom etasizmi?» xabari.
- Saytdan arizalar — `/arizalar`; e'lonlar — `/elon`; dars rejasi va test yaratish — `/reja`.
- HSK Xotira: haftalik top-3 XP sovg'alari, talaffuz chempionati, sinf viktorinasi, «eng ko'p xato qilingan so'zlar bilan o'yin», ota-onaga yakshanba hisoboti.

## ✅ Qilingan (qisqacha)
- Bot: /savol (fayl, rasm, ovoz bilan), /eslatma, /ota, /sorov, /sababli, /tolov, /join, /natija, /laoshi, /zuoye, /lianjie.
- Ota-onaga oylik hisobot va 2 dars ketma-ket kelmaslik xabari; adminga kunlik jurnal.
- Haftaning yulduzi + sertifikat (`sertifikat/yulduz.html`); javobsiz savollar paneli va 24 soatlik eslatma.
- 🏛 Rahbariyat hisoboti — Hisobotlar → «🏛 Rahbariyat hisoboti» (`hisobot/rahbar.js`, qo'lda qism: Supabase `lead_report`).
- 📢 Kanal menejeri (`kanal/`): so'rovnoma / viktorina / anonim, yonma-yon tugmalar (3 tagacha qatorda).
- 📝 Vazifalar bitta joyda: Kabinet → 📝 Vazifalar (guruh bo'yicha: dars so'zlari vazifasi + PDF guruh chatiga, dars testi havolasi, Laoshi testlari, daraja testi, berilgan vazifalar ro'yxati, HSK Xotira laoshi paneli ichida). HSK Xotira'dagi laoshi paneli shu yerga yo'naltiradi. Botda: /zuoye, /test.
- ⚙ Sozlamalar 3 joyda: 👥 Guruh sozlamalari (`shared/gsettings.js`, guruh yonidagi ⚙), 👤 Mening sozlamalarim (`CI.mySettings`), ⚙ Tizim sozlamalari (Kabinet → Sozlamalar: xodimlar, bot, qabul, davomat qoidalari, tizim).
- 🧪 Daraja o'tish testi (`daraja-test/`): HSK 1→2, 2→3, 3→4上, 4上→4下, 4下→5上; kalitlar serverda (`lt_keys`), natijalar `daraja-test/natijalar.html`.
- HSK 4 → 新HSK教程 4 darsliklari bo'yicha 20 dars, har darsda 4 qism.
- ✂️ Qism chegaralarini o'zgartirish: Dars xulosasi → «✏️ Qismlarni o'zgartirish» (hamma laoshi uchun umumiy, asl holiga qaytarish bor).
- ✂️ Darslarni matnlar bo'yicha qismlab o'tish (HSK 1–3): guruh jadvalida yoqiladi; xulosa, bot so'rovi, /zuoye, PDF varaqlar, kartochka, HSK Xotira qism bo'yicha.
- Dars yo'q kunlar; bir xil testlar ogohlantirishi; bir xil ismli o'quvchilar; kartochka / 田字格 / diktant varaqlari.


## ✅ 2026-12-20 — 🧠 Zaif so'zlar eslatmasi
- Dush/chor/juma 08:30 (yakshanbasiz, har 2 kunda) laoshiga botda har guruh bo'yicha so'nggi 14 kunda eng ko'p xato qilingan 8 tagacha so'z (pinyin + tarjima + necha o'quvchi).
- Tugmalar: «📲 Guruhga takrorlash o'yinini yuborish» (zaif so'zlardan vazifa, 2 kun muddat, guruh chatiga havola) va «⏭ Kerak emas». Muzlatilgan guruhlar o'tkazib yuboriladi. (_weak_tick, _wk_cb, weak_req; cron weak-words)

## 💡 2026-12-20 g'oyalari (hali qilinmagan)
1. 🩺 Guruh holati kartasi (🟢🟡🔴: davomat, vazifa, test, botga ulanish, xavfdagilar).
2. 🧭 Yangi laoshi yo'riqnomasi (5 qadam: guruh → o'quvchi → jadval → Telegram → birinchi vazifa).
3. 🗓 Semestr rejasi (darslar sanalarga taqsimlanadi, «2 dars orqadasiz»).
4. 🔍 Haqiqiy umumiy qidiruv Ctrl K (o'quvchi, kod, guruh, test, ariza).
5. 📅 Laoshining haftalik jadvali + Google Calendar (ICS).
6. ⏰ Vazifa muddatidan 1 kun oldin bajarmaganlarga shaxsiy eslatma.
7. ⬆️ Darslik oxiriga yetganda daraja testini avtomatik taklif qilish.
9. 📁 O'quvchi portfoliosi PDF.
10. 🧾 To'lov cheki PDF botda.
11. 🎓 Bitiruvchilar ro'yxati + yangi guruhga taklif.
12. 📈 Guruh to'lish prognozi.

## 💡 2026-12-20 (2-ro'yxat) — hali qilinmagan
1. 🎲 Dars asboblari: tasodifiy o'quvchi, jamoalarga bo'lish, taymer, ballar doskasi (Kabinet / Dars ekrani).
2. 🎙 Talaffuz mashqi: brauzer nutqni tanish orqali so'zni aytish (HSK Xotira vazifa turi).
3. ⚔️ Ikki o'quvchi jonli bellashuvi (Firebase).
4. 📭 «Kelmadi» belgilangan o'quvchiga kechqurun o'sha dars so'zlari va o'yin havolasi.
5. ❓ Guruh chatida kunlik bitta viktorina + haftalik reyting.
6. 🏅 Nishonlar (7 kun, 100 so'z, 1-qism a'lo) — profil va guruh e'loni.
7. 🎂 Tug'ilgan kun tabrigi (guruh chati + laoshiga eslatma).
8. 🗳 Darsdan keyingi bir savollik anonim so'rovnoma (qisman bor: `_poll_open` — tekshirish kerak).
9. 🛡 Onlayn testda oynadan chiqish / nusxa olishni qayd qilish.
10. 🧮 Oylik ish yozuvi avtomatik (Kutishda 3-band bilan bir xil).
11. 🏮 Xitoy madaniy kalendari (Kutishda 2-band bilan bog'liq).
12. 🗂 Har dars uchun materiallar kartasi (PPT, PDF, daftar, testlar).

## 💡 2026-12-23 — hali qilinmagan (foydalanuvchi: «yozib tur, qilmay tur»)
- 📖 **Darajaga mos hikoyalar** (HSK 1–3 so'zlaridan, ovoz, so'zga bosilsa tarjima, 3 savol, XP). Foydalanuvchi izohi: bunday tayyor bepul sayt/API'lar bor — o'zimiz yozmasdan, avval ularni ulashni ko'rib chiqish.
- ⏳ HSK imtihoniga sanoq + kunlik reja.
- 🎬 Har darsga video havola + kim ko'rganini kuzatish.
- 📲 QR orqali davomat (30 soniyada yangilanadigan kod).
- 🧑‍🎓 Guruh sardori (davomat va eslatma huquqi).
- 🗳 Darsni ko'chirish ovozi.
- 👫 «Do'stingni olib kel» taklif havolasi va bonus.
- 🎁 Suyakni haqiqiy institut sovg'asiga almashtirish.
- 🇨🇳 Xitoylik suhbatdosh (语伴) bilan juftlash.
- 📕 Institut kitob kutubxonasi (band qilish, qaytarish eslatmasi).
- 🏆 Haftaning eng faol guruhi — kanalga avtomatik post.
- 📸 Tadbir albomi (oylik ish hisobotiga dalil).
- 2026-12-23 (oldingi ro'yxat): ta'tildan oldin e'lon, ta'tildan keyingi «unutish testi», boshqa joylarda 🖥 Doska tugmasi, darsda «kim tezroq», zaif so'zlar tarixi, o'quvchiga shaxsiy zaif so'zlar.

## 💡 2026-12-23 (3-ro'yxat) — hali qilinmagan («yozib tur, qilmay tur»)
- 📷 OCR skaner (darslik sahifasini suratga olib so'zlarni ajratish) · 📒 «Mening so'zlarim» shaxsiy lug'ati · 🎧 audio pleylist (yo'lda tinglash) · 🎭 rolli dialog (o'quvchi bir rolni ovoz bilan o'qiydi).
- ⏰ Aqlli eslatma vaqti (o'quvchi odatda qachon kirishiga qarab) · 👫 o'qish sherigi (buddy) · 🏃 Doggy yugurish o'yini · ⏱ fokus taymer.
- 🎵 Xitoycha qo'shiqlar bilan mashq · 🗺 so'z xaritasi · 🆓 sinov darsi sahifasi · 🚪 ketish sababi so'rovnomasi.
- 部件 (ieroglif qismlari) mashqi · 🎙 diktant yozuvi · 📸 rasmli uy vazifasi · 📋 dars rejasi · 🔗 ulashish · 👨‍👩‍👧 ota-ona jurnali · 📊 choraklik hisobot.
- 📝 HSK imtihoniga yozilganlar ro'yxati · 🏫 xonalar jadvali · 🐶 Doggy kun rejimi · 🎁 bayram sovg'asi · 👥 guruh vazifasi (jamoaviy maqsad).
