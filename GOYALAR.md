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

### 8. 📢 Kanal menejeriga tugmalar va so'rovnomalar
- Postlar ostiga tugmalar (havola tugmalari), Telegram so'rovnomasi (oddiy / **anonim** / viktorina), va hokazo.
- Qaysi panel: Laoshi Zhuli'dagi `kanal/` (institut kanali) yoki alohida `umidjon-userbot/chinese-content-manager` (@xiaogou_hsk) — boshlashda aniqlashtirish.

### 8a. 🔐 Yangi qurilmadan kirishni Telegram orqali tasdiqlash
- **Admin yoki laoshi** yangi qurilmadan kirsa, botga «Siz kiryapsizmi? ✅ / ❌» xabari keladi; **tasdiqlanmaguncha ruxsat berilmaydi**.
- Maqsad: parol o'g'irlansa ham begona kira olmasin.

### 8b. 🚨 Shubhali harakat haqida darhol xabar
- Kimdir qisqa vaqtda ko'p o'quvchini o'chirsa, to'lovni o'zgartirsa yoki ko'p kodni yangilasa — adminga **darhol** xabar.
- (Hozirgi kunlik jurnal faqat kechqurun keladi.)

### 8c. ✂️ Qismlar — qolgan ishlar
- HSK 4: darslik matnlaridan qismlar tayyor (`tools/hsk4-textbook-parts.json`, 20 dars × 4 matn, 684 so'z), lekin **ulanmagan** — tizimdagi HSK 4 «darslari» alifbo bo'yicha 50 talik to'plamlar, darslik darslari emas. Avval HSK 4 ni darslik darslariga o'tkazish kerakmi — foydalanuvchi qaror qiladi.
- Laoshi qism chegarasini surib o'zgartira oladigan oyna (ba'zi qismlarda so'z juda kam: HSK 2 8-dars 3-qism, 12-dars 4-qism).
- `ppt/dialogs/hsk2.json`, `hsk3.json` dagi dialoglar haqiqiy darslik matnlari emas — almashtirish (mualliflik huquqiga ehtiyot bo'lib).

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
- ✂️ Darslarni matnlar bo'yicha qismlab o'tish (HSK 1–3): guruh jadvalida yoqiladi; xulosa, bot so'rovi, /zuoye, PDF varaqlar, kartochka, HSK Xotira qism bo'yicha.
- Dars yo'q kunlar; bir xil testlar ogohlantirishi; bir xil ismli o'quvchilar; kartochka / 田字格 / diktant varaqlari.
