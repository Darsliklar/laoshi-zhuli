/* qr.js — QR code generation (qrcode-generator library, drawn straight onto canvas) */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});

  const cache = new Map();
  const MAX_CACHE = 64;

  function matrix(text, ecl) {
    if (typeof qrcode === 'undefined') throw new CG.UserError('err_lib_missing', { lib: 'QRCode' });
    const key = (ecl || 'M') + '|' + text;
    if (cache.has(key)) return cache.get(key);
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const q = qrcode(0, ecl || 'M');
    q.addData(String(text || ' '), 'Byte');
    q.make();
    const n = q.getModuleCount();
    const m = new Uint8Array(n * n);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) m[r * n + c] = q.isDark(r, c) ? 1 : 0;
    const res = { n, m };
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(key, res);
    return res;
  }

  /** Draw a QR code into box (x,y,size) on ctx */
  function draw(ctx, text, x, y, size, opts) {
    opts = opts || {};
    const { n, m } = matrix(text, opts.ecl);
    const margin = opts.margin === undefined ? 1 : opts.margin;
    const total = n + margin * 2;
    const cell = size / total;
    if (opts.bg && opts.bg !== 'transparent') {
      ctx.fillStyle = opts.bg;
      ctx.fillRect(x, y, size, size);
    }
    ctx.fillStyle = opts.color || '#000';
    // draw row runs; overlap by a hair to avoid anti-aliasing seams
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (m[r * n + c]) {
          let e = c;
          while (e < n && m[r * n + e]) e++;
          ctx.fillRect(x + (c + margin) * cell, y + (r + margin) * cell, (e - c) * cell + 0.3, cell + 0.3);
          c = e;
        } else c++;
      }
    }
  }

  /** QR text for a participant, according to project QR settings */
  function content(project, vars) {
    const q = project.qr || {};
    const id = vars.certificate_id || '';
    switch (q.mode) {
      case 'id': return id;
      case 'url': return CG.data.replaceVars(q.custom || '', vars);
      case 'text': return CG.data.replaceVars(q.custom || '', vars);
      case 'verify':
      default: {
        const base = (q.verifyUrl || '').trim() || 'verify.html';
        return base + (base.includes('?') ? '&' : '?') + 'id=' + encodeURIComponent(id);
      }
    }
  }

  CG.qr = { matrix, draw, content };
})();
