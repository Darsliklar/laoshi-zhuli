// 💬 Bot suhbatlari (chat/): ro'yxat, suhbat, javob yozish, guruh holati. Faqat admin.
// Botning xabar olishiga aralashmaydi: xabarlar nusxasini Cloudflare worker _bot_tap orqali yozadi, bu funksiya bazadan o'qiydi.
// Kirish: {initData} (Telegram Mini App) yoki {pin} (Kabinet sessiyasi) → 12 soatlik imzolangan {s}. Admin huquqi har so'rovda qayta tekshiriladi.
// Deploy: Supabase'dagi index.ts shu faylni commit SHA bilan import qiladi va Deno.serve(handler) chaqiradi.
import { createClient } from 'npm:@supabase/supabase-js@2';

const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const SITE = 'https://darsliklar.github.io';
const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const no = (reason: string, s = 400, extra = {}) => json({ ok: false, reason, ...extra }, s);
const enc = (s: string) => new TextEncoder().encode(s);
const hmacKey = (v: Uint8Array) => crypto.subtle.importKey('raw', v, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return await r.json();
}
async function rpc(fn: string, args: Record<string, unknown> = {}) { const { data, error } = await sb.rpc(fn, args); if (error) throw new Error(fn); return data; }

export async function tgUser(raw: unknown, token = TOKEN, now = Date.now() / 1000) {
  if (!token || typeof raw !== 'string' || raw.length > 8192) return 0;
  const q = new URLSearchParams(raw), hash = q.get('hash') || '';
  if (!/^[a-f0-9]{64}$/.test(hash) || new Set(q.keys()).size !== [...q].length) return 0;
  q.delete('hash');
  const age = now - Number(q.get('auth_date'));
  if (!Number.isFinite(age) || age > 900 || age < -30) return 0;
  const secret = await crypto.subtle.sign('HMAC', await hmacKey(enc('WebAppData')), enc(token));
  const check = [...q.keys()].sort().map((k) => k + '=' + q.get(k)).join('\n');
  if (!await crypto.subtle.verify('HMAC', await hmacKey(new Uint8Array(secret)), Uint8Array.from(hash.match(/../g)!, (v) => parseInt(v, 16)), enc(check))) return 0;
  const u = JSON.parse(q.get('user') || 'null');
  return Number.isSafeInteger(u?.id) && u.id > 0 && !u.is_bot ? u.id as number : 0;
}
const sessKey = async (token = TOKEN) => hmacKey(new Uint8Array(await crypto.subtle.digest('SHA-256', enc('bot-inbox-session:' + token))));
export async function seal(t: string, exp: number, token = TOKEN) { const p = b64(enc(JSON.stringify({ t, exp }))); return p + '.' + b64(new Uint8Array(await crypto.subtle.sign('HMAC', await sessKey(token), enc(p)))); }
export async function unseal(s: unknown, token = TOKEN, now = Date.now()) {
  if (!token || typeof s !== 'string' || !/^[\w-]{20,300}\.[\w-]{43}$/.test(s)) return null;
  const [p, h] = s.split('.');
  if (!await crypto.subtle.verify('HMAC', await sessKey(token), unb64(h), enc(p))) return null;
  const d = JSON.parse(new TextDecoder().decode(unb64(p)));
  return d.exp > now && /^[0-9a-f-]{36}$/.test(d.t) ? d.t as string : null;
}
async function who(b: any): Promise<string | null> {
  let t: string | null = null;
  if (b.s) t = await unseal(b.s).catch(() => null);
  else if (b.initData) {
    const id = await tgUser(b.initData).catch(() => 0);
    if (id) { const { data } = await sb.from('tg_links').select('teacher_id').eq('chat_id', id).limit(1).maybeSingle(); t = data?.teacher_id ?? null; }
  } else if (typeof b.pin === 'string' && b.pin.length === 64) { const { data, error } = await sb.rpc('_teacher', { p_pin: b.pin }); t = error ? null : data; }
  return t && (await rpc('_is_admin', { t })) === true ? t : null;
}

const chatId = (v: unknown) => { const n = Number(v); return Number.isSafeInteger(n) && n !== 0 ? n : 0; };
let me: any = null;
const FILES = /^(image\/(jpeg|png|webp|gif)|audio\/(ogg|mpeg|mp4|aac|x-m4a|wav)|video\/mp4)$/;

