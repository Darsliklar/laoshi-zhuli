/* template.js — page sizes, fonts, element model, built-in templates and the certificate renderer.
   One renderer is used everywhere (editor, preview, PNG, PDF), so what you see is what you get. */
(function () {
  'use strict';
  const CG = (window.CG = window.CG || {});
  const U = CG.util;

  /* ---------- Fonts ---------- */
  const FONTS = [
    { name: 'Noto Sans', label: 'Noto Sans' },
    { name: 'Noto Serif', label: 'Noto Serif' },
    { name: 'Noto Sans SC', label: 'Noto Sans CJK (中文)' },
    { name: 'Montserrat', label: 'Montserrat' },
    { name: 'Playfair Display', label: 'Playfair Display' },
    { name: 'Lora', label: 'Lora' },
    { name: 'Great Vibes', label: 'Great Vibes (script)' },
    { name: 'Marck Script', label: 'Marck Script (script, кириллица)' },
    { name: 'Arial', label: 'Arial', system: true },
    { name: 'Times New Roman', label: 'Times New Roman', system: true },
    { name: 'Georgia', label: 'Georgia', system: true },
  ];
  const FALLBACK = '"Noto Sans", "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif';

  function fontCss(el, size) {
    return (el.italic ? 'italic ' : '') + (el.bold ? '700 ' : '400 ') + size + 'px "' + (el.fontFamily || 'Noto Sans') + '", ' + FALLBACK;
  }

  // Load font files for exactly the characters we are about to draw (unicode-range subsets).
  const requested = new Map(); // spec -> Set(chars)
  async function ensureFonts(items) {
    if (!document.fonts || !document.fonts.load) return 0;
    const jobs = [];
    items.forEach(({ el, text }) => {
      const specs = [fontCss({ ...el, fontFamily: el.fontFamily }, 40).split(',')[0]];
      if (U.hasCJK(text)) specs.push((el.bold ? '700 ' : '400 ') + '40px "Noto Sans SC"');
      specs.push((el.bold ? '700 ' : '400 ') + '40px "Noto Sans"');
      specs.forEach((spec) => {
        let set = requested.get(spec);
        if (!set) { set = new Set(); requested.set(spec, set); }
        let fresh = '';
        for (const ch of text) if (!set.has(ch)) { set.add(ch); fresh += ch; }
        if (fresh || set.size === 0) jobs.push(document.fonts.load(spec, fresh || 'A').catch(() => null));
      });
    });
    if (jobs.length) await Promise.all(jobs);
    return jobs.length;
  }

  /* ---------- Page ---------- */
  const PAGE_PRESETS = {
    A4: { w: 210, h: 297 },
    A5: { w: 148, h: 210 },
    Letter: { w: 215.9, h: 279.4 },
  };
  function pageSizeMm(page) {
    if (page.preset === 'custom') return { w: +page.wmm || 297, h: +page.hmm || 210 };
    const p = PAGE_PRESETS[page.preset] || PAGE_PRESETS.A4;
    return page.orientation === 'portrait' ? { w: p.w, h: p.h } : { w: p.h, h: p.w };
  }
  function pageSizePx(page) {
    const mm = pageSizeMm(page);
    return { w: U.mmToPx(mm.w), h: U.mmToPx(mm.h) };
  }

  /* ---------- Elements ---------- */
  const TEXT_DEFAULTS = {
    type: 'text', rotation: 0, opacity: 1, locked: false, text: 'Text', fontFamily: 'Noto Sans', fontSize: 24,
    bold: false, italic: false, underline: false, uppercase: false, align: 'center', valign: 'middle', color: '#1f2937',
    letterSpacing: 0, lineHeight: 1.25, autoFit: true, wrap: true,
  };

  function newElement(type, page, extra) {
    const P = pageSizePx(page);
    const base = { id: U.uid(), rotation: 0, opacity: 1, locked: false };
    let el;
    switch (type) {
      case 'text':
        el = { ...TEXT_DEFAULTS, w: P.w * 0.5, h: 50, text: 'Text' };
        break;
      case 'image':
        el = { type: 'image', role: 'image', src: null, fit: 'contain', w: 160, h: 120 };
        break;
      case 'qr':
        el = { type: 'qr', color: '#111111', bg: '#ffffff', margin: 1, w: 110, h: 110 };
        break;
      case 'rect':
        el = { type: 'rect', fill: 'transparent', stroke: '#b8912f', strokeWidth: 3, radius: 0, w: 300, h: 160 };
        break;
      case 'line':
        el = { type: 'line', stroke: '#b8912f', strokeWidth: 2, w: 300, h: 12 };
        break;
      default:
        throw new Error('unknown element');
    }
    el = { ...base, ...el, ...(extra || {}) };
    if (el.x === undefined) el.x = (P.w - el.w) / 2;
    if (el.y === undefined) el.y = (P.h - el.h) / 2;
    return el;
  }

  function newTemplate(page) {
    return { page: page || { preset: 'A4', orientation: 'landscape' }, bgColor: '#ffffff', background: null, elements: [], templateId: 'blank' };
  }

  /* ---------- Built-in templates ---------- */
  const LABELS = {
    uz: { certificate: 'SERTIFIKAT', completion: 'KURSNI TUGATGANLIGI HAQIDA', presented: 'Ushbu sertifikat', forCompleting: 'quyidagi kursni muvaffaqiyatli tamomlagani uchun berildi',
      level: 'Daraja', date: 'Sana', director: 'Direktor', no: 'Sertifikat №', achievement: 'Yutuq sertifikati', participation: 'ISHTIROKCHI SERTIFIKATI',
      participated: 'konferensiyada faol ishtirok etgani uchun', training: 'O‘QUV SERTIFIKATI', hours: 'soat', appreciation: 'MINNATDORCHILIK',
      recognition: 'qo‘shgan hissasi va sidqidildan mehnati uchun minnatdorchilik bildiriladi', teacher: 'O‘qituvchi', score: 'Ball', hsk: 'HSK DARAJASI SERTIFIKATI' },
    'uz-cyrl': { certificate: 'СЕРТИФИКАТ', completion: 'КУРСНИ ТУГАТГАНЛИГИ ҲАҚИДА', presented: 'Ушбу сертификат', forCompleting: 'қуйидаги курсни муваффақиятли тамомлагани учун берилди',
      level: 'Даража', date: 'Сана', director: 'Директор', no: 'Сертификат №', achievement: 'Ютуқ сертификати', participation: 'ИШТИРОКЧИ СЕРТИФИКАТИ',
      participated: 'конференцияда фаол иштирок этгани учун', training: 'ЎҚУВ СЕРТИФИКАТИ', hours: 'соат', appreciation: 'МИННАТДОРЧИЛИК',
      recognition: 'қўшган ҳиссаси ва сидқидилдан меҳнати учун миннатдорчилик билдирилади', teacher: 'Ўқитувчи', score: 'Балл', hsk: 'HSK ДАРАЖАСИ СЕРТИФИКАТИ' },
    ru: { certificate: 'СЕРТИФИКАТ', completion: 'ОБ ОКОНЧАНИИ КУРСА', presented: 'Настоящий сертификат вручается', forCompleting: 'за успешное окончание курса',
      level: 'Уровень', date: 'Дата', director: 'Директор', no: 'Сертификат №', achievement: 'Сертификат достижения', participation: 'СЕРТИФИКАТ УЧАСТНИКА',
      participated: 'за активное участие в конференции', training: 'СЕРТИФИКАТ ОБ ОБУЧЕНИИ', hours: 'часов', appreciation: 'БЛАГОДАРНОСТЬ',
      recognition: 'в знак признательности за вклад и добросовестный труд', teacher: 'Преподаватель', score: 'Балл', hsk: 'СЕРТИФИКАТ УРОВНЯ HSK' },
    en: { certificate: 'CERTIFICATE', completion: 'OF COMPLETION', presented: 'This certificate is proudly presented to', forCompleting: 'for successfully completing',
      level: 'Level', date: 'Date', director: 'Director', no: 'Certificate No', achievement: 'Certificate of Achievement', participation: 'CERTIFICATE OF PARTICIPATION',
      participated: 'for active participation in the conference', training: 'TRAINING CERTIFICATE', hours: 'hours', appreciation: 'CERTIFICATE OF APPRECIATION',
      recognition: 'in recognition of outstanding contribution and dedication', teacher: 'Teacher', score: 'Score', hsk: 'HSK LEVEL CERTIFICATE' },
    zh: { certificate: '证书', completion: '结业证书', presented: '兹证明', forCompleting: '已顺利完成以下课程的学习，特发此证',
      level: '等级', date: '日期', director: '院长', no: '证书编号', achievement: '荣誉证书', participation: '参会证书',
      participated: '积极参加本次会议，特发此证', training: '培训证书', hours: '学时', appreciation: '感谢状',
      recognition: '衷心感谢您的辛勤付出与卓越贡献', teacher: '教师', score: '成绩', hsk: 'HSK 等级证书' },
  };

  /* Certificate languages (independent of the interface language). "a+b" = bilingual. */
  const CERT_LANGS = [
    ['uz', 'O‘zbekcha (lotin)'], ['uz-cyrl', 'Ўзбекча (кирилл)'], ['ru', 'Русский'], ['en', 'English'], ['zh', '中文'],
    ['uz+en', 'O‘zbekcha + English'], ['uz+ru', 'O‘zbekcha + Русский'], ['uz+zh', 'O‘zbekcha + 中文'],
    ['zh+en', '中文 + English'], ['ru+en', 'Русский + English'], ['zh+uz', '中文 + O‘zbekcha'],
  ];
  const TITLE_KEYS = ['certificate', 'completion', 'achievement', 'participation', 'training', 'appreciation', 'hsk'];
  const SENTENCE_KEYS = ['presented', 'forCompleting', 'participated', 'recognition'];
  function labelsFor(code) {
    code = code || 'uz';
    const [a, b] = String(code).split('+');
    const A = LABELS[a] || LABELS.uz;
    if (!b || !LABELS[b]) return A;
    const B = LABELS[b];
    const out = {};
    Object.keys(A).forEach((k) => {
      if (A[k] === B[k]) out[k] = A[k];
      else if (TITLE_KEYS.includes(k)) out[k] = A[k] + ' · ' + B[k];
      else if (SENTENCE_KEYS.includes(k)) out[k] = A[k] + '\n' + B[k];
      else out[k] = A[k] + ' / ' + B[k];
    });
    return out;
  }
  function certLang() { return (CG.app && CG.app.settings && CG.app.settings.certLang) || 'uz'; }

  // helpers for template building (A4 landscape coordinates unless noted)
  const T = (o) => ({ ...TEXT_DEFAULTS, id: U.uid(), ...o });
  const R = (o) => ({ type: 'rect', id: U.uid(), rotation: 0, opacity: 1, locked: true, fill: 'transparent', stroke: '#000', strokeWidth: 2, radius: 0, ...o });
  const L = (o) => ({ type: 'line', id: U.uid(), rotation: 0, opacity: 1, locked: false, stroke: '#000', strokeWidth: 2, h: 10, ...o });
  const Q = (o) => ({ type: 'qr', id: U.uid(), rotation: 0, opacity: 1, locked: false, color: '#111111', bg: '#ffffff', margin: 1, ...o });
  const IMG = (o) => ({ type: 'image', id: U.uid(), rotation: 0, opacity: 1, locked: false, src: null, fit: 'contain', ...o });

  const W = 1122.52, H = 793.7; // A4 landscape px @96dpi
  const TEMPLATES = [
    {
      id: 'classic', name: 'Classic', build(l) {
        return { bgColor: '#fbf7ee', elements: [
          R({ x: 22, y: 22, w: W - 44, h: H - 44, stroke: '#b8912f', strokeWidth: 10 }),
          R({ x: 46, y: 46, w: W - 92, h: H - 92, stroke: '#b8912f', strokeWidth: 2 }),
          IMG({ role: 'logo', x: W / 2 - 45, y: 70, w: 90, h: 70 }),
          T({ x: 161, y: 145, w: 800, h: 80, text: l.certificate, fontFamily: 'Playfair Display', fontSize: 66, bold: true, color: '#1f3a5f', letterSpacing: 6 }),
          T({ x: 261, y: 222, w: 600, h: 34, text: l.completion, fontFamily: 'Noto Serif', fontSize: 20, color: '#b8912f', letterSpacing: 5 }),
          T({ x: 211, y: 280, w: 700, h: 34, text: l.presented, fontFamily: 'Noto Serif', fontSize: 20, italic: true, color: '#4b5563' }),
          T({ x: 161, y: 318, w: 800, h: 96, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 76, color: '#1f3a5f' }),
          L({ x: 311, y: 412, w: 500, stroke: '#b8912f', strokeWidth: 1.5 }),
          T({ x: 211, y: 432, w: 700, h: 30, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 19, color: '#4b5563' }),
          T({ x: 211, y: 466, w: 700, h: 44, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 30, bold: true, color: '#1f2937' }),
          T({ x: 311, y: 512, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Noto Serif', fontSize: 19, color: '#4b5563' }),
          T({ x: 140, y: 600, w: 240, h: 30, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#1f2937' }),
          L({ x: 140, y: 628, w: 240, stroke: '#1f2937', strokeWidth: 1 }),
          T({ x: 140, y: 640, w: 240, h: 26, text: l.date, fontFamily: 'Noto Serif', fontSize: 15, color: '#6b7280' }),
          IMG({ role: 'signature', x: 610, y: 575, w: 200, h: 55 }),
          L({ x: 590, y: 628, w: 240, stroke: '#1f2937', strokeWidth: 1 }),
          T({ x: 590, y: 640, w: 240, h: 26, text: l.director, fontFamily: 'Noto Serif', fontSize: 15, color: '#6b7280' }),
          Q({ x: 900, y: 570, w: 110, h: 110 }),
          T({ x: 860, y: 684, w: 190, h: 22, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 13, color: '#374151' }),
        ] };
      },
    },
    {
      id: 'academic', name: 'Academic', build(l) {
        return { bgColor: '#ffffff', elements: [
          R({ x: 0, y: 0, w: W, h: 120, fill: '#1e3a8a', stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 0, y: H - 36, w: W, h: 36, fill: '#1e3a8a', stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 0, y: 120, w: W, h: 6, fill: '#d4a017', stroke: 'transparent', strokeWidth: 0 }),
          IMG({ role: 'logo', x: 50, y: 22, w: 90, h: 76 }),
          T({ x: 160, y: 30, w: 800, h: 60, text: '{{organization}}', fontFamily: 'Noto Serif', fontSize: 30, bold: true, color: '#ffffff' }),
          T({ x: 161, y: 170, w: 800, h: 70, text: l.achievement, fontFamily: 'Noto Serif', fontSize: 50, bold: true, color: '#1e3a8a' }),
          T({ x: 211, y: 262, w: 700, h: 32, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, italic: true, color: '#475569' }),
          T({ x: 161, y: 300, w: 800, h: 80, text: '{{name}}', fontFamily: 'Playfair Display', fontSize: 58, bold: true, color: '#0f172a' }),
          L({ x: 336, y: 384, w: 450, stroke: '#d4a017', strokeWidth: 2 }),
          T({ x: 211, y: 404, w: 700, h: 30, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 19, color: '#475569' }),
          T({ x: 161, y: 438, w: 800, h: 44, text: '{{course}} — {{level}}', fontFamily: 'Noto Serif', fontSize: 28, bold: true, color: '#1e3a8a' }),
          T({ x: 80, y: 590, w: 260, h: 28, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#0f172a' }),
          L({ x: 80, y: 616, w: 260, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 80, y: 626, w: 260, h: 24, text: l.date, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b' }),
          IMG({ role: 'stamp', x: 440, y: 540, w: 130, h: 130 }),
          L({ x: 620, y: 616, w: 260, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 620, y: 626, w: 260, h: 24, text: l.director, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b' }),
          Q({ x: 950, y: 560, w: 110, h: 110 }),
          T({ x: 300, y: H - 32, w: 522, h: 28, text: l.no + ': {{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 14, color: '#ffffff' }),
        ] };
      },
    },
    {
      id: 'modern', name: 'Modern', build(l) {
        return { bgColor: '#ffffff', elements: [
          R({ x: 0, y: 0, w: 70, h: H, fill: '#0d9488', stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 70, y: 0, w: 14, h: H, fill: '#99f6e4', stroke: 'transparent', strokeWidth: 0 }),
          IMG({ role: 'logo', x: 940, y: 50, w: 120, h: 80 }),
          T({ x: 140, y: 80, w: 700, h: 80, text: l.certificate, fontFamily: 'Montserrat', fontSize: 64, bold: true, color: '#0f172a', align: 'left', letterSpacing: 4 }),
          T({ x: 140, y: 160, w: 700, h: 34, text: l.completion, fontFamily: 'Montserrat', fontSize: 20, color: '#0d9488', align: 'left', letterSpacing: 6 }),
          T({ x: 140, y: 250, w: 700, h: 30, text: l.presented, fontFamily: 'Montserrat', fontSize: 18, color: '#64748b', align: 'left' }),
          T({ x: 140, y: 288, w: 860, h: 80, text: '{{name}}', fontFamily: 'Montserrat', fontSize: 56, bold: true, color: '#0f172a', align: 'left' }),
          R({ x: 142, y: 378, w: 120, h: 6, fill: '#0d9488', stroke: 'transparent', strokeWidth: 0, locked: false }),
          T({ x: 140, y: 404, w: 800, h: 30, text: l.forCompleting, fontFamily: 'Montserrat', fontSize: 18, color: '#64748b', align: 'left' }),
          T({ x: 140, y: 438, w: 800, h: 42, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 28, bold: true, color: '#0f172a', align: 'left' }),
          T({ x: 140, y: 484, w: 600, h: 30, text: l.level + ': {{level}}', fontFamily: 'Montserrat', fontSize: 18, color: '#334155', align: 'left' }),
          T({ x: 140, y: 620, w: 250, h: 26, text: l.date, fontFamily: 'Montserrat', fontSize: 13, color: '#94a3b8', align: 'left', letterSpacing: 2, uppercase: true }),
          T({ x: 140, y: 644, w: 250, h: 30, text: '{{date}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#0f172a', align: 'left' }),
          T({ x: 420, y: 620, w: 300, h: 26, text: l.no, fontFamily: 'Montserrat', fontSize: 13, color: '#94a3b8', align: 'left', letterSpacing: 2, uppercase: true }),
          T({ x: 420, y: 644, w: 300, h: 30, text: '{{certificate_id}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#0f172a', align: 'left' }),
          Q({ x: 930, y: 570, w: 120, h: 120, color: '#0f172a' }),
        ] };
      },
    },
    {
      id: 'chinese', name: 'Chinese Language', build(l) {
        return { bgColor: '#fffaf0', elements: [
          R({ x: 20, y: 20, w: W - 40, h: H - 40, stroke: '#b91c1c', strokeWidth: 12 }),
          R({ x: 42, y: 42, w: W - 84, h: H - 84, stroke: '#d4a017', strokeWidth: 3 }),
          IMG({ role: 'logo', x: 80, y: 70, w: 100, h: 80 }),
          T({ x: 261, y: 80, w: 600, h: 80, text: '结业证书', fontFamily: 'Noto Sans SC', fontSize: 62, bold: true, color: '#b91c1c', letterSpacing: 18 }),
          T({ x: 211, y: 165, w: 700, h: 36, text: /[A-Za-z]/.test(l.certificate) && !/CERTIFICATE/.test(l.certificate) ? 'CERTIFICATE · ' + l.certificate : l.certificate, fontFamily: 'Noto Serif', fontSize: 20, color: '#92400e', letterSpacing: 4 }),
          T({ x: 211, y: 240, w: 700, h: 32, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, italic: true, color: '#57534e' }),
          T({ x: 161, y: 278, w: 800, h: 86, text: '{{name}}', fontFamily: 'Playfair Display', fontSize: 60, bold: true, color: '#7f1d1d' }),
          L({ x: 336, y: 366, w: 450, stroke: '#d4a017', strokeWidth: 2 }),
          T({ x: 211, y: 388, w: 700, h: 30, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 19, color: '#57534e' }),
          T({ x: 211, y: 422, w: 700, h: 44, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 30, bold: true, color: '#1c1917' }),
          T({ x: 311, y: 472, w: 500, h: 40, text: '{{level}}', fontFamily: 'Noto Sans', fontSize: 26, bold: true, color: '#b91c1c' }),
          T({ x: 120, y: 600, w: 260, h: 28, text: '{{date}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#1c1917' }),
          L({ x: 120, y: 626, w: 260, stroke: '#a8a29e', strokeWidth: 1 }),
          T({ x: 120, y: 636, w: 260, h: 26, text: l.date.includes('日期') ? l.date : '日期 · ' + l.date, fontFamily: 'Noto Sans SC', fontSize: 14, color: '#78716c' }),
          IMG({ role: 'stamp', x: 480, y: 545, w: 130, h: 130 }),
          L({ x: 640, y: 626, w: 220, stroke: '#a8a29e', strokeWidth: 1 }),
          T({ x: 640, y: 636, w: 220, h: 26, text: '老师 · {{teacher}}', fontFamily: 'Noto Sans SC', fontSize: 14, color: '#78716c' }),
          Q({ x: 920, y: 560, w: 110, h: 110, color: '#7f1d1d' }),
          T({ x: 880, y: 674, w: 190, h: 22, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 13, color: '#57534e' }),
        ] };
      },
    },
    {
      id: 'conference', name: 'Conference', build(l) {
        return { bgColor: '#0f172a', elements: [
          R({ x: 36, y: 36, w: W - 72, h: H - 72, stroke: '#f59e0b', strokeWidth: 2, radius: 18 }),
          IMG({ role: 'logo', x: W / 2 - 60, y: 70, w: 120, h: 80 }),
          T({ x: 161, y: 165, w: 800, h: 60, text: l.participation, fontFamily: 'Montserrat', fontSize: 40, bold: true, color: '#f8fafc', letterSpacing: 4 }),
          T({ x: 211, y: 230, w: 700, h: 34, text: '{{organization}}', fontFamily: 'Montserrat', fontSize: 20, color: '#f59e0b', letterSpacing: 2 }),
          T({ x: 111, y: 300, w: 900, h: 90, text: '{{name}}', fontFamily: 'Montserrat', fontSize: 60, bold: true, color: '#ffffff' }),
          L({ x: 461, y: 392, w: 200, stroke: '#f59e0b', strokeWidth: 3 }),
          T({ x: 161, y: 412, w: 800, h: 30, text: l.participated, fontFamily: 'Montserrat', fontSize: 18, color: '#cbd5e1' }),
          T({ x: 161, y: 446, w: 800, h: 44, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 28, bold: true, color: '#f8fafc' }),
          T({ x: 90, y: 620, w: 300, h: 28, text: '{{date}}', fontFamily: 'Montserrat', fontSize: 18, color: '#f8fafc', align: 'left' }),
          T({ x: 90, y: 650, w: 300, h: 24, text: '{{certificate_id}}', fontFamily: 'Montserrat', fontSize: 14, color: '#94a3b8', align: 'left' }),
          IMG({ role: 'signature', x: 470, y: 590, w: 180, h: 60 }),
          L({ x: 450, y: 650, w: 220, stroke: '#64748b', strokeWidth: 1 }),
          T({ x: 450, y: 658, w: 220, h: 24, text: l.director, fontFamily: 'Montserrat', fontSize: 14, color: '#94a3b8' }),
          Q({ x: 940, y: 580, w: 100, h: 100, color: '#0f172a', bg: '#ffffff' }),
        ] };
      },
    },
    {
      id: 'training', name: 'Training', build(l) {
        return { bgColor: '#f8fafc', elements: [
          R({ x: 0, y: 0, w: W, h: H, fill: 'transparent', stroke: '#16a34a', strokeWidth: 28 }),
          R({ x: 40, y: 40, w: W - 80, h: H - 80, fill: '#ffffff', stroke: 'transparent', strokeWidth: 0 }),
          IMG({ role: 'logo', x: 80, y: 70, w: 110, h: 80 }),
          T({ x: 260, y: 90, w: 600, h: 60, text: l.training, fontFamily: 'Montserrat', fontSize: 40, bold: true, color: '#14532d', letterSpacing: 3 }),
          T({ x: 211, y: 190, w: 700, h: 32, text: l.presented, fontFamily: 'Noto Sans', fontSize: 19, color: '#4b5563' }),
          T({ x: 161, y: 230, w: 800, h: 84, text: '{{name}}', fontFamily: 'Lora', fontSize: 58, bold: true, color: '#111827' }),
          L({ x: 361, y: 318, w: 400, stroke: '#16a34a', strokeWidth: 2 }),
          T({ x: 161, y: 340, w: 800, h: 30, text: l.forCompleting, fontFamily: 'Noto Sans', fontSize: 18, color: '#4b5563' }),
          T({ x: 161, y: 374, w: 800, h: 44, text: '{{course}}', fontFamily: 'Lora', fontSize: 30, bold: true, color: '#14532d' }),
          T({ x: 261, y: 424, w: 600, h: 30, text: '{{duration}} ' + l.hours + ' · ' + l.teacher + ': {{teacher}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#374151' }),
          T({ x: 100, y: 600, w: 260, h: 28, text: '{{date}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#111827' }),
          L({ x: 100, y: 626, w: 260, stroke: '#9ca3af', strokeWidth: 1 }),
          T({ x: 100, y: 636, w: 260, h: 24, text: l.date, fontFamily: 'Noto Sans', fontSize: 14, color: '#6b7280' }),
          IMG({ role: 'signature', x: 500, y: 570, w: 180, h: 60 }),
          L({ x: 470, y: 626, w: 240, stroke: '#9ca3af', strokeWidth: 1 }),
          T({ x: 470, y: 636, w: 240, h: 24, text: l.director, fontFamily: 'Noto Sans', fontSize: 14, color: '#6b7280' }),
          Q({ x: 900, y: 560, w: 110, h: 110, color: '#14532d' }),
          T({ x: 860, y: 674, w: 190, h: 22, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 13, color: '#374151' }),
        ] };
      },
    },
    {
      id: 'appreciation', name: 'Appreciation', build(l) {
        return { bgColor: '#faf5ff', elements: [
          R({ x: 30, y: 30, w: W - 60, h: H - 60, stroke: '#7c3aed', strokeWidth: 3, radius: 24 }),
          R({ x: 0, y: 0, w: 260, h: 260, fill: '#ede9fe', stroke: 'transparent', strokeWidth: 0, radius: 130, opacity: 0.8 }),
          R({ x: W - 200, y: H - 200, w: 260, h: 260, fill: '#ede9fe', stroke: 'transparent', strokeWidth: 0, radius: 130, opacity: 0.8 }),
          IMG({ role: 'logo', x: W / 2 - 50, y: 60, w: 100, h: 75 }),
          T({ x: 161, y: 150, w: 800, h: 64, text: l.appreciation, fontFamily: 'Playfair Display', fontSize: 44, bold: true, color: '#4c1d95', letterSpacing: 3 }),
          T({ x: 161, y: 250, w: 800, h: 96, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 78, color: '#5b21b6' }),
          L({ x: 336, y: 346, w: 450, stroke: '#a78bfa', strokeWidth: 2 }),
          T({ x: 211, y: 370, w: 700, h: 64, text: l.recognition, fontFamily: 'Noto Serif', fontSize: 20, italic: true, color: '#4b5563' }),
          T({ x: 211, y: 440, w: 700, h: 40, text: '{{organization}}', fontFamily: 'Noto Serif', fontSize: 24, bold: true, color: '#1f2937' }),
          T({ x: 120, y: 610, w: 260, h: 28, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#1f2937' }),
          L({ x: 120, y: 636, w: 260, stroke: '#a78bfa', strokeWidth: 1 }),
          T({ x: 120, y: 646, w: 260, h: 24, text: l.date, fontFamily: 'Noto Serif', fontSize: 14, color: '#6b7280' }),
          IMG({ role: 'signature', x: 470, y: 580, w: 180, h: 60 }),
          L({ x: 440, y: 636, w: 240, stroke: '#a78bfa', strokeWidth: 1 }),
          T({ x: 440, y: 646, w: 240, h: 24, text: l.director, fontFamily: 'Noto Serif', fontSize: 14, color: '#6b7280' }),
          Q({ x: 900, y: 560, w: 110, h: 110, color: '#4c1d95' }),
          T({ x: 860, y: 674, w: 190, h: 22, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 13, color: '#4b5563' }),
        ] };
      },
    },

    {
      id: 'royal', name: 'Royal', build(l) {
        const gold = '#c9a227', wine = '#7f1d1d';
        const D = (x, y, s, c) => R({ x, y, w: s, h: s, rotation: 45, fill: c || gold, stroke: 'transparent', strokeWidth: 0 });
        return { bgColor: '#fdf8f0', elements: [
          R({ x: 18, y: 18, w: W - 36, h: H - 36, stroke: wine, strokeWidth: 14 }),
          R({ x: 44, y: 44, w: W - 88, h: H - 88, stroke: gold, strokeWidth: 2 }),
          D(26, 26, 36), D(W - 62, 26, 36), D(26, H - 62, 36), D(W - 62, H - 62, 36),
          IMG({ role: 'logo', x: W / 2 - 45, y: 62, w: 90, h: 70 }),
          T({ x: 161, y: 140, w: 800, h: 80, text: l.certificate, fontFamily: 'Playfair Display', fontSize: 64, bold: true, color: wine, letterSpacing: 8 }),
          L({ x: 371, y: 228, w: 160, stroke: gold, strokeWidth: 1.5 }), D(551, 226, 16), L({ x: 591, y: 228, w: 160, stroke: gold, strokeWidth: 1.5 }),
          T({ x: 211, y: 248, w: 700, h: 30, text: l.completion, fontFamily: 'Noto Serif', fontSize: 18, color: '#9a7b1c', letterSpacing: 4 }),
          T({ x: 211, y: 292, w: 700, h: 34, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, italic: true, color: '#57534e' }),
          T({ x: 161, y: 330, w: 800, h: 96, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 74, color: wine }),
          L({ x: 311, y: 428, w: 500, stroke: gold, strokeWidth: 1.5 }),
          T({ x: 186, y: 444, w: 750, h: 34, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 18, color: '#57534e' }),
          T({ x: 186, y: 480, w: 750, h: 44, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 28, bold: true, color: '#1c1917' }),
          T({ x: 311, y: 526, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Noto Serif', fontSize: 18, color: wine }),
          T({ x: 110, y: 616, w: 250, h: 28, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#1c1917' }),
          L({ x: 110, y: 644, w: 250, stroke: '#78716c', strokeWidth: 1 }),
          T({ x: 110, y: 654, w: 250, h: 24, text: l.date, fontFamily: 'Noto Serif', fontSize: 14, color: '#78716c' }),
          IMG({ role: 'stamp', x: 420, y: 565, w: 120, h: 120 }),
          IMG({ role: 'signature', x: 610, y: 590, w: 200, h: 54 }),
          L({ x: 590, y: 644, w: 240, stroke: '#78716c', strokeWidth: 1 }),
          T({ x: 590, y: 654, w: 240, h: 24, text: l.director, fontFamily: 'Noto Serif', fontSize: 14, color: '#78716c' }),
          Q({ x: 925, y: 575, w: 100, h: 100, color: wine }),
          T({ x: 885, y: 678, w: 180, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#57534e' }),
        ] };
      },
    },
    {
      id: 'confucius', name: 'Chinese red', build(l) {
        const red = '#b91c1c', gold = '#d4a017';
        const C = (x, y, s) => R({ x, y, w: s, h: s, radius: s / 2, fill: 'transparent', stroke: gold, strokeWidth: 3 });
        return { bgColor: red, elements: [
          R({ x: 36, y: 36, w: W - 72, h: H - 72, fill: '#fffbeb', stroke: gold, strokeWidth: 4, radius: 6 }),
          R({ x: 52, y: 52, w: W - 104, h: H - 104, stroke: '#f3d27a', strokeWidth: 1.5, radius: 4 }),
          C(64, 64, 46), C(78, 78, 18), C(W - 110, 64, 46), C(W - 96, 78, 18),
          C(64, H - 110, 46), C(78, H - 96, 18), C(W - 110, H - 110, 46), C(W - 96, H - 96, 18),
          IMG({ role: 'logo', x: 130, y: 80, w: 100, h: 80 }),
          R({ x: 900, y: 80, w: 104, h: 104, radius: 14, fill: red, stroke: gold, strokeWidth: 3 }),
          T({ x: 906, y: 104, w: 92, h: 56, text: '{{level}}', fontFamily: 'Noto Sans', fontSize: 26, bold: true, color: '#ffffff' }),
          T({ x: 261, y: 96, w: 600, h: 80, text: l.certificate, fontFamily: 'Noto Serif', fontSize: 60, bold: true, color: red, letterSpacing: 10 }),
          T({ x: 261, y: 178, w: 600, h: 32, text: '{{organization}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#92400e' }),
          L({ x: 381, y: 222, w: 360, stroke: gold, strokeWidth: 2 }),
          T({ x: 211, y: 252, w: 700, h: 34, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, color: '#57534e' }),
          T({ x: 161, y: 292, w: 800, h: 84, text: '{{name}}', fontFamily: 'Noto Serif', fontSize: 56, bold: true, color: '#991b1b' }),
          L({ x: 336, y: 380, w: 450, stroke: gold, strokeWidth: 2 }),
          T({ x: 186, y: 398, w: 750, h: 34, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 18, color: '#57534e' }),
          T({ x: 186, y: 436, w: 750, h: 46, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 30, bold: true, color: '#1c1917' }),
          T({ x: 130, y: 600, w: 250, h: 28, text: '{{date}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#1c1917' }),
          L({ x: 130, y: 628, w: 250, stroke: '#a8a29e', strokeWidth: 1 }),
          T({ x: 130, y: 638, w: 250, h: 24, text: l.date, fontFamily: 'Noto Sans', fontSize: 14, color: '#78716c' }),
          IMG({ role: 'stamp', x: 470, y: 548, w: 130, h: 130 }),
          T({ x: 640, y: 600, w: 230, h: 28, text: '{{teacher}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#1c1917' }),
          L({ x: 640, y: 628, w: 230, stroke: '#a8a29e', strokeWidth: 1 }),
          T({ x: 640, y: 638, w: 230, h: 24, text: l.teacher, fontFamily: 'Noto Sans', fontSize: 14, color: '#78716c' }),
          Q({ x: 920, y: 560, w: 100, h: 100, color: '#7f1d1d' }),
          T({ x: 880, y: 664, w: 180, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#57534e' }),
        ] };
      },
    },
    {
      id: 'uzbek', name: 'Uzbek ornament', build(l) {
        const lapis = '#1e3a8a', tq = '#0891b2', sun = '#f59e0b';
        const Star = (cx, cy, s) => [
          R({ x: cx - s / 2, y: cy - s / 2, w: s, h: s, fill: tq, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: cx - s / 2, y: cy - s / 2, w: s, h: s, rotation: 45, fill: tq, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: cx - s * 0.3, y: cy - s * 0.3, w: s * 0.6, h: s * 0.6, radius: s * 0.3, fill: sun, stroke: '#ffffff', strokeWidth: 2 }),
        ];
        return { bgColor: lapis, elements: [
          R({ x: 30, y: 30, w: W - 60, h: H - 60, fill: '#ffffff', stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 48, y: 48, w: W - 96, h: H - 96, stroke: tq, strokeWidth: 3 }),
          R({ x: 56, y: 56, w: W - 112, h: H - 112, stroke: sun, strokeWidth: 1 }),
          ...Star(48, 48, 40), ...Star(W - 48, 48, 40), ...Star(48, H - 48, 40), ...Star(W - 48, H - 48, 40),
          ...Star(W / 2, 48, 30), ...Star(W / 2, H - 48, 30),
          IMG({ role: 'logo', x: 90, y: 86, w: 100, h: 80 }),
          IMG({ role: 'logo', x: W - 190, y: 86, w: 100, h: 80 }),
          T({ x: 211, y: 96, w: 700, h: 76, text: l.certificate, fontFamily: 'Lora', fontSize: 58, bold: true, color: lapis, letterSpacing: 6 }),
          T({ x: 211, y: 176, w: 700, h: 32, text: '{{organization}}', fontFamily: 'Lora', fontSize: 19, color: tq }),
          T({ x: 211, y: 246, w: 700, h: 34, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, italic: true, color: '#475569' }),
          T({ x: 161, y: 284, w: 800, h: 88, text: '{{name}}', fontFamily: 'Lora', fontSize: 56, bold: true, italic: true, color: '#0e7490' }),
          L({ x: 361, y: 378, w: 400, stroke: sun, strokeWidth: 2 }),
          T({ x: 186, y: 396, w: 750, h: 34, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 18, color: '#475569' }),
          T({ x: 186, y: 434, w: 750, h: 44, text: '{{course}}', fontFamily: 'Lora', fontSize: 28, bold: true, color: lapis }),
          T({ x: 311, y: 482, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#334155' }),
          T({ x: 110, y: 606, w: 250, h: 28, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 18, color: '#0f172a' }),
          L({ x: 110, y: 634, w: 250, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 110, y: 644, w: 250, h: 24, text: l.date, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b' }),
          IMG({ role: 'stamp', x: 450, y: 556, w: 120, h: 120 }),
          IMG({ role: 'signature', x: 620, y: 580, w: 190, h: 54 }),
          L({ x: 600, y: 634, w: 230, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 600, y: 644, w: 230, h: 24, text: l.director, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b' }),
          Q({ x: 905, y: 565, w: 100, h: 100, color: lapis }),
          T({ x: 865, y: 668, w: 180, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#475569' }),
        ] };
      },
    },
    {
      id: 'minimal', name: 'Minimal', build(l) {
        return { bgColor: '#ffffff', elements: [
          R({ x: 100, y: 96, w: 14, h: 14, fill: '#ef4444', stroke: 'transparent', strokeWidth: 0, locked: false }),
          T({ x: 128, y: 88, w: 600, h: 30, text: l.certificate, fontFamily: 'Montserrat', fontSize: 16, bold: true, color: '#111827', align: 'left', letterSpacing: 8, uppercase: true }),
          IMG({ role: 'logo', x: W - 220, y: 70, w: 120, h: 70 }),
          T({ x: 100, y: 200, w: 900, h: 30, text: l.presented, fontFamily: 'Montserrat', fontSize: 18, color: '#6b7280', align: 'left' }),
          T({ x: 96, y: 236, w: 930, h: 110, text: '{{name}}', fontFamily: 'Playfair Display', fontSize: 76, bold: true, color: '#111827', align: 'left' }),
          T({ x: 100, y: 370, w: 900, h: 30, text: l.forCompleting, fontFamily: 'Montserrat', fontSize: 18, color: '#6b7280', align: 'left' }),
          T({ x: 100, y: 404, w: 900, h: 44, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 30, bold: true, color: '#111827', align: 'left' }),
          L({ x: 100, y: 560, w: W - 200, stroke: '#111827', strokeWidth: 1 }),
          T({ x: 100, y: 586, w: 220, h: 22, text: l.date, fontFamily: 'Montserrat', fontSize: 12, color: '#9ca3af', align: 'left', letterSpacing: 2, uppercase: true }),
          T({ x: 100, y: 610, w: 220, h: 30, text: '{{date}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#111827', align: 'left' }),
          T({ x: 340, y: 586, w: 220, h: 22, text: l.level, fontFamily: 'Montserrat', fontSize: 12, color: '#9ca3af', align: 'left', letterSpacing: 2, uppercase: true }),
          T({ x: 340, y: 610, w: 220, h: 30, text: '{{level}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#111827', align: 'left' }),
          T({ x: 580, y: 586, w: 260, h: 22, text: l.no, fontFamily: 'Montserrat', fontSize: 12, color: '#9ca3af', align: 'left', letterSpacing: 2, uppercase: true }),
          T({ x: 580, y: 610, w: 260, h: 30, text: '{{certificate_id}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#111827', align: 'left' }),
          Q({ x: W - 200, y: 586, w: 100, h: 100, color: '#111827' }),
        ] };
      },
    },
    {
      id: 'hsk', name: 'HSK result', build(l) {
        const navy = '#0c4a6e', amber = '#fbbf24';
        return { bgColor: '#f0f9ff', elements: [
          R({ x: 0, y: 0, w: 360, h: H, fill: navy, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 360, y: 0, w: 10, h: H, fill: amber, stroke: 'transparent', strokeWidth: 0 }),
          IMG({ role: 'logo', x: 120, y: 50, w: 120, h: 90 }),
          T({ x: 40, y: 176, w: 280, h: 30, text: l.level, fontFamily: 'Montserrat', fontSize: 18, color: '#bae6fd', letterSpacing: 3, uppercase: true }),
          R({ x: 80, y: 214, w: 200, h: 200, radius: 100, fill: amber, stroke: '#ffffff', strokeWidth: 6 }),
          T({ x: 92, y: 274, w: 176, h: 80, text: '{{level}}', fontFamily: 'Montserrat', fontSize: 44, bold: true, color: navy }),
          T({ x: 40, y: 450, w: 280, h: 30, text: l.score, fontFamily: 'Montserrat', fontSize: 18, color: '#bae6fd', letterSpacing: 3, uppercase: true }),
          T({ x: 40, y: 484, w: 280, h: 70, text: '{{score}}', fontFamily: 'Montserrat', fontSize: 54, bold: true, color: '#ffffff' }),
          Q({ x: 130, y: 600, w: 100, h: 100, color: navy }),
          T({ x: 60, y: 706, w: 240, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#bae6fd' }),
          T({ x: 420, y: 80, w: 650, h: 60, text: l.hsk, fontFamily: 'Montserrat', fontSize: 36, bold: true, color: navy, align: 'left', letterSpacing: 2 }),
          T({ x: 420, y: 142, w: 650, h: 32, text: '{{organization}}', fontFamily: 'Montserrat', fontSize: 18, color: '#0369a1', align: 'left' }),
          T({ x: 420, y: 236, w: 650, h: 32, text: l.presented, fontFamily: 'Noto Sans', fontSize: 18, color: '#475569', align: 'left' }),
          T({ x: 420, y: 272, w: 650, h: 84, text: '{{name}}', fontFamily: 'Montserrat', fontSize: 50, bold: true, color: '#0f172a', align: 'left' }),
          R({ x: 422, y: 362, w: 110, h: 6, fill: amber, stroke: 'transparent', strokeWidth: 0, locked: false }),
          T({ x: 420, y: 388, w: 650, h: 34, text: l.forCompleting, fontFamily: 'Noto Sans', fontSize: 18, color: '#475569', align: 'left' }),
          T({ x: 420, y: 426, w: 650, h: 44, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 28, bold: true, color: navy, align: 'left' }),
          T({ x: 420, y: 610, w: 230, h: 28, text: '{{date}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#0f172a', align: 'left' }),
          L({ x: 420, y: 640, w: 230, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 420, y: 648, w: 230, h: 24, text: l.date, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b', align: 'left' }),
          T({ x: 690, y: 610, w: 230, h: 28, text: '{{teacher}}', fontFamily: 'Noto Sans', fontSize: 18, color: '#0f172a', align: 'left' }),
          L({ x: 690, y: 640, w: 230, stroke: '#94a3b8', strokeWidth: 1 }),
          T({ x: 690, y: 648, w: 230, h: 24, text: l.teacher, fontFamily: 'Noto Sans', fontSize: 14, color: '#64748b', align: 'left' }),
          IMG({ role: 'stamp', x: 950, y: 570, w: 120, h: 120 }),
        ] };
      },
    },
    {
      id: 'kids', name: 'Kids', build(l) {
        const B = (x, y, s, c, o) => R({ x, y, w: s, h: s, radius: s / 2, fill: c, stroke: 'transparent', strokeWidth: 0, opacity: o || 0.9 });
        return { bgColor: '#fffbeb', elements: [
          B(-70, -70, 220, '#f472b6'), B(W - 170, -50, 230, '#60a5fa'), B(-50, H - 170, 220, '#34d399'), B(W - 190, H - 190, 250, '#fbbf24'),
          B(180, 40, 26, '#a78bfa'), B(W - 260, 150, 20, '#f472b6'), B(150, H - 120, 22, '#60a5fa'), B(W - 330, H - 70, 28, '#34d399'), B(W / 2 + 300, 60, 16, '#fb923c'),
          R({ x: 60, y: 60, w: W - 120, h: H - 120, fill: '#ffffff', stroke: '#f59e0b', strokeWidth: 5, radius: 36, opacity: 0.96 }),
          IMG({ role: 'logo', x: W / 2 - 50, y: 84, w: 100, h: 70 }),
          T({ x: 161, y: 160, w: 800, h: 76, text: l.certificate, fontFamily: 'Montserrat', fontSize: 58, bold: true, color: '#7c3aed', letterSpacing: 4 }),
          T({ x: 211, y: 250, w: 700, h: 32, text: l.presented, fontFamily: 'Montserrat', fontSize: 19, color: '#6b7280' }),
          T({ x: 161, y: 288, w: 800, h: 84, text: '{{name}}', fontFamily: 'Montserrat', fontSize: 52, bold: true, color: '#ea580c' }),
          T({ x: 186, y: 384, w: 750, h: 34, text: l.forCompleting, fontFamily: 'Montserrat', fontSize: 18, color: '#6b7280' }),
          T({ x: 186, y: 422, w: 750, h: 44, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 28, bold: true, color: '#0e7490' }),
          T({ x: 311, y: 470, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Montserrat', fontSize: 18, color: '#7c3aed' }),
          T({ x: 140, y: 592, w: 240, h: 28, text: '{{date}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#1f2937' }),
          T({ x: 140, y: 622, w: 240, h: 24, text: l.date, fontFamily: 'Montserrat', fontSize: 14, color: '#9ca3af' }),
          T({ x: 440, y: 592, w: 240, h: 28, text: '{{teacher}}', fontFamily: 'Montserrat', fontSize: 18, bold: true, color: '#1f2937' }),
          T({ x: 440, y: 622, w: 240, h: 24, text: l.teacher, fontFamily: 'Montserrat', fontSize: 14, color: '#9ca3af' }),
          Q({ x: 830, y: 560, w: 100, h: 100, color: '#7c3aed' }),
          T({ x: 790, y: 664, w: 180, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#6b7280' }),
        ] };
      },
    },
    {
      id: 'vertical', name: 'Portrait diploma', portrait: true, build(l) {
        const PW = 793.7, PH = 1122.52, green = '#14532d', gold = '#c9a227';
        return { bgColor: '#fffdf7', elements: [
          R({ x: 20, y: 20, w: PW - 40, h: PH - 40, stroke: green, strokeWidth: 10 }),
          R({ x: 42, y: 42, w: PW - 84, h: PH - 84, stroke: gold, strokeWidth: 2 }),
          R({ x: 30, y: 30, w: 26, h: 26, rotation: 45, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: PW - 56, y: 30, w: 26, h: 26, rotation: 45, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: 30, y: PH - 56, w: 26, h: 26, rotation: 45, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
          R({ x: PW - 56, y: PH - 56, w: 26, h: 26, rotation: 45, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
          IMG({ role: 'logo', x: PW / 2 - 55, y: 80, w: 110, h: 90 }),
          T({ x: 97, y: 186, w: 600, h: 34, text: '{{organization}}', fontFamily: 'Noto Serif', fontSize: 19, bold: true, color: green }),
          T({ x: 72, y: 250, w: 650, h: 84, text: l.certificate, fontFamily: 'Playfair Display', fontSize: 64, bold: true, color: green, letterSpacing: 6 }),
          T({ x: 97, y: 336, w: 600, h: 30, text: l.completion, fontFamily: 'Noto Serif', fontSize: 17, color: '#9a7b1c', letterSpacing: 3 }),
          T({ x: 97, y: 420, w: 600, h: 34, text: l.presented, fontFamily: 'Noto Serif', fontSize: 19, italic: true, color: '#57534e' }),
          T({ x: 72, y: 460, w: 650, h: 92, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 66, color: green }),
          L({ x: 172, y: 556, w: 450, stroke: gold, strokeWidth: 1.5 }),
          T({ x: 97, y: 576, w: 600, h: 54, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 18, color: '#57534e' }),
          T({ x: 72, y: 632, w: 650, h: 46, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 28, bold: true, color: '#1c1917' }),
          T({ x: 147, y: 682, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Noto Serif', fontSize: 18, color: green }),
          IMG({ role: 'stamp', x: PW / 2 - 65, y: 760, w: 130, h: 130 }),
          T({ x: 90, y: 870, w: 220, h: 28, text: '{{date}}', fontFamily: 'Noto Serif', fontSize: 17, color: '#1c1917' }),
          L({ x: 90, y: 898, w: 220, stroke: '#78716c', strokeWidth: 1 }),
          T({ x: 90, y: 906, w: 220, h: 24, text: l.date, fontFamily: 'Noto Serif', fontSize: 14, color: '#78716c' }),
          IMG({ role: 'signature', x: PW - 300, y: 846, w: 200, h: 50 }),
          L({ x: PW - 310, y: 898, w: 220, stroke: '#78716c', strokeWidth: 1 }),
          T({ x: PW - 310, y: 906, w: 220, h: 24, text: l.director, fontFamily: 'Noto Serif', fontSize: 14, color: '#78716c' }),
          Q({ x: PW / 2 - 50, y: 948, w: 100, h: 100, color: green }),
          T({ x: PW / 2 - 100, y: 1050, w: 200, h: 20, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 12, color: '#57534e' }),
        ] };
      },
    },
    {
      id: 'goldblack', name: 'Black & gold', build(l) {
        const gold = '#d4af37';
        const corner = (x, y, dx, dy) => [
          R({ x: dx > 0 ? x : x - 80, y, w: 80, h: 3, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
          R({ x, y: dy > 0 ? y : y - 80, w: 3, h: 80, fill: gold, stroke: 'transparent', strokeWidth: 0 }),
        ];
        return { bgColor: '#111111', elements: [
          R({ x: 30, y: 30, w: W - 60, h: H - 60, stroke: gold, strokeWidth: 2 }),
          ...corner(46, 46, 1, 1), ...corner(W - 49, 46, -1, 1), ...corner(46, H - 49, 1, -1), ...corner(W - 49, H - 49, -1, -1),
          IMG({ role: 'logo', x: W / 2 - 45, y: 64, w: 90, h: 70 }),
          T({ x: 161, y: 146, w: 800, h: 76, text: l.certificate, fontFamily: 'Playfair Display', fontSize: 60, bold: true, color: gold, letterSpacing: 10 }),
          T({ x: 211, y: 226, w: 700, h: 30, text: l.completion, fontFamily: 'Montserrat', fontSize: 16, color: '#e5e7eb', letterSpacing: 6 }),
          T({ x: 211, y: 284, w: 700, h: 32, text: l.presented, fontFamily: 'Noto Serif', fontSize: 18, italic: true, color: '#a3a3a3' }),
          T({ x: 161, y: 320, w: 800, h: 100, text: '{{name}}', fontFamily: 'Great Vibes', fontSize: 80, color: '#ffffff' }),
          L({ x: 361, y: 424, w: 400, stroke: gold, strokeWidth: 1.5 }),
          T({ x: 186, y: 442, w: 750, h: 34, text: l.forCompleting, fontFamily: 'Noto Serif', fontSize: 18, color: '#a3a3a3' }),
          T({ x: 186, y: 478, w: 750, h: 44, text: '{{course}}', fontFamily: 'Montserrat', fontSize: 28, bold: true, color: gold }),
          T({ x: 311, y: 524, w: 500, h: 30, text: l.level + ': {{level}}', fontFamily: 'Montserrat', fontSize: 17, color: '#e5e7eb' }),
          T({ x: 120, y: 610, w: 240, h: 28, text: '{{date}}', fontFamily: 'Montserrat', fontSize: 17, color: '#ffffff' }),
          L({ x: 120, y: 638, w: 240, stroke: gold, strokeWidth: 1 }),
          T({ x: 120, y: 646, w: 240, h: 24, text: l.date, fontFamily: 'Montserrat', fontSize: 13, color: '#a3a3a3', letterSpacing: 2, uppercase: true }),
          IMG({ role: 'signature', x: 470, y: 584, w: 180, h: 54 }),
          L({ x: 440, y: 638, w: 240, stroke: gold, strokeWidth: 1 }),
          T({ x: 440, y: 646, w: 240, h: 24, text: l.director, fontFamily: 'Montserrat', fontSize: 13, color: '#a3a3a3', letterSpacing: 2, uppercase: true }),
          Q({ x: 905, y: 570, w: 100, h: 100, color: '#111111', bg: '#f5e7b2' }),
          T({ x: 865, y: 674, w: 180, h: 20, text: '{{certificate_id}}', fontFamily: 'Montserrat', fontSize: 12, color: gold }),
        ] };
      },
    },

    {
      id: 'silkroad_appreciation', name: 'Conference — Appreciation', fixedText: true, build() { return silkRoad('appreciation'); },
    },
    {
      id: 'silkroad_participation', name: 'Conference — Participation', fixedText: true, build() { return silkRoad('participation'); },
    },
    {
      id: 'silkroad_speaker', name: 'Conference — Speaker (with topic)', fixedText: true, build() { return silkRoad('speaker'); },
    },
  ];

  /* 12th International Conference "The Great Silk Road" — background with Registan (left) and the Oriental Pearl Tower (right) */
  function silkRoad(kind) {
    const wine = '#6e1e28', gold = '#bb8b3b', line = '#b8893b';
    const serif = 'Noto Serif';
    const speaker = kind === 'speaker';
    const appreciation = kind === 'appreciation' || speaker;
    const img = (src, x, y, w, h) => ({ id: U.uid(), type: 'image', role: 'logo', src, x, y, w, h, fit: 'contain', rotation: 0, opacity: 1, locked: false });
    const D = (x, y, s) => R({ x, y, w: s, h: s, rotation: 45, fill: '#c9a96a', stroke: 'transparent', strokeWidth: 0 });
    const dot = (x, y) => R({ x, y, w: 7, h: 7, radius: 3.5, fill: '#c9a96a', stroke: 'transparent', strokeWidth: 0 });
    const sig = (x, label) => [
      IMG({ role: 'signature', x: x + 20, y: 588, w: 180, h: 56 }),
      L({ x, y: 648, w: 220, stroke: line, strokeWidth: 2 }),
      T({ x, y: 654, w: 220, h: 24, text: label, fontFamily: serif, fontSize: 15, italic: true, color: wine }),
    ];
    return {
      bgColor: '#f9f5ec',
      background: { src: 'assets/templates/silkroad-bg.jpg', fit: 'stretch' },
      elements: [
        img('assets/templates/silkroad-logo1.png', 451, 56, 70, 70),
        img('assets/templates/silkroad-logo2.png', 526, 56, 70, 70),
        img('assets/templates/silkroad-logo3.png', 601, 56, 70, 70),
        T({ x: 211, y: 134, w: 700, h: 24, text: 'Organized by the Conference Organizing Committee', fontFamily: serif, fontSize: 15, color: wine }),
        T({ x: 111, y: 158, w: 900, h: 40, text: 'The 12th International Scientific and Practical Conference', fontFamily: serif, fontSize: 28, bold: true, color: wine }),
        T({ x: 211, y: 198, w: 700, h: 58, text: '“The Great Silk Road: Diverse Values, Language,\nCulture and Education”', fontFamily: serif, fontSize: 22, italic: true, color: wine, lineHeight: 1.2 }),
        ...(speaker ? [
          dot(336, 262), L({ x: 352, y: 265, w: 180, stroke: '#c9a96a', strokeWidth: 1.5 }), D(553, 258, 16),
          L({ x: 590, y: 265, w: 180, stroke: '#c9a96a', strokeWidth: 1.5 }), dot(779, 262),
          T({ x: 211, y: 274, w: 700, h: 58, text: 'CERTIFICATE', fontFamily: 'Playfair Display', fontSize: 46, bold: true, color: wine, letterSpacing: 1 }),
          T({ x: 211, y: 330, w: 700, h: 32, text: 'OF APPRECIATION', fontFamily: serif, fontSize: 24, color: gold, letterSpacing: 1 }),
          T({ x: 211, y: 362, w: 700, h: 24, text: 'This certificate is proudly presented to', fontFamily: serif, fontSize: 17, italic: true, color: wine }),
          T({ x: 161, y: 386, w: 800, h: 44, text: '{{name}}', fontFamily: serif, fontSize: 30, bold: true, color: wine }),
          T({ x: 211, y: 430, w: 700, h: 22, text: '{{affiliation}}', fontFamily: serif, fontSize: 15, italic: true, color: '#7a4a2a' }),
          L({ x: 256, y: 456, w: 610, stroke: line, strokeWidth: 2 }),
          T({ x: 151, y: 462, w: 820, h: 46, text: '{{topic}}', fontFamily: serif, fontSize: 17, bold: true, color: '#3f1218', lineHeight: 1.25 }),
          T({ x: 161, y: 510, w: 800, h: 44, fontFamily: serif, fontSize: 16, color: wine, lineHeight: 1.3,
            text: 'in recognition of the distinguished contribution as an invited speaker\nand for the valuable scholarly insights shared with the academic community.' }),
          T({ x: 261, y: 556, w: 600, h: 22, text: 'held in Samarkand, Uzbekistan.', fontFamily: serif, fontSize: 15.5, italic: true, color: wine }),
        ] : [
          dot(336, 266), L({ x: 352, y: 269, w: 180, stroke: '#c9a96a', strokeWidth: 1.5 }), D(553, 262, 16),
          L({ x: 590, y: 269, w: 180, stroke: '#c9a96a', strokeWidth: 1.5 }), dot(779, 266),
          T({ x: 211, y: 286, w: 700, h: 68, text: 'CERTIFICATE', fontFamily: 'Playfair Display', fontSize: 54, bold: true, color: wine, letterSpacing: 1 }),
          T({ x: 211, y: 354, w: 700, h: 38, text: appreciation ? 'OF APPRECIATION' : 'OF PARTICIPATION', fontFamily: serif, fontSize: 30, color: gold, letterSpacing: 1 }),
          T({ x: 211, y: 394, w: 700, h: 28, text: 'This certificate is proudly presented to', fontFamily: serif, fontSize: 20, italic: true, color: wine }),
          T({ x: 161, y: 424, w: 800, h: 50, text: '{{name}}', fontFamily: serif, fontSize: 34, bold: true, color: wine }),
          L({ x: 256, y: 476, w: 610, stroke: line, strokeWidth: 2 }),
          T({ x: 161, y: 488, w: 800, h: 54, fontFamily: serif, fontSize: 18, color: wine, lineHeight: 1.35,
            text: appreciation
              ? 'in recognition of the distinguished contribution as an invited speaker\nand for the valuable scholarly insights shared with the academic community.'
              : 'in recognition of active participation and meaningful contribution\nto the academic discussions throughout the Conference.' }),
          T({ x: 261, y: 546, w: 600, h: 26, text: 'held in Samarkand, Uzbekistan.', fontFamily: serif, fontSize: 17, italic: true, color: wine }),
        ]),
        T({ x: 120, y: 596, w: 250, h: 50, text: 'November 27, 2026', fontFamily: 'Great Vibes', fontSize: 34, color: '#1c1917' }),
        L({ x: 130, y: 648, w: 230, stroke: line, strokeWidth: 2 }),
        T({ x: 130, y: 654, w: 230, h: 24, text: 'Date', fontFamily: serif, fontSize: 15, italic: true, color: wine }),
        ...sig(430, 'Rector'),
        ...sig(690, 'Chairman of the Organizing Committee'),
        Q({ x: 990, y: 62, w: 74, h: 74, color: wine, bg: '#f9f5ec' }),
        T({ x: 957, y: 138, w: 140, h: 16, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 10, color: wine }),
      ],
    };
  }

  /** Default variable elements placed on top of an uploaded image (Mode A). Positions in % of page. */
  function imageModeElements(page) {
    const P = pageSizePx(page);
    const l = labelsFor(certLang());
    const s = P.w / W; // scale fonts for non-A4 sizes
    return [
      T({ x: P.w * 0.15, y: P.h * 0.40, w: P.w * 0.7, h: 90 * s, text: '{{name}}', fontFamily: 'Playfair Display', fontSize: 56 * s, bold: true, color: '#1f2937' }),
      T({ x: P.w * 0.2, y: P.h * 0.54, w: P.w * 0.6, h: 44 * s, text: '{{course}}', fontFamily: 'Noto Serif', fontSize: 26 * s, color: '#374151' }),
      T({ x: P.w * 0.1, y: P.h * 0.80, w: P.w * 0.25, h: 30 * s, text: l.date + ': {{date}}', fontFamily: 'Noto Sans', fontSize: 16 * s, color: '#374151' }),
      T({ x: P.w * 0.4, y: P.h * 0.80, w: P.w * 0.3, h: 30 * s, text: '{{certificate_id}}', fontFamily: 'Noto Sans', fontSize: 16 * s, color: '#374151' }),
      Q({ x: P.w * 0.84 - 50 * s, y: P.h * 0.72, w: 100 * s, h: 100 * s }),
    ];
  }

  function buildTemplate(id, lang) {
    const def = TEMPLATES.find((t) => t.id === id);
    if (!def) return newTemplate();
    const code = lang && (LABELS[lang.split('+')[0]]) ? lang : certLang();
    const b = def.build(labelsFor(code));
    if (code.includes('+') && !def.fixedText) {
      // bilingual sentences are two lines: give those boxes more height (grow evenly up and down)
      b.elements.forEach((e) => {
        if (e.type === 'text' && e.text.includes('\n')) { const g = e.h * 0.7; e.h += g; e.y -= g / 2; }
      });
    }
    return { page: { preset: 'A4', orientation: def.portrait ? 'portrait' : 'landscape' }, bgColor: b.bgColor, background: b.background || null, elements: b.elements, templateId: id, lang: code };
  }

  /** Scale all elements when the page size changes (bulk "change certificate size") */
  function resizePage(template, newPage) {
    const a = pageSizePx(template.page), b = pageSizePx(newPage);
    const sx = b.w / a.w, sy = b.h / a.h, sf = Math.min(sx, sy);
    template.elements.forEach((e) => {
      const cx = (e.x + e.w / 2) * sx, cy = (e.y + e.h / 2) * sy;
      if (e.type === 'qr' || e.type === 'image') { e.w *= sf; e.h *= sf; }
      else if (e.type === 'text') { e.w *= sx; e.h *= sf; e.fontSize *= sf; }
      else { e.w *= sx; e.h *= e.type === 'line' ? 1 : sy; }
      e.x = cx - e.w / 2; e.y = cy - e.h / 2;
    });
    template.page = newPage;
  }

  /* ---------- Rendering ---------- */
  const imgCache = new Map();
  const imgPending = new Map();
  function getImage(src) { return imgCache.get(src) || null; }
  function loadImageCached(src) {
    if (!src) return Promise.resolve(null);
    if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
    if (imgPending.has(src)) return imgPending.get(src);
    const p = U.loadImage(src).then((img) => { imgCache.set(src, img); imgPending.delete(src); return img; })
      .catch(() => { imgPending.delete(src); return null; });
    imgPending.set(src, p);
    return p;
  }
  function pruneImages(template) {
    const keep = new Set([template.background && template.background.src].concat(template.elements.map((e) => e.src)).filter(Boolean));
    for (const k of imgCache.keys()) if (!keep.has(k)) imgCache.delete(k);
  }

  /** Resolve per-element text for a participant */
  function resolveText(el, vars) {
    let s = CG.data.replaceVars(el.text, vars);
    if (el.uppercase) s = s.toUpperCase();
    return s;
  }

  /** Make sure images and font files for this template+participant are loaded */
  async function prepare(template, vars) {
    const jobs = [];
    let fresh = false;
    const img = (src) => { if (!imgCache.has(src)) fresh = true; jobs.push(loadImageCached(src)); };
    if (template.background && template.background.src) img(template.background.src);
    template.elements.forEach((e) => { if (e.type === 'image' && e.src) img(e.src); });
    const texts = template.elements.filter((e) => e.type === 'text').map((e) => ({ el: e, text: resolveText(e, vars) }));
    jobs.push(ensureFonts(texts).then((n) => { if (n) fresh = true; }));
    await Promise.all(jobs);
    return fresh; // true if something new was loaded (editor re-renders once)
  }

  const TOKEN_RE = /[⺀-鿿豈-﫿＀-￯　-〿]|[^\s⺀-鿿豈-﫿＀-￯　-〿]+|\s+/g;

  function measure(ctx, s, ls) {
    if (!ls) return ctx.measureText(s).width;
    const chars = Array.from(s);
    let w = 0;
    for (const ch of chars) w += ctx.measureText(ch).width;
    return w + ls * Math.max(0, chars.length - 1);
  }

  function wrapParagraph(ctx, para, maxW, ls) {
    const tokens = para.match(TOKEN_RE) || [''];
    const lines = [];
    let line = '';
    for (const tok of tokens) {
      const test = line + tok;
      if (!line || measure(ctx, test.trimEnd(), ls) <= maxW) { line = test; continue; }
      if (/^\s+$/.test(tok)) { lines.push(line.trimEnd()); line = ''; continue; }
      lines.push(line.trimEnd());
      line = tok;
      // break very long words by characters
      while (measure(ctx, line, ls) > maxW && Array.from(line).length > 1) {
        const chars = Array.from(line);
        let k = chars.length - 1;
        while (k > 1 && measure(ctx, chars.slice(0, k).join(''), ls) > maxW) k--;
        lines.push(chars.slice(0, k).join(''));
        line = chars.slice(k).join('');
      }
    }
    lines.push(line.trimEnd());
    return lines;
  }

  function layoutText(ctx, el, text) {
    const paras = String(text).split(/\r?\n/);
    let size = Math.max(1, +el.fontSize || 16);
    const lh = +el.lineHeight || 1.2;
    let lines, lsPx;
    for (let i = 0; i < 60; i++) {
      ctx.font = fontCss(el, size);
      lsPx = (+el.letterSpacing || 0) * (size / (+el.fontSize || size));
      lines = el.wrap ? paras.flatMap((p) => wrapParagraph(ctx, p, el.w, lsPx)) : paras;
      if (!el.autoFit) break;
      const widest = Math.max(0, ...lines.map((ln) => measure(ctx, ln, lsPx)));
      const tall = lines.length * size * lh;
      if ((widest <= el.w + 0.5 && tall <= el.h * 1.02 + 0.5) || size <= 4) break;
      size *= 0.95;
    }
    return { lines, size, lh, ls: lsPx };
  }

  function drawText(ctx, el, text) {
    if (!text) return;
    const { lines, size, lh, ls } = layoutText(ctx, el, text);
    ctx.font = fontCss(el, size);
    ctx.fillStyle = el.color || '#000';
    ctx.textBaseline = 'middle';
    const lineH = size * lh;
    const totalH = lines.length * lineH;
    let y0 = -totalH / 2;
    if (el.valign === 'top') y0 = -el.h / 2;
    else if (el.valign === 'bottom') y0 = el.h / 2 - totalH;
    lines.forEach((ln, i) => {
      const cy = y0 + (i + 0.5) * lineH;
      const width = measure(ctx, ln, ls);
      let sx = -el.w / 2;
      if (el.align === 'center') sx = -width / 2;
      else if (el.align === 'right') sx = el.w / 2 - width;
      if (!ls) { ctx.textAlign = 'left'; ctx.fillText(ln, sx, cy); }
      else {
        ctx.textAlign = 'left';
        let x = sx;
        for (const ch of Array.from(ln)) { ctx.fillText(ch, x, cy); x += ctx.measureText(ch).width + ls; }
      }
      if (el.underline && ln) {
        ctx.fillRect(sx, cy + size * 0.42, width, Math.max(1, size * 0.06));
      }
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawImageFit(ctx, img, x, y, w, h, fit) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    if (fit === 'stretch') { ctx.drawImage(img, x, y, w, h); return; }
    const s = fit === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
    const dw = iw * s, dh = ih * s;
    if (fit === 'cover') {
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      ctx.restore();
    } else ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  /**
   * Draw a certificate. opts: {scale, editor (draw placeholders), qrText, hide:Set(ids)}
   * Returns true if everything needed was already loaded.
   */
  function render(ctx, project, template, vars, opts) {
    opts = opts || {};
    const P = pageSizePx(template.page);
    const scale = opts.scale || 1;
    let complete = true;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = template.bgColor || '#ffffff';
    ctx.fillRect(0, 0, P.w, P.h);
    if (template.background && template.background.src) {
      const img = getImage(template.background.src);
      if (img) drawImageFit(ctx, img, 0, 0, P.w, P.h, template.background.fit || 'stretch');
      else complete = false;
    }
    const qrText = opts.qrText !== undefined ? opts.qrText : CG.qr.content(project, vars);
    for (const el of template.elements) {
      if (opts.hide && opts.hide.has(el.id)) continue;
      ctx.save();
      ctx.globalAlpha = U.clamp(el.opacity === undefined ? 1 : +el.opacity, 0, 1);
      ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
      if (el.rotation) ctx.rotate((el.rotation * Math.PI) / 180);
      const x = -el.w / 2, y = -el.h / 2;
      try {
        switch (el.type) {
          case 'text':
            drawText(ctx, el, resolveText(el, vars));
            break;
          case 'image': {
            const img = el.src ? getImage(el.src) : null;
            if (img) drawImageFit(ctx, img, x, y, el.w, el.h, el.fit || 'contain');
            else if (el.src) complete = false;
            else if (opts.editor) {
              ctx.setLineDash([6, 4]); ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
              ctx.strokeRect(x, y, el.w, el.h); ctx.setLineDash([]);
              ctx.fillStyle = 'rgba(148,163,184,.12)'; ctx.fillRect(x, y, el.w, el.h);
              ctx.fillStyle = '#64748b'; ctx.font = '600 13px "Noto Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              ctx.fillText(CG.i18n.t('role_' + (el.role || 'image')), 0, 0);
            }
            break;
          }
          case 'qr': {
            const size = Math.min(el.w, el.h);
            CG.qr.draw(ctx, qrText, -size / 2, -size / 2, size, { color: el.color, bg: el.bg, margin: el.margin, ecl: (project.qr && project.qr.ecl) || 'M' });
            break;
          }
          case 'rect': {
            roundRectPath(ctx, x, y, el.w, el.h, el.radius);
            if (el.fill && el.fill !== 'transparent') { ctx.fillStyle = el.fill; ctx.fill(); }
            if (el.strokeWidth > 0 && el.stroke && el.stroke !== 'transparent') {
              ctx.lineWidth = el.strokeWidth; ctx.strokeStyle = el.stroke;
              // keep stroke inside the box so borders never leave the page
              roundRectPath(ctx, x + el.strokeWidth / 2, y + el.strokeWidth / 2, el.w - el.strokeWidth, el.h - el.strokeWidth, Math.max(0, (el.radius || 0) - el.strokeWidth / 2));
              ctx.stroke();
            }
            break;
          }
          case 'line':
            ctx.fillStyle = el.stroke || '#000';
            ctx.fillRect(x, -(el.strokeWidth || 1) / 2, el.w, el.strokeWidth || 1);
            break;
        }
      } catch (e) {
        console.warn('render element failed', el, e);
        if (!opts.editor) { ctx.restore(); ctx.restore(); throw e; }
      }
      ctx.restore();
    }
    ctx.restore();
    return complete;
  }

  /** Render a small thumbnail canvas (used by the template gallery) */
  async function thumbnail(project, template, vars, width) {
    await prepare(template, vars);
    const P = pageSizePx(template.page);
    const c = document.createElement('canvas');
    const s = width / P.w;
    c.width = Math.round(P.w * s); c.height = Math.round(P.h * s);
    render(c.getContext('2d'), project, template, vars, { scale: s });
    return c;
  }

  CG.tpl = {
    FONTS, fontCss, ensureFonts, PAGE_PRESETS, pageSizeMm, pageSizePx, TEXT_DEFAULTS, newElement, newTemplate,
    TEMPLATES, LABELS, CERT_LANGS, labelsFor, certLang, buildTemplate, imageModeElements, resizePage, prepare, render, thumbnail, loadImageCached,
    getImage, pruneImages, resolveText, A4L: { w: W, h: H },
  };
})();
