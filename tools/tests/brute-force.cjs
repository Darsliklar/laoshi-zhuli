// 🔐 Brute-force himoyasi (2026-12-25). Haqiqiy Edge Function fayllari Deno'da, haqiqiy SQL lokal PostgreSQL 17 da.
// Firebase, Google va Telegram soxta; tashqi so'rov yo'q; hamma hisob va kodlar sun'iy.
// Kerak (alohida katalogda): npm i deno@2.1.4 @embedded-postgres/linux-x64@17.12.0-beta.19 pg
//   NODE_PATH=<katalog>/node_modules DENO=<katalog>/node_modules/@deno/linux-x64-glibc/deno node tools/tests/brute-force.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn } = require('child_process'), assert = require('assert/strict');
const P = require('./auth/pg.cjs'), ROOT = path.resolve(__dirname, '../..');
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const res = []; const check = async (n, f) => { try { const x = await f(); res.push(1); console.log('PASS', n + (x ? ' — ' + x : '')); } catch (e) { res.push(0); console.log('FAIL', n + ' — ' + String(e && e.message || e).slice(0, 400)); } };
const edges = [];
const edge = (file, port, url) => new Promise((ok, no) => {
  const p = spawn(process.env.DENO || 'deno', ['run', '-A', '--no-lock', '--node-modules-dir=none', '--no-config', path.join(__dirname, 'auth/edge.ts'), 'file://' + path.join(ROOT, file), String(port), url]); let err = '';
  const base = `http://127.0.0.1:${port}/`;
  const E = { log: () => err, stop: () => p.kill('SIGKILL'), ctl: (b) => fetch(base + '__ctl', { method: 'POST', body: JSON.stringify(b) }).then((r) => r.json()),
    post: (b, ip = '192.0.2.1', h = {}) => fetch(base, { method: 'POST', headers: { 'content-type': 'application/json', ...(ip ? { 'x-forwarded-for': ip } : {}), ...h }, body: JSON.stringify(b) }).then(async (r) => ({ s: r.status, b: await r.json().catch(() => null) })) };
  edges.push(E); p.stdout.on('data', (d) => /READY/.test(d) && ok(E)); p.stderr.on('data', (d) => { err += d; }); p.on('exit', (c) => no(new Error('deno ' + c + ' ' + err.slice(-800))));
});
const count = (a, f) => a.filter(f).length, par = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));

