// 📤 Qog'oz testdan Telegramga: javob varag'i (PDF) — laoshining o'ziga, adminga yoki guruh chatiga; imtihon ruxsatnomasi va natija xabari — o'quvchining o'ziga.
// Uch usul (mode): now — hozir, silent — ovozsiz, at — belgilangan vaqtda (tg_sends, pg_cron → {key, op:'tick'}).
// multipart {pin, to: me|admin|group, gid, caption, file.pdf, mode?, at?, title?} yoki JSON {pin, op: exam|list|cancel, …}.
// Jim vaqt: mode berilmasa 'quiet' qaytadi va sayt tanlov ko'rsatadi. Guruh jim vaqtida ovozli yuborish faqat adminga.
// Deploy: Supabase'dagi index.ts shu faylni commit SHA bilan import qiladi va Deno.serve((r) => handler(r, sb, token)) chaqiradi.
const SITE = 'https://darsliklar.github.io', MAX = 20 * 1024 * 1024, DAY = 864e5;
const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
class No extends Error { reason: string; s: number; constructor(reason: string, s = 400) { super(reason); this.reason = reason; this.s = s; } }
const past = new Map<string, number[]>();
// deno-lint-ignore no-explicit-any
type A = any;
/* Xabar ostidagi tugma: faqat o'z saytimizning qogoz/ va natija/ sahifalariga */
const LINK = /^https:\/\/darsliklar\.github\.io\/laoshi-zhuli\/(qogoz|natija)\/(#[\w=&-]{1,120})?$/;
const kb = (u: unknown, text: unknown) => typeof u === 'string' && LINK.test(u) && String(text ?? '').trim() ? { inline_keyboard: [[{ text: String(text).trim().slice(0, 40), url: u }]] } : null;
const MODES = ['', 'now', 'silent', 'at'];

export async function handler(req: Request, sb: A, token: string): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ ok: false, reason: 'method' }, 405);
  try {
    if (!token) throw new No('config', 500);
    return json({ ok: true, ...await ((req.headers.get('content-type') ?? '').startsWith('multipart/form-data') ? sheet(req, sb, token) : jsonOp(req, sb, token)) });
  } catch (e) {
    if (e instanceof No) return json({ ok: false, reason: e.reason }, e.s);
    console.error('varaq-send', String((e as Error)?.message ?? '').slice(0, 40)); return json({ ok: false, reason: 'server' }, 500);
  }
}
async function rpc(sb: A, f: string, a: A = {}) { const { data, error } = await sb.rpc(f, a); if (error) throw new Error(f); return data; }
async function teacher(sb: A, pin: unknown): Promise<string> {
  if (typeof pin !== 'string' || !/^[a-f0-9]{64}$/i.test(pin)) throw new No('auth', 401);
  const { data, error } = await sb.rpc('_teacher', { p_pin: pin }); if (error || !data) throw new No('auth', 401); return data;
}
function when(mode: string, at: unknown) {
  if (!MODES.includes(mode)) throw new No('invalid');
  if (mode !== 'at') return null;
  const t = Date.parse(String(at ?? '')); if (!Number.isFinite(t) || t < Date.now() + 30e3 || t > Date.now() + 60 * DAY) throw new No('time'); return new Date(t).toISOString();
}
function limit(t: string) { const now = Date.now(), old = (past.get(t) ?? []).filter((x) => now - x < 600e3); if (old.length >= 15) throw new No('fast', 429); past.set(t, [...old, now]); }
async function room(sb: A, t: string) { const { data } = await sb.from('tg_sends').select('id').eq('teacher_id', t).eq('status', 'pending'); if ((data ?? []).length >= 20) throw new No('many', 429); }
const label = (v: unknown, d: string) => String(v ?? '').trim().slice(0, 160) || d;

/* Manzil → chatlar. Rejalashtirilganda yuborish paytida qayta tekshiriladi */
async function chatsOf(sb: A, t: string, to: string, gid: string): Promise<number[]> {
  const out: number[] = [];
  if (to === 'group') {
    const g = await rpc(sb, '_ts_group', { p_teacher: t, p_zgid: gid }), code = (Array.isArray(g) ? g[0] : g)?.code; if (!code) throw new No('no_access', 403);
    const { data } = await sb.from('group_chats').select('chat_id').eq('group_code', code).lt('chat_id', 0); for (const x of data ?? []) out.push(Number(x.chat_id));
  } else {
    const { data } = await sb.from('tg_links').select('teacher_id, chat_id').gt('chat_id', 0);
    for (const x of data ?? []) { if (to === 'me' ? x.teacher_id !== t : x.teacher_id === t) continue; if (to === 'admin' && await rpc(sb, '_is_admin', { t: x.teacher_id }) !== true) continue; out.push(Number(x.chat_id)); if (to === 'me') break; }
  }
  if (!out.length) throw new No('unlinked', 409); return out;
}
async function sendDoc(sb: A, token: string, t: string, to: string, chats: number[], file: Blob, name: string, caption: string, silent: boolean, key: A = null) {
  let text = caption, sent = 0, blocked = false; if (to === 'admin') { const { data: n } = await sb.from('teachers').select('name').eq('id', t).limit(1).maybeSingle(); text = `👩‍🏫 ${n?.name ?? ''}\n${caption}`; }
  for (const c of chats) { const o = new FormData(); o.set('chat_id', String(c)); o.set('caption', text); if (silent) o.set('disable_notification', 'true'); if (key) o.set('reply_markup', JSON.stringify(key)); o.set('document', file, name); const r = await (await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: 'POST', body: o })).json().catch(() => null); if (r?.ok) sent++; else if (r?.error_code === 403) blocked = true; }
  if (!sent) throw new No(blocked ? 'unlinked' : 'telegram', 502); return sent;
}

