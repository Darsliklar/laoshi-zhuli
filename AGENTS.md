# Laoshi Zhuli — Claude va Codex ish tartibi

1. [TODO](TODO.md), [xatolar](BUGS.md), [arxitektura](ARCHITECTURE.md) va [oxirgi o‘zgarishlarni](CHANGELOG.md) tekshiring. [GOYALAR](GOYALAR.md) avvalgi takliflarni saqlaydi. Faqat foydalanuvchi tanlagan bandlarni bajaring.
2. `git fetch origin main`, `git status -sb` va `git log -5 --oneline origin/main` bilan boshlang. Bir vaqtda ishlaganda alohida tarmoq yoki worktree ishlating. Boshqa odamning mahalliy o‘zgarishlarini saqlang. Faqat o‘zingiz tahrirlagan fayllarni stage qiling.
3. Yangi klonda `git config --local core.hooksPath .githooks` orqali mahalliy tekshiruvlarni yoqing. Mavjud boshqa hooksPath bo‘lsa, avval moslashtiring. `main` va `staging`ga oddiy push oldidan pre-push eski commitni mahalliy refs/backups ichida saqlaydi va tarixni yo‘qotadigan pushni to‘xtatadi.
4. GitHub API orqali joylashda mahalliy hook ishlamaydi. Avval joriy SHA uchun `backup/<tarmoq>-<sha>` zaxira tarmog‘ini yarating yoki mavjud nusxani tekshiring. O‘sha SHA asosida commit yarating va expected_sha bilan yangilang. Tarmoq yangilangan bo‘lsa yangi diffni o‘qing, qayta birlashtiring va sinang. Force push ishlatmang.
5. Firebase, Supabase yoki botni o‘zgartirishdan avval tegishli ma’lumotlar, qoidalar va funksiyalarning tiklanadigan nusxasini yopiq joyda tekshiring. Kalitlar, haqiqiy talaba ma’lumotlari va baza zaxiralarini GitHub’ga yuklamang. Kod zaxirasi bazalarni qamramaydi.
6. `node tools/tests/project.cjs` va tegishli modul sinovlarini bajaring. Telegram sinovlari simulyatorda, Firebase sinovlari demo emulyatorda o‘tsin. Foydalanuvchi alohida topshirmasa avtomatik yuborishlar pauzasi va eski navbatni saqlang.
7. Joylashdan avval `git diff --cached --check` va `git diff --cached --stat` ni ko‘ring. Muallif, natija va sinovlarni CHANGELOG.md ga, tasdiqlangan xatolarni BUGS.md ga yozing. GitHub tekshiruvi va jonli xizmat natijasini alohida qayd eting.

## Qaytarish

`git for-each-ref refs/backups` yoki GitHub’dagi backup tarmog‘idan kerakli SHA ni toping. `git switch -c restore-check <sha>` bilan alohida tekshiring. Faqat tegishli o‘zgarishni revert qiling. Bot va ma’lumotlar bazasiga alohida tiklash rejasi kerak.

## Avtomatik tekshiruv doirasi

GitHub Actions PR uchun asosiy commitni, push kelganda esa oldingi commitni 14 kunlik arxivga oladi. Bu ish GitHub hodisasidan keyin bajariladi. Yangilashdan oldingi nusxani mahalliy hook yoki API uchun backup tarmog‘i yaratadi. Actions sinovi mustaqil ishlaydi. Birlashtirishdan oldin PR natijasini tekshiring.

Lokal test uchun Node 24+ va `@electric-sql/pglite@0.6.3` kerak. Uni alohida katalogga o‘rnatib, shu katalogning node_modules yo‘lini NODE_PATH orqali ko‘rsatish mumkin. Brauzer va emulyator sinovlari alohida ishga tushiriladi.
