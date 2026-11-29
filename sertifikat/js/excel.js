/* excel.js — Excel/CSV import, field detection, validation, certificate IDs and variables */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;

  /* Standard certificate fields and header synonyms (normalised, lower-case) */
  const FIELDS = ['name', 'certificate_id', 'course', 'level', 'date', 'organization', 'teacher', 'score', 'duration'];
  const SYNONYMS = {
    name: ['name', 'full name', 'fullname', 'full_name', 'participant', 'participant name', 'student', 'student name',
      'ism', 'ismi', 'ism familiya', 'familiya ism', 'familiya ismi', 'fish', 'f i sh', 'f i sh', 'fio', 'f i o',
      'ishtirokchi', 'talaba', 'oquvchi', 'ф и о', 'фио', 'имя', 'полное имя', 'участник', 'студент', 'слушатель',
      '姓名', '名字', '学生姓名', '学员'],
    certificate_id: ['certificate id', 'certificate number', 'certificate no', 'certificate №', 'cert id', 'cert no', 'id',
      'sertifikat', 'sertifikat id', 'sertifikat raqami', 'sertifikat №', 'сертификат', 'сертификат №', 'номер сертификата',
      '№ сертификата', '证书编号', '证书号', '编号'],
    course: ['course', 'course name', 'kurs', 'kurs nomi', 'fan', 'dastur', 'program', 'programme', 'курс', 'программа',
      'дисциплина', '课程', '课程名称'],
    level: ['level', 'daraja', 'bosqich', 'уровень', 'grade', 'hsk', 'hsk level', '等级', '级别', '水平'],
    date: ['date', 'issue date', 'date of issue', 'sana', 'berilgan sana', 'дата', 'дата выдачи', '日期', '颁发日期'],
    organization: ['organization', 'organisation', 'org', 'company', 'institution', 'university', 'tashkilot', 'muassasa',
      'universitet', 'markaz', 'организация', 'учреждение', 'университет', 'центр', '机构', '单位', '学校'],
    teacher: ['teacher', 'instructor', 'trainer', 'tutor', 'oqituvchi', 'ustoz', 'murabbiy', 'преподаватель', 'учитель',
      'тренер', '老师', '教师', '讲师'],
    score: ['score', 'points', 'result', 'ball', 'natija', 'балл', 'баллы', 'результат', 'оценка', '成绩', '分数', '得分'],
    duration: ['duration', 'hours', 'hour', 'soat', 'soatlar', 'davomiylik', 'часы', 'часов', 'продолжительность',
      'академических часов', '学时', '时长', '课时'],
  };

  function normHeader(h) {
    return String(h || '').toLowerCase()
      .replace(/[’'`ʻʼ]/g, '')
      .replace(/[^\p{L}\p{N}№]+/gu, ' ')
      .trim();
  }

  /** Detect mapping {field: columnName} from headers */
  function detectMapping(columns) {
    const mapping = {};
    const used = new Set();
    const norm = columns.map(normHeader);
    // pass 1: exact synonyms, pass 2: header contains a long synonym
    for (let pass = 1; pass <= 2; pass++) {
      FIELDS.forEach((f) => {
        if (mapping[f]) return;
        for (let i = 0; i < columns.length; i++) {
          if (used.has(i)) continue;
          const h = norm[i];
          const hit = SYNONYMS[f].some((s) => {
            const sn = normHeader(s);
            if (pass === 1) return h === sn;
            return sn.length >= 4 && (h.includes(sn) || (h.length >= 4 && sn.includes(h)));
          });
          if (hit) { mapping[f] = columns[i]; used.add(i); break; }
        }
      });
    }
    return mapping;
  }

  /* ---------- File parsing ---------- */

  async function decodeText(buf) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^﻿/, ''); }
    catch (e) {
      try { return new TextDecoder('windows-1251').decode(buf); } catch (e2) { return new TextDecoder().decode(buf); }
    }
  }

  async function readWorkbook(file) {
    if (typeof XLSX === 'undefined') throw new CG.UserError('err_lib_missing', { lib: 'SheetJS' });
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!['xlsx', 'xls', 'csv', 'txt', 'xlsm', 'ods'].includes(ext)) throw new CG.UserError('err_excel_type');
    if (file.size === 0) throw new CG.UserError('err_excel_empty');
    const buf = await U.readAsArrayBuffer(file);
    try {
      if (ext === 'csv' || ext === 'txt') {
        const text = await decodeText(buf);
        return XLSX.read(text, { type: 'string', raw: true });
      }
      return XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: false, cellNF: true, cellText: true });
    } catch (e) {
      throw new CG.UserError('err_excel_invalid');
    }
  }

  function cellText(cell, dateFormat) {
    if (!cell) return '';
    if (cell.t === 'n' && cell.z && XLSX.SSF.is_date(cell.z)) {
      const p = XLSX.SSF.parse_date_code(cell.v);
      if (p) return U.formatDate({ y: p.y, m: p.m, d: p.d }, dateFormat);
    }
    if (cell.t === 'd' && cell.v instanceof Date) return U.formatDate(cell.v, dateFormat);
    if (cell.t === 'b') return cell.v ? 'TRUE' : 'FALSE';
    if (cell.t === 'e') return '';
    const w = cell.w !== undefined ? cell.w : cell.v;
    return w === undefined || w === null ? '' : String(w).trim();
  }

  /** Convert one sheet to {columns, rows:[{_id, values}], removedEmpty} */
  function sheetToTable(wb, sheetName, dateFormat) {
    const ws = wb.Sheets[sheetName];
    if (!ws || !ws['!ref']) throw new CG.UserError('err_excel_empty');
    const range = XLSX.utils.decode_range(ws['!ref']);
    const maxRows = Math.min(range.e.r, range.s.r + 20000);
    const matrix = [];
    for (let r = range.s.r; r <= maxRows; r++) {
      const row = [];
      for (let c = range.s.c; c <= Math.min(range.e.c, range.s.c + 200); c++) {
        row.push(cellText(ws[XLSX.utils.encode_cell({ r, c })], dateFormat));
      }
      matrix.push(row);
    }
    const filled = (row) => row.filter((v) => v !== '').length;
    const maxFilled = Math.max(0, ...matrix.slice(0, 30).map(filled));
    if (maxFilled === 0) throw new CG.UserError('err_excel_empty');
    // header = first row (within first 15) that is "full enough" — skips title rows above the table
    let headerIdx = 0;
    for (let i = 0; i < Math.min(15, matrix.length); i++) {
      if (filled(matrix[i]) >= Math.max(1, Math.ceil(maxFilled * 0.6))) { headerIdx = i; break; }
    }
    const header = matrix[headerIdx];
    const body = matrix.slice(headerIdx + 1);
    // keep columns that have a header or any data
    const keep = [];
    header.forEach((h, c) => { if (h !== '' || body.some((r) => r[c] !== '')) keep.push(c); });
    const columns = [];
    const seen = {};
    keep.forEach((c, i) => {
      let name = header[c] || ('Column ' + (i + 1));
      const base = name;
      let n = 2;
      while (seen[name.toLowerCase()]) name = base + ' (' + n++ + ')';
      seen[name.toLowerCase()] = true;
      columns.push(name);
    });
    let removedEmpty = 0;
    const rows = [];
    body.forEach((r) => {
      const values = {};
      let any = false;
      keep.forEach((c, i) => { const v = r[c] || ''; values[columns[i]] = v; if (v !== '') any = true; });
      if (!any) { removedEmpty++; return; }
      rows.push({ _id: U.uid(), values });
    });
    if (!rows.length) throw new CG.UserError('err_excel_no_rows');
    return { columns, rows, removedEmpty };
  }

  /* ---------- Certificate IDs ---------- */

  function formatId(settings, number, row) {
    const pad = U.clamp(parseInt(settings.pad, 10) || 4, 1, 10);
    return String(settings.format || '{{PREFIX}}-{{YEAR}}-{{NUMBER}}')
      .replace(/\{\{\s*PREFIX\s*\}\}/gi, settings.prefix || '')
      .replace(/\{\{\s*YEAR\s*\}\}/gi, String(settings.year || new Date().getFullYear()))
      .replace(/\{\{\s*NUMBER\s*\}\}/gi, String(number).padStart(pad, '0'))
      .replace(/\{\{\s*RANDOM\s*\}\}/gi, U.hashCode((row && row._id ? row._id : '') + '|' + number + '|' + (settings.seed || ''), 5))
      .replace(/-{2,}/g, '-').replace(/^-|-$/g, '');
  }

  /** Returns array of certificate IDs, one per row */
  function computeIds(project) {
    const s = project.idSettings;
    const col = project.mapping.certificate_id;
    const start = parseInt(s.start, 10);
    const base = isNaN(start) ? 1 : start;
    return project.data.rows.map((row, i) => {
      if (s.source === 'excel' && col) {
        const v = String(row.values[col] || '').trim();
        if (v) return v;
      }
      return formatId(s, base + i, row);
    });
  }

  /* ---------- Variables ---------- */

  function variableList(project) {
    const list = [];
    const add = (k) => { if (k && !list.includes(k)) list.push(k); };
    FIELDS.forEach(add);
    add('full_name');
    project.data.columns.forEach((c) => add(U.slugify(c)));
    ['today', 'year', 'index', 'total'].forEach(add);
    return list;
  }

  function buildVars(project, index, ids) {
    const row = project.data.rows[index];
    const vars = {};
    const settings = CG.app ? CG.app.settings : {};
    const today = U.formatDate(new Date(), settings.dateFormat, settings.lang);
    if (row) {
      project.data.columns.forEach((c) => {
        const k = U.slugify(c);
        if (k && !(k in vars)) vars[k] = row.values[c] || '';
      });
      FIELDS.forEach((f) => {
        const col = project.mapping[f];
        if (col && col in row.values) vars[f] = row.values[col] || '';
      });
    }
    FIELDS.forEach((f) => { if (!(f in vars)) vars[f] = ''; });
    if (!vars.full_name) vars.full_name = vars.name;
    vars.certificate_id = ids ? ids[index] || '' : '';
    if (!project.mapping.date || !vars.date) vars.date = today;
    vars.today = today;
    vars.year = String(new Date().getFullYear());
    vars.index = String(index + 1);
    vars.total = String(project.data.rows.length);
    return vars;
  }

  /** Demo values shown in the editor when no data is loaded */
  function sampleVars() {
    const settings = CG.app ? CG.app.settings : {};
    return {
      name: 'Aliyev Ali', full_name: 'Aliyev Ali', certificate_id: 'CERT-' + new Date().getFullYear() + '-0001',
      course: 'Chinese Language', level: 'HSK 3', date: U.formatDate(new Date(), settings.dateFormat, settings.lang),
      organization: 'Language Center', teacher: 'Wang Li', score: '95', duration: '72',
      today: U.formatDate(new Date(), settings.dateFormat, settings.lang), year: String(new Date().getFullYear()),
      index: '1', total: '1',
    };
  }

  const VAR_RE = /\{\{\s*([^{}]+?)\s*\}\}/g;
  function replaceVars(text, vars) {
    return String(text || '').replace(VAR_RE, (m, k) => {
      const key = U.slugify(k);
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key] == null ? '' : vars[key]) : m;
    });
  }
  function usedVars(text) {
    const out = [];
    String(text || '').replace(VAR_RE, (m, k) => { out.push(U.slugify(k)); return m; });
    return out;
  }

  /* ---------- Validation ---------- */

  /** Returns {rowIssues: Map(rowId -> [codes]), summary:{...}, ids} */
  function validate(project) {
    const rows = project.data.rows;
    const ids = computeIds(project);
    const rowIssues = new Map();
    const addIssue = (row, code) => {
      if (!rowIssues.has(row._id)) rowIssues.set(row._id, []);
      const l = rowIssues.get(row._id);
      if (!l.includes(code)) l.push(code);
    };
    const summary = { missingName: 0, duplicateIds: 0, duplicateRows: 0, emptyIds: 0, noNameColumn: !project.mapping.name };
    const nameCol = project.mapping.name;
    const idCount = new Map();
    ids.forEach((id) => { const k = id.toUpperCase(); idCount.set(k, (idCount.get(k) || 0) + 1); });
    const rowKeys = new Map();
    rows.forEach((row, i) => {
      if (nameCol && !String(row.values[nameCol] || '').trim()) { addIssue(row, 'missing_name'); summary.missingName++; }
      if (!ids[i]) { addIssue(row, 'empty_id'); summary.emptyIds++; }
      else if (idCount.get(ids[i].toUpperCase()) > 1) { addIssue(row, 'duplicate_id'); summary.duplicateIds++; }
      const key = project.data.columns.map((c) => row.values[c] || '').join('\u0001');
      if (rowKeys.has(key)) { addIssue(row, 'duplicate_row'); summary.duplicateRows++; addIssue(rows[rowKeys.get(key)], 'duplicate_row'); }
      else rowKeys.set(key, i);
    });
    summary.blocking = summary.noNameColumn || summary.missingName > 0 || summary.duplicateIds > 0 || summary.emptyIds > 0;
    return { rowIssues, summary, ids };
  }

  CG.data = {
    FIELDS, detectMapping, readWorkbook, sheetToTable, computeIds, formatId,
    variableList, buildVars, sampleVars, replaceVars, usedVars, validate,
  };
})();
