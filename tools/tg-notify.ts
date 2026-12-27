// HSK Xotira — Telegram: o'qituvchi xabarnomalari, o'quvchi va ota-ona xabarlari, kanal chellenji.
// 1) pg_cron har 10 daqiqada {key, action:'run'} bilan chaqiradi -> navbatdagi xabarlarni yuboradi.
// 2) Telegram webhook: /start KOD -> o'qituvchi, /start s_KOD -> o'quvchi, /start p_TOKEN -> ota-ona chatini ulaydi.
//    Guruh chatida (/ulash faqat biriktirilgan laoshi): /ulash KOD -> guruhning Telegram chati, /uzish -> uzish,
//    /test  -> daraja → dars testi → havola guruhga (menyu yopilmaydi; admin yoki laoshi)
//    /zuoye -> daraja va dars tugmalari, tanlangan dars uyga vazifasi guruhga (_zy_start, _zy_cb),
//    /ulanish -> kim botga ulangan/ulanmagan + «Botga ulanish» tugmasi.
// 10) tg-notify bajarmaydigan barcha buyruqlar (/laoshi, /natija, /lianjie…), yangi a'zolar, lj:* tugmalari va laoshi kutayotgan javoblar -> tg-laoshi.
// 9) Shaxsiy chatda o'quvchi Laoshi Zhuli kodini yozadi -> kod Firebase'da tekshiriladi -> _tg_link_code (soatiga 6 urinish).
// 3) {key, action:'dc_morning'|'dc_evening'|'dc_check'} -> @xiaogou_hsk kanaliga kunlik chellenj posti.
// 4) notify_queue.to_channel = true -> kanalga (a'lochilar, promokod e'lonlari), btn_text/btn_url -> tugma.
//    notify_queue.photo_id -> lesson_photos dagi rasm (doska surati) sendPhoto bilan.
// 9) callback_query wk: — 🧠 zaif so'zlar eslatmasi (dush/chor/juma 08:30, _weak_tick), laoshi guruhga takrorlash yuboradi (_wk_cb).
// 8) callback_query ls:… — darsdan keyin laoshi xulosani botdan tasdiqlaydi (_lp_cb), guruhga forward uchun havola oladi.
// 7) callback_query: «Davom etasizmi?» (ap:ID:y|p|n) -> _att_answer, p/n dan keyin sabab (ar:ID:kod) -> _att_reason; javob adminga kechki hisobotda.
// 6) {key, action:'tgcheck'} -> har kuni: o'quvchi botni bloklaganmi (sendChatAction), blokdan chiqarganlar qayta ulanadi.
// 5) {key, action:'listen'} -> 🎧 kunlik tinglash: audio + savol kanalga (_listen_pick har kuni 08:45 chaqiradi).
// Bot tokeni: Supabase -> Edge Functions -> Secrets -> TG_BOT_TOKEN
import { createClient } from 'npm:@supabase/supabase-js@2';
import { importPKCS8, SignJWT } from 'npm:jose@5';

const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const sb = createClient(SB_URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const SELF = SB_URL + '/functions/v1/tg-notify';
const APP = 'https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/';

// 🔐 codes/ va roster/ ochiq o'qishdan yopilgan (2026-12-24) — Firebase admin kaliti bilan, token sarlavhada
const FB = 'https://laoshi-zhuli-default-rtdb.firebaseio.com';
let fbTok = '', fbAt = 0;
async function fbGet(p: string) {
  if (!fbTok || Date.now() > fbAt) {
    const sa = JSON.parse((Deno.env.get('FIREBASE_SA_JSON') ?? '').trim());
    const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email' })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' }).setIssuer(sa.client_email).setSubject(sa.client_email)
      .setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('10m').sign(await importPKCS8(sa.private_key, 'RS256'));
    const tj = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) })).json();
    if (!tj.access_token) throw new Error('oauth');
    fbTok = tj.access_token; fbAt = Date.now() + 3000000;
  }
  const r = await fetch(`${FB}/${p}.json`, { headers: { Authorization: 'Bearer ' + fbTok } });
  if (!r.ok) throw new Error('fb ' + r.status);
  return await r.json();
}
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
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
async function tgFile(method: string, field: string, fields: Record<string, string>, data: Uint8Array, filename: string, mime: string) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  fd.append(field, new Blob([data], { type: mime }), filename);
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', body: fd });
  return await r.json();
}
async function hookSecret() {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hskx-hook:' + TOKEN));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 48);
}
async function getSecret(k: string) { const { data } = await sb.from('app_secrets').select('v').eq('k', k).maybeSingle(); return data ? data.v as string : null; }
async function setSecret(k: string, v: string) { await sb.from('app_secrets').upsert({ k, v }); }

async function setup() {
  const me = await tg('getMe', {});
  if (!me.ok) return { ok: false, error: 'getMe', me };
  await setSecret('bot_username', me.result.username);
  // Webhook boshqa manzilda (masalan Cloudflare worker) bo'lsa — uni o'zgartirmaymiz, faqat holatini qaytaramiz.
  const cur = await tg('getWebhookInfo', {});
  const url = String(cur.result?.url || '');
  if (url && url !== SELF) return { ok: true, bot: me.result.username, foreign: new URL(url).hostname, allowed: cur.result?.allowed_updates ?? null };
  const wh = await tg('setWebhook', { url: SELF, secret_token: await hookSecret(), allowed_updates: ['message', 'callback_query', 'poll_answer'], drop_pending_updates: false });
  await setSecret('webhook_ok', wh.ok ? '1' : '0');
  const info = await tg('getWebhookInfo', {});
  return { ok: true, bot: me.result.username, webhook: wh, allowed: info.result?.allowed_updates ?? null, pending: info.result?.pending_update_count ?? null };
}

