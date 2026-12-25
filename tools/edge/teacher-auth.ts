// HSK Xotira — o'qituvchi Laoshi Zhuli (Firebase) login-paroli bilan kiradi.
// 1) Firebase ID tokenini tekshirib, 30 kunlik sessiya beradi.
// 2) Laoshi Zhuli guruhlari va o'quvchilarini (tug'ilgan kuni bilan) HSK Xotira'ga sinxronlaydi (admin kirganda o'qituvchilar ro'yxati ham).
// 3) Laoshi Zhuli'dagi «HSK N / M-DARS» testlarini (javob kalitlari bilan) HSK Xotira'ga olib keladi — 12 soatda bir marta yoki so'ralganda.
import { createRemoteJWKSet, jwtVerify } from 'npm:jose@5';
import { createClient } from 'npm:@supabase/supabase-js@2';

const FB_PROJECT = 'laoshi-zhuli';
const FB_DB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const TITLE = [/^\s*hsk\s*([1-6])\s*\/\s*(\d{1,2})\s*-\s*dars\s*$/i, /^\s*hsk\s*([1-6])\s*\(\s*(\d{1,2})\s*-\s*dars\s*\)\s*$/i];
const BDAY = /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

async function importTests(A: string) {
  const r = await fetch(`${FB_DB}/tests.json`);
  if (!r.ok) return { imported: 0, note: 'tests_unavailable' };
  const all = (await r.json()) || {};
  const pick: Record<string, any> = {};
  for (const [id, t] of Object.entries(all as Record<string, any>)) {
    if (!t || typeof t !== 'object' || t.sourceId) continue;
    let m: RegExpMatchArray | null = null;
    for (const re of TITLE) { m = String(t.title || '').match(re); if (m) break; }
    if (!m) continue;
    const k = m[1] + '-' + (+m[2]);
    const order: string[] = t.order || Object.keys(t.questions || {});
    const singles = order.filter((q) => t.questions && t.questions[q] && t.questions[q].type === 'single' && Array.isArray(t.questions[q].options));
    const cur = pick[k];
    const score = (t.shared ? 1000 : 0) + singles.length;
    if (!cur || score > cur.score) pick[k] = { id, t, level: +m[1], lesson: +m[2], order: singles, score };
  }
  const out: any[] = [];
  await Promise.all(Object.values(pick).map(async (p: any) => {
    let keys: any = null;
    for (const path of ['testKeys', 'libKeys']) {
      try { const kr = await fetch(`${FB_DB}/${path}/${p.id}.json${A}`); if (kr.ok) { keys = await kr.json(); if (keys) break; } } catch (_e) { /* */ }
    }
    const ans = keys && (keys.answers || keys);
    if (!ans) return;
    const qs: any[] = [], ks: number[] = [];
    for (const q of p.order) {
      const c = ans[q] && ans[q].c;
      const Q = p.t.questions[q];
      if (typeof c !== 'number' || c < 0 || c >= Q.options.length) continue;
      qs.push({ t: String(Q.text || '').slice(0, 300), o: Q.options.map((x: any) => String(x).slice(0, 120)) });
      ks.push(c);
    }
    if (qs.length >= 5) out.push({ id: p.id, level: p.level, lesson: p.lesson, title: String(p.t.title).trim(), questions: qs, keys: ks });
  }));
  if (!out.length) return { imported: 0, found: Object.keys(pick).length, note: 'no_keys' };
  const { data, error } = await sb.rpc('_zl_import', { p_tests: out });
  return { imported: error ? 0 : data, found: Object.keys(pick).length, error: error && error.message };
}

