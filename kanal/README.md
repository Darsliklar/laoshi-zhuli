# 🏮 Kanal menejeri · Samarqand Konfutsiy instituti

**@samarkand_confucius_institute** Telegram kanali uchun post tayyorlash, rejalashtirish va yuborish paneli.
Hammasi bepul: **GitHub Pages** (panel) + **GitHub Actions** (avtomatik yuborish) + **Telegram Bot API**.

## Imkoniyatlar

| | |
|---|---|
| 🚀 **Hozir yuborish** | Post brauzerdan to'g'ridan-to'g'ri kanalga ketadi (bir necha soniyada) |
| 🗓 **Rejalashtirish** | Sana va vaqtni tanlaysiz — GitHub Actions har 5 daqiqada tekshirib yuboradi. 🔁 Har kuni / har hafta takrorlash |
| 🖼 **Multimedia** | Rasm, video, audio, PDF/Word, GIF. Bitta postda 100 tagacha fayl; 10 tadan ko'p rasm **avtomatik bir nechta albomga** bo'linadi |
| ⭐ **Shablonlar** | E'lon, HSK imtihoni, Kunning so'zi 每日一词, Tadbir fotoreportaji, Kurslarga qabul, Bayram tabrigi, Video dars, Haftalik reja, Xitoy madaniyati + o'zingizniki. `{{Maydon}}` — to'ldiriladigan joy |
| 📊 **So'rovnomalar** | Oddiy so'rovnoma, viktorina (to'g'ri javob + izoh), bir nechta javob; post ostidan alohida xabar. Kanalda so'rovnoma doim anonim |
| 🔘 **Tugmalar va sozlamalar** | Havola tugmalari (qatorda 3 tagacha yonma-yon), 📌 pin, 🔕 ovozsiz, 🛡 forward taqiqi, spoiler (xira rasm), asl sifatda fayl sifatida yuborish |
| 👁 **Telegram ko'rinishi** | Post kanalda qanday chiqishi va nechta xabarga bo'linishi oldindan ko'rinadi |
| 🔒 **Himoya** | Hamma narsa **AES-256-GCM** bilan shifrlangan — repo ochiq bo'lsa ham postlar, rasmlar, tokenlar o'qib bo'lmaydi |

## Xavfsizlik qanday ishlaydi

```
Parol ──PBKDF2-SHA256 (600 000)──▶ KEK ──o'raydi──▶ Ma'lumot kaliti (DK, 256-bit, tasodifiy)
                                                         │
          ┌──────────────────────────────────────────────┤
          ▼                                              ▼
  Panel (brauzer xotirasida)                   GitHub secret: CCM_DATA_KEY
  postlar, media, tokenlarni                   Actions faqat shu kalit bilan
  shifrlaydi / ochadi                          navbatni ochib, yuboradi
```

- Repo'da faqat shifrlangan `.enc` fayllar turadi: `data/queue/` (navbat), `media/` (fayllar), `data/history/` (tarix), `data/secrets.enc` (bot va GitHub tokenlari), `data/templates.enc`, `data/settings.enc`.
- Ochiq turgan yagona fayl — `config.json`: kanal nomi va **parol bilan o'ralgan** kalit. Parolsiz undan foyda yo'q.
- Parol hech qayerga yozilmaydi. Noto'g'ri parolda kutish vaqti oshib boradi (2, 4, 8 … 300 soniya). Panel 30 daqiqa harakatsiz qolsa, o'zi qulflanadi.
- Content-Security-Policy: sahifa faqat GitHub va Telegram API'lariga ulanadi, tashqi skript yuklamaydi.
- Yuborilgan postning fayllari navbatdan o'chiriladi.

