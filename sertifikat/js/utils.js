/* utils.js — small shared helpers. No user data is ever inserted as HTML. */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});

  const U = {};

  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /** Create an element. attrs: {class, text, html(never with user data), on:{click:fn}, ...attributes} */
  U.el = function (tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'on') for (const ev in v) node.addEventListener(ev, v[ev]);
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k === 'dataset') Object.assign(node.dataset, v);
        else if (k in node && typeof v !== 'string') node[k] = v;
        else node.setAttribute(k, v === true ? '' : v);
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c === null || c === undefined || c === false) return;
        node.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
      });
    }
    return node;
  };

  U.clear = (node) => { while (node && node.firstChild) node.removeChild(node.firstChild); return node; };

  U.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  U.nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
  U.round = (v, d = 2) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);

  U.debounce = function (fn, ms) {
    let t;
    return function () { const a = arguments, s = this; clearTimeout(t); t = setTimeout(() => fn.apply(s, a), ms); };
  };

  U.fmtBytes = function (n) {
    if (!n && n !== 0) return '—';
    const u = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return (i ? n.toFixed(1) : n) + ' ' + u[i];
  };

  /** Variable key from a column header: "Full Name" -> "full_name", "Город" -> "город", "姓名" -> "姓名" */
  U.slugify = function (s) {
    return String(s || '').trim().toLowerCase()
      .replace(/[’'`]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '_')
      .replace(/^_+|_+$/g, '');
  };

  /** Make a string safe as a file name on Windows, macOS and Linux */
  U.sanitizeFilename = function (s, maxLen = 120) {
    let r = String(s || '')
      .replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[._]+|[._]+$/g, '');
    if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(r)) r = '_' + r;
    if (r.length > maxLen) r = r.slice(0, maxLen);
    return r || 'certificate';
  };

  U.download = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = U.el('a', { href: url, download: filename, style: { display: 'none' } });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  U.readAsDataURL = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(file);
  });
  U.readAsArrayBuffer = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsArrayBuffer(file);
  });
  U.readAsText = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.readAsText(file);
  });

  U.loadImage = (src) => new Promise((res, rej) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('image-load'));
    img.src = src;
  });

  /** Accept an uploaded image file, validate and downscale huge images. Returns {src, width, height, downscaled} */
  U.acceptImageFile = async function (file, opts) {
    opts = opts || {};
    const maxSide = opts.maxSide || 4000;
    const okTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!okTypes.includes(file.type) && !['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) {
      throw new CG.UserError('err_image_type');
    }
    if (file.size > 40 * 1024 * 1024) throw new CG.UserError('err_image_huge');
    let src = await U.readAsDataURL(file);
    const isSvg = file.type === 'image/svg+xml' || ext === 'svg';
    let img;
    try { img = await U.loadImage(src); } catch (e) { throw new CG.UserError('err_image_invalid'); }
    let w = img.naturalWidth || 800, h = img.naturalHeight || 600;
    let downscaled = false;
    // SVG is rasterised so it never executes scripts and renders identically everywhere
    if (isSvg || Math.max(w, h) > maxSide) {
      let scale = Math.min(1, maxSide / Math.max(w, h));
      if (isSvg) scale = Math.max(1, 1200 / Math.max(w, h)) * Math.min(1, maxSide / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
      const c = document.createElement('canvas');
      c.width = cw; c.height = ch;
      c.getContext('2d').drawImage(img, 0, 0, cw, ch);
      const keepAlpha = isSvg || file.type === 'image/png';
      src = c.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', 0.92);
      downscaled = !isSvg;
      w = cw; h = ch;
      c.width = c.height = 0;
    }
    return { src, width: w, height: h, downscaled };
  };

  /** Toast notification */
  U.toast = function (msg, type, ms) {
    let host = U.$('#toasts');
    if (!host) { host = U.el('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.appendChild(host); }
    const t = U.el('div', { class: 'toast ' + (type || 'info'), role: type === 'error' ? 'alert' : 'status' }, msg);
    host.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms || (type === 'error' ? 6000 : 3200));
  };

  const pad = (n, l = 2) => String(n).padStart(l, '0');
  /** Format a date {y,m,d} or Date using a pattern: dd.mm.yyyy, dd/mm/yyyy, yyyy-mm-dd, mm/dd/yyyy, d MMMM yyyy */
  U.formatDate = function (d, pattern, lang) {
    let y, m, day;
    if (d instanceof Date) { y = d.getFullYear(); m = d.getMonth() + 1; day = d.getDate(); }
    else { y = d.y; m = d.m; day = d.d; }
    pattern = pattern || 'dd.mm.yyyy';
    if (pattern === 'd MMMM yyyy') {
      const months = (CG.i18n && CG.i18n.months(lang)) || [];
      return day + ' ' + (months[m - 1] || pad(m)) + ' ' + y;
    }
    return pattern.replace('yyyy', y).replace('dd', pad(day)).replace('mm', pad(m));
  };

  /** Cheap stable hash -> base32 string (used for {{RANDOM}} id tokens) */
  U.hashCode = function (str, len) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let n = (h2 >>> 0) * 4294967296 + (h1 >>> 0);
    let out = '';
    for (let i = 0; i < (len || 4); i++) { out += alphabet[n % 32]; n = Math.floor(n / 32); }
    return out;
  };

  U.hasCJK = (s) => /[⺀-鿿豈-﫿＀-￯　-〿]/.test(s || '');

  U.mmToPx = (mm) => (mm * 96) / 25.4;
  U.pxToMm = (px) => (px * 25.4) / 96;

  /** Error with an i18n key, shown to the user in their language */
  CG.UserError = class extends Error {
    constructor(key, params) { super(key); this.key = key; this.params = params; }
  };
  U.errorMessage = function (e) {
    if (e instanceof CG.UserError) return CG.i18n.t(e.key, e.params);
    if (e && /memory|allocation|RangeError/i.test(String(e.message || e.name))) return CG.i18n.t('err_memory');
    return CG.i18n.t('err_unexpected') + (e && e.message ? ' (' + e.message + ')' : '');
  };

  U.deepClone = (o) => JSON.parse(JSON.stringify(o));

  /** Clone a template while sharing big image strings (cheap snapshots for undo) */
  U.cloneTemplate = function (t) {
    return {
      ...t,
      page: { ...t.page },
      background: t.background ? { ...t.background } : null,
      elements: t.elements.map((e) => ({ ...e })),
    };
  };

  /* Static inline icons (our own markup — never user data) */
  const ICONS = {
    dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
    table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14',
    template: 'M4 4h16v16H4zM4 9h16M9 9v11',
    mapping: 'M4 7h10M10 3l4 4-4 4M20 17H10M14 13l-4 4 4 4',
    design: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
    preview: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
    generate: 'M13 2L3 14h9l-1 8 10-12h-9z',
    settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    upload: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12',
    download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
    plus: 'M12 5v14M5 12h14',
    trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-3',
    redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 000 10h3',
    text: 'M4 7V4h16v3M9 20h6M12 4v16',
    image: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM21 15l-5-5L5 21',
    qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2',
    line: 'M4 12h16',
    rect: 'M4 6h16v12H4z',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
    unlock: 'M5 11h14v10H5zM8 11V7a4 4 0 017.5-2',
    up: 'M18 15l-6-6-6 6', down: 'M6 9l6 6 6-6', left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6',
    menu: 'M3 6h18M3 12h18M3 18h18',
    moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
    sun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
    check: 'M20 6L9 17l-5-5',
    x: 'M18 6L6 18M6 6l12 12',
    pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
    play: 'M6 3l14 9-14 9z',
    signature: 'M3 17c3-6 5-9 7-9s-1 9 1 9 3-4 5-4 1 3 3 3M3 21h18',
    stamp: 'M12 3a4 4 0 00-2 7.5V13H5v4h14v-4h-5v-2.5A4 4 0 0012 3zM5 21h14',
    centerH: 'M12 3v18M7 8h10v8H7z',
    centerV: 'M3 12h18M8 7h8v10H8z',
    fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    zoomIn: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3M11 8v6M8 11h6',
    zoomOut: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3M8 11h6',
    file: 'M14 3H6v18h12V7zM14 3v4h4',
    refresh: 'M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5',
    alignLeft: 'M4 6h16M4 10h10M4 14h16M4 18h10',
    alignCenter: 'M4 6h16M7 10h10M4 14h16M7 18h10',
    alignRight: 'M4 6h16M10 10h10M4 14h16M10 18h10',
    user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 3a4 4 0 100 8 4 4 0 000-8z',
    award: 'M12 2a6 6 0 100 12 6 6 0 000-12zM8.2 12.9L7 22l5-3 5 3-1.2-9.1',
    layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
    database: 'M12 2c5 0 9 1.3 9 3s-4 3-9 3-9-1.3-9-3 4-3 9-3zM21 12c0 1.7-4 3-9 3s-9-1.3-9-3M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5',
    clock: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v6l4 2',
    alert: 'M12 2L1 21h22L12 2zM12 9v5M12 17.5v.5',
    info: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 11v6M12 7.5v.5',
    search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-4.3-4.3',
  };
  U.icon = function (name, size) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size || 18);
    svg.setAttribute('height', size || 18);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('ic');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', ICONS[name] || ICONS.info);
    svg.appendChild(p);
    return svg;
  };
  /** Button helper: U.btn({icon, label(i18n key), text, cls, title(i18n), onClick}) */
  U.btn = function (o) {
    const b = U.el('button', { type: 'button', class: 'btn ' + (o.cls || '') });
    if (o.icon) b.appendChild(U.icon(o.icon, o.iconSize));
    if (o.label) { const s = U.el('span', { 'data-i18n': o.label }); s.textContent = CG.i18n.t(o.label); b.appendChild(s); }
    if (o.text) b.appendChild(U.el('span', { text: o.text }));
    if (o.title) { b.dataset.i18nTitle = o.title; b.title = CG.i18n.t(o.title); b.setAttribute('aria-label', CG.i18n.t(o.title)); }
    if (o.onClick) b.addEventListener('click', o.onClick);
    if (o.disabled) b.disabled = true;
    return b;
  };

  CG.util = U;
})();
