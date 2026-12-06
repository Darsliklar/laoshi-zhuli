// Shifrlash: barcha ma'lumotlar AES-256-GCM bilan shifrlanadi.
// Ma'lumot kaliti (DK, 32 bayt tasodifiy) parol orqali olingan kalit (KEK, PBKDF2-SHA256) bilan o'ralib,
// config.json ga yoziladi. GitHub Actions faqat DK ni biladi (CCM_DATA_KEY secret).
// Fayl formati: "CCM1" (4 bayt) + IV (12 bayt) + shifrlangan ma'lumot (+16 bayt GCM tegi).

const MAGIC = new Uint8Array([67, 67, 77, 49]); // "CCM1"
export const ITER = 600000;
const enc = new TextEncoder();
const dec = new TextDecoder();

let DK = null;      // CryptoKey (xotirada)
let DK_RAW = null;  // Uint8Array — faqat sessiyada eslab qolish uchun

export const b64 = {
  from(bytes) {
    let s = '';
    const a = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
    return btoa(s);
  },
  to(str) {
    const s = atob(String(str).replace(/\s+/g, ''));
    const a = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  },
};

export const rand = (n) => crypto.getRandomValues(new Uint8Array(n));

async function kek(password, salt, iter) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function importDK(raw) {
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function sealWith(key, bytes, aad) {
  const iv = rand(12);
  const p = { name: 'AES-GCM', iv };
  if (aad) p.additionalData = enc.encode(aad);
  const ct = new Uint8Array(await crypto.subtle.encrypt(p, key, bytes));
  const out = new Uint8Array(4 + 12 + ct.length);
  out.set(MAGIC, 0); out.set(iv, 4); out.set(ct, 16);
  return out;
}

async function openWith(key, data, aad) {
  const a = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (a.length < 32 || a[0] !== 67 || a[1] !== 67 || a[2] !== 77 || a[3] !== 49) throw new Error("Fayl formati noto'g'ri");
  const p = { name: 'AES-GCM', iv: a.subarray(4, 16) };
  if (aad) p.additionalData = enc.encode(aad);
  return new Uint8Array(await crypto.subtle.decrypt(p, key, a.subarray(16)));
}

/** Yangi omborni yaratish: tasodifiy DK, parol bilan o'raladi. config.vault uchun obyekt qaytaradi */
export async function createVault(password) {
  const salt = rand(16);
  const raw = rand(32);
  const k = await kek(password, salt, ITER);
  const wrapped = await sealWith(k, raw, 'ccm-dk');
  DK_RAW = raw; DK = await importDK(raw);
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64.from(salt), wrapped: b64.from(wrapped) };
}

/** Parol bilan ochish. Noto'g'ri parol — xato */
export async function unlock(vault, password) {
  const k = await kek(password, b64.to(vault.salt), vault.iter || ITER);
  let raw;
  try { raw = await openWith(k, b64.to(vault.wrapped), 'ccm-dk'); } catch { throw new Error("Parol noto'g'ri"); }
  DK_RAW = raw; DK = await importDK(raw);
  return true;
}

/** Parolni almashtirish: DK o'zgarmaydi, faqat qayta o'raladi */
export async function rewrap(password) {
  if (!DK_RAW) throw new Error('Ombor ochilmagan');
  const salt = rand(16);
  const k = await kek(password, salt, ITER);
  const wrapped = await sealWith(k, DK_RAW, 'ccm-dk');
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, salt: b64.from(salt), wrapped: b64.from(wrapped) };
}

export async function restoreSession(rawB64) { DK_RAW = b64.to(rawB64); DK = await importDK(DK_RAW); }
export const sessionKey = () => (DK_RAW ? b64.from(DK_RAW) : '');
export const isOpen = () => Boolean(DK);
export function lock() { DK = null; DK_RAW = null; }
/** GitHub Actions uchun CCM_DATA_KEY qiymati */
export const dataKeyB64 = () => (DK_RAW ? b64.from(DK_RAW) : '');

export async function seal(bytes) { if (!DK) throw new Error('Ombor qulflangan'); return sealWith(DK, bytes); }
export async function open(bytes) { if (!DK) throw new Error('Ombor qulflangan'); return openWith(DK, bytes); }
export async function sealJSON(obj) { return seal(enc.encode(JSON.stringify(obj))); }
export async function openJSON(bytes) { return JSON.parse(dec.decode(await open(bytes))); }
