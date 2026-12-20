# Laoshi Zhuli tizimi

| Qism | Kod | Vazifasi |
|---|---|---|
| Kirish | `kabinet/`, `panel/index.html` | Laoshi, talaba va ariza yo‘llari. Eski panel kabinetga yo‘naltiradi. |
| Umumiy qatlam | `shared/app.js`, `shared/sb.js`, `shared/gsettings.js` | Firebase sessiyasi, Supabase RPC, guruh sozlamalari |
| O‘quv jarayoni | `laoshi/`, `davomat/`, `daraja-test/` | Topshiriqlar, jurnal va daraja testi |
| Qabul va hisobot | `ariza/`, `hisobot/` | Arizalar, qabul va tahlil |
| Talaba | `hsk-xotira/`, `mini/` | Mashqlar, Doggy, Telegram Mini App |
| Bot | `tools/tg-notify.ts`, `tools/tg-laoshi.ts` | Telegram yangilanishlari, navbat va laoshi buyruqlari |
| Kanal | `kanal/`, `.github/workflows/kanal-publish.yml` | Kanal postlari uchun alohida rejalashtiruvchi |
| Firebase | `database.rules.json`, `firebase.staging.json` | RTDB ruxsatlari va lokal emulyator |
| Supabase | `tools/*.sql`, `tools/*.ts` | SQL funksiyalari va Edge Functions. Jonli versiyalarni joylashdan oldin solishtiring. |

## Ma’lumot oqimi

Kabinet Firebase orqali kirishni tekshiradi. Umumiy modullar RTDB va Supabase RPC bilan ishlaydi. Interfeysdagi rol filtri bilan birga server ruxsatlari ham tekshiriladi.

Zaif so‘zlar tugmasi → tg-notify → _wk_cb → qaror. Yuborish tanlansa vazifa yaratiladi. Ulangan guruh uchun xabar notify_queue ga qo‘shiladi. Avtomatik yetkazish pauza va jim vaqtga bog‘liq. Kanal rejalashtiruvchisini alohida tekshiring.

## Sinov va joylash

[Mahalliy sinovlar](tools/tests/) va [GitHub Actions](.github/workflows/) ishlatiladi. Statik sahifalar GitHub Pages orqali tarqaladi. Supabase funksiyalari va SQL o‘zgarishlari alohida joylanadi. [Tiklash tartibi](AGENTS.md) va [avvalgi staging qo‘llanmasi](V2.md).
