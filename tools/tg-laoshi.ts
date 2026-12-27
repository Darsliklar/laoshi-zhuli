// Telegram bot — laoshi boshqaruvi va /lianjie. tg-notify webhook'idan yo'naltiriladi: {key: cron_key, update}.
//  • Guruh chatida /lianjie (hamma uchun, 10 daqiqada bir): buyruq o'chiriladi, bot «Botga ulaning» xabarini yuboradi.
//  • Shaxsiy chatda /laoshi (botga ulangan laoshi): guruhlar → o'quvchilar ro'yxati va kodlari (bosib nusxa olinadi)
//    → o'quvchi: 🔄 kodni yangilash (tasdiq bilan), ✏️ ismini o'zgartirish. Laoshi faqat o'z guruhlarini, admin — hammasini ko'radi.
//  • 👋 Guruhga yangi a'zo qo'shilsa — kutib olish va «botga ulaning» (yoki ulangan bo'lsa — ismi bilan).
//  • /natija (o'quvchi, shaxsiy chat) — testlar, davomat, XP, bajarilmagan vazifalar.
//  • /laoshi → guruh → ✅ Davomat (bugungi dars, tugmalar bilan); o'quvchi → 🚪 Guruhdan chiqarish (muzlatish + Telegram guruhdan chiqarish).
//  • /join [KOD] (o'quvchi): kod bilan botga ulanadi → guruhning Telegram chatiga 1 martalik (24 soat, 1 kishi) taklif havolasi
//    + qo'shilguncha bo'lgan oxirgi darslar va faol vazifalar (yangi a'zoga eski xabarlar ko'rinmasa ham).
//  • /savol (o'quvchi → laoshi; laoshi xabarga Reply qiladi → javob o'quvchiga), /eslatma (kunlik eslatma soati), /ota (ota-ona havolasi).
//  • Guruhda /sorov Savol | A | B (adminlar) — Telegram so'rovnomasi, 24 soatdan keyin yopiladi, natija laoshiga ({action:'polls'}).
//  • {action:'parents'} — oyning 1-sanasi: ota-onalarga oylik hisobot; {action:'journal'} — har kuni 20:15 adminga muhim amallar jurnali.
//  • {action:'pay'} (cron, oyning 6-sanasi, admin yoqqan bo'lsa) — to'lamaganlarga eslatma, adminga ro'yxat.
//  • Firebase'ga yozish: FIREBASE_SA_JSON (service account), Laoshi Zhuli bilan bir xil yo'llar (groupStudents, roster, codes, logs).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createRemoteJWKSet, jwtVerify, importPKCS8, SignJWT } from 'npm:jose@5';

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS'};
const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const FB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const h = (x: unknown) => String(x ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string));
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, '0')).join('');

// 💬 Suhbatlar: foydalanuvchi xabariga bergan javobimiz ham ko'rinsin. LIVE — hozir xabari qayta ishlanayotgan shaxsiy chatlar.
const LIVE = new Map<number, number>();
const liveOf = (u: any) => { const c = u?.message?.chat ?? u?.callback_query?.message?.chat; return c?.type === 'private' ? Number(c.id) : 0; };
async function live(u: any, f: () => Promise<unknown>) {
  const c = liveOf(u); if (!c) return await f();
  LIVE.set(c, (LIVE.get(c) ?? 0) + 1);
  try { return await f(); } finally { const n = (LIVE.get(c) ?? 1) - 1; if (n > 0) LIVE.set(c, n); else LIVE.delete(c); }
}
async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json();
  if (j?.ok && method === 'sendMessage' && LIVE.has(Number(body.chat_id))) { try { await sb.rpc('_bot_auto', { p_chat: Number(body.chat_id), p_msg: j.result?.message_id, p_text: body.protect_content ? '🔒 (maxfiy xabar)' : String(body.text ?? '') }); } catch (_) { /* jurnal botni to'xtatmasin */ } }
  return j;
}
// 🔐 Xato matnida URL bo'lishi mumkin: Firebase tokeni va bot tokeni jurnalga ham, javobga ham tushmasin
const safeErr = (e: unknown) => String(e).replace(/access_token=[^&\s)"']+/g, 'access_token=***').replace(/bot\d+:[\w-]+/g, 'bot***').slice(0, 300);
const clientIp = (req: Request) => (req.headers.get('cf-connecting-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || '').trim();
let fbTok = ''; let refreshAt=0;
async function fbToken() {
  if (fbTok && Date.now()<refreshAt) return fbTok;
  const sa = JSON.parse((Deno.env.get('FIREBASE_SA_JSON') ?? '').trim());
  const key = await importPKCS8(sa.private_key, 'RS256');
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
    .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(key);
  const tj = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
  if (!tj.access_token) throw new Error('oauth');
  refreshAt=Date.now()+3000000; return (fbTok = encodeURIComponent(tj.access_token));
}
const fbGet = async (p: string) => (await fetch(`${FB}/${p}.json?access_token=${await fbToken()}`)).json();
// 🔐 B-2: secCfg/gate yoqilgan bo'lsa, faqat Worker tasdiqlagan kirish (secOk/<uid>/<auth_time>). Baza javob bermasa — ruxsat yo'q.
const fbStrict = async (p: string) => { const r = await fetch(`${FB}/${p}.json?access_token=${await fbToken()}`); if (!r.ok) throw new Error('fb'); return r.json(); };
const deviceOk = async (uid: string, at: number) => (await fbStrict('secCfg/gate')) !== true || !!(await fbStrict(`secOk/${uid}/${at || 0}`));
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
  const { data: groups } = await sb.from('groups').select('code, name, zhuli_gid, teacher_id').not('zhuli_gid', 'is', null).is('frozen_at', null);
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
  // codes/ va roster/ ochiq o'qishdan yopilgan — admin kaliti bilan o'qiladi
  const c = await fbGet('codes/' + await sha('code:' + code)).catch(() => null);
  const gid = c && typeof c.g === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(c.g) ? c.g : '';
  const r = gid ? await fbGet('roster/' + gid + '/' + await sha(gid + ':' + code)).catch(() => null) : null;
  if (!r || typeof r.s !== 'string') return "❌ Bunday kod topilmadi. Ustozingiz bergan shaxsiy kodni yozing: <code>/join AB12CD</code>";
  const { data: L } = await sb.rpc('_tg_link_code', { p_gid: gid, p_sid: r.s, p_name: String(r.n || ''), p_chat: chat });
  if (L?.ok) await sb.rpc('_tg_ok', { p_chat: chat });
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

// ---------- ❓ /savol
// O'quvchi xabaridagi fayl turi (bazaga hech narsa saqlanmaydi — Telegram'ning o'zida copyMessage)
function mediaKind(m: any): string {
  if (m.photo) return '🖼 rasm'; if (m.voice) return '🎤 ovozli xabar'; if (m.audio) return '🎵 audio';
  if (m.video) return '🎬 video'; if (m.video_note) return '⏺ video xabar'; if (m.document) return '📎 fayl: ' + (m.document.file_name || '');
  if (m.sticker) return '🙂 stiker'; return '';
}
const Q_FOOT = `<i>Javob berish: shu xabarga «Javob berish» (Reply) qiling — matn, ovoz, rasm yoki fayl bo'lishi mumkin.</i>`;
// Savolni ustozga yetkazish (birinchi marta ham, qayta yuborishda ham). Fayl bazaga saqlanmaydi — copyMessage.
async function qPush(tchat: number, schat: number, smsg: number, head: string, q: string, media: string): Promise<number | null> {
  let r: any;
  if (!media) r = await tg('sendMessage', { chat_id: tchat, parse_mode: 'HTML', text: `${head}\n\n${h(q.slice(0, 3000))}\n\n${Q_FOOT}` });
  else {
    r = await tg('copyMessage', { chat_id: tchat, from_chat_id: schat, message_id: smsg, parse_mode: 'HTML', caption: `${head}${q ? '\n\n' + h(q.slice(0, 700)) : ''}\n\n${Q_FOOT}` });
    if (!r.ok) {   // izoh qabul qilmaydigan turlar (stiker, video xabar): avval sarlavha, keyin nusxa
      r = await tg('sendMessage', { chat_id: tchat, parse_mode: 'HTML', text: `${head}\n\n${h(media)}${q ? '\n' + h(q.slice(0, 700)) : ''}\n\n${Q_FOOT}` });
      if (r.ok) await tg('copyMessage', { chat_id: tchat, from_chat_id: schat, message_id: smsg, reply_parameters: { message_id: r.result.message_id } });
    }
  }
  return r.ok ? r.result.message_id : null;
}
async function ask(chat: number, msgId: number, q: string, media = '') {
  const { data: T } = await sb.rpc('_tg_ask_target', { p_chat: chat });
  if (!T) return tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "Avval botga ulaning: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring." });
  if (!T.tchat) return tg('sendMessage', { chat_id: chat, text: "Ustozingiz hali botga ulanmagan — savolni darsda bering 🙏" });
  if (T.today >= 5) return tg('sendMessage', { chat_id: chat, text: "Bugun 5 ta savol yubordingiz — ertaga yana yozishingiz mumkin 🙏" });
  const mid = await qPush(T.tchat, chat, msgId, `❓ <b>Savol</b> · ${h(T.name)} · ${h(T.gname)}`, q, media);
  if (!mid) return tg('sendMessage', { chat_id: chat, text: "Savolni yetkazib bo'lmadi — keyinroq urinib ko'ring." });
  await sb.from('tg_questions').insert({ student_id: T.sid, teacher_id: T.tid, student_chat: chat, student_msg: msgId, teacher_chat: T.tchat, teacher_msg: mid, q: q.slice(0, 3000), media: media || null });
  await tg('sendMessage', { chat_id: chat, reply_to_message_id: msgId, text: `✅ Savolingiz ustozga yuborildi (${T.tname}). Javob shu yerga keladi.` });
}
async function answer(m: any) {
  const rid = m.reply_to_message.message_id;
  const { data: q } = await sb.from('tg_questions').select('id, student_chat, student_msg, q').eq('teacher_chat', m.chat.id)
    .or(`teacher_msg.eq.${rid},alt_msgs.cs.{${rid}}`).order('id', { ascending: false }).limit(1).maybeSingle();
  if (!q) return false;
  await tg('sendMessage', { chat_id: q.student_chat, parse_mode: 'HTML', text: `💬 <b>Ustozingiz javobi</b>`, reply_parameters: { message_id: q.student_msg, allow_sending_without_reply: true } });
  const c = await tg('copyMessage', { chat_id: q.student_chat, from_chat_id: m.chat.id, message_id: m.message_id });
  await sb.from('tg_questions').update({ answered_at: new Date().toISOString() }).eq('id', q.id);
  await tg('sendMessage', { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: c.ok ? '✅ Javob o\'quvchiga yuborildi.' : '⚠️ Yuborib bo\'lmadi (o\'quvchi botni bloklagan bo\'lishi mumkin).' });
  return true;
}
// ---------- 📬 javobsiz savollar (laoshi paneli) + 24 soatlik eslatma
const ago = (t: string) => { const m = Math.round((Date.now() - new Date(t).getTime()) / 60e3); return m < 60 ? m + ' daq' : m < 1440 ? Math.round(m / 60) + ' soat' : Math.round(m / 1440) + ' kun'; };
async function openQs(chat: number) {
  const { data } = await sb.from('tg_questions').select('id, student_id, student_chat, student_msg, teacher_msg, alt_msgs, q, media, created_at')
    .eq('teacher_chat', chat).is('answered_at', null).gt('created_at', new Date(Date.now() - 14 * 864e5).toISOString()).order('created_at').limit(20);
  return data || [];
}
async function qNames(rows: any[]) {
  const ids = [...new Set(rows.map((r) => r.student_id))];
  if (!ids.length) return {} as Record<string, any>;
  const { data } = await sb.from('students').select('id, name, groups(name)').in('id', ids);
  return Object.fromEntries((data || []).map((s: any) => [s.id, s]));
}
async function qList(e: Ed, note = '') {
  const rows = await openQs(e.chat), N = await qNames(rows);
  if (!rows.length) return show(e, (note ? note + '\n\n' : '') + "📬 Javobsiz savollar yo'q 🎉", [[{ text: '⬅️ Orqaga', callback_data: 'lj:m' }]]);
  const lines = rows.map((r, i) => `${i + 1}. <b>${h(N[r.student_id]?.name || '?')}</b> · ${ago(r.created_at)} oldin\n   ${r.media ? h(r.media) + ' ' : ''}${h(String(r.q || '').slice(0, 90))}`);
  const kb = rows.map((r, i) => [{ text: `🔁 ${i + 1}: qayta ko'rsatish`, callback_data: 'lj:qr:' + r.id }, { text: `✔️ ${i + 1}: javob berildi`, callback_data: 'lj:qd:' + r.id }]);
  kb.push([{ text: '⬅️ Orqaga', callback_data: 'lj:m' }]);
  await show(e, ((note ? note + '\n\n' : '') + `📬 <b>Javobsiz savollar</b> (${rows.length})\n<i>«Qayta ko'rsatish» savolni yangidan yuboradi — unga Reply qilib javob bering.</i>\n\n` + lines.join('\n')).slice(0, 4000), kb);
}
async function qResend(id: number, chat: number | null, prefix: string) {
  let qb = sb.from('tg_questions').select('id, student_id, student_chat, student_msg, teacher_chat, alt_msgs, q, media').eq('id', id).is('answered_at', null);
  if (chat) qb = qb.eq('teacher_chat', chat);
  const { data: r } = await qb.maybeSingle(); if (!r) return false;
  const N = await qNames([r]), s = N[r.student_id];
  const mid = await qPush(r.teacher_chat, r.student_chat, r.student_msg, `${prefix}❓ <b>Savol</b> · ${h(s?.name || '?')} · ${h(s?.groups?.name || '')}`, r.q || '', r.media || '');
  if (!mid) return false;
  await sb.from('tg_questions').update({ alt_msgs: [...(r.alt_msgs || []), mid] }).eq('id', id);
  return true;
}
async function qRemind() {
  const { data } = await sb.from('tg_questions').select('id').is('answered_at', null).is('reminded_at', null)
    .lt('created_at', new Date(Date.now() - 24 * 3600e3).toISOString()).gt('created_at', new Date(Date.now() - 7 * 864e5).toISOString()).limit(50);
  let n = 0;
  for (const r of data || []) {
    await sb.from('tg_questions').update({ reminded_at: new Date().toISOString() }).eq('id', r.id);
    if (await qResend(r.id, null, '⏰ <b>24 soatdan beri javobsiz</b>\n')) n++;
  }
  return { reminded: n };
}

// ---------- 🤒 /sababli — oldindan «sababli» deb belgilash
const DOW = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const dLabel = (k: string) => `${k.slice(8)}.${k.slice(5, 7)} (${DOW[new Date(k + 'T00:00:00Z').getUTCDay()]})`;
function nextLessons(sched: any, n = 4): string[] {
  const out: string[] = [], now = new Date(Date.now() + 5 * 3600e3);
  const days: number[] = Array.isArray(sched?.days) ? sched.days : [];
  const [hh, mm] = String(sched?.time || '23:59').split(':').map(Number);
  for (let i = 0; i < 15 && out.length < n; i++) {
    const d = new Date(now.getTime() + i * 864e5), k = d.toISOString().slice(0, 10);
    if (days.length && !days.includes(d.getUTCDay())) continue;
    if (!days.length && i > 1) break;
    if (i === 0 && now.getUTCHours() * 60 + now.getUTCMinutes() > hh * 60 + mm + 90) continue;   // bugungi dars tugagan
    out.push(k);
  }
  return out;
}
async function excuseStart(e: Ed) {
  const { data: me } = await sb.rpc('_tg_me', { p_chat: e.chat });
  if (!me) return show(e, "Avval botga ulaning: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring.", []);
  const ds = nextLessons(me.sched);
  const { data: ex } = await sb.from('excuses').select('day').eq('zsid', me.zsid).in('day', ds);
  const has = new Set((ex || []).map((x: any) => x.day));
  const kb = ds.map((k) => [{ text: `${has.has(k) ? '🟦' : '📅'} ${dLabel(k)}${k === todayKey() ? ' · bugun' : ''}`, callback_data: 'lj:x:' + k.replace(/-/g, '') }]);
  kb.push([{ text: '❌ Bekor', callback_data: 'lj:x0' }]);
  await show(e, `🤒 <b>Darsga kela olmaysizmi?</b>\n👥 ${h(me.gname)}\n\nQaysi darsga kela olmasligingizni tanlang. Davomatda «🟦 sababli» deb belgilanadi va ustozingizga xabar boradi.`, kb);
}
async function excuseDay(e: Ed, ymd: string) {
  const k = `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6)}`;
  const { data: me } = await sb.rpc('_tg_me', { p_chat: e.chat }); if (!me) return;
  if (!nextLessons(me.sched).includes(k)) return show(e, "Bu sana uchun belgilab bo'lmaydi. /sababli bilan qayta boshlang.", []);
  await state('st:' + e.chat, 'excuse', { day: k }, 15);
  await show(e, `🤒 ${dLabel(k)} darsi.\n\nSababini qisqa yozib yuboring (masalan: «kasalman», «safardaman», «imtihonim bor»).\nBekor qilish: /bekor`, []);
}
async function excuseApply(gid: string, zsid: string, day: string, name: string, reason: string) {
  const p = `attendance/${gid}/${day}/rec/${zsid}`, cur = await fbGet(p);
  if (cur?.st === 'p' || cur?.st === 'l') return 'came';   // baribir kelgan bo'lsa — tegmaymiz
  await fbPatch({ [p]: { st: 'e', at: Date.now(), via: 'tg', n: name, by: null, note: ('🤒 ' + reason).slice(0, 200) } });
  return 'ok';
}
async function excuseSave(chat: number, day: string, reason: string) {
  const { data: me } = await sb.rpc('_tg_me', { p_chat: chat }); if (!me) return;
  await sb.from('excuses').upsert({ student_id: me.sid, zsid: me.zsid, gid: me.gid, group_code: me.code, day, reason: reason.slice(0, 300), chat, applied_at: null }, { onConflict: 'zsid,day' });
  let note = '';
  if (day === todayKey()) {
    const r = await excuseApply(me.gid, me.zsid, day, me.name, reason);
    await sb.from('excuses').update({ applied_at: new Date().toISOString() }).eq('zsid', me.zsid).eq('day', day);
    if (r === 'came') note = "\n(Bugun allaqachon «keldi» deb belgilangansiz — o'zgartirilmadi.)";
  }
  await sb.from('notify_queue').insert({ teacher_id: me.tid, text: `🤒 <b>Sababli</b> · ${h(me.name)}\n👥 ${h(me.gname)}\n📅 ${dLabel(day)}\n💬 ${h(reason.slice(0, 300))}\n\n<i>Davomatda «🟦 sababli» deb belgilanadi; ota-onaga «kelmadi» xabari bormaydi.</i>` });
  await sb.rpc('_kick_notify');
  await fbLog('att.excuse', { byName: me.name + ' (bot)', targetName: me.name, groupId: me.gid, note: day + ': ' + reason.slice(0, 120) });
  await tg('sendMessage', { chat_id: chat, text: `✅ Qabul qilindi. ${dLabel(day)} darsida «🟦 sababli» deb belgilanadi, ustozingizga xabar berildi. Sog'-salomat bo'ling! 🐶${note}` });
}
async function excuseTick() {
  const k = todayKey();
  const { data } = await sb.from('excuses').select('id, student_id, gid, zsid, day, reason').eq('day', k).is('applied_at', null);
  const N = await qNames(data || []); let n = 0;
  for (const x of (data || []) as any[]) {
    await excuseApply(x.gid, x.zsid, x.day, N[x.student_id]?.name || '', x.reason || '');
    await sb.from('excuses').update({ applied_at: new Date().toISOString() }).eq('id', x.id); n++;
  }
  return { applied: n };
}

// ---------- 🧾 /tolov — to'lov cheki → admin tasdiqlaydi → to'lov jadvali
const MNS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const mLabel = (m: string) => `${MNS[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const prevMonth = (m: string) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 2, 1)).toISOString().slice(0, 7);
const ST_PAY: Record<string, string> = { paid: "✅ to'langan", part: '🟡 qisman', free: '🆓 ozod', none: "❌ to'lanmagan" };
async function feeOf(gid: string, month: string, P?: any) {
  const pm = P ?? (await fbGet(`payments/${month}/${gid}`)) ?? {};
  if (pm._fee != null) return +pm._fee;
  const c = await fbGet('payCfg/groups/' + gid);
  return +(c?.fee ?? c ?? 0) || 0;
}
async function payStart(e: Ed) {
  const { data: me } = await sb.rpc('_tg_me', { p_chat: e.chat });
  if (!me) return show(e, "Avval botga ulaning: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring.", []);
  const cur = monthKey(), prev = prevMonth(cur), kb: unknown[][] = [], lines: string[] = [];
  for (const m of [prev, cur]) {
    const pm = (await fbGet(`payments/${m}/${me.gid}`)) || {}, fee = await feeOf(me.gid, m, pm), st = pm[me.zsid]?.st || 'none';
    if (!fee) continue;
    lines.push(`• ${mLabel(m)}: ${ST_PAY[st] || st} (${fee.toLocaleString('ru-RU')} so'm)`);
    if (st !== 'paid' && st !== 'free') kb.push([{ text: `🧾 ${mLabel(m)} uchun chek yuborish`, callback_data: 'lj:pm:' + m.replace('-', '') }]);
  }
  if (!lines.length) return show(e, "Guruhingiz uchun to'lov yuritilmaydi — savollar bo'lsa ustozga yozing.", []);
  if (!kb.length) return show(e, `💳 <b>To'lovlar</b> · ${h(me.gname)}\n\n${lines.join('\n')}\n\nHammasi to'langan, rahmat! 🎉`, []);
  kb.push([{ text: '❌ Bekor', callback_data: 'lj:x0' }]);
  await show(e, `💳 <b>To'lovlar</b> · ${h(me.gname)}\n\n${lines.join('\n')}\n\nQaysi oy uchun chek yuborasiz?`, kb);
}
async function payMonth(e: Ed, ym: string) {
  const m = ym.slice(0, 4) + '-' + ym.slice(4);
  if (![monthKey(), prevMonth(monthKey())].includes(m)) return;
  await state('st:' + e.chat, 'pay', { month: m }, 30);
  await show(e, `🧾 ${mLabel(m)} uchun to'lov <b>chekini</b> rasm (skrinshot) yoki PDF qilib yuboring.\nIzohga summani yozsangiz bo'ladi.\n\nBekor qilish: /bekor`, []);
}
function rcCaption(r: any, tail = '') {
  return `🧾 <b>To'lov cheki</b> #${r.id}\n${r.cap}${tail}`;
}
async function payReceipt(chat: number, msgId: number, month: string, note: string) {
  const { data: me } = await sb.rpc('_tg_me', { p_chat: chat }); if (!me) return;
  const pm = (await fbGet(`payments/${month}/${me.gid}`)) || {}, fee = await feeOf(me.gid, month, pm), st = pm[me.zsid]?.st || 'none';
  const cap = `👤 <b>${h(me.name)}</b>\n👥 ${h(me.gname)}\n📅 ${mLabel(month)}\n💰 Oylik: ${fee.toLocaleString('ru-RU')} so'm · hozir: ${ST_PAY[st] || st}${note ? `\n💬 ${h(note.slice(0, 300))}` : ''}`;
  const { data: row, error } = await sb.from('pay_receipts').insert({ student_id: me.sid, zsid: me.zsid, gid: me.gid, group_code: me.code, month, student_chat: chat, student_msg: msgId, cap }).select('id, cap').single();
  if (error || !row) return tg('sendMessage', { chat_id: chat, text: "Chekni qabul qilib bo'lmadi — keyinroq urinib ko'ring." });
  const { data: admins } = await sb.rpc('_tg_admin_chats');
  const kb = { inline_keyboard: [[{ text: '✅ Tasdiqlash', callback_data: `lj:pr:${row.id}:ok` }, { text: '❌ Rad etish', callback_data: `lj:pr:${row.id}:no` }]] };
  const msgs: any[] = [];
  for (const a of (admins || []) as any[]) {
    const ac = typeof a === 'object' ? Object.values(a)[0] : a;
    const r = await tg('copyMessage', { chat_id: ac, from_chat_id: chat, message_id: msgId, parse_mode: 'HTML', caption: rcCaption(row), reply_markup: kb });
    if (r.ok) msgs.push({ c: ac, m: r.result.message_id });
  }
  if (!msgs.length) { await sb.from('pay_receipts').delete().eq('id', row.id); return tg('sendMessage', { chat_id: chat, text: "Admin hali botga ulanmagan — chekni ustozingizga ko'rsating 🙏" }); }
  await sb.from('pay_receipts').update({ admin_msgs: msgs }).eq('id', row.id);
  await tg('sendMessage', { chat_id: chat, reply_to_message_id: msgId, text: `✅ Chek adminga yuborildi (${mLabel(month)}). Tasdiqlangach shu yerga xabar keladi.` });
}
async function payDecide(chat: number, cbId: string, id: number, ok: boolean) {
  const { data: t } = await sb.rpc('_tg_teacher', { p_chat: chat });
  if (!t?.admin) return tg('answerCallbackQuery', { callback_query_id: cbId, text: "Faqat admin tasdiqlaydi", show_alert: true });
  const { data: r } = await sb.from('pay_receipts').update({ status: ok ? 'paid' : 'rejected', decided_by: t.id, decided_at: new Date().toISOString() }).eq('id', id).eq('status', 'new').select('*').maybeSingle();
  if (!r) return tg('answerCallbackQuery', { callback_query_id: cbId, text: 'Bu chek allaqachon ko\'rib chiqilgan', show_alert: true });
  let tail = '';
  if (ok) {
    const pm = (await fbGet(`payments/${r.month}/${r.gid}`)) || {}, fee = await feeOf(r.gid, r.month, pm);
    const { data: tt } = await sb.from('teachers').select('fb_uid').eq('id', t.id).maybeSingle();
    const { data: s } = await sb.from('students').select('name').eq('id', r.student_id).maybeSingle();
    const up: Record<string, unknown> = { [`payments/${r.month}/${r.gid}/${r.zsid}`]: { st: 'paid', amt: fee, date: todayKey(), note: `Telegram chek #${r.id}`, n: s?.name || '', by: tt?.fb_uid || null, byName: t.name, at: Date.now() } };
    if (pm._fee == null && fee) up[`payments/${r.month}/${r.gid}/_fee`] = fee;
    await fbPatch(up);
    await fbLog('pay.receipt', { byName: t.name, targetName: s?.name || '', groupId: r.gid, note: `${r.month} · chek #${r.id} · ${fee}` });
    tail = `\n\n✅ <b>Tasdiqlandi</b> — ${h(t.name)}`;
    await tg('sendMessage', { chat_id: r.student_chat, reply_parameters: { message_id: r.student_msg, allow_sending_without_reply: true }, text: `✅ To'lovingiz tasdiqlandi (${mLabel(r.month)}). Rahmat! 🐶` });
  } else {
    tail = `\n\n❌ <b>Rad etildi</b> — ${h(t.name)}`;
    await tg('sendMessage', { chat_id: r.student_chat, reply_parameters: { message_id: r.student_msg, allow_sending_without_reply: true }, text: `❌ Chek tasdiqlanmadi (${mLabel(r.month)}). Iltimos, admin yoki ustozingiz bilan bog'laning.` });
  }
  await tg('answerCallbackQuery', { callback_query_id: cbId, text: ok ? '✅ Tasdiqlandi' : '❌ Rad etildi' });
  for (const a of (r.admin_msgs || []) as any[]) await tg('editMessageCaption', { chat_id: a.c, message_id: a.m, parse_mode: 'HTML', caption: rcCaption(r, tail), reply_markup: { inline_keyboard: [] } });
}

