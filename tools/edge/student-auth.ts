// HSK Xotira — o'quvchi Laoshi Zhuli'dagi shaxsiy kodi bilan kiradi.
// Kod serverda tekshiriladi: codes/{sha('code:'+KOD)} -> guruh, roster/{gid}/{sha(gid+':'+KOD)} -> {s, n}.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';

const FB_DB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, '0')).join('');
// Firebase'ni admin kaliti bilan o'qiymiz (codes/ va roster/ ochiq o'qishdan yopilganda ham ishlasin); kalit bo'lmasa — eski usul
let fbTok = '', fbAt = 0;
async function fbToken(): Promise<string> {
  if (fbTok && Date.now() < fbAt) return fbTok;
  const raw = (Deno.env.get('FIREBASE_SA_JSON') ?? '').trim();
  if (!raw) return '';
  const sa = JSON.parse(raw);
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const tj = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
  if (!tj.access_token) throw new Error('oauth');
  fbAt = Date.now() + 3000000; return (fbTok = tj.access_token);
}
const get = async (p: string) => {
  const t = await fbToken().catch(() => '');
  // token URL'da emas, sarlavhada: tarmoq xatosi matnida va jurnallarda ko'rinmaydi
  const r = await fetch(`${FB_DB}/${p}.json`, t ? { headers: { Authorization: 'Bearer ' + t } } : {}); if (!r.ok) throw new Error('fb ' + r.status); return r.json();
};
// 🔐 Noto'g'ri kod: bitta qurilmada 10, bitta tarmoqda 30 xato → 15/30/60 daqiqa blok (tools/auth-guard.sql, Laoshi Zhuli bilan umumiy hisob)
const tooMany = (w: number) => json({ error: 'too_many', wait: w || 900 }, 429);

// 🌐 Kirish IP jurnali (login_ips): mijoz IP si PostgREST'ga x-client-ip sarlavhasida uzatiladi
const clientIp = (req: Request) => { const v = (req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || '').trim(); return /^[0-9a-fA-F.:]{3,45}$/.test(v) ? v : ''; };
// deno-lint-ignore no-explicit-any
const withIp = (q: any, req: Request) => { const ip = clientIp(req); if (!ip || typeof q.setHeader !== 'function') return q; return q.setHeader('x-client-ip', ip).setHeader('x-client-ua', (req.headers.get('user-agent') || '').replace(/[^\x20-\x7e]/g, '').slice(0, 200)); };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: true, service: 'student-auth' });
  let tid = 0;   // band qilingan urinish
  const done = async (ok: boolean) => { const i = tid; tid = 0; return i ? (await sb.rpc('_auth_done', { p_id: i, p_ok: ok })).data : null; };
  try {
    const body = await req.json().catch(() => ({}));
    const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const ip = clientIp(req);
    const dev = /^[A-Za-z0-9_-]{6,40}$/.test(String(body.dev || '')) ? String(body.dev) : null;
    const gate = await sb.rpc('_auth_try', { p_scope: 'code', p_ip: ip, p_key: dev });
    if (gate.error || !gate.data) return json({ error: 'guard' }, 503);   // himoya ishlamasa kod ham tekshirilmaydi
    if (gate.data.blocked) return tooMany(gate.data.wait);
    tid = gate.data.id;
    const bad = async (st: number) => { const f = await done(false); return f && f.blocked ? tooMany(f.wait) : json({ error: 'bad_code', left: f ? f.left : null }, st); };
    if (code.length < 4 || code.length > 12) return bad(400);
    const c = await get('codes/' + await sha('code:' + code));
    const gid = c && typeof c.g === 'string' ? c.g : '';
    if (!gid || !/^[A-Za-z0-9_-]{3,40}$/.test(gid)) return bad(404);
    const r = await get('roster/' + gid + '/' + await sha(gid + ':' + code));
    if (!r || typeof r.s !== 'string') return bad(404);
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((b) => b.toString(16).padStart(2, '0')).join('');
    const { data, error } = await withIp(sb.rpc('_zhuli_student', { p_gid: gid, p_sid: r.s, p_name: String(r.n || ''), p_token: token, p_dev: dev }), req);
    await done(true);
    if (error) { console.error('student-auth db', error.code); return json({ error: 'db' }, 500); }
    return json({ ...data, token });
  } catch (e) {
    await done(true).catch(() => null);   // server xatosi o'quvchining urinishi hisoblanmaydi
    console.error('student-auth', (e as Error)?.name);
    return json({ error: 'server' }, 500);
  }
});
