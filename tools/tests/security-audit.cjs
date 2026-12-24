// 🔐 Xavfsizlik auditi (2026-12-24) — faqat lokal Firebase Database Emulator.
// Haqiqiy foydalanuvchi, kalit yoki jonli server ishlatilmaydi. Barcha hisoblar sun'iy (demo-zhuli).
// Ishga tushirish:
//   npx firebase emulators:exec --only database --project demo-zhuli "node tools/tests/security-audit.cjs"
const fs = require('node:fs');
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { ref, set, update, get, serverTimestamp } = require('firebase/database');

const results = [];
async function check(name, fn) {
  try { await fn(); results.push(['PASS', name]); }
  catch (e) { results.push(['FAIL', name + ' — ' + (e && e.message || e)]); }
}

(async () => {
  const env = await initializeTestEnvironment({
    projectId: 'demo-zhuli',
    database: {
      host: '127.0.0.1',
      port: Number(process.env.FIREBASE_DATABASE_EMULATOR_HOST?.split(':').pop() || 9901),
      rules: fs.readFileSync('database.rules.json', 'utf8'),
    },
  });
  const now = Date.now();
  try {
    // ---------- sun'iy ma'lumotlar (qoidalar o'chiq holda yoziladi)
    await env.withSecurityRulesDisabled(async (ctx) => set(ref(ctx.database()), {
      system: { bootstrapped: 1 },
      teachers: {
        adm: { name: 'Admin', email: 'adm@demo.test', role: 'admin', active: true },
        t1: { name: 'Laoshi 1', email: 't1@demo.test', role: 'teacher', active: true },
        t2: { name: 'Laoshi 2', email: 't2@demo.test', role: 'teacher', active: true },
        off: { name: 'Eski', email: 'off@demo.test', role: 'teacher', active: false },
      },
      groups: { g1: { name: 'G1', ownerUid: 't1' }, g2: { name: 'G2', ownerUid: 't2' } },
      groupStudents: { g1: { s1: { name: "O'quvchi 1", code: 'AAAAAA' } }, g2: { s2: { name: "O'quvchi 2", code: 'BBBBBB' } } },
      roster: { g1: { h1: { s: 's1', n: "O'quvchi 1" } } },
      codes: { c1: { g: 'g1' } },
      attendance: { g1: { '2026-12-24': { meta: { open: false }, rec: { s1: { st: 'p', at: now, via: 'teacher' } } } } },
      tests: { T1: { title: 'Test', ownerUid: 't1', status: 'open', groupId: 'g1', settings: { unlockCode: true, showScore: 'never' } } },
      testKeys: { T1: { answers: { q1: 'a' }, pin: '123456' } },
      sessions: { T1: { 's1-1': { status: 'locked', name: "O'quvchi 1", studentId: 's1', attempt: 1 }, 's2-1': { status: 'active', name: 'X', studentId: 's2', attempt: 1 } } },
      results: { T1: { 's1-1': { score: 5 } } },
      logs: { l1: { byUid: 'adm', at: now } },
      panelRoles: {},
      payments: { '2026-12': { g1: { s1: { st: 'paid', amt: 100 } } } },
    }));

    const db = (uid) => env.authenticatedContext(uid, { auth_time: Math.floor(now / 1000) }).database();
    const adm = db('adm'), t1 = db('t1'), t2 = db('t2'), off = db('off');
    const stranger = db('selfSignup');                    // o'zi ro'yxatdan o'tgan begona hisob
    const anon = env.unauthenticatedContext().database(); // kirmagan (o'quvchi brauzeri)

    // ---------- 1) Begona (self sign-up) foydalanuvchi
    await check("begona hisob xodimlar ro'yxatini o'qiy olmaydi (/teachers)", () => assertFails(get(ref(stranger, 'teachers'))));
    await check("begona hisob o'zini admin qila olmaydi", () => assertFails(set(ref(stranger, 'teachers/selfSignup'), { name: 'x', role: 'admin', active: true })));
    await check("begona hisob o'zini oddiy laoshi ham qila olmaydi", () => assertFails(set(ref(stranger, 'teachers/selfSignup'), { name: 'x', role: 'teacher', active: true })));
    await check("begona hisob guruhlarni o'qiy olmaydi", () => assertFails(get(ref(stranger, 'groups'))));
    await check("begona hisob o'quvchilar ro'yxatini o'qiy olmaydi", () => assertFails(get(ref(stranger, 'groupStudents/g1'))));
    await check("begona hisob kodlar jadvalini o'qiy olmaydi", () => assertFails(get(ref(stranger, 'codes/c1'))));
    await check("begona hisob test javoblarini o'qiy olmaydi", () => assertFails(get(ref(stranger, 'testKeys/T1'))));
    await check("begona hisob to'lovlarni o'qiy olmaydi", () => assertFails(get(ref(stranger, 'payments'))));
    await check("begona hisob system/bootstrapped ni qayta yoza olmaydi", () => assertFails(set(ref(stranger, 'system/bootstrapped'), 2)));

    // ---------- 2) Kirmagan o'quvchi brauzeri
    await check("o'quvchi /teachers ni o'qiy olmaydi", () => assertFails(get(ref(anon, 'teachers'))));
    await check("o'quvchi roster'ni o'qiy olmaydi", () => assertFails(get(ref(anon, 'roster/g1/h1'))));
    await check("o'quvchi boshqa guruh davomatini to'liq o'qiy olmaydi", () => assertFails(get(ref(anon, 'attendance/g1'))));
    await check("o'quvchi testning barcha sessiyalarini ro'yxatlay olmaydi", () => assertFails(get(ref(anon, 'sessions/T1'))));
    await check("o'quvchi test kalitini (PIN, javoblar) o'qiy olmaydi", () => assertFails(get(ref(anon, 'testKeys/T1'))));
    await check("o'quvchi natijani showScore='never' bo'lsa o'qiy olmaydi", () => assertFails(get(ref(anon, 'results/T1/s1-1'))));
    await check("o'quvchi natija yoza olmaydi", () => assertFails(set(ref(anon, 'results/T1/s1-1'), { score: 100 })));
    await check("o'quvchi logs'ga yoza olmaydi", () => assertFails(set(ref(anon, 'logs/x'), { byUid: 'adm', at: now })));

    // ---------- 3) Laoshi faqat o'z guruhini boshqaradi
    await check("laoshi o'z guruhi o'quvchilarini o'qiydi", () => assertSucceeds(get(ref(t1, 'groupStudents/g1'))));
    await check("laoshi boshqa laoshi guruhi o'quvchilarini o'qiy olmaydi", () => assertFails(get(ref(t1, 'groupStudents/g2'))));
    await check("laoshi boshqa guruhga o'quvchi qo'sha olmaydi", () => assertFails(set(ref(t1, 'groupStudents/g2/x'), { name: 'X', code: 'CCCCCC' })));
    await check("laoshi boshqa guruh davomatini o'qiy olmaydi", () => assertFails(get(ref(t2, 'attendance/g1'))));
    await check("laoshi boshqa laoshi testining kalitini o'qiy olmaydi", () => assertFails(get(ref(t2, 'testKeys/T1'))));
    await check("laoshi o'z testining sessiyalarini o'qiydi", () => assertSucceeds(get(ref(t1, 'sessions/T1'))));
    await check("laoshi boshqa laoshi testi sessiyalarini o'qiy olmaydi", () => assertFails(get(ref(t2, 'sessions/T1'))));

    // ---------- 4) Rolni oshirish (privilege escalation)
    await check("laoshi o'z rolini admin qila olmaydi", () => assertFails(update(ref(t1, 'teachers/t1'), { role: 'admin' })));
    await check("laoshi o'z holatini (active) o'zgartira olmaydi", () => assertFails(update(ref(off, 'teachers/off'), { active: true })));
    await check("laoshi o'z ismini o'zgartira oladi", () => assertSucceeds(update(ref(t1, 'teachers/t1'), { name: 'Laoshi Bir' })));
    await check("laoshi boshqa xodim profilini o'zgartira olmaydi", () => assertFails(update(ref(t1, 'teachers/t2'), { name: 'Hacked' })));
    await check("laoshi panel rolini o'zlashtira olmaydi", () => assertFails(set(ref(t1, 'panelRoles/t1'), 'director')));
    await check("laoshi o'ziga to'lov ruxsatini bera olmaydi", () => assertFails(set(ref(t1, 'panelAccess/t1/pay'), 'allow')));
    await check("laoshi audit jurnalini (logs) o'qiy olmaydi", () => assertFails(get(ref(t1, 'logs'))));
    await check("laoshi boshqa xodimning kirishlar tarixini o'qiy olmaydi", () => assertFails(get(ref(t1, 'logins/t2'))));
    await check("admin rol bera oladi", () => assertSucceeds(set(ref(adm, 'panelRoles/t2'), 'moderator')));

    // ---------- 5) O'chirilgan (active:false) xodim
    await check("o'chirilgan xodim /teachers ni o'qiy olmaydi", () => assertFails(get(ref(off, 'teachers'))));
    await check("o'chirilgan xodim o'z profilini o'qiy oladi (xabar ko'rsatish uchun)", () => assertSucceeds(get(ref(off, 'teachers/off'))));
    await check("o'chirilgan xodim guruhlarni o'qiy olmaydi", () => assertFails(get(ref(off, 'groups'))));
    await check("faol laoshi xodimlar ro'yxatini o'qiydi (ilova ishlashi uchun)", () => assertSucceeds(get(ref(t1, 'teachers'))));

    // ---------- 6) Test PIN'ini brute-force qilish
    const ses = 'sessions/T1/s1-1';
    await check("bitta so'rovda PIN + status yuborib bo'lmaydi (eski usul)", () => assertFails(update(ref(anon, ses), { unlockTry: '123456', status: 'active' })));
    await check("unlockAt'siz PIN yozib bo'lmaydi", () => assertFails(update(ref(anon, ses), { unlockTry: '000000' })));
    await check("noto'g'ri PIN yoziladi (unlockAt bilan)", () => assertSucceeds(update(ref(anon, ses), { unlockTry: '000000', unlockAt: serverTimestamp(), unlockN: 1 })));
    await check("noto'g'ri PIN bilan qulf ochilmaydi", () => assertFails(update(ref(anon, ses), { status: 'active', unlockTry: null })));
    await check("5 soniya ichida ikkinchi urinish rad etiladi", () => assertFails(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp(), unlockN: 2 })));
    await new Promise((r) => setTimeout(r, 5200));
    await check("hisoblagichsiz urinish rad etiladi", () => assertFails(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp() })));
    await check("hisoblagichni kamaytirib yoki sakratib bo'lmaydi", async () => { for (const unlockN of [1, 0, 5]) await assertFails(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp(), unlockN })); });
    await check("hisoblagichni PIN'siz o'chirib bo'lmaydi", async () => { await assertFails(set(ref(anon, ses + '/unlockN'), null)); await assertFails(update(ref(anon, ses), { status: 'active', unlockTry: null, unlockN: null })); });
    await check("5 soniyadan keyin to'g'ri PIN yoziladi", () => assertSucceeds(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp(), unlockN: 2 })));
    await check("PIN'ni o'chirmasdan qulf ochilmaydi (bir martalik kod)", () => assertFails(set(ref(anon, ses + '/status'), 'active')));
    await check("to'g'ri saqlangan PIN bilan qulf ochiladi, hisoblagich tozalanadi", () => assertSucceeds(update(ref(anon, ses), { status: 'active', unlockTry: null, unlockN: null })));
    await check("ochilgach PIN sessiyada qolmaydi", async () => { const v = (await get(ref(anon, ses + '/unlockTry'))).val(); if (v !== null) throw new Error('PIN qolgan'); });
    await check("sessiya qayta qulflanadi", () => assertSucceeds(set(ref(anon, ses + '/status'), 'locked')));
    await check("qayta qulfni PIN'siz ochib bo'lmaydi (status)", () => assertFails(set(ref(anon, ses + '/status'), 'active')));
    await check("qayta qulfni PIN'siz ochib bo'lmaydi (status + o'chirish)", () => assertFails(update(ref(anon, ses), { status: 'active', unlockTry: null })));
    await env.withSecurityRulesDisabled(async (ctx) => update(ref(ctx.database(), ses), { unlockTry: '123456', unlockAt: Date.now() - 61000 }));
    await check("60 soniyadan eski PIN bilan qulf ochilmaydi", () => assertFails(update(ref(anon, ses), { status: 'active', unlockTry: null })));
    await env.withSecurityRulesDisabled(async (ctx) => update(ref(ctx.database(), ses), { unlockTry: '123456', unlockAt: null }));
    await check("eski usuldan qolgan (vaqtsiz) PIN bilan qulf ochilmaydi", () => assertFails(update(ref(anon, ses), { status: 'active', unlockTry: null })));
    await check("yangi PIN kiritilsa qulf yana ochiladi", async () => {
      await assertSucceeds(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp(), unlockN: 1 }));
      await assertSucceeds(update(ref(anon, ses), { status: 'active', unlockTry: null, unlockN: null })); });
    // progressiv kutish: 5 xato → 60 s, 10 xato → 15 daqiqa (vaqt sun'iy orqaga suriladi)
    const wait = async (n, ago, ok) => { await env.withSecurityRulesDisabled(async (ctx) => update(ref(ctx.database(), ses), { status: 'locked', unlockTry: '000000', unlockN: n, unlockAt: Date.now() - ago }));
      await (ok ? assertSucceeds : assertFails)(update(ref(anon, ses), { unlockTry: '123456', unlockAt: serverTimestamp(), unlockN: n + 1 })); };
    await check("4 xatodan keyin 6 s kutish yetarli", () => wait(4, 6000, true));
    await check("5 xatodan keyin 50 s da rad, 61 s da ruxsat", async () => { await wait(5, 50000, false); await wait(5, 61000, true); });
    await check("10 xatodan keyin 14 daqiqada rad (to'g'ri PIN bo'lsa ham), 15 daqiqadan keyin ruxsat", async () => { await wait(10, 840000, false); await wait(10, 901000, true); });
    await check("laoshi 10 xatodan keyin ham darhol ocha oladi", async () => { await env.withSecurityRulesDisabled(async (ctx) => update(ref(ctx.database(), ses), { status: 'locked', unlockN: 12, unlockAt: Date.now() }));
      await assertSucceeds(update(ref(t1, ses), { status: 'active', unlockTry: null, unlockAt: null, unlockN: null })); });
    await check("faol sessiyada PIN yozib bo'lmaydi", () => assertFails(update(ref(anon, 'sessions/T1/s2-1'), { unlockTry: '1', unlockAt: serverTimestamp(), unlockN: 1 })));

    // ---------- 7) O'quvchi boshqa o'quvchining sessiyasini yarata olmaydi
    await check("roster'da yo'q o'quvchi nomidan sessiya ochib bo'lmaydi", () => assertFails(set(ref(anon, 'sessions/T1/s9-1'), {
      status: 'active', startedAt: serverTimestamp(), name: 'Begona', studentId: 's9', attempt: 1, h: 'h1' })));
  } finally {
    await env.cleanup();
  }
  for (const [s, n] of results) console.log(s + ' ' + n);
  const fail = results.filter((r) => r[0] === 'FAIL').length;
  console.log(`\n${results.length - fail}/${results.length} PASS`);
  process.exit(fail ? 1 : 0);
})();