// 🌐 Kirish IP jurnali (login_ips): mijoz IP si PostgREST'ga x-client-ip sarlavhasida uzatiladi
const clientIp = (req: Request) => { const v = (req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || '').trim(); return /^[0-9a-fA-F.:]{3,45}$/.test(v) ? v : ''; };
// deno-lint-ignore no-explicit-any
const withIp = (q: any, req: Request) => { const ip = clientIp(req); if (!ip || typeof q.setHeader !== 'function') return q; return q.setHeader('x-client-ip', ip).setHeader('x-client-ua', (req.headers.get('user-agent') || '').replace(/[^\x20-\x7e]/g, '').slice(0, 200)); };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: true, service: 'teacher-auth' });
  try {
    const { idToken, zl } = await req.json();
    if (!idToken || typeof idToken !== 'string') return json({ error: 'no_token' }, 400);
    let payload;
    try {
      ({ payload } = await jwtVerify(idToken, JWKS, { issuer: 'https://securetoken.google.com/' + FB_PROJECT, audience: FB_PROJECT }));
    } catch (_e) { return json({ error: 'bad_token' }, 401); }
    const uid = String(payload.sub || '');
    if (!uid) return json({ error: 'bad_token' }, 401);
    const A = '?auth=' + encodeURIComponent(idToken);
    const r = await fetch(`${FB_DB}/teachers/${encodeURIComponent(uid)}.json${A}`);
    if (!r.ok) return json({ error: 'profile_unavailable' }, 502);
    const prof = await r.json();
    if (!prof) return json({ error: 'not_teacher' }, 403);
    if (prof.active === false) return json({ error: 'inactive' }, 403);
    // 🔐 B-2: qurilma tasdig'i yoqilgan bo'lsa, tasdiqlanmagan kirishga sessiya berilmaydi. O'qib bo'lmasa ham berilmaydi.
    const [gr0, ok0] = await Promise.all([fetch(`${FB_DB}/secCfg/gate.json${A}`), fetch(`${FB_DB}/secOk/${encodeURIComponent(uid)}/${Number(payload.auth_time) || 0}.json${A}`)]);
    if (!gr0.ok || !ok0.ok) return json({ error: 'profile_unavailable' }, 502);
    if ((await gr0.json()) === true && !(await ok0.json())) return json({ error: 'device_pending' }, 403);
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((b) => b.toString(16).padStart(2, '0')).join('');
    const { data, error } = await withIp(sb.rpc('_fb_session', { p_uid: uid, p_email: String(payload.email || prof.email || ''), p_name: String(prof.name || ''), p_role: String(prof.role || 'teacher'), p_token: token }), req);
    if (error) { console.error('teacher-auth db', error.code); return json({ error: 'db' }, 500); }
    let teachers = 0;
    if (prof.role === 'admin') {
      try {
        const tr = await fetch(`${FB_DB}/teachers.json${A}`);
        if (tr.ok) {
          const all = (await tr.json()) || {};
          const list = Object.entries(all as Record<string, any>).filter(([k, v]) => v && typeof v === 'object' && /^[A-Za-z0-9_-]{6,64}$/.test(k))
            .map(([k, v]) => ({ uid: k, name: String(v.name || v.email || '').slice(0, 60), email: String(v.email || '').slice(0, 120), role: String(v.role || 'teacher').slice(0, 20), active: v.active !== false }));
          if (list.length) { const s = await sb.rpc('_zl_teachers_sync', { p: list }); teachers = s.data || 0; }
        }
      } catch (_e) { /* ixtiyoriy */ }
    }
    let synced = 0, students = 0;
    try {
      const gr = await fetch(`${FB_DB}/groups.json${A}`);
      if (gr.ok) {
        const all = (await gr.json()) || {};
        const admin = prof.role === 'admin';
        const list: any[] = Object.entries(all as Record<string, any>)
          .filter(([gid, g]) => g && typeof g === 'object' && /^[A-Za-z0-9_-]{3,40}$/.test(gid) && !g.deletedAt && !g.deleted && (admin || g.ownerUid === uid || (g.members && g.members[uid] === true)))
          .map(([gid, g]) => ({ gid, name: String(g.name || 'Guruh').slice(0, 60), owner: String(g.ownerUid || ''), members: Object.keys(g.members || {}).filter((k) => g.members[k] === true) }));
        await Promise.all(list.map(async (g) => {
          try {
            const sr = await fetch(`${FB_DB}/groupStudents/${g.gid}.json${A}`);
            if (!sr.ok) return;
            const ss = (await sr.json()) || {};
            g.students = Object.entries(ss as Record<string, any>).filter(([sid, s]) => s && typeof s === 'object' && /^[A-Za-z0-9_-]{2,40}$/.test(sid))
              .map(([sid, s]) => ({ sid, name: String(s.name || '').slice(0, 40), bday: BDAY.test(String(s.bday || '')) ? String(s.bday) : null }));
            students += g.students.length;
          } catch (_e) { /* */ }
        }));
        if (list.length) { const s = await sb.rpc('_zhuli_sync', { p_groups: list }); synced = s.data || 0; }
      }
    } catch (_e) { /* sinxron ixtiyoriy */ }
    let tests: any = null;
    try {
      const need = zl ? true : (await sb.rpc('_zl_need_import')).data;
      if (need) tests = await importTests(A);
    } catch (_e) { tests = { error: 'import' }; }
    return json({ token, name: data.name, role: prof.role || 'teacher', synced, students, teachers, tests });
  } catch (e) {
    console.error('teacher-auth', (e as Error)?.name);
    return json({ error: 'server' }, 500);
  }
});