async function sheet(req: Request, sb: A, token: string) {
  if (Number(req.headers.get('content-length') ?? 0) > MAX + 65536) throw new No('big', 413);
  let f: FormData; try { f = await req.formData(); } catch (_) { throw new No('form'); }
  const to = String(f.get('to') ?? ''), gid = String(f.get('gid') ?? ''), z = f.get('file'), caption = String(f.get('caption') ?? '').slice(0, 500), mode = String(f.get('mode') ?? '');
  const t = await teacher(sb, f.get('pin'));
  if (!['me', 'admin', 'group'].includes(to) || (to === 'group' && !/^[\w-]{1,60}$/.test(gid))) throw new No('invalid');
  if (!(z instanceof File) || !/^[\w-]{1,70}\.pdf$/.test(z.name) || z.size < 200) throw new No('invalid');
  if (z.size > MAX) throw new No('big', 413);
  if (new TextDecoder().decode(await z.slice(0, 5).arrayBuffer()) !== '%PDF-') throw new No('invalid');
  const at = when(mode, f.get('at')), chats = await chatsOf(sb, t, to, gid), key = to === 'group' ? null : kb(f.get('link'), f.get('btn'));   // tekshirish sahifasi laoshi hisobini so'raydi, guruhga qo'yilmaydi
  if (at) {
    await room(sb, t); limit(t); const path = `${crypto.randomUUID()}.pdf`, { error } = await sb.storage.from('tg-sends').upload(path, new Uint8Array(await z.arrayBuffer()), { contentType: 'application/pdf' }); if (error) throw new Error('upload');
    const { error: e } = await sb.from('tg_sends').insert({ teacher_id: t, kind: 'sheet', title: label(f.get('title'), z.name), target: { to, gid, ...(key ? { key } : {}) }, caption, path, fname: z.name, send_at: at }); if (e) { await sb.storage.from('tg-sends').remove([path]); throw new Error('insert'); } return { at };
  }
  if (to === 'group' && mode !== 'silent' && (await rpc(sb, '_bot_group', { p_chat: chats[0] }))?.quiet && !(mode === 'now' && await rpc(sb, '_is_admin', { t }) === true)) throw new No('quiet', 409);
  limit(t); return { sent: await sendDoc(sb, token, t, to, chats, z, z.name, caption, mode === 'silent', key) };
}

/* O'quvchilarga shaxsiy xabar: har kimga faqat o'ziniki, Zhuli IDsi bo'yicha. Qaytadi: yetib borgan sid lar */
async function sendExam(sb: A, token: string, L: A[], silent: boolean) {
  const { data: st, error } = await sb.from('students').select('zhuli_sid, frozen_at, groups!students_group_code_fkey(lang), student_tg!student_tg_student_id_fkey(chat_id, blocked_at)').in('zhuli_sid', L.map((x) => x.sid)).is('frozen_at', null); if (error) throw new Error('students');
  const to = new Map<string, { chat: number; lang: string }>(); for (const x of st ?? []) { const g = [].concat(x.student_tg ?? [])[0] as A; if (g?.chat_id && !g.blocked_at) to.set(x.zhuli_sid, { chat: Number(g.chat_id), lang: ([].concat(x.groups ?? [])[0] as A)?.lang || 'uz' }); }
  const sent: string[] = [];
  for (const x of L) {
    const a = to.get(x.sid), text = String(a ? x.t[a.lang] || x.t.uz || '' : '').trim(); if (!a || !text || text.length > 900) continue; const key = kb(x.u, x.b?.[a.lang] ?? x.b?.uz);
    const go = async () => await (await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: a.chat, text, link_preview_options: { is_disabled: true }, protect_content: true, ...(key ? { reply_markup: key } : {}), ...(silent ? { disable_notification: true } : {}) }) })).json().catch(() => null);
    let r = await go(); if (r?.error_code === 429) { await new Promise((f) => setTimeout(f, Math.min(10, r.parameters?.retry_after ?? 3) * 1000)); r = await go(); } if (r?.ok) sent.push(x.sid); await new Promise((f) => setTimeout(f, 60));
  }
  return sent;
}

