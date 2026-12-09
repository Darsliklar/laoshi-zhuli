// Laoshi Zhuli + HSK Xotira — haftalik zaxira nusxa.
// pg_cron har yakshanba 21:10 (Toshkent) {key, action:'backup'} bilan chaqiradi (admin «Hozir» tugmasi ham shu).
// 1) Firebase Realtime Database to'liq JSON (servis hisobi: FIREBASE_SA_JSON secret — Firebase Console → Project settings → Service accounts → Generate new private key)
// 2) Supabase (HSK Xotira) jadvallari — sessiya/maxfiy jadvallarsiz
// Hammasi bitta ZIP bo'lib admin(lar)ning Telegram chatiga keladi. Holat: app_secrets.backup_last
// 4) action:'health' — kunlik sog'liq tekshiruvi (GAS baholash, Firebase kalit, Telegram bot, zaxira, navbat, cron, saytlar); buzilsa admin'ga darhol xabar
// 5) action:'zmiss' — Zhuli testlaridagi noto'g'ri javoblar (xitoycha so'zlar) → zhuli_missed → HSK Xotira takrorlash ro'yxati
// 6) action:'restore' — oylik zaxiradan tiklash sinovi (oxirgi ZIP Telegram'dan olinadi)
// 3) action:'pron' — talaffuz yozuvlari arxivi (ZIP + jadval) admin Telegram'iga, so'ng (del) audio o'chiriladi
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';
import { zipSync, unzipSync, strToU8, strFromU8 } from 'npm:fflate@0.8.2';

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
  let sent = 0, err = '', fileId: string | null = null;
  for (const l of links ?? []) {
    const fd = new FormData();
    fd.append('chat_id', String((l as any).chat_id)); fd.append('caption', cap); fd.append('parse_mode', 'HTML');
    fd.append('document', new Blob([zip], { type: 'application/zip' }), `laoshi-zhuli-zaxira-${day}.zip`);
    const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: fd })).json();
    if (r.ok) { sent++; fileId = fileId || r.result?.document?.file_id || null; } else err = r.description || 'tg';
  }
  const st = { at: new Date().toISOString(), ok: sent > 0, sent, file_id: fileId, firebase: fb.note, bytes: zip.length, fbBytes: fbAny ? files['laoshi-zhuli-firebase.json'].length : null, ms: Date.now() - started, error: sent ? null : (err || (links?.length ? 'tg' : 'no_admin_chat')) };
  await setSecret('backup_last', JSON.stringify(st));
  return st;
}

