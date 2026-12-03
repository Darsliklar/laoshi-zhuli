/* gate.js — password screen for the generator (verify.html stays public).
   Only a salted PBKDF2 hash is stored here, never the password itself. */
(function () {
  'use strict';
  var SALT = '49bL3fX17YSibxSwuU/agQ==', HASH = 'mXfZusBSGmTIM8aKPcrHhgkg1WmFfZwLk6iBEXOzS0Y=', ITER = 200000, KEY = 'cg.gate';
  var root = document.documentElement;
  root.classList.add('gate-locked');
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function derive(pw) {
    var k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(SALT), iterations: ITER }, k, 256);
    return b64(new Uint8Array(bits));
  }
  function unlock() { root.classList.remove('gate-locked'); var g = document.getElementById('gate'); if (g) g.remove(); }
  var saved = null;
  try { saved = localStorage.getItem(KEY) || sessionStorage.getItem(KEY); } catch (e) { /* ignore */ }
  if (saved === HASH) { unlock(); return; }
  function build() {
    var lang = (navigator.language || 'uz').slice(0, 2);
    var T = {
      uz: ['Sertifikat generatori', 'Davom etish uchun parolni kiriting.', 'Parol', 'Kirish', 'Shu qurilmada eslab qolish', 'Parol noto‘g‘ri.', 'Sertifikatni tekshirish'],
      ru: ['Генератор сертификатов', 'Введите пароль, чтобы продолжить.', 'Пароль', 'Войти', 'Запомнить на этом устройстве', 'Неверный пароль.', 'Проверить сертификат'],
      en: ['Certificate generator', 'Enter the password to continue.', 'Password', 'Sign in', 'Remember on this device', 'Wrong password.', 'Verify a certificate'],
    }[lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz'];
    var d = document.createElement('div'); d.id = 'gate';
    d.innerHTML = '<form class="gate-box" autocomplete="on"><div class="gate-logo">🔒</div><h1></h1><p class="gate-sub"></p>' +
      '<input type="password" name="password" autocomplete="current-password" required>' +
      '<label class="gate-chk"><input type="checkbox" checked> <span></span></label>' +
      '<button type="submit"></button><p class="gate-err" aria-live="polite"></p><a class="gate-link" href="verify.html"></a></form>';
    d.querySelector('h1').textContent = T[0]; d.querySelector('.gate-sub').textContent = T[1];
    var inp = d.querySelector('input[type=password]'); inp.placeholder = T[2]; inp.setAttribute('aria-label', T[2]);
    d.querySelector('.gate-chk span').textContent = T[4]; d.querySelector('button').textContent = T[3];
    d.querySelector('.gate-link').textContent = T[6] + ' →';
    var err = d.querySelector('.gate-err'), btn = d.querySelector('button'), chk = d.querySelector('.gate-chk input');
    d.querySelector('form').addEventListener('submit', async function (ev) {
      ev.preventDefault(); err.textContent = ''; btn.disabled = true;
      try {
        var h = await derive(inp.value);
        if (h === HASH) {
          try { (chk.checked ? localStorage : sessionStorage).setItem(KEY, h); } catch (e) { /* ignore */ }
          unlock();
        } else { err.textContent = T[5]; inp.select(); }
      } catch (e) { err.textContent = String(e && e.message || e); }
      btn.disabled = false;
    });
    document.body.appendChild(d);
    setTimeout(function () { inp.focus(); }, 50);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