// Guruh chatida (group/supergroup): /ulash KOD, /uzish — ulash faqat biriktirilgan laoshi, uzish adminlar
async function isGroupAdmin(m: any) {
  if (m.sender_chat && m.sender_chat.id === m.chat.id) return true;   // anonim admin
  if (!m.from) return false;
  const r = await tg('getChatMember', { chat_id: m.chat.id, user_id: m.from.id });
  return !!r.ok && (r.result.status === 'creator' || r.result.status === 'administrator');
}
// Resolve the teacher from linked accounts. A chat title never authorizes a link.
async function inviteTeacher(chat:number,title:string,actor:number,privateStart=false){
 const member=async(id:number)=>{
   const r=await tg('getChatMember',{chat_id:chat,user_id:id});
   return r.ok&&(['member','administrator','creator'].includes(r.result.status)||r.result.is_member===true);
 };
 if(privateStart){
   if(!await member(actor))return;
 }else if((await sb.rpc('_zl_join_hint',{p_chat:chat})).data!==true)return;
 const [groups,links,used]=await Promise.all([
   sb.from('groups').select('code,name,teacher_id').is('frozen_at',null),
   sb.from('tg_links').select('teacher_id,chat_id').gt('chat_id',0),
   sb.from('group_chats').select('group_code,chat_id').lt('chat_id',0)
 ]);
 if(groups.error||links.error||used.error||used.data?.some(x=>Number(x.chat_id)===chat))return;
 const choices=(groups.data||[]).filter(g=>g.teacher_id&&!used.data?.some(x=>x.group_code===g.code))
   .map(g=>({...g,uid:Number(links.data?.find(l=>l.teacher_id===g.teacher_id)?.chat_id)})).filter(g=>g.uid>0);
 let list=choices.filter(g=>g.uid===actor);
 if(!list.length&&!privateStart){
   // Without a unique matching group, leave selection to the teacher in the cabinet.
   const matching=choices.filter(g=>String(g.name).trim().toLowerCase()===title.trim().toLowerCase());
   if(matching.length===1&&await member(matching[0].uid))list=matching;
   else if(choices.length<=12){
     const ids=Array.from(new Set(choices.map(g=>g.uid)));
     const present=await Promise.all(ids.map(id=>member(id)));
     list=choices.filter(g=>present[ids.indexOf(g.uid)]);
   }
 }
 if(list.length>1)list=list.filter(g=>String(g.name).trim().toLowerCase()===title.trim().toLowerCase());
 if(list.length===1){
   const g=list[0];
   const {data:code}=await sb.rpc('_zl_teacher_code',{p_actor:g.uid,p_group:g.code});
   if(code){
     const sent=await tg('sendMessage',{chat_id:g.uid,text:'📚 '+g.name+'\nTelegram: '+title+'\nGuruh mos bo‘lsa, o‘sha guruhga quyidagi buyruqni yuboring.\n\n/ulash '+code});
     if(sent.ok)return;
   }
 }
 if(privateStart){
   await tg('sendMessage',{chat_id:actor,text:'Guruh aniq topilmadi. Kabinet → Guruhlar → Guruh sozlamalari → Telegram orqali hisobingizni va kerakli guruhni tanlang.'});
   return;
 }
 const bot=await getSecret('bot_username')||'rest_osbot';
 await tg('sendMessage',{chat_id:chat,text:'Laoshi, guruhni ulash uchun shaxsiy chatda Start tugmasini bosing. Faqat shu guruhga biriktirilgan laoshi ulay oladi.',
   reply_markup:{inline_keyboard:[[{text:'Laoshi · Botni ochish',url:'https://t.me/'+bot+'?start=link_'+Math.abs(chat)}]]}});
}
async function acceptLink(m:any){
 const chat=m.chat.id,raw=String(m.text).trim();
 const cmd=raw.match(/^\/ulash(?:@(\w+))?\s+([a-z0-9]{6,12})$/i);
 if(cmd?.[1]&&cmd[1].toLowerCase()!==String(await getSecret('bot_username')||'rest_osbot').toLowerCase())return;
 if(cmd)await tg('deleteMessage',{chat_id:chat,message_id:m.message_id}).catch(()=>null);
 const actor=m.from?.id;
 const ok=cmd&&!m.sender_chat&&!m.from?.is_bot&&Number.isSafeInteger(actor)&&actor>0&&
   (await sb.rpc('_zl_link_teacher',{p_actor:actor,p_chat:chat,p_code:cmd[2].toUpperCase(),p_title:String(m.chat.title||'')})).data===true;
 await tg('sendMessage',{chat_id:chat,text:ok?'✅ Guruh ulandi.':'Ulanmadi. Faqat biriktirilgan laoshi amaldagi kod bilan bo‘sh chatni ulashi mumkin. Kabinetda ulanishni tekshiring.'});
}

async function handleGroup(m: any) {
  const chat = m.chat.id, txt = String(m.text || '').trim();
  if (!/^\/(ulash|uzish|zuoye|ulanish|test)(?:@\w+)?(\s|$)/.test(txt)) return;
  if (/^\/ulash(?:@\w+)?(?:\s|$)/.test(txt)) return await acceptLink(m);
  if (/^\/test(?:@\w+)?$/.test(txt)) { await ztStart(m); return; }
  if (!(await isGroupAdmin(m))) { await tg('sendMessage', { chat_id: chat, reply_to_message_id: m.message_id, text: "⛔ Bu buyruq faqat guruh egasi yoki adminlari uchun." }); return; }
  if (/^\/ulanish(?:@\w+)?$/.test(txt)) {
    await tg('deleteMessage', { chat_id: chat, message_id: m.message_id });
    const { data: r } = await sb.rpc('_tg_group_status', { p_chat: chat });
    if (!r?.ok) { await tg('sendMessage', { chat_id: chat, text: '❌ Bu chat hali o\'quv guruhiga ulanmagan (/ulash KOD).' }); return; }
    const bot = (await getSecret('bot_username')) || 'rest_osbot';
    const miss = String(r.missing || '').replace(/[<>&]/g, '');
    const tx = `🤖 <b>Botga ulaning — 🎁 50 suyak!</b>\n👥 ${String(r.group).replace(/[<>&]/g, '')}\n\n✅ Ulangan: <b>${r.n_ok} / ${r.n_all}</b>\n\n` +
      `Dars xulosalari, uyga vazifa, eslatmalar va ustoz sovg'alari shaxsan Telegramingizga keladi.\n\n` +
      `👇 Tugmani bosing → «Start» → Laoshi Zhuli kodingizni yozing.` + (miss ? `\n\n⏳ Hali ulanmaganlar: ${miss.slice(0, 3000)}` : '\n\n🎉 Hamma ulangan!');
    await tg('sendMessage', { chat_id: chat, text: tx, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '🤖 Botga ulanish', url: `https://t.me/${bot}?start=kod` }]] } });
    return;
  }
  if (/^\/zuoye(?:@\w+)?$/.test(txt)) {
    await tg('deleteMessage', { chat_id: chat, message_id: m.message_id });   // buyruqni o'chiramiz (bot admin bo'lsa)
    const { data: r } = await sb.rpc('_zy_start', { p_chat: chat, p_from: m.from?.id ?? m.sender_chat?.id ?? 0 });
    if (!r?.ok) { await tg('sendMessage', { chat_id: chat, text: r?.msg || 'Xato' }); return; }
    await tg('sendMessage', { chat_id: chat, text: r.text, parse_mode: 'HTML', reply_markup: r.kb });
    return;
  }
  if (/^\/uzish(?:@\w+)?$/.test(txt)) {
    const { data: r } = await sb.from('group_chats').select('group_code').eq('chat_id', chat);
    if (r && r.length) { await sb.from('group_chats').update({ chat_id: null }).eq('chat_id', chat); await tg('sendMessage', { chat_id: chat, text: "🔕 Bu chat guruhdan uzildi." }); }
  }
}

