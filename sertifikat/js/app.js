/* app.js — application shell: navigation, pages, project state, autosave */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;
  const t = (k, p) => CG.i18n.t(k, p);
  const el = U.el;

  const PAGES = ['dashboard', 'data', 'template', 'mapping', 'design', 'preview', 'generate', 'settings'];
  const NAV_ICONS = { dashboard: 'dashboard', data: 'table', template: 'template', mapping: 'mapping', design: 'design', preview: 'preview', generate: 'generate', settings: 'settings' };

  const DEFAULT_SETTINGS = {
    lang: 'uz', theme: 'system', defaultPage: 'A4-landscape', quality: 'standard',
    filename: '{{certificate_id}}_{{name}}', idFormat: '{{PREFIX}}-{{YEAR}}-{{NUMBER}}', dateFormat: 'dd.mm.yyyy', certLang: 'uz',
  };

  const app = {
    project: null,
    settings: { ...DEFAULT_SETTINGS },
    stats: { generated: 0, last: null },
    state: { page: 'dashboard', previewIndex: 0, dataPage: 0, search: '', sortCol: null, sortDir: 1, filter: 'all', previewZoom: 'fit', gen: null, range: { mode: 'all', from: 1, to: 1 } },
    workbook: null,
  };
  CG.app = app;

  /* ---------------- Project model ---------------- */
  function defaultVerifyUrl() {
    try {
      if (/^https?:$/.test(location.protocol)) return new URL('verify.html', location.href).href.split('#')[0].split('?')[0];
    } catch (e) { /* ignore */ }
    return 'https://darsliklar.github.io/laoshi-zhuli/sertifikat/verify.html';
  }
  function defaultPage() {
    const [preset, orientation] = (app.settings.defaultPage || 'A4-landscape').split('-');
    return { preset, orientation };
  }
  function newProject() {
    const tpl = CG.tpl.buildTemplate('classic');
    const page = defaultPage();
    if (page.preset !== 'A4' || page.orientation !== 'landscape') CG.tpl.resizePage(tpl, page);
    return {
      version: 1,
      name: t('untitled_project'),
      data: { columns: [], rows: [] },
      mapping: {},
      idSettings: { source: 'auto', format: app.settings.idFormat, prefix: 'CERT', year: new Date().getFullYear(), start: 1, pad: 4, seed: U.uid() },
      qr: { mode: 'verify', verifyUrl: defaultVerifyUrl(), custom: '', ecl: 'M' },
      template: tpl,
      output: { format: 'pdf', mode: 'zip', quality: app.settings.quality, filename: app.settings.filename },
    };
  }

  /** Validate & sanitise a project loaded from JSON/IndexedDB. Uploaded data is treated as data only. */
  function sanitizeProject(p) {
    if (!p || typeof p !== 'object' || !p.template || !Array.isArray(p.template.elements) || !p.data || !Array.isArray(p.data.columns)) {
      throw new CG.UserError('err_project_invalid');
    }
    const base = newProject();
    const okImg = (s) => typeof s === 'string' && (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(s) || /^assets\/templates\/[\w.-]+\.(png|jpe?g)$/i.test(s));
    const TYPES = ['text', 'image', 'qr', 'rect', 'line'];
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
    const str = (v, d) => (typeof v === 'string' ? v : d);
    const tp = p.template;
    const elements = tp.elements.filter((e) => e && TYPES.includes(e.type)).map((e) => {
      const o = { ...e, id: str(e.id, U.uid()), x: num(e.x, 0), y: num(e.y, 0), w: num(e.w, 100), h: num(e.h, 40), rotation: num(e.rotation, 0), opacity: num(e.opacity, 1) };
      if (o.type === 'text') { Object.keys(CG.tpl.TEXT_DEFAULTS).forEach((k) => { if (o[k] === undefined) o[k] = CG.tpl.TEXT_DEFAULTS[k]; }); o.text = str(o.text, ''); o.fontSize = num(o.fontSize, 24); }
      if (o.type === 'image') o.src = okImg(o.src) ? o.src : null;
      return o;
    });
    const page = tp.page && typeof tp.page === 'object' ? { preset: str(tp.page.preset, 'A4'), orientation: tp.page.orientation === 'portrait' ? 'portrait' : 'landscape', wmm: num(tp.page.wmm, undefined), hmm: num(tp.page.hmm, undefined) } : base.template.page;
    const bg = tp.background && okImg(tp.background.src) ? { src: tp.background.src, fit: str(tp.background.fit, 'stretch'), w: num(tp.background.w, 0), h: num(tp.background.h, 0) } : null;
    const columns = p.data.columns.map((c) => String(c));
    const rows = (Array.isArray(p.data.rows) ? p.data.rows : []).map((r) => {
      const values = {};
      columns.forEach((c) => { values[c] = r && r.values && r.values[c] != null ? String(r.values[c]) : ''; });
      return { _id: r && typeof r._id === 'string' ? r._id : U.uid(), values };
    });
    const mapping = {};
    CG.data.FIELDS.forEach((f) => { if (p.mapping && columns.includes(p.mapping[f])) mapping[f] = p.mapping[f]; });
    return {
      version: 1,
      name: str(p.name, base.name).slice(0, 200),
      data: { columns, rows },
      mapping,
      idSettings: { ...base.idSettings, ...(p.idSettings || {}) },
      qr: { ...base.qr, ...(p.qr || {}) },
      template: { page, bgColor: str(tp.bgColor, '#ffffff'), background: bg, elements, templateId: str(tp.templateId, 'custom') },
      output: { ...base.output, ...(p.output || {}) },
    };
  }

  /* ---------------- State helpers ---------------- */
  let validationCache = null;
  app.validation = function () {
    if (!validationCache) validationCache = CG.data.validate(app.project);
    return validationCache;
  };
  app.ids = () => app.validation().ids;
  app.varsFor = (i) => CG.data.buildVars(app.project, i, app.ids());
  app.previewVars = function () {
    if (!app.project.data.rows.length) return CG.data.sampleVars();
    return app.varsFor(U.clamp(app.state.previewIndex, 0, app.project.data.rows.length - 1));
  };
  app.setPreviewIndex = function (i) {
    const n = app.project.data.rows.length;
    app.state.previewIndex = n ? U.clamp(i, 0, n - 1) : 0;
    if (app.state.page === 'design') { CG.designer.updatePreviewNav(); CG.designer.requestRender(); }
    if (app.state.page === 'preview') renderPreviewCanvas();
  };

  const saveSoon = U.debounce(() => saveProject(), 800);
  app.changed = function (scope) {
    if (scope !== 'template') validationCache = null;
    saveSoon();
    updateNavBadges();
  };
  async function saveProject() {
    const ok = await CG.storage.set('project', app.project);
    const s = U.$('#save-state');
    if (s) { s.textContent = ok ? t('saved_locally') : t('save_failed'); s.classList.toggle('bad', !ok); }
  }

  function setProject(p, opts) {
    app.project = p;
    validationCache = null;
    app.state.previewIndex = 0;
    app.state.dataPage = 0;
    app.state.search = '';
    app.state.range = { mode: 'all', from: 1, to: Math.max(1, p.data.rows.length) };
    CG.designer.reset();
    U.$('#project-name').value = p.name;
    if (!(opts && opts.noSave)) saveProject();
    updateNavBadges();
    renderPage();
  }

  /* ---------------- Settings / theme / language ---------------- */
  function applyTheme() {
    const th = app.settings.theme;
    const dark = th === 'dark' || (th === 'system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const b = U.$('#theme-toggle');
    if (b) { U.clear(b).appendChild(U.icon(dark ? 'sun' : 'moon')); b.title = t('toggle_theme'); b.setAttribute('aria-label', t('toggle_theme')); }
  }
  function saveSettings() { CG.storage.setPref('settings', app.settings); }
  function setLang(lang) {
    app.settings.lang = lang;
    saveSettings();
    CG.i18n.setLang(lang);
    U.$$('.lang-switch button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    CG.i18n.apply(document);
    applyTheme();
    buildNav();
    CG.designer.relabel();
    renderPage();
  }

  /* ---------------- Navigation ---------------- */
  function buildNav() {
    const nav = U.$('#nav');
    U.clear(nav);
    PAGES.forEach((p, i) => {
      const a = el('a', { href: '#' + p, class: 'nav-item' + (app.state.page === p ? ' active' : ''), 'aria-current': app.state.page === p ? 'page' : null, dataset: { page: p } });
      a.appendChild(U.icon(NAV_ICONS[p]));
      a.appendChild(el('span', { text: t('nav_' + p) }));
      if (i > 0 && i < 7) a.appendChild(el('span', { class: 'nav-badge', dataset: { badge: p } }));
      nav.appendChild(a);
    });
    updateNavBadges();
  }
  function updateNavBadges() {
    if (!app.project) return;
    const set = (p, text, cls) => { const b = U.$('[data-badge="' + p + '"]'); if (b) { b.textContent = text; b.className = 'nav-badge ' + (cls || ''); } };
    const n = app.project.data.rows.length;
    set('data', n ? String(n) : '', '');
    if (n) {
      const v = app.validation().summary;
      set('mapping', v.noNameColumn ? '!' : '', v.noNameColumn ? 'warn' : '');
      const issues = v.missingName + v.duplicateIds + v.emptyIds;
      if (issues) set('data', String(n), 'warn');
    } else set('mapping', '', '');
  }
  function go(page) {
    if (!PAGES.includes(page)) page = 'dashboard';
    if (app.state.gen && app.state.gen.running && page !== 'generate') { /* allow navigation; generation continues */ }
    if (app.state.page === 'design' && page !== 'design') CG.designer.deactivate();
    app.state.page = page;
    U.$$('.nav-item').forEach((a) => { const on = a.dataset.page === page; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.remove('nav-open');
    renderPage();
    const main = U.$('#main');
    if (main) main.scrollTop = 0;
  }
  app.go = (p) => { if (location.hash !== '#' + p) location.hash = p; else go(p); };

  function renderPage() {
    const page = app.state.page;
    U.$$('.page').forEach((s) => { s.hidden = s.id !== 'page-' + page; });
    U.$('#page-title').textContent = t('nav_' + page);
    document.title = t('nav_' + page) + ' — ' + t('app_name');
    const host = U.$('#page-' + page);
    const renderers = { dashboard: renderDashboard, data: renderData, template: renderTemplate, mapping: renderMapping, design: renderDesign, preview: renderPreview, generate: renderGenerate, settings: renderSettings };
    try { renderers[page](host); } catch (e) { console.error(e); U.toast(U.errorMessage(e), 'error'); }
  }

  /* ---------------- Shared UI helpers ---------------- */
  const card = (children, cls) => el('section', { class: 'card ' + (cls || '') }, children);
  const h2 = (key) => el('h2', { class: 'card-title', text: t(key) });
  const p = (key, cls, params) => el('p', { class: cls || 'muted', text: t(key, params) });
  function field(labelKey, control, hintKey) {
    const id = control.id || 'f-' + U.uid();
    control.id = id;
    return el('div', { class: 'field' }, [el('label', { for: id, text: t(labelKey) }), control, hintKey ? el('p', { class: 'hint', text: t(hintKey) }) : null]);
  }
  function select(options, value, onChange) {
    const s = el('select', { class: 'inp' });
    options.forEach(([v, label]) => s.appendChild(el('option', { value: v, text: label, selected: String(v) === String(value) })));
    s.addEventListener('change', () => onChange(s.value));
    return s;
  }
  function dropzone(accept, labelKey, onFile, subKey) {
    const input = el('input', { type: 'file', accept, class: 'sr-only', tabindex: -1 });
    const dz = el('div', { class: 'dropzone', role: 'button', tabindex: 0, 'aria-label': t(labelKey) }, [
      U.icon('upload', 32), el('strong', { text: t(labelKey) }), subKey ? el('span', { class: 'muted small', text: t(subKey) }) : null, input,
    ]);
    const pick = () => input.click();
    dz.addEventListener('click', (e) => { if (e.target !== input) pick(); });
    dz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    input.addEventListener('change', () => { if (input.files[0]) onFile(input.files[0]); input.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', (e) => { const f = e.dataTransfer.files[0]; if (f) onFile(f); });
    return dz;
  }
  function privacyNote() {
    return el('div', { class: 'privacy' }, [U.icon('shield', 18), el('span', { text: t('privacy_msg') })]);
  }
  function statCard(icon, labelKey, value, sub) {
    return el('div', { class: 'stat' }, [
      el('div', { class: 'stat-icon' }, [U.icon(icon, 20)]),
      el('div', {}, [el('div', { class: 'stat-value', text: value }), el('div', { class: 'stat-label', text: t(labelKey) }), sub ? el('div', { class: 'stat-sub', text: sub }) : null]),
    ]);
  }

  /* ================= Dashboard ================= */
  function renderDashboard(host) {
    U.clear(host);
    const n = app.project.data.rows.length;
    const hero = card([
      el('div', { class: 'hero' }, [
        el('div', {}, [
          el('h2', { class: 'hero-title', text: t('hero_title') }),
          p('hero_sub', 'hero-sub'),
          el('div', { class: 'row gap-s wrap' }, [
            U.btn({ icon: 'play', label: 'try_demo', cls: 'primary lg', onClick: tryDemo }),
            U.btn({ icon: 'upload', label: 'import_excel', cls: 'lg', onClick: () => app.go('data') }),
          ]),
        ]),
        el('div', { class: 'hero-art', 'aria-hidden': 'true' }, [U.icon('award', 72)]),
      ]),
      privacyNote(),
    ], 'hero-card');
    const stats = el('div', { class: 'stats' });
    const last = app.stats.last;
    stats.append(
      statCard('user', 'stat_participants', String(n)),
      statCard('award', 'stat_generated', String(app.stats.generated || 0)),
      statCard('template', 'stat_templates', String(CG.tpl.TEMPLATES.length + 1), t('stat_templates_sub')),
      statCard('layers', 'stat_elements', String(app.project.template.elements.length)),
      statCard('clock', 'stat_last', last ? U.formatDate(new Date(last.date), app.settings.dateFormat, app.settings.lang) : '—', last ? t('last_sub', { n: last.count, f: last.format.toUpperCase() }) : ''),
    );
    const storageStat = statCard('database', 'stat_storage', '…');
    stats.appendChild(storageStat);
    CG.storage.estimate().then((e) => { U.$('.stat-value', storageStat).textContent = e ? U.fmtBytes(e.usage) : '—'; });

    const v = n ? app.validation().summary : null;
    const steps = [
      ['data', 'step_data', n > 0],
      ['template', 'step_template', app.project.template.elements.length > 0 || !!app.project.template.background],
      ['mapping', 'step_mapping', n > 0 && !!app.project.mapping.name],
      ['design', 'step_design', app.project.template.elements.some((e) => e.type === 'text' && /\{\{/.test(e.text))],
      ['preview', 'step_preview', false],
      ['generate', 'step_generate', (app.stats.generated || 0) > 0],
    ];
    const list = el('ol', { class: 'steps' });
    steps.forEach(([page, key, done], i) => {
      const a = el('a', { href: '#' + page, class: 'step' + (done ? ' done' : '') }, [
        el('span', { class: 'step-num' }, [done ? U.icon('check', 16) : String(i + 1)]),
        el('span', {}, [el('strong', { text: t('nav_' + page) }), el('span', { class: 'muted small block', text: t(key) })]),
      ]);
      list.appendChild(el('li', {}, [a]));
    });
    host.append(hero, stats, card([h2('how_it_works'), list]));
    if (v && v.blocking) host.appendChild(card([el('div', { class: 'alert warn' }, [U.icon('alert'), el('span', { text: t('dash_has_issues') })]), U.btn({ label: 'nav_data', onClick: () => app.go('data') })]));
  }

  /* ================= Demo ================= */
  const DEMO = {
    columns: ['№', 'Full Name', 'Course', 'Level', 'Date', 'Teacher', 'Score', 'Hours', 'City', 'Organization'],
    rows: [
      ['001', 'Aliyev Ali', 'Chinese Language', 'HSK 3', '20.09.2026', 'Wang Li', '92', '72', 'Samarqand', 'Samarqand Til Markazi'],
      ['002', 'Karimov Vali', 'Chinese Language', 'HSK 3', '20.09.2026', 'Wang Li', '88', '72', 'Toshkent', 'Samarqand Til Markazi'],
      ['003', 'Rahimova Dilnoza', 'Chinese Language', 'HSK 4', '20.09.2026', 'Wang Li', '95', '96', 'Buxoro', 'Samarqand Til Markazi'],
      ['004', 'Иванова Анна', 'Chinese Language', 'HSK 2', '20.09.2026', 'Zhang Wei', '84', '48', 'Toshkent', 'Samarqand Til Markazi'],
      ['005', 'Tursunov Jasur', 'Chinese Language', 'HSK 3', '20.09.2026', 'Zhang Wei', '90', '72', 'Navoiy', 'Samarqand Til Markazi'],
      ['006', '李明 (Li Ming)', 'Chinese Language', 'HSK 5', '20.09.2026', 'Wang Li', '97', '120', 'Samarqand', 'Samarqand Til Markazi'],
      ['007', 'Abdurahmonov Abdulazizxon Abdulloh o‘g‘li', 'Chinese Language', 'HSK 1', '20.09.2026', 'Zhang Wei', '81', '36', 'Jizzax', 'Samarqand Til Markazi'],
      ['008', 'Yusupova Madina', 'Chinese Language', 'HSK 3', '20.09.2026', 'Wang Li', '89', '72', 'Qarshi', 'Samarqand Til Markazi'],
      ['009', 'Петров Сергей', 'Chinese Language', 'HSK 2', '20.09.2026', 'Zhang Wei', '86', '48', 'Toshkent', 'Samarqand Til Markazi'],
      ['010', 'Xolmatova Gulnora', 'Chinese Language', 'HSK 4', '20.09.2026', 'Wang Li', '93', '96', 'Urganch', 'Samarqand Til Markazi'],
    ],
  };
  function demoData() {
    return { columns: DEMO.columns.slice(), rows: DEMO.rows.map((r) => { const values = {}; DEMO.columns.forEach((c, i) => { values[c] = r[i]; }); return { _id: U.uid(), values }; }) };
  }
  function tryDemo() {
    const pr = newProject();
    pr.name = t('demo_project');
    pr.data = demoData();
    pr.mapping = CG.data.detectMapping(pr.data.columns);
    pr.template = CG.tpl.buildTemplate('chinese');
    setProject(pr);
    U.toast(t('demo_loaded'), 'success');
    app.go('preview');
  }

  /* ================= Data page ================= */
  async function importFile(file) {
    try {
      const wb = await CG.data.readWorkbook(file);
      app.workbook = wb;
      await loadSheet(wb, wb.SheetNames[0], file.name);
    } catch (e) {
      U.toast(U.errorMessage(e), 'error');
    }
  }
  async function loadSheet(wb, sheetName, fileName) {
    const table = CG.data.sheetToTable(wb, sheetName, app.settings.dateFormat);
    const pr = app.project;
    pr.data = { columns: table.columns, rows: table.rows };
    pr.mapping = CG.data.detectMapping(table.columns);
    // use the Excel IDs only if they look like certificate numbers (letters or dashes), not a plain 1,2,3 counter
    const idCol = pr.mapping.certificate_id;
    const looksLikeCert = idCol && table.rows.slice(0, 20).some((r) => /[A-Za-zЀ-ӿ-]/.test(r.values[idCol] || ''));
    pr.idSettings.source = looksLikeCert ? 'excel' : 'auto';
    if (fileName && (pr.name === t('untitled_project') || !pr.name)) pr.name = fileName.replace(/\.[^.]+$/, '');
    U.$('#project-name').value = pr.name;
    app.state.previewIndex = 0; app.state.dataPage = 0; app.state.search = ''; app.state.filter = 'all'; app.state.sortCol = null;
    app.state.range = { mode: 'all', from: 1, to: table.rows.length };
    app.state.sheet = sheetName;
    app.changed('data');
    let msg = t('import_ok', { n: table.rows.length, c: table.columns.length });
    if (table.removedEmpty) msg += ' ' + t('import_removed_empty', { n: table.removedEmpty });
    U.toast(msg, 'success', 5000);
    renderPage();
  }

  function renderData(host) {
    U.clear(host);
    const pr = app.project;
    const hasData = pr.data.rows.length > 0 || pr.data.columns.length > 0;
    const importCard = card([
      h2('import_title'),
      dropzone('.xlsx,.xls,.csv,.xlsm,.ods', 'drop_excel', importFile, 'drop_excel_sub'),
      el('div', { class: 'row gap-s wrap mt' }, [
        el('a', { class: 'btn', href: 'sample/sample.xlsx', download: 'sample.xlsx' }, [U.icon('download'), el('span', { text: t('download_sample') })]),
        U.btn({ icon: 'play', label: 'load_demo_data', onClick: () => { pr.data = demoData(); pr.mapping = CG.data.detectMapping(pr.data.columns); pr.idSettings.source = 'auto'; app.changed('data'); renderPage(); } }),
        hasData ? U.btn({ icon: 'trash', label: 'clear_data', cls: 'danger-ghost', onClick: () => { if (confirm(t('confirm_clear_data'))) { pr.data = { columns: [], rows: [] }; pr.mapping = {}; app.changed('data'); renderPage(); } } }) : null,
      ]),
      privacyNote(),
    ]);
    host.appendChild(importCard);
    if (app.workbook && app.workbook.SheetNames.length > 1) {
      host.appendChild(card([field('sheet', select(app.workbook.SheetNames.map((s) => [s, s]), app.state.sheet, (v) => { try { loadSheet(app.workbook, v); } catch (e) { U.toast(U.errorMessage(e), 'error'); } }))]));
    }
    if (!hasData) { host.appendChild(card([p('no_data_yet')])); return; }
    host.appendChild(buildDataTable());
  }

  function buildDataTable() {
    const pr = app.project;
    const st = app.state;
    const wrap = card([], 'table-card');
    const summaryHost = el('div', { class: 'chips' });
    const toolbar = el('div', { class: 'toolbar' });
    const search = el('input', { type: 'search', class: 'inp', placeholder: t('search_rows'), value: st.search, 'aria-label': t('search_rows') });
    const filter = select([['all', t('filter_all')], ['issues', t('filter_issues')], ['duplicates', t('filter_duplicates')]], st.filter, (v) => { st.filter = v; st.dataPage = 0; drawTable(); });
    filter.setAttribute('aria-label', t('filter'));
    toolbar.append(
      el('div', { class: 'search-box' }, [U.icon('search', 16), search]), filter,
      U.btn({ icon: 'plus', label: 'add_row', onClick: () => { const values = {}; pr.data.columns.forEach((c) => { values[c] = ''; }); pr.data.rows.push({ _id: U.uid(), values }); st.filter = 'all'; st.search = ''; search.value = ''; st.dataPage = Math.floor((pr.data.rows.length - 1) / PAGE_SIZE); app.changed('data'); drawTable(); } }),
      U.btn({ icon: 'plus', label: 'add_column', onClick: () => {
        const name = (prompt(t('column_name_prompt')) || '').trim();
        if (!name) return;
        if (pr.data.columns.some((c) => c.toLowerCase() === name.toLowerCase())) { U.toast(t('column_exists'), 'error'); return; }
        pr.data.columns.push(name); pr.data.rows.forEach((r) => { r.values[name] = ''; }); app.changed('data'); drawTable();
      } }),
    );
    let debounced = U.debounce(() => { st.search = search.value; st.dataPage = 0; drawTable(); }, 200);
    search.addEventListener('input', debounced);
    const tableHost = el('div', { class: 'table-scroll' });
    const pager = el('div', { class: 'pager' });
    wrap.append(h2('participants'), summaryHost, toolbar, tableHost, pager);

    const PAGE_SIZE = 50;

    function drawSummary() {
      U.clear(summaryHost);
      const v = app.validation();
      const s = v.summary;
      const chip = (cls, text) => summaryHost.appendChild(el('span', { class: 'chip ' + cls, text }));
      chip('', t('rows_count', { n: pr.data.rows.length }));
      if (s.noNameColumn) chip('bad', t('issue_no_name_col'));
      if (s.missingName) chip('bad', t('issue_missing_name_n', { n: s.missingName }));
      if (s.duplicateIds) chip('bad', t('issue_duplicate_id_n', { n: s.duplicateIds }));
      if (s.emptyIds) chip('bad', t('issue_empty_id_n', { n: s.emptyIds }));
      if (s.duplicateRows) chip('warn', t('issue_duplicate_rows_n', { n: s.duplicateRows }));
      if (!s.blocking && !s.duplicateRows) chip('ok', t('no_issues'));
    }

    function visibleRows() {
      const v = app.validation();
      let rows = pr.data.rows.map((r, i) => ({ r, i }));
      if (st.search) {
        const q = st.search.toLowerCase();
        rows = rows.filter(({ r, i }) => pr.data.columns.some((c) => String(r.values[c] || '').toLowerCase().includes(q)) || (v.ids[i] || '').toLowerCase().includes(q));
      }
      if (st.filter === 'issues') rows = rows.filter(({ r }) => (v.rowIssues.get(r._id) || []).some((c) => c !== 'duplicate_row'));
      if (st.filter === 'duplicates') rows = rows.filter(({ r }) => (v.rowIssues.get(r._id) || []).some((c) => c === 'duplicate_row' || c === 'duplicate_id'));
      if (st.sortCol) {
        const c = st.sortCol;
        const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
        rows.sort((a, b) => st.sortDir * coll.compare(String(a.r.values[c] || ''), String(b.r.values[c] || '')));
      }
      return rows;
    }

    function drawTable() {
      drawSummary();
      U.clear(tableHost); U.clear(pager);
      const v = app.validation();
      const rows = visibleRows();
      const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      st.dataPage = U.clamp(st.dataPage, 0, pages - 1);
      const slice = rows.slice(st.dataPage * PAGE_SIZE, (st.dataPage + 1) * PAGE_SIZE);
      const table = el('table', { class: 'data-table' });
      const thead = el('thead');
      const hr = el('tr');
      hr.appendChild(el('th', { class: 'col-num', text: '#' }));
      hr.appendChild(el('th', { text: t('certificate_id_short') }));
      pr.data.columns.forEach((c) => {
        const mappedTo = Object.keys(pr.mapping).find((f) => pr.mapping[f] === c);
        const sortBtn = el('button', { type: 'button', class: 'th-btn', title: t('sort'), 'aria-label': t('sort') + ': ' + c }, [
          el('span', { text: c }),
          st.sortCol === c ? U.icon(st.sortDir > 0 ? 'up' : 'down', 14) : null,
        ]);
        sortBtn.addEventListener('click', () => { if (st.sortCol === c) { st.sortDir = -st.sortDir; if (st.sortDir > 0) st.sortCol = null; } else { st.sortCol = c; st.sortDir = 1; } drawTable(); });
        const del = el('button', { type: 'button', class: 'th-del', title: t('delete_column'), 'aria-label': t('delete_column') + ': ' + c });
        del.appendChild(U.icon('x', 12));
        del.addEventListener('click', () => {
          if (!confirm(t('confirm_delete_column', { c }))) return;
          pr.data.columns = pr.data.columns.filter((x) => x !== c);
          pr.data.rows.forEach((r) => { delete r.values[c]; });
          Object.keys(pr.mapping).forEach((f) => { if (pr.mapping[f] === c) delete pr.mapping[f]; });
          if (st.sortCol === c) st.sortCol = null;
          app.changed('data'); drawTable();
        });
        hr.appendChild(el('th', {}, [el('div', { class: 'th-inner' }, [sortBtn, del]), mappedTo ? el('span', { class: 'th-map', text: '{{' + mappedTo + '}}' }) : null]));
      });
      hr.appendChild(el('th', { class: 'col-act', text: t('actions') }));
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = el('tbody');
      slice.forEach(({ r, i }) => {
        const issues = v.rowIssues.get(r._id) || [];
        const tr = el('tr', { class: issues.some((c) => c !== 'duplicate_row') ? 'row-bad' : issues.length ? 'row-warn' : '' });
        tr.appendChild(el('td', { class: 'col-num', text: String(i + 1) }));
        const idCell = el('td', { class: 'col-id' }, [el('span', { text: v.ids[i] || '—' })]);
        tr.appendChild(idCell);
        pr.data.columns.forEach((c) => {
          const inp = el('input', { class: 'cell', value: r.values[c] || '', 'aria-label': c + ' ' + (i + 1), spellcheck: false });
          inp.value = r.values[c] || '';
          inp.addEventListener('input', () => { r.values[c] = inp.value; });
          inp.addEventListener('change', () => { r.values[c] = inp.value.trim(); inp.value = r.values[c]; app.changed('data'); refreshStatus(); });
          tr.appendChild(el('td', {}, [inp]));
        });
        const acts = el('td', { class: 'col-act' }, [
          issues.length ? el('span', { class: 'issue-dot', title: issues.map((c) => t('issue_' + c)).join(', '), 'aria-label': issues.map((c) => t('issue_' + c)).join(', ') }, [U.icon('alert', 14)]) : null,
          U.btn({ icon: 'copy', cls: 'icon xs', title: 'duplicate_row', onClick: () => { pr.data.rows.splice(i + 1, 0, { _id: U.uid(), values: { ...r.values } }); app.changed('data'); drawTable(); } }),
          U.btn({ icon: 'trash', cls: 'icon xs danger', title: 'delete_row', onClick: () => { pr.data.rows.splice(i, 1); app.changed('data'); drawTable(); } }),
        ]);
        tr.appendChild(acts);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      tableHost.appendChild(table);
      if (!slice.length) tableHost.appendChild(p('no_matching_rows', 'muted center pad'));
      if (pages > 1) {
        pager.append(
          U.btn({ icon: 'left', cls: 'icon', title: 'previous', disabled: st.dataPage === 0, onClick: () => { st.dataPage--; drawTable(); } }),
          el('span', { text: t('page_x_of_n', { x: st.dataPage + 1, n: pages }) }),
          U.btn({ icon: 'right', cls: 'icon', title: 'next', disabled: st.dataPage >= pages - 1, onClick: () => { st.dataPage++; drawTable(); } }),
        );
      }
    }
    // after a cell edit: refresh validation markers without re-creating inputs (keeps keyboard focus)
    function refreshStatus() {
      drawSummary();
      const v = app.validation();
      const rows = U.$$('tbody tr', tableHost);
      const vis = visibleRows().slice(st.dataPage * PAGE_SIZE, (st.dataPage + 1) * PAGE_SIZE);
      vis.forEach(({ r, i }, k) => {
        const tr = rows[k];
        if (!tr) return;
        const issues = v.rowIssues.get(r._id) || [];
        tr.className = issues.some((c) => c !== 'duplicate_row') ? 'row-bad' : issues.length ? 'row-warn' : '';
        const idSpan = U.$('.col-id span', tr);
        if (idSpan) idSpan.textContent = v.ids[i] || '—';
      });
    }
    drawTable();
    return wrap;
  }

  /* ================= Template page ================= */
  function renderTemplate(host) {
    U.clear(host);
    const pr = app.project;
    const modeA = card([
      h2('mode_a_title'), p('mode_a_desc'),
      dropzone('image/png,image/jpeg,.png,.jpg,.jpeg', 'drop_image', async (f) => {
        if (pr.template.elements.length && !confirm(t('confirm_replace_design'))) return;
        const ok = await CG.designer.setBackgroundFile(f, { replaceElements: true });
        if (ok) { U.toast(t('bg_uploaded'), 'success'); app.go('design'); }
      }, 'drop_image_sub'),
      el('div', { class: 'row gap-s wrap mt' }, [
        U.btn({ icon: 'image', label: 'use_sample_image', onClick: async () => {
          try {
            const r = await fetch('sample/sample-template.png');
            if (!r.ok) throw new Error();
            const b = await r.blob();
            if (pr.template.elements.length && !confirm(t('confirm_replace_design'))) return;
            const ok = await CG.designer.setBackgroundFile(new File([b], 'sample-template.png', { type: 'image/png' }), { replaceElements: true });
            if (ok) app.go('design');
          } catch (e) { U.toast(t('err_sample_fetch'), 'error'); }
        } }),
        el('a', { class: 'btn', href: 'sample/sample-template.png', download: 'sample-template.png' }, [U.icon('download'), el('span', { text: t('download_sample_image') })]),
      ]),
      el('p', { class: 'hint', text: t('mode_a_hint') }),
    ]);
    const gallery = el('div', { class: 'gallery' });
    const vars = app.previewVars();
    const addCard = (id, name, build) => {
      const c = el('button', { type: 'button', class: 'tpl-card' + (pr.template.templateId === id ? ' current' : ''), 'aria-label': name });
      const thumb = el('div', { class: 'tpl-thumb' });
      c.append(thumb, el('span', { class: 'tpl-name', text: name }));
      c.addEventListener('click', () => {
        if (pr.template.elements.length && !confirm(t('confirm_replace_design'))) return;
        pr.template = build();
        CG.designer.reset();
        app.changed('template');
        U.toast(t('template_applied', { name }), 'success');
        app.go('design');
      });
      gallery.appendChild(c);
      const tp = build();
      CG.tpl.thumbnail(pr, tp, vars, 240).then((cv) => thumb.appendChild(cv)).catch(() => {});
    };
    CG.tpl.TEMPLATES.forEach((d) => addCard(d.id, t('tpl_' + d.id), () => CG.tpl.buildTemplate(d.id)));
    addCard('blank', t('tpl_blank'), () => { const x = CG.tpl.newTemplate(defaultPage()); return x; });
    const langSel = select(CG.tpl.CERT_LANGS, CG.tpl.certLang(), (v) => { app.settings.certLang = v; saveSettings(); renderPage(); });
    const isBuiltIn = CG.tpl.TEMPLATES.some((d) => d.id === pr.template.templateId);
    const applyBtn = isBuiltIn && pr.template.lang !== CG.tpl.certLang() ? U.btn({ icon: 'template', label: 'cert_lang_apply', onClick: () => {
      if (!confirm(t('confirm_replace_design'))) return;
      pr.template = CG.tpl.buildTemplate(pr.template.templateId);
      CG.designer.reset();
      app.changed('template');
      U.toast(t('settings_saved'), 'success', 1500);
      renderPage();
    } }) : null;
    const langRow = el('div', { class: 'row gap-s wrap', style: 'align-items:center;margin-bottom:12px' }, [
      el('label', { class: 'small', text: t('cert_lang') }), langSel, applyBtn,
    ]);
    const modeB = card([h2('mode_b_title'), p('mode_b_desc'), langRow, el('p', { class: 'hint', text: t('cert_lang_hint') }), gallery]);
    const current = card([
      h2('current_design'),
      el('div', { class: 'row gap-s wrap' }, [
        el('span', { class: 'chip', text: t('elements_n', { n: pr.template.elements.length }) }),
        el('span', { class: 'chip', text: (() => { const m = CG.tpl.pageSizeMm(pr.template.page); return U.round(m.w, 1) + '×' + U.round(m.h, 1) + ' mm'; })() }),
        pr.template.background ? el('span', { class: 'chip ok', text: t('has_background') }) : null,
        U.btn({ icon: 'design', label: 'open_designer', cls: 'primary', onClick: () => app.go('design') }),
      ]),
    ]);
    host.append(current, modeA, modeB);
  }

  /* ================= Mapping page ================= */
  function renderMapping(host) {
    U.clear(host);
    const pr = app.project;
    const cols = pr.data.columns;
    const first = pr.data.rows[0];
    const mapCard = card([h2('mapping_title'), p('mapping_desc')]);
    if (!cols.length) mapCard.appendChild(el('div', { class: 'alert info' }, [U.icon('info'), el('span', { text: t('mapping_no_data') })]));
    const table = el('table', { class: 'map-table' });
    table.appendChild(el('thead', {}, [el('tr', {}, [el('th', { text: t('field') }), el('th', { text: t('variable') }), el('th', { text: t('excel_column') }), el('th', { text: t('example_value') })])]));
    const tb = el('tbody');
    CG.data.FIELDS.forEach((f) => {
      const ex = el('td', { class: 'muted', text: first && pr.mapping[f] ? first.values[pr.mapping[f]] || '' : '' });
      const s = select([['', '— ' + t('not_mapped') + ' —']].concat(cols.map((c) => [c, c])), pr.mapping[f] || '', (v) => {
        if (v) pr.mapping[f] = v; else delete pr.mapping[f];
        if (f === 'certificate_id' && !v) pr.idSettings.source = 'auto';
        ex.textContent = first && v ? first.values[v] || '' : '';
        app.changed('mapping');
        if (f === 'certificate_id') renderPage();
      });
      s.setAttribute('aria-label', t('field_' + f));
      tb.appendChild(el('tr', {}, [
        el('td', {}, [el('strong', { text: t('field_' + f) }), f === 'name' ? el('span', { class: 'req', text: ' *' }) : null]),
        el('td', {}, [el('code', { text: '{{' + f + '}}' })]),
        el('td', {}, [s]), ex,
      ]));
    });
    table.appendChild(tb);
    mapCard.appendChild(el('div', { class: 'table-scroll' }, [table]));
    mapCard.appendChild(el('div', { class: 'row gap-s wrap mt' }, [
      U.btn({ icon: 'refresh', label: 'auto_detect', onClick: () => { pr.mapping = CG.data.detectMapping(cols); app.changed('mapping'); renderPage(); U.toast(t('auto_detect_done'), 'success'); } }),
    ]));
    // all variables
    const chips = el('div', { class: 'chips' });
    CG.data.variableList(pr).forEach((k) => {
      const b = el('button', { type: 'button', class: 'chip var', title: t('click_to_copy'), text: '{{' + k + '}}' });
      b.addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText('{{' + k + '}}').then(() => U.toast(t('copied'), 'success'), () => {}); });
      chips.appendChild(b);
    });
    const varsCard = card([h2('available_variables'), p('variables_desc'), chips]);

    // Certificate ID settings
    const s = pr.idSettings;
    const idPreview = el('div', { class: 'id-preview' });
    const updateIdPreview = () => {
      U.clear(idPreview);
      const ids = CG.data.computeIds(pr);
      const sample = ids.length ? ids.slice(0, 3) : [1, 2, 3].map((n) => CG.data.formatId(s, (parseInt(s.start, 10) || 1) + n - 1, { _id: 'x' + n }));
      sample.forEach((id) => idPreview.appendChild(el('code', { text: id })));
      if (ids.length > 3) idPreview.appendChild(el('span', { class: 'muted', text: '… ' + ids[ids.length - 1] }));
      const v = app.validation().summary;
      if (v.duplicateIds) idPreview.appendChild(el('div', { class: 'alert bad' }, [U.icon('alert'), el('span', { text: t('issue_duplicate_id_n', { n: v.duplicateIds }) })]));
    };
    const onId = (k) => (val) => { s[k] = val; app.changed('ids'); updateIdPreview(); };
    const inp = (k, type) => { const i = el('input', { class: 'inp', type: type || 'text', value: s[k] }); i.addEventListener('input', () => onId(k)(type === 'number' ? parseInt(i.value, 10) || 0 : i.value)); return i; };
    const srcSel = select([['auto', t('id_source_auto')], ['excel', t('id_source_excel')]], s.source, (v) => {
      if (v === 'excel' && !pr.mapping.certificate_id) { U.toast(t('id_need_column'), 'error'); srcSel.value = 'auto'; return; }
      onId('source')(v);
    });
    const idCard = card([
      h2('id_title'), p('id_desc'),
      field('id_source', srcSel, s.source === 'excel' ? 'id_source_excel_hint' : null),
      el('div', { class: 'grid3' }, [field('id_prefix', inp('prefix')), field('id_year', inp('year', 'number')), field('id_start', inp('start', 'number'))]),
      el('div', { class: 'grid2' }, [field('id_format', inp('format'), 'id_format_hint'), field('id_pad', inp('pad', 'number'))]),
      el('h4', { text: t('preview') }), idPreview,
    ]);
    updateIdPreview();

    // QR settings
    const q = pr.qr;
    const qrPreview = el('code', { class: 'qr-preview' });
    const updQr = () => { qrPreview.textContent = CG.qr.content(pr, app.previewVars()); };
    const urlInp = el('input', { class: 'inp', type: 'url', value: q.verifyUrl, placeholder: 'https://username.github.io/certificates/verify.html' });
    urlInp.addEventListener('input', () => { q.verifyUrl = urlInp.value.trim(); app.changed('qr'); updQr(); });
    const customInp = el('input', { class: 'inp', type: 'text', value: q.custom, placeholder: q.mode === 'url' ? 'https://example.com/c/{{certificate_id}}' : '{{name}} — {{certificate_id}}' });
    customInp.addEventListener('input', () => { q.custom = customInp.value; app.changed('qr'); updQr(); });
    const modeSel = select([['verify', t('qr_mode_verify')], ['id', t('qr_mode_id')], ['url', t('qr_mode_url')], ['text', t('qr_mode_text')]], q.mode, (v) => { q.mode = v; app.changed('qr'); renderPage(); });
    const qrKids = [h2('qr_title'), p('qr_desc'), field('qr_mode', modeSel)];
    if (q.mode === 'verify') qrKids.push(field('verify_url', urlInp, 'verify_url_hint'));
    if (q.mode === 'url' || q.mode === 'text') qrKids.push(field(q.mode === 'url' ? 'custom_url' : 'custom_text', customInp, 'custom_qr_hint'));
    qrKids.push(field('qr_ecl', select([['L', 'L — 7%'], ['M', 'M — 15%'], ['Q', 'Q — 25%'], ['H', 'H — 30%']], q.ecl || 'M', (v) => { q.ecl = v; app.changed('qr'); })));
    qrKids.push(el('h4', { text: t('qr_content_preview') }), qrPreview);
    const hasQr = pr.template.elements.some((e) => e.type === 'qr');
    if (!hasQr) qrKids.push(el('div', { class: 'alert info' }, [U.icon('info'), el('span', { text: t('qr_not_on_template') })]));
    const qrCard = card(qrKids);
    updQr();
    host.append(mapCard, el('div', { class: 'grid-2col' }, [idCard, qrCard]), varsCard);
  }

  /* ================= Design page ================= */
  function renderDesign(host) {
    if (!host.dataset.ready) { host.dataset.ready = '1'; CG.designer.init(U.$('#designer-root', host) || host.appendChild(el('div', { id: 'designer-root', class: 'designer' }))); }
    CG.designer.activate();
  }

  /* ================= Preview page ================= */
  const prev = { canvas: null, token: 0 };
  function renderPreview(host) {
    U.clear(host);
    const pr = app.project;
    const n = pr.data.rows.length;
    const idx = U.clamp(app.state.previewIndex, 0, Math.max(0, n - 1));
    app.state.previewIndex = idx;
    const bar = el('div', { class: 'toolbar preview-bar' });
    const label = el('span', { class: 'rec-label', text: n ? t('participant_x_of_n', { x: idx + 1, n }) : t('sample_data') });
    const pick = select(n ? pr.data.rows.map((r, i) => [i, (i + 1) + '. ' + (app.ids()[i] || '') + ' — ' + (pr.mapping.name ? r.values[pr.mapping.name] || '' : '')]) : [['0', t('sample_data')]], idx, (v) => { app.setPreviewIndex(+v); renderPage(); });
    pick.setAttribute('aria-label', t('choose_participant'));
    pick.classList.add('grow');
    const zoom = select([['fit', t('fit_screen')], ['0.25', '25%'], ['0.5', '50%'], ['0.75', '75%'], ['1', '100%'], ['1.5', '150%']], app.state.previewZoom, (v) => { app.state.previewZoom = v; renderPreviewCanvas(); });
    zoom.setAttribute('aria-label', t('zoom'));
    bar.append(
      U.btn({ icon: 'left', label: 'previous', disabled: !n || idx <= 0, onClick: () => { app.setPreviewIndex(idx - 1); renderPage(); } }),
      label,
      U.btn({ icon: 'right', label: 'next', disabled: !n || idx >= n - 1, onClick: () => { app.setPreviewIndex(idx + 1); renderPage(); } }),
      pick, zoom,
    );
    const canvasWrap = el('div', { class: 'preview-wrap' });
    prev.canvas = el('canvas', { class: 'preview-canvas', role: 'img', 'aria-label': t('certificate_preview') });
    canvasWrap.appendChild(prev.canvas);
    const vars = app.previewVars();
    const info = el('table', { class: 'kv' });
    ['name', 'certificate_id', 'course', 'level', 'date', 'organization'].forEach((k) => {
      if (vars[k]) info.appendChild(el('tr', {}, [el('th', { text: t('field_' + k) }), el('td', { text: vars[k] })]));
    });
    const issues = n ? (app.validation().rowIssues.get(pr.data.rows[idx]._id) || []) : [];
    const unknown = new Set();
    pr.template.elements.forEach((e) => { if (e.type === 'text') CG.data.usedVars(e.text).forEach((k) => { if (!(k in vars)) unknown.add(k); }); });
    const side = card([
      h2('this_certificate'), info,
      issues.length ? el('div', { class: 'alert bad' }, [U.icon('alert'), el('span', { text: issues.map((c) => t('issue_' + c)).join(', ') })]) : null,
      unknown.size ? el('div', { class: 'alert warn' }, [U.icon('alert'), el('span', { text: t('unknown_vars', { v: Array.from(unknown).map((k) => '{{' + k + '}}').join(', ') }) })]) : null,
      !n ? el('div', { class: 'alert info' }, [U.icon('info'), el('span', { text: t('preview_sample_note') })]) : null,
      el('div', { class: 'stack gap-s mt' }, [
        U.btn({ icon: 'download', label: 'download_png', onClick: () => downloadOne('png') }),
        U.btn({ icon: 'download', label: 'download_pdf', onClick: () => downloadOne('pdf') }),
        U.btn({ icon: 'design', label: 'edit_design', onClick: () => app.go('design') }),
        U.btn({ icon: 'generate', label: 'go_generate', cls: 'primary', onClick: () => app.go('generate') }),
      ]),
    ], 'preview-side');
    host.append(bar, el('div', { class: 'preview-layout' }, [card([canvasWrap], 'preview-main'), side]));
    renderPreviewCanvas();
  }
  async function renderPreviewCanvas() {
    const c = prev.canvas;
    if (!c || !c.isConnected) return;
    const token = ++prev.token;
    const pr = app.project;
    const vars = app.previewVars();
    await CG.tpl.prepare(pr.template, vars);
    if (token !== prev.token) return;
    const P = CG.tpl.pageSizePx(pr.template.page);
    const wrap = c.parentElement;
    let z = app.state.previewZoom === 'fit' ? Math.min((wrap.clientWidth - 24) / P.w, Math.max(300, window.innerHeight - 240) / P.h) : parseFloat(app.state.previewZoom);
    z = U.clamp(z || 1, 0.1, 3);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(P.w * z * dpr); c.height = Math.round(P.h * z * dpr);
    c.style.width = P.w * z + 'px'; c.style.height = P.h * z + 'px';
    CG.tpl.render(c.getContext('2d'), pr, pr.template, vars, { scale: z * dpr });
  }
  async function downloadOne(fmt) {
    const pr = app.project;
    const vars = app.previewVars();
    try {
      const name = CG.generator.buildFilename(pr.output.filename, vars, fmt, new Set());
      if (fmt === 'pdf') U.download(await CG.pdf.singlePdf(pr, vars, pr.output.quality), name);
      else {
        const cv = await CG.pdf.renderCanvas(pr, vars, pr.output.quality);
        U.download(await CG.pdf.encodeImage(cv, 'png'), name);
      }
      CG.pdf.releaseCanvas();
    } catch (e) { U.toast(U.errorMessage(e), 'error'); }
  }

  /* ================= Generate page ================= */
  function renderGenerate(host) {
    U.clear(host);
    const pr = app.project;
    const o = pr.output;
    const n = pr.data.rows.length;
    const gen = app.state.gen;
    const range = app.state.range;
    range.to = U.clamp(range.to || n, 1, Math.max(1, n));
    range.from = U.clamp(range.from || 1, 1, Math.max(1, n));
    const indices = () => {
      if (range.mode === 'all') return pr.data.rows.map((_, i) => i);
      const a = Math.min(range.from, range.to) - 1, b = Math.max(range.from, range.to) - 1;
      const out = []; for (let i = a; i <= b && i < n; i++) out.push(i);
      return out;
    };
    const count = indices().length;
    const est = o.mode === 'combined' ? 1 : count;
    const summary = el('div', { class: 'gen-summary' }, [
      statCard('user', 'participants', String(count)),
      statCard('file', 'estimated_files', o.mode === 'zip' ? t('zip_with_n', { n: est }) : String(est)),
      statCard('generate', 'format', o.format.toUpperCase() + (o.mode === 'combined' ? ' · ' + t('out_combined') : o.mode === 'zip' ? ' · ZIP' : '')),
    ]);

    const radios = (name, items, value, onChange) => {
      const g = el('div', { class: 'radio-group', role: 'radiogroup' });
      items.forEach(([v, key, disabled]) => {
        const id = name + '-' + v;
        const r = el('input', { type: 'radio', name, id, value: v, checked: value === v, disabled: !!disabled });
        r.addEventListener('change', () => onChange(v));
        g.appendChild(el('label', { for: id, class: 'radio' + (disabled ? ' disabled' : '') }, [r, el('span', { text: t(key) })]));
      });
      return g;
    };
    const setO = (k) => (v) => { o[k] = v; if (k === 'format' && v !== 'pdf' && o.mode === 'combined') o.mode = 'zip'; app.changed('output'); renderPage(); };
    const fnInp = el('input', { class: 'inp', value: o.filename });
    const fnEx = el('code', { class: 'small' });
    const updFn = () => { fnEx.textContent = CG.generator.buildFilename(o.filename, app.previewVars(), o.format === 'jpg' ? 'jpg' : o.format, new Set()); };
    fnInp.addEventListener('input', () => { o.filename = fnInp.value; app.changed('output'); updFn(); });
    updFn();
    const fromInp = el('input', { class: 'inp', type: 'number', min: 1, max: n, value: range.from });
    const toInp = el('input', { class: 'inp', type: 'number', min: 1, max: n, value: range.to });
    fromInp.addEventListener('change', () => { range.from = parseInt(fromInp.value, 10) || 1; renderPage(); });
    toInp.addEventListener('change', () => { range.to = parseInt(toInp.value, 10) || n; renderPage(); });

    const opts = card([
      h2('output_options'),
      el('div', { class: 'grid-2col' }, [
        el('div', {}, [
          el('h4', { text: t('format') }),
          radios('fmt', [['pdf', 'fmt_pdf'], ['png', 'fmt_png'], ['jpg', 'fmt_jpg']], o.format, setO('format')),
          el('h4', { text: t('output') }),
          radios('mode', [['zip', 'out_zip'], ['combined', 'out_combined', o.format !== 'pdf'], ['separate', 'out_separate']], o.mode, setO('mode')),
          o.mode === 'combined' && count > 300 ? el('div', { class: 'alert warn' }, [U.icon('alert'), el('span', { text: t('combined_large_warn') })]) : null,
          o.mode === 'separate' && count > 10 ? el('div', { class: 'alert warn' }, [U.icon('alert'), el('span', { text: t('separate_many_warn') })]) : null,
        ]),
        el('div', {}, [
          el('h4', { text: t('quality') }),
          radios('q', [['standard', 'q_standard'], ['high', 'q_high']], o.quality, setO('quality')),
          field('filename_template', fnInp, 'filename_hint'),
          el('div', { class: 'muted small' }, [el('span', { text: t('example') + ': ' }), fnEx]),
          el('h4', { text: t('range') }),
          radios('rng', [['all', 'range_all'], ['range', 'range_part']], range.mode, (v) => { range.mode = v; renderPage(); }),
          range.mode === 'range' ? el('div', { class: 'grid2' }, [field('range_from', fromInp), field('range_to', toInp)]) : null,
        ]),
      ]),
    ]);

    const v = n ? app.validation().summary : null;
    const blockers = [];
    if (!n) blockers.push(t('gen_no_data'));
    if (v && v.noNameColumn) blockers.push(t('issue_no_name_col'));
    if (v && v.missingName) blockers.push(t('issue_missing_name_n', { n: v.missingName }));
    if (v && v.duplicateIds) blockers.push(t('issue_duplicate_id_n', { n: v.duplicateIds }));
    if (v && v.emptyIds) blockers.push(t('issue_empty_id_n', { n: v.emptyIds }));
    if (!pr.template.elements.length && !pr.template.background) blockers.push(t('gen_no_template'));

    const running = gen && gen.running;
    const bigBtn = U.btn({ icon: 'generate', label: 'generate_btn', cls: 'primary xl block', disabled: blockers.length > 0 || running || count === 0, onClick: () => startGeneration(indices()) });
    const action = card([
      summary,
      blockers.length ? el('div', { class: 'alert bad' }, [U.icon('alert'), el('div', {}, [el('strong', { text: t('fix_before_generate') }), el('ul', {}, blockers.map((b) => el('li', { text: b })))])]) : null,
      bigBtn,
      el('div', { id: 'gen-progress' }),
    ], 'gen-card');
    host.append(action, opts, buildVerifyCard());
    drawProgress();
  }

  function drawProgress() {
    const box = U.$('#gen-progress');
    if (!box) return;
    U.clear(box);
    const g = app.state.gen;
    if (!g) return;
    if (g.running) {
      const pct = g.total ? Math.round((g.done / g.total) * 100) : 0;
      const elapsed = (performance.now() - g.started) / 1000;
      const eta = g.done && g.phase === 'render' ? Math.round((elapsed / g.done) * (g.total - g.done)) : null;
      box.append(
        el('div', { class: 'progress-label' }, [
          el('strong', { text: g.phase === 'zip' ? t('creating_zip', { p: g.done }) : g.phase === 'pdf' ? t('creating_pdf') : t('generating_x_of_n', { x: g.done, n: g.total }) }),
          el('span', { class: 'muted', text: g.paused ? t('paused') : eta !== null ? t('eta', { s: fmtTime(eta) }) : '' }),
        ]),
        el('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': g.phase === 'zip' ? g.done : pct }, [el('div', { class: 'bar', style: { width: (g.phase === 'zip' ? g.done : pct) + '%' } })]),
        el('div', { class: 'row gap-s' }, [
          g.paused ? U.btn({ icon: 'play', label: 'resume', onClick: () => { g.ctl.resume(); g.paused = false; drawProgress(); } })
            : U.btn({ icon: 'pause', label: 'pause', disabled: g.phase !== 'render', onClick: () => { g.ctl.pause(); g.paused = true; drawProgress(); } }),
          U.btn({ icon: 'x', label: 'cancel', cls: 'danger-ghost', onClick: () => { if (confirm(t('confirm_cancel'))) { g.ctl.cancel(); } } }),
        ]),
      );
    } else if (g.result) {
      const r = g.result;
      appendAll(box,
        el('div', { class: 'alert ' + (r.cancelled ? 'warn' : r.failed.length ? 'warn' : 'ok') }, [U.icon(r.cancelled ? 'alert' : 'check'),
          el('div', {}, [
            el('strong', { text: r.cancelled ? t('gen_cancelled') : t('gen_done') }),
            el('div', { text: t('gen_success_n', { n: r.success }) + ' · ' + t('gen_failed_n', { n: r.failed.length }) + ' · ' + fmtTime(Math.round(g.seconds)) }),
          ])]),
        r.blob ? U.btn({ icon: 'download', text: t('download_again') + ' — ' + r.blobName + ' (' + U.fmtBytes(r.blob.size) + ')', cls: 'primary block', onClick: () => U.download(r.blob, r.blobName) }) : null,
        r.failed.length ? el('details', { class: 'mt' }, [el('summary', { text: t('failed_list') }), el('ul', {}, r.failed.map((f) => el('li', { text: f.label + ': ' + f.message })))]) : null,
      );
    } else if (g.error) {
      box.appendChild(el('div', { class: 'alert bad' }, [U.icon('alert'), el('span', { text: g.error })]));
    }
  }
  function appendAll(node, ...kids) { kids.forEach((k) => { if (k) node.appendChild(k); }); }
  function fmtTime(s) { s = Math.max(0, s | 0); const m = Math.floor(s / 60); return (m ? m + ' ' + t('min') + ' ' : '') + (s % 60) + ' ' + t('sec'); }

  async function startGeneration(indices) {
    const pr = app.project;
    const o = pr.output;
    if (o.mode === 'separate' && indices.length > 10 && !confirm(t('confirm_separate', { n: indices.length }))) return;
    const ctl = CG.generator.createController();
    const g = app.state.gen = { running: true, paused: false, done: 0, total: indices.length, phase: 'render', ctl, started: performance.now() };
    drawProgress();
    renderGenerateButtons(true);
    let lastDraw = 0;
    try {
      const res = await CG.generator.run({
        project: pr, indices, format: o.format, mode: o.mode, quality: o.quality, filename: o.filename, controller: ctl,
        archiveName: pr.name || 'certificates',
        onProgress: (done, total, phase) => {
          g.done = done; g.total = phase === 'render' ? total : g.total; g.phase = phase;
          const now = performance.now();
          if (now - lastDraw > 150 || done === total) { lastDraw = now; drawProgress(); }
        },
      });
      g.running = false; g.result = res; g.seconds = (performance.now() - g.started) / 1000;
      if (res.blob) U.download(res.blob, res.blobName);
      if (!res.cancelled && res.success) {
        app.stats.generated = (app.stats.generated || 0) + res.success;
        app.stats.last = { date: Date.now(), count: res.success, format: o.format + (o.mode === 'zip' ? '+zip' : o.mode === 'combined' ? ' combined' : '') };
        CG.storage.set('stats', app.stats);
      }
    } catch (e) {
      g.running = false; g.error = U.errorMessage(e);
    }
    if (app.state.page === 'generate') renderPage(); else U.toast(g.error || t('gen_done'), g.error ? 'error' : 'success');
  }
  function renderGenerateButtons() { const b = U.$('#page-generate .gen-card .btn.xl'); if (b) b.disabled = true; }

  function buildVerifyCard() {
    const pr = app.project;
    const prot = el('input', { type: 'checkbox', checked: pr.qr.protectJson !== false });
    prot.addEventListener('change', () => { pr.qr.protectJson = prot.checked; app.changed('qr'); });
    const steps = el('ol', { class: 'howto' }, ['verify_step1', 'verify_step2', 'verify_step3', 'verify_step4'].map((k) => el('li', { text: t(k) })));
    return card([
      h2('verify_title'), p('verify_desc'),
      el('label', { class: 'chk' }, [prot, el('span', { text: t('protect_json') })]),
      p('protect_json_hint', 'hint'),
      (() => {
        const auto = autoCertTitle(pr.template);
        const inp = el('input', { class: 'inp', value: pr.qr.verifyTitle || '', placeholder: auto || '' });
        inp.addEventListener('change', () => { pr.qr.verifyTitle = inp.value.trim(); app.changed('qr'); });
        const nLogos = pr.template.elements.filter((e) => e.type === 'image' && e.role === 'logo' && e.src).length;
        return el('div', { class: 'mt' }, [field('verify_cert_title', inp, 'verify_cert_title_hint'), el('p', { class: 'hint', text: t('verify_logos_n', { n: nLogos }) }), buildDateField(pr)]);
      })(),
      el('div', { class: 'row gap-s wrap' }, [
        U.btn({ icon: 'file', label: 'export_json', cls: 'primary', disabled: !pr.data.rows.length, onClick: async () => {
          try {
            const v = app.validation().summary;
            if (v.duplicateIds || v.emptyIds) { U.toast(t('issue_duplicate_id_n', { n: v.duplicateIds }), 'error'); return; }
            const json = await CG.verify.buildJson(pr, { protected: prot.checked, title: pr.name, info: await certInfo(pr), date: verifyDateOption(pr) });
            U.download(new Blob([JSON.stringify(json)], { type: 'application/json' }), 'certificates.json');
            U.toast(t('json_exported', { n: json.count }), 'success');
          } catch (e) { U.toast(U.errorMessage(e), 'error'); }
        } }),
        el('a', { class: 'btn', href: 'verify.html', target: '_blank', rel: 'noopener' }, [U.icon('shield'), el('span', { text: t('open_verify_page') })]),
      ]),
      buildPublishBox(prot),
      el('details', {}, [el('summary', { text: t('verify_howto') }), steps]),
    ]);
  }

  /* What the verification page shows about this certificate: title + logos (taken from the design) */
  function autoCertTitle(tp) {
    const texts = tp.elements.filter((e) => e.type === 'text' && e.text && !/\{\{/.test(e.text)).map((e) => ({ e, s: e.text.replace(/\s+/g, ' ').trim() }));
    if (!texts.length) return '';
    const byFont = texts.slice().sort((a, b) => b.e.fontSize - a.e.fontSize);
    const RE = /CERTIFICATE|SERTIFIKAT|СЕРТИФИКАТ|DIPLOM|ДИПЛОМ|证书|MINNATDORCHILIK|BLAGODAR|БЛАГОДАР/i;
    const main = byFont.find((x) => RE.test(x.s)) || byFont[0];
    let title = main.s;
    const below = texts.filter((x) => x !== main && x.e.y > main.e.y && x.e.y - (main.e.y + main.e.h) < 30 && x.s.length <= 40 && x.s === x.s.toUpperCase())
      .sort((a, b) => a.e.y - b.e.y)[0];
    if (below) title += ' ' + below.s;
    const nice = (str) => (str === str.toUpperCase() && /[A-ZА-ЯЎҚҒҲ]/.test(str))
      ? str.toLowerCase().replace(/(^|\s)(\S)/g, (m, sp, c) => sp + c.toUpperCase()).replace(/\s(Of|And|The|For|In|On|Va|Uchun|По|И|За)\b/g, (m) => m.toLowerCase())
      : str;
    title = nice(title);
    const event = texts.filter((x) => x !== main && x !== below && x.s.length > 25 && !/^(this|ushbu|настоящий|in recognition|held in|organized by)/i.test(x.s))
      .sort((a, b) => b.e.fontSize - a.e.fontSize)[0];
    if (event && event.e.fontSize >= 20) title += ' — ' + event.s;
    return title;
  }
  async function logoThumb(src) {
    try {
      const img = await U.loadImage(src);
      const k = Math.min(1, 160 / Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round((img.naturalWidth || img.width) * k)); c.height = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/png');
    } catch (e) { return null; }
  }
  async function certInfo(pr) {
    const tp = pr.template;
    const title = (pr.qr.verifyTitle != null && pr.qr.verifyTitle !== '') ? pr.qr.verifyTitle : autoCertTitle(tp);
    const logoEls = tp.elements.filter((e) => e.type === 'image' && e.role === 'logo' && e.src).sort((a, b) => a.y - b.y || a.x - b.x).slice(0, 6);
    const logos = (await Promise.all(logoEls.map((e) => logoThumb(e.src)))).filter(Boolean);
    return { title, logos };
  }

  /* Which date the verification page shows */
  const DATE_RE = /\b(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}-\d{2}-\d{2}|(January|February|March|April|May|June|July|August|September|October|November|December|yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr|январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)\S*\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December|yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr|январ|феврал|март|апрел|ма[йя]|июн|июл|август|сентябр|октябр|ноябр|декабр)\S*\s+\d{4}|\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日)/i;
  function designDate(tp) {
    const el = tp.elements.find((e) => e.type === 'text' && e.text && !/\{\{/.test(e.text) && DATE_RE.test(e.text));
    return el ? el.text.match(DATE_RE)[0] : '';
  }
  function verifyDateOption(pr) {
    const o = pr.qr.verifyDate || { mode: 'auto' };
    if (o.mode === 'column') return pr.mapping.date ? { mode: 'column' } : { mode: 'none' };
    if (o.mode === 'none') return { mode: 'none' };
    if (o.mode === 'custom') return { mode: 'fixed', value: o.value || '' };
    // auto: Excel date column → date written on the design → nothing (never the generation day)
    if (pr.mapping.date) return { mode: 'column' };
    const d = designDate(pr.template);
    return d ? { mode: 'fixed', value: d } : { mode: 'none' };
  }
  function buildDateField(pr) {
    const o = pr.qr.verifyDate || { mode: 'auto' };
    const auto = verifyDateOption({ ...pr, qr: { ...pr.qr, verifyDate: { mode: 'auto' } } });
    const autoLabel = t('vdate_auto') + ' — ' + (auto.mode === 'column' ? t('vdate_column') : auto.mode === 'fixed' ? auto.value : t('vdate_none'));
    const custom = el('input', { class: 'inp', value: o.value || '', placeholder: 'November 27, 2026', style: 'max-width:260px' + (o.mode === 'custom' ? '' : ';display:none') });
    const sel = select([['auto', autoLabel], ['column', t('vdate_column') + (pr.mapping.date ? '' : ' (' + t('vdate_no_column') + ')')], ['custom', t('vdate_custom')], ['none', t('vdate_none')]], o.mode, (v) => {
      pr.qr.verifyDate = { mode: v, value: custom.value.trim() }; app.changed('qr');
      custom.style.display = v === 'custom' ? '' : 'none'; if (v === 'custom') custom.focus();
    });
    custom.addEventListener('change', () => { pr.qr.verifyDate = { mode: 'custom', value: custom.value.trim() }; app.changed('qr'); });
    return el('div', { class: 'field' }, [el('label', { text: t('vdate_label') }), el('div', { class: 'row gap-s wrap' }, [sel, custom]), el('p', { class: 'hint', text: t('vdate_hint') })]);
  }

  /* Publish to the site (GitHub) + revoke */
  function buildPublishBox(prot) {
    const pr = app.project;
    const box = el('div', { class: 'publish-box mt' });
    box.appendChild(el('h3', { text: t('gh_publish_title') }));
    if (!CG.publish.ready()) {
      box.append(
        el('div', { class: 'alert info' }, [U.icon('info'), el('span', { text: t('gh_not_configured') })]),
        U.btn({ icon: 'settings', label: 'gh_open_settings', onClick: () => app.go('settings') }),
      );
      return box;
    }
    const status = el('p', { class: 'hint', 'aria-live': 'polite' });
    const busy = (b, msg) => { box.querySelectorAll('button').forEach((x) => { x.disabled = b; }); if (msg !== undefined) status.textContent = msg; };
    const pubBtn = U.btn({ icon: 'upload', label: 'gh_publish', cls: 'primary', disabled: !pr.data.rows.length, onClick: async () => {
      try {
        const v = app.validation().summary;
        if (v.duplicateIds || v.emptyIds) { U.toast(t('issue_duplicate_id_n', { n: v.duplicateIds }), 'error'); return; }
        const add = await CG.verify.buildJson(pr, { protected: prot.checked, title: pr.name, info: await certInfo(pr), date: verifyDateOption(pr) });
        if (!confirm(t('gh_publish_confirm', { n: add.count }))) return;
        busy(true, t('gh_publishing'));
        const res = await CG.publish.publish(add, app.settings.siteTitle || '');
        busy(false, t('gh_published', { n: res.added, total: res.total }));
        U.toast(t('gh_published', { n: res.added, total: res.total }), 'success', 6000);
      } catch (e) { busy(false, ''); U.toast(U.errorMessage(e), 'error', 6000); }
    } });
    const idInp = el('input', { class: 'inp', type: 'text', placeholder: 'CERT-2026-0001', spellcheck: false, style: 'max-width:260px;text-transform:uppercase' });
    const doRevoke = (on) => async () => {
      const id = idInp.value.trim();
      if (!id) { idInp.focus(); return; }
      if (!confirm(t(on ? 'gh_revoke_confirm' : 'gh_restore_confirm', { id }))) return;
      try {
        busy(true, t('gh_publishing'));
        await CG.publish.revoke(id, on);
        busy(false, t(on ? 'gh_revoked' : 'gh_restored', { id }));
        U.toast(t(on ? 'gh_revoked' : 'gh_restored', { id }), 'success', 6000);
      } catch (e) { busy(false, ''); U.toast(U.errorMessage(e), 'error', 6000); }
    };
    box.append(
      p('gh_publish_desc'),
      el('div', { class: 'row gap-s wrap' }, [pubBtn]),
      status,
      el('h4', { text: t('gh_revoke_title') }),
      p('gh_revoke_desc', 'hint'),
      el('div', { class: 'row gap-s wrap' }, [idInp,
        U.btn({ icon: 'trash', label: 'gh_revoke', cls: 'danger-ghost', onClick: doRevoke(true) }),
        U.btn({ icon: 'refresh', label: 'gh_restore', onClick: doRevoke(false) })]),
    );
    return box;
  }

  function buildGithubSettings() {
    const c = CG.publish.config();
    const inp = (v, extra) => el('input', { class: 'inp', value: v || '', spellcheck: false, autocomplete: 'off', ...(extra || {}) });
    const owner = inp(c.owner), repo = inp(c.repo), branch = inp(c.branch), path = inp(c.path);
    const token = inp(c.token, { type: 'password', placeholder: 'github_pat_…' });
    const title = inp(app.settings.siteTitle || '', { placeholder: 'Samarqand davlat chet tillari instituti qoshidagi Konfutsiy instituti' });
    const status = el('p', { class: 'hint', 'aria-live': 'polite' });
    const save = () => {
      CG.publish.saveConfig({ owner: owner.value.trim(), repo: repo.value.trim(), branch: branch.value.trim() || 'main', path: path.value.trim().replace(/^\/+/, ''), token: token.value.trim() });
      app.settings.siteTitle = title.value.trim(); saveSettings();
    };
    const steps = el('ol', { class: 'howto' }, ['gh_step1', 'gh_step2', 'gh_step3', 'gh_step4', 'gh_step5'].map((k) => el('li', { text: t(k) })));
    return card([
      h2('gh_settings_title'), p('gh_settings_desc'),
      el('details', {}, [el('summary', { text: t('gh_howto') }), steps,
        el('a', { class: 'btn', href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener' }, [U.icon('plus'), el('span', { text: t('gh_create_token') })])]),
      el('div', { class: 'grid2 mt' }, [field('gh_token', token, 'gh_token_hint'), field('gh_site_title', title, 'gh_site_title_hint'),
        field('gh_owner', owner), field('gh_repo', repo), field('gh_branch', branch), field('gh_path', path)]),
      el('div', { class: 'row gap-s wrap' }, [
        U.btn({ icon: 'check', label: 'gh_save', cls: 'primary', onClick: () => { save(); U.toast(t('settings_saved'), 'success', 1500); } }),
        U.btn({ icon: 'shield', label: 'gh_test', onClick: async () => {
          save(); status.textContent = t('gh_testing');
          try { const name = await CG.publish.test(); status.textContent = t('gh_test_ok', { repo: name }); U.toast(t('gh_test_ok', { repo: name }), 'success', 5000); }
          catch (e) { status.textContent = U.errorMessage(e); U.toast(U.errorMessage(e), 'error', 6000); }
        } }),
      ]),
      status,
    ]);
  }

  /* ================= Settings page ================= */
  function renderSettings(host) {
    U.clear(host);
    const s = app.settings;
    const set = (k, rerender) => (v) => { s[k] = v; saveSettings(); if (k === 'theme') applyTheme(); if (rerender) renderPage(); U.toast(t('settings_saved'), 'success', 1500); };
    const today = new Date();
    const general = card([
      h2('settings_general'),
      el('div', { class: 'grid2' }, [
        field('language', select([['uz', 'O‘zbekcha'], ['ru', 'Русский'], ['en', 'English']], s.lang, (v) => setLang(v))),
        field('theme', select([['light', t('theme_light')], ['dark', t('theme_dark')], ['system', t('theme_system')]], s.theme, set('theme'))),
        field('default_page', select([['A4-landscape', 'A4 ' + t('landscape')], ['A4-portrait', 'A4 ' + t('portrait')], ['A5-landscape', 'A5 ' + t('landscape')], ['A5-portrait', 'A5 ' + t('portrait')], ['Letter-landscape', 'Letter ' + t('landscape')]], s.defaultPage, set('defaultPage'))),
        field('default_quality', select([['standard', t('q_standard')], ['high', t('q_high')]], s.quality, (v) => { set('quality')(v); app.project.output.quality = v; app.changed('output'); })),
        field('date_format', select(['dd.mm.yyyy', 'dd/mm/yyyy', 'yyyy-mm-dd', 'mm/dd/yyyy', 'd MMMM yyyy'].map((f) => [f, f + '  →  ' + U.formatDate(today, f, s.lang)]), s.dateFormat, set('dateFormat')), 'date_format_hint'),
      ]),
    ]);
    const fn = el('input', { class: 'inp', value: s.filename });
    fn.addEventListener('change', () => { set('filename')(fn.value || DEFAULT_SETTINGS.filename); });
    const idf = el('input', { class: 'inp', value: s.idFormat });
    idf.addEventListener('change', () => { set('idFormat')(idf.value || DEFAULT_SETTINGS.idFormat); });
    const defaults = card([h2('settings_defaults'), p('settings_defaults_desc'), el('div', { class: 'grid2' }, [field('filename_template', fn, 'filename_hint'), field('id_format', idf, 'id_format_hint')])]);
    const projectInput = el('input', { type: 'file', accept: '.json,application/json', class: 'sr-only' });
    projectInput.addEventListener('change', async () => {
      const f = projectInput.files[0];
      projectInput.value = '';
      if (!f) return;
      try {
        if (f.size > 200 * 1024 * 1024) throw new CG.UserError('err_project_invalid');
        const data = JSON.parse(await U.readAsText(f));
        const pr = sanitizeProject(data.project || data);
        if (!confirm(t('confirm_import_project'))) return;
        setProject(pr);
        U.toast(t('project_imported'), 'success');
      } catch (e) { U.toast(e instanceof CG.UserError ? U.errorMessage(e) : t('err_project_invalid'), 'error'); }
    });
    const data = card([
      h2('settings_data'), privacyNote(),
      el('div', { class: 'row gap-s wrap mt' }, [
        U.btn({ icon: 'plus', label: 'new_project', onClick: () => { if (confirm(t('confirm_new_project'))) { setProject(newProject()); U.toast(t('new_project_created'), 'success'); } } }),
        U.btn({ icon: 'download', label: 'export_project', onClick: exportProject }),
        U.btn({ icon: 'upload', label: 'import_project', onClick: () => projectInput.click() }), projectInput,
        U.btn({ icon: 'trash', label: 'clear_local', cls: 'danger-ghost', onClick: async () => {
          if (!confirm(t('confirm_clear_local'))) return;
          await CG.storage.clearAll();
          app.settings = { ...DEFAULT_SETTINGS, lang: app.settings.lang };
          app.stats = { generated: 0, last: null };
          setProject(newProject(), { noSave: true });
          U.toast(t('local_cleared'), 'success');
        } }),
      ]),
    ]);
    const about = card([h2('about'), p('about_text'), el('ul', { class: 'libs' }, ['SheetJS (xlsx) 0.18.5 — Apache-2.0', 'jsPDF 2.5.2 — MIT', 'JSZip 3 — MIT', 'qrcode-generator — MIT', 'Noto Sans / Noto Serif / Noto Sans SC, Montserrat, Playfair Display, Lora, Great Vibes, Marck Script — SIL OFL 1.1'].map((x) => el('li', { text: x })))]);
    host.append(general, defaults, buildGithubSettings(), data, about);
  }

  function exportProject() {
    const pr = app.project;
    const blob = new Blob([JSON.stringify({ app: 'certificate-generator', exported: new Date().toISOString(), project: pr })], { type: 'application/json' });
    U.download(blob, U.sanitizeFilename(pr.name || 'project') + '.project.json');
  }

  /* ================= Boot ================= */
  async function boot() {
    const saved = CG.storage.pref('settings', null);
    if (saved && typeof saved === 'object') app.settings = { ...DEFAULT_SETTINGS, ...saved };
    CG.i18n.setLang(app.settings.lang);
    applyTheme();
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

    // static header wiring
    U.$$('.lang-switch button').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === app.settings.lang));
      b.addEventListener('click', () => setLang(b.dataset.lang));
    });
    U.$('#theme-toggle').addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      app.settings.theme = dark ? 'light' : 'dark'; saveSettings(); applyTheme();
      if (app.state.page === 'settings') renderPage();
    });
    U.$('#menu-toggle').addEventListener('click', () => document.body.classList.toggle('nav-open'));
    U.$('#nav-backdrop').addEventListener('click', () => document.body.classList.remove('nav-open'));
    const nameInput = U.$('#project-name');
    nameInput.addEventListener('input', () => { app.project.name = nameInput.value; app.changed('meta'); });
    U.$('#quick-generate').addEventListener('click', () => app.go('generate'));

    const missing = ['XLSX', 'jspdf', 'JSZip', 'qrcode'].filter((g) => typeof window[g] === 'undefined');
    if (missing.length) U.toast(t('err_lib_missing', { lib: missing.join(', ') }), 'error', 10000);

    CG.i18n.apply(document);
    let loaded = null;
    try { loaded = await CG.storage.get('project'); } catch (e) { loaded = null; }
    try { app.project = loaded ? sanitizeProject(loaded) : newProject(); } catch (e) { app.project = newProject(); }
    const stats = await CG.storage.get('stats');
    if (stats) app.stats = { generated: stats.generated || 0, last: stats.last || null };
    nameInput.value = app.project.name;
    buildNav();
    window.addEventListener('hashchange', () => go(location.hash.slice(1)));
    window.addEventListener('resize', U.debounce(() => { if (app.state.page === 'preview') renderPreviewCanvas(); }, 150));
    // unexpected errors are reported but never take the whole app down
    window.addEventListener('error', (e) => { console.error(e.error || e.message); });
    window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); U.toast(U.errorMessage(e.reason), 'error'); });
    go(location.hash.slice(1) || 'dashboard');
    document.body.classList.add('ready');
  }

  app.sanitizeProject = sanitizeProject;
  app.newProject = newProject;
  app.tryDemo = tryDemo;
  app.importFile = importFile;
  app.setProject = setProject;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