/* 📸 Mashq imtihoni varaqlarining nusxasi: laoshi o'zining zip faylini faqat O'Z chatiga oladi. Fayl hech qayerda saqlanmaydi. */
const ZIP_MAX = 20 * 1024 * 1024, ZT = new Map<string, number[]>();
async function selfZip(req: Request): Promise<Response> {
  if (Number(req.headers.get('content-length') || 0) > ZIP_MAX + 65536) return no('big', 413);
  let f: FormData; try { f = await req.formData(); } catch (_) { return no('form'); }
  const pin = f.get('pin'), z = f.get('file'), cap = String(f.get('caption') || '').slice(0, 300);
  if (!TOKEN || typeof pin !== 'string' || pin.length !== 64) return no('auth', 401);
  const { data: t, error } = await sb.rpc('_teacher', { p_pin: pin });
  if (error || !t) return no('auth', 401);
  if (!(z instanceof File) || !/^[\w-]{1,60}\.zip$/.test(z.name) || z.size < 22) return no('invalid');
  if (z.size > ZIP_MAX) return no('big', 413);
  const h = new Uint8Array(await z.slice(0, 4).arrayBuffer());
  if (h[0] !== 0x50 || h[1] !== 0x4b || h[2] !== 3 || h[3] !== 4) return no('invalid');
  const now = Date.now(), past = (ZT.get(t) || []).filter((x) => now - x < 600e3);
  if (past.length >= 15) return no('fast', 429);
  const { data: l } = await sb.from('tg_links').select('chat_id').eq('teacher_id', t).not('chat_id', 'is', null).limit(1).maybeSingle();
  if (!l?.chat_id) return no('unlinked', 409);
  ZT.set(t, [...past, now]);
  const o = new FormData(); o.set('chat_id', String(l.chat_id)); o.set('caption', cap); o.set('document', z, z.name);
  const r = await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: o })).json();
  return r.ok ? json({ ok: true }) : no(r.error_code === 403 ? 'unlinked' : 'telegram', 502);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: true, service: 'tg-inbox' });
  try {
    if ((req.headers.get('content-type') || '').startsWith('multipart/form-data')) return await selfZip(req);
    const raw = await req.text();
    if (raw.length > 20000) return no('big', 413);
    let b: any; try { b = JSON.parse(raw); } catch (_) { return no('json'); }
    if (!TOKEN || !b || typeof b !== 'object') return no('config');
    const t = await who(b);
    if (!t) return no('auth', 401);
    const chat = chatId(b.chat);

    if (b.op === 'login') return json({ ok: true, s: await seal(t, Date.now() + 12 * 3600e3) });
    if (b.op === 'sync') {
      const [list, thread] = await Promise.all([rpc('_bot_list'), chat ? rpc('_bot_thread', { p_chat: chat }) : null]);
      return json({ ok: true, list, thread });
    }
    if (b.op === 'older' && chat) return json({ ok: true, thread: await rpc('_bot_thread', { p_chat: chat, p_before: new Date(b.before).toISOString() }) });
    if (b.op === 'people') return json({ ok: true, people: await rpc('_bot_people', { p_q: String(b.q || '').slice(0, 60) }) });
    if (b.op === 'read' && chat) { await rpc('_bot_read', { p_chat: chat }); return json({ ok: true }); }
    if (b.op === 'group' && chat < 0) {
      if (!me) { const r = await tg('getMe', {}); if (r.ok) me = r.result; }
      const [g, n, m] = await Promise.all([rpc('_bot_group', { p_chat: chat }), tg('getChatMemberCount', { chat_id: chat }), me ? tg('getChatMember', { chat_id: chat, user_id: me.id }) : null]);
      const st = m?.ok ? m.result.status : null;
      return json({ ok: true, group: g, members: n.ok ? n.result : null, bot: st, seesAll: st === 'administrator' || !!me?.can_read_all_group_messages });
    }
    if (b.op === 'send') {
      const text = String(b.text || '').trim(), reply = chatId(b.reply);
      if (!chat || !text || text.length > 4000) return no('invalid');
      if (await rpc('_bot_target', { p_chat: chat }) !== true) return no('target', 403);
      if (chat < 0 && b.force !== true && (await rpc('_bot_group', { p_chat: chat }))?.quiet) return no('quiet', 409);
      const { data: last } = await sb.from('bot_msgs').select('chat_id, text, at').eq('dir', 'out').eq('by_t', t).gt('at', new Date(Date.now() - 60e3).toISOString());
      if ((last || []).length >= 20) return no('fast', 429);
      if ((last || []).some((x: any) => Number(x.chat_id) === chat && x.text === text && Date.now() - Date.parse(x.at) < 15e3)) return no('dup', 409);
      const r = await tg('sendMessage', { chat_id: chat, text, ...(reply > 0 ? { reply_parameters: { message_id: reply, allow_sending_without_reply: true } } : {}) });
      if (!r.ok) return no(r.error_code === 403 ? 'blocked' : r.error_code === 429 ? 'fast' : 'telegram', 502);
      try { await rpc('_bot_sent', { p_t: t, p_chat: chat, p_msg: r.result.message_id, p_text: text, p_reply: reply > 0 ? reply : null }); } catch (_) { console.error('bot_sent'); return json({ ok: true, saved: false }); }
      return json({ ok: true, saved: true });
    }
    // 🎓 Mashq imtihoni (qogoz/): ruxsatnoma yoki natija havolasi. Har kimga faqat o'ziniki, o'quvchi Zhuli IDsi bo'yicha topiladi.
    if (b.op === 'exam') {
      const id = (v: unknown) => typeof v === 'string' && /^[\w-]{1,60}$/.test(v), check = Array.isArray(b.check);
      const L = check ? b.check : b.items;
      if (!Array.isArray(L) || !L.length || L.length > (check ? 400 : 25) || !L.every((x: any) => check ? id(x) : id(x?.sid) && x.t && typeof x.t === 'object')) return no('invalid');
      const sids: string[] = check ? L : L.map((x: any) => x.sid), to = new Map<string, { chat: number; lang: string }>();
      const { data: st, error } = await sb.from('students').select('zhuli_sid, frozen_at, groups!students_group_code_fkey(lang), student_tg!student_tg_student_id_fkey(chat_id, blocked_at)').in('zhuli_sid', sids).is('frozen_at', null);
      if (error) throw new Error('students');
      for (const x of (st || []) as any[]) { const g = [].concat(x.student_tg || [])[0] as any; if (g?.chat_id && !g.blocked_at) to.set(x.zhuli_sid, { chat: Number(g.chat_id), lang: ([].concat(x.groups || [])[0] as any)?.lang || 'uz' }); }
      if (check) return json({ ok: true, on: sids.filter((s) => to.has(s)) });
      const h = new Date(Date.now() + 5 * 3600e3).getUTCHours();
      if (h >= 22 || h < 7) return no('quiet', 409);
      const sent: string[] = [];
      for (const x of L) {
        const a = to.get(x.sid), text = String(a ? x.t[a.lang] || x.t.uz || '' : '').trim();
        if (!a || !text || text.length > 900) continue;
        const r = await tg('sendMessage', { chat_id: a.chat, text, link_preview_options: { is_disabled: true }, protect_content: true });
        if (r.ok) sent.push(x.sid); else if (r.error_code === 429) break;
        await new Promise((f) => setTimeout(f, 60));
      }
      return json({ ok: true, sent });
    }
    if (b.op === 'del' && chat) {
      const { data: x } = await sb.from('bot_msgs').select('id').eq('chat_id', chat).eq('msg_id', chatId(b.mid)).eq('dir', 'out').not('by_t', 'is', null).maybeSingle();
      if (!x) return no('invalid', 404);
      const r = await tg('deleteMessage', { chat_id: chat, message_id: chatId(b.mid) });
      if (!r.ok) return no('old', 409);
      await sb.from('bot_msgs').update({ gone: true }).eq('id', x.id);
      return json({ ok: true });
    }
    if (b.op === 'file' && /^m\d{1,15}$/.test(String(b.id))) {
      const { data: x } = await sb.from('bot_msgs').select('file').eq('id', Number(String(b.id).slice(1))).maybeSingle();
      if (!x?.file?.id) return no('invalid', 404);
      if (Number(x.file.size) > 20e6) return no('big', 413);
      const f = await tg('getFile', { file_id: x.file.id });
      if (!f.ok) return no('gone', 404);
      const r = await fetch(`https://api.telegram.org/file/bot${TOKEN}/${f.result.file_path}`);
      if (!r.ok) return no('gone', 404);
      const mime = String(x.file.mime || '').toLowerCase();
      return new Response(r.body, { headers: { ...cors, 'Content-Type': FILES.test(mime) ? mime : 'application/octet-stream' } });
    }
    return no('op');
  } catch (e) {
    console.error('tg-inbox', String((e as Error)?.message || '').slice(0, 40));   // token va matn jurnalga tushmaydi
    return no('server', 500);
  }
}
