// Telegram bot — laoshi boshqaruvi va /lianjie. tg-notify webhook'idan yo'naltiriladi: {key: cron_key, update}.
//  • Guruh chatida /lianjie (hamma uchun, 10 daqiqada bir): buyruq o'chiriladi, bot «Botga ulaning» xabarini yuboradi.
//  • Shaxsiy chatda /laoshi (botga ulangan laoshi): guruhlar → o'quvchilar ro'yxati va kodlari (bosib nusxa olinadi)
//    → o'quvchi: 🔄 kodni yangilash (tasdiq bilan), ✏️ ismini o'zgartirish. Laoshi faqat o'z guruhlarini, admin — hammasini ko'radi.
//  • 👋 Guruhga yangi a'zo qo'shilsa — kutib olish va «botga ulaning» (yoki ulangan bo'lsa — ismi bilan).
//  • /natija (o'quvchi, shaxsiy chat) — testlar, davomat, XP, bajarilmagan vazifalar.
//  • /laoshi → guruh → ✅ Davomat (bugungi dars, tugmalar bilan); o'quvchi → 🚪 Guruhdan chiqarish (muzlatish + Telegram guruhdan chiqarish).
//  • /join [KOD] (o'quvchi): kod bilan botga ulanadi → guruhning Telegram chatiga 1 martalik (24 soat, 1 kishi) taklif havolasi
//    + qo'shilguncha bo'lgan oxirgi darslar va faol vazifalar (yangi a'zoga eski xabarlar ko'rinmasa ham).
//  • {action:'pay'} (cron, oyning 6-sanasi, admin yoqqan bo'lsa) — to'lamaganlarga eslatma, adminga ro'yxat.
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

const todayKey = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Asia/Samarkand
const monthKey = () => todayKey().slice(0, 7);
const pct = (r: any) => r?.percent != null ? Math.round(+r.percent) : r?.maxScore ? Math.round(r.score / r.maxScore * 100) : null;

// ---------- 👋 yangi a'zo
async function welcome(m: any) {
  const chat = m.chat.id;
  const { data: on } = await sb.rpc('_auto_on', { k: 'welcome' });
  if (on === false) return;
  const { data: gc } = await sb.from('group_chats').select('group_code').eq('chat_id', chat).maybeSingle();
  if (!gc) return;
  const { data: bu } = await sb.from('app_secrets').select('v').eq('k', 'bot_username').maybeSingle();
  const bot = bu?.v || 'rest_osbot';
  for (const u of m.new_chat_members || []) {
    if (u.is_bot) continue;
    const { data: st } = await sb.from('student_tg').select('student_id').eq('chat_id', u.id).maybeSingle();
    if (st) await sb.from('group_invites').update({ joined_at: new Date().toISOString() }).eq('student_id', st.student_id).is('joined_at', null);
    const nm = h([u.first_name, u.last_name].filter(Boolean).join(' ') || 'do\'stim');
    if (st) { await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `👋 Xush kelibsiz, <b>${nm}</b>! 🐶 Siz botga ulangansiz — dars xulosalari va vazifalar shaxsan sizga ham keladi.` }); continue; }
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `👋 Xush kelibsiz, <b>${nm}</b>!\n\n🤖 Botga ulaning — 🎁 <b>50 suyak</b>: tugmani bosing → «Start» → Laoshi Zhuli kodingizni yozing. Dars xulosalari, uyga vazifa va eslatmalar shaxsan sizga keladi.`,
      reply_markup: { inline_keyboard: [[{ text: '🤖 Botga ulanish', url: `https://t.me/${bot}?start=kod` }]] } });
  }
}