(async () => {
  const d = await P.start(+process.env.PGTEST_PORT || 55433);
  try {
    const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
    await d.pool.query(read('tools/tests/auth/fixture.sql') + read('tools/code-tries.sql'));
    await d.pool.query(read('tools/auth-guard.sql'));
    const code = 'AB12CD', L = 'L-0123456789ABCDEF', PIN = '1234567890123456', ref = sha('staff-login:' + L + ':' + PIN);
    const fb = { codes: { [sha('code:' + code)]: { g: 'gdemo' } }, roster: { gdemo: { [sha('gdemo:' + code)]: { s: 's1', n: 'Demo' } } },
      staffKeys: { [ref]: 'u1' }, staffKeyCurrent: { u1: ref }, teachers: { u1: { role: 'teacher', active: true, name: 'Demo' } } };
    const one = async (s, a) => Object.values((await d.q(s, a))[0])[0];
    const age = (scope, min) => d.q(`with a as (update code_tries set at = at - make_interval(mins => $2) where scope = $1) update auth_blocks set at = at - make_interval(mins => $2), until = until - make_interval(mins => $2) where scope = $1`, [scope, min]);

    console.log('\n== O\'quvchi kodi (student-auth)');
    const st = await edge('tools/edge/student-auth.ts', 9111, d.url); await st.ctl({ set: { fb } });
    const dev = (n) => 'demodevice' + n, wrong = (i, dv, ip) => st.post({ code: 'WR' + (1000 + i), dev: dv }, ip);
    await check("to'g'ri kod kiradi", async () => { const r = await st.post({ code, dev: dev(0) }); assert.equal(r.s, 200); assert.match(r.b.token, /^[0-9a-f]{64}$/); });
    await check('bitta qurilma: 1–9-xato 404, 10-xato 429 va ~900 s', async () => { let r; for (let i = 0; i < 9; i++) { r = await wrong(i, dev(1), '192.0.2.10'); assert.equal(r.s, 404); assert.equal(r.b.left, 9 - i); } r = await wrong(9, dev(1), '192.0.2.10'); assert.equal(r.s, 429); assert.ok(r.b.wait > 890 && r.b.wait <= 900, r.b.wait); });
    await check("blok paytida shu qurilmada to'g'ri kod ham tekshirilmaydi", async () => assert.equal((await st.post({ code, dev: dev(1) }, '192.0.2.10')).s, 429));
    await check("qonuniy: o'sha Wi-Fi dagi BOSHQA o'quvchi kiraveradi", async () => assert.equal((await st.post({ code, dev: dev(2) }, '192.0.2.10')).s, 200));
    await check("qurilma ID sini almashtirib turgan hujumchi: tarmoqdan 30 xatodan keyin blok", async () => { const a = []; for (let i = 0; i < 40; i++) a.push(await wrong(i, dev('r' + i), '192.0.2.20')); assert.equal(count(a, (x) => x.s === 404), 29); assert.equal(count(a, (x) => x.s === 429), 11); });
    await check('parallel 200 so\'rov, bitta qurilma: Firebase\'da ko\'pi bilan 10 kod tekshiriladi', async () => { await st.ctl({ clear: 1 }); const a = await par(200, (i) => wrong(i, dev('p'), '192.0.2.30')); const n = (await st.ctl({ clear: 1 })).out.filter((x) => /\/codes\//.test(x.url)).length; assert.ok(n >= 1 && n <= 10, 'tekshirildi: ' + n); assert.equal(count(a, (x) => x.s === 200), 0); return 'tekshirildi ' + n; });
    await check('parallel 300 so\'rov, qurilmalar har xil: ko\'pi bilan 30 kod tekshiriladi', async () => { const a = await par(300, (i) => wrong(i, dev('q' + i), '192.0.2.31')); const n = (await st.ctl({ clear: 1 })).out.filter((x) => /\/codes\//.test(x.url)).length; assert.ok(n >= 11 && n <= 30, 'tekshirildi: ' + n); return 'tekshirildi ' + n; });
    await check("IPv6: bitta /64 ichida manzil almashtirish yordam bermaydi", async () => { const a = []; for (let i = 0; i < 35; i++) a.push(await wrong(i, dev('v' + i), '2001:db8:1:2::' + (i + 1).toString(16))); assert.equal(count(a, (x) => x.s === 404), 29); });
    await check('IP sarlavhasiz so\'rovlar ham cheklanadi (umumiy 60)', async () => { const a = []; for (let i = 0; i < 65; i++) a.push(await wrong(i, dev('n' + i), '')); assert.equal(count(a, (x) => x.s === 404), 59); });
    await check('progressiv: 15 → 30 → 60 → 60 daqiqa', async () => { const w = []; for (let k = 0; k < 4; k++) { let r; for (let i = 0; i < 10; i++) r = await wrong(i, dev('g'), '192.0.2.' + (40 + k)); assert.equal(r.s, 429); w.push(Math.round(r.b.wait / 60)); await age('code', w[k] + 1); } assert.deepEqual(w, [15, 30, 60, 60]); });
    await check('blok tugagach to\'g\'ri kod ishlaydi', async () => assert.equal((await st.post({ code, dev: dev('g') }, '192.0.2.40')).s, 200));
    await check("qonuniy: 30 o'quvchi bitta Wi-Fi dan bir vaqtda to'g'ri kod bilan kiradi, hech kim bloklanmaydi", async () => { const a = await par(30, (i) => st.post({ code, dev: dev('c' + i) }, '192.0.2.50')); assert.equal(count(a, (x) => x.s === 200), 30); assert.equal(await one("select count(*)::int from code_tries where net = '192.0.2.50'"), 0); });
    await check("qonuniy: 45 o'quvchi bir vaqtda — ortiqchasi blok emas, 3 s \"band\" oladi va qayta kiradi", async () => { const a = await par(45, (i) => st.post({ code, dev: dev('e' + i) }, '192.0.2.51')); const busy = a.filter((x) => x.s === 429); assert.ok(busy.every((x) => x.b.wait <= 3)); const b = await par(busy.length, (i) => st.post({ code, dev: dev('e2' + i) }, '192.0.2.51')); assert.equal(count(a, (x) => x.s === 200) + count(b, (x) => x.s === 200), 45); assert.equal(await one("select count(*)::int from auth_blocks where subj = 'net:192.0.2.51'"), 0); return 'band: ' + busy.length; });
    await check('Firebase tarmoq xatosi: javobda va jurnalda token yo\'q, urinish hisoblanmaydi', async () => { await st.ctl({ set: { fail: 'net' } }); const r = await st.post({ code, dev: dev('f') }, '192.0.2.60'); await st.ctl({ set: { fail: '' } }); assert.equal(r.s, 500); assert.deepEqual(r.b, { error: 'server' }); assert.ok(!/SOXTA-MAXFIY/.test(JSON.stringify(r.b) + st.log())); assert.equal(await one("select count(*)::int from code_tries where net = '192.0.2.60'"), 0); });
    await check('token URL\'da emas, sarlavhada', async () => { await st.post({ code, dev: dev('f') }); const o = (await st.ctl({ clear: 1 })).out.filter((x) => /firebaseio/.test(x.url)); assert.ok(o.length && o.every((x) => !/access_token/.test(x.url) && x.auth)); });
    await check('himoya bazasi ishlamasa kod tekshirilmaydi (503)', async () => { await st.ctl({ set: { dbFail: true }, clear: 1 }); const r = await st.post({ code, dev: dev('h') }); const o = (await st.ctl({ set: { dbFail: false }, clear: 1 })).out; assert.equal(r.s, 503); assert.equal(count(o, (x) => /\/codes\//.test(x.url)), 0); });

    console.log('\n== Laoshi ID + PIN (tg-laoshi staffLogin)');
    const tl = await edge('tools/tg-laoshi.ts', 9112, d.url); await tl.ctl({ set: { fb } });
    const staff = (pin, ip, c = L) => tl.post({ action: 'staffLogin', code: c, pin }, ip), bad = (i) => String(2e15 + i);
    await check("to'g'ri ID va PIN kiradi", async () => { const r = await staff(PIN, '198.51.100.1'); assert.equal(r.s, 200); assert.ok(r.b.token); });
    await check('9 xato 401, 10-xato 429; blokda to\'g\'ri PIN ham rad', async () => { for (let i = 0; i < 9; i++) assert.equal((await staff(bad(i), '198.51.100.2')).s, 401); const r = await staff(bad(9), '198.51.100.2'); assert.equal(r.s, 429); assert.ok(r.b.wait > 890); assert.equal((await staff(PIN, '198.51.100.2')).s, 429); });
    await check('akkaunt qulflanmaydi: laoshi boshqa tarmoqdan darhol kiradi', async () => assert.equal((await staff(PIN, '198.51.100.3')).s, 200));
    await check('parallel 300 so\'rov: ko\'pi bilan 10 PIN tekshiriladi', async () => { await tl.ctl({ clear: 1 }); await par(300, (i) => staff(bad(i), '198.51.100.4')); const n = (await tl.ctl({ clear: 1 })).out.filter((x) => /\/staffKeys\//.test(x.url)).length; assert.ok(n >= 1 && n <= 10, 'tekshirildi: ' + n); return 'tekshirildi ' + n; });
    await check('o\'quvchi kodi xatolari laoshi kirishini bloklamaydi (alohida hisob)', async () => assert.equal((await staff(PIN, '192.0.2.20')).s, 200));
    await check('mavjud va mavjud bo\'lmagan ID uchun javob bir xil', async () => { const a = await staff(bad(1), '198.51.100.7'), b = await staff(bad(1), '198.51.100.8', 'L-FFFFFFFFFFFFFFFF'); assert.equal(a.s, 401); assert.deepEqual(a, b); });
    await check('tarmoq xatosi: javob va app_secrets jurnalida token yo\'q', async () => { await tl.ctl({ set: { fail: 'net' } }); const r = await staff(PIN, '198.51.100.9'); await tl.ctl({ set: { fail: '' } }); assert.equal(r.s, 500); assert.deepEqual(r.b, { ok: false, error: 'server' }); assert.ok(!/SOXTA-(MAXFIY|BOT)/.test(JSON.stringify(r.b) + tl.log())); });

    console.log('\n== Telegram bot');
    const tn = await edge('tools/tg-notify.ts', 9113, d.url); await tn.ctl({ set: { fb } });
    await d.pool.query("create table if not exists student_tg(student_id text, link_code text, link_at timestamptz, chat_id bigint); create table if not exists parent_tokens(token text, student_id text); create or replace function _tg_link_code(p_gid text, p_sid text, p_name text, p_chat bigint) returns json language sql as $$ select json_build_object('ok', true, 'name', p_name, 'group', 'Demo', 'n_ok', 1, 'n_all', 1) $$");
    const hook = sha('hskx-hook:1:SOXTA-BOT-TOKEN').slice(0, 48);
    const msg = (text, id, h = hook) => tn.post({ message: { message_id: 1, chat: { id, type: 'private' }, from: { id }, text } }, '203.0.113.1', { 'x-telegram-bot-api-secret-token': h });
    const said = async () => (await tn.ctl({ clear: 1 })).tg.map((x) => String(x.text));
    await check('soxta webhook siri rad etiladi', async () => { assert.equal((await msg(code, 1, 'x'.repeat(48))).s, 401); assert.equal((await said()).length, 0); });
    await check("to'g'ri o'quvchi kodi botda ulanadi (qoidalar yopilgandan keyin buzilgan edi)", async () => { await msg(code, 700); assert.match((await said()).join(), /siz botga ulandingiz/); });
    await check("to'g'ri kod urinish hisobidan chiqadi", async () => assert.equal(await one('select count(*)::int from tg_code_tries where chat_id = 700'), 0));
    for (const [n, t, id] of [["o'quvchi kodi", (i) => 'ZZ' + (1000 + i), 701], ['/start KOD (laoshi)', (i) => '/start WRNG' + (1000 + i), 702], ['/start s_ (o\'quvchi)', (i) => '/start s_wrongcode' + i, 703], ['/start p_ (ota-ona)', (i) => '/start p_wrongcode' + i, 704]])
      await check(n + ': 6 xatodan keyin 1 soatga to\'xtaydi', async () => { for (let i = 0; i < 9; i++) await msg(t(i), id); const s = await said(); assert.equal(count(s, (x) => /Juda ko'p urinish/.test(x)), 3); });
    await check('parallel 60 xabar: ko\'pi bilan 6 urinish', async () => { await par(60, (i) => msg('/start WRNG' + (1000 + i), 705)); const s = await said(); assert.equal(count(s, (x) => /Kod topilmadi/.test(x)), 6); });

    console.log('\n== Qurilma tasdig\'i (B-2): teacher-auth va tg-laoshi');
    {
      const kp = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
      const jwks = { keys: [{ ...kp.publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }] };
      const tok = (sub, at) => { const x = b({ alg: 'RS256', kid: 'k1' }) + '.' + b({ sub, aud: 'laoshi-zhuli', iss: 'https://securetoken.google.com/laoshi-zhuli', iat: at, exp: now + 3600, auth_time: at }); return x + '.' + crypto.sign('RSA-SHA256', Buffer.from(x), kp.privateKey).toString('base64url'); };
      const G = (gate) => ({ teachers: { adm: { role: 'admin', active: true, name: 'A' }, u1: { role: 'teacher', active: true, name: 'L' } }, secCfg: { gate }, secOk: { adm: { [now - 10]: { dh: 'x' } } } });
      await d.pool.query("create or replace function _fb_session(p_uid text, p_email text, p_name text, p_role text, p_token text) returns json language sql as $$ select json_build_object('name', p_name) $$");
      const ta = await edge('tools/edge/teacher-auth.ts', 9114, d.url); const each = (set) => Promise.all([ta, tl].map((x) => x.ctl({ set }))); await each({ jwks, fb: G(true) });
      const sess = (at) => ta.post({ idToken: tok('adm', at) }), act = (at) => tl.post({ action: 'staffKey', uid: 'u1', idToken: tok('adm', at) });
      await check("tasdiqlanmagan kirishga HSK Xotira sessiyasi berilmaydi (403), tasdiqlanganga beriladi", async () => { const x = await sess(now - 5); assert.equal(x.s, 403); assert.deepEqual(x.b, { error: 'device_pending' }); const y = await sess(now - 10); assert.equal(y.s, 200); assert.ok(y.b.token); });
      await check("tasdiqlanmagan kirish bilan xodim kaliti (ID+PIN) yaratib bo'lmaydi, tasdiqlangan bilan bo'ladi", async () => { const x = await act(now - 5); assert.equal(x.s, 403); assert.equal(x.b.error, 'device_pending'); assert.notEqual((await act(now - 10)).b?.error, 'device_pending'); });
      await check("gate o'chiq: ikkalasi avvalgidek", async () => { await each({ fb: G(null) }); assert.equal((await sess(now - 5)).s, 200); assert.notEqual((await act(now - 5)).b?.error, 'device_pending'); });
      await tl.ctl({ set: { fb } });
    }

    console.log('\n== Zaxira kodi (backup_load)');
    const load = async (c, ip) => { const k = await d.pool.connect(); try { await k.query('begin'); await k.query("select set_config('request.headers', $1, true)", [JSON.stringify(ip ? { 'cf-connecting-ip': ip } : {})]); const r = await k.query('select backup_load($1) v', [c]); await k.query('commit'); return r.rows[0].v; } catch (e) { await k.query('rollback'); return e.message; } finally { k.release(); } };
    await check('bitta tarmoq 10 xatodan keyin bloklanadi', async () => { const a = []; for (let i = 0; i < 12; i++) a.push(await load('XX' + i, '203.0.113.5')); assert.equal(count(a, (x) => x === null), 10); assert.equal(a[11], 'too_many_attempts'); });
    await check('hujumchi boshqa odamning tiklashini to\'xtata olmaydi', async () => { await par(200, (i) => load('YY' + i, '203.0.113.5')); assert.equal((await load('DEMOCODE22', '203.0.113.6')).sid, 'demo_student'); });
    await check("mijoz yuborgan x-client-ip hisobga olinmaydi", async () => { const k = await d.pool.connect(); try { await k.query("select set_config('request.headers', $1, false)", [JSON.stringify({ 'cf-connecting-ip': '203.0.113.5', 'x-client-ip': '8.8.8.8' })]); await assert.rejects(k.query("select backup_load('DEMOCODE22')"), /too_many_attempts/); } finally { await k.query("select set_config('request.headers', '', false)"); k.release(); } });

    console.log('\n== Worker mosligi, ogohlantirish, jurnal');
    await check('_code_gate/_code_fail eski imzo va javob maydonlari bilan ishlaydi', async () => { let r; for (let i = 0; i < 29; i++) r = await one('select _code_fail($1,$2)', ['203.0.113.20', 'zhuli']); assert.deepEqual(r, { blocked: false, wait: 0, left: 1 }); r = await one('select _code_fail($1,$2)', ['203.0.113.20', 'zhuli']); assert.equal(r.blocked, true); assert.ok(r.wait > 890); assert.equal((await one('select _code_gate($1)', ['203.0.113.20'])).blocked, true); assert.equal((await one('select _code_gate($1)', ['203.0.113.21'])).blocked, false); });
    await check('adminga xabar: tarmoq bloklanganda', async () => assert.ok((await d.q("select 1 from notify_queue where text ~ 'Kirish vaqtincha cheklandi' and teacher_id = '00000000-0000-0000-0000-000000000001'")).length));
    await check('adminga xabar: bitta Laoshi ID ga 5 xato (soatiga 1 marta)', async () => assert.equal(await one("select count(*)::int from notify_queue where text ~ 'Bitta Laoshi ID ga'"), 1));
    await check("adminga xabar: 1 soatda 5 tarmoq bloklansa (soatiga 1 marta)", async () => { await d.q("delete from auth_blocks"); await d.q("delete from auth_alerts where k like 'spread%'"); await d.q("delete from notify_queue where text ~ 'Ko''p tarmoqdan'");
      for (let n = 0; n < 7; n++) for (let i = 0; i < 30; i++) await one('select _code_fail($1,$2)', ['203.0.113.' + (100 + n), 'zhuli']); assert.equal(await one("select count(*)::int from notify_queue where text ~ 'Ko''p tarmoqdan'"), 1); });
    await check('jurnal, navbat va funksiya loglarida kod, PIN, ID, token yo\'q', async () => { const all = JSON.stringify([await d.q('select * from code_tries'), await d.q('select * from auth_blocks'), await d.q('select * from auth_alerts'), await d.q('select * from notify_queue'), await d.q('select * from tg_code_tries'), await d.q('select * from app_secrets')]) + edges.map((e) => e.log()).join(); for (const s of [code, PIN, L, 'WR10', 'ZZ10', 'WRNG', 'DEMOCODE22', '2000000000', 'SOXTA-MAXFIY', 'SOXTA-BOT']) assert.ok(!all.includes(s), s); });
    await check('anon va authenticated himoya funksiyalarini chaqira olmaydi, jadvallarni o\'qiy olmaydi', async () => { const r = await d.q("select p.proname from pg_proc p where p.proname ~ '^_(auth_|code_|tg_)' and p.proname <> '_tg_link_code' and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))"); assert.deepEqual(r, []); for (const t of ['code_tries', 'auth_blocks', 'auth_alerts']) assert.equal(await one("select has_table_privilege('anon', $1, 'select')", [t]), false); });
    await check('_rand_code: uzunlik va alifbo to\'g\'ri, 5000 tada takror yo\'q', async () => { const r = await d.q('select _rand_code(10) c from generate_series(1,5000)'); assert.ok(r.every((x) => /^[A-HJ-NP-Z2-9]{10}$/.test(x.c))); assert.equal(new Set(r.map((x) => x.c)).size, 5000); assert.match((await d.q("select _rand_code(12,'abcdefghjkmnpqrstuvwxyz23456789') c"))[0].c, /^[a-hjkmnp-z2-9]{12}$/); });
    await check('migratsiyani ikkinchi marta yuritish xavfsiz', async () => { await d.pool.query(read('tools/auth-guard.sql')); });
  } finally { edges.forEach((e) => e.stop()); await d.stop(); }
  const f = res.filter((x) => !x).length; console.log(`\n${res.length - f}/${res.length} PASS`); process.exit(f ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
