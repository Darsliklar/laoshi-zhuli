# Xatolar

## Ochiq

- [ ] UI-01 • Kabinetga kirish • Keng ekranda sarlavha va kartalar pastga surilgan. Katta monitor, kichraytirilgan Chrome masshtabi va telefon o‘lchamlarida tekshirish. Uchala kirish tugmasi birinchi ekranda ko‘rinsin.
- [ ] SEC-01 • Kanal • Kabinetdan chiqishda saqlangan GitHub kaliti brauzerda qoladi. Umumiy qurilmada hisoblar almashganda saqlash va uzatish tartibini tekshirish. Sinovda faqat soxta kalit ishlatish.

## Tuzatilgan

- [x] BUG-TG-03 • Bot: `/startKOD` javobsiz qolgan, `/start KOD` o‘quvchiga laoshi xabarini bergan, ulangan o‘quvchidan yana kod so‘ralgan, qo‘shib yozilgan kod Suhbatlarda ochiq saqlangan. Tuzatildi: worker `startIn`, `tapMsg`, `_bot_auto`.
- [x] BUG-TG-02 • Telegram davomati: «🔄» va «1-dars/2-dars» tugmalari (`rs:dv:<guruh>:<sana>`) 2026-12-24 ~16:10–17:05 oralig'ida yangi qurilma tasdig'i funksiyasiga ketib, «so'rov eskirgan» degan. Sabab: xavfsizlik callback nomi `dv` davomat `d[MOgvaAFR]` bilan to'qnashdi. Tuzatish: xavfsizlik `rs:zd:<so'rov>`, eski xabarlar faqat aniq shaklda ushlanadi · chinese-content-manager d616151 · Claude · simulyator: davomat → att, xavfsizlik → sec.
- [x] UI-02 • Kabinetda tungi rejimda sozlamalar oq qolgan, kundalikka kirish sahifasi foni tushgan. Dialog ranglari va fon selektori tuzatildi.
- [x] BUG-TG-01 • Zaif so‘zlar tugmalari boshqa funksiyaga ketgan. [d73545d](https://github.com/darsliklar/laoshi-zhuli/commit/d73545d4d49c2af4265bbb52a84a82bd24ffa521) · `tools/tests/weak.cjs`.
- [x] TEST-01 • Eski roles selektori. Sozlamalar → Xodimlar sinovi · `tools/tests/kabinet.cjs` · d73545d.

Yangi yozuvda xato belgisi, takrorlash qadamlari, kutilgan natija, mas’ul va tuzatish sinovini yozing.