> ⚠️ **Parolni kuchli qiling** (kamida 12 belgi, yaxshisi 16+, so'z birikmasi). `config.json` ochiq bo'lgani uchun himoyaning kuchi parolga bog'liq. Parolni unutsangiz — tiklab bo'lmaydi (faqat yangidan sozlash).
>
> Ochiq repo'da begona odam faqat **nechta** shifrlangan fayl borligini va commit vaqtlarini ko'radi, mazmunini emas.

---

## O'rnatish (bir marta, ~15 daqiqa)

> **Laoshi Zhuli ichida.** Panel `laoshi-zhuli` repo'sining `kanal/` papkasida turadi va
> https://darsliklar.github.io/laoshi-zhuli/kanal/ manzilida ochiladi (portalda «Kanal menejeri» kartasi).
> Alohida repo va Pages sozlash shart emas. Avtomatik yuborish — repo ildizidagi
> `.github/workflows/kanal-publish.yml` (har 5 daqiqada). Shifrlangan navbat/media/tarix `kanal/data/`, `kanal/media/` da.

### 4. Telegram bot
1. [@BotFather](https://t.me/BotFather) → `/newbot` → nom va username bering → **token**ni oling.
2. Kanal **@samarkand_confucius_institute** → Administratorlar → botni qo'shing: **Post messages**, **Pin messages** (pin kerak bo'lsa).

### 5. GitHub token (panel repo'ga yozishi uchun)
GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**:
- *Repository access*: **Only select repositories** → `laoshi-zhuli`
- *Permissions*: **Contents: Read and write**, **Actions: Read and write**
- Muddat: 1 yil (tugaganda panel Sozlamalaridan yangisini kiritasiz)

### 6. Panelni sozlash
Panelni oching — **sozlash ustasi** chiqadi:
1. Parol o'ylab toping (kamida 12 belgi).
2. GitHub: owner, repo nomi, token.
3. Telegram: bot token, kanal `@samarkand_confucius_institute` — panel botning admin ekanini tekshiradi.
4. **Yaratish** → sizga **CCM_DATA_KEY** ko'rsatiladi.

### 7. CCM_DATA_KEY secret
**Settings → Secrets and variables → Actions → New repository secret**:
- Name: `CCM_DATA_KEY`
- Secret: ustada ko'rsatilgan kalit (keyin ham Sozlamalar → «CCM_DATA_KEY ni ko'rsatish»dan olish mumkin)

### 8. Tekshirish
**Actions → Kanal publish → Run workflow → dry_run ✅**. Logda xato bo'lmasa — hammasi tayyor.
Panelda **Bosh sahifa → Avtomatik yuborish** yashil bo'ladi.

---

## Kundalik ish