// ---------- 🏆 haftaning yulduzlari (shanba)
const SITE = 'https://darsliklar.github.io/laoshi-zhuli';
async function weekStars(dry = false) {
  const preview: unknown[] = [];
  const end = todayKey(), start = new Date(new Date(end + 'T00:00:00Z').getTime() - 6 * 864e5).toISOString().slice(0, 10);
  const { data: gs } = await sb.from('groups').select('code, name, zhuli_gid').not('zhuli_gid', 'is', null).is('frozen_at', null);
  const { data: gcs } = await sb.from('group_chats').select('group_code, chat_id').not('chat_id', 'is', null);
  const GC = Object.fromEntries((gcs || []).map((x: any) => [x.group_code, x.chat_id]));
  let posted = 0;
  for (const g of (gs || []) as any[]) {
    const gchat = GC[g.code]; if (!gchat) continue;
    const { data: done } = await sb.from('week_stars').select('id').eq('group_code', g.code).eq('week_end', end).limit(1);
    if (done?.length) continue;
    const list = await students(g.zhuli_gid); if (list.length < 2) continue;
    const att = (await fetch(`${FB}/attendance/${g.zhuli_gid}.json?orderBy=%22$key%22&startAt=%22${start}%22&endAt=%22${end}%22&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
    if (!Object.keys(att).length) continue;   // bu hafta dars bo'lmagan
    const tests = (await fetch(`${FB}/tests.json?orderBy=%22groupId%22&equalTo=${encodeURIComponent(JSON.stringify(g.zhuli_gid))}&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
    const sc: Record<string, { a: number; t: number }> = {};
    for (const [sid] of list) sc[sid] = { a: 0, t: 0 };
    for (const les of Object.values(att as Record<string, any>)) for (const [sid, r] of Object.entries(les?.rec || {})) if (sc[sid]) sc[sid].a += (r as any)?.st === 'p' ? 10 : (r as any)?.st === 'l' ? 7 : 0;
    for (const tid of Object.keys(tests)) {
      const R = (await fbGet('results/' + tid)) || {}, best: Record<string, number> = {};
      for (const [k, v] of Object.entries(R as Record<string, any>)) {
        const sid = Object.keys(sc).find((s) => k.startsWith(s)); if (!sid) continue;
        const t = new Date(v?.submittedAt || v?.gradedAt || 0).toISOString().slice(0, 10); if (t < start || t > end) continue;
        const q = pct(v); if (q != null && q > (best[sid] ?? -1)) best[sid] = q;
      }
      for (const [sid, q] of Object.entries(best)) sc[sid].t += Math.round(q / 10);
    }
    const name = Object.fromEntries(list.map(([sid, s]) => [sid, s.name]));
    const top = Object.entries(sc).map(([sid, v]) => ({ sid, s: v.a + v.t, ...v })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || b.t - a.t).slice(0, 3);
    if (!top.length) continue;
    if (dry) { preview.push({ g: g.name, top: top.map((x) => `${name[x.sid]}: ${x.s} (${x.a}+${x.t})`) }); continue; }
    const { data: stu } = await sb.from('students').select('id, zhuli_sid').eq('group_code', g.code).in('zhuli_sid', top.map((x) => x.sid));
    const sidMap = Object.fromEntries((stu || []).map((s: any) => [s.zhuli_sid, s.id]));
    const rows = top.map((x, i) => ({ group_code: g.code, gname: g.name, week_end: end, rank: i + 1, student_id: sidMap[x.sid] || null, name: name[x.sid], score: x.s }));
    const { data: ins } = await sb.from('week_stars').insert(rows).select('id, rank, name, student_id');
    const M = ['🥇', '🥈', '🥉'];
    const tx = `🏆 <b>Haftaning yulduzlari</b> · ${h(g.name)}\n${dLabel(start).slice(0, 5)} – ${dLabel(end).slice(0, 5)}\n\n` +
      top.map((x, i) => `${M[i]} <b>${h(name[x.sid])}</b> — ${x.s} ball`).join('\n') +
      `\n\n<i>Ball: darsga kelish +10 (kechikish +7), har bir test natijasi foizining o'ndan biri.</i>\nTabriklaymiz! Keyingi hafta siz ham bo'lishingiz mumkin 💪🐶`;
    const kb = (ins || []).sort((a: any, b: any) => a.rank - b.rank).map((r: any) => [{ text: `${M[r.rank - 1]} ${String(r.name).slice(0, 40)} — sertifikat`, url: `${SITE}/sertifikat/yulduz.html?id=${r.id}` }]);
    const r = await tg('sendMessage', { chat_id: gchat, text: tx, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
    if (r.ok) posted++;
    for (const w of (ins || []) as any[]) {   // g'olibga shaxsan
      if (!w.student_id) continue;
      const { data: st } = await sb.from('student_tg').select('chat_id').eq('student_id', w.student_id).not('chat_id', 'is', null).maybeSingle();
      if (st?.chat_id) await sb.from('notify_queue').insert({ chat_id: st.chat_id, text: `${M[w.rank - 1]} <b>Tabriklaymiz, ${h(w.name)}!</b>\nSiz «${h(g.name)}» guruhida haftaning ${w.rank}-yulduzisiz! 🌟\n\nSertifikatingizni oching, PDF qilib saqlang yoki chop eting:`, btn_text: '🏅 Sertifikat', btn_url: `${SITE}/sertifikat/yulduz.html?id=${w.id}` });
    }
  }
  if (!dry) await sb.rpc('_kick_notify');
  return dry ? { preview } : { posted };
}

// ---------- 🔔 /eslatma
async function remindMenu(e: Ed, note = '') {
  const { data: s } = await sb.from('student_tg').select('student_id, remind, remind_at').eq('chat_id', e.chat).maybeSingle();
  if (!s) return show(e, "Avval botga ulaning: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring.", []);
  const cur = s.remind === false ? '🔕 o\'chiq' : `${s.remind_at ?? 19}:00`;
  const hrs = [15, 16, 17, 18, 19, 20, 21, 22];
  const kb: unknown[][] = [hrs.slice(0, 4), hrs.slice(4)].map((r) => r.map((x) => ({ text: (s.remind !== false && (s.remind_at ?? 19) === x ? '✅ ' : '') + x + ':00', callback_data: 'lj:e:' + x })));
  kb.push([{ text: s.remind === false ? '🔔 Yoqish' : '🔕 O\'chirish', callback_data: s.remind === false ? 'lj:e:on' : 'lj:e:off' }]);
  await show(e, (note ? note + '\n\n' : '') + `🔔 <b>Kunlik mashq eslatmasi</b>\nHozir: <b>${cur}</b>\n\nAgar o'sha kuni HSK Xotira'da mashq qilmagan bo'lsangiz, tanlagan vaqtingizda Doggy eslatadi 🐶`, kb);
}
async function remindSet(e: Ed, v: string) {
  const up = v === 'off' ? { remind: false } : v === 'on' ? { remind: true } : { remind: true, remind_at: Math.min(22, Math.max(15, +v)), remind_day: null };
  await sb.from('student_tg').update(up).eq('chat_id', e.chat);
  await remindMenu(e, '✅ Saqlandi');
}

// ---------- 👨‍👩‍👧 /ota
async function ota(chat: number) {
  const { data: P } = await sb.rpc('_tg_parent_token', { p_chat: chat });
  if (!P) return tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "Avval botga ulaning: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring." });
  const { data: bu } = await sb.from('app_secrets').select('v').eq('k', 'bot_username').maybeSingle();
  const link = `https://t.me/${bu?.v || 'rest_osbot'}?start=p_${P.token}`;
  const share = 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(`${P.name} — HSK Xotira: farzandingizning davomati va natijalari Telegram'da`);
  await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', disable_web_page_preview: true,
    text: `👨‍👩‍👧 <b>Ota-onangizni ulang</b>${P.n ? ` (hozir ${P.n} ta ulangan)` : ''}\n\nUlarga keladi:\n• har yakshanba — haftalik mashq hisoboti\n• har oy — davomat, testlar va to'lov holati\n• ketma-ket 2 dars kelmasangiz — o'sha kuni xabar\n\nHavola (faqat ota-onangizga yuboring):\n${link}`,
    reply_markup: { inline_keyboard: [[{ text: '📤 Ota-onamga yuborish', url: share }]] } });
}