/* ---------------- Talaffuz yozuvlari arxivi: ZIP (o'quvchi/so'z bo'yicha) + jadval → admin Telegram, so'ng (del) audio o'chiriladi */
const safeName = (x: string) => String(x || '').replace(/[\\/:*?"<>|\n\r\t]+/g, ' ').trim().slice(0, 60) || '_';
const extOf = (m: string) => /ogg/.test(m) ? 'ogg' : /mp4|m4a|aac/.test(m) ? 'm4a' : /mpeg|mp3/.test(m) ? 'mp3' : /wav/.test(m) ? 'wav' : 'webm';
const b64bytes = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
const csvCell = (v: unknown) => { const s = v == null ? '' : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
async function adminChats(): Promise<number[]> {
  const { data: admins } = await sb.from('teachers').select('id').eq('role', 'admin');
  const ids = (admins ?? []).map((a: any) => a.id);
  if (!ids.length) return [];
  const { data: links } = await sb.from('tg_links').select('chat_id').in('teacher_id', ids).not('chat_id', 'is', null);
  return (links ?? []).map((l: any) => l.chat_id);
}
async function tgDoc(chats: number[], bytes: Uint8Array, name: string, cap: string) {
  let ok = 0, err = '';
  for (const c of chats) {
    const fd = new FormData();
    fd.append('chat_id', String(c)); fd.append('caption', cap.slice(0, 1000)); fd.append('parse_mode', 'HTML');
    fd.append('document', new Blob([bytes], { type: 'application/zip' }), name);
    const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: fd })).json();
    if (r.ok) ok++; else err = r.description || 'tg';
  }
  return { ok, err };
}
async function pronArchive(tasks: string[], del: boolean, why: string) {
  const started = Date.now();
  const chats = await adminChats();
  if (!chats.length) throw new Error('no_admin_chat');
  const report: any[] = [];
  for (const code of (tasks || []).slice(0, 20)) {
    const { data: task } = await sb.from('pron_tasks').select('code,title,items,group_code,created_at').eq('code', code).maybeSingle();
    if (!task) continue;
    const { data: grp } = await sb.from('groups').select('name').eq('code', task.group_code).maybeSingle();
    const subs: any[] = [];
    for (let from = 0; ; from += 200) {
      const { data } = await sb.from('pron_subs').select('id,student_id,idx,audio,mime,secs,score,comment,created_at,graded_at').eq('code', code).not('audio', 'is', null).order('id').range(from, from + 199);
      if (!data?.length) break; subs.push(...data); if (data.length < 200) break;
    }
    if (!subs.length) continue;
    const sids = [...new Set(subs.map((x) => x.student_id))];
    const { data: sts } = await sb.from('students').select('id,name').in('id', sids);
    const nameOf: Record<string, string> = {}; (sts ?? []).forEach((x: any) => (nameOf[x.id] = x.name));
    const items = (task.items || []) as any[];
    const gname = safeName(grp?.name || task.group_code), tname = safeName(task.title) + ' (' + code + ')';
    const rows = [['O\'quvchi', '№', 'Xitoycha', 'Pinyin', 'Tarjima', 'Soniya', 'Baho (1-5)', 'Izoh', 'Yozilgan', 'Baholangan', 'Fayl'].join(';')];
    const parts: Record<string, Uint8Array>[] = [{}]; let size = 0; const LIMIT = 40 * 1024 * 1024;
    const sorted = subs.sort((a, b) => String(nameOf[a.student_id]).localeCompare(String(nameOf[b.student_id])) || a.idx - b.idx);
    for (const x of sorted) {
      const it = items[x.idx] || {}, sn = safeName(nameOf[x.student_id] || x.student_id);
      const fn = `${gname}/${tname}/${sn}/${String(x.idx + 1).padStart(2, '0')}-${safeName(it.h || '')}.${extOf(x.mime || '')}`;
      const bytes = b64bytes(x.audio);
      if (size + bytes.length > LIMIT && Object.keys(parts[parts.length - 1]).length) { parts.push({}); size = 0; }
      parts[parts.length - 1][fn] = bytes; size += bytes.length;
      rows.push([nameOf[x.student_id] || x.student_id, x.idx + 1, it.h, it.p, it.t, x.secs, x.score, x.comment, x.created_at?.slice(0, 16).replace('T', ' '), x.graded_at?.slice(0, 16).replace('T', ' '), fn].map(csvCell).join(';'));
    }
    const csv = strToU8('\ufeff' + rows.join('\n'));
    const readme = strToU8(`Talaffuz mashqi arxivi\nGuruh: ${grp?.name || task.group_code}\nMashq: ${task.title} (${code})\nO'quvchilar: ${sids.length} · Yozuvlar: ${subs.length}\nSabab: ${why}${del ? ' — serverdan audio o\'chirildi (baho va izohlar saqlanib qoldi)' : ' — nusxa (serverda ham qoldi)'}\nJadval: ${tname}.csv (Excel'da ochiladi)\n`);
    let sentAll = true, files = 0;
    for (let i = 0; i < parts.length; i++) {
      const f = parts[i];
      if (i === 0) { f[`${gname}/${tname}.csv`] = csv; f[`${gname}/OQIBCHIQING.txt`] = readme; }
      const zip = zipSync(f, { level: 0 });
      const cap = `🎤 <b>Talaffuz yozuvlari arxivi</b>${parts.length > 1 ? ` (${i + 1}/${parts.length})` : ''}\n👥 ${grp?.name || task.group_code}\n📝 ${task.title}\n👤 ${sids.length} o'quvchi · 🔊 ${subs.length} yozuv · ${(zip.length / 1048576).toFixed(1)} MB\n` +
        (del ? `🗑 Serverdan o'chirildi (${why}). Baho va izohlar saqlanib qoldi.` : `📦 Nusxa (${why}), serverda ham saqlanib turibdi.`);
      const r = await tgDoc(chats, zip, `talaffuz-${code}${parts.length > 1 ? '-' + (i + 1) : ''}.zip`, cap);
      if (!r.ok) { sentAll = false; break; } files++;
    }
    let deleted = 0;
    if (del && sentAll) {
      const ids = subs.map((x) => x.id);
      for (let i = 0; i < ids.length; i += 100) {
        const { error } = await sb.from('pron_subs').update({ audio: null, archived_at: new Date().toISOString() }).in('id', ids.slice(i, i + 100));
        if (!error) deleted += Math.min(100, ids.length - i);
      }
    }
    report.push({ code, title: task.title, group: grp?.name, students: sids.length, subs: subs.length, files, sent: sentAll, deleted });
  }
  const st = { at: new Date().toISOString(), why, del, ms: Date.now() - started, tasks: report };
  await setSecret('pron_archive_last', JSON.stringify(st));
  return st;
}