1. **Yangi post** (yoki **Shablonlar → Ishlatish**).
2. Matn yozing: **B / I / U / Spoiler / Iqtibos / Havola** tugmalari, emoji paneli.
3. Fayllarni tashlang yoki tanlang (telefonda — galereyadan). Tartibini ◀ ▶ yoki sudrab o'zgartiring, 🙈 — spoiler.
4. Kerak bo'lsa tugma qo'shing (masalan «✍️ Ro'yxatdan o'tish» → havola).
5. O'ng tomonda Telegram ko'rinishi va **Yuborish rejasi** (necha xabarga bo'linishi).
6. **🚀 Hozir yuborish** yoki vaqtni tanlab **🗓 Rejalashtirish**.

**Rejalashtirilgan** sahifasida: ✏️ tahrirlash · ⚡ hozir yuborish · ⧉ nusxa · 🗑 o'chirish. **Yuborilganlar** — tarix va kanaldagi postga havola.

### Matn uzunligi
- Media bilan: matn 1024 belgigacha bo'lsa — rasm ostida; uzunroq bo'lsa — alohida xabar bo'lib ketadi (4096 gacha).
- Albomga tugma biriktirib bo'lmaydi (Telegram cheklovi) — bunda matn+tugma albomdan keyin alohida xabar bo'ladi.

### Fayl hajmi
Rasm ≤ 10 MB (katta rasmlar avtomatik siqiladi), video/audio/fayl ≤ 50 MB — bu Telegram bot cheklovi.

---

## Muhim eslatmalar

- **Vaqt aniqligi.** Actions har 5 daqiqada tekshiradi, lekin GitHub jadvalni ba'zan 5–15 daqiqa kechiktiradi. Aniq daqiqa muhim bo'lsa — **🚀 Hozir yuborish**. Navbat sahifasidagi «🤖 Tekshiruvni hozir ishga tushirish» tugmasi ham bor.
- **12 soatdan ko'p kechikkan** bir martalik post avtomatik yuborilmaydi (eskirgan e'lon chiqib ketmasligi uchun) — panelda «kechikmoqda» deb ko'rinadi, ⚡ bilan yuborasiz.
- **Xato.** Telegram rad etsa (masalan, formatlash xatosi), post 3 marta urinib ko'riladi, keyin to'xtaydi va xato matni navbatda ko'rinadi. Tuzatib qayta saqlang.
- **Ikki marta yuborilmaydi.** Har yuborilgan post tarixga yoziladi; Actions qayta ishga tushsa ham takrorlamaydi.
- **60 kunlik qoida.** Repo'da 60 kun hech qanday o'zgarish bo'lmasa, GitHub jadvalni to'xtatadi. Panelda post saqlansa — bu faollik hisoblanadi. To'xtab qolsa: Actions → Kanal publish → **Enable workflow**.
- **Repo hajmi.** Yuborilgan fayllar o'chiriladi, lekin git tarixida qoladi. Repo 1 GB dan oshsa, yangi repo ochib ko'chiring (faqat oxirgi holatni).
- **Parolni almashtirish** — Sozlamalar → Xavfsizlik. Kalit o'zgarmaydi, shuning uchun `CCM_DATA_KEY` ni yangilash shart emas.
- **Token yoki kalit oshkor bo'lsa:** BotFather'da `/revoke`, GitHub tokenni o'chiring, repo'ni yangidan sozlang (`kanal/config.json` va `kanal/data/` ni o'chirib, panelni qayta oching).

## Muammolar

| Belgi | Yechim |
|---|---|
| Panel «secrets.enc topilmadi» deydi | Sozlashdan keyin Pages 1–2 daqiqada yangilanadi — kutib, qayta oching |
| «GitHub token noto'g'ri yoki muddati o'tgan» | Sozlamalar → GitHub tokenni almashtirish |
| «Bot kanalga yoza olmaydi» | Botni kanalga admin qiling (4-qadam) |
| Postlar «kechikmoqda» | Actions yoqilganmi, `CCM_DATA_KEY` qo'shilganmi — Actions → Kanal publish loglarini ko'ring |
| `secrets.enc ochilmadi` (Actions logida) | `CCM_DATA_KEY` noto'g'ri — Sozlamalardan qayta nusxa oling |
| Push xatosi (403) | Settings → Actions → General → Workflow permissions → **Read and write** |

## Fayllar

```
index.html, css/, js/          panel (GitHub Pages)
  js/vault.js                  AES-256-GCM, PBKDF2
  js/github.js                 GitHub API (shifrlangan fayllar, commit)
  js/telegram.js, js/plan.js   yuborish, albomlarga bo'lish
  js/compose.js                editor
  js/templates.js              tayyor shablonlar
scripts/publish.py             Actions: navbatni yuboruvchi
.github/workflows/publish.yml  har 5 daqiqada
.github/workflows/deploy.yml   panelni Pages'ga joylash
config.json                    (sozlashda yaratiladi) ochiq sozlama + o'ralgan kalit
data/, media/                  (shifrlangan) navbat, tarix, fayllar
```

### Mahalliy sinov
```bash
python3 -m http.server 8000      # panel: http://localhost:8000
CCM_DATA_KEY=... python3 scripts/publish.py --dry-run
```
