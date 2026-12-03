/* verification.js — certificates.json export (generator side) and lookup (verify.html side).
   Protected mode: records are AES-GCM encrypted with a key derived from the certificate ID,
   and indexed by a SHA-256 hash, so the public JSON reveals nothing unless you know an exact ID. */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});

  const FORMAT = 'cert-verify-v1';
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const norm = (id) => String(id || '').trim().toUpperCase();

  function hasCrypto() { return !!(window.crypto && window.crypto.subtle); }

  async function sha256(str) {
    return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(str)));
  }
  const toHex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  function toB64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function fromB64(b64) {
    const s = atob(b64);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  async function lookupKey(id) { return toHex(await sha256('cgv1:lookup:' + norm(id))); }
  async function aesKey(id) {
    const raw = await sha256('cgv1:key:' + norm(id));
    return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }

  const RECORD_FIELDS = ['certificate_id', 'name', 'course', 'level', 'date', 'organization', 'teacher', 'score', 'duration'];

  /** Build certificates.json content. options: {protected, indices, title} */
  async function buildJson(project, options) {
    options = options || {};
    const ids = CG.data.computeIds(project);
    const indices = options.indices || project.data.rows.map((_, i) => i);
    const protect = options.protected !== false;
    if (protect && !hasCrypto()) throw new CG.UserError('err_crypto');
    const out = {
      format: FORMAT, protected: protect, title: options.title || project.name || '', generated: new Date().toISOString(),
      count: 0, records: {}, groups: {},
    };
    let gid = null;
    const info = options.info;
    if (info && (info.title || (info.logos && info.logos.length))) {
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(JSON.stringify(info))));
      gid = toB64(digest).replace(/[^A-Za-z0-9]/g, '').slice(0, 10);
      out.groups[gid] = { title: info.title || '', logos: info.logos || [] };
    }
    for (const i of indices) {
      const vars = CG.data.buildVars(project, i, ids);
      if (!vars.certificate_id) continue;
      const rec = { status: 'valid' };
      if (gid) rec.g = gid;
      RECORD_FIELDS.forEach((f) => { if (vars[f]) rec[f] = String(vars[f]); });
      // Date shown on the verification page: column / fixed text / none (not the generation day)
      const dopt = options.date;
      if (dopt) {
        if (dopt.mode === 'none') delete rec.date;
        else if (dopt.mode === 'fixed') { if (dopt.value) rec.date = String(dopt.value); else delete rec.date; }
      }
      if (protect) {
        const key = await aesKey(vars.certificate_id);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(rec))));
        const blob = new Uint8Array(iv.length + ct.length);
        blob.set(iv); blob.set(ct, iv.length);
        out.records[await lookupKey(vars.certificate_id)] = toB64(blob);
      } else {
        out.records[norm(vars.certificate_id)] = rec;
      }
      out.count++;
    }
    return out;
  }

  /** Find a certificate in a loaded certificates.json. Returns record or null. */
  async function lookup(json, id) {
    if (!json || json.format !== FORMAT || !json.records) throw new Error('bad-format');
    const n = norm(id);
    if (!n) return null;
    if (!json.protected) return json.records[n] || null;
    if (!hasCrypto()) throw new CG.UserError('err_crypto');
    const payload = json.records[await lookupKey(n)];
    if (!payload) return null;
    const bytes = fromB64(payload);
    try {
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(0, 12) }, await aesKey(n), bytes.subarray(12));
      return JSON.parse(dec.decode(pt));
    } catch (e) { return null; }
  }

  /** Key under which a certificate is stored / revoked in this json */
  async function keyFor(json, id) { return json && json.protected ? lookupKey(id) : norm(id); }

  function isRevoked(json, key) { return !!(json && Array.isArray(json.revoked) && json.revoked.includes(key)); }

  async function encryptRecord(id, rec) {
    const key = await aesKey(id);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(rec))));
    const blob = new Uint8Array(iv.length + ct.length);
    blob.set(iv); blob.set(ct, iv.length);
    return toB64(blob);
  }

  /** Convert an unprotected json into a protected one (records + revoked list) */
  async function protectJson(json) {
    if (!json || json.protected) return json;
    const out = { ...json, protected: true, records: {}, revoked: [] };
    for (const [id, rec] of Object.entries(json.records || {})) out.records[await lookupKey(id)] = await encryptRecord(id, rec);
    for (const id of json.revoked || []) out.revoked.push(await lookupKey(id));
    return out;
  }

  /** Merge `add` into `base`: existing certificates are kept, same IDs are replaced by the new version. */
  async function merge(base, add, title) {
    if (!base || base.format !== FORMAT || !base.records) base = null;
    if (!base) return { ...add, title: title || add.title, revoked: add.revoked || [], groups: add.groups || {}, count: Object.keys(add.records).length };
    if (base.protected !== add.protected) {
      if (!hasCrypto()) throw new CG.UserError('err_crypto');
      if (!base.protected) base = await protectJson(base);
      if (!add.protected) add = await protectJson(add);
    }
    const records = { ...base.records, ...add.records };
    const groups = { ...(base.groups || {}), ...(add.groups || {}) };
    const revoked = Array.from(new Set([...(base.revoked || []), ...(add.revoked || [])]));
    return { format: FORMAT, protected: base.protected, title: title || base.title || add.title || '', generated: new Date().toISOString(),
      count: Object.keys(records).length, records, revoked, groups };
  }

  function emptyJson(title) { return { format: FORMAT, protected: true, title: title || '', generated: new Date().toISOString(), count: 0, records: {}, revoked: [] }; }

  /** Mark / unmark a certificate as revoked. Returns {json, found} */
  async function setRevoked(json, id, revoked) {
    json = json && json.format === FORMAT ? { ...json } : emptyJson();
    const key = await keyFor(json, id);
    const found = !!json.records[key];
    const list = new Set(json.revoked || []);
    if (revoked) list.add(key); else list.delete(key);
    json.revoked = Array.from(list);
    json.generated = new Date().toISOString();
    return { json, found };
  }

  CG.verify = { buildJson, lookup, merge, setRevoked, keyFor, isRevoked, emptyJson, toB64, fromB64, FORMAT, RECORD_FIELDS };

  /* ================= verify.html page ================= */
  const TXT = {
    uz: { title: 'Sertifikatni tekshirish', lead: 'Sertifikat raqamini kiriting yoki QR kodni skanerlang.', ph: 'Masalan: CERT-2026-0015', check: 'Tekshirish',
      revoked: 'BEKOR QILINGAN', revokedText: 'Bu sertifikat beruvchi tashkilot tomonidan bekor qilingan va endi amal qilmaydi.', valid: 'HAQIQIY', notfound: 'TOPILMADI', notfoundText: 'Bunday raqamli sertifikat ro‘yxatda yo‘q. Raqamni tekshirib qayta kiriting.',
      certificate_id: 'Sertifikat raqami', name: 'Ishtirokchi', course: 'Kurs', level: 'Daraja', date: 'Sana', organization: 'Tashkilot',
      teacher: 'O‘qituvchi', score: 'Ball', duration: 'Davomiyligi', status: 'Holati', loading: 'Ma’lumotlar bazasi yuklanmoqda…',
      noDb: 'certificates.json fayli topilmadi. Uni verify.html bilan bir papkaga joylang yoki quyida faylni tanlang.', pick: 'certificates.json faylini tanlash',
      badDb: 'certificates.json fayli noto‘g‘ri formatda.', loaded: 'Bazada {n} ta sertifikat', back: '← Generatorga qaytish', privacy: 'Tekshiruv to‘liq brauzeringizda bajariladi.' },
    ru: { title: 'Проверка сертификата', lead: 'Введите номер сертификата или отсканируйте QR-код.', ph: 'Например: CERT-2026-0015', check: 'Проверить',
      revoked: 'АННУЛИРОВАН', revokedText: 'Этот сертификат аннулирован выдавшей организацией и больше не действителен.', valid: 'ДЕЙСТВИТЕЛЕН', notfound: 'НЕ НАЙДЕН', notfoundText: 'Сертификат с таким номером не найден. Проверьте номер и попробуйте снова.',
      certificate_id: 'Номер сертификата', name: 'Участник', course: 'Курс', level: 'Уровень', date: 'Дата', organization: 'Организация',
      teacher: 'Преподаватель', score: 'Балл', duration: 'Продолжительность', status: 'Статус', loading: 'Загрузка базы…',
      noDb: 'Файл certificates.json не найден. Разместите его рядом с verify.html или выберите файл ниже.', pick: 'Выбрать certificates.json',
      badDb: 'Неверный формат certificates.json.', loaded: 'В базе {n} сертификатов', back: '← К генератору', privacy: 'Проверка выполняется полностью в вашем браузере.' },
    en: { title: 'Certificate verification', lead: 'Enter the certificate number or scan the QR code.', ph: 'e.g. CERT-2026-0015', check: 'Verify',
      revoked: 'REVOKED', revokedText: 'This certificate has been revoked by the issuing organization and is no longer valid.', valid: 'VALID', notfound: 'NOT FOUND', notfoundText: 'No certificate with this number was found. Check the number and try again.',
      certificate_id: 'Certificate ID', name: 'Participant', course: 'Course', level: 'Level', date: 'Date', organization: 'Organization',
      teacher: 'Teacher', score: 'Score', duration: 'Duration', status: 'Status', loading: 'Loading database…',
      noDb: 'certificates.json was not found. Place it next to verify.html or choose the file below.', pick: 'Choose certificates.json',
      badDb: 'certificates.json has an invalid format.', loaded: '{n} certificates in database', back: '← Back to generator', privacy: 'Verification runs entirely in your browser.' },
  };

  function initVerifyPage() {
    const $ = (s) => document.querySelector(s);
    let settings = {};
    try { settings = JSON.parse(localStorage.getItem('cg.settings') || '{}') || {}; } catch (e) { /* ignore */ }
    let lang = new URLSearchParams(location.search).get('lang') || settings.lang || 'uz';
    if (!TXT[lang]) lang = 'uz';
    const theme = settings.theme || 'system';
    const dark = theme === 'dark' || (theme === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    let db = null;

    const t = (k, p) => (TXT[lang][k] || TXT.en[k] || k).replace(/\{(\w+)\}/g, (m, x) => (p && p[x] !== undefined ? p[x] : m));
    function applyLang() {
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-v]').forEach((n) => { n.textContent = t(n.dataset.v); });
      $('#vid').placeholder = t('ph');
      document.querySelectorAll('.lang-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      document.title = t('title');
      if (db) $('#dbinfo').textContent = t('loaded', { n: db.count });
    }
    document.querySelectorAll('.lang-switch button').forEach((b) => b.addEventListener('click', () => { lang = b.dataset.lang; applyLang(); if ($('#vid').value) check(); }));

    function row(label, value, cls) {
      const tr = document.createElement('tr');
      const th = document.createElement('th'); th.textContent = label;
      const td = document.createElement('td'); td.textContent = value;
      if (cls) td.className = cls;
      tr.append(th, td);
      return tr;
    }

    async function check() {
      const id = $('#vid').value.trim();
      const box = $('#result');
      box.innerHTML = '';
      if (!id || !db) return;
      let rec = null, rev = false;
      try { rec = await lookup(db, id); rev = isRevoked(db, await keyFor(db, id)); } catch (e) { rec = null; }
      const ok = rec && !rev;
      const card = document.createElement('div');
      card.className = 'v-card ' + (ok ? 'ok' : 'bad');
      const badge = document.createElement('div');
      badge.className = 'v-badge';
      badge.textContent = ok ? '✓ ' + t('valid') : '✕ ' + t(rec ? 'revoked' : 'notfound');
      card.appendChild(badge);
      const grp = rec && rec.g && db.groups && db.groups[rec.g];
      if (grp) {
        const head = document.createElement('div');
        head.className = 'v-issuer';
        const safe = (src) => typeof src === 'string' && (/^data:image\/(png|jpe?g|webp);base64,/i.test(src) || /^assets\/templates\/[\w.-]+\.(png|jpe?g)$/i.test(src));
        const logos = (grp.logos || []).filter(safe).slice(0, 6);
        if (logos.length) {
          const row = document.createElement('div');
          row.className = 'v-logos';
          logos.forEach((src) => { const im = document.createElement('img'); im.src = src; im.alt = ''; row.appendChild(im); });
          head.appendChild(row);
        }
        if (grp.title) { const h = document.createElement('div'); h.className = 'v-ctitle'; h.textContent = grp.title; head.appendChild(h); }
        card.appendChild(head);
      }
      if (rec) {
        if (rev) { const pr = document.createElement('p'); pr.textContent = t('revokedText'); card.appendChild(pr); }
        const table = document.createElement('table');
        RECORD_FIELDS.forEach((f) => { if (rec[f]) table.appendChild(row(t(f), rec[f])); });
        table.appendChild(row(t('status'), t(rev ? 'revoked' : 'valid'), rev ? 'st-bad' : 'st-ok'));
        card.appendChild(table);
      } else {
        const p = document.createElement('p');
        p.textContent = t('notfoundText');
        card.appendChild(p);
        const table = document.createElement('table');
        table.appendChild(row(t('certificate_id'), id));
        table.appendChild(row(t('status'), t('notfound'), 'st-bad'));
        card.appendChild(table);
      }
      box.appendChild(card);
      const url = new URL(location.href);
      url.searchParams.set('id', id);
      history.replaceState(null, '', url);
    }

    function useDb(json) {
      if (!json || json.format !== FORMAT || typeof json.records !== 'object') { $('#dbinfo').textContent = t('badDb'); return; }
      db = json;
      $('#dbinfo').textContent = t('loaded', { n: json.count });
      if (json.title) $('#vtitle').textContent = json.title;
      $('#pickwrap').hidden = true;
      if ($('#vid').value) check();
    }

    $('#vform').addEventListener('submit', (e) => { e.preventDefault(); check(); });
    $('#pick').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try { useDb(JSON.parse(await f.text())); } catch (err) { $('#dbinfo').textContent = t('badDb'); }
    });

    const qid = new URLSearchParams(location.search).get('id');
    if (qid) $('#vid').value = qid;
    applyLang();
    $('#dbinfo').textContent = t('loading');
    fetch('certificates.json', { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(useDb)
      .catch(() => { $('#dbinfo').textContent = t('noDb'); $('#pickwrap').hidden = false; });
  }

  if (document.documentElement.dataset.page === 'verify') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVerifyPage);
    else initVerifyPage();
  }
})();
