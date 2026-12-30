/* 🔐 Mashq imtihoni natijasi: e'lon qilingan natija ochiq bazada SHIFRLANGAN turadi.
   Kalit = PBKDF2(raqam + 8 belgili parol, imtihon kodi). Parolsiz kim qatnashgani ham, ball ham ko'rinmaydi. */
(function (root) {
'use strict';
const te = new TextEncoder(), AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', IT = 250000;
const b64 = u => { let s = ''; new Uint8Array(u).forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const normCode = s => { const m = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^M?([0-6])(\d{5})$/); return m ? 'M' + m[1] + '-' + m[2] : ''; };
const tidOf = code => 'mk' + normCode(code).slice(1);
const normPw = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/* 31 belgidan 8 tasi, tekis taqsimot */
const newPw = () => { let s = ''; while (s.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && s.length < 8) s += AB[b % 31]; return s; };
async function derive(code, no, pw) {
  const k = await crypto.subtle.importKey('raw', te.encode(+no + '|' + normPw(pw)), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('lz-mock|' + normCode(code)), iterations: IT }, k, 384));
  return { id: b64(b.slice(0, 16)), key: await crypto.subtle.importKey('raw', b.slice(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
/* Onlayn kirish tamg'asi: serverga parol emas, shu boradi. Tuzi boshqa, natija yozuvining ochiq id sidan chiqarib bo'lmaydi */
async function pass(code, no, pw) {
  const k = await crypto.subtle.importKey('raw', te.encode(+no + '|' + normPw(pw)), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('lz-onl|' + normCode(code)), iterations: IT }, k, 256));
}
async function seal(d, o) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + '.' + b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, d.key, te.encode(JSON.stringify(o)))); }
async function open(d, s) { const [a, c] = String(s).split('.'); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(a) }, d.key, un(c)))); }
root.QSir = { normCode, normPw, tidOf, newPw, derive, pass, b64, un, seal, open };
if (typeof module !== 'undefined') module.exports = root.QSir;
})(typeof window !== 'undefined' ? window : globalThis);