// «Davom etasizmi?» tugmalari (ap:<pause_id>:<y|p|n>) — javob adminning kechki hisobotiga tushadi.
// p/n dan keyin sabab (ar:<pause_id>:<kod>) so'raladi va «↩️ Yo'q, qaytaman» (ap:<id>:y) tugmasi qoladi.
const AP_WHY: Record<string, string> = { vaqt: "⏰ Vaqtim yo'q (ish/o'qish)", pul: "💰 To'lov masalasi", sog: "🤒 Sog'lig'im", safar: "✈️ Safardaman", qiyin: "📚 Dars qiyin", boshqa: "💬 Boshqa sabab" };
function apBack(id: string) { return [{ text: "↩️ Yo'q, darslarga qaytaman", callback_data: 'ap:' + id + ':y' }]; }
async function apEdit(cq: any, add: string, kb?: any) {
  if (!cq.message) return;
  const t = String(cq.message.text || '');
  const cut = t.search(/\n\n(?:✅|⏸|🚪|📝) /);
  const base = cut >= 0 ? t.slice(0, cut) : t;
  const ents = (cq.message.entities || []).filter((e: any) => e.offset + e.length <= base.length);
  await tg('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: base + '\n\n' + add, ...(ents.length ? { entities: ents } : {}), ...(kb ? { reply_markup: { inline_keyboard: kb } } : { reply_markup: { inline_keyboard: [] } }) });
}
async function handleCb(cq: any) {
  const d = String(cq.data || '');
  const why = d.match(/^ar:(\d+):(\w+)$/);
  if (why && AP_WHY[why[2]]) {
    const { data: r } = await sb.rpc('_att_reason', { p_id: +why[1], p_chat: cq.from.id, p_r: why[2] });
    if (!r || !r.ok) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Bu so\'rov sizga tegishli emas yoki eskirgan.' }); return; }
    await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Rahmat! Sabab ustozga yetkazildi.' });
    await apEdit(cq, "⏸ Javobingiz ustozga yetkazildi.\n📝 Sabab: " + AP_WHY[why[2]] + "\n\nFikringiz o'zgarsa, pastdagi tugmani bosing:", [apBack(why[1])]);
    return;
  }
  const mt = d.match(/^ap:(\d+):([ypn])$/);
  if (!mt) { await tg('answerCallbackQuery', { callback_query_id: cq.id }); return; }
  const { data: r } = await sb.rpc('_att_answer', { p_id: +mt[1], p_chat: cq.from.id, p_a: mt[2] });
  if (!r || !r.ok) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Bu so\'rov sizga tegishli emas yoki eskirgan.' }); return; }
  await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Rahmat! Javobingiz ustozga yetkazildi.' });
  if (mt[2] === 'y') { await apEdit(cq, "✅ «Darslarga kelaman» — kutamiz! Dars xulosalari va eslatmalar yana keladi."); return; }
  const head = mt[2] === 'p' ? "⏸ «Vaqtincha to'xtadim» — tushunarli." : "🚪 «Endi o'qimayman» — javobingiz ustozga yetkazildi.";
  const ks = Object.keys(AP_WHY), kb: any[] = [];
  for (let i = 0; i < ks.length; i += 2) kb.push(ks.slice(i, i + 2).map((k) => ({ text: AP_WHY[k], callback_data: 'ar:' + mt[1] + ':' + k })));
  kb.push(apBack(mt[1]));
  await apEdit(cq, head + "\n\nSababini tanlang (ustozingiz bilishi uchun):", kb);
}

// Dars xulosasi tasdig'i (ls:<prompt_id>:ok | no | pk:<daraja> | n:<daraja>.<dars>) — laoshi botdan tasdiqlaydi
async function handleLs(cq: any) {
  const mt = String(cq.data || '').match(/^ls:(\d+):(.+)$/);
  const { data: r } = await sb.rpc('_lp_cb', { p_id: +mt![1], p_chat: cq.from.id, p_act: mt![2] });
  if (!r || !r.ok) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: r?.msg || 'Xato', show_alert: true }); return; }
  await tg('answerCallbackQuery', { callback_query_id: cq.id });
  if (cq.message && r.edit) await tg('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: r.edit, parse_mode: 'HTML', ...(r.kb ? { reply_markup: r.kb } : {}) });
  for (const x of r.extra || []) await tg('sendMessage', { chat_id: cq.from.id, text: x.text, parse_mode: 'HTML', disable_web_page_preview: true, ...(x.kb ? { reply_markup: x.kb } : {}) });
  if (r.extra) await sb.rpc('_kick_notify');
}

// 🧠 Zaif so'zlar (wk:<id>:send|skip) — laoshi guruhga takrorlash o'yinini yuboradi yoki o'tkazib yuboradi
async function handleWk(cq: any) {
  const mt = String(cq.data || '').match(/^wk:(\d+):(send|skip)$/);
  const { data: r } = await sb.rpc('_wk_cb', { p_id: +mt![1], p_chat: cq.from.id, p_act: mt![2] });
  if (!r || !r.ok) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: r?.msg || 'Xato', show_alert: true }); return; }
  await tg('answerCallbackQuery', { callback_query_id: cq.id });
  if (cq.message) await tg('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: String(cq.message.text || '') + '\n\n' + r.append, disable_web_page_preview: true });
}

// /test — guruhda: daraja (HSK 1–6) → dars testlari ro'yxati → bosilgan test havolasi guruhga yuboriladi.
// Menyu yopilmaydi: ketma-ket bir nechta test yuborish mumkin. Faqat guruh admini yoki shu guruh laoshisi (Telegrami botga ulangan).
async function ztAllowed(chat: number, from: any) {
  if (await isGroupAdmin({ chat: { id: chat }, from })) return true;
  const { data } = await sb.rpc('_zt_teacher', { p_chat: chat, p_from: from?.id ?? 0 });
  return !!data;
}
const ztLevelsKb = async () => {
  const { data } = await sb.from('zl_tests').select('level');
  const n: Record<number, number> = {}; (data || []).forEach((x: any) => n[x.level] = (n[x.level] || 0) + 1);
  const b = [1, 2, 3, 4, 5, 6].map(l => ({ text: `HSK ${l}${n[l] ? ' · ' + n[l] : ''}`, callback_data: `zt:L:${l}` }));
  return { inline_keyboard: [b.slice(0, 3), b.slice(3), [{ text: '✖ Yopish', callback_data: 'zt:x' }]] };
};
async function ztStart(m: any) {
  const chat = m.chat.id;
  await tg('deleteMessage', { chat_id: chat, message_id: m.message_id });
  if (!(await ztAllowed(chat, m.from ?? (m.sender_chat ? { id: 0 } : null)) && !(m.sender_chat && m.sender_chat.id === chat))) {
    await tg('sendMessage', { chat_id: chat, text: '⛔ /test — faqat guruh admini yoki shu guruh laoshisi uchun.' }); return;
  }
  await tg('sendMessage', { chat_id: chat, text: '🧪 <b>Test yuborish · 测试</b>\nQaysi daraja?', parse_mode: 'HTML', reply_markup: await ztLevelsKb() });
}
async function handleZt(cq: any) {
  const d = String(cq.data || ''), msg = cq.message; if (!msg) return;
  const chat = msg.chat.id;
  if (!(await ztAllowed(chat, cq.from))) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: '⛔ Faqat guruh admini yoki laoshi', show_alert: true }); return; }
  if (d === 'zt:x') { await tg('answerCallbackQuery', { callback_query_id: cq.id }); await tg('deleteMessage', { chat_id: chat, message_id: msg.message_id }); return; }
  let mt = d.match(/^zt:L:(\d)$/);
  if (mt) {
    const lv = +mt[1];
    await tg('answerCallbackQuery', { callback_query_id: cq.id });
    if (!lv) { await tg('editMessageText', { chat_id: chat, message_id: msg.message_id, text: '🧪 <b>Test yuborish · 测试</b>\nQaysi daraja?', parse_mode: 'HTML', reply_markup: await ztLevelsKb() }); return; }
    const { data } = await sb.from('zl_tests').select('id, lesson, title').eq('level', lv).order('lesson');
    const L = data || [], rows: any[] = [];
    for (let i = 0; i < L.length; i += 3) rows.push(L.slice(i, i + 3).map((x: any) => ({ text: `${x.lesson}-dars`, callback_data: `zt:t:${x.id}` })));
    rows.push([{ text: '⬅️ Darajalar', callback_data: 'zt:L:0' }, { text: '✖ Yopish', callback_data: 'zt:x' }]);
    await tg('editMessageText', { chat_id: chat, message_id: msg.message_id, parse_mode: 'HTML', reply_markup: { inline_keyboard: rows },
      text: `🧪 <b>HSK ${lv} — testlar</b>\n` + (L.length ? 'Testni bosing — havolasi guruhga yuboriladi. Menyu yopilmaydi, yana yuborish mumkin.' : 'Bu darajada hali test yo\'q.') });
    return;
  }
  mt = d.match(/^zt:t:([A-Za-z0-9_-]{1,40})$/);
  if (mt) {
    const { data: x } = await sb.from('zl_tests').select('level, lesson, title').eq('id', mt[1]).maybeSingle();
    if (!x) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Test topilmadi', show_alert: true }); return; }
    const title = String(x.title || `HSK ${x.level} / ${x.lesson}-dars`).replace(/[<>&]/g, '');
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `📝 <b>${title}</b> — test\n\n👇 Tugmani bosing va HSK Xotira'da yeching. Natija ustozga boradi.`,
      reply_markup: { inline_keyboard: [[{ text: '▶ Testni boshlash', url: `${APP}#ztr/${x.level}-${x.lesson}` }]] } });
    await tg('answerCallbackQuery', { callback_query_id: cq.id, text: '✅ Yuborildi: ' + title });
    return;
  }
  await tg('answerCallbackQuery', { callback_query_id: cq.id });
}