/* ---------------- 🩺 Kunlik sog'liq tekshiruvi */
const GAS_URL = 'https://script.google.com/macros/s/AKfycbxFjYh373DF1Xoob8W8O0phN4nVinIlACTupiUCAJhO_d7ZV-ghMbMdvubxc1U2WMTN/exec';
const SITE = 'https://darsliklar.github.io/laoshi-zhuli/';
type Chk = { id: string; name: string; ok: boolean; warn?: boolean; msg: string; ms?: number };
async function timed(id: string, name: string, f: () => Promise<{ ok: boolean; warn?: boolean; msg: string }>): Promise<Chk> {
  const t0 = Date.now();
  try {
    const r = await Promise.race([f(), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout 25s')), 25000))]);
    return { id, name, ...r, ms: Date.now() - t0 };
  } catch (e) { return { id, name, ok: false, msg: String((e as Error)?.message || e).slice(0, 200), ms: Date.now() - t0 }; }
}
async function fbToken(): Promise<string> {
  const raw = (Deno.env.get('FIREBASE_SA_JSON') ?? '').trim();
  if (!raw) throw new Error('FIREBASE_SA_JSON sozlanmagan');
  const sa = JSON.parse(raw);
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const tr = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const tj = await tr.json();
  if (!tj.access_token) throw new Error('kalit rad etildi: ' + (tj.error_description || tj.error || tr.status));
  return tj.access_token;
}
async function health(manual: boolean) {
  const started = Date.now();
  const checks = await Promise.all([
    timed('gas', 'Baholash serveri (Google Apps Script)', async () => {
      // mavjud bo'lmagan test bilan "grade": javob 'no_test' bo'lsa — server ishlayapti, kalit ham bazani o'qiy oldi
      const r = await fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'grade', tid: '__health__', sid: 'check' }), redirect: 'follow' });
      const txt = await r.text();
      let j: any = null; try { j = JSON.parse(txt); } catch { /* */ }
      if (!j) return { ok: false, msg: `HTTP ${r.status}: javob JSON emas (ruxsat «Все/Anyone» emasmi?)` };
      if (j.error === 'no_test') return { ok: true, msg: 'ishlayapti, kalit bazani o\'qiyapti' };
      return { ok: false, msg: 'xato: ' + String(j.error || JSON.stringify(j)).slice(0, 160) };
    }),
    timed('firebase', 'Firebase kaliti va bazasi', async () => {
      const tok = await fbToken();
      const r = await fetch(`${FB_DB}/.json?shallow=true&access_token=${encodeURIComponent(tok)}`);
      if (!r.ok) return { ok: false, msg: 'baza ' + r.status };
      const j = await r.json(); const n = j ? Object.keys(j).length : 0;
      return { ok: n > 0, msg: n ? `kalit yaroqli, ${n} bo'lim o'qildi` : 'baza bo\'sh!' };
    }),
    timed('tg', 'Telegram bot', async () => {
      if (!TOKEN) return { ok: false, msg: 'TG_BOT_TOKEN yo\'q' };
      const j = await (await fetch(`https://api.telegram.org/bot${TOKEN}/getMe`)).json();
      if (!j.ok) return { ok: false, msg: j.description || 'getMe xato' };
      const w = await (await fetch(`https://api.telegram.org/bot${TOKEN}/getWebhookInfo`)).json().catch(() => null);
      const pend = w?.result?.pending_update_count ?? 0, lastErr = w?.result?.last_error_date;
      const recentErr = lastErr && (Date.now() / 1000 - lastErr) < 6 * 3600;
      if (w?.result?.url && (recentErr || pend > 50)) return { ok: true, warn: true, msg: `@${j.result.username} javob beradi, lekin webhook: ${w.result.last_error_message || ''} (navbatda ${pend})` };
      return { ok: true, msg: '@' + j.result.username + ' javob beryapti' };
    }),
    timed('backup', 'Haftalik zaxira nusxa', async () => {
      const b = JSON.parse((await getSecret('backup_last')) || 'null');
      if (!b?.at) return { ok: false, msg: 'hali birorta ham zaxira yo\'q' };
      const days = (Date.now() - Date.parse(b.at)) / 86400e3;
      const d = days < 1 ? 'bugun' : Math.floor(days) + ' kun oldin';
      if (!b.ok) return { ok: false, msg: `oxirgisi (${d}) muvaffaqiyatsiz: ${b.error || ''}` };
      if (days > 8) return { ok: false, msg: `oxirgi zaxira ${d} — haftalik zaxira ishlamay qolgan` };
      if (b.firebase !== 'ok') return { ok: false, msg: `${d}: Firebase qismi olinmagan (${b.firebase})` };
      return { ok: true, msg: `${d}, ${(b.bytes / 1048576).toFixed(1)} MB, Firebase ✓` };
    }),
    timed('db', 'Supabase baza, navbat va jadval ishlari', async () => {
      const { data, error } = await sb.rpc('_health_db');
      if (error) return { ok: false, msg: error.message };
      const h = data as any, pct = Math.round(h.db_bytes / h.db_limit * 100);
      const probs: string[] = [];
      if (pct >= 80) probs.push(`baza ${pct}% to'lgan`);
      if (h.queue_stuck > 0) probs.push(`${h.queue_stuck} ta TG xabar 1 soatdan beri yuborilmagan`);
      if ((h.cron_fail || []).length) probs.push('xato bergan ishlar: ' + h.cron_fail.map((c: any) => `${c.jobname}×${c.n}`).join(', '));
      if (h.net_fail > 3) probs.push(`${h.net_fail} ta ichki so'rov xato`);
      const bad = pct >= 90 || (h.cron_fail || []).length > 0;
      return { ok: !bad, warn: !bad && probs.length > 0, msg: probs.length ? probs.join('; ') : `joy ${pct}% band, navbat toza, ishlar xatosiz` };
    }),
    timed('site', 'Saytlar (Zhuli + HSK Xotira)', async () => {
      const urls = [SITE, SITE + 'laoshi/', SITE + 'hsk-xotira/'];
      const rs = await Promise.all(urls.map((u) => fetch(u, { redirect: 'follow' }).then((r) => r.status).catch(() => 0)));
      const bad = urls.filter((_, i) => rs[i] !== 200);
      return { ok: !bad.length, msg: bad.length ? 'ochilmayapti: ' + bad.map((u) => u.replace(SITE, '/') ).join(', ') : 'hammasi ochilyapti' };
    }),
  ]);
  const fails = checks.filter((c) => !c.ok), warns = checks.filter((c) => c.ok && c.warn);
  const prev = JSON.parse((await getSecret('health_last')) || 'null');
  const st = { at: new Date().toISOString(), ok: !fails.length, warn: warns.length, ms: Date.now() - started, checks, manual };
  await setSecret('health_last', JSON.stringify(st));
  const day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
  const line = (c: Chk) => `${c.ok ? (c.warn ? '🟡' : '✅') : '❌'} <b>${c.name}</b>: ${c.msg.replace(/[<>&]/g, '')}`;
  let text = '';
  if (fails.length) text = `🚨 <b>Tizimda nosozlik!</b> — ${day}\n\n` + checks.map(line).join('\n') + `\n\nHisobot → 🛡 Tizim → 🩺 Tizim holati`;
  else if (prev && prev.ok === false) text = `✅ <b>Tizim tiklandi</b> — ${day}\n\n` + checks.map(line).join('\n');
  else if (manual || warns.length || new Date().getUTCDay() === 1) text = `🩺 <b>Tizim holati</b> — ${day}\n\n` + checks.map(line).join('\n');
  if (text) {
    for (const c of await adminChats()) {
      await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: c, text, parse_mode: 'HTML', disable_web_page_preview: true }) }).catch(() => {});
    }
  }
  return st;
}

