// Laoshi Zhuli + HSK Xotira — haftalik zaxira nusxa.
// pg_cron har yakshanba 21:10 (Toshkent) {key, action:'backup'} bilan chaqiradi (admin «Hozir» tugmasi ham shu).
// 1) Firebase Realtime Database to'liq JSON (servis hisobi: FIREBASE_SA_JSON secret — Firebase Console → Project settings → Service accounts → Generate new private key)
// 2) Supabase (HSK Xotira) jadvallari — sessiya/maxfiy jadvallarsiz
// Hammasi bitta ZIP bo'lib admin(lar)ning Telegram chatiga keladi. Holat: app_secrets.backup_last
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';
import { zipSync, strToU8 } from 'npm:fflate@0.8.2';

const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const FB_DB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const SKIP = new Set(['app_secrets', 'teacher_sessions', 'student_sessions', 'notify_queue', 'auth_fail']);
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
async function getSecret(k: string) { const { data } = await sb.from('app_secrets').select('v').eq('k', k).maybeSingle(); return data ? data.v as string : null; }
async function setSecret(k: string, v: string) { await sb.from('app_secrets').upsert({ k, v }); }

async function firebaseDump(): Promise<{ data: unknown | null; note: string }> {
  const raw = (Deno.env.get('FIREBASE_SA_JSON') ?? '').trim();
  if (!raw) return { data: null, note: 'no_sa' };
  const sa = JSON.parse(raw);
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('30m').sign(key);
  const tr = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const tj = await tr.json();
  if (!tj.access_token) return { data: null, note: 'oauth: ' + (tj.error_description || tj.error || tr.status) };
  const r = await fetch(`${FB_DB}/.json?access_token=${encodeURIComponent(tj.access_token)}`);
  if (!r.ok) return { data: null, note: 'firebase ' + r.status };
  return { data: await r.json(), note: 'ok' };
}

async function supabaseDump() {
  const { data: tabs } = await sb.rpc('_backup_tables');
  const out: Record<string, unknown[]> = {};
  for (const t of (tabs as string[] ?? [])) {
    if (SKIP.has(t)) continue;
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from(t).select('*').range(from, from + 999);
      if (error || !data) break;
      rows.push(...data);
      if (data.length < 1000) break;
    }
    out[t] = rows;
  }
  return out;
}

const count = (o: any) => (o && typeof o === 'object' ? Object.keys(o).length : 0);
async function backup(manual: boolean) {
  const started = Date.now();
  const day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const fb = await firebaseDump().catch((e) => ({ data: null, note: 'err: ' + String(e).slice(0, 200) }));
  const supa = await supabaseDump();
  const fbAny = fb.data as any;
  const files: Record<string, Uint8Array> = {
    'supabase-hsk-xotira.json': strToU8(JSON.stringify(supa, null, 1)),
    'OQIBCHIQING.txt': strToU8(
      `Laoshi Zhuli zaxira nusxasi — ${day}\n\n` +
      `laoshi-zhuli-firebase.json — Firebase Realtime Database to'liq nusxasi (guruhlar, o'quvchilar, testlar, natijalar, davomat, to'lovlar).\n` +
      `  Tiklash: Firebase Console → Realtime Database → ⋮ → Import JSON (butun bazani almashtiradi!) yoki kerakli bo'limni alohida import qiling.\n` +
      `supabase-hsk-xotira.json — HSK Xotira, arizalar, promokodlar jadvallari (jadval → qatorlar).\n`)
  };
  if (fbAny) files['laoshi-zhuli-firebase.json'] = strToU8(JSON.stringify(fbAny));
  const zip = zipSync(files, { level: 9 });
  const stats = fbAny ? `👥 Guruhlar: ${count(fbAny.groups)} · 📝 Testlar: ${count(fbAny.tests)} · 📊 Natija to'plamlari: ${count(fbAny.results)} · ✅ Davomat guruhlari: ${count(fbAny.attendance)}` : '';
  const sstats = `🎮 HSK Xotira: ${(supa.students ?? []).length} o'quvchi · 📝 Arizalar: ${(supa.applications ?? []).length}`;
  const cap = `🗄 <b>Haftalik zaxira nusxa</b> — ${day}${manual ? ' (qo\'lda)' : ''}\n` + (stats ? stats + '\n' : '') + sstats + '\n' +
    (fbAny ? '' : `\n⚠️ Firebase qismi olinmadi (${fb.note === 'no_sa' ? 'FIREBASE_SA_JSON sozlanmagan' : fb.note}). Hozircha faqat HSK Xotira qismi.\n`) +
    `\nFaylni saqlab qo'ying. Tiklash yo'riqnomasi ichida.`;
  const { data: admins } = await sb.from('teachers').select('id').eq('role', 'admin');
  const ids = (admins ?? []).map((a: any) => a.id);
  const { data: links } = ids.length ? await sb.from('tg_links').select('chat_id').in('teacher_id', ids).not('chat_id', 'is', null) : { data: [] };
  let sent = 0, err = '';
  for (const l of links ?? []) {
    const fd = new FormData();
    fd.append('chat_id', String((l as any).chat_id)); fd.append('caption', cap); fd.append('parse_mode', 'HTML');
    fd.append('document', new Blob([zip], { type: 'application/zip' }), `laoshi-zhuli-zaxira-${day}.zip`);
    const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: fd })).json();
    if (r.ok) sent++; else err = r.description || 'tg';
  }
  const st = { at: new Date().toISOString(), ok: sent > 0, sent, firebase: fb.note, bytes: zip.length, fbBytes: fbAny ? files['laoshi-zhuli-firebase.json'].length : null, ms: Date.now() - started, error: sent ? null : (err || (links?.length ? 'tg' : 'no_admin_chat')) };
  await setSecret('backup_last', JSON.stringify(st));
  return st;
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return json({ ok: true, service: 'zhuli-backup' });
    const body = await req.json().catch(() => ({}));
    if (!body.key || body.key !== (await getSecret('cron_key'))) return json({ ok: false }, 401);
    return json(await backup(body.action === 'now'));
  } catch (e) {
    await setSecret('backup_last', JSON.stringify({ at: new Date().toISOString(), ok: false, error: String(e).slice(0, 300) })).catch(() => {});
    return json({ ok: false, error: String(e) }, 500);
  }
});