// /zuoye tugmalari (zy:<id>:L<daraja> | n<dars> | b | x)
async function handleZy(cq: any) {
  const mt = String(cq.data || '').match(/^zy:(\d+):(\w+)$/);
  const admin = cq.message ? await isGroupAdmin({ chat: cq.message.chat, from: cq.from }) : false;   // boshqa guruh adminlari ham bosa oladi
  const { data: r } = await sb.rpc('_zy_cb', { p_id: +mt![1], p_from: cq.from.id, p_act: mt![2], p_admin: admin });
  if (!r || !r.ok) { await tg('answerCallbackQuery', { callback_query_id: cq.id, text: r?.msg || 'Xato', show_alert: true }); return; }
  await tg('answerCallbackQuery', { callback_query_id: cq.id, ...(r.notify ? { text: '✅ Yuborildi' } : {}) });
  if (!cq.message) return;
  if (r.delete) { await tg('deleteMessage', { chat_id: cq.message.chat.id, message_id: cq.message.message_id }); return; }
  await tg('editMessageText', { chat_id: cq.message.chat.id, message_id: cq.message.message_id, text: r.edit, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: r.kb });
  if (r.notify) await sb.rpc('_kick_notify');
}
const CMDS_V = '7';
// Buyruqlar menyusi tg-laoshi'da saqlanadi (yangi buyruq qo'shilganda faqat o'sha funksiya yangilanadi)
async function setCommands() {
  const r = await fetch(SB_URL + '/functions/v1/tg-laoshi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: await getSecret('cron_key'), action: 'cmds' }) });
  if (r.ok) await setSecret('cmds_v', CMDS_V);
}

// tg-laoshi'ga yo'naltirish (laoshi paneli va /lianjie alohida funksiyada)
async function delegate(u: any) {
  const d = String(u.callback_query?.data || ''), m = u.message, txt = String(m?.text || '').trim();
  // tg-notify o'zi bajaradigan buyruqlardan boshqasi (va yangi a'zolar, lj: tugmalari) — tg-laoshi'ga
  const OWN = /^\/(start|stop|ulash|uzish|zuoye|ulanish|test)(?:@\w+)?(\s|$)/;
  let go = (!!d && !/^(zy|zt|ls|ap|ar|gk):/.test(d)) || !!m?.new_chat_members || (txt.startsWith('/') && !OWN.test(txt)) || (m?.chat?.type === 'private' && !!m?.reply_to_message);
  if (!go && m?.chat?.type === 'private' && !/^\/start/.test(txt)) {   // matn ham, fayl/rasm/ovoz ham (savol holatida)
    const { data: s } = await sb.from('tg_state').select('expires_at').eq('k', 'st:' + m.chat.id).maybeSingle();
    go = !!s && new Date(s.expires_at).getTime() > Date.now();
  }
  if (!go) return false;
  await fetch(SB_URL + '/functions/v1/tg-laoshi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: await getSecret('cron_key'), update: u }) });
  return true;
}

// ✅ «Tanishdim» (gk:<post_id>) — guruh e'loni ostidagi tugma; kim bosgani Kabinetda (botga ulanmaganlar ham: id, ism, username)
async function handleAck(cq: any) {
  const id = String(cq.data).slice(3), chat = cq.message?.chat?.id, f = cq.from || {};
  if (!/^[0-9a-f-]{36}$/.test(id) || !chat || f.is_bot) { await tg('answerCallbackQuery', { callback_query_id: cq.id }); return; }
  const [{ data: gc }, { data: st }] = await Promise.all([
    sb.from('group_chats').select('group_code').eq('chat_id', chat).maybeSingle(),
    sb.from('student_tg').select('student_id').eq('chat_id', f.id).maybeSingle()]);
  const name = [f.first_name, f.last_name].filter(Boolean).join(' ').slice(0, 120);
  const { data: old } = await sb.from('gp_ack').select('at').eq('post_id', id).eq('user_id', f.id).maybeSingle();
  if (!old) await sb.from('gp_ack').insert({ post_id: id, user_id: f.id, code: gc?.group_code ?? null, chat_id: chat, name, username: f.username ?? null, student_id: st?.student_id ?? null });
  await tg('answerCallbackQuery', { callback_query_id: cq.id, text: old ? '✅ Siz allaqachon tanishgansiz' : '✅ Rahmat! Tanishganingiz qayd etildi' });
  if (old) return;
  const { count } = await sb.from('gp_ack').select('user_id', { count: 'exact', head: true }).eq('post_id', id);
  const kb = (cq.message.reply_markup?.inline_keyboard || []).map((row: any[]) => row.map((b: any) => b.callback_data === cq.data ? { text: '✅ Tanishdim · ' + (count || 1), callback_data: cq.data } : b));
  await tg('editMessageReplyMarkup', { chat_id: chat, message_id: cq.message.message_id, reply_markup: { inline_keyboard: kb } });
}

// 🗳 So'rovnoma ovozi (poll_answer) — Kabinetda kim nimaga ovoz bergani; ovozni qaytarib olsa o'chadi
async function handlePollAnswer(pa: any) {
  const u = pa.user; if (!u || u.is_bot || !pa.poll_id) return;
  const { data: p } = await sb.from('tg_polls').select('id').eq('poll_id', String(pa.poll_id)).maybeSingle();
  if (!p) return;
  if (!pa.option_ids?.length) { await sb.from('tg_poll_votes').delete().eq('poll_id', String(pa.poll_id)).eq('user_id', u.id); return; }
  const { data: st } = await sb.from('student_tg').select('student_id').eq('chat_id', u.id).maybeSingle();
  await sb.from('tg_poll_votes').upsert({ poll_id: String(pa.poll_id), user_id: u.id, name: [u.first_name, u.last_name].filter(Boolean).join(' ').slice(0, 120), username: u.username ?? null, student_id: st?.student_id ?? null, opts: pa.option_ids, at: new Date().toISOString() });
}

async function handleUpdate(u: any) {
  if (u.poll_answer) return await handlePollAnswer(u.poll_answer);
  if (u.callback_query && /^gk:/.test(String(u.callback_query.data || ''))) return await handleAck(u.callback_query);
  if (u.callback_query && /^wk:\d+:(send|skip)$/.test(String(u.callback_query.data || ''))) return await handleWk(u.callback_query);
  const join=u.message;
  const pair=String(join?.text||'').trim().match(/^\/kochir(?:@\w+)?\s+([a-f0-9]{32})$/i);
  if(pair&&join.chat?.id<0){
    await tg('deleteMessage',{chat_id:join.chat.id,message_id:join.message_id}).catch(()=>null);
    const ok=!join.sender_chat&&join.from?.id>0&&!join.from.is_bot&&(await sb.rpc('_zl_pair',{p_chat:join.chat.id,p_actor:join.from.id,p_token:pair[1].toUpperCase(),p_title:String(join.chat.title||'')})).data===true;
    return await tg('sendMessage',{chat_id:join.chat.id,text:ok?'So‘rov olindi. Admin kabinetda tasdiqlagach guruh ko‘chadi.':'Tasdiqlanmadi. Biriktirilgan laoshi va kod muddatini tekshiring.'});
  }
  if(join?.chat?.id<0){
    const left=join.left_chat_member;
    if(left&&!left.is_bot)await sb.rpc('_zl_membership',{p_chat:join.chat.id,p_actor:left.id,p_present:false});
    const members=(join.new_chat_members||[]).filter((x:any)=>!x.is_bot);
    if(members.length)await sb.from('zl_departures').delete().eq('chat_id',join.chat.id).in('actor',members.map((x:any)=>x.id));
  }
  if(join?.chat?.id<0&&join.new_chat_members?.some((x:any)=>x.is_bot&&String(x.id)===TOKEN.split(':')[0])){
    return await inviteTeacher(join.chat.id,String(join.chat.title||''),join.sender_chat?0:join.from?.id||0);
  }
  if (await delegate(u)) return;
  if (u.callback_query && /^zy:/.test(String(u.callback_query.data || ''))) return await handleZy(u.callback_query);
  if (u.callback_query && /^zt:/.test(String(u.callback_query.data || ''))) return await handleZt(u.callback_query);
  if (u.callback_query && /^ls:/.test(String(u.callback_query.data || ''))) return await handleLs(u.callback_query);
  if (u.callback_query) return await handleCb(u.callback_query);
  const m = u.message; if (!m || !m.text) return;
  if (m.chat?.type === 'group' || m.chat?.type === 'supergroup') return await handleGroup(m);
  if (m.chat?.type !== 'private') return;
  const chat = m.chat.id, txt = String(m.text).trim();
  const invite=txt.match(/^\/start(?:@\w+)?\s+link_(\d{1,16})$/);
  if(invite&&Number.isSafeInteger(+invite[1])&&+invite[1]>0){
    const group=await tg('getChat',{chat_id:-Number(invite[1])});
    if(group.ok)return await inviteTeacher(-Number(invite[1]),String(group.result.title||''),chat,true);
    return;
  }
  // 🔐 /start s_…, p_…, KOD: xato kodlar ham soatiga 6 urinish hisobiga kiradi, to'g'risi hisobdan chiqadi
  const linkTry = async () => {
    const { data: ok } = await sb.rpc('_tg_try', { p_chat: chat });
    if (!ok) await tg('sendMessage', { chat_id: chat, text: "⏳ Juda ko'p urinish. 1 soatdan keyin qayta urinib ko'ring." });
    return !!ok;
  };
  const sm = txt.match(/^\/start(?:@\w+)?\s+s_([a-z0-9]{8,24})$/);
  if (sm) {
    if (!await linkTry()) return;
    const { data: st } = await sb.from('student_tg').select('student_id, link_at').eq('link_code', sm[1]).maybeSingle();
    if (!st || Date.now() - new Date(st.link_at).getTime() > 7 * 24 * 3600e3) { await tg('sendMessage', { chat_id: chat, text: "❌ Havola eskirgan. HSK Xotira → Profil → «Telegram bot» dan qayta ulang yoki ustozingizdan yangi havola so'rang." }); return; }
    await sb.from('student_tg').update({ chat_id: chat, link_code: null, linked_at: new Date().toISOString(), blocked_chat: null, blocked_at: null, last_ok: new Date().toISOString() }).eq('student_id', st.student_id);
    await sb.rpc('_tg_ok', { p_chat: chat });
    const { data: s1 } = await sb.from('students').select('name').eq('id', st.student_id).maybeSingle();
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `✅ Salom${s1 ? ', <b>' + String(s1.name).replace(/[<>]/g, '') + '</b>' : ''}! HSK Xotira boti ulandi 🐶\n\nEndi sizga keladi:\n• 🔔 kechqurun eslatma — agar o'sha kuni mashq qilmagan bo'lsangiz\n• 🎁 ustozingizdan sovg'a kelganda\n• 🎙 yangi ustoz diktanti va 📝 uyga vazifa\n• 📚 darsdan keyin — bugun nima o'tildi\n• 🏆 kunlik chellenj natijangiz\n\nO'chirish: /stop` });
    return;
  }
  const pm = txt.match(/^\/start(?:@\w+)?\s+p_([a-z0-9]{8,24})$/);
  if (pm) {
    if (!await linkTry()) return;
    const tok = pm[1];
    const { data: pt } = await sb.from('parent_tokens').select('student_id').eq('token', tok).maybeSingle();
    if (!pt) { await tg('sendMessage', { chat_id: chat, text: "❌ Havola noto'g'ri yoki eskirgan. Farzandingiz yoki o'qituvchidan yangi havola so'rang." }); return; }
    await sb.rpc('_tg_ok', { p_chat: chat });
    await sb.from('parent_chats').upsert({ token: tok, chat_id: chat });
    const { data: tx } = await sb.rpc('_parent_week_text', { sid: pt.student_id });
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "✅ Ulandi! Endi har yakshanba kechqurun farzandingizning HSK Xotira'dagi haftalik hisoboti shu yerga keladi.\n\nTo'liq sahifa: " + APP + '#parent/' + tok + "\nO'chirish: /stop" });
    if (tx) await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: tx, disable_web_page_preview: true });
    return;
  }
  const mm = txt.match(/^\/start(?:@\w+)?\s+([A-Za-z0-9]{6,12})$/);
  if (mm) {
    if (!await linkTry()) return;
    const code = mm[1].toUpperCase();
    const { data: l } = await sb.from('tg_links').select('teacher_id, link_at').eq('link_code', code).maybeSingle();
    if (!l || Date.now() - new Date(l.link_at).getTime() > 24 * 3600e3) {
      await tg('sendMessage', { chat_id: chat, text: "❌ Kod topilmadi yoki eskirgan. O'qituvchi panelida «Telegramni ulash» tugmasini qayta bosing." });
      return;
    }
    await sb.rpc('_tg_ok', { p_chat: chat });
    await sb.from('tg_links').update({ chat_id: chat, link_code: null, linked_at: new Date().toISOString() }).eq('teacher_id', l.teacher_id);
    const { data: t } = await sb.from('teachers').select('name').eq('id', l.teacher_id).maybeSingle();
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `✅ <b>HSK Xotira</b> o'qituvchi paneli ulandi${t ? ' (' + t.name + ')' : ''}.\n\nEndi sizga keladi:\n• o'quvchi uyga vazifani to'liq bajarganda\n• talaffuz chempionatiga yuborilgan ovozlar 🎤\n• har kuni kechqurun 3 kundan beri mashq qilmaganlar ro'yxati\n\nO'chirish: /stop` });
    return;
  }
  if (/^\/stop/.test(txt)) {
    await sb.from('tg_links').update({ chat_id: null }).eq('chat_id', chat);
    await sb.from('parent_chats').delete().eq('chat_id', chat);
    await sb.from('student_tg').update({ chat_id: null, blocked_chat: null }).eq('chat_id', chat);
    await tg('sendMessage', { chat_id: chat, text: "🔕 Xabarnomalar o'chirildi." });
    return;
  }
  // O'quvchi Laoshi Zhuli kodini yozadi -> botga ulanadi
  if (!txt.startsWith('/') && /^[A-Za-z0-9 -]{4,14}$/.test(txt)) {
    const code = txt.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4 || code.length > 12) return;
    const { data: okTry } = await sb.rpc('_tg_try', { p_chat: chat });
    if (!okTry) { await tg('sendMessage', { chat_id: chat, text: "⏳ Juda ko'p urinish. 1 soatdan keyin qayta urinib ko'ring yoki ustozingizdan kodni so'rang." }); return; }
    const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, '0')).join('');
    let c = null, r = null, gid = '';
    try {
      c = await fbGet('codes/' + await sha('code:' + code));
      gid = c && typeof c.g === 'string' && /^[A-Za-z0-9_-]{3,40}$/.test(c.g) ? c.g : '';
      r = gid ? await fbGet('roster/' + gid + '/' + await sha(gid + ':' + code)) : null;
    } catch (_) {   // server xatosi — urinish hisoblanmaydi
      await sb.rpc('_tg_ok', { p_chat: chat });
      await tg('sendMessage', { chat_id: chat, text: "⚠️ Hozir tekshirib bo'lmadi. Birozdan keyin kodni qayta yuboring." }); return;
    }
    if (!r || typeof r.s !== 'string') { await tg('sendMessage', { chat_id: chat, text: "❌ Bunday kod topilmadi. Laoshi Zhuli'ga (test va HSK Xotira'ga) kiradigan shaxsiy kodingizni yozing — ustozingizdan so'rashingiz mumkin." }); return; }
    const { data: L } = await sb.rpc('_tg_link_code', { p_gid: gid, p_sid: r.s, p_name: String(r.n || ''), p_chat: chat });
    if (!L?.ok) { await tg('sendMessage', { chat_id: chat, text: "❌ Ulab bo'lmadi. Ustozingizga xabar bering." }); return; }
    await sb.rpc('_tg_ok', { p_chat: chat });
    const e = (x: string) => String(x || '').replace(/[<>&]/g, '');
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: `✅ <b>${e(L.name)}</b>, siz botga ulandingiz!${L.again ? '' : ' 🎁 HSK Xotira\'da sizga 50 suyak!'}\n👥 ${e(L.group)} · guruhda ulanganlar: ${L.n_ok}/${L.n_all}\n\nEndi sizga keladi:\n• 📚 darsdan keyin — bugun nima o'tildi\n• 📝 uyga vazifa va 🎙 diktantlar\n• 🔔 eslatmalar va 🎁 ustoz sovg'alari\n\nO'chirish: /stop` });
    return;
  }
  if (/^\/start(?:@\w+)?(\s+kod)?$/.test(txt) || !txt.startsWith('/')) {
    await tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: "👋 Salom! Bu — <b>HSK Xotira</b> boti 🐶\n\n<b>O'quvchi</b> bo'lsangiz: Laoshi Zhuli'dagi shaxsiy <b>kodingizni</b> yozib yuboring (masalan: <code>AB12CD</code>) — bot sizni guruhingizga ulaydi va 🎁 50 suyak beradi." });
    return;
  }
  if (/^\/start/.test(txt)) {
    await tg('sendMessage', { chat_id: chat, text: "Salom! Bu — HSK Xotira boti. O'quvchilar ilovadagi Profil → «Telegram bot», o'qituvchilar panel orqali, ota-onalar esa hisobot sahifasidagi «Telegramda ulash» tugmasi orqali ulanadi." });
  }
}

