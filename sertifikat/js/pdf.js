/* pdf.js — rasterise a certificate and encode it as PNG / JPG / PDF.
   Certificates are rendered to canvas first, so any script (Latin, Cyrillic, Chinese) is exact in the PDF. */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;

  const QUALITY = {
    standard: { dpi: 150, jpeg: 0.88 },
    high: { dpi: 300, jpeg: 0.93 },
  };

  let shared = null; // one reusable canvas: never keep hundreds of canvases alive
  function getCanvas() {
    if (!shared) shared = document.createElement('canvas');
    return shared;
  }
  function releaseCanvas() {
    if (shared) { shared.width = 0; shared.height = 0; shared = null; }
  }

  /** Render participant `vars` onto the shared canvas at output resolution */
  async function renderCanvas(project, vars, quality) {
    const q = QUALITY[quality] || QUALITY.standard;
    const t = project.template;
    await CG.tpl.prepare(t, vars);
    const P = CG.tpl.pageSizePx(t.page);
    const scale = q.dpi / 96;
    const c = getCanvas();
    const w = Math.round(P.w * scale), h = Math.round(P.h * scale);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext('2d');
    if (!ctx) throw new CG.UserError('err_memory');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    CG.tpl.render(ctx, project, t, vars, { scale });
    return c;
  }

  function toBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new CG.UserError('err_memory'))), type, quality);
      } catch (e) { reject(e); }
    });
  }

  async function encodeImage(canvas, format, quality) {
    const q = QUALITY[quality] || QUALITY.standard;
    if (format === 'png') return toBlob(canvas, 'image/png');
    return toBlob(canvas, 'image/jpeg', q.jpeg);
  }

  function newDoc(project) {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new CG.UserError('err_lib_missing', { lib: 'jsPDF' });
    const mm = CG.tpl.pageSizeMm(project.template.page);
    return new window.jspdf.jsPDF({
      orientation: mm.w >= mm.h ? 'landscape' : 'portrait', unit: 'mm', format: [mm.w, mm.h], compress: true,
    });
  }

  async function addPage(doc, project, canvas, quality, first, meta) {
    const mm = CG.tpl.pageSizeMm(project.template.page);
    const blob = await encodeImage(canvas, 'jpg', quality);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (!first) doc.addPage([mm.w, mm.h], mm.w >= mm.h ? 'landscape' : 'portrait');
    doc.addImage(bytes, 'JPEG', 0, 0, mm.w, mm.h, undefined, 'NONE');
    if (meta) doc.setProperties(meta);
  }

  /** One certificate -> PDF Blob */
  async function singlePdf(project, vars, quality) {
    const canvas = await renderCanvas(project, vars, quality);
    const doc = newDoc(project);
    await addPage(doc, project, canvas, quality, true, {
      title: (vars.certificate_id || '') + ' ' + (vars.name || ''), subject: 'Certificate', creator: 'Certificate Generator',
    });
    return doc.output('blob');
  }

  CG.pdf = { QUALITY, renderCanvas, releaseCanvas, toBlob, encodeImage, newDoc, addPage, singlePdf };
})();
