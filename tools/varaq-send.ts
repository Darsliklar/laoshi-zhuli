// 📤 Javob varag'ini (PDF) Telegramga yuborish: laoshining o'ziga, adminga yoki guruh chatiga (qogoz/yarim.js).
// So'rov: multipart {pin, to: me|admin|group, gid (Zhuli guruh IDsi), caption, file.pdf}. Fayl hech qayerda saqlanmaydi.
// Ruxsat: pin — Kabinet sessiyasi; guruh — _ts_group (o'z guruhi yoki admin). Guruhning jim vaqtida yuborilmaydi.
// Deploy: Supabase'dagi index.ts shu faylni commit SHA bilan import qiladi va Deno.serve((r) => handler(r, sb, token)) chaqiradi.
const SITE = 'https://darsliklar.github.io', MAX = 20 * 1024 * 1024;
const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const no = (reason: string, s = 400) => json({ ok: false, reason }, s);
const past = new Map<string, number[]>();

// deno-lint-ignore no-explicit-any
export async function handler(req: Request, sb: any, token: string): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return no('method', 405);
  if (Number(req.headers.get('content-length') ?? 0) > MAX + 65536) return no('big', 413);
  let f: FormData; try { f = await req.formData(); } catch (_) { return no('form'); }
  const pin = f.get('pin'), to = String(f.get('to') ?? ''), gid = String(f.get('gid') ?? ''), z = f.get('file'), caption = String(f.get('caption') ?? '').slice(0, 500);
  if (!token || typeof pin !== 'string' || !/^[a-f0-9]{64}$/i.test(pin)) return no('auth', 401);
  if (!['me', 'admin', 'group'].includes(to) || (to === 'group' && !/^[\w-]{1,60}$/.test(gid))) return no('invalid');
  if (!(z instanceof File) || !/^[\w-]{1,70}\.pdf$/.test(z.name) || z.size < 200) return no('invalid');
  if (z.size > MAX) return no('big', 413);
  if (new TextDecoder().decode(await z.slice(0, 5).arrayBuffer()) !== '%PDF-') return no('invalid');
  const { data: t, error } = await sb.rpc('_teacher', { p_pin: pin });
  if (error || !t) return no('auth', 401);
  const now = Date.now(), old = (past.get(t) ?? []).filter((x) => now - x < 600e3);
  if (old.length >= 15) return no('fast', 429);

  const chats: number[] = [];
  if (to === 'group') {
    const { data: g, error: e } = await sb.rpc('_ts_group', { p_teacher: t, p_zgid: gid });
    if (e) return no('server', 500);
    const code = (Array.isArray(g) ? g[0] : g)?.code;
    if (!code) return no('no_access', 403);
    const { data: c } = await sb.from('group_chats').select('chat_id').eq('group_code', code).lt('chat_id', 0);
    for (const x of c ?? []) chats.push(Number(x.chat_id));
    if (chats.length) { const { data: s, error: q } = await sb.rpc('_bot_group', { p_chat: chats[0] }); if (q) return no('server', 500); if (s?.quiet) return no('quiet', 409); }
  } else {
    const { data: l } = await sb.from('tg_links').select('teacher_id, chat_id').gt('chat_id', 0);
    for (const x of l ?? []) {
      if (to === 'me' ? x.teacher_id !== t : x.teacher_id === t) continue;
      if (to === 'admin' && (await sb.rpc('_is_admin', { t: x.teacher_id })).data !== true) continue;
      chats.push(Number(x.chat_id)); if (to === 'me') break;
    }
  }
  if (!chats.length) return no('unlinked', 409);
  past.set(t, [...old, now]);
  let text = caption;
  if (to === 'admin') { const { data: n } = await sb.from('teachers').select('name').eq('id', t).limit(1).maybeSingle(); text = `👩‍🏫 ${n?.name ?? ''}\n${caption}`; }
  let sent = 0, blocked = false;
  for (const chat of chats) {
    const o = new FormData(); o.set('chat_id', String(chat)); o.set('caption', text); o.set('document', z, z.name);
    const r = await (await fetch(`https://api.telegram.org/bot${token}/sendDocument`, { method: 'POST', body: o })).json().catch(() => null);
    if (r?.ok) sent++; else if (r?.error_code === 403) blocked = true;
  }
  return sent ? json({ ok: true, sent }) : no(blocked ? 'unlinked' : 'telegram', 502);
}
