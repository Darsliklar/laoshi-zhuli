// Regression muhiti (tools/tests/brute-force.cjs).
// Lokal izolyatsiya: haqiqiy Edge Function fayli + soxta Firebase/Google/Telegram + lokal PostgreSQL. Tashqi so'rov yo'q.
import pg from 'npm:pg@8';
const [file, port, pgurl] = Deno.args;
const db = new pg.Pool({ connectionString: pgurl, max: 40 });
const S: any = { fb: {}, fail: '', dbFail: false, out: [], tg: [], delay: 25 };
const real = globalThis.fetch;
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
globalThis.fetch = (async (inp: any, init: any = {}) => {
  const rq = inp instanceof Request ? inp : null, u = new URL(rq ? rq.url : String(inp)), m = init.method || rq?.method || 'GET';
  const H = new Headers(init.headers || rq?.headers); const body = init.body ?? (rq ? await rq.text() : null);
  S.out.push({ url: u.href.slice(0, 300), auth: H.has('authorization') });
  if (u.hostname === 'www.googleapis.com') return J(S.jwks);   // Firebase ochiq kalitlari (soxta)
  if (u.hostname === 'oauth2.googleapis.com') return J({ access_token: 'SOXTA-MAXFIY-TOKEN' });
  if (u.hostname.endsWith('firebaseio.com')) {
    // haqiqiy tarmoq xatosi: Deno xabarida to'liq URL bo'ladi
    if (S.fail === 'net') return await real('http://127.0.0.1:59999' + u.pathname + u.search, { headers: H });
    await new Promise((r) => setTimeout(r, S.delay));
    const admin = /SOXTA-MAXFIY-TOKEN/.test(u.search + (H.get('authorization') || '')), p = decodeURIComponent(u.pathname.slice(1, -5));
    if (/^(codes|roster|staffKeys|teachers)/.test(p) && !admin && !/[?&]auth=/.test(u.search)) return J({ error: 'Permission denied' }, 401);   // jonli qoidalar kabi
    let v = S.fb; for (const k of p.split('/').filter(Boolean)) v = v?.[k]; return J(v ?? null);
  }
  if (u.hostname === 'api.telegram.org') { const b = JSON.parse(String(body || '{}')); S.tg.push({ m: u.pathname.split('/').pop(), chat: b.chat_id, text: b.text }); return J({ ok: true, result: {} }); }
  if (u.hostname === 'sb.local') {
    if (S.dbFail) return J({ message: 'db down' }, 503);
    const p = u.pathname.replace('/rest/v1/', '');
    try {
      if (p.startsWith('rpc/')) { const a = JSON.parse(String(body || '{}')), k = Object.keys(a); const r = await db.query(`select ${p.slice(4)}(${k.map((x, i) => x + ' => $' + (i + 1)).join(',')}) v`, k.map((x) => a[x])); return J(r.rows[0].v); }
      const w: string[] = [], v: string[] = []; for (const [k, x] of u.searchParams) if (x.startsWith('eq.')) { v.push(x.slice(3)); w.push(`${k}::text = $${v.length}`); }
      if (m === 'GET') { const r = await db.query(`select * from ${p}${w.length ? ' where ' + w.join(' and ') : ''}`, v); return H.get('accept')?.includes('vnd.pgrst.object') ? (r.rows.length ? J(r.rows[0]) : J({ code: 'PGRST116', details: 'The result contains 0 rows', message: '0 rows' }, 406)) : J(r.rows); }
      return new Response(null, { status: 204 });
    } catch (e) { return J({ message: String((e as Error).message), code: 'X' }, 400); }
  }
  throw new Error('KUTILMAGAN TASHQI MANZIL: ' + u.hostname);
}) as typeof fetch;
const k = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pem = '-----BEGIN ' + 'PRIVATE KEY-----\n' + btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('pkcs8', k.privateKey)))) + '\n-----END ' + 'PRIVATE KEY-----';
Deno.env.set('SUPABASE_URL', 'https://sb.local'); Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'soxta'); Deno.env.set('TG_BOT_TOKEN', '1:SOXTA-BOT-TOKEN');
Deno.env.set('FIREBASE_SA_JSON', JSON.stringify({ client_email: 'a@demo.test', private_key: pem }));
const serve = Deno.serve; let h: any;
(Deno as any).serve = (x: any, y: any) => { h = typeof x === 'function' ? x : y; return {}; };
const mod = await import(file); h = h || mod.default;
serve({ port: +port, hostname: '127.0.0.1', onListen: () => console.log('READY') }, async (req) => {
  if (new URL(req.url).pathname === '/__ctl') { const b = await req.json(); Object.assign(S, b.set || {}); const r = { out: S.out, tg: S.tg }; if (b.clear) { S.out = []; S.tg = []; } return J(r); }
  return await h(req);
});