// ---------- 📊 /natija (o'quvchi)
async function natija(chat: number) {
  const { data: S } = await sb.rpc('_tg_my_stats', { p_chat: chat });
  if (!S) return tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "Siz hali botga ulanmagansiz. Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring." });
  const tests: any = (await fetch(`${FB}/tests.json?orderBy=%22groupId%22&equalTo=${encodeURIComponent(JSON.stringify(S.gid))}&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
  const rows: { t: string; p: number | null; at: number }[] = [];
  for (const [tid, x] of Object.entries(tests as Record<string, any>)) {
    if (!x || x.error) continue;
    const q = `orderBy=%22$key%22&startAt=${encodeURIComponent(JSON.stringify(S.zsid))}&endAt=${encodeURIComponent(JSON.stringify(S.zsid + '\uf8ff'))}`;
    const R = (await fetch(`${FB}/results/${tid}.json?${q}&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => null)) || {};
    let best: number | null = null, at = 0;
    for (const v of Object.values(R as Record<string, any>)) { const p = pct(v); if (p != null && (best == null || p > best)) best = p; at = Math.max(at, v?.gradedAt || v?.submittedAt || 0); }
    rows.push({ t: String(x.title || ''), p: best, at: at || x.createdAt || 0 });
  }
  rows.sort((a, b) => b.at - a.at);
  const done = rows.filter((r) => r.p != null), avg = done.length ? Math.round(done.reduce((a, r) => a + (r.p as number), 0) / done.length) : null;
  const mark = (p: number | null) => p == null ? '➖ yechilmagan' : (p >= 86 ? '🟢 ' : p >= 56 ? '🟡 ' : '🔴 ') + p + '%';
  const hw = (S.hw || []) as any[];
  const dd = (d: string) => d ? d.slice(8, 10) + '.' + d.slice(5, 7) : '';
  let tx = `📊 <b>${h(S.name)}</b> · ${h(S.gname)}\n\n` +
    `📝 <b>Testlar</b>: ${done.length}/${rows.length} yechilgan${avg != null ? ` · o'rtacha <b>${avg}%</b>` : ''}\n` +
    rows.slice(0, 8).map((r) => `  • ${h(r.t.slice(0, 40))} — ${mark(r.p)}`).join('\n') +
    `\n\n📋 <b>Davomat</b> (30 kun): ${S.att30 != null ? S.att30 + '%' : '—'}${S.n30 ? ` · ${S.n30} dars` : ''}${S.streak ? `\n  ⚠️ ketma-ket ${S.streak} dars kelmagansiz` : ''}` +
    `\n\n🎮 <b>HSK Xotira</b>: bu hafta ${S.xp_week} XP · ${S.days_week}/7 kun · jami ${S.xp_total} XP` +
    `\n\n📌 <b>Bajarilmagan vazifalar</b>: ${hw.length ? '' : 'yo\'q 🎉'}` + hw.slice(0, 5).map((x) => `\n  • ${h(x.title)}${x.due ? ' — ' + dd(x.due) + ' gacha' : ''}`).join('');
  const kb = hw.slice(0, 3).map((x) => [{ text: '🎮 ' + String(x.title).slice(0, 40), url: 'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/#hw/' + x.code }]);
  await tg('sendMessage', { chat_id: chat, text: tx.slice(0, 4000), parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } });
}

