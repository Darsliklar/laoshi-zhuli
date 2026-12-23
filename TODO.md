# Laoshi Zhuli — ishlar ro‘yxati

[Avvalgi g‘oyalar](GOYALAR.md) · [Xatolar](BUGS.md) · [O‘zgarishlar](CHANGELOG.md) · [Ish tartibi](AGENTS.md)

Quyidagi ishlar rejalashtirilgan. Bajarishni boshlagan yordamchi band yoniga ismini va tarmoq nomini yozadi. Sinovdan keyin tasdiqlangan natija va commit havolasini qo‘shadi.

## Telegram va e’lonlar

- [x] TG-01 (Codex · codex/tg-posts) **Faqat menga namuna**. Mavjud bot sinovidan tashqari tayyor e’lonning matni, rasmi, tili va tugmalarini yuboruvchining shaxsiy chatida ko‘rsatish. Guruhga hech narsa yuborilmasin.
- [x] TG-02 (Codex · codex/tg-posts) Kabinetda yuborilgan e’lonni tahrirlash. Mavjud Telegram tahrirlash kodidan foydalanish. Asl xabar saqlansin, nusxa ketmasin. Har bir guruh bo‘yicha natija va o‘zgarishlar tarixi ko‘rinsin.
- [x] TG-03 (Codex · codex/tg-posts) Rejalashtirilgan xabarni boshqa sana yoki vaqtga ko‘chirish. Toshkent vaqti ko‘rinsin. Eski vaqt bekor bo‘lsin, yuborish boshlangan bo‘lsa tahrir bloklansin.
- [x] TG-04 (Codex · codex/tg-posts) Muhim deb belgilangan xabarni guruhda avtomatik mahkamlash. Huquq yetishmasa laoshiga tushuntirish, xabarni qayta jo‘natmaslik.
- [x] TG-05 (Codex · codex/tg-posts) Bitta e’lon uchun o‘zbek, rus, ingliz va xitoy tili variantlarini tayyorlash. Guruh tiliga mos matn va tugmalarni yuborishdan oldin tasdiqlatish.
- [x] TG-06 (Codex · codex/tg-posts) Har bir guruh uchun bot sozlamalarini bir joyga yig‘ish. Til, jim vaqt, eslatma, vazifa va mahkamlash sozlamalari umumiy pauzaga bo‘ysunsin.
- [x] TG-07 (Codex · codex/tg-posts) Biriktirilgan laoshi Telegram guruhidan chiqsa, adminni bir marta ogohlantirish. Bot a’zolikni tekshira olmasa, holatni noma’lum deb ko‘rsatish.
- [x] TG-08 (Codex · codex/tg-posts) Telegram ulanishini eski chatdan yangisiga ko‘chirish. Ikkala chatni tasdiqlash, eski manzilga yuborishni to‘xtatish, tarixni saqlash. Navbatdagi xabarlar taqdirini admin tanlasin.
- [x] TG-09 (Codex · codex/tg-posts) [Bot diagnostikasi va faqat laoshi orqali ulash](GOYALAR.md). Avvalgi 11-banddagi talablar saqlanadi.

Guruh e’lonlari uchun yangi tahrir tarixi shu kabinetdan yuborilgan oxirgi 30 xabarda ochiladi. Suratning o‘zi o‘zgarmaydi. TG-09 yangi a’zo hodisasi orqali ishlaydi. Telegram hisobi bog‘lanmagan yoki guruh noaniq bo‘lsa, kabinet orqali tanlash talab etiladi.

TG-03 ta’til topshirig‘ining yuborish vaqtiga tegishli. TG-06 dagi til va pin kabinet e’lonlariga, jim vaqt va navbat turlari guruh chatiga tegishli. TG-07 Telegram a’zo chiqqani haqida xabar berganda ishlaydi. TG-08 da yangi chatga biriktirilgan laoshi /kochir buyrug‘ini yozadi. Admin ko‘chirishni yakunlaydi.

## Davomat

- [ ] DAV-01 Laoshi «kelmadi» deb belgilaganidan keyin bot talabadan shaxsiy chatda sabab yozishni so‘rasin. Javob aniq guruh va darsga bog‘lansin, laoshi jurnalida ko‘rinsin. Javob yo‘q bo‘lsa «Sabab kutilmoqda» deb ko‘rsatish. Takroriy saqlashda yana xabar ketmasin. Belgi tuzatilsa so‘rov yopilsin. Talaba botga ulanmagan yoki yuborish pauzada bo‘lsa holatini ko‘rsatish. Oldindan sabab bildirish uchun mavjud `/sababli` saqlansin.

## Direktor va admin

- [ ] HIS-01 Tanlangan davr arizachilaridan nechtasi haqiqiy talabaga aylanganini son va foizda ko‘rsatish. Takroriy arizalarni birlashtirish, test hisoblarini chiqarish. Taklif etilgan mezon — arizachiga bog‘langan talaba haqiqiy guruhga qabul qilingan. Qaysi yozuvlar asos bo‘lganini ko‘rsatish.
- [ ] HIS-02 Faol talabalar soni 3 nafardan kam bo‘lgan guruhlarni qizil ogohlantirish bilan ko‘rsatish. 0, 1, 2 va 3 talabalik holatlarni sinash. Muzlatilgan, arxiv va sinov guruhlarini ajratish. Holat o‘zgarmasa qayta ogohlantirmaslik.
- [ ] ACL-01 [Individual huquqlarni kengaytirish](GOYALAR.md) — 12-band.

## HSK Xotira

- [x] DOG-01 (Claude · 14f93b7) [Doggy o‘lchami](GOYALAR.md) — 13-band. Avval mavjud uy, kiyim, to‘plam va hiylalarni tekshirish. Tayyor funksiyalarni takrorlamaslik.

## Claude va Codex

- [x] Umumiy vazifalar, tarix, xatolar, arxitektura va ish qoidalari.
- [x] Yangilashdan oldin kod zaxirasi, boshqa muallif ishini saqlash tekshiruvi va avtomatik testlar uchun konfiguratsiya.
