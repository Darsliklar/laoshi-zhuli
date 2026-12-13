// Laoshi Zhuli davomati (Firebase) → Supabase att_stats: ketma-ket kelmaganlar, oxirgi kelgan kuni, 30 kunlik davomat.
// pg_cron har soatda {key: cron_key} bilan chaqiradi. Natija _att_apply() ga beriladi — u pauza, avto-qaytish va
// «davomati keskin tushdi» belgilarini qo'yadi. Firebase'ga faqat o'qish uchun murojaat qilinadi.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const FB_DB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
async function fbToken() {
  const sa = JSON.parse((Deno.env.get('FIREBASE_SA_JSON') ?? '').trim());
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const tj = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
  if (!tj.access_token) throw new Error('oauth');
  return tj.access_token as string;
}
const dayAdd = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { data: ck } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle();
    if (!body.key || !ck || body.key !== ck.v) return json({ ok: false }, 401);
    const tok = encodeURIComponent(await fbToken());
    const att = await (await fetch(`${FB_DB}/attendance.json?access_token=${tok}`)).json();
    if (!att || att.error) return json({ ok: false, error: 'fb', detail: att?.error ?? null }, 502);
    const [{ data: studs }, { data: groups }, { data: prev }] = await Promise.all([
      sb.from('students').select('zhuli_sid, group_code').not('zhuli_sid', 'is', null),
      sb.from('groups').select('code, zhuli_gid'),
      sb.from('att_stats').select('zsid, ignore_before'),
    ]);
    const gidOf: Record<string, string> = {}; (groups ?? []).forEach((g: any) => { if (g.zhuli_gid) gidOf[g.code] = g.zhuli_gid; });
    const ign: Record<string, string> = {}; (prev ?? []).forEach((x: any) => { if (x.ignore_before) ign[x.zsid] = x.ignore_before; });
    const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Asia/Samarkand
    const d30 = dayAdd(today, -30), d60 = dayAdd(today, -60);
    const keysOf: Record<string, string[]> = {};
    const rows: any[] = [];
    for (const s of studs ?? []) {
      const gid = gidOf[s.group_code]; if (!gid) continue;
      const A = (att as any)[gid] || {};
      const keys = keysOf[gid] ??= Object.keys(A).filter((k) => A[k] && (A[k].rec || A[k].meta?.closedAt)).sort();
      const z = s.zhuli_sid as string, ib = ign[z] || '';
      let streak = 0, counting = true, lastPresent: string | null = null;
      const c30 = { ok: 0, n: 0 }, cp = { ok: 0, n: 0 };
      for (let i = keys.length - 1; i >= 0; i--) {
        const day = keys[i].slice(0, 10), r = A[keys[i]].rec?.[z];
        if (!r || !r.st) continue;                     // belgilanmagan — hisobga olinmaydi
        const here = r.st === 'p' || r.st === 'l';
        if (here && (!lastPresent || day > lastPresent)) lastPresent = day;
        if (counting) {
          if (ib && day <= ib) counting = false;      // admin qo'lda davom ettirgan — undan oldingilar sanalmaydi
          else if (r.st === 'a') streak++;
          else if (here) counting = false;            // 'e' (sababli) — o'tkazib yuboriladi
        }
        if (r.st !== 'e') {
          if (day > d30) { c30.n++; if (here) c30.ok++; }
          else if (day > d60) { cp.n++; if (here) cp.ok++; }
        }
      }
      rows.push({ zsid: z, gid, streak, last_lesson: keys.length ? keys[keys.length - 1].slice(0, 10) : null, last_present: lastPresent,
        att30: c30.n ? Math.round(100 * c30.ok / c30.n) : null, n30: c30.n, prev30: cp.n ? Math.round(100 * cp.ok / cp.n) : null, nprev: cp.n });
    }
    const { data: res, error } = await sb.rpc('_att_apply', { p: rows });
    if (error) return json({ ok: false, error: error.message }, 500);
    await sb.from('app_secrets').upsert({ k: 'att_sync', v: JSON.stringify({ at: new Date().toISOString(), ...res }) });
    return json({ ok: true, ...res });
  } catch (e) { return json({ ok: false, error: String(e) }, 500); }
});