function b64bytes(s: string) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }

// ---- WebM (Opus) -> Ogg (Opus): Chrome yozuvlarini Telegram ovozli xabariga aylantirish ----
function vint(b: Uint8Array, p: number, keep: boolean) {
  const f = b[p]; let len = 1, m = 0x80; while (len <= 8 && !(f & m)) { len++; m >>= 1; }
  if (len > 8) throw new Error('vint');
  let v = keep ? f : (f & (m - 1)); let allOnes = (f & (m - 1)) === m - 1;
  for (let i = 1; i < len; i++) { v = v * 256 + b[p + i]; if (b[p + i] !== 0xff) allOnes = false; }
  return { v, len, unknown: !keep && allOnes };
}
function webmOpus(b: Uint8Array) {
  const MASTER = new Set([0x18538067, 0x1F43B675, 0x1654AE6B, 0xAE, 0xA0]);
  let head: Uint8Array | null = null; const frames: Uint8Array[] = []; let p = 0;
  while (p < b.length - 2) {
    const id = vint(b, p, true); const sz = vint(b, p + id.len, false); const ds = p + id.len + sz.len;
    if (MASTER.has(id.v)) { p = ds; continue; }
    if (sz.unknown) { p = ds; continue; }
    const end = Math.min(b.length, ds + sz.v);
    if (id.v === 0x63A2) head = b.slice(ds, end);
    else if (id.v === 0xA3 || id.v === 0xA1) {
      const tn = vint(b, ds, false); const hp = ds + tn.len + 3; const flags = b[ds + tn.len + 2];
      if ((flags & 0x06) === 0 && hp < end) frames.push(b.slice(hp, end));
    }
    p = end;
  }
  return { head, frames };
}
const OGG_T = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let r = i << 24; for (let k = 0; k < 8; k++) r = (r & 0x80000000) ? ((r << 1) ^ 0x04c11db7) : (r << 1); t[i] = r >>> 0; } return t; })();
function oggPage(pkt: Uint8Array, granule: number, seq: number, flags: number) {
  const segs: number[] = []; let n = pkt.length; while (n >= 255) { segs.push(255); n -= 255; } segs.push(n);
  const h = new Uint8Array(27 + segs.length); const dv = new DataView(h.buffer);
  h.set([0x4f, 0x67, 0x67, 0x53], 0); h[4] = 0; h[5] = flags;
  dv.setUint32(6, granule % 4294967296, true); dv.setUint32(10, Math.floor(granule / 4294967296), true);
  dv.setUint32(14, 0x48534b58, true); dv.setUint32(18, seq, true); h[26] = segs.length; h.set(segs, 27);
  const page = new Uint8Array(h.length + pkt.length); page.set(h); page.set(pkt, h.length);
  let c = 0; for (let i = 0; i < page.length; i++) c = ((c << 8) ^ OGG_T[((c >>> 24) ^ page[i]) & 255]) >>> 0;
  new DataView(page.buffer).setUint32(22, c, true);
  return page;
}
function opusSamples(f: Uint8Array) {
  if (!f.length) return 0; const toc = f[0], cfg = toc >> 3;
  const ms = cfg < 12 ? [10, 20, 40, 60][cfg % 4] : cfg < 16 ? [10, 20][cfg % 2] : [2.5, 5, 10, 20][cfg % 4];
  const c = toc & 3; const n = c === 0 ? 1 : c < 3 ? 2 : (f[1] & 0x3f);
  return Math.round(n * ms * 48);
}
function webmToOgg(b: Uint8Array): Uint8Array | null {
  try {
    const { head, frames } = webmOpus(b); if (!frames.length) return null;
    let H = head && head.length >= 19 && String.fromCharCode(...head.slice(0, 8)) === 'OpusHead' ? head : null;
    if (!H) { H = new Uint8Array(19); H.set(new TextEncoder().encode('OpusHead')); H[8] = 1; H[9] = 1; new DataView(H.buffer).setUint16(10, 312, true); new DataView(H.buffer).setUint32(12, 48000, true); }
    const pre = new DataView(H.buffer, H.byteOffset).getUint16(10, true);
    const vendor = new TextEncoder().encode('hsk-xotira');
    const tags = new Uint8Array(8 + 4 + vendor.length + 4); tags.set(new TextEncoder().encode('OpusTags')); new DataView(tags.buffer).setUint32(8, vendor.length, true); tags.set(vendor, 12);
    const pages: Uint8Array[] = [oggPage(H, 0, 0, 0x02), oggPage(tags, 0, 1, 0)];
    let g = pre, seq = 2;
    frames.forEach((f, i) => { g += opusSamples(f); pages.push(oggPage(f, g, seq++, i === frames.length - 1 ? 0x04 : 0)); });
    const out = new Uint8Array(pages.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of pages) { out.set(x, o); o += x.length; }
    return out;
  } catch (_) { return null; }
}

