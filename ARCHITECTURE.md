# Laoshi Zhuli tizimi

| Qism | Kod | Vazifasi |
|---|---|---|
| Kirish | `kabinet/`, `panel/index.html` | Laoshi, talaba va ariza yo‘llari. Eski panel kabinetga yo‘naltiradi. |
| Umumiy qatlam | `shared/app.js`, `shared/sb.js`, `shared/gsettings.js` | Firebase sessiyasi, Supabase RPC, guruh sozlamalari |
| O‘quv jarayoni | `laoshi/`, `davomat/`, `daraja-test/` | Topshiriqlar, jurnal va daraja testi |
| Qabul va hisobot | `ariza/`, `hisobot/` | Arizalar, qabul va tahlil |
| Talaba | `hsk-xotira/`, `mini/` | Mashqlar, Doggy, Telegram Mini App |
| Bot | `tools/tg-notify.ts`, `tools/tg-laoshi.ts` | Telegram yangilanishlari, navbat va laoshi buyruqlari |
| Guruhni o‘tkazish | `shared/transfer.js`, `tools/group-transfer.sql`, chinese-content-manager `worker/rest.js` (`/transfer`, `rs:gt`) | So‘rov va huquq Supabase’da (`group_transfers`, `groups_give`, `groups_transfer`), egasi Firebase `groups/{gid}/ownerUid` da worker orqali almashadi |
| Guruhlarni birlashtirish | `shared/gmerge.js`, `tools/group-merge.sql` | `t_group_merge_start` (zaxira) → Firebase bitta yozuv → `t_group_merge_done` → `G.mergeStudents`; faqat admin |
| Muammo xabarlari | `shared/bug.js`, `shared/tour.js`, `tools/bug-reports.sql`, chinese-content-manager `worker/rest.js` (`/bug`, `rs:bg`) | `bug_reports`; skrinshot faqat Telegramda, bazada saqlanmaydi |
| O‘quvchini topish | `kabinet/find.js` | `groupStudents` xodim huquqi doirasida, xotirada 5 daqiqa |
| O‘xshash tovushlar | `hsk-xotira/js/juft.js`, `app.js` (`vTovush`), `tools/juft.sql` | `juft_save` (o‘quvchi sessiyasi) → `juft_stats` → `t_juft` (laoshi) |
| Yarim varaq, varaqni yuborish | `qogoz/yarim.js`, `QSheet.HF`/`layoutH`, `QOmr.halves`, `tools/varaq-send.ts` | 210×148.5 mm, 6 kvadrat (o‘rtadagisi uzun tomonlarda), belgi versiyasi 2. `find()` kadrdagi ikkalasini `.all` da beradi. `varaq-send` Telegramga uzatadi: varaq (`me`, `admin`, `group` — `_ts_group`) va imtihon xabarlari (`exam`, faqat admin); `mode`: `now`, `silent`, `at`. Reja: `tg_sends` + yopiq `tg-sends` ombori, `_kick_sends()` har daqiqa, umumiy pauzada kutadi, yuborilgach matn va fayl o‘chadi |
| HSK ro‘yxati (批量报名表) | `qogoz/bm.js` (o‘qish, tekshirish, BIFF8 shablonni to‘ldirish), `qogoz/royxat.js` (oyna, bazadan tanlash, ismni bog‘lash), `qogoz/shablon/baoming.xls` (shaxsiy ma’lumotsiz bo‘sh shablon) | Hujjat ma’lumotlari faqat ochiq oyna xotirasida. Imtihonga faqat ism, `sid`, `gid` o‘tadi (`testKeys/<tid>/exam/picks`). O‘quvchilar `kabinet/find.js` → `FS.load` dan |
| Tayyor mock testlar | `qogoz/mock.js` (kutubxona, yuklash, PDF o‘qish), `qogoz/lib/` (pdf-lib, pdf.js), `tools/mock-tests.sql`, `tools/mock-files.ts` | Jadval `mock_tests` (RLS yopiq, kalit shu yerda), yopiq ombor `mock-tests`, `mock-files` Edge funksiyasi 5 daqiqalik havola beradi. Test matni va kaliti repoga qo‘yilmaydi. `vis`: `admin`/`all`; huquqlar `mock_use`, `mock_add`. Yangi HSK varaqlari: `QSheet.NEW` |
| Onlayn mashq imtihoni | `imtihon/` (o‘quvchi), `qogoz/onlayn.js` (laoshi: fayllar, sozlash, jonli holat, jadvalga olish), `qogoz/bet.js` (betlar, shifrlash), `tools/onlayn.sql`, `tools/onlayn.ts` | Jadvallar `onl_media`, `onl_exams`, `onl_seats` (RLS yopiq), yopiq ombor `onl-media` (AES-GCM bilan shifrlangan), `onlayn` Edge funksiyasi (havolalar). O‘quvchi: `s_onl_in`, `s_onl`; laoshi: `t_onl_*`. Parol serverga kelmaydi (`QSir.pass`, PBKDF2), bo‘lim kaliti faqat vaqti kelganda beriladi. Javoblar kaliti Supabase’da yo‘q: ball laoshi brauzerida, `sessions/<tid>` da `onl` = `rev+1`. Onlayn o‘quvchi: `testKeys/<tid>/exam/list/<sid>/on` |
| Pinyin jadvali va testi | `hsk-xotira/js/jadval.js` (ma’lumot va ko‘rinish), `app.js` → `vJadval`, `jdApi`, `jdTest` | Mashq natijasi `ST.jdv` da; ovoz yozuvi faqat brauzer xotirasida. Test: `homework.tasks[0]={k:'jadval',sc,n,tn,once}`, `#jadval/yubor`, `#jadval/natija-KOD`, `#jadval/hw-KOD-0`; natija: `t_jadval_results`, xatolar `results.extra.b` (`tools/jadval-test.sql`) |
| Doggy o‘yini | `tools/dgame.sql`, `umidjon-userbot/DoggyGames` | O‘yin sahifasi → worker `/dgame` → `dgame_*` funksiyalari (faqat service_role). Kirish: Telegram initData yoki `dgame_ticket_s` / `dgame_ticket_t` chiptasi. Natija brauzerdan keladi, shuning uchun faqat o‘yin reytingi |
| Bot suhbatlari | `chat/`, `tools/tg-inbox.ts`, `tools/bot-inbox.sql` | Telegram → Cloudflare worker (`chinese-content-manager/worker/rest.js`) → `tg-notify` → `tg-laoshi`. Worker kelgan xabar nusxasini fonda `bot_msgs` ga yozadi, admin shu yerdan o‘qiydi va javob beradi |
| Kanal | `kanal/`, `.github/workflows/kanal-publish.yml` | Kanal postlari uchun alohida rejalashtiruvchi |
| Firebase | `database.rules.json`, `firebase.staging.json` | RTDB ruxsatlari va lokal emulyator |
| Supabase | `tools/*.sql`, `tools/*.ts` | SQL funksiyalari va Edge Functions. Jonli versiyalarni joylashdan oldin solishtiring. |

## Ma’lumot oqimi

Kabinet Firebase orqali kirishni tekshiradi. Umumiy modullar RTDB va Supabase RPC bilan ishlaydi. Interfeysdagi rol filtri bilan birga server ruxsatlari ham tekshiriladi.

Zaif so‘zlar tugmasi → tg-notify → _wk_cb → qaror. Yuborish tanlansa vazifa yaratiladi. Ulangan guruh uchun xabar notify_queue ga qo‘shiladi. Avtomatik yetkazish pauza va jim vaqtga bog‘liq. Kanal rejalashtiruvchisini alohida tekshiring.

## Sinov va joylash

[Mahalliy sinovlar](tools/tests/) va [GitHub Actions](.github/workflows/) ishlatiladi. Statik sahifalar GitHub Pages orqali tarqaladi. Supabase funksiyalari va SQL o‘zgarishlari alohida joylanadi. [Tiklash tartibi](AGENTS.md) va [avvalgi staging qo‘llanmasi](V2.md).