// ---------- 🗳 /sorov (guruhda, adminlar)
async function sorov(m: any, rest: string) {
  const chat = m.chat.id;
  await tg('deleteMessage', { chat_id: chat, message_id: m.message_id });
  const adm = m.sender_chat?.id === chat || (m.from && ['creator', 'administrator'].includes((await tg('getChatMember', { chat_id: chat, user_id: m.from.id })).result?.status));
  if (!adm) return;
  const parts = rest.split('|').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) {
    if (m.from) await tg('sendMessage', { chat_id: m.from.id, parse_mode: 'HTML', text: "🗳 So'rovnoma: guruhda shunday yozing:\n<code>/sorov Shanba darsini 17:00 ga ko'chiramizmi? | Ha | Yo'q</code>\nVariantlarsiz yozsangiz: Ha / Yo'q / Bilmayman. 24 soatdan keyin yopiladi, natija sizga keladi." });
    return;
  }
  const question = parts[0].slice(0, 300);
  let opts = parts.slice(1).map((x) => x.slice(0, 100)).slice(0, 10);
  if (opts.length < 2) opts = ['✅ Ha', "❌ Yo'q", '🤔 Bilmayman'];
  const r = await tg('sendPoll', { chat_id: chat, question, options: opts.map((t) => ({ text: t })), is_anonymous: false });
  if (!r.ok) { if (m.from) await tg('sendMessage', { chat_id: m.from.id, text: "So'rovnoma yaratib bo'lmadi: " + (r.description || '') }); return; }
  await sb.from('tg_polls').insert({ chat_id: chat, message_id: r.result.message_id, from_id: m.from?.id ?? null, question, close_at: new Date(Date.now() + 24 * 3600e3).toISOString() });
}
async function closePolls() {
  const { data: P } = await sb.from('tg_polls').select('*').is('closed_at', null).lte('close_at', new Date().toISOString()).limit(20);
  let n = 0;
  for (const p of P ?? []) {
    const r = await tg('stopPoll', { chat_id: p.chat_id, message_id: p.message_id });
    await sb.from('tg_polls').update({ closed_at: new Date().toISOString() }).eq('id', p.id);
    if (!r.ok) continue;
    const tot = r.result.total_voter_count || 0;
    const lines = (r.result.options || []).map((o: any) => `• ${h(o.text)} — <b>${o.voter_count}</b>${tot ? ` (${Math.round(100 * o.voter_count / tot)}%)` : ''}`).join('\n');
    const tx = `🗳 <b>So'rovnoma yopildi</b>\n«${h(p.question)}»\n\n${lines}\n\n👥 Jami ovoz: ${tot}`;
    const d = p.from_id ? await tg('sendMessage', { chat_id: p.from_id, text: tx, parse_mode: 'HTML' }) : { ok: false };
    if (!d.ok) await tg('sendMessage', { chat_id: p.chat_id, text: tx, parse_mode: 'HTML', reply_parameters: { message_id: p.message_id, allow_sending_without_reply: true } });
    n++;
  }
  return { closed: n };
}