async function sendVoice(chat: number, vid: number, caption: string) {
  const { data: v } = await sb.from('voice_entries').select('audio, mime, secs').eq('id', vid).maybeSingle();
  if (!v) return { ok: true, skipped: true };
  const mime = String(v.mime || 'audio/webm'), bytes = b64bytes(v.audio);
  const base = { chat_id: String(chat), caption, parse_mode: 'HTML' };
  if (/ogg/.test(mime)) return await tgFile('sendVoice', 'voice', { ...base, duration: String(v.secs || 0) }, bytes, 'talaffuz.ogg', 'audio/ogg');
  if (/webm/.test(mime)) { const ogg = webmToOgg(bytes); if (ogg) { const r = await tgFile('sendVoice', 'voice', { ...base, duration: String(v.secs || 0) }, ogg, 'talaffuz.ogg', 'audio/ogg'); if (r.ok) return r; } }
  if (/mp4|m4a|aac|mpeg/.test(mime)) return await tgFile('sendAudio', 'audio', { ...base, duration: String(v.secs || 0), title: 'Talaffuz' }, bytes, 'talaffuz.m4a', 'audio/mp4');
  return await tgFile('sendDocument', 'document', base, bytes, 'talaffuz.webm', 'audio/webm');
}
// Doska rasmi: bitta rasm ko'p odamga — birinchi yuborishdan keyin Telegram file_id qayta ishlatiladi
const photoIds: Record<number, string> = {};
async function sendPhoto(chat: number | string, pid: number, caption: string, markup?: any) {
  const rm = markup ? { reply_markup: markup } : {};
  if (photoIds[pid]) return await tg('sendPhoto', { chat_id: chat, photo: photoIds[pid], caption, parse_mode: 'HTML', ...rm });
  const { data: p } = await sb.from('lesson_photos').select('data, mime').eq('id', pid).maybeSingle();
  if (!p) return { ok: true, skipped: true };
  const r = await tgFile('sendPhoto', 'photo', { chat_id: String(chat), caption, parse_mode: 'HTML', ...(markup ? { reply_markup: JSON.stringify(markup) } : {}) }, b64bytes(p.data), 'doska.jpg', p.mime || 'image/jpeg');
  if (r.ok && r.result?.photo?.length) photoIds[pid] = r.result.photo[r.result.photo.length - 1].file_id;
  return r;
}

