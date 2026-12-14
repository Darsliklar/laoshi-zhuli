// Telegram bot — laoshi boshqaruvi va /lianjie. tg-notify webhook'idan yo'naltiriladi: {key: cron_key, update}.
//  • Guruh chatida /lianjie (hamma uchun, 10 daqiqada bir): buyruq o'chiriladi, bot «Botga ulaning» xabarini yuboradi.
//  • Shaxsiy chatda /laoshi (botga ulangan laoshi): guruhlar → o'quvchilar ro'yxati va kodlari (bosib nusxa olinadi)
//    → o'quvchi: 🔄 kodni yangilash (tasdiq bilan), ✏️ ismini o'zgartirish. Laoshi faqat o'z guruhlarini, admin — hammasini ko'radi.
//  • Firebase'ga yozish: FIREBASE_SA_JSON (service account), Laoshi Zhuli bilan bir xil yo'llar (groupStudents, roster, codes, logs).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';

const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const FB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
const h = (x: unknown) => String(x ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string));
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, '0')).join('');

async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return await r.json();
}
let fbTok = '';
async function fbToken() {
  if (fbTok) return fbTok;
  const sa = JSON.parse((Deno.env.get('FIREBASE_SA_JSON') ?? '').trim());
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const tj = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
  if (!tj.access_token) throw new Error('oauth');
  return (fbTok = encodeURIComponent(tj.access_token));
}
const fbGet = async (p: string) => (await fetch(`${FB}/${p}.json?access_token=${await fbToken()}`)).json();
const fbPatch = async (up: Record<string, unknown>) => {
  const r = await fetch(`${FB}/.json?access_token=${await fbToken()}`, { method: 'PATCH', body: JSON.stringify(up) });
  if (!r.ok) throw new Error('fb ' + r.status);
};
const fbLog = async (action: string, info: Record<string, unknown>) => {
  try { await fetch(`${FB}/logs.json?access_token=${await fbToken()}`, { method: 'POST', body: JSON.stringify({ at: { '.sv': 'timestamp' }, action, ...info }) }); } catch (_) { /* */ }
};
async function state(k: string, kind?: string | null, data?: unknown, mins = 10) {
  if (kind === undefined) {
    const { data: s } = await sb.from('tg_state').select('kind, data, expires_at').eq('k', k).maybeSingle();
    return s && new Date(s.expires_at).getTime() > Date.now() ? s : null;
  }
  if (kind === null) { await sb.from('tg_state').delete().eq('k', k); return null; }
  await sb.from('tg_state').upsert({ k, kind, data, expires_at: new Date(Date.now() + mins * 60e3).toISOString() });
  return null;
}

