// Telegram Bot API: brauzerdan to'g'ridan-to'g'ri yuborish ("Hozir yuborish").
import { buildPlan } from './plan.js';

export const TOKEN_RE = /^\d{5,}:[A-Za-z0-9_-]{30,}$/;
let API_BASE = 'https://api.telegram.org';
if (typeof window !== 'undefined' && window.__CCM_TEST_TG__ && /^http:\/\/127\.0\.0\.1:/.test(location.href)) API_BASE = window.__CCM_TEST_TG__; // faqat mahalliy sinov
export function setApiBase(u) { API_BASE = u; } // faqat sinov uchun

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function call(token, method, payload) {
  if (!TOKEN_RE.test(token)) throw new Error("Bot token formati noto'g'ri");
  for (let attempt = 0; attempt < 4; attempt++) {
    let res;
    try {
      const isForm = payload instanceof FormData;
      res = await fetch(`${API_BASE}/bot${token}/${method}`, isForm
        ? { method: 'POST', body: payload }
        : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload || {}) });
    } catch {
      throw new Error("Telegram'ga ulanib bo'lmadi (internetni tekshiring)");
    }
    let body = null;
    try { body = await res.json(); } catch { body = null; }
    if (body?.ok) return body.result;
    const code = body?.error_code || res.status;
    if (code === 429 && attempt < 3) { await sleep(((body?.parameters?.retry_after) || 3) * 1000 + 300); continue; }
    let d = body?.description || `HTTP ${res.status}`;
    if (code === 401) d = "Bot token noto'g'ri";
    else if (code === 400 && /chat not found/i.test(d)) d = 'Kanal topilmadi — @username ni tekshiring';
    else if (code === 403) d = "Bot kanalga yoza olmaydi — botni kanalga admin qiling";
    else if (/can't parse entities/i.test(d)) d = `Matndagi formatlashda xato: ${d}`;
    else if (/too big|entity too large/i.test(d) || code === 413) d = 'Fayl juda katta (rasm ≤ 10 MB, boshqalar ≤ 50 MB)';
    throw new Error(d);
  }
  throw new Error('Telegram juda band, keyinroq urinib ko\'ring');
}

/** Bot, kanal va botning huquqlarini tekshirish */
export async function checkBot(token, chatId) {
  const me = await call(token, 'getMe');
  const chat = await call(token, 'getChat', { chat_id: chatId });
  let can = null;
  try {
    const m = await call(token, 'getChatMember', { chat_id: chatId, user_id: me.id });
    can = { admin: m.status === 'administrator' || m.status === 'creator', post: m.can_post_messages !== false, pin: Boolean(m.can_pin_messages || m.can_edit_messages || m.status === 'creator') };
  } catch { /* */ }
  return { bot: me.username, title: chat.title || chat.username || String(chat.id), username: chat.username || '', can };
}

const METHOD = { photo: ['sendPhoto', 'photo'], video: ['sendVideo', 'video'], audio: ['sendAudio', 'audio'], document: ['sendDocument', 'document'], animation: ['sendAnimation', 'animation'] };
const kb = (B) => (B && B.length ? JSON.stringify({ inline_keyboard: B.map((r) => r.map((b) => ({ text: b.text, url: b.url }))) }) : null);

/**
 * post: {text, buttons, opts}, media: [{name, mime, kind, spoiler, blob}]
 * Qaytaradi: {ids: [message_id...], first}
 */
export async function sendPost(token, chatId, post, media, onStep) {
  const opts = post.opts || {};
  const steps = buildPlan(post.text, media, post.buttons, opts);
  const poll = pollPayload(post.poll);
  if (!steps.length && !poll) throw new Error("Bo'sh post");
  const common = (fd) => {
    fd.append('chat_id', chatId);
    if (opts.silent) fd.append('disable_notification', 'true');
    if (opts.protect) fd.append('protect_content', 'true');
  };
  const ids = [];
  let first = null;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    onStep?.(i + 1, steps.length);
    if (i) await sleep(350);
    if (s.type === 'text') {
      const markup = kb(s.buttons);
      const text = String(post.text || '').trim() || '👆';
      const r = await call(token, 'sendMessage', {
        chat_id: chatId, text, parse_mode: 'HTML',
        link_preview_options: { is_disabled: Boolean(opts.noPreview) },
        disable_notification: Boolean(opts.silent), protect_content: Boolean(opts.protect),
        ...(markup ? { reply_markup: JSON.parse(markup) } : {}),
      });
      ids.push(r.message_id); first = first || r;
    } else if (s.type === 'single') {
      const m = s.items[0];
      const [method, field] = METHOD[m.send];
      const fd = new FormData();
      common(fd);
      fd.append(field, m.blob, m.name || 'file');
      if (s.caption && post.text) { fd.append('caption', post.text); fd.append('parse_mode', 'HTML'); }
      if (m.spoiler && ['photo', 'video', 'animation'].includes(m.send)) fd.append('has_spoiler', 'true');
      if (m.send === 'video') fd.append('supports_streaming', 'true');
      const markup = kb(s.buttons);
      if (markup) fd.append('reply_markup', markup);
      const r = await call(token, method, fd);
      ids.push(r.message_id); first = first || r;
    } else {
      const fd = new FormData();
      common(fd);
      const arr = s.items.map((m, j) => {
        fd.append(`f${j}`, m.blob, m.name || `file${j}`);
        const o = { type: m.send, media: `attach://f${j}` };
        if (j === 0 && s.caption && post.text) { o.caption = post.text; o.parse_mode = 'HTML'; }
        if (m.spoiler && (m.send === 'photo' || m.send === 'video')) o.has_spoiler = true;
        if (m.send === 'video') o.supports_streaming = true;
        return o;
      });
      fd.append('media', JSON.stringify(arr));
      const r = await call(token, 'sendMediaGroup', fd);
      r.forEach((x) => ids.push(x.message_id));
      first = first || r[0];
    }
  }
  if (poll) {
    if (ids.length) await sleep(350);
    onStep?.(steps.length + 1, steps.length + 1);
    const r = await call(token, 'sendPoll', { chat_id: chatId, ...poll, disable_notification: Boolean(opts.silent), protect_content: Boolean(opts.protect) });
    ids.push(r.message_id); first = first || r;
  }
  if (opts.pin && ids.length) {
    try { await call(token, 'pinChatMessage', { chat_id: chatId, message_id: ids[0], disable_notification: Boolean(opts.silent) }); } catch { /* pin huquqi bo'lmasa — post baribir ketgan */ }
  }
  return { ids, first };
}

/** So'rovnoma → sendPoll parametrlari (kanalda so'rovnoma doim anonim bo'ladi — Telegram qoidasi) */
export function pollPayload(p) {
  if (!p || !p.on) return null;
  const options = (p.options || []).map((t) => String(t || '').trim()).filter(Boolean);
  if (!String(p.q || '').trim() || options.length < 2) return null;
  const o = { question: String(p.q).trim(), options: options.map((text) => ({ text })), is_anonymous: p.anon !== false, type: p.type === 'quiz' ? 'quiz' : 'regular' };
  if (o.type === 'quiz') {
    o.correct_option_id = Math.min(Math.max(0, +p.correct || 0), options.length - 1);
    if (String(p.expl || '').trim()) o.explanation = String(p.expl).trim();
  } else if (p.multi) o.allows_multiple_answers = true;
  return o;
}

export function postLink(username, id) {
  const u = String(username || '').replace(/^@/, '');
  return u && id ? `https://t.me/${u}/${id}` : '';
}