async function run() {
  if (!(await getSecret('bot_username')) || (await getSecret('webhook_ok')) !== '1') await setup();
  if ((await getSecret('cmds_v')) !== CMDS_V) await setCommands();
  await sb.rpc('_notify_collect');
  const gate=await sb.rpc('zl_auto_open');
  if(gate.error||gate.data!==true)return {ok:!gate.error,paused:true};
  const {data:q,error:queueError}=await sb.rpc('_zl_batch');
  if(queueError)return {ok:false,error:'queue'};
  let sent = 0; const okChats = new Set<number>();
  for (const it of q ?? []) {
    // Claim each item immediately before delivery. Paused or already claimed rows cannot be sent twice.
    const {data:claimed}=await sb.from('notify_queue').update({tries:96}).eq('id',it.id).is('sent_at',null).eq('tries',it.tries).select('id,chat_id').maybeSingle();
    if(!claimed)continue;
    it.chat_id=claimed.chat_id;
    let chat = it.chat_id as number | string | null;
    if (it.to_channel) chat = (await getSecret('channel_id')) || '@xiaogou_hsk';
    if (!chat && it.teacher_id) { const { data: l } = await sb.from('tg_links').select('chat_id').eq('teacher_id', it.teacher_id).maybeSingle(); chat = l?.chat_id ?? null; }
    if (!chat) { await sb.from('notify_queue').update({ sent_at: new Date().toISOString(), tries: 99 }).eq('id', it.id); continue; }
    const r = it.kb?.zlNotice ? await fetch(SB_URL+'/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:await getSecret('cron_key'),action:'deliverNotice',card:it.kb.zlNotice,chat})}).then(r=>r.json()).catch(()=>({ok:false}))
      : it.voice_id ? await sendVoice(chat as number, it.voice_id, it.text)
      : it.photo_id ? await sendPhoto(chat, it.photo_id, it.text, it.kb || (it.btn_url ? { inline_keyboard: [[{ text: it.btn_text || 'Ochish', url: it.btn_url }]] } : undefined))
      : await tg('sendMessage', { chat_id: chat, text: it.text, parse_mode: 'HTML', disable_web_page_preview: !it.preview, ...(it.kb ? { reply_markup: it.kb } : it.btn_url ? { reply_markup: { inline_keyboard: [[{ text: it.btn_text || 'Ochish', url: it.btn_url }]] } } : {}) });
    if(r.skipped){await sb.from('notify_queue').update({sent_at:new Date().toISOString(),tries:99}).eq('id',it.id);continue}
    if (r.ok) { sent++; if (it.chat_id) okChats.add(it.chat_id); await sb.from('notify_queue').update({ sent_at: new Date().toISOString(), tries:it.tries }).eq('id', it.id); }
    else {
      await sb.from('notify_queue').update({ tries: (it.tries ?? 0) + 1 }).eq('id', it.id);
      if ((r.error_code === 403 || (r.error_code === 400 && /chat not found/i.test(r.description || ''))) && !it.to_channel) {
        if (it.chat_id) { await sb.from('parent_chats').delete().eq('chat_id', it.chat_id); await markBlocked(it.chat_id); await sb.from('group_chats').update({ chat_id: null }).eq('chat_id', it.chat_id); }
        else await sb.from('tg_links').update({ chat_id: null }).eq('teacher_id', it.teacher_id);
      }
    }
  }
  if (okChats.size) await sb.from('student_tg').update({ last_ok: new Date().toISOString() }).in('chat_id', [...okChats]);
  await sb.from('notify_queue').delete().not('sent_at','is',null).lt('created_at', new Date(Date.now() - 30 * 864e5).toISOString());
  return { ok: true, sent, pending: (q ?? []).length - sent };
}
// O'quvchi botni bloklagan (403): chat_id saqlab qo'yiladi — blokdan chiqarsa, kunlik tekshiruv o'zi qayta ulaydi
async function markBlocked(chat: number) {
  await sb.from('student_tg').update({ chat_id: null, blocked_chat: chat, blocked_at: new Date().toISOString() }).eq('chat_id', chat);
}
// Kunlik tekshiruv: ulangan va bloklagan o'quvchilarga ko'rinmas «typing» belgisi — 403 bo'lsa bloklagan, ok bo'lsa ochiq
async function tgCheck() {
  const { data: rows } = await sb.from('student_tg').select('student_id, chat_id, blocked_chat').or('chat_id.not.is.null,blocked_chat.not.is.null');
  let ok = 0, blocked = 0, restored = 0, other = 0;
  for (const x of rows ?? []) {
    const chat = x.chat_id ?? x.blocked_chat;
    const r = await tg('sendChatAction', { chat_id: chat, action: 'typing' });
    if (r.ok) {
      ok++;
      if (!x.chat_id) { restored++; await sb.from('student_tg').update({ chat_id: chat, blocked_chat: null, blocked_at: null, last_ok: new Date().toISOString() }).eq('student_id', x.student_id); }
      else await sb.from('student_tg').update({ last_ok: new Date().toISOString() }).eq('student_id', x.student_id);
    } else if (r.error_code === 403 || (r.error_code === 400 && /chat not found/i.test(r.description || ''))) {
      blocked++; if (x.chat_id) await sb.from('student_tg').update({ chat_id: null, blocked_chat: chat, blocked_at: new Date().toISOString() }).eq('student_id', x.student_id);
    } else other++;
    await new Promise((res) => setTimeout(res, 60));
  }
  const out = { at: new Date().toISOString(), total: (rows ?? []).length, ok, blocked, restored, other };
  await setSecret('tg_check', JSON.stringify(out));
  return { ok: true, ...out };
}

async function dc(kind: 'morning' | 'evening') {
  const channel = (await getSecret('channel_id')) || '@xiaogou_hsk';
  const { data: text } = await sb.rpc('_dc_text', { p_kind: kind });
  if (!text) { await setSecret('dc_last', JSON.stringify({ at: new Date().toISOString(), kind, ok: true, note: 'no_results' })); return { ok: true, skipped: true }; }
  const btn = kind === 'morning' ? '▶️ Chellenjni boshlash' : "🎮 HSK Xotira'da mashq qilish";
  const r = await tg('sendMessage', { chat_id: channel, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: [[{ text: btn, url: APP + (kind === 'morning' ? '?dc=1#dc' : '') }]] } });
  await setSecret('dc_last', JSON.stringify({ at: new Date().toISOString(), kind, ok: !!r.ok, error: r.ok ? null : r.description }));
  return { ok: !!r.ok, r };
}

