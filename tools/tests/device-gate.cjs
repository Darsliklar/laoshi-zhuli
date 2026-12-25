// 🔐 B-2 / B-14: qurilma tasdig'i serverda. Haqiqiy database.rules.json (Database Emulator) + haqiqiy Worker kodi (rest.js) + haqiqiy Apps Script kodi.
// Telegram, Supabase va Google soxta; tashqi so'rov yo'q; hamma hisob sun'iy. Ishga tushirish:
//   WORKER=<yo'l>/worker/rest.js firebase emulators:exec --only database --project demo-zhuli "node tools/tests/device-gate.cjs"
const fs = require('fs'), vm = require('vm'), crypto = require('crypto'), path = require('path'), assert = require('assert/strict');
const { initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9901', NS = 'demo-zhuli-default-rtdb', LIVE = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const res = []; const check = async (n, f) => { try { const x = await f(); res.push(1); console.log('PASS', n + (x ? ' — ' + x : '')); } catch (e) { res.push(0); console.log('FAIL', n + ' — ' + String(e && e.message || e).slice(0, 300)); } };
const real = globalThis.fetch, J = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
const kp = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const T0 = Math.floor(Date.now() / 1000);
const claims = (uid, at) => ({ sub: uid, user_id: uid, aud: 'laoshi-zhuli', iss: 'https://securetoken.google.com/laoshi-zhuli', iat: at, exp: T0 + 3600, auth_time: at });
const signed = (uid, at) => { const x = b64({ alg: 'RS256', kid: 'k1', typ: 'JWT' }) + '.' + b64(claims(uid, at)); return x + '.' + crypto.sign('RSA-SHA256', Buffer.from(x), kp.privateKey).toString('base64url'); };
const plain = (uid, at) => b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({ ...claims(uid, at), aud: 'demo-zhuli', iss: 'https://securetoken.google.com/demo-zhuli' }) + '.';
// admin (qoidasiz) va xodim brauzeri kabi murojaat
const adm = async (p, method = 'GET', body) => (await real(`http://${EMU}/${p}.json?ns=${NS}`, { method, headers: { Authorization: 'Bearer owner' }, body: body === undefined ? undefined : JSON.stringify(body) })).json();
const as = async (uid, at, p, method = 'GET', body) => (await real(`http://${EMU}/${p}.json?ns=${NS}&auth=${plain(uid, at)}`, { method, body: body === undefined ? undefined : JSON.stringify(body) })).status;
let sent = [], mid = 100, asks = 0;
const LINK = { adm: 9001, t1: 9002 };   // t2 — botga ulanmagan
globalThis.fetch = async (u, o = {}) => {
  if (/^http:\/\/127\.0\.0\.1/.test(String(u && u.url || u))) return real(u, o);
  u = String(u);
  if (u.startsWith(LIVE)) { await new Promise((r) => setTimeout(r, 5)); return real(u.replace(LIVE, 'http://' + EMU) + '?ns=' + NS, { ...o, headers: { ...o.headers, Authorization: 'Bearer owner' } }); }
  if (u.includes('service_accounts/v1/jwk')) return J({ keys: [{ ...kp.publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256' }] });
  if (u.includes('oauth2')) return J({ access_token: 'soxta', expires_in: 3600 });
  if (u.includes('api.telegram.org')) { const b = JSON.parse(o.body || '{}'), m = u.split('/').pop(); const id = ++mid; sent.push({ m, id, ...b }); if (/Is this you|Bu sizmisiz|是您本人/.test(b.text || '') ) asks++; return J({ ok: true, result: { message_id: id } }); }
  if (u.startsWith('http://sb.test')) { const p = decodeURIComponent(u.split('/rest/v1/')[1]); let m;
    if ((m = p.match(/^teachers\?fb_uid=eq\.(\w+)/))) return J([{ id: 'T-' + m[1] }]);
    if ((m = p.match(/^tg_links\?teacher_id=eq\.T-(\w+)/))) return J(LINK[m[1]] ? [{ chat_id: LINK[m[1]] }] : []);
    if (/^teachers\?role=eq\.admin/.test(p)) return J([{ id: 'T-adm' }]); if (/^tg_links\?teacher_id=in/.test(p)) return J([{ chat_id: 9001 }]);
    return J([]); }
  throw new Error('kutilmagan manzil ' + u.slice(0, 80));
};
const cm = new Map(); globalThis.caches = { default: { match: async (k) => cm.has(k.url) ? new Response(cm.get(k.url)) : undefined, put: async (k, v) => { cm.set(k.url, await v.text()); }, delete: async (k) => cm.delete(k.url) } };

(async () => {
  const env0 = await initializeTestEnvironment({ projectId: 'demo-zhuli', database: { host: EMU.split(':')[0], port: +EMU.split(':')[1], rules: fs.readFileSync('database.rules.json', 'utf8') } });
  const wf = path.join('/tmp', 'dg-worker-' + process.pid + '.mjs'); fs.writeFileSync(wf, fs.readFileSync(process.env.WORKER, 'utf8') + '\nexport { kickOne };\n'); const M = await import(wf), W = M.default;
  const env = { SUPABASE_URL: 'http://sb.test', HSKX_SERVICE_KEY: 'k', TELEGRAM_BOT_TOKEN: 't', WEBHOOK_SECRET: 'w', FORWARD_URL: '', FB_SA: JSON.stringify({ client_email: 'x@y', private_key: kp.privateKey.export({ type: 'pkcs8', format: 'pem' }) }) };
  const log = console.log; let q = 0; const quiet = async (f) => { q++; console.log = () => {}; try { return await f(); } finally { if (!--q) console.log = log; } };
  const dev = (n) => crypto.createHash('md5').update('d' + n).digest('hex');
  const login = (uid, at, d, x = {}) => quiet(async () => { const r = await W.fetch(new Request('https://w/auth/device', { method: 'POST', headers: { 'cf-connecting-ip': '192.0.2.1' }, body: JSON.stringify({ idToken: signed(uid, at), dev: d, label: 'Demo', ...x }) }), env); return { s: r.status, ...(await r.json()) }; });
  const poll = (uid, at, pid) => quiet(async () => (await W.fetch(new Request('https://w/auth/device?pid=' + pid, { headers: { Authorization: 'Bearer ' + signed(uid, at) } }), env)).json());
  const press = async (uid, pid, op, from) => { const pd = await adm(`secPending/${uid}/${pid}`), chat = from || Object.values(pd.to)[0]; return quiet(() => W.fetch(new Request('https://w/tg', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': 'w' }, body: JSON.stringify({ callback_query: { id: 'c', data: `rs:zd:${pid}${op}`, from: { id: chat }, message: { message_id: pd.msgs[Object.values(pd.to)[0]], chat: { id: chat }, text: 'a\nb\nc' } } }) }), env)); };
  const gate = (v) => adm('secCfg/gate', 'PUT', v);
  const seed = () => adm('', 'PUT', { system: { bootstrapped: 1 }, teachers: { adm: { name: 'Admin', email: 'a@d.t', role: 'admin', active: true }, t1: { name: 'L1', email: '1@d.t', role: 'teacher', active: true }, t2: { name: 'L2', email: '2@d.t', role: 'teacher', active: true } },
    groups: { g1: { name: 'G1', ownerUid: 't1' }, g2: { name: 'G2', ownerUid: 't2' } }, groupStudents: { g1: { s1: { name: 'O', code: 'AAAAAA' } }, g2: { s2: { name: 'P', code: 'BBBBBB' } } }, tests: { T1: { title: 'T', ownerUid: 't1', status: 'open' } }, trash: { t1: { x: 1 } } });
  try {
    await seed();
    console.log('\n== Gate o\'chiq: hozirgi ishlash o\'zgarmaydi');
    await check('belgisiz xodim avvalgidek ishlaydi', async () => { assert.equal(await as('t1', T0, 'groupStudents/g1'), 200); assert.equal(await as('adm', T0, 'teachers'), 200); });
    await check('tanish qurilma: belgi gate yoqilishidan oldin yoziladi', async () => { const a = await login('adm', T0 - 50, dev('adm')); await press('adm', a.pending, 'y'); const b = await login('adm', T0 - 40, dev('adm')); assert.equal(b.ok, true); assert.ok(await adm(`secOk/adm/${T0 - 40}`)); });
    await check('ochiq turgan eski sahifaning 3 daqiqalik tekshiruvi ham belgi yozadi', async () => { const b = await login('adm', T0 - 30, dev('adm'), { check: 1 }); assert.equal(b.ok, true); assert.ok(await adm(`secOk/adm/${T0 - 30}`)); });

    console.log('\n== Gate yoqilgan: parolni bilgan hujumchi');
    await gate(true); const EV = T0 - 5;
    await check('admin paroli bilan (qurilma tasdig\'isiz) hech narsa o\'qilmaydi va yozilmaydi', async () => {
      for (const p of ['teachers', 'groups', 'groupStudents/g1', 'logs', 'payments', 'panelRoles', 'testKeys/T1', 'sessions/T1', 'trash', 'trash/adm', 'logins/adm', 'words', 'libKeys', 'payCfg']) assert.equal(await as('adm', EV, p), 401, p);
      for (const [p, v] of [['panelRoles/t2', 'director'], ['groups/gX', { name: 'X', ownerUid: 'adm' }], ['teachers/t1/role', 'admin'], ['announcements/a', { t: 1 }], ['teachers/adm/name', 'X']]) assert.equal(await as('adm', EV, p, 'PUT', v), 401, p); });
    await check('hujumchi o\'ziga belgi yoza olmaydi, gate\'ni o\'chira olmaydi', async () => { assert.equal(await as('adm', EV, `secOk/adm/${EV}`, 'PUT', { dh: 'x' }), 401); assert.equal(await as('adm', EV, 'secCfg/gate', 'PUT', false), 401); assert.equal(await as('t1', EV, 'secOk/adm'), 401); });
    let P; await check('so\'rov Telegram\'ga boradi; tasdiqlanmaguncha yopiq', async () => { sent = []; P = await login('adm', EV, dev('evil')); assert.ok(P.pending); assert.equal(sent.filter((x) => x.chat_id === 9001).length, 1); assert.equal((await poll('adm', EV, P.pending)).ok, false); assert.equal(await as('adm', EV, 'teachers'), 401); });
    await check('begona Telegram hisobi tugmani bosa olmaydi', async () => { await press('adm', P.pending, 'y', 6666); assert.equal(await adm(`secOk/adm/${EV}`), null); });
    await check('❌ bosilsa: kirish yopiq qoladi, barcha belgilar o\'chadi', async () => { await press('adm', P.pending, 'n'); assert.equal(await adm('secOk/adm'), null); assert.equal(await as('adm', EV, 'teachers'), 401); assert.equal(await as('adm', T0 - 40, 'teachers'), 401); });

    console.log('\n== Gate yoqilgan: qonuniy xodim');
    const N = T0 + 5;
    await check('admin tanish qurilmadan: so\'rovsiz darhol kiradi', async () => { await adm('staffCutoff', 'DELETE'); sent = []; const r = await login('adm', N, dev('adm')); assert.equal(r.ok, true); assert.equal(sent.length, 0); assert.equal(await as('adm', N, 'teachers'), 200); });
    await check('laoshi yangi qurilmadan: ✅ dan keyin o\'z guruhini ko\'radi, begonasini yo\'q', async () => { const r = await login('t1', N, dev('t1')); assert.ok(r.pending); assert.equal(await as('t1', N, 'groupStudents/g1'), 401); await press('t1', r.pending, 'y'); assert.equal((await poll('t1', N, r.pending)).ok, true); assert.equal(await as('t1', N, 'groupStudents/g1'), 200); assert.equal(await as('t1', N, 'groupStudents/g2'), 401); });
    await check('botga ulanmagan laoshi ham kiradi (qulflanib qolmaydi)', async () => { const r = await login('t2', N, dev('t2')); assert.equal(r.ok, true); assert.equal(r.unlinked, true); assert.equal(await as('t2', N, 'groupStudents/g2'), 200); });
    await check('tasdiqdan oldin o\'z profili va «onlayn» belgisi ishlaydi (kirish sahifasi uchun)', async () => { assert.equal(await as('t1', N + 1, 'teachers/t1'), 200); assert.equal(await as('t1', N + 1, 'staffCutoff/t1'), 200); assert.equal(await as('t1', N + 1, 'secCfg/gate'), 200); assert.equal(await as('t1', N + 1, `secOk/t1/${N + 1}`), 200); assert.equal(await as('t1', N + 1, 'staffOnline/t1/tab', 'PUT', { at: { '.sv': 'timestamp' }, page: 'home', device: 'x' }), 200); });
    await check('o\'quvchi (kirmagan) testlarni avvalgidek ochadi', async () => assert.equal((await real(`http://${EMU}/tests/T1.json?ns=${NS}`)).status, 200));
    await check('↩️ bekor qilish: tasdiqlangan qurilma darhol uziladi', async () => { const at = N + 10, r = await login('t1', at, dev('t1b')); await press('t1', r.pending, 'y'); assert.equal(await as('t1', at, 'groupStudents/g1'), 200); await press('t1', r.pending, 'k'); assert.equal(await adm(`secOk/t1/${at}`), null); assert.equal(await as('t1', at, 'groupStudents/g1'), 401); await adm('staffCutoff', 'DELETE'); });
    await check('localStorage yopiq brauzer (000…): tasdiq faqat shu kirishga, keyingisiga o\'tmaydi', async () => { const z = '0'.repeat(32), r = await login('t1', N + 20, z); await press('t1', r.pending, 'y'); assert.equal((await login('t1', N + 20, z)).ok, true); const e = await login('t1', N + 21, z); assert.ok(e.pending); assert.equal(e.ok, false); });
    await check('botda /sessiyalar → qurilmani chiqarish: shu qurilma darhol uziladi, boshqasi ishlayveradi', async () => { await adm('secLim', 'DELETE'); const a = N + 30, c = N + 31, r1 = await login('t1', a, dev('k1')); await press('t1', r1.pending, 'y'); const r2 = await login('t1', c, dev('k2')); await press('t1', r2.pending, 'y'); const dh = (await adm(`secOk/t1/${a}`)).dh; assert.equal(await M.kickOne(env, { kind: 'teacher', t: { id: 'T-t1', fb_uid: 't1' } }, 'd', dh.slice(0, 16)), true); assert.equal(await as('t1', a, 'groupStudents/g1'), 401); assert.equal(await as('t1', c, 'groupStudents/g1'), 200); });
    await check('favqulodda o\'chirgich: gate = false → hamma avvalgidek ishlaydi', async () => { await gate(false); assert.equal(await as('t1', N + 77, 'groupStudents/g1'), 200); await gate(true); assert.equal(await as('t1', N + 77, 'groupStudents/g1'), 401); });

    console.log('\n== B-14: tasdiq so\'rovlari soni');
    await check('parallel 40 so\'rov, qurilmalar har xil: Telegram\'ga ko\'pi bilan 5 so\'rov va 1 ogohlantirish', async () => { await adm('secLim', 'DELETE'); await adm('secPending/adm', 'DELETE'); sent = []; const a = await Promise.all(Array.from({ length: 40 }, (_, i) => login('adm', N + 100 + i, dev('x' + i)))); for (let i = 0; i < 3; i++) await login('adm', N + 200 + i, dev('y' + i)); const q = Object.keys(await adm('secPending/adm') || {}).length, w = sent.filter((x) => /5 martadan ko'p/.test(x.text || '')).length; assert.ok(q >= 1 && q <= 5, 'so\'rov ' + q); assert.ok(w <= 1); assert.ok(a.some((x) => x.s === 429)); assert.equal(a.filter((x) => x.ok).length, 0); return `so'rov ${q}, ogohlantirish ${w}`; });
    await check('limit paytida ham tanish qurilma kiradi', async () => assert.equal((await login('adm', N + 300, dev('adm'))).ok, true));
    await check('1 soatdan keyin limit ochiladi', async () => { const l = await adm('secLim/adm'); await adm('secLim/adm', 'PUT', { ...l, t: l.t - 3601e3 }); assert.ok((await login('adm', N + 301, dev('late'))).pending); });

    console.log('\n== Apps Script (parol tiklash, hisob o\'chirish)');
    const calls = []; const sync = {}; const G = { console, Logger: { log() {} }, JSON, Utilities: { base64DecodeWebSafe: (s) => [...Buffer.from(s.replace(/=+$/, ''), 'base64url')], newBlob: (b) => ({ getBytes: () => b, getDataAsString: () => Buffer.from(b).toString() }), computeDigest: () => [...crypto.randomBytes(32)], DigestAlgorithm: {}, getUuid: () => crypto.randomUUID() },
      CacheService: { getScriptCache: () => ({ get: () => 'tok', put() {} }) }, PropertiesService: {}, ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => t }) },
      UrlFetchApp: { fetch: (u, o) => { let v = null; if (/accounts:lookup/.test(u)) v = { users: [{ localId: 'adm' }] }; else if (/accounts:(update|delete)/.test(u)) { calls.push(u.split(':').pop()); v = {}; } else { const p = u.split('.json')[0].split('/').slice(3).join('/'); v = sync[p] ?? null; } return { getResponseCode: () => 200, getContentText: () => JSON.stringify(v) }; } } };
    vm.createContext(G); vm.runInContext(fs.readFileSync('apps-script/Code.gs', 'utf8').replace(/const FIREBASE_DB_URL\s*=\s*'[^']*'/, "const FIREBASE_DB_URL = 'https://db.test'"), G);
    const gas = (at, action = 'resetPassword') => JSON.parse(G.doPost({ postData: { contents: JSON.stringify({ action, idToken: signed('adm', at), targetUid: 't1' }) } }));
    Object.assign(sync, { 'teachers/adm': { role: 'admin', active: true }, 'teachers/t1': { role: 'teacher', email: '1@d.t' }, 'secCfg/gate': true, [`secOk/adm/${N}`]: { dh: 'x' } });
    await check('tasdiqlanmagan qurilmadan parol tiklab va hisob o\'chirib bo\'lmaydi', () => { assert.equal(gas(EV).ok, false); assert.equal(gas(EV, 'deleteUser').ok, false); assert.equal(calls.length, 0); });
    await check('tasdiqlangan qurilmadan ishlaydi; gate o\'chiq bo\'lsa ham', () => { assert.equal(gas(N).ok, true); sync['secCfg/gate'] = null; assert.equal(gas(EV).ok, true); });
    await check('staffCutoff dan oldingi kirish rad etiladi', () => { sync['staffCutoff/adm'] = (N + 1) * 1000; assert.equal(gas(N).ok, false); });
  } finally { fs.rmSync(wf, { force: true }); await env0.cleanup(); }
  const f = res.filter((x) => !x).length; console.log(`\n${res.length - f}/${res.length} PASS`); process.exit(f ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
