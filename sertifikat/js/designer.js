/* designer.js — visual certificate editor.
   The certificate is drawn by the real renderer on a canvas; transparent boxes on top of it
   let the user drag, resize and rotate every element (name, course, date, QR, logo, ...). */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;
  const t = (k, p) => CG.i18n.t(k, p);

  const D = {
    selectedId: null,
    zoom: 1,
    zoomMode: 'fit',
    showRaw: false,
    snap: true,
    history: [],
    hpos: -1,
    dom: {},
    active: false,
  };

  const project = () => CG.app.project;
  const tpl = () => CG.app.project.template;
  const findEl = (id) => tpl().elements.find((e) => e.id === id);
  const selected = () => (D.selectedId ? findEl(D.selectedId) : null);
  const pagePx = () => CG.tpl.pageSizePx(tpl().page);

  /* ---------------- History (undo/redo) ---------------- */
  function resetHistory() {
    D.history = [U.cloneTemplate(tpl())];
    D.hpos = 0;
    updateUndoButtons();
  }
  function record() {
    D.history = D.history.slice(0, D.hpos + 1);
    D.history.push(U.cloneTemplate(tpl()));
    if (D.history.length > 80) D.history.shift();
    D.hpos = D.history.length - 1;
    updateUndoButtons();
    CG.app.changed('template');
  }
  const recordSoon = U.debounce(record, 450);
  function restore(pos) {
    if (pos < 0 || pos >= D.history.length) return;
    D.hpos = pos;
    CG.app.project.template = U.cloneTemplate(D.history[pos]);
    if (D.selectedId && !findEl(D.selectedId)) D.selectedId = null;
    rebuild();
    updateUndoButtons();
    CG.app.changed('template');
  }
  const undo = () => restore(D.hpos - 1);
  const redo = () => restore(D.hpos + 1);
  function updateUndoButtons() {
    if (D.dom.undo) D.dom.undo.disabled = D.hpos <= 0;
    if (D.dom.redo) D.dom.redo.disabled = D.hpos >= D.history.length - 1;
  }

  /* ---------------- Rendering ---------------- */
  let raf = 0;
  function requestRender() {
    if (raf || !D.active) return;
    raf = requestAnimationFrame(doRender);
  }
  function editorVars() {
    const vars = CG.app.previewVars();
    if (!D.showRaw) return vars;
    const raw = {};
    Object.keys(vars).forEach((k) => { raw[k] = '{{' + k + '}}'; });
    return raw;
  }
  function doRender() {
    raf = 0;
    const c = D.dom.canvas;
    if (!c) return;
    const P = pagePx();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(P.w * D.zoom * dpr), h = Math.round(P.h * D.zoom * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    c.style.width = P.w * D.zoom + 'px';
    c.style.height = P.h * D.zoom + 'px';
    const vars = editorVars();
    const ctx = c.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const realVars = CG.app.previewVars();
    CG.tpl.render(ctx, project(), tpl(), vars, { scale: D.zoom * dpr, editor: true, qrText: CG.qr.content(project(), realVars) });
    CG.tpl.prepare(tpl(), vars).then((fresh) => { if (fresh) requestRender(); });
  }

  /* ---------------- Zoom ---------------- */
  function fitZoom() {
    const wrap = D.dom.wrap;
    if (!wrap || !wrap.clientWidth) return 1;
    const P = pagePx();
    return U.clamp(Math.min((wrap.clientWidth - 48) / P.w, (wrap.clientHeight - 48) / P.h), 0.1, 3);
  }
  function setZoom(z, mode) {
    D.zoomMode = mode || 'manual';
    D.zoom = D.zoomMode === 'fit' ? fitZoom() : U.clamp(z, 0.1, 4);
    const P = pagePx();
    D.dom.stage.style.width = P.w * D.zoom + 'px';
    D.dom.stage.style.height = P.h * D.zoom + 'px';
    D.dom.zoomLabel.textContent = Math.round(D.zoom * 100) + '%';
    buildOverlay();
    requestRender();
  }

  /* ---------------- Overlay (selection boxes) ---------------- */
  function labelFor(el) {
    if (el.type === 'text') return (el.text || '').replace(/\s+/g, ' ').slice(0, 40) || t('el_text');
    if (el.type === 'image') return t('role_' + (el.role || 'image'));
    return t('el_' + el.type);
  }

  function placeBox(box, el) {
    const z = D.zoom;
    box.style.left = el.x * z + 'px';
    box.style.top = el.y * z + 'px';
    box.style.width = Math.max(4, el.w * z) + 'px';
    box.style.height = Math.max(4, el.h * z) + 'px';
    box.style.transform = el.rotation ? 'rotate(' + el.rotation + 'deg)' : '';
  }

  function buildOverlay() {
    const ov = D.dom.overlay;
    U.clear(ov);
    tpl().elements.forEach((el) => {
      const box = U.el('div', {
        class: 'el-box' + (el.id === D.selectedId ? ' selected' : '') + (el.locked ? ' locked' : '') + ' t-' + el.type,
        dataset: { id: el.id },
        title: labelFor(el),
      });
      placeBox(box, el);
      if (el.id === D.selectedId && !el.locked) {
        const hs = el.type === 'line' ? ['w', 'e'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
        hs.forEach((h) => box.appendChild(U.el('div', { class: 'h h-' + h, dataset: { handle: h } })));
        box.appendChild(U.el('div', { class: 'h h-rot', dataset: { handle: 'rot' }, title: t('rotate') }));
      }
      ov.appendChild(box);
    });
    ov.appendChild(D.dom.guideV = U.el('div', { class: 'guide v', hidden: true }));
    ov.appendChild(D.dom.guideH = U.el('div', { class: 'guide h', hidden: true }));
  }
  function updateBox(el) {
    const box = D.dom.overlay.querySelector('[data-id="' + el.id + '"]');
    if (box) placeBox(box, el);
  }

  /* ---------------- Pointer interaction ---------------- */
  let drag = null;
  function toPage(e) {
    const r = D.dom.stage.getBoundingClientRect();
    return { x: (e.clientX - r.left) / D.zoom, y: (e.clientY - r.top) / D.zoom };
  }
  function onPointerDown(e) {
    if (e.button !== 0) return;
    const handle = e.target.dataset.handle;
    const box = e.target.closest('.el-box');
    if (!box) { select(null); return; }
    const el = findEl(box.dataset.id);
    if (!el) return;
    if (el.id !== D.selectedId) select(el.id);
    if (el.locked) return;
    e.preventDefault();
    D.dom.overlay.setPointerCapture(e.pointerId);
    const p = toPage(e);
    drag = { mode: handle ? (handle === 'rot' ? 'rotate' : 'resize') : 'move', handle, el, start: p, orig: { ...el }, moved: false };
    D.dom.wrap.focus({ preventScroll: true });
  }
  function onPointerMove(e) {
    if (!drag) return;
    const p = toPage(e);
    const dx = p.x - drag.start.x, dy = p.y - drag.start.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 0.5 / D.zoom) return;
    drag.moved = true;
    const el = drag.el, o = drag.orig;
    if (drag.mode === 'move') {
      let nx = o.x + dx, ny = o.y + dy;
      const snapped = D.snap && !e.altKey ? snapMove(el, nx, ny) : { x: nx, y: ny, gx: null, gy: null };
      el.x = snapped.x; el.y = snapped.y;
      showGuides(snapped.gx, snapped.gy);
    } else if (drag.mode === 'resize') {
      resizeFrom(el, o, drag.handle, dx, dy, e.shiftKey);
    } else if (drag.mode === 'rotate') {
      const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      let a = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      else { const n45 = Math.round(a / 45) * 45; if (Math.abs(a - n45) < 4) a = n45; }
      a = ((a % 360) + 360) % 360;
      if (a > 180) a -= 360;
      el.rotation = U.round(a, 1);
    }
    updateBox(el);
    requestRender();
    syncGeometryInputs(el);
  }
  function onPointerUp() {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    showGuides(null, null);
    if (moved) { record(); }
  }

  function snapMove(el, nx, ny) {
    const P = pagePx();
    const tol = 6 / D.zoom;
    const cx = nx + el.w / 2, cy = ny + el.h / 2;
    const xs = [P.w / 2], ys = [P.h / 2];
    tpl().elements.forEach((o) => { if (o.id !== el.id && o.w < P.w * 0.95) { xs.push(o.x + o.w / 2); ys.push(o.y + o.h / 2); } });
    let gx = null, gy = null;
    for (const x of xs) if (Math.abs(cx - x) < tol) { nx = x - el.w / 2; gx = x; break; }
    for (const y of ys) if (Math.abs(cy - y) < tol) { ny = y - el.h / 2; gy = y; break; }
    return { x: nx, y: ny, gx, gy };
  }
  function showGuides(gx, gy) {
    if (!D.dom.guideV) return;
    D.dom.guideV.hidden = gx === null; D.dom.guideH.hidden = gy === null;
    if (gx !== null) D.dom.guideV.style.left = gx * D.zoom + 'px';
    if (gy !== null) D.dom.guideH.style.top = gy * D.zoom + 'px';
  }

  function resizeFrom(el, o, handle, dx, dy, shift) {
    const rad = ((o.rotation || 0) * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    // mouse delta in the element's local (unrotated) axes
    const lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
    const sx = handle.includes('e') ? 1 : handle.includes('w') ? -1 : 0;
    const sy = handle.includes('s') ? 1 : handle.includes('n') ? -1 : 0;
    let w = o.w + sx * lx, h = o.h + sy * ly;
    const keep = (sx && sy) && (shift || el.type === 'qr' || el.type === 'image');
    if (keep) {
      const r = o.w / o.h;
      if (Math.abs(w / o.w) > Math.abs(h / o.h)) h = w / r; else w = h * r;
    }
    const min = 8;
    w = Math.max(min, w); h = Math.max(el.type === 'line' ? o.h : min, h);
    if (el.type === 'qr') { const s = sx && !sy ? w : !sx && sy ? h : Math.max(w, h); w = h = s; }
    // shift centre so the opposite side stays fixed
    const dw = w - o.w, dh = h - o.h;
    const lcx = (sx * dw) / 2, lcy = (sy * dh) / 2;
    if (el.type === 'qr' && (!sx || !sy)) { /* grows symmetrically on the other axis */ }
    const gcx = lcx * cos - lcy * sin, gcy = lcx * sin + lcy * cos;
    const cx = o.x + o.w / 2 + gcx, cy = o.y + o.h / 2 + gcy;
    el.w = w; el.h = h; el.x = cx - w / 2; el.y = cy - h / 2;
  }

  /* ---------------- Keyboard ---------------- */
  function onKey(e) {
    if (!D.active) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    const el = selected();
    if (!el) return;
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeSelected(); return; }
    if (e.key === 'Escape') { select(null); return; }
    const step = e.shiftKey ? 10 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key] && !el.locked) {
      e.preventDefault();
      el.x += moves[e.key][0]; el.y += moves[e.key][1];
      updateBox(el); requestRender(); syncGeometryInputs(el); recordSoon();
    }
  }

  /* ---------------- Element operations ---------------- */
  function select(id) {
    D.selectedId = id;
    buildOverlay();
    buildProps();
    buildLayers();
  }
  function addElement(el) {
    tpl().elements.push(el);
    D.selectedId = el.id;
    rebuild();
    record();
  }
  function duplicate() {
    const el = selected();
    if (!el) return;
    const c = { ...el, id: U.uid(), x: el.x + 14, y: el.y + 14, locked: false };
    const arr = tpl().elements;
    arr.splice(arr.indexOf(el) + 1, 0, c);
    D.selectedId = c.id;
    rebuild(); record();
  }
  function removeSelected() {
    const el = selected();
    if (!el) return;
    const arr = tpl().elements;
    arr.splice(arr.indexOf(el), 1);
    D.selectedId = null;
    rebuild(); record();
  }
  function moveLayer(el, dir) {
    const arr = tpl().elements;
    const i = arr.indexOf(el), j = i + dir;
    if (j < 0 || j >= arr.length) return;
    arr.splice(i, 1); arr.splice(j, 0, el);
    rebuild(); record();
  }
  function centerEl(el, axis) {
    const P = pagePx();
    if (axis === 'h') el.x = (P.w - el.w) / 2; else el.y = (P.h - el.h) / 2;
    updateBox(el); requestRender(); syncGeometryInputs(el); record();
  }

  function pickFile(accept) {
    return new Promise((resolve) => {
      const inp = U.el('input', { type: 'file', accept, style: { display: 'none' } });
      inp.addEventListener('change', () => { resolve(inp.files[0] || null); inp.remove(); });
      document.body.appendChild(inp);
      inp.click();
    });
  }
  const IMG_ACCEPT = 'image/png,image/jpeg,image/svg+xml,image/webp,.png,.jpg,.jpeg,.svg';

  async function loadIntoImage(el, file) {
    try {
      const r = await U.acceptImageFile(file, { maxSide: 1800 });
      el.src = r.src;
      const ratio = r.height / r.width;
      if (ratio > 0) {
        const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
        const area = el.w * el.h;
        el.w = Math.sqrt(area / ratio); el.h = el.w * ratio;
        el.x = cx - el.w / 2; el.y = cy - el.h / 2;
      }
      await CG.tpl.loadImageCached(el.src);
      rebuild(); record();
    } catch (e) { U.toast(U.errorMessage(e), 'error'); }
  }

  async function addImage(role) {
    const file = await pickFile(IMG_ACCEPT);
    if (!file) return;
    const sizes = { logo: [140, 100], signature: [200, 70], stamp: [140, 140], image: [200, 150] };
    const s = sizes[role] || sizes.image;
    const el = CG.tpl.newElement('image', tpl().page, { role, w: s[0], h: s[1] });
    tpl().elements.push(el);
    D.selectedId = el.id;
    await loadIntoImage(el, file);
  }

  function addText(preset) {
    const P = pagePx();
    const presets = {
      text: { text: t('new_text'), fontSize: 24, w: P.w * 0.4, h: 44 },
      name: { text: '{{name}}', fontSize: 52, bold: true, fontFamily: 'Playfair Display', w: P.w * 0.7, h: 80 },
      course: { text: '{{course}}', fontSize: 28, fontFamily: 'Noto Serif', w: P.w * 0.6, h: 48 },
      date: { text: '{{date}}', fontSize: 18, w: 260, h: 32 },
      certificate_id: { text: '{{certificate_id}}', fontSize: 16, w: 280, h: 30 },
    };
    const o = presets[preset] || { text: '{{' + preset + '}}', fontSize: 22, w: P.w * 0.4, h: 40 };
    addElement(CG.tpl.newElement('text', tpl().page, o));
  }

  /* ---------------- Background & page ---------------- */
  function pageForImage(w, h) {
    const r = w / h, a4 = 297 / 210;
    if (Math.abs(r - a4) / a4 < 0.03) return { preset: 'A4', orientation: 'landscape' };
    if (Math.abs(1 / r - a4) / a4 < 0.03) return { preset: 'A4', orientation: 'portrait' };
    return r >= 1 ? { preset: 'custom', orientation: 'landscape', wmm: 297, hmm: U.round(297 / r, 1) }
      : { preset: 'custom', orientation: 'portrait', wmm: U.round(297 * r, 1), hmm: 297 };
  }

  async function setBackgroundFile(file, opts) {
    opts = opts || {};
    try {
      const r = await U.acceptImageFile(file, { maxSide: 4200 });
      if (r.downscaled) U.toast(t('img_downscaled'), 'info');
      const T = tpl();
      const newPage = pageForImage(r.width, r.height);
      if (T.elements.length && !opts.replaceElements) CG.tpl.resizePage(T, newPage);
      else T.page = newPage;
      T.background = { src: r.src, fit: 'stretch', w: r.width, h: r.height };
      T.bgColor = '#ffffff';
      if (opts.replaceElements || !T.elements.length) { T.elements = CG.tpl.imageModeElements(T.page); T.templateId = 'image'; }
      await CG.tpl.loadImageCached(r.src);
      D.selectedId = null;
      if (D.active) { setZoom(D.zoom, D.zoomMode); }
      rebuild(); record();
      return true;
    } catch (e) {
      U.toast(U.errorMessage(e), 'error');
      return false;
    }
  }

  function changePage(newPage) {
    CG.tpl.resizePage(tpl(), newPage);
    setZoom(D.zoom, D.zoomMode);
    rebuild(); record();
  }

  /* ---------------- Properties panel ---------------- */
  function field(labelKey, control, opts) {
    const id = 'f-' + U.uid();
    if (control.tagName && ['INPUT', 'SELECT', 'TEXTAREA'].includes(control.tagName)) control.id = id;
    return U.el('div', { class: 'field' + (opts && opts.cls ? ' ' + opts.cls : '') }, [
      U.el('label', { for: id, 'data-i18n': labelKey, text: t(labelKey) }), control,
    ]);
  }
  function changed(el) {
    if (el) updateBox(el);
    requestRender();
    recordSoon();
  }
  function numInput(obj, key, o) {
    o = o || {};
    const toView = o.mm ? (v) => U.round(U.pxToMm(v), 1) : o.pct ? (v) => Math.round(v * 100) : (v) => U.round(v, 2);
    const fromView = o.mm ? (v) => U.mmToPx(v) : o.pct ? (v) => v / 100 : (v) => v;
    const inp = U.el('input', { type: 'number', step: o.step || (o.mm ? 0.5 : 1), value: toView(+obj[key] || 0), class: 'inp' });
    if (o.min !== undefined) inp.min = o.min;
    if (o.max !== undefined) inp.max = o.max;
    inp.dataset.key = key;
    inp.addEventListener('input', () => {
      const v = parseFloat(inp.value);
      if (isNaN(v)) return;
      obj[key] = fromView(o.min !== undefined ? Math.max(o.min, v) : v);
      if (o.after) o.after();
      changed(obj.id ? obj : null);
    });
    inp._sync = () => { inp.value = toView(+obj[key] || 0); };
    return inp;
  }
  function colorInput(obj, key, allowTransparent) {
    const wrap = U.el('div', { class: 'color-row' });
    const isT = obj[key] === 'transparent' || !obj[key];
    const inp = U.el('input', { type: 'color', value: isT ? '#ffffff' : toHex(obj[key]), class: 'inp-color' });
    const txt = U.el('input', { type: 'text', value: isT ? '' : obj[key], class: 'inp inp-hex', maxlength: 9, spellcheck: false });
    inp.addEventListener('input', () => { obj[key] = inp.value; txt.value = inp.value; if (cb) cb.checked = false; changed(obj); });
    txt.addEventListener('change', () => { if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(txt.value)) { obj[key] = txt.value; inp.value = toHex(txt.value); changed(obj); } });
    wrap.append(inp, txt);
    let cb = null;
    if (allowTransparent) {
      cb = U.el('input', { type: 'checkbox', checked: isT });
      cb.addEventListener('change', () => { obj[key] = cb.checked ? 'transparent' : inp.value; changed(obj); });
      wrap.appendChild(U.el('label', { class: 'chk small' }, [cb, U.el('span', { text: t('transparent') })]));
    }
    return wrap;
  }
  function toHex(c) {
    if (/^#[0-9a-f]{6}$/i.test(c)) return c;
    if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('');
    return '#000000';
  }
  function selectInput(obj, key, options, after) {
    const s = U.el('select', { class: 'inp' });
    options.forEach(([v, label]) => s.appendChild(U.el('option', { value: v, text: label, selected: String(obj[key]) === String(v) })));
    s.addEventListener('change', () => { obj[key] = s.value; if (after) after(); changed(obj.id ? obj : null); });
    return s;
  }
  function checkInput(obj, key, labelKey, after) {
    const cb = U.el('input', { type: 'checkbox', checked: !!obj[key] });
    cb.addEventListener('change', () => { obj[key] = cb.checked; if (after) after(); changed(obj.id ? obj : null); });
    return U.el('label', { class: 'chk' }, [cb, U.el('span', { 'data-i18n': labelKey, text: t(labelKey) })]);
  }
  function toggleBtn(obj, key, text, titleKey, cls) {
    const b = U.el('button', { type: 'button', class: 'tbtn ' + (cls || ''), 'aria-pressed': String(!!obj[key]), title: t(titleKey), 'aria-label': t(titleKey), text });
    b.addEventListener('click', () => { obj[key] = !obj[key]; b.setAttribute('aria-pressed', String(!!obj[key])); changed(obj); });
    return b;
  }
  function segmented(obj, key, items) {
    const g = U.el('div', { class: 'seg', role: 'group' });
    items.forEach(([v, icon, titleKey]) => {
      const b = U.el('button', { type: 'button', class: 'tbtn', 'aria-pressed': String(obj[key] === v), title: t(titleKey), 'aria-label': t(titleKey) });
      if (icon.length > 2) b.appendChild(U.icon(icon, 16)); else b.textContent = icon;
      b.addEventListener('click', () => { obj[key] = v; U.$$('button', g).forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); changed(obj); });
      g.appendChild(b);
    });
    return g;
  }
  function variableSelect(onPick) {
    const s = U.el('select', { class: 'inp', 'aria-label': t('insert_variable') });
    s.appendChild(U.el('option', { value: '', text: '+ ' + t('insert_variable') }));
    CG.data.variableList(project()).forEach((k) => s.appendChild(U.el('option', { value: k, text: '{{' + k + '}}' })));
    s.addEventListener('change', () => { if (s.value) onPick('{{' + s.value + '}}'); s.value = ''; });
    return s;
  }

  let geomInputs = [];
  function syncGeometryInputs() { geomInputs.forEach((i) => i._sync && i._sync()); }

  function section(titleKey, children) {
    return U.el('div', { class: 'psec' }, [U.el('h4', { 'data-i18n': titleKey, text: t(titleKey) })].concat(children));
  }

  function buildProps() {
    const host = D.dom.props;
    U.clear(host);
    geomInputs = [];
    const el = selected();
    if (!el) { buildPageProps(host); return; }

    host.appendChild(U.el('div', { class: 'props-head' }, [
      U.el('strong', { text: t(el.type === 'image' ? 'role_' + (el.role || 'image') : 'el_' + el.type) }),
      U.el('div', { class: 'row gap-xs' }, [
        U.btn({ icon: 'copy', cls: 'icon sm', title: 'duplicate', onClick: duplicate }),
        U.btn({ icon: 'trash', cls: 'icon sm danger', title: 'delete', onClick: removeSelected }),
      ]),
    ]));

    // type specific
    if (el.type === 'text') {
      const ta = U.el('textarea', { class: 'inp', rows: 3, value: el.text, spellcheck: false });
      ta.value = el.text;
      ta.addEventListener('input', () => { el.text = ta.value; changed(el); buildLayersSoon(); });
      D.dom.textArea = ta;
      const vs = variableSelect((v) => {
        const s = ta.selectionStart ?? ta.value.length, e2 = ta.selectionEnd ?? ta.value.length;
        ta.value = ta.value.slice(0, s) + v + ta.value.slice(e2);
        el.text = ta.value; changed(el); buildLayersSoon();
        ta.focus(); ta.selectionStart = ta.selectionEnd = s + v.length;
      });
      const fonts = CG.tpl.FONTS.map((f) => [f.name, f.label]);
      host.appendChild(section('sec_text', [
        field('text_content', ta), vs,
        U.el('p', { class: 'hint', 'data-i18n': 'text_hint', text: t('text_hint') }),
      ]));
      const size = numInput(el, 'fontSize', { min: 4, step: 1 });
      geomInputs.push(size);
      host.appendChild(section('sec_font', [
        field('font', selectInput(el, 'fontFamily', fonts)),
        U.el('div', { class: 'grid2' }, [field('font_size', size), field('color', colorInput(el, 'color'))]),
        U.el('div', { class: 'row gap-xs wrap' }, [
          toggleBtn(el, 'bold', 'B', 'bold', 'b'), toggleBtn(el, 'italic', 'I', 'italic', 'i'), toggleBtn(el, 'underline', 'U', 'underline', 'u'),
          toggleBtn(el, 'uppercase', 'AA', 'uppercase'),
          segmented(el, 'align', [['left', 'alignLeft', 'align_left'], ['center', 'alignCenter', 'align_center'], ['right', 'alignRight', 'align_right']]),
        ]),
        U.el('div', { class: 'grid2' }, [
          field('letter_spacing', numInput(el, 'letterSpacing', { step: 0.5 })),
          field('line_height', numInput(el, 'lineHeight', { step: 0.05, min: 0.5 })),
        ]),
        field('valign', selectInput(el, 'valign', [['top', t('v_top')], ['middle', t('v_middle')], ['bottom', t('v_bottom')]])),
        checkInput(el, 'autoFit', 'auto_fit'),
        checkInput(el, 'wrap', 'wrap_text'),
      ]));
    } else if (el.type === 'image') {
      const up = U.btn({ icon: 'upload', label: el.src ? 'replace_image' : 'upload_image', cls: 'primary block', onClick: async () => { const f = await pickFile(IMG_ACCEPT); if (f) loadIntoImage(el, f); } });
      const children = [up];
      if (el.src) children.push(U.btn({ icon: 'x', label: 'remove_image', cls: 'block', onClick: () => { el.src = null; rebuild(); record(); } }));
      children.push(field('image_role', selectInput(el, 'role', ['image', 'logo', 'signature', 'stamp'].map((r) => [r, t('role_' + r)]), () => { buildLayers(); buildOverlay(); })));
      children.push(field('image_fit', selectInput(el, 'fit', [['contain', t('fit_contain')], ['cover', t('fit_cover')], ['stretch', t('fit_stretch')]])));
      children.push(U.el('p', { class: 'hint', 'data-i18n': 'image_hint', text: t('image_hint') }));
      host.appendChild(section('sec_image', children));
    } else if (el.type === 'qr') {
      host.appendChild(section('sec_qr', [
        U.el('div', { class: 'grid2' }, [field('qr_color', colorInput(el, 'color')), field('qr_bg', colorInput(el, 'bg', true))]),
        field('qr_margin', numInput(el, 'margin', { min: 0, max: 8, step: 1 })),
        U.el('p', { class: 'hint' }, [
          U.el('span', { text: t('qr_hint') + ' ' }),
          U.el('a', { href: '#mapping', text: t('nav_mapping') }),
        ]),
        U.el('code', { class: 'qr-preview', text: CG.qr.content(project(), CG.app.previewVars()) }),
      ]));
    } else if (el.type === 'rect') {
      host.appendChild(section('sec_shape', [
        field('fill', colorInput(el, 'fill', true)),
        field('stroke', colorInput(el, 'stroke', true)),
        U.el('div', { class: 'grid2' }, [
          field('stroke_width', numInput(el, 'strokeWidth', { min: 0, step: 0.5 })),
          field('radius', numInput(el, 'radius', { min: 0, step: 1 })),
        ]),
      ]));
    } else if (el.type === 'line') {
      host.appendChild(section('sec_shape', [
        field('color', colorInput(el, 'stroke')),
        field('thickness', numInput(el, 'strokeWidth', { min: 0.5, step: 0.5 })),
      ]));
    }

    // geometry
    const gx = numInput(el, 'x', { mm: true }), gy = numInput(el, 'y', { mm: true });
    const gw = numInput(el, 'w', { mm: true, min: 1 }), gh = numInput(el, 'h', { mm: true, min: 1 });
    const rot = numInput(el, 'rotation', { step: 1, min: -360, max: 360 });
    const op = numInput(el, 'opacity', { pct: true, min: 0, max: 100, step: 5 });
    geomInputs.push(gx, gy, gw, gh, rot, op);
    host.appendChild(section('sec_position', [
      U.el('div', { class: 'grid2' }, [field('pos_x', gx), field('pos_y', gy), field('width', gw), field('height', gh)]),
      U.el('div', { class: 'grid2' }, [field('rotation', rot), field('opacity', op)]),
      U.el('div', { class: 'row gap-xs wrap' }, [
        U.btn({ icon: 'centerH', label: 'center_h', cls: 'sm', onClick: () => centerEl(el, 'h') }),
        U.btn({ icon: 'centerV', label: 'center_v', cls: 'sm', onClick: () => centerEl(el, 'v') }),
      ]),
      U.el('div', { class: 'row gap-xs wrap' }, [
        U.btn({ icon: 'up', label: 'bring_forward', cls: 'sm', onClick: () => moveLayer(el, 1) }),
        U.btn({ icon: 'down', label: 'send_backward', cls: 'sm', onClick: () => moveLayer(el, -1) }),
      ]),
      checkInput(el, 'locked', 'lock_element', () => { buildOverlay(); buildLayers(); }),
      U.el('p', { class: 'hint', 'data-i18n': 'units_hint', text: t('units_hint') }),
    ]));
  }

  function buildPageProps(host) {
    const T = tpl();
    const page = { ...T.page };
    const mm = CG.tpl.pageSizeMm(T.page);
    if (page.wmm === undefined) { page.wmm = mm.w; page.hmm = mm.h; }
    const apply = () => changePage({ ...page });
    const preset = selectInput(page, 'preset', [['A4', 'A4'], ['A5', 'A5'], ['Letter', 'Letter'], ['custom', t('custom_size')]], () => { apply(); buildProps(); });
    const orient = selectInput(page, 'orientation', [['landscape', t('landscape')], ['portrait', t('portrait')]], apply);
    const children = [
      U.el('p', { class: 'hint', 'data-i18n': 'select_hint', text: t('select_hint') }),
      field('page_size', preset),
    ];
    if (page.preset !== 'custom') children.push(field('orientation', orient));
    else {
      const w = U.el('input', { type: 'number', class: 'inp', value: U.round(page.wmm, 1), min: 20, max: 2000, step: 1 });
      const h = U.el('input', { type: 'number', class: 'inp', value: U.round(page.hmm, 1), min: 20, max: 2000, step: 1 });
      const go = () => { const a = parseFloat(w.value), b = parseFloat(h.value); if (a >= 20 && b >= 20) { page.wmm = a; page.hmm = b; page.orientation = a >= b ? 'landscape' : 'portrait'; apply(); } };
      w.addEventListener('change', go); h.addEventListener('change', go);
      children.push(U.el('div', { class: 'grid2' }, [field('width_mm', w), field('height_mm', h)]));
    }
    children.push(U.el('p', { class: 'muted small', text: U.round(mm.w, 1) + ' × ' + U.round(mm.h, 1) + ' mm' }));
    host.appendChild(section('sec_page', children));

    const bgKids = [field('bg_color', colorInput(T, 'bgColor'))];
    bgKids.push(U.btn({ icon: 'upload', label: T.background ? 'replace_background' : 'upload_background', cls: 'primary block', onClick: async () => { const f = await pickFile(IMG_ACCEPT); if (f) setBackgroundFile(f); } }));
    if (T.background) {
      bgKids.push(field('image_fit', selectInput(T.background, 'fit', [['stretch', t('fit_stretch')], ['cover', t('fit_cover')], ['contain', t('fit_contain')]])));
      bgKids.push(U.btn({ icon: 'fit', label: 'match_page_image', cls: 'block', onClick: () => { if (T.background.w) changePage(pageForImage(T.background.w, T.background.h)); } }));
      bgKids.push(U.btn({ icon: 'x', label: 'remove_background', cls: 'block', onClick: () => { T.background = null; rebuild(); record(); } }));
    }
    host.appendChild(section('sec_background', bgKids));

    // Global (bulk) changes
    const bulk = { font: 'Noto Sans', color: '#1f2937' };
    const fontSel = selectInput(bulk, 'fontFamily', CG.tpl.FONTS.map((f) => [f.name, f.label]));
    fontSel.value = 'Noto Sans'; bulk.fontFamily = 'Noto Sans';
    const colorSel = U.el('input', { type: 'color', value: '#1f2937', class: 'inp-color' });
    host.appendChild(section('sec_global', [
      U.el('p', { class: 'hint', 'data-i18n': 'global_hint', text: t('global_hint') }),
      field('font_all', fontSel),
      U.btn({ icon: 'text', label: 'apply_font_all', cls: 'block', onClick: () => { T.elements.forEach((e) => { if (e.type === 'text') e.fontFamily = bulk.fontFamily; }); rebuild(); record(); U.toast(t('applied'), 'success'); } }),
      field('color_all', colorSel),
      U.btn({ icon: 'check', label: 'apply_color_all', cls: 'block', onClick: () => { T.elements.forEach((e) => { if (e.type === 'text') e.color = colorSel.value; }); rebuild(); record(); U.toast(t('applied'), 'success'); } }),
      U.btn({ icon: 'image', label: 'replace_all_logos', cls: 'block', onClick: async () => {
        const f = await pickFile(IMG_ACCEPT); if (!f) return;
        try {
          const r = await U.acceptImageFile(f, { maxSide: 1800 });
          let n = 0;
          T.elements.forEach((e) => { if (e.type === 'image' && e.role === 'logo') { e.src = r.src; n++; } });
          if (!n) { const el = CG.tpl.newElement('image', T.page, { role: 'logo', src: r.src, w: 140, h: 140 * r.height / r.width, x: 40, y: 40 }); T.elements.push(el); }
          await CG.tpl.loadImageCached(r.src);
          rebuild(); record(); U.toast(t('applied'), 'success');
        } catch (e) { U.toast(U.errorMessage(e), 'error'); }
      } }),
    ]));
  }

  /* ---------------- Layers ---------------- */
  const buildLayersSoon = U.debounce(() => buildLayers(), 300);
  function buildLayers() {
    const host = D.dom.layers;
    if (!host) return;
    U.clear(host);
    const arr = tpl().elements;
    if (!arr.length) { host.appendChild(U.el('p', { class: 'muted small', 'data-i18n': 'no_elements', text: t('no_elements') })); return; }
    const icons = { text: 'text', image: 'image', qr: 'qr', rect: 'rect', line: 'line' };
    arr.slice().reverse().forEach((el) => {
      const row = U.el('div', { class: 'layer' + (el.id === D.selectedId ? ' active' : ''), role: 'button', tabindex: 0, 'aria-pressed': String(el.id === D.selectedId) });
      row.appendChild(U.icon(icons[el.type] || 'rect', 15));
      row.appendChild(U.el('span', { class: 'layer-name', text: labelFor(el) }));
      const lock = U.el('button', { type: 'button', class: 'tbtn xs', title: t('lock_element'), 'aria-label': t('lock_element'), 'aria-pressed': String(!!el.locked) });
      lock.appendChild(U.icon(el.locked ? 'lock' : 'unlock', 14));
      lock.addEventListener('click', (ev) => { ev.stopPropagation(); el.locked = !el.locked; rebuild(); record(); });
      row.appendChild(lock);
      row.addEventListener('click', () => select(el.id));
      row.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(el.id); } });
      host.appendChild(row);
    });
  }

  /* ---------------- Toolbar & structure ---------------- */
  function buildTools() {
    const host = D.dom.tools;
    U.clear(host);
    const add = (icon, label, fn) => U.btn({ icon, label, cls: 'tool', onClick: fn });
    host.appendChild(U.el('h4', { 'data-i18n': 'add_element', text: t('add_element') }));
    host.appendChild(U.el('div', { class: 'tool-grid' }, [
      add('text', 'el_text', () => addText('text')),
      add('user', 'el_name', () => addText('name')),
      add('award', 'el_course', () => addText('course')),
      add('clock', 'el_date', () => addText('date')),
      add('file', 'el_cert_id', () => addText('certificate_id')),
      add('qr', 'el_qr', () => addElement(CG.tpl.newElement('qr', tpl().page))),
      add('image', 'role_image', () => addImage('image')),
      add('award', 'role_logo', () => addImage('logo')),
      add('signature', 'role_signature', () => addImage('signature')),
      add('stamp', 'role_stamp', () => addImage('stamp')),
      add('line', 'el_line', () => addElement(CG.tpl.newElement('line', tpl().page))),
      add('rect', 'el_rect', () => addElement(CG.tpl.newElement('rect', tpl().page))),
    ]));
    host.appendChild(variableSelect((v) => addText(v.slice(2, -2))));
    host.appendChild(U.el('h4', { 'data-i18n': 'layers', text: t('layers') }));
    D.dom.layers = U.el('div', { class: 'layers' });
    host.appendChild(D.dom.layers);
  }

  function updatePreviewNav() {
    const n = project().data.rows.length;
    D.dom.recLabel.textContent = n ? t('participant_x_of_n', { x: CG.app.state.previewIndex + 1, n }) : t('sample_data');
    D.dom.prev.disabled = !n || CG.app.state.previewIndex <= 0;
    D.dom.next.disabled = !n || CG.app.state.previewIndex >= n - 1;
  }

  function init(root) {
    D.dom.root = root;
    U.clear(root);
    const tools = U.el('aside', { class: 'd-tools card' });
    const props = U.el('aside', { class: 'd-props card', 'aria-label': t('properties') });
    const canvas = U.el('canvas', { class: 'd-canvas', 'aria-label': t('certificate_canvas'), role: 'img' });
    const overlay = U.el('div', { class: 'd-overlay' });
    const stage = U.el('div', { class: 'd-stage' }, [canvas, overlay]);
    const wrap = U.el('div', { class: 'd-wrap', tabindex: 0, 'aria-label': t('certificate_canvas') }, [stage]);
    D.dom.undo = U.btn({ icon: 'undo', cls: 'icon', title: 'undo', onClick: undo });
    D.dom.redo = U.btn({ icon: 'redo', cls: 'icon', title: 'redo', onClick: redo });
    D.dom.zoomLabel = U.el('span', { class: 'zoom-label', text: '100%' });
    D.dom.prev = U.btn({ icon: 'left', cls: 'icon', title: 'previous', onClick: () => CG.app.setPreviewIndex(CG.app.state.previewIndex - 1) });
    D.dom.next = U.btn({ icon: 'right', cls: 'icon', title: 'next', onClick: () => CG.app.setPreviewIndex(CG.app.state.previewIndex + 1) });
    D.dom.recLabel = U.el('span', { class: 'rec-label' });
    const rawCb = U.el('input', { type: 'checkbox' });
    rawCb.addEventListener('change', () => { D.showRaw = rawCb.checked; requestRender(); });
    const snapCb = U.el('input', { type: 'checkbox', checked: true });
    snapCb.addEventListener('change', () => { D.snap = snapCb.checked; });
    const bar = U.el('div', { class: 'd-bar' }, [
      U.el('div', { class: 'row gap-xs' }, [D.dom.undo, D.dom.redo]),
      U.el('div', { class: 'row gap-xs' }, [
        U.btn({ icon: 'zoomOut', cls: 'icon', title: 'zoom_out', onClick: () => setZoom(D.zoom / 1.2) }),
        D.dom.zoomLabel,
        U.btn({ icon: 'zoomIn', cls: 'icon', title: 'zoom_in', onClick: () => setZoom(D.zoom * 1.2) }),
        U.btn({ icon: 'fit', cls: 'icon', title: 'fit_screen', onClick: () => setZoom(1, 'fit') }),
      ]),
      U.el('div', { class: 'row gap-xs' }, [D.dom.prev, D.dom.recLabel, D.dom.next]),
      U.el('div', { class: 'row gap-s' }, [
        U.el('label', { class: 'chk small' }, [rawCb, U.el('span', { 'data-i18n': 'show_variables', text: t('show_variables') })]),
        U.el('label', { class: 'chk small' }, [snapCb, U.el('span', { 'data-i18n': 'snap', text: t('snap') })]),
      ]),
    ]);
    const center = U.el('div', { class: 'd-center' }, [bar, wrap,
      U.el('p', { class: 'hint d-help', 'data-i18n': 'designer_help', text: t('designer_help') })]);
    root.append(tools, center, props);
    Object.assign(D.dom, { tools, props, canvas, overlay, stage, wrap });

    overlay.addEventListener('pointerdown', onPointerDown);
    overlay.addEventListener('pointermove', onPointerMove);
    overlay.addEventListener('pointerup', onPointerUp);
    overlay.addEventListener('pointercancel', onPointerUp);
    overlay.addEventListener('dblclick', (e) => {
      const box = e.target.closest('.el-box');
      const el = box && findEl(box.dataset.id);
      if (el && el.type === 'text' && D.dom.textArea) { D.dom.textArea.focus(); D.dom.textArea.select(); }
      if (el && el.type === 'image' && !el.src) pickFile(IMG_ACCEPT).then((f) => f && loadIntoImage(el, f));
    });
    wrap.addEventListener('pointerdown', (e) => { if (e.target === wrap) select(null); });
    document.addEventListener('keydown', onKey);
    if (window.ResizeObserver) new ResizeObserver(() => { if (D.active && D.zoomMode === 'fit') setZoom(1, 'fit'); }).observe(wrap);
    if (document.fonts) document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => requestRender());
    buildTools();
  }

  /** Full refresh of overlay, props, layers and canvas */
  function rebuild() {
    if (!D.dom.root) return;
    buildOverlay();
    buildProps();
    buildLayers();
    updatePreviewNav();
    requestRender();
  }

  function activate() {
    D.active = true;
    if (!D.history.length) resetHistory();
    setZoom(D.zoom, D.zoomMode);
    rebuild();
  }
  function deactivate() { D.active = false; drag = null; }

  /** Called after a project/template was loaded from outside */
  function reset() {
    D.selectedId = null;
    resetHistory();
    CG.tpl.pruneImages(tpl());
    if (D.active) { setZoom(D.zoom, D.zoomMode); rebuild(); }
  }

  function relabel() {
    if (!D.dom.root) return;
    buildTools();
    rebuild();
  }

  CG.designer = {
    init, activate, deactivate, reset, rebuild, relabel, requestRender, setBackgroundFile, record,
    updatePreviewNav, get state() { return D; },
  };
})();
