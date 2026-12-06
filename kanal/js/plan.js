// Yuborish rejasi: matn + media + tugmalar qanday Telegram xabarlariga bo'linishini hisoblaydi.
// Xuddi shu qoida scripts/publish.py da ham bor (ikkalasi bir xil ishlashi kerak).
import { tgLength, CAPTION_LIMIT } from './format.js';

export const LIMITS = { photo: 10 * 1024 * 1024, other: 50 * 1024 * 1024 };

export function kindOf(mime, name = '') {
  const m = String(mime || '').toLowerCase();
  const n = String(name || '').toLowerCase();
  if (m === 'image/gif' || n.endsWith('.gif')) return 'animation';
  if (m.startsWith('image/') && !m.includes('svg') && !m.includes('heic') && !m.includes('tiff')) return 'photo';
  if (m.startsWith('video/')) return 'video';
  if (m.startsWith('audio/')) return 'audio';
  return 'document';
}

export const KIND_LABEL = { photo: '🖼 Rasm', video: '🎬 Video', audio: '🎵 Audio', document: '📄 Fayl', animation: '🎞 GIF' };

const chunk = (a, n) => { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; };

/** media: [{kind,...}], opts: {asFiles,textFirst}; qaytaradi: [{type:'text'|'single'|'group', items, caption, buttons}] */
export function buildPlan(text, media, buttons, opts = {}) {
  const T = String(text || '').trim();
  const B = (buttons || []).filter((r) => r.length);
  const eff = (m) => (opts.asFiles && (m.kind === 'photo' || m.kind === 'video') ? 'document' : m.kind);
  const items = (media || []).map((m) => ({ ...m, send: eff(m) }));
  const visual = items.filter((m) => m.send === 'photo' || m.send === 'video');
  const docs = items.filter((m) => m.send === 'document');
  const audio = items.filter((m) => m.send === 'audio');
  const anim = items.filter((m) => m.send === 'animation');
  const steps = [];
  for (const g of [...chunk(visual, 10), ...chunk(docs, 10), ...chunk(audio, 10)]) {
    steps.push(g.length === 1 ? { type: 'single', items: g } : { type: 'group', items: g });
  }
  anim.forEach((a) => steps.push({ type: 'single', items: [a] }));
  if (!steps.length) return T || B.length ? [{ type: 'text', caption: true, buttons: B }] : [];
  const fits = T && tgLength(T) <= CAPTION_LIMIT && !opts.textFirst;
  const first = steps[0];
  if (fits && (!B.length || first.type === 'single')) {
    first.caption = true;
    if (first.type === 'single') first.buttons = B;
  } else if (T || B.length) {
    const ts = { type: 'text', caption: true, buttons: B };
    if (opts.textFirst) steps.unshift(ts); else steps.push(ts);
  }
  return steps;
}

/** Reja tavsifi (UI uchun) */
export function describe(steps, hasText) {
  return steps.map((s, i) => {
    const n = s.items?.length || 0;
    const kinds = [...new Set((s.items || []).map((m) => m.send))];
    const what = s.type === 'text' ? (hasText ? '💬 Matn' : '🔘 Tugmalar')
      : s.type === 'group' ? `🗂 Albom: ${n} ta (${kinds.map((k) => KIND_LABEL[k].split(' ')[1].toLowerCase()).join(' + ')})`
      : KIND_LABEL[s.items[0].send];
    const extra = [s.type !== 'text' && s.caption ? '+ matn' : '', s.buttons?.length ? '+ tugmalar' : ''].filter(Boolean).join(' ');
    return `${i + 1}) ${what} ${extra}`.trim();
  });
}

/** Hajm va son bo'yicha tekshiruv: xatolar ro'yxati */
export function validateMedia(media, opts = {}) {
  const errs = [];
  (media || []).forEach((m) => {
    const k = opts.asFiles && (m.kind === 'photo' || m.kind === 'video') ? 'document' : m.kind;
    const lim = k === 'photo' ? LIMITS.photo : LIMITS.other;
    if (m.size > lim) errs.push(`«${m.name}» juda katta (${(m.size / 1048576).toFixed(1)} MB > ${lim / 1048576} MB)`);
  });
  if ((media || []).length > 100) errs.push("Bitta postda ko'pi bilan 100 ta fayl");
  return errs;
}