// ---------- /lianjie — guruhda «botga ulaning» xabari
async function lianjie(m: any) {
  const chat = m.chat.id;
  await tg('deleteMessage', { chat_id: chat, message_id: m.message_id });
  if (await state('lj_cd:' + chat)) return;   // 10 daqiqada bir marta
  await state('lj_cd:' + chat, 'cd', null, 10);
  const { data: r } = await sb.rpc('_tg_group_status', { p_chat: chat });
  const { data: bu } = await sb.from('app_secrets').select('v').eq('k', 'bot_username').maybeSingle();
  const bot = bu?.v || 'rest_osbot';
  const tx = `🤖 <b>Botga ulaning — 🎁 50 suyak!</b>` + (r?.ok ? `\n👥 ${h(r.group)} · ✅ ${r.n_ok}/${r.n_all} ulangan` : '') +
    `\n\n📚 Dars xulosalari, 📝 uyga vazifa, 🔔 eslatmalar va 🎁 ustoz sovg'alari shaxsan Telegramingizga keladi.` +
    `\n\n👇 Tugmani bosing → «Start» → Laoshi Zhuli kodingizni yozing.`;
  await tg('sendMessage', { chat_id: chat, text: tx, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🤖 Botga ulanish', url: `https://t.me/${bot}?start=kod` }]] } });
}

// ---------- /laoshi — laoshi paneli (shaxsiy chat)
type Ed = { chat: number; mid?: number };
async function show(e: Ed, text: string, kb: unknown[][]) {
  const body = { chat_id: e.chat, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } };
  if (e.mid) { const r = await tg('editMessageText', { ...body, message_id: e.mid }); if (r.ok || /not modified/.test(r.description || '')) return; }
  await tg('sendMessage', body);
}
async function groupsMenu(e: Ed) {
  const { data: t } = await sb.rpc('_tg_teacher', { p_chat: e.chat });
  if (!t) return show(e, "⛔ Siz botga laoshi sifatida ulanmagansiz.\nHSK Xotira → 👩‍🏫 O'qituvchi paneli → «Telegramni ulash».", []);
  if (!t.groups.length) return show(e, '👩‍🏫 ' + h(t.name) + "\n\nSizga biriktirilgan guruh yo'q.", []);
  const kb = t.groups.map((g: any) => [{ text: '👥 ' + String(g.name).slice(0, 60), callback_data: 'lj:g:' + g.code }]);
  await show(e, `👩‍🏫 <b>${h(t.name)}</b>${t.admin ? ' · admin' : ''}\n\nGuruhni tanlang — o'quvchilar ro'yxati va kodlari:`, kb);
}
async function students(gid: string) {
  const S = (await fbGet('groupStudents/' + gid)) || {};
  return Object.entries(S as Record<string, any>).filter(([, s]) => s && s.name && !s.frozen)
    .sort((a, b) => String(a[1].name).localeCompare(String(b[1].name)));
}
async function groupView(e: Ed, code: string) {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const [list, { data: linked }] = await Promise.all([students(c.gid), sb.rpc('_tg_linked_sids', { p_code: code })]);
  const L = new Set<string>(linked || []);
  const lines = list.map(([sid, s], i) => `${i + 1}. ${h(s.name)} — <code>${h(s.code)}</code>${L.has(sid) ? ' 🤖' : ''}`);
  let text = `👥 <b>${h(c.gname)}</b> · ${list.length} o'quvchi · 🤖 ${list.filter(([sid]) => L.has(sid)).length} botda\n` +
    `<i>Kodni bosing — nusxa olinadi. O'quvchini tanlash: pastdagi raqam.</i>\n\n` + lines.join('\n');
  if (text.length > 3900) text = text.slice(0, 3890) + '…';
  const kb: unknown[][] = [];
  let row: unknown[] = [];
  list.forEach(([sid], i) => { row.push({ text: String(i + 1), callback_data: `lj:s:${code}:${sid}` }); if (row.length === 8) { kb.push(row); row = []; } });
  if (row.length) kb.push(row);
  kb.push([{ text: '⬅️ Guruhlar', callback_data: 'lj:m' }, { text: '🔄 Yangilash', callback_data: 'lj:g:' + code }]);
  await show(e, text, kb);
}
async function studentView(e: Ed, code: string, sid: string, note = '') {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const s = await fbGet(`groupStudents/${c.gid}/${sid}`);
  if (!s || !s.name) return show(e, "O'quvchi topilmadi.", [[{ text: "⬅️ Ro'yxat", callback_data: 'lj:g:' + code }]]);
  const { data: linked } = await sb.rpc('_tg_linked_sids', { p_code: code });
  await show(e, (note ? note + '\n\n' : '') + `👤 <b>${h(s.name)}</b>\n👥 ${h(c.gname)}\n🔑 Kod: <code>${h(s.code)}</code>  (bosing — nusxa)\n🤖 Bot: ${(linked || []).includes(sid) ? 'ulangan' : 'ulanmagan'}`, [
    [{ text: '🔄 Kodni yangilash', callback_data: `lj:r:${code}:${sid}` }, { text: "✏️ Ismini o'zgartirish", callback_data: `lj:n:${code}:${sid}` }],
    [{ text: "⬅️ Ro'yxat", callback_data: 'lj:g:' + code }]]);
}
async function newCode(gid: string) {
  for (let i = 0; i < 25; i++) {
    const r = crypto.getRandomValues(new Uint8Array(6));
    const c = Array.from(r, (b) => ALPHA[b % ALPHA.length]).join('');
    const ex = await fbGet('codes/' + await sha('code:' + c));
    if (ex === null) return c;
  }
  throw new Error('code');
}
async function resetCode(e: Ed, code: string, sid: string) {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const s = await fbGet(`groupStudents/${c.gid}/${sid}`);
  if (!s || !s.code) return show(e, "O'quvchi topilmadi.", []);
  const nc = await newCode(c.gid);
  await fbPatch({
    [`groupStudents/${c.gid}/${sid}/code`]: nc,
    [`roster/${c.gid}/${await sha(c.gid + ':' + String(s.code).toUpperCase())}`]: null,
    [`roster/${c.gid}/${await sha(c.gid + ':' + nc)}`]: { s: sid, n: s.name },
    [`codes/${await sha('code:' + String(s.code).toUpperCase())}`]: null,
    [`codes/${await sha('code:' + nc)}`]: { g: c.gid },
  });
  await sb.rpc('_tg_student_changed', { p_sid: sid, p_name: null, p_reset: true });
  await fbLog('group.newCode', { byName: c.tname + ' (Telegram)', targetName: s.name, groupId: c.gid });
  await studentView(e, code, sid, `✅ Yangi kod: <code>${nc}</code>\nEski kod endi ishlamaydi. O'quvchiga yangi kodni yuboring.`);
}
async function rename(e: Ed, code: string, sid: string, name: string) {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const s = await fbGet(`groupStudents/${c.gid}/${sid}`);
  if (!s || !s.code) return show(e, "O'quvchi topilmadi.", []);
  await fbPatch({
    [`groupStudents/${c.gid}/${sid}/name`]: name,
    [`roster/${c.gid}/${await sha(c.gid + ':' + String(s.code).toUpperCase())}/n`]: name,
  });
  await sb.rpc('_tg_student_changed', { p_sid: sid, p_name: name, p_reset: false });
  await fbLog('group.studentRename', { byName: c.tname + ' (Telegram)', targetName: name, groupId: c.gid, note: s.name + ' → ' + name });
  await studentView(e, code, sid, `✅ Ism o'zgartirildi: ${h(s.name)} → <b>${h(name)}</b>`);
}

async function handle(u: any) {
  const cq = u.callback_query;
  if (cq) {
    const chat = cq.message?.chat?.id, mid = cq.message?.message_id, d = String(cq.data || '');
    await tg('answerCallbackQuery', { callback_query_id: cq.id });
    if (!chat || cq.message.chat.type !== 'private') return;
    const e: Ed = { chat, mid };
    let m: RegExpMatchArray | null;
    if (d === 'lj:m') return groupsMenu(e);
    if ((m = d.match(/^lj:g:([A-Z0-9]{4,12})$/))) return groupView(e, m[1]);
    if ((m = d.match(/^lj:s:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return studentView(e, m[1], m[2]);
    if ((m = d.match(/^lj:r:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/)))
      return show(e, "🔄 Kod yangilansinmi?\n\nEski kod darhol ishlamay qoladi: o'quvchi Laoshi Zhuli va HSK Xotira'ga yangi kod bilan kiradi (natijalari saqlanadi).", [
        [{ text: '✅ Ha, yangilash', callback_data: `lj:R:${m[1]}:${m[2]}` }, { text: '❌ Yo\'q', callback_data: `lj:s:${m[1]}:${m[2]}` }]]);
    if ((m = d.match(/^lj:R:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return resetCode(e, m[1], m[2]);
    if ((m = d.match(/^lj:n:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) {
      await state('st:' + chat, 'rename', { code: m[1], sid: m[2] }, 10);
      return show(e, "✏️ O'quvchining yangi ismini yozib yuboring (2–60 belgi).\nBekor qilish: /bekor", [[{ text: '❌ Bekor', callback_data: `lj:s:${m[1]}:${m[2]}` }]]);
    }
    return;
  }
  const m = u.message; if (!m || !m.text) return;
  const txt = String(m.text).trim(), chat = m.chat.id;
  if (m.chat.type === 'group' || m.chat.type === 'supergroup') { if (/^\/lianjie(?:@\w+)?$/.test(txt)) await lianjie(m); return; }
  if (m.chat.type !== 'private') return;
  if (/^\/laoshi(?:@\w+)?$/.test(txt)) { await state('st:' + chat, null); return groupsMenu({ chat }); }
  if (/^\/lianjie(?:@\w+)?$/.test(txt)) return tg('sendMessage', { chat_id: chat, text: "Bu buyruq o'quvchilar Telegram guruhida ishlaydi." });
  const st = await state('st:' + chat);
  if (st && st.kind === 'rename') {
    if (/^\/bekor/.test(txt)) { await state('st:' + chat, null); return studentView({ chat }, st.data.code, st.data.sid); }
    const name = txt.replace(/\s+/g, ' ').trim();
    if (name.length < 2 || name.length > 60 || name.startsWith('/')) return tg('sendMessage', { chat_id: chat, text: "Ism 2–60 belgidan iborat bo'lsin. Qayta yozing yoki /bekor" });
    await state('st:' + chat, null);
    return rename({ chat }, st.data.code, st.data.sid, name);
  }
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { data: ck } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle();
    if (!body.key || !ck || body.key !== ck.v) return json({ ok: false }, 401);
    await handle(body.update || {});
    return json({ ok: true });
  } catch (e) {
    try { await sb.from('app_secrets').upsert({ k: 'tg_laoshi_err', v: JSON.stringify({ at: new Date().toISOString(), error: String(e) }) }); } catch (_) { /* */ }
    return json({ ok: false, error: String(e) }, 500);
  }
});
