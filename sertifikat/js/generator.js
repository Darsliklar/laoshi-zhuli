/* generator.js — batch generation with progress, pause, cancel and memory-friendly processing */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;

  function buildFilename(tpl, vars, ext, used) {
    let base = CG.data.replaceVars(tpl || '{{certificate_id}}_{{name}}', vars)
      .replace(/\{\{[^{}]*\}\}/g, '')
      .replace(/\.(pdf|png|jpe?g)$/i, '');
    base = U.sanitizeFilename(base);
    let name = base + '.' + ext;
    let n = 2;
    while (used.has(name.toLowerCase())) name = base + '(' + n++ + ').' + ext;
    used.add(name.toLowerCase());
    return name;
  }

  function createController() {
    return {
      paused: false, cancelled: false,
      pause() { this.paused = true; },
      resume() { this.paused = false; },
      cancel() { this.cancelled = true; this.paused = false; },
    };
  }

  /**
   * opts: {project, indices, format:'pdf'|'png'|'jpg', mode:'zip'|'combined'|'separate', quality, filename,
   *        controller, onProgress(done,total,phase)}
   * returns {success, failed:[{index,label,message}], blob, blobName, cancelled, files:[names]}
   */
  async function run(opts) {
    const src = opts.project;
    const project = { ...src, template: U.cloneTemplate(src.template) };
    const ctl = opts.controller || createController();
    const indices = opts.indices;
    const total = indices.length;
    const ext = opts.format === 'pdf' ? 'pdf' : opts.format === 'png' ? 'png' : 'jpg';
    const ids = CG.data.computeIds(project);
    const used = new Set();
    const res = { success: 0, failed: [], blob: null, blobName: '', cancelled: false, files: [], records: [] };
    const progress = opts.onProgress || (() => {});

    let zip = null, doc = null;
    if (opts.mode === 'zip') {
      if (typeof JSZip === 'undefined') throw new CG.UserError('err_lib_missing', { lib: 'JSZip' });
      zip = new JSZip();
    }
    if (opts.mode === 'combined') doc = CG.pdf.newDoc(project);

    let consecutiveFails = 0;
    let lastYield = performance.now();
    progress(0, total, 'render');

    for (let k = 0; k < total; k++) {
      while (ctl.paused && !ctl.cancelled) await U.sleep(120);
      if (ctl.cancelled) { res.cancelled = true; break; }
      const i = indices[k];
      const vars = CG.data.buildVars(project, i, ids);
      const label = (vars.certificate_id || '#' + (i + 1)) + ' — ' + (vars.name || '');
      try {
        const name = buildFilename(opts.filename, vars, ext, used);
        if (opts.mode === 'combined') {
          const canvas = await CG.pdf.renderCanvas(project, vars, opts.quality);
          await CG.pdf.addPage(doc, project, canvas, opts.quality, res.success === 0);
        } else {
          let blob;
          if (ext === 'pdf') blob = await CG.pdf.singlePdf(project, vars, opts.quality);
          else {
            const canvas = await CG.pdf.renderCanvas(project, vars, opts.quality);
            blob = await CG.pdf.encodeImage(canvas, ext === 'png' ? 'png' : 'jpg', opts.quality);
          }
          if (zip) zip.file(name, blob, { binary: true });
          else { U.download(blob, name); await U.sleep(350); }
        }
        res.files.push(name);
        res.records.push({ index: i, vars });
        res.success++;
        consecutiveFails = 0;
      } catch (e) {
        console.error('certificate failed', i, e);
        res.failed.push({ index: i, label, message: U.errorMessage(e) });
        consecutiveFails++;
        if (consecutiveFails >= 5) {
          CG.pdf.releaseCanvas();
          throw new CG.UserError('err_too_many_failures');
        }
      }
      progress(k + 1, total, 'render');
      // keep the page responsive
      if (performance.now() - lastYield > 40) { await U.sleep(0); lastYield = performance.now(); }
    }

    CG.pdf.releaseCanvas();

    if (res.cancelled) { zip = null; doc = null; return res; }

    try {
      if (zip && res.success > 0) {
        progress(0, 100, 'zip');
        res.blob = await zip.generateAsync({ type: 'blob', compression: 'STORE', streamFiles: true }, (m) => progress(Math.round(m.percent), 100, 'zip'));
        res.blobName = U.sanitizeFilename(opts.archiveName || 'certificates') + '.zip';
      } else if (doc && res.success > 0) {
        progress(100, 100, 'pdf');
        await U.sleep(0);
        res.blob = doc.output('blob');
        res.blobName = U.sanitizeFilename(opts.archiveName || 'certificates') + '.pdf';
      }
    } catch (e) {
      console.error(e);
      throw new CG.UserError(zip ? 'err_zip_failed' : 'err_pdf_failed');
    } finally {
      zip = null; doc = null;
    }
    return res;
  }

  CG.generator = { run, createController, buildFilename };
})();