async function jsonOp(req: Request, sb: A, token: string) {
  const raw = await req.text(); if (raw.length > 1.5e6) throw new No('big', 413); let b: A; try { b = JSON.parse(raw); } catch (_) { throw new No('json'); }
  if (b?.op === 'tick') { const { data: k } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle(); if (!k?.v || b.key !== k.v) throw new No('auth', 401); return await tick(sb, token); }
  const t = await teacher(sb, b?.pin);
  if (b.op === 'list') { const { data } = await sb.from('tg_sends').select('id, kind, title, target, silent, send_at, status').eq('teacher_id', t).in('status', ['pending', 'failed']).gt('send_at', new Date(Date.now() - 2 * DAY).toISOString()).order('send_at').limit(30); return { items: (data ?? []).map((x: A) => ({ id: x.id, kind: x.kind, title: x.title, to: x.target?.to ?? null, silent: x.silent, at: x.send_at, status: x.status })) }; }
  if (b.op === 'cancel') {
    if (!Number.isSafeInteger(b.id)) throw new No('invalid'); const { data: x } = await sb.from('tg_sends').update({ status: 'cancelled', done_at: new Date().toISOString(), items: null, caption: null }).eq('id', b.id).eq('teacher_id', t).in('status', ['pending', 'failed']).select('path').maybeSingle();
    if (!x) throw new No('gone', 409); if (x.path) await sb.storage.from('tg-sends').remove([x.path]); return {};
  }
  if (b.op === 'exam') {
    if (await rpc(sb, '_is_admin', { t }) !== true) throw new No('no_access', 403); const mode = String(b.mode ?? ''), at = when(mode, b.at), L = b.items;
    if (!Array.isArray(L) || !L.length || L.length > (at ? 400 : 25) || !L.every((x: A) => typeof x?.sid === 'string' && /^[\w-]{1,60}$/.test(x.sid) && x.t && typeof x.t === 'object')) throw new No('invalid');
    if (at) { await room(sb, t); const { error } = await sb.from('tg_sends').insert({ teacher_id: t, kind: 'exam', title: label(b.title, 'HSK'), items: L.map((x: A) => ({ sid: x.sid, t: x.t, u: x.u, b: x.b })), send_at: at }); if (error) throw new Error('insert'); return { at }; }
    const h = new Date(Date.now() + 5 * 3600e3).getUTCHours(); if (!mode && (h >= 22 || h < 7)) throw new No('quiet', 409); return { sent: await sendExam(sb, token, L, mode === 'silent') };
  }
  throw new No('op');
}
async function tick(sb: A, token: string) {
  const { data: due } = await sb.from('tg_sends').select('*').eq('status', 'pending').lte('send_at', new Date().toISOString()).order('send_at').limit(5); let n = 0;
  for (const x of due ?? []) {
    const { data: mine } = await sb.from('tg_sends').update({ status: 'sending' }).eq('id', x.id).eq('status', 'pending').select('id').maybeSingle(); if (!mine) continue;
    let status = 'sent', sent = 0, result = '';
    try {
      if (x.kind === 'exam') { if (await rpc(sb, '_is_admin', { t: x.teacher_id }) !== true) throw new No('no_access'); sent = (await sendExam(sb, token, x.items ?? [], x.silent)).length; result = `${sent}/${(x.items ?? []).length}`; if (!sent) status = 'failed'; }
      else { const { data: f, error } = await sb.storage.from('tg-sends').download(x.path); if (error || !f) throw new Error('file'); sent = await sendDoc(sb, token, x.teacher_id, x.target.to, await chatsOf(sb, x.teacher_id, x.target.to, x.target.gid), f, x.fname, x.caption ?? '', x.silent, x.target.key ?? null); }
    } catch (e) { status = 'failed'; result = e instanceof No ? e.reason : 'server'; }
    await sb.from('tg_sends').update({ status, sent, result, done_at: new Date().toISOString(), items: null, caption: null }).eq('id', x.id); if (x.path) await sb.storage.from('tg-sends').remove([x.path]); if (status === 'sent') n++;
    const { data: me } = await sb.from('tg_links').select('chat_id').eq('teacher_id', x.teacher_id).gt('chat_id', 0).limit(1).maybeSingle();   // laoshiga hisobot
    if (me && x.target?.to !== 'me') await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: Number(me.chat_id), text: `${status === 'sent' ? '✅ Rejalashtirilgan xabar yuborildi' : '⚠️ Rejalashtirilgan xabar yuborilmadi'}: ${x.title}${x.kind === 'exam' && result ? ' (' + result + ')' : ''}` }) }).catch(() => null);
  }
  return { n };
}