/* ---------------- 🔗 Zhuli test xatolari → HSK Xotira takrorlash ro'yxati (har kuni 22:40) */
const CJK = /[\u3400-\u9fff\uf900-\ufaff]+/g;
const cjk = (x: unknown) => (String(x ?? '').match(CJK) || []).filter((r) => r.length <= 12);
async function fbGet(tok: string, path: string) {
  const r = await fetch(`${FB_DB}/${path}.json?access_token=${encodeURIComponent(tok)}`);
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return await r.json();
}
async function zhuliMissed() {
  const started = Date.now();
  const prev = JSON.parse((await getSecret('zmiss_last_run')) || 'null');
  const since = prev?.upto || Date.now() - 14 * 86400e3; // birinchi marta — oxirgi 2 hafta
  const tok = await fbToken();
  const results = (await fbGet(tok, 'results')) || {};
  const { data: sts } = await sb.from('students').select('id,zhuli_sid');
  const known = new Set((sts ?? []).map((x: any) => x.zhuli_sid));
  let upto = since, rows = 0, qs = 0, tests = 0;
  for (const [tid, per] of Object.entries(results as Record<string, any>)) {
    const fresh = Object.entries(per || {}).filter(([k, r]: [string, any]) => r && r.gradedAt > since && r.verdicts && known.has(k.split('-')[0]));
    if (!fresh.length) continue;
    const [test, keys] = await Promise.all([fbGet(tok, 'tests/' + tid), fbGet(tok, 'testKeys/' + tid).catch(() => null)]);
    if (!test?.questions) continue;
    if (test.settings && test.settings.zmissOff) continue;      // laoshi o'chirib qo'ygan test
    const K = (keys && keys.answers) || {};
    tests++;
    const ins: any[] = [];
    for (const [k, r] of fresh as [string, any][]) {
      upto = Math.max(upto, r.gradedAt);
      const items: any[] = [];
      for (const [qid, v] of Object.entries(r.verdicts || {})) {
        const bad = v === 'incorrect' || (typeof v === 'number' && v < 0.5);
        if (!bad) continue;
        const q = test.questions[qid]; if (!q) continue;
        const key = K[qid] || {}; let a: string[] = [];
        if (q.type === 'single' && key.c != null) a = cjk((q.options || [])[+key.c]);
        else if (q.type === 'multi') a = ((key.c || []) as number[]).flatMap((i) => cjk((q.options || [])[+i]));
        else if (key.accepted) a = (key.accepted as string[]).slice(0, 2).flatMap(cjk);
        const qq = cjk(q.text).slice(0, 6);
        if (a.length || qq.length) items.push({ a: a.slice(0, 6), q: qq });
      }
      if (!items.length) continue;
      qs += items.length;
      ins.push({ student_id: 'z_' + k.split('-')[0], tid, attempt: k, title: String(test.title || '').slice(0, 120), items });
    }
    for (let i = 0; i < ins.length; i += 200) {
      const { error, count } = await sb.from('zhuli_missed').upsert(ins.slice(i, i + 200), { onConflict: 'student_id,tid,attempt', ignoreDuplicates: true, count: 'exact' });
      if (error) throw new Error(error.message); rows += count ?? 0;
    }
  }
  const st = { at: new Date().toISOString(), upto, tests, rows, questions: qs, ms: Date.now() - started };
  await setSecret('zmiss_last_run', JSON.stringify(st));
  return st;
}