// ---------- 💳 to'lov eslatmasi (oyda bir marta)
async function payRemind() {
  const month = monthKey(), MN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'][+month.slice(5) - 1];
  const { data: groups } = await sb.from('groups').select('code, name, zhuli_gid, teacher_id').not('zhuli_gid', 'is', null);
  const [P, C] = await Promise.all([fbGet('payments/' + month), fbGet('payCfg')]);
  const report: string[] = []; let sent = 0;
  for (const g of groups ?? []) {
    const gid = g.zhuli_gid, pm = (P || {})[gid] || {}, fee = +(pm._fee ?? C?.groups?.[gid]?.fee ?? C?.groups?.[gid] ?? 0);
    if (!fee) continue;   // to'lov yuritilmaydigan guruh
    const stud = await students(gid), stop = C?.stopped?.[gid] || {};
    const { data: map } = await sb.rpc('_tg_chat_map', { p_code: g.code });
    const owe: string[] = [];
    for (const [sid, s] of stud) {
      const r = pm[sid] || {}, st = r.st || 'none';
      if (st === 'paid' || st === 'free' || stop[sid]) continue;
      const left = Math.max(0, fee - (+r.amt || 0));
      owe.push(`${h(s.name)}${st === 'part' ? ` (qolgan ${left.toLocaleString('ru-RU')})` : ''}`);
      const chat = (map || {})[sid];
      if (!chat) continue;
      const { error } = await sb.from('pay_remind').insert({ month, zsid: sid });
      if (error) continue;   // bu oy allaqachon eslatilgan
      await sb.from('notify_queue').insert({ chat_id: chat, text: `💳 <b>${h(s.name)}</b>, assalomu alaykum!\n\n«${h(g.name)}» guruhi uchun <b>${MN}</b> oyi to'lovi ${st === 'part' ? `qisman qayd etilgan, qolgan: <b>${left.toLocaleString('ru-RU')} so'm</b>` : 'hali qayd etilmagan'}.\n\nAgar to'lagan bo'lsangiz — e'tibor bermang yoki ustozingizga ayting, biz tekshirib qo'yamiz. Rahmat! 🙏` });
      sent++;
    }
    if (owe.length) report.push(`👥 <b>${h(g.name)}</b> — ${owe.length} ta:\n` + owe.join(', '));
  }
  const { data: admins } = await sb.from('teachers').select('id').eq('role', 'admin');
  const tx = `💳 <b>To'lov eslatmasi · ${MN}</b>\nBotga ulangan ${sent} o'quvchiga eslatma yuborildi.\n\n` + (report.join('\n\n') || "Hamma to'lagan 🎉");
  for (const a of admins ?? []) await sb.from('notify_queue').insert({ teacher_id: a.id, text: tx.slice(0, 4000), btn_text: "💰 To'lovlar", btn_url: 'https://darsliklar.github.io/laoshi-zhuli/davomat/' });
  await sb.rpc('_kick_notify');
  return { sent, groups: report.length };
}

// ---------- ✅ Telegramdan davomat (bugungi dars)
const ST_IC: Record<string, string> = { p: '✅', l: '⏰', a: '❌', e: '🟦' };
const NEXT: Record<string, string | null> = { '': 'p', p: 'a', a: 'l', l: 'e', e: null };
async function attView(e: Ed, code: string, note = '') {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const k = todayKey();
  const [list, A] = await Promise.all([students(c.gid), fbGet(`attendance/${c.gid}/${k}`)]);
  const rec = A?.rec || {}, closed = !!A?.meta?.closedAt;
  const cnt = { p: 0, l: 0, a: 0, e: 0, n: 0 } as Record<string, number>;
  const lines = list.map(([sid, s], i) => { const st = rec[sid]?.st || ''; cnt[st || 'n']++; return `${i + 1}. ${ST_IC[st] || '▫️'} ${h(s.name)}`; });
  const text = (note ? note + '\n\n' : '') + `✅ <b>Davomat · ${k.slice(8)}.${k.slice(5, 7)}</b> · ${h(c.gname)}${closed ? ' · 🔒 yakunlangan' : ''}\n` +
    `✅ ${cnt.p}  ⏰ ${cnt.l}  ❌ ${cnt.a}  🟦 ${cnt.e}  ▫️ ${cnt.n}\n<i>Raqamni bosing: ▫️ → ✅ keldi → ❌ kelmadi → ⏰ kechikdi → 🟦 sababli → ▫️</i>\n\n` + lines.join('\n');
  const kb: unknown[][] = []; let row: unknown[] = [];
  list.forEach(([sid, s], i) => { const st = rec[sid]?.st || ''; row.push({ text: `${i + 1}${ST_IC[st] || ''}`, callback_data: `lj:a:${code}:${sid}` }); if (row.length === 5) { kb.push(row); row = []; } });
  if (row.length) kb.push(row);
  kb.push([{ text: "✅ Qolganlar keldi", callback_data: `lj:ap:${code}` }, { text: '❌ Qolganlar kelmadi', callback_data: `lj:aa:${code}` }]);
  kb.push([{ text: closed ? '🔓 Qayta ochish' : '🔒 Yakunlash', callback_data: `lj:ac:${code}` }, { text: "⬅️ Ro'yxat", callback_data: 'lj:g:' + code }]);
  await show(e, text.slice(0, 4000), kb);
}
async function attMeta(gid: string, k: string, fbUid: string) {
  const m = (await fbGet(`attendance/${gid}/${k}/meta`)) || {};
  const up: Record<string, unknown> = {};
  if (!m.startedAt) Object.assign(up, { [`attendance/${gid}/${k}/meta/startedAt`]: Date.now(), [`attendance/${gid}/${k}/meta/date`]: k, [`attendance/${gid}/${k}/meta/lesson`]: 1,
    [`attendance/${gid}/${k}/meta/ownerUid`]: m.ownerUid || fbUid || null, [`attendance/${gid}/${k}/meta/lateMin`]: m.lateMin ?? 10 });
  return up;
}
async function attSet(e: Ed, code: string, sid: string | null, mode: 'cycle' | 'rest_p' | 'rest_a' | 'close') {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const k = todayKey(), base = `attendance/${c.gid}/${k}`;
  const { data: t } = await sb.from('teachers').select('fb_uid, name').eq('id', c.tid).maybeSingle();
  const by = t?.fb_uid || null, up = await attMeta(c.gid, k, by || '');
  const list = await students(c.gid);
  const A = (await fbGet(base)) || {}, rec = A.rec || {};
  const mk = (s: any, st: string) => ({ st, at: Date.now(), via: 'tg', n: s.name, by });
  if (mode === 'cycle' && sid) {
    const s = list.find(([x]) => x === sid)?.[1]; if (!s) return attView(e, code);
    const nx = NEXT[rec[sid]?.st || ''];
    up[`${base}/rec/${sid}`] = nx ? mk(s, nx) : null;
  } else if (mode === 'rest_p' || mode === 'rest_a') {
    for (const [x, s] of list) if (!rec[x]?.st) up[`${base}/rec/${x}`] = mk(s, mode === 'rest_p' ? 'p' : 'a');
  } else if (mode === 'close') {
    const closed = !!A.meta?.closedAt;
    up[`${base}/meta/closedAt`] = closed ? null : Date.now(); up[`${base}/meta/open`] = false;
  }
  await fbPatch(up);
  await attView(e, code, mode === 'close' ? (A.meta?.closedAt ? '🔓 Dars qayta ochildi' : '🔒 Davomat yakunlandi. Dars xulosasini yuborish: saytdagi «📨 Dars xulosasi» yoki botning darsdan keyingi so\'rovi.') : '');
}

// ---------- 🚪 guruhdan chiqarish: muzlatish (qaytarsa bo'ladi) + Telegram guruhdan chiqarish
async function kick(e: Ed, code: string, sid: string) {
  const { data: c } = await sb.rpc('_tg_can', { p_chat: e.chat, p_code: code });
  if (!c?.ok) return show(e, "⛔ Bu guruhga ruxsatingiz yo'q.", []);
  const s = await fbGet(`groupStudents/${c.gid}/${sid}`);
  if (!s || !s.code) return show(e, "O'quvchi topilmadi.", []);
  const { data: t } = await sb.from('teachers').select('fb_uid').eq('id', c.tid).maybeSingle();
  await fbPatch({
    [`groupStudents/${c.gid}/${sid}/frozen`]: { at: Date.now(), by: t?.fb_uid || null, via: 'tg' },
    [`roster/${c.gid}/${await sha(c.gid + ':' + String(s.code).toUpperCase())}`]: null,
    [`codes/${await sha('code:' + String(s.code).toUpperCase())}`]: null,
  });
  await sb.rpc('_tg_freeze', { p_sid: sid, p_on: true });
  await fbLog('group.studentFreeze', { byName: c.tname + ' (Telegram)', targetName: s.name, groupId: c.gid, note: c.gname });
  const { data: K } = await sb.rpc('_tg_kick_info', { p_code: code, p_sid: sid });
  let tgRes = '';
  const user = K?.user || K?.blocked;
  if (!K?.group_chat) tgRes = "ℹ️ Bu guruhning Telegram chati botga ulanmagan — Telegram'dan qo'lda chiqaring.";
  else if (!user) tgRes = "⚠️ O'quvchi botga ulanmagan — bot uni Telegram guruhda taniy olmaydi. Qo'lda chiqaring.";
  else {
    const b = await tg('banChatMember', { chat_id: K.group_chat, user_id: user, revoke_messages: false });
    if (b.ok) { await tg('unbanChatMember', { chat_id: K.group_chat, user_id: user, only_if_banned: true }); tgRes = '✅ Telegram guruhdan chiqarildi (keyin qayta qo\'shish mumkin).'; }
    else tgRes = /not enough rights|administrator/i.test(b.description || '') ? "⚠️ Bot Telegram guruhda admin emas (yoki «Foydalanuvchilarni bloklash» huquqi yo'q) — qo'lda chiqaring." :
      /user not found|PARTICIPANT|not a member/i.test(b.description || '') ? "ℹ️ O'quvchi Telegram guruhda yo'q ekan." : '⚠️ Telegram: ' + h(b.description || 'xato');
    if (K.user) await sb.from('notify_queue').insert({ chat_id: K.user, text: `👋 <b>${h(s.name)}</b>, siz «${h(c.gname)}» guruhidan chiqarildingiz (darslarga uzoq vaqt kelmaganingiz uchun).\n\nO'qishni davom ettirmoqchi bo'lsangiz — ustozingizga yozing, sizni qayta qo'shamiz. Natijalaringiz saqlanib qoladi. 🐶` });
  }
  await sb.rpc('_kick_notify');
  await show(e, `🚪 <b>${h(s.name)}</b> guruhdan chiqarildi.\n\n🧊 Laoshi Zhuli: muzlatildi — kodi ishlamaydi, ro'yxatlarda ko'rinmaydi, natijalari saqlanadi (Laoshi Zhuli → Guruhlar'da «♻️ Muzdan chiqarish»).\n${tgRes}`,
    [[{ text: "⬅️ Ro'yxat", callback_data: 'lj:g:' + code }]]);
}

// ---------- 🔗 /join — guruh chatiga 1 martalik havola
async function linkByCode(chat: number, code: string) {
  const { data: okTry } = await sb.rpc('_tg_try', { p_chat: chat });
  if (!okTry) return "⏳ Juda ko'p urinish. 1 soatdan keyin qayta urinib ko'ring.";
  const c = await (await fetch(`${FB}/codes/${await sha('code:' + code)}.json`)).json().catch(() => null);
  const gid = c && typeof c.g === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(c.g) ? c.g : '';
  const r = gid ? await (await fetch(`${FB}/roster/${gid}/${await sha(gid + ':' + code)}.json`)).json().catch(() => null) : null;
  if (!r || typeof r.s !== 'string') return "❌ Bunday kod topilmadi. Ustozingiz bergan shaxsiy kodni yozing: <code>/join AB12CD</code>";
  const { data: L } = await sb.rpc('_tg_link_code', { p_gid: gid, p_sid: r.s, p_name: String(r.n || ''), p_chat: chat });
  return L?.ok ? '' : "❌ Ulab bo'lmadi. Ustozingizga xabar bering.";
}
async function join(chat: number, code: string) {
  if (code) { const err = await linkByCode(chat, code); if (err) return tg('sendMessage', { chat_id: chat, text: err, parse_mode: 'HTML' }); }
  const { data: J } = await sb.rpc('_tg_join_info', { p_chat: chat });
  if (!J) return tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "👋 Guruhga qo'shilish uchun ustozingiz bergan shaxsiy kodni yozing:\n<code>/join AB12CD</code>" });
  const dd = (d: string) => d ? d.slice(8, 10) + '.' + d.slice(5, 7) : '';
  let head = `✅ <b>${h(J.name)}</b> · ${h(J.gname)}`;
  if (!J.gchat) {
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: head + "\n\nℹ️ Guruhingizning Telegram chati hali botga ulanmagan — havolani ustozingizdan so'rang. Dars xulosalari va vazifalar baribir shu yerga keladi 🐶" });
  } else {
    const mem = await tg('getChatMember', { chat_id: J.gchat, user_id: chat });
    const st = mem.ok ? mem.result.status : '';
    if (['member', 'administrator', 'creator', 'restricted'].includes(st)) {
      await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: head + `\n\n👥 Siz allaqachon «${h(J.title || J.gname)}» Telegram guruhidasiz.` });
    } else {
      if (J.prev) await tg('revokeChatInviteLink', { chat_id: J.gchat, invite_link: J.prev });   // eski havola ishlamay qoladi
      const inv = await tg('createChatInviteLink', { chat_id: J.gchat, name: String(J.name).slice(0, 32), member_limit: 1, expire_date: Math.floor(Date.now() / 1000) + 24 * 3600 });
      if (!inv.ok) {
        await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: head + "\n\n⚠️ Hozir havola yaratib bo'lmadi (bot guruhda admin emas). Ustozingizga ayting — ular sizni qo'shadi." });
        const { data: g } = await sb.from('groups').select('teacher_id').eq('code', J.code).maybeSingle();
        if (g?.teacher_id) await sb.from('notify_queue').insert({ teacher_id: g.teacher_id, text: `⚠️ <b>${h(J.name)}</b> «${h(J.gname)}» Telegram guruhiga qo'shilmoqchi, lekin bot havola yarata olmadi.\nBotni Telegram guruhda admin qiling («Taklif havolalari» huquqi bilan) yoki o'quvchini qo'lda qo'shing.` });
      } else {
        await sb.rpc('_tg_invite_save', { p_sid: J.sid, p_chat: J.gchat, p_link: inv.result.invite_link });
        await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: head + `\n\n👥 «${h(J.title || J.gname)}» Telegram guruhiga qo'shilish havolasi — <b>faqat siz uchun, 1 martalik</b>, 24 soat amal qiladi. Boshqalarga yubormang.`,
          reply_markup: { inline_keyboard: [[{ text: "👥 Guruhga qo'shilish", url: inv.result.invite_link }]] } });
      }
    }
  }
  // eski xabarlar ko'rinmasa ham — oxirgi darslar va faol vazifalar
  const L = (J.lessons || []) as any[], H = (J.hw || []) as any[];
  if (!L.length && !H.length) return;
  let tx = `📚 <b>Guruhda oxirgi darslar</b>${L.length ? '' : ': hali yo\'q'}`;
  L.forEach((l) => { tx += `\n• ${dd(l.day)} · HSK ${l.level || '—'}${l.lesson ? ', ' + l.lesson + '-dars' : ''}${l.topic ? ' — ' + h(l.topic) : ''}`; });
  if (H.length) tx += `\n\n📝 <b>Faol vazifalar</b>` + H.map((x) => `\n• ${h(x.title)}${x.due ? ' — ' + dd(x.due) + ' gacha' : ''}`).join('');
  const kb: unknown[][] = [];
  L.filter((l) => l.token).slice(0, 3).forEach((l) => kb.push([{ text: `📖 ${dd(l.day)} darsi`, url: 'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/#dars/' + l.token }]));
  H.slice(0, 3).forEach((x) => kb.push([{ text: '🎮 ' + String(x.title).slice(0, 40), url: 'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/#hw/' + x.code }]));
  await tg('sendMessage', { chat_id: chat, text: tx.slice(0, 4000), parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } });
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
  kb.push([{ text: '✅ Bugungi davomat', callback_data: 'lj:at:' + code }]);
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
    [{ text: '🚪 Guruhdan chiqarish', callback_data: `lj:k:${code}:${sid}` }],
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
    if ((m = d.match(/^lj:at:([A-Z0-9]{4,12})$/))) return attView(e, m[1]);
    if ((m = d.match(/^lj:a:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return attSet(e, m[1], m[2], 'cycle');
    if ((m = d.match(/^lj:ap:([A-Z0-9]{4,12})$/))) return attSet(e, m[1], null, 'rest_p');
    if ((m = d.match(/^lj:aa:([A-Z0-9]{4,12})$/))) return attSet(e, m[1], null, 'rest_a');
    if ((m = d.match(/^lj:ac:([A-Z0-9]{4,12})$/))) return attSet(e, m[1], null, 'close');
    if ((m = d.match(/^lj:k:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/)))
      return show(e, "🚪 O'quvchi guruhdan chiqarilsinmi?\n\n• Laoshi Zhuli'da muzlatiladi: kodi ishlamaydi, ro'yxatlarda ko'rinmaydi, natijalari saqlanadi (qaytarsa bo'ladi).\n• Telegram guruhdan chiqariladi (bot admin bo'lsa va o'quvchi botga ulangan bo'lsa).\n• O'quvchiga botda muloyim xabar boradi.", [
        [{ text: '✅ Ha, chiqarish', callback_data: `lj:K:${m[1]}:${m[2]}` }, { text: '❌ Yo\'q', callback_data: `lj:s:${m[1]}:${m[2]}` }]]);
    if ((m = d.match(/^lj:K:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return kick(e, m[1], m[2]);
    if ((m = d.match(/^lj:R:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return resetCode(e, m[1], m[2]);
    if ((m = d.match(/^lj:n:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) {
      await state('st:' + chat, 'rename', { code: m[1], sid: m[2] }, 10);
      return show(e, "✏️ O'quvchining yangi ismini yozib yuboring (2–60 belgi).\nBekor qilish: /bekor", [[{ text: '❌ Bekor', callback_data: `lj:s:${m[1]}:${m[2]}` }]]);
    }
    return;
  }
  const m = u.message; if (!m || (!m.text && !m.new_chat_members)) return;
  const txt = String(m.text).trim(), chat = m.chat.id;
  if ((m.chat.type === 'group' || m.chat.type === 'supergroup') && m.new_chat_members) return welcome(m);
  if (m.chat.type === 'group' || m.chat.type === 'supergroup') { if (/^\/lianjie(?:@\w+)?$/.test(txt)) await lianjie(m); return; }
  if (m.chat.type !== 'private') return;
  if (/^\/natija(?:@\w+)?$/.test(txt)) return natija(chat);
  { const jm = txt.match(/^\/join(?:@\w+)?(?:\s+([A-Za-z0-9 -]{4,14}))?$/); if (jm) return join(chat, (jm[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '')); }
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
    if (body.action === 'pay') { const r = await payRemind(); await sb.from('app_secrets').upsert({ k: 'pay_remind_last', v: JSON.stringify({ at: new Date().toISOString(), ...r }) }); return json({ ok: true, ...r }); }
    await handle(body.update || {});
    return json({ ok: true });
  } catch (e) {
    try { await sb.from('app_secrets').upsert({ k: 'tg_laoshi_err', v: JSON.stringify({ at: new Date().toISOString(), error: String(e) }) }); } catch (_) { /* */ }
    return json({ ok: false, error: String(e) }, 500);
  }
});