// ---- 🎧 Kunlik tinglash ----
async function ttsMp3(text: string): Promise<Uint8Array | null> {
  const srcs = [
    ...(text.length <= 190 ? ['https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=0.9&q=' + encodeURIComponent(text)] : []),
    'https://dict.youdao.com/dictvoice?le=zh&audio=' + encodeURIComponent(text),
  ];
  for (const u of srcs) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) continue;
      const b = new Uint8Array(await r.arrayBuffer());
      if (b.length > 2000) return b;
    } catch (_) { /* keyingi manba */ }
  }
  return null;
}
async function listen() {
  const channel = (await getSecret('channel_id')) || '@xiaogou_hsk';
  const { data: p } = await sb.rpc('_listen_post');
  if (!p) return { ok: true, skipped: 'no_item' };
  if (p.posted) return { ok: true, skipped: 'posted' };
  const e = (s: string) => String(s ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string));
  const dd = String(p.day).slice(8, 10) + '.' + String(p.day).slice(5, 7);
  const L = ['A', 'B', 'C', 'D'];
  const y = p.yday;
  let cap = `🎧 <b>Kunlik tinglash</b> · ${dd} · HSK ${p.level}${p.kind === 'read' ? ' · 📖 qisqa matn' : ''}\n\n` +
    `Audioni tinglang va javob bering:\n❓ <b>${e(p.q)}</b>\n` + (p.opts as string[]).map((o, i) => `${L[i]}) ${e(o)}`).join('\n') +
    `\n\n👇 Javobni ilovada belgilang — to'g'ri javobga <b>+10 XP</b>. To'g'ri javob ertaga shu yerda.`;
  if (y) cap += `\n\n✅ Kechagi javob: <b>${y.letter}</b> — ${e(y.opt)}` + (y.text ? `\n${e(y.text)} (${e(y.pinyin)})` : '') +
    (y.n ? `\n👥 ${y.n} kishi javob berdi, ${Math.round(100 * y.ok / y.n)}% to'g'ri` : '');
  if (cap.length > 1000) cap = cap.slice(0, 997) + '…';
  const kb = JSON.stringify({ inline_keyboard: [[{ text: '🎧 Javob berish (+10 XP)', url: APP + '#listen' }]] });
  const mp3 = await ttsMp3(p.text);
  const r = mp3
    ? await tgFile('sendAudio', 'audio', { chat_id: String(channel), caption: cap, parse_mode: 'HTML', title: 'Kunlik tinglash ' + dd, performer: 'HSK Xotira', reply_markup: kb }, mp3, `tinglash-${p.day}.mp3`, 'audio/mpeg')
    : await tg('sendMessage', { chat_id: channel, text: cap + '\n\n🔊 Audio ilovada', parse_mode: 'HTML', reply_markup: JSON.parse(kb) });
  await sb.from('listen_days').update({ posted_at: r.ok ? new Date().toISOString() : null, post_error: r.ok ? (mp3 ? null : 'no_audio') : String(r.description || 'tg').slice(0, 200) }).eq('day', p.day);
  return { ok: !!r.ok, audio: !!mp3, error: r.ok ? null : r.description };
}

Deno.serve(async (req) => {
  try {
    if (req.method !== 'POST') return json({ ok: true, service: 'hsk-xotira tg-notify', configured: !!TOKEN });
    if (!TOKEN) return json({ ok: false, error: 'no_token' });
    const hdr = req.headers.get('x-telegram-bot-api-secret-token');
    if (hdr !== null) {
      if (hdr !== (await hookSecret())) return json({ ok: false }, 401);
      const u = await req.json(); await live(u, () => handleUpdate(u));
      return json({ ok: true });
    }
    const body = await req.json().catch(() => ({}));
    if (!body.key || body.key !== (await getSecret('cron_key'))) return json({ ok: false }, 401);
    if (body.action === 'setup') return json(await setup());
    if(['dc_morning','dc_evening','listen'].includes(body.action)){
      const gate=await sb.rpc('zl_auto_open');
      if(gate.error||gate.data!==true)return json({ok:!gate.error,paused:true});
    }
    if (body.action === 'dc_morning') return json(await dc('morning'));
    if (body.action === 'dc_evening') return json(await dc('evening'));
    if (body.action === 'listen') return json(await listen());
    if (body.action === 'tgcheck') return json(await tgCheck());
    if (body.action === 'dc_check') {
      const channel = (await getSecret('channel_id')) || '@xiaogou_hsk';
      const me = await tg('getMe', {});
      const cm = me.ok ? await tg('getChatMember', { chat_id: channel, user_id: me.result.id }) : me;
      const st = cm.ok ? cm.result.status : 'none', can = cm.ok && (st === 'creator' || (st === 'administrator' && cm.result.can_post_messages !== false));
      await setSecret('dc_admin', JSON.stringify({ at: new Date().toISOString(), status: st, can }));
      return json({ ok: true, status: st, can, error: cm.ok ? null : cm.description });
    }
    return json(await run());
  } catch (e) {
    console.error('tg-notify', (e as Error)?.name);
    return json({ ok: false, error: 'server' }, 500);
  }
});
