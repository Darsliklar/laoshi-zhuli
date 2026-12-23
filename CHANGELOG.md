# O‘zgarishlar tarixi

Yangi yozuvlar tepaga qo‘shiladi. Aniq vaqt, Git muallifi va diff [commitlar tarixida](https://github.com/darsliklar/laoshi-zhuli/commits/main/) saqlanadi.

| Muallif | O‘zgarish | Tekshiruv |
|---|---|---|
| Claude | 📚 HSK 4 上 (1–10) va 下 (11–20) darslari: har darsning 4 ta matni (2 dialog + 2 o‘qish matni), jami 532 gap, pinyin bilan — `ppt/dialogs/hsk4a.json`, `hsk4b.json`, index.json. Matnlar darslik PDF sahifalaridan ko‘rib yozildi, pinyin pypinyin + 一/不, 得/地/都/长/还 qoidalari. `dialog/` va PPT havolasi endi `l=` ni dars raqami deb o‘qiydi | Playwright 390px: HSK4 下 20-dars 2-matn va 上 9-dars 4-matn ochildi, JS xatosiz. Pinyin tanlab ko‘rildi, to‘liq korrektura qilinmagan |
| Claude | 🎧 O‘quvchilar uchun dialoglar sahifasi `dialog/` (matn, pinyin, ovoz; nusxa olish/kontekst menyu/chop etish to‘silgan; faqat HSK Xotira profili + Telegram botga ulangan o‘quvchi). Make Easy PPT → Dialoglar: «📲 O‘quvchilarga» (`t_dialog_targets`, `t_dialog_send` — guruh chati yoki ulangan o‘quvchilarga shaxsan). gate.js endi sb.js ni yuklaydi | Playwright 390px: qulf va ochiq holat (RPC soxtalashtirilgan). PPT tugmasi jonli sinalmagan |
| Claude | 🐶 Doggy xonalari (Xona / 🍳 Oshxona / 🛁 Hammom / 🛏 Yotoqxona), 🍳 pishirish o‘yini (6 retsept, 12 ingrediyent xitoycha, kuniga 3), 😷 kasallik (≈3 kun ovqatsiz) va 🩺 doktor (5 so‘z), 📸 selfi → o‘quvchining Telegramiga (`dog_selfie_send`), 🔒 Telegram ulanmagan bo‘lsa pishirish, gapirish, koptok, selfi va sirli quti yopiq. Server: `_dog_hunger_tick` (cron `dog-hunger`, 10–20, kuniga 1), `dog_notes`, `dog_selfie_send` — foydalanuvchi ruxsati bilan qo‘yildi | Playwright 390px: kasal → doktor, oshxona → pishirish |
| Claude | 🐶 Doggy (DOG-01 + Talking Tom uslubi): ekran eniga qarab kattaroq (230–360 px × bosqich), ehtiyojlar 🍖 to‘qlik / 🛁 tozalik / ⚡ kuch (vaqt bilan kamayadi) + ❤️ mehr, 8 ta ovqat (xitoycha nomi aytiladi, sudrab berish, to‘q bo‘lsa olmaydi), barmoq bilan cho‘miltirish va erkalash, uxlatish (kechki rejim, kuch tiklanadi), 🎤 ovozni ingichka qilib takrorlash, 🎾 koptok o‘yini | Playwright 390px: ovqat sudrash, cho‘milish, uxlatish. Mikrofon va koptok brauzerda sinalmagan |
| Claude | 🏖 Avtomatik «Bugungi dars qanday o‘tdi?» so‘rovi `no_lesson` (ta’til) kuni yuborilmaydi (`_poll_open`) | Jonli bazada funksiya yangilandi |
| Claude | 🧠 Zaif so‘zlar v2: guruh jadvali bo‘lsa dars kuni darsdan ~1,5 soat oldin (yo‘q bo‘lsa dush/chor/juma 08:30), `no_lesson` (ta’til / dars yo‘q) kuni yuborilmaydi, «N/M o‘quvchi», «🖥 Doskada ko‘rsatish» → yangi `takror/` sahifasi (proyektor kartochkalari). cron `weak-words` */30 | Jonli bazada rollback sinovi (2 xabar, vaqt sharti vaqtincha o‘chirilgan); Playwright 1280px |
| Codex | Kabinet tungi rejimida sozlamalar, tugmalar, sarlavha va yordamchi matn kontrasti yaxshilandi. Kirish foni kundalikdan ajratildi. | project.cjs va kabinet.cjs demo emulyatorda, 390 va 1366 px, ikkala rejim |
| Claude | Yakun kartasi tuzatishlari: sarlavha ustma-ust tushmaydi, «Shu yil» so‘zlari boshlagan kun shu davrda bo‘lsa jami so‘zlar, daraja o‘sishi min/max emas — boshidagi va oxirgi 7 kundagi asosiy daraja (`my_wrap.lv_first/lv_last`, bot xabari ham) | Playwright 390px; jonli bazada 3 o‘quvchi tekshirildi |
| Claude · c0dda5b | 🎉 Yil yakuni: 31-dekabr botda shaxsiy karta (`_wrap_year_send`, cron `wrap-year`, `wrap_cards`), 😤 eng qaysar so‘z (`my_wrap.hard`), 🎯 keyingi yil maqsadi, Kabinet → Vazifalar «Guruh yakuni kartasi» (`t_group_wrap`) | Jonli bazada rollback sinovi (13 xabar tayyorlandi, yuborilmadi). Guruh kartasi brauzerda ko‘rilmagan |
| Claude · cc48107 | HSK Xotira yakun kartasi: server natijalari (`my_wrap`), faol kun, «O‘tgan oy», ▶ Hikoya | Playwright 390px |
| Claude | ⏰ Testni Telegram'ga rejalashtirish: guruh chatiga va/yoki laoshining o'ziga, ikkalasi ulanmagan bo'lsa ogohlantirish. Supabase: `zl_test_sends`, `t_ts_*`, `_ts_tick`, cron `test-send` (*/5) — `tools/test-send.sql`, faqat yangi obyektlar, rollback faylda. «⚡ Hozir yuborish» (`t_ts_now`) | Jonli bazada tranzaksiya+rollback sinovi: guruh+menga → 2 navbat yozuvi, `_zl_ready` true; ulanmagan → `me_unlinked`. Headless Chrome oynasi |
| Claude | Kabinet: «Takrorlash savollarini tuzish» (Dars va topshiriqlar + yon panel) → `laoshi/#qgen` yangi test va 🎲 oynasini ochadi | node --check; kabinet.cjs emulyatorsiz ishlamadi (muhit) |
| Claude | Test muharririda «🎲 Bazadan savollar»: HSK 1–6 so'zlari, misol gaplar, 新HSK教程 1–3 dialoglari va o'qish matnlaridan 11 turdagi savol (tarjima, pinyin, gap to'ldirish, tinglash 🔊 — Google putonghua ovozi, zaxira Youdao va brauzer, dialog, matn). `laoshi/qgen.js`, `laoshi/bank-dialogs.js` (`tools/gen-dialog-bank.js`) | Node: HSK 1/2/4/6 generatsiya, headless Chrome oynasi. project.cjs — Node 22 va pglite yo'q (muhit) |
| Codex | TeachBoard va Air Gesture fayllari ajratildi. MediaPipe faqat yoqilganda yuklanadi va qurilmada versiyasi bilan saqlanadi. | Sovuq start, qayta ochish, model yangilanishi va PDF |
| Codex | TeachBoard → Bugungi vazifa. Asl fayl yoki yozuvli PDF sahifalarini tanlangan Telegram guruhiga yuborish | Ruxsat, tasdiqlash, fayl tarkibi va takroriy yuborish |
| Codex | Mini App ichida sayt bo‘limlari, HSK Xotira, guruh va talaba vazifalari | 20 yo‘nalish, rol ajratish, mobil oynalar |
| Codex | Mini App umumiy kirishida laoshi ustuvor. Ichki va guruh e’lonlari alohida nomlandi. | Ikki rol, talaba havolasi, xabarlar ajratilishi |
| Codex | Talaba almashtirgan va profildan olgan raqamlar admin tarixida saqlanadi. Talabaga oldindan izoh beriladi. | Tarix, ruxsat, takroriy saqlash va sovg‘a sinovlari |
| Codex | Talaba portali va Mini App’da ixtiyoriy telefon, admin kartasi va bir martalik 50 🦴 | Ruxsatlar, tahrir, o‘chirish va takroriy saqlash |
| Codex | Faqat admin uchun o‘quvchi kartasi va kontaktlar | Ruxsat, moslik, parallel tahrir va telefon sinovlari |
| Codex · 379115c | Yuborish vaqtini ko‘chirish, guruh sozlamalari, chiqish signali va chat migratsiyasi | PostgreSQL, PGlite, Chrome va Firebase emulyatori |
| Codex · bf398c1 | Laoshi kodi, Start va eski bog‘lanishni himoyalash | SQL va Telegram simulyatori |
| Codex · ae51725 | Guruh e’lonlari, to‘rt til, namuna, tahrir, pin va bot holati | Telegram simulyatori, Chrome 320/390/1366, Firebase emulyatori |
| Codex | Umumiy TODO, qoida, arxitektura, xatolar, Git himoyasi va GitHub sinovlari | Mahalliy tekshiruvlar va GitHub Actions |
| Codex · d73545d | Zaif so‘zlar, takroriy qarorni cheklash, Sozlamalar → Xodimlar sinovi | Telegram simulyatori, PGlite, Firebase emulyatori va Chrome |
| Codex · ab842bf | Guruh ulanishi, huquqlar va Doggy rejalari | GOYALAR.md 11–13 |
| Claude · b2291d7 | Kabinet va Content Manager integratsiyasi | Kod ko‘rigi. SEC-01 ochiq |
| Claude · 98807e6 | Rasm ramkasi va kabinetdagi bot pauzasi | Git tarixi |