// ---------- 👨‍👩‍👧 oylik hisobot ota-onalarga
async function parentsMonth() {
  const now = todayKey(), cur = now.slice(0, 7);
  const pd = new Date(Date.UTC(+cur.slice(0, 4), +cur.slice(5, 7) - 2, 1)), prev = pd.toISOString().slice(0, 7);
  const MN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const { data: L } = await sb.rpc('_tg_parent_list');
  const cache: Record<string, any> = {};
  const P: Record<string, any> = { [prev]: await fbGet('payments/' + prev), [cur]: await fbGet('payments/' + cur) };
  let n = 0;
  for (const x of (L || []) as any[]) {
    if (!cache[x.gid]) {
      const att = (await fetch(`${FB}/attendance/${x.gid}.json?orderBy=%22$key%22&startAt=%22${prev}%22&endAt=%22${prev}\uf8ff%22&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
      const tests = (await fetch(`${FB}/tests.json?orderBy=%22groupId%22&equalTo=${encodeURIComponent(JSON.stringify(x.gid))}&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
      const res: Record<string, any> = {};
      for (const tid of Object.keys(tests)) res[tid] = (await fbGet('results/' + tid)) || {};
      cache[x.gid] = { att, res };
    }
    const { att, res } = cache[x.gid];
    let p = 0, a = 0, all = 0;
    for (const les of Object.values(att as Record<string, any>)) { const st = les?.rec?.[x.zsid]?.st; if (!st) continue; all++; if (st === 'p' || st === 'l') p++; else if (st === 'a') a++; }
    const ps: number[] = [];
    for (const R of Object.values(res as Record<string, any>)) {
      let best: number | null = null;
      for (const [k, v] of Object.entries(R as Record<string, any>)) { if (!k.startsWith(x.zsid)) continue; const t = new Date(v?.submittedAt || v?.gradedAt || 0).toISOString().slice(0, 7); if (t !== prev) continue; const q = pct(v); if (q != null && (best == null || q > best)) best = q; }
      if (best != null) ps.push(best);
    }
    const pst = (m: string) => { const r = P[m]?.[x.gid]?.[x.zsid]; const st = r?.st; return st === 'paid' ? "✅ to'langan" : st === 'free' ? '🆓 ozod' : st === 'part' ? '🟡 qisman' : (P[m]?.[x.gid]?._fee ? "❌ to'lanmagan" : '—'); };
    const tx = `👨‍👩‍👧 <b>${h(x.name)}</b> · ${MN[pd.getUTCMonth()]} oyi hisoboti\n👥 ${h(x.gname)}\n\n` +
      `📋 Davomat: ${all ? `<b>${Math.round(100 * p / all)}%</b> (${p}/${all} dars${a ? `, ${a} ta kelmagan` : ''})` : "ma'lumot yo'q"}\n` +
      `📝 Testlar: ${ps.length ? `${ps.length} ta, o'rtacha <b>${Math.round(ps.reduce((s, v) => s + v, 0) / ps.length)}%</b>` : 'bu oy test yechilmagan'}\n` +
      `💳 To'lov: ${MN[pd.getUTCMonth()]} — ${pst(prev)} · ${MN[+cur.slice(5, 7) - 1]} — ${pst(cur)}\n\nSavollar bo'lsa — ustozga yozing. Rahmat! 🐶`;
    await sb.from('notify_queue').insert({ chat_id: x.chat, text: tx });
    n++;
  }
  if (n) await sb.rpc('_kick_notify');
  return { sent: n };
}

// ---------- 🔐 admin kunlik jurnali
const JL: Record<string, string> = { 'group.newCode': '🔑 Kod yangilandi', 'group.studentRename': '✏️ Ism o\'zgardi', 'group.studentRemove': '🗑 O\'quvchi o\'chirildi', 'group.studentMove': '↔️ O\'quvchi ko\'chirildi',
  'group.studentMerge': '🔗 Birlashtirildi', 'group.studentFreeze': '🧊 Muzlatildi / chiqarildi', 'group.studentUnfreeze': '♻️ Muzdan chiqarildi', 'group.delete': '🗑 Guruh o\'chirildi', 'group.levelUp': '⬆️ Daraja oshirildi',
  'test.delete': '🗑 Test o\'chirildi', 'test.unlock': '🔓 Test qulfi ochildi', 'test.sessionDelete': '🗑 Urinish o\'chirildi', 'test.retake': '🔁 Qayta topshirish',
  'pay.set': '💰 To\'lov o\'zgardi', 'pay.clear': '💰 To\'lov tozalandi', 'pay.fee': '💰 Oylik narx', 'pay.stop': '⏸ To\'lov to\'xtatildi',
  'teacher.create': '👩‍🏫 Laoshi qo\'shildi', 'teacher.delete': '👩‍🏫 Laoshi o\'chirildi', 'teacher.role': '👩‍🏫 Rol o\'zgardi', 'auth.password': '🔐 Parol o\'zgardi',
  'backup.restore': '♻️ Zaxiradan tiklandi', 'backup.download': '⬇️ Zaxira yuklandi', 'trash.purge': '🗑 Savat tozalandi', 'trash.restore': '♻️ Savatdan tiklandi' };
async function journal() {
  const since = Date.now() - 24 * 3600e3;
  const L = (await fetch(`${FB}/logs.json?orderBy=%22at%22&startAt=${since}&access_token=${await fbToken()}`).then((r) => r.json()).catch(() => ({}))) || {};
  const G = ((await fbGet('groups')) || {}) as Record<string, any>;
  const rows = Object.values(L as Record<string, any>).filter((x) => x && JL[x.action]).sort((a, b) => a.at - b.at);
  if (!rows.length) return { rows: 0 };
  const by: Record<string, string[]> = {};
  for (const x of rows) {
    const t = new Date(x.at + 5 * 3600e3).toISOString().slice(11, 16);
    (by[x.action] ??= []).push(`${t} · ${h(x.byName || '?')}${x.targetName ? ' → ' + h(String(x.targetName).slice(0, 40)) : ''}${x.groupId && G[x.groupId] ? ' (' + h(String(G[x.groupId].name).slice(0, 30)) + ')' : ''}${x.note && !String(x.note).includes('@') ? ' · ' + h(String(x.note).slice(0, 40)) : ''}`);
  }
  let tx = `🔐 <b>Kunlik jurnal</b> · oxirgi 24 soat · ${rows.length} ta muhim amal\n`;
  for (const [a, l] of Object.entries(by)) tx += `\n<b>${JL[a]}</b> (${l.length})\n` + l.slice(0, 12).map((s) => '  ' + s).join('\n') + (l.length > 12 ? `\n  … yana ${l.length - 12}` : '') + '\n';
  const { data: admins } = await sb.from('teachers').select('id').eq('role', 'admin');
  for (const a of admins ?? []) await sb.from('notify_queue').insert({ teacher_id: a.id, text: tx.slice(0, 4000), btn_text: '📜 Audit jurnali', btn_url: 'https://darsliklar.github.io/laoshi-zhuli/hisobot/' });
  await sb.rpc('_kick_notify');
  return { rows: rows.length };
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

// ---------- /qollanma — laoshi qo'llanmalari (PDF, laoshi tilida; /qollanma uz | /qollanma zh)
async function guide(chat: number, lang: string) {
  const { data: t } = await sb.rpc('_tg_teacher', { p_chat: chat });
  const zh = lang === 'zh', G = SITE + '/qollanma/';
  if (!t) return tg('sendMessage', { chat_id: chat, text: zh ? '📘 使用指南仅供已绑定机器人的教师使用。请先在工作台 → 📲 Telegram 绑定。' : "📘 Qo'llanmalar laoshilar uchun. Avval Kabinet → 📲 Telegram orqali botga ulaning.", reply_markup: { inline_keyboard: [[{ text: zh ? '📘 打开指南页面' : "📘 Qo'llanmalar sahifasi", url: G }]] } });
  const F = zh ? [['kabinet-zh.pdf', '🖥 <b>工作台 · 教师指南</b>'], ['telegram-zh.pdf', '🤖 <b>Telegram 机器人与 Zhuli 小程序 · 教师指南</b>']]
    : [['kabinet-uz.pdf', "🖥 <b>Kabinet · laoshi qo'llanmasi</b>"], ['telegram-uz.pdf', "🤖 <b>Telegram bot va Zhuli mini ilovasi · qo'llanma</b>"]];
  let ok = 0;
  for (const [f, cap] of F) { const r = await tg('sendDocument', { chat_id: chat, document: G + f, caption: cap, parse_mode: 'HTML' }); if (r?.ok) ok++; }
  return tg('sendMessage', { chat_id: chat, text: ok ? (zh ? '📘 以上是教师指南（PDF）。' : "📘 Yuqorida laoshi qo'llanmalari (PDF).") : (zh ? '⚠ PDF 暂时无法发送，请打开页面查看。' : "⚠ PDF yuborilmadi — sahifadan oching."),
    reply_markup: { inline_keyboard: [[{ text: zh ? '🇺🇿 O‘zbekcha' : '🇨🇳 中文', callback_data: 'guide:' + (zh ? 'uz' : 'zh') }, { text: zh ? '🌐 指南页面' : '🌐 Sahifa', url: G }]] } });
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
  if (!t.groups.length) return show(e, '👩‍🏫 ' + h(t.name) + "\n\nSizga biriktirilgan guruh yo'q.", [[miniButton("teacher")]]);
  const kb = t.groups.map((g: any) => [{ text: '👥 ' + String(g.name).slice(0, 60), callback_data: 'lj:g:' + g.code }]);
  kb.unshift([miniButton('teacher')]);
  const qn = (await openQs(e.chat)).length;
  if (qn) kb.unshift([{ text: `📬 Javobsiz savollar (${qn})`, callback_data: 'lj:q' }]);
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

const validKey=(v:unknown)=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(v);
const stampDate=(at:number)=>new Date(at).toLocaleString('en-GB',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const linkBoard='https://darsliklar.github.io/laoshi-zhuli/panel/#board';
const nk=(text:string,d:string)=>({text,callback_data:'lj:z:'+d});
const ackLabel=(x:any)=>x.approved?'🏅 Tasdiqlangan':x.state==='done'?'✅ Bajarildi':x.state==='ack'?'👁 Tanishildi':'🔴 Yangi';
async function staffOf(chat:number){
 if(!(chat>0))return;
 const {data:t}=await sb.rpc('_tg_teacher',{p_chat:chat});
 if(!t?.id)return;
 const {data:p}=await sb.from('teachers').select('fb_uid').eq('id',t.id).maybeSingle();
 if(!validKey(p?.fb_uid))return;
 const profile=await fbGet('teachers/'+p.fb_uid);
 if(profile?.role&&profile.active!==false)return {uid:p.fb_uid,admin:profile.role==='admin',name:profile.name};
}
async function destOf(uid:string){
 const {data:a}=await sb.from('teachers').select('id').eq('fb_uid',uid).maybeSingle();
 if(!a)return 0;
 const {data:l}=await sb.from('tg_links').select('chat_id').eq('teacher_id',a.id).maybeSingle();
 return Number(l?.chat_id)||0;
}
async function renderNotice(id:string,x:any){
 const author=await fbGet('teachers/'+x.by);
 const lines=['📢 '+(x.important?'🔴 Muhim · ':'')+'Ichki e’lon', '👤 '+(author?.name||'Rahbariyat')+' · '+stampDate(x.at||Date.now()),'⏳ Muddat · '+String(x.due||'—').split('-').reverse().join('.'),'',x.text,'',ackLabel(x)+(x.stateAt?' · '+stampDate(x.stateAt):'')];
 if(x.reply)lines.push('💬 Sizning javobingiz · '+x.reply);
 const btn:any[][]=[];
 if(x.state!=='done')btn.push([...(x.state?[]:[nk('👁 Tanishdim','ack:'+id)]),nk('✅ Bajardim','done:'+id)]);
 btn.push([nk('💬 Javob yozish','reply:'+id),{text:'📎 Batafsil',url:linkBoard}]);
 if(x.url&&/^https:\/\//i.test(x.url))btn.push([{text:'📄 Biriktirma',url:x.url}]);
 btn.push([nk('📢 E’lonlar markazi','menu')]);
 return {text:lines.join('\n'),disable_web_page_preview:true,reply_markup:{inline_keyboard:btn}};
}
async function rememberCard(uid:string,id:string,chat:number,mid:number,delivery=false){
 if(!mid)return;
 const patch:any={['noticeCards/'+uid+'/'+id+'/'+mid]:chat};
 if(delivery){
  const x=await fbGet('inbox/'+uid+'/'+id);
  if(x?.by&&await fbGet('outbox/'+x.by+'/'+id+'/to/'+uid)!=null)patch['outbox/'+x.by+'/'+id+'/progress/'+uid+'/delivered']=Date.now();
 }
 await fbPatch(patch);
}
async function refreshCards(uid:string,id:string,x:any,except=0){
 const cards=await fbGet('noticeCards/'+uid+'/'+id);
 if(!cards||cards.error)return;
 const dest=await destOf(uid);
 const payload=x&&!x.removed?await renderNotice(id,x):null;
 await Promise.all(Object.entries(cards).filter(([mid,c])=>Number(mid)!==except&&Number(c)===dest&&dest>0).map(async([mid])=>{
  const params={chat_id:dest,message_id:Number(mid)};
  if(payload)return tg('editMessageText',{...params,...payload});
  const r=await tg('deleteMessage',params);
  if(!r.ok)await tg('editMessageText',{...params,text:'🗑 E’lon qaytarib olindi.',reply_markup:{inline_keyboard:[]}});
  await fbPatch({['noticeCards/'+uid+'/'+id+'/'+mid]:null});
 }));
}
async function noticeReceipt(uid:string,id:string,op:string,value='',except=0){
 const path='inbox/'+uid+'/'+id,x=await fbGet(path);
 if(!validKey(x?.by)||x.removed)return null;
 const base='outbox/'+x.by+'/'+id,now=Date.now(),patch:any={};
 const hasSender=await fbGet(base+'/to/'+uid)!=null;
 if(op==='reply'){
  const reply=value.trim().slice(0,900);if(!reply||!hasSender)return null;
  patch[path+'/reply']=x.reply=reply;
  patch[base+'/progress/'+uid+'/reply']=reply;
  patch[base+'/progress/'+uid+'/replyAt']=now;
 }else if(['ack','done'].includes(op)&&x.state!=='done'&&x.state!==op){
  patch[path+'/state']=x.state=op;patch[path+'/stateAt']=x.stateAt=now;
  patch['receipts/'+x.by+'/'+id+'/'+uid]=op;
  if(hasSender)patch[base+'/progress/'+uid+'/'+op]=now;
 }
 if(Object.keys(patch).length){await fbPatch(patch);await refreshCards(uid,id,x,except).catch(()=>{});}
 return x;
}
async function noticePage(chat:number,d='menu',mid=0){
 const who=await staffOf(chat);
 const send=(text:string,buttons:any[][]=[])=>tg(mid?'editMessageText':'sendMessage',{chat_id:chat,...(mid?{message_id:mid}:{}),text,disable_web_page_preview:true,reply_markup:{inline_keyboard:buttons}});
 if(!who)return send('Laoshi hisobini ulang.');
 const uid=who.uid,[op,k,z]=d.split(':'),back=[[nk('← Markaz','menu')]];
 if(['ack','done','open','reply'].includes(op)&&validKey(k)){
  const x=op==='ack'||op==='done'?await noticeReceipt(uid,k,op,'',mid):await fbGet('inbox/'+uid+'/'+k);
  if(!x?.by||x.removed)return send('E’lon mavjud emas.',back);
  if(op==='reply'){
   await state('st:'+chat,'noticeReply',{id:k,uid},15);
   return tg('sendMessage',{chat_id:chat,text:'💬 Javobingizni yozing (900 belgigacha). Xitoycha matn uchun /matn dan keyin yozing. Bekor qilish uchun /bekor_elon'});
  }
  const payload=await renderNotice(k,x);
  const r=await tg(mid?'editMessageText':'sendMessage',{chat_id:chat,...(mid?{message_id:mid}:{}),...payload});
  if(r.ok)await rememberCard(uid,k,chat,mid||r.result?.message_id,op==='open');
  return r;
 }
 if(op==='find'){await state('st:'+chat,'noticeSearch',{uid},10);return tg('sendMessage',{chat_id:chat,text:'🔍 Qidiruv so‘zini yuboring. Xitoycha matn uchun /matn dan keyin yozing. Bekor qilish uchun /bekor_elon'});}
 const recent=async(p:string)=>{
  const r=await fetch(FB+'/'+p+'.json?orderBy=%22%24key%22&limitToLast=100&access_token='+await fbToken());
  if(!r.ok)throw Error('notice list');
  return Object.entries<any>(await r.json()||{}).map(([id,v])=>({...v,id})).filter(x=>!x.removed).sort((a,b)=>b.at-a.at);
 };
 const personal=await recent('inbox/'+uid);
 const active=personal.filter(x=>x.state!=='done'),done=personal.filter(x=>x.state==='done');
 if(op==='menu'){
  const rows:any[][]=[[nk('📥 Shaxsiy · '+active.length,'mine:0'),nk('🏫 Institut','general:0')]];
  rows.unshift([miniButton('teacher')]);
  if(who.admin)rows.push([nk('👥 Guruhlar','groups:0'),nk('📚 Dars xulosalari','lessons:0')]);
  rows.push([nk('📦 Bajarilgan · '+done.length,'archive:0'),nk('🔍 Qidirish','find')]);
  for(const x of active.slice(0,3))rows.push([nk((x.state?'👁 ':'🔴 ')+String(x.text).slice(0,38),'open:'+x.id)]);
  return send('📢 E’lonlar markazi\n\n🔴 Tanishilmagan · '+active.filter(x=>!x.state).length+'\n👁 Tanishilgan · '+active.filter(x=>x.state==='ack').length+'\n✅ Bajarilgan · '+done.length,rows);
 }
 let list:any[]=[],title='';
 if(op==='mine'||op==='archive'||op==='search'){
  list=op==='archive'?done:op==='mine'?active:personal.filter(x=>String(x.text).toLowerCase().includes(d.slice(7).toLowerCase()));
  title=op==='archive'?'📦 Bajarilgan':op==='mine'?'📥 Shaxsiy':'🔍 Shaxsiy e’lonlar';
 }else if(op==='general'){list=await recent('announcements');title='🏫 Institut';}
 else if(who.admin&&(op==='groups'||op==='lessons')){
  list=(await noticeHistory()).filter(x=>isLesson(x.text)===(op==='lessons'));title=op==='groups'?'👥 Guruhlar':'📚 Dars xulosalari';
 }else return send('Bo‘lim mavjud emas.',back);
 const i=op==='search'?0:Math.max(0,Number(k)||0),x=list[i];
 if(!x)return send(title+' · Ma’lumot yo‘q.',back);
 if(op==='search')return send(title+' · '+list.length,list.slice(0,12).map(v=>[nk(String(v.text).slice(0,45),'open:'+v.id)]).concat(back));
 const body=[x.title,x.text].filter(Boolean).join('\n'),pages=body.match(/[\s\S]{1,1700}/gu)||[''];
 const page=Math.min(pages.length-1,Math.max(0,Number(z)||0));
 const rows:any[][]=[];
 if(op==='mine'||op==='archive')rows.push([nk('📎 Ochish','open:'+x.id)]);
 if(pages.length>1)rows.push([...(page?[nk('← Matn',op+':'+i+':'+(page-1))]:[]),...(page+1<pages.length?[nk('Davomi →',op+':'+i+':'+(page+1))]:[])]);
 if(op==='lessons')rows.push([{text:'🎮 HSK Xotira',url:'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/'}]);
 rows.push([...(i?[nk('‹ Oldingi',op+':'+(i-1))]:[]),...(i+1<list.length?[nk('Keyingi ›',op+':'+(i+1))]:[]),...back[0]]);
 return send(title+' · '+(i+1)+'/'+list.length+'\n'+(x.group||x.byName||'')+' · '+stampDate(x.at||Date.now())+'\n\n'+pages[page],rows);
}
function isLesson(text:string){return /bugungi dars|dars xulosasi|yangi so.zlar|今日课程|今日课堂|сегодняшний урок/i.test(text)}
// Only explicitly enabled notices get one reminder. The hourly job runs in Tashkent daytime.
async function noticeReminders(){
 const local=new Date(Date.now()+5*3600000),hour=local.getUTCHours();
 if(hour<9||hour>=18)return 0;
 const today=local.toISOString().slice(0,10),jobs=await fbGet('noticeJobs');
 if(!jobs||jobs.error)return 0;
 let sent=0;
 for(const [key,job] of Object.entries<any>(jobs)){
  if(sent>=30)break;
  const {uid,id,at}=job;
  if(!validKey(uid)||!validKey(id)||Date.now()-at<86400000)continue;
  const path='inbox/'+uid+'/'+id,x=await fbGet(path);
  if(x?.error)continue;
  const eligible=x?.autoReminder===true&&!x.state&&!x.removed&&x.due>=today&&x.at===at;
  if(eligible){
   const last=await fbGet('outbox/'+x.by+'/'+id+'/lastReminder');
   if(last&&Date.now()-last<86400000)continue;
  }
  const ref=FB+'/noticeJobs/'+key+'.json?access_token='+await fbToken();
  const prev=await fetch(ref,{headers:{'X-Firebase-ETag':'true'}});
  if(!prev.ok||!prev.headers.get('etag')||!(await prev.json()))continue;
  const claim=await fetch(ref,{method:'DELETE',headers:{'if-match':prev.headers.get('etag')!}});
  if(!claim.ok||!eligible)continue;
  const dest=await destOf(uid);
  if(dest>0){await queueNotice(uid,id,dest,true);sent++}
 }
 if(sent)await sb.rpc('_kick_notify');
 return sent;
}
async function queueNotice(uid:string,id:string,chat:number,remind=false){
 const {error}=await sb.from('notify_queue').insert({chat_id:chat,text:'📢 Ichki e’lon',kb:{zlNotice:{uid,id,remind}}});
 if(error)throw Error('queue');
}
async function deliverNotice(body:any){
 const {uid,id,remind}=body.card||{},chat=Number(body.chat);
 if(!validKey(uid)||!validKey(id)||!(chat>0))return json({ok:false},400);
 const x=await fbGet('inbox/'+uid+'/'+id);
 if(x?.error)throw Error('inbox');
 if(!x?.by||x.removed||(remind&&(x.state||x.due<new Date(Date.now()+18000000).toISOString().slice(0,10))))return json({ok:true,skipped:true});
 if((await staffOf(chat))?.uid!==uid)return json({ok:true,skipped:true});
 const card=await renderNotice(id,x);
 const r=await tg('sendMessage',{chat_id:chat,...card,text:(remind?'🔔 Eslatma\n':'')+card.text});
 if(r.ok)await rememberCard(uid,id,chat,r.result.message_id,true).catch(()=>{});
 return json({ok:!!r.ok,error_code:r.error_code});
}
async function noticeAction(author:string,body:any){
 const {id,op}=body;
 if(!author||!validKey(id))return json({ok:false},403);
 const staff=await fbGet('teachers/'+author);
 if(!staff?.role||staff.active===false)return json({ok:false},403);
 if(['ack','done','reply'].includes(op)){
  if(op==='reply'&&!String(body.text||'').trim())return json({ok:false},400);
  const result=await noticeReceipt(author,id,op,String(body.text||''));
  return json({ok:!!result},result?200:404);
 }
 if(staff.role!=='admin'){
  const [role,rule]=await Promise.all([fbGet('panelRoles/'+author),fbGet('panelAccess/'+author+'/postNotice')]);
  if(rule==='deny'||(rule!=='allow'&&!['moderator','director'].includes(role)))return json({ok:false},403);
 }
 const path='outbox/'+author+'/'+id,row=await fbGet(path);
 if(row?.by!==author||!row.to||!['edit','remove','restore','approve','remind'].includes(op))return json({ok:false},403);
 if(!!row.removed!==(op==='restore'))return json({ok:false},409);
 const ids=Object.keys(row.to).filter(validKey);
 const inbox=await Promise.all(ids.map(async u=>({u,x:await fbGet('inbox/'+u+'/'+id)})));
 const targets=inbox.filter(({x})=>x?.by===author);
 if(targets.length!==ids.length||!targets.length)return json({ok:false},409);
 const patch:any={},now=Date.now();
 if(op==='remind'){
  const unread=targets.filter(({x})=>!x.state);
  if(body.count!==unread.length||now-(row.lastReminder||0)<3600000)return json({ok:false},409);
  const guard=FB+'/'+path+'/lastReminder.json?access_token='+await fbToken();
  const prev=await fetch(guard,{headers:{'X-Firebase-ETag':'true'}});
  if(!prev.ok||!prev.headers.get('etag')||now-(await prev.json()||0)<3600000)return json({ok:false},409);
  const put=await fetch(guard,{method:'PUT',headers:{'if-match':prev.headers.get('etag')!},body:JSON.stringify(now)});
  if(!put.ok)return json({ok:false},409);
  let count=0;
  for(const {u} of unread){const chat=await destOf(u);if(chat>0){await queueNotice(u,id,chat,true);count++}}
  if(count)await sb.rpc('_kick_notify');
  return json({ok:true,count});
 }
 if(op==='approve'){
  const target=targets.find(t=>t.u===body.target&&t.x.state==='done');
  if(!target)return json({ok:false},409);
  patch[path+'/progress/'+target.u+'/approved']=now;
  patch['inbox/'+target.u+'/'+id+'/approved']=now;
  await fbPatch(patch);await refreshCards(target.u,id,{...target.x,approved:now});
  return json({ok:true});
 }
 const fields:any={};
 if(op==='edit'){
  const text=String(body.text||'').trim(),due=String(body.due||'');
  if(!text||text.length>900||!/^\d{4}-\d\d-\d\d$/.test(due)||isNaN(Date.parse(due)))return json({ok:false},400);
  Object.assign(fields,{text,due,editedAt:now});
 }else fields.removed=op==='remove'?now:null;
 for(const key of Object.keys(fields)){
  patch[path+'/'+key]=fields[key];
  for(const {u} of targets)patch['inbox/'+u+'/'+id+'/'+key]=fields[key];
 }
 patch[path+'/history/'+now]={op,at:now,text:row.text,due:row.due};
 await fbPatch(patch);
 await Promise.allSettled(targets.map(({u,x})=>refreshCards(u,id,{...x,...fields})));
 return json({ok:true});
}
async function handle(u: any) {
  const cq = u.callback_query;
  if (cq) {
    const chat = cq.message?.chat?.id, mid = cq.message?.message_id, d = String(cq.data || '');
    if (!/^lj:pr:/.test(d)) await tg('answerCallbackQuery', { callback_query_id: cq.id });
    if (!chat || cq.message.chat.type !== 'private') return;
    if (d === 'guide:uz' || d === 'guide:zh') return guide(chat, d.slice(6));
    if(d.startsWith('lj:z:')&&cq.from?.id===chat){
      const oldButton=cq.message?.reply_markup?.inline_keyboard?.flat()?.find((b:any)=>/^lj:z:(reply|ack|done):/.test(b.callback_data||''));
      const old=oldButton?.callback_data?.split(':')[3];
      if(validKey(old)&&d==='lj:z:menu'){
        const me=await staffOf(chat);
        if(me)await fbPatch({['noticeCards/'+me.uid+'/'+old+'/'+mid]:null});
      }
      return noticePage(chat,d.slice(5),mid);
    }
    const e: Ed = { chat, mid };
    let m: RegExpMatchArray | null;
    if (d === 'lj:m') return groupsMenu(e);
    if (d === 'lj:q') return qList(e);
    if ((m = d.match(/^lj:qr:(\d+)$/))) { const ok = await qResend(+m[1], chat, '🔁 '); return qList(e, ok ? "🔁 Savol qayta yuborildi — pastda, unga Reply qilib javob bering." : "Savol topilmadi yoki javob berilgan."); }
    if ((m = d.match(/^lj:qd:(\d+)$/))) { await sb.from('tg_questions').update({ answered_at: new Date().toISOString() }).eq('id', +m[1]).eq('teacher_chat', chat); return qList(e, '✔️ Javob berilgan deb belgilandi.'); }
    if (d === 'lj:x0') { await state('st:' + chat, null); return show(e, 'Bekor qilindi.', []); }
    if ((m = d.match(/^lj:x:(\d{8})$/))) return excuseDay(e, m[1]);
    if ((m = d.match(/^lj:pm:(\d{6})$/))) return payMonth(e, m[1]);
    if ((m = d.match(/^lj:pr:(\d+):(ok|no)$/))) return payDecide(chat, cq.id, +m[1], m[2] === 'ok');
    if ((m = d.match(/^lj:g:([A-Z0-9]{4,12})$/))) return groupView(e, m[1]);
    if ((m = d.match(/^lj:s:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/))) return studentView(e, m[1], m[2]);
    if ((m = d.match(/^lj:r:([A-Z0-9]{4,12}):([A-Za-z0-9_-]{3,40})$/)))
      return show(e, "🔄 Kod yangilansinmi?\n\nEski kod darhol ishlamay qoladi: o'quvchi Laoshi Zhuli va HSK Xotira'ga yangi kod bilan kiradi (natijalari saqlanadi).", [
        [{ text: '✅ Ha, yangilash', callback_data: `lj:R:${m[1]}:${m[2]}` }, { text: '❌ Yo\'q', callback_data: `lj:s:${m[1]}:${m[2]}` }]]);
    if ((m = d.match(/^lj:e:(1[5-9]|2[0-2]|on|off)$/))) return remindSet(e, m[1]);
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
  const m = u.message; if (!m) return;
  const txt = String(m.text || '').trim(), chat = m.chat.id;
  // laoshi savolga Reply qildi (matn, ovoz, rasm…)
  if (m.chat.type === 'private' && m.reply_to_message && (await answer(m))) return;
  const media = m.chat.type === 'private' && !m.text ? mediaKind(m) : '';
  if (media) {   // fayl/rasm/ovoz faqat savol holatida qabul qilinadi
    const st0 = await state('st:' + chat);
    if (st0 && st0.kind === 'ask') { await state('st:' + chat, null); return ask(chat, m.message_id, String(m.caption || '').trim(), media); }
    if (st0 && st0.kind === 'pay') {
      if (m.sticker || m.voice || m.audio || m.video_note) return tg('sendMessage', { chat_id: chat, text: "Chekni rasm (skrinshot) yoki PDF qilib yuboring. Bekor: /bekor" });
      await state('st:' + chat, null); return payReceipt(chat, m.message_id, st0.data.month, String(m.caption || '').trim());
    }
    return;
  }
  if (!m.text && !m.new_chat_members) return;
  if ((m.chat.type === 'group' || m.chat.type === 'supergroup') && m.new_chat_members) return welcome(m);
  if (m.chat.type === 'group' || m.chat.type === 'supergroup') {
    if (/^\/lianjie(?:@\w+)?$/.test(txt)) return lianjie(m);
    const sm = txt.match(/^\/sorov(?:@\w+)?(?:\s+([\s\S]+))?$/); if (sm) return sorov(m, sm[1] || '');
    return;
  }
  if (m.chat.type !== 'private') return;
  if(/^\/zhuli(?:@\w+)?$/.test(txt))return tg('sendMessage',{chat_id:chat,text:'Zhuli · 助理',reply_markup:{inline_keyboard:[[miniButton()]]}});
  { const gm=txt.match(/^\/(qollanma|guide|zhinan)(?:@\w+)?(?:\s+(uz|zh))?$/i); if(gm) return guide(chat, gm[2]||(String(m.from?.language_code||'').toLowerCase().startsWith('zh')?'zh':'uz')); }
  // V2: only resolve identities from existing private Telegram bindings.
  if (/^\/kundalik(?:@\w+)?$/.test(txt)) {
    const {data:s}=await sb.rpc('_tg_me',{p_chat:chat});
    if(!s?.gid || !s.zsid) return tg('sendMessage',{chat_id:chat,text:"Avval o‘quvchi hisobini ulang."});
    const path='diary/'+s.gid+'/'+s.zsid;
    const response=await fetch(FB+'/'+path+'.json?orderBy=%22%24key%22&limitToLast=3&access_token='+await fbToken());
    if(!response.ok) throw Error('diary read');
    const rows=Object.entries(await response.json()||{}).sort().reverse();
    const parts=await Promise.all(rows.map(async ([date,v]:[string,any])=>{
      const a=await fbGet('attendance/'+s.gid+'/'+date+'/rec/'+s.zsid);
      const status:Record<string,string>={p:'Keldi',l:'Kechikdi',a:'Kelmadi',e:'Sababli'};
      return '📖 '+date+' · '+(status[a?.st]||'—')+' · '+(v.grade||'—')+'\nVazifa: '+v.work+'\nIzoh: '+v.note;
    }));
    return tg('sendMessage',{chat_id:chat,text:parts.join('\n\n').slice(0,4000)||'Kundalik bo‘sh.',reply_markup:{inline_keyboard:[[miniButton('student')]]}});
  }
  if (/^\/(elonlar|tanishdim|bajardim)(?:@\w+)?(?: [\w-]+)?$/.test(txt)) {
    const [cmd,id]=txt.split(' ');
    if(cmd.startsWith('/elonlar')){
      const current=await state('st:'+chat);
      if(['noticeReply','noticeSearch'].includes(current?.kind))await state('st:'+chat,null);
    }
    return noticePage(chat,!id||cmd.startsWith('/elonlar')?'menu':(cmd.startsWith('/tanishdim')?'ack:':'done:')+id);
  }
  if (/^\/natija(?:@\w+)?$/.test(txt)) return natija(chat);
  if (/^\/eslatma(?:@\w+)?$/.test(txt)) return remindMenu({ chat });
  if (/^\/ota(?:@\w+)?$/.test(txt)) return ota(chat);
  if (/^\/sababli(?:@\w+)?$/.test(txt)) { await state('st:' + chat, null); return excuseStart({ chat }); }
  if (/^\/tolov(?:@\w+)?$/.test(txt)) { await state('st:' + chat, null); return payStart({ chat }); }
  { const qm = txt.match(/^\/savol(?:@\w+)?(?:\s+([\s\S]+))?$/);
    if (qm) { if (qm[1] && qm[1].trim().length >= 3) return ask(chat, m.message_id, qm[1].trim()); await state('st:' + chat, 'ask', {}, 15); return tg('sendMessage', { chat_id: chat, text: "❓ Savolingizni yuboring — matn, rasm, ovozli xabar, audio yoki fayl bo'lishi mumkin. Ustozingizga yetkazaman.\nBekor qilish: /bekor" }); } }
  { const jm = txt.match(/^\/join(?:@\w+)?(?:\s+([A-Za-z0-9 -]{4,14}))?$/); if (jm) return join(chat, (jm[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '')); }
  if (/^\/laoshi(?:@\w+)?$/.test(txt)) { await state('st:' + chat, null); return groupsMenu({ chat }); }
  if (/^\/lianjie(?:@\w+)?$/.test(txt)) return tg('sendMessage', { chat_id: chat, text: "Bu buyruq o'quvchilar Telegram guruhida ishlaydi." });
  const st = await state('st:' + chat);
  if(st&&['noticeReply','noticeSearch'].includes(st.kind)){
    await state('st:'+chat,null);
    const input=txt.replace(/^\/matn\s+/i,'').trim();
    if(!input||input.startsWith('/'))return tg('sendMessage',{chat_id:chat,text:'Bekor qilindi.'});
    const who=await staffOf(chat);
    if(who?.uid!==st.data.uid)return;
    if(st.kind==='noticeSearch')return noticePage(chat,'search:'+input);
    if(input.length>900)return tg('sendMessage',{chat_id:chat,text:'Javob 900 belgidan oshdi. Javob tugmasini qayta bosing.'});
    const result=await noticeReceipt(who.uid,st.data.id,'reply',input);
    return tg('sendMessage',{chat_id:chat,text:result?'✅ Javob saqlandi.':'E’lon mavjud emas.'});
  }
  if (st && st.kind === 'ask') {
    await state('st:' + chat, null);
    if (/^\/bekor/.test(txt)) return tg('sendMessage', { chat_id: chat, text: 'Bekor qilindi.' });
    if (txt.length < 3) return tg('sendMessage', { chat_id: chat, text: 'Savol juda qisqa. /savol bilan qayta urinib ko\'ring.' });
    return ask(chat, m.message_id, txt);
  }
  if (st && st.kind === 'excuse') {
    if (/^\/bekor/.test(txt)) { await state('st:' + chat, null); return tg('sendMessage', { chat_id: chat, text: 'Bekor qilindi.' }); }
    if (txt.startsWith('/') || txt.length < 2) return tg('sendMessage', { chat_id: chat, text: "Sababini qisqa yozing (masalan: «kasalman»). Bekor: /bekor" });
    await state('st:' + chat, null); return excuseSave(chat, st.data.day, txt);
  }
  if (st && st.kind === 'pay') {
    if (/^\/bekor/.test(txt)) { await state('st:' + chat, null); return tg('sendMessage', { chat_id: chat, text: 'Bekor qilindi.' }); }
    return tg('sendMessage', { chat_id: chat, text: "Chekni rasm (skrinshot) yoki PDF fayl qilib yuboring. Bekor: /bekor" });
  }
  if (st && st.kind === 'rename') {
    if (/^\/bekor/.test(txt)) { await state('st:' + chat, null); return studentView({ chat }, st.data.code, st.data.sid); }
    const name = txt.replace(/\s+/g, ' ').trim();
    if (name.length < 2 || name.length > 60 || name.startsWith('/')) return tg('sendMessage', { chat_id: chat, text: "Ism 2–60 belgidan iborat bo'lsin. Qayta yozing yoki /bekor" });
    await state('st:' + chat, null);
    return rename({ chat }, st.data.code, st.data.sid, name);
  }
}

// Deploy: Supabase'dagi index.ts faqat shu faylni (commit SHA bilan) import qiladi va Deno.serve(handler) chaqiradi.
async function noticeHistory(){
  const prefix="📣 <b>E'lon</b>";
  const [posts,queue]=await Promise.all([
    sb.from('announcements').select('text,created_at,group_code').order('created_at',{ascending:false}).limit(100),
    sb.from('notify_queue').select('text,created_at').like('text',prefix+'%').order('created_at',{ascending:false}).limit(500)
  ]);
  if(posts.error||queue.error)throw Error('history');
  const codes=[...new Set((posts.data||[]).map(x=>x.group_code).filter(Boolean))];
  const names=codes.length?(await sb.from('groups').select('code,name').in('code',codes)).data:[];
  const rows:{at:number,text:string,group?:string}[]=(posts.data||[]).map(x=>({at:Date.parse(x.created_at),text:String(x.text||''),group:names?.find(g=>g.code===x.group_code)?.name||''}));
  const seen=new Map<string,number>();
  for(const x of queue.data||[]){
    const at=Date.parse(x.created_at);
    const text=x.text.slice(prefix.length).trim().replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
    if(Math.abs((seen.get(text)??Infinity)-at)<60000)continue;
    seen.set(text,at);
    rows.push({at,text});
  }
  return rows.sort((a,b)=>b.at-a.at).slice(0,100);
}
// Telegram Mini App. No account identifiers from the browser are trusted.
const miniUrl='https://darsliklar.github.io/laoshi-zhuli/mini/';
async function miniIdentity(raw:unknown){
 if(!TOKEN||typeof raw!=='string'||raw.length>8192)return 0;
 const params=new URLSearchParams(raw),hash=params.get('hash')||'';
 if(!/^[a-f0-9]{64}$/.test(hash)||new Set(params.keys()).size!==[...params].length)return 0;
 params.delete('hash');
 const age=Date.now()/1000-Number(params.get('auth_date'));
 if(!Number.isFinite(age)||age>900||age< -30)return 0;
 const bytes=(s:string)=>new TextEncoder().encode(s);
 const key=(v:Uint8Array)=>crypto.subtle.importKey('raw',v,{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 const secret=await crypto.subtle.sign('HMAC',await key(bytes('WebAppData')),bytes(TOKEN));
 const check=[...params.keys()].sort().map(k=>k+'='+params.get(k)).join('\n');
 const signature=Uint8Array.from(hash.match(/../g)!,v=>parseInt(v,16));
 if(!await crypto.subtle.verify('HMAC',await key(new Uint8Array(secret)),signature,bytes(check)))return 0;
 const user=JSON.parse(params.get('user')||'null');
 return Number.isSafeInteger(user?.id)&&user.id>0&&!user.is_bot?user.id:0;
}
async function miniRead(path:string,count=0){
 const res=await fetch(FB+'/'+path+'.json?'+(count?'orderBy=%22%24key%22&limitToLast='+count+'&':'')+'access_token='+await fbToken());
 if(!res.ok)throw Error('read');
 return await res.json();
}
async function miniRows(q:any){
 const {data,error}=await q;
 if(error)throw Error('query');
 return data||[];
}
async function miniCalendar(groups:any[]){
 if(!groups.length)return [];
 const start=todayKey(),days=Array.from({length:28},(_,i)=>new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10));
 const off=await miniRows(sb.from('no_lesson').select('group_code,day').in('group_code',groups.map(g=>g.code)).gte('day',start).lte('day',days[27]));
 const skip=new Set(off.map((o:any)=>o.group_code+'/'+o.day));
 return groups.map(g=>{
   const sched=g.sched||{},week=Array.isArray(sched.days)?sched.days.map(Number):[];
   const dates=days.filter(d=>week.some((n:number)=>n%7===new Date(d).getUTCDay())&&!skip.has(g.code+'/'+d)).slice(0,6);
   return {name:g.name,time:String(sched.time||'').slice(0,5),dates};
 });
}
// Teacher-only mini operations. Group, staff and destination are resolved afresh on each request.
async function classRead(path:string){
 const url=FB+'/'+path+'.json?access_token='+await fbToken();
 const r=await fetch(url,{headers:{'X-Firebase-ETag':'true'}});
 const etag=r.headers.get('etag');
 if(!r.ok||!etag)throw Error('read');
 const current=await r.json();
 const commit=async(value:any)=>{
   const put=await fetch(url,{method:'PUT',headers:{'if-match':etag,'Content-Type':'application/json'},body:JSON.stringify(value)});
   if(put.status===412)return false;
   if(!put.ok)throw Error('save');
   return true;
 };
 return {current,etag,commit};
}
async function miniClass(chat:number,teacher:any,b:any){
 const deny=(reason='forbidden',status=403)=>json({ok:false,reason},status);
 const bad=()=>deny('invalid',400),stale=()=>deny('conflict',409);
 if(!teacher||b.role!=='teacher'||!validKey(b.group))return deny();
 const uid=teacher.uid,code=b.group;
 const {data:c,error}=await sb.rpc('_tg_can',{p_chat:chat,p_code:code});
 if(error||!c?.ok||!validKey(c.gid))return deny();
 const gid=c.gid;
 const [group,access,limits]=await Promise.all([miniRead('groups/'+gid),miniRead('panelAccess/'+uid),miniRows(sb.from('zl_staff_limits').select('blocked').eq('uid',uid))]);
 if(!group||group.archived||(!teacher.admin&&group.ownerUid!==uid&&group.members?.[uid]!==true))return deny();
 const allowed=(key:string)=>teacher.admin||!limits[0]?.blocked?.includes(key);
 const caps={grade:teacher.admin||(access?.diary!=='deny'&&access?.editDiary!=='deny'),hw:allowed('homework'),announce:allowed('announce')};
 const audit=(act:string,note:string)=>fbLog('mini.'+act,{byUid:uid,byName:teacher.name,groupId:gid,note});
 const isDay=(v:any)=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const day=b.day||todayKey(),lesson=b.lesson??1;
 if(!isDay(day)||day>todayKey()||![1,2,3,4].includes(lesson))return bad();
 const date=day+(lesson===1?'':'_'+lesson);
 if(b.op==='assign'){
   if(!caps.hw)return deny();
   const title=String(b.title||'').trim(),kinds=['memory','tone','write','speed','build','dict'];
   const tasks=kinds.filter(k=>Array.isArray(b.kinds)&&b.kinds.includes(k)).map(k=>({k}));
   if(!title||title.length>80||!tasks.length||!Number.isInteger(b.level)||!Number.isInteger(b.unit)||b.level<1||b.level>6||b.unit<1||b.unit>[15,15,18,20,32,36][b.level-1]||!isDay(b.due)||b.due<todayKey()||Date.parse(b.due)>Date.parse(todayKey())+180*86400000)return bad();
   const r=await sb.rpc('zl_mini_assign',{p_chat:chat,p_group:code,p_title:title,p_level:b.level,p_lesson:b.unit,p_tasks:tasks,p_due:b.due});
   if(r.error)throw Error('assign');
   if(r.data?.duplicate)return deny('duplicate',409);
   if(!r.data?.ok)return bad();
   await audit('assign',title);return json({ok:true});
 }
 if(['preview','publish'].includes(b.op)){
   if(!caps.announce)return deny();
   const text=String(b.text||'').trim();
   if(text.length<2||text.length>1000)return bad();
   const [links,routes]=await Promise.all([miniRows(sb.from('group_chats').select('chat_id,title').eq('group_code',code).lt('chat_id',0)),miniRows(sb.from('zl_routes').select('mode').eq('code',code))]);
   if(!['group','both'].includes(routes[0]?.mode||'group'))return deny('noGroup');
   const dest=Number(links[0]?.chat_id);
   if(links.length!==1||!Number.isSafeInteger(dest)||dest>=0)return deny('noGroup');
   const target=String(links[0].title||group.name);
   const message='📢 '+group.name+'\n\n'+text+'\n\n— '+teacher.name;
   const now=Date.now(),expires=b.op==='preview'?now+120000:b.expires;
   if(!Number.isSafeInteger(expires)||expires<now||expires>now+120000)return stale();
   const token=await sha(JSON.stringify([TOKEN,'class-preview',chat,code,dest,target,message,expires]));
   if(b.op==='preview')return json({ok:true,token,expires,target,message,count:1});
   if(token!==b.token||b.confirm!==true)return stale();
   const key=await sha(code+'|'+dest),guard=await classRead('miniPostGuard/'+key);
   const digest=await sha(text),past=guard.current||{};
   if(now-(past.at||0)<20000||now-(past.recent?.[digest]||0)<600000)return deny('duplicate',409);
   const recent=Object.fromEntries(Object.entries(past.recent||{}).filter(([,at])=>Number(at)>now-600000));
   if(!await guard.commit({at:now,recent:{...recent,[digest]:now}}))return stale();
   let sent;
   try{sent=await tg('sendMessage',{chat_id:dest,text:message,disable_web_page_preview:true})}
   catch{return deny('uncertain',502)}
   if(!sent.ok)return deny('failed',502);
   let archived=false;
   try{const r=await sb.from('announcements').insert({group_code:code,text,from_name:teacher.name});archived=!r.error}catch{}
   await audit('announce',String(sent.result?.message_id||''));
   return json({ok:true,archived});
 }
 const attPath='attendance/'+gid+'/'+date;
 if(['roster','attendance'].includes(b.op)){
   const [members,snap,off]=await Promise.all([miniRead('groupStudents/'+gid),classRead(attPath),miniRows(sb.from('no_lesson').select('day').eq('day',day).eq('group_code',code))]);
   const obj=snap.current||{},closed=!!obj.meta?.closedAt,holiday=off.length>0;
   const roster=Object.entries<any>(members||{}).filter(([id,s])=>validKey(id)&&s?.name&&!s.frozen).map(([id,s])=>({id,name:s.name,status:obj.rec?.[id]?.st||''})).sort((a,b)=>a.name.localeCompare(b.name));
   if(b.op==='roster')return json({ok:true,roster,caps,tag:snap.etag,closed,holiday});
   if(closed||holiday)return deny('locked');
   if(b.tag!==snap.etag)return stale();
   if(!Array.isArray(b.changes)||!b.changes.length||b.changes.length>roster.length)return bad();
   const now=Date.now();
   obj.rec??={};obj.meta={date:day,lesson,ownerUid:uid,startedAt:now,lateMin:10,...obj.meta};
   for(const item of b.changes){
     const person=roster.find(x=>x.id===item?.id);
     if(!person||!['p','a','l','e'].includes(item.status))return bad();
     obj.rec[item.id]={...obj.rec[item.id],st:item.status,at:now,via:'tg',by:uid,n:person.name};
   }
   if(!await snap.commit(obj))return stale();
   await audit('attendance',date);return json({ok:true});
 }
 if(!caps.grade||!validKey(b.sid))return deny();
 const kid=await miniRead('groupStudents/'+gid+'/'+b.sid);
 if(!kid?.name||kid.frozen)return deny();
 const snap=await classRead('diary/'+gid+'/'+b.sid+'/'+date),old=snap.current||{};
 if(b.op==='entry')return json({ok:true,grade:old.grade||'',note:old.note||'',work:old.work||'',tag:snap.etag});
 if(b.op!=='grade'||!['','1','2','3','4','5'].includes(b.grade)||typeof b.note!=='string'||typeof b.work!=='string'||b.note.length>800||b.work.length>800||(!b.grade&&!b.note.trim()&&!b.work.trim()))return bad();
 if(!caps.hw&&b.work!==(old.work||''))return deny();
 if(b.tag!==snap.etag||!await snap.commit({...old,grade:b.grade,note:b.note,work:b.work,by:uid,at:Date.now()}))return stale();
 await audit('grade',date);return json({ok:true});
}

async function miniApp(body:any){
 const chat=await miniIdentity(body.initData).catch(()=>0);
 if(!chat)return json({ok:false},401);
 if(['roster','attendance','entry','grade','assign','preview','publish'].includes(body.op))return miniClass(chat,await staffOf(chat),body);
 const [match,teacher]=await Promise.all([sb.rpc('_tg_me',{p_chat:chat}),staffOf(chat)]);
 if(match.error)throw Error('match');
 const s=match.data;
 let student=null;
 if(validKey(s?.gid)&&validKey(s?.zsid)){
   const [member,group]=await Promise.all([miniRead('groupStudents/'+s.gid+'/'+s.zsid),miniRead('groups/'+s.gid)]);
   if(member?.name&&!member.frozen&&group?.name&&!group.archived)student=s;
 }
 const roles=[...(student?['student']:[]),...(teacher?['teacher']:[])];
 const role=body.role||(roles.includes(body.prefer)?body.prefer:roles[0]),today=todayKey();
 if(body.op){
   if(role!=='teacher'||!teacher||!validKey(body.id)||!['ack','done','reply'].includes(body.op))return json({ok:false},403);
   const x=await noticeReceipt(teacher.uid,body.id,body.op,String(body.text||''));
   return x?json({ok:true,state:x.state,reply:x.reply}):json({ok:false},404);
 }
 if(!roles.length&&!body.role)return json({ok:true,roles});
 if(role==='teacher'&&teacher){
   const [all,letters,source]=await Promise.all([miniRead('groups'),miniRead('inbox/'+teacher.uid,60),miniRows(sb.from('groups').select('code,name,sched,zhuli_gid'))]);
   const own=source.filter((g:any)=>{
     const row=all?.[g.zhuli_gid];
     return row&&!row.archived&&(teacher.admin||row.ownerUid===teacher.uid||row.members?.[teacher.uid]===true);
   });
   const notices=Object.entries<any>(letters||{}).reverse().filter(([id,x])=>validKey(id)&&!x.removed&&x.by).map(([id,x])=>({id,text:x.text,at:x.at,due:x.due,state:x.state,reply:x.reply,important:x.important,approved:x.approved}));
   return json({ok:true,roles,role,today,name:teacher.name,groups:(await miniCalendar(own)).map((g,i)=>({...g,code:own[i].code})),notices});
 }
 if(role!=='student'||!student)return json({ok:false},403);
 const [groups,diary,attendance,posts,hw]=await Promise.all([
   miniCalendar([{code:s.code,name:s.gname,sched:s.sched}]),
   miniRead('diary/'+s.gid+'/'+s.zsid,12),
   miniRead('attendance/'+s.gid,12),
   miniRows(sb.from('announcements').select('text,created_at').eq('group_code',s.code).order('created_at',{ascending:false}).limit(20)),
   miniRows(sb.from('homework').select('title,code,due,students').eq('group_code',s.code).gte('due',today).order('due').limit(80))
 ]);
 const assigned=hw.filter((x:any)=>validKey(x.code)&&(x.students==null||(Array.isArray(x.students)&&x.students.includes(s.sid))));
 const special=assigned.length?await miniRows(sb.from('no_lesson').select('hw_code,day,send_time').eq('group_code',s.code).in('hw_code',assigned.map((x:any)=>x.code))):[];
 const clock=new Date(Date.now()+5*3600000).toISOString().slice(11,16);
 const tasks=assigned.filter((x:any)=>!special.some((v:any)=>v.hw_code===x.code&&(v.day>today||(v.day===today&&String(v.send_time||'').slice(0,5)>clock)))).map(({title,code,due}:any)=>({title,code,due}));
 const dates=new Set([...Object.keys(diary||{}),...Object.keys(attendance||{}).filter(k=>attendance[k]?.rec?.[s.zsid]?.st)]);
 const entries=[...dates].filter(k=>/^[0-9_-]+$/.test(k)).sort().reverse().slice(0,12).map(date=>{
   const x=diary?.[date]||{};
   return {date,grade:x.grade,work:x.work,note:x.note,status:attendance?.[date]?.rec?.[s.zsid]?.st};
 });
 return json({ok:true,roles,role,today,name:s.name,groups,entries,posts,tasks});
}
const miniButton=(role='')=>({
 text:role==='teacher'?'🏫 Laoshi paneli':role==='student'?'📚 Mening kabinetim':'🏮 Zhuli',
 web_app:{url:miniUrl+(role?'?view='+role:'')}
});

async function studentPhone(b:any){
 const deny=()=>json({ok:false},403);
 let {gid,sid,op,version}=b;
 if(b.initData){
   const chat=await miniIdentity(b.initData).catch(()=>0);
   if(!chat)return deny();
   const {data:s}=await sb.rpc('_tg_me',{p_chat:chat});
   gid=s?.gid;sid=s?.zsid;
 }else{
   if(!validKey(gid)||!validKey(sid)||typeof b.code!=='string'||!/^[A-Z0-9]{4,8}$/.test(b.code))return deny();
   const r=await miniRead('roster/'+gid+'/'+await sha(gid+':'+b.code));
   if(r?.s!==sid)return deny();
 }
 if(!validKey(gid)||!validKey(sid))return deny();
 const [s,g]=await Promise.all([miniRead('groupStudents/'+gid+'/'+sid),miniRead('groups/'+gid)]);
 if(!s?.name||s.frozen||!g?.name||g.archived||(!b.initData&&s.code!==b.code))return deny();
 if(!['read','remove','save'].includes(op)||op!=='read'&&!Number.isSafeInteger(version))return json({ok:false},400);
 if(op!=='read'&&b.historyNotice!==1)return json({ok:false},409);
 let phone=null;
 if(op==='save'){
   phone=typeof b.phone==='string'?b.phone.replace(/[\s()-]/g,''):'';
   if(/^\d{9}$/.test(phone))phone='+998'+phone;
   if(/^998\d{9}$/.test(phone))phone='+'+phone;
   if(b.consent!==true||!/^\+[1-9]\d{7,14}$/.test(phone)||phone.startsWith('+998')&&!/^\+998[1-9]\d{8}$/.test(phone))return json({ok:false},400);
 }
 const {data,error}=await sb.rpc('_zl_student_phone',{p_gid:gid,p_sid:sid,p_op:op,p_phone:phone,p_version:version??0});
 if(error)throw Error('phone');
 return json(data,data?.ok?200:409);
}

export default async function handler(req: Request): Promise<Response> {
  try {
    if(req.method==='OPTIONS')return new Response(null,{headers:cors});
    let body:any;
    if(req.headers?.get('content-type')?.startsWith('multipart/form-data')){
      if(Number(req.headers.get('content-length'))>16*1024*1024)return json({ok:false,reason:'size'},413);
      const form=await req.formData();
      body=JSON.parse(String(form.get('meta')));
      if(body?.action!=='boardFile'||body.op!=='fileSend')return json({ok:false},400);
      body.upload=form.get('document');
    }else body=await req.json().catch(()=>({}));
    if(body.action==='boardFile'){
      if(!['list','fileReview','fileSend'].includes(body.op))return json({ok:false},400);
      if(body.initData){
        const chat=await miniIdentity(body.initData).catch(()=>0);
        const staff=chat?await staffOf(chat):null;
        if(!staff?.uid)return json({ok:false,reason:'denied'},403);
        if(body.op!=='list'){
          if(!validKey(body.code))return json({ok:false,reason:'invalid'},400);
          const check=await sb.rpc('_tg_can',{p_chat:chat,p_code:body.code});
          if(!check.data?.ok)return json({ok:false,reason:'denied'},403);
        }
        return await groupPost(staff.uid,body);
      }
    }
    if(body.action==='mini'||body.action==='studentPhone'){
      try{
        const result=body.action==='studentPhone'?await studentPhone(body):await miniApp(body);
        result.headers.set('Cache-Control','no-store');
        return result;
      }catch{return json({ok:false},503)}
    }
    if(body.action==='staffLogin'){
      const code=String(body.code||'').trim().toUpperCase(),pin=String(body.pin||'');
      if(!/^L-[0-9A-F]{16}$/.test(code)||!/^\d{16}$/.test(pin))return json({ok:false},401);
      // 🔐 bitta tarmoqdan 10 xato → 15/30/60 daqiqa; ID ning o'zi bloklanmaydi, 5 xatoda adminga xabar (tools/auth-guard.sql)
      const gate=await sb.rpc('_auth_try',{p_scope:'staff',p_ip:clientIp(req),p_key:(await sha('staff-id:'+code)).slice(0,16)});
      if(gate.error||!gate.data)return json({ok:false,error:'guard'},503);
      if(gate.data.blocked)return json({ok:false,error:'too_many',wait:gate.data.wait},429);
      const done=async(ok:boolean)=>(await sb.rpc('_auth_done',{p_id:gate.data.id,p_ok:ok})).data;
      const bad=async()=>{const f=await done(false);return f?.blocked?json({ok:false,error:'too_many',wait:f.wait},429):json({ok:false,left:f?.left??null},401)};
      try{
      const ref=await sha('staff-login:'+code+':'+pin);
      const uid=await fbGet('staffKeys/'+ref);
      if(typeof uid!=='string'||!/^[\w-]+$/.test(uid))return await bad();
      const [active,profile]=await Promise.all([fbGet('staffKeyCurrent/'+uid),fbGet('teachers/'+uid)]);
      if(active!==ref||profile?.role!=='teacher'||profile.active===false)return await bad();
      const sa=JSON.parse(Deno.env.get('FIREBASE_SA_JSON')||'{}');
      const token=await new SignJWT({uid}).setProtectedHeader({alg:'RS256',typ:'JWT'})
        .setIssuer(sa.client_email).setSubject(sa.client_email)
        .setAudience('https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit')
        .setIssuedAt().setExpirationTime('2m').sign(await importPKCS8(sa.private_key,'RS256'));
      await done(true);
      return json({token});
      }catch(e){await done(true).catch(()=>null);throw e}
    }
    let author='';
    if(['adminStudent','boardFile','groupPost','panelAlert','noticeHistory','staffKey','endSessions','botStatus','selfTest','noticeAction'].includes(body.action) && typeof body.idToken==='string'){
      try{
        const {payload}=await jwtVerify(body.idToken,keys,{issuer:'https://securetoken.google.com/laoshi-zhuli',audience:'laoshi-zhuli',algorithms:['RS256']});
        if(!payload.sub||!payload.exp||!/^[A-Za-z0-9_-]+$/.test(payload.sub))return json({ok:false},401);
        author=payload.sub;
        const cutoff=await fbGet('staffCutoff/'+author);
        if(cutoff!==null && !(typeof cutoff==='number' && Number(payload.auth_time)*1000>cutoff))return json({ok:false},401);
        if(!await deviceOk(author,Number(payload.auth_time)))return json({ok:false,error:'device_pending'},403);
      }catch{return json({ok:false},401)}
    }else{
      const { data: ck } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle();
      if (!body.key || !ck || body.key !== ck.v) return json({ ok: false }, 401);
    }
    if(body.action==='deliverNotice'&&!author)return await deliverNotice(body);
    if(body.action==='gpTick'&&!author)return await gpTick();
    if(body.action==='adminStudent')return await adminStudent(author,body);
    if(body.action==='groupPost'||body.action==='boardFile')return await groupPost(author,body);
    if(body.action==='noticeAction')return await noticeAction(author,body);
    if(body.action==='botStatus'||body.action==='selfTest'){
      const user=author && await fbGet('teachers/'+author);
      if(!user||user.role!=='admin'||user.active===false)return json({ok:false},403);
      if(body.action==='botStatus'){
        const [me,h]=await Promise.all([tg('getMe',{}),tg('getWebhookInfo',{})]);
        const route=h.result?.url?new URL(h.result.url):null;
        const expected=new URL('/functions/v1/tg-notify',Deno.env.get('SUPABASE_URL')!);
        const online=!!(me.ok&&h.ok&&route&&(route.href===expected.href||(route.hostname==='rest-osbot.narzullayevumidjon976.workers.dev'&&route.pathname==='/tg')));
        const {data:records}=await sb.from('app_secrets').select('k,v').in('k',['backup_last','restore_last']);
        const checks:Record<string,unknown>={};
        for(const row of records||[]){
          try{const v=JSON.parse(row.v);checks[row.k]={ok:v.ok===true,at:v.at}}catch{}
        }
        return json({ok:true,online,bot:me.result?.username,pending:h.result?.pending_update_count,checks});
      }
      const {data:teacher}=await sb.from('teachers').select('id').eq('fb_uid',author).maybeSingle();
      if(!teacher)return json({ok:false,unlinked:true});
      const {data:link}=await sb.from('tg_links').select('chat_id').eq('teacher_id',teacher.id).maybeSingle();
      const dest=Number(link?.chat_id);
      if(!Number.isSafeInteger(dest)||dest<=0)return json({ok:false,unlinked:true});
      const chat=await tg('getChat',{chat_id:dest});
      if(chat.result?.type!=='private'||chat.result.id!==dest)return json({ok:false,unlinked:true});
      const sent=await tg('sendMessage',{chat_id:dest,text:'✅ Laoshi Zhuli · Telegram sinov xabari. Faqat sizga yuborildi.'});
      return json({ok:!!sent.ok});
    }
    if(body.action==='endSessions'){
      const uid=String(body.uid||'');
      const admin=author && await fbGet('teachers/'+author);
      if(admin?.role!=='admin'||admin.active===false||!/^[-a-zA-Z0-9_]{1,128}$/.test(uid)||uid===author)return json({ok:false},403);
      if((await fbGet('teachers/'+uid))?.role!=='teacher')return json({ok:false},403);
      await fbPatch({['staffCutoff/'+uid]:{'.sv':'timestamp'},['staffOnline/'+uid]:null});
      const staff=await sb.from('teachers').select('id').eq('fb_uid',uid);
      if(staff.error)return json({ok:false,partial:true},503);
      if(staff.data?.length){
        const result=await sb.from('teacher_sessions').delete().in('teacher_id',staff.data.map(x=>x.id));
        if(result.error)return json({ok:false,partial:true},503);
      }
      await fbLog('staff.signout',{byUid:author,note:uid});
      return json({ok:true});
    }
    if(body.action==='staffKey'){
      const admin=author && await fbGet('teachers/'+author);
      const uid=String(body.uid||'');
      if(!admin||admin.role!=='admin'||admin.active===false||!/^[\w-]+$/.test(uid))return json({ok:false},403);
      const profile=await fbGet('teachers/'+uid);
      if(profile?.role!=='teacher'||(profile.active===false&&!body.revoke))return json({ok:false},403);
      const current='staffKeyCurrent/'+uid;
      const old=await fbGet(current);
      const patch:Record<string,unknown>={[current]:null};
      if(typeof old==='string'&&/^[a-f0-9]{64}$/.test(old))patch['staffKeys/'+old]=null;
      if(body.revoke){await fbPatch(patch);return json({ok:true})}
      const code='L-'+crypto.randomUUID().replaceAll('-','').slice(-16).toUpperCase();
      const pin=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>String(n%10000).padStart(4,'0')).join('');
      const ref=await sha('staff-login:'+code+':'+pin);
      patch[current]=ref;patch['staffKeys/'+ref]=uid;
      await fbPatch(patch);return json({ok:true,code,pin});
    }
    if(body.action==='noticeHistory'){
      const staff=author && await fbGet('teachers/'+author);
      if(staff?.role!=='admin'||staff.active===false)return json({ok:false},403);
      return json({ok:true,rows:await noticeHistory()});
    }
    if(body.action==='miniMenu'&&!author){
      const menu=await tg('getChatMenuButton',{});
      const target=menu.result?.web_app?.url;
      return json({ok:menu.ok,type:menu.result?.type,title:menu.result?.text,host:target?new URL(target).hostname:null});
    }
    if(body.action==='panelCheck'){
      const [bot,hook,menu,fb,rel]=await Promise.all([tg('getMe',{}),tg('getWebhookInfo',{}),tg('getMyCommands',{scope:{type:'all_private_chats'}}),fbGet('system/bootstrapped'),sb.from('teachers').select('id',{head:true,count:'exact'})]);
      const target=new URL('/functions/v1/tg-notify',Deno.env.get('SUPABASE_URL')!);
      const route=hook.result?.url ? new URL(hook.result.url) : null;
      const webhook=!!(hook.ok && route && route.origin===target.origin && route.pathname.replace(/\/+/g,'/').replace(/\/$/,'')===target.pathname);
      const live=!!(bot.ok && hook.ok && webhook && menu.ok && fb && !fb.error && !rel.error);
      return json({ok:live,bot:bot.result?.username,webhook,host:route?.hostname,handler:route?.pathname?.endsWith('/tg-notify'),hookOk:hook.ok,firebase:!!fb&&!fb.error,supabase:!rel.error,menu:menu.result?.map((x:any)=>x.command),pending:hook.result?.pending_update_count});
    }
    // Invoked by a trusted database trigger after a new inbox or diary record.
    // Never accept a chat id or notification text from the caller.
    if(body.action === 'panelAlert'){
      const path=String(body.path||'');
      if(!/^(inbox\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+|diary\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\/[0-9_-]+)$/.test(path))return json({ok:false},400);
      const [kind,id,sid]=path.split('/');
      const row=await fbGet(path);
      if(!row?.by || !row.at) return json({ok:false},404);
      if(author){
        if(row.by!==author||!Number.isSafeInteger(row.at)||Math.abs(Date.now()-row.at)>300000)return json({ok:false},403);
        const staff=await fbGet('teachers/'+author);
        if(!staff?.role||staff.active===false)return json({ok:false},403);
        if(staff.role!=='admin'){
          if(kind==='inbox'){
            const role=await fbGet('panelRoles/'+author);
            const rule=await fbGet('panelAccess/'+author+'/postNotice');
            if(rule==='deny'||(rule!=='allow'&&!['moderator','director'].includes(role)))return json({ok:false},403);
          }else{
            const g=await fbGet('groups/'+id);
            if(g?.ownerUid!==author&&g?.members?.[author]!==true)return json({ok:false},403);
          }
        }
      }
      let dest=0;
      if(kind==='inbox'){
        const profile=await fbGet('teachers/'+id);
        if(!profile?.role||profile.active===false)return json({ok:false},403);
        const {data:a}=await sb.from('teachers').select('id').eq('fb_uid',id).maybeSingle();
        if(a){
          const {data:l}=await sb.from('tg_links').select('chat_id').eq('teacher_id',a.id).maybeSingle();
          dest=Number(l?.chat_id);
        }
      }else{
        const {data:g}=await sb.from('groups').select('code').eq('zhuli_gid',id).maybeSingle();
        if(g){
          const {data:m}=await sb.rpc('_tg_chat_map',{p_code:g.code});
          dest=Number(m?.[sid]);
        }
      }
      if(!(dest>0))return json({ok:true,skipped:true});
      // An atomic claim covers retries and simultaneous requests for the same revision.
      const claim=FB+'/panelDelivery/'+await sha(path)+'.json?access_token='+await fbToken();
      const prev=await fetch(claim,{headers:{'X-Firebase-ETag':'true'}});
      if(!prev.ok||!prev.headers.get('etag'))return json({ok:false},503);
      const at=await prev.json();
      if(at && at>=row.at)return json({ok:true,duplicate:true});
      const put=await fetch(claim,{method:'PUT',headers:{'if-match':prev.headers.get('etag')!},body:JSON.stringify(row.at)});
      if(put.status===412)return json({ok:true,duplicate:true});
      if(!put.ok)return json({ok:false},503);
      if(kind==='inbox'){
        await queueNotice(id,path.split('/')[2],dest);
        if(row.autoReminder===true)await fbPatch({['noticeJobs/'+await sha(path)]:{uid:id,id:path.split('/')[2],at:row.at}});
        await sb.rpc('_kick_notify');
        return json({ok:true,queued:true});
      }
      const queued=await sb.from('notify_queue').insert({chat_id:dest,text:'📖 Kundalik yangilandi · /kundalik'});
      if(queued.error)return json({ok:false},503);
      await sb.rpc('_kick_notify');
      return json({ok:true,queued:true});
    }
    if (body.action === 'cmds') {
      const groupCommands=await tg('setMyCommands', { scope: { type: 'all_group_chats' }, commands: [
        { command: 'zuoye', description: '📝 Uyga vazifa yuborish (adminlar)' },
        { command: 'test', description: '🧪 Dars testini yuborish (admin/laoshi)' },
        { command: 'sorov', description: "🗳 So'rovnoma: /sorov Savol | A | B (adminlar)" },
        { command: 'ulanish', description: '🤖 Kim botga ulangan (adminlar)' },
        { command: 'lianjie', description: '🤖 Botga ulanish tugmasi (hamma uchun)' },
        { command: 'ulash', description: "🔗 Chatni o'quv guruhiga ulash: /ulash KOD" },
        { command: 'uzish', description: '🔕 Chatni uzish' }] });
      const r = await tg('setMyCommands', { scope: { type: 'all_private_chats' }, commands: [
        { command: 'start', description: '🐶 Boshlash / kod bilan ulanish' },
        { command: 'kundalik', description: '📖 Elektron kundalik' },
        { command: 'elonlar', description: '📢 Ichki e’lonlar' },
        { command: 'join', description: "👥 Guruh chatiga qo'shilish: /join KOD" },
        { command: 'natija', description: '📊 Mening natijalarim' },
        { command: 'savol', description: '❓ Ustozga savol' },
        { command: 'sababli', description: "🤒 Darsga kela olmayman (sababli)" },
        { command: 'tolov', description: "🧾 To'lov chekini yuborish" },
        { command: 'eslatma', description: '🔔 Eslatma vaqti' },
        { command: 'ota', description: '👨‍👩‍👧 Ota-onani ulash' },
        { command: 'laoshi', description: '👩‍🏫 Laoshi paneli' },
        { command: 'qollanma', description: "📘 Laoshi qo'llanmasi (PDF) · 使用指南" },
        { command: 'stop', description: "🔕 Xabarlarni o'chirish" }] });
      return json({ ok: !!r.ok && !!groupCommands.ok });
    }
    if(['excuse','qremind','stars','polls','parents','journal','pay'].includes(body.action)){
      const gate=await sb.rpc('zl_auto_open');
      if(gate.error||gate.data!==true)return json({ok:!gate.error,paused:true});
    }
    if (body.action === 'excuse') return json({ ok: true, ...(await excuseTick()) });
    if (body.action === 'qremind') return json({ ok: true, ...(await qRemind()), notices:await noticeReminders() });
    if (body.action === 'stars') { const r = await weekStars(!!body.dry); if (body.dry) return json({ ok: true, ...r }); await sb.from('app_secrets').upsert({ k: 'stars_last', v: JSON.stringify({ at: new Date().toISOString(), ...r }) }); return json({ ok: true, ...r }); }
    if (body.action === 'polls') return json({ ok: true, ...(await closePolls()) });
    if (body.action === 'parents') return json({ ok: true, ...(await parentsMonth()) });
    if (body.action === 'journal') return json({ ok: true, ...(await journal()) });
    if (body.action === 'pay') { const r = await payRemind(); await sb.from('app_secrets').upsert({ k: 'pay_remind_last', v: JSON.stringify({ at: new Date().toISOString(), ...r }) }); return json({ ok: true, ...r }); }
    await live(body.update, () => handle(body.update || {}));
    return json({ ok: true });
  } catch (e) {
    try { await sb.from('app_secrets').upsert({ k: 'tg_laoshi_err', v: JSON.stringify({ at: new Date().toISOString(), error: safeErr(e) }) }); } catch (_) { /* */ }
    return json({ ok: false, error: 'server' }, 500);
  }
}

// Group announcements. Resolve every destination from the session and linked group.
async function boardFile(author:string,b:any,code:string,dest:number,target:string){
 const fail=(reason:string,status=400)=>json({ok:false,reason},status);
 const {name,size,digest,caption,op}=b;
 if(typeof name!=='string'||name.length>160||/[\x00-\x1f/\\\u202a-\u202e\u2066-\u2069]/.test(name)||
   !/\.(pdf|pptx?|docx?|xlsx?|png|jpe?g|webp|mp3|mp4)$/i.test(name)||
   !Number.isSafeInteger(size)||size<1||size>48*1024*1024||typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest)||
   typeof caption!=='string'||!caption.trim()||caption.length>800)return fail('invalid');
 const now=Date.now(),expires=op==='fileReview'?now+120000:b.expires;
 if(!Number.isSafeInteger(expires)||expires<now||expires>now+120000)return fail('changed',409);
 const token=await sha(JSON.stringify([TOKEN,'board-file',author,code,dest,target,name,size,digest,caption,expires]));
 if(op==='fileReview')return json({ok:true,target,expires,token});
 if(b.confirm!==true||token!==b.token)return fail('changed',409);
 if(!(b.upload instanceof Blob)||b.upload.size!==size)return fail('invalid');
 const bytes=await b.upload.arrayBuffer();
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==digest)return fail('changed',409);
 const sig=String.fromCharCode(...new Uint8Array(bytes,0,Math.min(8,size)));
 if(/\.pdf$/i.test(name)&&!sig.startsWith('%PDF-')||/\.(pptx|docx|xlsx)$/i.test(name)&&!sig.startsWith('PK\x03\x04')||
   /\.(ppt|doc|xls)$/i.test(name)&&!sig.startsWith('\xd0\xcf\x11\xe0'))return fail('invalid');
 const guard=await classRead('tgBoardGuardV1/'+dest),past=guard.current||{};
 if(now-(past.at||0)<15000||now-(past.recent?.[digest]||0)<600000)return fail('duplicate',409);
 const fresh=Object.fromEntries(Object.entries(past.recent||{}).filter(([,at])=>now-Number(at)<600000));
 if(!await guard.commit({at:now,recent:{...fresh,[digest]:now}}))return fail('duplicate',409);
 const form=new FormData();
 form.set('chat_id',String(dest));form.set('caption',caption);form.set('document',b.upload,name);
 try{
   const r=await fetch('https://api.telegram.org/bot'+TOKEN+'/sendDocument',{method:'POST',body:form});
   const x=await r.json();
   if(!x.ok)return fail('failed',502);
   if(!x.result?.message_id||Number(x.result?.chat?.id)!==dest)return fail('unknown',502);
   return json({ok:true});
 }catch{return fail('unknown',502)}
}

async function groupPost(author:string,b:any,internal=false){
 const fail=(reason:string,status=400)=>json({ok:false,reason},status);
 if(!validKey(author))return fail('denied',403);
 const me=await miniRead('teachers/'+author);
 if(!me||me.active===false||!['admin','teacher'].includes(me.role))return fail('denied',403);
 const admin=me.role==='admin';
 if(!admin){
   const limits=await miniRows(sb.from('zl_staff_limits').select('blocked').eq('uid',author));
   if(b.action==='boardFile'&&limits[0]?.blocked?.includes('homework'))return fail('denied',403);
   if(limits[0]?.blocked?.includes('announce')||await miniRead('panelAccess/'+author+'/postNotice')==='deny')return fail('denied',403);
 }
 const ownOnly=b.action==='boardFile';
 const languages=['uz','ru','en','zh'];
 const {op,code}=b;
 if(op==='list'){
   const all=await miniRows(sb.from('groups').select('code,name,lang,zhuli_gid,frozen_at'));
   const groups=await miniRead('groups');
   const policies=await miniRows(sb.from('zl_chat_policy').select('code,lang'));
   for(const item of all)item.lang=policies.find(x=>x.code===item.code)?.lang||item.lang||'uz';
   return json({ok:true,groups:all.filter(g=>{
     const x=groups?.[g.zhuli_gid];
     return validKey(g.code)&&x&&!x.archived&&!g.frozen_at&&((admin&&!ownOnly)||x.ownerUid===author||x.members?.[author]===true);
   }).map(g=>({code:g.code,name:g.name,lang:g.lang}))});
 }
 if(!validKey(code))return fail('invalid');
 const [g]=await miniRows(sb.from('groups').select('code,name,lang,zhuli_gid,frozen_at,teacher_id').eq('code',code));
 if(!g||!validKey(g.zhuli_gid)||g.frozen_at)return fail('denied',403);
 const group=await miniRead('groups/'+g.zhuli_gid);
 if(!group||group.archived||((!admin||ownOnly)&&group.ownerUid!==author&&group.members?.[author]!==true))return fail('denied',403);
 const root='tgBoardV1/'+code;
 const links=await miniRows(sb.from('group_chats').select('chat_id,title').eq('group_code',code).lt('chat_id',0));
 const dest=Number(links[0]?.chat_id);
 const linked=links.length===1&&Number.isSafeInteger(dest)&&dest<0;
 const target=String(links[0]?.title||g.name);
 if(b.action==='boardFile'){
   if(!linked)return fail('unlinked');
   const [route]=await miniRows(sb.from('zl_routes').select('mode').eq('code',code));
   if(!['group','both'].includes(route?.mode||'group'))return fail('denied',403);
   if((await sb.rpc('zl_auto_open')).data!==true||
      (await sb.rpc('_zl_chat_open',{p_code:code,p_kind:'post'})).data!==true)return fail('paused',409);
   return boardFile(author,b,code,dest,target);
 }
 if(op==='history'){
   const rows=Object.values(await miniRead(root+'/recent')||{}).filter((x:any)=>admin||x.author===author);
   return json({ok:true,linked,target,rows:rows.sort((a:any,b:any)=>b.at-a.at)});
 }
 if(op==='diagnose'){
   if(!linked)return fail('unlinked');
   const bot=await tg('getMe',{});
   if(!bot.ok)return fail('unknown');
   const member=await tg('getChatMember',{chat_id:dest,user_id:bot.result.id});
   if(!member.ok)return fail('unknown');
   const m=member.result;
   let teacher='unknown';
   if(g.teacher_id){
     const {data:l}=await sb.from('tg_links').select('chat_id').eq('teacher_id',g.teacher_id).maybeSingle();
     if(l?.chat_id>0){
       const r=await tg('getChatMember',{chat_id:dest,user_id:l.chat_id});
       if(r.ok)teacher=r.result.status;
     }
   }
   return json({ok:true,status:m.status,teacher,pin:m.status==='creator'||!!m.can_pin_messages});
 }
 if(op==='versions'&&validKey(b.id)){
   const row=await miniRead(root+'/recent/'+b.id);
   if(!row||(!admin&&row.author!==author))return fail('denied',403);
   const versions=await miniRead(root+'/versions/'+b.id);
   return json({ok:true,rows:Object.values(versions||{}).map((v:any)=>({at:v.at,text:v.variants[v.lang].text,version:v.version}))});
 }
 if(['scheduled','unschedule','reschedule','sendnow'].includes(op)){
   if(op==='scheduled'){
     const {data:list}=await sb.from('gp_sched').select('id,author,target,payload,run_at,status,reason,sent_at,tries').eq('code',code)
       .or('status.in.(pending,sending),created_at.gte.'+new Date(Date.now()-7*864e5).toISOString()).order('run_at',{ascending:true}).limit(40);
     return json({ok:true,rows:(list||[]).filter((x:any)=>admin||x.author===author).map((x:any)=>({id:x.id,target:x.target,run_at:x.run_at,status:x.status,reason:x.reason,sent_at:x.sent_at,tries:x.tries,lang:x.payload.lang,text:x.payload.variants?.[x.payload.lang]?.text||'',photo:!!x.payload.photo,pin:!!x.payload.pin,mine:x.author===author}))});
   }
   const id=Number(b.sid);
   if(!Number.isSafeInteger(id)||id<=0)return fail('invalid');
   const {data:row}=await sb.from('gp_sched').select('id,author,status').eq('id',id).eq('code',code).maybeSingle();
   if(!row||(!admin&&row.author!==author))return fail('denied',403);
   if(row.status!=='pending')return fail('changed',409);
   let patch:any;
   if(op==='unschedule')patch={status:'cancelled',reason:'cancelled:'+author};
   else if(op==='sendnow')patch={run_at:new Date().toISOString(),tries:0};
   else{
     const at=Number(b.at);
     if(!Number.isSafeInteger(at)||at<Date.now()+30000||at>Date.now()+60*864e5)return fail('time');
     patch={run_at:new Date(at).toISOString(),tries:0};
   }
   const {data:upd}=await sb.from('gp_sched').update(patch).eq('id',id).eq('status','pending').select('id');
   if(!upd?.length)return fail('changed',409);
   if(op==='sendnow')await sb.rpc('_kick_gp');
   return json({ok:true});
 }
 if(op==='acks'&&validKey(b.id)){
   const row=await miniRead(root+'/recent/'+b.id);
   if(!row||(!admin&&row.author!==author))return fail('denied',403);
   const [{data:acks},{data:studs}]=await Promise.all([
     sb.from('gp_ack').select('user_id,name,username,student_id,at').eq('post_id',b.id).order('at'),
     sb.from('students').select('id,name,frozen_at,student_tg(chat_id)').eq('group_code',code)]);
   const live=(studs||[]).filter((x:any)=>!x.frozen_at),byId=new Map(live.map((x:any)=>[x.id,x.name]));
   const got=new Set((acks||[]).map((a:any)=>a.student_id).filter(Boolean));
   return json({ok:true,rows:(acks||[]).map((a:any)=>({...a,student:a.student_id?byId.get(a.student_id)||null:null})),
     missing:live.filter((x:any)=>x.student_tg?.chat_id&&!got.has(x.id)).map((x:any)=>x.name),
     unlinked:live.filter((x:any)=>!x.student_tg?.chat_id).length});
 }
 if(op==='polls'){
   const {data:P}=await sb.from('tg_polls').select('id,poll_id,question,options,multi,close_at,closed_at,author,results').eq('code',code).order('id',{ascending:false}).limit(10);
   const ids=(P||[]).map((p:any)=>p.poll_id).filter(Boolean);
   const {data:V}=ids.length?await sb.from('tg_poll_votes').select('poll_id,user_id,name,username,student_id,opts,at').in('poll_id',ids):{data:[]};
   const sids=[...new Set((V||[]).map((v:any)=>v.student_id).filter(Boolean))];
   const {data:S}=sids.length?await sb.from('students').select('id,name').in('id',sids):{data:[]};
   const nm=new Map((S||[]).map((x:any)=>[x.id,x.name]));
   return json({ok:true,rows:(P||[]).filter((p:any)=>admin||p.author===author).map((p:any)=>({...p,votes:(V||[]).filter((v:any)=>v.poll_id===p.poll_id).map((v:any)=>({...v,student:v.student_id?nm.get(v.student_id)||null:null}))}))});
 }
 if(op==='pollClose'){
   const id=Number(b.pid);
   const {data:p}=await sb.from('tg_polls').select('*').eq('id',id).eq('code',code).maybeSingle();
   if(!p||(!admin&&p.author!==author))return fail('denied',403);
   if(p.closed_at)return fail('changed',409);
   const r=await tg('stopPoll',{chat_id:p.chat_id,message_id:p.message_id});
   await sb.from('tg_polls').update({closed_at:new Date().toISOString(),...(r.ok?{results:r.result.options}:{})}).eq('id',id);
   return json({ok:true});
 }
 if(op==='pollSend'){
   if(!linked)return fail('unlinked');
   const question=String(b.question||'').trim(),opts=(Array.isArray(b.options)?b.options:[]).map((x:any)=>String(x||'').trim()).filter(Boolean);
   const hours=Number(b.hours);
   if(!question||question.length>300||opts.length<2||opts.length>10||opts.some((x:string)=>x.length>100)||new Set(opts).size!==opts.length||!Number.isFinite(hours)||hours<1||hours>168)return fail('invalid');
   const [route]=await miniRows(sb.from('zl_routes').select('mode').eq('code',code));
   if(!['group','both'].includes(route?.mode||'group'))return fail('denied',403);
   if(b.confirm!==true)return fail('changed',409);
   if((await sb.rpc('zl_auto_open')).data!==true||(await sb.rpc('_zl_chat_open',{p_code:code,p_kind:'post'})).data!==true)return fail('paused',409);
   const guard=await classRead('tgPollGuardV1/'+code);
   if(Date.now()-(guard.current?.at||0)<20000||!await guard.commit({at:Date.now()}))return fail('duplicate',409);
   const r=await tg('sendPoll',{chat_id:dest,question,options:opts.map((t:string)=>({text:t})),is_anonymous:false,allows_multiple_answers:b.multi===true});
   if(!r.ok)return fail('failed',502);
   const me=await destOf(author);
   await sb.from('tg_polls').insert({chat_id:dest,message_id:r.result.message_id,from_id:Number.isSafeInteger(me)&&me>0?me:null,question,close_at:new Date(Date.now()+hours*3600e3).toISOString(),
     code,poll_id:String(r.result.poll?.id||''),options:opts,author,multi:b.multi===true});
   return json({ok:true});
 }
 const variants:Record<string,any>={};
 for(const lang of languages){
   const v=b.variants?.[lang];
   if(!v)continue;
   const text=String(v.text||'').trim(),label=String(v.label||'').trim();
   if(!text||text.length>900||label.length>48)return fail('invalid');
   variants[lang]={text,label};
 }
 const photo=String(b.photo||'').trim(),url=String(b.url||'').trim();
 for(const link of [photo,url])if(link){
   try{const u=new URL(link);if(link.length>500||u.protocol!=='https:'||u.username||u.password)return fail('invalid')}catch{return fail('invalid')}
 }
 const lang=b.lang;
 if(!languages.includes(lang)||!variants[lang])return fail('language');
 const {text,label}=variants[lang];
 if(!!label!==!!url)return fail('invalid');
 const ack=b.ack===true;
 const content=photo?{photo,caption:text}:{text,disable_web_page_preview:true};
 const send=(chat_id:number,mk?:any)=>tg(photo?'sendPhoto':'sendMessage',{chat_id,...content,...(mk&&mk.inline_keyboard.length?{reply_markup:mk}:{})});
 if(op==='sample'){
   const chat=await destOf(author);
   if(!Number.isSafeInteger(chat)||chat<=0)return fail('private');
   const d=await tg('getChat',{chat_id:chat});
   if(d.result?.type!=='private'||d.result.id!==chat)return fail('private');
   const lock=await classRead('tgSampleV1/'+author);
   if(Date.now()-(lock.current?.at||0)<4000||!await lock.commit({at:Date.now()}))return fail('duplicate',409);
   return (await send(chat,{inline_keyboard:url?[[{text:label,url}]]:[]})).ok?json({ok:true}):fail('failed',502);
 }
 if(!linked)return fail('unlinked');
 const [route]=await miniRows(sb.from('zl_routes').select('mode').eq('code',code));
 if(!['group','both'].includes(route?.mode||'group'))return fail('denied',403);
 const [policy]=await miniRows(sb.from('zl_chat_policy').select('lang,pin').eq('code',code));
 if(b.pin&&policy?.pin===false)return fail('denied',403);
 if(lang!==(policy?.lang||g.lang||'uz'))return fail('language');
 const pin=b.pin===true;
 const now=Date.now(),editing=!!b.id;
 if(!['review','publish','schedule'].includes(op)||editing&&!validKey(b.id))return fail('invalid');
 if(op==='schedule'&&editing)return fail('invalid');
 const snap=await classRead(root+'/recent'),recent=snap.current||{};
 const prev=editing&&Object.hasOwn(recent,b.id)?recent[b.id]:null;
 if(editing&&(!prev||prev.dest!==dest||(!admin&&prev.author!==author)||prev.version!==b.version||prev.photo!==photo))return fail('changed',409);
 if(editing&&!!prev.ack!==ack)return fail('changed',409);
 const draft={variants,lang,photo,url,pin,...(ack?{ack:true}:{})};
 const postId=prev?.id||crypto.randomUUID();
 const markup={inline_keyboard:[...(url?[[{text:label,url}]]:[]),...(ack?[[{text:'✅ Tanishdim',callback_data:'gk:'+postId}]]:[])]};
 if(!internal){
   const expires=op==='review'?now+120000:b.expires;
   if(!Number.isSafeInteger(expires)||expires<now||expires>now+120000)return fail('changed',409);
   const token=await sha(JSON.stringify([TOKEN,'tgBoardV1',author,code,dest,target,draft,b.id||'',prev?.version||0,expires]));
   if(op==='review')return json({ok:true,token,expires,target,text,lang,label,url,photo,pin,ack});
   if(token!==b.token||b.confirm!==true)return fail('changed',409);
 }else if(op!=='publish'||editing)return fail('invalid');
 if(op==='schedule'){
   const at=Number(b.at);
   if(!Number.isSafeInteger(at)||at<now+60000||at>now+60*864e5)return fail('time');
   const {count}=await sb.from('gp_sched').select('id',{count:'exact',head:true}).eq('code',code).eq('status','pending');
   if((count||0)>=20)return fail('limit',409);
   const {data:ins,error}=await sb.from('gp_sched').insert({author,code,target,payload:draft,run_at:new Date(at).toISOString()}).select('id').single();
   if(error||!ins)return fail('unknown',500);
   return json({ok:true,sid:ins.id,run_at:at});
 }
 const gate=await sb.rpc('zl_auto_open');
 if(gate.error||gate.data!==true)return fail('paused',409);
 if((await sb.rpc('_zl_chat_open',{p_code:code,p_kind:'post'})).data!==true)return fail('paused',409);
 const digest=await sha(JSON.stringify([text,photo,label,url]));
 const guard=await classRead('tgBoardGuardV1/'+dest);
 const past=guard.current||{};
 if(now-(past.at||0)<(editing?3000:15000)||(!editing&&now-(past.recent?.[digest]||0)<600000))return fail('duplicate',409);
 const fresh=Object.fromEntries(Object.entries(past.recent||{}).filter(([,at])=>now-Number(at)<600000));
 if(!await guard.commit({at:now,recent:{...fresh,[digest]:now}}))return fail('duplicate',409);
 if((await classRead(root+'/recent')).etag!==snap.etag)return fail('changed',409);
 const params={chat_id:dest,message_id:prev?.mid,reply_markup:markup};
 const result=editing?await tg(photo?'editMessageCaption':'editMessageText',photo?{...params,caption:text}:{...params,text,disable_web_page_preview:true}):await send(dest,markup);
 if(!result.ok&&!(editing&&/message is not modified/i.test(result.description||'')))return fail('failed',502);
 const mid=prev?.mid||result.result?.message_id;
 if(!mid)return fail('unknown',502);
 const id=postId;
 const row={...draft,id,mid,dest,target,author:prev?.author||author,by:author,at:now,version:(prev?.version||0)+1};
 const keep=Object.fromEntries(Object.entries(recent).filter(([k])=>k!==id).sort((a:any,b:any)=>a[1].at-b[1].at).slice(-29));
 if(!await snap.commit({...keep,[id]:row}))return fail('unknown',409);
 await fbPatch({[root+'/versions/'+id+'/'+row.version]:row});
 let pinned=false;
 if(pin)pinned=!!(await tg('pinChatMessage',{chat_id:dest,message_id:mid,disable_notification:true}).catch(()=>null))?.ok;
 return json({ok:true,pinned});
}

// ⏰ Rejalashtirilgan guruh e'lonlari: pg_cron har daqiqada _kick_gp() -> {action:'gpTick'} (cron_key bilan).
// Har xabar yuborish paytida muallif huquqi, pauza/jim vaqt va takror himoyasi qayta tekshiriladi.
async function gpTick(){
 const {data:due}=await sb.from('gp_sched').select('id,author,code,payload,tries').eq('status','pending').lte('run_at',new Date().toISOString()).order('run_at').limit(8);
 const out:any[]=[];
 for(const row of due||[]){
   const {data:claim}=await sb.from('gp_sched').update({status:'sending'}).eq('id',row.id).eq('status','pending').select('id');
   if(!claim?.length)continue;
   let r:any={ok:false,reason:'unknown'};
   try{r=await (await groupPost(row.author,{...row.payload,code:row.code,op:'publish'},true)).json()}catch{}
   const retry=['paused','duplicate'].includes(r.reason)&&row.tries<90;
   const patch=r.ok?{status:'sent',sent_at:new Date().toISOString(),reason:r.pinned===false&&row.payload.pin?'not_pinned':null}
     :retry?{status:'pending',tries:row.tries+1,reason:r.reason,run_at:new Date(Date.now()+(r.reason==='duplicate'?60000:300000)).toISOString()}
     :{status:'failed',tries:row.tries+1,reason:r.reason||'unknown'};
   await sb.from('gp_sched').update(patch).eq('id',row.id);
   out.push({id:row.id,ok:!!r.ok,reason:r.reason});
 }
 return json({ok:true,done:out});
}

// Read one student only. Contact overrides live outside teacher-readable rosters.
async function adminStudent(author:string,b:any){
 const answer=(data:any,status=200)=>{
   const res=json(data,status);res.headers.set('Cache-Control','private, no-store');return res;
 };
 try{
   const {gid,sid}=b;
   if(!validKey(author)||!validKey(gid)||!validKey(sid))return answer({ok:false},403);
   const profile=await miniRead('teachers/'+author);
   if(profile?.role!=='admin'||profile.active===false)return answer({ok:false},403);
   const [g,s]=await Promise.all([miniRead('groups/'+gid),miniRead('groupStudents/'+gid+'/'+sid)]);
   if(!s?.name||!g?.name)return answer({ok:false},404);
   const contact=await classRead('privateStudentContacts/'+sid);
   const old=contact.current||{},version=old.version||0;
   if(b.op==='save'){
     const phone=String(b.phone||'').trim(),email=String(b.email||'').trim(),tg=String(b.tg||'').trim().replace(/^@/,'');
     if((phone&&(!/^\+?[0-9 ()-]{7,28}$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))))||
        (email&&(email.length>254||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)))||(tg&&!/^[a-zA-Z0-9_]{5,32}$/.test(tg)))return answer({ok:false},400);
     if(b.version!==version||!await contact.commit({phone,email,tg,version:version+1,by:author,at:Date.now()}))return answer({ok:false},409);
     await fbLog('admin.student.contacts',{byUid:author,groupId:gid,studentId:sid});
     return answer({ok:true});
   }
   if(b.op!=='read')return answer({ok:false},400);
   const month=monthKey();
   const monthRows=async(path:string)=>{
     const query=new URLSearchParams({access_token:await fbToken(),orderBy:'"$key"',startAt:JSON.stringify(month+'-01'),endAt:JSON.stringify(month+'-31~')});
     const r=await fetch(FB+'/'+path+'.json?'+query);if(!r.ok)throw Error('read');return r.json();
   };
   const [teacher,diary,att,pay]=await Promise.all([validKey(g.ownerUid)?miniRead('teachers/'+g.ownerUid):null,
     monthRows('diary/'+gid+'/'+sid),monthRows('attendance/'+gid),miniRead('payments/'+month+'/'+gid+'/'+sid)]);
   const counts:Record<string,number>={p:0,l:0,a:0,e:0};
   for(const [date,day] of Object.entries<any>(att||{})){
     const status=day?.rec?.[sid]?.st;
     if(date.startsWith(month)&&Object.hasOwn(counts,status))counts[status]++;
   }
   const grades=Object.entries<any>(diary||{}).filter(([k,x])=>k.startsWith(month)&&x?.grade!=null).sort(([a],[b])=>b.localeCompare(a)).map(([date,x])=>({date,grade:x.grade}));
   const out:any={ok:true,name:s.name,code:s.code,gid,sid,group:g.name,teacher:teacher?.name,bday:s.bday,added:s.addedAt,
      frozen:!!s.frozen,month,counts,grades,payment:pay?{status:pay.st,amount:pay.amt,date:pay.date,note:pay.note}:null,
      version,phone:old.phone||s.phone||'',email:old.email||s.email||'',tg:old.tg||s.tg||'',updated:old.at};
   try{
     const [group]=await miniRows(sb.from('groups').select('code,level,lang').eq('zhuli_gid',gid));
     const matches=group?await miniRows(sb.from('students').select('id,bday,created_at,last_seen,frozen_at').eq('zhuli_sid',sid).eq('group_code',group.code)):[];
     if(matches.length===1){
       const st=matches[0];
       const [shared]=await miniRows(sb.from('zl_student_phone').select('phone').eq('zhuli_sid',sid));
       out.studentPhone=shared?.phone||'';
       out.phoneHistory=await miniRows(sb.from('zl_phone_history').select('phone,removed,changed_at').eq('zhuli_sid',sid).order('version',{ascending:false}));
       Object.assign(out,{studentId:st.id,level:group.level,lang:group.lang,seen:st.last_seen,bday:s.bday||st.bday,created:st.created_at});
       const [link]=await miniRows(sb.from('student_tg').select('chat_id,linked_at,blocked_at,last_ok,remind,remind_at').eq('student_id',st.id));
       const chat=Number(link?.chat_id);
       out.link=link?{at:link.linked_at,blocked:link.blocked_at,lastOk:link.last_ok,remind:link.remind,time:link.remind_at}:null;
       if(Number.isSafeInteger(chat)&&chat>0){
         out.chatId=String(chat);
         const details=await tg('getChat',{chat_id:chat}).catch(()=>null);
         const user=details?.result;
         if(user?.type==='private'&&user.id===chat){
           out.telegramName=[user.first_name,user.last_name].filter(Boolean).join(' ');
           out.username=user.username;
         }
       }
       const {data:recent,count,error}=await sb.from('results').select('kind,level,score,created_at',{count:'exact'}).eq('student_id',st.id).order('created_at',{ascending:false}).limit(5);
       if(error)out.partial=true;else{out.results=recent;out.total=count}
     }else out.unmapped=true;
     // Enrollment records store the exact group and code at the end of admin_note.
     if(/^[A-Z0-9]{6}$/.test(s.code)){
       const apps=await miniRows(sb.from('applications').select('id,created_at,admin_note,phone,email,tg,age,course,target,goal,lang,test_level,source,time_pref,days,studied,duration,hsk_cert,note')
         .eq('status','enrolled').like('admin_note','% · '+s.code).limit(10));
       const exact=apps.filter(a=>String(a.admin_note).split(' · ').slice(-2).join(' · ')===g.name+' · '+s.code);
       if(exact.length===1){
         const {admin_note,...application}=exact[0];
         out.application=application;
       }
     }
   }catch{out.partial=true}
   await fbLog('admin.student.read',{byUid:author,groupId:gid,studentId:sid});
   return answer(out);
 }catch{return answer({ok:false},503)}
}
