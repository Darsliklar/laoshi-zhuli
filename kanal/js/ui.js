// Kichik UI yordamchilari: toast, modal, tasdiqlash, vaqt (Asia/Samarkand, UTC+5).
import { esc } from './format.js';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export function toast(html, kind = '', ms = 4500) {
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.innerHTML = html;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), ms);
}

export function modal(html, cls = '') {
  const m = $('#modal');
  m.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false;
  const close = () => { m.hidden = true; m.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  m.onclick = (e) => { if (e.target === m) close(); };
  return { el: $('.box', m), close };
}

export function confirmBox(title, body, okText = 'Ha', danger = false) {
  return new Promise((resolve) => {
    const m = modal(`<h2>${title}</h2><div>${body}</div><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="ok">${okText}</button></div>`);
    $('[data-a=no]', m.el).onclick = () => { m.close(); resolve(false); };
    $('[data-a=ok]', m.el).onclick = () => { m.close(); resolve(true); };
    $('[data-a=ok]', m.el).focus();
  });
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('📋 Nusxa olindi'); } catch { toast("Nusxa olib bo'lmadi — qo'lda belgilang", 'warn'); }
}

/* ---- vaqt: kanal vaqti (standart UTC+5, Samarqand) ---- */
let OFF = 300; // daqiqa
export function setOffset(min) { OFF = Number.isFinite(min) ? min : 300; }
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
const DAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan'];
const shift = (iso) => new Date(Date.parse(iso) + OFF * 60000);
const p2 = (n) => String(n).padStart(2, '0');

/** "2026-12-06T14:30" (kanal vaqti) → ISO UTC */
export function inputToIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(s || '');
  if (!m) return '';
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - OFF * 60000).toISOString();
}
export function isoToInput(iso) {
  if (!iso) return '';
  const d = shift(iso);
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}
export const dayKey = (iso) => isoToInput(iso).slice(0, 10);
export const nowIso = () => new Date().toISOString();
export const todayKey = () => dayKey(nowIso());
export function fmtTime(iso) { const d = shift(iso); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; }
export function fmtDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const t = todayKey();
  const tomorrow = isoToInput(new Date(Date.now() + 86400000).toISOString()).slice(0, 10);
  const label = key === t ? 'Bugun' : key === tomorrow ? 'Ertaga' : DAYS[dt.getUTCDay()];
  return `${label}, ${d}-${MONTHS[m - 1]}`;
}
export function fmtDT(iso) { if (!iso) return '—'; const d = shift(iso); return `${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear() !== new Date().getUTCFullYear() ? d.getUTCFullYear() + ' ' : ''}${fmtTime(iso)}`; }
export function rel(iso) {
  const s = Math.round((Date.parse(iso) - Date.now()) / 1000);
  const a = Math.abs(s);
  const t = a < 60 ? `${a} soniya` : a < 3600 ? `${Math.round(a / 60)} daqiqa` : a < 86400 ? `${Math.floor(a / 3600)} soat ${Math.round((a % 3600) / 60)} daq` : `${Math.round(a / 86400)} kun`;
  return s >= 0 ? `${t} dan keyin` : `${t} oldin`;
}
/** Kanal vaqtida berilgan kun + "HH:MM" → ISO */
export function at(dayK, hhmm) { return inputToIso(`${dayK}T${hhmm}`); }
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return `${x.getUTCFullYear()}-${p2(x.getUTCMonth() + 1)}-${p2(x.getUTCDate())}`; };

export const fmtSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export { esc };
