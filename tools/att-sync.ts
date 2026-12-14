// Laoshi Zhuli davomati (Firebase) → Supabase att_stats: ketma-ket kelmaganlar, oxirgi kelgan kuni, 30 kunlik davomat.
// pg_cron har soatda {key: cron_key} bilan chaqiradi. Natija _att_apply() ga beriladi — u pauza, avto-qaytish va
// «davomati keskin tushdi» belgilarini qo'yadi. Firebase'ga faqat o'qish uchun murojaat qilinadi.
// mode 'check' — bugungi darslar davomati; mode 'dups' — bir guruhga 2+ marta ochilgan bir xil testlar (_dup_tests).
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
// Bugungi darslar: davomat qilinganmi (har 15 daqiqada) → _att_check (laoshi → admin eslatmalari)
async function check(tok: string) {
  const loc = new Date(Date.now() + 5 * 3600e3), today = loc.toISOString().slice(0, 10), wd = ((loc.getUTCDay() + 6) % 7) + 1;
  const mins = loc.getUTCHours() * 60 + loc.getUTCMinutes();
  const { data: groups } = await sb.from('groups').select('code, zhuli_gid, sched').not('sched', 'is', null).not('zhuli_gid', 'is', null);
  const due = (groups ?? []).filter((g: any) => (g.sched?.days || []).includes(wd) && /^\d\d:\d\d$/.test(g.sched?.time || '') &&
    mins >= (+g.sched.time.slice(0, 2)) * 60 + (+g.sched.time.slice(3)) + 100);   // dars tugaganidan 10 daqiqa keyin (90 daq dars)
  const out: any[] = [];
  for (const g of due) {
    const { data: st } = await sb.from('students').select('zhuli_sid').eq('group_code', g.code).not('zhuli_sid', 'is', null).is('frozen_at', null);
    const ids = new Set((st ?? []).map((x: any) => x.zhuli_sid));
    const q = `orderBy=%22$key%22&startAt=%22${today}%22&endAt=%22${today}%EF%A3%BF%22`;
    const A = await (await fetch(`${FB_DB}/attendance/${encodeURIComponent(g.zhuli_gid)}.json?${q}&access_token=${tok}`)).json();
    const marked = new Set<string>(), absent = new Set<string>();
    if (A && !A.error) for (const v of Object.values(A as Record<string, any>)) for (const [sid, r] of Object.entries(v?.rec || {})) if ((r as any)?.st && ids.has(sid)) { marked.add(sid); if ((r as any).st === 'a') absent.add(sid); }
    out.push({ gid: g.zhuli_gid, marked: marked.size, total: ids.size, absent: [...absent] });
  }
  const { data, error } = out.length ? await sb.rpc('_att_check', { p: out }) : { data: { teacher: 0, admin: 0 }, error: null };
  return { ok: !error, checked: out.length, ...(data || {}), error: error?.message ?? null };
}
// Bir guruhga bir xil test (bir manbadan nusxa) 2+ marta ochilgan bo'lsa → _dup_tests (laoshiga xabar)
async function dups(tok: string) {
  const T = await (await fetch(`${FB_DB}/tests.json?access_token=${tok}`)).json();
  if (!T || T.error) return { ok: false, error: 'fb' };
  const root = (id: string) => { let r = id, n = 0; while (T[r]?.sourceId && T[T[r].sourceId] && n++ < 10) r = T[r].sourceId; return r; };
  const by: Record<string, string[]> = {};
  for (const [id, x] of Object.entries(T as Record<string, any>)) if (x && x.groupId) (by[x.groupId + '|' + root(id)] ??= []).push(id);
  const out: any[] = [];
  for (const [k, ids] of Object.entries(by)) {
    if (ids.length < 2) continue;
    const [gid, rt] = k.split('|');
    const items = [];
    for (const id of ids) {
      const rs = await (await fetch(`${FB_DB}/results/${id}.json?shallow=true&access_token=${tok}`)).json();
      items.push({ tid: id, at: T[id].createdAt || 0, st: T[id].status || '', owner: T[id].ownerName || '', n: rs && !rs.error ? Object.keys(rs).length : 0 });
    }
    items.sort((a, b) => a.at - b.at);
    out.push({ gid, root: rt, title: T[rt]?.title || T[ids[0]].title || '', tids: ids, items, newest: Math.max(...items.map((x) => x.at)) });
  }
  const { data, error } = out.length ? await sb.rpc('_dup_tests', { p: out }) : { data: { alerts: 0 }, error: null };
  return { ok: !error, groups: out.length, ...(data || {}), error: error?.message ?? null };
}
const dayAdd = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { data: ck } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle();
    if (!body.key || !ck || body.key !== ck.v) return json({ ok: false }, 401);
    const tok = encodeURIComponent(await fbToken());
    if (body.mode === 'check') return json(await check(tok));
    if (body.mode === 'dups') { const r = await dups(tok); await sb.from('app_secrets').upsert({ k: 'test_dups', v: JSON.stringify({ at: new Date().toISOString(), ...r }) }); return json(r); }
    const att = await (await fetch(`${FB_DB}/attendance.json?access_token=${tok}`)).json();
    if (!att || att.error) return json({ ok: false, error: 'fb', detail: att?.error ?? null }, 502);
    const [{ data: studs }, { data: groups }, { data: prev }] = await Promise.all([
      sb.from('students').select('zhuli_sid, group_code').not('zhuli_sid', 'is', null).is('frozen_at', null),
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
    // Jadvali yo'q guruhlar: oxirgi 5 haftadagi darslardan kun va soatni taxmin qilish
    const guess: any[] = [];
    const d35 = dayAdd(today, -35);
    for (const [gid, A] of Object.entries(att as Record<string, any>)) {
      const keys = Object.keys(A || {}).filter((k) => k.slice(0, 10) > d35 && (A[k]?.rec || A[k]?.meta?.closedAt));
      if (keys.length < 3) continue;
      const wd: Record<number, Set<string>> = {}, tm: Record<string, number> = {};
      for (const k of keys) {
        const d = k.slice(0, 10), w = ((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7) + 1;
        (wd[w] ??= new Set()).add(d);
        const sa = A[k]?.meta?.startedAt;
        if (sa) { const t = new Date(sa + 5 * 3600e3); const m = t.getUTCHours() * 60 + (t.getUTCMinutes() < 30 ? 0 : 30); const key = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); tm[key] = (tm[key] || 0) + 1; }
      }
      const days = Object.entries(wd).filter(([, v]) => v.size >= 2).map(([k]) => +k).sort();
      const best = Object.entries(tm).sort((a, b) => b[1] - a[1])[0];
      if (days.length && best) guess.push({ gid, days, time: best[0] });
    }
    if (guess.length) await sb.rpc('_att_sched_guess', { p: guess });
    const { data: res, error } = await sb.rpc('_att_apply', { p: rows });
    if (error) return json({ ok: false, error: error.message }, 500);
    await sb.from('app_secrets').upsert({ k: 'att_sync', v: JSON.stringify({ at: new Date().toISOString(), ...res }) });
    return json({ ok: true, ...res });
  } catch (e) { return json({ ok: false, error: String(e) }, 500); }
});