/* ---------------- 🧪 Zaxiradan tiklash sinovi (har oy): Telegram'ga yuborilgan oxirgi ZIP yuklab olinadi, ochiladi,
   Supabase qismi vaqtinchalik jadvallarga haqiqatan tiklab ko'riladi, Firebase qismi tuzilishi va hajmi jonli baza bilan solishtiriladi */
const FB_MUST = ['groups', 'groupStudents', 'tests', 'testKeys', 'results', 'codes', 'roster', 'teachers'];
async function restoreTest(manual: boolean) {
  const started = Date.now();
  const checks: { name: string; ok: boolean; warn?: boolean; msg: string }[] = [];
  const add = (name: string, ok: boolean, msg: string, warn = false) => checks.push({ name, ok, msg, warn });
  const b = JSON.parse((await getSecret('backup_last')) || 'null');
  const out: any = { at: new Date().toISOString(), manual, backup_at: b?.at || null, checks, tables: {}, fb: {} };
  try {
    if (!b?.file_id) throw new Error('Oxirgi zaxirada fayl ID yo\'q — keyingi zaxiradan keyin sinash mumkin (yoki «Hozir zaxira» bosing)');
    const gf = await (await fetch(`https://api.telegram.org/bot${TOKEN}/getFile?file_id=${encodeURIComponent(b.file_id)}`)).json();
    if (!gf.ok) throw new Error('Telegram fayl topilmadi: ' + (gf.description || ''));
    const zr = await fetch(`https://api.telegram.org/file/bot${TOKEN}/${gf.result.file_path}`);
    if (!zr.ok) throw new Error('Yuklab bo\'lmadi: HTTP ' + zr.status);
    const zip = new Uint8Array(await zr.arrayBuffer());
    add('Faylni yuklab olish', true, `${(zip.length / 1048576).toFixed(1)} MB, Telegram'dan`);
    out.size = zip.length;
    let files: Record<string, Uint8Array>;
    try { files = unzipSync(zip); } catch (e) { throw new Error('ZIP buzilgan: ' + String(e).slice(0, 100)); }
    add('ZIP ochilishi', true, Object.keys(files).length + ' ta fayl');
    // --- Supabase qismi: har jadval vaqtinchalik nusxaga yoziladi (turlar, majburiy maydonlar, takroriy kalitlar tekshiriladi)
    const sj = files['supabase-hsk-xotira.json'];
    if (!sj) add('HSK Xotira (Supabase) qismi', false, 'faylda yo\'q');
    else {
      const supa = JSON.parse(strFromU8(sj)) as Record<string, any[]>;
      let bad: string[] = [], tot = 0, lost = 0;
      for (const [t, rows] of Object.entries(supa)) {
        let restored = 0, err = '';
        const CH = t === 'pron_subs' ? 40 : 500;
        for (let i = 0; i < rows.length; i += CH) {
          const { data, error } = await sb.rpc('_restore_probe', { p_table: t, p_rows: rows.slice(i, i + CH) });
          if (error) { err = error.message; break; }
          restored += data as number;
        }
        const { count: now } = await sb.from(t).select('*', { count: 'exact', head: true });
        out.tables[t] = { backup: rows.length, restored, now: now ?? null, err: err || undefined };
        tot += rows.length;
        if (err || restored !== rows.length) { bad.push(`${t}: ${err ? err.slice(0, 80) : restored + '/' + rows.length}`); lost += rows.length - restored; }
      }
      add('HSK Xotira jadvallarini tiklash', !bad.length, bad.length ? 'muammo: ' + bad.slice(0, 4).join('; ') : `${Object.keys(supa).length} jadval, ${tot} qator — hammasi xatosiz tiklandi`);
    }
    // --- Firebase qismi: JSON to'liqligi va jonli baza bilan solishtirish
    const fj = files['laoshi-zhuli-firebase.json'];
    if (!fj) add('Laoshi Zhuli (Firebase) qismi', false, 'faylda yo\'q — zaxira faqat qisman olingan');
    else {
      const fb = JSON.parse(strFromU8(fj));
      const miss = FB_MUST.filter((k) => !fb || !fb[k]);
      add('Laoshi Zhuli tuzilishi', !miss.length, miss.length ? 'yo\'q bo\'limlar: ' + miss.join(', ') : 'barcha asosiy bo\'limlar bor (guruhlar, o\'quvchilar, testlar, kalitlar, natijalar, kodlar)');
      const tok = await fbToken();
      const live = await fetch(`${FB_DB}/.json?shallow=true&access_token=${encodeURIComponent(tok)}`).then((r) => r.json()).catch(() => null);
      const drops: string[] = [];
      for (const k of Object.keys(fb || {})) {
        const n = fb[k] && typeof fb[k] === 'object' ? Object.keys(fb[k]).length : 1;
        let nowN: number | null = null;
        if (live && k in live) { const sh = await fetch(`${FB_DB}/${k}.json?shallow=true&access_token=${encodeURIComponent(tok)}`).then((r) => r.json()).catch(() => null); nowN = sh && typeof sh === 'object' ? Object.keys(sh).length : 1; }
        out.fb[k] = { backup: n, now: nowN };
        if (nowN != null && FB_MUST.includes(k) && n < nowN * 0.8) drops.push(`${k} ${n}/${nowN}`);
      }
      add('Laoshi Zhuli hajmi (jonli baza bilan)', !drops.length, drops.length ? 'zaxirada kam: ' + drops.join(', ') : `guruhlar ${out.fb.groups?.backup ?? 0}, testlar ${out.fb.tests?.backup ?? 0}, natija to'plamlari ${out.fb.results?.backup ?? 0} — jonli baza bilan mos`);
    }
    const ageD = (Date.now() - Date.parse(b.at)) / 86400e3;
    add('Zaxira yangiligi', ageD <= 8, ageD < 1 ? 'bugungi' : Math.floor(ageD) + ' kun oldingi', ageD > 8);
  } catch (e) { add('Sinov', false, String((e as Error)?.message || e).slice(0, 300)); }
  out.ok = checks.every((c) => c.ok);
  out.ms = Date.now() - started;
  await setSecret('restore_last', JSON.stringify(out));
  const day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
  const text = `${out.ok ? '🧪 <b>Zaxiradan tiklash sinovi: muvaffaqiyatli</b>' : '🚨 <b>Zaxiradan tiklash sinovi: MUAMMO</b>'} — ${day}\n` +
    (out.backup_at ? `🗄 Sinalgan zaxira: ${new Date(Date.parse(out.backup_at) + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')}\n\n` : '\n') +
    checks.map((c) => `${c.ok ? '✅' : '❌'} <b>${c.name}</b>: ${c.msg.replace(/[<>&]/g, '')}`).join('\n') +
    (out.ok ? '\n\nKerak bo\'lsa bu zaxiradan bazani tiklash mumkin.' : '\n\nHisobot → 🛡 Tizim → 🗄 Zaxira');
  for (const c of await adminChats()) {
    await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: c, text, parse_mode: 'HTML', disable_web_page_preview: true }) }).catch(() => {});
  }
  return out;
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return json({ ok: true, service: 'zhuli-backup' });
    const body = await req.json().catch(() => ({}));
    if (!body.key || body.key !== (await getSecret('cron_key'))) return json({ ok: false }, 401);
    if (body.action === 'health' || body.action === 'health_now') return json(await health(body.action === 'health_now'));
    if (body.action === 'restore' || body.action === 'restore_now') return json(await restoreTest(body.action === 'restore_now'));
    if (body.action === 'zmiss') {
      try { return json(await zhuliMissed()); }
      catch (e) { await setSecret('zmiss_last_run', JSON.stringify(Object.assign(JSON.parse((await getSecret('zmiss_last_run')) || '{}'), { error: String(e).slice(0, 300), errAt: new Date().toISOString() }))).catch(() => {}); return json({ ok: false, error: String(e) }, 500); }
    }
    if (body.action === 'pron') {
      try { return json(await pronArchive(body.tasks || [], !!body.del, String(body.why || 'qo\'lda'))); }
      catch (e) { await setSecret('pron_archive_last', JSON.stringify({ at: new Date().toISOString(), error: String(e).slice(0, 300) })).catch(() => {}); return json({ ok: false, error: String(e) }, 500); }
    }
    return json(await backup(body.action === 'now'));
  } catch (e) {
    await setSecret('backup_last', JSON.stringify({ at: new Date().toISOString(), ok: false, error: String(e).slice(0, 300) })).catch(() => {});
    return json({ ok: false, error: String(e) }, 500);
  }
});
