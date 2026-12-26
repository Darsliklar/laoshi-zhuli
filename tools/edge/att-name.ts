// ✍️ att-name — QR davomatda ism bilan belgilanish (mantiq: att-core.ts). verify_jwt=false: o'quvchi kirmagan bo'ladi,
// himoya — ekrandagi QR'dan olingan 5 daqiqalik chipta, chiptada 8 urinish, bitta telefon = bitta o'quvchi.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';
import { attName, type Db } from './att-core.ts';

const FB_DB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
let tok = '', until = 0;
async function token(): Promise<string> {
  if (tok && Date.now() < until) return tok;
  const sa = JSON.parse((Deno.env.get('FIREBASE_SA_JSON') ?? '').trim());
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const j = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
  if (!j.access_token) throw new Error('oauth');
  until = Date.now() + 3000000; return (tok = j.access_token);
}
const fb = async (path: string, init: RequestInit = {}) => fetch(`${FB_DB}/${path}.json`, { ...init, headers: { ...(init.headers || {}), Authorization: 'Bearer ' + await token() } });
const db: Db = {
  async get(path) { const r = await fb(path); if (!r.ok) throw new Error('fb ' + r.status); return r.json(); },
  async create(path, value) {
    const r = await fb(path, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'if-match': 'null_etag' }, body: JSON.stringify(value) });
    if (r.status === 412) return false;
    if (!r.ok) throw new Error('fb ' + r.status);
    return true;
  },
  async update(paths) {
    const r = await fetch(`${FB_DB}/.json`, { method: 'PATCH', headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' }, body: JSON.stringify(paths) });
    if (!r.ok) throw new Error('fb ' + r.status);
  },
  async tryTicket(key) { const { data, error } = await sb.rpc('_att_name_try', { p_key: key }); if (error || !data) throw new Error('db'); return data; },
  async setTicket(key, sid) { const { error } = await sb.from('att_name_tries').update({ sid }).eq('key', key); if (error) throw new Error('db'); },
};
export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: true, service: 'att-name' });
  try {
    const raw = await req.text(); if (raw.length > 2000) return json({ error: 'bad' }, 400);
    return json(await attName(JSON.parse(raw), db));
  } catch (e) { console.error('att-name', (e as Error)?.message?.slice(0, 40)); return json({ error: 'server' }, 500); }
}
