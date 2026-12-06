// Telegram HTML: uzunlikni hisoblash, xavfsiz preview, shablon to'ldirish.
export const TEXT_LIMIT = 4096;
export const CAPTION_LIMIT = 1024;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ALLOWED = new Set(['b', 'strong', 'i', 'em', 'u', 'ins', 's', 'strike', 'del', 'a', 'code', 'pre', 'blockquote', 'tg-spoiler', 'span']);

/** Telegram HTML uchun escape (Telegram faqat &lt; &gt; &amp; &quot; ni taniydi) */
export const escTg = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Telegram ko'radigan belgilar soni (teglar va entity'lar hisobga olinmaydi) — UTF-16 birliklarda */
export function tgLength(html) {
  const plain = String(html || '').replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'");
  return plain.length;
}

/** Oddiy matn (preview, ro'yxat uchun) */
export function plain(html, n = 0) {
  const t = String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  return n && t.length > n ? t.slice(0, n - 1) + '…' : t;
}

/** Teglar to'g'ri yopilganini tekshirish (Telegram "can't parse entities" xatosining oldini olish) */
export function checkHtml(html) {
  const stack = [];
  const re = /<\/?([a-zA-Z-]+)([^>]*)>/g;
  let m;
  const s = String(html || '');
  if (s.replace(/<\/?[a-zA-Z-]+(\s[^<>]*)?>/g, '').includes('<')) return "Matnda ochiq '<' belgisi bor — uni &lt; deb yozing";
  while ((m = re.exec(s))) {
    const tag = m[1].toLowerCase();
    if (!ALLOWED.has(tag)) return `<${tag}> tegi Telegram'da qo'llanmaydi`;
    if (m[0][1] === '/') {
      if (stack.pop() !== tag) return `</${tag}> tegi noto'g'ri yopilgan`;
    } else stack.push(tag);
  }
  return stack.length ? `<${stack.pop()}> tegi yopilmagan` : '';
}

/** Preview uchun xavfsiz HTML (faqat ruxsat etilgan teglar, href faqat http/https/tg) */
export function previewHtml(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html || '').replace(/\n/g, '<br>');
  const walk = (node) => {
    [...node.childNodes].forEach((ch) => {
      if (ch.nodeType === 1) {
        const tag = ch.tagName.toLowerCase();
        if (tag === 'br') return;
        if (!ALLOWED.has(tag)) { ch.replaceWith(...ch.childNodes); walk(node); return; }
        const href = tag === 'a' ? ch.getAttribute('href') || '' : '';
        [...ch.attributes].forEach((a) => ch.removeAttribute(a.name));
        if (tag === 'a' && /^(https?:|tg:)/i.test(href)) { ch.setAttribute('href', href); ch.setAttribute('target', '_blank'); ch.setAttribute('rel', 'noopener noreferrer'); }
        if (tag === 'tg-spoiler') ch.setAttribute('class', 'spoiler');
        walk(ch);
      } else if (ch.nodeType !== 3) ch.remove();
    });
  };
  walk(tpl.content);
  return tpl.innerHTML;
}

/** Shablondagi {{maydon}} nomlari */
export function fields(text) {
  const out = [];
  String(text || '').replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, k) => { if (!out.includes(k)) out.push(k); return ''; });
  return out;
}

const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZ_DAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];

/** Avtomatik to'ldiriladigan maydonlar */
export function autoValue(name, now = new Date()) {
  const k = name.toLowerCase();
  if (k === 'bugun') return `${now.getDate()}-${UZ_MONTHS[now.getMonth()]}, ${now.getFullYear()}`;
  if (k === 'hafta kuni') return UZ_DAYS[now.getDay()];
  if (k === 'yil') return String(now.getFullYear());
  return '';
}

/** {{maydon}} larni qiymatlar bilan almashtirish (qiymatlar HTML-escape qilinadi, yangi qatorlar saqlanadi) */
export function fill(text, values) {
  return String(text || '').replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, k) => {
    const v = values[k] ?? autoValue(k);
    return escTg(v);
  });
}
