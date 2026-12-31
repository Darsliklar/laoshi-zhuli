/* HSK Xotira O'yini — asosiy ilova mantig'i (Vanilla JS, tashqi kutubxonasiz) */
(function () {
  'use strict';
  const EMBED = /[?&]embed=1/.test(location.search);
  if (EMBED) document.documentElement.classList.add('embed');
  const REC_TYPES = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/webm'];
  const UIEN = () => !!(window.HSKI18N && window.HSKI18N.lang === 'en');
  const MN = (w) => (w ? (UIEN() ? (w.en || w.uz) : (w.uz || w.en)) : '');

  /* ================= Yordamchi funksiyalar ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[\s'’ʻʼ`\-·.,;:!?()（）…]/g, '');
  const CJK = /[㐀-鿿豈-﫿]/;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtTime = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { toast('Xotira to\'ldi: ma\'lumot saqlanmadi', 'bad'); } }
  };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const IC = {
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>',
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="m23 9-6 6M17 9l6 6"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/></svg>',
    redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    listen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>'
  };

  /* ================= Sozlamalar va statistika ================= */
  const DEF_SETTINGS = {
    theme: 'auto', showPinyin: true, cardLang: 'both',
    audioSource: 'google', voiceURI: '', rate: 0.9, muted: false, speakOnMatch: true, speakOnFlip: false,
    size: 'easy', mode: 'meaning', types: { w: true, n: true, g: true }, teams: false, lastLessons: {}
  };
  const DEF_STATS = { games: 0, totalMoves: 0, totalPairs: 0, totalTime: 0, learned: {}, best: {}, mistakes: {}, box: {}, history: [], xp: 0, days: {}, ach: {}, bestStreak: 0, perfect: 0, hardWins: 0, lvPlayed: {} };
  const freshStats = () => JSON.parse(JSON.stringify(DEF_STATS));
  let S = Object.assign({}, DEF_SETTINGS, LS.get('hskm_settings', {}));
  S.types = Object.assign({}, DEF_SETTINGS.types, S.types || {});
  if (!S.v2) { if (S.audioSource === 'auto') S.audioSource = 'google'; S.v2 = 1; try { localStorage.setItem('hskm_settings', JSON.stringify(S)); } catch (e) {} }
  /* ---- Profillar: har bir o'quvchining statistikasi alohida saqlanadi ---- */
  const AVATARS = ['🐼', '🐉', '🦊', '🐯', '🐱', '🐶', '🦁', '🐰', '🐨', '🐧', '🦄', '🐸', '👦', '👧', '🧑‍🎓', '👩‍🏫'];
  const GOALS = [10, 20, 30, 50, 100];
  let P = LS.get('hskm_profiles', null);
  if (!P) {
    P = { active: null, list: [] };
    const old = LS.get('hskm_stats', null);
    if (old && old.games) { const id = 'p' + Date.now().toString(36); P.list.push({ id, name: 'Men', avatar: '🐼', goal: 30, target: 1, created: Date.now() }); P.active = id; LS.set('hskm_stats_' + id, old); }
    LS.set('hskm_profiles', P);
  }
  const saveP = () => LS.set('hskm_profiles', P);
  const me = () => P.list.find((p) => p.id === P.active) || null;
  function loadST() {
    ST = Object.assign(freshStats(), P.active ? LS.get('hskm_stats_' + P.active, {}) : {});
    ['learned', 'best', 'mistakes', 'box', 'days', 'ach', 'lvPlayed', 'due'].forEach((k) => { if (!ST[k] || typeof ST[k] !== 'object') ST[k] = {}; });
    if (!Array.isArray(ST.history)) ST.history = [];
    // v1.18: yakun kartasi uchun so'z o'rganilgan kun (eski so'zlar 0 = sanasi noma'lum)
    if (!ST.lrnAt || typeof ST.lrnAt !== 'object') { ST.lrnAt = {}; Object.keys(ST.learned).forEach((id) => { ST.lrnAt[id] = 0; }); }
  }
  let ST; loadST();
  let HW_TEST = null;
  const saveS = () => LS.set('hskm_settings', S);
  const saveST = () => {
    if (!P.active) return;
    if (ST.lrnAt) { const d = dayKey(); for (const id in ST.learned) if (!(id in ST.lrnAt)) ST.lrnAt[id] = d; }
    LS.set('hskm_stats_' + P.active, ST);
  };
  HSKAudio.setSettingsGetter(() => S);

  const SIZES = {
    easy: { pairs: 6, name: 'Oson', grid: '4 × 3', cols: 4, rows: 3 },
    medium: { pairs: 8, name: 'O\'rta', grid: '4 × 4', cols: 4, rows: 4 },
    hard: { pairs: 12, name: 'Qiyin', grid: '6 × 4', cols: 6, rows: 4 }
  };
  const MODES = {
    meaning: { name: 'Iyeroglif ↔ Tarjima', short: 'Tarjima' },
    pinyin: { name: 'Iyeroglif ↔ Pinyin', short: 'Pinyin' },
    listen: { name: 'Tinglab topish', short: 'Tinglash' }
  };
  const TYPES = { w: 'So\'zlar', n: 'Ismlar va joy nomlari', g: 'Grammatik qoliplar' };
  const LEVELS = [1, 2, 3, 4, 5, 6];
  const lessonWord = (lv) => (lv <= 4 ? 'dars' : 'to\'plam');

  let installEvt = null, G = null, FL = null;
  /* ================= Lug'at ma'lumotlari ================= */
  let words = [], byId = new Map(), changesMap = new Map();

  function prep(w) {
    w.lessons = Array.isArray(w.lessons) ? w.lessons.map(Number).filter((x) => x > 0) : (w.lessons ? [Number(w.lessons)] : []);
    if (!w.lessons.length) w.lessons = [1];
    w.type = w.type || 'w';
    w._s = [w.hanzi, fold(w.pinyin), fold(w.uz), fold(w.en)].join('\u0001');
    w._py = fold(w.pinyin);
    return w;
  }
  async function loadWords() {
    const B = window.HSK_BASE;
    const map = new Map();
    B.rows.forEach((r) => {
      const o = {}; B.fields.forEach((f, i) => (o[f] = r[i])); o.src = 'base';
      map.set(o.id, o);
    });
    let changes = [];
    try { changes = await HSKStore.all(); } catch (e) { console.error(e); toast('Saqlangan o\'zgarishlarni o\'qib bo\'lmadi', 'bad'); }
    changesMap = new Map(changes.map((c) => [c.id, c]));
    changes.forEach((c) => {
      if (c.deleted) map.delete(c.id);
      else map.set(c.id, Object.assign({}, map.get(c.id) || {}, c));
    });
    words = Array.from(map.values()).map(prep);
    words.sort((a, b) => a.level - b.level || a.lessons[0] - b.lessons[0] || a.id - b.id);
    byId = new Map(words.map((w) => [w.id, w]));
  }
  const baseIds = new Set(window.HSK_BASE.rows.map((r) => r[0]));
  function nextId() {
    let n = LS.get('hskm_nextid', 1000000);
    words.forEach((w) => { if (w.id >= n) n = w.id + 1; });
    LS.set('hskm_nextid', n + 1);
    return n;
  }
  const clean = (w) => ({ id: w.id, hanzi: w.hanzi, pinyin: w.pinyin || '', uz: w.uz || '', en: w.en || '', level: Number(w.level), lessons: w.lessons.slice(), type: w.type || 'w' });
  async function saveWord(w, isNew) {
    const rec = clean(w);
    rec.src = baseIds.has(rec.id) ? 'edited' : 'user';
    await HSKStore.put(rec);
    changesMap.set(rec.id, rec);
    const p = prep(Object.assign({}, rec));
    if (isNew) words.push(p); else words[words.findIndex((x) => x.id === rec.id)] = p;
    byId.set(p.id, p);
  }
  async function deleteWord(id) {
    if (baseIds.has(id)) { const rec = { id, deleted: true }; await HSKStore.put(rec); changesMap.set(id, rec); }
    else { await HSKStore.remove(id); changesMap.delete(id); }
    words = words.filter((w) => w.id !== id); byId.delete(id);
  }
  const levelWords = (lv) => words.filter((w) => w.level === lv);
  function lessonsOf(lv) {
    const m = new Map();
    words.forEach((w) => { if (w.level === lv) w.lessons.forEach((l) => m.set(l, (m.get(l) || 0) + 1)); });
    return Array.from(m.entries()).sort((a, b) => a[0] - b[0]);
  }
  const mistakeIds = () => Object.keys(ST.mistakes).map(Number).filter((id) => ST.mistakes[id] > 0 && byId.has(id));

  /* ================= Shaxsiy progress: XP, streak, kunlik maqsad, yutuqlar ================= */
  const dayKey = (t) => { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const todayAct = () => ST.days[dayKey()] || { pairs: 0, games: 0, xp: 0, secs: 0 };
  const goal = () => (me() ? me().goal : 30);
  function streak() {
    let n = 0; const d = new Date();
    const act = (k) => ST.days[k] && ST.days[k].pairs > 0, fr = (k) => ST.frozen && ST.frozen[k];
    if (!act(dayKey(d))) d.setDate(d.getDate() - 1);
    while (act(dayKey(d)) || fr(dayKey(d))) { if (act(dayKey(d))) n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const lvlInfo = (xp) => { xp = xp || 0; const l = Math.floor(Math.sqrt(xp / 50)) + 1; const a = 50 * (l - 1) * (l - 1), b = 50 * l * l; return { l, cur: xp - a, need: b - a, pct: Math.round(((xp - a) / (b - a)) * 100) }; };
  const learnedCount = () => Object.keys(ST.learned).length;
  const ACH = [
    ['first', '🎉', 'Birinchi qadam', 'Birinchi o\'yinni tugatish', (s) => s.games >= 1],
    ['g10', '🎮', 'O\'yinchi', '10 ta o\'yin o\'ynash', (s) => s.games >= 10],
    ['g50', '🕹️', 'Tajribali', '50 ta o\'yin o\'ynash', (s) => s.games >= 50],
    ['w50', '📗', '50 so\'z', '50 ta so\'zni o\'rganish', () => learnedCount() >= 50],
    ['w200', '📘', '200 so\'z', '200 ta so\'zni o\'rganish', () => learnedCount() >= 200],
    ['w500', '📙', '500 so\'z', '500 ta so\'zni o\'rganish', () => learnedCount() >= 500],
    ['w1000', '🏆', 'Ming so\'z', '1000 ta so\'zni o\'rganish', () => learnedCount() >= 1000],
    ['perfect', '💎', 'Xatosiz', '100% aniqlik bilan o\'yin', (s) => s.perfect >= 1],
    ['perfect10', '💠', 'Mergan', '10 ta xatosiz o\'yin', (s) => s.perfect >= 10],
    ['hard', '🧠', 'Qiyin daraja', 'Qiyin (6×4) o\'yinni tugatish', (s) => s.hardWins >= 1],
    ['goal', '🎯', 'Maqsad sari', 'Kunlik maqsadni bajarish', (s) => Object.values(s.days).some((d) => d.pairs >= goal())],
    ['s3', '🔥', '3 kun ketma-ket', '3 kun uzluksiz shug\'ullanish', (s) => s.bestStreak >= 3],
    ['s7', '⚡', 'Bir hafta', '7 kun uzluksiz shug\'ullanish', (s) => s.bestStreak >= 7],
    ['s30', '👑', 'Bir oy', '30 kun uzluksiz shug\'ullanish', (s) => s.bestStreak >= 30],
    ['xp1000', '⭐', '1000 XP', '1000 tajriba ochkosi to\'plash', (s) => s.xp >= 1000],
    ['travel', '🗺️', 'Sayohatchi', 'HSK 1, 2 va 3 da o\'ynash', (s) => s.lvPlayed[1] && s.lvPlayed[2] && s.lvPlayed[3]]
  ];
  function checkAch() {
    ACH.forEach(([id, ic, name, , cond]) => { if (!ST.ach[id] && cond(ST)) { ST.ach[id] = Date.now(); setTimeout(() => toast(ic + ' Yangi yutuq: ' + name, 'ok'), 500); } });
  }
  function addActivity(a) {
    if (!P.active) return;
    const k = dayKey(), d = ST.days[k] || { pairs: 0, games: 0, xp: 0, secs: 0 };
    const before = d.pairs, xp0 = ST.xp || 0;
    d.pairs += a.pairs || 0; d.games += a.games || 0; d.xp += a.xp || 0; d.secs += a.secs || 0;
    ST.days[k] = d; ST.xp = xp0 + (a.xp || 0);
    const lv1 = lvlInfo(ST.xp).l;
    if (lv1 > lvlInfo(xp0).l) setTimeout(() => toast('⬆️ Yangi daraja: ' + lv1 + '-daraja!', 'ok'), 200);
    if (before < goal() && d.pairs >= goal()) setTimeout(() => toast('🎯 Bugungi maqsad bajarildi: ' + goal() + ' juft!', 'ok'), 300);
    ST.bestStreak = Math.max(ST.bestStreak || 0, streak());
    const keys = Object.keys(ST.days).sort(); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach((x) => delete ST.days[x]);
    checkAch(); saveST(); dailyCheck();
    if (d.pairs > 0 && LS.get('hskm_lastActive', '') !== k) { LS.set('hskm_lastActive', k); syncReminder(); }
  }
  function ring(pct, size, stroke, label) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct || 0))), h = size / 2;
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + h + '" cy="' + h + '" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="' + stroke + '"/><circle cx="' + h + '" cy="' + h + '" r="' + r + '" fill="none" stroke="currentColor" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 ' + h + ' ' + h + ')"/>' + (label ? '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" fill="currentColor" font-size="' + Math.round(size * 0.22) + '" font-weight="800">' + label + '</text>' : '') + '</svg>';
  }
  /* Ekranni o'yin davomida o'chirmaslik (telefon) */
  let wakeLock = null;
  async function holdWake() { try { if ('wakeLock' in navigator && !wakeLock && document.visibilityState === 'visible') { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) {} }
  function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) {} wakeLock = null; }

  /* ================= Telegram kanal ================= */
  const TG_URL = 'https://t.me/xiaogou_hsk';
  function tgLine() { return '<a class="tg-line" href="' + TG_URL + '" target="_blank" rel="noopener"><span class="tg-ic">✈️</span><span>Har kuni yangi so\'zlar va viktorina — Telegram kanalimiz <b>@xiaogou_hsk</b></span></a>'; }

  /* ================= Kunlik eslatma (ixtiyoriy) ================= */
  const REM = () => Object.assign({ on: false, time: '19:00' }, LS.get('hskm_reminder', {}));
  const remMinutes = (t) => { const [h, m] = String(t || '19:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const remDue = () => { const r = REM(), n = new Date(); return r.on && n.getHours() * 60 + n.getMinutes() >= remMinutes(r.time) && !(todayAct().pairs > 0); };
  async function swReg() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return null;
    try { return await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 3000))]); } catch (e) { return null; }
  }
  async function syncReminder() {
    const r = REM();
    if (todayAct().pairs > 0) LS.set('hskm_lastActive', dayKey());
    const data = { on: r.on, time: r.time, name: me() ? me().name : '', goal: goal(), active: LS.get('hskm_lastActive', ''), notified: LS.get('hskm_notified', '') };
    try { if (window.caches) { const c = await caches.open('hskm-meta'); await c.put('./__reminder.json', new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } })); } } catch (e) {}
  }
  async function notifyNow() {
    if (LS.get('hskm_notified', '') === dayKey() || !remDue()) return;
    LS.set('hskm_notified', dayKey()); syncReminder();
    const body = (me() ? me().name + ', b' : 'B') + 'ugun hali mashq qilmadingiz. Kunlik maqsad: ' + goal() + ' juft. 🔥 ' + streak() + ' kunlik seriyani uzmang!';
    let shown = false;
    if ('Notification' in window && Notification.permission === 'granted') {
      try { const reg = await swReg(); if (reg) { await reg.showNotification('HSK Xotira — eslatma', { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'hskm-daily' }); shown = true; } else { new Notification('HSK Xotira — eslatma', { body, icon: 'icons/icon-192.png' }); shown = true; } } catch (e) {}
    }
    if (!shown || document.visibilityState === 'visible') toast('🔔 ' + body, 'warn');
    if (route().name === 'home') render();
  }
  let remTimer = null;
  function scheduleReminder() {
    clearTimeout(remTimer);
    const r = REM(); if (!r.on) return;
    const n = new Date(), mins = remMinutes(r.time) - (n.getHours() * 60 + n.getMinutes());
    if (mins <= 0) { notifyNow(); return; }
    remTimer = setTimeout(notifyNow, Math.min(mins * 60000 - n.getSeconds() * 1000 + 500, 2147483000));
  }
  async function setReminder(on, time) {
    const r = REM(); r.on = on; if (time) r.time = time; LS.set('hskm_reminder', r);
    const reg = await swReg();
    if (on) {
      if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) {} }
      try { if (reg && 'periodicSync' in reg) { const st = await navigator.permissions.query({ name: 'periodic-background-sync' }); if (st.state === 'granted') await reg.periodicSync.register('hskm-daily', { minInterval: 3 * 3600 * 1000 }); } } catch (e) {}
    } else { try { if (reg && 'periodicSync' in reg) await reg.periodicSync.unregister('hskm-daily'); } catch (e) {} }
    await syncReminder(); scheduleReminder();
  }
  async function reminderStatus() {
    const r = REM();
    if (!r.on) return 'O\'chiq';
    const perm = 'Notification' in window ? Notification.permission : 'none';
    let bg = false; try { const reg = await swReg(); if (reg && 'periodicSync' in reg) { const tags = await reg.periodicSync.getTags(); bg = tags.includes('hskm-daily'); } } catch (e) {}
    if (bg && perm === 'granted') return '✅ Ilova yopiq bo\'lsa ham eslatadi (Android, o\'rnatilgan ilova). Telefon eslatma vaqtini biroz kechiktirishi mumkin.';
    if (perm === 'granted') return '🔔 Ilova yoki brauzer ochiq bo\'lganda bildirishnoma keladi. Yopiq holda eslatish uchun ilovani Android telefonga o\'rnating.';
    if (perm === 'denied') return '⚠️ Bildirishnomaga ruxsat berilmagan — eslatma faqat ilova ochilganda ichida ko\'rsatiladi. Ruxsatni brauzer sozlamalaridan yoqish mumkin.';
    return 'ℹ️ Eslatma ilova ochilganda ko\'rsatiladi (bu brauzer bildirishnomani qo\'llamaydi).';
  }

  /* ================= UI yordamchilari ================= */
  function toast(msg, type) {
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2800);
    setTimeout(() => el.remove(), 3200);
  }
  let openModals = [];
  function modal(html, opts) {
    opts = opts || {};
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(wrap);
    const m = { el: wrap.firstChild, close() { wrap.remove(); openModals = openModals.filter((x) => x !== m); opts.onClose && opts.onClose(); } };
    if (!opts.sticky) wrap.addEventListener('click', (e) => { if (e.target === wrap) m.close(); });
    openModals.push(m);
    const f = m.el.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 50);
    return m;
  }
  function confirmBox(title, text, okText, danger) {
    return new Promise((resolve) => {
      const m = modal('<h2>' + esc(title) + '</h2><p class="muted">' + text + '</p><div class="actions"><button class="btn" data-a="no">Bekor qilish</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" data-a="yes">' + esc(okText || 'Ha') + '</button></div>', { onClose: () => resolve(false) });
      m.el.querySelector('[data-a="no"]').onclick = () => m.close();
      m.el.querySelector('[data-a="yes"]').onclick = () => { resolve(true); m.close(); };
    });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openModals.length) openModals[openModals.length - 1].close(); });
  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function speak(w, force) { const t = typeof w === 'string' ? w : w.hanzi; return HSKAudio.speak(t, force ? { force: true } : null); }
  async function speakBtn(text) {
    const r = await HSKAudio.speak(text, { force: true });
    if (!r) toast('Ovoz chiqmadi: internet yoki brauzer ovozini tekshiring (Sozlamalar → Ovoz)', 'warn');
  }

  /* ================= Mavzu va tarmoq ================= */
  function applyTheme() {
    let t = S.theme;
    if (t === 'auto') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    $('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#0f0e1a' : '#5b4ff0');
    $('#themeBtn').innerHTML = S.theme === 'dark' ? IC.moon : S.theme === 'light' ? IC.sun : IC.auto;
    $('#themeBtn').title = 'Mavzu: ' + ({ auto: 'avto', light: 'yorug\'', dark: 'qorong\'i' }[S.theme]);
  }
  $('#themeBtn').onclick = () => { S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme]; saveS(); applyTheme(); if (route().name === 'settings') render(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  function updateNet() {
    const on = navigator.onLine !== false;
    $('#net').classList.toggle('off', !on);
    $('#net span').textContent = on ? 'Onlayn' : 'Oflayn';
  }
  addEventListener('online', updateNet); addEventListener('offline', updateNet);
  $('#brand').onclick = () => go('home');

  /* ================= Marshrutlash ================= */
  function route() {
    const h = (location.hash || '#home').slice(1).split('/');
    let a = h[1]; if (a != null) { try { a = decodeURIComponent(a); } catch (e) {} a = a.split(/\s/)[0]; }
    return { name: h[0] || 'home', arg: a };
  }
  function go(name, arg) {
    const h = '#' + name + (arg != null ? '/' + arg : '');
    if (location.hash === h) render(); else location.hash = h;
  }
  addEventListener('hashchange', render);
  $$('#nav button').forEach((b) => (b.onclick = () => go(b.dataset.go)));

  let lastRoute = '', npBusy = false;
  /* 👩‍🏫 Kabinetdan kelgan xodim (ci.staff): Laoshi Zhuli sessiyasi bilan o'zi kiradi, o'quvchi kodi so'ralmaydi.
     Sessiya bo'lmasa — oddiy kirish oynasi. Bir ochilishda bir marta uriniladi. */
  let staffTry = 0;
  function staffAuto() {
    let st = ''; try { st = localStorage.getItem('ci.staff') || ''; } catch (e) {}
    if (st !== '1' || staffTry === 2 || navigator.onLine === false) return false;
    document.body.dataset.route = 'login';
    $('#app').innerHTML = '<div class="view"><div class="empty">⏳ Laoshi hisobi tekshirilmoqda…<div id="tAuto" class="small muted" style="margin-top:8px"></div></div></div>';
    if (staffTry) return true;
    staffTry = 1;
    (async () => {
      try {
        const auth = await fbAuth();
        const u = auth.currentUser || await new Promise((res) => { const un = auth.onAuthStateChanged((x) => { un(); res(x); }); });
        if (u) { await fbSession(u); try { sessionStorage.removeItem('hskm_after'); } catch (e) {} }
      } catch (e) { toast(e.message, 'warn'); }
      staffTry = 2; render();
    })();
    return true;
  }
  /* Kirishdan oldin ochmoqchi bo'lgan sahifaga qaytish */
  function afterLogin() {
    let a = ''; try { a = sessionStorage.getItem('hskm_after') || ''; sessionStorage.removeItem('hskm_after'); } catch (e) {}
    if (a && a !== '#home' && a !== location.hash) location.hash = a; else render();
  }
  function render() {
    const r = route();
    if (HW_TEST && ['hw', 'game', 'drill'].indexOf(r.name) < 0 && !(r.name === 'jadval' && /^hw-/.test(r.arg || ''))) { hwTestRestore(); HW_TEST = null; }
    const guestJd = !authed() && jdOpen(r);
    if (guestJd && staffAuto()) return;
    if (!authed() && OPEN_ROUTES.indexOf(r.name) < 0 && !guestJd) {
      if (r.name !== 'home') { try { sessionStorage.setItem('hskm_after', location.hash); } catch (e) {} }
      if (staffAuto()) return;
      openModals.slice().forEach((m) => { try { m.close(); } catch (e) {} });
      lastRoute = 'login'; document.body.dataset.route = 'login'; document.body.classList.remove('in-game');
      const app0 = $('#app'); app0.innerHTML = ''; const v0 = document.createElement('div'); v0.className = 'view'; app0.appendChild(v0); vLogin(v0); window.scrollTo(0, 0); return;
    }
    document.body.classList.toggle('parent-mode', r.name === 'parent');
    if (!P.active && !guestJd && !(TP.pin && ['pinyin', 'sheet'].indexOf(r.name) >= 0) && r.name !== 'teacher' && r.name !== 'cert' && r.name !== 'parent' && r.name !== 'dc' && r.name !== 'dars') { if (!npBusy) { npBusy = true; setTimeout(async () => { await newProfile(true); npBusy = false; render(); }, 0); } }
    // Majburiy talaffuz mashqi: tugamaguncha boshqa bo'limlar yopiq (faqat mashq, sozlamalar, o'qituvchi paneli)
    { const gt = prGate(); if (gt && ['pron', 'settings', 'teacher', 'parent', 'cert', 'dars'].indexOf(r.name) < 0) { if (!prGate.warned || Date.now() - prGate.warned > 4000) { toast('🎤 Avval ustoz bergan majburiy talaffuz mashqini bajaring', 'warn'); prGate.warned = Date.now(); } go('pron', gt.code); return; } }
    if (r.name !== 'qd' && typeof QD !== 'undefined' && QD && QD.phase !== 'wait') qdLeave();
    if (lastRoute && lastRoute !== r.name) openModals.slice().forEach((m) => { try { m.close(); } catch (e) {} });
    lastRoute = r.name; document.body.dataset.route = r.name;
    if (r.name !== 'game' && G && !G.done) stopTimer();
    if (r.name !== 'review') FL = null;
    document.body.classList.toggle('in-game', r.name === 'game' || r.name === 'drill');
    $$('#nav button').forEach((b) => b.classList.toggle('active', b.dataset.go === r.name || (r.name === 'setup' && b.dataset.go === 'home') || (r.name === 'data' && b.dataset.go === 'settings')));
    if (r.name !== 'game') releaseWake();
    const app = $('#app');
    app.innerHTML = '';
    const v = document.createElement('div'); v.className = 'view'; app.appendChild(v);
    const fn = { home: vHome, setup: vSetup, game: vGame, vocab: vVocab, review: vReview, data: vData, settings: vSettings, profile: vProfile, drill: vDrill, online: vOnline, teacher: vTeacher, join: vJoin, hw: vHw, cert: vCert, dog: vDog, ch: vCh, read: vRead, gifts: vGifts, house: vHouse, friends: vFriends, parent: vParent, voice: vVoice, map: vMap, qd: vQd, zt: vZt, ztr: vZtr, ztm: vZtm, dc: vDc, td: vTd, sheet: vSheet, wrap: vWrap, pron: vPron, cnname: vCnName, listen: vListen, lessons: vLessons, dars: vDars, pinyin: vPinyin, tovush: vTovush, jadval: vJadval }[r.name] || vHome;
    fn(v, r.arg); bindAccount(v); bindUiLang(v);
    window.scrollTo(0, 0);
  }

  /* ================= Bosh sahifa ================= */
  function vHome(v) {
    const p = me();
    const td = todayAct(), g = goal(), st = streak(), L = lvlInfo(ST.xp);
    const acc = ST.totalMoves ? Math.round((ST.totalPairs / ST.totalMoves) * 100) : 0;
    const mist = mistakeIds().length, due = dueIds().length;
    const target = p ? p.target : 1;
    const hr = new Date().getHours();
    const hello = hr < 5 ? 'Xayrli tun' : hr < 12 ? 'Xayrli tong' : hr < 18 ? 'Xayrli kun' : 'Xayrli kech';
    v.innerHTML =
      '<section class="hero me-hero">' +
      '<div class="me-top"><button class="avatar big" id="hAv" title="Profil">' + esc(p ? p.avatar : '🐼') + '</button>' +
      '<div class="me-name"><span>' + hello + ',</span><b>' + esc(p ? p.name : 'O\'quvchi') + '</b><div class="me-badges"><span class="pill">🔥 ' + st + ' kun</span><span class="pill">⭐ ' + L.l + '-daraja</span><span class="pill">📚 ' + learnedCount() + ' so\'z</span>' + ((ST.giftLog || []).length ? '<span class="pill gift-pill' + (giftNew() ? ' new' : '') + '" data-q="gifts">🎁 ' + (giftNew() ? giftNew() + ' yangi' : ST.giftLog.length) + '</span>' : '') + '</div></div>' +
      '<div class="goal-ring" title="Bugungi maqsad">' + ring(td.pairs / g, 92, 9, Math.min(999, td.pairs) + '/' + g) + '<span>bugun</span></div></div>' +
      '<div class="xpbar"><div class="xpbar-t"><span>XP ' + ST.xp + '</span><span>' + L.cur + ' / ' + L.need + ' → ' + (L.l + 1) + '-daraja</span></div><div class="xpbar-b"><i style="width:' + L.pct + '%"></i></div></div>' +
      '<div class="row" style="margin-top:16px"><button class="btn lg hero-btn" id="hGo">' + IC.play + ' Davom ettirish · HSK ' + target + '</button>' + '<button class="btn lg hero-btn2" id="hOn">👥 Onlayn</button>' + (mist ? '<button class="btn lg hero-btn2" id="hMis">' + IC.target + ' ' + mist + '</button>' : '') + '</div>' +
      '</section>' + '<div class="install tg-ask" id="tgAsk" style="display:none"></div>' +
      (remDue() ? '<div class="install remind"><div class="ic">🔔</div><div><b>Bugun hali mashq qilmadingiz</b><div class="small muted">5 daqiqa ajrating — ' + goal() + ' juftlik maqsad sizni kutmoqda' + (st ? ', 🔥 ' + st + ' kunlik seriyani uzmang' : '') + '</div></div><button class="btn primary sm" id="remGo">Boshlash</button></div>' : '') +
      (due ? '<div class="install due"><div class="ic">📅</div><div><b>Bugungi takrorlash: ' + due + ' ta so\'z</b><div class="small muted">Unutishdan oldin takrorlang — Leitner usuli (1, 2, 4, 7, 15 kun)</div></div><button class="btn primary sm" id="dueGo">Boshlash</button></div>' : '') +
      (p && p.group ? '<div class="install grp" id="hGrp"><div class="ic">👥</div><div><b>' + esc(p.group.name) + '</b><div class="small muted" id="hGrpT">Uyga vazifalar va haftalik reyting</div></div><button class="btn sm ghost" id="hArch" title="Dars arxivi">📚</button><button class="btn sm" id="hGrpGo">Ochish</button></div>' : '') +
      annCardHTML() + '<div id="zmBox"></div>' + pollCardHTML() + wrapBannerHTML() + eventBannerHTML() + dailyCardHTML() + chestHTML() + prCardHTML() + tdCardHTML() + voiceCardHTML() + battleCardHTML() + predMiniHTML() + notifBannerHTML() +
      (!ST.games && !ST.xp && !(p && p.backup) ? '<div class="install"><div class="ic">📱</div><div><b>Telefon almashtirdingizmi?</b><div class="small muted">Eski natijalaringizni tiklash kodi bilan qaytaring</div></div><button class="btn sm" id="hRestore">Tiklash</button></div>' : '') +
      installBanner() +
      '<div class="section-title"><h2>HSK darajasini tanlang</h2></div>' +
      '<div class="levels" id="levels"></div>' +
      '<div class="section-title"><h2>Tezkor</h2></div>' +
      '<div class="quick">' + dcCardHTML() + listenCardHTML() +
      '<div class="card-ui" data-q="online"><div class="ic" style="font-size:22px">👥</div><div><b>Onlayn o\'yin</b><div class="muted small">Poyga, ⚔️ duel yoki sinf viktorinasi</div></div></div>' +
      '<a class="card-ui" href="https://umidjon-userbot.github.io/DoggyGames/" target="_blank" rel="opener"><div class="ic" style="font-size:22px">🏹</div><div><b>Doggy o\'yinlari</b><div class="muted small">Zerikdingizmi? Xitoy afsonalari asosida 10 ta o\'yin, HSK 1–5</div></div></a>' +
      '<div class="card-ui" data-q="read"><div class="ic" style="font-size:22px">📖</div><div><b>O\'qish va tinglash</b><div class="muted small">Qisqa hikoyalar va dialoglar, savollar bilan</div></div></div>' +
      ((window.HSK_PINYIN || []).length ? '<div class="card-ui" data-q="pinyin"><div class="ic" style="font-size:22px">🔤</div><div><b>Pinyin kursi</b><div class="muted small">' + (window.HSK_PINYIN || []).length + ' dars · tonlar, tovushlar, eshitish mashqlari</div></div></div>' : '') +
      (window.HSKJadval ? '<div class="card-ui" data-q="jadval"><div class="ic" style="font-size:22px">🗂</div><div><b>Pinyin jadvali</b><div class="muted small">Barcha bo\'g\'inlar 4 ohangda, o\'yin va ovoz solishtirish bilan</div></div></div>' : '') +
      (jfAll().length ? '<div class="card-ui" data-q="tovush"><div class="ic" style="font-size:22px">👂</div><div><b>O\'xshash tovushlar</b><div class="muted small">zh/z, sh/s, n/ng: qulog\'ingizni sinang</div></div></div>' : '') +
      '<div class="card-ui" data-act="chengyu"><div class="ic" style="font-size:22px">🀄</div><div><b>Chengyu o\'yini</b><div class="muted small">' + (window.HSK_CHENGYU || []).length + ' ta mashhur ibora va ularning hikoyasi</div></div></div>' +
      '<div class="card-ui" data-q="ch"><div class="ic" style="font-size:22px">🤝</div><div><b>Do\'stga chaqiruv</b><div class="muted small">10 savol — havolani yuboring, kim ko\'p topadi?</div></div></div>' +
      (zlList().length ? '<div class="card-ui" data-q="zt"><div class="ic" style="font-size:22px">📝</div><div><b>Dars testlari</b><div class="muted small">Laoshi Zhuli · ' + zlList().length + ' ta mavzu testi (HSK ' + Array.from(new Set(zlList().map((x) => x.level))).join(', ') + ')</div></div></div>' : '') +
      '<div class="card-ui adv-q" data-q="map"><div class="ic" style="font-size:22px">🗺</div><div><b>Doggy sarguzashti</b><div class="muted small">' + (advState().c >= CITIES.length ? '🏆 Butun Xitoy aylanildi!' : CITIES[advState().c].ic + ' ' + CITIES[advState().c].zh + ' ' + CITIES[advState().c].uz + ' · ' + advState().c + '/' + CITIES.length + ' shahar') + '</div></div></div>' +
      '<div class="card-ui" data-q="friends"><div class="ic" style="font-size:22px">⚔️</div><div><b>Jonli duel</b><div class="muted small">Guruhdoshing bilan 10 savollik bellashuv</div></div></div>' +
      '<div class="card-ui" data-q="dog"><div class="ic" style="font-size:22px">🐶</div><div><b>Doggy</b><div class="muted small">' + dogStage().name + ' · 🦴 ' + (dogState().bones || 0) + ' · kiyimlar do\'koni</div></div></div>' +
      '<div class="card-ui" data-q="profile"><div class="ic">' + IC.user + '</div><div><b>Mening natijalarim</b><div class="muted small">' + ST.games + ' o\'yin · ' + (ST.totalMoves ? acc + '% aniqlik' : 'hali o\'ynalmagan') + ' · ' + Object.keys(ST.ach).length + '/' + ACH.length + ' yutuq</div></div></div>' +
      '<div class="card-ui" data-q="review"><div class="ic red">' + IC.target + '</div><div><b>Takrorlash</b><div class="muted small">' + (mist ? mist + ' ta so\'z takrorlashni kutmoqda' : 'Kartochkalar va Leitner qutilari') + '</div></div></div>' +
      '<div class="card-ui" data-q="vocab"><div class="ic green">' + IC.book + '</div><div><b>Lug\'at</b><div class="muted small">Qidirish, tinglash, tahrirlash</div></div></div>' +
      (p && p.group && !LS.get('hskm_ch_ok_' + sidOf(p), 0) ? '<div class="card-ui tg-card" data-q="chrw"><div class="ic tg">✈️</div><div><b>Telegram kanalimiz</b><div class="muted small">🎁 Obuna bo\'ling — +200 XP va nishon</div></div></div>' :
      '<a class="card-ui tg-card" href="' + TG_URL + '" target="_blank" rel="noopener"><div class="ic tg">✈️</div><div><b>Telegram kanalimiz</b><div class="muted small">@xiaogou_hsk — har kuni yangi so\'zlar va viktorina</div></div></a>') +
      '</div>';
    const lv = $('#levels', v);
    LEVELS.forEach((Lv) => {
      const ws = levelWords(Lv);
      const lrn = ws.filter((w) => ST.learned[w.id]).length;
      const pct = ws.length ? Math.round((lrn / ws.length) * 100) : 0;
      const bests = Object.keys(SIZES).map((k) => ST.best['L' + Lv + '-' + k]).filter(Boolean);
      const best = bests.length ? Math.max.apply(null, bests.map((b) => b.score)) : null;
      const hasUz = ws.some((w) => w.uz);
      const b = document.createElement('button');
      const lk = !lvAllowed(Lv);
      b.className = 'level-card' + (Lv === target ? ' mine' : '') + (lk ? ' locked' : '');
      b.disabled = !ws.length;
      b.innerHTML = '<span class="deco">' + ['一', '二', '三', '四', '五', '六'][Lv - 1] + '</span>' + (Lv === target ? '<span class="badge tag">mening darajam</span>' : '') +
        '<span class="lv">HSK</span><span class="big">' + Lv + '</span>' +
        '<span class="meta"><b>' + ws.length + '</b> ta so\'z · ' + lessonsOf(Lv).length + ' ' + lessonWord(Lv) + (hasUz ? '' : '<br><span class="small">faqat inglizcha tarjima</span>') + '</span>' +
        '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="small muted">' + lrn + ' ta o\'rganildi (' + pct + '%)' + (best != null ? ' · 🏆 ' + best : '') + '</span>';
      if (lk) b.insertAdjacentHTML('beforeend', '<span class="lock-tag">🔒 ustoz ruxsati kerak</span>');
      b.onclick = () => (lk ? toast('🔒 HSK ' + Lv + ' — o\'qituvchingiz hali ruxsat bermagan', 'warn') : go('setup', Lv));
      lv.appendChild(b);
    });
    $$('[data-q]', v).forEach((c) => (c.onclick = () => go(c.dataset.q)));
    $$('[data-q="chrw"]', v).forEach((c) => (c.onclick = () => { window.__chGo = 1; go('profile'); }));
    $$('[data-wrap]', v).forEach((c) => (c.onclick = () => { LS.set(c.dataset.k, 1); go('wrap', c.dataset.wrap); }));
    $('#hAv', v).onclick = () => go('profile');
    $('#hGo', v).onclick = () => {
      const ls = (S.lastLessons[target] || []).filter((x) => lessonsOf(target).some((l) => l[0] === x));
      startGame({ level: target, lessons: ls, types: Object.assign({}, S.types), mode: S.mode, size: S.size, teams: false, mistakesOnly: false });
    };
    const hm = $('#hMis', v); if (hm) hm.onclick = () => go('review');
    $('#hOn', v).onclick = () => go('online');
    const rg = $('#remGo', v); if (rg) rg.onclick = () => $('#hGo', v).click();
    $$('[data-act="chengyu"]', v).forEach((c) => (c.onclick = () => startDrill('chengyu', { level: null, label: '🀄 Chengyu' })));
    $$('[data-go-dog]', v).forEach((c) => (c.onclick = () => go('dog')));
    const hRs = $('#hRestore', v); if (hRs) hRs.onclick = restoreDialog;
    const dg = $('#dueGo', v); if (dg) dg.onclick = () => startDrill('due', { level: null, label: '📅 Bugungi takrorlash' });
    const ha = $('#hArch', v); if (ha) ha.onclick = () => go('lessons');
    const hg = $('#hGrpGo', v); if (hg) { hg.onclick = () => go('profile'); sbRpc('group_homework', { p_code: p.group.code, p_sid: sidOf(p) }).then((hws) => { const open = hws.filter((h) => { const d = hwDone(h.code); return h.tasks.some((t, i) => !d[i]) && (!h.due || h.due >= dayKey()); }); const t = $('#hGrpT'); if (t && open.length) { t.innerHTML = '📝 <b>' + open.length + ' ta uyga vazifa</b> kutmoqda'; hg.className = 'btn primary sm'; hg.textContent = 'Vazifa'; hg.onclick = () => go('hw', open[0].code); } }).catch(() => {}); }
    bindInstall(v);
    const nb = $('#nfGo', v); if (nb) nb.onclick = enableNotif;
    const eg = $('#evGo', v); if (eg) eg.onclick = openEnvelope;
    bindChest(v); fetchAccess(false);
    loadVoiceCard(v); loadTdCard(v); loadPrCard(v); tgAsk(v); loadPollCard(v); loadBattle(v); loadAnn(v); loadZmiss(v);
    $$('[data-pred]', v).forEach((c) => (c.onclick = () => { window.__predGo = 1; go('profile'); }));
    const nx = $('#nfX', v); if (nx) nx.onclick = () => { LS.set('hskm_nonotif', dayKey()); render(); };
    checkGifts(false);
  }

  /* ---- Telefonga o'rnatish taklifi ---- */
  const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function installBanner() {
    if (isStandalone() || LS.get('hskm_noinstall', false) || !/^https?:$/.test(location.protocol)) return '';
    if (installEvt) return '<div class="install"><div class="ic">📲</div><div><b>Telefonga o\'rnating</b><div class="small muted">Ilova bosh ekranda turadi va internetsiz ochiladi</div></div><button class="btn primary sm" id="inB">O\'rnatish</button><button class="icon-btn ghost" id="inX" aria-label="Yopish">✕</button></div>';
    if (isIOS()) return '<div class="install"><div class="ic">📲</div><div><b>iPhone\'ga o\'rnatish</b><div class="small muted">Safari\'da <b>Ulashish ⬆︎</b> → <b>"Bosh ekranga qo\'shish"</b> ni bosing</div></div><button class="icon-btn ghost" id="inX" aria-label="Yopish">✕</button></div>';
    return '';
  }
  function bindInstall(v) {
    const b = $('#inB', v), x = $('#inX', v);
    if (b) b.onclick = async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; render(); };
    if (x) x.onclick = () => { LS.set('hskm_noinstall', true); render(); };
  }

  /* ================= Profil ================= */
  function profileForm(p, first) {
    return new Promise((resolve) => {
      const d = p || { name: '', avatar: AVATARS[Math.floor(Math.random() * 8)], goal: 30, target: 1 };
      let av = d.avatar, gl = d.goal, tg = d.target;
      const m = modal('<h2>' + (first ? 'Xush kelibsiz! 👋' : p ? 'Profilni tahrirlash' : 'Yangi o\'quvchi') + '</h2>' +
        (first ? '<p class="muted">Natijalaringiz, kunlik maqsad va yutuqlaringiz shu profilda saqlanadi. Bitta qurilmada bir nechta o\'quvchi bo\'lishi mumkin.</p>' : '') +
        '<label class="field" style="margin-top:12px">Ismingiz<input class="input" id="pfN" maxlength="24" value="' + esc(d.name) + '" placeholder="Masalan: Umid"' + (d.zsid ? ' readonly' : ' autofocus') + '></label>' + (d.zsid ? '<p class="small muted" style="margin:4px 0 0">Ism Laoshi Zhuli\'dan olinadi — o\'zgartirish uchun o\'qituvchingizga ayting.</p>' : '') +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Avatar</p><div class="av-grid" id="pfA">' + AVATARS.map((a) => '<button class="avatar" data-a="' + a + '">' + a + '</button>').join('') + '</div>' +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Kunlik maqsad (juft so\'z)</p><div class="seg" id="pfG">' + GOALS.map((x) => '<button data-g="' + x + '">' + x + '</button>').join('') + '</div>' +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Qaysi darajani o\'qiyapsiz?</p><div class="seg" id="pfT">' + LEVELS.map((x) => '<button data-t="' + x + '"' + (lvAllowed(x) ? '' : ' disabled title="Ustoz ruxsati kerak"') + '>' + (lvAllowed(x) ? '' : '🔒') + 'HSK ' + x + '</button>').join('') + '</div>' +
        '<div class="actions">' + (first ? '' : '<button class="btn" data-a="c">Bekor qilish</button>') + '<button class="btn primary" data-a="ok">' + (first ? 'Boshlash' : 'Saqlash') + '</button></div>', { sticky: !!first, onClose: () => resolve(null) });
      const sync = () => {
        $$('#pfA .avatar', m.el).forEach((b) => b.classList.toggle('active', b.dataset.a === av));
        $$('#pfG button', m.el).forEach((b) => b.classList.toggle('active', +b.dataset.g === gl));
        $$('#pfT button', m.el).forEach((b) => b.classList.toggle('active', +b.dataset.t === tg));
      };
      $$('#pfA .avatar', m.el).forEach((b) => (b.onclick = () => { av = b.dataset.a; sync(); }));
      $$('#pfG button', m.el).forEach((b) => (b.onclick = () => { gl = +b.dataset.g; sync(); }));
      $$('#pfT button', m.el).forEach((b) => (b.onclick = () => { tg = +b.dataset.t; sync(); }));
      sync();
      const c = m.el.querySelector('[data-a="c"]'); if (c) c.onclick = () => m.close();
      m.el.querySelector('[data-a="ok"]').onclick = () => {
        const name = d.zsid ? d.name : ($('#pfN', m.el).value.trim() || 'O\'quvchi');
        const out = Object.assign({}, d, { name, avatar: av, goal: gl, target: tg });
        resolve(out); m.el.parentNode && m.el.parentNode.remove(); openModals = openModals.filter((x) => x.el !== m.el);
      };
    });
  }
  async function newProfile(first) {
    const p = await profileForm(null, first);
    if (!p) return false;
    p.id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); p.created = Date.now();
    P.list.push(p); P.active = p.id; saveP(); loadST(); G = null;
    return true;
  }
  function switchProfile(id) { P.active = id; saveP(); loadST(); G = null; FL = null; toast('Profil: ' + me().name, 'ok'); }
  function vProfile(v) {
    const p = me(); if (!p) { go('home'); return; }
    const L = lvlInfo(ST.xp), st = streak();
    const acc = ST.totalMoves ? Math.round((ST.totalPairs / ST.totalMoves) * 100) : 0;
    const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const wd = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
    const maxP = Math.max(goal(), ...days.map((d) => (ST.days[dayKey(d)] || {}).pairs || 0));
    const weekPairs = days.reduce((a, d) => a + ((ST.days[dayKey(d)] || {}).pairs || 0), 0);
    // 12 haftalik faollik xaritasi
    const heat = []; const start = new Date(); start.setDate(start.getDate() - 83 - ((start.getDay() + 6) % 7 === 6 ? 0 : 0));
    for (let i = 83; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const n = (ST.days[dayKey(d)] || {}).pairs || 0; heat.push('<i class="h' + (n === 0 ? 0 : n < goal() / 3 ? 1 : n < goal() ? 2 : 3) + '" title="' + dayKey(d) + ': ' + n + ' juft"></i>'); }
    v.innerHTML =
      '<div class="card-ui prof-head"><div class="avatar xl">' + esc(p.avatar) + '</div><div style="flex:1;min-width:0"><h2>' + esc(p.name) + '</h2>' + (p.cn ? '<div class="cn-tag" data-q="cnname">🏮 <b data-noi18n>' + esc(p.cn.s + p.cn.g) + '</b> ' + esc(p.cn.sp + ' ' + p.cn.gp) + '</div>' : '') + '<div class="muted small">HSK ' + p.target + ' o\'quvchisi · kunlik maqsad ' + p.goal + ' juft · ' + new Date(p.created || Date.now()).toLocaleDateString() + ' dan beri</div>' +
      '<div class="xpbar" style="margin-top:10px"><div class="xpbar-t"><span><b>' + L.l + '-daraja</b> · ' + ST.xp + ' XP</span><span>' + L.cur + '/' + L.need + '</span></div><div class="xpbar-b"><i style="width:' + L.pct + '%"></i></div></div></div>' +
      '<button class="icon-btn" id="pEd" aria-label="Tahrirlash">' + IC.edit + '</button></div>' +
      nyGoalHTML() +
      '<div class="tiles">' +
      '<div class="tile"><b>🔥 ' + st + '</b><span>kun ketma-ket</span></div><div class="tile"><b>🏅 ' + (ST.bestStreak || 0) + '</b><span>eng uzun seriya</span></div>' +
      '<div class="tile"><b>📚 ' + learnedCount() + '</b><span>o\'rganilgan so\'z</span></div><div class="tile"><b>🎮 ' + ST.games + '</b><span>o\'yin</span></div>' +
      '<div class="tile"><b>🎯 ' + (ST.totalMoves ? acc + '%' : '—') + '</b><span>o\'rtacha aniqlik</span></div><div class="tile"><b>⏱ ' + Math.round((ST.totalTime || 0) / 60) + '</b><span>daqiqa o\'yin</span></div>' +
      '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3 class="row" style="justify-content:space-between"><span>Shu hafta</span><span class="small muted">' + weekPairs + ' juft</span></h3><div class="week">' +
      days.map((d) => { const n = (ST.days[dayKey(d)] || {}).pairs || 0; return '<div class="wk' + (dayKey(d) === dayKey() ? ' today' : '') + (n >= goal() ? ' done' : '') + '"><span class="n">' + (n || '') + '</span><div class="col"><i style="height:' + Math.round((n / maxP) * 100) + '%"></i><em style="bottom:' + Math.round((goal() / maxP) * 100) + '%"></em></div><span>' + wd[d.getDay()] + '</span></div>'; }).join('') +
      '</div><p class="small muted" style="margin:8px 0 0">Chiziq — kunlik maqsad (' + goal() + ' juft). Yashil ustun — maqsad bajarilgan kun.</p></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>So\'nggi 12 hafta</h3><div class="heat">' + heat.join('') + '</div></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>Darajalar bo\'yicha</h3>' + LEVELS.filter((x) => levelWords(x).length).map((x) => { const ws = levelWords(x), n = ws.filter((w) => ST.learned[w.id]).length, pc = Math.round((n / ws.length) * 100); return '<div class="lvrow"><b>HSK ' + x + '</b><div class="bar"><i style="width:' + pc + '%"></i></div><span class="small muted">' + n + '/' + ws.length + '</span>' + (pc >= 90 ? '<button class="btn sm primary" data-cert="' + x + '">🎓</button>' : '') + '</div>'; }).join('') + '<p class="small muted" style="margin:8px 0 0">🎓 Darajadagi so\'zlarning 90% ini o\'rgansangiz — QR kodli sertifikat olasiz.</p></div>' +
      predSectionHTML() + groupCardHTML() + backupCardHTML() + '<div class="install cn-link" style="margin-top:14px;cursor:pointer" data-q="cnname"><div class="ic">🏮</div><div><b>' + (p.cn ? 'Xitoycha ismim: <span data-noi18n>' + esc(p.cn.s + p.cn.g) + '</span>' : 'Xitoycha ism tanlang') + '</b><div class="small muted">' + (p.cn ? esc(p.cn.sp + ' ' + p.cn.gp) + ' · kartani ulashing' : 'Qizlar va o\'g\'il bolalar uchun ma\'noli ismlar — haqiqiy ismingiz o\'zgarmaydi') + '</div></div><button class="btn sm' + (p.cn ? '' : ' primary') + '">' + (p.cn ? 'Ochish' : 'Tanlash') + '</button></div>' + '<div class="install wrap-link" style="margin-top:14px;cursor:pointer" data-q="wrap"><div class="ic">🎉</div><div><b>Mening yakun kartam</b><div class="small muted">Boshlaganimdan beri / shu oy / shu yil — chiroyli rasm, do\'stlarga ulashing</div></div><button class="btn sm primary">Ochish</button></div>' +
      '<div class="install gift-link" style="margin-top:10px;cursor:pointer" data-q="gifts"><div class="ic">🎁</div><div><b>Mening sovg\'alarim</b><div class="small muted">' + ((ST.giftLog || []).length ? ST.giftLog.length + ' ta sovg\'a · ' + (ST.badges || []).length + ' ta nishon' + (giftNew() ? ' · <b>' + giftNew() + ' yangi</b>' : '') : 'Ustozlardan kelgan sovg\'alar va nishonlar shu yerda') + '</div></div><button class="btn sm">Ochish</button></div>' + (p.group ? '<div class="install" style="margin-top:10px"><div class="ic">👪</div><div><b>Ota-onamga ko\'rsatish</b><div class="small muted">Qancha mashq qilganingiz, vazifalar va nishonlar — havola orqali</div></div><button class="btn sm" id="pParent">Ulashish</button></div>' : '') +
      (p.group ? '<div class="install stg-card" id="stgCard" style="margin-top:10px"><div class="ic">📲</div><div><b>Telegram bot</b><div class="small muted">Yuklanmoqda…</div></div></div>' : '') +
      (p.group ? '<div class="install ch-card" id="chCard" style="margin-top:10px"><div class="ic">📣</div><div><b>Kanalga obuna sovg\'asi</b><div class="small muted">Yuklanmoqda…</div></div></div>' : '') +
      (p.group ? '<div class="install bd-card" id="bdCard" style="margin-top:10px"><div class="ic">🎂</div><div><b>Tug\'ilgan kunim</b><div class="small muted">Yuklanmoqda…</div></div></div>' : '') +
      '<div class="section-title"><h2>Yutuqlar</h2><span class="muted small">' + Object.keys(ST.ach).length + ' / ' + ACH.length + '</span></div>' +
      '<div class="ach">' + ACH.map(([id, ic, name, desc]) => '<div class="a' + (ST.ach[id] ? ' on' : '') + '" title="' + esc(desc) + '"><div class="ai">' + ic + '</div><b>' + esc(name) + '</b><span>' + esc(desc) + '</span></div>').join('') + '</div>' +
      (isStudentAuth() ? accountCardHTML() : '<div class="section-title"><h2>O\'quvchilar</h2><button class="btn sm primary" id="pNew">' + IC.plus + ' Yangi</button></div>' +
      '<div class="vlist">' + P.list.map((x) => { const s2 = x.id === P.active ? ST : LS.get('hskm_stats_' + x.id, {}); return '<div class="vrow' + (x.id === P.active ? ' cur' : '') + '"><div class="avatar">' + esc(x.avatar) + '</div><div class="m"><div class="u">' + esc(x.name) + (x.id === P.active ? ' <span class="badge">faol</span>' : '') + '</div><div class="e">HSK ' + x.target + ' · ' + (s2.games || 0) + ' o\'yin · ' + (s2.xp || 0) + ' XP · ' + Object.keys(s2.learned || {}).length + ' so\'z</div></div><div class="acts">' + (x.id !== P.active ? '<button data-sw="' + x.id + '" aria-label="Tanlash">' + IC.play + '</button>' : '') + '<button data-ex="' + x.id + '" aria-label="Eksport">' + IC.down + '</button><button data-del="' + x.id + '" aria-label="O\'chirish">' + IC.trash + '</button></div></div>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="pIm">' + IC.up + ' Natijalarni import qilish</button><input type="file" id="pImF" accept=".json,application/json" class="hidden"></div>' +
      '<p class="small muted">Eksport — o\'quvchining natijalarini faylga saqlaydi. Shu faylni boshqa qurilmada import qilib, davom ettirish mumkin.</p>');
    bindGroupCard(v); bindBackupCard(v); bindAccount(v); bindPred(v);
    if (window.__predGo) { window.__predGo = 0; const pc = $('#predCard', v); if (pc) setTimeout(() => pc.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
    $$('[data-q="gifts"]', v).forEach((c) => (c.onclick = () => go('gifts')));
    $$('[data-q="wrap"]', v).forEach((c) => (c.onclick = () => go('wrap')));
    $$('[data-q="cnname"]', v).forEach((c) => (c.onclick = () => go('cnname')));
    const pp = $('#pParent', v); if (pp) pp.onclick = () => shareParent(() => sbRpc('parent_link_self', { p_sid: sidOf(p) }), p.name);
    loadStgCard(v); loadChCard(v); loadBdCard(v);
    if (window.__chGo) { window.__chGo = 0; const cc = $('#chCard', v); if (cc) setTimeout(() => cc.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250); }
    if (isStudentAuth()) { $('#pEd', v).onclick = async () => { const np = await profileForm(p, false); if (!np) return; Object.assign(p, np); saveP(); render(); }; $$('[data-cert]', v).forEach((b) => (b.onclick = () => getCert(+b.dataset.cert))); return; }
    $$('[data-cert]', v).forEach((b) => (b.onclick = () => getCert(+b.dataset.cert)));
    $('#pEd', v).onclick = async () => { const np = await profileForm(p, false); if (!np) return; Object.assign(p, np); saveP(); render(); };
    $('#pNew', v).onclick = async () => { if (await newProfile(false)) { toast('Yangi profil yaratildi', 'ok'); render(); } };
    $$('[data-sw]', v).forEach((b) => (b.onclick = () => { switchProfile(b.dataset.sw); render(); }));
    $$('[data-ex]', v).forEach((b) => (b.onclick = () => {
      const x = P.list.find((y) => y.id === b.dataset.ex), s2 = x.id === P.active ? ST : LS.get('hskm_stats_' + x.id, {});
      download('hsk-natija-' + x.name.replace(/[^\wА-Яа-яЁёʻ'’-]+/g, '_') + '-' + dayKey() + '.json', JSON.stringify({ app: 'HSK Xotira O\'yini', kind: 'profile', format: 1, profile: x, stats: s2 }, null, 1), 'application/json');
    }));
    $$('[data-del]', v).forEach((b) => (b.onclick = async () => {
      const x = P.list.find((y) => y.id === b.dataset.del);
      if (!(await confirmBox('Profilni o\'chirish', '<b>' + esc(x.name) + '</b> va uning barcha natijalari o\'chiriladi. Kerak bo\'lsa, avval eksport qiling.', 'O\'chirish', true))) return;
      P.list = P.list.filter((y) => y.id !== x.id); localStorage.removeItem('hskm_stats_' + x.id);
      if (P.active === x.id) { P.active = P.list[0] ? P.list[0].id : null; }
      saveP(); loadST();
      if (!P.active) { if (isStudentAuth()) AUTH.v = null; go('home'); render(); } else render();
    }));
    const fi = $('#pImF', v);
    $('#pIm', v).onclick = () => fi.click();
    fi.onchange = () => {
      const f = fi.files[0]; fi.value = ''; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const d = JSON.parse(String(rd.result));
          if (d.kind !== 'profile' || !d.profile || !d.stats) throw new Error('Bu natijalar fayli emas');
          const np = Object.assign({}, d.profile, { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }); delete np.sid; delete np.certs;
          P.list.push(np); LS.set('hskm_stats_' + np.id, d.stats); saveP();
          toast(np.name + ' profili qo\'shildi', 'ok'); render();
        } catch (e) { toast('Import xatosi: ' + e.message, 'bad'); }
      };
      rd.readAsText(f, 'utf-8');
    };
  }

  /* ================= O'yin sozlash ================= */
  function selectPool(cfg) {
    let pool = cfg.ids ? cfg.ids.map((id) => byId.get(id)).filter(Boolean) : words.filter((w) => w.level === cfg.level);
    if (!cfg.ids && cfg.lessons && cfg.lessons.length) { const ls = new Set(cfg.lessons); pool = pool.filter((w) => w.lessons.some((l) => ls.has(l))); }
    pool = pool.filter((w) => cfg.types[w.type || 'w'] !== false);
    if (cfg.mistakesOnly) pool = pool.filter((w) => ST.mistakes[w.id] > 0);
    if (cfg.mode === 'pinyin') pool = pool.filter((w) => w.pinyin);
    else pool = pool.filter((w) => MN(w));
    return pool;
  }
  function vSetup(v, arg) {
    // #setup/2 yoki #setup/2.5,6 — daraja va darslar (dars xulosasidagi «So'zlarni mashq qilish» havolasi)
    // #setup/2.5p2 — 5-darsning 2-qismi (darslik matnlari bo'yicha, js/parts.js) → to'g'ridan-to'g'ri o'yin
    const pm = String(arg || '').match(/^([1-6])\.(\d+)p(\d)$/);
    if (pm) {
      const PL = +pm[1], hz = ((window.HSK_PARTS || {})[pm[1] + '.' + pm[2]] || [])[pm[3] - 1];
      const ids = hz && lvAllowed(PL) ? (hwWordIds({ words: hz, level: PL }) || []) : [];
      if (ids.length >= 4) { startGame({ ids, level: PL, lessons: [], types: { w: true, n: true, g: true }, mode: S.mode === 'listen' ? 'meaning' : S.mode, size: ids.length >= 12 ? 'hard' : ids.length >= 8 ? 'medium' : 'easy', teams: false, mistakesOnly: false, label: '📚 HSK ' + PL + ' · ' + pm[2] + '-dars, ' + pm[3] + '-qism' }); return; }
      arg = pm[1] + '.' + pm[2];
    }
    const sa = String(arg || '').split('.'), L = parseInt(sa[0], 10) || 1;
    const preLs = sa[1] ? sa[1].split(',').map(Number).filter((x) => x > 0) : null;
    if (!levelWords(L).length) { go('home'); return; }
    if (!lvAllowed(L)) { toast('🔒 HSK ' + L + ' — o\'qituvchingiz hali ruxsat bermagan', 'warn'); go('home'); return; }
    const sel = {
      level: L,
      lessons: (preLs || S.lastLessons[L] || []).filter((x) => lessonsOf(L).some((l) => l[0] === x)),
      types: Object.assign({}, S.types), mode: S.mode, size: S.size, teams: S.teams, mistakesOnly: false, act: S.act || 'memory'
    };
    const lessons = lessonsOf(L);
    const mistakeSet = new Set(mistakeIds());
    const lessonHasMistake = (l) => words.some((w) => w.level === L && w.lessons.includes(l) && mistakeSet.has(w.id));
    v.innerHTML =
      '<div class="game-head"><button class="icon-btn" id="bk" aria-label="Orqaga">' + IC.back + '</button>' +
      '<div class="title"><b>HSK ' + L + ' — o\'yinni sozlash</b><span>' + levelWords(L).length + ' ta so\'z, ' + lessons.length + ' ' + lessonWord(L) + '</span></div>' + (zlList().some((x) => x.level === L) ? '<button class="btn sm" id="zlGo">📝 Dars testlari</button>' : '') + '<button class="btn sm" id="shGo2" title="Yozish varag\'i">🖨</button></div>' +
      '<div class="setup">' +
      '<div class="card-ui"><h3>Mashq turi</h3><div class="act-grid" id="acts">' + Object.entries(ACTS).filter(([k, a]) => !a.hidden).map(([k, a]) => '<button class="act" data-k="' + k + '"><span class="ai">' + a.ic + '</span><b>' + a.name + '</b></button>').join('') + '</div><p class="small muted" id="actHint" style="margin:10px 0 0"></p></div>' +
      '<div class="card-ui"><h3><span>' + (L <= 3 ? 'Darslar' : L === 4 ? 'Darslar (新HSK教程 4; 21+ — darslikda yo\'q qo\'shimcha so\'zlar)' : 'To\'plamlar (50 tadan)') + '</span><span class="row"><button class="btn sm" id="lsAll">Hammasi</button><button class="btn sm ghost" id="lsNone">Tozalash</button></span></h3><div class="chips" id="lsChips"></div><p class="small muted" style="margin:10px 0 0">Hech narsa tanlanmasa — butun daraja. Qizil nuqta: shu darsda xato qilingan so\'z bor.</p></div>' +
      '<div class="card-ui" id="cSize"><h3>Qiyinlik darajasi</h3><div class="size-opts" id="sizes"></div></div>' +
      '<div class="card-ui" id="cMode"><h3>Kartalar turi</h3><div class="seg" id="modes"></div><p class="small muted" id="modeHint" style="margin:10px 0 0"></p></div>' +
      '<div class="card-ui"><h3>So\'z turlari</h3><div id="types"></div></div>' +
      '<div class="card-ui"><h3>Qo\'shimcha</h3>' +
      '<label class="switch" id="rowTeams"><div><div class="t">Sinf rejimi: 2 jamoa</div><div class="d">Navbatma-navbat o\'ynaladi, topgan jamoa yana yuradi</div></div><span class="toggle"><input type="checkbox" id="teams"><span></span></span></label>' +
      '<label class="switch"><div><div class="t">Faqat xato qilingan so\'zlar</div><div class="d" id="mistD"></div></div><span class="toggle"><input type="checkbox" id="mist"><span></span></span></label>' +
      '</div>' +
      '<div class="start-bar"><div><b id="avail"></b><div class="small muted" id="availD"></div></div><button class="btn primary lg" id="start">' + IC.play + ' Boshlash</button></div>' +
      '</div>';
    $('#bk', v).onclick = () => go('home');
    const zg = $('#zlGo', v); if (zg) zg.onclick = () => go('zt');
    $('#shGo2', v).onclick = () => go('sheet', L + (sel.lessons.length ? '.' + sel.lessons.slice().sort((a, b) => a - b).join(',') : ''));
    const chips = $('#lsChips', v);
    lessons.forEach(([l, n]) => {
      const c = document.createElement('button');
      c.className = 'chip' + (lessonHasMistake(l) ? ' has-mistake' : '');
      c.textContent = l + '-' + lessonWord(L);
      c.title = n + ' ta so\'z';
      c.dataset.l = l;
      c.onclick = () => { const i = sel.lessons.indexOf(l); if (i >= 0) sel.lessons.splice(i, 1); else sel.lessons.push(l); upd(); };
      chips.appendChild(c);
    });
    $('#lsAll', v).onclick = () => { sel.lessons = lessons.map((x) => x[0]); upd(); };
    $('#lsNone', v).onclick = () => { sel.lessons = []; upd(); };
    const sizes = $('#sizes', v);
    Object.entries(SIZES).forEach(([k, s]) => {
      const b = document.createElement('button');
      b.className = 'size-opt'; b.dataset.k = k;
      b.innerHTML = '<div class="mini" style="grid-template-columns:repeat(' + s.cols + ',9px)">' + '<i></i>'.repeat(s.cols * s.rows) + '</div><b>' + s.name + '</b><span>' + s.grid + ' · ' + s.pairs + ' juft</span>';
      b.onclick = () => { sel.size = k; upd(); };
      sizes.appendChild(b);
    });
    const modes = $('#modes', v);
    Object.entries(MODES).forEach(([k, m]) => {
      const b = document.createElement('button'); b.textContent = m.name; b.dataset.k = k;
      b.onclick = () => { sel.mode = k; upd(); };
      modes.appendChild(b);
    });
    const types = $('#types', v);
    Object.entries(TYPES).forEach(([k, name]) => {
      const n = words.filter((w) => w.level === L && (w.type || 'w') === k).length;
      if (!n) return;
      const lab = document.createElement('label'); lab.className = 'switch';
      lab.innerHTML = '<div><div class="t">' + name + '</div><div class="d">' + n + ' ta</div></div><span class="toggle"><input type="checkbox" data-t="' + k + '"><span></span></span>';
      types.appendChild(lab);
      const inp = lab.querySelector('input'); inp.checked = sel.types[k] !== false;
      inp.onchange = () => { sel.types[k] = inp.checked; upd(); };
    });
    $$('#acts .act', v).forEach((b) => (b.onclick = () => { sel.act = b.dataset.k; upd(); }));
    const teams = $('#teams', v), mist = $('#mist', v);
    teams.checked = !!sel.teams;
    teams.onchange = () => { sel.teams = teams.checked; upd(); };
    mist.onchange = () => { sel.mistakesOnly = mist.checked; upd(); };
    function upd() {
      $$('.chip', chips).forEach((c) => c.classList.toggle('active', sel.lessons.includes(+c.dataset.l)));
      $$('.size-opt', sizes).forEach((b) => b.classList.toggle('active', b.dataset.k === sel.size));
      $$('button', modes).forEach((b) => b.classList.toggle('active', b.dataset.k === sel.mode));
      $('#modeHint', v).textContent = { meaning: 'Bir karta — iyeroglif va pinyin, ikkinchisi — o\'zbekcha va inglizcha tarjima.', pinyin: 'Iyeroglifni uning pinyini bilan juftlang (tarjimasiz). O\'qishni mashq qilish uchun.', listen: 'Bir karta ochilganda so\'z ovozda o\'qiladi — uni iyeroglif kartasi bilan juftlang. Ovoz kerak.' }[sel.mode];
      const cfgNoM = Object.assign({}, sel, { mistakesOnly: false });
      const mCount = selectPool(cfgNoM).filter((w) => ST.mistakes[w.id] > 0).length;
      $('#mistD', v).textContent = mCount ? 'Tanlangan qismda ' + mCount + ' ta xato so\'z' : 'Tanlangan qismda xato so\'z yo\'q';
      mist.disabled = !mCount; if (!mCount) { mist.checked = false; sel.mistakesOnly = false; }
      $$('#acts .act', v).forEach((b) => b.classList.toggle('active', b.dataset.k === sel.act));
      $('#actHint', v).textContent = ACTS[sel.act].hint;
      $('#cSize', v).classList.toggle('hidden', sel.act !== 'memory');
      $('#cMode', v).classList.toggle('hidden', !['memory', 'speed'].includes(sel.act));
      $('#rowTeams', v).classList.toggle('hidden', sel.act !== 'memory');
      const pool = selectPool(sel);
      const need = SIZES[sel.size].pairs;
      const lsTxt = sel.lessons.length ? sel.lessons.length + ' ' + lessonWord(L) + ' tanlandi' : 'Butun daraja';
      if (sel.act === 'memory' || sel.act === 'speed') {
        $('#avail', v).textContent = pool.length + ' ta so\'z mavjud';
        $('#availD', v).textContent = lsTxt + (sel.act === 'memory' ? ' · har o\'yinda ' + Math.min(need, pool.length) + ' juft' : ' · 60 soniya, 6 juftdan');
        $('#start', v).disabled = pool.length < 2;
      } else {
        const n = drillCount(sel.act, sel), per = sel.act === 'write' ? 8 : 10;
        $('#avail', v).textContent = n + ' ta ' + (sel.act === 'build' ? 'iyeroglif' : 'so\'z') + ' mos keladi';
        $('#availD', v).textContent = lsTxt + ' · bir mashqda ' + Math.min(per, n) + ' ta';
        $('#start', v).disabled = n < 1;
      }
    }
    $('#start', v).onclick = () => {
      S.size = sel.size; S.mode = sel.mode; S.types = Object.assign({}, sel.types); S.teams = sel.teams; S.act = sel.act;
      S.lastLessons[L] = sel.lessons.slice().sort((a, b) => a - b); saveS();
      const cfg = Object.assign({}, sel, { lessons: S.lastLessons[L] });
      if (sel.act === 'memory') startGame(cfg);
      else if (sel.act === 'speed') startGame(Object.assign(cfg, { speed: true, size: 'easy', teams: false }));
      else startDrill(sel.act, cfg);
    };
    upd();
  }

  /* ================= O'yin ================= */
  function cardText(w) { return S.cardLang === 'en' || (S.cardLang !== 'both' && UIEN()) ? (w.en || w.uz) : (MN(w)); }
  function pickPairs(pool, n, mode) {
    const out = [], hz = new Set(), mean = new Set(), py = new Set();
    // So'nggi o'yinda chiqqan so'zlarni biroz orqaga suramiz
    const recent = new Set(LS.get('hskm_recent', []));
    const sorted = shuffle(pool).sort((a, b) => (recent.has(a.id) ? 1 : 0) - (recent.has(b.id) ? 1 : 0));
    for (const w of sorted) {
      if (out.length >= n) break;
      const m = fold(cardText(w));
      if (hz.has(w.hanzi)) continue;
      if (mode === 'meaning' && m && mean.has(m)) continue;
      if (mode === 'pinyin' && py.has(w._py)) continue;
      out.push(w); hz.add(w.hanzi); if (m) mean.add(m); py.add(w._py);
    }
    LS.set('hskm_recent', out.map((w) => w.id).slice(0, 40));
    return out;
  }
  function startGame(cfg) {
    const pool = selectPool(cfg);
    const want = SIZES[cfg.size].pairs;
    const pairs = pickPairs(pool, want, cfg.mode);
    if (pairs.length < 2) { toast('O\'yin uchun so\'z yetarli emas (kamida 2 ta kerak)', 'bad'); return; }
    if (pairs.length < want) toast('Bu tanlovda faqat ' + pairs.length + ' juft bor — o\'yin maydoni kichraytirildi', 'warn');
    const cards = [];
    pairs.forEach((w) => { cards.push({ wid: w.id, side: 'a' }); cards.push({ wid: w.id, side: 'b' }); });
    XP0 = ST.xp || 0;
    G = { cfg, pairs, cards: shuffle(cards), open: [], matched: new Set(), moves: 0, misses: 0, start: 0, elapsed: 0, timer: null, lock: false, team: 0, scores: [0, 0], missed: new Set(), done: false };
    if (cfg.speed) G.speed = { score: 0, combo: 0, maxCombo: 0, total: 0, found: [], used: new Set(pairs.map((w) => w.id)), pool };
    if (route().name === 'game') render(); else go('game');
  }
  function stopTimer() { if (G && G.timer) { clearInterval(G.timer); G.timer = null; if (G.start) { G.elapsed += (Date.now() - G.start) / 1000; G.start = 0; } } }
  function startTimer() { if (!G || G.timer || G.done) return; holdWake(); G.start = Date.now(); G.timer = setInterval(updStats, 500); }
  const elapsed = () => (G ? G.elapsed + (G.start ? (Date.now() - G.start) / 1000 : 0) : 0);
  document.addEventListener('visibilitychange', () => { if (!G || G.done || route().name !== 'game') return; if (document.hidden) stopTimer(); else if (G.moves || G.open.length) startTimer(); });

  function hanSize(h) { const n = Array.from(h.replace(/……/g, '…')).length; return n <= 1 ? 46 : n === 2 ? 36 : n === 3 ? 25 : n === 4 ? 19 : n <= 6 ? 15 : 12; }
  function faceHTML(c) {
    const w = byId.get(c.wid); const mode = G.cfg.mode;
    const kind = w.type === 'g' ? '<span class="f-kind">grammatika</span>' : w.type === 'n' ? '<span class="f-kind">ism / joy</span>' : '';
    const spk = '<span class="spk" role="button" tabindex="-1" aria-label="Talaffuz" data-spk="1">' + IC.spk + '</span>';
    const han = '<div class="f-han" style="--hs:' + hanSize(w.hanzi) + 'cqw">' + esc(w.hanzi) + '</div>';
    if (c.side === 'a') {
      if (mode === 'listen') return kind + '<div class="f-listen">' + IC.listen + '<span>Tinglang</span></div><div class="f-reveal hidden">' + han + '</div>' + spk;
      if (mode === 'pinyin') return kind + han + spk;
      return kind + han + '<div class="f-py toggleable">' + esc(w.pinyin) + '</div>' + spk;
    }
    if (mode === 'listen') return kind + han + '<div class="f-py toggleable">' + esc(w.pinyin) + '</div>';
    if (mode === 'pinyin') return '<div class="f-pybig" style="--ps:' + (w.pinyin.length > 12 ? 12 : w.pinyin.length > 8 ? 15 : 18) + 'cqw">' + esc(w.pinyin) + '</div>';
    const main = cardText(w), sub = S.cardLang === 'both' && w.uz && w.en ? w.en : '';
    const ml = main.length;
    return kind + '<div class="f-uz" style="--us:' + (ml > 34 ? 8.5 : ml > 22 ? 10 : ml > 12 ? 12 : 14) + 'cqw">' + esc(main) + '</div>' + (sub ? '<div class="f-en">' + esc(sub) + '</div>' : '');
  }
  function zf() { const z = parseFloat(getComputedStyle(document.documentElement).zoom); return z > 0 ? z : 1; }
  function layoutBoard(board) {
    const ZF = zf(), n = G.cards.length, W = innerWidth / ZF, H = innerHeight / ZF, narrow = W < 600, land = W > H && H < 520;
    let cols;
    if (land) cols = n <= 8 ? n / 2 : n <= 12 ? 6 : n <= 16 ? 8 : 8;
    else if (n <= 6) cols = 3;
    else if (n <= 8) cols = 4;
    else if (n <= 12) cols = narrow && H > W ? 3 : 4;
    else if (n <= 16) cols = 4;
    else if (n <= 20) cols = narrow ? 4 : 5;
    else cols = narrow ? 4 : 6;
    const rows = Math.ceil(n / cols);
    const top = (board.getBoundingClientRect().top + window.scrollY) / ZF;
    const availH = Math.max(land ? 200 : 320, H - Math.min(top, 300) - (land ? 10 : 24));
    const gap = Math.max(7, Math.min(14, W * 0.014));
    const ratio = land ? 0.8 : narrow && rows >= 5 ? 0.82 : 0.75;
    board.style.setProperty('--ar', ratio === 0.75 ? '3/4' : '4.1/5');
    const cardH = (availH - gap * (rows - 1)) / rows;
    let maxW = Math.min(1060, Math.max(300, (cardH * ratio) * cols + gap * (cols - 1)));
    if (narrow && !land) maxW = Math.min(W, Math.max(W * 0.8, maxW));
    if (land) maxW = Math.min(W - 24, maxW);
    board.style.setProperty('--cols', cols);
    board.style.setProperty('--maxw', maxW + 'px');
    const cw = Math.min(maxW, board.parentElement.clientWidth) / cols;
    board.classList.toggle('compact', cw < 105);
  }
  function vGame(v) {
    if (!G) { go('home'); return; }
    const cfg = G.cfg;
    const label = cfg.label || ('HSK ' + cfg.level + (cfg.lessons && cfg.lessons.length ? ' · ' + compactLessons(cfg.lessons) + '-' + lessonWord(cfg.level) : ''));
    v.innerHTML =
      '<div class="game-head"><button class="icon-btn" id="gBack" aria-label="Chiqish">' + IC.back + '</button>' +
      '<div class="title"><b>' + esc(label) + '</b><span>' + (cfg.speed ? '⚡ Tezkor 60 s' : SIZES[cfg.size].name) + ' · ' + MODES[cfg.mode].short + (cfg.mistakesOnly ? ' · xato so\'zlar' : '') + '</span></div>' +
      '<button class="icon-btn" id="gPy" title="Pinyinni ko\'rsatish/yashirish" aria-label="Pinyin">' + '<span style="font-weight:800;font-size:13px">pīn</span>' + '</button>' +
      '<button class="icon-btn" id="gMute" aria-label="Ovoz"></button>' +
      '<button class="icon-btn" id="gNew" title="Yangi so\'zlar bilan qayta boshlash" aria-label="Qayta">' + IC.refresh + '</button></div>' +
      (cfg.online ? '<div class="olb" id="olb"></div>' : '') +
      (cfg.teams ? '<div class="teams"><div class="team t1"><span><span class="dot"></span>1-jamoa</span><b id="sc0">0</b></div><div class="team t2"><span><span class="dot"></span>2-jamoa</span><b id="sc1">0</b></div></div>' : '') +
      (G.speed ? '<div class="gstats speed"><div class="gstat"><b id="stMoves">0</b><span>Ball</span></div><div class="gstat"><b id="stTime">1:00</b><span>Qolgan vaqt</span></div><div class="gstat"><b id="stPairs">0</b><span>Topildi</span></div><div class="gstat"><b id="stAcc">×1</b><span>Kombo</span></div></div>' :
      '<div class="gstats"><div class="gstat"><b id="stMoves">0</b><span>Yurish</span></div><div class="gstat"><b id="stTime">0:00</b><span>Vaqt</span></div><div class="gstat"><b id="stPairs">0/' + G.pairs.length + '</b><span>Juftlar</span></div><div class="gstat"><b id="stAcc">—</b><span>Aniqlik</span></div></div>') +
      '<div class="board" id="board"></div>';
    const board = $('#board', v);
    board.classList.toggle('hide-py', !S.showPinyin);
    G.cards.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'mcard'; b.dataset.i = i;
      b.setAttribute('aria-label', 'Karta ' + (i + 1));
      b.innerHTML = '<div class="inner"><div class="face back"><span class="seal">' + (c.side === 'a' ? '汉' : '译') + '</span></div><div class="face front ' + (c.side === 'b' ? 'side-b' : '') + '">' + faceHTML(c) + '</div></div>';
      if (G.matched.has(c.wid)) b.classList.add('matched');
      b.addEventListener('click', (e) => {
        const sp = e.target.closest('[data-spk]');
        if (sp && (b.classList.contains('flipped') || b.classList.contains('matched'))) { e.stopPropagation(); speakBtn(byId.get(c.wid).hanzi); return; }
        flip(i, b);
      });
      board.appendChild(b);
    });
    if (cfg.online) { $('#gNew', v).classList.add('hidden'); updRaceBoard(); }
    $('#gBack', v).onclick = async () => {
      if (cfg.online) { go('online'); return; } if (!G.done && G.moves > 0 && !(await confirmBox('O\'yindan chiqasizmi?', 'Joriy o\'yin natijasi saqlanmaydi.', 'Chiqish'))) return; stopTimer(); G = null; go(cfg.level ? 'setup' : 'review', cfg.level || undefined); };
    $('#gNew', v).onclick = () => { stopTimer(); startGame(cfg); };
    const pyB = $('#gPy', v), muB = $('#gMute', v);
    const syncTools = () => { pyB.classList.toggle('on', S.showPinyin); muB.innerHTML = S.muted ? IC.mute : IC.spk; muB.classList.toggle('on', !S.muted); muB.title = S.muted ? 'Ovoz o\'chiq' : 'Ovoz yoqiq'; };
    pyB.onclick = () => { S.showPinyin = !S.showPinyin; saveS(); board.classList.toggle('hide-py', !S.showPinyin); syncTools(); };
    muB.onclick = () => { S.muted = !S.muted; saveS(); if (S.muted) HSKAudio.stop(); syncTools(); };
    syncTools();
    requestAnimationFrame(() => layoutBoard(board));
    G._onResize = debounce(() => { const b = $('#board'); if (b && G) layoutBoard(b); }, 120);
    updStats();
    if ((G.moves || (G.speed && G.speed.total)) && !G.done) startTimer();
    if (G.speed && !G.moves && !G.timer) $('#stTime').textContent = '1:00';
  }
  addEventListener('resize', () => { if (G && G._onResize) G._onResize(); });
  function compactLessons(ls) {
    const s = ls.slice().sort((a, b) => a - b), out = [];
    for (let i = 0; i < s.length; i++) { let j = i; while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++; out.push(j > i ? s[i] + '–' + s[j] : '' + s[i]); i = j; }
    return out.join(', ');
  }
  function updStats() {
    if (!G) return;
    const m = $('#stMoves'); if (!m) return;
    if (G.speed) {
      const left = Math.max(0, 60 - elapsed());
      m.textContent = G.speed.score;
      $('#stTime').textContent = fmtTime(Math.ceil(left));
      $('#stTime').parentElement.classList.toggle('urgent', left <= 10 && G.timer != null);
      $('#stPairs').textContent = G.speed.total;
      $('#stAcc').textContent = '×' + Math.max(1, Math.min(5, G.speed.combo));
      if (left <= 0 && !G.done && G.timer) { G.lock = true; finishSpeed(); }
      return;
    }
    m.textContent = G.moves;
    $('#stTime').textContent = fmtTime(elapsed());
    $('#stPairs').textContent = G.matched.size + '/' + G.pairs.length;
    $('#stAcc').textContent = G.moves ? Math.round((G.matched.size / G.moves) * 100) + '%' : '—';
    if (G.cfg.teams) {
      $('#sc0').textContent = G.scores[0]; $('#sc1').textContent = G.scores[1];
      $$('.team').forEach((t, i) => t.classList.toggle('active', i === G.team && !G.done));
    }
  }
  function feedback(text, ok) {
    const f = $('#feedback'); f.textContent = text; f.className = 'feedback show ' + (ok ? 'ok' : 'bad');
    clearTimeout(feedback._t); feedback._t = setTimeout(() => (f.className = 'feedback'), 900);
  }
  function flip(i, el) {
    if (!G || G.done || G.lock) return;
    const c = G.cards[i];
    if (G.matched.has(c.wid) || G.open.includes(i)) return;
    if (G.open.length >= 2) return;
    if (!G.timer) startTimer();
    el.classList.add('flipped');
    G.open.push(i);
    const w = byId.get(c.wid);
    if (c.side === 'a' && (G.cfg.mode === 'listen' || S.speakOnFlip)) speak(w);
    if (G.open.length < 2) return;
    G.moves++;
    const [i1, i2] = G.open, c1 = G.cards[i1], c2 = G.cards[i2];
    const e1 = $('.mcard[data-i="' + i1 + '"]'), e2 = $('.mcard[data-i="' + i2 + '"]');
    if (c1.wid === c2.wid) {
      G.matched.add(c1.wid); G.open = [];
      [e1, e2].forEach((e) => { e.classList.remove('flipped'); e.classList.add('matched'); if (G.cfg.teams) e.classList.add('team' + (G.team + 1)); const r = e.querySelector('.f-reveal'); if (r) { r.classList.remove('hidden'); const l = e.querySelector('.f-listen'); l && l.remove(); } });
      if (G.cfg.teams) G.scores[G.team]++;
      feedback('To\'g\'ri! ' + w.hanzi, true);
      addActivity({ pairs: 1, xp: 10 });
      if (G.cfg.online) onlineMatch();
      if (S.speakOnMatch && !(G.cfg.mode === 'listen' && c2.side === 'a')) speak(w);
      if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
      updStats();
      if (G.speed) {
        const sp = G.speed; sp.combo++; sp.maxCombo = Math.max(sp.maxCombo, sp.combo); sp.total++; sp.found.push(w);
        const mult = Math.min(5, sp.combo); sp.score += 10 * mult;
        if (mult > 1) feedback('×' + mult + ' kombo! +' + 10 * mult, true);
        updStats();
        if (G.matched.size === G.pairs.length) setTimeout(dealSpeed, 350);
      } else if (G.matched.size === G.pairs.length) setTimeout(finish, 700);
    } else {
      G.lock = true; G.misses++;
      if (G.speed) G.speed.combo = 0;
      [c1.wid, c2.wid].forEach((id) => { G.missed.add(id); ST.mistakes[id] = (ST.mistakes[id] || 0) + 1; });
      saveST();
      [e1, e2].forEach((e) => e.classList.add('wrong'));
      feedback('Juft emas', false);
      if (navigator.vibrate) try { navigator.vibrate([25, 40, 25]); } catch (e) {}
      updStats();
      setTimeout(() => {
        [e1, e2].forEach((e) => { e.classList.remove('wrong', 'flipped'); });
        G.open = []; G.lock = false;
        if (G.cfg.teams) { G.team = 1 - G.team; updStats(); }
      }, G.speed ? 650 : 1000);
    }
  }
  function dealSpeed() {
    if (!G || G.done || !G.speed) return;
    const sp = G.speed;
    let rest = sp.pool.filter((w) => !sp.used.has(w.id));
    if (rest.length < 2) { sp.used = new Set(); rest = sp.pool.slice(); }
    const pairs = pickPairs(rest, 6, G.cfg.mode);
    pairs.forEach((w) => sp.used.add(w.id));
    const cards = []; pairs.forEach((w) => { cards.push({ wid: w.id, side: 'a' }); cards.push({ wid: w.id, side: 'b' }); });
    G.pairs = pairs; G.cards = shuffle(cards); G.matched = new Set(); G.open = []; G.lock = false;
    render();
  }
  function finishSpeed() {
    if (!G || G.done) return;
    stopTimer(); G.done = true; releaseWake(); HSKAudio.stop();
    const sp = G.speed, acc = G.moves ? Math.round((sp.total / G.moves) * 100) : 0;
    const key = G.cfg.level ? 'L' + G.cfg.level + '-speed' : null, prev = key ? ST.best[key] : null;
    const rec = key && sp.score > 0 && (!prev || sp.score > prev.score);
    if (rec) ST.best[key] = { score: sp.score, pairs: sp.total, combo: sp.maxCombo, date: new Date().toISOString() };
    ST.games++; ST.totalMoves += G.moves; ST.totalPairs += sp.total; ST.totalTime += 60;
    if (G.cfg.level) ST.lvPlayed[G.cfg.level] = 1;
    ST.speedBest = Math.max(ST.speedBest || 0, sp.score);
    sp.found.forEach((w) => { if (!G.missed.has(w.id)) ST.learned[w.id] = 1; });
    saveST();
    addActivity({ games: 1, xp: Math.round(sp.score / 20), secs: 60 });
    report({ kind: 'speed', level: G.cfg.level || 0, lessons: G.cfg.lessons || [], score: sp.score, acc, pairs: sp.total, secs: 60, missed: missedOf(G.missed), hw: G.cfg.hw, task: G.cfg.task });
    const uniq = Array.from(new Map(sp.found.map((w) => [w.id, w])).values());
    const m = modal('<div class="result-top"><div style="font-size:42px">⚡</div><h2>Vaqt tugadi!</h2>' + (rec ? '<div class="record">🏆 Yangi rekord: ' + sp.score + ' ball</div>' : '<div class="muted small">Rekord: ' + (prev ? prev.score : sp.score) + ' ball</div>') + '</div>' +
      '<div class="res-grid"><div><b>' + sp.score + '</b><span>ball</span></div><div><b>' + sp.total + '</b><span>topilgan juft</span></div><div><b>×' + Math.min(5, sp.maxCombo) + ' (' + sp.maxCombo + ')</b><span>eng uzun kombo</span></div><div><b>' + acc + '%</b><span>aniqlik</span></div></div>' +
      (uniq.length ? '<h3>Topilgan so\'zlar</h3><div class="wordlist">' + uniq.map((w) => '<div class="wl-item' + (G.missed.has(w.id) ? ' miss' : '') + '"><span class="h">' + esc(w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(w.pinyin) + '</div><div class="u">' + esc(MN(w)) + '</div></div><button class="icon-btn" data-say="' + esc(w.hanzi) + '">' + IC.spk + '</button></div>').join('') + '</div>' : '') +
      tgLine() +
      '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button><button class="btn primary" data-a="again">' + IC.refresh + ' Yana 60 soniya</button></div>', { sticky: true });
    $$('[data-say]', m.el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); G = null; go('home'); };
    m.el.querySelector('[data-a="again"]').onclick = () => { m.close(); startGame(G.cfg); };
  }
  function finish() {
    if (!G || G.done) return;
    if (G.speed) return finishSpeed();
    stopTimer(); G.done = true; updStats();
    const secs = Math.round(G.elapsed), pairs = G.pairs.length, moves = G.moves;
    const acc = Math.round((pairs / moves) * 100);
    const score = Math.round(pairs * 100 * (pairs / moves) + Math.max(0, pairs * 8 - secs) * 3);
    const key = G.cfg.level ? 'L' + G.cfg.level + '-' + G.cfg.size : null;
    const prev = key ? ST.best[key] : null;
    const isRecord = key && (!prev || score > prev.score);
    if (isRecord) ST.best[key] = { score, moves, secs, acc, date: new Date().toISOString() };
    ST.games++; ST.totalMoves += moves; ST.totalPairs += pairs; ST.totalTime += secs;
    if (acc === 100) ST.perfect = (ST.perfect || 0) + 1;
    if (G.cfg.size === 'hard' && pairs >= 12) ST.hardWins = (ST.hardWins || 0) + 1;
    if (G.cfg.level) ST.lvPlayed[G.cfg.level] = 1;
    releaseWake();
    G.pairs.forEach((w) => {
      if (G.missed.has(w.id)) { ST.box[w.id] = 1; setDue(w.id); }
      else {
        ST.learned[w.id] = 1;
        ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1); setDue(w.id);
        if (ST.mistakes[w.id]) { ST.mistakes[w.id]--; if (ST.mistakes[w.id] <= 0) delete ST.mistakes[w.id]; }
      }
    });
    ST.history.unshift({ d: Date.now(), level: G.cfg.level || 0, size: G.cfg.size, mode: G.cfg.mode, pairs, moves, secs, acc, score });
    ST.history = ST.history.slice(0, 50);
    saveST();
    const stars = acc >= 90 ? 3 : acc >= 65 ? 2 : 1;
    const bonus = stars * 10 + (acc === 100 ? 20 : 0);
    addActivity({ games: 1, xp: bonus, secs });
    const td = todayAct();
    report({ kind: G.cfg.online ? 'race' : 'memory', level: G.cfg.level || 0, lessons: G.cfg.lessons || [], score, acc, pairs, secs, missed: missedOf(G.missed), hw: G.cfg.hw, task: G.cfg.task });
    if (G.cfg.hw) setTimeout(() => toast('📝 Vazifa topshirig\'i bajarildi', 'ok'), 400);
    if (acc >= 90) dailyEvent('acc90');
    if (G.cfg.online) { onlineFinished(); return; }
    const nextL = G.cfg.level && G.cfg.level < 6 && levelWords(G.cfg.level + 1).length ? G.cfg.level + 1 : null;
    let teamLine = '';
    if (G.cfg.teams) teamLine = '<p style="font-size:18px;font-weight:800;margin:8px 0 0">' + (G.scores[0] === G.scores[1] ? 'Durang! ' + G.scores[0] + ' : ' + G.scores[1] : (G.scores[0] > G.scores[1] ? '1-jamoa' : '2-jamoa') + ' g\'alaba qozondi! ' + G.scores[0] + ' : ' + G.scores[1]) + '</p>';
    const m = modal(
      '<div class="result-top"><div class="stars">' + '★'.repeat(stars) + '<span class="off">' + '★'.repeat(3 - stars) + '</span></div>' +
      '<h2>' + (acc >= 90 ? 'Ajoyib!' : acc >= 65 ? 'Yaxshi natija!' : 'Tugatdingiz!') + '</h2>' + teamLine + dogBubble(acc) +
      (isRecord ? '<div class="record">🏆 Yangi rekord: ' + score + ' ball</div>' : '<div class="muted small" style="margin-top:6px">Ball: ' + score + (prev ? ' · rekord: ' + prev.score : '') + '</div>') + '</div>' +
      '<div class="goal-line">' + ring(td.pairs / goal(), 46, 6) + '<div><b>Bugun: ' + td.pairs + ' / ' + goal() + ' juft</b><div class="small muted">+' + (pairs * 10 + bonus) + ' XP · 🔥 ' + streak() + ' kun ketma-ket</div></div></div>' +
      '<div class="res-grid"><div><b>' + moves + '</b><span>yurish</span></div><div><b>' + fmtTime(secs) + '</b><span>vaqt</span></div><div><b>' + pairs + '</b><span>topilgan juft</span></div><div><b>' + acc + '%</b><span>aniqlik</span></div></div>' +
      '<h3>Shu o\'yindagi so\'zlar</h3><div class="wordlist">' + G.pairs.map((w) => '<div class="wl-item' + (G.missed.has(w.id) ? ' miss' : '') + '"><span class="h">' + esc(w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(w.pinyin) + '</div><div class="u">' + esc(MN(w)) + '</div></div><button class="icon-btn" data-say="' + esc(w.hanzi) + '" aria-label="Tinglash">' + IC.spk + '</button></div>').join('') + '</div>' +
      tgLine() +
      '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button>' + (nextL ? '<button class="btn" data-a="next">HSK ' + nextL + ' ga o\'tish</button>' : '') + '<button class="btn primary" data-a="again">' + IC.refresh + ' Qayta o\'ynash</button></div>', { sticky: true });
    $$('[data-say]', m.el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); const hw = G && G.cfg.hw; G = null; hw ? go('hw', hw) : go('home'); };
    m.el.querySelector('[data-a="again"]').onclick = () => { m.close(); startGame(G.cfg); };
    const nb = m.el.querySelector('[data-a="next"]');
    if (nb) nb.onclick = () => { m.close(); startGame(Object.assign({}, G.cfg, { level: nextL, lessons: [], mistakesOnly: false })); };
  }

  /* ================= Qo'shimcha mashqlar: yig'ish, ohang, yozish ================= */
  const ACTS = {
    memory: { ic: '🃏', name: 'Xotira o\'yini', hint: 'Kartalarni ochib, iyeroglifni tarjimasi, pinyini yoki ovozi bilan juftlang.' },
    speed: { ic: '⚡', name: 'Tezkor 60 s', hint: '60 soniyada iloji boricha ko\'p juft toping. Ketma-ket to\'g\'ri topsangiz, ball ×2…×5 gacha ko\'payadi. Maydon tugasa, yangisi chiqadi.' },
    build: { ic: '🧩', name: 'Iyeroglif yig\'ish', hint: 'Iyeroglifni ikki bo\'lagidan yig\'ing (好 = 女 + 子). Har bir bo\'lak va kalit (部首) ma\'nosi ko\'rsatiladi.' },
    tone: { ic: '🎵', name: 'Ohangni topish', hint: 'So\'z ovozda o\'qiladi — har bir bo\'g\'inning ohangini (1–4 yoki yengil) tanlang.' },
    write: { ic: '✍️', name: 'Yozish', hint: 'Iyeroglifni barmoq yoki sichqoncha bilan to\'g\'ri tartibda chizing. Xato chiziqda maslahat beriladi.' },
    speak: { ic: '🎤', name: 'Talaffuz', hint: "So'zni xitoycha ayting — telefon nutqingizni taniydi va tekshiradi (Chrome, internet kerak). Tanimasa, namunani tinglab o'zingiz baholaysiz." },
    dict: { ic: '🎧', name: 'Diktant', hint: "So'z ovozda o'qiladi — uni pinyin (ohang bilan) yoki iyeroglifda yozing." },
    chain: { ic: '🔗', name: "So'z zanjiri", hint: "Har keyingi so'z oldingi so'zning oxirgi iyeroglifi bilan boshlanadi: 学生 → 生日 → 日本… Ma'nosiga qarab to'g'risini tanlang." },
    fill: { ic: '✏️', name: "Gapni to'ldirish", hint: "Misol gapdagi bo'sh joyga mos so'zni qo'ying. Gap tarjimasi va ovozi bor." },
    order: { ic: '🧱', name: "Gap tuzish", hint: "Aralashtirilgan bo'laklardan to'g'ri xitoycha gap tuzing (tarjimasi berilgan)." },
    family: { ic: '🌳', name: 'Kalit oilasi', hint: "Bir xil kalitli (部首) iyerogliflar oilasini o'rganing: 氵 — suv, 木 — daraxt, 口 — og'iz… Kalitga qarab so'zni toping." },
    chengyu: { ic: '🀄', name: 'Chengyu', hint: "To'rt iyerogliflik iboralar (成语): tushib qolgan iyeroglifni yoki ma'nosini toping. Har birining qisqa hikoyasi bor. Barcha darajalar uchun bir xil." },
    jadval: { ic: '🗂', name: 'Pinyin testi', hint: '', hidden: true },
    due: { ic: '📅', name: "Bugungi takrorlash", hint: '', hidden: true },
    ch: { ic: '🤝', name: 'Chaqiruv', hint: '', hidden: true }
  };
  const STRUCT = { '⿰': 'chap + o\'ng', '⿱': 'ust + ost', '⿸': 'yuqori-chapdan o\'rab', '⿹': 'yuqori-o\'ngdan o\'rab', '⿺': 'pastki-chapdan o\'rab', '⿵': 'ustdan o\'rab', '⿶': 'pastdan o\'rab', '⿷': 'chapdan o\'rab', '⿴': 'to\'liq o\'rab', '⿻': 'ustma-ust' };
  const IDS = /[⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻？]/;
  const CH = () => window.HSK_CHARS || {};
  function decomp(ch) {
    const c = CH()[ch]; if (!c) return null;
    const d = c[0] || '';
    const parts = Array.from(d);
    if (parts.length !== 3 || !STRUCT[parts[0]] || IDS.test(parts[1]) || IDS.test(parts[2])) return null;
    return { s: parts[0], a: parts[1], b: parts[2], rad: c[1], en: c[2], py: c[3] };
  }
  function compMeaning(x) {
    const uz = (window.HSK_RADICALS_UZ || {})[x];
    if (uz) return uz;
    const w = words.find((y) => y.hanzi === x && y.uz);
    if (w) return w.uz;
    const c = CH()[x]; return c && c[2] ? c[2] : '';
  }
  /* --- Pinyin bo'g'inlari va ohanglar --- */
  const TONES = { 'ā': 1, 'á': 2, 'ǎ': 3, 'à': 4, 'ē': 1, 'é': 2, 'ě': 3, 'è': 4, 'ī': 1, 'í': 2, 'ǐ': 3, 'ì': 4, 'ō': 1, 'ó': 2, 'ǒ': 3, 'ò': 4, 'ū': 1, 'ú': 2, 'ǔ': 3, 'ù': 4, 'ǖ': 1, 'ǘ': 2, 'ǚ': 3, 'ǜ': 4 };
  let SYL = null;
  function segment(tok) {
    if (!SYL) SYL = new Set(window.HSK_SYLLABLES || []);
    const chars = Array.from(tok.normalize('NFC'));
    const plain = chars.map((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()).join('');
    const n = plain.length, best = new Array(n + 1).fill(null); best[n] = [];
    for (let i = n - 1; i >= 0; i--) {
      for (let L = 1; L <= 6 && i + L <= n; L++) {
        const s = plain.slice(i, i + L);
        if (!SYL.has(s) || best[i + L] == null) continue;
        if (i > 0 && /^[aoe]/.test(s)) continue;
        if (s === 'r' && i + L !== n) continue;
        const cand = [[i, i + L]].concat(best[i + L]);
        if (!best[i] || cand.length < best[i].length) best[i] = cand;
      }
    }
    if (!best[0]) return null;
    return best[0].map(([a, b]) => { const sy = chars.slice(a, b).join(''); let t = 0; for (const c of sy) if (TONES[c]) t = TONES[c]; return { sy, plain: plain.slice(a, b), t }; });
  }
  function toneSyllables(w) {
    if (!w.pinyin || /…/.test(w.hanzi)) return null;
    const han = Array.from(w.hanzi).filter((c) => CJK.test(c));
    const out = [];
    for (const tok of w.pinyin.split(/[\s'’\-·]+/).filter(Boolean)) { const s = segment(tok); if (!s) return null; out.push(...s); }
    return out.length === han.length && out.length <= 4 ? out : null;
  }
  /* --- Skriptlarni kerak bo'lganda yuklash (file:// da ham ishlaydi) --- */
  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error(src + ' yuklanmadi')); }; document.head.appendChild(s); });
    return loaded[src];
  }
  async function ensureWriter(levels) {
    await loadScript('js/vendor/hanzi-writer.min.js');
    await loadScript('js/strokes-1.js');
    if (levels.some((l) => !l || l > 3)) await loadScript('js/strokes-2.js');
  }
  const sayable = (w) => w.type !== 'g' && !/…/.test(w.hanzi) && Array.from(w.hanzi).every((c) => CJK.test(c));
  function drillPool(cfg) { return selectPool(Object.assign({}, cfg, { mode: 'meaning' })); }
  function drillItems(kind, cfg) {
    const pool = shuffle(drillPool(cfg));
    if (kind === 'tone') return pool.map((w) => ({ w, syl: toneSyllables(w) })).filter((x) => x.syl).slice(0, 10);
    if (kind === 'build') {
      const seen = new Set(), out = [];
      for (const w of pool) for (const ch of Array.from(w.hanzi)) { if (seen.has(ch)) continue; const d = decomp(ch); if (d) { seen.add(ch); out.push({ w, ch, d }); } }
      return shuffle(out).slice(0, 10);
    }
    if (kind === 'write') return pool.filter((w) => w.type !== 'g' && Array.from(w.hanzi).length <= 3 && Array.from(w.hanzi).every((c) => CJK.test(c))).sort((a, b) => a.hanzi.length - b.hanzi.length + (Math.random() - 0.5) * 2).slice(0, 8).map((w) => ({ w }));
    if (kind === 'speak' || kind === 'dict') return pool.filter(sayable).slice(0, 10).map((w) => ({ w }));
    if (kind === 'chain') return chainItems(pool, cfg);
    if (kind === 'ch') return chItems(cfg);
    if (kind === 'family') return familyItems(pool);
    if (kind === 'chengyu') return chengyuItems();
    if (kind === 'fill') return pool.filter((w) => w.type === 'w' && exFor(w).length).slice(0, 10).map((w) => { const ex = pick(exFor(w)); return { w, ex, opts: shuffle([w].concat(distractors(w, 3, pool).filter((x) => ex[0].indexOf(x.hanzi) < 0))).slice(0, 4).concat([]) }; }).map((it) => { if (it.opts.indexOf(it.w) < 0) it.opts[0] = it.w; it.opts = shuffle(it.opts); return it; });
    if (kind === 'order') { const out = []; for (const w of pool) { if (out.length >= 8) break; const exs = shuffle(exFor(w)); for (const ex of exs) { const tiles = segSent(ex[0]), n = tiles.filter((t) => !t.p).length; if (n >= 3 && n <= 9) { out.push({ w, ex, tiles }); break; } } } return out; }
    if (kind === 'due') { const ids = shuffle(dueIds()).slice(0, 20), all = ids.map((id) => byId.get(id)); return all.map((w) => ({ w, opts: shuffle([w].concat(distractors(w, 3, all.length > 6 ? all : levelWords(w.level)).filter((x) => (MN(x))))).slice(0, 4) })).map((it) => { if (it.opts.indexOf(it.w) < 0) it.opts[0] = it.w; it.opts = shuffle(it.opts); return it; }); }
    return [];
  }
  function drillCount(kind, cfg) {
    const pool = drillPool(cfg);
    if (kind === 'tone') return pool.filter((w) => toneSyllables(w)).length;
    if (kind === 'build') { const s = new Set(); pool.forEach((w) => Array.from(w.hanzi).forEach((c) => { if (decomp(c)) s.add(c); })); return s.size; }
    if (kind === 'write') return pool.filter((w) => w.type !== 'g' && Array.from(w.hanzi).length <= 3).length;
    if (kind === 'speak' || kind === 'dict') return pool.filter(sayable).length;
    if (kind === 'fill') return pool.filter((w) => w.type === 'w' && exFor(w).length).length;
    if (kind === 'order') return pool.filter((w) => exFor(w).length).length;
    if (kind === 'chain') return pool.filter((w) => w.type === 'w').length;
    if (kind === 'due') return dueIds().length;
    if (kind === 'chengyu') return (window.HSK_CHENGYU || []).length;
    if (kind === 'family') { const s2 = new Set(); pool.forEach((w) => Array.from(w.hanzi).forEach((c) => { const r = radOf(c); if (r && radName(r)) s2.add(r); })); return s2.size; }
    return pool.length;
  }
  let D = null;
  async function startDrill(kind, cfg) {
    const items = drillItems(kind, cfg);
    if (!items.length) { toast(kind === 'due' ? 'Bugun takrorlanadigan so\'z yo\'q 🎉' : 'Bu tanlovda mashq uchun mos so\'z topilmadi', kind === 'due' ? 'ok' : 'warn'); return; }
    XP0 = ST.xp || 0;
    if (kind === 'write') {
      try { await ensureWriter([cfg.level]); } catch (e) { toast('Yozish ma\'lumotlari yuklanmadi: ' + e.message, 'bad'); return; }
    }
    D = { kind, cfg, items, i: 0, ok: 0, res: [], start: Date.now() };
    if (route().name === 'drill') render(); else go('drill');
  }
  function drillMark(w, good) {
    if (good) { ST.learned[w.id] = 1; ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1); setDue(w.id); if (ST.mistakes[w.id]) { ST.mistakes[w.id]--; if (ST.mistakes[w.id] <= 0) delete ST.mistakes[w.id]; } addActivity({ pairs: 1, xp: 5 }); }
    else { ST.box[w.id] = 1; setDue(w.id); ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; saveST(); }
  }
  function vDrill(v) {
    if (!D) { go('home'); return; }
    holdWake();
    const A = ACTS[D.kind], it = D.items[D.i];
    v.innerHTML = '<div class="drill"><div class="game-head"><button class="icon-btn" id="dX" aria-label="Chiqish">' + IC.back + '</button><div class="title"><b>' + A.ic + ' ' + A.name + '</b><span>' + (D.cfg.label || (D.cfg.level ? 'HSK ' + D.cfg.level : '')) + ' · ' + (D.i + 1) + ' / ' + D.items.length + '</span></div><span class="pill2">✓ ' + D.ok + '</span></div>' +
      '<div class="progress"><i style="width:' + (D.i / D.items.length) * 100 + '%"></i></div><div id="dBody"></div></div>';
    $('#dX', v).onclick = async () => { if (D.i > 0 && !(await confirmBox('Mashqdan chiqasizmi?', 'Natija saqlanmaydi (topilgan so\'zlar hisobga olingan).', 'Chiqish'))) return; D = null; releaseWake(); history.length > 1 ? history.back() : go('home'); };
    const body = $('#dBody', v);
    ({ build: drawBuild, tone: drawTone, write: drawWrite, speak: drawSpeak, dict: drawDict, chain: drawChain, fill: drawFill, order: drawOrder, due: drawDue, ch: drawDue, family: drawFamily, chengyu: drawChengyu })[D.kind](body, it);
  }
  function drillNext(good, note) {
    const it = D.items[D.i];
    D.res.push({ w: it.w, good, note: note || '' });
    if (good) D.ok++;
    D.i++;
    if (D.i >= D.items.length) drillFinish(); else render();
  }
  function drillFinish() {
    releaseWake();
    const n = D.items.length, ok = D.ok, acc = Math.round((ok / n) * 100), A = ACTS[D.kind];
    ST.drills = (ST.drills || 0) + 1;
    const key = (D.cfg.level ? 'L' + D.cfg.level : 'mix') + '-' + D.kind;
    const prev = ST.best[key], rec = D.cfg.level && acc > 0 && (!prev || acc > prev.score);
    if (rec) ST.best[key] = { score: acc, date: new Date().toISOString() };
    if (D.cfg.level) ST.lvPlayed[D.cfg.level] = 1;
    if (acc === 100) ST.perfect = (ST.perfect || 0) + 1;
    addActivity({ games: 1, xp: Math.round(acc / 10), secs: Math.round((Date.now() - D.start) / 1000) });
    report({ kind: D.kind, level: D.cfg.level || 0, lessons: D.cfg.lessons || [], score: acc, acc, pairs: ok, secs: Math.round((Date.now() - D.start) / 1000), missed: D.res.filter((r) => !r.good).map((r) => r.w.hanzi), hw: D.cfg.hw, task: D.cfg.task });
    if (D.cfg.hw) setTimeout(() => toast('📝 Vazifa topshirig\'i bajarildi', 'ok'), 400);
    dailyEvent('drill', { kind: D.kind }); if (acc >= 90) dailyEvent('acc90');
    if (D.cfg.ch) { chFinish(ok, n, Math.round((Date.now() - D.start) / 1000)); return; }
    const stars = acc >= 90 ? 3 : acc >= 60 ? 2 : 1;
    const m = modal('<div class="result-top"><div class="stars">' + '★'.repeat(stars) + '<span class="off">' + '★'.repeat(3 - stars) + '</span></div><h2>' + A.ic + ' ' + A.name + ': ' + ok + ' / ' + n + '</h2>' +
      (rec ? '<div class="record">🏆 Yangi rekord: ' + acc + '%</div>' : '<div class="muted small" style="margin-top:6px">Aniqlik ' + acc + '%' + (prev ? ' · rekord ' + prev.score + '%' : '') + '</div>') + '</div>' + dogBubble(acc) +
      '<div class="wordlist" style="margin-top:12px">' + D.res.map((r) => '<div class="wl-item' + (r.good ? '' : ' miss') + '"><span class="h">' + esc(r.w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(r.w.pinyin) + '</div><div class="u">' + esc(MN(r.w)) + (r.note ? ' · <span class="muted">' + esc(r.note) + '</span>' : '') + '</div></div><button class="icon-btn" data-say="' + esc(r.w.hanzi) + '">' + IC.spk + '</button></div>').join('') + '</div>' +
      tgLine() +
      '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button><button class="btn primary" data-a="again">' + IC.refresh + ' Yana</button></div>', { sticky: true });
    $$('[data-say]', m.el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    const cfg = D.cfg, kind = D.kind;
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); const hw = D && D.cfg.hw; D = null; hw ? go('hw', hw) : go('home'); };
    m.el.querySelector('[data-a="again"]').onclick = () => { m.close(); startDrill(kind, cfg); };
  }
  /* --- Iyeroglif yig'ish --- */
  function drawBuild(body, it) {
    const { w, ch, d } = it;
    const pool = new Set();
    D.items.forEach((x) => { pool.add(x.d.a); pool.add(x.d.b); });
    const extra = shuffle(Object.keys(window.HSK_RADICALS_UZ || {})).slice(0, 12);
    extra.forEach((x) => pool.add(x));
    pool.delete(d.a); pool.delete(d.b);
    const opts = shuffle([d.a, d.b].concat(shuffle(Array.from(pool)).slice(0, 6)));
    const ctx = Array.from(w.hanzi).map((c) => (c === ch ? '<span class="blank">？</span>' : esc(c))).join('');
    const py = (toneSyllables(w) || [])[Array.from(w.hanzi).indexOf(ch)];
    body.innerHTML = '<div class="card-ui drill-card"><div class="muted small">Qaysi ikki bo\'lakdan iborat?</div><div class="ctx han">' + ctx + '</div><div class="f-py" style="font-size:18px">' + esc(py ? py.sy : d.py || '') + '</div><div class="muted">' + esc(MN(w)) + '</div>' +
      '<div class="slots"><span class="slot" id="s0"></span><span class="plus">+</span><span class="slot" id="s1"></span><span class="plus">=</span><span class="slot res" id="sR">？</span></div></div>' +
      '<div class="tiles-grid">' + opts.map((o) => '<button class="tile-btn han" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div id="bInfo"></div>';
    const picked = [];
    $$('.tile-btn', body).forEach((b) => (b.onclick = () => {
      if (picked.length >= 2 || b.classList.contains('sel')) return;
      b.classList.add('sel'); picked.push(b.dataset.o);
      $('#s' + (picked.length - 1), body).textContent = b.dataset.o;
      if (picked.length < 2) return;
      const good = picked.includes(d.a) && picked.includes(d.b);
      $$('.tile-btn', body).forEach((x) => { x.disabled = true; if (x.dataset.o === d.a || x.dataset.o === d.b) x.classList.add('right'); else if (x.classList.contains('sel')) x.classList.add('wrong'); });
      $('#s0', body).textContent = d.a; $('#s1', body).textContent = d.b; $('#sR', body).textContent = ch;
      $('#sR', body).classList.add(good ? 'ok' : 'bad');
      drillMark(w, good);
      speak(ch);
      const radM = compMeaning(d.rad);
      $('#bInfo', body).innerHTML = '<div class="card-ui info">' +
        '<div class="row" style="gap:14px;align-items:center"><div class="bigch han">' + esc(ch) + '</div><div><b>' + (good ? '✅ To\'g\'ri!' : '❌ Aslida: ' + esc(d.a) + ' + ' + esc(d.b)) + '</b><div class="small muted">Tuzilishi: ' + STRUCT[d.s] + '</div></div></div>' +
        '<div class="parts"><div><span class="han">' + esc(d.a) + '</span><small>' + esc(compMeaning(d.a)) + '</small></div><div><span class="han">' + esc(d.b) + '</span><small>' + esc(compMeaning(d.b)) + '</small></div></div>' +
        (d.rad ? '<div class="rad"><b>Kalit (部首):</b> <span class="han">' + esc(d.rad) + '</span> — ' + esc(radM || '') + '</div>' : '') +
        '<button class="btn primary" id="bNext" style="width:100%;margin-top:12px">Keyingisi →</button></div>';
      $('#bNext', body).onclick = () => drillNext(good, good ? '' : 'xato yig\'ildi');
      $('#bNext', body).focus();
    }));
  }
  /* --- Ohangni topish --- */
  const TONE_BTN = [[1, 'ˉ', '1-ohang'], [2, 'ˊ', '2-ohang'], [3, 'ˇ', '3-ohang'], [4, 'ˋ', '4-ohang'], [0, '·', 'yengil']];
  function drawTone(body, it) {
    const { w, syl } = it, han = Array.from(w.hanzi).filter((c) => CJK.test(c));
    const ans = syl.map(() => null);
    body.innerHTML = '<div class="card-ui drill-card"><div class="row" style="justify-content:center;gap:10px"><button class="btn primary" id="tPlay">' + IC.spk + ' Tinglash</button><button class="btn" id="tSlow">🐢 Sekin</button></div>' +
      '<div class="muted small" style="margin-top:10px">' + esc(MN(w)) + '</div>' +
      '<div class="tone-rows">' + syl.map((s, i) => '<div class="tone-row"><div class="tr-h"><span class="han">' + esc(han[i]) + '</span><span class="tr-p" id="tp' + i + '">' + esc(s.plain.replace(/v/g, 'ü')) + '</span></div><div class="tone-btns">' + TONE_BTN.map(([t, m, n]) => '<button data-i="' + i + '" data-t="' + t + '" title="' + n + '"><b>' + m + '</b><span>' + (t || '0') + '</span></button>').join('') + '</div></div>').join('') + '</div>' +
      '<button class="btn primary lg" id="tChk" style="width:100%;margin-top:14px" disabled>Tekshirish</button><div id="tInfo"></div></div>';
    const play = (slow) => HSKAudio.speak(w.hanzi, { force: true, rate: slow ? 0.6 : S.rate });
    $('#tPlay', body).onclick = () => play(false); $('#tSlow', body).onclick = () => play(true);
    setTimeout(() => play(false), 250);
    const chk = $('#tChk', body);
    $$('.tone-btns button', body).forEach((b) => (b.onclick = () => {
      if (chk.dataset.done) return;
      const i = +b.dataset.i; ans[i] = +b.dataset.t;
      $$('.tone-btns button[data-i="' + i + '"]', body).forEach((x) => x.classList.toggle('sel', x === b));
      chk.disabled = ans.some((x) => x == null);
    }));
    chk.onclick = () => {
      if (chk.dataset.done) { drillNext(chk.dataset.good === '1', chk.dataset.good === '1' ? '' : 'ohang'); return; }
      const good = syl.every((s, i) => s.t === ans[i]);
      syl.forEach((s, i) => {
        $('#tp' + i, body).textContent = s.sy;
        $$('.tone-btns button[data-i="' + i + '"]', body).forEach((x) => { const t = +x.dataset.t; if (t === s.t) x.classList.add('right'); else if (x.classList.contains('sel')) x.classList.add('wrong'); x.disabled = true; });
      });
      drillMark(w, good);
      chk.dataset.done = '1'; chk.dataset.good = good ? '1' : '0';
      chk.textContent = 'Keyingisi →';
      $('#tInfo', body).innerHTML = '<p style="text-align:center;font-weight:700;margin:12px 0 0">' + (good ? '✅ To\'g\'ri: ' : '❌ To\'g\'risi: ') + '<span class="han">' + esc(w.hanzi) + '</span> ' + esc(w.pinyin) + '</p>' + (syl.length > 1 && syl.some((s, i) => i < syl.length - 1 && s.t === 3 && syl[i + 1].t === 3) ? '<p class="small muted" style="text-align:center">Eslatma: ikki 3-ohang ketma-ket kelsa, birinchisi 2-ohangdek aytiladi, lekin lug\'atda 3 deb yoziladi.</p>' : '');
      play(false);
    };
  }
  /* --- Yozish --- */
  function drawWrite(body, it) {
    const { w } = it, chars = Array.from(w.hanzi);
    let ci = 0, mistakes = 0, writer = null, outline = S.writeOutline !== false;
    body.innerHTML = '<div class="card-ui drill-card"><div class="f-py" style="font-size:20px">' + esc(w.pinyin) + '</div><div class="muted">' + esc(MN(w)) + '</div>' +
      '<div class="w-chars">' + chars.map((c, i) => '<span class="han" id="wc' + i + '">' + (i === 0 ? '✍️' : '·') + '</span>').join('') + '</div>' +
      '<div class="w-pad"><div id="wPad"></div></div>' +
      '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="wAnim">▶ Ko\'rsatish</button><button class="btn" id="wOut">' + (outline ? 'Konturni yashirish' : 'Kontur') + '</button><button class="btn" id="wSay">' + IC.spk + '</button><button class="btn ghost" id="wSkip">O\'tkazib yuborish</button></div>' +
      '<p class="small muted" id="wMsg" style="text-align:center;margin:10px 0 0">Chiziqlarni to\'g\'ri tartibda chizing. 2 marta xato qilsangiz, maslahat ko\'rsatiladi.</p></div>';
    const pad = $('#wPad', body);
    const size = Math.min(300, Math.max(220, body.clientWidth - 60));
    pad.style.width = pad.style.height = size + 'px';
    const dark = document.documentElement.dataset.theme === 'dark';
    const loader = (char, onLoad, onErr) => { const d = (window.HSK_STROKES || {})[char]; d ? onLoad(d) : onErr(new Error('no data')); };
    const startChar = () => {
      pad.innerHTML = '';
      if (!(window.HSK_STROKES || {})[chars[ci]]) { $('#wMsg', body).textContent = chars[ci] + ' uchun chizish ma\'lumoti yo\'q — o\'tkazildi'; return nextChar(0); }
      writer = HanziWriter.create(pad, chars[ci], { width: size, height: size, padding: 12, showOutline: outline, showCharacter: false, strokeColor: dark ? '#ecebff' : '#1c1a33', outlineColor: dark ? '#3a3560' : '#dcd9ee', drawingColor: '#5b4ff0', highlightColor: '#7c5cf5', radicalColor: '#e2465a', drawingWidth: 26, charDataLoader: loader, renderer: 'svg' });
      writer.quiz({ showHintAfterMisses: 2, highlightOnComplete: true, onComplete: (sum) => { mistakes += sum.totalMistakes; setTimeout(() => nextChar(sum.totalMistakes), 500); } });
    };
    const nextChar = (mk) => {
      const el = $('#wc' + ci, body); if (el) { el.textContent = chars[ci]; el.classList.add(mk > 2 ? 'bad' : 'ok'); }
      ci++;
      if (ci < chars.length) { $('#wc' + ci, body).textContent = '✍️'; startChar(); return; }
      const good = mistakes <= chars.length * 2;
      drillMark(w, good); speak(w);
      $('#wMsg', body).innerHTML = '<b>' + (good ? '✅ Yaxshi! ' : '🔁 Yana mashq qiling. ') + '</b>Xatolar: ' + mistakes;
      const sk = $('#wSkip', body); sk.textContent = 'Keyingisi →'; sk.className = 'btn primary';
      sk.onclick = () => drillNext(good, good ? '' : mistakes + ' xato');
    };
    $('#wAnim', body).onclick = () => { if (writer) { writer.cancelQuiz(); writer.animateCharacter({ onComplete: () => { mistakes += 1; writer.hideCharacter(); writer.quiz({ showHintAfterMisses: 2, highlightOnComplete: true, onComplete: (sum) => { mistakes += sum.totalMistakes; setTimeout(() => nextChar(sum.totalMistakes + 1), 500); } }); } }); } };
    $('#wOut', body).onclick = () => { outline = !outline; S.writeOutline = outline; saveS(); if (writer) outline ? writer.showOutline() : writer.hideOutline(); $('#wOut', body).textContent = outline ? 'Konturni yashirish' : 'Kontur'; };
    $('#wSay', body).onclick = () => speakBtn(w.hanzi);
    $('#wSkip', body).onclick = () => { drillMark(w, false); drillNext(false, 'o\'tkazildi'); };
    startChar();
  }

  /* ================= Onlayn o'yin (Supabase Realtime) ================= */
  const SB_URL = 'https://tpxxsijbrgmtjjynzkqs.supabase.co';
  const SB_KEY = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
  const OMODES = {
    race: { ic: '🏁', name: 'Poyga', hint: 'Hammaga bir xil so\'zlar. Har kim o\'z telefonida juftlarni topadi, natijalar jonli ko\'rinadi. Birinchi tugatgan g\'olib.' },
    duel: { ic: '⚔️', name: 'Duel', hint: "Hammaga bitta umumiy maydon. Navbat bilan ikkita karta ochiladi; juft topsangiz — ball va yana yurasiz. Eng ko'p juft topgan g'olib (2–6 kishi)." },
    quiz: { ic: '🎓', name: 'Sinf viktorinasi', hint: 'Siz savollarni ekranda (proyektorda) ko\'rsatasiz, o\'quvchilar telefonda javob beradi. Tez va to\'g\'ri javob — ko\'p ball.' }
  };
  const QCOLORS = ['#e2465a', '#2f7cf6', '#d98a07', '#14a06e'];
  const QSHAPES = ['▲', '◆', '●', '■'];
  let ON = null, sbClient = null;
  const PAGE_PID = 'p' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 8);
  const myPid = () => PAGE_PID;
  const useLocalNet = () => /[?&]net=local/.test(location.search);

  async function openChannel(code, meta, h) {
    if (useLocalNet()) {
      // Sinov uchun: bitta brauzerdagi oynalar o'rtasida (BroadcastChannel)
      const bc = new BroadcastChannel('hskm-' + code), peers = new Map();
      let cur = meta;
      const emit = () => h.presence([cur].concat(Array.from(peers.values()).map((x) => x.m)));
      bc.onmessage = (e) => {
        const d = e.data;
        if (d.__p === 'hello') { const prev = peers.get(d.m.pid); peers.set(d.m.pid, { m: d.m, t: Date.now() }); if (!prev) bc.postMessage({ __p: 'hello', m: cur }); if (!prev || JSON.stringify(prev.m) !== JSON.stringify(d.m)) emit(); return; }
        if (d.__p === 'bye') { peers.delete(d.pid); emit(); return; }
        h.msg(d);
      };
      const beat = setInterval(() => { bc.postMessage({ __p: 'hello', m: cur }); let ch = false; peers.forEach((v, k) => { if (Date.now() - v.t > 6000) { peers.delete(k); ch = true; } }); if (ch) emit(); }, 1500);
      bc.postMessage({ __p: 'hello', m: cur }); setTimeout(emit, 300);
      return { send: (p) => bc.postMessage(p), track: (m) => { cur = m; bc.postMessage({ __p: 'hello', m: cur }); emit(); }, leave: () => { clearInterval(beat); bc.postMessage({ __p: 'bye', pid: meta.pid }); bc.close(); } };
    }
    if (navigator.onLine === false) throw new Error('Internet yo\'q');
    await loadScript('js/vendor/supabase.js');
    if (!sbClient) sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 30 } } });
    const ch = sbClient.channel('hskm-room-' + code, { config: { broadcast: { self: false, ack: false }, presence: { key: meta.pid } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => h.msg(payload));
    const dbg = (x) => { if (!/[?&]debug=1/.test(location.search)) return; (window.__hdbg = window.__hdbg || []).push(new Date().toISOString().slice(11, 19) + ' ' + x); const el = document.getElementById('hdbg') || Object.assign(document.body.appendChild(document.createElement('pre')), { id: 'hdbg' }); el.style.cssText = 'position:fixed;left:0;right:0;bottom:70px;max-height:35vh;overflow:auto;background:#000c;color:#0f0;font-size:11px;z-index:999;margin:0;padding:6px'; el.textContent = window.__hdbg.slice(-30).join('\n'); };
    ch.on('presence', { event: 'sync' }, () => { const st = ch.presenceState(); dbg('sync keys=' + Object.keys(st).join(',')); h.presence(Object.values(st).map((a) => a[a.length - 1])); });
    ch.on('presence', { event: 'join' }, (e) => dbg('join ' + e.key));
    ch.on('presence', { event: 'leave' }, (e) => dbg('leave ' + e.key));
    dbg('me=' + meta.pid + ' lib=' + (window.supabase && window.supabase.SupabaseClient ? 'ok' : '?'));
    await new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error('Serverga ulanib bo\'lmadi (vaqt tugadi)')), 15000);
      ch.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') { clearTimeout(to); try { const r = await ch.track(meta); dbg('track=' + r); } catch (e) { dbg('track err ' + e.message); } res(); }
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') { dbg('status ' + status); clearTimeout(to); rej(new Error('Ulanish xatosi: ' + status)); }
        else dbg('status ' + status);
      });
    });
    return { send: (p) => ch.send({ type: 'broadcast', event: 'm', payload: p }), track: (m) => ch.track(m), leave: () => { try { ch.untrack(); sbClient.removeChannel(ch); } catch (e) {} } };
  }

  function onMeta(extra) { let p = me() || { name: 'O\'quvchi', avatar: '🐼' }; const tn = useLocalNet() && (location.search.match(/[?&]name=([^&]+)/) || [])[1]; if (tn) p = { name: decodeURIComponent(tn), avatar: '🧪' }; return Object.assign({ pid: myPid(), name: p.name, avatar: p.avatar, sid: me() && me().group ? me().sid : null, host: ON && ON.role === 'host', joined: (ON && ON.joined) || Date.now() }, extra || {}); }
  async function onlineJoin(code, role, setup) {
    if (ON) onlineLeave(true);
    ON = { code, role, mode: setup ? setup.mode : null, setup: setup || null, phase: 'connecting', people: [], board: {}, joined: Date.now(), quiz: null, round: 0 };
    render();
    if (role === 'host') { try { await loadScript('js/vendor/qrcode.js'); } catch (e) {} }
    try {
      ON.net = await openChannel(code, onMeta(), { msg: onMsg, presence: onPresence });
    } catch (e) { const c = code; ON = null; toast(e.message, 'bad'); go('online'); return; }
    ON.phase = 'lobby';
    if (role === 'player') setTimeout(() => ON && ON.net && ON.net.send({ t: 'hi', pid: myPid() }), 400);
    render();
  }
  function onlineLeave(silent) {
    if (!ON) return;
    try { if (ON.role === 'host' && ON.net) ON.net.send({ t: 'closed' }); } catch (e) {}
    try { ON.net && ON.net.leave(); } catch (e) {}
    clearTimeout(ON.qTimer); clearTimeout(ON.endTimer); clearInterval(ON.tick);
    ON = null; if (!silent) go('online');
  }
  const isHost = () => ON && ON.role === 'host';
  function onPresence(list) {
    if (!ON) return;
    const sig = JSON.stringify(list.filter(Boolean).map((p) => [p.pid, p.name, p.avatar, p.host]).sort());
    const changed = sig !== ON.peopleSig; ON.peopleSig = sig;
    ON.people = list.filter(Boolean);
    // Xona egasi chiqib ketsa: lobbida eng oldin kirgan o'yinchi egaga aylanadi
    if (ON.phase === 'lobby' && !ON.people.some((p) => p.host) && ON.people.length) {
      const first = ON.people.slice().sort((a, b) => a.joined - b.joined)[0];
      if (first.pid === myPid() && ON.role !== 'host' && ON.mode === 'race') { ON.role = 'host'; ON.net.track(onMeta()); toast('Siz endi xona egasisiz', 'ok'); }
    }
    if (ON.phase !== 'lobby' && ON.role !== 'host' && ON.hostSeen && !ON.people.some((p) => p.host)) { toast('Xona egasi chiqib ketdi', 'warn'); }
    if (ON.people.some((p) => p.host)) ON.hostSeen = true;
    if (isHost() && ON.phase === 'duel') duelCheckTurn();
    if (changed && route().name === 'online' && ['lobby', 'connecting', 'wait', 'play', 'results', 'duel', 'dend'].includes(ON.phase)) softRender();
  }
  function softRender() { const el = $('#onlineView'); if (el) drawOnline(el); else if (route().name === 'online') render(); }
  function hostAnnounce() { if (isHost()) ON.net.send({ t: 'room', mode: ON.mode, setup: ON.setupInfo || null, phase: ON.phase }); }
  function onMsg(m) {
    if (!ON || !m || !m.t) return;
    switch (m.t) {
      case 'hi': if (isHost()) { hostAnnounce(); if (ON.duel && (ON.phase === 'duel' || ON.phase === 'dend')) ON.net.send({ t: 'dst', s: ON.duel }); } break;
      case 'dst': if (!isHost()) duelApply(m.s); break;
      case 'dflip': if (isHost() && ON.duel && m.round === ON.duel.round) duelFlip(m.pid, m.i); break;
      case 'room': if (!isHost()) { ON.mode = m.mode; ON.setupInfo = m.setup; } softRender(); break;
      case 'closed': if (!isHost()) { toast('Xona yopildi', 'warn'); onlineLeave(); } break;
      case 'start': raceStart(m); break;
      case 'prog': ON.board[m.pid] = Object.assign(ON.board[m.pid] || {}, m); updRaceBoard(); if (isHost()) raceCheckEnd(); break;
      case 'end': raceEnd(m); break;
      case 'q': quizShowQ(m); break;
      case 'ans': if (isHost()) quizAnswer(m); break;
      case 'rev': if (!isHost()) quizReveal(m); break;
      case 'final': if (!isHost()) quizFinal(m); break;
      case 'gifted': if (!isHost()) setTimeout(() => checkGifts(true), 1200); break;
    }
  }

  /* ---- Poyga ---- */
  function hostStart() {
    const s = ON.setup;
    const cfg = { level: s.level, lessons: s.lessons, types: { w: true, n: false, g: false }, mode: 'meaning', mistakesOnly: false };
    const pool = selectPool(cfg);
    if (ON.mode === 'race') {
      const pairs = pickPairs(pool, s.pairs, 'meaning');
      if (pairs.length < 3) return toast('So\'z yetarli emas', 'bad');
      ON.round++;
      const msg = { t: 'start', round: ON.round, limit: s.limit, level: s.level, words: pairs.map((w) => ({ id: w.id, hanzi: w.hanzi, pinyin: w.pinyin, uz: w.uz, en: w.en, level: w.level, lessons: w.lessons, type: w.type })) };
      ON.net.send(msg); raceStart(msg);
      clearTimeout(ON.endTimer); ON.endTimer = setTimeout(() => { const e = { t: 'end', round: ON.round }; ON.net.send(e); raceEnd(e); }, s.limit * 1000 + 1500);
    } else if (ON.mode === 'duel') duelStart(pool);
    else quizStart(pool);
  }
  function raceStart(m) {
    ON.phase = 'play'; ON.round = m.round; ON.board = {}; ON.limit = m.limit; ON.startAt = Date.now(); ON.mode = 'race';
    m.words.forEach((w) => { if (!byId.has(w.id) || byId.get(w.id).hanzi !== w.hanzi) { const p2 = prep(Object.assign({}, w)); byId.set(p2.id, p2); } });
    ON.people.forEach((p) => (ON.board[p.pid] = { pid: p.pid, pairs: 0, moves: 0, done: false, total: m.words.length }));
    const n = m.words.length, size = n >= 12 ? 'hard' : n >= 8 ? 'medium' : 'easy';
    startGame({ ids: m.words.map((w) => w.id), level: m.level, lessons: [], types: { w: true, n: true, g: true }, mode: 'meaning', size, teams: false, mistakesOnly: false, online: true, label: '🏁 Poyga · ' + ON.code });
    clearInterval(ON.tick); ON.tick = setInterval(updRaceBoard, 500);
  }
  function onlineMatch() {
    if (!ON || !G) return;
    const p = { t: 'prog', pid: myPid(), pairs: G.matched.size, moves: G.moves, total: G.pairs.length, done: false };
    ON.board[p.pid] = Object.assign(ON.board[p.pid] || {}, p); ON.net.send(p); updRaceBoard();
  }
  function onlineFinished() {
    if (!ON || !G) return;
    const p = { t: 'prog', pid: myPid(), pairs: G.matched.size, moves: G.moves, total: G.pairs.length, done: true, time: Math.round((Date.now() - ON.startAt) / 100) / 10 };
    ON.board[p.pid] = Object.assign(ON.board[p.pid] || {}, p); ON.net.send(p);
    if (isHost()) raceCheckEnd();
    ON.phase = 'wait'; go('online');
  }
  function raceRank() {
    const name = (pid) => ON.people.find((p) => p.pid === pid) || { name: '…', avatar: '👤' };
    return Object.values(ON.board).filter((b) => b.pid).map((b) => Object.assign({}, b, { who: name(b.pid) })).sort((a, b) => (b.done - a.done) || (a.done ? a.time - b.time : 0) || (b.pairs - a.pairs) || (a.moves - b.moves));
  }
  function raceCheckEnd() {
    const active = ON.people.map((p) => p.pid);
    if (active.length && active.every((pid) => ON.board[pid] && ON.board[pid].done)) { clearTimeout(ON.endTimer); const e = { t: 'end', round: ON.round }; setTimeout(() => { if (!ON) return; ON.net.send(e); raceEnd(e); }, 800); }
  }
  function raceEnd(m) {
    if (!ON || m.round !== ON.round || ON.phase === 'results') return;
    clearInterval(ON.tick);
    if (G && G.cfg.online && !G.done) { stopTimer(); G.done = true; }
    ON.phase = 'results';
    const r = raceRank(), mine = r.findIndex((x) => x.pid === myPid());
    if (mine === 0 && r.length > 1) { ST.raceWins = (ST.raceWins || 0) + 1; saveST(); }
    addActivity({ games: 1, xp: Math.max(5, 30 - mine * 5) });
    go('online');
  }
  function updRaceBoard() {
    const el = $('#olb'); if (!el || !ON) return;
    const left = Math.max(0, ON.limit - (Date.now() - ON.startAt) / 1000);
    const r = raceRank(), mi = r.findIndex((x) => x.pid === myPid());
    const show = r.slice(0, 3); if (mi >= 3) show[2] = r[mi];
    el.innerHTML = '<div class="olb-t">⏱ ' + fmtTime(left) + '</div>' + show.map((x) => { const i = r.indexOf(x); return '<div class="olb-p' + (x.pid === myPid() ? ' me' : '') + '"><i style="width:' + Math.round(((x.pairs || 0) / (x.total || 1)) * 100) + '%"></i><span>' + (i + 1) + '. ' + esc(x.who.avatar) + ' ' + esc(x.who.name) + '</span><b>' + (x.done ? '✅' : (x.pairs || 0) + '/' + (x.total || 0)) + '</b></div>'; }).join('');
  }

  /* ---- Sinf viktorinasi ---- */
  function quizStart(pool) {
    const s = ON.setup, list = pickPairs(pool, Math.min(s.qn, pool.length), 'meaning');
    if (list.length < 4) return toast('Viktorina uchun kamida 4 ta so\'z kerak', 'bad');
    const kinds = ['h2m', 'm2h', 'a2h'];
    ON.quiz = { list, i: -1, qs: list.map((w, i) => {
      const k = kinds[i % 3];
      const others = shuffle(pool.filter((x) => x.id !== w.id && x.hanzi !== w.hanzi && fold(MN(x)) !== fold(MN(w)))).slice(0, 3);
      const opts = shuffle([w].concat(others));
      return { w, k, opts, correct: opts.indexOf(w) };
    }), score: {}, answers: {}, dur: s.qsec * 1000 };
    ON.phase = 'quiz'; quizNext();
  }
  function quizNext() {
    const Q = ON.quiz; Q.i++;
    if (Q.i >= Q.qs.length) { const board = quizBoard(); ON.phase = 'final'; ON.net.send({ t: 'final', board }); ON.finalBoard = board; addActivity({ games: 1, xp: 10 }); render(); return; }
    const q = Q.qs[Q.i]; Q.answers = {}; Q.sentAt = Date.now();
    const prompt = q.k === 'h2m' ? { hanzi: q.w.hanzi, pinyin: q.w.pinyin } : q.k === 'm2h' ? { text: MN(q.w) } : { say: q.w.hanzi };
    const opts = q.opts.map((o) => (q.k === 'h2m' ? (MN(o)) : o.hanzi));
    const msg = { t: 'q', i: Q.i, n: Q.qs.length, k: q.k, prompt, opts, dur: Q.dur };
    ON.net.send(msg); quizShowQ(msg);
    clearTimeout(ON.qTimer); ON.qTimer = setTimeout(quizClose, Q.dur + 400);
  }
  function quizShowQ(m) {
    ON.phase = 'q'; ON.mode = 'quiz'; ON.q = m; ON.qAt = Date.now(); ON.myAns = null; ON.rev = null;
    if (m.prompt.say) setTimeout(() => speak(m.prompt.say), 300);
    if (route().name !== 'online') go('online'); else render();
  }
  function quizAnswer(m) {
    const Q = ON.quiz; if (!Q || m.i !== Q.i || Q.answers[m.pid]) return;
    Q.answers[m.pid] = m; const ac = $('#qAns'); if (ac) ac.textContent = Object.keys(Q.answers).length;
    const players = ON.people.filter((p) => !p.host).length;
    if (Object.keys(Q.answers).length >= players) { clearTimeout(ON.qTimer); setTimeout(quizClose, 500); }
  }
  function quizBoard() {
    const Q = ON.quiz;
    return Object.entries(Q.score).map(([pid, s]) => { const p = ON.people.find((x) => x.pid === pid) || s.who || { name: '…', avatar: '👤' }; return { pid, name: p.name, avatar: p.avatar, sid: p.sid || null, pts: s.pts, ok: s.ok }; }).sort((a, b) => b.pts - a.pts);
  }
  function quizClose() {
    const Q = ON.quiz; if (!Q || ON.phase !== 'q') return;
    const q = Q.qs[Q.i], res = {}, dist = [0, 0, 0, 0];
    Object.values(Q.answers).forEach((a) => {
      dist[a.c] = (dist[a.c] || 0) + 1;
      const ok = a.c === q.correct, pts = ok ? Math.round(500 + 500 * Math.max(0, 1 - a.ms / Q.dur)) : 0;
      const who = ON.people.find((x) => x.pid === a.pid);
      const s = Q.score[a.pid] || (Q.score[a.pid] = { pts: 0, ok: 0, who }); s.pts += pts; s.ok += ok ? 1 : 0; if (who) s.who = who;
      res[a.pid] = { ok, pts };
    });
    const board = quizBoard();
    const msg = { t: 'rev', i: Q.i, n: Q.qs.length, correct: q.correct, res, board: board.slice(0, 10), full: board.map((b, i) => ({ pid: b.pid, rank: i + 1, pts: b.pts })), dist, word: { hanzi: q.w.hanzi, pinyin: q.w.pinyin, uz: MN(q.w) } };
    ON.net.send(msg); ON.rev = msg; ON.phase = 'rev'; speak(q.w.hanzi); render();
  }
  function quizReveal(m) {
    ON.rev = m; ON.phase = 'rev';
    const mine = m.res[myPid()];
    if (mine) { if (mine.ok) addActivity({ pairs: 1, xp: 5 }); }
    const w = words.find((x) => x.hanzi === m.word.hanzi);
    if (w) { if (mine && mine.ok) { ST.learned[w.id] = 1; } else { ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; } saveST(); }
    render();
  }
  function quizFinal(m) { ON.phase = 'final'; ON.finalBoard = m.board; addActivity({ games: 1, xp: 10 }); const r = (m.board || []).find((x) => x.pid === myPid()); if (r) report({ kind: 'quiz', score: r.pts, pairs: r.ok, acc: ON.q && ON.q.n ? Math.round((r.ok / ON.q.n) * 100) : 0 }); render(); }
  function quizSend(c) {
    if (!ON || ON.myAns != null || ON.phase !== 'q') return;
    ON.myAns = c;
    ON.net.send({ t: 'ans', pid: myPid(), i: ON.q.i, c, ms: Date.now() - ON.qAt });
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    softRender();
  }


  /* ---- ⚔️ Duel: bitta umumiy maydon, navbat bilan (xona egasi hakam) ---- */
  function duelStart(pool) {
    const s = ON.setup, pairs = pickPairs(pool, s.pairs, 'meaning');
    if (pairs.length < 3) return toast('So\'z yetarli emas', 'bad');
    const order = shuffle(ON.people.map((p) => p.pid));
    if (order.length < 2) return toast('Duel uchun kamida 2 o\'yinchi kerak', 'warn');
    ON.round++;
    const cards = shuffle(pairs.reduce((a, w) => a.concat([{ w: w.id, s: 'a' }, { w: w.id, s: 'b' }]), []));
    const names = {}; ON.people.forEach((p) => (names[p.pid] = { name: p.name, avatar: p.avatar }));
    const sc = {}; order.forEach((p) => (sc[p] = 0));
    ON.duel = { round: ON.round, seq: 0, level: s.level, words: pairs.map((w) => ({ id: w.id, hanzi: w.hanzi, pinyin: w.pinyin, uz: w.uz, en: w.en, level: w.level, lessons: w.lessons, type: w.type })), cards, order, names, turn: 0, open: [], matched: {}, scores: sc, busy: false, done: false, last: null, moves: {} };
    duelBroadcast();
  }
  function duelBroadcast() { const s = ON.duel; s.seq++; ON.net.send({ t: 'dst', s }); duelApply(s); }
  function duelApply(s) {
    if (!ON || !s) return;
    if (ON.duel && ON.duel.round === s.round && s.seq < ON.duel.seq && !isHost()) return;
    const prevSeq = ON.duelSeen || 0;
    ON.duel = s; ON.mode = 'duel'; ON.round = s.round;
    s.words.forEach((w) => { if (!byId.has(w.id) || byId.get(w.id).hanzi !== w.hanzi) { const p2 = prep(Object.assign({}, w)); byId.set(p2.id, p2); } });
    if (s.last && s.last.seq === s.seq && s.seq !== prevSeq) {
      if (s.last.ok) { const w = byId.get(s.last.w); if (w) speak(w); if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {} }
    }
    ON.duelSeen = s.seq;
    const wasEnd = ON.phase === 'dend';
    ON.phase = s.done ? 'dend' : 'duel';
    if (s.done && !wasEnd && !ON.duelRep) {
      ON.duelRep = s.round;
      const r = duelRank(s), mi = r.findIndex((x) => x.pid === myPid());
      if (mi >= 0) {
        if (mi === 0 && r.length > 1 && r[0].pts > (r[1] || {}).pts) { ST.raceWins = (ST.raceWins || 0) + 1; saveST(); }
        addActivity({ games: 1, pairs: r[mi].pts, xp: r[mi].pts * 5 + Math.max(0, 20 - mi * 5) });
        report({ kind: 'duel', level: s.level, score: r[mi].pts, pairs: r[mi].pts, acc: s.moves[myPid()] ? Math.round((r[mi].pts / s.moves[myPid()]) * 100) : 0 });
      }
    }
    if (!s.done) ON.duelRep = 0;
    if (route().name !== 'online') go('online'); else softRender();
  }
  function duelRank(s) { return s.order.map((pid) => ({ pid, pts: s.scores[pid] || 0, who: s.names[pid] || { name: '…', avatar: '👤' } })).sort((a, b) => b.pts - a.pts); }
  function duelAdvance(s) {
    const here = new Set(ON.people.map((p) => p.pid));
    for (let k = 0; k < s.order.length; k++) { s.turn = (s.turn + 1) % s.order.length; if (here.has(s.order[s.turn])) return; }
  }
  function duelFlip(pid, i) {
    const s = ON.duel;
    if (!s || s.done || s.busy || s.order[s.turn] !== pid || s.matched[i] != null || s.open.indexOf(i) >= 0 || i < 0 || i >= s.cards.length) return;
    s.open.push(i);
    if (s.open.length < 2) { s.last = null; return duelBroadcast(); }
    const [a, b] = s.open, A = s.cards[a], B = s.cards[b];
    s.moves[pid] = (s.moves[pid] || 0) + 1;
    if (A.w === B.w && A.s !== B.s) {
      s.matched[a] = s.matched[b] = pid; s.scores[pid] = (s.scores[pid] || 0) + 1; s.open = [];
      s.last = { pid, ok: true, w: A.w, seq: s.seq + 1 };
      if (Object.keys(s.matched).length >= s.cards.length) s.done = true;
      return duelBroadcast();
    }
    s.busy = true; s.last = { pid, ok: false, seq: s.seq + 1 };
    duelBroadcast();
    const rd = s.round;
    setTimeout(() => { if (!ON || !ON.duel || ON.duel.round !== rd) return; s.open = []; s.busy = false; s.last = null; duelAdvance(s); duelBroadcast(); }, 1400);
  }
  function duelClick(i) {
    const s = ON.duel; if (!s || s.done) return;
    if (s.order[s.turn] !== myPid()) { toast('Hozir sizning navbatingiz emas', 'warn'); return; }
    if (s.busy || s.matched[i] != null || s.open.indexOf(i) >= 0) return;
    if (isHost()) duelFlip(myPid(), i); else ON.net.send({ t: 'dflip', pid: myPid(), i, round: s.round });
  }
  function duelCheckTurn() {
    const s = ON && ON.duel; if (!s || s.done || s.busy || !isHost()) return;
    if (!ON.people.some((p) => p.pid === s.order[s.turn])) { s.open = []; duelAdvance(s); duelBroadcast(); }
  }
  function duelFace(c) {
    const w = byId.get(c.w); if (!w) return '?';
    if (c.s === 'a') return '<span class="han dh" style="font-size:' + (w.hanzi.length > 2 ? 15 : 22) + 'cqw">' + esc(w.hanzi) + '</span><small>' + esc(w.pinyin) + '</small>';
    const t = MN(w) || ''; return '<span class="dt" style="font-size:' + (t.length > 18 ? 9 : t.length > 10 ? 11 : 14) + 'cqw">' + esc(t.split(/[;,]/)[0]) + '</span>';
  }
  function drawDuel(el, head, bindX) {
    const s = ON.duel, n = s.cards.length, cur = s.order[s.turn], mine = cur === myPid();
    const cols = n <= 12 ? 4 : n <= 16 ? 4 : n <= 20 ? 5 : 6;
    const r = duelRank(s);
    if (ON.phase === 'dend') {
      el.innerHTML = head('⚔️ Duel yakunlandi', 'Xona ' + ON.code) +
        '<div class="podium">' + [1, 0, 2].map((i) => r[i] ? '<div class="pd p' + (i + 1) + '"><span class="pa">' + esc(r[i].who.avatar) + '</span><b>' + esc(r[i].who.name) + '</b><small>' + r[i].pts + ' juft</small><div class="pb">' + (i + 1) + '</div></div>' : '<div></div>').join('') + '</div>' +
        '<div class="card-ui rank">' + r.map((x, i) => '<div class="rk' + (x.pid === myPid() ? ' me' : '') + '"><span>' + (i + 1) + '</span><span class="pa">' + esc(x.who.avatar) + '</span><b>' + esc(x.who.name) + '</b><em>' + x.pts + ' juft · ' + (s.moves[x.pid] || 0) + ' yurish</em></div>').join('') + '</div>' +
        '<h3>So\'zlar</h3><div class="wordlist">' + s.words.map((w) => '<div class="wl-item"><span class="h">' + esc(w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(w.pinyin) + '</div><div class="u">' + esc(MN(w)) + '</div></div><button class="icon-btn" data-say="' + esc(w.hanzi) + '">' + IC.spk + '</button></div>').join('') + '</div>' +
        (isHost() ? '<button class="btn primary lg" id="dAgain" style="width:100%;margin-top:14px">' + IC.refresh + ' Yana duel</button>' : '<div class="empty">Xona egasi yangi raund boshlashi mumkin</div>') + tgLine();
      bindX();
      $$('[data-say]', el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
      const a = $('#dAgain', el); if (a) a.onclick = hostStart;
      return;
    }
    const who = s.names[cur] || { name: '…', avatar: '👤' };
    el.innerHTML = head('⚔️ Duel', mine ? '👉 Sizning navbatingiz!' : 'Navbat: ' + who.avatar + ' ' + who.name) +
      '<div class="dscore">' + s.order.map((pid) => { const x = s.names[pid] || { name: '…', avatar: '👤' }; return '<div class="ds' + (pid === cur ? ' cur' : '') + (pid === myPid() ? ' me' : '') + '"><span class="pa">' + esc(x.avatar) + '</span><b>' + esc(x.name) + '</b><em>' + (s.scores[pid] || 0) + '</em></div>'; }).join('') + '</div>' +
      '<div class="dboard' + (mine ? ' myturn' : '') + '" style="--dc:' + cols + '">' + s.cards.map((c, i) => { const up = s.open.indexOf(i) >= 0 || s.matched[i] != null, own = s.matched[i] != null ? s.names[s.matched[i]] : null; return '<button class="dc' + (up ? ' up' : '') + (own ? ' m' : '') + (s.last && !s.last.ok && s.open.indexOf(i) >= 0 ? ' no' : '') + '" data-i="' + i + '">' + (up ? duelFace(c) : '<span class="seal">' + (c.s === 'a' ? '汉' : '译') + '</span>') + (own ? '<i class="own">' + esc(own.avatar) + '</i>' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="small muted" style="text-align:center">Juft topsangiz — yana yurasiz. Ko\'p juft topgan g\'olib.</p>';
    bindX();
    $$('.dc', el).forEach((b) => (b.onclick = () => duelClick(+b.dataset.i)));
  }

  /* ---- Ko'rinishlar ---- */
  function vOnline(v, arg) {
    if (!ON && arg && /^\d{4}$/.test(arg)) { onlineJoin(arg, 'player'); return; }
    v.innerHTML = '<div id="onlineView"></div>';
    drawOnline($('#onlineView', v));
  }
  function peopleHTML() {
    return '<div class="people">' + ON.people.slice().sort((a, b) => b.host - a.host || a.joined - b.joined).map((p) => '<div class="person' + (p.pid === myPid() ? ' me' : '') + '"><span class="pa">' + esc(p.avatar) + '</span><b>' + esc(p.name) + '</b>' + (p.host ? '<small>' + (ON.mode === 'quiz' ? 'o\'qituvchi' : 'xona egasi') + '</small>' : '') + '</div>').join('') + '</div>';
  }
  function joinUrl() { return location.origin + location.pathname + '#online/' + ON.code; }
  function qrSVG(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (e) { return ''; } }
  function drawOnline(el) {
    if (!ON) return drawOnlineMenu(el);
    const head = (title, sub) => '<div class="game-head"><button class="icon-btn" id="oX" aria-label="Chiqish">' + IC.back + '</button><div class="title"><b>' + title + '</b><span>' + sub + '</span></div><span class="pill2">👥 ' + ON.people.length + '</span></div>';
    const bindX = () => { const x = $('#oX', el); if (x) x.onclick = async () => { if (await confirmBox('Xonadan chiqasizmi?', isHost() ? 'Xona yopiladi va barcha o\'yinchilar chiqariladi.' : 'O\'yindan chiqasiz.', 'Chiqish')) onlineLeave(); }; };
    const M = OMODES[ON.mode] || { ic: '👥', name: 'Onlayn' };
    if (ON.phase === 'connecting') { el.innerHTML = '<div class="empty">⏳ Xonaga ulanmoqda… (' + esc(ON.code) + ')</div>'; return; }
    if (ON.phase === 'lobby') {
      const s = ON.setupInfo;
      el.innerHTML = head(M.ic + ' ' + M.name, 'Xona ' + ON.code) +
        '<div class="card-ui lobby"><div class="room-code"><span>Xona kodi</span><b>' + ON.code + '</b></div>' +
        (isHost() ? '<div class="qr">' + qrSVG(joinUrl()) + '</div><p class="small muted" style="text-align:center;margin:4px 0 0">Telefon kamerasi bilan skanerlang yoki ilovada <b>Onlayn → Xonaga kirish</b> ni bosib, kodni kiriting</p>' : '<p class="muted" style="text-align:center">' + (s ? esc(s) : 'Xona egasi sozlamoqda…') + '</p>') + '</div>' +
        '<div class="section-title"><h3>O\'yinchilar (' + ON.people.length + ')</h3></div>' + peopleHTML() +
        (isHost() ? '<div class="start-bar" style="margin-top:14px"><div><b>' + esc(ON.setupInfo || '') + '</b><div class="small muted">' + (ON.mode === 'quiz' ? 'Kamida 1 ta o\'quvchi kerak' : 'Kamida 2 ta o\'yinchi kerak') + '</div></div><button class="btn primary lg" id="oGo">' + IC.play + ' Boshlash</button></div>' : '<div class="empty">⏳ O\'yin boshlanishini kuting…</div>');
      bindX();
      const g = $('#oGo', el);
      if (g) { const n = ON.people.length; g.disabled = ON.mode === 'quiz' ? n < 2 : n < 2; g.onclick = hostStart; }
      return;
    }
    if ((ON.phase === 'duel' || ON.phase === 'dend') && ON.duel) return drawDuel(el, head, bindX);
    if (ON.phase === 'wait' || ON.phase === 'results' || ON.phase === 'play') {
      const r = raceRank(), fin = ON.phase === 'results';
      el.innerHTML = head('🏁 Poyga', fin ? 'Natijalar' : 'Boshqalarni kutmoqdamiz…') +
        (fin ? '<div class="podium">' + [1, 0, 2].map((i) => r[i] ? '<div class="pd p' + (i + 1) + '"><span class="pa">' + esc(r[i].who.avatar) + '</span><b>' + esc(r[i].who.name) + '</b><div class="pb">' + (i + 1) + '</div></div>' : '<div></div>').join('') + '</div>' : '') +
        '<div class="card-ui rank">' + r.map((x, i) => '<div class="rk' + (x.pid === myPid() ? ' me' : '') + '"><span>' + (i + 1) + '</span><span class="pa">' + esc(x.who.avatar) + '</span><b>' + esc(x.who.name) + '</b><em>' + (x.done ? '✅ ' + x.time + ' s · ' + x.moves + ' yurish' : x.pairs + '/' + (x.total || '?') + ' juft') + '</em></div>').join('') + '</div>' +
        (ON.phase === 'play' && G && G.cfg.online && !G.done ? '<button class="btn primary lg" id="oBack" style="width:100%;margin-top:14px">' + IC.play + ' O\'yinga qaytish</button>' : '') +
        (fin && isHost() ? '<div class="row" style="margin-top:14px"><button class="btn primary lg" id="oAgain" style="flex:1">' + IC.refresh + ' Yana raund</button></div>' : fin ? '<div class="empty">Xona egasi yangi raundni boshlashi mumkin</div>' : '') + tgLine();
      bindX();
      const a = $('#oAgain', el); if (a) a.onclick = hostStart;
      const ob = $('#oBack', el); if (ob) ob.onclick = () => go('game');
      return;
    }
    if (ON.phase === 'q' || ON.phase === 'quiz') {
      const q = ON.q; if (!q) { el.innerHTML = '<div class="empty">⏳</div>'; return; }
      const left = Math.max(0, Math.ceil((q.dur - (Date.now() - ON.qAt)) / 1000));
      const prompt = q.prompt.hanzi ? '<div class="qp han">' + esc(q.prompt.hanzi) + '</div>' + (isHost() ? '<div class="f-py" style="font-size:20px">' + esc(q.prompt.pinyin) + '</div>' : '') : q.prompt.text ? '<div class="qp txt">' + esc(q.prompt.text) + '</div>' : '<button class="btn primary lg" id="qSay">' + IC.spk + ' Qayta tinglash</button>';
      const ask = { h2m: 'Bu so\'z nimani anglatadi?', m2h: 'Qaysi iyeroglif?', a2h: 'Eshitganingizni toping' }[q.k];
      const answered = isHost() && ON.quiz ? Object.keys(ON.quiz.answers).length : 0, players = ON.people.filter((p) => !p.host).length;
      el.innerHTML = head('🎓 ' + (q.i + 1) + ' / ' + q.n, ask) +
        '<div class="card-ui qcard"><div class="qtimer"><i style="animation-duration:' + q.dur + 'ms"></i></div><div class="qleft" id="qLeft">' + left + '</div>' + prompt + '</div>' +
        '<div class="qopts' + (isHost() ? ' host' : '') + '">' + q.opts.map((o, i) => '<button class="qo' + (ON.myAns === i ? ' sel' : '') + (ON.myAns != null && ON.myAns !== i ? ' dim' : '') + '" data-c="' + i + '" style="--qc:' + QCOLORS[i] + '"><span class="qs">' + QSHAPES[i] + '</span><span class="' + (q.k === 'h2m' ? '' : 'han') + '">' + esc(o) + '</span></button>').join('') + '</div>' +
        (isHost() ? '<div class="row" style="justify-content:space-between;margin-top:12px"><span class="muted">Javob berdi: <b>' + answered + ' / ' + players + '</b></span><button class="btn" id="qEnd">Javoblarni ko\'rsatish</button></div>' : ON.myAns != null ? '<div class="empty">✅ Javob yuborildi — natijani kuting</div>' : '');
      bindX();
      const sb = $('#qSay', el); if (sb) sb.onclick = () => speakBtn(q.prompt.say);
      if (!isHost()) $$('.qo', el).forEach((b) => (b.onclick = () => quizSend(+b.dataset.c)));
      const qe = $('#qEnd', el); if (qe) qe.onclick = () => { clearTimeout(ON.qTimer); quizClose(); };
      clearInterval(ON.tick); ON.tick = setInterval(() => { const l = $('#qLeft'); if (!l || !ON || ON.phase !== 'q') { clearInterval(ON && ON.tick); return; } l.textContent = Math.max(0, Math.ceil((q.dur - (Date.now() - ON.qAt)) / 1000)); }, 250);
      return;
    }
    if (ON.phase === 'rev') {
      const m = ON.rev, mine = m.res[myPid()], meR = (m.full || []).find((x) => x.pid === myPid());
      const total = m.dist.reduce((a, b) => a + b, 0) || 1;
      el.innerHTML = head('🎓 ' + (m.i + 1) + ' / ' + m.n, 'Javob') +
        (!isHost() ? '<div class="verdict ' + (mine && mine.ok ? 'ok' : 'bad') + '">' + (mine ? (mine.ok ? '✅ To\'g\'ri! +' + mine.pts : '❌ Noto\'g\'ri') : '⏱ Javob berilmadi') + (meR ? '<small>' + meR.rank + '-o\'rin · ' + meR.pts + ' ball</small>' : '') + '</div>' : '') +
        '<div class="card-ui" style="text-align:center"><div class="qp han" style="font-size:48px">' + esc(m.word.hanzi) + '</div><div class="f-py" style="font-size:18px">' + esc(m.word.pinyin) + '</div><div style="font-weight:700;margin-top:4px">' + esc(m.word.uz) + '</div>' +
        '<div class="dist">' + (ON.q ? ON.q.opts : []).map((o, i) => '<div class="db' + (i === m.correct ? ' right' : '') + '"><div class="dbar"><i style="height:' + Math.round((m.dist[i] || 0) / total * 100) + '%;background:' + QCOLORS[i] + '"></i></div><span>' + QSHAPES[i] + ' ' + (m.dist[i] || 0) + '</span></div>').join('') + '</div></div>' +
        '<div class="section-title"><h3>Reyting</h3></div><div class="card-ui rank">' + m.board.slice(0, isHost() ? 10 : 5).map((b, i) => '<div class="rk' + (b.pid === myPid() ? ' me' : '') + '"><span>' + (i + 1) + '</span><span class="pa">' + esc(b.avatar) + '</span><b>' + esc(b.name) + '</b><em>' + b.pts + '</em></div>').join('') + '</div>' +
        (isHost() ? '<button class="btn primary lg" id="qNext" style="width:100%;margin-top:14px">' + (m.i + 1 >= m.n ? '🏆 Yakuniy natijalar' : 'Keyingi savol →') + '</button>' : '');
      bindX();
      const nx = $('#qNext', el); if (nx) nx.onclick = quizNext;
      return;
    }
    if (ON.phase === 'final') {
      const r = ON.finalBoard || [], myI = r.findIndex((x) => x.pid === myPid());
      el.innerHTML = head('🏆 Viktorina yakunlandi', ON.code) +
        '<div class="podium">' + [1, 0, 2].map((i) => r[i] ? '<div class="pd p' + (i + 1) + '"><span class="pa">' + esc(r[i].avatar) + '</span><b>' + esc(r[i].name) + '</b><small>' + r[i].pts + '</small><div class="pb">' + (i + 1) + '</div></div>' : '<div></div>').join('') + '</div>' +
        (myI >= 0 ? '<div class="verdict ok">Siz ' + (myI + 1) + '-o\'rindasiz · ' + r[myI].pts + ' ball · ' + r[myI].ok + ' ta to\'g\'ri</div>' : '') +
        '<div class="card-ui rank">' + r.map((b, i) => '<div class="rk' + (b.pid === myPid() ? ' me' : '') + '"><span>' + (i + 1) + '</span><span class="pa">' + esc(b.avatar) + '</span><b>' + esc(b.name) + '</b><em>' + b.pts + ' · ' + b.ok + '✓</em></div>').join('') + '</div>' +
        (isHost() ? '<div class="row" style="margin-top:14px"><button class="btn primary lg" id="qAgain" style="flex:1">' + IC.refresh + ' Yangi viktorina</button>' + (TP.pin ? '<button class="btn lg" id="qGift">🎁 Suyak berish</button>' : '') + '</div>' : '') + tgLine();
      bindX();
      const qa = $('#qAgain', el); if (qa) qa.onclick = () => { ON.phase = 'lobby'; ON.quiz = null; hostAnnounce(); hostStart(); };
      const qg = $('#qGift', el); if (qg) qg.onclick = () => quizReward(r);
      return;
    }
  }
  function drawOnlineMenu(el) {
    const online = navigator.onLine !== false;
    const p = me() || { target: 1 };
    const st = { mode: LS.get('hskm_omode', 'race'), level: p.target || 1, lessons: (S.lastLessons[p.target || 1] || []).slice(), pairs: 6, limit: 90, qn: 10, qsec: 15 };
    el.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>👥 Onlayn o\'yin</h2></div>' +
      (!online && !useLocalNet() ? '<div class="install remind"><div class="ic">📡</div><div><b>Internet yo\'q</b><div class="small muted">Onlayn o\'yin uchun barcha telefonlarda internet bo\'lishi kerak</div></div></div>' : '') +
      '<div class="grid2" style="margin-top:12px"><div class="card-ui"><h3>🔑 Xonaga kirish</h3><p class="small muted" style="margin:6px 0 12px">Do\'stingiz yoki o\'qituvchi bergan 4 xonali kodni kiriting</p><div class="row"><input class="input code-in" id="oCode" inputmode="numeric" maxlength="4" placeholder="0000" autocomplete="off"><button class="btn primary lg" id="oJoin">Kirish</button></div></div>' +
      '<div class="card-ui"><h3>➕ Xona ochish</h3><div class="act-grid three" id="oModes">' + Object.entries(OMODES).map(([k, m]) => '<button class="act" data-k="' + k + '"><span class="ai">' + m.ic + '</span><b>' + m.name + '</b></button>').join('') + '</div><p class="small muted" id="oHint" style="margin:10px 0"></p>' +
      '<div class="grid2 tight"><label class="field">Daraja<select class="input" id="oLv">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '"' + (L === st.level ? ' selected' : '') + '>HSK ' + L + '</option>').join('') + '</select></label>' +
      '<label class="field">' + 'Darslar<select class="input" id="oLs"></select></label>' +
      '<label class="field" id="fPairs">Juftlar<select class="input" id="oPairs"><option value="6">6 juft</option><option value="8">8 juft</option><option value="12">12 juft</option></select></label>' +
      '<label class="field" id="fQn">Savollar<select class="input" id="oQn"><option>10</option><option>15</option><option>20</option></select></label>' +
      '<label class="field" id="fQs">Har savolga<select class="input" id="oQs"><option value="10">10 s</option><option value="15" selected>15 s</option><option value="20">20 s</option><option value="30">30 s</option></select></label></div>' +
      '<button class="btn primary lg" id="oCreate" style="width:100%;margin-top:12px">Xona ochish</button></div></div>' +
      '<p class="small muted" style="margin-top:14px">Onlayn o\'yin internet orqali ishlaydi (Supabase Realtime). Ismingiz va avataringiz profilingizdan olinadi.</p>';
    const sync = () => {
      $$('#oModes .act', el).forEach((b) => b.classList.toggle('active', b.dataset.k === st.mode));
      $('#oHint', el).textContent = OMODES[st.mode].hint;
      $('#fPairs', el).classList.toggle('hidden', st.mode === 'quiz');
      $('#fQn', el).classList.toggle('hidden', st.mode !== 'quiz'); $('#fQs', el).classList.toggle('hidden', st.mode !== 'quiz');
    };
    const fillLs = () => { const L = +$('#oLv', el).value; $('#oLs', el).innerHTML = '<option value="">Butun daraja</option>' + lessonsOf(L).map(([l, n]) => '<option value="' + l + '">' + l + '-' + lessonWord(L) + ' (' + n + ')</option>').join('') + ''; };
    $$('#oModes .act', el).forEach((b) => (b.onclick = () => { st.mode = b.dataset.k; LS.set('hskm_omode', st.mode); sync(); }));
    $('#oLv', el).onchange = fillLs; fillLs(); sync();
    const code = $('#oCode', el);
    code.oninput = () => { code.value = code.value.replace(/\D/g, '').slice(0, 4); };
    $('#oJoin', el).onclick = () => { if (!/^\d{4}$/.test(code.value)) return toast('4 xonali kodni kiriting', 'warn'); onlineJoin(code.value, 'player'); };
    code.onkeydown = (e) => { if (e.key === 'Enter') $('#oJoin', el).click(); };
    $('#oCreate', el).onclick = () => {
      const L = +$('#oLv', el).value, lsv = $('#oLs', el).value;
      let lessons = [];
      if (lsv) lessons = [+lsv];
      const s = { mode: st.mode, level: L, lessons, pairs: Math.min(st.mode === 'duel' ? 10 : 12, +$('#oPairs', el).value), limit: +$('#oPairs', el).value >= 12 ? 150 : 90, qn: +$('#oQn', el).value, qsec: +$('#oQs', el).value };
      const n = selectPool({ level: L, lessons, types: { w: true, n: false, g: false }, mode: 'meaning' }).length;
      if (n < (s.mode !== 'quiz' ? s.pairs : 4)) return toast('Bu darsda so\'z yetarli emas (' + n + ' ta)', 'warn');
      const c = String(Math.floor(1000 + Math.random() * 9000));
      onlineJoin(c, 'host', s).then(() => { if (!ON) return; ON.mode = s.mode; ON.setupInfo = OMODES[s.mode].name + ' · HSK ' + L + (lessons.length ? ', ' + lessons[0] + '-' + lessonWord(L) : '') + ' · ' + (s.mode !== 'quiz' ? s.pairs + ' juft' : s.qn + ' savol, ' + s.qsec + ' s'); ON.net.track(onMeta()); hostAnnounce(); softRender(); });
    };
  }


  /* ================= Bulut: guruh, natijalar navbati, o'qituvchi paneli, uyga vazifa, reyting, sertifikat ================= */
  const RPC_ERR = { bad_session: 'Sessiya tugadi — qayta kiring', no_group: "Bunday guruh topilmadi — kodni tekshiring", no_student: "Avval guruhga qo'shiling", not_eligible: "Sertifikat uchun darajadagi so'zlarning kamida 90% i o'rganilgan bo'lishi kerak", no_access: "Bu guruhga ruxsat yo'q", bad_tasks: "Kamida 1 ta (ko'pi bilan 10 ta) topshiriq tanlang", bad_sid: "Profil identifikatori xato" };
  async function sbRpc(fn, args) {
    if (navigator.onLine === false) throw Object.assign(new Error("Internet yo'q"), { raw: 'offline' });
    await loadScript('js/vendor/supabase.js');
    if (!sbClient) sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 30 } } });
    const { data, error } = await sbClient.rpc(fn, args || {});
    if (error) {
      const raw = String(error.message || error.code || 'xato');
      const k = Object.keys(RPC_ERR).find((x) => raw.indexOf(x) >= 0);
      let msg = k ? RPC_ERR[k] : /bad_pin|bad_session/i.test(raw) ? 'Sessiya tugadi — qayta kiring' : /too_many|throttl|limit/i.test(raw) ? "Juda ko'p urinish — 15 daqiqadan so'ng qayta urining" : /fetch|network|Failed/i.test(raw) ? 'Serverga ulanib bo\'lmadi' : raw;
      throw Object.assign(new Error(msg), { raw });
    }
    return data;
  }
  function sidOf(p) { if (!p.sid) { p.sid = p.id + '-' + Math.random().toString(36).slice(2, 8); saveP(); } return p.sid; }
  const appUrl = (h) => location.origin + location.pathname + '#' + h;
  function relTime(t) {
    if (!t) return 'hech qachon';
    const s = (Date.now() - new Date(t).getTime()) / 1000;
    if (s < 90) return 'hozirgina'; if (s < 3600) return Math.round(s / 60) + ' daq. oldin'; if (s < 86400) return Math.round(s / 3600) + ' soat oldin';
    const a0 = new Date(t), b0 = new Date(); a0.setHours(0, 0, 0, 0); b0.setHours(0, 0, 0, 0);
    const d = Math.round((b0 - a0) / 86400000); return d <= 0 ? Math.round(s / 3600) + ' soat oldin' : d === 1 ? 'kecha' : d + ' kun oldin';
  }
  async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Nusxa olindi', 'ok'); } catch (e) { prompt('Nusxa oling:', t); } }
  async function shareLink(title, url) { if (navigator.share) { try { await navigator.share({ title, text: title + '\n' + url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } copyText(url); }

  /* ---- Guruhga qo'shilish ---- */
  async function joinGroup(code) {
    const p = me(); if (!p) return false;
    if (p.zsid) { toast("Siz Laoshi Zhuli guruhidasiz — guruh o'qituvchingiz tomonidan belgilanadi", 'warn'); return false; }
    code = String(code || '').trim().toUpperCase();
    if (!/^G[1-6][A-Z0-9]{4}$/.test(code)) { toast("Guruh kodi G va 5 belgidan iborat (masalan G1AB2C)", 'warn'); return false; }
    try {
      const g = await sbRpc('join_group', { p_code: code, p_sid: sidOf(p), p_name: p.name, p_avatar: p.avatar });
      p.group = { code: g.code, name: g.name, level: g.level }; saveP();
      toast('✅ «' + g.name + '» guruhiga qo\'shildingiz', 'ok'); flushOut();
      return true;
    } catch (e) { toast(e.message, 'bad'); return false; }
  }
  async function leaveGroup() {
    const p = me(); if (!p || !p.group) return;
    if (!(await confirmBox('Guruhdan chiqish', '«' + p.group.name + '» guruhidan chiqasiz. Natijalaringiz o\'qituvchiga boshqa yuborilmaydi.', 'Chiqish', true))) return;
    try { await sbRpc('leave_group', { p_sid: sidOf(p) }); } catch (e) { if (e.raw === 'offline') return toast(e.message, 'bad'); }
    delete p.group; saveP(); render();
  }

  /* ---- Natijalar navbati (internet bo'lmasa saqlanadi, keyin yuboriladi) ---- */
  const OUT_KEY = 'hskm_outbox';
  let XP0 = 0, flushing = false;
  function report(item) {
    const p = me(); if (!p) return;
    if (HW_TEST) { hwTestRestore(); XP0 = ST.xp || 0; return; }
    try { advOnReport(item); } catch (e) { console.warn(e); }
    if (item.hw) { const d = LS.get('hskm_hwdone', {}); const k = p.id + ':' + item.hw; d[k] = d[k] || {}; d[k][item.task] = 1; LS.set('hskm_hwdone', d); }
    scheduleBackup();
    if (!p.group) return;
    const it = Object.assign({ at: new Date().toISOString(), xp: Math.max(0, (ST.xp || 0) - XP0) }, item);
    if (it.missed) it.missed = Array.from(new Set(it.missed)).slice(0, 40);
    const q = LS.get(OUT_KEY, []); q.push({ pid: p.id, it }); LS.set(OUT_KEY, q.slice(-300));
    XP0 = ST.xp || 0;
    flushOut();
  }
  async function flushOut() {
    if (flushing || navigator.onLine === false) return;
    let q = LS.get(OUT_KEY, []); if (!q.length) return;
    flushing = true;
    try {
      for (const pid of Array.from(new Set(q.map((x) => x.pid)))) {
        const p = P.list.find((x) => x.id === pid);
        if (!p || !p.group) { q = q.filter((x) => x.pid !== pid); continue; }
        let rejoined = false;
        while (true) {
          const part = q.filter((x) => x.pid === pid).slice(0, 50); if (!part.length) break;
          try { await sbRpc('submit_results', { p_sid: sidOf(p), p_name: p.name, p_avatar: p.avatar, p_items: part.map((x) => x.it) }); }
          catch (e) {
            if (/no_student/.test(e.raw) && !rejoined) {
              rejoined = true;
              try { await sbRpc('join_group', { p_code: p.group.code, p_sid: sidOf(p), p_name: p.name, p_avatar: p.avatar }); continue; }
              catch (e2) { if (/no_group/.test(e2.raw)) { delete p.group; saveP(); q = q.filter((x) => x.pid !== pid); break; } throw e2; }
            }
            throw e;
          }
          q = q.filter((x) => part.indexOf(x) < 0); LS.set(OUT_KEY, q);
        }
      }
      LS.set(OUT_KEY, q);
    } catch (e) { console.warn('Natijalar yuborilmadi:', e.message); }
    finally { flushing = false; }
  }
  addEventListener('online', () => flushOut());
  const missedOf = (ids) => Array.from(ids || []).map((id) => (byId.get(id) || {}).hanzi).filter(Boolean);
  function hwDone(code) { const p = me(); return p ? (LS.get('hskm_hwdone', {})[p.id + ':' + code] || {}) : {}; }

  /* ---- 📖 Ochiq dars sahifasi (#dars/<token>) — laoshi guruh chatiga tashlagan havola, kirishsiz ochiladi ---- */
  async function vDars(v, token) {
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    let r; try { r = await sbRpc('lesson_public', { p_token: String(token || '') }); } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; return; }
    if (!r) { v.innerHTML = '<div class="empty">Havola noto\'g\'ri yoki eskirgan.</div>'; return; }
    const fd = (d) => String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '.' + String(d).slice(0, 4);
    const W = r.words || [];
    v.innerHTML = '<div class="card-ui"><div class="small muted">📚 ' + esc(r.group) + ' · ' + fd(r.day) + '</div><h2 style="margin:4px 0 2px">' + (r.level && r.lesson ? 'HSK ' + r.level + ' · ' + r.lesson + '-dars' : 'Dars xulosasi') + '</h2>' + (r.topic ? '<div class="muted">📖 ' + esc(r.topic) + '</div>' : '') +
      (r.level && r.lesson ? '<button class="btn primary" id="dGo" style="margin-top:12px;width:100%">' + IC.play + ' So\'zlarni mashq qilish</button>' : '') + '</div>' +
      (W.length ? '<div class="section-title"><h3>🈶 Yangi so\'zlar (' + W.length + ')</h3></div><div class="card-ui"><div class="vlist">' + W.map((w) => '<div class="vrow"><button class="avatar" data-say="' + esc(w.h) + '" title="Tinglash" style="cursor:pointer">🔊</button><div class="m"><div class="u" style="font-size:19px">' + esc(w.h) + ' <span class="small muted">' + esc(w.p) + '</span></div><div class="e">' + esc(w.u || '') + '</div></div></div>').join('') + '</div></div>' : '') +
      (r.photos ? '<div class="section-title"><h3>📷 Doska</h3></div><div class="ls-ph" id="dPh">' + Array.from({ length: r.photos }, (_, i) => '<button class="ls-img" data-i="' + (i + 1) + '"><span class="small muted">📷</span></button>').join('') + '</div>' : '') +
      '<div class="card-ui" style="margin-top:14px"><div class="ls-text">' + esc(r.text) + '</div></div>' +
      '<p class="small muted center" style="margin-top:14px">HSK Xotira — Samarqand Konfutsiy instituti</p>';
    const go1 = $('#dGo', v); if (go1) go1.onclick = () => go('setup', r.level + '.' + r.lesson);
    $$('[data-say]', v).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
    $$('[data-i]', v).forEach(async (b) => { try { const x = await sbRpc('lesson_public_photo', { p_token: String(token), p_i: +b.dataset.i }); if (x && x.d) { b.innerHTML = '<img src="data:' + (x.m || 'image/jpeg') + ';base64,' + x.d + '" alt="Doska">'; b.onclick = () => { const m = modal('<img src="' + b.querySelector('img').src + '" style="width:100%;border-radius:12px" alt=""><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>'); m.el.querySelector('[data-a="ok"]').onclick = () => m.close(); }; } } catch (e) {} });
  }

  /* ---- 📚 Dars arxivi: ustoz yuborgan dars xulosalari (Laoshi Zhuli → Davomat → «Dars xulosasi») ---- */
  function vLessons(v) {
    const p = me(); if (!p || !p.group) { go('home'); return; }
    const code = p.group.code;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="bk" aria-label="Orqaga">' + IC.back + '</button><div class="title"><b>📚 Dars arxivi</b><span>' + esc(p.group.name) + '</span></div></div><div id="lsL"><div class="empty">Yuklanmoqda…</div></div>';
    $('#bk', v).onclick = () => go('home');
    sbRpc('lesson_archive', { p_code: code }).then((L) => {
      const el = $('#lsL', v); if (!el) return;
      if (!L.length) { el.innerHTML = '<div class="empty">Hozircha dars xulosalari yo\'q.<br><span class="small muted">Ustozingiz darsdan keyin xulosa yuborganda shu yerda paydo bo\'ladi: mavzu, yangi so\'zlar, uy vazifasi va doska rasmi.</span></div>'; return; }
      const fd = (d) => String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '.' + String(d).slice(0, 4);
      el.innerHTML = L.map((x) => '<div class="card-ui ls-card"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div><b>' + fd(x.day) + '</b>' + (x.level && x.lesson ? ' <span class="badge gray">HSK ' + x.level + ' · ' + x.lesson + '-dars</span>' : '') + (x.topic ? '<div class="small muted" style="margin-top:2px">📖 ' + esc(x.topic) + '</div>' : '') + '</div>' +
        (x.level && x.lesson ? '<button class="btn sm primary" data-ls="' + x.level + '.' + x.lesson + '">' + IC.play + ' Mashq</button>' : '') + '</div>' +
        '<div class="ls-text">' + esc(x.text) + '</div>' +
        (x.photos.length ? '<div class="ls-ph">' + x.photos.map((id) => '<button class="ls-img" data-ph="' + id + '"><span class="small muted">📷</span></button>').join('') + '</div>' : '') + '</div>').join('');
      $$('[data-ls]', el).forEach((b) => (b.onclick = () => go('setup', b.dataset.ls)));
      // rasmlar ko'rinishga kelganda yuklanadi
      const load = async (b) => { if (b.dataset.ok) return; b.dataset.ok = 1; try { const r = await sbRpc('lesson_photo', { p_code: code, p_id: +b.dataset.ph }); if (r && r.d) { b.innerHTML = '<img src="data:' + (r.m || 'image/jpeg') + ';base64,' + r.d + '" alt="Doska">'; b.onclick = () => { const m = modal('<img src="' + b.querySelector('img').src + '" style="width:100%;border-radius:12px" alt=""><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>', { wide: true }); m.el.querySelector('[data-a="ok"]').onclick = () => m.close(); }; } else b.innerHTML = '<span class="small muted">—</span>'; } catch (e) { b.dataset.ok = ''; } };
      const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } })) : null;
      $$('[data-ph]', el).forEach((b) => (io ? io.observe(b) : load(b)));
    }).catch((e) => { const el = $('#lsL', v); if (el) el.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; });
  }

  /* ---- Guruh kartasi (profil): reyting va uyga vazifalar ---- */
  function groupCardHTML() {
    const p = me(); if (!p) return '';
    if (!p.group && p.zsid) return '';
    if (!p.group) return '<div class="card-ui" style="margin-top:14px"><h3>👥 Guruh</h3><p class="small muted" style="margin:6px 0 10px">O\'qituvchingiz bergan guruh kodini kiriting — natijalaringiz o\'qituvchi paneliga boradi, haftalik reytingda qatnashasiz va uyga vazifalarni olasiz.</p><div class="row"><input class="input code-in" id="gCode" maxlength="6" placeholder="G1AB2C" autocomplete="off" style="text-transform:uppercase;letter-spacing:.12em;max-width:180px"><button class="btn primary" id="gJoin">Qo\'shilish</button></div></div>';
    return '<div class="card-ui" style="margin-top:14px"><h3 class="row" style="justify-content:space-between"><span>👥 ' + esc(p.group.name) + ' ' + (p.zsid ? '<span class="badge gray">Laoshi Zhuli</span></span>' : '<span class="badge gray">' + esc(p.group.code) + '</span></span><button class="btn sm ghost" id="gLeave">Chiqish</button>') + '</h3>' +
      '<div id="gHw" class="small muted" style="margin-top:8px">Uyga vazifalar yuklanmoqda…</div>' +
      '<button class="btn sm" id="gArch" style="margin-top:10px">📚 Dars arxivi — o\'tilgan darslar</button>' +
      '<h3 style="margin-top:14px">🏆 Haftalik reyting <span class="small muted">(so\'nggi 7 kun, XP)</span></h3><div id="gLb" class="rank" style="margin-top:8px"><div class="small muted">Yuklanmoqda…</div></div>' +
      '<p class="small muted" style="margin:10px 0 0" id="gQ"></p></div>';
  }
  const GCHK = {};
  function bindGroupCard(v) {
    const p = me(); if (!p) return;
    const gj = $('#gJoin', v);
    if (gj) { const ci = $('#gCode', v); ci.oninput = () => { ci.value = ci.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }; gj.onclick = async () => { gj.disabled = true; if (await joinGroup(ci.value)) render(); gj.disabled = false; }; return; }
    const gl = $('#gLeave', v); if (gl) gl.onclick = leaveGroup;
    const qn = LS.get(OUT_KEY, []).filter((x) => x.pid === p.id).length;
    if (qn) $('#gQ', v).textContent = '📤 ' + qn + ' ta natija internet paydo bo\'lganda yuboriladi';
    const code = p.group.code;
    if (!GCHK[p.id]) { GCHK[p.id] = 1; sbRpc('join_group', { p_code: code, p_sid: sidOf(p), p_name: p.name, p_avatar: p.avatar }).catch((e) => { if (/no_group/.test(e.raw || '')) { delete p.group; saveP(); toast("Guruh o'qituvchi tomonidan o'chirilgan", 'warn'); render(); } }); }
    sbRpc('group_leaderboard', { p_code: code }).then((rows) => {
      const el = $('#gLb'); if (!el) return;
      const sid = sidOf(p);
      el.innerHTML = rows.length ? rows.slice(0, 15).map((r, i) => '<div class="rk' + (r.sid === sid ? ' me' : '') + '"><span>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span class="pa">' + esc(r.avatar || '👤') + '</span><b>' + esc(r.name) + (r.badges && r.badges.length ? ' <span class="lb-bdg" title="' + esc(r.badges.join(', ')) + '">' + esc(String(r.badges[0]).split(' ')[0]) + (r.badges.length > 1 ? '<small>+' + (r.badges.length - 1) + '</small>' : '') + '</span>' : '') + '</b><em>' + r.xp + ' XP · ' + r.games + ' mashq</em></div>').join('') + (rows.findIndex((r) => r.sid === sid) < 0 ? '<div class="small muted" style="padding:6px 2px">Siz bu hafta hali reytingda yo\'qsiz — bitta mashq bajaring!</div>' : '') : '<div class="small muted">Bu hafta hali hech kim mashq qilmagan. Birinchi bo\'ling!</div>';
    }).catch((e) => { const el = $('#gLb'); if (el) el.innerHTML = '<div class="small muted">' + esc(e.message) + '</div>'; });
    const gaB = $('#gArch'); if (gaB) gaB.onclick = () => go('lessons');
    Promise.all([sbRpc('group_homework', { p_code: code, p_sid: sidOf(p) }), sbRpc('my_homework_done', { p_sid: sidOf(p) }).catch(() => [])]).then(([hws, done]) => {
      const el = $('#gHw'); if (!el) return;
      if (!hws.length) { el.textContent = 'Hozircha uyga vazifa yo\'q.'; return; }
      el.innerHTML = '<div class="vlist">' + hws.map((h) => {
        const loc = hwDone(h.code), srv = done.filter((d) => d.hw === h.code).map((d) => d.task);
        const n = h.tasks.filter((t, i) => loc[i] || srv.indexOf(i) >= 0).length, all = n >= h.tasks.length;
        const late = h.due && h.due < dayKey() && !all;
        return '<div class="vrow" data-hw="' + h.code + '" style="cursor:pointer"><div class="avatar">' + (all ? '✅' : '📝') + '</div><div class="m"><div class="u">' + esc(h.title) + (h.personal ? ' <span class="badge">siz uchun</span>' : '') + '</div><div class="e">HSK ' + h.level + ' · ' + n + '/' + h.tasks.length + ' topshiriq' + (h.due ? ' · muddat ' + h.due : '') + (late ? ' · <span style="color:var(--bad)">muddati o\'tdi</span>' : '') + '</div></div><div class="acts"><button>' + IC.play + '</button></div></div>';
      }).join('') + '</div>';
      $$('[data-hw]', el).forEach((r) => (r.onclick = () => go('hw', r.dataset.hw)));
    }).catch((e) => { const el = $('#gHw'); if (el) el.textContent = e.message; });
  }

  /* ---- #join/KOD ---- */
  function vJoin(v, code) {
    const p = me();
    code = String(code || '').toUpperCase();
    v.innerHTML = '<div class="card-ui" style="max-width:520px;margin:20px auto;text-align:center">' + doggy('wave', 110) + '<h2 style="margin:6px 0">Guruhga qo\'shilish</h2><div class="room-code"><span>Guruh kodi</span><b>' + esc(code) + '</b></div>' +
      (p ? '<p class="muted">Profil: <b>' + esc(p.avatar + ' ' + p.name) + '</b>' + (p.group ? '<br><span class="small">Hozir «' + esc(p.group.name) + '» guruhidasiz — yangi guruhga o\'tasiz</span>' : '') + '</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="jNo">Bekor qilish</button><button class="btn primary lg" id="jYes">Qo\'shilish</button></div><p class="small muted" style="margin-top:12px">Boshqa o\'quvchi bo\'lsangiz, avval Profil → O\'quvchilar bo\'limida o\'z profilingizni tanlang.</p>' : '<p>Avval profil yarating.</p>') + '</div>';
    const n = $('#jNo', v); if (n) n.onclick = () => go('home');
    const y = $('#jYes', v); if (y) y.onclick = async () => { y.disabled = true; if (await joinGroup(code)) go('profile'); else y.disabled = false; };
  }

  /* ---- #hw/KOD — uyga vazifa sahifasi ---- */
  function hwCfg(h, i) {
    const t = h.tasks[i], k = t.k || 'memory';
    const ids = hwWordIds(h);
    return { k, cfg: { ids: ids || undefined, level: h.level, lessons: ids ? [] : (h.lessons || []).slice(), types: { w: true, n: ids ? true : !!t.names, g: !!ids }, mode: t.mode || 'meaning', size: t.size || 'medium', teams: false, mistakesOnly: false, hw: h.code, task: i, label: '📝 ' + h.title } };
  }
  function hwTestRestore() { if (HW_TEST && HW_TEST.snap) { ST = JSON.parse(HW_TEST.snap); saveST(); } }
  async function vHw(v, code) {
    const isTest = /~test$/i.test(String(code || ''));
    code = (String(code || '').toUpperCase().match(/[A-Z0-9]{6}/) || [''])[0];
    if (isTest) { if (HW_TEST && HW_TEST.code === code) hwTestRestore(); HW_TEST = { code, snap: JSON.stringify(ST) }; } else if (HW_TEST) { hwTestRestore(); HW_TEST = null; }
    v.innerHTML = '<div class="empty">⏳ Vazifa yuklanmoqda…</div>';
    let h;
    try { h = await sbRpc('get_homework', { p_hw: code }); } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; return; }
    if (route().name !== 'hw') return;
    if (!h) { v.innerHTML = '<div class="empty">❌ Bunday vazifa topilmadi (' + esc(code) + ')</div>'; return; }
    const p = me(), inGroup = !isTest && p && p.group && p.group.code === h.group;
    let srv = [];
    if (inGroup) { try { srv = (await sbRpc('my_homework_done', { p_sid: sidOf(p) })).filter((d) => d.hw === h.code).map((d) => d.task); } catch (e) {} }
    const loc = isTest ? {} : hwDone(h.code);
    const isDone = (i) => loc[i] || srv.indexOf(i) >= 0;
    const nDone = h.tasks.filter((t, i) => isDone(i)).length;
    const ls = h.tasks.every((t) => t.k === 'jadval') ? '' : (h.words || []).length ? 'zaif so\'zlar: ' + h.words.length + ' ta' : (h.lessons || []).length ? compactLessons(h.lessons) + '-' + lessonWord(h.level) : 'butun daraja';
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="hwX">' + IC.back + '</button><div class="title"><b>📝 ' + esc(h.title) + '</b><span>' + esc(h.group_name || '') + (ls ? ' · HSK ' + h.level + ', ' + ls : '') + '</span></div></div>' +
      '<div class="card-ui hw-head"><div>' + ring(nDone / h.tasks.length, 74, 8, nDone + '/' + h.tasks.length) + '</div><div><b>' + (nDone >= h.tasks.length ? '🎉 Barcha topshiriqlar bajarildi!' : 'Topshiriqlarni bajaring') + '</b><div class="small muted">' + (h.due ? 'Muddat: ' + h.due + (h.due < dayKey() ? ' (o\'tib ketdi)' : '') : 'Muddatsiz') + '</div>' +
      (isTest ? '<div class="small" style="color:var(--primary);margin-top:6px">🧪 <b>Sinov rejimi</b> — topshiriqlarni o\'zingiz bajarib ko\'ring. Natija, XP va vazifa holati hech qayerga yozilmaydi.</div>' : !inGroup ? '<div class="small" style="color:var(--warn);margin-top:6px">⚠️ Siz bu guruhda emassiz — natija o\'qituvchiga bormaydi. <button class="btn sm" id="hwJoin">' + esc(h.group) + ' ga qo\'shilish</button></div>' : '') + '</div></div>' +
      ((h.words || []).length ? '<div class="card-ui" style="margin-top:12px"><div class="small muted" style="margin-bottom:6px">Guruh ko\'p xato qilgan so\'zlar:</div><div class="miss-chips">' + h.words.map((hz) => { const w = words.find((y) => y.hanzi === hz); return '<span class="mchip" data-say="' + esc(hz) + '" style="cursor:pointer"><b class="han">' + esc(hz) + '</b>' + (w ? '<small>' + esc(w.pinyin) + ' · ' + esc(MN(w)).slice(0, 18) + '</small>' : '') + '</span>'; }).join('') + '</div></div>' : '') +
      '<div class="vlist" style="margin-top:12px">' + h.tasks.map((t, i) => { const A = ACTS[t.k] || ACTS.memory; return '<div class="vrow' + (isDone(i) ? ' cur' : '') + '"><div class="avatar">' + A.ic + '</div><div class="m"><div class="u">' + (i + 1) + '. ' + esc(A.name) + '</div>' + (t.k === 'jadval' ? '<div class="e notr" data-noi18n>' + esc(HSKJadval.about(t)) + '</div>' : '') + '<div class="e">' + (isDone(i) ? '✅ bajarildi' : 'bajarilmagan') + '</div></div><div class="acts"><button class="btn sm ' + (isDone(i) ? '' : 'primary') + '" data-t="' + i + '"' + (t.k === 'jadval' && t.once && isDone(i) ? ' disabled' : '') + '>' + (isDone(i) ? 'Qayta' : 'Boshlash') + '</button></div></div>'; }).join('') + '</div>';
    $('#hwX', v).onclick = () => { if (isTest) { hwTestRestore(); HW_TEST = null; go('teacher', h.group); } else go(p && p.group ? 'profile' : 'home'); };
    $$('.mchip[data-say]', v).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    const hj = $('#hwJoin', v); if (hj) hj.onclick = async () => { if (await joinGroup(h.group)) render(); };
    $$('[data-t]', v).forEach((b) => (b.onclick = () => {
      const { k, cfg } = hwCfg(h, +b.dataset.t);
      if (isTest) { cfg.hw = null; cfg.label = '🧪 ' + cfg.label; }
      if (k === 'jadval') go('jadval', 'hw-' + h.code + '-' + b.dataset.t + (isTest ? '~test' : ''));
      else if (k === 'memory') startGame(cfg);
      else if (k === 'speed') startGame(Object.assign(cfg, { speed: true, size: 'easy' }));
      else startDrill(k, cfg);
    }));
  }

  /* ---- O'qituvchi paneli (#teacher) ---- */
  const TP = { get pin() { try { return localStorage.getItem('hskm_tsess') || ''; } catch (e) { return ''; } }, set pin(x) { try { sessionStorage.removeItem('hskm_tpin'); x ? localStorage.setItem('hskm_tsess', x) : localStorage.removeItem('hskm_tsess'); } catch (e) {} }, name: '', role: '' };
  /* Laoshi Zhuli (Firebase) bilan bir xil login: ../config.js va ../shared/vendor/firebase-*.js */
  async function fbAuth() {
    await loadScript('../config.js'); await loadScript('../shared/vendor/firebase-app-compat.js'); await loadScript('../shared/vendor/firebase-auth-compat.js');
    const cfg = window.CI_CONFIG && window.CI_CONFIG.firebase; if (!cfg || !window.firebase) throw new Error('Laoshi Zhuli sozlamalari topilmadi');
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    return firebase.auth();
  }
  /* 🔐 B-2: yangi qurilma — Laoshi Zhuli dagi kabi Telegram'da tasdiqlanadi (server device_pending desa) */
  async function deviceAsk(user) {
    const U = 'https://rest-osbot.narzullayevumidjon976.workers.dev/auth/device';
    let dev = ''; try { dev = localStorage.getItem('ci.dev') || ''; if (!/^[a-f0-9]{32}$/.test(dev)) { dev = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('ci.dev', dev); } } catch (e) { dev = '0'.repeat(32); }
    const post = async () => (await fetch(U, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: await user.getIdToken(), dev, label: 'HSK Xotira · ' + (/Android|iPhone|iPad|Windows|Macintosh|Linux/.exec(navigator.userAgent) || ['Web'])[0] }), signal: AbortSignal.timeout(12000) })).json();
    let r; try { r = await post(); } catch (e) { throw new Error("Tasdiq serveri javob bermadi. Bir daqiqadan keyin qayta urinib ko'ring."); }
    if (r.ok) return;
    if (r.limited) throw new Error("So'rovlar juda ko'p. " + Math.max(1, Math.ceil((r.wait || 900) / 60)) + " daqiqadan keyin qayta urinib ko'ring.");
    if (!r.pending) throw new Error('Qurilma tasdiqlanmadi. Qayta kiring.');
    const msg = "🔐 Yangi qurilma: Telegram botdagi «Siz kiryapsizmi?» xabarini tasdiqlang", au = $('#tAuto'); if (au) { au.classList.remove('hidden'); au.textContent = msg; } toast(msg, 'warn');
    for (const t0 = Date.now(); Date.now() - t0 < 16 * 60e3;) {
      await new Promise((res) => setTimeout(res, 4000));
      let s = {}; try { s = await (await fetch(U + '?pid=' + encodeURIComponent(r.pending), { headers: { Authorization: 'Bearer ' + await user.getIdToken() }, signal: AbortSignal.timeout(8000) })).json(); } catch (e) { continue; }
      if (s.ok) return;
      if (['no', 'timeout', 'gone', 'undone'].includes(s.st)) break;
    }
    throw new Error('Qurilma tasdiqlanmadi. Qayta kiring.');
  }
  async function fbSession(user, zl, quiet) {
    const idToken = await user.getIdToken(true);
    await loadScript('js/vendor/supabase.js');
    if (!sbClient) sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    const call = async () => { const { data, error } = await sbClient.functions.invoke('teacher-auth', { body: { idToken, zl: !!zl } }); let m = ''; if (error) { try { m = (await error.context.json()).error; } catch (e) {} } return { data, error, m }; };
    let { data, error, m } = await call();
    if (m === 'device_pending' && !quiet) { await deviceAsk(user); ({ data, error, m } = await call()); }
    if (error) { throw new Error(m === 'not_teacher' ? "Bu akkaunt Laoshi Zhuli'da o'qituvchi sifatida ro'yxatdan o'tmagan" : m === 'inactive' ? 'Akkauntingiz admin tomonidan to\'xtatilgan' : 'Kirib bo\'lmadi: ' + (m || error.message)); }
    TP.pin = data.token; TP.name = data.name; TP.role = data.role || ''; LS.set('hskm_tsync', Date.now()); TP.synced = data; if (!isStudentAuth()) AUTH.v = { type: 'teacher', at: Date.now() }; return data;
  }
  const FB_ERR = (e) => { const c = String(e && (e.code || e.message) || ''); return /wrong-password|user-not-found|invalid-credential|invalid-login/.test(c) ? "Email yoki parol noto'g'ri" : /too-many/.test(c) ? "Juda ko'p urinish, birozdan so'ng qayta urining" : /network/.test(c) ? "Internet bilan muammo" : /invalid-email/.test(c) ? 'Email noto\'g\'ri' : (e.message || c); };
  const HW_KINDS = ['memory', 'speed', 'tone', 'write', 'build', 'speak', 'dict', 'chain', 'fill', 'order', 'family', 'chengyu'];
  async function vTeacher(v, code) {
    // Laoshi paneli endi Laoshi Zhuli → Kabinet → 📝 Vazifalar ichida (bu sahifa u yerda ?embed=1 bilan ochiladi)
    if (!EMBED && TP.pin && !sessionStorage.getItem('hskm_tdirect')) {
      v.innerHTML = '<div class="card-ui" style="max-width:460px;margin:24px auto;text-align:center"><div style="font-size:46px">👩‍🏫</div><h2 style="margin:6px 0">Laoshi paneli ko\'chdi</h2>' +
        '<p class="small muted">Uyga vazifa, testlar, diktant, talaffuz, bellashuv va guruh sozlamalari endi bitta joyda — <b>Laoshi Zhuli → Kabinet → 📝 Vazifalar</b>.</p>' +
        '<a class="btn primary lg" style="width:100%;margin-top:10px" href="../kabinet/#tasks">📝 Vazifalarni ochish</a>' +
        '<p class="small" style="margin-top:12px"><a href="#" id="tDirect">Shu yerda davom etish</a> · <a href="#home">← Ilovaga qaytish</a></p></div>';
      $('#tDirect', v).onclick = (e) => { e.preventDefault(); sessionStorage.setItem('hskm_tdirect', '1'); render(); };
      return;
    }
    if (!TP.pin) {
      v.innerHTML = '<div class="card-ui" style="max-width:440px;margin:24px auto;text-align:center"><div style="font-size:46px">👩‍🏫</div><h2 style="margin:6px 0">O\'qituvchi paneli</h2><p class="small muted">Laoshi Zhuli\'dagi email va parolingiz bilan kiring.</p>' +
        '<div id="tAuto" class="small muted" style="margin:8px 0">⏳ Laoshi Zhuli sessiyasi tekshirilmoqda…</div>' +
        '<form id="tForm" class="hidden" autocomplete="on" style="text-align:left"><label class="field">Email<input class="input" id="tEmail" type="email" autocomplete="username"></label><label class="field">Parol<input class="input" id="tPass" type="password" autocomplete="current-password"></label>' +
        '<button class="btn primary lg" id="tIn" type="submit" style="width:100%;margin-top:10px">Kirish</button><div class="row" style="justify-content:space-between;margin-top:10px"><a href="#" id="tForgot" class="small">Parolni unutdingizmi?</a><a href="../laoshi/" class="small muted">Laoshi Zhuli →</a></div></form>' +
        '<p class="small muted" style="margin-top:12px"><a href="#home">← Ilovaga qaytish</a></p></div>';
      const form = $('#tForm', v), auto = $('#tAuto', v);
      let auth;
      try { auth = await fbAuth(); } catch (e) { auto.textContent = '⚠️ ' + e.message + '. Panel faqat internet orqali, laoshi-zhuli saytida ochiladi.'; }
      const showForm = () => { auto.classList.add('hidden'); form.classList.remove('hidden'); };
      if (auth) {
        const un = auth.onAuthStateChanged(async (u) => {
          un();
          if (route().name !== 'teacher') return;
          if (!u) return showForm();
          auto.textContent = '✅ ' + (u.email || '') + ' — kirilmoqda…';
          try { await fbSession(u); afterLogin(); } catch (e) { auto.textContent = '⚠️ ' + e.message; showForm(); }
        });
        form.onsubmit = async (ev) => {
          ev.preventDefault();
          const em = $('#tEmail', v).value.trim(), pw = $('#tPass', v).value, b = $('#tIn', v);
          if (!em || !pw) return toast('Email va parolni kiriting', 'warn');
          b.disabled = true;
          try { const cr = await auth.signInWithEmailAndPassword(em, pw); await fbSession(cr.user); afterLogin(); }
          catch (e) { toast(e.code ? FB_ERR(e) : e.message, 'bad'); b.disabled = false; }
        };
        $('#tForgot', v).onclick = async (ev) => { ev.preventDefault(); const em = $('#tEmail', v).value.trim(); if (!em) return toast('Avval emailni yozing', 'warn'); try { await auth.sendPasswordResetEmail(em); toast('Parolni tiklash havolasi emailingizga yuborildi', 'ok'); } catch (e) { toast(FB_ERR(e), 'bad'); } };
      }
      return;
    }
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    try {
      if (!TP.name) { const r = await sbRpc('t_login', { p_pin: TP.pin }); if (r && r.error) throw new Error("Sessiya tugadi — qayta kiring"); TP.name = r.name; TP.role = r.role || ''; }
      if (Date.now() - LS.get('hskm_tsync', 0) > 6 * 3600 * 1000) zhuliSync(false);
      if (code) await drawTGroup(v, code); else await drawTGroups(v);
    } catch (e) {
      if (/Sessiya/.test(e.message)) { TP.pin = ''; toast(e.message, 'bad'); render(); return; }
      v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '<br><button class="btn" onclick="location.reload()" style="margin-top:12px">Qayta urinish</button></div>';
    }
  }
  async function drawTGroups(v) {
    const gs = await sbRpc('t_groups', { p_pin: TP.pin });
    if (route().name !== 'teacher') return;
    v.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>👩‍🏫 ' + esc(TP.name) + (TP.role === 'admin' ? ' <span class="badge">👑 admin</span>' : '') + '</h2><div class="row" style="gap:6px"><button class="btn sm" id="tSync">🔄 Zhuli\'dan yangilash</button><button class="btn sm ghost" id="tOut">Chiqish</button></div></div>' +
      '<div class="vlist">' + (gs.length ? gs.map((g) => '<div class="vrow" data-g="' + g.code + '" style="cursor:pointer"><div class="avatar">' + g.level + '</div><div class="m"><div class="u">' + esc(g.name) + ' <span class="badge gray">' + g.code + '</span>' + (g.mine === false ? ' <span class="badge">' + esc(g.teacher || '') + '</span>' : '') + '</div><div class="e">HSK ' + g.level + ' · ' + g.students + ' o\'quvchi · 7 kunda faol: ' + g.active7 + '</div></div><div class="acts"><button>' + IC.play + '</button></div></div>').join('') : '<div class="empty">Hali guruh yo\'q — pastda yarating</div>') + '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>➕ Yangi guruh</h3><div class="row" style="margin-top:10px"><input class="input" id="ngName" placeholder="Masalan: HSK 1 — seshanba 16:00" style="flex:1;min-width:180px"><select class="input" id="ngLv" style="width:auto">' + LEVELS.map((L) => '<option value="' + L + '">HSK ' + L + '</option>').join('') + '</select><button class="btn primary" id="ngGo">Yaratish</button></div></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>📨 Telegram xabarnomalari</h3><div id="tgBox" style="margin-top:8px"><span class="small muted">Yuklanmoqda…</span></div></div>' +
      (TP.role === 'admin' ? '<div class="card-ui" style="margin-top:14px"><h3>👥 Guruhlar va o\'qituvchilar</h3><div id="agBox" style="margin-top:8px"><span class="small muted">Yuklanmoqda…</span></div></div>' : '') +
      (TP.role === 'admin' ? '<div class="card-ui" style="margin-top:14px"><h3>🏆 Kanal chellenji</h3><div id="dcBox" style="margin-top:8px"><span class="small muted">Yuklanmoqda…</span></div></div>' : '') +
      '<p class="small muted" style="margin-top:12px">🔐 Laoshi Zhuli akkaunti bilan kirilgan' + (TP.role === 'admin' ? ' — admin sifatida barcha o\'qituvchilarning guruhlarini ko\'rasiz' : '') + '. Parol, o\'qituvchi qo\'shish va huquqlar Laoshi Zhuli\'da boshqariladi.</p>';
    $$('[data-g]', v).forEach((r) => (r.onclick = () => go('teacher', r.dataset.g)));
    $('#tSync', v).onclick = () => zhuliSync(true);
    tgCard($('#tgBox', v)); if (TP.role === 'admin') { dcAdmin($('#dcBox', v)); admGroups($('#agBox', v)); }
    $('#tOut', v).onclick = async () => { const tk = TP.pin; TP.pin = ''; TP.name = ''; TP.role = ''; if (!isStudentAuth()) AUTH.v = null; sbRpc('t_logout', { p_pin: tk }).catch(() => {}); try { (await fbAuth()).signOut(); } catch (e) {} go('home'); render(); };
    $('#ngGo', v).onclick = async () => { const n = $('#ngName', v).value.trim(); if (!n) return toast('Guruh nomini yozing', 'warn'); try { const r = await sbRpc('t_create_group', { p_pin: TP.pin, p_name: n, p_level: +$('#ngLv', v).value }); toast('Guruh yaratildi: ' + r.code, 'ok'); go('teacher', r.code); } catch (e) { toast(e.message, 'bad'); } };
  }
  /* Ism tagida: xitoycha ism va ilovaga oxirgi kirgan vaqti */
  function stSub(s) {
    const cn = s.cn && s.cn.s ? '🏮 <span data-noi18n>' + esc(s.cn.s + s.cn.g) + '</span>' : '';
    const seen = s.joined !== false && s.last_seen ? '🔑 kirgan: ' + relTime(s.last_seen) : '';
    return cn || seen ? '<div class="small muted st-sub">' + [cn, seen].filter(Boolean).join(' · ') + '</div>' : '';
  }
  /* ---- 📲 O'quvchilarning Telegram bot holati: ✅ ulangan · ⛔ bloklagan · ulanmagan (har kuni 12:30 da tekshiriladi) ---- */
  function tgIcon(t) { return t === 'ok' ? ' <span title="Telegram bot ulangan" style="font-size:12px">📲</span>' : t === 'blocked' ? ' <span title="Botni bloklagan" style="font-size:12px">⛔</span>' : ''; }
  function tgBoxHTML(list) {
    const n = { ok: 0, blocked: 0, none: 0 }; list.forEach((s) => { n[s.tg || 'none'] = (n[s.tg || 'none'] || 0) + 1; });
    const bad = n.blocked + n.none;
    return '<div class="install' + (bad ? ' remind' : '') + '" style="margin-top:14px"><div class="ic">📲</div><div style="flex:1"><b>Telegram bot: ' + n.ok + ' ulangan' + (n.blocked ? ' · ⛔ ' + n.blocked + ' bloklagan' : '') + (n.none ? ' · ' + n.none + ' ulanmagan' : '') + '</b>' +
      '<div class="small muted">Dars xulosasi, vazifa va eslatmalar faqat ulanganlarga Telegramda keladi. Har bir o\'quvchiga shaxsiy havola yoki QR bering — bir bosishda ulanadi (🎁 50 suyak).</div></div>' +
      (bad ? '<button class="btn primary sm" id="tgLinks">📲 Havolalar / QR</button>' : '') + '</div>';
  }
  async function tgLinksModal(g, code) {
    let L; try { L = await sbRpc('t_tg_links', { p_pin: TP.pin, p_code: code }); } catch (e) { toast(e.message, 'bad'); return; }
    if (!L.length) { toast('Hamma o\'quvchi ulangan ✅', 'ok'); return; }
    const txt = '📲 HSK Xotira botiga ulaning — dars xulosalari, vazifa va sovg\'alar Telegramga keladi (🎁 50 suyak).\nO\'z ismingiz yonidagi havolani bosing → «Start»:\n\n' + L.map((x) => x.name + ': ' + x.link).join('\n');
    const m = modal('<h2>📲 Botga ulash havolalari</h2><p class="small muted">Har bir havola faqat o\'sha o\'quvchiniki, 7 kun amal qiladi. Ro\'yxatni guruh chatiga tashlang yoki QR kartalarni chop etib darsda tarqating.</p>' +
      '<div class="vlist" style="max-height:46vh;overflow:auto">' + L.map((x, i) => '<div class="vrow"><div class="avatar">' + (x.st === 'blocked' ? '⛔' : '📵') + '</div><div class="m"><div class="u">' + esc(x.name) + '</div><div class="e">' + (x.st === 'blocked' ? 'botni bloklagan — blokdan chiqarib «Start» bosishi kerak' : 'ulanmagan') + '</div></div><button class="btn sm" data-cp="' + i + '">Nusxa</button></div>').join('') + '</div>' +
      '<div class="actions"><button class="btn" data-a="pr">🖨 QR kartalar</button><button class="btn" data-a="sh">Ulashish</button><button class="btn primary" data-a="cp">📋 Hammasini nusxalash</button></div>');
    $$('[data-cp]', m.el).forEach((b) => (b.onclick = () => { const x = L[+b.dataset.cp]; copyText('📲 ' + x.name + ', HSK Xotira botiga ulaning (🎁 50 suyak): ' + x.link); }));
    m.el.querySelector('[data-a="cp"]').onclick = () => copyText(txt);
    m.el.querySelector('[data-a="sh"]').onclick = () => shareLink('📲 HSK Xotira boti — ' + g.name, txt);
    m.el.querySelector('[data-a="pr"]').onclick = async () => {
      try { await loadScript('js/vendor/qrcode.js'); } catch (e) {}
      const w = window.open('', '_blank'); if (!w) return;
      w.document.write('<!doctype html><meta charset="utf-8"><title>Telegram bot — ' + esc(g.name) + '</title><style>body{font-family:Arial,sans-serif;margin:16px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.c{border:1px dashed #999;border-radius:10px;padding:10px;text-align:center;break-inside:avoid}.c svg{width:130px;height:130px}.c b{display:block;font-size:15px;margin-top:4px}.c small{color:#555}</style>' +
        '<h3 style="margin:0 0 10px">📲 ' + esc(g.name) + ' — HSK Xotira Telegram boti</h3><div class="g">' +
        L.map((x) => '<div class="c">' + qrSVG(x.link) + '<b>' + esc(x.name) + '</b><small>Telefon kamerasi bilan skanerlang → «Start»</small></div>').join('') + '</div><script>setTimeout(()=>print(),400)<\/script>');
      w.document.close();
    };
  }
  async function drawTGroup(v, code) {
    const [gs, st] = await Promise.all([sbRpc('t_groups', { p_pin: TP.pin }), sbRpc('t_group_stats', { p_pin: TP.pin, p_code: code })]);
    if (route().name !== 'teacher') return;
    try { await loadScript('js/vendor/qrcode.js'); } catch (e) {}
    const g = gs.find((x) => x.code === code) || { code, name: code, level: 1 };
    const S7 = Date.now() - 3 * 86400000;
    const notJoined = st.students.filter((s) => s.joined === false);
    const inactive = st.students.filter((s) => s.joined !== false && (!s.last_result || new Date(s.last_result).getTime() < S7));
    const link = g.zhuli ? location.origin + location.pathname : appUrl('join/' + code);
    const maxG = Math.max(1, ...st.daily.map((d) => d.games));
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(dayKey(d)); }
    const dmap = {}; st.daily.forEach((d) => (dmap[d.day] = d));
    const nSt = st.students.length;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="tgX">' + IC.back + '</button><div class="title"><b>' + esc(g.name) + '</b><span>HSK ' + g.level + ' · ' + nSt + ' o\'quvchi</span></div><button class="icon-btn" id="tgAnnTop" title="Tezkor e\'lon">📢</button><button class="icon-btn" id="tgR" title="Yangilash">' + IC.refresh + '</button></div>' +
      '<div class="grid2"><div class="card-ui" style="text-align:center"><div class="room-code"><span>' + (g.zhuli ? 'Laoshi Zhuli guruhi' : 'Guruh kodi') + '</span><b' + (g.zhuli ? ' style="font-size:24px;letter-spacing:0"' : '') + '>' + (g.zhuli ? '🔗 Laoshi Zhuli' : code) + '</b></div><div class="qr" style="max-width:170px;margin:6px auto">' + qrSVG(link) + '</div><div class="row" style="justify-content:center"><button class="btn sm" id="tgCopy">🔗 Havolani nusxalash</button><button class="btn sm" id="tgShare">Ulashish</button></div><p class="small muted" style="margin:8px 0 0">' + (g.zhuli ? 'O\'quvchilar ilovaga Laoshi Zhuli\'dagi <b>shaxsiy kodi</b> bilan kiradi — guruhga avtomatik tushadi. QR — ilova havolasi.' : 'O\'quvchilar QR ni skanerlaydi yoki ilovada Profil → Guruh ga kodni kiritadi.') + '</p></div>' +
      '<div class="card-ui"><h3>📈 So\'nggi 14 kun</h3><div class="tbars">' + days.map((d) => { const x = dmap[d]; return '<div title="' + d + ': ' + (x ? x.games + ' mashq, ' + x.students + ' o\'quvchi' : '0') + '"><i style="height:' + (x ? Math.max(6, Math.round((x.games / maxG) * 100)) : 0) + '%"></i><span>' + d.slice(8) + '</span></div>'; }).join('') + '</div>' +
      '<div class="tiles" style="margin-top:10px"><div class="tile"><b>' + st.students.filter((s) => s.week_xp > 0).length + '/' + nSt + '</b><span>7 kunda faol</span></div><div class="tile"><b>' + Math.round(st.students.reduce((a, s) => a + s.week_secs, 0) / 60) + '</b><span>daqiqa (7 kun)</span></div></div></div></div>' +
      (notJoined.length ? '<div class="install" style="margin-top:14px"><div class="ic">📵</div><div><b>Ilovaga hali kirmagan: ' + notJoined.length + ' ta</b><div class="small muted">' + notJoined.map((s) => esc(s.name)).join(', ') + '<br>Ular HSK Xotira\'ni ochib, Laoshi Zhuli kodini kiritsa bas — natijalari shu yerga tushadi. Sovg\'ani hozirdan yuborsangiz, kirganda ochadi.</div></div></div>' : '') +
      (inactive.length && nSt ? '<div class="install remind" style="margin-top:14px"><div class="ic">😴</div><div><b>3 kundan beri mashq qilmagan: ' + inactive.length + ' ta</b><div class="small muted">' + inactive.map((s) => esc(s.name)).join(', ') + '</div></div></div>' : '') +
      (g.lang === 'uz' ? '<div class="section-title"><h3>🇺🇿 O\'zbekcha Xotira <span class="small muted">(乌兹别克语记忆)</span></h3><button class="btn sm primary" id="tgUzW">📖 So\'zlar va ovozlar</button></div><div class="card-ui" id="tgUz"><span class="small muted">Yuklanmoqda…</span></div>' : '') +
      tgBoxHTML(st.students) +
      '<div class="section-title"><h3>O\'quvchilar</h3><div class="row" style="gap:6px;align-items:center"><span class="small muted">bosing — batafsil</span><button class="btn sm" id="tgRep">📊 Hisobot (Excel/PDF)</button></div></div>' +
      '<div class="card-ui ttable-wrap"><table class="ttable"><thead><tr><th></th><th>Ism</th><th>7 kun XP</th><th>Mashq</th><th>Aniqlik</th><th>Oxirgi</th><th></th></tr></thead><tbody>' +
      (nSt ? st.students.map((s, i) => { const off = inactive.indexOf(s) >= 0; return '<tr data-s="' + esc(s.id) + '" class="' + (off ? 'off' : '') + '"><td>' + (i + 1) + '</td><td><span class="pa">' + esc(s.avatar || '👤') + '</span> ' + esc(s.name) + tgIcon(s.tg) + stSub(s) + '</td><td><b>' + s.week_xp + '</b></td><td>' + s.games + '</td><td>' + (s.acc ? s.acc + '%' : '—') + '</td><td>' + (s.joined === false ? '<span class="small muted">📵 kirmagan</span>' : relTime(s.last_result)) + '</td><td><button class="btn sm ghost" data-gift="' + esc(s.id) + '" title="Sovg\'a">🎁</button></td></tr>'; }).join('') : '<tr><td colspan="7" class="muted" style="text-align:center;padding:18px">Hali o\'quvchi qo\'shilmagan</td></tr>') + '</tbody></table></div>' +
      '<div class="section-title"><h3>📚 Darajalar va dars testlari</h3></div><div class="card-ui" id="tgAcc"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>🎤 Talaffuz chempionati <span class="small muted">(shu hafta)</span></h3></div><div class="card-ui" id="tgVoice"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>📢 E\'lonlar</h3><button class="btn sm primary" id="tgAnn">📢 Tezkor e\'lon</button></div><div class="card-ui" id="tgAnnL"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>📝 Dars bahosi <span class="small muted">(anonim)</span></h3></div><div class="card-ui" id="tgPoll"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>⚔️ Guruhlar bellashuvi</h3></div><div class="card-ui" id="tgBattle"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>🤖 Avtomatik rag\'bat</h3></div><div class="card-ui" id="tgRules"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>🎁 Sovg\'alar va nishonlar</h3></div><div class="card-ui"><div class="row" style="margin-bottom:10px"><button class="btn primary sm" id="tgGiftAll">🎁 Butun guruhga</button><button class="btn sm" id="tgGiftTop">🏆 Haftaning top-3 ni taqdirlash</button></div><div id="tgGifts"><span class="small muted">Yuklanmoqda…</span></div></div>' +
      '<div class="section-title"><h3>❗ Eng ko\'p xato qilingan so\'zlar <span class="small muted">(30 kun)</span></h3>' + (st.missed.length >= 2 ? '<div class="row" style="gap:6px"><button class="btn sm" id="tgPlay">' + IC.play + ' Shular bilan o\'yin</button><button class="btn sm primary" id="tgWeak">📝 Shulardan vazifa</button></div>' : '') + '</div>' +
      '<div class="card-ui">' + (st.missed.length ? '<div class="miss-chips">' + st.missed.map((m) => { const w = words.find((x) => x.hanzi === m.hanzi); return '<span class="mchip" title="' + esc(w ? w.pinyin + ' — ' + (MN(w)) : '') + '"><b class="han">' + esc(m.hanzi) + '</b>' + (w ? '<small>' + esc(MN(w)).slice(0, 24) + '</small>' : '') + '<em>' + m.n + '</em></span>'; }).join('') + '</div>' : '<p class="small muted">Hali ma\'lumot yo\'q</p>') + '</div>' +
      '<div class="section-title"><h3>🎙 Ustoz diktanti</h3><button class="btn sm primary" id="tgTd">' + IC.plus + ' Yangi diktant</button></div><div class="card-ui" id="tgTdL"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>🎤 Talaffuz va 🗣 dialog mashqlari</h3><button class="btn sm primary" id="tgPr">' + IC.plus + ' Yangi mashq</button></div><div class="card-ui" id="tgPrL"><span class="small muted">Yuklanmoqda…</span></div>' +
      '<div class="section-title"><h3>📝 Uyga vazifalar</h3><div class="row" style="gap:6px"><button class="btn sm" id="tgSheet">🖨 Yozish varag\'i</button><button class="btn sm" id="tgJd">🗂 Pinyin testi</button><button class="btn sm primary" id="tgHw">' + IC.plus + ' Yangi vazifa</button></div></div>' +
      '<div class="vlist">' + (st.homework.length ? st.homework.map((h) => { const full = h.done.filter((d) => d.tasks >= h.tasks.length).length, part = h.done.length; return '<div class="vrow"><div class="avatar">📝</div><div class="m"><div class="u">' + esc(h.title) + ' <span class="badge gray">' + h.code + '</span></div><div class="e">HSK ' + h.level + (h.lessons.length ? ', ' + compactLessons(h.lessons) + '-' + lessonWord(h.level) : '') + ' · ' + h.tasks.map((t) => (ACTS[t.k] || {}).ic || '•').join(' ') + (h.due ? ' · ' + h.due : '') + '<br>✅ to\'liq: <b>' + full + '/' + nSt + '</b> · boshlagan: ' + part + '</div></div><div class="acts"><button data-hwp="' + h.code + '" title="Sinab ko\'rish (natija saqlanmaydi)">▶</button><button data-hwd="' + h.code + '" title="Kim bajardi">👁</button><button data-hwl="' + h.code + '" title="Havola">🔗</button><button data-hwx="' + h.code + '" title="O\'chirish">' + IC.trash + '</button></div></div>'; }).join('') : '<div class="empty">Hali vazifa yo\'q</div>') + '</div>' +
      '<div class="row" style="margin-top:20px;justify-content:space-between"><button class="btn danger sm" id="tgDel">Guruhni o\'chirish</button><span class="small muted">Panel: ' + esc(TP.name) + '</span></div>';
    $('#tgX', v).onclick = () => go('teacher');
    $('#tgR', v).onclick = () => render();
    const tlk = $('#tgLinks', v); if (tlk) tlk.onclick = () => tgLinksModal(g, code);
    $('#tgCopy', v).onclick = () => copyText(link);
    $('#tgShare', v).onclick = () => shareLink('«' + g.name + '» guruhiga qo\'shiling — HSK Xotira', link);
    const tp = $('#tgPlay', v); if (tp) tp.onclick = () => { const ids = []; st.missed.forEach((m) => { const w = words.find((x) => x.hanzi === m.hanzi); if (w) ids.push(w.id); }); startGame({ ids, level: null, lessons: [], types: { w: true, n: true, g: true }, mode: 'meaning', size: ids.length >= 12 ? 'hard' : ids.length >= 8 ? 'medium' : 'easy', teams: true, mistakesOnly: false, label: 'Guruh xatolari' }); };
    $$('[data-s]', v).forEach((r) => (r.onclick = (e) => { if (e.target.closest('[data-gift]')) return; tStudent(st.students.find((s) => s.id === r.dataset.s), code); }));
    const gEl = $('#tgGifts', v), gRef = () => drawTGifts(gEl, code, nSt);
    gRef(); drawTContest($('#tgVoice', v), g); drawTRules($('#tgRules', v), code); drawTAccess($('#tgAcc', v), code);
    drawTPoll($('#tgPoll', v), g, code); drawTBattle($('#tgBattle', v), code);
    const annRef = () => drawTAnn($('#tgAnnL'), g, code); annRef(); $('#tgAnn', v).onclick = $('#tgAnnTop', v).onclick = () => annForm(g, code, annRef);
    const tw = $('#tgWeak', v); if (tw) tw.onclick = () => weakHwForm(g, code, st.missed);
    $$('[data-gift]', v).forEach((b) => (b.onclick = () => giftForm(st.students.find((s) => s.id === b.dataset.gift), code, gRef)));
    $('#tgGiftAll', v).onclick = () => giftForm(null, code, gRef);
    $('#tgGiftTop', v).onclick = async () => {
      if (!(await confirmBox('🏆 Haftaning top-3', 'So\'nggi 7 kunda eng ko\'p XP to\'plagan 3 o\'quvchiga 🦴100 / 🦴60 / 🦴30 va «🥇 Haftaning yulduzi» kabi nishonlar yuboriladi.', 'Taqdirlash'))) return;
      try { const r = await sbRpc('t_gift_top', { p_pin: TP.pin, p_group: code }); toast(r.n ? '🏆 Taqdirlandi: ' + r.names.join(', ') : 'Bu hafta hali hech kim XP to\'plamagan', r.n ? 'ok' : 'warn'); gRef(); } catch (e) { toast(e.message, 'bad'); }
    };
    $$('[data-hwp]', v).forEach((b) => (b.onclick = () => go('hw', b.dataset.hwp + '~test')));
    $$('[data-hwl]', v).forEach((b) => (b.onclick = () => { const h = st.homework.find((x) => x.code === b.dataset.hwl); shareLink('📝 Uyga vazifa: ' + h.title, appUrl('hw/' + h.code)); }));
    $$('[data-hwx]', v).forEach((b) => (b.onclick = async () => { if (!(await confirmBox('Vazifani o\'chirish', b.dataset.hwx + ' vazifasi o\'chiriladi.', 'O\'chirish', true))) return; try { await sbRpc('t_delete_homework', { p_pin: TP.pin, p_hw: b.dataset.hwx }); render(); } catch (e) { toast(e.message, 'bad'); } }));
    $$('[data-hwd]', v).forEach((b) => (b.onclick = () => {
      const h = st.homework.find((x) => x.code === b.dataset.hwd), dm = {}; if ((h.tasks[0] || {}).k === 'jadval') return HSKJadval.results(jdApi(), h.code); h.done.forEach((d) => (dm[d.sid] = d.tasks));
      const m = modal('<h2>📝 ' + esc(h.title) + '</h2><div class="rank card-ui" style="margin-top:10px">' + st.students.map((s) => { const n = dm[s.id] || 0; return '<div class="rk"><span>' + (n >= h.tasks.length ? '✅' : n ? '⏳' : '❌') + '</span><span class="pa">' + esc(s.avatar || '👤') + '</span><b>' + esc(s.name) + '</b><em>' + n + '/' + h.tasks.length + '</em></div>'; }).join('') + '</div><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>');
      m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
    }));
    $('#tgHw', v).onclick = () => hwForm(g, code); $('#tgJd', v).onclick = () => HSKJadval.send(jdApi(), code);
    $('#tgRep', v).onclick = () => repForm(g, code);
    $('#tgSheet', v).onclick = () => go('sheet', g.level);
    const tdRef = () => drawTTd($('#tgTdL'), g, code, nSt); tdRef();
    $('#tgTd', v).onclick = () => tdForm(g, code, tdRef);
    const prRef = () => drawTPr($('#tgPrL'), g, code); prRef();
    $('#tgPr', v).onclick = () => prForm(g, code, prRef);
    if (g.lang === 'uz') { const uzRef = () => drawTUz(code, $('#tgUz', v)); uzRef(); $('#tgUzW', v).onclick = () => uzWords(code, uzRef); }
    $('#tgDel', v).onclick = async () => { if (!(await confirmBox('Guruhni o\'chirish', '«' + g.name + '» guruhi, uning vazifalari va natijalari o\'chiriladi. Bu amalni qaytarib bo\'lmaydi.', 'O\'chirish', true))) return; try { await sbRpc('t_delete_group', { p_pin: TP.pin, p_code: code }); go('teacher'); } catch (e) { toast(e.message, 'bad'); } };
  }
  async function tStudent(s, code) {
    const m = modal('<h2>' + esc((s.avatar || '') + ' ' + s.name) + '</h2><div class="small muted">Oxirgi faollik: ' + relTime(s.last_result) + ' · jami ' + s.games + ' mashq · ' + s.pairs + ' so\'z</div><div class="small" id="sdBk" style="margin-top:6px"></div><div id="sdBody" style="margin-top:12px"><div class="empty">⏳</div></div><div class="actions"><button class="btn danger" data-a="rm">Guruhdan chiqarish</button><button class="btn" data-a="gift">🎁 Sovg\'a</button><button class="btn" data-a="par">👪 Ota-ona</button><button class="btn" data-a="lv">📚 Daraja</button><button class="btn primary" data-a="ok">Yopish</button></div>');
    m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
    m.el.querySelector('[data-a="lv"]').onclick = () => { m.close(); studentLevels(s, code, () => drawTAccess($('#tgAcc'), code)); };
    m.el.querySelector('[data-a="par"]').onclick = () => shareParent(() => sbRpc('t_parent_link', { p_pin: TP.pin, p_sid: s.id }), s.name);
    m.el.querySelector('[data-a="gift"]').onclick = () => { m.close(); giftForm(s, code, () => drawTGifts($('#tgGifts'), code, 0)); };
    m.el.querySelector('[data-a="rm"]').onclick = async () => { if (!(await confirmBox('Guruhdan chiqarish', s.name + ' guruhdan chiqariladi.', 'Chiqarish', true))) return; try { await sbRpc('t_remove_student', { p_pin: TP.pin, p_sid: s.id }); m.close(); render(); } catch (e) { toast(e.message, 'bad'); } };
    sbRpc('t_student_backup', { p_pin: TP.pin, p_sid: s.id }).then((b) => { const el = $('#sdBk', m.el); if (el) el.innerHTML = b ? '☁️ Zaxira (tiklash) kodi: <b>' + fmtCode(b.code) + '</b> · ' + relTime(b.at) : '☁️ Zaxira hali yo\'q'; }).catch(() => {});
    try {
      const rows = await sbRpc('t_student_detail', { p_pin: TP.pin, p_sid: s.id });
      const miss = {}; rows.forEach((r) => (r.missed || []).forEach((h) => (miss[h] = (miss[h] || 0) + 1)));
      const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 16);
      const kn = (k) => (ACTS[k] || OMODES[k] || { name: k }).name;
      $('#sdBody', m.el).innerHTML = (top.length ? '<h3>Ko\'p xato qilgan so\'zlari</h3><div class="miss-chips" style="margin:6px 0 12px">' + top.map(([h, n]) => '<span class="mchip"><b class="han">' + esc(h) + '</b><em>' + n + '</em></span>').join('') + '</div>' : '') +
        '<h3>So\'nggi mashqlar</h3><div class="wordlist">' + (rows.length ? rows.map((r) => '<div class="wl-item"><span style="min-width:96px" class="small muted">' + new Date(r.created_at).toLocaleString('uz', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + '</span><div style="flex:1"><b>' + esc(kn(r.kind)) + '</b> · HSK ' + (r.level || '–') + (r.hw_code ? ' · 📝' + esc(r.hw_code) : '') + '<div class="small muted">' + (r.acc ? r.acc + '% · ' : '') + r.pairs + ' so\'z · +' + r.xp + ' XP' + (r.secs ? ' · ' + fmtTime(r.secs) : '') + '</div></div></div>').join('') : '<div class="empty">Hali mashq yo\'q</div>') + '</div>';
    } catch (e) { $('#sdBody', m.el).innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
  }
  function hwForm(g, code) {
    const f = { level: g.level, lessons: [], tasks: ['memory', 'tone'], due: '' };
    const d7 = new Date(); d7.setDate(d7.getDate() + 3); f.due = dayKey(d7);
    const m = modal('<h2>📝 Yangi uyga vazifa</h2>' +
      '<label class="field">Sarlavha<input class="input" id="hfT" placeholder="Masalan: 5-dars so\'zlari"></label>' +
      '<div class="grid2 tight"><label class="field">Daraja<select class="input" id="hfL">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '"' + (L === f.level ? ' selected' : '') + '>HSK ' + L + '</option>').join('') + '</select></label><label class="field">Muddat<input class="input" type="date" id="hfD" value="' + f.due + '"></label></div>' +
      '<div class="field">Darslar <span class="small muted">(tanlanmasa — butun daraja)</span><div class="chips" id="hfLs" style="max-height:150px;overflow:auto"></div></div>' +
      '<div class="field">Topshiriqlar<div class="act-grid" id="hfK">' + HW_KINDS.map((k) => '<button class="act" data-k="' + k + '"><span class="ai">' + ACTS[k].ic + '</span><b>' + ACTS[k].name + '</b></button>').join('') + '</div></div>' +
      '<div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Yaratish</button></div>', { sticky: true });
    const el = m.el;
    const fillLs = () => { const c = $('#hfLs', el); c.innerHTML = ''; lessonsOf(f.level).forEach(([l, n]) => { const b = document.createElement('button'); b.className = 'chip' + (f.lessons.indexOf(l) >= 0 ? ' active' : ''); b.textContent = l + '-' + lessonWord(f.level); b.title = n + ' ta so\'z'; b.onclick = () => { const i = f.lessons.indexOf(l); if (i >= 0) f.lessons.splice(i, 1); else f.lessons.push(l); b.classList.toggle('active'); }; c.appendChild(b); }); };
    const syncK = () => $$('#hfK .act', el).forEach((b) => b.classList.toggle('active', f.tasks.indexOf(b.dataset.k) >= 0));
    $$('#hfK .act', el).forEach((b) => (b.onclick = () => { const i = f.tasks.indexOf(b.dataset.k); if (i >= 0) f.tasks.splice(i, 1); else if (f.tasks.length < 10) f.tasks.push(b.dataset.k); syncK(); }));
    $('#hfL', el).onchange = (e) => { f.level = +e.target.value; f.lessons = []; fillLs(); };
    fillLs(); syncK();
    el.querySelector('[data-a="no"]').onclick = () => m.close();
    el.querySelector('[data-a="ok"]').onclick = async () => {
      const title = $('#hfT', el).value.trim() || ('HSK ' + f.level + (f.lessons.length ? ' · ' + compactLessons(f.lessons.sort((a, b) => a - b)) + '-' + lessonWord(f.level) : '') + ' vazifasi');
      if (!f.tasks.length) return toast('Kamida bitta topshiriq tanlang', 'warn');
      if(!await confirmBox('Vazifa yaratib, Telegram orqali yuborasizmi?',esc(title)+'<br>'+esc(code),'Tasdiqlash'))return;
      try {
        const r = await sbRpc('t_create_homework', { p_pin: TP.pin, p_code: code, p_title: title, p_level: f.level, p_lessons: f.lessons.sort((a, b) => a - b), p_tasks: f.tasks.map((k) => ({ k })), p_due: $('#hfD', el).value || null });
        m.close();
        const url = appUrl('hw/' + r.code);
        const m2 = modal('<div class="result-top"><div style="font-size:42px">✅</div><h2>Vazifa yaratildi</h2><div class="room-code"><span>Vazifa kodi</span><b>' + r.code + '</b></div></div><div class="qr" style="max-width:170px;margin:8px auto">' + qrSVG(url) + '</div><p class="small muted" style="text-align:center;word-break:break-all">' + esc(url) + '</p><div class="actions"><button class="btn" data-a="cp">🔗 Nusxalash</button><button class="btn" data-a="sh">Ulashish</button><button class="btn primary" data-a="ok">Tayyor</button></div>');
        m2.el.querySelector('[data-a="cp"]').onclick = () => copyText(url);
        m2.el.querySelector('[data-a="sh"]').onclick = () => shareLink('📝 Uyga vazifa: ' + title + ' (' + g.name + ')', url);
        m2.el.querySelector('[data-a="ok"]').onclick = () => { m2.close(); render(); };
      } catch (e) { toast(e.message, 'bad'); }
    };
  }

  /* ---- Sertifikat ---- */
  async function getCert(L) {
    const p = me(); if (!p) return;
    const ws = levelWords(L), n = ws.filter((w) => ST.learned[w.id]).length;
    if (n < ws.length * 0.9) return toast('Sertifikat uchun HSK ' + L + ' so\'zlarining 90% ini o\'rganing (' + n + '/' + ws.length + ')', 'warn');
    p.certs = p.certs || {};
    if (p.certs[L]) return go('cert', p.certs[L]);
    try { const id = await sbRpc('issue_cert', { p_sid: sidOf(p), p_name: p.name, p_level: L, p_learned: n, p_total: ws.length }); p.certs[L] = id; saveP(); go('cert', id); }
    catch (e) { toast(e.message, 'bad'); }
  }
  async function vCert(v, id) {
    v.innerHTML = '<div class="empty">⏳ Sertifikat tekshirilmoqda…</div>';
    let c = null, err = '';
    try { c = await sbRpc('get_cert', { p_id: id || '' }); await loadScript('js/vendor/qrcode.js').catch(() => {}); } catch (e) { err = e.message; }
    if (route().name !== 'cert') return;
    if (!c) { v.innerHTML = '<div class="card-ui" style="max-width:520px;margin:24px auto;text-align:center"><div style="font-size:48px">' + (err ? '📡' : '❌') + '</div><h2>' + (err ? 'Tekshirib bo\'lmadi' : 'Sertifikat topilmadi') + '</h2><p class="muted">' + esc(err || ('«' + (id || '') + '» raqamli sertifikat bazada yo\'q. Raqamni tekshiring.')) + '</p><a class="btn" href="#home">Bosh sahifa</a></div>'; return; }
    const url = appUrl('cert/' + c.id), dt = new Date(c.issued);
    const pc = Math.round((c.learned / c.total) * 100);
    v.innerHTML = '<div class="cert-tools row"><button class="btn" id="cBack">' + IC.back + ' Orqaga</button><button class="btn primary" id="cPrint">🖨 Chop etish / PDF</button><button class="btn" id="cShare">Ulashish</button></div>' +
      '<div class="cert"><div class="cert-in"><div class="cert-top"><span class="cert-logo han">汉</span><div><b>HSK Xotira</b><small>Konfutsiy instituti · @xiaogou_hsk</small></div><span class="cert-ok">✅ Haqiqiy</span></div>' +
      '<div class="cert-h">SERTIFIKAT</div><div class="cert-zh han">词汇证书</div>' +
      '<p class="cert-p">Ushbu sertifikat</p><div class="cert-name">' + esc(c.name) + '</div>' +
      '<p class="cert-p">HSK ' + c.level + ' darajasidagi <b>' + c.total + '</b> ta so\'zdan <b>' + c.learned + '</b> tasini (' + pc + '%) muvaffaqiyatli o\'zlashtirganini tasdiqlaydi.</p>' +
      (c.group ? '<p class="cert-p small">Guruh: ' + esc(c.group) + '</p>' : '') +
      '<div class="cert-foot"><div class="cert-qr">' + qrSVG(url) + '</div><div><div>Sana: <b>' + dt.toLocaleDateString('uz-UZ') + '</b></div><div>Raqam: <b>' + esc(c.id) + '</b></div><div class="small">Tekshirish: QR ni skanerlang</div></div>' + doggy('cheer', 90) + '</div></div></div>';
    $('#cBack', v).onclick = () => (history.length > 1 ? history.back() : go('home'));
    $('#cPrint', v).onclick = () => window.print();
    $('#cShare', v).onclick = () => shareLink('🎓 HSK ' + c.level + ' sertifikati — ' + c.name, url);
  }

  /* ---- Doggy maskoti (o'zimizning kanal maskoti, SVG) ---- */
  function doggy(mood, size, wear) {
    size = size || 96;
    if (wear === undefined) wear = ST && ST.dog ? ST.dog.wear : [];
    const eyes = mood === 'sleep' ? '<path d="M43 56q5 3 10 0M67 56q5 3 10 0"/>' : mood === 'sad' ? '<path d="M44 52q4-3 8 0M68 52q4-3 8 0" /><circle cx="48" cy="57" r="2.6" fill="#1c1a33"/><circle cx="72" cy="57" r="2.6" fill="#1c1a33"/>'
      : mood === 'wow' ? '<circle cx="48" cy="55" r="4.4" fill="#1c1a33"/><circle cx="72" cy="55" r="4.4" fill="#1c1a33"/><circle cx="49.5" cy="53.5" r="1.3" fill="#fff"/><circle cx="73.5" cy="53.5" r="1.3" fill="#fff"/>'
        : '<path d="M43 57q5-6 10 0M67 57q5-6 10 0"/>';
    const mouth = mood === 'sad' ? '<path d="M60 66.5v3M54 73.5q6-4.5 12 0"/>' : mood === 'wow' ? '<path d="M60 66.5v2"/><ellipse cx="60" cy="72.5" rx="3.6" ry="4.4" fill="#d62828" stroke="#1c1a33"/>' : '<path d="M60 66.5v2.5M53 69q3.5 3.5 7 0q3.5 3.5 7 0"/><path d="M57 71q3 8 6 0" fill="#ff8fa3"/>';
    const paw = mood === 'wave' ? '<path d="M82 89q12-6 15-29q1-7 6-6q5 1 4 8q-2 19-16 31z" fill="#fff"/><path d="M99.5 57l1-2.5M103.5 57.5l1.5-2" fill="none" stroke-width="1.4"/>' : mood === 'cheer' ? '<path d="M24 70q-12-10-8-24q2-5 7-2q3 2 1 10" fill="#fff"/><path d="M96 70q12-10 8-24q-2-5-7-2q-3 2-1 10" fill="#fff"/>' : '';
    const fur = dogFur(wear);
    const tear = mood === 'sad' ? '<path d="M76 61q-3 6 0 7q3-1 0-7z" fill="#5aa9e6" stroke="none"/>' : '';
    const extra = mood === 'sleep' ? '<g fill="#5b4ff0" stroke="none" font-weight="900"><text x="88" y="30" font-size="12">Z</text><text x="98" y="20" font-size="9">z</text><text x="105" y="12" font-size="7">z</text></g>' : mood === 'cheer' ? '<g fill="#d62828" stroke="none"><circle cx="14" cy="22" r="2.4"/><circle cx="106" cy="18" r="2.4"/><path d="M100 30l4 4M22 34l-4 4" stroke="#d62828" stroke-width="2.4"/></g>' : '';
    return '<svg class="doggy" width="' + size + '" height="' + size + '" viewBox="0 0 120 120" role="img" aria-label="Doggy" fill="' + fur + '" stroke="#1c1a33" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + (fur.indexOf('url(') === 0 ? '<defs><linearGradient id="dgRb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6e0"/><stop offset=".25" stop-color="#fff4b0"/><stop offset=".5" stop-color="#d4f5e4"/><stop offset=".75" stop-color="#d6e9ff"/><stop offset="1" stop-color="#e9dcff"/></linearGradient></defs>' : '') + dogBgSVG(wear) + dogBackSVG(wear) + extra +
      '<path d="M78 109c5 2 16 2 22-3c7-6 8-16 3-21c-4-4-11-2-11 4c4-2 8 0 7 4c-1 6-9 9-18 7z"/>' +
      '<path d="M38 112c-7-14-3-28 10-33h24c13 5 17 19 10 33z"/>' +
      '<path d="M38 111c-5-2-7-9-2-13M82 111c5-2 7-9 2-13" fill="none"/><path d="M50 81l3 5 3-4 4 5 4-5 3 4 3-5" fill="none" stroke-width="1.8"/>' +
      '<path d="M51 93v12M69 93v12" fill="none" stroke-width="2"/><ellipse cx="50" cy="109" rx="6.5" ry="4.2"/><ellipse cx="70" cy="109" rx="6.5" ry="4.2"/><path d="M48 107.5v2.5M52 107.5v2.5M68 107.5v2.5M72 107.5v2.5" fill="none" stroke-width="1.4"/>' + paw.replace(/#fff/g, fur) + dogToySVG(wear) +
      '<path d="M31 50c-4-14-2-26 6-33c7 4 13 11 16 19z"/><path d="M89 50c4-14 2-26-6-33c-7 4-13 11-16 19z"/>' +
      '<path d="M36 42c-2-8-1-15 2-19c4 3 8 8 10 13z" fill="#ffc2c7" stroke="none"/><path d="M84 42c2-8 1-15-2-19c-4 3-8 8-10 13z" fill="#ffc2c7" stroke="none"/>' +
      '<path d="M60 30c-20 0-32 11-33 26c-1 4-4 6-3 9c2-1 3 0 3 2c-1 3 1 5 4 5c0 4 4 7 8 6c5 5 13 7 21 7s16-2 21-7c4 1 8-2 8-6c3 0 5-2 4-5c0-2 1-3 3-2c1-3-2-5-3-9c-1-15-13-26-33-26z"/>' +
      '<g fill="none">' + eyes + '</g>' + tear +
      '<ellipse cx="39" cy="65" rx="5.6" ry="3.4" fill="#ff8a95" stroke="none" opacity=".8"/><ellipse cx="81" cy="65" rx="5.6" ry="3.4" fill="#ff8a95" stroke="none" opacity=".8"/>' +
      '<ellipse cx="60" cy="63.4" rx="4.6" ry="3.2" fill="#1c1a33"/><ellipse cx="58.4" cy="62.5" rx="1.4" ry=".8" fill="#fff" stroke="none"/><g fill="none">' + mouth + '</g>' + dogWearSVG(wear) + '</svg>';
  }
  const dogMood = (acc) => (acc >= 90 ? 'cheer' : acc >= 60 ? 'happy' : 'sad');
  const DOG_LINES = { cheer: ['Zo\'r! 太棒了！', 'Ajoyib natija! 真厉害！', 'Siz chempionsiz! 加油！'], happy: ['Yaxshi! Yana bir oz mashq qilamiz 💪', 'Davom eting! 很好！', 'Barakalla! 不错！'], sad: ['Hechqisi yo\'q, qayta urinamiz 🐾', 'Xatolar — o\'rganish yo\'li. 别放弃！', 'Yana bir bor — albatta chiqadi!'] };
  function dogBubble(acc) { const m = dogMood(acc), l = DOG_LINES[m]; return '<div class="dog-say">' + doggy(m, 78) + '<div class="bub">' + l[Math.floor(Math.random() * l.length)] + '</div></div>'; }
  function dogImg(w, cls) { const id = (window.HSK_DOGGY || {})[w.hanzi]; return id ? '<img class="' + (cls || 'dog-img') + '" src="img/doggy/' + id + '.webp" alt="" loading="lazy" onerror="this.remove()">' : ''; }

  /* ---- Kunlik takrorlash (Leitner muddatlari) ---- */
  const LEIT_DAYS = [0, 1, 2, 4, 7, 15];
  function setDue(id) { if (!ST.due) ST.due = {}; const b = ST.box[id] || 1, d = new Date(); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + LEIT_DAYS[Math.min(5, b)]); ST.due[id] = d.getTime(); }
  function dueIds() { const now = Date.now(), due = ST.due || {}; return Object.keys(ST.box).filter((id) => byId.has(+id) && (due[id] || 0) <= now).map(Number); }

  /* ================= Yangi mashqlar: talaffuz, diktant, zanjir, gap to'ldirish, gap tuzish, kunlik takrorlash ================= */
  const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const exFor = (w) => ((window.HSK_EX || {})[w.hanzi] || []).filter((e) => e[0].indexOf(w.hanzi) >= 0);
  const tonePy = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/v/g, 'ü').replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, '');
  const plainPy = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ü|v/g, 'u').replace(/[^a-z]/g, '');
  const cjkOnly = (s) => Array.from(String(s || '')).filter((c) => CJK.test(c)).join('');
  function hanPy(s) { const C = CH(); return Array.from(s).map((c) => { const x = C[c]; if (x && x[3]) return x[3].split(/[,\s]/)[0]; const w = words.find((y) => y.hanzi === c); return w ? w.pinyin : ''; }).join(''); }
  /* Gapni so'zlarga ajratish (lug'at bo'yicha eng uzun moslik) */
  let WSET = null;
  function segSent(s) {
    if (!WSET) { WSET = new Set(); words.forEach((w) => { if (!/…/.test(w.hanzi) && w.hanzi.length <= 4) WSET.add(w.hanzi); }); }
    const ch = Array.from(s), out = [];
    for (let i = 0; i < ch.length;) {
      if (!CJK.test(ch[i])) { let j = i; while (j < ch.length && !CJK.test(ch[j])) j++; const t = ch.slice(i, j).join('').trim(); if (t) out.push({ t, p: /^[\s，。！？、；：,.!?“”"'（）()…—]+$/.test(t) }); i = j; continue; }
      let L = Math.min(4, ch.length - i); while (L > 1 && !WSET.has(ch.slice(i, i + L).join(''))) L--;
      out.push({ t: ch.slice(i, i + L).join(''), p: false }); i += L;
    }
    // bitta belgili bo'laklarni qo'shnisiga qo'shib, plitkalar sonini kamaytirish
    const tiles = [];
    out.forEach((o) => { if (o.p) { tiles.push(o); return; } const last = tiles[tiles.length - 1]; if (last && !last.p && (o.t.length === 1 && /^[了的吗呢吧着过们地得]$/.test(o.t))) last.t += o.t; else tiles.push(o); });
    return tiles;
  }
  function chainIndex(maxL) {
    const m = new Map();
    words.forEach((w) => { if (w.type !== 'w' || w.level > maxL || /…/.test(w.hanzi) || Array.from(w.hanzi).length < 2 || !Array.from(w.hanzi).every((c) => CJK.test(c))) return; const f = Array.from(w.hanzi)[0]; if (!m.has(f)) m.set(f, []); m.get(f).push(w); });
    return m;
  }
  const lastCh = (w) => { const a = Array.from(w.hanzi); return a[a.length - 1]; };
  function chainItems(pool, cfg) {
    const maxL = Math.max(3, cfg.level || 3), idx = chainIndex(maxL), inPool = new Set(pool.map((w) => w.id));
    const okW = (w) => w.type === 'w' && Array.from(w.hanzi).every((c) => CJK.test(c));
    const starters = shuffle(pool.filter((w) => okW(w) && (idx.get(lastCh(w)) || []).some((x) => x.hanzi !== w.hanzi)));
    if (!starters.length) return [];
    const used = new Set(), items = [];
    let cur = starters[0], si = 1, fresh = true; used.add(cur.id);
    while (items.length < 10) {
      let cands = (idx.get(lastCh(cur)) || []).filter((x) => !used.has(x.id) && x.hanzi !== cur.hanzi && x.uz);
      if (!cands.length) { if (si >= starters.length) break; cur = starters[si++]; if (used.has(cur.id)) continue; used.add(cur.id); fresh = true; continue; }
      const pref = cands.filter((x) => inPool.has(x.id)), next = pick(pref.length ? pref : cands);
      const same = shuffle((idx.get(lastCh(cur)) || []).filter((x) => x.id !== next.id && x.uz !== next.uz));
      const other = shuffle(pool.filter((x) => okW(x) && x.id !== next.id && Array.from(x.hanzi)[0] !== lastCh(cur)));
      const opts = shuffle([next].concat(same.slice(0, 3)).concat(other.slice(0, Math.max(0, 3 - same.length))).slice(0, 4));
      items.push({ w: next, prev: cur, opts, fresh });
      used.add(next.id); cur = next; fresh = false;
    }
    return items;
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function distractors(w, n, pool) {
    const len = Array.from(w.hanzi).length;
    const base = pool.filter((x) => x.id !== w.id && x.hanzi !== w.hanzi && x.type === w.type && (MN(x)) !== (MN(w)));
    const near = shuffle(base.filter((x) => Math.abs(Array.from(x.hanzi).length - len) <= 1));
    const rest = shuffle(levelWords(w.level).filter((x) => x.id !== w.id && x.hanzi !== w.hanzi && x.type === 'w' && Math.abs(Array.from(x.hanzi).length - len) <= 1));
    const out = []; const seen = new Set([w.hanzi]);
    near.concat(rest).forEach((x) => { if (out.length < n && !seen.has(x.hanzi)) { seen.add(x.hanzi); out.push(x); } });
    return out;
  }
  /* Umumiy: 4 variantli savol */
  function choiceUI(body, html, opts, label, w, after) {
    body.innerHTML = '<div class="card-ui drill-card">' + html + '<div class="ch-opts">' + opts.map((o, i) => '<button class="ch-o" data-i="' + i + '">' + label(o) + '</button>').join('') + '</div><div id="chInfo"></div><button class="btn primary lg hidden" id="chNext" style="width:100%;margin-top:12px">Keyingisi →</button></div>';
    let done = false;
    $$('.ch-o', body).forEach((b) => (b.onclick = () => {
      if (done) return; done = true;
      const o = opts[+b.dataset.i], good = o.id === w.id || o.hanzi === w.hanzi;
      $$('.ch-o', body).forEach((x) => { const oo = opts[+x.dataset.i]; if (oo.id === w.id || oo.hanzi === w.hanzi) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.disabled = true; });
      drillMark(w, good);
      if (navigator.vibrate) try { navigator.vibrate(good ? 12 : [30, 40, 30]); } catch (e) {}
      const info = after ? after(good) : '';
      $('#chInfo', body).innerHTML = '<p style="text-align:center;font-weight:700;margin:12px 0 0">' + (good ? '✅ To\'g\'ri!' : '❌ To\'g\'risi: <span class="han">' + esc(w.hanzi) + '</span> ' + esc(w.pinyin) + ' — ' + esc(MN(w))) + '</p>' + (info || '');
      const nx = $('#chNext', body); nx.classList.remove('hidden'); nx.onclick = () => drillNext(good);
    }));
  }
  /* --- Talaffuz (nutqni tanish) --- */
  function drawSpeak(body, it) {
    const w = it.w;
    let tries = 0, done = false;
    body.innerHTML = '<div class="card-ui drill-card"><div class="han" style="font-size:64px;line-height:1.1">' + esc(w.hanzi) + '</div><div class="f-py" style="font-size:20px">' + esc(w.pinyin) + '</div><div class="muted">' + esc(MN(w)) + '</div>' +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="sPlay">' + IC.spk + ' Namuna</button><button class="btn" id="sSlow">🐢</button></div>' +
      (SRec ? '<button class="mic" id="sMic" aria-label="Gapirish">🎤</button><p class="small muted" id="sMsg" style="text-align:center;margin:6px 0 0">Mikrofonni bosing va so\'zni xitoycha ayting</p>'
        : '<p class="small" style="text-align:center;color:var(--warn);margin:14px 0 6px">Bu brauzer nutqni taniy olmaydi (Android/kompyuterda Chrome tavsiya etiladi). Namunani tinglab, o\'zingiz takrorlang va baholang:</p><div class="row" style="justify-content:center"><button class="btn danger" id="sBad">🔁 Qiyin bo\'ldi</button><button class="btn primary" id="sGood">✅ To\'g\'ri aytdim</button></div>') +
      '<div id="sRes"></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" id="sSkip">O\'tkazib yuborish</button></div></div>';
    const play = (slow) => HSKAudio.speak(w.hanzi, { force: true, rate: slow ? 0.6 : S.rate });
    $('#sPlay', body).onclick = () => play(false); $('#sSlow', body).onclick = () => play(true);
    setTimeout(() => play(false), 250);
    const end = (good, note) => { if (done) return; done = true; drillMark(w, good); const sk = $('#sSkip', body); sk.textContent = 'Keyingisi →'; sk.className = 'btn primary lg'; sk.onclick = () => drillNext(good, note); const m = $('#sMic', body); if (m) m.disabled = true; const sf = $('#sSelf', body); if (sf) sf.remove(); const sm = $('#sMsg', body); if (sm) sm.textContent = ''; };
    $('#sSkip', body).onclick = () => { if (!done) { drillMark(w, false); drillNext(false, 'o\'tkazildi'); } };
    if (!SRec) { $('#sGood', body).onclick = () => { end(true, 'o\'zi baholadi'); drillNext(true, 'o\'zi baholadi'); }; $('#sBad', body).onclick = () => { end(false); drillNext(false, 'qiyin'); }; return; }
    const mic = $('#sMic', body), msg = $('#sMsg', body), res = $('#sRes', body);
    const MOBILE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    let rec = null, stream = null, ac = null, raf = 0, peak = 0, fails = 0;
    const stopMeter = () => { cancelAnimationFrame(raf); try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { if (ac) ac.close(); } catch (e) {} stream = null; ac = null; mic.style.setProperty('--lv', 0); };
    const selfRate = () => {
      if ($('#sSelf', body) || done) return;
      const d = document.createElement('div'); d.id = 'sSelf'; d.className = 'row'; d.style.cssText = 'justify-content:center;margin-top:10px;gap:8px';
      d.innerHTML = '<button class="btn danger sm" id="sBad2">🔁 Qiyin bo\'ldi</button><button class="btn primary sm" id="sGood2">✅ To\'g\'ri aytdim</button>';
      res.after(d);
      $('#sGood2', body).onclick = () => { end(true, 'o\'zi baholadi'); drillNext(true, 'o\'zi baholadi'); };
      $('#sBad2', body).onclick = () => { end(false); drillNext(false, 'qiyin'); };
    };
    const fail = (t) => { fails++; msg.textContent = t; if (fails >= 2) { selfRate(); msg.textContent = t + ' · Namunani tinglab, o\'zingiz ham baholashingiz mumkin 👇'; } };
    const evaluate = (alts) => {
      const tgt = cjkOnly(w.hanzi), tp = plainPy(w.pinyin);
      const tq = tonePy(w.pinyin);
      let good = alts.some((a) => cjkOnly(a).indexOf(tgt) >= 0), homo = null, soft = false;
      if (!good && tq) homo = alts.find((a) => { const c = cjkOnly(a); return c && tonePy(hanPy(c)).indexOf(tq) >= 0; }) || null;
      if (!good && !homo) soft = alts.some((a) => { const c = cjkOnly(a); return c && plainPy(hanPy(c)).indexOf(tp) >= 0; });
      tries++;
      const said = (good ? alts.find((a) => cjkOnly(a).indexOf(tgt) >= 0) : homo) || alts[0] || '—';
      if (good || homo || soft) {
        res.innerHTML = '<div class="verdict ok">✅ ' + (good ? 'Ajoyib! Aniq tanildi' : homo ? 'To\'g\'ri! Talaffuz va ohang aniq' : 'Yaxshi! Tovushlar to\'g\'ri, ohanglarga e\'tibor bering') + '<small>' + (homo ? 'Telefon <span class="han">' + esc(cjkOnly(said)) + '</span> deb yozdi — u ham <b>' + esc(w.pinyin) + '</b> deb o\'qiladi (bir xil talaffuzli so\'z)' : 'Siz aytdingiz: <span class="han">' + esc(said) + '</span>' + (soft ? ' (' + esc(hanPy(cjkOnly(said))) + ')' : '')) + '</small></div>';
        end(true, soft ? 'ohang?' : '');
      } else if (tries >= 3) {
        res.innerHTML = '<div class="verdict bad">❌ Tanilmadi<small>Siz aytdingiz: <span class="han">' + esc(said) + '</span> (' + esc(hanPy(cjkOnly(said))) + ')</small></div>';
        end(false, 'talaffuz');
      } else res.innerHTML = '<div class="verdict bad">🔁 Yana urinib ko\'ring (' + tries + '/3)<small>Eshitildi: <span class="han">' + esc(said) + '</span></small></div>';
    };
    mic.onclick = async () => {
      if (done) return;
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      HSKAudio.stop();
      // Kompyuterda: mikrofonni oldindan ochamiz (ruxsat + ovoz darajasi ko'rsatkichi)
      if (!MOBILE && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch (e) { return fail(e.name === 'NotAllowedError' ? '⚠️ Mikrofonga ruxsat bering (manzil satridagi 🔒 → Mikrofon → Ruxsat)' : e.name === 'NotFoundError' ? '⚠️ Mikrofon topilmadi' : '⚠️ ' + e.message); }
        try {
          ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an);
          const buf = new Uint8Array(an.fftSize); peak = 0;
          const loop = () => { an.getByteTimeDomainData(buf); let m = 0; for (let i = 0; i < buf.length; i++) { const x = Math.abs(buf[i] - 128); if (x > m) m = x; } peak = Math.max(peak, m); mic.style.setProperty('--lv', Math.min(1, m / 40).toFixed(2)); raf = requestAnimationFrame(loop); };
          loop();
        } catch (e) {}
      } else peak = 99;
      rec = new SRec(); rec.lang = 'zh-CN'; rec.maxAlternatives = 5; rec.interimResults = true; rec.continuous = true;
      mic.classList.add('on'); msg.textContent = '🎙 Tinglayapman… gapiring';
      let got = false, interim = [], tStop = 0, err = '';
      const hard = setTimeout(() => { try { if (rec) rec.stop(); } catch (e) {} }, 8000);
      rec.onresult = (e) => {
        let fin = null;
        for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i], alts = Array.from(r).map((a) => a.transcript || '').filter(Boolean); if (!alts.length) continue; if (r.isFinal) fin = alts; else interim = alts; }
        clearTimeout(tStop);
        if (fin && !got) { got = true; try { rec.stop(); } catch (x) {} evaluate(fin); }
        else if (!got) { if (interim.length) msg.textContent = '🎙 … ' + interim[0]; tStop = setTimeout(() => { try { if (rec) rec.stop(); } catch (x) {} }, 1300); }
      };
      rec.onerror = (e) => {
        if (e.error === 'aborted') return;
        err = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? '⚠️ Mikrofonga ruxsat bering (manzil satridagi 🔒 → Mikrofon → Ruxsat)' : e.error === 'network' ? '⚠️ Nutqni tanish uchun internet kerak (Google serveri)' : e.error === 'audio-capture' ? '⚠️ Mikrofon band yoki topilmadi' : e.error === 'no-speech' ? '' : '⚠️ ' + e.error;
      };
      rec.onend = () => {
        clearTimeout(hard); clearTimeout(tStop); mic.classList.remove('on'); rec = null; stopMeter();
        if (!got && interim.length) { got = true; evaluate(interim); }
        if (got) { if (!done) msg.textContent = 'Yana bosing va qaytadan ayting'; return; }
        fail(err || (peak < 4 ? '⚠️ Mikrofondan ovoz kelmayapti — kompyuterda to\'g\'ri mikrofon tanlanganini tekshiring (macOS: Tizim sozlamalari → Ovoz → Kirish)' : 'Ovoz eshitilmadi — mikrofonni bosing, biroz kutib, aniq va balandroq ayting'));
      };
      try { rec.start(); } catch (e) { clearTimeout(hard); mic.classList.remove('on'); rec = null; stopMeter(); fail('⚠️ ' + e.message); }
    };
  }
  /* --- Diktant --- */
  function drawDict(body, it) {
    const w = it.w;
    let done = false;
    body.innerHTML = '<div class="card-ui drill-card"><div class="row" style="justify-content:center;gap:10px"><button class="btn primary lg" id="dPlay">' + IC.spk + ' Tinglash</button><button class="btn" id="dSlow">🐢 Sekin</button></div>' +
      '<p class="small muted" style="margin:12px 0 6px;text-align:center">Eshitganingizni pinyin (ohang belgisi yoki raqami bilan: <b>nǐ hǎo</b> / <b>ni3 hao3</b>) yoki iyeroglifda yozing</p>' +
      '<input class="input dict-in" id="dIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="pinyin yoki 汉字"><div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="dHint">💡 Ma\'nosi</button><button class="btn primary" id="dChk">Tekshirish</button></div><div id="dRes"></div></div>';
    const play = (slow) => HSKAudio.speak(w.hanzi, { force: true, rate: slow ? 0.6 : S.rate });
    $('#dPlay', body).onclick = () => play(false); $('#dSlow', body).onclick = () => play(true);
    setTimeout(() => { play(false); const i = $('#dIn', body); if (i && innerWidth > 700) i.focus(); }, 250);
    let hinted = false;
    $('#dHint', body).onclick = () => { hinted = true; $('#dRes', body).innerHTML = '<p class="muted" style="text-align:center">' + esc(MN(w)) + '</p>'; };
    const inp = $('#dIn', body), chk = $('#dChk', body);
    const numToMark = (s) => s.replace(/([a-zü]+)([1-5])/gi, (m, syl, t) => { t = +t; if (t === 5) return syl; const v = syl.match(/a|e|ou|[iouü](?=[^aeiouü]*$)/i); if (!v) return syl; const ch = v[0][0], i = syl.indexOf(v[0]); const marks = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' }; return syl.slice(0, i) + marks[ch.toLowerCase()][t - 1] + syl.slice(i + 1); });
    chk.onclick = () => {
      if (done) { drillNext(chk.dataset.good === '1', chk.dataset.note); return; }
      const a = inp.value.trim(); if (!a) return;
      let good = false, note = '';
      if (CJK.test(a)) good = cjkOnly(a) === cjkOnly(w.hanzi);
      else {
        const mk = tonePy(numToMark(a.replace(/v/g, 'ü'))), tgt = tonePy(w.pinyin);
        if (mk === tgt) good = true;
        else if (plainPy(a.replace(/[1-5]/g, '')) === plainPy(w.pinyin)) { good = true; note = 'ohangsiz'; }
      }
      done = true; drillMark(w, good && !hinted);
      chk.dataset.good = good ? '1' : '0'; chk.dataset.note = good ? note : 'xato'; chk.textContent = 'Keyingisi →'; inp.disabled = true;
      $('#dRes', body).innerHTML = '<div class="verdict ' + (good ? 'ok' : 'bad') + '">' + (good ? (note ? '✅ To\'g\'ri, lekin ohang belgilarini ham yozing' : '✅ Barakalla!') : '❌ Xato') + '<small><span class="han" style="font-size:26px">' + esc(w.hanzi) + '</span> ' + esc(w.pinyin) + ' — ' + esc(MN(w)) + '</small></div>';
    };
    inp.onkeydown = (e) => { if (e.key === 'Enter') chk.click(); };
  }
  /* --- So'z zanjiri --- */
  function drawChain(body, it) {
    const { w, prev, opts, fresh } = it, lc = lastCh(prev), pa = Array.from(prev.hanzi);
    choiceUI(body, (fresh && D.i ? '<div class="small muted" style="margin-bottom:6px">🔗 Yangi zanjir</div>' : '') +
      '<div class="chain-prev"><span class="han">' + esc(pa.slice(0, -1).join('')) + '<b>' + esc(lc) + '</b></span><small>' + esc(prev.pinyin) + ' · ' + esc(MN(prev)) + '</small></div>' +
      '<div class="chain-arrow">⬇ <b class="han">' + esc(lc) + '</b> bilan boshlanadigan so\'z:</div><div class="chain-q">«' + esc(MN(w)) + '»</div>',
      opts, (o) => '<span class="han" style="font-size:26px">' + esc(o.hanzi) + '</span><small>' + esc(o.pinyin) + '</small>', w, () => { speak(w); return ''; });
  }
  /* --- Gapni to'ldirish --- */
  function drawFill(body, it) {
    const { w, ex, opts } = it;
    const blank = esc(ex[0]).split(esc(w.hanzi)).join('<span class="blank">＿＿</span>');
    choiceUI(body, '<div class="fill-s han">' + blank + '</div><div class="muted small" style="margin-top:6px">' + esc(ex[2]) + '</div>' + dogImg(w, 'dog-sm'),
      opts, (o) => '<span class="han" style="font-size:24px">' + esc(o.hanzi) + '</span><small>' + esc(o.pinyin) + '</small>', w,
      () => { HSKAudio.speak(ex[0], { force: true }); return '<div class="ex-full"><div class="han">' + esc(ex[0]) + '</div><div class="small">' + esc(ex[1]) + '</div></div>'; });
  }
  /* --- Gap tuzish --- */
  function drawOrder(body, it) {
    const { w, ex, tiles } = it, words2 = tiles.filter((t) => !t.p), punct = tiles.filter((t) => t.p).map((t) => t.t).join('');
    const pool = shuffle(words2.map((t, i) => ({ t: t.t, i })));
    if (pool.map((x) => x.i).join() === words2.map((x, i) => i).join() && pool.length > 1) pool.push(pool.shift());
    const ans = [];
    body.innerHTML = '<div class="card-ui drill-card"><div class="muted" style="font-weight:700">«' + esc(ex[2]) + '»</div><p class="small muted" style="margin:6px 0 10px">Bo\'laklarni to\'g\'ri tartibda bosing</p>' +
      '<div class="ord-ans han" id="oAns"></div><div class="ord-pool han" id="oPool"></div>' +
      '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" id="oClr">Tozalash</button><button class="btn primary" id="oChk" disabled>Tekshirish</button></div><div id="oRes"></div></div>';
    let done = false;
    const draw = () => {
      $('#oAns', body).innerHTML = ans.map((x, k) => '<button class="otile on" data-k="' + k + '">' + esc(x.t) + '</button>').join('') || '<span class="muted small">…</span>';
      $('#oPool', body).innerHTML = pool.map((x, k) => '<button class="otile' + (ans.indexOf(x) >= 0 ? ' used' : '') + '" data-p="' + k + '">' + esc(x.t) + '</button>').join('');
      $$('[data-k]', body).forEach((b) => (b.onclick = () => { if (done) return; ans.splice(+b.dataset.k, 1); draw(); }));
      $$('[data-p]', body).forEach((b) => (b.onclick = () => { if (done) return; const x = pool[+b.dataset.p]; if (ans.indexOf(x) < 0) { ans.push(x); HSKAudio.speak(x.t, { rate: S.rate }); } draw(); }));
      $('#oChk', body).disabled = ans.length !== pool.length;
    };
    draw();
    $('#oClr', body).onclick = () => { if (!done) { ans.length = 0; draw(); } };
    const chk = $('#oChk', body);
    chk.onclick = () => {
      if (done) { drillNext(chk.dataset.good === '1', chk.dataset.good === '1' ? '' : 'tartib'); return; }
      const good = ans.map((x) => x.t).join('') === words2.map((x) => x.t).join('');
      done = true; drillMark(w, good); chk.dataset.good = good ? '1' : '0'; chk.textContent = 'Keyingisi →'; $('#oClr', body).disabled = true;
      $('#oRes', body).innerHTML = '<div class="verdict ' + (good ? 'ok' : 'bad') + '">' + (good ? '✅ To\'g\'ri tuzildi!' : '❌ To\'g\'ri tartib:') + '<small><span class="han" style="font-size:22px">' + esc(ex[0]) + '</span><br>' + esc(ex[1]) + '</small></div>';
      HSKAudio.speak(ex[0], { force: true });
      void punct;
    };
  }
  /* --- Kunlik takrorlash: iyeroglif → ma'no --- */
  function drawDue(body, it) {
    const { w, opts } = it;
    choiceUI(body, '<div class="han" style="font-size:60px;line-height:1.15">' + esc(w.hanzi) + '</div><div class="f-py" style="font-size:18px">' + (S.showPinyin ? esc(w.pinyin) : '&nbsp;') + '</div><button class="btn sm" id="duSay" style="margin-top:6px">' + IC.spk + '</button>',
      opts, (o) => '<span>' + esc(MN(o)) + '</span>', w, (good) => { speak(w); return dogImg(w, 'dog-sm') + '<p class="small muted" style="text-align:center">' + (good ? 'Keyingi takrorlash: ' + LEIT_DAYS[Math.min(5, ST.box[w.id] || 1)] + ' kundan keyin' : 'Ertaga yana so\'raladi') + '</p>'; });
    $('#duSay', body).onclick = () => speakBtn(w.hanzi);
    setTimeout(() => speak(w), 200);
  }


  /* ================= v1.5: kunlik vazifalar, Doggy o'sishi, do'stga chaqiruv, o'qish/tinglash, chengyu, zaxira ================= */
  const seededRng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const strSeed = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const sShuffle = (arr, rnd) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---- Doggy holati ---- */
  function dogState() { if (!ST.dog || typeof ST.dog !== 'object') ST.dog = { bones: 0, items: {}, wear: [] }; ST.dog.items = ST.dog.items || {}; ST.dog.wear = ST.dog.wear || []; if (!ST.dog.w2) { const seen = {}; ST.dog.wear = ST.dog.wear.slice().reverse().filter((w) => { const c = slotOf(w); if (!c || seen[c]) return false; seen[c] = 1; return true; }).reverse(); ST.dog.w2 = 1; } return ST.dog; }
  function addBones(n, why) { const d = dogState(); d.bones = (d.bones || 0) + n; saveST(); if (why) setTimeout(() => toast('🦴 +' + n + ' · ' + why, 'ok'), 350); }
  const activeDays = () => Object.keys(ST.days || {}).filter((k) => (ST.days[k].pairs || 0) + (ST.days[k].games || 0) > 0).length;
  const DOG_STAGES = [[0, 'Kuchukcha', 0.82], [7, "O'smir Doggy", 0.92], [30, 'Katta Doggy', 1], [100, 'Chempion Doggy', 1.06]];
  function dogStage() { const n = activeDays(); let i = 0; DOG_STAGES.forEach((s, k) => { if (n >= s[0]) i = k; }); const nx = DOG_STAGES[i + 1]; return { i, name: DOG_STAGES[i][1], scale: DOG_STAGES[i][2], days: n, next: nx ? nx[0] : null, nextName: nx ? nx[1] : null }; }
  function dogMoodNow() {
    const td = todayAct(); if (td.pairs > 0 || td.games > 0) return td.pairs >= goal() ? 'cheer' : 'happy';
    const y = new Date(); y.setDate(y.getDate() - 1); const yd = ST.days[dayKey(y)];
    return yd && (yd.pairs || yd.games) ? 'wave' : (activeDays() ? 'sad' : 'wave');
  }
  const DOG_MOOD_TXT = { cheer: "Bugungi maqsad bajarildi! Men juda xursandman 🎉", happy: 'Zo\'r! Bugun birga mashq qildik. Yana ozgina?', wave: "Salom! Bugun hali o'ynamadik — birga mashq qilamizmi?", sad: "Seni sog'indim... Ikki kundan beri kelmading 🥺" };
  /* Doggy buyumlari: slot — bir slotda bitta buyum; gift — faqat ustoz sovg'asi */
  const DOG_CATS = [['hat', '🎩 Shlyapa'], ['face', '👓 Yuz'], ['neck', '🧣 Bo\'yin'], ['toy', '🧸 O\'yinchoq'], ['back', '🦸 Plash va qanot'], ['feet', '👟 Oyoq kiyim'], ['bg', '🏞 Fon'], ['fur', '🎨 Rang']];
  const DI = (id, name, price, slot, svg, o) => Object.assign({ id, name, price, slot, svg, cat: { ear: 'hat', flower: 'hat', eyes: 'face', mouth: 'face', chest: 'neck' }[slot] || slot }, o || {});
  const DOG_ITEMS = [
    DI('bow', 'Qizil bant', 20, 'ear', '<g stroke="#1c1a33" stroke-width="2"><path d="M30 24l10 6-10 6z" fill="#d62828"/><path d="M50 24l-10 6 10 6z" fill="#d62828"/><circle cx="40" cy="30" r="3" fill="#b01e1e"/></g>'),
    DI('flower', 'Gulcha', 15, 'flower', '<g stroke="#1c1a33" stroke-width="1.6"><g fill="#ff8fab"><circle cx="82" cy="24" r="4"/><circle cx="90" cy="24" r="4"/><circle cx="86" cy="19" r="4"/><circle cx="86" cy="29" r="4"/></g><circle cx="86" cy="24" r="2.6" fill="#f5b301"/></g>'),
    DI('party', 'Bayram qalpoqchasi', 25, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M48 32L60 5L72 32Z" fill="#2f7cf6"/><path d="M52 24l15-3M56 15l8-2" stroke="#f5b301" stroke-width="2.4"/><circle cx="60" cy="5" r="3.4" fill="#d62828"/></g>'),
    DI('beanie', 'Qishki telpak', 35, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M38 34Q38 12 60 12Q82 12 82 34Z" fill="#2a9d8f"/><rect x="36" y="29" width="48" height="8" rx="3" fill="#e9f5f3"/><circle cx="60" cy="10" r="5" fill="#e76f51"/></g>'),
    DI('chef', 'Oshpaz qalpog\'i', 40, 'hat', '<g stroke="#1c1a33" stroke-width="2" fill="#fff"><path d="M45 27q-11-3-8-12q4-7 12-3q4-8 12-4q6-5 12 2q9-1 8 9q-2 7-11 8z"/><rect x="44" y="25" width="32" height="9" rx="2"/></g>'),
    DI('straw', 'Somon shlyapa 斗笠', 45, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M20 35L60 9L100 35Q60 43 20 35Z" fill="#e9c46a"/><path d="M38 27h44M48 20h24" stroke="#b8860b" stroke-width="1.4" fill="none"/></g>'),
    DI('doppi', "Do'ppi", 50, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M40 33Q40 13 60 13Q80 13 80 33Z" fill="#1c1a33"/><g fill="#fff" stroke="none"><path d="M47 26q3-6 6 0q-3 5-6 0z"/><path d="M57 22q3-6 6 0q-3 5-6 0z"/><path d="M67 26q3-6 6 0q-3 5-6 0z"/></g></g>'),
    DI('santa', 'Qorbobo qalpog\'i', 55, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M40 31Q42 9 64 9Q82 10 94 25L88 30Q78 19 72 21L80 31Z" fill="#d62828"/><rect x="37" y="27" width="46" height="9" rx="4.5" fill="#fff"/><circle cx="92" cy="30" r="5" fill="#fff"/></g>'),
    DI('cap', 'Bitiruvchi shapkasi', 60, 'hat', '<g stroke="#1c1a33" stroke-width="1.6"><path d="M32 26L60 15L88 26L60 37Z" fill="#1c1a33"/><rect x="47" y="29" width="26" height="8" rx="2" fill="#1c1a33"/><path d="M88 26v13" stroke="#d62828" stroke-width="2"/><circle cx="88" cy="41" r="3" fill="#d62828" stroke="none"/></g>'),
    DI('wizard', 'Sehrgar shlyapasi', 90, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M43 32L65 0L78 32Z" fill="#5b4ff0"/><ellipse cx="60" cy="32" rx="27" ry="4.6" fill="#5b4ff0"/><path d="M63 13l1.6 3.2 3.4.4-2.5 2.3.7 3.4-3.2-1.7-3.2 1.7.7-3.4-2.5-2.3 3.4-.4z" fill="#f5b301" stroke="none"/></g>'),
    DI('horns', 'Ajdar shoxlari 龙', 120, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M45 34q-8-14 0-27q3 11 9 23z" fill="#f4a261"/><path d="M75 34q8-14 0-27q-3 11-9 23z" fill="#f4a261"/><path d="M51 33q9-9 18 0" fill="#2a9d8f"/></g>'),
    DI('crown', 'Oltin toj', 150, 'hat', '<path d="M40 31l4-17 9 9 7-13 7 13 9-9 4 17z" fill="#f5b301" stroke="#1c1a33" stroke-width="2.2" stroke-linejoin="round"/><circle cx="60" cy="25" r="2.4" fill="#d62828"/>'),
    DI('laurel', 'Dafna gulchambari', 0, 'hat', '<g fill="#43a047" stroke="#1c1a33" stroke-width="1.2"><path d="M34 36q-4-10 4-16q2 8-4 16z"/><path d="M38 26q0-10 9-12q-2 8-9 12z"/><path d="M48 18q4-8 12-7q-4 6-12 7z"/><path d="M86 36q4-10-4-16q-2 8 4 16z"/><path d="M82 26q0-10-9-12q2 8 9 12z"/><path d="M72 18q-4-8-12-7q4 6 12 7z"/></g>', { gift: 1 }),
    DI('glasses', "Ko'zoynak", 40, 'eyes', '<g fill="none" stroke="#1c1a33" stroke-width="2.6"><circle cx="48" cy="56" r="8"/><circle cx="72" cy="56" r="8"/><path d="M56 56h8M40 54l-8-3M80 54l8-3"/></g>'),
    DI('sun', 'Qora ko\'zoynak', 45, 'eyes', '<g stroke="#1c1a33" stroke-width="2.4"><path d="M38 51h19l-2 9q-7.5 4-15 0z" fill="#1c1a33"/><path d="M63 51h19l-2 9q-7.5 4-15 0z" fill="#1c1a33"/><path d="M57 53h6M38 52l-7-2M82 52l7-2" fill="none"/><path d="M42 54h5M67 54h5" stroke="#fff" stroke-width="1.6"/></g>'),
    DI('stars', 'Yulduz ko\'zoynak', 70, 'eyes', '<g fill="#ff4fa3" stroke="#1c1a33" stroke-width="2" fill-opacity=".92"><path d="M48 45l2.6 6.4 6.9.4-5.3 4.4 1.7 6.7L48 59.2l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.4z"/><path d="M72 45l2.6 6.4 6.9.4-5.3 4.4 1.7 6.7L72 59.2l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.4z"/><path d="M56 55h8" fill="none"/></g>'),
    DI('scarf', 'Qizil sharf', 30, 'neck', '<g stroke="#1c1a33" stroke-width="2.2"><path d="M36 80q24 11 48 0l1 7q-25 11-50 0z" fill="#d62828"/><path d="M70 88l3 15 7-2-3-14" fill="#d62828"/></g>'),
    DI('bowtie', 'Kapalak bo\'yinbog\'', 25, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M60 85l-12-6v12z" fill="#2f7cf6"/><path d="M60 85l12-6v12z" fill="#2f7cf6"/><circle cx="60" cy="85" r="3" fill="#1d5fd0"/></g>'),
    DI('bell', 'Qo\'ng\'iroqcha', 30, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M38 80q22 9 44 0" fill="none" stroke="#d62828" stroke-width="3.6"/><circle cx="60" cy="89" r="5.5" fill="#f5b301"/><path d="M57 90h6" fill="none"/></g>'),
    DI('tie', 'Galstuk', 35, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M55 82h10l-2.5 4.5h-5z" fill="#2f7cf6"/><path d="M57.5 86.5h5l3.5 15-6 5.5-6-5.5z" fill="#2f7cf6"/></g>'),
    DI('jade', 'Nefrit marjon 玉', 65, 'neck', '<g stroke="#1c1a33" stroke-width="1.4" fill="#2a9d8f"><circle cx="42" cy="82" r="2.6"/><circle cx="48" cy="85" r="2.6"/><circle cx="54" cy="87" r="2.6"/><circle cx="66" cy="87" r="2.6"/><circle cx="72" cy="85" r="2.6"/><circle cx="78" cy="82" r="2.6"/><path d="M56 88h8l-4 9z" fill="#52b788"/></g>'),
    DI('heart', 'Yurakcha nishon', 20, 'chest', '<path d="M60 103q-9-6-9-11q0-5 5-5q3 0 4 3q1-3 4-3q5 0 5 5q0 5-9 11z" fill="#ef476f" stroke="#1c1a33" stroke-width="1.8"/>'),
    DI('medal', 'Oltin medal', 80, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M52 82l8 12 8-12" fill="#2f7cf6"/><circle cx="60" cy="99" r="7" fill="#f5b301"/><text x="60" y="102" text-anchor="middle" font-size="8" font-weight="900" fill="#1c1a33" stroke="none">1</text></g>'),
    DI('star', 'Laoshi yulduzi', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><circle cx="60" cy="96" r="9" fill="#f5b301"/><path d="M60 89.5l2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5z" fill="#fff" stroke="none"/></g>', { gift: 1 }),
    DI('bone', 'O\'yinchoq suyak', 15, 'toy', '<g transform="rotate(-20 16 106)"><path d="M6 102a4 4 0 1 1 5-3h12a4 4 0 1 1 5 3a4 4 0 1 1-5 3H11a4 4 0 1 1-5-3z" fill="#fff" stroke="#1c1a33" stroke-width="2"/></g>'),
    DI('ball', 'Koptok', 20, 'toy', '<g stroke="#1c1a33" stroke-width="2"><circle cx="16" cy="106" r="10" fill="#ef476f"/><path d="M6.5 103q9.5 6 19 0M16 96q-4 10 0 20" fill="none" stroke="#fff" stroke-width="2"/></g>'),
    DI('book', 'Kitob 书', 35, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M3 101l13 3 13-3v15l-13 3-13-3z" fill="#2f7cf6"/><path d="M16 104v15" fill="none"/><text x="9.5" y="114" font-size="7" font-weight="900" fill="#fff" stroke="none" text-anchor="middle">书</text></g>'),
    DI('kite', 'Varrak', 50, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M14 4l10 10-10 10-10-10z" fill="#f5b301"/><path d="M14 4v20M4 14h20" stroke-width="1" fill="none"/><path d="M14 24q5 8-2 14q-5 6 2 12" fill="none" stroke-dasharray="2 2"/><path d="M12 33l-3 2 3 1zM13 44l3 2-3 1z" fill="#d62828" stroke="none"/></g>'),
    DI('lantern', 'Xitoy fonari 灯笼', 55, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M16 79v6" fill="none"/><rect x="10" y="84" width="12" height="3" fill="#f5b301"/><ellipse cx="16" cy="96" rx="10" ry="10" fill="#d62828"/><path d="M16 86v20M10.5 89q-3 7 0 14M21.5 89q3 7 0 14" fill="none" stroke="#f5b301" stroke-width="1.4"/><rect x="10" y="105" width="12" height="3" fill="#f5b301"/><path d="M16 108v8" stroke="#f5b301" fill="none"/></g>'),
    DI('panda', 'Panda o\'yinchoq 熊猫', 60, 'toy', '<g stroke="#1c1a33" stroke-width="2"><circle cx="10" cy="94" r="4" fill="#1c1a33"/><circle cx="26" cy="94" r="4" fill="#1c1a33"/><ellipse cx="18" cy="114" rx="9" ry="5" fill="#1c1a33"/><circle cx="18" cy="102" r="10" fill="#fff"/><ellipse cx="14" cy="101" rx="2.6" ry="3.4" fill="#1c1a33" stroke="none"/><ellipse cx="22" cy="101" rx="2.6" ry="3.4" fill="#1c1a33" stroke="none"/><circle cx="18" cy="106" r="1.4" fill="#1c1a33" stroke="none"/></g>'),
    DI('trophy', 'Chempion kubogi', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M8 91h18v6q0 9-9 9q-9 0-9-9z" fill="#f5b301"/><path d="M8 93q-6 0-5 5q1 4 6 4M26 93q6 0 5 5q-1 4-6 4" fill="none"/><path d="M17 106v5" fill="none"/><path d="M11 111h12v5H11z" fill="#f5b301"/></g>', { gift: 1 }),
    DI('bg_sky', 'Ochiq osmon', 30, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#cfe8ff"/><g fill="#fff"><ellipse cx="22" cy="24" rx="13" ry="6"/><ellipse cx="100" cy="16" rx="10" ry="5"/></g><path d="M0 104H120Q120 120 104 120H16Q0 120 0 104Z" fill="#9bd77a"/></g>'),
    DI('bg_rainbow', 'Kamalak', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#f3f7ff"/><g fill="none" stroke-width="7"><path d="M4 120a56 56 0 0 1 112 0" stroke="#ef476f"/><path d="M11 120a49 49 0 0 1 98 0" stroke="#f5b301"/><path d="M18 120a42 42 0 0 1 84 0" stroke="#52b788"/><path d="M25 120a35 35 0 0 1 70 0" stroke="#2f7cf6"/></g></g>'),
    DI('bg_night', 'Yulduzli tun', 50, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#26285e"/><circle cx="98" cy="20" r="9" fill="#fff4c2"/><circle cx="102" cy="17" r="8" fill="#26285e"/><g fill="#fff8c4"><circle cx="14" cy="16" r="1.6"/><circle cx="32" cy="8" r="1.2"/><circle cx="20" cy="40" r="1.3"/><circle cx="108" cy="46" r="1.4"/><circle cx="76" cy="10" r="1.1"/><circle cx="8" cy="66" r="1.2"/><circle cx="112" cy="78" r="1.3"/></g></g>'),
    DI('bg_sakura', 'Olcha gullari 樱花', 70, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#fff0f5"/><path d="M0 22q30 6 52-6" stroke="#8d5a3b" stroke-width="3" fill="none"/><g fill="#ffb3c8"><circle cx="12" cy="20" r="5"/><circle cx="26" cy="16" r="6"/><circle cx="42" cy="18" r="5"/><circle cx="104" cy="14" r="5"/><circle cx="96" cy="60" r="2.5"/><circle cx="14" cy="70" r="2.5"/><circle cx="110" cy="92" r="2.5"/><circle cx="84" cy="36" r="2"/></g></g>'),
    DI('bg_bamboo', 'Bambuk o\'rmoni 竹林', 70, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#e8f6e3"/><g fill="#6ab04c"><rect x="5" y="0" width="7" height="120"/><rect x="16" y="10" width="5" height="110"/><rect x="104" y="0" width="7" height="120"/><rect x="96" y="14" width="5" height="106"/></g><g fill="#3e8e2f"><rect x="5" y="30" width="7" height="2"/><rect x="5" y="70" width="7" height="2"/><rect x="104" y="44" width="7" height="2"/><rect x="104" y="88" width="7" height="2"/><path d="M12 30q10-8 16-2q-8 2-16 2zM104 44q-10-8-16-2q8 2 16 2z"/></g></g>'),
    DI('bg_registan', 'Registon', 90, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#ffe8c2"/><g fill="#e9c46a"><rect x="2" y="66" width="22" height="44"/><rect x="96" y="66" width="22" height="44"/><rect x="0" y="40" width="5" height="70"/><rect x="115" y="40" width="5" height="70"/></g><path d="M3 66q10-22 20 0z" fill="#2f7cf6"/><path d="M97 66q10-22 20 0z" fill="#2f7cf6"/><g fill="#2a9d8f"><rect x="8" y="80" width="10" height="16" rx="5"/><rect x="102" y="80" width="10" height="16" rx="5"/></g><path d="M0 108H120V104Q120 120 104 120H16Q0 120 0 104Z" fill="#f4d7a1"/></g>'),
    DI('bg_wall', 'Buyuk Xitoy devori 长城', 100, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#dff1ff"/><path d="M0 70l20-22 18 16 22-26 24 24 18-18 18 20v56H0z" fill="#8cc084"/><path d="M0 84l30-10 30 6 30-10 30 8v8l-30-8-30 10-30-6-30 10z" fill="#c9a66b"/><g fill="#c9a66b"><rect x="4" y="76" width="4" height="4"/><rect x="24" y="70" width="4" height="4"/><rect x="92" y="66" width="4" height="4"/><rect x="110" y="70" width="4" height="4"/></g></g>'),
    DI('bg_gold', 'Oltin nur', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#fff3c4"/><g fill="#ffd54f" opacity=".8"><path d="M60 60L40 0h12z"/><path d="M60 60L80 0H68z"/><path d="M60 60L0 30v12z"/><path d="M60 60l60-30v12z"/><path d="M60 60L0 90v-12z"/><path d="M60 60l60 30v-12z"/></g></g>', { gift: 1 }),
    DI('fur_cream', 'Krem rang', 40, 'fur', '', { fur: '#fbecd2' }),
    DI('fur_gray', 'Kumushrang', 50, 'fur', '', { fur: '#dde2ea' }),
    DI('fur_brown', 'Shokolad rang', 50, 'fur', '', { fur: '#e8b98c' }),
    DI('fur_blue', 'Havorang', 80, 'fur', '', { fur: '#d6e9ff' }),
    DI('fur_pink', 'Pushti rang', 80, 'fur', '', { fur: '#ffd9e4' }),
    DI('fur_gold', 'Oltin rang', 0, 'fur', '', { fur: '#ffe58a', gift: 1 }),
    DI('nbell', 'Oltin qo\'ng\'iroqcha', 0, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M38 80q22 9 44 0" fill="none" stroke="#2f7cf6" stroke-width="3.6"/><path d="M52 97q0-12 8-12t8 12z" fill="#f5b301"/><rect x="50" y="96" width="20" height="3.4" rx="1.7" fill="#f5b301"/><circle cx="60" cy="101.5" r="2.2" fill="#1c1a33"/><path d="M56 90q1.5-2.5 4-2.5" stroke="#fff" fill="none"/></g>', { notif: 1 }),
    DI('pigeon', 'Pochtachi kaptar', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M3 22q4-10 14-8q6 1 8 6l5-1-4 4q-2 8-12 8q-8 0-11-9z" fill="#fff"/><path d="M9 18q4-6 10-2" fill="none"/><circle cx="21" cy="17" r="1.2" fill="#1c1a33"/><rect x="7" y="27" width="13" height="8" rx="1" fill="#ffd166"/><path d="M7 27l6.5 5 6.5-5" fill="none"/></g>', { notif: 1 }),
    DI('ev_tree', 'Yangi yil archasi', 45, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M16 84l-11 15h6l-8 11h26l-8-11h6z" fill="#2f9e5b"/><rect x="13" y="110" width="6" height="6" fill="#8d5a3b"/><path d="M16 79l1.5 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.4z" fill="#f5b301"/><g stroke="none"><circle cx="12" cy="96" r="1.8" fill="#ef476f"/><circle cx="20" cy="101" r="1.8" fill="#2f7cf6"/><circle cx="10" cy="106" r="1.8" fill="#f5b301"/><circle cx="22" cy="107" r="1.8" fill="#ef476f"/></g></g>', { ev: 'newyear' }),
    DI('ev_nyscarf', 'Qishki yo\'l-yo\'l sharf', 40, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M36 80q24 11 48 0l1 7q-25 11-50 0z" fill="#fff"/><path d="M42 83l2 7M52 86l1 7M62 87v7M72 86l-1 7M80 83l-2 6" stroke="#d62828" stroke-width="3"/><path d="M70 88l3 15 7-2-3-14" fill="#d62828"/></g>', { ev: 'newyear' }),
    DI('bg_fireworks', 'Bayram mushaklari', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#1b1d4a"/><g stroke-width="2" stroke-linecap="round"><g stroke="#ffd166"><path d="M24 22v-8M24 30v8M16 26h-8M32 26h8M18 20l-5-5M30 32l5 5M30 20l5-5M18 32l-5 5"/></g><g stroke="#ef476f"><path d="M96 34v-7M96 41v7M89 38h-7M103 38h7M91 33l-4-4M101 43l4 4M101 33l4-4M91 43l-4 4"/></g></g><g fill="#fff"><circle cx="60" cy="12" r="1.3"/><circle cx="8" cy="60" r="1.2"/><circle cx="112" cy="70" r="1.3"/></g></g>', { ev: 'newyear' }),
    DI('ev_hongbao', 'Qizil konvert 红包', 40, 'toy', '<g stroke="#1c1a33" stroke-width="2"><rect x="5" y="92" width="22" height="26" rx="2" fill="#d62828"/><path d="M5 98l11 7 11-7" fill="none" stroke="#f5b301"/><circle cx="16" cy="105" r="4" fill="#f5b301"/><text x="16" y="116" font-size="7" text-anchor="middle" fill="#f5b301" stroke="none" font-weight="900">福</text></g>', { ev: 'spring' }),
    DI('ev_tang', 'Tang libosi 唐装', 70, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M40 82q20 10 40 0l4 12q-24 10-48 0z" fill="#d62828"/><g fill="#f5b301" stroke-width="1.2"><circle cx="60" cy="90" r="2.2"/><circle cx="60" cy="97" r="2.2"/><path d="M54 90h-4M66 90h4M54 97h-4M66 97h4" stroke="#f5b301" stroke-width="1.6"/></g></g>', { ev: 'spring' }),
    DI('bg_lanterns', 'Fonarlar kechasi', 70, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#3a0d12"/><path d="M0 14q60 14 120 0" stroke="#8d5a3b" stroke-width="2" fill="none"/><g fill="#d62828"><ellipse cx="18" cy="26" rx="8" ry="7"/><ellipse cx="46" cy="32" rx="8" ry="7"/><ellipse cx="74" cy="32" rx="8" ry="7"/><ellipse cx="102" cy="26" rx="8" ry="7"/></g><g fill="#f5b301"><rect x="15" y="32" width="6" height="2"/><rect x="43" y="38" width="6" height="2"/><rect x="71" y="38" width="6" height="2"/><rect x="99" y="32" width="6" height="2"/></g></g>', { ev: 'spring' }),
    DI('ev_tulip', 'Lola', 25, 'flower', '<g stroke="#1c1a33" stroke-width="1.6"><path d="M86 30v-6" stroke="#3e8e2f" stroke-width="2.4"/><path d="M80 18q0 8 6 8t6-8l-3 3-3-5-3 5z" fill="#ef476f"/></g>', { ev: 'navruz' }),
    DI('ev_sumalak', 'Sumalak qozoni', 45, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M3 100h26l-3 14H6z" fill="#5c4033"/><ellipse cx="16" cy="100" rx="13" ry="4" fill="#7a4a24"/><path d="M8 96q4-6 8 0t8 0" fill="none" stroke="#9aa0a6" stroke-width="1.4"/><path d="M26 92l6-8" stroke="#8d5a3b" stroke-width="3"/></g>', { ev: 'navruz' }),
    DI('bg_spring', 'Bahor bog\'i', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#e9f8ff"/><path d="M0 92q30-10 60 0t60 0V104Q120 120 104 120H16Q0 120 0 104Z" fill="#9bd77a"/><g fill="#ef476f"><circle cx="12" cy="94" r="3"/><circle cx="26" cy="98" r="3"/><circle cx="96" cy="96" r="3"/><circle cx="108" cy="92" r="3"/></g><circle cx="100" cy="20" r="9" fill="#ffd166"/></g>', { ev: 'navruz' }),
    DI('ev_zongzi', 'Zongzi 粽子', 35, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M16 94l12 22H4z" fill="#6ab04c"/><path d="M10 105h12M8 110h16" stroke="#f5deb3" stroke-width="2"/></g>', { ev: 'dragon' }),
    DI('ev_flag', 'O\'zbekiston bayroqchasi', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.6"><path d="M6 118V84" stroke-width="2.2"/><rect x="6" y="84" width="24" height="16" fill="#fff"/><rect x="6" y="84" width="24" height="5" fill="#1eb4e6"/><rect x="6" y="95" width="24" height="5" fill="#1eb53a"/><path d="M6 89h24M6 95h24" stroke="#d62828" stroke-width=".9"/><circle cx="10.5" cy="86.5" r="1.6" fill="#fff" stroke="none"/></g>', { ev: 'indep' }),
    DI('ev_mooncake', 'Oy pirogi 月饼', 35, 'toy', '<g stroke="#1c1a33" stroke-width="2"><circle cx="16" cy="106" r="11" fill="#d9a05b"/><circle cx="16" cy="106" r="6.5" fill="none" stroke="#a36a2b"/><text x="16" y="109" font-size="7" text-anchor="middle" fill="#7a4a24" stroke="none" font-weight="900">月</text></g>', { ev: 'moon' }),
    DI('bg_fullmoon', 'To\'lin oy kechasi', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#1f2a5a"/><circle cx="92" cy="28" r="16" fill="#fff4c2"/><g fill="#fff"><circle cx="20" cy="18" r="1.3"/><circle cx="40" cy="40" r="1"/><circle cx="12" cy="70" r="1.2"/></g></g>', { ev: 'moon' }),
    DI('ev_flowers', 'Ustozga guldasta 花束', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.6"><path d="M10 116l6-20 6 20z" fill="#ffd6a5"/><g><circle cx="12" cy="92" r="4" fill="#ef476f"/><circle cx="20" cy="92" r="4" fill="#ffb3c8"/><circle cx="16" cy="86" r="4" fill="#f5b301"/></g></g>', { ev: 'teacher' }),
    DI('bg_forbidden', 'Taqiqlangan shahar 故宫', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#ffe9c7"/><rect x="0" y="62" width="120" height="40" fill="#b91c1c"/><path d="M-2 63L14 50h92l16 13z" fill="#f5b301"/><path d="M22 50l12-10h52l12 10z" fill="#f5b301"/><rect x="28" y="72" width="12" height="30" rx="6" fill="#7f1d1d"/><rect x="80" y="72" width="12" height="30" rx="6" fill="#7f1d1d"/><path d="M0 102H120V104Q120 120 104 120H16Q0 120 0 104Z" fill="#e5d3b3"/></g>', { adv: 1 }),
    DI('goubuli', 'Tyanszin baozisi 包子', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M3 115q0-14 13-14t13 14z" fill="#fff3e0"/><path d="M9 104q7-7 14 0M12 108q4-3 8 0" fill="none" stroke-width="1.4"/><path d="M8 98q0-10 8-10t8 10z" fill="#fff3e0"/><path d="M12 93q4-3 8 0" fill="none" stroke-width="1.2"/></g>', { adv: 1 }),
    DI('bg_shanghai', 'Shanxay kechasi', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#172554"/><g fill="#334155"><rect x="0" y="58" width="16" height="50"/><rect x="18" y="44" width="12" height="64"/><rect x="88" y="40" width="14" height="68"/><rect x="104" y="56" width="16" height="52"/></g><path d="M36 108V20" stroke="#cbd5e1" stroke-width="2"/><circle cx="36" cy="38" r="6" fill="#f472b6"/><circle cx="36" cy="70" r="8" fill="#f472b6"/><g fill="#fde68a"><rect x="4" y="64" width="3" height="3"/><rect x="21" y="52" width="3" height="3"/><rect x="92" y="48" width="3" height="3"/><rect x="108" y="64" width="3" height="3"/></g><path d="M0 104H120Q120 120 104 120H16Q0 120 0 104Z" fill="#1e3a8a"/></g>', { adv: 1 }),
    DI('teacup', 'Longjing choyi 龙井茶', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M4 100h22l-3 14H7z" fill="#e8f6e3"/><path d="M26 102q7 0 5 7l-6 1" fill="none"/><ellipse cx="15" cy="100" rx="11" ry="2.6" fill="#a3d9a5"/><path d="M11 95q2-4 0-8M18 95q2-4 0-8" fill="none" stroke-width="1.2"/><path d="M5 116h20" /></g>', { adv: 1 }),
    DI('terracotta', 'Terrakota askari', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8" fill="#c08552"><circle cx="16" cy="86" r="5"/><path d="M12 82q4-5 8 0" fill="#7a4a24"/><path d="M9 92h14l2 16H7z"/><path d="M9 100h14" fill="none"/><path d="M10 108v8M22 108v8" fill="none" stroke-width="3"/></g>', { adv: 1 }),
    DI('pandacub', 'Panda bolasi 熊猫宝宝', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M26 118V82" stroke="#3e8e2f" stroke-width="3"/><path d="M26 90q6-4 8 0M26 100q-6-4-8 0" stroke="#6ab04c" fill="none"/><ellipse cx="15" cy="110" rx="11" ry="8" fill="#1c1a33"/><circle cx="8" cy="93" r="3.6" fill="#1c1a33"/><circle cx="22" cy="93" r="3.6" fill="#1c1a33"/><circle cx="15" cy="100" r="9" fill="#fff"/><ellipse cx="11.5" cy="99" rx="2.2" ry="3" fill="#1c1a33" stroke="none"/><ellipse cx="18.5" cy="99" rx="2.2" ry="3" fill="#1c1a33" stroke="none"/><circle cx="15" cy="104" r="1.3" fill="#1c1a33" stroke="none"/></g>', { adv: 1 }),
    DI('hotpot', 'Achchiq hotpot 火锅', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M2 102h28l-3 14H5z" fill="#94a3b8"/><ellipse cx="16" cy="102" rx="14" ry="4" fill="#dc2626"/><path d="M16 98v8" stroke="#fff" stroke-width="1.4"/><path d="M9 94q2-4 0-7M23 94q2-4 0-7" fill="none" stroke-width="1.2"/><path d="M22 99l3-2" stroke="#16a34a" stroke-width="2"/></g>', { adv: 1 }),
    DI('bg_guilin', 'Guylin tog\'lari 桂林', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#dbeafe"/><path d="M0 84q8-50 20-6q8-40 18 0q10-56 22 0q8-36 18 0q10-48 22 0q8-30 20 0v26H0z" fill="#4d7c5f"/><path d="M0 92q30 6 60 0t60 0v12H0z" fill="#60a5fa"/><path d="M0 104H120Q120 120 104 120H16Q0 120 0 104Z" fill="#86efac"/></g>', { adv: 1 }),
    DI('dimsum', 'Dim sum savatchasi 点心', 0, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M2 104h28v10q0 3-3 3H5q-3 0-3-3z" fill="#d6a85c"/><path d="M2 108h28" fill="none" stroke="#a16207"/><circle cx="9" cy="101" r="5" fill="#fff7ed"/><circle cx="20" cy="101" r="5" fill="#fff7ed"/><circle cx="14.5" cy="96" r="4.5" fill="#fde68a"/></g>', { adv: 1 }),
    DI('ice_crown', 'Muz toji 冰', 0, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M40 32l3-18 8 10 9-16 9 16 8-10 3 18z" fill="#bae6fd"/><path d="M47 26l4 4M60 16v10M73 26l-4 4" stroke="#fff" stroke-width="1.6"/><circle cx="60" cy="27" r="2.6" fill="#38bdf8"/></g>', { adv: 1 }),
    DI('fur_mint', 'Yalpiz rang', 60, 'fur', '', { fur: '#d4f5e4' }),
    DI('fur_lemon', 'Limon rang', 60, 'fur', '', { fur: '#fff4b0' }),
    DI('panda_hat', 'Pandacha qalpoq', 65, 'hat', '<g stroke="#1c1a33" stroke-width="2"><circle cx="41" cy="19" r="7" fill="#1c1a33"/><circle cx="79" cy="19" r="7" fill="#1c1a33"/><path d="M37 35Q37 11 60 11Q83 11 83 35Z" fill="#fff"/><path d="M37 31h46" fill="none"/></g>'),
    DI('emperor', 'Imperator toji 皇冠', 0, 'hat', '<g stroke="#1c1a33" stroke-width="2"><rect x="38" y="22" width="44" height="12" rx="2" fill="#d62828"/><path d="M34 22h52v-5H34z" fill="#1c1a33"/><g fill="#f5b301"><rect x="34" y="17" width="4" height="22" rx="1"/><rect x="82" y="17" width="4" height="22" rx="1"/><circle cx="60" cy="28" r="3.5"/></g></g>', { gift: 1 }),
    DI('moustache', 'Mo\'ylov', 20, 'mouth', '<path d="M60 68q-6-5-12-1q-4 3-8 0q2 7 9 6q6-1 11-4q5 3 11 4q7 1 9-6q-4 3-8 0q-6-4-12 1z" fill="#1c1a33"/>'),
    DI('mask', 'Opera niqobi 京剧', 85, 'eyes', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M36 50q12-8 24 2q12-10 24-2q-2 12-12 13q-8 0-12-5q-4 5-12 5q-10-1-12-13z" fill="#d62828" fill-opacity=".9"/><circle cx="48" cy="55" r="3" fill="#fff"/><circle cx="72" cy="55" r="3" fill="#fff"/><path d="M58 46l2-6 2 6" fill="#f5b301"/></g>'),
    DI('balloon', 'Havo shari', 25, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><ellipse cx="16" cy="22" rx="10" ry="12" fill="#ef476f"/><path d="M16 34l-2.4 3h4.8z" fill="#ef476f"/><path d="M12 16q2-4 6-4" stroke="#fff" fill="none"/><path d="M16 37q-4 10 2 20q4 10-2 20q-3 10 2 18" fill="none"/></g>'),
    DI('icecream', 'Muzqaymoq', 30, 'toy', '<g stroke="#1c1a33" stroke-width="2"><path d="M8 100l8 18 8-18z" fill="#e9c46a"/><circle cx="12" cy="97" r="5" fill="#ffb3c8"/><circle cx="20" cy="97" r="5" fill="#a0e7e5"/><circle cx="16" cy="90" r="5" fill="#fff4c2"/></g>'),
    DI('teapot', 'Choynak 茶壶', 40, 'toy', '<g stroke="#1c1a33" stroke-width="2"><ellipse cx="16" cy="107" rx="11" ry="9" fill="#2a9d8f"/><path d="M27 104q7-2 5 7" fill="none"/><path d="M5 104q-5-3-2 5" fill="none"/><rect x="12" y="95" width="8" height="4" rx="2" fill="#2a9d8f"/><path d="M10 107h12" stroke="#fff" fill="none"/></g>'),
    DI('cape', 'Qizil plash', 60, 'back', '<path d="M38 84Q20 100 24 117H96Q100 100 82 84Z" fill="#d62828" stroke="#1c1a33" stroke-width="2"/>'),
    DI('cape_hero', 'Qahramon plashi', 95, 'back', '<g stroke="#1c1a33" stroke-width="2"><path d="M38 84Q18 100 22 117H98Q102 100 82 84Z" fill="#5b4ff0"/><path d="M30 112l4-6 4 6M82 112l4-6 4 6" stroke="#f5b301" fill="none"/></g>'),
    DI('wings', 'Farishta qanotlari', 110, 'back', '<g fill="#eaf4ff" stroke="#1c1a33" stroke-width="2"><path d="M40 90q-24-16-34-2q7 4 4 9q9 2 9 9q11 0 21-7z"/><path d="M80 90q24-16 34-2q-7 4-4 9q-9 2-9 9q-11 0-21-7z"/></g>'),
    DI('dragon_wings', 'Ajdar qanotlari 龙', 140, 'back', '<g fill="#52b788" stroke="#1c1a33" stroke-width="2"><path d="M40 88L8 70l6 12-8 2 10 6-6 6 30-4z"/><path d="M80 88l32-18-6 12 8 2-10 6 6 6-30-4z"/></g>'),
    DI('boots', 'Qizil etik', 35, 'feet', '<g fill="#d62828" stroke="#1c1a33" stroke-width="2"><path d="M43 103h14v7q0 3.5-3.5 3.5H42q-3 0-2-4z"/><path d="M63 103h14v6.5q1 4-2.5 4H63q-3 0-3-3z"/><path d="M43 106h14M63 106h14" stroke="#fff" stroke-width="1.4" fill="none"/></g>'),
    DI('sneakers', 'Krossovka', 40, 'feet', '<g stroke="#1c1a33" stroke-width="2"><path d="M42 105h15v5q0 3.5-3.5 3.5H42q-3 0-2-4z" fill="#2f7cf6"/><path d="M63 105h15v4.5q1 4-2.5 4H63q-3 0-3-3z" fill="#2f7cf6"/><path d="M41 111.5h15M64 111.5h14" stroke="#fff" fill="none"/></g>'),
    DI('slippers', 'Uy shippagi', 25, 'feet', '<g fill="#ffb3c8" stroke="#1c1a33" stroke-width="2"><ellipse cx="50" cy="109.5" rx="8.5" ry="4.6"/><ellipse cx="70" cy="109.5" rx="8.5" ry="4.6"/><circle cx="50" cy="106.5" r="2.4" fill="#fff"/><circle cx="70" cy="106.5" r="2.4" fill="#fff"/></g>'),
    DI('bg_sea', 'Dengiz bo\'yi', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#bfe6ff"/><circle cx="98" cy="20" r="9" fill="#ffd166"/><path d="M0 74q15-6 30 0t30 0 30 0 30 0V96H0z" fill="#4fa3e0"/><path d="M0 96H120V104Q120 120 104 120H16Q0 120 0 104Z" fill="#f4d7a1"/></g>'),
    DI('bg_snow', 'Qorli qish', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#e6f0ff"/><g fill="#fff"><circle cx="14" cy="18" r="2.4"/><circle cx="34" cy="40" r="2"/><circle cx="100" cy="14" r="2.6"/><circle cx="108" cy="50" r="2"/><circle cx="10" cy="62" r="2.2"/><circle cx="84" cy="30" r="1.8"/></g><path d="M0 98q30-8 60 0t60 0V104Q120 120 104 120H16Q0 120 0 104Z" fill="#fff"/></g>'),
    DI('bg_space', 'Koinot', 120, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#14123a"/><circle cx="96" cy="24" r="10" fill="#f4a261"/><ellipse cx="96" cy="24" rx="16" ry="3.5" fill="none" stroke="#ffd166" stroke-width="2"/><circle cx="18" cy="30" r="6" fill="#52b788"/><g fill="#fff"><circle cx="40" cy="12" r="1.2"/><circle cx="66" cy="8" r="1.4"/><circle cx="8" cy="80" r="1.2"/><circle cx="112" cy="70" r="1.4"/><circle cx="30" cy="54" r="1"/></g></g>'),
    DI('ev_earmuff', 'Quloqchin', 35, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M34 36Q36 10 60 10Q84 10 86 36" fill="none" stroke="#2f7cf6" stroke-width="4"/><circle cx="34" cy="38" r="8" fill="#e9f5ff"/><circle cx="86" cy="38" r="8" fill="#e9f5ff"/><circle cx="34" cy="38" r="3.5" fill="#bfe0ff" stroke="none"/><circle cx="86" cy="38" r="3.5" fill="#bfe0ff" stroke="none"/></g>', { ev: 'newyear' }),
    DI('ev_snowman', 'Qor odam ⛄', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M9 98l-6-5M23 98l6-5" fill="none" stroke="#8d5a3b"/><circle cx="16" cy="106" r="9.5" fill="#fff"/><circle cx="16" cy="91" r="6.5" fill="#fff"/><rect x="11" y="81" width="10" height="5" fill="#1c1a33"/><rect x="9" y="85" width="14" height="2" fill="#1c1a33"/><path d="M16 92l6 1.5-6 1z" fill="#f77f00" stroke="none"/><g fill="#1c1a33" stroke="none"><circle cx="13.6" cy="89.5" r="1"/><circle cx="18.2" cy="89.5" r="1"/><circle cx="16" cy="102" r="1.2"/><circle cx="16" cy="107" r="1.2"/></g></g>', { ev: 'newyear' }),
    DI('ev_giftbox', 'Sovg\'a qutisi 礼物', 35, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><rect x="6" y="98" width="20" height="16" rx="2" fill="#d62828"/><rect x="4" y="93" width="24" height="6" rx="1.5" fill="#e63946"/><path d="M16 93v21" stroke="#f5b301" stroke-width="3.5"/><path d="M16 93q-8-8-9-2q0 4 9 2zM16 93q8-8 9-2q0 4-9 2z" fill="#f5b301"/></g>', { ev: 'newyear' }),
    DI('bg_snowtown', 'Qorli shaharcha', 60, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#1d3557"/><g fill="#fff" opacity=".85"><circle cx="14" cy="14" r="1.6"/><circle cx="40" cy="26" r="1.3"/><circle cx="96" cy="10" r="1.6"/><circle cx="108" cy="34" r="1.3"/><circle cx="24" cy="44" r="1.1"/><circle cx="86" cy="46" r="1.1"/></g><path d="M0 72h14V60l8-7 8 7v12h62V58l9-8 9 8v14h10v48H0z" fill="#457b9d"/><g fill="#ffd166"><rect x="18" y="62" width="5" height="5"/><rect x="99" y="60" width="5" height="5"/></g><path d="M0 98Q30 90 60 96T120 94V102Q120 120 102 120H18Q0 120 0 102Z" fill="#f1faee"/></g>', { ev: 'newyear' }),
    DI('ev_goat', 'Echkicha shoxlari 羊', 50, 'hat', '<g fill="none" stroke-linecap="round"><path d="M46 32q-6-14-18-12q-9 3-6 12q3 6 9 3q4-3 0-6" stroke="#1c1a33" stroke-width="7"/><path d="M46 32q-6-14-18-12q-9 3-6 12q3 6 9 3q4-3 0-6" stroke="#e9c46a" stroke-width="4"/><path d="M74 32q6-14 18-12q9 3 6 12q-3 6-9 3q-4-3 0-6" stroke="#1c1a33" stroke-width="7"/><path d="M74 32q6-14 18-12q9 3 6 12q-3 6-9 3q-4-3 0-6" stroke="#e9c46a" stroke-width="4"/></g>', { ev: 'spring' }),
    DI('ev_fu', '福 nishoni', 30, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M60 86l10 10-10 10-10-10z" fill="#d62828"/><text x="60" y="100" text-anchor="middle" font-size="10" font-weight="900" fill="#f5b301" stroke="none">福</text></g>', { ev: 'spring' }),
    DI('ev_firecracker', 'Mushakchalar 鞭炮', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.6"><path d="M16 76v40" fill="none" stroke="#8d5a3b"/><g fill="#d62828"><rect x="8" y="80" width="7" height="5" rx="1.2"/><rect x="17" y="86" width="7" height="5" rx="1.2"/><rect x="8" y="92" width="7" height="5" rx="1.2"/><rect x="17" y="98" width="7" height="5" rx="1.2"/><rect x="8" y="104" width="7" height="5" rx="1.2"/><rect x="17" y="110" width="7" height="5" rx="1.2"/></g></g>', { ev: 'spring' }),
    DI('bg_couplets', 'Bahor yozuvlari 春联', 65, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#fff1e0"/><rect x="5" y="8" width="13" height="92" rx="2" fill="#d62828"/><rect x="102" y="8" width="13" height="92" rx="2" fill="#d62828"/><g fill="#f5b301" font-size="10" font-weight="900" text-anchor="middle"><text x="11.5" y="24">春</text><text x="11.5" y="40">回</text><text x="11.5" y="56">大</text><text x="11.5" y="72">地</text><text x="108.5" y="24">福</text><text x="108.5" y="40">满</text><text x="108.5" y="56">人</text><text x="108.5" y="72">间</text></g><path d="M0 104H120Q120 120 104 120H16Q0 120 0 104Z" fill="#f4a261"/></g>', { ev: 'spring' }),
    DI('g_hsk1', 'HSK 1 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#2a9d8f"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK1</text></g>', { gift: 1 }),
    DI('g_hsk2', 'HSK 2 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#2f7cf6"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK2</text></g>', { gift: 1 }),
    DI('g_hsk3', 'HSK 3 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#7b2cbf"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK3</text></g>', { gift: 1 }),
    DI('g_hsk4', 'HSK 4 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#f77f00"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK4</text></g>', { gift: 1 }),
    DI('g_hsk5', 'HSK 5 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#e63946"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK5</text></g>', { gift: 1 }),
    DI('g_hsk6', 'HSK 6 nishoni', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#d62828"/><circle cx="60" cy="99" r="8.5" fill="#1c1a33"/><text x="60" y="101.4" text-anchor="middle" font-size="5.4" font-weight="900" fill="#fff" stroke="none">HSK6</text></g>', { gift: 1 }),
    DI('g_ribbon', 'A\'lochi lentasi', 0, 'neck', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M40 80l8-1 32 27-6 5z" fill="#f5b301"/><text x="61" y="96" font-size="4.6" font-weight="900" fill="#d62828" stroke="none" transform="rotate(40 61 96)" text-anchor="middle">A\'LOCHI</text></g>', { gift: 1 }),
    DI('g_attend', '100% davomat medali', 0, 'chest', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M53 82l7 9 7-9" fill="#2a9d8f"/><circle cx="60" cy="99" r="8.5" fill="#f5b301"/><text x="60" y="101.3" text-anchor="middle" font-size="5.2" font-weight="900" fill="#1c1a33" stroke="none">100%</text></g>', { gift: 1 }),
    DI('g_starcrown', 'Haftaning yulduzi toji', 0, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M38 33l3-14 8 7 11-12 11 12 8-7 3 14z" fill="#ffd166"/><rect x="38" y="30" width="44" height="5" rx="2" fill="#f5b301"/><path d="M60 5l2 4.2 4.6.5-3.4 3.1 1 4.5-4.2-2.4-4.2 2.4 1-4.5-3.4-3.1 4.6-.5z" fill="#ef476f" stroke-width="1.2"/></g>', { gift: 1 }),
    DI('g_zhuangyuan', 'Olim qalpog\'i 状元帽', 0, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M42 26q-14-4-20 2M78 26q14-4 20 2" fill="none" stroke-width="3"/><ellipse cx="20" cy="29" rx="5" ry="2.6" fill="#1c1a33"/><ellipse cx="100" cy="29" rx="5" ry="2.6" fill="#1c1a33"/><path d="M42 34q0-18 18-18t18 18z" fill="#1c1a33"/><rect x="40" y="29" width="40" height="6" rx="2" fill="#d62828"/><circle cx="60" cy="22" r="2.6" fill="#f5b301"/></g>', { gift: 1 }),
    DI('bg_classroom', 'Sinfxona 教室', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#f6efe3"/><rect x="8" y="8" width="104" height="44" rx="3" fill="#2d6a4f" stroke="#8d5a3b" stroke-width="3"/><text x="13" y="22" font-size="7" fill="#ffd166" font-weight="700">HSK</text><text x="91" y="22" font-size="8" fill="#fff" font-weight="700">你好</text><path d="M0 100H120V102Q120 120 102 120H18Q0 120 0 102Z" fill="#cdb38b"/></g>', { gift: 1 }),
    DI('beret', 'Rassom beretkasi', 40, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M60 14v-4" stroke-width="3"/><path d="M34 30q4-16 28-16q22 1 26 12q-2 6-26 7q-22 0-28-3z" fill="#7b2cbf"/></g>'),
    DI('headband', 'Kung-fu peshonabog\'i 功夫', 35, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M88 44l12-4-3 8 6 4-13-2" fill="#d62828"/><path d="M30 41q30-8 60 0v6q-30-8-60 0z" fill="#d62828"/><circle cx="60" cy="41" r="3.4" fill="#fff" stroke-width="1.4"/></g>'),
    DI('cowboy', 'Kovboy shlyapasi', 70, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M42 33q-2-20 8-20q5 0 10 4q5-4 10-4q10 0 8 20q-18 4-36 0z" fill="#b5653a"/><path d="M26 32q6 6 34 6t34-6q-2 7-34 9q-32-2-34-9z" fill="#a0522d"/><path d="M42 29q18 4 36 0" fill="none" stroke-width="3"/></g>'),
    DI('heart_glasses', 'Yurakcha ko\'zoynak', 50, 'eyes', '<g stroke="#1c1a33" stroke-width="2"><path d="M48 63q-10-6-10-12q0-5 5-5q3 0 5 3q2-3 5-3q5 0 5 5q0 6-10 12z" fill="#ef476f"/><path d="M72 63q-10-6-10-12q0-5 5-5q3 0 5 3q2-3 5-3q5 0 5 5q0 6-10 12z" fill="#ef476f"/><path d="M58 52h4M38 51l-7-3M82 51l7-3" fill="none"/></g>'),
    DI('monocle', 'Monokl', 55, 'eyes', '<g fill="none" stroke="#1c1a33" stroke-width="2.4"><circle cx="72" cy="56" r="8" fill="#e8f4ff" fill-opacity=".5"/><path d="M80 59q4 10 0 24" stroke-width="1.4" stroke="#f5b301"/></g>'),
    DI('bandana', 'Bandana', 30, 'neck', '<g stroke="#1c1a33" stroke-width="2"><path d="M36 80q24 8 48 0l-24 20z" fill="#2f7cf6"/><g fill="#fff" stroke="none"><circle cx="50" cy="85" r="1.4"/><circle cx="60" cy="91" r="1.4"/><circle cx="70" cy="85" r="1.4"/><circle cx="60" cy="84" r="1.4"/></g></g>'),
    DI('pearls', 'Marjon shodasi', 45, 'neck', '<g fill="#fff" stroke="#1c1a33" stroke-width="1.3"><circle cx="40" cy="81" r="2.5"/><circle cx="45" cy="84" r="2.5"/><circle cx="50" cy="86" r="2.5"/><circle cx="55" cy="87.5" r="2.5"/><circle cx="60" cy="88" r="2.5"/><circle cx="65" cy="87.5" r="2.5"/><circle cx="70" cy="86" r="2.5"/><circle cx="75" cy="84" r="2.5"/><circle cx="80" cy="81" r="2.5"/></g>'),
    DI('brush', 'Mo\'yqalam 毛笔', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M8 80l14 26" stroke="#8d5a3b" stroke-width="4"/><path d="M20 104q4 2 5 10q-6-2-8-8z" fill="#1c1a33"/></g>'),
    DI('abacus', 'Cho\'t 算盘', 45, 'toy', '<g stroke="#1c1a33" stroke-width="1.6"><rect x="3" y="92" width="26" height="20" rx="2" fill="#f6e7c8" stroke="#8d5a3b" stroke-width="2.4"/><path d="M3 98h26" stroke="#8d5a3b"/><path d="M9 92v20M16 92v20M23 92v20" stroke="#8d5a3b" stroke-width="1"/><g fill="#d62828" stroke-width="1"><ellipse cx="9" cy="95" rx="2.6" ry="1.8"/><ellipse cx="16" cy="95" rx="2.6" ry="1.8"/><ellipse cx="23" cy="95" rx="2.6" ry="1.8"/><ellipse cx="9" cy="102" rx="2.6" ry="1.8"/><ellipse cx="9" cy="106" rx="2.6" ry="1.8"/><ellipse cx="16" cy="106" rx="2.6" ry="1.8"/><ellipse cx="23" cy="102" rx="2.6" ry="1.8"/><ellipse cx="23" cy="109" rx="2.6" ry="1.8"/><ellipse cx="16" cy="109" rx="2.6" ry="1.8"/></g></g>'),
    DI('fan', 'Yelpig\'ich 扇子', 50, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M16 110L2 94a20 20 0 0 1 28 0z" fill="#ffd6e0"/><path d="M16 110L9 91M16 110v-19M16 110l7-19" fill="none" stroke-width="1"/><path d="M5 97q11-8 22 0" fill="none" stroke="#d62828" stroke-width="1.4"/><circle cx="16" cy="110" r="1.8" fill="#1c1a33"/></g>'),
    DI('drum', 'Baraban 鼓', 45, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M26 86l-6 10M30 90l-8 7" stroke="#8d5a3b" stroke-width="2.4"/><path d="M5 98v12q11 7 22 0V98q-11 7-22 0z" fill="#d62828"/><ellipse cx="16" cy="98" rx="11" ry="4" fill="#f6e7c8"/><path d="M8 102l6 10M24 102l-6 10" stroke="#f5b301" fill="none" stroke-width="1.2"/></g>'),
    DI('rocket', 'Raketa', 80, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M11 102q5 12 5 14q0-2 5-14" fill="#f77f00"/><path d="M9 98l-5 8h6M23 98l5 8h-6" fill="#d62828"/><path d="M16 78q8 9 7 24h-14q-1-15 7-24z" fill="#e9ecef"/><circle cx="16" cy="91" r="3" fill="#5aa9e6"/></g>'),
    DI('backpack', 'Maktab ryukzagi', 50, 'back', '<g stroke="#1c1a33" stroke-width="2"><rect x="30" y="84" width="60" height="26" rx="8" fill="#2a9d8f"/><rect x="26" y="94" width="8" height="12" rx="3" fill="#e9c46a"/><rect x="86" y="94" width="8" height="12" rx="3" fill="#e9c46a"/></g>'),
    DI('butterfly', 'Kapalak qanotlari', 80, 'back', '<g stroke="#1c1a33" stroke-width="2"><path d="M42 90q-20-22-34-12q-4 10 10 14q-12 6-6 14q8 6 30-10z" fill="#ffafcc"/><path d="M78 90q20-22 34-12q4 10-10 14q12 6 6 14q-8 6-30-10z" fill="#a2d2ff"/><g fill="#fff" stroke="none"><circle cx="20" cy="84" r="2.4"/><circle cx="100" cy="84" r="2.4"/></g></g>'),
    DI('skates', 'Konki', 55, 'feet', '<g stroke="#1c1a33" stroke-width="2"><path d="M43 102h13v8q0 3-3 3H42q-2 0-2-3z" fill="#fff"/><path d="M63 102h13v8q0 3-3 3H62q-2 0-2-3z" fill="#fff"/><path d="M40 116h17M60 116h17" stroke="#adb5bd" stroke-width="2.4"/><path d="M44 113v3M54 113v3M63 113v3M73 113v3" stroke-width="1.4"/></g>'),
    DI('clothshoes', 'Xitoy tufli 布鞋', 30, 'feet', '<g fill="#1c1a33" stroke="#1c1a33" stroke-width="1.6"><path d="M43 106h14v4q0 4-4 4h-9q-3 0-3-3z"/><path d="M63 106h14v4q0 4-4 4h-9q-3 0-3-3z"/><path d="M44 106q6 3 12 0M64 106q6 3 12 0" stroke="#d62828" fill="none" stroke-width="1.4"/></g>'),
    DI('bg_pagoda', 'Pagoda 宝塔', 80, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#ffe8cc"/><circle cx="96" cy="26" r="12" fill="#ffb703" opacity=".8"/><g fill="#9c2a2a"><path d="M16 14l-8 8h16z"/><rect x="11" y="22" width="10" height="10"/><path d="M5 32h22l-4 4H9z"/><rect x="10" y="36" width="12" height="12"/><path d="M3 48h26l-4 4H7z"/><rect x="9" y="52" width="14" height="14"/><path d="M1 66h30l-4 4H5z"/><rect x="8" y="70" width="16" height="30"/></g><path d="M0 100H120V102Q120 120 102 120H18Q0 120 0 102Z" fill="#8fbf6a"/></g>'),
    DI('bg_westlake', 'G\'arbiy ko\'l 西湖', 90, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#e3f2fd"/><path d="M0 64l18-16 14 10 20-18 22 20 16-12 30 16v14H0z" fill="#90be6d" opacity=".75"/><path d="M0 74H120V102Q120 120 102 120H18Q0 120 0 102Z" fill="#7fb3d5"/><path d="M84 86q12-12 24 0" fill="none" stroke="#fff" stroke-width="2.4"/><g stroke="#fff" stroke-width="1" opacity=".7"><path d="M6 94h14M96 104h14M10 108h10"/></g></g>'),
    DI('fur_lavender', 'Lavanda rang', 70, 'fur', '', { fur: '#e9dcff' }),
    DI('fur_peach', 'Shaftoli rang', 70, 'fur', '', { fur: '#ffe0cc' }),
    DI('set_lion', 'Sher raqsi boshi 舞狮', 0, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M30 38q0-28 30-28t30 28q-8-6-30-6t-30 6z" fill="#d62828"/><path d="M30 38q-4-6 0-10M90 38q4-6 0-10" fill="none" stroke="#f5b301" stroke-width="3"/><circle cx="48" cy="22" r="5" fill="#fff"/><circle cx="72" cy="22" r="5" fill="#fff"/><circle cx="48" cy="22" r="2.2" fill="#1c1a33"/><circle cx="72" cy="22" r="2.2" fill="#1c1a33"/><path d="M56 12q4-6 8 0z" fill="#f5b301"/><path d="M34 31q26-6 52 0" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/></g>', { set: 1 }),
    DI('bg_library', 'Kutubxona 图书馆', 0, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#f3e9dc"/><rect x="4" y="14" width="4.4" height="14" fill="#2f7cf6"/><rect x="9" y="12" width="4.4" height="16" fill="#2a9d8f"/><rect x="14" y="16" width="4.4" height="12" fill="#f4a261"/><rect x="20" y="14" width="4.4" height="14" fill="#7b2cbf"/><rect x="94" y="14" width="4.4" height="14" fill="#2a9d8f"/><rect x="100" y="12" width="4.4" height="16" fill="#f4a261"/><rect x="105" y="16" width="4.4" height="12" fill="#7b2cbf"/><rect x="111" y="14" width="4.4" height="14" fill="#ffb703"/><rect x="4" y="40" width="4.4" height="16" fill="#2a9d8f"/><rect x="9" y="44" width="4.4" height="12" fill="#f4a261"/><rect x="14" y="42" width="4.4" height="14" fill="#7b2cbf"/><rect x="20" y="40" width="4.4" height="16" fill="#ffb703"/><rect x="94" y="40" width="4.4" height="16" fill="#f4a261"/><rect x="100" y="44" width="4.4" height="12" fill="#7b2cbf"/><rect x="105" y="42" width="4.4" height="14" fill="#ffb703"/><rect x="111" y="40" width="4.4" height="16" fill="#e63946"/><rect x="4" y="72" width="4.4" height="12" fill="#f4a261"/><rect x="9" y="70" width="4.4" height="14" fill="#7b2cbf"/><rect x="14" y="68" width="4.4" height="16" fill="#ffb703"/><rect x="20" y="72" width="4.4" height="12" fill="#e63946"/><rect x="94" y="72" width="4.4" height="12" fill="#7b2cbf"/><rect x="100" y="70" width="4.4" height="14" fill="#ffb703"/><rect x="105" y="68" width="4.4" height="16" fill="#e63946"/><rect x="111" y="72" width="4.4" height="12" fill="#2f7cf6"/><g fill="#8d5a3b"><rect x="2" y="28" width="26" height="3"/><rect x="2" y="56" width="26" height="3"/><rect x="2" y="84" width="26" height="3"/><rect x="92" y="28" width="26" height="3"/><rect x="92" y="56" width="26" height="3"/><rect x="92" y="84" width="26" height="3"/></g><path d="M0 100H120V102Q120 120 102 120H18Q0 120 0 102Z" fill="#c9a77c"/></g>', { set: 1 }),
    DI('set_sled', 'Chana', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M8 106v6M22 106v6" stroke="#8d5a3b" stroke-width="2"/><rect x="3" y="100" width="26" height="6" rx="2" fill="#d62828"/><path d="M2 112h24q6 0 6-6" fill="none" stroke="#8d5a3b" stroke-width="2.4"/></g>', { set: 1 }),
    DI('set_heromask', 'Qahramon niqobi', 0, 'eyes', '<g stroke="#1c1a33" stroke-width="2"><path d="M34 54q4-8 14-6q6 1 12 4q6-3 12-4q10-2 14 6q-2 8-12 8q-8 0-14-5q-6 5-14 5q-10 0-12-8z" fill="#d62828"/><ellipse cx="48" cy="55" rx="4" ry="2.6" fill="#fff"/><ellipse cx="72" cy="55" rx="4" ry="2.6" fill="#fff"/></g>', { set: 1 }),
    DI('set_peacock', 'Tovus dumi', 0, 'back', '<g stroke="#1c1a33" stroke-width="1.4"><g transform="rotate(-80 22.6 96.8)"><ellipse cx="22.6" cy="96.8" rx="6" ry="13" fill="#2a9d8f"/><circle cx="22.6" cy="91.8" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(-60 27.1 87.0)"><ellipse cx="27.1" cy="87.0" rx="6" ry="13" fill="#2a9d8f"/><circle cx="27.1" cy="82.0" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(-40 35.6 79.0)"><ellipse cx="35.6" cy="79.0" rx="6" ry="13" fill="#2a9d8f"/><circle cx="35.6" cy="74.0" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(-20 47.0 73.8)"><ellipse cx="47.0" cy="73.8" rx="6" ry="13" fill="#2a9d8f"/><circle cx="47.0" cy="68.8" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(0 60.0 72.0)"><ellipse cx="60.0" cy="72.0" rx="6" ry="13" fill="#2a9d8f"/><circle cx="60.0" cy="67.0" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(20 73.0 73.8)"><ellipse cx="73.0" cy="73.8" rx="6" ry="13" fill="#2a9d8f"/><circle cx="73.0" cy="68.8" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(40 84.4 79.0)"><ellipse cx="84.4" cy="79.0" rx="6" ry="13" fill="#2a9d8f"/><circle cx="84.4" cy="74.0" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(60 92.9 87.0)"><ellipse cx="92.9" cy="87.0" rx="6" ry="13" fill="#2a9d8f"/><circle cx="92.9" cy="82.0" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g><g transform="rotate(80 97.4 96.8)"><ellipse cx="97.4" cy="96.8" rx="6" ry="13" fill="#2a9d8f"/><circle cx="97.4" cy="91.8" r="3.4" fill="#1d3557" stroke="#f5b301" stroke-width="1.4"/></g></g>', { set: 1 }),
    DI('set_globe', 'Globus 地球仪', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M16 106v6M9 114h14" fill="none" stroke="#8d5a3b" stroke-width="2.4"/><circle cx="16" cy="96" r="10" fill="#5aa9e6"/><path d="M10 90q4 2 3 6q-3 2-1 5M19 88q-2 4 2 6q4 0 4 4M14 104q3-2 6 0" fill="none" stroke="#90be6d" stroke-width="2"/><path d="M4 92q2 14 14 15" fill="none" stroke="#f5b301" stroke-width="1.6"/></g>', { set: 1 }),
    DI('tiger_hat', 'Yo\'lbars qalpoq 虎头帽', 75, 'hat', '<g stroke="#1c1a33" stroke-width="2"><circle cx="38" cy="16" r="6" fill="#f4a261"/><circle cx="82" cy="16" r="6" fill="#f4a261"/><path d="M34 36q0-26 26-26t26 26q-26-6-52 0z" fill="#f4a261"/><path d="M44 18l4 6M76 18l-4 6" stroke-width="2.4"/><text x="60" y="31" text-anchor="middle" font-size="10" font-weight="900" fill="#1c1a33" stroke="none">王</text></g>'),
    DI('headphones', 'Quloqchinlar 耳机', 60, 'hat', '<g stroke="#1c1a33" stroke-width="2"><path d="M30 50Q30 14 60 14Q90 14 90 50" fill="none" stroke="#5b4ff0" stroke-width="4"/><rect x="24" y="44" width="11" height="18" rx="5" fill="#5b4ff0"/><rect x="85" y="44" width="11" height="18" rx="5" fill="#5b4ff0"/></g>'),
    DI('vr', 'VR ko\'zoynak', 90, 'eyes', '<g stroke="#1c1a33" stroke-width="2"><path d="M36 54h-6M84 54h6" stroke-width="3"/><rect x="36" y="46" width="48" height="18" rx="7" fill="#2b2d42"/><rect x="40" y="50" width="40" height="10" rx="4" fill="#5aa9e6" opacity=".85"/></g>'),
    DI('mahjong', 'Mahjong toshi 麻将', 45, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><rect x="5" y="90" width="18" height="24" rx="3" fill="#fffdf5"/><rect x="5.5" y="109" width="17" height="4.5" fill="#2a9d8f" stroke="none"/><text x="14" y="105" text-anchor="middle" font-size="12" font-weight="900" fill="#d62828" stroke="none">中</text></g>'),
    DI('noodles', 'Lag\'mon kosasi 面条', 40, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M4 102l26-22M9 103l24-20" stroke="#8d5a3b" stroke-width="2"/><path d="M2 100h28q0 14-14 14T2 100z" fill="#fff"/><path d="M6 100q2-4 4 0q2-4 4 0q2-4 4 0q2-4 4 0q2-4 4 0" fill="none" stroke="#f5b301" stroke-width="1.6"/><path d="M8 106h16" stroke="#2f7cf6" stroke-width="1.4"/></g>'),
    DI('guitar', 'Gitara', 60, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M24 76l-7 18" stroke="#8d5a3b" stroke-width="3"/><circle cx="12" cy="104" r="8.5" fill="#f4a261"/><circle cx="16" cy="95" r="6" fill="#f4a261"/><circle cx="12.5" cy="102" r="2.2" fill="#1c1a33"/></g>'),
    DI('scroll', 'Xattotlik 书法', 55, 'toy', '<g stroke="#1c1a33" stroke-width="1.6"><rect x="6" y="80" width="18" height="34" fill="#fffdf5"/><rect x="4" y="77" width="22" height="4" rx="2" fill="#8d5a3b"/><rect x="4" y="113" width="22" height="4" rx="2" fill="#8d5a3b"/><g font-size="10" font-weight="900" fill="#1c1a33" stroke="none" text-anchor="middle"><text x="15" y="94">学</text><text x="15" y="107">习</text></g><circle cx="20" cy="110" r="1.6" fill="#d62828" stroke="none"/></g>'),
    DI('jetpack', 'Reaktiv ranets', 120, 'back', '<g stroke="#1c1a33" stroke-width="2"><path d="M30 108q5 10 5 12q0-2 5-12M80 108q5 10 5 12q0-2 5-12" fill="#f77f00"/><rect x="28" y="82" width="14" height="26" rx="6" fill="#adb5bd"/><rect x="78" y="82" width="14" height="26" rx="6" fill="#adb5bd"/></g>'),
    DI('bg_tea', 'Choy dalalari 茶园', 70, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#eaf7e1"/><path d="M0 50q30-14 60 0t60 0V102Q120 120 102 120H18Q0 120 0 102Z" fill="#95d5b2"/><g fill="none" stroke-width="5"><path d="M0 70q30-14 60 0t60 0" stroke="#52b788"/><path d="M0 88q30-14 60 0t60 0" stroke="#40916c"/><path d="M4 106q28-14 56 0t56 0" stroke="#2d6a4f"/></g></g>'),
    DI('bg_huangshan', 'Xuanshan tog\'lari 黄山', 90, 'bg', '<g stroke="none"><rect width="120" height="120" rx="18" fill="#eef2f7"/><path d="M0 80L14 40l10 18 12-34 14 30 10-16 14 26 12-30 14 34 20-8v40H0z" fill="#8d99ae"/><path d="M0 92q30-8 60 0t60 0V102Q120 120 102 120H18Q0 120 0 102Z" fill="#dfe7ef"/><path d="M104 36v16M98 42h12M100 47h8" stroke="#2d6a4f" stroke-width="2.4"/></g>'),
    DI('fur_mocha', 'Mokko rang', 65, 'fur', '', { fur: '#e6ccb2' }),
    DI('set_wok', 'Oshpaz qozoni 锅', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M10 96q2-6 0-10M16 96q2-6 0-10M22 96q2-6 0-10" fill="none" stroke="#adb5bd" stroke-width="1.4"/><path d="M30 101l8-3" stroke="#8d5a3b" stroke-width="3"/><path d="M2 100h28q-2 14-14 14T2 100z" fill="#495057"/></g>', { set: 1 }),
    DI('set_mic', 'Mikrofon 麦克风', 0, 'toy', '<g stroke="#1c1a33" stroke-width="1.8"><path d="M16 96v18M10 114h12" stroke="#495057" stroke-width="2.4" fill="none"/><rect x="10" y="80" width="12" height="18" rx="6" fill="#adb5bd"/><path d="M10 88h12M10 92h12" stroke="#6c757d" stroke-width="1"/></g>', { set: 1 }),
    DI('fur_rainbow', 'Kamalak mo\'yna', 0, 'fur', '', { fur: 'url(#dgRb)', set: 1 }),
  ];
  /* Har bo'limdan (shlyapa, yuz, bo'yin, ...) bittadan buyum kiyiladi — ustma-ust tushmasin */
  const slotOf = (id) => (DOG_ITEMS.find((x) => x.id === id) || {}).cat;
  const dogWearList = (wear) => (wear || []).map((id) => DOG_ITEMS.find((x) => x.id === id)).filter(Boolean);
  const dogWearSVG = (wear) => dogWearList(wear).filter((x) => x.slot !== 'bg' && x.slot !== 'toy' && x.slot !== 'fur' && x.slot !== 'back').map((x) => x.svg).join('');
  const dogBackSVG = (wear) => dogWearList(wear).filter((x) => x.slot === 'back').map((x) => x.svg).join('');
  const dogBgSVG = (wear) => dogWearList(wear).filter((x) => x.slot === 'bg').map((x) => x.svg).join('');
  const dogToySVG = (wear) => dogWearList(wear).filter((x) => x.slot === 'toy').map((x) => x.svg).join('');
  const dogFur = (wear) => (dogWearList(wear).find((x) => x.slot === 'fur') || {}).fur || '#fff';

  /* ---- Kunlik vazifalar ---- */
  const DT_KINDS = ['tone', 'dict', 'fill', 'chain', 'speak', 'build', 'order', 'family', 'write'];
  function ensureDaily() {
    const d = dayKey();
    if (ST.daily && ST.daily.d === d) return ST.daily;
    const rnd = seededRng(strSeed(d + (P.active || '')));
    const k = DT_KINDS[Math.floor(rnd() * DT_KINDS.length)];
    const extra = sShuffle(['xp', 'acc', 'read', 'chengyu'].concat(dueIds().length ? ['due', 'due'] : []), rnd);
    const list = [{ id: 'pairs', n: Math.max(10, Math.round(goal() * 0.6)) }, { id: 'drill', k, n: 1 }, { id: extra[0], n: extra[0] === 'xp' ? 60 : 1 }];
    ST.daily = { d, list: list.map((t) => Object.assign({ p: 0, done: false }, t)), bonus: false };
    saveST();
    return ST.daily;
  }
  function dtText(t) {
    return ({ pairs: '🃏 ' + t.n + " ta so'zni to'g'ri top", xp: '⭐ Bugun ' + t.n + ' XP to\'pla', drill: (ACTS[t.k] || {}).ic + ' «' + (ACTS[t.k] || {}).name + '» mashqini bajar', acc: '💎 90%+ aniqlik bilan bitta mashq', due: '📅 Bugungi takrorlashni bajar', read: "📖 Bitta matn o'qi yoki dialog tingla", chengyu: "🀄 Chengyu o'yinini o'yna" })[t.id] || t.id;
  }
  function dtProgress(t) { const td = todayAct(); if (t.id === 'pairs') return Math.min(t.n, td.pairs); if (t.id === 'xp') return Math.min(t.n, td.xp); return Math.min(t.n, t.p); }
  let dtBusy = false;
  function dailyCheck() {
    if (dtBusy || !P.active) return;
    dtBusy = true;
    try {
      const D0 = ensureDaily(); let changed = false;
      D0.list.forEach((t) => { if (!t.done && dtProgress(t) >= t.n) { t.done = true; changed = true; addBones(isWed() ? 10 : 5, 'Vazifa bajarildi: ' + dtText(t).replace(/^\S+\s/, '')); } });
      if (!D0.bonus && D0.list.every((t) => t.done)) { D0.bonus = true; changed = true; addBones(isWed() ? 20 : 10, "Bugungi 3 vazifa bajarildi!"); addActivity({ xp: 30 }); setTimeout(() => toast('🎉 Kunlik vazifalar tugadi: +30 XP', 'ok'), 900); }
      if (changed) saveST();
    } finally { dtBusy = false; }
  }
  function dailyEvent(ev, data) {
    if (!P.active) return;
    const D0 = ensureDaily();
    D0.list.forEach((t) => {
      if (t.done) return;
      if (t.id === 'drill' && ev === 'drill' && data && data.kind === t.k) t.p++;
      else if (t.id === 'acc' && ev === 'acc90') t.p++;
      else if (t.id === 'due' && ev === 'drill' && data && data.kind === 'due') t.p++;
      else if (t.id === 'read' && ev === 'read') t.p++;
      else if (t.id === 'chengyu' && ev === 'drill' && data && data.kind === 'chengyu') t.p++;
    });
    saveST(); dailyCheck();
  }
  function dailyCardHTML() {
    if (!P.active) return '';
    const D0 = ensureDaily(), n = D0.list.filter((t) => t.done).length, dg = dogState(), st = dogStage();
    return '<div class="card-ui daily" id="dailyCard"><div class="daily-dog" data-go-dog="1">' + doggy((needMood(dg) || [dogMoodNow()])[0], Math.round(((window.innerWidth || 400) >= 700 ? 170 : 128) * st.scale)) + '<span class="bones">🦴 ' + (dg.bones || 0) + '</span>' + (() => { const nm = needMood(dg); return nm ? '<span class="dd-need">' + (dg.sick ? '🤒 Kasal' : dg.sleep ? '😴 Uxlayapti' : nm[1].slice(0, 2) + (nm[1].indexOf('och') > 0 ? ' Och!' : nm[1].indexOf('Charch') > 0 ? ' Charchagan' : ' Iflos') ) + '</span>' : ''; })() + '</div><div style="flex:1;min-width:0"><b>🎯 Bugungi vazifalar · ' + n + '/3</b>' +
      '<div class="dt-list">' + D0.list.map((t) => { const p = dtProgress(t); return '<div class="dt' + (t.done ? ' ok' : '') + '"><span>' + (t.done ? '✅' : '⬜') + '</span><span class="tx">' + esc(dtText(t)) + '</span>' + (t.n > 1 ? '<em>' + p + '/' + t.n + '</em>' : '') + '</div>'; }).join('') + '</div>' +
      '<div class="small muted" style="margin-top:4px">Har vazifa — 🦴5, hammasi — yana 🦴10 va +30 XP. Suyaklarga Doggy uchun kiyim olasiz.</div></div></div>';
  }


  // [id, emoji, nomi, narxi 🦴, +mehr, +to'qlik, xitoycha, pinyin]
  const TREATS = [['milk', '🥛', 'Sut 牛奶', 4, 5, 15, '牛奶', 'niúnǎi'], ['bone', '🦴', 'Suyakcha 骨头', 5, 10, 18, '骨头', 'gǔtou'], ['apple', '🍎', 'Olma 苹果', 6, 8, 20, '苹果', 'píngguǒ'],
    ['jiaozi', '🥟', 'Chuchvara 饺子', 12, 25, 32, '饺子', 'jiǎozi'], ['noodle', '🍜', 'Lag\'mon 面条', 14, 25, 36, '面条', 'miàntiáo'], ['bao', '🥮', 'Baozi 包子', 15, 30, 38, '包子', 'bāozi'], ['meat', '🍖', 'Go\'sht 肉', 20, 40, 50, '肉', 'ròu'], ['cake', '🎂', 'Tort 蛋糕', 30, 60, 45, '蛋糕', 'dàngāo']];
  /* 🐶 Ehtiyojlar (My Talking Tom uslubida): to'qlik, tozalik, kuch — vaqt o'tishi bilan kamayadi */
  const NEED_RATE = { food: 4, clean: 2, energy: 5 };   // soatiga kamayish
  function dogNeeds(d) {
    d.need = d.need || {}; const now = Date.now(), out = {};
    ['food', 'clean', 'energy'].forEach((k) => {
      const n = d.need[k] || { v: 80, t: now }; const h = Math.max(0, (now - (n.t || now)) / 3600000);
      let v = n.v; if (k === 'energy' && d.sleep) v += h * 25; else v -= h * NEED_RATE[k];
      out[k] = Math.max(0, Math.min(100, Math.round(v)));
    });
    return out;
  }
  function needSet(d, k, v) { const N = dogNeeds(d); d.need = d.need || {}; ['food', 'clean', 'energy'].forEach((x) => { d.need[x] = { v: N[x], t: Date.now() }; }); d.need[k] = { v: Math.max(0, Math.min(100, Math.round(v))), t: Date.now() }; }
  /* 😷 Kasallik: to'qlik 0 ga tushganidan keyin 2 kun o'tsa (≈3 kun ovqat berilmasa) — shamollaydi */
  function dogSickCheck(d) {
    if (d.sick) return true;
    const n = (d.need || {}).food; if (!n || !n.t) return false;
    const zeroAt = n.t + Math.max(0, n.v) / 4 * 3600000;
    if (Date.now() - zeroAt > 2 * 86400000) { d.sick = Date.now(); saveST(); syncDog(); return true; }
    return false;
  }
  function needMood(d) {
    if (dogSickCheck(d)) return ['sad', '🤒 我生病了 (wǒ shēngbìng le) — kasal bo\'lib qoldim… Doktorga olib boring 🩺'];
    if (d.sleep) return ['sleep', '😴 Zzz… Uxlayapman. Bosing — uyg\'onaman.'];
    const N = dogNeeds(d);
    if (N.food < 25) return ['sad', '🍖 Qornim och… 我饿了 (wǒ è le). Ovqat berasizmi?'];
    if (N.energy < 20) return ['sad', '😴 Charchadim… 我累了 (wǒ lèi le). Uxlatib qo\'ying.'];
    if (N.clean < 25) return ['sad', '🛁 Iflos bo\'lib qoldim… Cho\'miltirasizmi?'];
    return null;
  }
  const EAT_SAY = [['好吃！', 'hǎochī', 'Mazali!'], ['谢谢！', 'xièxie', 'Rahmat!'], ['我很饱。', 'wǒ hěn bǎo', 'Qornim to\'q.'], ['还要！', 'hái yào', 'Yana bering!'], ['真香！', 'zhēn xiāng', 'Juda xushbo\'y!'], ['我爱你！', 'wǒ ài nǐ', 'Sizni yaxshi ko\'raman!'], ['太棒了！', 'tài bàng le', 'Zo\'r!']];
  function dogLove(d) { const days = d.loveAt ? Math.floor((Date.now() - d.loveAt) / 86400000) : 0; return Math.max(0, Math.min(100, (d.love || 0) - days * 15)); }
  /* ---- #dog sahifasi ---- */
  let dogTab = 'hat', dogTry = null;
  const RAR = (x) => (x.set ? ['set', '🧩 To\'plam'] : x.adv ? ['adv', '🗺 Sayohat'] : x.ev ? ['ev', '⏳ Bayram'] : x.notif ? ['notif', '🔔 Bonus'] : x.gift ? ['gift', '🎁 Sovg\'a'] : x.price >= 100 ? ['leg', 'Afsonaviy'] : x.price >= 60 ? ['rare', 'Noyob'] : ['com', 'Oddiy']);
  /* 🧩 To'plamlar: hammasi yig'ilsa — maxsus buyum, 🦴 va yangi hiyla (tryuk) */
  const DOG_SETS = [
    { id: 'china', name: '🏮 Xitoy to\'plami', items: ['lantern', 'panda', 'teapot', 'jade', 'mask', 'fan'], reward: 'set_lion', bones: 60, trick: 'lion' },
    { id: 'scholar', name: '🎓 A\'lochi to\'plami', items: ['glasses', 'book', 'cap', 'tie', 'brush', 'abacus'], reward: 'bg_library', bones: 50, trick: 'read' },
    { id: 'winter', name: '❄️ Qish to\'plami', items: ['beanie', 'scarf', 'boots', 'bg_snow', 'skates'], reward: 'set_sled', bones: 50, trick: 'sleep' },
    { id: 'hero', name: '🦸 Qahramon to\'plami', items: ['cape_hero', 'sun', 'sneakers', 'headband', 'medal'], reward: 'set_heromask', bones: 60, trick: 'kungfu' },
    { id: 'garden', name: '🌸 Bog\' to\'plami', items: ['flower', 'bg_sakura', 'bg_bamboo', 'butterfly', 'bg_westlake'], reward: 'set_peacock', bones: 60, trick: 'fly' },
    { id: 'colors', name: '🎨 Ranglar to\'plami', items: ['fur_cream', 'fur_gray', 'fur_brown', 'fur_blue', 'fur_pink', 'fur_mint', 'fur_lemon'], reward: 'fur_rainbow', bones: 80, trick: 'spinbow' },
    { id: 'kitchen', name: '🍜 Oshxona to\'plami', items: ['chef', 'noodles', 'teapot', 'icecream', 'bone'], reward: 'set_wok', bones: 50, trick: 'eat' },
    { id: 'music', name: '🎵 Musiqa to\'plami', items: ['headphones', 'guitar', 'drum', 'bell'], reward: 'set_mic', bones: 50, trick: 'sing' },
    { id: 'travel', name: '🗺 Sayohatchi to\'plami', items: ['bg_forbidden', 'bg_shanghai', 'bg_guilin', 'terracotta', 'pandacub', 'dimsum'], reward: 'set_globe', bones: 80, trick: 'bow' }
  ];
  /* 🐾 Hiylalar: bosilganda Doggy harakat qiladi va xitoycha so'zni aytadi */
  const DOG_TRICKS = [
    { id: 'jump', ic: '⬆️', zh: '跳', py: 'tiào', uz: 'sakramoq' },
    { id: 'wave', ic: '👋', zh: '你好', py: 'nǐ hǎo', uz: 'salom', mood: 'wave' },
    { id: 'spin', ic: '🔄', zh: '转圈', py: 'zhuàn quān', uz: 'aylanmoq', days: 7 },
    { id: 'dance', ic: '💃', zh: '跳舞', py: 'tiàowǔ', uz: 'raqs tushmoq', days: 30 },
    { id: 'flip', ic: '🤸', zh: '翻跟头', py: 'fān gēntou', uz: 'salto qilmoq', days: 100 },
    { id: 'lion', ic: '🦁', zh: '舞狮', py: 'wǔshī', uz: 'sher raqsi', set: 'china', add: 'set_lion' },
    { id: 'read', ic: '📖', zh: '看书', py: 'kàn shū', uz: 'kitob o\'qimoq', set: 'scholar', add: 'book' },
    { id: 'sleep', ic: '💤', zh: '睡觉', py: 'shuìjiào', uz: 'uxlamoq', set: 'winter', mood: 'sleep' },
    { id: 'kungfu', ic: '🥋', zh: '功夫', py: 'gōngfu', uz: 'kung-fu', set: 'hero', add: 'headband' },
    { id: 'fly', ic: '🦋', zh: '飞', py: 'fēi', uz: 'uchmoq', set: 'garden', add: 'butterfly' },
    { id: 'spinbow', ic: '🌈', zh: '彩虹', py: 'cǎihóng', uz: 'kamalak', set: 'colors', add: 'fur_rainbow' },
    { id: 'eat', ic: '🍜', zh: '吃饭', py: 'chīfàn', uz: 'ovqatlanmoq', set: 'kitchen', add: 'noodles' },
    { id: 'sing', ic: '🎤', zh: '唱歌', py: 'chànggē', uz: 'qo\'shiq aytmoq', set: 'music', add: 'set_mic', mood: 'wow' },
    { id: 'bow', ic: '🙇', zh: '谢谢', py: 'xièxie', uz: 'rahmat (ta\'zim)', set: 'travel' }
  ];
  const trickOpen = (t, d, st) => (t.set ? !!(d.sets || {})[t.set] : !t.days || st.days >= t.days);
  const trickNeed = (t) => (t.set ? (DOG_SETS.find((x) => x.id === t.set) || {}).name + 'ni yig\'ing' : t.days + ' faol kun');
  function setsHTML(d) {
    return '<div class="section-title"><h3>🧩 To\'plamlar</h3><span class="small muted">to\'liq yig\'sangiz — maxsus buyum va yangi hiyla</span></div><div class="sets">' + DOG_SETS.map((S) => {
      const n = S.items.filter((i) => d.items[i]).length, done = n === S.items.length, got = (d.sets || {})[S.id], rw = DOG_ITEMS.find((x) => x.id === S.reward) || {}, tr = DOG_TRICKS.find((x) => x.id === S.trick) || {};
      return '<div class="set-c' + (got ? ' got' : done ? ' ready' : '') + '"><div class="set-h"><b>' + S.name + '</b><span>' + n + '/' + S.items.length + '</span></div>' +
        '<div class="set-its">' + S.items.map((i) => { const it = DOG_ITEMS.find((x) => x.id === i); return it ? '<span class="set-it' + (d.items[i] ? ' on' : '') + '" title="' + esc(it.name) + '">' + doggy('happy', 34, [i]) + '</span>' : ''; }).join('') + '</div>' +
        '<div class="set-rw">' + doggy('cheer', 44, [S.reward]) + '<div class="small"><b>' + esc(rw.name || '') + '</b><br>+ 🦴 ' + S.bones + ' · hiyla ' + (tr.ic || '') + ' ' + esc(tr.zh || '') + '</div>' +
        (got ? '<span class="pill">✅ Olingan</span>' : done ? '<button class="btn sm primary" data-set="' + S.id + '">🎁 Olish</button>' : '<span class="small muted">🔒</span>') + '</div></div>';
    }).join('') + '</div>';
  }
  function tricksHTML(d, st) {
    return '<div class="tricks">' + DOG_TRICKS.map((t) => { const on = trickOpen(t, d, st); return '<button class="trick' + (on ? '' : ' lock') + '" data-trick="' + t.id + '" title="' + esc(on ? t.zh + ' — ' + t.uz : '🔒 ' + trickNeed(t)) + '"><span>' + (on ? t.ic : '🔒') + '</span><b>' + esc(t.zh) + '</b></button>'; }).join('') + '</div>';
  }
  function dogPut(d, id) { const s = slotOf(id); d.wear = d.wear.filter((w) => slotOf(w) !== s); d.wear.push(id); }
  const dgSay = (h) => { const s0 = $('#dgSay'); if (s0) s0.innerHTML = h; };
  function fxAt(e, emo, host) {
    const fx = $('#dgFx'), hb = (host || $('#dgHero')); if (!fx || !hb) return;
    const r = hb.getBoundingClientRect(), i = document.createElement('i'); i.textContent = emo;
    i.style.left = (e.clientX - r.left) + 'px'; i.style.top = (e.clientY - r.top) + 'px'; fx.appendChild(i); setTimeout(() => i.remove(), 1100);
  }
  let dgRec = null;
  function bindDogPlay(v, d, st, SZ) {
    const big = $('#dgBig', v), hero = $('#dgHero', v);
    /* ✋ Erkalash va 🛁 cho'miltirish: barmoq bilan siypalash */
    let moves = 0, down = false, petToday = d.petDay === dayKey() ? (d.petN || 0) : 0;
    big.addEventListener('pointerdown', (e) => { down = true; moves = 0; big.dataset.moved = ''; });
    big.addEventListener('pointermove', (e) => {
      if (!down && e.pointerType !== 'mouse') return;
      if (e.pointerType === 'mouse' && !e.buttons && big.dataset.mode !== 'bath') return;
      moves++; if (moves > 4) big.dataset.moved = '1';
      if (big.dataset.mode === 'bath') {
        if (moves % 2 === 0) fxAt(e, ['🫧', '🫧', '💧'][moves % 3]);
        const pr = $('#dgBathP'); bathN++; if (pr) pr.style.width = Math.min(100, bathN * 2.5) + '%';
        if (bathN >= 40) bathDone();
        return;
      }
      if (d.sleep) return;
      if (moves % 6 === 0) { fxAt(e, ['💗', '❤️', '✨'][moves % 3]); big.classList.add('pet'); }
      if (moves % 30 === 0 && petToday < 10) { petToday++; d.petDay = dayKey(); d.petN = petToday; d.love = Math.min(100, dogLove(d) + 1); d.loveAt = Date.now(); saveST(); dgSay('😊 <span class="dog-word inl"><b class="han">舒服</b> <span>shūfu</span> — <em>rohat!</em></span>'); }
    });
    const up = () => { down = false; big.classList.remove('pet'); };
    big.addEventListener('pointerup', up); big.addEventListener('pointerleave', up); big.addEventListener('pointercancel', up);
    let bathN = 0;
    function bathDone() {
      big.dataset.mode = ''; hero.classList.remove('bathing'); const bb = $('#dgBath'); if (bb) bb.remove();
      needSet(d, 'clean', 100); if (d.bathDay !== dayKey()) { d.bathDay = dayKey(); d.love = Math.min(100, dogLove(d) + 5); d.loveAt = Date.now(); }
      saveST(); scheduleBackup(); speak('干净了', true);
      burst(hero, ['✨', '🫧', '💖']); setTimeout(() => { render(); dgSay('✨ <span class="dog-word inl"><b class="han">干净了！</b> <span>gānjìng le</span> — <em>top-toza!</em></span>'); }, 700);
    }
    /* 🖐 Ovqatni sudrab berish */
    $$('[data-feed]', v).forEach((b) => b.addEventListener('pointerdown', (e) => {
      if (b.disabled) return; const t = TREATS.find((x) => x[0] === b.dataset.feed); if (!t) return;
      const g = document.createElement('div'); g.className = 'drag-food'; g.textContent = t[1]; document.body.appendChild(g);
      let moved = false; const mv = (ev) => { moved = true; g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; const r = big.getBoundingClientRect(); big.classList.toggle('want', ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom); };
      mv(e);
      const end = (ev) => {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', end); g.remove(); big.classList.remove('want');
        const r = big.getBoundingClientRect();
        if (moved && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) b.click();
        b.dataset.dragged = moved ? '1' : '';
      };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', end);
    }));
    /* 🔘 Pastki tugmalar */
    $$('[data-room]', v).forEach((b) => (b.onclick = () => {
      const r = b.dataset.room;
      if (TG_LOCK.includes(r) && !tgOK()) return tgUnlock();
      if (r === 'selfie') return dogSelfie(d);
      dogRoom = r; render();
      if (r === 'bath') setTimeout(() => { const bb = $('[data-dk="bath"]'); if (bb && dogNeeds(d).clean < 95) bb.click(); }, 50);
    }));
    const ck = $('[data-cook]', v); if (ck) ck.onclick = () => (tgOK() ? cookGame(d) : tgUnlock());
    const dc = $('[data-doctor]', v); if (dc) dc.onclick = () => doctorGame(d);
    $$('[data-dk]', v).forEach((b) => (b.onclick = async () => {
      const k = b.dataset.dk;
      if (b.dataset.goto) { dogRoom = b.dataset.goto; return render(); }
      if ((k === 'talk' || k === 'ball') && !tgOK()) return tgUnlock();
      if (d.sick && (k === 'talk' || k === 'ball')) return dgSay('🤒 Kasalman… avval doktorga 🩺');
      if (k === 'sleep') {
        const N2 = dogNeeds(d);
        if (d.sleep) { d.sleep = 0; needSet(d, 'energy', N2.energy); speak('我醒了', true); }
        else { needSet(d, 'energy', N2.energy); d.sleep = Date.now(); speak('晚安', true); }
        saveST(); scheduleBackup(); render(); if (d.sleep) dgSay('🌙 <span class="dog-word inl"><b class="han">晚安</b> <span>wǎn ān</span> — <em>xayrli tun!</em></span> Kuch tiklanmoqda…');
        return;
      }
      if (d.sleep) return dgSay('😴 Avval uyg\'oting (☀️).');
      if (k === 'bath') {
        if (dogNeeds(d).clean >= 95) return dgSay('✨ Men allaqachon top-tozaman!');
        big.dataset.mode = 'bath'; bathN = 0; hero.classList.add('bathing');
        big.insertAdjacentHTML('afterend', '<div class="bath-bar" id="dgBath">🫧 Barmoq bilan Doggy\'ni ishqalang<div class="xpbar-b"><i id="dgBathP" style="width:0"></i></div></div>');
        speak('洗澡', true); dgSay('🛁 <span class="dog-word inl"><b class="han">洗澡</b> <span>xǐzǎo</span> — <em>cho\'milish</em></span>');
        return;
      }
      if (k === 'ball') return ballGame(v, d);
      if (k === 'talk') return talkStart(b, d, SZ);
    }));
  }
  /* 🎾 Koptok: ekranda paydo bo'lgan koptokni tez bosing */
  function ballGame(v, d) {
    const hero = $('#dgHero', v), big = $('#dgBig', v);
    if (dogNeeds(d).energy < 15) { speak('我累了', true); return dgSay('😴 我累了 (wǒ lèi le) — charchadim, avval uxlatib qo\'ying.'); }
    let n = 0, hit = 0; const round = () => {
      if (n >= 5) { needSet(d, 'energy', dogNeeds(d).energy - 8); if (hit) { d.love = Math.min(100, dogLove(d) + hit); d.loveAt = Date.now(); } saveST(); scheduleBackup();
        dgSay('🎾 ' + hit + '/5 tutdik! <span class="dog-word inl"><b class="han">真棒！</b> <span>zhēn bàng</span> — <em>zo\'r!</em></span>'); if (hit >= 3) burst(hero, ['🎾', '⭐']); return; }
      n++; const bl = document.createElement('button'); bl.className = 'dg-ball'; bl.textContent = '🎾'; bl.setAttribute('aria-label', 'Koptok');
      bl.style.left = (10 + Math.random() * 75) + '%'; bl.style.top = (8 + Math.random() * 45) + '%'; hero.appendChild(bl);
      const tmo = setTimeout(() => { bl.remove(); round(); }, 1400);
      bl.onclick = (e) => { e.stopPropagation(); clearTimeout(tmo); bl.remove(); hit++; big.classList.remove('hop'); void big.offsetWidth; big.classList.add('hop'); speak('接住了', true); dgSay('🐾 <span class="dog-word inl"><b class="han">接住了！</b> <span>jiēzhù le</span> — <em>tutdim!</em></span> ' + hit + '/' + n); setTimeout(round, 500); };
    };
    dgSay('🎾 Koptok chiqqanda tez bosing!'); round();
  }
  /* 🎤 Gapir: ovozingizni yozib, Doggy ingichka ovozda takrorlaydi (My Talking Tom kabi) */
  async function talkStart(btn, d, SZ) {
    if (dgRec) { try { dgRec.stop(); } catch (e) {} return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Bu brauzerda ovoz yozib bo\'lmaydi', 'warn');
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast('🎤 Mikrofonga ruxsat berilmadi', 'warn'); }
    const PH = [['你好', 'nǐ hǎo'], ['我爱你', 'wǒ ài nǐ'], ['谢谢', 'xièxie'], ['小狗', 'xiǎogǒu'], ['再见', 'zàijiàn'], ['好吃', 'hǎochī']], ph = PH[Math.floor(Math.random() * PH.length)];
    const chunks = []; const rec = new MediaRecorder(stream); dgRec = rec;
    btn.classList.add('rec'); btn.querySelector('span').textContent = '⏹';
    dgSay('🎤 Gapiring! Masalan: <span class="dog-word inl"><b class="han">' + ph[0] + '</b> <span>' + ph[1] + '</span></span> — tugatgach yana bosing');
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const auto = setTimeout(() => { try { rec.stop(); } catch (e) {} }, 6000);
    rec.onstop = () => {
      clearTimeout(auto); dgRec = null; stream.getTracks().forEach((t) => t.stop());
      btn.classList.remove('rec'); btn.querySelector('span').textContent = '🎤';
      if (!chunks.length) return;
      const a = new Audio(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })));
      a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = 1.5;
      const big = $('#dgBig'); if (big) { big.innerHTML = doggy('wow', SZ, d.wear); big.classList.add('talk'); }
      a.onended = () => { if (big) { big.classList.remove('talk'); big.innerHTML = doggy(dogMoodNow(), SZ, d.wear); } };
      a.play().catch(() => {});
    };
    rec.start();
  }
  /* 🏠 Xonalar (Talking Tom kabi): Xona · Oshxona · Hammom · Yotoqxona (+ Doktor, kasal bo'lsa) */
  let dogRoom = 'home';
  const ROOM_DECO = { home: '<span style="left:6%;top:8%">🪴</span><span style="right:7%;top:10%">🖼</span><span style="left:8%;bottom:8%">🧸</span>', kitchen: '<span style="left:6%;top:8%">🍳</span><span style="right:7%;top:8%">🥢</span><span style="right:8%;bottom:10%">🍚</span>', bath: '<span style="left:6%;top:10%">🚿</span><span style="right:8%;top:12%">🧴</span><span style="left:9%;bottom:10%">🦆</span>', bed: '<span style="left:6%;top:8%">🌙</span><span style="right:8%;top:10%">⭐</span><span style="right:8%;bottom:10%">🛏</span>', doctor: '<span style="left:6%;top:8%">🩺</span><span style="right:8%;top:10%">💊</span><span style="left:8%;bottom:10%">🌡</span>' };
  const TG_LOCK = ['kitchen', 'selfie'];   // Telegram ulanmagan bo'lsa yopiq (talk, ball, cook, sirli quti ham)
  function roomHTML(d) {
    if (dogRoom === 'kitchen') return '<div class="room-panel"><button class="btn primary" data-cook="1">🍳 Ovqat pishirish (bepul, kuniga 3 marta' + (tgOK() ? '' : ' · 🔒') + ')</button>' +
      '<div class="treats" id="dgFood"><p class="small muted" style="grid-column:1/-1;margin:0">Yoki tayyor ovqat: Doggy\'ga sudrab olib boring yoki bosing</p>' + TREATS.map((t) => '<button class="treat" data-feed="' + t[0] + '"' + ((d.bones || 0) < t[3] ? ' disabled' : '') + '><span>' + t[1] + '</span><b>' + esc(t[2]) + '</b><em>🦴 ' + t[3] + '</em></button>').join('') + '</div></div>';
    if (dogRoom === 'bath') return '<div class="room-panel"><button class="dk wide" data-dk="bath"><span>🛁</span>Cho\'miltirish</button></div>';
    if (dogRoom === 'bed') return '<div class="room-panel"><button class="dk wide" data-dk="sleep"><span>' + (d.sleep ? '☀️' : '💡') + '</span>' + (d.sleep ? 'Uyg\'otish' : 'Chiroqni o\'chirish — uxlatish') + '</button></div>';
    if (dogRoom === 'doctor') return '<div class="room-panel"><p class="small" style="margin:0">🩺 Doktor: Doggy\'ni davolash uchun <b>5 ta so\'zni</b> to\'g\'ri toping — har biri bitta dori 💊</p><button class="btn primary" data-doctor="1">💊 Davolashni boshlash</button></div>';
    return '<div class="room-panel"><div class="dock2"><button class="dk" data-dk="talk"><span>🎤</span>Gapir' + (tgOK() ? '' : ' 🔒') + '</button><button class="dk" data-dk="ball"><span>🎾</span>O\'yna' + (tgOK() ? '' : ' 🔒') + '</button><button class="dk" data-dk="food" data-goto="kitchen"><span>🍽</span>Ovqat</button></div></div>';
  }
  /* 🔒 Telegram bot ulanmagan bo'lsa ko'p funksiyalar yopiq (status kuniga bir marta tekshiriladi) */
  const TGL_KEY = () => 'hskm_tgl_' + sidOf(me() || {});
  function tgOK() { const p = me(); if (!p || !p.group) return true; const c = LS.get(TGL_KEY(), null); return !!(c && c.l); }
  async function tgRefresh() {
    const p = me(); if (!p || !p.group || navigator.onLine === false) return;
    const c = LS.get(TGL_KEY(), null); if (c && c.d === dayKey()) return;
    try { const r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); if (r) { const was = tgOK(); LS.set(TGL_KEY(), { l: !!r.linked, d: dayKey() }); if (was !== !!r.linked && location.hash.indexOf('dog') >= 0) render(); } } catch (e) {}
  }
  async function tgUnlock() {
    const p = me(); if (!p) return;
    let r; try { r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); } catch (e) { return toast('Internet yo\'q', 'warn'); }
    if (r && r.linked) { LS.set(TGL_KEY(), { l: true, d: dayKey() }); render(); return; }
    if (!r || !r.bot) return toast('Bot hozir mavjud emas', 'warn');
    const m = modal('<div class="tg-modal"><img src="icons/kanal-logo.webp" alt="" class="tg-modal-img"><h2>🔒 Telegram botga ulaning</h2><p class="small">Doggy bilan <b>ovqat pishirish, gapirish, koptok o\'yini, selfi</b> va <b>sirli quti</b> faqat Telegram botga ulangan o\'quvchilar uchun ochiq. Bir bosish — Telegram ochiladi, «Start» ni bosasiz.</p><div class="actions"><button class="btn" data-a="no">Keyinroq</button><button class="btn primary" data-a="ok">📲 Ulash</button></div></div>');
    m.el.querySelector('[data-a="no"]').onclick = () => m.close();
    m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); window.open(tgLink(r), '_blank', 'noopener'); toast('Telegram\'da «Start» ni bosing 👆', 'ok'); tgWatch(p, () => { LS.set(TGL_KEY(), { l: true, d: dayKey() }); render(); }); };
  }
  /* 🍳 Pishirish: retseptdagi ingrediyentlarni xitoycha nomidan toping */
  const ING = { flour: ['🌾', '面粉', 'miànfěn', 'un'], meat: ['🥩', '肉', 'ròu', 'go\'sht'], cabbage: ['🥬', '白菜', 'báicài', 'karam'], water: ['💧', '水', 'shuǐ', 'suv'], onion: ['🧅', '葱', 'cōng', 'piyoz'], egg: ['🥚', '鸡蛋', 'jīdàn', 'tuxum'], milk: ['🥛', '牛奶', 'niúnǎi', 'sut'], sugar: ['🍬', '糖', 'táng', 'shakar'], rice: ['🍚', '米', 'mǐ', 'guruch'], tomato: ['🍅', '西红柿', 'xīhóngshì', 'pomidor'], salt: ['🧂', '盐', 'yán', 'tuz'], fish: ['🐟', '鱼', 'yú', 'baliq'] };
  const RECIPES = [['🥟', '饺子', 'jiǎozi', 'chuchvara', ['flour', 'meat', 'cabbage', 'water']], ['🥮', '包子', 'bāozi', 'baozi', ['flour', 'meat', 'onion']], ['🍜', '面条', 'miàntiáo', 'lag\'mon', ['flour', 'egg', 'water']], ['🎂', '蛋糕', 'dàngāo', 'tort', ['flour', 'egg', 'milk', 'sugar']], ['🍳', '西红柿炒鸡蛋', 'xīhóngshì chǎo jīdàn', 'pomidorli tuxum', ['tomato', 'egg', 'salt']], ['🍚', '米饭', 'mǐfàn', 'guruch', ['rice', 'water']]];
  function cookGame(d) {
    const day = dayKey(); if (d.cookDay !== day) { d.cookDay = day; d.cookN = 0; }
    if (d.cookN >= 3) return toast('🍳 Bugun 3 marta pishirdingiz — ertaga yana!', 'warn');
    if (dogNeeds(d).food >= 95) { speak('我很饱', true); return dgSay('🙅 我很饱 — qornim to\'q! Keyinroq pishiramiz.'); }
    const rc = RECIPES[Math.floor(Math.random() * RECIPES.length)], need = rc[4].slice();
    const extra = Object.keys(ING).filter((k) => !need.includes(k)).sort(() => Math.random() - .5).slice(0, 8 - need.length);
    const tiles = need.concat(extra).sort(() => Math.random() - .5);
    let got = [], miss = 0;
    const m = modal('<div class="cook"><h2>' + rc[0] + ' <span class="han">' + rc[1] + '</span> <small>' + rc[2] + '</small></h2><p class="small muted">' + rc[3] + ' uchun kerakli <b>' + need.length + ' ta</b> ingrediyentni toping. Faqat xitoycha yozilgan!</p>' +
      '<div class="pot" id="ckPot">🍲</div><div class="ck-tiles">' + tiles.map((k) => '<button class="ck" data-ing="' + k + '"><b class="han">' + ING[k][1] + '</b><span>' + ING[k][2] + '</span></button>').join('') + '</div><div class="actions"><button class="btn" data-a="x">Yopish</button></div></div>');
    m.el.querySelector('[data-a="x"]').onclick = () => m.close();
    m.el.querySelectorAll('[data-ing]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.ing; if (b.disabled) return; const I = ING[k]; speak(I[1], true);
      if (need.includes(k) && !got.includes(k)) {
        got.push(k); b.disabled = true; b.classList.add('ok'); b.innerHTML = '<span style="font-size:26px">' + I[0] + '</span><b class="han">' + I[1] + '</b><span>' + I[3] + '</span>';
        const pot = m.el.querySelector('#ckPot'); pot.textContent = '🍲 ' + got.map((x) => ING[x][0]).join(''); pot.classList.remove('stir'); void pot.offsetWidth; pot.classList.add('stir');
        if (got.length === need.length) {
          setTimeout(() => {
            d.cookN = (d.cookN || 0) + 1; needSet(d, 'food', dogNeeds(d).food + 60); d.love = Math.min(100, dogLove(d) + (miss ? 15 : 25)); d.loveAt = Date.now();
            if (!miss) addBones(5, 'xatosiz pishirdingiz!'); saveST(); scheduleBackup(); speak(rc[1] + '，好吃', true);
            m.el.querySelector('.cook').innerHTML = '<h2>' + rc[0] + ' Tayyor!</h2><div class="pot done">' + rc[0] + '</div><p><b class="han">' + rc[1] + '</b> ' + rc[2] + ' — ' + rc[3] + '</p><p class="small">' + rc[4].map((x) => ING[x][0] + ' <b class="han">' + ING[x][1] + '</b> ' + ING[x][2] + ' — ' + ING[x][3]).join('<br>') + '</p><div class="actions"><button class="btn primary" data-a="ok">🐶 Doggy\'ga berish</button></div>';
            burst(m.el, [rc[0], '❤️', '⭐']);
            m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); render(); const bg = $('#dgBig'); if (bg) bg.classList.add('eat'); dgSay(rc[0] + ' <span class="dog-word inl"><b class="han">好吃！</b> <span>hǎochī</span> — <em>mazali!</em></span>'); };
          }, 500);
        }
      } else { miss++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 500); toast(I[0] + ' ' + I[1] + ' — ' + I[3] + ': bu retseptda yo\'q', 'warn'); }
    }));
  }
  /* 🩺 Doktor: 5 ta so'z — har to'g'ri javob bitta dori */
  function doctorGame(d) {
    const pool = (Object.keys(ST.learned || {}).length >= 8 ? Object.keys(ST.learned).map((id) => byId.get(+id)) : levelWords((me() || {}).target || 1)).filter((w) => w && w.type !== 'g' && MN(w));
    if (pool.length < 4) { d.sick = 0; needSet(d, 'food', 50); saveST(); render(); return; }
    let ok = 0, q;
    const m = modal('<div class="doc"><h2>🩺 Doktor</h2><div class="pills" id="dcP"></div><div id="dcQ"></div></div>');
    const draw = () => {
      m.el.querySelector('#dcP').innerHTML = Array.from({ length: 5 }, (_, i) => '<span class="' + (i < ok ? 'on' : '') + '">💊</span>').join('');
      const w = pool[Math.floor(Math.random() * pool.length)], opts = [w].concat(pool.filter((x) => x !== w && MN(x) !== MN(w)).sort(() => Math.random() - .5).slice(0, 3)).sort(() => Math.random() - .5); q = w;
      m.el.querySelector('#dcQ').innerHTML = '<div class="doc-w han">' + esc(w.hanzi) + '</div><div class="small muted">' + esc(w.pinyin || '') + '</div><div class="doc-o">' + opts.map((o, i) => '<button class="btn" data-o="' + i + '">' + esc(MN(o)) + '</button>').join('') + '</div>';
      speak(w, true);
      m.el.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
        const o = opts[+b.dataset.o];
        if (o === q) { ok++; b.classList.add('primary'); if (ok >= 5) return cured(); setTimeout(draw, 400); }
        else { b.classList.add('bad'); toast('Yo\'q: ' + q.hanzi + ' — ' + MN(q), 'warn'); setTimeout(draw, 900); }
      }));
    };
    const cured = () => { d.sick = 0; needSet(d, 'food', 50); needSet(d, 'energy', 60); saveST(); scheduleBackup(); syncDog(); speak('我好了', true); m.el.querySelector('.doc').innerHTML = '<h2>💖 Tuzaldi!</h2><div class="pot done">🐶</div><p><b class="han">我好了！</b> wǒ hǎo le — sog\'aydim! Endi har kuni ovqat bering 🥟</p><div class="actions"><button class="btn primary" data-a="ok">Zo\'r!</button></div>'; burst(m.el, ['💖', '💊', '🎉']); m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); dogRoom = 'home'; render(); }; };
    draw();
  }
  /* 📸 Selfi: old kamera + Doggy → o'quvchining o'z Telegramiga yuboriladi */
  async function dogSelfie(d) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast('Kamera mavjud emas', 'warn');
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1080 } }, audio: false }); } catch (e) { return toast('📷 Kameraga ruxsat berilmadi', 'warn'); }
    const m = modal('<div class="selfie"><h2>📸 Doggy bilan selfi</h2><div class="sf-box"><video id="sfV" autoplay playsinline muted></video><div class="sf-dog" id="sfD">' + doggy('cheer', 150, d.wear.filter((w) => slotOf(w) !== 'bg')) + '</div><canvas id="sfC" hidden></canvas></div>' +
      '<div class="actions" id="sfA"><button class="btn" data-a="x">Yopish</button><button class="btn primary" data-a="shot">📸 Rasmga olish</button></div></div>');
    const vid = m.el.querySelector('#sfV'); vid.srcObject = stream;
    const stop = () => stream.getTracks().forEach((t) => t.stop());
    const close = () => { stop(); m.close(); };
    const A = m.el.querySelector('#sfA');
    A.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'x') return close();
      if (a === 'shot') {
        const cv = m.el.querySelector('#sfC'), W = 1080, H = 1350, X = cv.getContext('2d'); cv.width = W; cv.height = H;
        const vw = vid.videoWidth || 720, vh = vid.videoHeight || 960, k = Math.max(W / vw, H / vh);
        X.save(); X.translate(W, 0); X.scale(-1, 1); X.drawImage(vid, (W - vw * k) / 2, (H - vh * k) / 2, vw * k, vh * k); X.restore();
        const svg = new Blob(['<svg xmlns="http://www.w3.org/2000/svg" ' + doggy('cheer', 460, d.wear.filter((w) => slotOf(w) !== 'bg')).replace(/^<svg/, '').replace(/^\s*/, '')], { type: 'image/svg+xml' });
        const img = new Image(); img.src = URL.createObjectURL(svg); await new Promise((r) => { img.onload = r; img.onerror = r; });
        try { X.drawImage(img, W - 500, H - 520, 460, 460); } catch (err) {}
        X.fillStyle = 'rgba(198,40,40,.92)'; X.fillRect(0, H - 92, W, 92); X.fillStyle = '#fff'; X.font = '700 40px system-ui,sans-serif'; X.fillText('🐶 Men va ' + (d.name || 'Xiaogou') + ' · HSK Xotira', 36, H - 32);
        stop(); vid.hidden = true; m.el.querySelector('#sfD').hidden = true; cv.hidden = false; cv.style.width = '100%';
        A.innerHTML = '<button class="btn" data-a="x">Yopish</button><button class="btn" data-a="dl">⬇ Saqlash</button><button class="btn primary" data-a="tg">📲 Telegramimga</button>';
        return;
      }
      const cv = m.el.querySelector('#sfC');
      if (a === 'dl') { const l = document.createElement('a'); l.href = cv.toDataURL('image/jpeg', .9); l.download = 'doggy-selfi.jpg'; l.click(); return; }
      if (a === 'tg') {
        b.disabled = true; b.textContent = '⏳';
        try { const r = await sbRpc('dog_selfie_send', { p_sid: sidOf(me()), p_img: cv.toDataURL('image/jpeg', .85).split(',')[1] });
          if (r && r.ok) { toast('📲 Telegramingizga yuborildi!', 'ok'); close(); } else { toast(r && r.err === 'limit' ? 'Bugun 5 ta selfi yuborildi — ertaga!' : 'Telegram bot ulanmagan', 'warn'); b.disabled = false; b.textContent = '📲 Telegramimga'; } }
        catch (err) { toast(err.message, 'err'); b.disabled = false; b.textContent = '📲 Telegramimga'; }
      }
    });
  }
  const dogSize = (st) => Math.round(Math.min(360, Math.max(230, (window.innerWidth || 400) - 70)) * st.scale);
  function vDog(v) {
    if (!P.active) { go('home'); return; }
    const d = dogState(), st = dogStage(), nm0 = needMood(d), mood = nm0 ? nm0[0] : dogMoodNow(), N = dogNeeds(d), SZ = dogSize(st);
    d.wear = d.wear.filter((w) => slotOf(w));
    const pct = st.next ? Math.round(((st.days - DOG_STAGES[st.i][0]) / (st.next - DOG_STAGES[st.i][0])) * 100) : 100;
    let wearNow = d.wear.slice();
    const tr = dogTry && DOG_ITEMS.find((x) => x.id === dogTry);
    if (tr) { wearNow = wearNow.filter((w) => slotOf(w) !== tr.slot); wearNow.push(tr.id); }
    const own = DOG_ITEMS.filter((x) => d.items[x.id]).length;
    const evNow = (activeEvent() || {}).id, list = DOG_ITEMS.filter((x) => x.cat === dogTab && (!(x.adv || x.set) || d.items[x.id]) && (!x.ev || d.items[x.id] || x.ev === evNow));
    const love = dogLove(d);
    v.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>🐶 ' + esc(d.name || 'Doggy') + ' <button class="icon-btn ghost" id="dgName" title="Ism qo\'yish" style="vertical-align:middle">' + IC.edit + '</button></h2><span class="pill">🦴 ' + (d.bones || 0) + ' suyak</span></div>' +
      '<div class="card-ui dog-hero room-' + dogRoom + (d.sleep ? ' night' : '') + (d.sick ? ' is-sick' : '') + '" id="dgHero"><div class="room-deco">' + ROOM_DECO[dogRoom] + '</div><div class="dog-big" id="dgBig" title="Bosing — so\'z o\'rgatadi · barmoq bilan siypalang — erkalaydi">' + doggy(tr ? 'wow' : mood, SZ, wearNow) + '</div><div class="dg-fx" id="dgFx"></div>' +
      (tr ? '<div class="dog-say2">👀 Kiyib ko\'ryapmiz: <b>' + esc(tr.name) + '</b>' + (d.items[tr.id] ? '' : tr.gift ? ' — faqat ustoz sovg\'asi' : ' — 🦴 ' + tr.price) + ' <button class="btn sm ghost" id="dgTryX">✕</button></div>' : '<div class="dog-say2" id="dgSay">' + esc(nm0 ? nm0[1] : DOG_MOOD_TXT[mood]) + '<div class="small muted" style="margin-top:4px">👆 Meni bosing — yangi so\'z o\'rgataman</div></div>') +
      '<div class="needs">' + [['food', '🍖', 'To\'qlik', N.food], ['clean', '🛁', 'Tozalik', N.clean], ['energy', '⚡', 'Kuch', N.energy], ['love', '❤️', 'Mehr', love]].map((x) => '<div class="need n-' + x[0] + (x[3] < 25 ? ' low' : '') + '"><div class="nr" style="--p:' + x[3] + '"><span>' + x[1] + '</span></div><b>' + x[2] + '</b><em>' + x[3] + '%</em></div>').join('') + '</div>' +
      '<div class="dock rooms">' + [['home', '🛋', 'Xona'], ['kitchen', '🍳', 'Oshxona'], ['bath', '🛁', 'Hammom'], ['bed', '🛏', 'Yotoqxona']].concat(d.sick ? [['doctor', '🩺', 'Doktor']] : [['selfie', '📸', 'Selfi']]).map((r) => '<button class="dk' + (dogRoom === r[0] ? ' on' : '') + (r[0] === 'doctor' ? ' sick' : '') + '" data-room="' + r[0] + '"><span>' + r[1] + '</span>' + r[2] + (TG_LOCK.includes(r[0]) && !tgOK() ? ' 🔒' : '') + '</button>').join('') + '</div>' +
      roomHTML(d) +
      tricksHTML(d, st) +
      '<div style="width:100%;max-width:420px"><div class="xpbar-t"><span><b>' + st.name + '</b> · ' + st.days + ' faol kun</span><span>' + (st.next ? st.nextName + ': ' + st.next + ' kun' : 'Eng yuqori bosqich!') + '</span></div><div class="xpbar-b"><i style="width:' + pct + '%"></i></div></div>' +
      '<p class="small muted" style="margin:8px 0 0;text-align:center">Har kuni mashq qilsangiz Doggy o\'sadi. Kelmasangiz — sog\'inadi.</p></div>' +
      dailyCardHTML() +
      '<div class="section-title"><h3>🛍 Doggy do\'koni</h3><span class="small muted">kolleksiya ' + own + '/' + DOG_ITEMS.length + '</span></div>' +
      '<div class="card-ui mystery"><div class="mb-ic">🎁</div><div style="flex:1"><b>Sirli quti</b><div class="small muted">Ichida do\'kondagi sizda yo\'q tasodifiy buyum — ba\'zan noyob yoki afsonaviy!</div></div><button class="btn primary" id="dgBox"' + ((d.bones || 0) < 35 ? ' disabled' : '') + '>🦴 35</button></div>' +
      notifCardHTML() + freezeCardHTML() +
      '<div class="dog-links"><div class="card-ui dl" id="dgHouse"><div class="dl-room">' + roomSVG(houseState(d).on, d.wear) + '</div><b>🏠 Doggy\'ning uyi</b><span class="small muted">bezang va xitoycha so\'zlarni o\'rganing</span></div><div class="card-ui dl" id="dgFriends"><div class="dl-ic">🐶🐕🐩</div><b>👥 Guruhdoshlar</b><span class="small muted">ularning Doggy\'lari · ❤️ bosing</span></div></div>' +
      '<div class="dog-tabs">' + DOG_CATS.map(([k, n]) => '<button data-tab="' + k + '" class="' + (k === dogTab ? 'active' : '') + '">' + n + '</button>').join('') + '</div>' +
      '<div class="shop">' + list.map((x) => {
        const has = !!d.items[x.id], on = d.wear.indexOf(x.id) >= 0, r = RAR(x);
        const btn = has ? '<button class="btn sm ' + (on ? 'primary' : '') + '" data-wear="' + x.id + '">' + (on ? 'Kiyilgan ✓' : 'Kiyish') + '</button>' : x.notif ? '<button class="btn sm primary" data-notif="1">🔔 Yoqish</button>' : x.gift ? '<span class="small muted">🔒 ustozdan</span>' : '<button class="btn sm" data-buy="' + x.id + '"' + ((d.bones || 0) < x.price ? ' disabled' : '') + '>🦴 ' + x.price + '</button>';
        return '<div class="shop-it r-' + r[0] + (on ? ' on' : '') + (dogTry === x.id ? ' try' : '') + (x.gift && !has ? ' locked' : '') + '" data-try="' + x.id + '"><span class="rar">' + r[1] + '</span>' + doggy('happy', 74, [x.id]) + '<b>' + esc(x.name) + '</b>' + btn + '</div>';
      }).join('') + '</div>' +
      setsHTML(d) +
      '<p class="small muted" style="margin-top:8px">Buyumni bosing — Doggy\'da kiyib ko\'rasiz. 🎁 belgilisini faqat ustozingiz sovg\'a qila oladi.</p>' + badgesHTML() + '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="dgGifts">🎁 Mening sovg\'alarim</button></div>';
    const x0 = $('#dgTryX', v); if (x0) x0.onclick = () => { dogTry = null; render(); };
    $('#dgName', v).onclick = () => {
      const m = modal('<h2>🐶 Kuchukchangizga ism qo\'ying</h2><input class="input" id="dnIn" maxlength="16" value="' + esc(d.name || '') + '" placeholder="Masalan: Xiaogou, Bobik, 旺财" autofocus><div class="chips" style="margin-top:8px">' + ['小狗 Xiaogou', '旺财 Wangcai', '豆豆 Doudou', 'Bobik', 'Laylo'].map((n) => '<button class="chip">' + esc(n) + '</button>').join('') + '</div><div class="actions"><button class="btn" data-a="c">Bekor</button><button class="btn primary" data-a="ok">Saqlash</button></div>');
      $$('.chip', m.el).forEach((c) => (c.onclick = () => { $('#dnIn', m.el).value = c.textContent; }));
      m.el.querySelector('[data-a="c"]').onclick = () => m.close();
      m.el.querySelector('[data-a="ok"]').onclick = () => { d.name = $('#dnIn', m.el).value.trim().slice(0, 16) || ''; saveST(); scheduleBackup(); m.close(); render(); };
    };
    const big = $('#dgBig', v);
    bindDogPlay(v, d, st, SZ); tgRefresh();
    big.onclick = () => {
      if (big.dataset.moved === '1') { big.dataset.moved = ''; return; }
      if (d.sleep) { const N2 = dogNeeds(d); d.sleep = 0; needSet(d, 'energy', N2.energy); saveST(); scheduleBackup(); render(); speak('我醒了', true); dgSay('☀️ 我醒了！(wǒ xǐng le) — Uyg\'ondim!'); return; }
      if (big.dataset.mode) return;
      const pool = Object.keys(ST.learned || {}).map((id) => byId.get(+id)).filter((w) => w && w.type !== 'g');
      const lv = (me() || {}).target || 1, src = pool.length >= 5 ? pool : levelWords(lv).filter((w) => w.type !== 'g');
      const w = src[Math.floor(Math.random() * src.length)]; if (!w) return;
      const say = $('#dgSay', v); if (say) say.innerHTML = '🐾 Bu so\'zni bilasizmi?<div class="dog-word"><b class="han">' + esc(w.hanzi) + '</b><span>' + esc(w.pinyin || '') + '</span><em>' + esc(MN(w) || '') + '</em></div>';
      big.classList.remove('hop'); void big.offsetWidth; big.classList.add('hop'); speak(w, true);
    };
    $$('[data-feed]', v).forEach((b) => (b.onclick = () => {
      const t = TREATS.find((x) => x[0] === b.dataset.feed); if (!t || (d.bones || 0) < t[3]) return;
      if (d.sleep) return dgSay('😴 Uxlayapti… avval uyg\'oting.');
      if (dogNeeds(d).food >= 95) { speak('我很饱', true); return dgSay('🙅 我很饱 (wǒ hěn bǎo) — qornim to\'q! Keyinroq.'); }
      d.bones -= t[3]; const before = dogLove(d); d.love = Math.min(100, before + t[4]); d.loveAt = Date.now(); needSet(d, 'food', dogNeeds(d).food + t[5]);
      let bonus = false; if (d.love >= 100 && d.loveDay !== dayKey()) { d.loveDay = dayKey(); bonus = true; }
      saveST(); scheduleBackup();
      const ph = EAT_SAY[Math.floor(Math.random() * EAT_SAY.length)];
      render();
      const say = $('#dgSay'), bg = $('#dgBig');
      if (say) say.innerHTML = t[1] + ' <span class="dog-word inl"><b class="han">' + t[6] + '</b> <span>' + t[7] + '</span></span> · <span class="dog-word inl"><b class="han">' + ph[0] + '</b> <span>' + ph[1] + '</span> — <em>' + esc(ph[2]) + '</em></span>';
      if (bg) { bg.classList.add('eat'); burst(bg.parentNode, ['❤️', '💖', t[1]]); }
      const fd = $('#dgFood'); if (fd) fd.hidden = false;
      speak(t[6], true); setTimeout(() => speak(ph[0].replace(/[！。]/g, ''), true), 900);
      if (bonus) { addActivity({ xp: 20 }); setTimeout(() => toast('💖 ' + (d.name || 'Doggy') + ' juda baxtli! +20 XP', 'ok'), 600); }
    }));
    $$('[data-tab]', v).forEach((b) => (b.onclick = () => { dogTab = b.dataset.tab; dogTry = null; render(); }));
    $$('[data-notif]', v).forEach((b) => (b.onclick = enableNotif));
    $('#dgGifts', v).onclick = () => go('gifts');
    $('#dgHouse', v).onclick = () => go('house'); $('#dgFriends', v).onclick = () => go('friends'); bindFreeze(v); syncDog();
    $$('[data-try]', v).forEach((c) => (c.onclick = (e) => { if (e.target.closest('button')) return; dogTry = dogTry === c.dataset.try ? null : c.dataset.try; render(); }));
    $$('[data-buy]', v).forEach((b) => (b.onclick = () => { const it = DOG_ITEMS.find((x) => x.id === b.dataset.buy); if (!it || it.gift || (d.bones || 0) < it.price) return; d.bones -= it.price; d.items[it.id] = 1; dogPut(d, it.id); dogTry = null; saveST(); scheduleBackup(); toast('🎁 ' + it.name + ' Doggy\'ga kiyildi!', 'ok'); render(); }));
    $$('[data-wear]', v).forEach((b) => (b.onclick = () => { const id = b.dataset.wear, i = d.wear.indexOf(id); if (i >= 0) d.wear.splice(i, 1); else dogPut(d, id); dogTry = null; saveST(); render(); }));
    let tkT = 0;
    $$('[data-trick]', v).forEach((b) => (b.onclick = () => {
      const t = DOG_TRICKS.find((x) => x.id === b.dataset.trick); if (!t) return;
      if (!trickOpen(t, d, st)) return toast('🔒 ' + t.zh + ' (' + t.uz + ') — ' + trickNeed(t), 'warn');
      const bg = $('#dgBig', v), say = $('#dgSay', v), sz = SZ;
      let w = d.wear.slice(); if (t.add) { const it = DOG_ITEMS.find((x) => x.id === t.add); if (it) { w = w.filter((x) => slotOf(x) !== it.cat); w.push(t.add); } }
      clearTimeout(tkT); bg.className = 'dog-big'; bg.innerHTML = doggy(t.mood || 'cheer', sz, w); void bg.offsetWidth; bg.classList.add('tk-' + t.id);
      if (say) say.innerHTML = t.ic + ' <span class="dog-word inl"><b class="han">' + esc(t.zh) + '</b> <span>' + esc(t.py) + '</span> — <em>' + esc(t.uz) + '</em></span>';
      speak(t.zh, true);
      tkT = setTimeout(() => { bg.className = 'dog-big'; bg.innerHTML = doggy(dogMoodNow(), sz, d.wear); }, 2600);
    }));
    $$('[data-set]', v).forEach((b) => (b.onclick = () => {
      const S = DOG_SETS.find((x) => x.id === b.dataset.set); if (!S || (d.sets || {})[S.id] || !S.items.every((i) => d.items[i])) return;
      d.sets = d.sets || {}; d.sets[S.id] = Date.now(); d.items[S.reward] = 1; dogPut(d, S.reward); d.bones = (d.bones || 0) + S.bones;
      saveST(); scheduleBackup();
      const rw = DOG_ITEMS.find((x) => x.id === S.reward) || {}, tr = DOG_TRICKS.find((x) => x.id === S.trick) || {};
      const m = modal('<div class="gift-modal"><div class="gift-box open">🧩</div><h2>' + S.name + ' to\'liq!</h2><div class="gift-got">' + doggy('cheer', 130, d.wear) + '<div><b>' + esc(rw.name || '') + '</b> + 🦴 ' + S.bones + '</div><div class="small" style="margin-top:6px">Yangi hiyla ochildi: ' + (tr.ic || '') + ' <b class="han">' + esc(tr.zh || '') + '</b> ' + esc(tr.py || '') + ' — ' + esc(tr.uz || '') + '</div></div><div class="actions" style="justify-content:center"><button class="btn primary" data-a="ok">Zo\'r!</button></div></div>');
      burst(m.el, ['🧩', '🌟', '🎉']);
      m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); render(); };
    }));
    $('#dgBox', v).onclick = () => {
      if (!tgOK()) return tgUnlock();
      if ((d.bones || 0) < 35) return;
      const pool = DOG_ITEMS.filter((x) => !x.gift && !x.notif && !x.ev && !x.adv && !x.set && !d.items[x.id]);
      if (!pool.length) return toast("Do'kondagi hamma buyum sizda bor! 🏆", 'ok');
      d.bones -= 35;
      const w = pool.map((x) => (x.price >= 100 ? 1 : x.price >= 60 ? 2.5 : 5)), tot = w.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot, it = pool[0]; for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) { it = pool[i]; break; } }
      d.items[it.id] = 1; dogPut(d, it.id); saveST(); scheduleBackup();
      const rr = RAR(it);
      const m = modal('<div class="gift-modal"><div class="gift-box open">📦</div><h2>' + (rr[0] === 'leg' ? '🌟 AFSONAVIY!' : rr[0] === 'rare' ? '✨ Noyob buyum!' : 'Yangi buyum!') + '</h2><div class="gift-got">' + doggy('cheer', 130, d.wear) + '<div><b>' + esc(it.name) + '</b> <span class="small muted">(' + it.price + ' 🦴 lik)</span></div></div><div class="actions" style="justify-content:center"><button class="btn primary" data-a="ok">Zo\'r!</button></div></div>');
      burst(m.el, rr[0] === 'leg' ? ['🌟', '✨', '👑'] : ['✨', '🎉', '🦴']);
      m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); render(); };
    };
  }

  /* ---- 🤝 Do'stga chaqiruv (server kerak emas: hammasi havolada) ---- */
  const b64e = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = (s) => { try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } };
  function chItems(cfg) {
    const pool = selectPool({ level: cfg.level, lessons: cfg.lessons || [], types: { w: true, n: false, g: false }, mode: 'meaning' }).filter((w) => MN(w)).sort((a, b) => a.id - b.id);
    const rnd = seededRng(cfg.seed), pick = sShuffle(pool, rnd).slice(0, 10);
    return pick.map((w) => { const others = sShuffle(pool.filter((x) => x.id !== w.id && (MN(x)) !== (MN(w))), rnd).slice(0, 3); return { w, opts: sShuffle([w].concat(others), rnd) }; });
  }
  function chStart(c) { startDrill('ch', { level: c.l, lessons: c.ls || [], types: { w: true, n: false, g: false }, mode: 'meaning', seed: c.s, label: '🤝 Chaqiruv', ch: c }); }
  function chFinish(ok, n, secs) {
    const c = D.cfg.ch, p = me() || { name: 'O\'quvchi', avatar: '🐼' };
    const mine = { n: p.name, a: p.avatar, r: [ok, secs] };
    let link, html;
    if (!c.r) {
      link = appUrl('ch/' + b64e({ v: 1, s: c.s, l: c.l, ls: c.ls, n: mine.n, a: mine.a, r: mine.r }));
      html = '<div class="result-top">' + doggy(dogMood(Math.round(ok / n * 100)), 90) + '<h2>🤝 Natijangiz: ' + ok + ' / ' + n + '</h2><div class="muted small">' + secs + ' soniya</div></div><p style="text-align:center">Endi havolani do\'stingizga yuboring — u xuddi shu 10 ta savolga javob beradi va natijalaringiz solishtiriladi.</p>';
    } else {
      const res = ok > c.r[0] || (ok === c.r[0] && secs < c.r[1]) ? 'win' : ok === c.r[0] && secs === c.r[1] ? 'draw' : 'lose';
      link = appUrl('ch/' + b64e({ v: 1, s: c.s, l: c.l, ls: c.ls, n: c.n, a: c.a, r: c.r, n2: mine.n, a2: mine.a, r2: mine.r }));
      html = '<div class="result-top">' + doggy(res === 'win' ? 'cheer' : res === 'draw' ? 'happy' : 'sad', 90) + '<h2>' + (res === 'win' ? '🏆 Siz yutdingiz!' : res === 'draw' ? '🤝 Durang!' : '😅 Bu safar ' + esc(c.n) + ' yutdi') + '</h2></div>' + chVs(c.n, c.a, c.r, mine.n, mine.a, mine.r) + '<p style="text-align:center" class="small muted">Natijani do\'stingizga qaytarib yuboring.</p>';
    }
    if (res_isWin(c, ok, secs)) { ST.raceWins = (ST.raceWins || 0) + 1; saveST(); }
    const m = modal(html + '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button><button class="btn" data-a="cp">🔗 Nusxalash</button><button class="btn primary" data-a="sh">📤 Yuborish</button></div>', { sticky: true });
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); D = null; go('home'); };
    m.el.querySelector('[data-a="cp"]').onclick = () => copyText(link);
    m.el.querySelector('[data-a="sh"]').onclick = () => shareLink(c.r ? '🤝 HSK chaqiruvi natijasi: ' + mine.n + ' ' + ok + '/' + n + ' — ' + c.n + ' ' + c.r[0] + '/' + n : '🤝 ' + mine.n + ' sizni HSK ' + c.l + ' bellashuviga chaqirdi! Natijam: ' + ok + '/' + n + '. Meni yeng!', link);
  }
  const res_isWin = (c, ok, secs) => !!(c.r && (ok > c.r[0] || (ok === c.r[0] && secs < c.r[1])));
  function chVs(n1, a1, r1, n2, a2, r2) {
    const row = (n, a, r, win) => '<div class="vs-p' + (win ? ' win' : '') + '"><span class="pa">' + esc(a || '👤') + '</span><b>' + esc(n) + '</b><em>' + r[0] + '/10</em><small>' + r[1] + ' s</small>' + (win ? '<i>👑</i>' : '') + '</div>';
    const w1 = r1[0] > r2[0] || (r1[0] === r2[0] && r1[1] < r2[1]), w2 = r2[0] > r1[0] || (r2[0] === r1[0] && r2[1] < r1[1]);
    return '<div class="vs">' + row(n1, a1, r1, w1) + '<div class="vs-x">VS</div>' + row(n2, a2, r2, w2) + '</div>';
  }
  function vCh(v, arg) {
    const c = arg ? b64d(arg) : null;
    if (arg && (!c || !c.s || !c.l)) { v.innerHTML = '<div class="empty">❌ Havola buzilgan</div>'; return; }
    if (c && c.r2) {
      v.innerHTML = '<div class="card-ui" style="max-width:520px;margin:16px auto;text-align:center"><h2>🤝 Chaqiruv natijasi</h2><div class="muted small">HSK ' + c.l + ' · 10 savol</div>' + chVs(c.n, c.a, c.r, c.n2, c.a2, c.r2) + '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="chAgain">🔁 Xuddi shu savollarni o\'ynash</button><button class="btn primary" id="chNew">Yangi chaqiruv</button></div></div>';
      $('#chAgain', v).onclick = () => chStart({ s: c.s, l: c.l, ls: c.ls, n: c.n2, a: c.a2, r: c.r2 });
      $('#chNew', v).onclick = () => go('ch');
      return;
    }
    if (c) {
      v.innerHTML = '<div class="card-ui" style="max-width:520px;margin:16px auto;text-align:center">' + doggy('wave', 110) + '<h2 style="margin:6px 0">' + esc((c.a || '') + ' ' + c.n) + ' sizni bellashuvga chaqirdi!</h2><p class="muted">HSK ' + c.l + (c.ls && c.ls.length ? ', ' + compactLessons(c.ls) + '-' + lessonWord(c.l) : '') + ' · 10 savol: iyeroglifga qarab ma\'nosini toping</p><div class="room-code"><span>Uning natijasi</span><b style="font-size:44px">' + c.r[0] + '/10</b></div><p class="small muted">' + c.r[1] + ' soniyada</p><button class="btn primary lg" id="chGo" style="margin-top:10px">' + IC.play + ' Qabul qilish</button></div>';
      $('#chGo', v).onclick = () => chStart(c);
      return;
    }
    const p = me() || { target: 1 };
    v.innerHTML = '<div class="card-ui" style="max-width:560px;margin:8px auto"><h2>🤝 Do\'stga chaqiruv</h2><p class="small muted" style="margin:6px 0 12px">10 ta savolga javob bering, keyin havolani do\'stingizga yuboring. U xuddi shu savollarni yechadi va natijalar solishtiriladi. Internet shart emas — hammasi havolada.</p>' +
      '<div class="grid2 tight"><label class="field">Daraja<select class="input" id="chL">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '"' + (L === p.target ? ' selected' : '') + '>HSK ' + L + '</option>').join('') + '</select></label><label class="field">Darslar<select class="input" id="chLs"></select></label></div>' +
      '<button class="btn primary lg" id="chStart" style="width:100%;margin-top:12px">' + IC.play + ' Boshlash</button></div>';
    const fill = () => { const L = +$('#chL', v).value; $('#chLs', v).innerHTML = '<option value="">Butun daraja</option>' + lessonsOf(L).map(([l, n]) => '<option value="' + l + '">' + l + '-' + lessonWord(L) + ' (' + n + ')</option>').join(''); };
    $('#chL', v).onchange = fill; fill();
    $('#chStart', v).onclick = () => { const L = +$('#chL', v).value, ls = $('#chLs', v).value; chStart({ s: Math.floor(Math.random() * 2e9), l: L, ls: ls ? [+ls] : [] }); };
  }

  /* ---- 🌳 Kalit oilalari ---- */
  const radOf = (ch) => { const c = CH()[ch]; return c && c[1] && c[1] !== ch ? c[1] : null; };
  const radName = (r) => (window.HSK_RADICALS_UZ || {})[r] || compMeaning(r) || '';
  function familyItems(pool) {
    const fam = new Map();
    pool.forEach((w) => { if (w.type === 'g' || !(MN(w))) return; new Set(Array.from(w.hanzi).map(radOf).filter(Boolean)).forEach((r) => { if (!fam.has(r)) fam.set(r, []); fam.get(r).push(w); }); });
    const rads = shuffle(Array.from(fam.keys()).filter((r) => radName(r)));
    const out = [];
    for (const r of rads) {
      if (out.length >= 10) break;
      const w = pick(fam.get(r));
      const others = shuffle(pool.filter((x) => x.type !== 'g' && x.hanzi !== w.hanzi && !Array.from(x.hanzi).some((c) => radOf(c) === r))).slice(0, 3);
      if (others.length < 3) continue;
      out.push({ w, r, fam: fam.get(r), opts: shuffle([w].concat(others)) });
    }
    return out;
  }
  function drawFamily(body, it) {
    const { w, r, fam, opts } = it;
    choiceUI(body, '<div class="rad-big han">' + esc(r) + '</div><div class="muted">kalit (部首): <b>' + esc(radName(r)) + '</b></div><div style="font-weight:700;margin-top:8px">Qaysi so\'zda shu kalit bor?</div>',
      opts, (o) => '<span class="han" style="font-size:26px">' + esc(o.hanzi) + '</span><small>' + esc(MN(o)).slice(0, 26) + '</small>', w,
      () => { speak(w); const chars = Array.from(new Set(fam.reduce((a, x) => a.concat(Array.from(x.hanzi).filter((c) => radOf(c) === r)), []))).slice(0, 12); return '<div class="fam"><div class="small muted">«' + esc(radName(r)) + '» oilasi:</div>' + chars.map((c) => '<span class="han" title="' + esc(compMeaning(c)) + '">' + esc(c) + '</span>').join('') + '</div>'; });
  }

  /* ---- 🀄 Chengyu ---- */
  function chengyuItems() {
    const L = shuffle((window.HSK_CHENGYU || []).slice()).slice(0, 10), all = window.HSK_CHENGYU || [];
    return L.map((c, i) => {
      const w = { id: 'cy' + c[0], hanzi: c[0], pinyin: c[1], uz: c[2], en: '', level: 0, type: 'w' };
      if (i % 2 === 0) {
        const pos = Math.floor(Math.random() * 4), ch = c[0][pos];
        const pool = shuffle(Array.from(new Set(all.map((x) => x[0]).join('').split('')).values()).filter((x) => x !== ch)).slice(0, 3);
        return { w, c, mode: 'fill', pos, opts: shuffle([ch].concat(pool)), ans: ch };
      }
      const others = shuffle(all.filter((x) => x[0] !== c[0])).slice(0, 3).map((x) => x[2]);
      return { w, c, mode: 'mean', opts: shuffle([c[2]].concat(others)), ans: c[2] };
    });
  }
  function drawChengyu(body, it) {
    const { w, c, mode, opts, ans } = it;
    const shown = mode === 'fill' ? Array.from(c[0]).map((x, i) => i === it.pos ? '<span class="blank">？</span>' : esc(x)).join('') : esc(c[0]);
    body.innerHTML = '<div class="card-ui drill-card"><div class="cy han">' + shown + '</div>' + (mode === 'fill' ? '<div style="font-weight:700;margin-top:6px">«' + esc(c[2]) + '»</div><div class="small muted">Tushib qolgan iyeroglifni toping</div>' : '<div class="f-py" style="font-size:18px">' + esc(c[1]) + '</div><div class="small muted">Ma\'nosini toping</div>') +
      '<div class="ch-opts' + (mode === 'mean' ? ' one' : '') + '">' + opts.map((o, i) => '<button class="ch-o" data-i="' + i + '"><span class="' + (mode === 'fill' ? 'han' : '') + '" style="font-size:' + (mode === 'fill' ? 30 : 15) + 'px">' + esc(o) + '</span></button>').join('') + '</div><div id="cyInfo"></div><button class="btn primary lg hidden" id="cyNext" style="width:100%;margin-top:12px">Keyingisi →</button></div>';
    let done = false;
    $$('.ch-o', body).forEach((b) => (b.onclick = () => {
      if (done) return; done = true;
      const good = opts[+b.dataset.i] === ans;
      $$('.ch-o', body).forEach((x) => { const o = opts[+x.dataset.i]; if (o === ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.disabled = true; });
      if (good) addActivity({ pairs: 1, xp: 6 });
      HSKAudio.speak(c[0], { force: true });
      $('#cyInfo', body).innerHTML = '<div class="ex-full"><div class="han" style="font-size:30px">' + esc(c[0]) + '</div><div class="f-py">' + esc(c[1]) + '</div><div style="font-weight:700">' + esc(c[2]) + '</div><p class="small muted" style="margin:6px 0 0">📜 ' + esc(c[3]) + '</p></div>';
      const nx = $('#cyNext', body); nx.classList.remove('hidden'); nx.onclick = () => drillNext(good);
    }));
  }

  /* ---- 📖 O'qish va 🎧 tinglash ---- */
  const RS = { tab: 'story', lv: 0 };
  function wordLookup(t) {
    const w = words.find((x) => x.hanzi === t && (MN(x)));
    if (w) return { py: w.pinyin, uz: MN(w) };
    const chars = Array.from(t).map((c) => { const x = words.find((y) => y.hanzi === c); const cc = CH()[c]; return { c, py: x ? x.pinyin : cc ? cc[3] : '', uz: x ? (MN(x)) : compMeaning(c) }; });
    return { py: chars.map((x) => x.py).join(' '), uz: chars.map((x) => x.c + ': ' + (x.uz || '—')).join('; ') };
  }
  /* ================= 🔤 Pinyin kursi (js/pinyin.js) ================= */
  function pyState() { ST.pyDone = ST.pyDone || {}; return ST.pyDone; }
  function pySay(t) { try { HSKAudio.speak(t, { force: true }); } catch (e) {} }
  function pyQuiz(v, o) {
    // o: { title, back, items: [{q, opts, ok, say}], n, mode }
    const items = o.items; let i = 0, good = 0, busy = false; const missed = [];
    const head = () => '<div class="game-head"><button class="icon-btn" id="pqX">' + IC.back + '</button><div class="title"><b>' + esc(o.title) + '</b><span>' + Math.min(i + 1, items.length) + ' / ' + items.length + ' · ✅ ' + good + '</span></div></div>' +
      '<div class="xpbar-b" style="margin:6px 0 14px"><i style="width:' + Math.round((i / items.length) * 100) + '%"></i></div>';
    const fin = () => {
      const acc = Math.round((good / items.length) * 100), st = pyState(), k = o.n + ':' + o.mode;
      st[k] = Math.max(st[k] || 0, acc); saveST();
      addActivity({ games: 1, xp: good * 3 + 5 });
      report({ kind: 'pinyin', level: 0, lessons: o.n ? [o.n] : [], score: good, acc: acc, pairs: good, missed: missed });
      v.innerHTML = head() + '<div class="verdict ' + (acc >= 80 ? 'ok' : 'bad') + '">' + good + ' / ' + items.length + ' to\'g\'ri<small>' + (acc === 100 ? 'Barakalla! 太棒了！' : acc >= 80 ? 'Juda yaxshi! 加油！' : 'Darsni yana bir ko\'rib chiqing va qayta urinib ko\'ring') + '</small></div>' +
        '<div class="row" style="gap:8px"><button class="btn primary lg" id="pqAgain" style="flex:1">🔁 Qayta</button><button class="btn lg" id="pqBack" style="flex:1">← Darsga</button></div>';
      $('#pqX', v).onclick = $('#pqBack', v).onclick = () => go('pinyin', o.back);
      $('#pqAgain', v).onclick = () => { if (o.again) o.again(); else render(); };
    };
    const draw = () => {
      if (i >= items.length) { fin(); return; }
      const it = items[i], order = shuffle(it.opts.map((_, j) => j));
      v.innerHTML = head() + '<div class="card-ui rq" style="padding:18px">' +
        (it.say ? '<button class="btn primary lg" id="pqSay" style="width:100%;margin-bottom:12px">🔊 Eshitish</button>' : '') +
        '<b style="font-size:19px">' + esc(it.q) + '</b><div class="rq-o" style="margin-top:14px">' +
        order.map((j) => '<button class="chip" data-o="' + j + '" style="font-size:18px;padding:10px 16px">' + esc(it.opts[j]) + '</button>').join('') + '</div></div><div id="pqFb" style="margin-top:10px"></div>';
      $('#pqX', v).onclick = () => { HSKAudio.stop(); go('pinyin', o.back); };
      if (it.say) { $('#pqSay', v).onclick = () => pySay(it.say); setTimeout(() => pySay(it.say), 250); }
      busy = false;
      $$('[data-o]', v).forEach((b) => (b.onclick = () => {
        if (busy) return; busy = true;
        const j = +b.dataset.o, right = j === it.ok;
        $$('[data-o]', v).forEach((x) => { if (+x.dataset.o === it.ok) x.classList.add('right'); x.disabled = true; });
        if (right) good++; else { b.classList.add('wrong'); if (it.say) missed.push(String(it.say).slice(0, 20)); }
        $('#pqFb', v).innerHTML = '<div class="verdict ' + (right ? 'ok' : 'bad') + '" style="font-size:18px;padding:10px">' + (right ? '✅ To\'g\'ri!' : '❌ To\'g\'ri javob: ' + esc(it.opts[it.ok])) + '</div>' +
          (right ? '' : '<button class="btn primary lg" id="pqNext" style="width:100%">Keyingisi →</button>');
        const next = () => { i++; draw(); };
        if (right) setTimeout(next, 800); else $('#pqNext', v).onclick = next;
      }));
    };
    draw();
  }
  function pyItems(L, mode) {
    const pick = (arr, k) => shuffle(arr).slice(0, k);
    if (mode === 'test') return L.qs.map((q) => ({ q: q[0], opts: q[1], ok: q[2], key: q[0] }));
    if (mode === 'listen') return pick(L.listen, 10).map((x) => ({ q: 'Qaysi biri eshitildi?', opts: [x[1]].concat(x[2]), ok: 0, say: x[0], key: x[0] }));
    if (mode === 'words') return pick(L.words, 8).map((w, k) => {
      const others = shuffle(L.words.filter((x) => x !== w));
      if (k % 2 === 0) return { q: '«' + w[0] + '» ma\'nosi?', opts: [w[2]].concat(others.filter((x) => x[2] !== w[2]).slice(0, 2).map((x) => x[2])), ok: 0, say: w[0], key: w[0] };
      return { q: '«' + w[2] + '» — pinyini?', opts: [w[1]].concat(others.filter((x) => x[1] !== w[1]).slice(0, 2).map((x) => x[1])), ok: 0, key: w[0] };
    });
    return [];
  }
  function vPinyin(v, arg) {
    const PY = window.HSK_PINYIN || [], st = pyState();
    const badge = (n, m) => st[n + ':' + m] != null ? ' · ' + st[n + ':' + m] + '%' : '';
    if (arg === 'final') {
      const all = [];
      PY.forEach((L) => { shuffle(L.qs).slice(0, 3).forEach((q) => all.push({ q: q[0], opts: q[1], ok: q[2], key: q[0] })); pyItems(L, 'listen').slice(0, 2).forEach((x) => all.push(x)); });
      pyQuiz(v, { title: '🏁 Yakuniy test', back: '', n: 0, mode: 'final', items: shuffle(all), again: () => vPinyin(v, 'final') });
      return;
    }
    const m = /^(\d+)(?:-(test|listen|words))?$/.exec(arg || '');
    const L = m && PY.find((x) => x.n === +m[1]);
    if (!L) {
      v.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>🔤 Pinyin kursi · 拼音入门</h2></div>' +
        '<p class="small muted">Xitoy tilini boshlaganlar uchun 6 ta dars: tovushlar, 4 ton, iyeroglif asoslari. Har darsda test, eshitish mashqi va so\'zlar bor. Darsliklar: Umidjon Narzullayev (吴敏俊).</p>' +
        '<div class="vlist" style="margin-top:12px">' + PY.map((x) => '<div class="vrow" data-l="' + x.n + '" style="cursor:pointer"><div class="h" style="font-size:22px">' + x.n + '</div><div class="m"><div class="u">' + esc(x.title) + '</div><div class="e"><span class="han">' + esc(x.zh) + '</span> · ' + esc(x.py) + '</div><div class="tags">' +
          (st[x.n + ':test'] != null ? '<span class="pill">📝 ' + st[x.n + ':test'] + '%</span>' : '') + (st[x.n + ':listen'] != null ? '<span class="pill">🎧 ' + st[x.n + ':listen'] + '%</span>' : '') + '</div></div><div class="acts">›</div></div>').join('') + '</div>' +
        '<button class="btn lg" id="pyJd" style="width:100%;margin-top:14px">🗂 Pinyin jadvali</button>' +
        '<button class="btn lg" id="pyJf" style="width:100%;margin-top:10px">👂 O\'xshash tovushlar mashqi</button>' +
        '<button class="btn primary lg" id="pyFinal" style="width:100%;margin-top:14px">🏁 Yakuniy test (barcha darslar)' + (st['0:final'] != null ? ' · ' + st['0:final'] + '%' : '') + '</button>';
      $$('[data-l]', v).forEach((r) => (r.onclick = () => go('pinyin', r.dataset.l)));
      $('#pyFinal', v).onclick = () => go('pinyin', 'final');
      $('#pyJf', v).onclick = () => go('tovush');
      $('#pyJd', v).onclick = () => go('jadval');
      return;
    }
    if (m[2]) { const t = { test: '📝 Test', listen: '🎧 Eshitish mashqi', words: '🀄 So\'zlar mashqi' }[m[2]]; pyQuiz(v, { title: L.n + '-dars · ' + t, back: String(L.n), n: L.n, mode: m[2], items: shuffle(pyItems(L, m[2])), again: () => vPinyin(v, arg) }); return; }
    const ex = (e) => '<button class="chip" data-say="' + esc(e[0]) + '" style="margin:3px"><span class="han" style="font-size:18px">' + esc(e[0]) + '</span> <b>' + esc(e[1]) + '</b> <span class="muted">' + esc(e[2]) + '</span></button>';
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="pyX">' + IC.back + '</button><div class="title"><b>' + L.n + '-dars · ' + esc(L.title) + '</b><span class="han">' + esc(L.zh) + ' · ' + esc(L.py) + '</span></div></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0 14px"><button class="btn primary" data-go="test">📝 Test · ' + L.qs.length + badge(L.n, 'test') + '</button><button class="btn primary" data-go="listen">🎧 Eshitish' + badge(L.n, 'listen') + '</button><button class="btn" data-go="words">🀄 So\'zlar mashqi' + badge(L.n, 'words') + '</button></div>' +
      (jfAll().some((x) => x.n === L.n) ? '<div class="card-ui" style="display:block;margin-bottom:10px"><b>👂 Shu darsdagi o\'xshash tovushlar</b><div style="margin-top:8px">' + jfAll().filter((x) => x.n === L.n).map((x) => '<button class="chip" data-jf="' + x.id + '" style="margin:3px">' + jfName(x) + '</button>').join('') + '</div></div>' : '') +
      L.pts.map((p) => '<div class="card-ui" style="display:block;margin-bottom:10px"><b style="font-size:16px">' + esc(p[0]) + '</b><p style="margin:6px 0">' + esc(p[1]) + '</p><div>' + p[2].map(ex).join('') + '</div></div>').join('') +
      (L.tw ? '<div class="card-ui" style="display:block;margin-bottom:10px"><b>👅 Tez aytish · 绕口令</b><p class="han" style="font-size:20px;margin:6px 0">' + esc(L.tw[0]) + '</p><p><b>' + esc(L.tw[1]) + '</b></p><p class="small muted">' + esc(L.tw[2]) + '</p><button class="btn" data-say="' + esc(L.tw[0]) + '">🔊 Tinglash</button></div>' : '') +
      '<div class="section-title"><h3>📚 Darsdagi so\'zlar</h3></div><div class="vlist">' + L.words.map((w) => '<div class="vrow" data-say="' + esc(w[0]) + '" style="cursor:pointer"><div class="h">' + esc(w[0]) + '</div><div class="m"><b>' + esc(w[1]) + '</b><div class="u">' + esc(w[2]) + '</div></div><div class="acts">🔊</div></div>').join('') + '</div>' +
      '<div class="row" style="gap:8px;margin-top:14px">' + (L.n > 1 ? '<button class="btn" id="pyPrev" style="flex:1">← ' + (L.n - 1) + '-dars</button>' : '') + (PY.find((x) => x.n === L.n + 1) ? '<button class="btn" id="pyNext" style="flex:1">' + (L.n + 1) + '-dars →</button>' : '') + '</div>';
    $('#pyX', v).onclick = () => go('pinyin');
    $$('[data-say]', v).forEach((b) => (b.onclick = () => pySay(b.dataset.say)));
    $$('[data-go]', v).forEach((b) => (b.onclick = () => go('pinyin', L.n + '-' + b.dataset.go)));
    $$('[data-jf]', v).forEach((b) => (b.onclick = () => go('tovush', b.dataset.jf)));
    if ($('#pyPrev', v)) $('#pyPrev', v).onclick = () => go('pinyin', String(L.n - 1));
    if ($('#pyNext', v)) $('#pyNext', v).onclick = () => go('pinyin', String(L.n + 1));
  }

  /* ================= 🗂 Pinyin jadvali (js/jadval.js) ================= */
  const jdStaff = () => !!TP.pin && !(isStudentAuth() && AUTH.v);
  function jdApi() {
    return { esc, toast, modal, confirm: confirmBox, copy: copyText, share: (t, c) => shareLink(t, appUrl('hw/' + c)), rpc: (f, a) => sbRpc(f, Object.assign({ p_pin: TP.pin }, a || {})),
      // Mavjud vazifa funksiyalari ustida: test ham oddiy uyga vazifa, tasks[0].k = 'jadval'
      groups: async () => {
        const [L, A] = await Promise.all([sbRpc('t_dialog_targets', { p_pin: TP.pin }), sbRpc('t_groups', { p_pin: TP.pin })]);
        return A.map((g) => { const x = L.find((y) => y.code === g.code); return x && g.students ? { code: g.code, name: g.name + (g.mine || !g.teacher ? '' : ' · ' + g.teacher), level: g.level, n: g.students, chat: x.chat } : null; }).filter(Boolean);
      },
      create: (g, title, task, due) => sbRpc('t_create_homework', { p_pin: TP.pin, p_code: g.code, p_title: title, p_level: g.level || 1, p_lessons: [], p_tasks: [task], p_due: due }),
      groupOf: async (c) => (await sbRpc('get_homework', { p_hw: c }) || {}).group,
      tests: (code) => sbRpc('t_jadval_results', { p_pin: TP.pin, p_code: code }),
      preview: (t, title) => { jdPrev = { t, title }; go('jadval', 'hw-sinov'); } };
  }
  let jdPrev = null;
  // Vazifadagi pinyin testi: #jadval/hw-KOD-0 (~test: laoshi sinovi), #jadval/hw-sinov: yuborishdan oldin ko'rish
  async function jdTest(v, arg, base) {
    const m = /^hw-([A-Z0-9]{6})-(\d)(~test)?$/i.exec(arg), p = me(); let h, t, i = 0, trial = true;
    if (m) {
      v.innerHTML = '<div class="empty">⏳ Vazifa yuklanmoqda…</div>';
      try { h = await sbRpc('get_homework', { p_hw: m[1].toUpperCase() }); } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; return; }
      if (!v.isConnected) return;
      i = +m[2]; t = h && h.tasks[i]; trial = !!m[3]; if (!t || t.k !== 'jadval') return go('hw', m[1]);
      if (!trial && t.once && hwDone(h.code)[i]) { toast('Bu test bir marta topshiriladi', 'warn'); return go('hw', h.code); }
    } else { if (!jdPrev) return go('jadval'); t = jdPrev.t; }
    const key = 'hskm_jdt:' + (h ? h.code + ':' + i + ':' + (p ? p.id : '') : ''), inG = !trial && p && p.group && p.group.code === h.group; XP0 = ST.xp || 0;
    HSKJadval.view(v, null, Object.assign(base, { hw: true, staff: false, back: () => (h ? go('hw', h.code + (trial ? '~test' : '')) : go('jadval')),
      test: { sc: t.sc || ['all'], n: t.n || 10, tn: +t.tn || 0, title: h ? h.title : jdPrev.title,
        load: () => (trial ? null : LS.get(key, null)), save: (x) => { if (!trial) LS.set(key, x); }, clear: () => { try { localStorage.removeItem(key); } catch (e) {} },
        done: (r, n) => {
          const T = HSKJadval.T;
          if (trial) return T('Sinov: natija saqlanmadi.', 'Проба: результат не сохранён.', 'Trial run: the result was not saved.', '试做：成绩未保存。');
          addActivity({ games: 1, xp: r.ok * 3 + 5, secs: Math.min(3600, Math.round((Date.now() - r.t0) / 1000)) });
          report({ kind: 'jadval', level: h.level, lessons: [], score: r.ok, acc: Math.round(r.ok / n * 100), pairs: r.ok, secs: Math.min(36000, Math.round((Date.now() - r.t0) / 1000)), hw: h.code, task: i, extra: { n, t: +t.tn || 0, b: r.b } });
          return inG ? (navigator.onLine === false ? T('Internet yo\'q. Ulanishi bilan natija laoshingizga yuboriladi.', 'Нет интернета. Результат отправится учителю при подключении.', 'You are offline. The result will be sent when you reconnect.', '没有网络，联网后成绩会自动发给老师。') : T('Natija laoshingizga yuborildi.', 'Результат отправлен учителю.', 'Your teacher has received the result.', '成绩已发给老师。')) : T('Siz bu guruhda emassiz, natija laoshiga bormaydi.', 'Вы не в этой группе, результат учителю не отправлен.', 'You are not in this group, so the teacher will not get the result.', '你不在这个班级，成绩不会发给老师。');
        } } }));
  }
  function vJadval(v, arg) {
    if (!window.HSKJadval) return go('pinyin');
    const low = (x) => String(x || '').trim().toLowerCase().replace(/[\s']/g, '');
    const base = Object.assign(jdApi(), { staff: jdStaff(), send: (c) => HSKJadval.send(jdApi(), c), results: (c) => HSKJadval.results(jdApi(), c),
      esc, IC, toast, ST, saveST, go, recorder: (n) => recorder(n), print: printSheet, back: () => (history.length > 1 ? history.back() : go('home')),
      word: (h, py) => { const w = words.find((x) => x.hanzi === h && low(x.pinyin) === py); return w ? MN(w) : ''; },
      find: (h) => { const w = words.find((x) => x.hanzi === h); return w ? { h, p: w.pinyin, m: MN(w) } : null; },
      juft: (c) => !authed() ? [] : jfAll().filter((g) => (g.k === 'i' ? [g.a, g.b].indexOf(c.i) >= 0 : g.k === 'f' ? [g.a, g.b].indexOf(c.f) >= 0 : c.g === 'v' && c.f === 'v')).slice(0, 3),
      done: (ok, n) => { addActivity({ games: 1, xp: ok * 3 + 5 }); report({ kind: 'jadval', level: 0, lessons: [], score: ok, acc: Math.round(ok / n * 100), pairs: ok }); }
    });
    if (/^hw-/.test(arg || '')) return jdTest(v, arg, base);
    if (!authed()) {
      const box = document.createElement('div'); v.appendChild(box);
      base.back = () => { try { sessionStorage.removeItem('hskm_after'); } catch (e) {} go('home'); };
      HSKJadval.view(box, arg, base);
      v.insertAdjacentHTML('beforeend', '<div class="install" style="margin-top:14px"><div class="ic">📱</div><div><b>HSK Xotira: xitoycha so\'zlarni o\'ynab yodlang</b><div class="small muted">Konfutsiy instituti o\'quvchilari Laoshi Zhuli kodi bilan kiradi.</div></div><button class="btn sm" id="jdIn">Kirish</button></div>' + tgLine());
      $('#jdIn', v).onclick = () => { try { sessionStorage.setItem('hskm_after', '#jadval'); } catch (e) {} go('home'); };
      return;
    }
    HSKJadval.view(v, arg, base);
    const x = /^(yubor|natija)(?:-([A-Za-z0-9]+))?$/.exec(arg || ''); if (!x) return;
    if (!base.staff) return toast('Bu bo\'lim laoshi uchun: avval Kabinetga kiring', 'warn');
    if (x[1] === 'yubor') base.send(x[2]); else base.results(x[2]);
  }

  /* ================= 👂 O'xshash tovushlar (js/juft.js) ================= */
  const JQ_KEY = 'hskm_juftq';
  const JK = { i: 'Boshidagi undosh', f: 'Oxirgi n / ng', v: 'Unli tovush' };
  const jfAll = () => window.HSK_JUFT || [];
  function jfPct(id) { const s = (ST.juft || {})[id]; return s && s[0] ? Math.round(s[1] / s[0] * 100) : null; }
  // Farq qiladigan qism ajratib ko'rsatiladi: boshidagi undosh, oxirgi n/ng yoki ü/u
  function jfHl(g, py, side) {
    const x = side ? g.b : g.a; let i = 0, n = x.length;
    if (g.k === 'f') { n = side ? 2 : 1; i = py.length - n; }
    else if (g.k === 'v') { i = Math.max(0, py.search(/[ǖǘǚǜüūúǔùu]/)); n = 1; }
    return '<span>' + esc(py.slice(0, i)) + '<b class="jf-h">' + esc(py.slice(i, i + n)) + '</b>' + esc(py.slice(i + n)) + '</span>';
  }
  const jfSay = (h, slow) => { try { HSKAudio.speak(h, slow ? { force: true, rate: 0.6 } : { force: true }); } catch (e) {} };
  function jfSave(stat) {
    ST.juft = ST.juft || {}; const out = [];
    Object.keys(stat).forEach((g) => { const s = stat[g], o = ST.juft[g] || [0, 0], h = o[0] > 60; ST.juft[g] = [(h ? o[0] >> 1 : o[0]) + s[0], (h ? o[1] >> 1 : o[1]) + s[1]]; out.push({ g: g, n: s[0], ok: s[1] }); });
    saveST();
    const p = me(); if (!p || !p.group || !p.zcode || !out.length) return;
    LS.set(JQ_KEY, LS.get(JQ_KEY, []).concat([{ pid: p.id, s: out }]).slice(-30)); jfFlush();
  }
  let jfBusy = false;
  async function jfFlush() {
    const p = me(); if (jfBusy || !p || !p.zcode || navigator.onLine === false) return;
    const mine = LS.get(JQ_KEY, []).filter((x) => x.pid === p.id); if (!mine.length) return;
    jfBusy = true;
    try {
      const send = (x) => sbRpc('juft_save', { p_tok: p.ztok || '', p_stats: x.s });
      for (const x of mine) {
        try { await send(x); } catch (e) {
          if (/bad_session/.test(e.raw || '')) { const d = await studentAuth(p.zcode); if (d.sid !== p.sid) return; p.ztok = d.token; saveP(); await send(x); }
          else if (!/invalid/.test(e.raw || '')) throw e;
        }
        const k = JSON.stringify(x), q = LS.get(JQ_KEY, []), i = q.findIndex((y) => JSON.stringify(y) === k); if (i >= 0) { q.splice(i, 1); LS.set(JQ_KEY, q); }
      }
    } catch (e) { console.warn('juft', e.message); } finally { jfBusy = false; }
  }
  // Savollar: har to'rtinchisi teskari — pinyin yozilgan, ikki ovozdan mosini topish kerak
  function jfItems(gs, n) {
    const out = []; let pool = [];
    while (out.length < n) {
      if (!pool.length) { pool = shuffle([].concat.apply([], gs.map((g) => g.p.map((p) => ({ g: g, p: p }))))); if (out.length && pool[0].p === out[out.length - 1].p && pool.length > 1) pool.push(pool.shift()); }
      const x = pool.shift(); out.push({ g: x.g, p: x.p, ok: Math.random() < 0.5 ? 0 : 1, rev: out.length % 4 === 3, sw: Math.random() < 0.5 });
    }
    return out;
  }
  // Aralash mashq: avval eng qiyin va hali ishlanmagan juftlar
  function jfMix() { return shuffle(jfAll()).sort((a, b) => { const x = jfPct(a.id), y = jfPct(b.id); return (x == null ? 70 : x) - (y == null ? 70 : y); }).slice(0, 5); }
  function jfQuiz(v, o) {
    const items = o.items, stat = {}, missed = []; let i = 0, good = 0;
    const head = () => '<div class="game-head"><button class="icon-btn" id="jqX">' + IC.back + '</button><div class="title"><b>' + o.title + '</b><span>' + Math.min(i + 1, items.length) + ' / ' + items.length + ' · ✅ ' + good + '</span></div></div>' +
      '<div class="xpbar-b" style="margin:6px 0 14px"><i style="width:' + Math.round(i / items.length * 100) + '%"></i></div>';
    const two = (it) => '<div class="jf-two">' + [0, 1].map((s) => '<button class="btn" data-cmp="' + s + '">🔊 <span data-noi18n><b class="han">' + esc(it.p[s * 2]) + '</b> ' + jfHl(it.g, it.p[s * 2 + 1], s) + '</span></button>').join('') + '</div>';
    const leave = () => { HSKAudio.stop(); if (i && i < items.length) jfSave(stat); go('tovush', o.back); };
    const fin = () => {
      const acc = Math.round(good / items.length * 100); jfSave(stat);
      addActivity({ games: 1, xp: good * 3 + 5 });
      report({ kind: 'juft', level: 0, lessons: [], score: good, acc: acc, pairs: good });
      v.innerHTML = head() + '<div class="verdict ' + (acc >= 80 ? 'ok' : 'bad') + '">' + good + ' / ' + items.length + ' to\'g\'ri<small>' + (acc === 100 ? 'Quloq zo\'r! 太棒了！' : acc >= 80 ? 'Juda yaxshi! 加油！' : 'Juftlarni sekin tinglab, yana bir urinib ko\'ring') + '</small></div>' +
        (missed.length ? '<div class="section-title"><h3>Adashganlaringiz: tinglab solishtiring</h3></div>' + missed.map((it, k) => '<div data-m="' + k + '">' + two(it) + '</div>').join('') : '') +
        '<div class="row" style="gap:8px;margin-top:12px">' + (missed.length > 1 ? '<button class="btn primary lg" id="jqMiss" style="flex:1">🎯 Xatolarni qayta</button>' : '<button class="btn primary lg" id="jqAgain" style="flex:1">🔁 Qayta</button>') + '<button class="btn lg" id="jqBack" style="flex:1">← Ro\'yxatga</button></div>';
      $$('[data-m]', v).forEach((d) => $$('[data-cmp]', d).forEach((b) => (b.onclick = () => jfSay(missed[+d.dataset.m].p[+b.dataset.cmp * 2]))));
      $('#jqX', v).onclick = $('#jqBack', v).onclick = () => go('tovush');
      if ($('#jqAgain', v)) $('#jqAgain', v).onclick = o.again;
      if ($('#jqMiss', v)) $('#jqMiss', v).onclick = () => jfQuiz(v, { title: o.title, back: o.back, again: o.again, items: shuffle(missed.concat(missed)).map((it) => Object.assign({}, it, { ok: Math.random() < 0.5 ? 0 : 1, sw: Math.random() < 0.5 })) });
    };
    const draw = () => {
      if (i >= items.length) return fin();
      const it = items[i], ord = it.sw ? [1, 0] : [0, 1], say = (slow) => jfSay(it.p[it.ok * 2], slow); let busy = false, pick = null;
      v.innerHTML = head() + '<div class="card-ui jf-q">' + (it.rev
        ? '<p class="muted">Qaysi ovoz shu yozuvga mos?</p><div class="jf-big" data-noi18n>' + jfHl(it.g, it.p[it.ok * 2 + 1], it.ok) + '</div><div class="jf-two">' + ord.map((s, k) => '<button class="btn lg" data-p="' + s + '">🔊 ' + (k + 1) + '</button>').join('') + '</div><button class="btn primary lg" id="jqOk" style="width:100%;margin-top:12px" disabled>Tanladim</button>'
        : '<div class="row" style="gap:8px"><button class="btn primary lg" id="jqSay" style="flex:1">🔊 Eshitish</button><button class="btn lg" id="jqSlow">🐢 Sekin</button></div><p class="muted" style="margin:14px 0 8px">Qaysi biri eshitildi?</p><div class="jf-two">' + [0, 1].map((s) => '<button class="btn jf-o" data-o="' + s + '" data-noi18n>' + jfHl(it.g, it.p[s * 2 + 1], s) + '</button>').join('') + '</div>') + '</div><div id="jqFb"></div>';
      $('#jqX', v).onclick = leave;
      const done = (s) => {
        if (busy) return; busy = true; const right = s === it.ok, t = stat[it.g.id] = stat[it.g.id] || [0, 0]; t[0]++; if (right) { t[1]++; good++; } else if (missed.indexOf(it) < 0) missed.push(it);
        $$('.jf-q [data-o],.jf-q [data-p]', v).forEach((b) => { const k = +(b.dataset.o || b.dataset.p); if (k === it.ok) b.classList.add('right'); else if (k === s) b.classList.add('wrong'); b.disabled = true; });
        if ($('#jqOk', v)) $('#jqOk', v).remove();
        $('#jqFb', v).innerHTML = '<div class="verdict ' + (right ? 'ok' : 'bad') + '" style="font-size:18px;padding:10px">' + (right ? '✅ To\'g\'ri!' : '❌ Adashdingiz. Ikkalasini tinglab solishtiring:') + '</div>' + (right ? '' : two(it)) + (right ? '' : '<button class="btn primary lg" id="jqNext" style="width:100%;margin-top:10px">Keyingisi →</button>');
        const at = i, next = () => { if (i !== at || !v.isConnected) return; i++; draw(); };
        if (right) setTimeout(next, 900); else { $('#jqNext', v).onclick = next; $$('#jqFb [data-cmp]', v).forEach((b) => (b.onclick = () => jfSay(it.p[+b.dataset.cmp * 2]))); }
      };
      if (it.rev) {
        $$('[data-p]', v).forEach((b) => (b.onclick = () => { if (busy) return; pick = +b.dataset.p; $$('[data-p]', v).forEach((x) => x.classList.toggle('primary', x === b)); $('#jqOk', v).disabled = false; jfSay(it.p[pick * 2]); }));
        $('#jqOk', v).onclick = () => done(pick);
      } else {
        $('#jqSay', v).onclick = () => say(); $('#jqSlow', v).onclick = () => say(true); const at = i; setTimeout(() => { if (i === at && v.isConnected && !busy) say(); }, 300);
        $$('[data-o]', v).forEach((b) => (b.onclick = () => done(+b.dataset.o)));
      }
    };
    draw();
  }
  const jfName = (g) => '<span data-noi18n>' + esc(g.a) + ' / ' + esc(g.b) + '</span>';
  function vTovush(v, arg) {
    jfFlush();
    const A = jfAll(), play = /-play$/.test(arg || ''), id = String(arg || '').replace(/-play$/, ''), g = A.find((x) => x.id === id);
    if (id === 'mix') return jfQuiz(v, { title: 'Aralash mashq', back: null, items: jfItems(jfMix(), 15), again: () => vTovush(v, 'mix') });
    if (g && play) return jfQuiz(v, { title: jfName(g), back: g.id, items: jfItems([g], 12), again: () => vTovush(v, arg) });
    if (g) {
      v.innerHTML = '<div class="game-head"><button class="icon-btn" id="jfX">' + IC.back + '</button><div class="title"><b>' + jfName(g) + '</b><span>' + JK[g.k] + '</span></div></div>' +
        '<div class="card-ui" style="display:block;margin:10px 0"><b>👄 Qanday aytiladi</b><p style="margin:6px 0 0">' + esc(g.tip) + '</p></div>' +
        '<button class="btn primary lg" id="jfGo" style="width:100%">▶ Mashq · 12 savol</button>' +
        '<div class="section-title"><h3>Avval tinglab solishtiring</h3></div>' + g.p.map((p) => '<div class="jf-two">' + [0, 1].map((s) => '<button class="btn" data-say="' + esc(p[s * 2]) + '" data-noi18n><b class="han">' + esc(p[s * 2]) + '</b> ' + jfHl(g, p[s * 2 + 1], s) + '</button>').join('') + '</div>').join('');
      $('#jfX', v).onclick = () => go('tovush'); $('#jfGo', v).onclick = () => go('tovush', g.id + '-play');
      $$('[data-say]', v).forEach((b) => (b.onclick = () => jfSay(b.dataset.say))); return;
    }
    const tch = !!TP.pin && !(isStudentAuth() && AUTH.v);
    v.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>👂 O\'xshash tovushlar · <span data-noi18n>听音辨音</span></h2></div>' +
      '<p class="small muted">Bitta tovushi farq qiladigan juftlar. Tinglang va qaysi biri aytilganini toping.</p>' +
      '<button class="btn primary lg" id="jfMix" style="width:100%;margin:12px 0 4px">🎯 Aralash mashq</button><p class="small muted" style="text-align:center;margin:0">Eng ko\'p adashgan juftlaringizdan 15 savol</p>' +
      (tch ? '<div class="card-ui" style="display:block;margin-top:14px"><b>👩‍🏫 Guruhda qaysi juft qiyin?</b><select class="input" id="jfGr" style="margin-top:8px"><option value="">Guruhni tanlang</option></select><div id="jfRes"></div></div>' : '') +
      ['i', 'f', 'v'].map((k) => '<div class="section-title"><h3>' + JK[k] + '</h3></div><div class="jf-grid">' + A.filter((x) => x.k === k).map((x) => { const p = jfPct(x.id); return '<button class="btn jf-g" data-g="' + x.id + '"><b>' + jfName(x) + '</b><small class="' + (p == null ? 'muted' : p >= 80 ? 'jf-ok' : 'jf-no') + '">' + (p == null ? x.p.length + ' juft' : p + '%') + '</small></button>'; }).join('') + '</div>').join('');
    $('#jfMix', v).onclick = () => go('tovush', 'mix'); $$('[data-g]', v).forEach((b) => (b.onclick = () => go('tovush', b.dataset.g)));
    if (!tch) return;
    const sel = $('#jfGr', v), res = $('#jfRes', v);
    sbRpc('t_groups', { p_pin: TP.pin }).then((L) => { (L || []).forEach((x) => { const o = document.createElement('option'); o.value = x.code; o.textContent = x.name; o.setAttribute('data-noi18n', ''); sel.appendChild(o); }); }).catch((e) => { res.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; });
    sel.onchange = async () => {
      const c = sel.value; res.innerHTML = c ? '<p class="small muted">⏳</p>' : ''; if (!c) return;
      let d; try { d = await sbRpc('t_juft', { p_pin: TP.pin, p_code: c }); } catch (e) { if (sel.value === c) res.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
      if (sel.value !== c) return;
      res.innerHTML = '<p class="small muted"><span>Mashq qilganlar:</span> ' + d.did + ' / ' + d.all + '</p>' + (d.rows.length ? d.rows.map((r) => { const x = A.find((y) => y.id === r.g); return x ? '<div class="jf-r"><button class="btn sm" data-g2="' + x.id + '">' + jfName(x) + '</button><div class="xpbar-b"><i style="width:' + r.pct + '%"></i></div><b class="' + (r.pct >= 80 ? 'jf-ok' : 'jf-no') + '">' + r.pct + '%</b>' + (r.weak.length ? '<small class="muted" data-noi18n>' + r.weak.map((w) => esc(w.name) + ' ' + w.pct + '%').join(' · ') + '</small>' : '') + '</div>' : ''; }).join('') : '<p class="small muted">Hali hech kim mashq qilmagan</p>');
      $$('[data-g2]', res).forEach((b) => (b.onclick = () => go('tovush', b.dataset.g2)));
    };
  }

  function vRead(v, id) {
    const R = window.HSK_READ || [];
    if (!id) {
      const list = R.filter((r) => r.type === RS.tab && (!RS.lv || r.level === RS.lv));
      const done = ST.readDone || {};
      v.innerHTML = '<div class="section-title" style="margin-top:4px"><h2>📖 O\'qish va 🎧 tinglash</h2></div>' +
        '<div class="seg" id="rTab"><button data-t="story">📖 Matnlar</button><button data-t="dialog">🎧 Dialoglar</button></div>' +
        '<div class="seg" id="rLv" style="margin-top:8px"><button data-l="0">Hammasi</button><button data-l="1">HSK 1</button><button data-l="2">HSK 2</button><button data-l="3">HSK 3</button></div>' +
        '<div class="vlist" style="margin-top:12px">' + list.map((r) => '<div class="vrow" data-r="' + r.id + '" style="cursor:pointer"><div class="h han" style="font-size:20px">' + esc(r.title) + '</div><div class="m"><div class="u">' + esc(r.uz) + '</div><div class="e">HSK ' + r.level + ' · ' + r.lines.length + ' gap · ' + r.qs.length + ' savol' + (done[r.id] != null ? ' · ✅ ' + done[r.id] + '/' + r.qs.length : '') + '</div></div><div class="acts"><button>' + IC.play + '</button></div></div>').join('') + '</div>';
      $$('#rTab button', v).forEach((b) => { b.classList.toggle('active', b.dataset.t === RS.tab); b.onclick = () => { RS.tab = b.dataset.t; render(); }; });
      $$('#rLv button', v).forEach((b) => { b.classList.toggle('active', +b.dataset.l === RS.lv); b.onclick = () => { RS.lv = +b.dataset.l; render(); }; });
      $$('[data-r]', v).forEach((r) => (r.onclick = () => go('read', r.dataset.r)));
      return;
    }
    const r = R.find((x) => x.id === id); if (!r) { go('read'); return; }
    const isD = r.type === 'dialog';
    let showTxt = !isD, showPy = S.showPinyin !== false, showUz = false, playing = false;
    const ans = r.qs.map(() => null);
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="rdX">' + IC.back + '</button><div class="title"><b class="han">' + esc(r.title) + '</b><span>' + esc(r.uz) + ' · HSK ' + r.level + '</span></div></div>' +
      '<div class="row read-tools"><button class="btn primary" id="rdAll">▶ Hammasini tinglash</button>' + (isD ? '<button class="btn" id="rdTxt">👁 Matn</button>' : '') + '<button class="btn" id="rdPy">pīn</button><button class="btn" id="rdUz">🇺🇿 Tarjima</button></div>' +
      (isD ? '<p class="small muted" id="rdHint">Avval tinglang va savollarga javob bering. Qiyin bo\'lsa — «Matn» tugmasini bosing.</p>' : '<p class="small muted">So\'zni bosing — pinyini va tarjimasi chiqadi.</p>') +
      '<div class="card-ui read-box" id="rdBox"></div><div class="section-title"><h3>❓ Savollar</h3></div><div id="rdQ"></div><button class="btn primary lg" id="rdChk" style="width:100%;margin-top:12px" disabled>Tekshirish</button><div id="rdRes"></div>';
    const box = $('#rdBox', v);
    const drawBox = () => {
      box.classList.toggle('hide-txt', !showTxt);
      box.innerHTML = r.lines.map((l, i) => '<div class="rl" data-i="' + i + '">' + (l[0] ? '<span class="spk-b s' + l[0] + '">' + l[0] + '</span>' : '') + '<div class="rl-m"><div class="rl-zh han">' + (showTxt ? segSent(l[1]).map((t) => t.p ? '<span>' + esc(t.t) + '</span>' : '<span class="tk">' + esc(t.t) + '</span>').join('') : '<span class="muted">🎧 ' + (i + 1) + '-gap</span>') + '</div>' + (showTxt && showPy ? '<div class="rl-py">' + esc(l[2]) + '</div>' : '') + (showUz ? '<div class="rl-uz">' + esc(l[3]) + '</div>' : '') + '</div><button class="icon-btn" data-say="' + i + '">' + IC.spk + '</button></div>').join('');
      $$('[data-say]', box).forEach((b) => (b.onclick = () => { playing = false; HSKAudio.speak(r.lines[+b.dataset.say][1], { force: true }); }));
      $$('.tk', box).forEach((t) => (t.onclick = (e) => {
        e.stopPropagation(); $$('.tk-pop').forEach((x) => x.remove());
        const L = wordLookup(t.textContent), pop = document.createElement('div'); pop.className = 'tk-pop';
        pop.innerHTML = '<b class="han">' + esc(t.textContent) + '</b> <span class="f-py">' + esc(L.py) + '</span><div>' + esc(L.uz || '—') + '</div>';
        const rc = t.getBoundingClientRect(), z = zf(); pop.style.left = Math.max(8, Math.min(innerWidth / z - 240, (rc.left + scrollX) / z - 20)) + 'px'; pop.style.top = ((rc.bottom + scrollY) / z + 6) + 'px';
        document.body.appendChild(pop); HSKAudio.speak(t.textContent, { force: true });
        setTimeout(() => document.addEventListener('click', () => pop.remove(), { once: true }), 0);
      }));
    };
    drawBox();
    const q = $('#rdQ', v);
    q.innerHTML = r.qs.map((x, i) => '<div class="card-ui rq"><b>' + (i + 1) + '. ' + esc(x[0]) + '</b><div class="rq-o">' + x[1].map((o, j) => '<button class="chip" data-q="' + i + '" data-o="' + j + '">' + esc(o) + '</button>').join('') + '</div></div>').join('');
    const chk = $('#rdChk', v);
    $$('[data-q]', q).forEach((b) => (b.onclick = () => { if (chk.dataset.done) return; const i = +b.dataset.q; ans[i] = +b.dataset.o; $$('[data-q="' + i + '"]', q).forEach((x) => x.classList.toggle('active', x === b)); chk.disabled = ans.some((x) => x == null); }));
    chk.onclick = () => {
      if (chk.dataset.done) { go('read'); return; }
      chk.dataset.done = '1';
      let ok = 0;
      r.qs.forEach((x, i) => { const good = ans[i] === x[2]; if (good) ok++; $$('[data-q="' + i + '"]', q).forEach((b) => { if (+b.dataset.o === x[2]) b.classList.add('right'); else if (+b.dataset.o === ans[i]) b.classList.add('wrong'); b.disabled = true; }); });
      ST.readDone = ST.readDone || {}; ST.readDone[r.id] = Math.max(ok, ST.readDone[r.id] || 0); saveST();
      addActivity({ games: 1, xp: ok * 5 + 5 });
      report({ kind: isD ? 'listen' : 'read', level: r.level, score: ok, acc: Math.round((ok / r.qs.length) * 100), pairs: ok });
      dailyEvent('read');
      showTxt = true; showUz = true; drawBox();
      $('#rdRes', v).innerHTML = '<div class="verdict ' + (ok === r.qs.length ? 'ok' : 'bad') + '">' + ok + ' / ' + r.qs.length + ' to\'g\'ri<small>' + (ok === r.qs.length ? 'Barakalla! 太棒了！' : 'Matn va tarjimani o\'qib chiqing') + '</small></div>' + dogBubble(Math.round(ok / r.qs.length * 100));
      chk.textContent = 'Boshqa matnlar →';
    };
    $('#rdX', v).onclick = () => { playing = false; HSKAudio.stop(); go('read'); };
    $('#rdAll', v).onclick = async () => {
      if (playing) { playing = false; HSKAudio.stop(); $('#rdAll').textContent = '▶ Hammasini tinglash'; return; }
      playing = true; $('#rdAll').textContent = '⏸ To\'xtatish';
      for (let i = 0; i < r.lines.length && playing; i++) {
        $$('.rl', box).forEach((x) => x.classList.toggle('now', +x.dataset.i === i));
        await HSKAudio.speak(r.lines[i][1], { force: true, rate: S.rate * (isD ? 0.95 : 0.9) });
        await HSKAudio.waitEnd(15000);
        if (playing) await new Promise((res) => setTimeout(res, 450));
      }
      playing = false; $$('.rl', box).forEach((x) => x.classList.remove('now'));
      const b = $('#rdAll'); if (b) b.textContent = '▶ Hammasini tinglash';
    };
    const tx = $('#rdTxt', v); if (tx) tx.onclick = () => { showTxt = !showTxt; drawBox(); };
    $('#rdPy', v).onclick = () => { showPy = !showPy; drawBox(); };
    $('#rdUz', v).onclick = () => { showUz = !showUz; drawBox(); };
  }

  /* ---- ☁️ Bulutli zaxira ---- */
  let bkTimer = null;
  function backupWanted(p) { return p && (p.group || (p.backup && p.backup.on)); }
  function scheduleBackup() { const p = me(); if (!backupWanted(p)) return; clearTimeout(bkTimer); bkTimer = setTimeout(() => backupNow(false), 6000); }
  async function backupNow(loud) {
    const p = me(); if (!p || HW_TEST) return false;
    if (navigator.onLine === false) { if (loud) toast('Internet yo\'q — keyinroq saqlanadi', 'warn'); return false; }
    try {
      const prof = { name: p.name, avatar: p.avatar, goal: p.goal, target: p.target, group: p.group || null, certs: p.certs || null, created: p.created, cn: p.cn || null };
      const r = await sbRpc('backup_save', { p_sid: sidOf(p), p_code: (p.backup && p.backup.code) || null, p_name: p.name, p_data: { v: 1, profile: prof, stats: ST } });
      p.backup = Object.assign({}, p.backup || {}, { code: r.code, at: r.at, on: true }); saveP();
      if (loud) toast('☁️ Natijalar bulutga saqlandi', 'ok');
      const el = $('#bkInfo'); if (el) el.innerHTML = bkInfoHTML(p);
      return true;
    } catch (e) { if (loud) toast(e.raw === 'bad_code' ? 'Zaxira kodi mos kelmadi' : e.message, 'bad'); return false; }
  }
  const fmtCode = (c) => c ? c.slice(0, 5) + '-' + c.slice(5) : '';
  function bkInfoHTML(p) { return p.backup && p.backup.code ? 'Tiklash kodi: <b class="bk-code">' + fmtCode(p.backup.code) + '</b> <button class="btn sm ghost" id="bkCp">📋</button><div class="small muted">Oxirgi saqlash: ' + relTime(p.backup.at) + '</div>' : '<span class="small muted">Hali saqlanmagan</span>'; }
  function backupCardHTML() {
    const p = me(); if (!p) return '';
    return '<div class="card-ui" style="margin-top:14px"><h3>☁️ Bulutli zaxira</h3><p class="small muted" style="margin:6px 0 10px">' + (p.group ? 'Guruhdasiz — natijalaringiz har mashqdan keyin avtomatik saqlanadi.' : 'Yoqsangiz, natijalaringiz internetga saqlanadi va telefon almashtirsangiz tiklanadi.') + ' Telefon almashtirsangiz: yangi telefonda «Zaxiradan tiklash» → tiklash kodini kiriting. Kodni yo\'qotsangiz, o\'qituvchingiz panelda ko\'ra oladi.</p>' +
      '<div id="bkInfo">' + bkInfoHTML(p) + '</div><div class="row" style="margin-top:10px">' + (!p.group ? '<label class="row small" style="gap:6px"><input type="checkbox" id="bkOn"' + (p.backup && p.backup.on ? ' checked' : '') + '> Avtomatik zaxira</label>' : '') + '<button class="btn sm" id="bkNow">☁️ Hozir saqlash</button><button class="btn sm" id="bkRestore">⤵️ Zaxiradan tiklash</button></div></div>';
  }
  function bindBackupCard(v) {
    const p = me(); if (!p) return;
    const bn = $('#bkNow', v); if (!bn) return;
    bn.onclick = () => backupNow(true);
    const on = $('#bkOn', v); if (on) on.onchange = () => { p.backup = Object.assign({}, p.backup || {}, { on: on.checked }); saveP(); if (on.checked) backupNow(true); };
    $('#bkRestore', v).onclick = restoreDialog;
    v.addEventListener('click', (e) => { if (e.target && e.target.id === 'bkCp') copyText(fmtCode(p.backup.code)); });
  }
  function restoreDialog() {
    const m = modal('<h2>⤵️ Zaxiradan tiklash</h2><p class="small muted">Eski telefondagi profilingizning tiklash kodini kiriting (masalan AB3CD-EF7GH). Kod profil sahifasida yoki o\'qituvchi panelida bor.</p><input class="input" id="rsCode" placeholder="XXXXX-XXXXX" autocomplete="off" style="text-transform:uppercase;letter-spacing:.1em;font-size:20px;text-align:center"><div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Tiklash</button></div>');
    m.el.querySelector('[data-a="no"]').onclick = () => m.close();
    m.el.querySelector('[data-a="ok"]').onclick = async () => {
      const code = $('#rsCode', m.el).value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (code.length !== 10) return toast('Kod 10 ta belgidan iborat', 'warn');
      let r;
      try { r = await sbRpc('backup_load', { p_code: code }); } catch (e) { return toast(e.message, 'bad'); }
      if (!r || !r.data) return toast('Bunday kod topilmadi', 'bad');
      const d = r.data, pr = d.profile || {}, stt = d.stats || {};
      m.close();
      if (!(await confirmBox('Tiklashni tasdiqlang', '<b>' + esc((pr.avatar || '') + ' ' + (pr.name || r.name)) + '</b> — ' + (stt.xp || 0) + ' XP, ' + Object.keys(stt.learned || {}).length + " ta so'z, " + (stt.games || 0) + " ta o'yin. Shu telefonga qo'shilsinmi?", 'Tiklash'))) return;
      let p = P.list.find((x) => x.sid === r.sid);
      if (!p) { p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }; P.list.push(p); }
      Object.assign(p, { name: pr.name || r.name, avatar: pr.avatar || '🐼', goal: pr.goal || 30, target: pr.target || 1, created: pr.created || Date.now(), group: pr.group || null, certs: pr.certs || null, cn: pr.cn || null, sid: r.sid, backup: { code: r.code, at: r.at, on: true } });
      LS.set('hskm_stats_' + p.id, stt); P.active = p.id; saveP(); loadST(); G = null; FL = null;
      toast('✅ ' + p.name + ' natijalari tiklandi', 'ok'); go('profile');
    };
  }

  /* ---- 📨 O'qituvchi: Telegram xabarnomalari ---- */
  async function tgCard(el) {
    let s;
    try { s = await sbRpc('t_tg_status', { p_pin: TP.pin }); } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    if (!s.bot) {
      el.innerHTML = '<p class="small">⚙️ Telegram bot hali sozlanmagan. Supabase → <b>hsk-xotira</b> → Edge Functions → <b>Secrets</b> bo\'limiga <code>TG_BOT_TOKEN</code> nomi bilan bot tokenini qo\'shing (BotFather bergan token). 10 daqiqa ichida bot avtomatik ulanadi va shu yerda «Telegramni ulash» tugmasi chiqadi.</p><button class="btn sm" id="tgRe">' + IC.refresh + ' Tekshirish</button>';
      $('#tgRe', el).onclick = () => tgCard(el);
      return;
    }
    if (!s.linked) {
      el.innerHTML = '<p class="small muted" style="margin:0 0 10px">Bot: <b>@' + esc(s.bot) + '</b>. O\'quvchi vazifani bajarganda va har kuni kechqurun 3 kundan beri mashq qilmaganlar haqida Telegramga xabar keladi.</p><button class="btn primary" id="tgLink">📨 Telegramni ulash</button>';
      $('#tgLink', el).onclick = async () => {
        try {
          const r = await sbRpc('t_tg_link', { p_pin: TP.pin });
          const url = 'https://t.me/' + (r.bot || s.bot) + '?start=' + r.code;
          window.open(url, '_blank');
          el.innerHTML = '<p class="small">Telegram ochildi: botda <b>START</b> tugmasini bosing. Ochilmasa — <a href="' + url + '" target="_blank" rel="noopener">shu havolani</a> bosing.</p><button class="btn sm" id="tgRe">' + IC.refresh + ' Ulandimi? Tekshirish</button>';
          $('#tgRe', el).onclick = () => tgCard(el);
        } catch (e) { toast(e.message, 'bad'); }
      };
      return;
    }
    el.innerHTML = '<p class="small" style="margin:0 0 8px">✅ Telegram ulangan (@' + esc(s.bot) + ')' + (s.linked_at ? ' · ' + relTime(s.linked_at) : '') + '</p>' +
      '<label class="switch"><div><div class="t">Vazifa bajarilganda</div></div><span class="toggle"><input type="checkbox" id="tgHw"' + (s.hw ? ' checked' : '') + '><span></span></span></label>' +
      '<label class="switch"><div><div class="t">3 kun mashq qilmaganlar (har kuni 18:00 dan keyin)</div></div><span class="toggle"><input type="checkbox" id="tgIn"' + (s.inactive ? ' checked' : '') + '><span></span></span></label>' +
      '<label class="switch"><div><div class="t">📊 Haftalik hisobot (har yakshanba 20:00)</div></div><span class="toggle"><input type="checkbox" id="tgWk"' + (s.weekly !== false ? ' checked' : '') + '><span></span></span></label>' +
      '<div class="row" style="margin-top:8px"><button class="btn sm" id="tgTest">Sinov xabari</button><button class="btn sm" id="tgWkT">📊 Hisobotni hozir olish</button><button class="btn sm danger" id="tgOff">Uzish</button></div>';
    const upd = () => sbRpc('t_tg_set', { p_pin: TP.pin, p_hw: $('#tgHw', el).checked, p_inactive: $('#tgIn', el).checked, p_unlink: false }).then(() => toast('Saqlandi', 'ok')).catch((e) => toast(e.message, 'bad'));
    $('#tgHw', el).onchange = upd; $('#tgIn', el).onchange = upd;
    $('#tgWk', el).onchange = () => sbRpc('t_tg_weekly', { p_pin: TP.pin, p_on: $('#tgWk', el).checked }).then(() => toast('Saqlandi', 'ok')).catch((e) => toast(e.message, 'bad'));
    $('#tgWkT', el).onclick = () => sbRpc('t_tg_weekly_test', { p_pin: TP.pin }).then((n) => toast('📊 ' + n + ' ta guruh hisoboti Telegramga yuborildi', 'ok')).catch((e) => toast(e.message, 'bad'));
    $('#tgTest', el).onclick = () => sbRpc('t_tg_test', { p_pin: TP.pin }).then(() => toast('Sinov xabari yuborildi — Telegramni tekshiring', 'ok')).catch((e) => toast(e.message, 'bad'));
    $('#tgOff', el).onclick = async () => { if (!(await confirmBox('Telegramni uzish', 'Xabarnomalar boshqa kelmaydi.', 'Uzish', true))) return; await sbRpc('t_tg_set', { p_pin: TP.pin, p_hw: null, p_inactive: null, p_unlink: true }).catch(() => {}); tgCard(el); };
  }

  /* ================= Lug'at ================= */
  const VS = { level: 1, lesson: 0, type: '', q: '', limit: 120 };
  function vVocab(v) {
    v.innerHTML =
      '<div class="section-title" style="margin-top:4px"><h2>Lug\'at</h2><button class="btn primary sm" id="vAdd">' + IC.plus + ' So\'z qo\'shish</button></div>' +
      '<div class="seg" id="vLv" style="margin-bottom:12px"></div>' +
      '<div class="vtools"><div class="search">' + IC.search + '<input class="input" id="vQ" placeholder="Qidirish: 学习, xuexi, o\'rganmoq, study…" autocomplete="off"></div>' +
      '<select class="input" id="vLs"></select><select class="input" id="vTy"><option value="">Barcha turlar</option>' + Object.entries(TYPES).map(([k, n]) => '<option value="' + k + '">' + n + '</option>').join('') + '</select>' +
      '<button class="btn" id="vPlay">' + IC.play + ' O\'ynash</button></div>' +
      '<div class="muted small" id="vCount" style="margin-bottom:8px"></div><div class="vlist" id="vList"></div>';
    const lvSeg = $('#vLv', v);
    [0].concat(LEVELS).forEach((L) => {
      const b = document.createElement('button');
      b.textContent = L ? 'HSK ' + L : 'Hammasi'; b.dataset.l = L;
      b.onclick = () => { VS.level = L; VS.lesson = 0; VS.limit = 120; fillLessons(); draw(); };
      lvSeg.appendChild(b);
    });
    const q = $('#vQ', v), ls = $('#vLs', v), ty = $('#vTy', v);
    q.value = VS.q; ty.value = VS.type;
    q.oninput = debounce(() => { VS.q = q.value; VS.limit = 120; draw(); }, 140);
    ls.onchange = () => { VS.lesson = +ls.value; VS.limit = 120; draw(); };
    ty.onchange = () => { VS.type = ty.value; VS.limit = 120; draw(); };
    $('#vAdd', v).onclick = () => editWord(null);
    $('#vPlay', v).onclick = () => {
      const list = filtered();
      if (list.length < 2) return toast('O\'ynash uchun kamida 2 ta so\'z kerak', 'warn');
      startGame({ ids: list.map((w) => w.id), level: VS.level || null, lessons: [], types: { w: true, n: true, g: true }, mode: S.mode, size: S.size, teams: false, mistakesOnly: false, label: 'Lug\'atdan: ' + list.length + ' so\'z' });
    };
    function fillLessons() {
      $$('button', lvSeg).forEach((b) => b.classList.toggle('active', +b.dataset.l === VS.level));
      ls.innerHTML = '<option value="0">Barcha darslar</option>' + (VS.level ? lessonsOf(VS.level).map(([l, n]) => '<option value="' + l + '">' + l + '-' + lessonWord(VS.level) + ' (' + n + ')</option>').join('') : '');
      ls.value = VS.lesson; ls.disabled = !VS.level;
    }
    function filtered() {
      const f = fold(VS.q), raw = VS.q.trim().toLowerCase();
      return words.filter((w) => (!VS.level || w.level === VS.level) && (!VS.lesson || w.lessons.includes(VS.lesson)) && (!VS.type || w.type === VS.type) && (!raw || w._s.includes(f) || w.hanzi.includes(raw) || (w.uz || '').toLowerCase().includes(raw) || (w.en || '').toLowerCase().includes(raw)));
    }
    function draw() {
      const list = filtered();
      $('#vCount', v).textContent = list.length + ' ta so\'z' + (list.length > VS.limit ? ' (birinchi ' + VS.limit + ' tasi ko\'rsatilmoqda)' : '');
      const box = $('#vList', v);
      if (!list.length) { box.innerHTML = '<div class="empty">Hech narsa topilmadi</div>'; return; }
      box.innerHTML = list.slice(0, VS.limit).map((w) => {
        const tags = '<span class="badge gray">HSK ' + w.level + ' · ' + compactLessons(w.lessons) + '-' + lessonWord(w.level) + '</span>' + (w.type === 'n' ? '<span class="badge n">ism/joy</span>' : w.type === 'g' ? '<span class="badge g">grammatika</span>' : '') + (ST.mistakes[w.id] ? '<span class="badge" style="background:var(--bad-soft);color:var(--bad)">xato: ' + ST.mistakes[w.id] + '</span>' : '') + (w.src === 'user' ? '<span class="badge">qo\'shilgan</span>' : w.src === 'edited' ? '<span class="badge">tahrirlangan</span>' : '');
        return '<div class="vrow" data-id="' + w.id + '"><div class="h">' + esc(w.hanzi) + '</div><div class="m"><div><b>' + esc(w.pinyin) + '</b><span class="u">' + esc(w.uz || '') + '</span></div><div class="e">' + esc(w.en || '') + '</div><div class="tags">' + tags + '</div></div><div class="acts"><button data-act="say" aria-label="Tinglash">' + IC.spk + '</button><button data-act="edit" aria-label="Tahrirlash">' + IC.edit + '</button><button data-act="del" aria-label="O\'chirish">' + IC.trash + '</button></div></div>';
      }).join('') + (list.length > VS.limit ? '<button class="btn" id="vMore" style="margin:8px auto">Yana ko\'rsatish</button>' : '');
      const more = $('#vMore', v); if (more) more.onclick = () => { VS.limit += 300; draw(); };
    }
    $('#vList', v).addEventListener('click', async (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const id = +b.closest('.vrow').dataset.id, w = byId.get(id);
      if (b.dataset.act === 'say') speakBtn(w.hanzi);
      if (b.dataset.act === 'edit') editWord(w, draw);
      if (b.dataset.act === 'del' && await confirmBox('So\'zni o\'chirish', '<b class="han">' + esc(w.hanzi) + '</b> (' + esc(w.pinyin) + ') o\'chiriladi. Asl bazadagi so\'z bo\'lsa, "Ma\'lumotlar → Asl bazani tiklash" orqali qaytarish mumkin.', 'O\'chirish', true)) {
        await deleteWord(id); toast('O\'chirildi', 'ok'); draw();
      }
    });
    fillLessons(); draw();
  }
  function editWord(w, after) {
    const isNew = !w;
    const d = w || { hanzi: '', pinyin: '', uz: '', en: '', level: VS.level || 1, lessons: [VS.lesson || 1], type: 'w' };
    const m = modal('<h2>' + (isNew ? 'Yangi so\'z' : 'So\'zni tahrirlash') + '</h2>' +
      '<div class="grid2" style="margin-top:12px">' +
      '<label class="field">Iyeroglif *<input class="input han" name="hanzi" value="' + esc(d.hanzi) + '" autofocus></label>' +
      '<label class="field">Pinyin<input class="input" name="pinyin" value="' + esc(d.pinyin) + '" placeholder="xuéxí"></label>' +
      '<label class="field">O\'zbekcha tarjima<input class="input" name="uz" value="' + esc(d.uz) + '"></label>' +
      '<label class="field">Inglizcha tarjima<input class="input" name="en" value="' + esc(d.en) + '"></label>' +
      '<label class="field">HSK darajasi<select class="input" name="level">' + LEVELS.map((L) => '<option ' + (L === d.level ? 'selected' : '') + '>' + L + '</option>').join('') + '</select></label>' +
      '<label class="field">Dars(lar) raqami<input class="input" name="lessons" value="' + esc(d.lessons.join(', ')) + '" placeholder="1 yoki 3, 5"></label>' +
      '<label class="field">Turi<select class="input" name="type">' + Object.entries(TYPES).map(([k, n]) => '<option value="' + k + '" ' + (k === d.type ? 'selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
      '</div><p class="small muted" id="eErr" style="color:var(--bad)"></p>' +
      '<div class="actions"><button class="btn" data-a="c">Bekor qilish</button><button class="btn" data-a="t">' + IC.spk + ' Tinglash</button><button class="btn primary" data-a="s">Saqlash</button></div>');
    const f = (n) => m.el.querySelector('[name="' + n + '"]');
    m.el.querySelector('[data-a="c"]').onclick = () => m.close();
    m.el.querySelector('[data-a="t"]').onclick = () => f('hanzi').value && speakBtn(f('hanzi').value);
    m.el.querySelector('[data-a="s"]').onclick = async () => {
      const hanzi = f('hanzi').value.trim(), uz = f('uz').value.trim(), en = f('en').value.trim();
      const err = !hanzi ? 'Iyeroglifni kiriting' : !CJK.test(hanzi) ? 'Iyeroglif maydonida xitoycha belgi bo\'lishi kerak' : !uz && !en ? 'Kamida bitta tarjima kiriting (o\'zbekcha yoki inglizcha)' : '';
      if (err) { $('#eErr', m.el).textContent = err; return; }
      const lessons = f('lessons').value.split(/[,\s;]+/).map(Number).filter((x) => x > 0);
      const rec = Object.assign({}, d, { id: isNew ? nextId() : d.id, hanzi, pinyin: f('pinyin').value.trim(), uz, en, level: +f('level').value, lessons: lessons.length ? lessons : [1], type: f('type').value });
      try { await saveWord(rec, isNew); } catch (e) { $('#eErr', m.el).textContent = 'Saqlab bo\'lmadi: ' + e.message; return; }
      m.close(); toast(isNew ? 'So\'z qo\'shildi' : 'Saqlandi', 'ok');
      if (after) after(); else if (route().name === 'vocab') render();
    };
  }

  /* ================= Takrorlash ================= */
  function vReview(v) {
    if (FL) return drawFlash(v);
    const mids = mistakeIds().sort((a, b) => ST.mistakes[b] - ST.mistakes[a]);
    const boxes = [1, 2, 3, 4, 5].map((n) => Object.keys(ST.box).filter((id) => ST.box[id] === n && byId.has(+id)).length);
    v.innerHTML =
      '<div class="section-title" style="margin-top:4px"><h2>Takrorlash</h2></div>' +
      '<div class="grid2">' +
      '<div class="card-ui"><h3>Xato qilingan so\'zlar</h3><p class="muted small">' + (mids.length ? mids.length + ' ta so\'zda xato qilingansiz. Ularni to\'g\'ri topganingiz sari ro\'yxat qisqaradi.' : 'Hozircha xato so\'z yo\'q. O\'yin o\'ynang — adashgan so\'zlaringiz shu yerga tushadi.') + '</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn primary" id="rGame" ' + (mids.length < 2 ? 'disabled' : '') + '>' + IC.play + ' Xatolar bilan o\'yin</button><button class="btn" id="rFlash" ' + (!mids.length ? 'disabled' : '') + '>Kartochkalar</button></div></div>' +
      '<div class="card-ui"><h3>📅 Bugungi takrorlash</h3><p class="muted small">' + (dueIds().length ? dueIds().length + ' ta so\'zni takrorlash vaqti keldi.' : 'Bugun takrorlanadigan so\'z yo\'q. Ertaga qaytib keling!') + '</p><div class="row" style="margin-top:12px"><button class="btn primary" id="rDue" ' + (dueIds().length ? '' : 'disabled') + '>' + IC.play + ' Boshlash</button></div></div>' +
      '<div class="card-ui"><h3>Darajadan takrorlash</h3><p class="muted small">Tanlangan darajadan 20 ta tasodifiy so\'z kartochka ko\'rinishida.</p><div class="row" style="margin-top:12px"><select class="input" id="rLv" style="width:auto">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '">HSK ' + L + '</option>').join('') + '</select><button class="btn" id="rLvGo">Boshlash</button></div></div>' +
      '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>Yodlash qutilari (Leitner)</h3><p class="muted small" style="margin-top:4px">Har to\'g\'ri topilgan so\'z keyingi qutiga o\'tadi, xato qilingani 1-qutiga qaytadi.</p><div class="leit" style="margin-top:10px">' + boxes.map((n, i) => '<div><b>' + n + '</b><span>' + (i + 1) + '-quti</span></div>').join('') + '</div></div>' +
      '<div class="section-title"><h3>Xato so\'zlar ro\'yxati</h3>' + (mids.length ? '<button class="btn sm danger" id="rClr">Ro\'yxatni tozalash</button>' : '') + '</div>' +
      '<div class="vlist">' + (mids.length ? mids.slice(0, 200).map((id) => { const w = byId.get(id); return '<div class="vrow"><div class="h">' + esc(w.hanzi) + '</div><div class="m"><div><b>' + esc(w.pinyin) + '</b><span class="u">' + esc(MN(w)) + '</span></div><div class="tags"><span class="badge gray">HSK ' + w.level + '</span><span class="badge" style="background:var(--bad-soft);color:var(--bad)">xato: ' + ST.mistakes[id] + '</span></div></div><div class="acts"><button data-say="' + esc(w.hanzi) + '">' + IC.spk + '</button></div></div>'; }).join('') : '<div class="empty">Bo\'sh</div>') + '</div>';
    $('#rDue', v).onclick = () => startDrill('due', { level: null, label: '📅 Bugungi takrorlash' });
    const rg = $('#rGame', v); rg.onclick = () => startGame({ ids: mids, level: null, lessons: [], types: { w: true, n: true, g: true }, mode: S.mode === 'listen' ? 'meaning' : S.mode, size: S.size, teams: false, mistakesOnly: true, label: 'Xato so\'zlar' });
    $('#rFlash', v).onclick = () => { FL = { list: shuffle(mids).slice(0, 20), i: 0, known: 0, flipped: false, title: 'Xato so\'zlar' }; render(); };
    $('#rLvGo', v).onclick = () => { const L = +$('#rLv', v).value; FL = { list: shuffle(levelWords(L).filter((w) => MN(w))).slice(0, 20).map((w) => w.id), i: 0, known: 0, flipped: false, title: 'HSK ' + L }; render(); };
    const clr = $('#rClr', v); if (clr) clr.onclick = async () => { if (await confirmBox('Ro\'yxatni tozalash', 'Barcha xato so\'zlar hisobi o\'chiriladi.', 'Tozalash', true)) { ST.mistakes = {}; saveST(); render(); } };
    $$('[data-say]', v).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
  }
  function drawFlash(v) {
    if (FL.i >= FL.list.length) {
      v.innerHTML = '<div class="flash-wrap card-ui" style="text-align:center"><h2>Takrorlash tugadi</h2><p class="muted">' + FL.list.length + ' ta so\'zdan ' + FL.known + ' tasini bildingiz.</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="fBack">Orqaga</button><button class="btn primary" id="fAgain">Yana bir bor</button></div></div>';
      $('#fBack', v).onclick = () => { FL = null; render(); };
      $('#fAgain', v).onclick = () => { FL = Object.assign(FL, { list: shuffle(FL.list), i: 0, known: 0, flipped: false }); render(); };
      return;
    }
    const w = byId.get(FL.list[FL.i]);
    if (!w) { FL.i++; return drawFlash(v); }
    v.innerHTML = '<div class="flash-wrap"><div class="game-head"><button class="icon-btn" id="fX">' + IC.back + '</button><div class="title"><b>' + esc(FL.title) + '</b><span>' + (FL.i + 1) + ' / ' + FL.list.length + '</span></div><button class="icon-btn" id="fSay">' + IC.spk + '</button></div>' +
      '<div class="progress"><i style="width:' + (FL.i / FL.list.length) * 100 + '%"></i></div>' +
      '<div class="flash' + (FL.flipped ? ' flipped' : '') + '" id="fCard"><div class="inner"><div class="face"><div class="f-han">' + esc(w.hanzi) + '</div><div class="hint">Bosing — tarjimasini ko\'rish</div></div>' +
      '<div class="face b2"><div class="f-han" style="font-size:44px">' + esc(w.hanzi) + '</div><div class="f-py" style="font-size:20px">' + esc(w.pinyin) + '</div><div class="f-uz" style="font-size:22px;margin-top:14px">' + esc(w.uz || '') + '</div><div class="f-en" style="font-size:15px">' + esc(w.en || '') + '</div>' + dogImg(w) + '</div></div></div>' +
      '<div class="row" style="justify-content:center"><button class="btn lg danger" id="fNo">← Bilmayman</button><button class="btn lg primary" id="fYes">Bilaman →</button></div><p class="small muted" style="text-align:center">Telefonda: kartani o\'ngga suring — bilaman, chapga — bilmayman</p></div>';
    $('#fX', v).onclick = () => { FL = null; render(); };
    $('#fSay', v).onclick = () => speakBtn(w.hanzi);
    const fc = $('#fCard', v);
    let sx = null, sy = 0, moved = false;
    fc.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; moved = false; });
    fc.addEventListener('pointermove', (e) => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - sy)) { moved = true; fc.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / 25 + 'deg)'; fc.style.transition = 'none'; } });
    const endSwipe = (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; fc.style.transition = 'transform .25s'; fc.style.transform = ''; if (moved && Math.abs(dx) > 90) next(dx > 0); };
    fc.addEventListener('pointerup', endSwipe); fc.addEventListener('pointercancel', () => { sx = null; fc.style.transform = ''; });
    fc.onclick = () => { if (moved) { moved = false; return; } FL.flipped = !FL.flipped; fc.classList.toggle('flipped', FL.flipped); if (FL.flipped) speak(w); };
    const next = (ok) => {
      if (ok) { addActivity({ pairs: 1, xp: 5 }); FL.known++; ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1); setDue(w.id); if (ST.mistakes[w.id]) { ST.mistakes[w.id]--; if (ST.mistakes[w.id] <= 0) delete ST.mistakes[w.id]; } ST.learned[w.id] = 1; }
      else { ST.box[w.id] = 1; setDue(w.id); ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; }
      saveST(); FL.i++; FL.flipped = false; drawFlash(v);
    };
    $('#fNo', v).onclick = () => next(false);
    $('#fYes', v).onclick = () => next(true);
  }

  /* ================= Import / Eksport ================= */
  const PY_TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i;
  function knownIndex() { const m = new Map(); words.forEach((w) => { if (!m.has(w.hanzi)) m.set(w.hanzi, []); m.get(w.hanzi).push(w); }); return m; }
  function fillFromKnown(e, known) {
    const list = known.get(e.hanzi); if (!list) return false;
    const best = list.find((w) => w.level === e.level && (!e.pinyin || fold(w.pinyin) === fold(e.pinyin))) || list.find((w) => !e.pinyin || fold(w.pinyin) === fold(e.pinyin)) || list[0];
    let used = false;
    if (!e.pinyin && best.pinyin) { e.pinyin = best.pinyin; used = true; }
    if (!e.uz && best.uz) { e.uz = best.uz; used = true; }
    if (!e.en && best.en) { e.en = best.en; used = true; }
    if ((!e.type || e.type === 'w') && best.type !== 'w') e.type = best.type;
    return used;
  }
  function parseTXT(text, defLevel) {
    const known = knownIndex(), out = [], bad = [];
    let level = null, lesson = null, filled = 0;
    text.replace(/^﻿/, '').split(/\r?\n/).forEach((raw, idx) => {
      const line = raw.trim(), no = idx + 1;
      if (!line || /^(#|\/\/)/.test(line)) return;
      let m;
      if ((m = line.match(/^[=\-#\s]*HSK\s*([1-9])\b[\s=\-#]*$/i))) { level = Math.min(6, +m[1]); lesson = null; return; }
      if ((m = line.match(/^(\d+)\s*[-–.]?\s*(dars|to'plam|to‘plam|lesson|урок)\b/i)) || (m = line.match(/^(?:dars|lesson|урок)\s*(\d+)/i)) || (m = line.match(/^第\s*(\d+)\s*课/))) { lesson = +m[1]; return; }
      const e = { hanzi: '', pinyin: '', uz: '', en: '', level: level || null, lessons: lesson ? [lesson] : [], type: 'w' };
      let parts = null;
      if (line.includes('|')) parts = line.split('|');
      else if (line.includes('\t')) parts = line.split('\t');
      if (parts) {
        parts = parts.map((s) => s.trim());
        e.hanzi = parts[0]; e.pinyin = parts[1] || ''; e.uz = parts[2] || ''; e.en = parts[3] || '';
        if (parts[4] && /^[1-6]$/.test(parts[4])) e.level = +parts[4];
        if (parts[5]) { const ls = parts[5].split(/[,\s;]+/).map(Number).filter((x) => x > 0); if (ls.length) e.lessons = ls; }
        if (parts[6] && /^[wng]$/.test(parts[6])) e.type = parts[6];
        else if (parts[4] && /^[wng]$/.test(parts[4])) e.type = parts[4];
      } else if ((m = line.match(/^(.+?)\s+[-–—=:]\s+(.+)$/)) && CJK.test(m[1])) {
        const left = m[1].trim(), mm = left.match(/^([^\sA-Za-z(（\[]+)\s*[(（\[]?\s*([^)）\]]*)[)）\]]?$/);
        e.hanzi = mm ? mm[1] : left; e.pinyin = mm ? mm[2].trim() : ''; e.uz = m[2].trim();
      } else if (/^[㐀-鿿豈-﫿…·.、]+$/.test(line)) {
        e.hanzi = line;
      } else if ((m = line.match(/^([㐀-鿿豈-﫿…]+)\s+(.+)$/))) {
        e.hanzi = m[1];
        const toks = m[2].split(/\s+/); const py = [];
        while (toks.length && (PY_TONE.test(toks[0]) || /^[a-z]+[1-5]$/i.test(toks[0]))) py.push(toks.shift());
        e.pinyin = py.join(' '); e.uz = toks.join(' ');
      } else { bad.push({ no, line, why: 'Xitoycha so\'z topilmadi' }); return; }
      if (!e.hanzi || !CJK.test(e.hanzi)) { bad.push({ no, line, why: 'Birinchi ustunda xitoycha so\'z yo\'q' }); return; }
      if (e.hanzi.includes('…')) e.type = 'g';
      if (!e.level) e.level = defLevel;
      if ((!e.pinyin || (!e.uz && !e.en)) && fillFromKnown(e, known)) filled++;
      if (!e.uz && !e.en) { bad.push({ no, line, why: 'Tarjima yo\'q va bazada topilmadi' }); return; }
      if (!e.lessons.length) e.lessons = [1];
      out.push(e);
    });
    return { entries: out, bad, filled };
  }
  function parseJSON(text, defLevel) {
    const known = knownIndex(), out = [], bad = [];
    let data;
    try { data = JSON.parse(text.replace(/^﻿/, '')); } catch (e) { return { entries: [], bad: [{ no: 0, line: '', why: 'JSON xato: ' + e.message }], filled: 0 }; }
    let arr = Array.isArray(data) ? data : (data.entries || data.vocabulary || data.words || data.items || null);
    if (!arr && data.rows && data.fields) arr = data.rows.map((r) => { const o = {}; data.fields.forEach((f, i) => (o[f] = r[i])); return o; });
    if (!Array.isArray(arr)) return { entries: [], bad: [{ no: 0, line: '', why: 'JSON ichida so\'zlar ro\'yxati topilmadi' }], filled: 0 };
    const fileLevel = data.level || null;
    let filled = 0;
    arr.forEach((o, i) => {
      if (!o || typeof o !== 'object') { bad.push({ no: i + 1, line: String(o), why: 'Obyekt emas' }); return; }
      const pick = (...ks) => { for (const k of ks) if (o[k] != null && o[k] !== '') return String(o[k]).trim(); return ''; };
      const e = {
        hanzi: pick('hanzi', 'chinese', 'word', 'simplified', 'zh', 'character'),
        pinyin: pick('pinyin', 'py'),
        uz: pick('uz', 'translation_uz', 'uzbek', 'uzb'),
        en: pick('en', 'english', 'translation', 'meaning', 'definition'),
        level: +(o.level || o.hsk || o.hsk_level || fileLevel || 0) || null,
        lessons: Array.isArray(o.lessons) ? o.lessons.map(Number).filter((x) => x > 0) : (o.lesson ? [+o.lesson] : []),
        type: /^[wng]$/.test(o.type || '') ? o.type : 'w'
      };
      if (e.level) e.level = Math.max(1, Math.min(6, e.level));
      if (!e.hanzi || !CJK.test(e.hanzi)) { bad.push({ no: i + 1, line: JSON.stringify(o).slice(0, 80), why: 'Xitoycha so\'z yo\'q' }); return; }
      if (e.hanzi.includes('…')) e.type = 'g';
      if (!e.level) e.level = defLevel;
      if ((!e.pinyin || (!e.uz && !e.en)) && fillFromKnown(e, known)) filled++;
      if (!e.uz && !e.en) { bad.push({ no: i + 1, line: e.hanzi, why: 'Tarjima yo\'q' }); return; }
      if (!e.lessons.length) e.lessons = [1];
      out.push(e);
    });
    return { entries: out, bad, filled };
  }
  const pyKey = (p) => String(p || '').normalize('NFC').toLowerCase().replace(/[\s'’\-·]/g, '');
  const wkey = (e) => e.level + '|' + e.hanzi + '|' + pyKey(e.pinyin);
  function dedupeImport(list) {
    const m = new Map();
    list.forEach((e) => {
      const k = wkey(e);
      if (!m.has(k)) m.set(k, Object.assign({}, e, { lessons: e.lessons.slice() }));
      else { const x = m.get(k); e.lessons.forEach((l) => { if (!x.lessons.includes(l)) x.lessons.push(l); }); if (!x.uz && e.uz) x.uz = e.uz; if (!x.en && e.en) x.en = e.en; }
    });
    return Array.from(m.values());
  }
  async function applyImport(list, mode) {
    list = dedupeImport(list);
    const exist = new Map(words.map((w) => [wkey(w), w]));
    let added = 0, updated = 0, skipped = 0, removed = 0;
    const puts = [];
    if (mode === 'replace') {
      const lvls = new Set(list.map((e) => e.level));
      const del = words.filter((w) => lvls.has(w.level));
      const userDel = del.filter((w) => !baseIds.has(w.id)).map((w) => w.id);
      const baseDel = del.filter((w) => baseIds.has(w.id)).map((w) => ({ id: w.id, deleted: true }));
      if (userDel.length) await HSKStore.remove(userDel);
      if (baseDel.length) await HSKStore.put(baseDel);
      removed = del.length; exist.clear();
    }
    let nid = nextId();
    list.forEach((e) => {
      const x = exist.get(wkey(e));
      if (x) {
        if (mode === 'update') {
          const r = clean(x);
          if (e.uz) r.uz = e.uz; if (e.en) r.en = e.en; if (e.pinyin) r.pinyin = e.pinyin;
          e.lessons.forEach((l) => { if (!r.lessons.includes(l)) r.lessons.push(l); });
          r.src = baseIds.has(r.id) ? 'edited' : 'user'; puts.push(r); updated++;
        } else skipped++;
      } else {
        puts.push(Object.assign(clean(Object.assign({}, e, { id: nid++ })), { src: 'user' })); added++;
      }
    });
    LS.set('hskm_nextid', nid + 1);
    for (let i = 0; i < puts.length; i += 500) await HSKStore.put(puts.slice(i, i + 500));
    await loadWords();
    return { added, updated, skipped, removed };
  }
  function exportJSON(lv) {
    const list = lv ? levelWords(lv) : words;
    const data = { app: 'HSK Xotira O\'yini', format: 1, exported_at: new Date().toISOString(), count: list.length, entries: list.map(clean) };
    download('hsk-lugat' + (lv ? '-hsk' + lv : '') + '-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(data, null, 1), 'application/json');
  }
  function exportTXT(lv) {
    const lines = ['# HSK Xotira O\'yini — lug\'at eksporti (' + new Date().toISOString().slice(0, 10) + ')', '# Format: iyeroglif|pinyin|o\'zbekcha|inglizcha|tur (w=so\'z, n=ism, g=grammatika)', ''];
    (lv ? [lv] : LEVELS).forEach((L) => {
      const ws = levelWords(L); if (!ws.length) return;
      lines.push('===== HSK ' + L + ' =====', '');
      lessonsOf(L).forEach(([l]) => {
        lines.push(l + '-' + lessonWord(L));
        ws.filter((w) => w.lessons.includes(l)).forEach((w) => lines.push([w.hanzi, w.pinyin, w.uz, w.en].map((s) => String(s || '').replace(/\|/g, '/')).join('|') + (w.type !== 'w' ? '|' + w.type : '')));
        lines.push('');
      });
    });
    download('hsk-lugat' + (lv ? '-hsk' + lv : '') + '-' + new Date().toISOString().slice(0, 10) + '.txt', lines.join('\n'));
  }
  async function vData(v) {
    const est = await HSKStore.estimate();
    const rows = LEVELS.map((L) => {
      const ws = levelWords(L);
      const user = ws.filter((w) => w.src === 'user').length, ed = ws.filter((w) => w.src === 'edited').length;
      const del = Array.from(changesMap.values()).filter((c) => c.deleted && baseRowLevel(c.id) === L).length;
      return '<tr><td><b>HSK ' + L + '</b></td><td>' + ws.length + '</td><td>' + ws.filter((w) => w.uz).length + '</td><td>' + user + '</td><td>' + ed + '</td><td>' + del + '</td></tr>';
    }).join('');
    v.innerHTML =
      '<div class="section-title" style="margin-top:4px"><h2>Ma\'lumotlar</h2></div>' +
      '<div class="card-ui"><h3>Lug\'at bazasi</h3><div style="overflow:auto;margin-top:8px"><table class="counts"><tr><th>Daraja</th><th>Jami</th><th>O\'zbekcha</th><th>Qo\'shilgan</th><th>Tahrirlangan</th><th>O\'chirilgan</th></tr>' + rows + '</table></div>' +
      '<p class="small muted" style="margin:10px 0 0">Saqlash joyi: <b>' + (HSKStore.mode === 'idb' ? 'IndexedDB' : 'localStorage (zaxira rejim)') + '</b>' + (est && est.usage != null ? ' · ishlatilgan: ' + (est.usage / 1048576).toFixed(1) + ' MB' : '') + '. Asl baza o\'zgarmaydi — barcha tahrirlar alohida saqlanadi.</p></div>' +
      '<div class="grid2" style="margin-top:14px">' +
      '<div class="card-ui"><h3>Import</h3><p class="small muted" style="margin:4px 0 12px">TXT: <code>===== HSK 1 =====</code>, <code>1-dars</code> sarlavhalari va har qatorda <code>汉字|pinyin|o\'zbekcha|inglizcha</code>. Faqat iyeroglif yozilsa, tarjima bazadan olinadi. JSON: obyektlar ro\'yxati (hanzi, pinyin, uz, en, level, lessons).</p>' +
      '<div class="dz" id="dz">Faylni shu yerga tashlang yoki <b>tanlash uchun bosing</b><br><span class="small">.txt yoki .json</span></div><input type="file" id="fIn" accept=".txt,.json,.csv,.tsv,text/plain,application/json" class="hidden"></div>' +
      '<div class="card-ui"><h3>Eksport</h3><p class="small muted" style="margin:4px 0 12px">Lug\'atni zaxira nusxa sifatida yuklab oling yoki boshqa qurilmaga ko\'chiring.</p>' +
      '<label class="field">Qaysi qism<select class="input" id="exLv"><option value="0">Butun lug\'at (' + words.length + ')</option>' + LEVELS.map((L) => '<option value="' + L + '">HSK ' + L + ' (' + levelWords(L).length + ')</option>').join('') + '</select></label>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="exJ">' + IC.down + ' JSON</button><button class="btn" id="exT">' + IC.down + ' TXT</button></div></div>' +
      '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>Asl bazani tiklash</h3><p class="small muted" style="margin:4px 0 12px">Barcha qo\'shilgan, tahrirlangan va o\'chirilgan so\'zlar bekor qilinadi. Statistika saqlanib qoladi.</p><button class="btn danger" id="reset" ' + (changesMap.size ? '' : 'disabled') + '>' + IC.redo + ' Asl holatga qaytarish (' + changesMap.size + ' o\'zgarish)</button></div>';
    const dz = $('#dz', v), fi = $('#fIn', v);
    dz.onclick = () => fi.click();
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); };
    dz.ondragleave = () => dz.classList.remove('over');
    dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) importFile(f); };
    fi.onchange = () => { if (fi.files[0]) importFile(fi.files[0]); fi.value = ''; };
    $('#exJ', v).onclick = () => exportJSON(+$('#exLv', v).value);
    $('#exT', v).onclick = () => exportTXT(+$('#exLv', v).value);
    $('#reset', v).onclick = async () => {
      if (!(await confirmBox('Asl bazani tiklash', changesMap.size + ' ta o\'zgarish butunlay o\'chiriladi. Kerak bo\'lsa, avval eksport qilib oling.', 'Tiklash', true))) return;
      await HSKStore.clear(); await loadWords(); toast('Asl baza tiklandi', 'ok'); render();
    };
  }
  function baseRowLevel(id) { if (!baseRowLevel.m) { baseRowLevel.m = new Map(window.HSK_BASE.rows.map((r) => [r[0], r[5]])); } return baseRowLevel.m.get(id); }
  function importFile(file) {
    if (file.size > 30 * 1048576) return toast('Fayl juda katta (30 MB dan ortiq)', 'bad');
    const rd = new FileReader();
    rd.onerror = () => toast('Faylni o\'qib bo\'lmadi', 'bad');
    rd.onload = () => {
      const text = String(rd.result);
      const isJSON = /\.json$/i.test(file.name) || /^\s*[\[{]/.test(text);
      const m = modal('<h2>Import: ' + esc(file.name) + '</h2>' +
        '<label class="field" style="margin-top:10px">Darajasi ko\'rsatilmagan so\'zlar uchun<select class="input" id="iLv">' + LEVELS.map((L) => '<option value="' + L + '">HSK ' + L + '</option>').join('') + '</select></label>' +
        '<div id="iSum" style="margin-top:12px"></div>' +
        '<label class="field" style="margin-top:12px">Mavjud so\'zlar bilan nima qilinsin?<select class="input" id="iMode"><option value="merge">Birlashtirish — takrorlarni o\'tkazib yuborish</option><option value="update">Takrorlarning tarjimasini yangilash</option><option value="replace">Fayldagi darajalarni to\'liq almashtirish</option></select></label>' +
        '<div class="actions"><button class="btn" data-a="c">Bekor qilish</button><button class="btn primary" data-a="ok">Import qilish</button></div>', { sticky: true });
      let res;
      const parse = () => {
        const lv = +$('#iLv', m.el).value;
        res = isJSON ? parseJSON(text, lv) : parseTXT(text, lv);
        const uniq = dedupeImport(res.entries);
        const exist = new Set(words.map(wkey));
        const dup = uniq.filter((e) => exist.has(wkey(e))).length;
        const byLv = {}; uniq.forEach((e) => (byLv[e.level] = (byLv[e.level] || 0) + 1));
        $('#iSum', m.el).innerHTML = '<div class="res-grid"><div><b>' + uniq.length + '</b><span>o\'qilgan yozuv' + (res.entries.length !== uniq.length ? ' (' + res.entries.length + ' qatordan)' : '') + '</span></div><div><b>' + (uniq.length - dup) + '</b><span>yangi so\'z</span></div><div><b>' + dup + '</b><span>bazada bor (takror)</span></div><div><b>' + res.bad.length + '</b><span>xato / to\'liq emas</span></div></div>' +
          '<p class="small muted">Darajalar bo\'yicha: ' + (Object.keys(byLv).map((k) => 'HSK ' + k + ' — ' + byLv[k]).join(', ') || '—') + (res.filled ? ' · ' + res.filled + ' ta so\'zning pinyin/tarjimasi bazadan to\'ldirildi' : '') + '</p>' +
          (res.bad.length ? '<div class="report">' + res.bad.slice(0, 300).map((b) => (b.no ? b.no + '-qator: ' : '') + esc(b.line) + '  →  ' + esc(b.why)).join('\n') + (res.bad.length > 300 ? '\n… yana ' + (res.bad.length - 300) + ' ta' : '') + '</div>' : '');
        m.el.querySelector('[data-a="ok"]').disabled = !uniq.length;
      };
      $('#iLv', m.el).onchange = parse; parse();
      m.el.querySelector('[data-a="c"]').onclick = () => m.close();
      m.el.querySelector('[data-a="ok"]').onclick = async () => {
        const mode = $('#iMode', m.el).value;
        if (mode === 'replace') {
          const lvls = Array.from(new Set(res.entries.map((e) => e.level))).sort();
          const n = words.filter((w) => lvls.includes(w.level)).length;
          if (!(await confirmBox('Darajani almashtirish', 'HSK ' + lvls.join(', ') + ' dagi ' + n + ' ta mavjud so\'z o\'chirilib, fayldagilar bilan almashtiriladi. Asl bazani keyin "Asl holatga qaytarish" orqali tiklash mumkin.', 'Almashtirish', true))) return;
        }
        const btn = m.el.querySelector('[data-a="ok"]'); btn.disabled = true; btn.textContent = 'Saqlanmoqda…';
        try {
          const r = await applyImport(res.entries, mode);
          m.close();
          toast('Import: ' + r.added + ' yangi, ' + r.updated + ' yangilandi, ' + r.skipped + ' takror o\'tkazib yuborildi' + (r.removed ? ', ' + r.removed + ' almashtirildi' : ''), 'ok');
          render();
        } catch (e) { btn.disabled = false; btn.textContent = 'Import qilish'; toast('Saqlashda xato: ' + e.message, 'bad'); }
      };
    };
    rd.readAsText(file, 'utf-8');
  }

  /* ================= Sozlamalar ================= */
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (['settings', 'home'].includes(route().name)) render(); });
  function vSettings(v) {
    const swOn = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    const isFile = location.protocol === 'file:';
    const srcs = [
      ['google', 'Google (tavsiya)', 'Eng tabiiy ovoz. Internet yo\'q bo\'lsa — qurilma ovozi'],
      ['auto', 'Avto', 'Google → Youdao → qurilma ovozi (qaysi biri ishlasa)'],
      ['youdao', 'Youdao', 'Xitoy lug\'ati ovozi. Internet kerak'],
      ['browser', 'Qurilma ovozi', 'Internetsiz ishlaydi. Sifati qurilmaga bog\'liq']
    ];
    v.innerHTML =
      '<div class="section-title" style="margin-top:4px"><h2>Sozlamalar</h2></div>' + accountCardHTML().replace('margin-top:18px', 'margin:0 0 14px') +
      '<div class="grid2">' +
      '<div class="card-ui"><h3>Ko\'rinish</h3>' +
      '<p class="small muted" style="margin:10px 0 6px">Interfeys tili</p><div class="seg" id="sUi" data-noi18n>' + (window.HSKI18N ? HSKI18N.LANGS : [['uz', 'O\'zbekcha']]).map((l) => '<button data-l="' + l[0] + '">' + l[1] + '</button>').join('') + '</div><p class="small muted" style="margin:6px 0 0">So\'z ma\'nolari o\'zbekcha va inglizcha beriladi; ingliz tilida inglizcha ma\'no ko\'rsatiladi.</p>' +
      '<p class="small muted" style="margin:10px 0 6px">Mavzu</p><div class="seg" id="sTheme"><button data-v="auto">Avto</button><button data-v="light">Yorug\'</button><button data-v="dark">Qorong\'i</button></div>' +
      '<p class="small muted" style="margin:14px 0 6px">Tarjima kartasida</p><div class="seg" id="sLang"><button data-v="both">O\'zbekcha + inglizcha</button><button data-v="uz">O\'zbekcha</button><button data-v="en">Inglizcha</button></div>' +
      '<label class="switch" style="margin-top:8px"><div><div class="t">Pinyinni ko\'rsatish</div><div class="d">O\'yin davomida ham yoqib-o\'chirish mumkin</div></div><span class="toggle"><input type="checkbox" id="sPy"><span></span></span></label></div>' +
      '<div class="card-ui"><h3>Ovoz</h3><div id="sSrc" style="display:grid;gap:8px;margin-top:10px"></div>' +
      '<label class="field" style="margin-top:12px">Qurilma ovozi<select class="input" id="sVoice"></select></label>' +
      '<label class="row small muted" style="margin-top:6px;gap:6px"><input type="checkbox" id="sAllV"> barcha tillardagi ovozlarni ko\'rsatish</label>' +
      '<label class="field" style="margin-top:12px">Tezlik: <span id="sRateV"></span><input type="range" id="sRate" min="0.5" max="1.3" step="0.05"></label>' +
      '<div class="row" style="margin-top:10px"><button class="btn" id="sTest">' + IC.spk + ' Sinab ko\'rish: 你好，我是学生</button><span class="small muted" id="sTestR"></span></div>' +
      '<label class="switch" style="margin-top:6px"><div><div class="t">Juft topilganda o\'qish</div></div><span class="toggle"><input type="checkbox" id="sMatch"><span></span></span></label>' +
      '<label class="switch"><div><div class="t">Karta ochilganda o\'qish</div><div class="d">Iyeroglif kartasi ochilishi bilan</div></div><span class="toggle"><input type="checkbox" id="sFlip"><span></span></span></label>' +
      '<label class="switch"><div><div class="t">Ovozni o\'chirish</div></div><span class="toggle"><input type="checkbox" id="sMute"><span></span></span></label></div>' +
      '<div class="card-ui"><h3>Internetsiz ishlash</h3>' +
      '<p class="small" style="margin:10px 0">' + (swOn ? '✅ Oflayn rejim faol: ilova va lug\'at internetsiz ochiladi. Bir marta eshitilgan Google/Youdao ovozlari ham saqlanadi.' : isFile ? '⚠️ Ilova fayl sifatida ochilgan. O\'yin, lug\'at va saqlash internetsiz ishlaydi, ovoz esa internet bo\'lsa Google orqali, bo\'lmasa qurilma ovozi bilan chiqadi. To\'liq oflayn rejim (ovozlarni saqlash, ilovani o\'rnatish) uchun ilovani https sayt (masalan GitHub Pages) orqali oching.' : '⏳ Oflayn rejim tayyorlanmoqda — sahifani bir marta yangilang.') + '</p>' +
      (swOn ? '<label class="field">Ovozlarni oldindan saqlash<select class="input" id="pfLv">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '">HSK ' + L + ' (' + levelWords(L).length + ' ta)</option>').join('') + '</select></label><div class="row" style="margin-top:10px"><button class="btn" id="pfGo">' + IC.down + ' Yuklab olish</button><span class="small muted" id="pfR"></span></div><div class="progress" style="margin-top:10px"><i id="pfBar" style="width:0"></i></div><p class="small muted">Google ovozlari yuklanadi. Ko\'p joy egallashi mumkin — avval o\'zingizga kerakli darajani tanlang.</p>' : '') +
      (installEvt ? '<button class="btn primary" id="inst" style="margin-top:10px">Ilovani o\'rnatish</button>' : '') + '</div>' +
      '<div class="card-ui"><h3>🔔 Kunlik eslatma</h3><p class="small muted" style="margin:8px 0 4px">Ixtiyoriy. Belgilangan vaqtgacha mashq qilmagan bo\'lsangiz, eslatadi.</p><p class="small" style="margin:0 0 6px">🎁 Yoqsangiz Doggy\'ga <b>Oltin qo\'ng\'iroqcha</b> va <b>Pochtachi kaptar</b> sovg\'a qilinadi. O\'chirsangiz — olib qo\'yiladi.</p>' +
      '<label class="switch"><div><div class="t">Eslatmani yoqish</div></div><span class="toggle"><input type="checkbox" id="remOn"><span></span></span></label>' +
      '<label class="field" style="margin-top:8px">Vaqt<input type="time" class="input" id="remT" style="max-width:160px"></label>' +
      '<p class="small" id="remS" style="margin:10px 0 0"></p></div>' +
      '<div class="card-ui"><h3>✈️ Telegram kanal</h3><p class="small muted" style="margin:8px 0 12px">Har kuni yangi HSK so\'zlari, misollar va kechki viktorina.</p><a class="btn primary" href="' + TG_URL + '" target="_blank" rel="noopener">@xiaogou_hsk kanaliga o\'tish</a></div>' +
      '<div class="card-ui"><h3>👩‍🏫 O\'qituvchi paneli</h3><p class="small muted" style="margin:8px 0 12px">Guruhlar, o\'quvchilar natijalari, eng ko\'p xato qilingan so\'zlar va uyga vazifalar. Laoshi Zhuli login-paroli bilan kiriladi.</p><a class="btn" href="#teacher">Panelni ochish</a></div>' +
      '<div class="card-ui"><h3>Lug\'at ma\'lumotlari</h3><p class="small muted" style="margin:8px 0 12px">TXT/JSON import va eksport, so\'z bazasini tiklash.</p><button class="btn" id="goData">' + IC.up + ' Ma\'lumotlar bo\'limi</button></div>' +
      '<div class="card-ui"><h3>Statistika (' + esc(me() ? me().name : '') + ')</h3><p class="small muted" style="margin:8px 0 12px">' + ST.games + ' ta o\'yin, ' + Object.keys(ST.learned).length + ' ta o\'rganilgan juft, ' + Object.keys(ST.best).length + ' ta rekord, ' + mistakeIds().length + ' ta xato so\'z.</p>' +
      '<div class="row"><button class="btn danger" id="stClr">Statistikani tozalash</button></div>' +
      (ST.history.length ? '<h3 style="margin-top:16px">So\'nggi o\'yinlar</h3><div class="wordlist">' + ST.history.slice(0, 12).map((h) => '<div class="wl-item"><div style="flex:1"><b>' + (h.level ? 'HSK ' + h.level : 'Aralash') + '</b> · ' + (SIZES[h.size] ? SIZES[h.size].name : '') + ' · ' + (MODES[h.mode] ? MODES[h.mode].short : '') + '<div class="small muted">' + new Date(h.d).toLocaleString() + '</div></div><div class="small">' + h.moves + ' yurish · ' + fmtTime(h.secs) + ' · ' + h.acc + '%</div></div>').join('') + '</div>' : '') +
      '</div></div>' +
      '<p class="small muted" style="text-align:center;margin-top:20px">HSK Xotira O\'yini · baza ' + esc(window.HSK_BASE.version) + ' · ' + words.length + ' so\'z</p>' + aboutCardHTML() + '';
    const seg = (id, key) => { const el = $('#' + id, v); $$('button', el).forEach((b) => { b.classList.toggle('active', S[key] === b.dataset.v); b.onclick = () => { S[key] = b.dataset.v; saveS(); if (key === 'theme') applyTheme(); render(); }; }); };
    seg('sTheme', 'theme'); seg('sLang', 'cardLang');
    const sw = (id, key, inv) => { const el = $('#' + id, v); el.checked = inv ? !S[key] : !!S[key]; el.onchange = () => { S[key] = inv ? !el.checked : el.checked; saveS(); }; };
    sw('sPy', 'showPinyin'); sw('sMatch', 'speakOnMatch'); sw('sFlip', 'speakOnFlip'); sw('sMute', 'muted');
    const src = $('#sSrc', v);
    srcs.forEach(([k, n, d]) => {
      const lab = document.createElement('label');
      lab.className = 'size-opt'; lab.style.textAlign = 'left'; lab.style.display = 'flex'; lab.style.gap = '10px'; lab.style.alignItems = 'center';
      lab.innerHTML = '<input type="radio" name="src" value="' + k + '" ' + (S.audioSource === k ? 'checked' : '') + '><div><b style="font-size:15px">' + n + '</b><span>' + d + '</span></div>';
      lab.classList.toggle('active', S.audioSource === k);
      lab.querySelector('input').onchange = () => { S.audioSource = k; saveS(); $$('label', src).forEach((l) => l.classList.toggle('active', l.querySelector('input').checked)); };
      src.appendChild(lab);
    });
    const vs = $('#sVoice', v), allV = $('#sAllV', v);
    const fillV = () => {
      const list = HSKAudio.voices(allV.checked);
      if (!HSKAudio.hasTTS) { vs.innerHTML = '<option>Bu brauzerda nutq sintezi yo\'q</option>'; vs.disabled = true; return; }
      vs.innerHTML = '<option value="">Avtomatik (zh-CN)</option>' + list.map((x) => '<option value="' + esc(x.voiceURI) + '">' + esc(x.name) + ' — ' + esc(x.lang) + (x.localService ? ' · oflayn' : ' · onlayn') + '</option>').join('');
      if (!list.length && !allV.checked) vs.innerHTML += '<option disabled>Xitoycha ovoz topilmadi — qurilma sozlamalaridan o\'rnating</option>';
      vs.value = S.voiceURI || '';
    };
    allV.onchange = fillV; fillV();
    document.addEventListener('hsk-voices', fillV, { once: true });
    vs.onchange = () => { S.voiceURI = vs.value; saveS(); };
    const rate = $('#sRate', v), rv = $('#sRateV', v);
    rate.value = S.rate; rv.textContent = Number(S.rate).toFixed(2) + '×';
    rate.oninput = () => { S.rate = +rate.value; rv.textContent = S.rate.toFixed(2) + '×'; saveS(); };
    $('#sTest', v).onclick = async () => {
      $('#sTestR', v).textContent = '…';
      const r = await HSKAudio.speak('你好，我是学生', { force: true, muted: false });
      $('#sTestR', v).textContent = r ? 'Manba: ' + ({ google: 'Google', youdao: 'Youdao', browser: 'qurilma ovozi' }[r]) : 'Ovoz chiqmadi — boshqa manbani tanlang';
    };
    $('#stClr', v).onclick = async () => { if (await confirmBox('Statistikani tozalash', 'O\'yinlar soni, rekordlar, o\'rganilgan so\'zlar va xatolar ro\'yxati o\'chiriladi. Lug\'at o\'zgarmaydi.', 'Tozalash', true)) { ST = freshStats(); saveST(); toast('Statistika tozalandi', 'ok'); render(); } };
    $('#goData', v).onclick = () => go('data');
    const remOn = $('#remOn', v), remT = $('#remT', v), remS = $('#remS', v), R0 = REM();
    remOn.checked = R0.on; remT.value = R0.time;
    const remUpd = async () => { remS.textContent = await reminderStatus(); };
    remOn.onchange = async () => { await setReminder(remOn.checked, remT.value); remUpd(); if (remOn.checked) toast('Eslatma har kuni ' + remT.value + ' da', 'ok'); notifReward(true); };
    remT.onchange = async () => { await setReminder(remOn.checked, remT.value); remUpd(); };
    remUpd();
    const inst = $('#inst', v); if (inst) inst.onclick = async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; render(); };
    const pf = $('#pfGo', v);
    if (pf) {
      let ctrl = null;
      pf.onclick = async () => {
        if (ctrl) { ctrl.abort(); return; }
        if (navigator.onLine === false) return toast('Yuklab olish uchun internet kerak', 'warn');
        const L = +$('#pfLv', v).value, texts = Array.from(new Set(levelWords(L).map((w) => w.hanzi)));
        ctrl = new AbortController(); pf.textContent = 'To\'xtatish';
        const src = S.audioSource === 'youdao' ? 'youdao' : 'google';
        const r = await HSKAudio.prefetch(texts, src, (d, n, f) => { const bar = $('#pfBar'); if (bar) bar.style.width = (d / n) * 100 + '%'; const t = $('#pfR'); if (t) t.textContent = d + ' / ' + n + (f ? ' · ' + f + ' xato' : ''); }, ctrl.signal);
        ctrl = null; if ($('#pfGo')) $('#pfGo').innerHTML = IC.down + ' Yuklab olish';
        toast('Ovozlar saqlandi: ' + (r.done - r.failed) + ' ta', r.failed ? 'warn' : 'ok');
      };
    }
  }


  /* ================= v1.6: Kirish (Zhuli kodi / login), sovg'alar, nishonlar ================= */
  /* 🏹 Doggy o'yinlari (o'zimizning boshqa saytimiz) shu yerdan ochilsa, kod so'ralmasin: faqat o'sha manzilga 3 daqiqalik bir martalik chipta beriladi, kod yuborilmaydi */
  const DGAMES = 'https://umidjon-userbot.github.io';
  async function dgTicket() {
    if (!AUTH.v) return null;
    if (!isStudentAuth()) return TP.pin ? sbRpc('dgame_ticket_t', { p_pin: TP.pin }) : null;
    const p = me(); if (!p || !p.zcode) return null;
    try { if (p.ztok) return await sbRpc('dgame_ticket_s', { p_tok: p.ztok }); } catch (e) { if (!/bad_session/.test(e.raw || '')) throw e; }
    const d = await studentAuth(p.zcode); if (d.sid !== p.sid) return null;   // eski sessiya tugagan bo'lsa — yangilanadi
    p.ztok = d.token; saveP(); return sbRpc('dgame_ticket_s', { p_tok: d.token });
  }
  window.addEventListener('message', async (e) => {
    if (e.origin !== DGAMES || !e.data || e.data.t !== 'doggy-hi' || !e.source) return;
    const k = await dgTicket().catch(() => null);
    e.source.postMessage(k ? { t: 'doggy-ok', k } : { t: 'doggy-no' }, DGAMES);
  });
  const AUTH = { get v() { return LS.get('hskm_auth', null); }, set v(x) { if (x) LS.set('hskm_auth', x); else { try { localStorage.removeItem('hskm_auth'); } catch (e) {} } } };
  const isStudentAuth = () => { const a = AUTH.v; return !!(a && a.type === 'student'); };
  function authed() {
    if (AUTH.v) return true;
    if (TP.pin) { AUTH.v = { type: 'teacher', at: Date.now() }; return true; }
    return false;
  }
  const OPEN_ROUTES = ['teacher', 'cert', 'parent', 'dc', 'dars'];
  // Pinyin jadvali kanal obunachilariga kodsiz ochiq; guruh testlari va laoshi bo'limlari yopiq qoladi
  function jdOpen(r) { return r.name === 'jadval' && !/^(hw-|yubor|natija)/.test(r.arg || ''); }
  async function sbInit() {
    await loadScript('js/vendor/supabase.js');
    if (!sbClient) sbClient = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 30 } } });
    return sbClient;
  }
  async function studentAuth(code) {
    if (navigator.onLine === false) throw new Error("Birinchi kirish uchun internet kerak");
    const c = await sbInit();
    const { data, error } = await c.functions.invoke('student-auth', { body: { code, dev: (()=>{try{let d=localStorage.getItem('ci.dev');if(!/^[A-Za-z0-9_-]{6,40}$/.test(d||'')){d=Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');localStorage.setItem('ci.dev',d)}return d}catch(e){return ''}})() } });
    if (error) {
      let m = '', J = {}; try { J = await error.context.json(); m = J.error; } catch (e) {}
      const mins = Math.max(1, Math.ceil((+J.wait || 900) / 60));
      throw Object.assign(new Error(m === 'bad_code' ? "Bunday kod topilmadi. Kodni o'qituvchingizdan tekshiring" + (J.left != null && J.left <= 7 ? ' (yana ' + J.left + ' ta urinish qoldi)' : '')
        : m === 'too_many' ? (J.wait && J.wait < 10 ? "Hozir ko'p o'quvchi kiryapti — bir necha soniyadan keyin qayta bosing" : "Juda ko'p noto'g'ri urinish. " + mins + " daqiqadan keyin qayta urinib ko'ring yoki ustozingizdan kodni so'rang")
        : m === 'guard' || m === 'server' || m === 'db' ? "Server hozir javob bermadi. Birozdan keyin qayta urinib ko'ring" : "Kirib bo'lmadi: " + (m || error.message)), { raw: m || 'net' });
    }
    return data;
  }
  function pickAttach(cands, name) {
    return new Promise((resolve) => {
      const m = modal('<h2>📱 Bu qurilmadagi natijalar</h2><p class="small muted">Salom, <b>' + esc(name) + '</b>! Bu qurilmada avvaldan profil bor. Qaysi biri sizniki bo\'lsa, tanlang — natijalari hisobingizga ulanadi.</p>' +
        '<div class="vlist" style="margin-top:10px">' + cands.map((x) => { const s2 = LS.get('hskm_stats_' + x.id, {}); return '<div class="vrow" data-pk="' + x.id + '" style="cursor:pointer"><div class="avatar">' + esc(x.avatar) + '</div><div class="m"><div class="u">' + esc(x.name) + '</div><div class="e">' + (s2.xp || 0) + ' XP · ' + Object.keys(s2.learned || {}).length + " so'z</div></div></div>"; }).join('') + '</div>' +
        '<div class="actions"><button class="btn" data-a="new">Bu meniki emas — yangidan</button></div>', { sticky: true, onClose: () => resolve(null) });
      m.el.querySelector('[data-a="new"]').onclick = () => m.close();
      $$('[data-pk]', m.el).forEach((r) => (r.onclick = () => { const x = cands.find((y) => y.id === r.dataset.pk); resolve(x); m.close(); }));
    });
  }
  async function studentLogin(code) {
    code = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4) throw new Error("Kodni to'liq kiriting (6 ta belgi)");
    const d = await studentAuth(code);
    let p = P.list.find((x) => x.sid === d.sid), fresh = false;
    if (!p) {
      const cands = P.list.filter((x) => !x.zsid);
      const at = cands.length ? await pickAttach(cands, d.name) : null;
      if (at) p = at;
      else { p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), avatar: AVATARS[Math.floor(Math.random() * 12)], goal: 30, target: (d.group && d.group.level) || 1, created: Date.now() }; P.list.push(p); fresh = true; }
    }
    Object.assign(p, { sid: d.sid, zsid: 1, zcode: code, ztok: d.token, zchk: Date.now(), name: d.name, group: d.group });
    if (fresh && d.backup) {
      try {
        const b = await sbRpc('backup_load_sess', { p_tok: d.token });
        if (b && b.data && b.data.stats) { const pr = b.data.profile || {}; Object.assign(p, { avatar: pr.avatar || p.avatar, goal: pr.goal || p.goal, target: pr.target || p.target, certs: pr.certs || null, created: pr.created || p.created, backup: { code: b.code, at: b.at, on: true } }); LS.set('hskm_stats_' + p.id, b.data.stats); setTimeout(() => toast('☁️ Oldingi natijalaringiz tiklandi', 'ok'), 600); }
      } catch (e) { console.warn('backup', e.message); }
    }
    P.active = p.id; saveP(); loadST(); G = null; FL = null;
    AUTH.v = { type: 'student', sid: d.sid, name: d.name, at: Date.now() };
    try { localStorage.setItem('ci.lastCode', code); } catch (e) {}
    setTimeout(() => { flushOut(); backupNow(false); checkGifts(true); }, 800);
    return p;
  }
  /* Kunda bir marta: kod hali ham amaldami, guruh o'zgarmadimi */
  let zBusy = false;
  async function zRecheck() {
    const p = me(); if (zBusy || !p || !p.zsid || !p.zcode || navigator.onLine === false) return;
    if (Date.now() - (p.zchk || 0) < 20 * 3600 * 1000) return;
    zBusy = true;
    try {
      const d = await studentAuth(p.zcode);
      if (d.sid !== p.sid) { p.zchk = Date.now(); saveP(); return; }
      const gc = !p.group || p.group.code !== d.group.code;
      Object.assign(p, { name: d.name, group: d.group, ztok: d.token, zchk: Date.now() }); saveP();
      if (gc) { toast('👥 Guruh: ' + d.group.name, 'ok'); render(); }
    } catch (e) {
      if (e.raw === 'bad_code') { toast("Laoshi Zhuli kodingiz o'zgargan — yangi kod bilan kiring", 'warn'); logoutAll(true); }
    } finally { zBusy = false; }
  }
  async function logoutAll(silent) {
    if (!silent && !(await confirmBox('Chiqish', "Hisobdan chiqasiz. Natijalaringiz shu qurilmada va bulutda saqlanib qoladi — qayta kirganda davom etasiz.", 'Chiqish'))) return;
    const a = AUTH.v;
    if (a && a.type === 'student') await backupNow(false);
    AUTH.v = null;
    if (TP.pin) { const tk = TP.pin; TP.pin = ''; TP.name = ''; TP.role = ''; sbRpc('t_logout', { p_pin: tk }).catch(() => {}); try { (await fbAuth()).signOut(); } catch (e) {} }
    go('home'); render();
  }

  function vLogin(v) {
    let last = ''; try { last = localStorage.getItem('ci.lastCode') || ''; } catch (e) {}
    v.innerHTML = '<div class="login-wrap"><div class="login-hero">' + doggy('wave', 120, []) + '<h1>HSK Xotira</h1><p class="muted">Xitoycha so\'zlarni o\'ynab yodlang</p></div>' +
      '<div class="card-ui login-card"><h3>🎒 O\'quvchi</h3><p class="small muted">Laoshi Zhuli\'dagi <b>shaxsiy kodingiz</b> bilan kiring (test va davomatda ishlatadigan 6 belgili kod).</p>' +
      '<form id="lgF" autocomplete="off"><input class="input code-in" id="lgCode" maxlength="8" placeholder="ABC234" value="' + esc(last) + '" autocapitalize="characters" spellcheck="false"><button class="btn primary lg" id="lgGo" type="submit">Kirish</button></form>' +
      '<p class="small muted" style="margin:8px 0 0">Kodingiz yo\'qmi? O\'qituvchingizdan so\'rang.</p></div>' +
      '<div class="card-ui login-card t"><h3>👩‍🏫 O\'qituvchi</h3><p class="small muted">Laoshi Zhuli login va parolingiz bilan.</p><button class="btn lg" id="lgT">O\'qituvchi sifatida kirish</button></div>' +
      '<p class="small muted" style="text-align:center;margin-top:14px">Kirgandan keyin ilova internetsiz ham ishlaydi.</p>' + legalLinksHTML() + '</div>';
    const ci = $('#lgCode', v), b = $('#lgGo', v);
    ci.oninput = () => { ci.value = ci.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); };
    $('#lgF', v).onsubmit = async (ev) => {
      ev.preventDefault(); b.disabled = true; b.textContent = '⏳';
      try {
        const p = await studentLogin(ci.value);
        toast('👋 Xush kelibsiz, ' + p.name + '!', 'ok');
        afterLogin();
      } catch (e) { toast(e.message, 'bad'); b.disabled = false; b.textContent = 'Kirish'; ci.focus(); }
    };
    $('#lgT', v).onclick = () => go('teacher');
    if (!last) setTimeout(() => ci.focus(), 80);
  }

  /* ---- 🎁 Sovg'alar (o'quvchi tomoni) ---- */
  let giftAt = 0, giftBusy = false;
  async function checkGifts(force) {
    const p = me(); if (!p || !p.group || giftBusy || navigator.onLine === false) return;
    if (!force && Date.now() - giftAt < 90 * 1000) return;
    giftAt = Date.now(); giftBusy = true;
    try {
      const gs = await sbRpc('my_gifts', { p_sid: sidOf(p) });
      ST.giftsDone = ST.giftsDone || {};
      const todo = (gs || []).filter((g) => !ST.giftsDone[g.id]);
      (gs || []).filter((g) => ST.giftsDone[g.id]).forEach((g) => sbRpc('claim_gift', { p_sid: sidOf(p), p_id: g.id }).catch(() => {}));
      for (const g of todo) { if (me() !== p) break; await openGift(g, p); }
    } catch (e) { console.warn('gifts', e.message); }
    finally { giftBusy = false; }
  }
  const GIFT_IC = { bones: '🦴', xp: '⭐', item: '👕', box: '📦', badge: '🏅' };
  function giftRoll(g) {
    const rnd = seededRng(strSeed('gift' + g.id + (me() || {}).sid));
    const d = dogState(), pool = DOG_ITEMS.filter((x) => !x.gift && !x.notif && !x.ev && !x.adv && !x.set && !d.items[x.id]);
    if (pool.length && rnd() < 0.45) { const rare = pool.filter((x) => x.price >= 60), use = rare.length && rnd() < 0.35 ? rare : pool; return { item: use[Math.floor(rnd() * use.length)].id }; }
    return { bones: [15, 20, 25, 30, 40, 50, 75, 100][Math.floor(rnd() * rnd() * 8)] };
  }
  function burst(el, chars) {
    const host = document.createElement('div'); host.className = 'burst';
    for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.textContent = chars[i % chars.length]; const a = (i / 26) * Math.PI * 2, r = 90 + Math.random() * 90; s.style.setProperty('--x', Math.round(Math.cos(a) * r) + 'px'); s.style.setProperty('--y', Math.round(Math.sin(a) * r) + 'px'); s.style.animationDelay = Math.random() * 0.15 + 's'; host.appendChild(s); }
    el.appendChild(host); setTimeout(() => host.remove(), 1600);
  }
  function applyGift(g) {
    const d = dogState(), out = [];
    let kind = g.kind, amount = g.amount, item = g.item, dup = 0;
    if (kind === 'box') { const r = giftRoll(g); if (r.item) { kind = 'item'; item = r.item; } else { kind = 'bones'; amount = r.bones; } }
    if (kind === 'bones' && amount > 0) { d.bones = (d.bones || 0) + amount; out.push('<div class="reward"><span class="ri">🦴</span><b>+' + amount + '</b><small>suyak</small></div>'); }
    if (kind === 'xp' && amount > 0) { addActivity({ xp: amount }); out.push('<div class="reward xp"><span class="ri">⭐</span><b>+' + amount + '</b><small>XP ball</small></div>'); }
    if (kind === 'item' && item) {
      const it = DOG_ITEMS.find((x) => x.id === item);
      if (it) {
        if (d.items[it.id]) { const back = Math.max(10, Math.round((it.price || 80) / 2)); dup = back; d.bones = (d.bones || 0) + back; out.push('<div class="reward item">' + doggy('happy', 70, [it.id]) + '<b>' + esc(it.name) + '</b><small>bor edi → 🦴 +' + back + '</small></div>'); }
        else { d.items[it.id] = 1; d.wear = d.wear.filter((w) => slotOf(w) !== it.slot); d.wear.push(it.id); out.push('<div class="reward item">' + doggy('happy', 70, [it.id]) + '<b>' + esc(it.name) + '</b><small>' + (it.gift ? '🎁 noyob sovg\'a' : 'yangi buyum') + '</small></div>'); }
      }
    }
    if (g.badge) { ST.badges = ST.badges || []; if (!ST.badges.some((b) => b.gid === g.id)) ST.badges.push({ gid: g.id, t: g.badge, from: g.from_name || '', at: g.created_at || new Date().toISOString() }); const bt = String(g.badge).trim(), bi = /^[^\p{L}\p{N}]+/u.exec(bt); out.push('<div class="reward badge-r"><span class="ri">' + esc(bi ? bi[0].trim() : '🏅') + '</span><b>' + esc(bi ? bt.slice(bi[0].length) : bt) + '</b><small>yangi nishon</small></div>'); }
    logGift({ id: g.id, at: g.created_at || new Date().toISOString(), got: Date.now(), from: g.from_name || '', kind: g.kind === 'badge' ? 'badge' : kind, amount, item: kind === 'item' ? item : null, dup, badge: g.badge || null, msg: g.msg || null, all: !!g.all_group, box: g.kind === 'box' });
    ST.giftsDone = ST.giftsDone || {}; ST.giftsDone[g.id] = Date.now();
    saveST();
    return '<div class="rewards">' + (out.join('') || '<div class="reward"><span class="ri">🎉</span></div>') + '</div>';
  }
  function openGift(g, p) {
    return new Promise((resolve) => {
      const from = g.from_name ? esc(g.from_name) : 'Ustozingiz';
      const m = modal('<div class="gift-modal"><div class="gm-top"><div class="gift-box" id="gfBox">🎁</div></div><div class="gm-kick">' + (g.all_group ? '👥 Butun guruhga sovg\'a' : '🎁 Sizga sovg\'a keldi') + '</div><h2>' + from + '</h2>' +
        (g.msg ? '<div class="gift-msg"><span>“</span>' + esc(g.msg) + '</div>' : '') + '<div id="gfIn"></div><div class="actions" style="justify-content:center"><button class="btn primary lg" data-a="open">Ochish ' + (GIFT_IC[g.kind] || '🎁') + '</button></div></div>', { sticky: true, onClose: () => resolve() });
      const btn = m.el.querySelector('[data-a="open"]');
      btn.onclick = () => {
        if (btn.dataset.done) { m.close(); render(); return; }
        const box = $('#gfBox', m.el); box.classList.add('open');
        setTimeout(() => {
          $('#gfIn', m.el).innerHTML = applyGift(g);
          box.innerHTML = doggy('cheer', 120); box.classList.add('dog'); burst(m.el, ['🎉', '✨', '🦴', '⭐', '🎊']);
          btn.dataset.done = 1; btn.textContent = 'Rahmat! 谢谢老师！';
          sbRpc('claim_gift', { p_sid: sidOf(p), p_id: g.id }).catch(() => {});
          scheduleBackup();
        }, 650);
      };
    });
  }
  function badgesHTML() {
    const bs = (ST.badges || []).slice().reverse(); if (!bs.length) return '';
    return '<div class="section-title"><h2>🏅 Nishonlar</h2><span class="muted small">' + bs.length + ' ta · ustozlardan</span></div><div class="badges">' + bs.map((b) => '<div class="bdg"><b>' + esc(b.t) + '</b><span>' + esc(b.from || '') + ' · ' + new Date(b.at).toLocaleDateString() + '</span></div>').join('') + '</div>';
  }

  /* ---- 🎁 O'qituvchi: sovg'a berish ---- */
  const BADGES = ['🌟 Yulduz o\'quvchi', '💪 Tirishqoq', '🎯 Aniq mergan', '🚀 Tez o\'sish', '📚 So\'z ustasi', '🗣 Talaffuz ustasi', '✍️ Iyeroglif ustasi', '🔥 Faollik chempioni', '🤝 Yaxshi do\'st', '👑 Haftaning qiroli', '🐉 Ajdar kuchi', '🎓 A\'lochi'];
  const GIFT_MSGS = ['Barakalla! 太棒了！', 'Zo\'r ishlading! 加油！', 'Uyga vazifa a\'lo bajarildi 👏', 'Darsda faol bo\'lganing uchun 🙌', 'Shunday davom et! 继续努力！'];
  function giftForm(target, code, onDone) {
    const st = { kind: 'bones', amount: 25, item: '', badge: '', msg: GIFT_MSGS[0] };
    const AM = { bones: [10, 25, 50, 100, 200], xp: [20, 50, 100, 200, 500] };
    const m = modal('<h2>🎁 Sovg\'a: ' + (target ? esc((target.avatar || '') + ' ' + target.name) : 'butun guruhga') + '</h2>' +
      '<div class="seg gk" id="gfK">' + [['bones', '🦴 Suyak'], ['xp', '⭐ XP ball'], ['item', '👕 Doggy buyumi'], ['box', '📦 Sirli quti'], ['badge', '🏅 Faqat nishon']].map(([k, n]) => '<button data-k="' + k + '">' + n + '</button>').join('') + '</div>' +
      '<div id="gfBody" style="margin-top:12px"></div>' +
      '<label class="field" style="margin-top:12px">🏅 Nishon <span class="small muted">(ixtiyoriy — profil va reytingda ko\'rinadi)</span><select class="input" id="gfB"><option value="">— nishonsiz —</option>' + BADGES.map((b) => '<option>' + esc(b) + '</option>').join('') + '<option value="*">✏️ O\'zim yozaman…</option></select></label><input class="input hidden" id="gfBc" maxlength="36" placeholder="Masalan: 🏆 Tonlar chempioni" style="margin-top:6px">' +
      '<label class="field" style="margin-top:10px">💬 Xabar<textarea class="input" id="gfM" maxlength="200" rows="2"></textarea></label><div class="chips" id="gfMs">' + GIFT_MSGS.map((t) => '<button class="chip">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="actions"><button class="btn" data-a="c">Bekor</button><button class="btn primary" data-a="ok">🎁 Yuborish</button></div>');
    const body = $('#gfBody', m.el);
    const draw = () => {
      $$('#gfK button', m.el).forEach((b) => b.classList.toggle('active', b.dataset.k === st.kind));
      if (AM[st.kind]) {
        if (AM[st.kind].indexOf(st.amount) < 0) st.amount = AM[st.kind][1];
        body.innerHTML = '<div class="seg">' + AM[st.kind].map((a) => '<button data-am="' + a + '" class="' + (a === st.amount ? 'active' : '') + '">' + (st.kind === 'bones' ? '🦴 ' : '⭐ ') + a + '</button>').join('') + '</div><p class="small muted" style="margin:6px 0 0">' + (st.kind === 'bones' ? 'Suyaklarga o\'quvchi Doggy do\'konidan kiyim, fon va o\'yinchoq oladi.' : 'XP o\'quvchining darajasini oshiradi va haftalik guruh reytingiga qo\'shiladi.') + '</p>';
        $$('[data-am]', body).forEach((b) => (b.onclick = () => { st.amount = +b.dataset.am; draw(); }));
      } else if (st.kind === 'item') {
        if (!st.item) st.item = (DOG_ITEMS.find((x) => x.gift) || DOG_ITEMS[0]).id;
        body.innerHTML = '<div class="gift-items">' + DOG_ITEMS.filter((x) => !x.notif && !x.ev && !x.adv && !x.set).sort((a, b) => (b.gift ? 1 : 0) - (a.gift ? 1 : 0)).map((x) => '<button data-it="' + x.id + '" class="' + (x.id === st.item ? 'active' : '') + '" title="' + esc(x.name) + '">' + doggy('happy', 56, [x.id]) + '<span>' + esc(x.name) + '</span>' + (x.gift ? '<em>sovg\'a</em>' : '') + '</button>').join('') + '</div><p class="small muted" style="margin:6px 0 0">«sovg\'a» belgisidagilarni do\'kondan sotib bo\'lmaydi — faqat ustoz beradi.</p>';
        $$('[data-it]', body).forEach((b) => (b.onclick = () => { st.item = b.dataset.it; draw(); }));
      } else if (st.kind === 'box') body.innerHTML = '<p class="small" style="margin:0">📦 Ochilganda tasodifiy sovg\'a chiqadi: 15–100 suyak yoki do\'kondagi o\'quvchida hali yo\'q buyum (ba\'zan noyobi!).</p>';
      else body.innerHTML = '<p class="small muted" style="margin:0">Faqat nishon (pastdan tanlang).</p>';
    };
    $$('#gfK button', m.el).forEach((b) => (b.onclick = () => { st.kind = b.dataset.k; draw(); }));
    const bs = $('#gfB', m.el), bc = $('#gfBc', m.el), msg = $('#gfM', m.el);
    msg.value = st.msg;
    bs.onchange = () => bc.classList.toggle('hidden', bs.value !== '*');
    $$('#gfMs .chip', m.el).forEach((c) => (c.onclick = () => { msg.value = c.textContent; }));
    m.el.querySelector('[data-a="c"]').onclick = () => m.close();
    m.el.querySelector('[data-a="ok"]').onclick = async () => {
      const badge = bs.value === '*' ? bc.value.trim() : bs.value;
      if (st.kind === 'badge' && !badge) return toast('Nishonni tanlang', 'warn');
      const okb = m.el.querySelector('[data-a="ok"]'); okb.disabled = true;
      try {
        await sbRpc('t_gift', { p_pin: TP.pin, p_group: code, p_sid: target ? target.id : null, p_kind: st.kind, p_amount: AM[st.kind] ? st.amount : 0, p_item: st.kind === 'item' ? st.item : null, p_badge: badge || null, p_msg: msg.value.trim() || null });
        m.close(); toast('🎁 Sovg\'a yuborildi! O\'quvchi ilovani ochganda ko\'radi', 'ok'); onDone && onDone();
      } catch (e) { toast(e.message, 'bad'); okb.disabled = false; }
    };
    draw();
  }
  function giftKindTxt(g) {
    return g.kind === 'bones' ? '🦴 ' + g.amount : g.kind === 'xp' ? '⭐ ' + g.amount + ' XP' : g.kind === 'item' ? '👕 ' + ((DOG_ITEMS.find((x) => x.id === g.item) || {}).name || g.item) : g.kind === 'box' ? '📦 Sirli quti' : '🏅';
  }
  async function drawTGifts(el, code, nSt) {
    if (!el) return;
    try {
      const gs = await sbRpc('t_gifts', { p_pin: TP.pin, p_group: code });
      el.innerHTML = gs.length ? '<div class="vlist">' + gs.slice(0, 15).map((g) => '<div class="vrow"><div class="avatar">' + (GIFT_IC[g.kind] || '🎁') + '</div><div class="m"><div class="u">' + (g.sname ? esc(g.sname) : '👥 Butun guruh') + ' — ' + esc(giftKindTxt(g)) + (g.badge ? ' · ' + esc(g.badge) : '') + '</div><div class="e">' + (g.msg ? '«' + esc(g.msg) + '» · ' : '') + relTime(g.created_at) + ' · ' + (g.sname ? (g.claimed ? '✅ ochildi' : '⏳ hali ochilmagan') : '✅ ' + g.claimed + '/' + nSt + ' ochdi') + (g.from_name ? ' · ' + esc(g.from_name) : '') + '</div></div></div>').join('') + '</div>' : '<p class="small muted" style="margin:0">Hali sovg\'a berilmagan. O\'quvchini rag\'batlantiring — u ilovani ochganda sovg\'a qutisi chiqadi! 🎁</p>';
    } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; }
  }


  function accountCardHTML() {
    const a = AUTH.v || {}, p = me() || {};
    return '<div class="card-ui acct" style="margin-top:18px"><h3>🔐 Hisob</h3><p class="small muted" style="margin:6px 0 10px">' + (a.type === 'student' ? 'Laoshi Zhuli kodi bilan kirilgan: <b>' + esc(p.name || a.name || '') + '</b>' + (p.group ? ' · 👥 ' + esc(p.group.name) : '') + '. Natijalaringiz o\'qituvchingizga avtomatik boradi.' : 'O\'qituvchi sifatida kirilgan' + (TP.name ? ': <b>' + esc(TP.name) + '</b>' : '') + '.') + '</p>' +
      '<div class="row">' + (a.type === 'teacher' || TP.pin ? '<button class="btn sm" id="acT">👩‍🏫 O\'qituvchi paneli</button>' : '') + '<button class="btn sm danger" id="acOut">🚪 Chiqish' + (a.type === 'student' ? ' (boshqa o\'quvchi)' : '') + '</button></div></div>';
  }
  function bindAccount(v) {
    const o = $('#acOut', v); if (o) o.onclick = () => logoutAll(false);
    const t = $('#acT', v); if (t) t.onclick = () => go('teacher');
  }


  /* O'qituvchi: Laoshi Zhuli guruhlari va o'quvchilarini qayta olib kelish */
  let zsBusy = false;
  async function zhuliSync(loud) {
    if (zsBusy) return; zsBusy = true;
    const b = $('#tSync'); if (b) { b.disabled = true; b.textContent = '⏳ Yangilanmoqda…'; }
    try {
      const auth = await fbAuth();
      const u = auth.currentUser || await new Promise((res) => { const un = auth.onAuthStateChanged((x) => { un(); res(x); }); });
      if (!u) { if (loud) { toast('Laoshi Zhuli sessiyasi tugagan — qayta kiring', 'warn'); TP.pin = ''; render(); } return; }
      const d = await fbSession(u, loud, !loud);
      if (loud) toast('✅ ' + (d.synced || 0) + ' ta guruh, ' + (d.students || 0) + " ta o'quvchi" + (d.tests && d.tests.imported ? ', ' + d.tests.imported + ' ta dars testi' : '') + " Laoshi Zhuli'dan olindi", 'ok');
      if (route().name === 'teacher') render();
    } catch (e) { if (loud) toast(e.message, 'bad'); }
    finally { zsBusy = false; const b2 = $('#tSync'); if (b2) { b2.disabled = false; b2.textContent = "🔄 Zhuli'dan yangilash"; } }
  }


  /* ---- 🔔 Eslatmani yoqqanga rag'bat: yoqsa — sovg'a, o'chirsa — olib qo'yiladi ---- */
  const NOTIF_ITEMS = ['nbell', 'pigeon'];
  const notifSupported = () => 'Notification' in window && /^https?:$/.test(location.protocol);
  const notifOn = () => REM().on && notifSupported() && Notification.permission === 'granted';
  function notifReward(loud) {
    if (!P.active) return;
    const d = dogState(), on = notifOn(), has = NOTIF_ITEMS.every((id) => d.items[id]), any = NOTIF_ITEMS.some((id) => d.items[id]);
    if (on && !has) {
      NOTIF_ITEMS.forEach((id) => (d.items[id] = 1)); dogPut(d, 'nbell'); saveST(); scheduleBackup();
      if (loud) {
        const m = modal('<div class="gift-modal"><div class="gift-box open">🔔</div><h2>Rahmat! Eslatma yoqildi</h2><p class="muted">Har kuni o\'z vaqtida mashq qilganingiz uchun ' + esc(d.name || 'Doggy') + ' sovg\'a oldi:</p><div class="gift-got">' + doggy('cheer', 130, d.wear.concat(['pigeon'])) + '<div><b>Oltin qo\'ng\'iroqcha</b> va <b>Pochtachi kaptar</b></div><div class="small muted">Eslatmani o\'chirsangiz, ular olib qo\'yiladi.</div></div><div class="actions" style="justify-content:center"><button class="btn primary" data-a="ok">Zo\'r! 🐾</button></div></div>');
        burst(m.el, ['🔔', '✨', '🎉']);
        m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); render(); };
      }
    } else if (!on && any) {
      NOTIF_ITEMS.forEach((id) => delete d.items[id]); d.wear = d.wear.filter((w) => NOTIF_ITEMS.indexOf(w) < 0); saveST(); scheduleBackup();
      toast('🔕 Eslatma o\'chirildi — Oltin qo\'ng\'iroqcha va Pochtachi kaptar olib qo\'yildi. Qayta yoqsangiz qaytadi.', 'warn');
      if (route().name === 'dog') render();
    }
  }
  async function enableNotif() {
    if (!notifSupported()) return toast(isIOS() ? "iPhone'da avval ilovani bosh ekranga o'rnating (Ulashish → Bosh ekranga qo'shish), keyin yoqing" : "Bu brauzer bildirishnomani qo'llamaydi", 'warn');
    if (Notification.permission === 'denied') return toast('Bildirishnoma brauzerda bloklangan — sayt sozlamalaridan ruxsat bering, keyin qayta urining', 'warn');
    await setReminder(true, REM().time);
    if (Notification.permission !== 'granted') return toast("Ruxsat berilmadi — sovg'a uchun «Ruxsat berish» ni bosing", 'warn');
    toast('🔔 Eslatma har kuni ' + REM().time + ' da', 'ok');
    notifReward(true);
  }
  function notifCardHTML() {
    if (notifOn() || !notifSupported()) return '';
    return '<div class="card-ui mystery notif-card"><div class="mb-ic">🔔</div><div style="flex:1"><b>Eslatmani yoqing — sovg\'a oling!</b><div class="small muted">Oltin qo\'ng\'iroqcha + Pochtachi kaptar. O\'chirsangiz — olib qo\'yiladi.</div></div><button class="btn primary" data-notif="1">Yoqish</button></div>';
  }
  function notifBannerHTML() {
    if (!P.active || notifOn() || !notifSupported() || Notification.permission === 'denied' || LS.get('hskm_nonotif', '') === dayKey()) return '';
    return '<div class="install notif-card"><div class="ic">🔔</div><div><b>Eslatmani yoqing — Doggy\'ga sovg\'a!</b><div class="small muted">Har kuni mashq vaqtida eslatadi. Yoqsangiz: Oltin qo\'ng\'iroqcha + Pochtachi kaptar 🎁</div></div><button class="btn primary sm" id="nfGo">Yoqish</button><button class="icon-btn ghost" id="nfX" aria-label="Yopish">✕</button></div>';
  }


  /* ---- 🎁 Mening sovg'alarim ---- */
  function logGift(e) { ST.giftLog = ST.giftLog || []; if (ST.giftLog.some((x) => x.id === e.id)) return; ST.giftLog.push(e); if (ST.giftLog.length > 150) ST.giftLog = ST.giftLog.slice(-150); }
  const giftNew = () => (ST.giftLog || []).filter((x) => !x.old && (x.got || 0) > (ST.giftSeen || 0)).length;
  /* Shu bo'lim chiqmasdan oldin ochilgan sovg'alarni serverdan olib, tarixga qo'shish */
  let ghBusy = false;
  async function giftBackfill() {
    const p = me(); if (ghBusy || !p || !p.group || navigator.onLine === false) return 0;
    ghBusy = true; let n = 0;
    try {
      const rows = await sbRpc('my_gift_history', { p_sid: sidOf(p) });
      const have = new Set((ST.giftLog || []).map((x) => String(x.id)));
      (rows || []).forEach((g) => { if (g.badge) { ST.badges = ST.badges || []; if (!ST.badges.some((b) => String(b.gid) === String(g.id))) { ST.badges.push({ gid: g.id, t: g.badge, from: g.from_name || '', at: g.created_at }); n++; } } if (have.has(String(g.id))) return; logGift({ id: g.id, at: g.created_at, got: Date.parse(g.claimed_at) || Date.parse(g.created_at), from: g.from_name || '', kind: g.kind, amount: g.amount || 0, item: g.kind === 'item' ? g.item : null, badge: g.badge || null, msg: g.msg || null, all: !!g.all_group, box: g.kind === 'box', old: true }); n++; });
      (ST.badges || []).forEach((b) => { if (typeof b.gid === 'number' || /^\d+$/.test(String(b.gid))) return; if ((ST.giftLog || []).some((x) => x.id === b.gid)) return; logGift({ id: b.gid, at: b.at, got: Date.parse(b.at) || 0, from: b.from || '', kind: 'badge', amount: 0, badge: b.t, old: true }); n++; });
      if (n) saveST();
    } catch (e) { console.warn('gift history', e.message); }
    finally { ghBusy = false; }
    return n;
  }
  function giftLineHTML(x) {
    const it = x.item && DOG_ITEMS.find((y) => y.id === x.item);
    const what = [];
    if (x.kind === 'bones') what.push('🦴 <b>+' + x.amount + '</b> suyak');
    if (x.kind === 'xp') what.push('⭐ <b>+' + x.amount + '</b> XP');
    if (x.kind === 'item') what.push('👕 <b>' + esc(it ? it.name : x.item) + '</b>' + (x.dup ? ' <span class="muted">(bor edi → 🦴 +' + x.dup + ')</span>' : ''));
    if (x.badge) what.push((/^[\p{L}\p{N}]/u.test(x.badge) ? '🏅 ' : '') + '<b>' + esc(x.badge) + '</b>');
    return '<div class="gl-row"><div class="gl-ic">' + (it ? doggy('happy', 54, [it.id]) : '<span>' + (x.badge && x.kind === 'badge' ? '🏅' : GIFT_IC[x.kind] || '🎁') + '</span>') + '</div><div class="gl-m"><div class="gl-what">' + (x.box ? '📦 Sirli quti' + (what.length ? ': ' : '') : '') + (what.join(' · ') || (x.box ? '' : '🎁')) + '</div>' +
      (x.msg ? '<div class="gl-msg">“' + esc(x.msg) + '”</div>' : '') +
      '<div class="gl-from">' + (x.all ? '👥 guruhga · ' : '') + '👩‍🏫 ' + esc(x.from || 'Ustoz') + ' · ' + new Date(x.at || x.got).toLocaleDateString() + '</div></div>' + (!x.old && (x.got || 0) > (ST.giftSeen || 0) ? '<span class="gl-new">yangi</span>' : '') + '</div>';
  }
  function vGifts(v) {
    if (!P.active) { go('home'); return; }
    const L = (ST.giftLog || []).slice().sort((a, b) => (b.got || 0) - (a.got || 0));
    const sum = (k) => L.filter((x) => x.kind === k).reduce((a, x) => a + (x.amount || 0), 0);
    const nItems = L.filter((x) => x.kind === 'item').length, nBadges = (ST.badges || []).length;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="gfBack">' + IC.back + '</button><div class="title"><b>🎁 Mening sovg\'alarim</b><span>ustozlardan va bonuslar</span></div><button class="icon-btn" id="gfRe" title="Yangilash">' + IC.refresh + '</button></div>' +
      '<div class="gl-sum"><div><b>🦴 ' + sum('bones') + '</b><span>suyak</span></div><div><b>⭐ ' + sum('xp') + '</b><span>XP</span></div><div><b>👕 ' + nItems + '</b><span>buyum</span></div><div><b>🏅 ' + nBadges + '</b><span>nishon</span></div></div>' +
      (notifSupported() ? '<div class="install notif-card" style="margin-top:12px"><div class="ic">🔔</div><div><b>Eslatma bonusi: ' + (notifOn() ? '✅ faol' : '⛔ o\'chiq') + '</b><div class="small muted">' + (notifOn() ? 'Oltin qo\'ng\'iroqcha va Pochtachi kaptar sizda. Eslatmani o\'chirsangiz — olib qo\'yiladi.' : 'Eslatmani yoqsangiz Doggy\'ga Oltin qo\'ng\'iroqcha va Pochtachi kaptar beriladi.') + '</div></div>' + (notifOn() ? '' : '<button class="btn primary sm" data-notif="1">Yoqish</button>') + '</div>' : '') +
      '<div class="card-ui promo-card"><div><b>🎟 Promokod</b><div class="small muted">Kanaldagi #bayram, #yangiyil e\'lonlaridagi yoki ustoz bergan kodni yozing</div></div><div class="promo-row"><input class="input" id="gfPc" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="YANGIYIL2027" value="' + esc(String(route().arg || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '')) + '"><button class="btn primary" id="gfPcGo">🎁 Olish</button></div></div>' +
      badgesHTML() +
      '<div class="section-title"><h2>Tarix</h2><span class="muted small">' + L.length + ' ta sovg\'a</span></div>' +
      (L.length ? '<div class="card-ui gl-list">' + L.map(giftLineHTML).join('') + '</div>' : '<div class="empty">🎁 Hali sovg\'a yo\'q.<br><span class="small">Har kuni mashq qiling, uyga vazifani bajaring — ustozingiz sovg\'a yuborishi mumkin. Haftaning eng faol 3 o\'quvchisi ham taqdirlanadi! 🏆</span></div>') +
      '<div class="row" style="margin-top:14px;justify-content:center"><button class="btn" id="gfDog">🐶 Doggy\'ni kiyintirish</button></div>';
    $('#gfBack', v).onclick = () => history.length > 1 ? history.back() : go('profile');
    $('#gfRe', v).onclick = () => { giftAt = 0; checkGifts(true).then(() => render()); };
    $('#gfDog', v).onclick = () => go('dog');
    const pcGo = async () => {
      const code = $('#gfPc', v).value.trim().toUpperCase().replace(/[\s#]/g, ''), p = me();
      if (code.length < 3) { toast('Promokodni yozing', 'warn'); return; }
      if (!p || !p.group) { toast('Promokod uchun avval guruhga ulaning: Profil → Zhuli kodi bilan kirish', 'warn'); return; }
      const b = $('#gfPcGo', v); b.disabled = true;
      try {
        const g = await sbRpc('promo_redeem', { p_sid: sidOf(p), p_code: code });
        $('#gfPc', v).value = '';
        await openGift(g, p);
        render();
      } catch (e) {
        const m = String(e.message || e);
        toast(/used/.test(m) ? 'Bu promokodni allaqachon ishlatgansiz 🙂' : /expired/.test(m) ? 'Promokod muddati tugagan ⏰' : /not_started/.test(m) ? 'Bu promokod hali faol emas' : /limit/.test(m) ? 'Afsus, promokod limiti tugadi — boshqalar tezroq bo\'ldi 🏃' : /bad_code/.test(m) ? 'Bunday promokod yo\'q. Harflarni tekshiring.' : /no_student/.test(m) ? 'Avval guruhga ulaning' : 'Xatolik: ' + m, 'bad');
      } finally { b.disabled = false; }
    };
    $('#gfPcGo', v).onclick = pcGo;
    $('#gfPc', v).onkeydown = (e) => { if (e.key === 'Enter') pcGo(); };
    $$('[data-notif]', v).forEach((b) => (b.onclick = enableNotif));
    if (L.length) { ST.giftSeen = Date.now(); saveST(); }
    if (!vGifts.bf) { vGifts.bf = 1; giftBackfill().then((n) => { if (n && route().name === 'gifts') render(); setTimeout(() => (vGifts.bf = 0), 3000); }); }
  }


  /* ================= v1.8: Doggy uyi, guruhdoshlar, seriya himoyasi, bayramlar, ota-ona, talaffuz chempionati ================= */

  /* ---- 🏠 Doggy'ning uyi: har bir buyum — xitoycha so'z ---- */
  const RI = (id, slot, name, zh, py, price, svg) => ({ id, slot, name, zh, py, price, svg });
  const ROOM_ITEMS = [
    RI('r_window', 'window', 'Deraza', '窗户', 'chuānghu', 25, '<g stroke="#1c1a33" stroke-width="2.2"><rect x="15" y="20" width="70" height="70" rx="4" fill="#cfe8ff"/><path d="M50 20v70M15 55h70" fill="none"/><circle cx="70" cy="35" r="6" fill="#ffd166" stroke="none"/><path d="M12 18h76" stroke-width="3"/></g>'),
    RI('r_clock', 'clock', 'Soat', '钟', 'zhōng', 30, '<g stroke="#1c1a33" stroke-width="2"><circle cx="108" cy="39" r="13" fill="#fff"/><path d="M108 31v8l6 4" fill="none"/></g>'),
    RI('r_shanshui', 'picture', 'Tog\' manzarasi rasmi', '山水画', 'shānshuǐhuà', 45, '<g stroke="#1c1a33" stroke-width="2"><rect x="130" y="24" width="60" height="54" rx="2" fill="#fbf6ea"/><path d="M136 70l12-20 9 12 8-18 18 26z" fill="#9cc9a8"/><circle cx="178" cy="36" r="5" fill="#ef476f" stroke="none"/></g>'),
    RI('r_pandapic', 'picture', 'Panda rasmi', '熊猫画', 'xióngmāo huà', 45, '<g stroke="#1c1a33" stroke-width="2"><rect x="130" y="24" width="60" height="54" rx="2" fill="#e8f6e3"/><circle cx="148" cy="40" r="5" fill="#1c1a33"/><circle cx="172" cy="40" r="5" fill="#1c1a33"/><circle cx="160" cy="52" r="15" fill="#fff"/><ellipse cx="154" cy="50" rx="3" ry="4" fill="#1c1a33" stroke="none"/><ellipse cx="166" cy="50" rx="3" ry="4" fill="#1c1a33" stroke="none"/><circle cx="160" cy="57" r="1.6" fill="#1c1a33"/></g>'),
    RI('r_fu', 'scroll', '«Baxt» yozuvi', '福', 'fú', 35, '<g stroke="#1c1a33" stroke-width="2"><rect x="200" y="22" width="28" height="70" fill="#d62828"/><rect x="197" y="18" width="34" height="5" rx="2" fill="#8d5a3b"/><rect x="197" y="91" width="34" height="5" rx="2" fill="#8d5a3b"/><text x="214" y="66" font-size="22" font-weight="900" text-anchor="middle" fill="#f5b301" stroke="none">福</text></g>'),
    RI('r_lantern', 'lantern', 'Fonar', '灯笼', 'dēnglong', 30, '<g stroke="#1c1a33" stroke-width="2"><path d="M247 0v14" fill="none"/><rect x="240" y="14" width="14" height="4" fill="#f5b301"/><ellipse cx="247" cy="30" rx="13" ry="13" fill="#d62828"/><path d="M247 17v26M240 21q-4 9 0 18M254 21q4 9 0 18" fill="none" stroke="#f5b301" stroke-width="1.4"/><rect x="240" y="42" width="14" height="4" fill="#f5b301"/><path d="M247 46v8" stroke="#f5b301" fill="none"/></g>'),
    RI('r_shelf', 'shelf', 'Kitob javoni', '书架', 'shūjià', 60, '<g stroke="#1c1a33" stroke-width="2.2"><rect x="262" y="66" width="48" height="114" rx="3" fill="#c08552"/><path d="M262 104h48M262 142h48" fill="none"/><g stroke-width="1.6"><rect x="267" y="78" width="8" height="25" fill="#2f7cf6"/><rect x="276" y="82" width="7" height="21" fill="#ef476f"/><rect x="284" y="76" width="9" height="27" fill="#52b788"/><rect x="268" y="118" width="9" height="23" fill="#f5b301"/><rect x="279" y="121" width="7" height="20" fill="#5b4ff0"/><rect x="290" y="146" width="14" height="10" fill="#fff"/></g></g>'),
    RI('r_lamp', 'lamp', 'Stol chirog\'i', '台灯', 'táidēng', 25, '<g stroke="#1c1a33" stroke-width="2"><path d="M276 64h16l-3-4h-10z" fill="#8d5a3b"/><path d="M284 60v-12" fill="none"/><path d="M274 48l4-14h12l4 14z" fill="#ffd166"/></g>'),
    RI('r_plant', 'plant', 'Bambuk guli', '竹子', 'zhúzi', 30, '<g stroke="#1c1a33" stroke-width="2"><path d="M232 168h22l-3 16h-16z" fill="#c08552"/><g stroke="#3e8e2f" stroke-width="3"><path d="M238 168v-46M244 168v-38M250 168v-50" fill="none"/></g><g fill="#6ab04c" stroke-width="1.4"><path d="M238 132q-10-4-12 2q8 2 12-2z"/><path d="M244 140q10-4 12 2q-8 2-12-2z"/><path d="M250 124q10-6 12 0q-8 3-12 0z"/></g></g>'),
    RI('r_bed', 'bed', 'Yumshoq to\'shak', '床', 'chuáng', 50, '<g stroke="#1c1a33" stroke-width="2.2"><path d="M14 196q0-30 45-30t45 30z" fill="#ef476f"/><ellipse cx="59" cy="196" rx="45" ry="10" fill="#ffb3c8"/><ellipse cx="59" cy="193" rx="32" ry="6" fill="#fff0f5" stroke="none"/></g>'),
    RI('r_rug', 'rug', 'Gilam', '地毯', 'dìtǎn', 35, '<g stroke="#1c1a33" stroke-width="2"><ellipse cx="170" cy="198" rx="72" ry="14" fill="#5b4ff0"/><ellipse cx="170" cy="198" rx="58" ry="9" fill="none" stroke="#ffd166" stroke-width="2"/></g>'),
    RI('r_bowl', 'bowl', 'Idish', '碗', 'wǎn', 15, '<g stroke="#1c1a33" stroke-width="2"><path d="M106 198h28l-4 10h-20z" fill="#2f7cf6"/><ellipse cx="120" cy="198" rx="14" ry="3.5" fill="#c08552"/></g>'),
    RI('r_wall_mint', 'wall', 'Yalpiz devor', '墙', 'qiáng', 20, '#dff5ea'),
    RI('r_wall_sky', 'wall', 'Osmon devor', '墙', 'qiáng', 20, '#dcecff'),
    RI('r_wall_red', 'wall', 'Xitoy qizil devor', '中国红', 'zhōngguó hóng', 40, '#f9d4cf')
  ];
  function houseState(d) { d = d || dogState(); d.house = d.house || { own: {}, on: {} }; d.house.own = d.house.own || {}; d.house.on = d.house.on || {}; return d.house; }
  function roomSVG(on, wear, opts) {
    opts = opts || {};
    const items = Object.values(on || {}).map((id) => ROOM_ITEMS.find((x) => x.id === id)).filter(Boolean);
    const wall = (items.find((x) => x.slot === 'wall') || {}).svg || '#fdf3e7';
    const g = (x) => '<g class="ri" data-ri="' + x.id + '">' + x.svg + '</g>';
    const ghosts = opts.ghosts ? ROOM_ITEMS.filter((x) => x.slot !== 'wall' && !items.some((y) => y.slot === x.slot)).filter((x, i, a) => a.findIndex((y) => y.slot === x.slot) === i)
      .map((x) => { const bb = { window: [15, 20, 70, 70], clock: [95, 26, 26, 26], picture: [130, 24, 60, 54], scroll: [200, 18, 28, 78], lantern: [234, 4, 26, 50], shelf: [262, 66, 48, 114], lamp: [272, 34, 24, 30], plant: [230, 118, 26, 66], bed: [14, 166, 90, 40], rug: [100, 186, 140, 24], bowl: [106, 192, 28, 16] }[x.slot]; return bb ? '<g class="ghost" data-gslot="' + x.slot + '"><rect x="' + bb[0] + '" y="' + bb[1] + '" width="' + bb[2] + '" height="' + bb[3] + '" rx="6" fill="none" stroke="#b9b3dd" stroke-width="1.2" stroke-dasharray="3 4" opacity=".75"/><text x="' + (bb[0] + bb[2] / 2) + '" y="' + (bb[1] + bb[3] / 2 + 5) + '" text-anchor="middle" font-size="14" fill="#9b94c9" stroke="none">+</text></g>' : ''; }).join('') : '';
    const order = ['window', 'clock', 'picture', 'scroll', 'lantern', 'shelf', 'lamp', 'plant', 'rug', 'bed', 'bowl'];
    const placed = order.map((sl) => items.find((x) => x.slot === sl)).filter(Boolean);
    const under = placed.filter((x) => x.slot === 'rug').map(g).join(''), over = placed.filter((x) => x.slot !== 'rug').map(g).join('');
    const dw = (wear || []).filter((w) => slotOf(w) !== 'bg');
    return '<svg class="room" viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="150" fill="' + wall + '"/><rect y="150" width="320" height="70" fill="#e9d3b4"/><path d="M0 150h320M0 172h320M0 196h320" stroke="#d4b993" stroke-width="1.5"/><path d="M60 150v22M150 172v24M240 150v22M110 196v24M270 196v24" stroke="#d4b993" stroke-width="1.5"/>' +
      ghosts + under + over + '<g transform="translate(118 92)">' + doggy(opts.mood || 'happy', 118, dw).replace('<svg class="doggy"', '<svg class="doggy" x="0" y="0"') + '</g></svg>';
  }
  let houseQuiz = null, houseMsg = null;
  function vHouse(v) {
    if (!P.active) { go('home'); return; }
    const d = dogState(), h = houseState(d), own = ROOM_ITEMS.filter((x) => h.own[x.id]);
    const td = dayKey(); d.hq = d.hq && d.hq.d === td ? d.hq : { d: td, n: 0 };
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="hsBack">' + IC.back + '</button><div class="title"><b>🏠 ' + esc(d.name || 'Doggy') + '\'ning uyi</b><span>buyumni bosing — xitoychasini eshitasiz</span></div><span class="pill">🦴 ' + (d.bones || 0) + '</span></div>' +
      '<div class="house-wrap"><div class="card-ui room-card"><div id="hsRoom">' + roomSVG(h.on, d.wear, { ghosts: true }) + '</div><div class="room-say" id="hsSay">' + (houseMsg || (own.length ? '👆 Buyumni bosing — xitoycha nomini aytaman!' : '🛋 Uy hali bo\'sh. <b>+</b> belgisini yoki «Uy do\'koni»dagi buyumni bosing!')) + '</div>' +
      '<div class="row" style="justify-content:center;gap:8px;margin-top:8px"><button class="btn primary" id="hsQ"' + (own.filter((x) => x.slot !== 'wall').length < 2 ? ' disabled' : '') + '>🎯 Topib ber (+🦴2)</button><span class="small muted">bugun ' + d.hq.n + '/5</span><button class="btn shop-jump" id="hsShop">🛋 Uy do\'koni ↓</button></div></div>' +
      '<div class="house-shop" id="hsShopBox"><div class="section-title" style="margin-top:0"><h3>🛋 Uy do\'koni</h3><span class="small muted">' + own.length + '/' + ROOM_ITEMS.length + ' · 🦴 ' + (d.bones || 0) + '</span></div>' +
      '<div class="room-shop">' + ROOM_ITEMS.map((x) => { const has = h.own[x.id], on = h.on[x.slot] === x.id; return '<div class="rs-it' + (on ? ' on' : '') + '"><div class="rs-zh">' + esc(x.zh) + '</div><div class="rs-py">' + esc(x.py) + '</div><b>' + esc(x.name) + '</b>' + (has ? '<button class="btn sm ' + (on ? 'primary' : '') + '" data-hput="' + x.id + '">' + (on ? 'Joyida ✓' : 'Qo\'yish') + '</button>' : '<button class="btn sm" data-hbuy="' + x.id + '"' + ((d.bones || 0) < x.price ? ' disabled' : '') + '>🦴 ' + x.price + '</button>') + '<button class="rs-say" data-hsay="' + x.id + '" aria-label="Tinglash">🔊</button></div>'; }).join('') + '</div></div></div>';
    houseMsg = null;
    const say = (x, extra) => { $('#hsSay', v).innerHTML = (extra || '') + '<span class="dog-word inl"><b class="han">' + esc(x.zh) + '</b> <span>' + esc(x.py) + '</span> — <em>' + esc(x.name) + '</em></span>'; speak(x.zh, true); };
    $('#hsBack', v).onclick = () => go('dog');
    $$('[data-hsay]', v).forEach((b) => (b.onclick = () => say(ROOM_ITEMS.find((x) => x.id === b.dataset.hsay))));
    $$('[data-hbuy]', v).forEach((b) => (b.onclick = () => { const x = ROOM_ITEMS.find((y) => y.id === b.dataset.hbuy); if ((d.bones || 0) < x.price) return; d.bones -= x.price; h.own[x.id] = 1; h.on[x.slot] = x.id; saveST(); scheduleBackup(); syncDog(); houseMsg = '🎉 Yangi buyum: <span class="dog-word inl"><b class="han">' + esc(x.zh) + '</b> <span>' + esc(x.py) + '</span> — <em>' + esc(x.name) + '</em></span>'; speak(x.zh, true); render(); }));
    $$('[data-hput]', v).forEach((b) => (b.onclick = () => { const x = ROOM_ITEMS.find((y) => y.id === b.dataset.hput); if (h.on[x.slot] === x.id) delete h.on[x.slot]; else h.on[x.slot] = x.id; saveST(); syncDog(); render(); }));
    $('#hsShop', v).onclick = () => $('#hsShopBox', v).scrollIntoView({ behavior: 'smooth', block: 'start' });
    $$('#hsRoom .ghost', v).forEach((gh) => (gh.onclick = () => {
      const opts = ROOM_ITEMS.filter((y) => y.slot === gh.dataset.gslot);
      const m = modal('<h2>🛋 Shu joyga nima qo\'yamiz?</h2><div class="room-shop" style="margin-top:10px">' + opts.map((x) => '<div class="rs-it"><div class="rs-zh">' + esc(x.zh) + '</div><div class="rs-py">' + esc(x.py) + '</div><b>' + esc(x.name) + '</b>' + (h.own[x.id] ? '<button class="btn sm primary" data-mput="' + x.id + '">Qo\'yish</button>' : '<button class="btn sm primary" data-mbuy="' + x.id + '"' + ((d.bones || 0) < x.price ? ' disabled' : '') + '>🦴 ' + x.price + '</button>') + '<button class="rs-say" data-msay="' + x.id + '">🔊</button></div>').join('') + '</div><p class="small muted" style="margin:8px 0 0">Sizda 🦴 ' + (d.bones || 0) + ' suyak. Suyak kunlik vazifalardan va ustoz sovg\'alaridan keladi.</p><div class="actions"><button class="btn" data-a="c">Yopish</button></div>');
      m.el.querySelector('[data-a="c"]').onclick = () => m.close();
      $$('[data-msay]', m.el).forEach((b) => (b.onclick = () => speak(ROOM_ITEMS.find((y) => y.id === b.dataset.msay).zh, true)));
      $$('[data-mput]', m.el).forEach((b) => (b.onclick = () => { const x = ROOM_ITEMS.find((y) => y.id === b.dataset.mput); h.on[x.slot] = x.id; saveST(); syncDog(); m.close(); render(); }));
      $$('[data-mbuy]', m.el).forEach((b) => (b.onclick = () => { const x = ROOM_ITEMS.find((y) => y.id === b.dataset.mbuy); if ((d.bones || 0) < x.price) return; d.bones -= x.price; h.own[x.id] = 1; h.on[x.slot] = x.id; saveST(); scheduleBackup(); syncDog(); houseMsg = '🎉 Yangi buyum: <span class="dog-word inl"><b class="han">' + esc(x.zh) + '</b> <span>' + esc(x.py) + '</span> — <em>' + esc(x.name) + '</em></span>'; speak(x.zh, true); m.close(); render(); }));
    }));
    $$('#hsRoom .ri', v).forEach((gEl) => (gEl.onclick = () => {
      const x = ROOM_ITEMS.find((y) => y.id === gEl.dataset.ri); if (!x) return;
      gEl.classList.remove('pop'); void gEl.getBoundingClientRect(); gEl.classList.add('pop');
      if (houseQuiz) {
        if (x.id === houseQuiz.id) { d.hq.n++; const bonus = d.hq.n <= 5; if (bonus) d.bones = (d.bones || 0) + 2; saveST(); houseQuiz = null; say(x, '✅ To\'g\'ri! ' + (bonus ? '🦴 +2 · ' : '')); setTimeout(() => { if (route().name === 'house') render(); }, 1400); }
        else { $('#hsSay', v).innerHTML = '❌ Bu — <b class="han">' + esc(x.zh) + '</b> (' + esc(x.name) + '). Yana urining: <b class="han">' + esc(houseQuiz.zh) + '</b> qayerda?'; speak(x.zh, true); }
        return;
      }
      say(x);
    }));
    $('#hsQ', v).onclick = () => {
      const pool = own.filter((x) => x.slot !== 'wall' && h.on[x.slot] === x.id); if (pool.length < 2) return;
      houseQuiz = pool[Math.floor(Math.random() * pool.length)];
      $('#hsSay', v).innerHTML = '🎯 Doggy so\'raydi: <b class="han" style="font-size:26px">' + esc(houseQuiz.zh) + '</b> qayerda? Rasmda bosing!';
      speak(houseQuiz.zh, true);
    };
  }

  /* ---- 🐶 Guruhdoshlar Doggy'lari ---- */
  function dogPublic() { const d = dogState(); return { wear: d.wear.slice(0, 12), name: (d.name || '').slice(0, 16), st: dogStage().i, room: houseState(d).on, love: dogLove(d), food: (d.need && d.need.food) || null, sick: !!d.sick }; }
  let dogSyncT = null;
  /* «Oxirgi kirgan» vaqti — ilova ochilganda/qaytilganda (10 daqiqada bir marta), o'yin o'ynalmasa ham */
  function seenPing() {
    const p = me(); if (!p || !p.group || navigator.onLine === false) return;
    const k = 'hskm_seen_' + sidOf(p); if (Date.now() - (+LS.get(k, 0) || 0) < 600000) return;
    LS.set(k, Date.now()); sbRpc('seen_ping', { p_sid: sidOf(p) }).catch(() => { LS.set(k, 0); });
  }
  function syncDog() {
    const p = me(); if (!p || !p.group || navigator.onLine === false) return;
    clearTimeout(dogSyncT);
    dogSyncT = setTimeout(() => { const pub = dogPublic(), sig = JSON.stringify(pub), k = 'hskm_dogsig_' + sidOf(p); if (LS.get(k, '') === sig) return; sbRpc('set_dog', { p_sid: sidOf(p), p_dog: pub }).then((ok) => { if (ok) LS.set(k, sig); }).catch(() => {}); }, 1500);
  }
  async function vFriends(v) {
    const p = me(); if (!p) { go('home'); return; }
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="frBack">' + IC.back + '</button><div class="title"><b>🐶 Guruhdoshlar Doggy\'lari</b><span>' + (p.group ? esc(p.group.name) : 'guruh yo\'q') + '</span></div><button class="icon-btn" id="frRe">' + IC.refresh + '</button></div><div id="frBody"><div class="empty">⏳</div></div>';
    $('#frBack', v).onclick = () => go('dog'); $('#frRe', v).onclick = () => render();
    if (!p.group) { $('#frBody', v).innerHTML = '<div class="empty">Guruhga qo\'shilganingizdan keyin guruhdoshlaringizning Doggy\'larini ko\'rasiz.</div>'; return; }
    syncDog(); lobbyJoin();
    $('#frBody', v).insertAdjacentHTML('beforebegin', '<div class="card-ui duel-card"><h3 style="margin:0 0 8px">⚔️ Jonli duel <span class="small muted">— 10 savol, tez va to\'g\'ri topgan yutadi (🦴20)</span></h3><div id="qdOnline"></div><div class="row" style="margin-top:8px"><button class="btn sm" id="qdLink">🔗 Havola orqali chaqirish</button></div></div>');
    drawLobby($('#qdOnline', v)); setTimeout(() => { const f = $('#qdOnline'); if (f) drawLobby(f); }, 2500);
    $('#qdLink', v).onclick = () => qdInvite(null);
    let r;
    try { r = await sbRpc('group_dogs', { p_sid: sidOf(p) }); } catch (e) { $('#frBody', v).innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; return; }
    if (route().name !== 'friends') return;
    r = Object.assign({ mine: 0, mine_today: 0, dogs: [] }, r && !Array.isArray(r) ? r : {}); r.dogs = r.dogs || [];
    ST.likesGot = ST.likesGot || 0;
    if (r.mine > ST.likesGot) { const add = Math.min(10, r.mine - ST.likesGot); ST.likesGot = r.mine; dogState().bones = (dogState().bones || 0) + add; saveST(); setTimeout(() => toast('💖 Doggy\'ingizga ' + add + ' ta yangi ❤️ bosildi! 🦴 +' + add, 'ok'), 300); }
    const body = $('#frBody', v);
    body.innerHTML = '<div class="install" style="margin-bottom:12px"><div class="ic">💖</div><div><b>Sizning Doggy\'ingiz: ❤️ ' + r.mine + '</b><div class="small muted">Bugun: ' + r.mine_today + ' ta. Har bir ❤️ — sizga 🦴 1. Doggy\'ingizni chiroyli kiyintiring va uyini bezang!</div></div></div>' +
      (r.dogs.length ? '<div class="fr-grid">' + r.dogs.map((x) => { const dg = x.dog || {}; return '<div class="fr-card" data-fr="' + esc(x.sid) + '"><div class="fr-dog">' + doggy('happy', 104, dg.wear || []) + '</div><b>' + esc(dg.name || 'Doggy') + '</b><span class="small muted">' + esc(x.avatar || '') + ' ' + esc(x.name) + '</span><button class="btn sm like' + (x.liked ? ' on' : '') + '" data-like="' + esc(x.sid) + '"' + (x.liked ? ' disabled' : '') + '>' + (x.liked ? '💖' : '🤍') + ' ' + x.likes + '</button></div>'; }).join('') + '</div><p class="small muted" style="margin-top:10px">Har bir Doggy\'ga kuniga bitta ❤️ bosish mumkin. Kartani bosing — uyini ko\'rasiz.</p>'
        : '<div class="empty">Guruhdoshlaringiz hali Doggy\'sini kiyintirmagan. Birinchi bo\'ling! 🐶</div>');
    $$('[data-like]', body).forEach((b) => (b.onclick = async (e) => {
      e.stopPropagation(); b.disabled = true;
      try { const n = await sbRpc('like_dog', { p_sid: sidOf(p), p_to: b.dataset.like }); if (n >= 0) { b.innerHTML = '💖 ' + n; b.classList.add('on'); burst(b.parentNode, ['❤️', '💖']); } } catch (er) { toast(er.message, 'bad'); b.disabled = false; }
    }));
    $$('[data-fr]', body).forEach((c) => (c.onclick = () => {
      const x = r.dogs.find((y) => y.sid === c.dataset.fr), dg = x.dog || {};
      const m = modal('<h2>🏠 ' + esc(dg.name || 'Doggy') + '</h2><div class="small muted">' + esc(x.name) + 'ning Doggy\'si · ' + (DOG_STAGES[dg.st || 0] || DOG_STAGES[0])[1] + '</div><div style="margin-top:10px">' + roomSVG(dg.room || {}, dg.wear || []) + '</div><div class="room-say small" id="frSay">Buyumni bosing — xitoychasini eshitasiz</div><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>');
      $$('.ri', m.el).forEach((gEl) => (gEl.onclick = () => { const it = ROOM_ITEMS.find((y) => y.id === gEl.dataset.ri); if (!it) return; $('#frSay', m.el).innerHTML = '<span class="dog-word inl"><b class="han">' + esc(it.zh) + '</b> <span>' + esc(it.py) + '</span> — <em>' + esc(it.name) + '</em></span>'; speak(it.zh, true); }));
      m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
    }));
  }

  /* ---- 🧊 Seriya himoyasi ---- */
  const weekKey = (t) => { const d = t ? new Date(t) : new Date(); const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)); return x.getUTCFullYear() + '-' + Math.ceil(((x - y0) / 86400000 + 1) / 7); };
  const FREEZE_PRICE = 40, FREEZE_MAX = 2;
  function applyFreeze() {
    if (!P.active || !(ST.freezes > 0)) return;
    const act = (k) => ST.days[k] && ST.days[k].pairs > 0; ST.frozen = ST.frozen || {};
    const miss = []; const d = new Date(); d.setDate(d.getDate() - 1);
    for (let i = 0; i < 7; i++) { const k = dayKey(d); if (act(k)) break; if (!ST.frozen[k]) miss.push(k); d.setDate(d.getDate() - 1); if (i === 6) return; }
    if (!miss.length || miss.length > ST.freezes) return;
    miss.forEach((k) => (ST.frozen[k] = 1)); ST.freezes -= miss.length; saveST();
    setTimeout(() => toast('🧊 Seriya himoyasi ishladi! ' + miss.length + ' kun o\'tkazib yuborildi, lekin 🔥 seriya saqlandi', 'ok'), 800);
  }
  function freezeCardHTML() {
    const n = ST.freezes || 0, bought = ST.freezeWeek === weekKey(), d = dogState();
    return '<div class="card-ui mystery freeze-card"><div class="mb-ic">🧊</div><div style="flex:1"><b>Seriya himoyasi · ' + n + '/' + FREEZE_MAX + '</b><div class="small muted">Bir kun mashq qilolmasangiz ham 🔥 ' + streak() + ' kunlik seriya uzilmaydi. Haftasiga bittadan olinadi.</div></div><button class="btn primary" id="frzBuy"' + (bought || n >= FREEZE_MAX || (d.bones || 0) < FREEZE_PRICE ? ' disabled' : '') + '>' + (bought ? 'Bu hafta olindi' : n >= FREEZE_MAX ? 'To\'la' : '🦴 ' + FREEZE_PRICE) + '</button></div>';
  }
  function bindFreeze(v) { const b = $('#frzBuy', v); if (!b) return; b.onclick = () => { const d = dogState(); if ((d.bones || 0) < FREEZE_PRICE || ST.freezeWeek === weekKey() || (ST.freezes || 0) >= FREEZE_MAX) return; d.bones -= FREEZE_PRICE; ST.freezes = (ST.freezes || 0) + 1; ST.freezeWeek = weekKey(); saveST(); scheduleBackup(); toast('🧊 Seriya himoyasi olindi!', 'ok'); render(); }; }

  /* ---- 🎉 Bayram tadbirlari ---- */
  const EVENTS = [
    { id: 'newyear', name: 'Yangi yil', zh: '新年快乐', py: 'xīnnián kuàilè', ic: '❄️', cls: 'ev-ny', from: '12-15', to: '01-10', items: ['ev_tree', 'ev_nyscarf', 'bg_fireworks', 'ev_earmuff', 'ev_snowman', 'ev_giftbox', 'bg_snowtown'] },
    { id: 'spring', name: 'Bahor bayrami (Xitoy Yangi yili)', zh: '春节快乐', py: 'chūnjié kuàilè', ic: '🧧', cls: 'ev-sp', dates: [['2027-02-03', '2027-02-21'], ['2028-01-23', '2028-02-10'], ['2029-02-10', '2029-02-28'], ['2030-01-30', '2030-02-17']], items: ['ev_hongbao', 'ev_tang', 'bg_lanterns', 'ev_goat', 'ev_fu', 'ev_firecracker', 'bg_couplets'] },
    { id: 'navruz', name: 'Navro\'z', zh: '春天来了', py: 'chūntiān lái le', ic: '🌷', cls: 'ev-nv', from: '03-14', to: '03-25', items: ['ev_tulip', 'ev_sumalak', 'bg_spring'] },
    { id: 'dragon', name: 'Ajdar qayig\'i bayrami', zh: '端午节快乐', py: 'duānwǔjié kuàilè', ic: '🐉', cls: 'ev-dr', dates: [['2027-06-05', '2027-06-12'], ['2028-05-25', '2028-06-01'], ['2029-06-13', '2029-06-20']], items: ['ev_zongzi'] },
    { id: 'indep', name: 'Mustaqillik kuni', zh: '独立日快乐', py: 'dúlìrì kuàilè', ic: '🇺🇿', cls: 'ev-uz', from: '08-28', to: '09-03', items: ['ev_flag'] },
    { id: 'moon', name: 'Oy bayrami', zh: '中秋节快乐', py: 'zhōngqiūjié kuàilè', ic: '🥮', cls: 'ev-mn', dates: [['2027-09-11', '2027-09-18'], ['2028-09-29', '2028-10-06'], ['2029-09-18', '2029-09-25']], items: ['ev_mooncake', 'bg_fullmoon'] },
    { id: 'teacher', name: 'Ustozlar kuni', zh: '老师辛苦了', py: 'lǎoshī xīnkǔ le', ic: '💐', cls: 'ev-tc', from: '09-28', to: '10-03', items: ['ev_flowers'] }
  ];
  function activeEvent() {
    const forced = (location.search.match(/[?&]event=([a-z]+)/) || [])[1]; if (forced) return EVENTS.find((e) => e.id === forced) || null;
    const t = dayKey(), md = t.slice(5);
    return EVENTS.find((e) => e.dates ? e.dates.some(([a, b]) => t >= a && t <= b) : e.from <= e.to ? md >= e.from && md <= e.to : md >= e.from || md <= e.to) || null;
  }
  const isWed = () => new Date().getDay() === 3;
  function eventYearKey(ev) { const t = new Date(); return ev.id + '-' + (ev.id === 'newyear' && t.getMonth() === 0 ? t.getFullYear() - 1 : t.getFullYear()); }
  function eventBannerHTML() {
    const ev = activeEvent();
    if (ev) { const E = (ST.ev = ST.ev || {}), k = eventYearKey(ev), st = E[k] || { days: {} }, got = st.days[dayKey()];
      return '<div class="event-card ' + ev.cls + '"><div class="ev-ic">' + ev.ic + '</div><div style="flex:1;min-width:0"><b>' + esc(ev.name) + '</b><div class="ev-zh"><span class="han">' + ev.zh + '</span> ' + ev.py + '</div><div class="small">Bayram buyumlari do\'konda · ' + (Object.keys(st.days).length >= 3 ? '🏅 bayram nishoni olindi · ' + Object.keys(st.days).length + ' kun sovg\'a' : Object.keys(st.days).length + '/3 kun → bayram nishoni') + '</div></div><button class="btn ' + (got ? '' : 'primary') + ' sm" id="evGo"' + (got ? ' disabled' : '') + '>' + (got ? '✅ Olindi' : '🧧 Sovg\'a') + '</button></div>'; }
    if (isWed()) return '<div class="event-card ev-wed"><div class="ev-ic">🎉</div><div style="flex:1"><b>Chorshanba bonusi!</b><div class="small">Bugun kunlik vazifalar uchun suyak <b>2 barobar</b> 🦴×2</div></div></div>';
    return '';
  }
  function openEnvelope() {
    const ev = activeEvent(); if (!ev || !P.active) return;
    const E = (ST.ev = ST.ev || {}), k = eventYearKey(ev); E[k] = E[k] || { days: {} }; if (E[k].days[dayKey()]) return;
    const d = dogState(), rnd = Math.random(), pool = ev.items.filter((id) => !d.items[id]);
    let html;
    if (pool.length && rnd < 0.3) { const id = pool[Math.floor(Math.random() * pool.length)], it = DOG_ITEMS.find((x) => x.id === id); d.items[id] = 1; dogPut(d, id); html = '<div class="reward item">' + doggy('happy', 70, [id]) + '<b>' + esc(it.name) + '</b><small>bayram buyumi</small></div>'; }
    else { const b = [10, 15, 20, 25, 30, 40][Math.floor(Math.random() * 6)]; d.bones = (d.bones || 0) + b; html = '<div class="reward"><span class="ri">🦴</span><b>+' + b + '</b><small>suyak</small></div>'; }
    E[k].days[dayKey()] = 1;
    if (Object.keys(E[k].days).length === 3) { ST.badges = ST.badges || []; const bt = ev.ic + ' ' + ev.name + ' ' + k.slice(-4); ST.badges.push({ gid: 'ev-' + k, t: bt, from: 'Bayram', at: new Date().toISOString() }); html += '<div class="reward badge-r"><span class="ri">' + ev.ic + '</span><b>' + esc(ev.name) + '</b><small>bayram nishoni</small></div>'; }
    saveST(); scheduleBackup(); syncDog();
    const m = modal('<div class="gift-modal"><div class="gm-top"><div class="gift-box open">' + (ev.id === 'spring' ? '🧧' : ev.ic) + '</div></div><div class="gm-kick">' + esc(ev.name) + '</div><h2 class="han">' + ev.zh + '</h2><div class="small muted">' + ev.py + '</div><div class="rewards">' + html + '</div><p class="small muted">Ertaga yana keling — har kuni yangi sovg\'a!</p><div class="actions" style="justify-content:center"><button class="btn primary" data-a="ok">Rahmat! 谢谢！</button></div></div>');
    burst(m.el, [ev.ic, '✨', '🎉']); speak(ev.zh, true);
    m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); render(); };
  }

  /* ---- 👪 Ota-ona sahifasi ---- */
  async function vParent(v, token) {
    document.body.classList.add('parent-mode');
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    let r;
    try { r = await sbRpc('parent_view', { p_token: token || '' }); } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; return; }
    if (!r) { v.innerHTML = '<div class="empty">Havola noto\'g\'ri yoki eskirgan. O\'qituvchidan yangisini so\'rang.</div>'; return; }
    const days = []; for (let i = 27; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(dayKey(d)); }
    const dm = {}; (r.days || []).forEach((x) => (dm[x.day] = x));
    const active = days.filter((k) => dm[k]).length, wk = days.slice(-7).filter((k) => dm[k]).length;
    const mins = Math.round((r.days || []).reduce((a, x) => a + x.secs, 0) / 60), xp = (r.days || []).reduce((a, x) => a + x.xp, 0);
    const wl = r.missed || [];
    v.innerHTML = '<div class="parent">' +
      '<div class="card-ui prof-head"><div class="avatar xl">' + esc(r.avatar || '🐶') + '</div><div style="flex:1;min-width:0"><div class="small muted">👪 Ota-ona uchun hisobot</div><h2 style="margin:2px 0">' + esc(r.name) + '</h2><div class="muted small">' + esc(r.group || '') + (r.teacher ? ' · ustoz: ' + esc(r.teacher) : '') + '</div><div class="small" style="margin-top:4px">Oxirgi mashq: <b>' + relTime(r.last) + '</b></div></div></div>' +
      '<div class="tiles"><div class="tile"><b>' + wk + '/7</b><span>shu hafta faol kun</span></div><div class="tile"><b>' + active + '/28</b><span>4 haftada faol kun</span></div><div class="tile"><b>' + mins + '</b><span>daqiqa (4 hafta)</span></div><div class="tile"><b>' + xp + '</b><span>XP (4 hafta)</span></div>' +
      (r.stats ? '<div class="tile"><b>📚 ' + (r.stats.learned || 0) + '</b><span>o\'rganilgan so\'z</span></div><div class="tile"><b>🔥 ' + (r.stats.best || 0) + '</b><span>eng uzun seriya (kun)</span></div>' : '') + '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>📅 So\'nggi 4 hafta</h3><div class="pcal">' + days.map((k) => { const x = dm[k], lv = !x ? 0 : x.secs < 300 ? 1 : x.secs < 900 ? 2 : 3; return '<i class="h' + lv + (k === dayKey() ? ' today' : '') + '" title="' + k + (x ? ': ' + Math.round(x.secs / 60) + ' daq, ' + x.games + ' mashq' : ': mashq yo\'q') + '"><span>' + +k.slice(8) + '</span></i>'; }).join('') + '</div><p class="small muted" style="margin:8px 0 0">Rang qanchalik to\'q bo\'lsa, shuncha ko\'p mashq qilgan. Kuniga 10–15 daqiqa — eng yaxshi natija beradi.</p></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>📝 Uyga vazifalar</h3>' + ((r.homework || []).length ? '<div class="vlist" style="margin-top:8px">' + r.homework.map((h) => { const ok = h.done >= h.n; return '<div class="vrow"><div class="avatar">' + (ok ? '✅' : h.done ? '⏳' : '❌') + '</div><div class="m"><div class="u">' + esc(h.title) + '</div><div class="e">' + h.done + '/' + h.n + ' topshiriq' + (h.due ? ' · muddat ' + h.due : '') + '</div></div></div>'; }).join('') + '</div>' : '<p class="small muted">Hozircha vazifa berilmagan</p>') + '</div>' +
      ((r.badges || []).length ? '<div class="card-ui" style="margin-top:14px"><h3>🏅 Ustozdan nishonlar</h3><div class="badges" style="margin-top:8px">' + r.badges.map((b) => '<div class="bdg"><b>' + esc(b.b) + '</b><span>' + new Date(b.at).toLocaleDateString() + '</span></div>').join('') + '</div></div>' : '') +
      (wl.length ? '<div class="card-ui" style="margin-top:14px"><h3>🔁 Uyda takrorlash kerak bo\'lgan so\'zlar</h3><div class="miss-chips" style="margin-top:8px">' + wl.map((h) => { const w = words.find((x) => x.hanzi === h); return '<span class="mchip"><b class="han">' + esc(h) + '</b>' + (w ? '<small>' + esc(w.pinyin) + ' — ' + esc((MN(w) || '').slice(0, 30)) + '</small>' : '') + '</span>'; }).join('') + '</div></div>' : '') +
      '<p class="small muted" style="text-align:center;margin:16px 0 4px">HSK Xotira · Laoshi Zhuli · Bu sahifa faqat ko\'rish uchun</p></div>';
    parentTgCard(v, token);
  }
  async function shareParent(getTok, name) {
    try { const tk = await getTok(); const url = location.origin + location.pathname + '#parent/' + tk; let bot = null; try { bot = (await sbRpc('bot_info', {})).bot; } catch (e) {} shareLink('👪 ' + name + ' — HSK Xotira hisoboti (ota-ona uchun)' + (bot ? '\n📲 Har hafta Telegramda olish: https://t.me/' + bot + '?start=p_' + tk : ''), url); }
    catch (e) { toast(e.message, 'bad'); }
  }

  /* ---- 🎤 Talaffuz chempionati ---- */
  function weekPhrase(level) {
    const ws = levelWords(level || 1).filter((w) => (window.HSK_EX || {})[w.hanzi]);
    const cand = []; ws.forEach((w) => ((window.HSK_EX || {})[w.hanzi] || []).forEach((e) => { if (e[0] && Array.from(e[0]).length <= 10) cand.push(e); }));
    if (!cand.length) return ['你好，我是学生。', 'nǐ hǎo, wǒ shì xuésheng.', 'Salom, men o\'quvchiman.'];
    const wk = weekKey(), rnd = seededRng(strSeed('voice' + wk + level));
    return cand[Math.floor(rnd() * cand.length)];
  }
  let VC = null;
  async function contestFor(p) { const ph = weekPhrase((p.group && p.group.level) || p.target); return sbRpc('contest_get', { p_sid: sidOf(p), p_phrase: ph[0], p_py: ph[1], p_uz: ph[2] }); }
  function voiceCardHTML() { return '<div class="install voice-card" id="vcCard" style="display:none"></div>'; }
  function loadVoiceCard(v) {
    const p = me(), el = $('#vcCard', v); if (!el || !p || !p.group || navigator.onLine === false) return;
    contestFor(p).then((c) => {
      if (!c || !c.id || !$('#vcCard')) return; VC = c;
      el.style.display = '';
      el.innerHTML = '<div class="ic">🎤</div><div><b>Talaffuz chempionati</b><div class="small muted">Haftaning iborasi: <span class="han">' + esc(c.phrase) + '</span> · ' + (c.closed ? '🏆 G\'olib: ' + esc(c.winner || '') : c.sent ? '✅ yuborildi' : c.count + ' ta ishtirokchi') + '</div></div><button class="btn ' + (c.sent || c.closed ? '' : 'primary') + ' sm" id="vcGo">' + (c.sent || c.closed ? 'Ochish' : 'Yozish') + '</button>';
      $('#vcGo', el).onclick = () => go('voice');
    }).catch(() => {});
  }
  async function vVoice(v) {
    const p = me(); if (!p || !p.group) { go('home'); return; }
    v.innerHTML = '<div class="empty">⏳</div>';
    let c; try { c = await contestFor(p); } catch (e) { v.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; return; }
    if (route().name !== 'voice') return;
    let blob = null, mime = '', secs = 0, rec = null, timer = null;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="vcBack">' + IC.back + '</button><div class="title"><b>🎤 Talaffuz chempionati</b><span>' + esc(p.group.name) + ' · ' + esc(c.week) + '-hafta</span></div></div>' +
      '<div class="card-ui voice-hero"><div class="small muted">Haftaning iborasi</div><div class="vz han">' + esc(c.phrase) + '</div><div class="vp">' + esc(c.pinyin || '') + '</div><div class="small muted">' + esc(c.uz || '') + '</div><button class="btn sm" id="vcListen" style="margin-top:10px">🔊 Namunani tinglash</button></div>' +
      (c.closed ? '<div class="verdict ok" style="margin-top:14px">🏆 G\'olib: <b>' + esc(c.winner || '') + '</b>' + (c.me_win ? ' — bu siz! Tabriklaymiz! 🎉' : '') + '</div><p class="small muted" style="text-align:center">Keyingi hafta yangi ibora chiqadi.</p>'
        : '<div class="card-ui" style="margin-top:14px;text-align:center"><p class="small muted" style="margin:0 0 10px">Iborani tinglang, keyin 🎙 tugmasini bosib o\'zingiz ayting (8 soniyagacha). Ustoz eng chiroyli talaffuzni tanlaydi — g\'olibga <b>🎤 Talaffuz ustasi</b> nishoni va 🦴 50!</p>' +
          '<button class="rec-btn" id="vcRec">🎙</button><div class="small" id="vcSt" style="margin-top:8px">' + (c.sent ? '✅ Siz yuborgansiz — xohlasangiz qayta yozing' : 'Bosing va gapiring') + '</div>' +
          '<audio id="vcPlay" controls class="hidden" style="width:100%;margin-top:10px"></audio><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary hidden" id="vcSend">📤 Yuborish</button></div></div>') +
      (c.last ? '<p class="small muted" style="text-align:center;margin-top:12px">O\'tgan hafta: «' + esc(c.last.phrase) + '» — g\'olib ' + esc(c.last.winner || '') + '</p>' : '') +
      '<p class="small muted" style="text-align:center">Hozircha ' + c.count + ' ta o\'quvchi yuborgan</p>';
    $('#vcBack', v).onclick = () => go('home');
    $('#vcListen', v).onclick = () => speak(c.phrase.replace(/[，。！？、]/g, ''), true);
    if (c.closed) return;
    const st = $('#vcSt', v), rb = $('#vcRec', v), pl = $('#vcPlay', v), sb = $('#vcSend', v);
    const stop = () => { if (rec && rec.state === 'recording') rec.stop(); clearInterval(timer); };
    rb.onclick = async () => {
      if (rec && rec.state === 'recording') { stop(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Bu brauzerda ovoz yozib bo\'lmaydi — Chrome yoki Safari\'ni yangilang', 'warn');
      let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast('Mikrofonga ruxsat bering', 'warn'); }
      const types = REC_TYPES;
      mime = types.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      const chunks = []; rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 24000 } : undefined);
      rec.ondataavailable = (e) => e.data && e.data.size && chunks.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }); mime = blob.type; pl.src = URL.createObjectURL(blob); pl.classList.remove('hidden'); sb.classList.remove('hidden'); rb.classList.remove('on'); rb.textContent = '🎙'; st.textContent = '▶️ Tinglab ko\'ring. Yoqsa — yuboring, bo\'lmasa qayta yozing'; };
      const t0 = Date.now(); rec.start(); rb.classList.add('on'); rb.textContent = '⏹';
      timer = setInterval(() => { secs = Math.round((Date.now() - t0) / 1000); st.textContent = '🔴 Yozilmoqda… ' + secs + ' / 8 s'; if (Date.now() - t0 > 8000) stop(); }, 200);
    };
    sb.onclick = async () => {
      if (!blob) return; sb.disabled = true; sb.textContent = '⏳';
      const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(blob); });
      try { await sbRpc('voice_submit', { p_sid: sidOf(p), p_contest: c.id, p_audio: b64, p_mime: mime, p_secs: secs }); toast('🎤 Yuborildi! Ustoz eshitib, g\'olibni tanlaydi', 'ok'); addBones(5, 'Talaffuz chempionatida qatnashding'); render(); }
      catch (e) { toast(/contest_closed/.test(e.raw || '') ? 'Bu haftaning chempionati yopilgan' : e.message, 'bad'); sb.disabled = false; sb.textContent = '📤 Yuborish'; }
    };
  }

  /* ---- O'qituvchi: talaffuz chempionati, avtomatik rag'bat ---- */
  async function drawTContest(el, g) {
    if (!el) return;
    try {
      const ph = weekPhrase(g.level || 1);
      const c = await sbRpc('t_contest', { p_pin: TP.pin, p_code: g.code, p_phrase: ph[0], p_py: ph[1], p_uz: ph[2] });
      el.innerHTML = '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="han" style="font-size:24px">' + esc(c.phrase) + '</span><div class="small muted">' + esc(c.pinyin || '') + ' — ' + esc(c.uz || '') + '</div></div>' + (!c.entries.length ? '<button class="btn sm ghost" id="tcEdit">✏️ O\'zgartirish</button>' : '') + '</div>' +
        (c.entries.length ? '<div class="vlist" style="margin-top:10px">' + c.entries.map((x) => '<div class="vrow"><div class="avatar">' + (c.winner === x.sid ? '🏆' : esc(x.avatar || '👤')) + '</div><div class="m"><div class="u">' + esc(x.name) + ' <span class="small muted">' + (x.secs || '?') + ' s · ' + relTime(x.at) + '</span></div><audio controls preload="none" src="data:' + esc(x.mime || 'audio/webm') + ';base64,' + x.audio + '" style="width:100%;height:36px;margin-top:4px"></audio></div>' + (!c.winner ? '<div class="acts"><button class="btn sm primary" data-win="' + esc(x.sid) + '">🏆</button></div>' : '') + '</div>').join('') + '</div>'
          : '<p class="small muted" style="margin:8px 0 0">Hali hech kim yubormagan. O\'quvchilar bosh sahifadagi «🎤 Talaffuz chempionati» kartasidan yozib yuboradi.</p>') +
        (c.winner ? '<p class="small" style="margin:8px 0 0">✅ G\'olib tanlangan — unga «🎤 Talaffuz ustasi» nishoni va 🦴 50 yuborildi.</p>' : '');
      $$('[data-win]', el).forEach((b) => (b.onclick = async () => { const x = c.entries.find((y) => y.sid === b.dataset.win); if (!(await confirmBox('🏆 G\'olib', '<b>' + esc(x.name) + '</b> g\'olib bo\'ladi: «🎤 Talaffuz ustasi» nishoni va 🦴 50. Shu hafta chempionati yopiladi.', 'Tasdiqlash'))) return; try { await sbRpc('t_contest_win', { p_pin: TP.pin, p_contest: c.id, p_sid: x.sid }); toast('🏆 G\'olib e\'lon qilindi!', 'ok'); drawTContest(el, g); } catch (e) { toast(e.message, 'bad'); } }));
      const ed = $('#tcEdit', el); if (ed) ed.onclick = () => {
        const m = modal('<h2>🎤 Haftaning iborasi</h2><label class="field">Xitoycha<input class="input" id="tcZh" value="' + esc(c.phrase) + '"></label><label class="field">Pinyin<input class="input" id="tcPy" value="' + esc(c.pinyin || '') + '"></label><label class="field">Tarjima<input class="input" id="tcUz" value="' + esc(c.uz || '') + '"></label><div class="actions"><button class="btn" data-a="c">Bekor</button><button class="btn primary" data-a="ok">Saqlash</button></div>');
        m.el.querySelector('[data-a="c"]').onclick = () => m.close();
        m.el.querySelector('[data-a="ok"]').onclick = async () => { try { await sbRpc('t_contest_phrase', { p_pin: TP.pin, p_contest: c.id, p_phrase: $('#tcZh', m.el).value.trim(), p_py: $('#tcPy', m.el).value.trim(), p_uz: $('#tcUz', m.el).value.trim() }); m.close(); drawTContest(el, g); } catch (e) { toast(e.message, 'bad'); } };
      };
    } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; }
  }
  async function drawTRules(el, code) {
    if (!el) return;
    let r = {}; try { r = await sbRpc('t_rules_get', { p_pin: TP.pin, p_code: code }) || {}; } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    const on = (k) => r[k] && r[k].on, val = (k, f, d) => (r[k] && r[k][f] != null ? r[k][f] : d);
    const row = (k, txt) => '<div class="switch"><div><div class="t">' + txt + '</div></div><label class="toggle"><input type="checkbox" data-rk="' + k + '"' + (on(k) ? ' checked' : '') + '><span></span></label></div>';
    el.innerHTML = row('hw', 'Uyga vazifani muddatida 100% bajarganga — 🦴 <input class="input mini" data-rv="hw.bones" type="number" min="1" max="300" value="' + val('hw', 'bones', 30) + '">') +
      row('streak7', '7 kun ketma-ket mashq qilganga — 🦴 <input class="input mini" data-rv="streak7.bones" type="number" min="1" max="300" value="' + val('streak7', 'bones', 50) + '"> + 🔥 nishon') +
      row('week_xp', 'Haftada <input class="input mini" data-rv="week_xp.xp" type="number" min="50" max="5000" value="' + val('week_xp', 'xp', 300) + '"> XP to\'plaganga — 🦴 <input class="input mini" data-rv="week_xp.bones" type="number" min="1" max="300" value="' + val('week_xp', 'bones', 25) + '">') +
      row('top3', 'Har yakshanba kechqurun haftaning top-3 ini avtomatik taqdirlash (🦴100/60/30 + nishon)') +
      '<div class="row" style="justify-content:space-between;margin-top:10px"><span class="small muted">Sovg\'alar «' + esc(TP.name) + ' 🤖» nomidan boradi</span><button class="btn primary sm" id="trSave">Saqlash</button></div>';
    $('#trSave', el).onclick = async () => {
      const o = Object.assign({}, r); $$('[data-rk]', el).forEach((c) => (o[c.dataset.rk] = { on: c.checked }));
      $$('[data-rv]', el).forEach((i) => { const [k, f] = i.dataset.rv.split('.'); o[k] = Object.assign({}, o[k] || {}); o[k][f] = +i.value || 0; });
      try { await sbRpc('t_rules_set', { p_pin: TP.pin, p_code: code, p_rules: o }); toast('🤖 Avtomatik rag\'bat saqlandi', 'ok'); } catch (e) { toast(e.message, 'bad'); }
    };
  }

  /* ---- Darsdagi viktorina: o'qituvchi ishtirokchilarga suyak beradi ---- */
  async function quizReward(board) {
    const list = (board || []).filter((b) => b.sid);
    if (!list.length) return toast("Ishtirokchilar guruhga ulanmagan (Laoshi Zhuli kodi bilan kirmagan)", 'warn');
    const prize = (i) => [30, 20, 15][i] || 5;
    if (!(await confirmBox('🎁 Viktorina sovg\'alari', list.map((b, i) => (i + 1) + '. ' + esc(b.name) + ' — 🦴 ' + prize(i)).join('<br>'), 'Yuborish'))) return;
    let ok = 0;
    for (let i = 0; i < list.length; i++) { try { await sbRpc('t_gift', { p_pin: TP.pin, p_group: null, p_sid: list[i].sid, p_kind: 'bones', p_amount: prize(i), p_item: null, p_badge: i === 0 ? '🧠 Viktorina chempioni' : null, p_msg: 'Darsdagi viktorinada ' + (i + 1) + '-o\'rin! 👏' }); ok++; } catch (e) {} }
    ON && ON.net && ON.net.send({ t: 'gifted' });
    toast('🎁 ' + ok + ' ta o\'quvchiga sovg\'a yuborildi', ok ? 'ok' : 'bad');
  }


  /* ================= v1.9: Doggy sarguzashti, jonli duel, kunlik so'z sandig'i ================= */

  /* ---- 🗺 Doggy sarguzashti: Xitoy shaharlari bo'ylab ---- */
  const CITIES = [
    { zh: '北京', py: 'Běijīng', uz: 'Pekin', ic: '🏯', n: 5, item: 'bg_forbidden', fact: 'Xitoy poytaxti. Taqiqlangan shahar (故宫) — 500 yil davomida imperatorlar yashagan, 980 ta binodan iborat saroy.' },
    { zh: '天津', py: 'Tiānjīn', uz: 'Tyanszin', ic: '🥟', n: 5, item: 'goubuli', fact: 'Pekin yonidagi dengiz bo\'yi shahri. Mashhur «狗不理包子» (Gǒubùlǐ baozi) — «it ham qaramaydigan» deb nomlangan, lekin juda mazali!' },
    { zh: '上海', py: 'Shànghǎi', uz: 'Shanxay', ic: '🌃', n: 6, item: 'bg_shanghai', fact: 'Xitoyning eng katta shahri. «Sharq marvaridi» teleminorasi 468 metr, Shanxay minorasi esa 632 metr balandlikda.' },
    { zh: '杭州', py: 'Hángzhōu', uz: 'Xanchjou', ic: '🍵', n: 6, item: 'teacup', fact: 'G\'arbiy ko\'l (西湖) bilan mashhur. Atrofidagi tog\'larda eng qadrli yashil choy — 龙井茶 (Lóngjǐng) o\'sadi.' },
    { zh: '西安', py: 'Xī\'ān', uz: 'Sian', ic: '🗿', n: 6, item: 'terracotta', fact: 'Buyuk Ipak yo\'lining boshlanish nuqtasi — shu yo\'l orqali Samarqand bilan bog\'langan! Bu yerda 8000 dan ortiq Terrakota askarlari topilgan.' },
    { zh: '成都', py: 'Chéngdū', uz: 'Chengdu', ic: '🐼', n: 7, item: 'pandacub', fact: 'Pandalar vatani. Chengdudagi markazda yuzlab gigant pandalar parvarish qilinadi. Panda kuniga 12–38 kg bambuk yeydi.' },
    { zh: '重庆', py: 'Chóngqìng', uz: 'Chunsin', ic: '🌶', n: 7, item: 'hotpot', fact: 'Tog\'lar ustidagi shahar — metro uylarning ichidan o\'tadi! Juda achchiq 火锅 (huǒguō, hotpot) shu yerning taomi.' },
    { zh: '桂林', py: 'Guìlín', uz: 'Guylin', ic: '🏞', n: 7, item: 'bg_guilin', fact: '«桂林山水甲天下» — Guylinning tog\'u suvi dunyoda birinchi. Li daryosi manzarasi 20 yuanlik pulda tasvirlangan.' },
    { zh: '广州', py: 'Guǎngzhōu', uz: 'Guanchjou', ic: '🥢', n: 8, item: 'dimsum', fact: 'Janubdagi qadimiy savdo shahri. Ertalabki choy va 点心 (diǎnxīn, dim sum) taomlari shu yerdan butun dunyoga tarqalgan.' },
    { zh: '哈尔滨', py: 'Hā\'ěrbīn', uz: 'Xarbin', ic: '❄️', n: 8, item: 'ice_crown', fact: 'Muz shahri! Qishda harorat −30°C gacha tushadi va dunyodagi eng katta muz va qor festivali o\'tadi.' }
  ];
  const ADV_KINDS = ['memory', 'tone', 'dict', 'build', 'speak', 'chain', 'fill', 'order', 'speed', 'family', 'write'];
  function advState() { ST.adv = ST.adv || { c: 0, s: 0 }; return ST.adv; }
  function cityKinds(ci) { const rnd = seededRng(strSeed('city' + ci + ((me() || {}).target || 1))); const ks = sShuffle(ADV_KINDS, rnd); const out = ['memory']; for (const k of ks) { if (out.length >= CITIES[ci].n) break; if (k !== 'memory') out.push(k); } return out; }
  function advCfg(ci) { const lv = (me() || {}).target || 1; return { level: lv, lessons: [], types: { w: true, n: false, g: false }, mode: 'meaning', size: 'easy', teams: false, mistakesOnly: false, label: '🗺 ' + CITIES[ci].uz }; }
  function advOnReport(item) {
    const A = ST.adv; if (!A || !A.pend) return;
    const pk = A.pend.k, k = item.kind === 'race' ? 'memory' : item.kind;
    if (k !== pk || A.pend.c !== A.c) return;
    const ok = item.acc == null || item.acc >= 60 || k === 'speak';
    A.pend = null;
    if (!ok) { setTimeout(() => toast('🗺 ' + CITIES[A.c].uz + ': aniqlik 60% dan past — bu bosqichni qayta urinib ko\'ring', 'warn'), 600); saveST(); return; }
    A.s++; saveST();
    if (A.s >= CITIES[A.c].n) setTimeout(() => cityDone(A.c), 900);
    else { const msg = '🗺 ' + CITIES[A.c].uz + ': ' + A.s + '/' + CITIES[A.c].n + ' bosqich ✅'; setTimeout(() => toast(msg, 'ok'), 600); }
  }
  function cityDone(ci) {
    const A = advState(), c = CITIES[ci], d = dogState(), it = DOG_ITEMS.find((x) => x.id === c.item);
    if (A.c !== ci) return;
    if (it && !d.items[it.id]) { d.items[it.id] = 1; dogPut(d, it.id); }
    d.bones = (d.bones || 0) + 30; A.c++; A.s = 0;
    let extra = '';
    if (A.c >= CITIES.length) { ST.badges = ST.badges || []; if (!ST.badges.some((b) => b.gid === 'adv-all')) ST.badges.push({ gid: 'adv-all', t: '🗺 Xitoy sayyohi', from: 'Doggy sarguzashti', at: new Date().toISOString() }); extra = '<div class="reward badge-r"><span class="ri">🗺</span><b>Xitoy sayyohi</b><small>yangi nishon</small></div>'; }
    saveST(); scheduleBackup(); syncDog();
    const m = modal('<div class="gift-modal"><div class="gm-top"><div class="gift-box open" style="font-size:72px">' + c.ic + '</div></div><div class="gm-kick">Shahar zabt etildi!</div><h2><span class="han">' + c.zh + '</span> ' + esc(c.uz) + '</h2><div class="small muted">' + c.py + '</div><p class="small" style="margin:10px 0 0">' + esc(c.fact) + '</p><div class="rewards">' + (it ? '<div class="reward item">' + doggy('happy', 70, [it.id]) + '<b>' + esc(it.name) + '</b><small>shahar sovg\'asi</small></div>' : '') + '<div class="reward"><span class="ri">🦴</span><b>+30</b><small>suyak</small></div>' + extra + '</div><div class="actions" style="justify-content:center"><button class="btn primary" data-a="ok">' + (A.c < CITIES.length ? 'Keyingi shahar: ' + CITIES[A.c].zh + ' →' : '🏆 Zo\'r!') + '</button></div></div>');
    burst(m.el, [c.ic, '🎉', '✨']); speak(c.zh, true);
    m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); go('map'); };
  }
  function advStart(ci, k) {
    const A = advState(), cfg = advCfg(ci);
    if (k !== 'memory' && k !== 'speed' && !drillItems(k, cfg).length) { A.s++; saveST(); toast('Bu mashq sizning darajangizda yo\'q — bosqich o\'tkazildi', 'ok'); if (A.s >= CITIES[ci].n) cityDone(ci); else render(); return; }
    A.pend = { c: ci, k }; saveST();
    if (k === 'memory') startGame(cfg); else if (k === 'speed') startGame(Object.assign(cfg, { speed: true })); else startDrill(k, cfg);
  }
  function cityModal(ci) {
    const A = advState(), c = CITIES[ci], ks = cityKinds(ci), done = ci < A.c, cur = ci === A.c, it = DOG_ITEMS.find((x) => x.id === c.item);
    const m = modal('<div class="city-m"><div class="city-ic">' + c.ic + '</div><h2><span class="han">' + c.zh + '</span> · ' + esc(c.uz) + '</h2><div class="small" style="color:var(--primary);font-weight:700">' + c.py + ' <button class="btn sm ghost" data-a="say">🔊</button></div><p class="small" style="margin:8px 0">' + esc(c.fact) + '</p>' +
      '<div class="city-steps">' + ks.map((k, i) => { const A2 = ACTS[k] || { ic: '🃏', name: k === 'memory' ? 'Xotira o\'yini' : k }; const st = done || (cur && i < A.s) ? 'ok' : cur && i === A.s ? 'now' : 'lock'; return '<div class="cs ' + st + '"><span>' + (st === 'ok' ? '✅' : st === 'now' ? '▶️' : '🔒') + '</span><b>' + (i + 1) + '. ' + A2.ic + ' ' + esc(k === 'memory' ? 'Xotira o\'yini' : k === 'speed' ? 'Tezlik' : A2.name) + '</b></div>'; }).join('') + '</div>' +
      '<div class="small muted" style="margin-top:8px">Sovg\'a: ' + (it ? doggy('happy', 40, [it.id]) + ' <b>' + esc(it.name) + '</b>' : '') + ' + 🦴30 · har bosqichda kamida 60% aniqlik kerak</div>' +
      '<div class="actions"><button class="btn" data-a="c">Yopish</button>' + (cur ? '<button class="btn primary" data-a="go">' + (A.s ? 'Davom etish ▶️' : 'Sayohatni boshlash ▶️') + '</button>' : '') + '</div></div>');
    m.el.querySelector('[data-a="c"]').onclick = () => m.close();
    m.el.querySelector('[data-a="say"]').onclick = () => speak(c.zh, true);
    const g = m.el.querySelector('[data-a="go"]'); if (g) g.onclick = () => { m.close(); advStart(ci, ks[A.s]); };
  }
  function vMap(v) {
    if (!P.active) { go('home'); return; }
    const A = advState(), n = CITIES.length, W = 360, H = 120 + n * 108;
    const pos = (i) => ({ x: i % 2 ? 268 : 92, y: H - 80 - i * 108 });
    let path = ''; for (let i = 0; i < n; i++) { const p = pos(i); path += (i ? ' Q ' + (i % 2 ? 300 : 60) + ' ' + (p.y + 54) + ' ' : 'M ') + p.x + ' ' + p.y; }
    const d = dogState();
    const nodes = CITIES.map((c, i) => { const p = pos(i), done = i < A.c, cur = i === A.c; return '<g class="mnode' + (done ? ' done' : cur ? ' cur' : ' lock') + '" data-city="' + i + '" transform="translate(' + p.x + ' ' + p.y + ')"><circle r="34" fill="' + (done ? '#d1fae5' : cur ? '#fff7d6' : '#e8e6f5') + '" stroke="' + (done ? '#10b981' : cur ? '#f5b301' : '#b9b3dd') + '" stroke-width="4"/><text y="10" text-anchor="middle" font-size="30">' + (i > A.c ? '🔒' : c.ic) + '</text><text y="56" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">' + c.zh + '</text><text y="72" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">' + esc(c.uz) + (cur ? ' · ' + A.s + '/' + c.n : done ? ' ✓' : '') + '</text></g>'; }).join('');
    const cp = pos(Math.min(A.c, n - 1));
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="mpBack">' + IC.back + '</button><div class="title"><b>🗺 Doggy sarguzashti</b><span>' + Math.min(A.c, n) + '/' + n + ' shahar · har shaharda sovg\'a</span></div></div>' +
      (A.c >= n ? '<div class="verdict ok">🏆 Siz butun Xitoyni aylanib chiqdingiz! «🗺 Xitoy sayyohi» nishoni sizda.</div>' : '<div class="install" style="margin-bottom:10px"><div class="ic">' + CITIES[A.c].ic + '</div><div><b>Keyingi manzil: <span class="han">' + CITIES[A.c].zh + '</span> ' + esc(CITIES[A.c].uz) + '</b><div class="small muted">' + A.s + '/' + CITIES[A.c].n + ' bosqich · sovg\'a: ' + esc((DOG_ITEMS.find((x) => x.id === CITIES[A.c].item) || {}).name || '') + '</div></div><button class="btn primary sm" id="mpGo">▶️</button></div>') +
      '<div class="card-ui map-card"><svg class="advmap" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs><rect width="' + W + '" height="' + H + '" rx="18" fill="url(#mg)"/>' +
      '<path d="' + path + '" fill="none" stroke="#c4b5fd" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 18"/>' + nodes +
      (A.c < n ? '<g transform="translate(' + (cp.x + (A.c % 2 ? -78 : 34)) + ' ' + (cp.y - 46) + ')">' + doggy('wave', 54, d.wear.filter((w) => slotOf(w) !== 'bg')) + '</g>' : '') + '</svg></div>';
    $('#mpBack', v).onclick = () => go('home');
    const mg = $('#mpGo', v); if (mg) mg.onclick = () => cityModal(A.c);
    $$('[data-city]', v).forEach((g) => (g.onclick = () => { const i = +g.dataset.city; if (i > A.c) return toast('🔒 Avval ' + CITIES[A.c].uz + ' shahrini zabt eting', 'warn'); cityModal(i); }));
    setTimeout(() => { const el = $('.mnode.cur', v); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 200);
  }

  /* ---- ⚔️ Jonli duel: guruh lobbisi (kim onlayn) + 10 savollik tezlik dueli ---- */
  let LOB = null;
  async function lobbyJoin() {
    const p = me(); if (LOB || !p || !p.group || !p.zsid || navigator.onLine === false || !isStudentAuth()) return;
    LOB = { people: [], net: null, code: p.group.code };
    try {
      LOB.net = await openChannel('lob' + p.group.code, { pid: myPid(), sid: p.sid, name: p.name, avatar: p.avatar, at: Date.now() }, {
        presence: (list) => { if (!LOB) return; LOB.people = list.filter((x) => x && x.sid && x.sid !== p.sid); const f = $('#qdOnline'); if (f) drawLobby(f); },
        msg: (m) => onLobbyMsg(m)
      });
    } catch (e) { LOB = null; }
  }
  function onLobbyMsg(m) {
    const p = me(); if (!p || m.to !== p.sid) return;
    if (m.t === 'inv') {
      const md = modal('<div class="gift-modal"><div class="gift-box">⚔️</div><h2>' + esc(m.from.avatar || '') + ' ' + esc(m.from.name) + '</h2><p>sizni <b>jonli duelga</b> chaqiryapti! 10 ta savol — kim tez va to\'g\'ri topsa, o\'sha g\'olib (🦴20).</p><div class="actions" style="justify-content:center"><button class="btn" data-a="no">Keyinroq</button><button class="btn primary" data-a="yes">⚔️ Qabul qilish</button></div></div>', { sticky: true });
      const to = setTimeout(() => { try { md.close(); } catch (e) {} }, 30000);
      md.el.querySelector('[data-a="no"]').onclick = () => { clearTimeout(to); LOB.net.send({ t: 'dec', to: m.from.sid, from: { name: p.name } }); md.close(); };
      md.el.querySelector('[data-a="yes"]').onclick = () => { clearTimeout(to); LOB.net.send({ t: 'acc', to: m.from.sid, room: m.room }); md.close(); go('qd', m.room); };
      try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
    } else if (m.t === 'acc') { if (QD && QD.room === m.room) toast('✅ Taklif qabul qilindi!', 'ok'); }
    else if (m.t === 'dec') { toast((m.from && m.from.name ? m.from.name : 'Do\'stingiz') + ' hozir o\'ynay olmaydi', 'warn'); if (QD && QD.host && !QD.opp) { qdLeave(); go('friends'); } }
  }
  function drawLobby(el) {
    if (!LOB) { el.innerHTML = '<p class="small muted" style="margin:0">Ulanmoqda…</p>'; return; }
    const ppl = []; const seen = new Set(); LOB.people.forEach((x) => { if (!seen.has(x.sid)) { seen.add(x.sid); ppl.push(x); } });
    el.innerHTML = ppl.length ? ppl.map((x) => '<div class="lob-row"><span class="dot"></span><span class="pa">' + esc(x.avatar || '👤') + '</span><b>' + esc(x.name) + '</b><button class="btn sm primary" data-inv="' + esc(x.sid) + '">⚔️ Chaqirish</button></div>').join('') : '<p class="small muted" style="margin:0">Hozir guruhdoshlardan hech kim ilovada emas. Havola orqali chaqiring 👇</p>';
    $$('[data-inv]', el).forEach((b) => (b.onclick = () => { const x = ppl.find((y) => y.sid === b.dataset.inv); qdInvite(x); }));
  }
  const newRoom = () => Math.random().toString(36).slice(2, 8).toUpperCase();
  function qdInvite(x) {
    const p = me(), room = newRoom();
    if (x && LOB && LOB.net) LOB.net.send({ t: 'inv', to: x.sid, from: { sid: p.sid, name: p.name, avatar: p.avatar }, room });
    QD_PENDING = { room, host: true, invited: x ? x.name : '' };
    go('qd', room);
  }
  let QD = null, QD_PENDING = null;
  function qdLeave() { if (QD) { clearInterval(QD.timer); try { QD.net && QD.net.leave(); } catch (e) {} } QD = null; }
  async function vQd(v, room) {
    const p = me(); if (!p) { go('home'); return; }
    if (!room) { go('friends'); return; }
    if (!QD || QD.room !== room) {
      qdLeave();
      const host = !!(QD_PENDING && QD_PENDING.room === room && QD_PENDING.host);
      QD = { room, host, invited: QD_PENDING && QD_PENDING.invited, phase: 'wait', me: { score: 0, ok: 0, i: 0, done: false }, opp: null, oppSt: { score: 0, ok: 0, i: 0, done: false }, qs: null };
      QD_PENDING = null;
      v.innerHTML = '<div class="empty">⏳ Ulanmoqda…</div>';
      try {
        QD.net = await openChannel('qd' + room, { pid: myPid(), sid: p.sid || null, name: p.name, avatar: p.avatar, level: p.target, host }, {
          presence: (list) => { if (!QD) return; const o = list.find((x) => x && x.pid !== myPid()); if (o && !QD.opp) { QD.opp = o; if (QD.host) qdMakeQs(o); } else if (!o && QD.opp && QD.phase !== 'end') { QD.oppLeft = true; if (route().name === 'qd') qdDraw(); } },
          msg: (m) => qdMsg(m)
        });
      } catch (e) { toast(e.message, 'bad'); QD = null; go('friends'); return; }
      if (!QD.host) { const ask = () => { if (QD && !QD.qs) { QD.net.send({ t: 'hi' }); setTimeout(ask, 2500); } }; setTimeout(ask, 1200); }
    }
    qdDraw();
  }
  function qdMakeQs(o) {
    const lv = Math.min((me() || {}).target || 1, o.level || 1), pool = levelWords(lv).filter((w) => w.type !== 'g' && (MN(w)));
    const list = shuffle(pool).slice(0, 10);
    const qs = list.map((w) => { const others = shuffle(pool.filter((x) => x.hanzi !== w.hanzi && fold(MN(x)) !== fold(MN(w)))).slice(0, 3); const opts = shuffle([w].concat(others)); return { h: w.hanzi, py: w.pinyin, o: opts.map((x) => (MN(x)).split(/[;,]/)[0].trim()), c: opts.indexOf(w) }; });
    QD.qs = qs; QD.lv = lv; setTimeout(() => { QD && QD.net.send({ t: 'qs', qs, lv }); qdGo(); }, 600);
  }
  function qdMsg(m) {
    if (!QD) return;
    if (m.t === 'qs' && !QD.qs) { QD.qs = m.qs; QD.lv = m.lv; qdGo(); }
    else if (m.t === 'hi' && QD.host && QD.qs) QD.net.send({ t: 'qs', qs: QD.qs, lv: QD.lv });
    else if (m.t === 'p') { QD.oppSt = m.s; if (route().name === 'qd') qdBars(); if (m.s.done && QD.me.done) qdEnd(); }
  }
  function qdGo() { if (!QD || QD.phase !== 'wait') return; QD.phase = 'cd'; QD.cd = 3; qdDraw(); const t = setInterval(() => { if (!QD) return clearInterval(t); QD.cd--; if (QD.cd <= 0) { clearInterval(t); QD.phase = 'play'; QD.qT = Date.now(); qdDraw(); } else qdDraw(); }, 800); }
  function qdBars() {
    const el = $('#qdBars'); if (!el || !QD) return;
    const o = QD.opp || { name: 'Raqib', avatar: '👤' }, me1 = me();
    el.innerHTML = [[me1.avatar + ' Siz', QD.me], [(o.avatar || '👤') + ' ' + o.name, QD.oppSt]].map(([n, s]) => '<div class="qd-bar"><span>' + esc(n) + '</span><div class="b"><i style="width:' + (s.i * 10) + '%"></i></div><b>' + s.score + '</b></div>').join('');
  }
  function qdDraw() {
    const v = $('#app .view'); if (!v || !QD || route().name !== 'qd') return;
    const head = '<div class="game-head"><button class="icon-btn" id="qdX">' + IC.back + '</button><div class="title"><b>⚔️ Jonli duel</b><span>10 savol · tez va to\'g\'ri</span></div></div>';
    if (QD.phase === 'wait') {
      const link = location.origin + location.pathname + '#qd/' + QD.room;
      v.innerHTML = head + '<div class="card-ui" style="text-align:center"><div style="font-size:54px">⚔️</div><h2>' + (QD.invited ? esc(QD.invited) + ' kutilmoqda…' : 'Raqib kutilmoqda…') + '</h2><p class="small muted">' + (QD.invited ? 'Taklif yuborildi. U «Qabul qilish» ni bosishi bilan duel boshlanadi.' : 'Do\'stingizga havolani yuboring — u ochishi bilan duel boshlanadi.') + '</p>' + (QD.oppLeft ? '<p class="small" style="color:var(--bad)">Raqib chiqib ketdi</p>' : '') + '<div class="row" style="justify-content:center"><button class="btn" id="qdShare">🔗 Havolani yuborish</button></div></div>';
      $('#qdShare', v).onclick = () => shareLink('⚔️ Men bilan HSK duelda bellash!', link);
    } else if (QD.phase === 'cd') {
      v.innerHTML = head + '<div class="card-ui" style="text-align:center;padding:40px 10px"><div class="small muted">' + esc((QD.opp || {}).name || '') + ' bilan duel</div><div class="qd-cd">' + QD.cd + '</div></div>';
    } else if (QD.phase === 'play') {
      const q = QD.qs[QD.me.i];
      if (!q) { v.innerHTML = head + '<div id="qdBars" class="qd-bars"></div><div class="card-ui" style="text-align:center"><h2>✅ Tugatdingiz!</h2><p class="muted">Raqib tugatishini kutamiz…</p></div>'; qdBars(); return; }
      v.innerHTML = head + '<div id="qdBars" class="qd-bars"></div><div class="card-ui qd-q"><div class="small muted">' + (QD.me.i + 1) + '/10 · <span id="qdT">10</span> s</div><div class="qd-h han">' + esc(q.h) + '</div><button class="btn sm ghost" id="qdSay">🔊</button><div class="qd-opts">' + q.o.map((o, i) => '<button class="qd-o" data-o="' + i + '">' + esc(o) + '</button>').join('') + '</div></div>';
      qdBars();
      $('#qdSay', v).onclick = () => speak(q.h, true);
      clearInterval(QD.timer); QD.qT = Date.now();
      QD.timer = setInterval(() => { const left = 10 - Math.floor((Date.now() - QD.qT) / 1000); const t = $('#qdT'); if (t) t.textContent = Math.max(0, left); if (left <= 0) qdAnswer(-1); }, 250);
      $$('.qd-o', v).forEach((b) => (b.onclick = () => qdAnswer(+b.dataset.o)));
    } else if (QD.phase === 'end') {
      const me1 = QD.me, op = QD.oppSt, win = me1.score > op.score ? 1 : me1.score < op.score ? -1 : 0, o = QD.opp || { name: 'Raqib' };
      v.innerHTML = head + '<div class="card-ui" style="text-align:center"><div style="font-size:60px">' + (QD.oppLeft && !op.done ? '🏳️' : win > 0 ? '🏆' : win < 0 ? '💪' : '🤝') + '</div><h2>' + (QD.oppLeft && !op.done ? 'Raqib chiqib ketdi' : win > 0 ? 'G\'alaba!' : win < 0 ? 'Bu safar ' + esc(o.name) + ' yutdi' : 'Durang!') + '</h2>' +
        '<div class="qd-res"><div><b>' + me1.score + '</b><span>Siz · ' + me1.ok + '/10</span></div><div class="vs">VS</div><div><b>' + op.score + '</b><span>' + esc(o.name) + ' · ' + op.ok + '/10</span></div></div>' +
        '<div class="rewards"><div class="reward"><span class="ri">🦴</span><b>+' + QD.prize + '</b><small>suyak</small></div></div>' +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="qdHome">Yopish</button><button class="btn primary" id="qdAgain">⚔️ Yana duel</button></div></div>';
      $('#qdHome', v).onclick = () => { qdLeave(); go('friends'); };
      $('#qdAgain', v).onclick = () => { const o2 = QD.opp; qdLeave(); qdInvite(o2 && o2.sid ? o2 : null); };
    }
    const x = $('#qdX', v); if (x) x.onclick = () => { qdLeave(); go('friends'); };
  }
  function qdAnswer(i) {
    if (!QD || QD.phase !== 'play' || QD.lock) return;
    const q = QD.qs[QD.me.i]; if (!q) return;
    QD.lock = true; clearInterval(QD.timer);
    const ms = Date.now() - QD.qT, ok = i === q.c;
    if (ok) { QD.me.ok++; QD.me.score += 100 + Math.max(0, Math.round(50 * (1 - ms / 10000))); }
    $$('.qd-o').forEach((b) => { const k = +b.dataset.o; b.disabled = true; if (k === q.c) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
    if (ok) speak(q.h);
    QD.me.i++; if (QD.me.i >= QD.qs.length) QD.me.done = true;
    QD.net.send({ t: 'p', s: QD.me }); qdBars();
    setTimeout(() => { if (!QD) return; QD.lock = false; if (QD.me.done && (QD.oppSt.done || QD.oppLeft)) qdEnd(); else qdDraw(); }, ok ? 550 : 1100);
  }
  function qdEnd() {
    if (!QD || QD.phase === 'end') return;
    QD.phase = 'end'; clearInterval(QD.timer);
    const win = QD.me.score > QD.oppSt.score ? 1 : QD.me.score < QD.oppSt.score ? -1 : 0;
    QD.prize = QD.oppLeft && !QD.oppSt.done ? 10 : win > 0 ? 20 : win < 0 ? 5 : 10;
    const d = dogState(); d.bones = (d.bones || 0) + QD.prize; saveST();
    XP0 = ST.xp || 0; addActivity({ games: 1, xp: 10 + QD.me.ok * 3 });
    report({ kind: 'qduel', level: QD.lv || 1, score: QD.me.score, acc: QD.me.ok * 10, pairs: QD.me.ok });
    if (win > 0) setTimeout(() => burst($('#app'), ['🏆', '⚔️', '✨']), 200);
    qdDraw();
  }

  /* ---- 🧰 Kunlik so'z sandig'i ---- */
  function chestWords() {
    const p = me(), lv = (p && p.target) || 1, rnd = seededRng(strSeed('chest' + dayKey() + (p ? p.id : '')));
    const pool = levelWords(lv).filter((w) => w.type !== 'g' && (MN(w)) && Array.from(w.hanzi).length <= 3);
    const notL = pool.filter((w) => !ST.learned[w.id]), src = notL.length >= 6 ? notL : pool;
    return sShuffle(src, rnd).slice(0, 3);
  }
  function chestHTML() {
    if (!P.active) return '';
    const C = ST.chest && ST.chest.d === dayKey() ? ST.chest : null, ws = chestWords();
    if (ws.length < 3) return '';
    return '<div class="card-ui chest-card' + (C && C.open ? ' opened' : '') + '"><div class="chest-ic">' + (C && C.open ? '🎁' : '🧰') + '</div><div style="flex:1;min-width:0"><b>Kunlik so\'z sandig\'i' + (ST.chestStreak > 1 ? ' · 🔥' + ST.chestStreak : '') + '</b>' +
      (C && C.open ? '<div class="small muted">Bugun ochildi ✅ Ertaga yangi 3 so\'z!</div>' : '<div class="chest-words">' + ws.map((w) => '<span class="cw" data-cw="' + esc(w.hanzi) + '"><b class="han">' + esc(w.hanzi) + '</b><small>' + esc(w.pinyin) + '</small><em>' + esc((MN(w)).split(/[;,]/)[0]) + '</em></span>').join('') + '</div><div class="small muted">Shu 3 so\'zni yodlang, keyin to\'g\'ri ayting — sandiq ochiladi!</div>') + '</div>' +
      (C && C.open ? '' : '<button class="btn primary sm" id="chGo">🔓 Ochish</button>') + '</div>';
  }
  function bindChest(v) {
    $$('[data-cw]', v).forEach((c) => (c.onclick = () => speak(c.dataset.cw, true)));
    const b = $('#chGo', v); if (b) b.onclick = chestTest;
  }
  function chestTest() {
    const ws = chestWords(); let i = 0, tries = 0;
    const m = modal('<div class="chest-test"><div class="small muted" id="ctN"></div><div id="ctBody"></div><div class="actions"><button class="btn" data-a="c">Yopish</button></div></div>');
    m.el.querySelector('[data-a="c"]').onclick = () => m.close();
    const body = $('#ctBody', m.el);
    const fail = () => { body.innerHTML = '<div style="text-align:center"><div style="font-size:48px">🔒</div><h3>Sandiq ochilmadi</h3><p class="small muted">So\'zlarni yana bir bor ko\'rib, takrorlang va qayta urining!</p><div class="chest-words">' + ws.map((w) => '<span class="cw"><b class="han">' + esc(w.hanzi) + '</b><small>' + esc(w.pinyin) + '</small><em>' + esc((MN(w)).split(/[;,]/)[0]) + '</em></span>').join('') + '</div><button class="btn primary" id="ctRe" style="margin-top:10px">🔁 Qayta urinish</button></div>'; $('#ctRe', body).onclick = () => { i = 0; tries = 0; step(); }; };
    const next = () => { i++; tries = 0; if (i >= ws.length) win(); else setTimeout(step, 700); };
    const step = () => {
      const w = ws[i], mean = (MN(w)).split(/[;,]/)[0];
      $('#ctN', m.el).textContent = (i + 1) + '/3';
      if (SRec) {
        body.innerHTML = '<div style="text-align:center"><p>Xitoychasini ayting:</p><h2>«' + esc(mean) + '»</h2><button class="mic" id="ctMic">🎤</button><p class="small muted" id="ctMsg">Mikrofonni bosing</p><button class="btn sm ghost" id="ctMc">Mikrofon ishlamayaptimi? Tanlab javob berish</button></div>';
        $('#ctMc', body).onclick = () => mc(w);
        $('#ctMic', body).onclick = () => {
          const rec = new SRec(); rec.lang = 'zh-CN'; rec.maxAlternatives = 5; rec.interimResults = false;
          const mic = $('#ctMic', body); mic.classList.add('on'); $('#ctMsg', body).textContent = '🔴 Gapiring…';
          rec.onresult = (e) => { const alts = Array.from(e.results[0]).map((a) => a.transcript); const ok = alts.some((t) => cjkOnly(t).indexOf(w.hanzi) >= 0 || plainPy(hanPy(cjkOnly(t))) === plainPy(w.pinyin)); mic.classList.remove('on');
            if (ok) { $('#ctMsg', body).innerHTML = '✅ <b class="han">' + esc(w.hanzi) + '</b> — to\'g\'ri!'; speak(w); next(); }
            else { tries++; $('#ctMsg', body).innerHTML = '❌ Eshitildi: «' + esc(alts[0] || '') + '». ' + (tries >= 2 ? 'To\'g\'risi: <b class="han">' + esc(w.hanzi) + '</b> ' + esc(w.pinyin) : 'Yana urining!'); if (tries >= 2) setTimeout(fail, 1600); } };
          rec.onerror = () => { mic.classList.remove('on'); $('#ctMsg', body).textContent = 'Eshitilmadi — yana bosing yoki tanlab javob bering'; };
          rec.onend = () => mic.classList.remove('on');
          try { rec.start(); } catch (e) { mc(w); }
        };
      } else mc(w);
    };
    const mc = (w) => {
      const lv = (me() || {}).target || 1, others = shuffle(levelWords(lv).filter((x) => x.hanzi !== w.hanzi && x.type !== 'g')).slice(0, 3), opts = shuffle([w].concat(others));
      body.innerHTML = '<div style="text-align:center"><p>Qaysi biri «<b>' + esc((MN(w)).split(/[;,]/)[0]) + '</b>»?</p><div class="qd-opts">' + opts.map((o, k) => '<button class="qd-o han" data-k="' + k + '" style="font-size:24px">' + esc(o.hanzi) + '</button>').join('') + '</div></div>';
      $$('.qd-o', body).forEach((b) => (b.onclick = () => { const o = opts[+b.dataset.k]; $$('.qd-o', body).forEach((x) => (x.disabled = true)); if (o === w) { b.classList.add('right'); speak(w); next(); } else { b.classList.add('wrong'); setTimeout(fail, 1200); } }));
    };
    const win = () => {
      const d = dogState(), y = new Date(); y.setDate(y.getDate() - 1);
      ST.chestStreak = ST.chest && ST.chest.d === dayKey(y) && ST.chest.open ? (ST.chestStreak || 1) + 1 : 1;
      ST.chest = { d: dayKey(), open: true };
      const b = [10, 15, 20, 25, 30][Math.floor(Math.random() * 5)] + (ST.chestStreak % 7 === 0 ? 50 : 0);
      d.bones = (d.bones || 0) + b;
      let extra = '';
      const pool = DOG_ITEMS.filter((x) => !x.gift && !x.notif && !x.ev && !x.adv && !x.set && !d.items[x.id] && x.price <= 45);
      if (pool.length && Math.random() < 0.2) { const it = pool[Math.floor(Math.random() * pool.length)]; d.items[it.id] = 1; extra = '<div class="reward item">' + doggy('happy', 70, [it.id]) + '<b>' + esc(it.name) + '</b><small>sandiqdan!</small></div>'; }
      ws.forEach((w) => (ST.learned[w.id] = ST.learned[w.id] || Date.now()));
      addActivity({ xp: 15 }); saveST(); scheduleBackup();
      body.innerHTML = '<div class="gift-modal"><div class="gift-box open">🎁</div><h2>Sandiq ochildi!</h2><div class="rewards"><div class="reward"><span class="ri">🦴</span><b>+' + b + '</b><small>suyak' + (ST.chestStreak % 7 === 0 ? ' (7 kunlik bonus!)' : '') + '</small></div><div class="reward xp"><span class="ri">⭐</span><b>+15</b><small>XP</small></div>' + extra + '</div><p class="small muted">🔥 ' + ST.chestStreak + ' kun ketma-ket. Har 7-kuni +50 bonus!</p></div>';
      $('#ctN', m.el).textContent = ''; burst(m.el, ['🎉', '🦴', '✨']);
      m.el.querySelector('[data-a="c"]').onclick = () => { m.close(); render(); };
    };
    step();
  }


  /* ================= v1.10: darajalarga ruxsat, Laoshi Zhuli dars testlari ================= */
  let accAt = 0;
  const lvAllowed = (lv) => { const p = me(); if (!p || !p.zsid || !p.acc || !Array.isArray(p.acc.levels) || !p.acc.levels.length) return true; return p.acc.levels.indexOf(+lv) >= 0; };
  const zlList = () => { const p = me(); return (p && p.acc && p.acc.ztests !== false && Array.isArray(p.acc.zl) ? p.acc.zl : []).filter((x) => lvAllowed(x.level)); };
  async function fetchAccess(force) {
    const p = me(); if (!p || !p.group || navigator.onLine === false) return;
    if (!force && Date.now() - accAt < 10 * 60 * 1000) return;
    accAt = Date.now();
    try {
      const a = await sbRpc('my_access', { p_sid: sidOf(p) });
      if (!a) return;
      const old = JSON.stringify(p.acc || null);
      p.acc = { levels: a.levels || null, ztests: a.ztests !== false, zl: a.zl || [] };
      if (!lvAllowed(p.target) && p.acc.levels && p.acc.levels.length) p.target = p.acc.levels[0];
      saveP();
      if (old !== JSON.stringify(p.acc) && ['home', 'setup', 'zt'].indexOf(route().name) >= 0) render();
    } catch (e) { /* oflayn — eski ruxsat qoladi */ }
  }

  /* ---- 📝 Laoshi Zhuli dars testlari ---- */
  function vZt(v) {
    const p = me(); if (!p) { go('home'); return; }
    const list = zlList(), best = (ST.ztBest = ST.ztBest || {});
    const by = {}; list.forEach((x) => (by[x.level] = by[x.level] || []).push(x));
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="ztBack">' + IC.back + '</button><div class="title"><b>📝 Dars testlari</b><span>Laoshi Zhuli\'dagi mavzu testlari · har darsga bittadan</span></div></div>' +
      (p.group && ztMissList().length ? '<div class="install zt-fixcard"><div class="ic">🎯</div><div><b>Test xatolari: ' + ztMissList().length + ' ta savol</b><div class="small muted">Testlarda noto\'g\'ri javob bergan savollaringiz — qayta yeching, to\'g\'ri topganlari ro\'yxatdan chiqadi</div></div><button class="btn primary sm" id="ztFixAll">Boshlash</button></div>' : '') +
      (!p.group ? '<div class="empty">Testlar Laoshi Zhuli kodi bilan kirgan o\'quvchilar uchun.</div>' : !list.length ? '<div class="empty">Hozircha test yo\'q yoki o\'qituvchingiz testlarni yopib qo\'ygan.</div>' :
        Object.keys(by).sort().map((lv) => '<div class="section-title"><h2>HSK ' + lv + '</h2><span class="small muted">' + by[lv].length + ' ta dars</span></div><div class="zt-grid">' + by[lv].map((x) => { const b = best[lv + '-' + x.lesson]; return '<button class="zt-it' + (b != null ? (b >= 90 ? ' gold' : b >= 70 ? ' ok' : ' try') : '') + '" data-zt="' + lv + '-' + x.lesson + '"><b>' + x.lesson + '</b><span>dars</span><em>' + (b != null ? b + '%' : '—') + '</em>' + (ztMissList(lv + '-' + x.lesson).length ? '<i class="zt-mc" title="xatolar">' + ztMissList(lv + '-' + x.lesson).length + '</i>' : '') + '</button>'; }).join('') + '</div>').join('') +
        '<p class="small muted" style="margin-top:12px">🟡 90%+ · 🟢 70%+ · 🔴 qayta ishlash kerak. Har test natijasi o\'qituvchingizga boradi.</p>');
    $('#ztBack', v).onclick = () => go('home');
    $$('[data-zt]', v).forEach((b) => (b.onclick = () => go('ztr', b.dataset.zt)));
    const zfa = $('#ztFixAll', v); if (zfa) zfa.onclick = () => go('ztm');
  }
  let ZT = null;
  async function vZtr(v, arg) {
    const p = me(); if (!p || !arg) { go('zt'); return; }
    const [lv, ls] = String(arg).split('-').map(Number);
    if (!lvAllowed(lv)) { toast('🔒 Bu darajaga o\'qituvchingiz hali ruxsat bermagan', 'warn'); go('zt'); return; }
    if (!ZT || ZT.key !== arg) {
      v.innerHTML = '<div class="empty">⏳ Test yuklanmoqda…</div>';
      let t; try { t = await sbRpc('zl_test', { p_sid: sidOf(p), p_level: lv, p_lesson: ls }); } catch (e) { v.innerHTML = '<div class="empty">' + esc(/level_locked/.test(e.raw || e.message) ? '🔒 Bu daraja yopiq' : /ztests_off/.test(e.raw || e.message) ? 'O\'qituvchingiz testlarni vaqtincha yopgan' : e.message) + '</div>'; return; }
      if (!t) { v.innerHTML = '<div class="empty">Bu dars uchun test topilmadi</div>'; return; }
      if (route().name !== 'ztr') return;
      ZT = { key: arg, t, i: 0, ans: [], t0: Date.now(), res: null };
    }
    ztDraw(v);
  }
  function ztDraw(v) {
    v = v || $('#app .view'); if (!v || !ZT) return;
    const t = ZT.t, n = t.questions.length;
    const head = '<div class="game-head"><button class="icon-btn" id="ztX">' + IC.back + '</button><div class="title"><b>📝 HSK ' + t.level + ' · ' + t.lesson + '-dars</b><span>Laoshi Zhuli testi · ' + n + ' savol</span></div></div>';
    if (ZT.res) {
      const r = ZT.res, acc = Math.round((r.ok / r.n) * 100);
      v.innerHTML = head + '<div class="card-ui" style="text-align:center"><div style="font-size:56px">' + (acc >= 90 ? '🏆' : acc >= 70 ? '👏' : '💪') + '</div><h2>' + r.ok + ' / ' + r.n + ' · ' + acc + '%</h2><p class="muted">' + (acc >= 90 ? 'A\'lo! Bu darsni yaxshi bilasiz.' : acc >= 70 ? 'Yaxshi! Xatolarni ko\'rib chiqing.' : 'Bu darsni yana takrorlang — xatolar pastda.') + '</p>' +
        '<div class="rewards"><div class="reward xp"><span class="ri">⭐</span><b>+' + ZT.xp + '</b><small>XP</small></div>' + (ZT.bones ? '<div class="reward"><span class="ri">🦴</span><b>+' + ZT.bones + '</b><small>suyak</small></div>' : '') + '</div>' +
        '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="ztList">Testlar ro\'yxati</button>' + (ztMissList(t.level + '-' + t.lesson).length ? '<button class="btn primary" id="ztFix">🎯 Xatolar ustida ishlash (' + ztMissList(t.level + '-' + t.lesson).length + ')</button>' : '') + '<button class="btn' + (ztMissList(t.level + '-' + t.lesson).length ? '' : ' primary') + '" id="ztAgain">🔁 Qayta yechish</button>' + (lessonsOf(t.level).some((l) => l[0] === t.lesson) ? '<button class="btn" id="ztGame">🃏 Shu dars so\'zlarini o\'ynash</button>' : '') + '</div></div>' +
        '<div class="section-title"><h3>Javoblar</h3><span class="small muted">' + (r.n - r.ok) + ' ta xato</span></div><div class="card-ui zt-rev">' + t.questions.map((q, i) => { const a = ZT.ans[i], c = r.keys[i], ok = a === c; return '<div class="zr ' + (ok ? 'ok' : 'bad') + '"><div class="zq"><b>' + (i + 1) + '.</b> ' + esc(q.t) + '</div>' + (ok ? '<div class="za">✅ ' + esc(q.o[c]) + '</div>' : '<div class="za">❌ ' + (a == null ? '<i>javob berilmagan</i>' : esc(q.o[a])) + '</div><div class="za good">✅ ' + esc(q.o[c]) + '</div>') + '</div>'; }).join('') + '</div>';
      $('#ztList', v).onclick = () => { ZT = null; go('zt'); };
      const zf = $('#ztFix', v); if (zf) zf.onclick = () => { const k = t.level + '-' + t.lesson; ZT = null; go('ztm', k); };
      $('#ztAgain', v).onclick = () => { ZT = { key: ZT.key, t, i: 0, ans: [], t0: Date.now(), res: null }; ztDraw(); };
      const g = $('#ztGame', v); if (g) g.onclick = () => startGame({ level: t.level, lessons: [t.lesson], types: { w: true, n: true, g: true }, mode: S.mode, size: S.size, teams: false, mistakesOnly: false });
    } else {
      const q = t.questions[ZT.i];
      v.innerHTML = head + '<div class="zt-prog"><i style="width:' + Math.round((ZT.i / n) * 100) + '%"></i></div><div class="card-ui zt-q"><div class="small muted">' + (ZT.i + 1) + ' / ' + n + '</div><div class="zt-text">' + esc(q.t) + '</div><div class="zt-opts">' + q.o.map((o, k) => '<button class="zt-o' + (ZT.ans[ZT.i] === k ? ' sel' : '') + '" data-k="' + k + '"><span>' + 'ABCDEFGH'[k] + '</span>' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn sm ghost" id="ztPrev"' + (ZT.i ? '' : ' disabled') + '>← Oldingi</button>' + (ZT.i === n - 1 ? '<button class="btn primary" id="ztDone">✅ Yakunlash</button>' : '<button class="btn sm" id="ztNext">Keyingi →</button>') + '</div></div>';
      const hz = (q.t.match(/«([^»]+)»/) || [])[1]; if (hz && CJK.test(hz)) { const sb2 = document.createElement('button'); sb2.className = 'btn sm ghost'; sb2.textContent = '🔊'; sb2.style.marginLeft = '6px'; sb2.onclick = () => speak(hz, true); $('.zt-text', v).appendChild(sb2); }
      $$('.zt-o', v).forEach((b) => (b.onclick = () => { ZT.ans[ZT.i] = +b.dataset.k; if (ZT.i < n - 1) { ZT.i++; setTimeout(ztDraw, 150); } else ztDraw(); }));
      $('#ztPrev', v).onclick = () => { if (ZT.i) { ZT.i--; ztDraw(); } };
      const nx = $('#ztNext', v); if (nx) nx.onclick = () => { ZT.i++; ztDraw(); };
      const dn = $('#ztDone', v); if (dn) dn.onclick = ztSubmit;
    }
    const x = $('#ztX', v); if (x) x.onclick = async () => { if (!ZT.res && ZT.ans.length && !(await confirmBox('Testdan chiqish', 'Javoblaringiz saqlanmaydi.', 'Chiqish'))) return; ZT = null; go('zt'); };
  }
  async function ztSubmit() {
    const t = ZT.t, n = t.questions.length, miss = []; for (let i = 0; i < n; i++) if (ZT.ans[i] == null) miss.push(i + 1);
    if (miss.length && !(await confirmBox('Javobsiz savollar', miss.length + ' ta savolga javob berilmagan (' + miss.slice(0, 8).join(', ') + (miss.length > 8 ? '…' : '') + '). Baribir yakunlaymizmi?', 'Yakunlash'))) return;
    const dn = $('#ztDone'); if (dn) { dn.disabled = true; dn.textContent = '⏳'; }
    let r; try { r = await sbRpc('zl_check', { p_sid: sidOf(me()), p_id: t.id, p_answers: Array.from({ length: n }, (_, i) => (ZT.ans[i] == null ? null : ZT.ans[i])) }); }
    catch (e) { toast(e.message, 'bad'); if (dn) { dn.disabled = false; dn.textContent = '✅ Yakunlash'; } return; }
    ZT.res = r;
    const acc = Math.round((r.ok / r.n) * 100), k = t.level + '-' + t.lesson, secs = Math.round((Date.now() - ZT.t0) / 1000);
    ST.ztBest = ST.ztBest || {}; const prev = ST.ztBest[k]; ST.ztBest[k] = Math.max(prev || 0, acc);
    ST.ztLog = (ST.ztLog || []).concat([{ k, a: acc, d: dayKey() }]).slice(-300);
    ST.ztDay = ST.ztDay && ST.ztDay.d === dayKey() ? ST.ztDay : { d: dayKey(), done: {} };
    ZT.xp = 10 + r.ok * 2; ZT.bones = 0;
    if (!ST.ztDay.done[k]) { ST.ztDay.done[k] = 1; ZT.bones = acc >= 90 ? 15 : acc >= 70 ? 8 : 3; dogState().bones = (dogState().bones || 0) + ZT.bones; }
    const missed = []; t.questions.forEach((q, i) => { if (ZT.ans[i] !== r.keys[i]) { const h = (q.t.match(/«([^»]+)»/) || [])[1]; if (h && CJK.test(h)) missed.push(h); } });
    missed.forEach((h) => { const w = words.find((x) => x.hanzi === h && x.level === t.level); if (w) ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; });
    ztMissUpdate(t, ZT.ans, r.keys);
    addActivity({ games: 1, xp: ZT.xp, secs });
    report({ kind: 'ztest', level: t.level, lessons: [t.lesson], acc, pairs: r.ok, score: r.ok, secs, xp: ZT.xp, missed: missed.slice(0, 40) });
    saveST();
    if (acc >= 90) setTimeout(() => burst($('#app'), ['🏆', '✨', '📝']), 150);
    ztDraw();
  }

  /* ---- O'qituvchi: darajalarga ruxsat ---- */
  const lvChips = (sel, id) => '<div class="lv-chips" id="' + id + '">' + LEVELS.map((l) => '<button class="lvc' + (!sel || sel.indexOf(l) >= 0 ? ' on' : '') + '" data-lv="' + l + '">HSK ' + l + '</button>').join('') + '</div>';
  const chipVals = (el) => $$('.lvc.on', el).map((b) => +b.dataset.lv);
  async function drawTAccess(el, code) {
    if (!el) return;
    let a; try { a = await sbRpc('t_access', { p_pin: TP.pin, p_code: code }); } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    el.innerHTML = '<p class="small muted" style="margin:0 0 8px">O\'quvchilar faqat belgilangan darajalarda o\'ynaydi va test yechadi. Hammasi yoqilgan — cheklov yo\'q.</p>' + lvChips(a.levels, 'taLv') +
      '<label class="switch" style="margin-top:10px"><div><div class="t">📝 Laoshi Zhuli dars testlari</div><div class="d">' + (a.zl ? a.zl + ' ta test (HSK 1–3 darslari) ilovada yechiladi, natija sizga keladi' : 'Testlar hali olib kelinmagan — admin «🔄 Zhuli\'dan yangilash» ni bossin') + '</div></div><span class="toggle"><input type="checkbox" id="taZt"' + (a.ztests !== false ? ' checked' : '') + '><span></span></span></label>' +
      (a.students.length ? '<p class="small" style="margin:8px 0 0">Alohida ruxsat berilganlar: ' + a.students.map((s) => esc(s.name) + ' (' + (s.levels || []).map((l) => 'HSK ' + l).join(', ') + ')').join('; ') + '</p>' : '') +
      '<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary sm" id="taSave">Saqlash</button></div>';
    $$('.lvc', el).forEach((b) => (b.onclick = () => b.classList.toggle('on')));
    $('#taSave', el).onclick = async () => {
      const v = chipVals(el); if (!v.length) return toast('Kamida bitta daraja tanlang', 'warn');
      try { await sbRpc('t_set_levels', { p_pin: TP.pin, p_code: code, p_sid: null, p_levels: v.length === 6 ? null : v, p_ztests: $('#taZt', el).checked }); toast('📚 Saqlandi — o\'quvchilarda bir necha daqiqada yangilanadi', 'ok'); drawTAccess(el, code); } catch (e) { toast(e.message, 'bad'); }
    };
  }
  function studentLevels(s, code, onDone) {
    const m = modal('<h2>📚 ' + esc(s.name) + ' — darajalar</h2><p class="small muted">Shu o\'quvchiga guruhdan farqli ruxsat berish (masalan, kuchli o\'quvchiga keyingi daraja).</p>' + lvChips(s.levels || null, 'slLv') +
      '<div class="actions"><button class="btn" data-a="reset">Guruh sozlamasi</button><button class="btn primary" data-a="ok">Saqlash</button></div>');
    $$('.lvc', m.el).forEach((b) => (b.onclick = () => b.classList.toggle('on')));
    const save = async (lv) => { try { await sbRpc('t_set_levels', { p_pin: TP.pin, p_code: code, p_sid: s.id, p_levels: lv, p_ztests: null }); toast('Saqlandi', 'ok'); m.close(); onDone && onDone(); } catch (e) { toast(e.message, 'bad'); } };
    m.el.querySelector('[data-a="reset"]').onclick = () => save(null);
    m.el.querySelector('[data-a="ok"]').onclick = () => { const v = chipVals(m.el); if (!v.length) return toast('Kamida bitta daraja', 'warn'); save(v); };
  }

  function bindUiLang(v) {
    const box = v.querySelector('#sUi'); if (!box || !window.HSKI18N) return;
    const mark = () => box.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.l === HSKI18N.lang));
    mark();
    box.addEventListener('click', (e) => { const b = e.target.closest('button[data-l]'); if (!b) return; HSKI18N.set(b.dataset.l); mark(); });
  }
  window.addEventListener('ci:lang', () => {
    const r = route().name;
    if (['home', 'vocab', 'review', 'profile', 'settings', 'data', 'dog', 'gifts', 'house', 'friends', 'map', 'zt', 'hw', 'read', 'teacher', 'setup'].indexOf(r) >= 0 && !(r === 'review' && FL)) render();
  });
  /* ================= v1.12: kunlik chellenj, ustoz diktanti, hisobot eksporti, yozish varag'i, ota-ona Telegram ================= */
  /* ---- Chop etish qatlami ---- */
  function printSheet(html, title) {
    let el = document.getElementById('printArea'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'printArea'; el.className = 'print-area';
    el.innerHTML = '<div class="pa-bar no-print"><b>' + esc(title || '') + '</b><span style="flex:1"></span><button class="btn primary sm" id="paPrint">🖨 Chop etish / PDF</button><button class="btn sm" id="paClose">✕</button></div>' + html;
    document.body.appendChild(el); document.body.classList.add('printing');
    const t0 = document.title; if (title) document.title = title;
    const done = () => { document.body.classList.remove('printing'); el.remove(); document.title = t0; window.removeEventListener('afterprint', after); };
    const after = () => {};
    $('#paClose', el).onclick = done;
    $('#paPrint', el).onclick = () => window.print();
    window.addEventListener('afterprint', after);
    setTimeout(() => { try { window.print(); } catch (e) {} }, 400);
  }
  function downloadBlob(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  const T_ = (s) => (window.HSKI18N ? window.HSKI18N.t(s) : s);

  /* ---- XLSX (kutubxonasiz: ZIP "store" + SpreadsheetML) ---- */
  const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files, type) {
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
    files.forEach((f) => {
      const nm = enc.encode(f.name), d = f.data, crc = crc32(d);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cent.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + d.length;
    });
    const csz = cent.reduce((a, x) => a + x.length, 0);
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cent, [new Uint8Array(e.buffer)]), { type: type || 'application/zip' });
  }
  const xmlEsc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const colName = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function xlsxBlob(sheets) {
    const enc = new TextEncoder(), F = [], X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const add = (n, s) => F.push({ name: n, data: enc.encode(X + s) });
    const NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships';
    add('[Content_Types].xml', '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>');
    add('_rels/.rels', '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    add('xl/workbook.xml', '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets>' + sheets.map((s, i) => '<sheet name="' + xmlEsc(s.name.replace(/[\\/?*\[\]:]/g, '').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>');
    add('xl/_rels/workbook.xml.rels', '<Relationships xmlns="' + NS + 'package/2006/relationships">' + sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>');
    add('xl/styles.xml', '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5B4FF0"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
    sheets.forEach((s, si) => {
      const rows = []; let r = 0;
      const cell = (v, c, st) => { const ref = colName(c) + r; const sa = st ? ' s="' + st + '"' : ''; if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + sa + '><v>' + v + '</v></c>'; if (v == null || v === '') return ''; return '<c r="' + ref + '"' + sa + ' t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>'; };
      const row = (arr, st) => { r++; rows.push('<row r="' + r + '">' + arr.map((v, c) => cell(v, c, st)).join('') + '</row>'); };
      if (s.title) { row([s.title], 2); if (s.sub) row([s.sub]); row([]); }
      const hr = r + 1; row(s.head, 1); s.rows.forEach((x) => row(x));
      const cols = (s.widths || []).map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('');
      add('xl/worksheets/sheet' + (si + 1) + '.xml', '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="' + hr + '" topLeftCell="A' + (hr + 1) + '" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' + (cols ? '<cols>' + cols + '</cols>' : '') + '<sheetData>' + rows.join('') + '</sheetData></worksheet>');
    });
    return zipStore(F, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  /* ---- 📊 Guruh hisoboti (Excel / PDF) ---- */
  function monthRange(off) { const d = new Date(); const a = new Date(d.getFullYear(), d.getMonth() + off, 1), b = new Date(d.getFullYear(), d.getMonth() + off + 1, 0); return [dayKey(a), dayKey(off === 0 ? d : b)]; }
  function repForm(g, code) {
    let rng = monthRange(0);
    const m = modal('<h2>📊 Guruh hisoboti</h2><p class="small muted">' + esc(g.name) + ' · natijalar, faollik, uyga vazifa, diktant va eng ko\'p xato qilingan so\'zlar</p>' +
      '<div class="seg" id="rpSeg" style="margin:10px 0;flex-wrap:wrap"><button data-p="m0" class="active">Bu oy</button><button data-p="m1">O\'tgan oy</button><button data-p="d30">30 kun</button><button data-p="d7">7 kun</button></div>' +
      '<div class="grid2 tight"><label class="field">Boshlanish<input class="input" type="date" id="rpA" value="' + rng[0] + '"></label><label class="field">Tugash<input class="input" type="date" id="rpB" value="' + rng[1] + '"></label></div>' +
      '<div class="actions"><button class="btn" data-a="no">Yopish</button><button class="btn" data-a="pdf">🖨 PDF / chop etish</button><button class="btn primary" data-a="xls">⬇️ Excel (.xlsx)</button></div>');
    const el = m.el;
    $$('#rpSeg button', el).forEach((b) => (b.onclick = () => {
      $$('#rpSeg button', el).forEach((x) => x.classList.toggle('active', x === b));
      const p = b.dataset.p; if (p === 'm0') rng = monthRange(0); else if (p === 'm1') rng = monthRange(-1); else { const n = p === 'd7' ? 6 : 29; const a = new Date(); a.setDate(a.getDate() - n); rng = [dayKey(a), dayKey()]; }
      $('#rpA', el).value = rng[0]; $('#rpB', el).value = rng[1];
    }));
    el.querySelector('[data-a="no"]').onclick = () => m.close();
    const load = async () => { const a = $('#rpA', el).value, b = $('#rpB', el).value; if (!a || !b || a > b) { toast('Sanalarni tekshiring', 'warn'); return null; } try { const r = await sbRpc('t_group_report', { p_pin: TP.pin, p_code: code, p_from: a, p_to: b }); r.from = a; r.to = b; return r; } catch (e) { toast(e.message, 'bad'); return null; } };
    el.querySelector('[data-a="xls"]').onclick = async () => { const r = await load(); if (!r) return; downloadBlob(repXlsx(r), 'HSK-Xotira_' + (r.group ? r.group.name : code).replace(/[^\wА-яЁёЀ-ӿ-]+/g, '_') + '_' + r.from + '_' + r.to + '.xlsx'); toast('⬇️ Excel fayl yuklab olindi', 'ok'); };
    el.querySelector('[data-a="pdf"]').onclick = async () => { const r = await load(); if (!r) return; m.close(); printSheet(repHTML(r), (r.group ? r.group.name : code) + ' · ' + r.from + ' — ' + r.to); };
  }
  const fmtD = (s) => (s ? String(s).slice(0, 10).split('-').reverse().join('.') : '—');
  function repXlsx(r) {
    const gn = r.group ? r.group.name + ' (HSK ' + r.group.level + ')' : '', per = fmtD(r.from) + ' — ' + fmtD(r.to);
    const st = r.students || [];
    return xlsxBlob([
      { name: T_("O'quvchilar"), title: 'HSK Xotira · ' + gn, sub: T_('Davr') + ': ' + per + ' · ' + T_('Uyga vazifa topshiriqlari') + ': ' + r.hw_total,
        head: ['#', T_('Ism'), T_('Faol kunlar'), T_('Mashqlar'), T_("So'zlar"), T_('Aniqlik') + ' %', 'XP', T_('Daqiqa'), T_('Uyga vazifa'), T_('Diktant') + ' %', T_('Oxirgi faollik')],
        rows: st.map((s, i) => [i + 1, s.name, s.days, s.games, s.words, s.acc || '', s.xp, s.mins, r.hw_total ? s.hw_done + '/' + r.hw_total : '', s.tdict == null ? '' : s.tdict, s.last ? fmtD(s.last) : '—']),
        widths: [5, 26, 11, 11, 10, 11, 9, 10, 12, 11, 15] },
      { name: T_('Kunlar'), title: T_('Kunlik faollik') + ' · ' + gn, sub: per, head: [T_('Sana'), T_("Faol o'quvchilar"), T_('Mashqlar'), T_('Daqiqa')], rows: (r.daily || []).map((d) => [fmtD(d.day), d.students, d.games, d.mins]), widths: [14, 18, 12, 10] },
      { name: T_('Xatolar'), title: T_("Eng ko'p xato qilingan so'zlar") + ' · ' + gn, sub: per, head: [T_('Iyeroglif'), T_('Pinyin'), T_('Tarjima'), T_('Necha marta')],
        rows: (r.missed || []).map((x) => { const w = words.find((y) => y.hanzi === x.hanzi); return [x.hanzi, w ? w.pinyin : '', w ? MN(w) : '', x.n]; }), widths: [12, 16, 36, 12] },
      { name: T_('Uyga vazifalar'), title: T_('Uyga vazifalar') + ' · ' + gn, sub: per, head: [T_('Sarlavha'), T_('Topshiriqlar'), T_('Muddat')], rows: (r.homework || []).map((h) => [h.title, h.n, h.due ? fmtD(h.due) : '—']), widths: [36, 14, 14] }
    ]);
  }
  function repHTML(r) {
    const st = r.students || [], dl = r.daily || [], mx = Math.max(1, ...dl.map((d) => d.games));
    const act = st.filter((s) => s.games > 0).length, mins = st.reduce((a, s) => a + s.mins, 0), xp = st.reduce((a, s) => a + s.xp, 0);
    const accs = st.filter((s) => s.acc > 0), acc = accs.length ? Math.round(accs.reduce((a, s) => a + s.acc, 0) / accs.length) : 0;
    return '<div class="rep">' +
      '<div class="rep-h"><div><div class="small muted">HSK Xotira · Laoshi Zhuli</div><h1>📊 ' + esc(r.group ? r.group.name : '') + '</h1><div class="muted">HSK ' + (r.group ? r.group.level : '') + ' · ' + fmtD(r.from) + ' — ' + fmtD(r.to) + '</div></div><div class="rep-logo">记</div></div>' +
      '<div class="rep-tiles"><div><b>' + act + '/' + st.length + '</b><span>faol o\'quvchi</span></div><div><b>' + mins + '</b><span>daqiqa mashq</span></div><div><b>' + xp + '</b><span>XP</span></div><div><b>' + (acc ? acc + '%' : '—') + '</b><span>o\'rtacha aniqlik</span></div></div>' +
      '<h3>O\'quvchilar</h3><table class="rep-t"><thead><tr><th>#</th><th>Ism</th><th>Faol kun</th><th>Mashq</th><th>So\'z</th><th>Aniqlik</th><th>XP</th><th>Daq.</th><th>Vazifa</th><th>Diktant</th><th>Oxirgi</th></tr></thead><tbody>' +
      st.map((s, i) => '<tr' + (s.games ? '' : ' class="off"') + '><td>' + (i + 1) + '</td><td>' + esc(s.name) + '</td><td>' + s.days + '</td><td>' + s.games + '</td><td>' + s.words + '</td><td>' + (s.acc ? s.acc + '%' : '—') + '</td><td><b>' + s.xp + '</b></td><td>' + s.mins + '</td><td>' + (r.hw_total ? s.hw_done + '/' + r.hw_total : '—') + '</td><td>' + (s.tdict == null ? '—' : s.tdict + '%') + '</td><td>' + (s.last ? fmtD(s.last) : '—') + '</td></tr>').join('') + '</tbody></table>' +
      (dl.length ? '<h3>Kunlik faollik</h3><div class="rep-bars">' + dl.map((d) => '<div title="' + d.day + '"><i style="height:' + Math.max(4, Math.round(d.games / mx * 100)) + '%"></i><span>' + d.day.slice(8) + '</span></div>').join('') + '</div>' : '') +
      ((r.missed || []).length ? '<h3>Eng ko\'p xato qilingan so\'zlar</h3><div class="rep-miss">' + r.missed.slice(0, 30).map((x) => { const w = words.find((y) => y.hanzi === x.hanzi); return '<span><b class="han">' + esc(x.hanzi) + '</b>' + (w ? '<small>' + esc(w.pinyin) + '</small>' : '') + '<em>' + x.n + '</em></span>'; }).join('') + '</div>' : '') +
      '<p class="small muted" style="margin-top:18px">Tayyorlandi: ' + new Date().toLocaleString() + ' · ' + esc(TP.name || '') + '</p></div>';
  }

  /* ---- 🖨 Iyeroglif yozish varag'i (田字格) ---- */
  const SH = { level: 1, lessons: [], trace: 4, order: true, py: true, tr: true };
  async function strokesFor(level) { try { await loadScript('js/strokes-1.js'); if (!level || level > 3) await loadScript('js/strokes-2.js'); } catch (e) {} return window.HSK_STROKES || {}; }
  function strokeSVG(d, n, cls) {
    const ps = d.strokes.slice(0, n).map((p, i) => '<path d="' + p + '"' + (cls === 'seq' && i === n - 1 ? ' class="cur"' : '') + '/>').join('');
    return '<svg viewBox="0 0 1024 1024" class="' + cls + '"><g transform="translate(0,900) scale(1,-1)">' + ps + '</g></svg>';
  }
  function sheetHTML(list, opts, SD) {
    const N = 12;
    const cellsFor = (ch) => {
      const d = SD[ch], out = [];
      const glyph = (cls) => d ? strokeSVG(d, d.strokes.length, cls) : '<span class="' + cls + '">' + esc(ch) + '</span>';
      out.push('<div class="tzg">' + glyph('model') + '</div>');
      for (let i = 0; i < opts.trace; i++) out.push('<div class="tzg">' + glyph('trace') + '</div>');
      while (out.length < N) out.push('<div class="tzg"></div>');
      return out.join('');
    };
    const seq = (ch) => { const d = SD[ch]; if (!d || !opts.order) return ''; const n = d.strokes.length, k = Math.min(n, 16); const idx = []; for (let i = 1; i <= k; i++) idx.push(n <= 16 ? i : Math.round(i * n / k)); return '<div class="ws-seq">' + idx.map((i) => strokeSVG(d, i, 'seq')).join('') + '<span class="small">' + n + ' chiziq</span></div>'; };
    const seen = new Set(), rows = [];
    list.forEach((w) => { const chs = Array.from(w.hanzi).filter((c) => CJK.test(c) && !seen.has(c) && (seen.add(c), true)); if (chs.length) rows.push([w, chs]); });
    return rows.map(([w, chs]) => '<div class="ws-word"><div class="ws-head"><b class="han">' + esc(w.hanzi) + '</b>' + (opts.py ? ' <span class="py">' + esc(w.pinyin) + '</span>' : '') + (opts.tr ? ' <span class="tr">— ' + esc(MN(w)) + '</span>' : '') + '</div>' +
      chs.map((ch) => seq(ch) + '<div class="ws-row">' + cellsFor(ch) + '</div>').join('') + '</div>').join('');
  }
  async function vSheet(v, arg) {
    if (arg) { const [l, ls] = String(arg).split('.'); if (+l) SH.level = +l; SH.lessons = ls ? ls.split(',').map(Number).filter(Boolean) : []; }
    const draw = async () => {
      const L = SH.level, ws = levelWords(L).filter((w) => CJK.test(w.hanzi) && (!SH.lessons.length || w.lessons.some((x) => SH.lessons.indexOf(x) >= 0)));
      v.innerHTML = '<div class="game-head"><button class="icon-btn" id="shX">' + IC.back + '</button><div class="title"><b>🖨 Yozish varag\'i (田字格)</b><span>Chop eting va uyga vazifa qilib bering</span></div></div>' +
        '<div class="card-ui"><div class="row" style="gap:8px;flex-wrap:wrap"><select class="input" id="shL" style="width:auto">' + LEVELS.filter((x) => levelWords(x).length).map((x) => '<option value="' + x + '"' + (x === L ? ' selected' : '') + '>HSK ' + x + '</option>').join('') + '</select>' +
        '<label class="small">Namuna nusxalar <select class="input" id="shT" style="width:auto">' + [0, 1, 2, 3, 4, 5, 6].map((n) => '<option' + (n === SH.trace ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label></div>' +
        '<div class="chips" id="shLs" style="margin-top:10px;max-height:130px;overflow:auto"></div>' +
        '<div class="row" style="gap:14px;margin-top:10px;flex-wrap:wrap"><label class="small"><input type="checkbox" id="shO"' + (SH.order ? ' checked' : '') + '> Chizish tartibi</label><label class="small"><input type="checkbox" id="shP"' + (SH.py ? ' checked' : '') + '> Pinyin</label><label class="small"><input type="checkbox" id="shR"' + (SH.tr ? ' checked' : '') + '> Tarjima</label></div>' +
        '<div class="row" style="margin-top:12px;justify-content:space-between;align-items:center"><span class="small muted">' + ws.length + ' ta so\'z' + (ws.length > 60 ? ' · ko\'p! darslarni tanlang' : '') + '</span><button class="btn primary" id="shGo"' + (ws.length ? '' : ' disabled') + '>🖨 Chop etish / PDF</button></div></div>' +
        '<div class="ws-preview card-ui" id="shPrev"><div class="empty">⏳</div></div>';
      $('#shX', v).onclick = () => history.length > 1 ? history.back() : go('home');
      const ls = $('#shLs', v); lessonsOf(L).forEach(([l, n]) => { const b = document.createElement('button'); b.className = 'chip' + (SH.lessons.indexOf(l) >= 0 ? ' active' : ''); b.textContent = l + '-' + lessonWord(L); b.title = n + ' ta so\'z'; b.onclick = () => { const i = SH.lessons.indexOf(l); if (i >= 0) SH.lessons.splice(i, 1); else SH.lessons.push(l); draw(); }; ls.appendChild(b); });
      $('#shL', v).onchange = (e) => { SH.level = +e.target.value; SH.lessons = []; draw(); };
      $('#shT', v).onchange = (e) => { SH.trace = +e.target.value; draw(); };
      $('#shO', v).onchange = (e) => { SH.order = e.target.checked; draw(); };
      $('#shP', v).onchange = (e) => { SH.py = e.target.checked; draw(); };
      $('#shR', v).onchange = (e) => { SH.tr = e.target.checked; draw(); };
      const SD = await strokesFor(L); if (route().name !== 'sheet') return;
      const prevList = ws.slice(0, 6);
      $('#shPrev', v).innerHTML = '<div class="ws-page">' + sheetHTML(prevList, SH, SD) + '</div>' + (ws.length > 6 ? '<p class="small muted" style="text-align:center">… yana ' + (ws.length - 6) + ' ta so\'z chop etishda chiqadi</p>' : '');
      $('#shGo', v).onclick = () => {
        const ttl = 'HSK ' + L + (SH.lessons.length ? ' · ' + compactLessons(SH.lessons.slice().sort((a, b) => a - b)) + '-' + lessonWord(L) : '') + ' · Yozish varag\'i';
        printSheet('<div class="ws-page"><div class="ws-top"><b>✍️ ' + esc(ttl) + '</b><span>Ism: ____________________ &nbsp; Sana: ____________</span></div>' + sheetHTML(ws, SH, SD) + '<div class="ws-foot">HSK Xotira · Laoshi Zhuli · @xiaogou_hsk</div></div>', ttl);
      };
    };
    draw();
  }

  /* ---- 🏆 Kunlik chellenj (kanal) ---- */
  const DC_N = 10;
  const dcDay = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  function devId() { let d = LS.get('hskm_dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); LS.set('hskm_dev', d); } return d; }
  function dcItems(day) {
    const pool = words.filter((w) => (w.level === 1 || w.level === 2) && (w.type || 'w') === 'w' && (w.uz || w.en) && CJK.test(w.hanzi)).sort((a, b) => a.id - b.id);
    if (pool.length < 8) return [];
    const rnd = seededRng(strSeed('dc' + day)), used = new Set(), pick = [];
    let g = 0; while (pick.length < DC_N && g++ < 5000) { const w = pool[Math.floor(rnd() * pool.length)]; if (used.has(w.hanzi)) continue; used.add(w.hanzi); pick.push(w); }
    const mk = (x) => x.uz || x.en;
    return pick.map((w) => {
      const opts = [w]; let k = 0;
      while (opts.length < 4 && k++ < 500) { const x = pool[Math.floor(rnd() * pool.length)]; if (opts.some((o) => o.hanzi === x.hanzi || mk(o) === mk(x))) continue; opts.push(x); }
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
      return { w, opts };
    });
  }
  const fmtS = (ms) => (ms / 1000).toFixed(1) + ' s';
  function dcBoardHTML(t, meDev) {
    if (!t || !t.top || !t.top.length) return '<div class="small muted">Hali hech kim o\'ynamadi — birinchi bo\'ling! 🐶</div>';
    return '<div class="rank">' + t.top.map((x) => '<div class="rk"><span>' + (x.rk === 1 ? '🥇' : x.rk === 2 ? '🥈' : x.rk === 3 ? '🥉' : x.rk) + '</span><span class="pa">' + esc(x.a || '🙂') + '</span><b>' + esc(x.n) + '</b><em>' + x.c + '/10 · ' + fmtS(x.ms) + '</em></div>').join('') + '</div>' +
      '<div class="small muted" style="margin-top:6px">👥 Qatnashdi: ' + t.total + (t.me ? ' · siz: ' + t.me.rk + '-o\'rin' : '') + '</div>';
  }

  /* ---- 🎧 Kunlik tinglash: har kuni 08:45 da @xiaogou_hsk kanalida audio + savol; javob shu yerda, to'g'ri javob +10 XP ---- */
  function listenCardHTML() {
    const r = LS.get('hskm_ls_' + dayKey(new Date()));
    return '<div class="card-ui" data-q="listen"><div class="ic" style="font-size:22px">🎧</div><div><b>Kunlik tinglash</b><div class="muted small">' + (r ? (r.ok ? '✅ Bugun to\'g\'ri topdingiz' : '☑️ Bugun javob berdingiz') : '1 daqiqa · audio + savol · +10 XP') + '</div></div></div>';
  }
  async function vListen(v, day) {
    const p = me();
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    let d;
    try { d = await sbRpc('listen_get', { p_sid: p ? sidOf(p) : null, p_day: day || null }); }
    catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '<div style="margin-top:12px"><button class="btn" id="lsRe">↻ Qayta urinish</button></div></div>'; $('#lsRe', v).onclick = () => vListen(v, day); return; }
    if (route().name !== 'listen') return;
    const head = '<div class="game-head"><button class="icon-btn" id="lsX">' + IC.back + '</button><div class="title"><b>🎧 Kunlik tinglash</b><span>har kuni 08:45 · @xiaogou_hsk</span></div><span></span></div>';
    if (!d) { v.innerHTML = head + '<div class="empty">Bugungi tinglash hali chiqmagan — har kuni ertalab 08:45 da paydo bo\'ladi 🐶</div>'; $('#lsX', v).onclick = () => go('home'); return; }
    const L = ['A', 'B', 'C', 'D'];
    const lines = () => (d.lines && d.lines.length ? d.lines.map((l) => l[1]) : [d.text]);
    let playing = false;
    const play = async (rate) => {
      if (playing) { HSKAudio.stop(); playing = false; draw(); return; }
      playing = true; draw();
      for (const t of lines()) { if (!playing) break; await HSKAudio.speak(t, { force: true, rate: rate || undefined }); await HSKAudio.waitEnd(30000); await new Promise((r) => setTimeout(r, 350)); }
      playing = false; draw();
    };
    const stat = (st) => st && st.n ? '<div class="small muted" style="margin-top:6px">👥 ' + st.n + ' kishi javob berdi · ' + Math.round(100 * st.ok / st.n) + '% to\'g\'ri</div>' : '';
    const draw = () => {
      const done = d.answered;
      v.innerHTML = head +
        '<div class="card-ui ls-top"><div class="small muted">' + esc(d.day.slice(8, 10) + '.' + d.day.slice(5, 7)) + ' · HSK ' + d.level + (d.kind === 'read' ? ' · 📖 qisqa matn' : '') + (d.title ? ' · ' + esc(d.title) : '') + '</div>' +
          '<div class="row" style="justify-content:center;gap:10px;margin:14px 0 6px"><button class="btn primary ls-play" id="lsP">' + (playing ? '⏹ To\'xtatish' : '▶ Tinglash') + '</button><button class="btn" id="lsS" title="Sekinroq">🐢 Sekin</button></div>' +
          '<div class="small muted" style="text-align:center">Matn ko\'rinmaydi — faqat quloq bilan! Bir necha marta tinglashingiz mumkin.</div></div>' +
        '<div class="card-ui"><b>❓ ' + esc(d.q) + '</b><div class="ls-opts">' + d.opts.map((o, i) => {
          const cls = done ? (i === d.ans ? ' right' : i === d.choice ? ' wrong' : '') : '';
          return '<button class="ls-opt' + cls + '" data-o="' + i + '"' + (done ? ' disabled' : '') + '><b>' + L[i] + '</b><span>' + esc(o) + '</span></button>'; }).join('') + '</div>' +
          (done ? '<div class="ls-res ' + (d.choice === d.ans ? 'ok' : 'bad') + '">' + (d.choice === d.ans ? '🎉 To\'g\'ri! +10 XP' : '😕 Afsus — to\'g\'ri javob: ' + L[d.ans]) + '</div>' + stat(d.stats) : '') + '</div>' +
        (done ? '<div class="card-ui"><b>📜 Matn</b>' + (d.lines && d.lines.length
            ? d.lines.map((l) => '<div class="ls-line">' + (l[0] ? '<span class="pill">' + esc(l[0]) + '</span> ' : '') + '<span class="han" data-noi18n>' + esc(l[1]) + '</span><div class="small">' + esc(l[2]) + '</div><div class="small muted">' + esc(l[3]) + '</div></div>').join('')
            : '<div class="ls-line"><span class="han" data-noi18n>' + esc(d.text) + '</span><div class="small">' + esc(d.pinyin || '') + '</div><div class="small muted">' + esc(d.uz || '') + '</div></div>') + '</div>' : '') +
        ((d.days || []).length > 1 ? '<div class="card-ui"><b>🗓 So\'nggi kunlar</b><div class="ls-days">' + d.days.map((x) => '<button class="btn sm' + (x.day === d.day ? ' primary' : '') + '" data-day="' + x.day + '">' + (x.done ? '✅ ' : '') + x.day.slice(8, 10) + '.' + x.day.slice(5, 7) + '</button>').join('') + '</div><div class="small muted" style="margin-top:6px">O\'tib ketgan kunlarga ham javob bersa bo\'ladi (+5 XP).</div></div>' : '');
      $('#lsX', v).onclick = () => { HSKAudio.stop(); playing = false; go('home'); };
      $('#lsP', v).onclick = () => play();
      $('#lsS', v).onclick = () => { if (playing) { HSKAudio.stop(); playing = false; } play(0.65); };
      $$('[data-day]', v).forEach((b) => (b.onclick = () => { HSKAudio.stop(); playing = false; go('listen', b.dataset.day); }));
      $$('[data-o]', v).forEach((b) => (b.onclick = async () => {
        $$('[data-o]', v).forEach((x) => (x.disabled = true));
        try {
          const r = await sbRpc('listen_answer', { p_sid: p ? sidOf(p) : null, p_day: d.day, p_choice: +b.dataset.o });
          Object.assign(d, { answered: true, choice: +b.dataset.o, ans: r.ans, pinyin: r.pinyin, uz: r.uz, lines: r.lines || d.lines, stats: r.stats });
          if (r.correct && r.first && p) { const today = d.day === dayKey(new Date()); addActivity({ xp: today ? 10 : 5 }); saveST(); toast('🎧 +' + (today ? 10 : 5) + ' XP', 'ok'); }
          if (d.day === dayKey(new Date())) LS.set('hskm_ls_' + d.day, { ok: !!r.correct });
          playing = false; HSKAudio.stop(); draw();
        } catch (e) { $$('[data-o]', v).forEach((x) => (x.disabled = false)); toast(e.message, 'bad'); }
      }));
    };
    draw();
  }

  function dcCardHTML() {
    const r = LS.get('hskm_dc_' + dcDay());
    return '<div class="card-ui" data-q="dc"><div class="ic" style="font-size:22px">🏆</div><div><b>Kunlik chellenj</b><div class="muted small">' + (r ? '✅ Bugun: ' + r.c + '/10 · ' + fmtS(r.ms) : '10 savol · natijalar 21:00 da @xiaogou_hsk kanalida') + '</div></div></div>';
  }
  let DCG = null;
  async function vDc(v) {
    const day = dcDay(), done = LS.get('hskm_dc_' + day), p = me(), guest = !authed();
    const dname = p ? p.name : LS.get('hskm_dc_name', '');
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="dcX">' + IC.back + '</button><div class="title"><b>🏆 Kunlik HSK chellenji</b><span>' + day.split('-').reverse().join('.') + ' · 10 savol · hamma uchun bir xil</span></div></div>' +
      '<div class="card-ui dc-hero"><div class="dc-big">🐶</div><div>' + (done ? '<b>Bugungi natijangiz: ' + done.c + '/10 · ' + fmtS(done.ms) + '</b><div class="small muted">Ertaga yangi so\'zlar! Natijalar har kuni 21:00 da @xiaogou_hsk kanalida e\'lon qilinadi.</div>'
        : '<b>Iyeroglifga qarab ma\'nosini toping</b><div class="small muted">Hamma uchun bir xil 10 ta so\'z (HSK 1–2). Kim tez va to\'g\'ri topsa — kechqurun kanalda g\'olib sifatida e\'lon qilinadi! Bir kunda bir marta.</div>') + '</div></div>' +
      (!done && !p ? '<label class="field" style="margin-top:12px">Ismingiz (reytingda ko\'rinadi)<input class="input" id="dcN" maxlength="24" value="' + esc(dname) + '" placeholder="Masalan: Aziza"></label>' : '') +
      '<div class="row" style="margin-top:12px;gap:8px">' + (done ? '<button class="btn" id="dcSh">🔗 Natijani ulashish</button>' : '<button class="btn primary lg" id="dcGo" style="flex:1">▶️ Boshlash</button>') + '</div>' +
      '<div class="section-title"><h3>📋 Bugungi reyting</h3></div><div class="card-ui" id="dcB"><span class="small muted">Yuklanmoqda…</span></div>' +
      (guest ? '<div class="install" style="margin-top:14px"><div class="ic">📱</div><div><b>HSK Xotira — xitoycha so\'zlarni o\'ynab yodlang</b><div class="small muted">Konfutsiy instituti o\'quvchilari Laoshi Zhuli kodi bilan kiradi.</div></div><button class="btn sm" id="dcIn">Kirish</button></div>' : '');
    $('#dcX', v).onclick = () => go('home');
    const ib = $('#dcIn', v); if (ib) ib.onclick = () => go('home');
    sbRpc('dc_top', { p_dev: devId() }).then((t) => { const b = $('#dcB'); if (b) b.innerHTML = dcBoardHTML(t); }).catch(() => { const b = $('#dcB'); if (b) b.innerHTML = '<span class="small muted">Internet yo\'q</span>'; });
    const sh = $('#dcSh', v); if (sh) sh.onclick = () => shareLink('🏆 Bugungi HSK chellenjida ' + done.c + '/10 (' + fmtS(done.ms) + ')! Siz-chi? 🐶', location.origin + location.pathname + '?dc=1#dc');
    const gb = $('#dcGo', v); if (gb) gb.onclick = () => {
      const nm = p ? p.name : ($('#dcN', v).value || '').trim();
      if (!nm) return toast('Ismingizni yozing', 'warn');
      if (!p) LS.set('hskm_dc_name', nm);
      const items = dcItems(day); if (!items.length) return toast('So\'z yetarli emas', 'warn');
      DCG = { day, items, i: 0, c: 0, t0: Date.now(), name: nm, avatar: p ? p.avatar : '🙂', res: [] };
      dcQ(v);
    };
  }
  function dcQ(v) {
    const G2 = DCG, it = G2.items[G2.i];
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="dcQx">' + IC.back + '</button><div class="title"><b>🏆 ' + (G2.i + 1) + '/' + DC_N + '</b><span id="dcT">0.0 s</span></div><div class="badge">✅ ' + G2.c + '</div></div>' +
      '<div class="progress"><i style="width:' + Math.round(G2.i / DC_N * 100) + '%"></i></div>' +
      '<div class="card-ui drill-card dc-q"><div class="han dc-h">' + esc(it.w.hanzi) + '</div><div class="f-py">' + esc(it.w.pinyin) + '</div></div>' +
      '<div class="opts dc-opts">' + it.opts.map((o, k) => '<button class="opt" data-k="' + k + '">' + esc(MN(o)) + '</button>').join('') + '</div>';
    const tEl = $('#dcT', v), tick = setInterval(() => { if (!document.body.contains(tEl)) return clearInterval(tick); tEl.textContent = fmtS(Date.now() - G2.t0); }, 100);
    $('#dcQx', v).onclick = async () => { if (await confirmBox('Chellenjdan chiqasizmi?', 'Natija saqlanmaydi, lekin bugun qayta boshlashingiz mumkin.', 'Chiqish', true)) { clearInterval(tick); DCG = null; go('dc'); } };
    let locked = false;
    $$('.dc-opts .opt', v).forEach((b) => (b.onclick = () => {
      if (locked) return; locked = true;
      const o = it.opts[+b.dataset.k], ok = o.hanzi === it.w.hanzi;
      b.classList.add(ok ? 'ok' : 'bad');
      if (!ok) $$('.dc-opts .opt', v).forEach((x) => { if (it.opts[+x.dataset.k].hanzi === it.w.hanzi) x.classList.add('ok'); });
      if (ok) G2.c++; G2.res.push(ok);
      try { if (S.sound !== false) speak(it.w); } catch (e) {}
      setTimeout(() => { clearInterval(tick); G2.i++; if (G2.i >= DC_N) dcEnd(v); else dcQ(v); }, ok ? 450 : 1100);
    }));
  }
  async function dcEnd(v) {
    const G2 = DCG; DCG = null; const ms = Date.now() - G2.t0;
    LS.set('hskm_dc_' + G2.day, { c: G2.c, ms });
    const p = me();
    if (p && authed()) { addBones(G2.c >= 8 ? 10 : 5, 'Kunlik chellenj'); }
    v.innerHTML = '<div class="result-top"><div style="font-size:48px">' + (G2.c >= 9 ? '🏆' : G2.c >= 7 ? '🎉' : '🐶') + '</div><h2>' + G2.c + '/10 · ' + fmtS(ms) + '</h2><div class="muted" id="dcRk">⏳</div></div>' +
      '<div class="card-ui" id="dcB" style="margin-top:12px"></div>' +
      '<div class="actions" style="margin-top:12px"><button class="btn" id="dcSh">🔗 Ulashish</button><a class="btn" href="https://t.me/xiaogou_hsk" target="_blank" rel="noopener">✈️ Kanal</a><button class="btn primary" id="dcH">' + (authed() ? 'Bosh sahifa' : 'HSK Xotira') + '</button></div>';
    $('#dcH', v).onclick = () => go('home');
    $('#dcSh', v).onclick = () => shareLink('🏆 Bugungi HSK chellenjida ' + G2.c + '/10 (' + fmtS(ms) + ')! Siz-chi? 🐶', location.origin + location.pathname + '?dc=1#dc');
    try {
      const t = await sbRpc('dc_submit', { p_dev: devId(), p_sid: p ? sidOf(p) : null, p_name: G2.name, p_avatar: G2.avatar, p_correct: G2.c, p_ms: ms });
      const rk = $('#dcRk'); if (rk) rk.textContent = t && t.me ? t.me.rk + '-o\'rin · ' + t.total + ' ishtirokchi' : '';
      const b = $('#dcB'); if (b) b.innerHTML = dcBoardHTML(t);
    } catch (e) { const rk = $('#dcRk'); if (rk) rk.textContent = 'Natijalar yuborilmadi: ' + e.message; }
  }
  async function dcAdmin(el) {
    if (!el) return;
    let s; try { s = await sbRpc('t_dc_status', { p_pin: TP.pin }); } catch (e) { el.innerHTML = '<span class="small muted">' + esc(e.message) + '</span>'; return; }
    const last = s.last ? JSON.parse(s.last) : null, adm = s.admin ? JSON.parse(s.admin) : null;
    el.innerHTML = '<div class="small">Har kuni <b>08:30</b> da ' + esc(s.channel) + ' kanaliga chellenj posti (tugma bilan), <b>21:00</b> da top-10 natija chiqadi. Bugun qatnashdi: <b>' + s.today + '</b></div>' +
      '<div class="small" style="margin-top:6px">' + (adm ? (adm.can ? '✅ @' + esc(s.bot || '') + ' kanalda admin — post yubora oladi' : '⚠️ @' + esc(s.bot || '') + ' kanalda admin emas (' + esc(adm.status) + '). Kanal sozlamalari → Administratorlar → botni qo\'shing («Xabar yuborish» huquqi).') : '🔎 Bot huquqi hali tekshirilmagan') + '</div>' +
      (last ? '<div class="small muted" style="margin-top:4px">Oxirgi post: ' + relTime(last.at) + ' · ' + (last.kind === 'morning' ? 'ertalabki' : 'natija') + ' · ' + (last.ok ? (last.note ? 'natija yo\'q — yuborilmadi' : '✅ yuborildi') : '❌ ' + esc(last.error || '')) + '</div>' : '') +
      '<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><button class="btn sm" data-dc="dc_check">🔎 Botni tekshirish</button><button class="btn sm" data-dc="dc_morning">☀️ Chellenj postini hozir</button><button class="btn sm" data-dc="dc_evening">🌙 Natijalarni hozir</button><a class="btn sm ghost" href="#dc">▶️ O\'ynab ko\'rish</a></div>';
    $$('[data-dc]', el).forEach((b) => (b.onclick = async () => {
      if (b.dataset.dc !== 'dc_check' && !(await confirmBox('Kanalga post', esc(s.channel) + ' kanaliga hozir post yuboriladi. Davom etasizmi?', 'Yuborish'))) return;
      try { await sbRpc('t_dc_post', { p_pin: TP.pin, p_kind: b.dataset.dc }); toast('⏳ Yuborilmoqda…', 'ok'); setTimeout(() => dcAdmin(el), 3500); } catch (e) { toast(e.message, 'bad'); }
    }));
  }

  /* ---- 🎙 Ustoz diktanti ---- */
  const b64url = (b64, m) => 'data:' + (m || 'audio/webm') + ';base64,' + b64;
  const blobB64 = (blob) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(blob); });
  function pyOf(text) {
    const map = pyOf.m || (pyOf.m = (() => { const m = new Map(); words.forEach((w) => { if (!m.has(w.hanzi)) m.set(w.hanzi, w.pinyin); }); return m; })());
    const ch = Array.from(text), out = []; let i = 0;
    while (i < ch.length) {
      if (!CJK.test(ch[i])) { if (/[，。！？、,.!?]/.test(ch[i]) && out.length) out[out.length - 1] += ch[i] === '，' || ch[i] === '、' ? ',' : ch[i] === '。' ? '.' : ch[i] === '！' ? '!' : ch[i] === '？' ? '?' : ch[i]; i++; continue; }
      let hit = null; for (let L = Math.min(5, ch.length - i); L >= 1; L--) { const s = ch.slice(i, i + L).join(''); if (map.has(s)) { hit = [s, L]; break; } }
      if (hit) { out.push(map.get(hit[0])); i += hit[1]; } else { out.push('?'); i++; }
    }
    return out.join(' ').replace(/\s+([,.!?])/g, '$1');
  }
  function recorder(maxSec) {
    let rec = null, chunks = [], stream = null, t0 = 0, timer = null;
    return {
      get on() { return !!rec && rec.state === 'recording'; },
      async start(onStop) {
        if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Bu brauzerda ovoz yozib bo\'lmaydi — Chrome yoki Safari\'ni yangilang', 'warn'); return false; }
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('⚠️ Mikrofonga ruxsat bering (brauzer sozlamalari)', 'warn'); return false; }
        const mime = REC_TYPES.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
        chunks = []; rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = () => { clearTimeout(timer); stream.getTracks().forEach((t) => t.stop()); const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }); onStop(blob, Math.round((Date.now() - t0) / 1000)); };
        rec.start(); t0 = Date.now(); timer = setTimeout(() => { if (rec && rec.state === 'recording') rec.stop(); }, maxSec * 1000);
        return true;
      },
      stop() { if (rec && rec.state === 'recording') rec.stop(); }
    };
  }
  function tdForm(g, code, done) {
    const items = [{}];
    const m = modal('<h2>🎙 Yangi diktant</h2><p class="small muted">Gapni o\'z ovozingiz bilan yozib oling va to\'g\'ri javobni (iyeroglifda) kiriting. O\'quvchi eshitib, iyeroglif yoki pinyinda yozadi — natija panelga keladi.</p>' +
      '<label class="field">Sarlavha<input class="input" id="tdT" placeholder="Masalan: 5-dars diktanti"></label><div id="tdIt"></div>' +
      '<button class="btn sm" id="tdAdd" style="margin-top:8px">＋ Gap qo\'shish</button>' +
      '<div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Saqlash va ulashish</button></div>', { sticky: true });
    const el = m.el, box = $('#tdIt', el);
    const draw = () => {
      box.innerHTML = items.map((it, i) => '<div class="td-item card-ui"><div class="row" style="gap:6px;align-items:center"><b>' + (i + 1) + '.</b><button class="btn sm' + (it.rec ? ' danger' : it.blob ? '' : ' primary') + '" data-r="' + i + '">' + (it.rec ? '⏹ To\'xtatish' : it.blob ? '🎙 Qayta yozish' : '🎙 Ovoz yozish') + '</button>' + (it.blob ? '<button class="btn sm" data-p="' + i + '">▶ ' + (it.secs || 0) + ' s</button>' : '') + '<span style="flex:1"></span>' + (items.length > 1 ? '<button class="icon-btn" data-x="' + i + '" title="O\'chirish">✕</button>' : '') + '</div>' +
        '<input class="input han" data-h="' + i + '" placeholder="To\'g\'ri javob: 我是学生。" value="' + esc(it.h || '') + '" style="margin-top:8px">' +
        '<div class="grid2 tight" style="margin-top:6px"><input class="input" data-py="' + i + '" placeholder="pinyin (avtomatik)" value="' + esc(it.p || '') + '"><input class="input" data-t="' + i + '" placeholder="Tarjima (ixtiyoriy)" value="' + esc(it.t || '') + '"></div></div>').join('');
      $$('[data-h]', box).forEach((x) => { x.oninput = () => (items[+x.dataset.h].h = x.value); x.onblur = () => { const it = items[+x.dataset.h]; if (it.h && (!it.p || it.pAuto)) { it.p = pyOf(it.h); it.pAuto = true; const pi = $('[data-py="' + x.dataset.h + '"]', box); if (pi) pi.value = it.p; } }; });
      $$('[data-py]', box).forEach((x) => (x.oninput = () => { items[+x.dataset.py].p = x.value; items[+x.dataset.py].pAuto = false; }));
      $$('[data-t]', box).forEach((x) => (x.oninput = () => (items[+x.dataset.t].t = x.value)));
      $$('[data-x]', box).forEach((b) => (b.onclick = () => { items.splice(+b.dataset.x, 1); draw(); }));
      $$('[data-p]', box).forEach((b) => (b.onclick = () => { const it = items[+b.dataset.p]; const a = new Audio(URL.createObjectURL(it.blob)); a.play().catch(() => {}); }));
      $$('[data-r]', box).forEach((b) => (b.onclick = async () => {
        const it = items[+b.dataset.r];
        if (it.rec) { it.r.stop(); return; }
        if (items.some((x) => x.rec)) return toast('Avval joriy yozuvni to\'xtating', 'warn');
        it.r = recorder(20);
        const ok = await it.r.start((blob, secs) => { it.blob = blob; it.secs = secs; it.mime = blob.type; it.rec = false; draw(); });
        if (ok) { it.rec = true; draw(); }
      }));
    };
    draw();
    $('#tdAdd', el).onclick = () => { if (items.length >= 15) return toast('Ko\'pi bilan 15 ta gap', 'warn'); items.push({}); draw(); };
    el.querySelector('[data-a="no"]').onclick = () => { items.forEach((x) => x.rec && x.r.stop()); m.close(); };
    el.querySelector('[data-a="ok"]').onclick = async (ev) => {
      if (items.some((x) => x.rec)) return toast('Avval yozuvni to\'xtating', 'warn');
      for (let i = 0; i < items.length; i++) { const it = items[i]; if (!it.blob) return toast((i + 1) + '-gap: ovoz yozilmagan', 'warn'); if (!CJK.test(it.h || '')) return toast((i + 1) + '-gap: to\'g\'ri javobni iyeroglifda yozing', 'warn'); if (it.blob.size > 280000) return toast((i + 1) + '-gap: yozuv juda uzun', 'warn'); }
      ev.target.disabled = true;
      try {
        const payload = []; for (const it of items) payload.push({ a: await blobB64(it.blob), m: it.mime, h: it.h.trim(), p: (it.p || pyOf(it.h)).trim(), t: (it.t || '').trim() });
        const c = await sbRpc('t_tdict_create', { p_pin: TP.pin, p_code: code, p_title: ($('#tdT', el).value || '').trim() || 'Diktant', p_items: payload });
        m.close(); tdShare(c, g); done && done();
      } catch (e) { ev.target.disabled = false; toast(e.message, 'bad'); }
    };
  }
  function tdShare(c, g) {
    const url = appUrl('td/' + c);
    const m2 = modal('<div class="result-top"><div style="font-size:42px">🎙</div><h2>Diktant tayyor</h2><div class="room-code"><span>Kod</span><b>' + c + '</b></div></div><p class="small muted" style="text-align:center">O\'quvchilar bosh sahifada «🎙 Ustoz diktanti» kartasini ko\'radi. Havolani guruhga ham yuborishingiz mumkin.</p><p class="small" style="text-align:center;word-break:break-all">' + esc(url) + '</p><div class="actions"><button class="btn" data-a="cp">🔗 Nusxalash</button><button class="btn" data-a="sh">Ulashish</button><button class="btn primary" data-a="ok">OK</button></div>');
    m2.el.querySelector('[data-a="cp"]').onclick = () => copyText(url);
    m2.el.querySelector('[data-a="sh"]').onclick = () => shareLink('🎙 Ustoz diktanti' + (g ? ' — ' + g.name : ''), url);
    m2.el.querySelector('[data-a="ok"]').onclick = () => m2.close();
  }
  async function drawTTd(el, g, code, nSt) {
    if (!el) return;
    let L; try { L = await sbRpc('t_tdict_list', { p_pin: TP.pin, p_code: code }); } catch (e) { el.innerHTML = '<span class="small muted">' + esc(e.message) + '</span>'; return; }
    el.innerHTML = L.length ? '<div class="vlist">' + L.map((d) => { const avg = d.res.length ? Math.round(d.res.reduce((a, r) => a + 100 * r.ok / Math.max(1, r.n), 0) / d.res.length) : null; return '<div class="vrow"><div class="avatar">🎙</div><div class="m"><div class="u"><span data-noi18n>' + esc(d.title) + '</span> <span class="badge gray">' + d.code + '</span></div><div class="e">' + d.n + ' ta gap · ' + d.res.length + '/' + nSt + ' o\'quvchi' + (avg != null ? ' · o\'rtacha ' + avg + '%' : '') + ' · ' + relTime(d.at) + '</div></div><div class="acts"><button class="btn sm" data-tdr="' + d.code + '">📊</button><button class="btn sm" data-tds="' + d.code + '">🔗</button><button class="btn sm ghost" data-tdx="' + d.code + '">🗑</button></div></div>'; }).join('') + '</div>'
      : '<div class="small muted">Hali diktant yo\'q. «＋ Yangi diktant» — gaplarni o\'z ovozingiz bilan yozib oling.</div>';
    $$('[data-tds]', el).forEach((b) => (b.onclick = () => tdShare(b.dataset.tds, g)));
    $$('[data-tdx]', el).forEach((b) => (b.onclick = async () => { if (!(await confirmBox('Diktantni o\'chirish', b.dataset.tdx + ' diktanti va natijalari o\'chiriladi.', 'O\'chirish', true))) return; try { await sbRpc('t_tdict_delete', { p_pin: TP.pin, p_dcode: b.dataset.tdx }); drawTTd(el, g, code, nSt); } catch (e) { toast(e.message, 'bad'); } }));
    $$('[data-tdr]', el).forEach((b) => (b.onclick = () => {
      const d = L.find((x) => x.code === b.dataset.tdr);
      const m = modal('<h2>🎙 <span data-noi18n>' + esc(d.title) + '</span></h2><div class="small muted">' + d.items.map((x, i) => (i + 1) + '. <span class="han">' + esc(x.h) + '</span>').join(' &nbsp; ') + '</div>' +
        '<div class="rank card-ui" style="margin-top:10px">' + (d.res.length ? d.res.map((r) => { const pc = Math.round(100 * r.ok / Math.max(1, r.n)); return '<div class="rk" data-rs="' + esc(r.sid) + '" style="cursor:pointer"><span>' + (pc >= 90 ? '🟢' : pc >= 60 ? '🟡' : '🔴') + '</span><span class="pa">' + esc(r.avatar || '👤') + '</span><b>' + esc(r.name) + '</b><em>' + (+r.ok) + '/' + r.n + ' · ' + pc + '%</em></div>'; }).join('') : '<div class="small muted">Hali hech kim yozmagan</div>') + '</div><div id="tdAns"></div>' +
        '<div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>');
      m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
      $$('[data-rs]', m.el).forEach((x) => (x.onclick = () => { const r = d.res.find((y) => y.sid === x.dataset.rs); $('#tdAns', m.el).innerHTML = '<h3 style="margin-top:12px">' + esc(r.name) + '</h3><div class="wordlist">' + d.items.map((it, i) => '<div class="wl-item"><span class="small muted">' + (i + 1) + '</span><div style="flex:1"><div><span class="han">' + esc(it.h) + '</span></div><div class="small">✍️ ' + esc((r.ans || [])[i] || '—') + '</div></div></div>').join('') + '</div>'; }));
    }));
  }
  function tdCardHTML() { return '<div class="install td-card" id="tdCard" style="display:none"></div>'; }
  function loadTdCard(v) {
    const p = me(), el = $('#tdCard', v); if (!el || !p || !p.group || navigator.onLine === false) return;
    sbRpc('my_tdicts', { p_sid: sidOf(p) }).then((L) => {
      const pend = (L || []).filter((d) => !d.done); if (!pend.length || !$('#tdCard')) return;
      const d = pend[0]; el.style.display = '';
      el.innerHTML = '<div class="ic">🎙</div><div><b>Ustoz diktanti: <span data-noi18n>' + esc(d.title) + '</span></b><div class="small muted">' + d.n + ' ta gap · ustozingiz ovozi bilan' + (pend.length > 1 ? ' · yana ' + (pend.length - 1) + ' ta' : '') + '</div></div><button class="btn primary sm" id="tdGo">Boshlash</button>';
      $('#tdGo', el).onclick = () => go('td', d.code);
    }).catch(() => {});
  }
  async function vTd(v, code) {
    const p = me();
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    if (!p || !p.group) { v.innerHTML = '<div class="empty">Diktant guruh o\'quvchilari uchun. Avval guruhga qo\'shiling.</div>'; return; }
    let d; try { d = await sbRpc('tdict_get', { p_sid: sidOf(p), p_dcode: code || '' }); } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '</div>'; return; }
    if (route().name !== 'td') return;
    if (!d) { v.innerHTML = '<div class="empty">❌ Bunday diktant topilmadi yoki siz bu guruhda emassiz.</div>'; return; }
    const ans = d.items.map(() => '');
    let rate = 1;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="tdX">' + IC.back + '</button><div class="title"><b>🎙 <span data-noi18n>' + esc(d.title) + '</span></b><span>' + d.items.length + ' ta gap · eshiting va yozing</span></div><button class="btn sm" id="tdSlow">🐢 Sekin</button></div>' +
      '<div class="card-ui small muted">Har bir gapni tinglang (istalgancha) va <b>iyeroglifda</b> yozing. Iyeroglifni bilmasangiz — <b>pinyin</b> bilan (ohang belgilari bilan to\'liq ball, belgisiz — yarim ball).</div>' +
      '<div class="vlist" style="margin-top:12px">' + d.items.map((it, i) => '<div class="card-ui td-q"><div class="row" style="gap:8px;align-items:center"><button class="btn primary sm" data-pl="' + i + '">▶ ' + (i + 1) + '</button><span class="small muted">' + it.len + ' ta iyeroglif</span></div><input class="input han" data-a="' + i + '" placeholder="Javob…" autocomplete="off" style="margin-top:8px"></div>').join('') + '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn primary lg" id="tdOk" style="flex:1">✅ Tekshirish</button></div><div id="tdRes"></div>';
    $('#tdX', v).onclick = () => go('home');
    $('#tdSlow', v).onclick = (e) => { rate = rate === 1 ? 0.75 : 1; e.target.classList.toggle('active', rate !== 1); };
    let au = null;
    $$('[data-pl]', v).forEach((b) => (b.onclick = () => { const it = d.items[+b.dataset.pl]; if (au) au.pause(); au = new Audio(b64url(it.a, it.m)); au.playbackRate = rate; au.play().catch(() => toast('Ovoz chiqmadi', 'warn')); }));
    $$('[data-a]', v).forEach((x) => (x.oninput = () => (ans[+x.dataset.a] = x.value)));
    $('#tdOk', v).onclick = async (ev) => {
      const empty = ans.filter((a) => !a.trim()).length;
      if (empty && !(await confirmBox('Javobsiz savollar', empty + ' ta gapga javob yozilmagan. Baribir tekshirilsinmi?', 'Tekshirish'))) return;
      ev.target.disabled = true;
      try {
        const r = await sbRpc('tdict_check', { p_sid: sidOf(p), p_dcode: d.code, p_answers: ans });
        const pc = Math.round(100 * r.ok / Math.max(1, r.n));
        addBones(pc >= 90 ? 10 : 5, 'Ustoz diktanti');
        $$('[data-a]', v).forEach((x) => (x.disabled = true));
        $('#tdRes', v).innerHTML = '<div class="result-top" style="margin-top:14px"><div style="font-size:42px">' + (pc >= 90 ? '🏆' : pc >= 60 ? '👍' : '🔁') + '</div><h2>' + (+r.ok) + '/' + r.n + ' · ' + pc + '%</h2><div class="small muted">Natija ustozingizga yuborildi</div></div>' +
          '<div class="wordlist">' + r.items.map((it, i) => '<div class="wl-item' + (it.s < 1 ? ' miss' : '') + '"><span>' + (it.s >= 1 ? '✅' : it.s > 0 ? '🟡' : '❌') + '</span><div style="flex:1"><div class="han">' + esc(it.h) + '</div><div class="p">' + esc(it.p || '') + '</div>' + (it.t ? '<div class="u">' + esc(it.t) + '</div>' : '') + (it.s < 1 ? '<div class="small">✍️ ' + esc(it.a || '—') + '</div>' : '') + '</div><button class="icon-btn" data-say="' + esc(it.h) + '">' + IC.spk + '</button></div>').join('') + '</div>';
        $$('[data-say]', v).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
        const rt = $('#tdRes', v); if (rt) rt.scrollIntoView({ behavior: 'smooth', block: 'start' });
        ev.target.textContent = '🏠 Bosh sahifa'; ev.target.disabled = false; ev.target.onclick = () => go('home');
      } catch (e) { ev.target.disabled = false; toast(e.message, 'bad'); }
    };
  }

  /* ---- 👪 Ota-ona: Telegramda olish ---- */
  async function parentTgCard(v, token) {
    const host = $('.parent', v); if (!host) return;
    let b; try { b = await sbRpc('bot_info', {}); } catch (e) { return; }
    if (!b || !b.bot) return;
    const d = document.createElement('div'); d.className = 'card-ui tg-par'; d.style.marginTop = '14px';
    d.innerHTML = '<div style="font-size:30px">📲</div><div style="flex:1"><b>Hisobotni har hafta Telegramda oling</b><div class="small muted">Har yakshanba kechqurun farzandingizning haftalik natijasi, uyga vazifalari va xatolari botga o\'zi keladi.</div></div><a class="btn primary" href="https://t.me/' + encodeURIComponent(b.bot) + '?start=p_' + encodeURIComponent(String(token || '').toLowerCase()) + '" target="_blank" rel="noopener">Telegramda ulash</a>';
    host.insertBefore(d, host.children[1] || null);
  }

  /* ---- 👥 Admin: guruhlar va o'qituvchilar (kirish huquqi) ---- */
  async function admGroups(el) {
    if (!el) return;
    let D; try { D = await sbRpc('t_admin_groups', { p_pin: TP.pin }); } catch (e) { el.innerHTML = '<span class="small muted">' + esc(e.message) + '</span>'; return; }
    const T = {}; (D.teachers || []).forEach((t) => (T[t.uid] = t));
    let q = '', onlyEmpty = false;
    const tName = (u) => (T[u] ? T[u].name : u.slice(0, 6) + '…');
    const chip = (g, u) => { const src = u === g.owner ? 'egasi' : (g.zl || []).indexOf(u) >= 0 ? 'Zhuli' : 'qo\'shilgan'; const t = T[u] || {}; return '<span class="ag-chip' + (src === 'qo\'shilgan' ? ' add' : '') + '" title="' + esc(src) + '">' + (t.role === 'admin' ? '👑 ' : '') + esc(tName(u)) + (t.tg ? ' 📨' : '') + '</span>'; };
    const draw = () => {
      const gs = (D.groups || []).filter((g) => (!q || g.name.toLowerCase().indexOf(q) >= 0 || g.code.toLowerCase().indexOf(q) >= 0) && (!onlyEmpty || !(g.uids || []).length));
      const empty = (D.groups || []).filter((g) => !(g.uids || []).length).length;
      el.innerHTML = '<div class="small muted">Har bir guruhga qaysi o\'qituvchilar kira olishini belgilang: ular guruhni panelda ko\'radi, natijalar, ovozlar va haftalik hisobot Telegramiga keladi. Laoshi Zhuli\'dagi biriktirishlar avtomatik olinadi; bu yerda qo\'shimcha qo\'shish yoki olib tashlash mumkin (Zhuli\'ning o\'zi o\'zgarmaydi).</div>' +
        '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center"><input class="input" id="agQ" placeholder="Guruhni qidirish…" value="' + esc(q) + '" style="flex:1;min-width:160px"><label class="small"><input type="checkbox" id="agE"' + (onlyEmpty ? ' checked' : '') + '> O\'qituvchisiz (' + empty + ')</label></div>' +
        '<div class="vlist" style="margin-top:10px">' + (gs.length ? gs.map((g) => '<div class="vrow ag-row"><div class="avatar">' + g.level + '</div><div class="m"><div class="u">' + esc(g.name) + ' <span class="badge gray">' + g.code + '</span>' + (g.zhuli ? ' <span class="badge">Zhuli</span>' : '') + '</div>' +
          '<div class="e">' + g.students + ' o\'quvchi · 7 kunda faol: ' + g.active7 + '</div><div class="ag-chips">' + ((g.uids || []).length ? g.uids.map((u) => chip(g, u)).join('') : '<span class="small" style="color:var(--warn)">⚠️ o\'qituvchi biriktirilmagan</span>') + '</div></div>' +
          '<div class="acts"><button class="btn sm" data-ag="' + g.code + '">✏️</button></div></div>').join('') : '<div class="small muted">Topilmadi</div>') + '</div>' +
        '<div class="small muted" style="margin-top:8px">📨 — Telegram ulangan · 👑 — admin. Ro\'yxatda yo\'q o\'qituvchi bo\'lsa, yuqoridagi «🔄 Zhuli\'dan yangilash» ni bosing.</div>';
      const qi = $('#agQ', el); qi.oninput = () => { q = qi.value.trim().toLowerCase(); const pos = qi.selectionStart; draw(); const n = $('#agQ', el); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
      $('#agE', el).onchange = (e) => { onlyEmpty = e.target.checked; draw(); };
      $$('[data-ag]', el).forEach((b) => (b.onclick = () => edit(D.groups.find((x) => x.code === b.dataset.ag))));
    };
    const edit = (g) => {
      const list = (D.teachers || []).slice().sort((a, b) => ((g.uids || []).indexOf(b.uid) >= 0) - ((g.uids || []).indexOf(a.uid) >= 0) || (b.role === 'admin') - (a.role === 'admin') || a.name.localeCompare(b.name));
      const m = modal('<h2>👥 ' + esc(g.name) + '</h2><p class="small muted">Belgilangan o\'qituvchilar bu guruhni ko\'radi va Telegram xabarlarini oladi. 👑 Admin barcha guruhlarni panelda baribir ko\'radi; belgilansa — xabarlar ham keladi.</p>' +
        '<div class="ag-list">' + (list.length ? list.map((t) => { const on = (g.uids || []).indexOf(t.uid) >= 0, src = t.uid === g.owner ? 'egasi' : (g.zl || []).indexOf(t.uid) >= 0 ? 'Zhuli' : on ? 'qo\'shilgan' : ''; return '<label class="ag-t' + (t.active ? '' : ' off') + '"><input type="checkbox" data-u="' + esc(t.uid) + '"' + (on ? ' checked' : '') + '><span class="m"><b>' + (t.role === 'admin' ? '👑 ' : '') + esc(t.name) + '</b><span class="small muted">' + esc(t.email || '') + (src ? ' · ' + src : '') + (t.logged ? '' : ' · HSK Xotira\'ga hali kirmagan') + (t.active ? '' : ' · nofaol') + '</span></span><span>' + (t.tg ? '📨' : '') + '</span></label>'; }).join('') : '<div class="small muted">O\'qituvchilar ro\'yxati bo\'sh — «🔄 Zhuli\'dan yangilash» ni bosing</div>') + '</div>' +
        '<div class="actions"><button class="btn primary" data-a="ok">Tayyor</button></div>');
      m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); draw(); };
      $$('[data-u]', m.el).forEach((cb) => (cb.onchange = async () => {
        cb.disabled = true;
        try { g.uids = await sbRpc('t_admin_access', { p_pin: TP.pin, p_code: g.code, p_uid: cb.dataset.u, p_on: cb.checked }); toast(cb.checked ? '✅ Ruxsat berildi' : '🚫 Ruxsat olib qo\'yildi', 'ok'); }
        catch (e) { cb.checked = !cb.checked; toast(e.message, 'bad'); }
        cb.disabled = false;
      }));
    };
    draw();
  }


  /* ---- v1.14: yo'riqnoma, huquqiy ma'lumotlar, cookie ---- */
  const APP_VER = '1.31';
  function legalLinksHTML() {
    return '<p class="small muted legal-links" style="text-align:center;margin-top:10px"><a href="qollanma/" target="_blank" rel="noopener">📘 Yo\'riqnoma</a> · <a href="maxfiylik.html" target="_blank" rel="noopener">Maxfiylik</a> · <a href="shartlar.html" target="_blank" rel="noopener">Shartlar</a><br>© 2026 HSK Xotira · Laoshi Zhuli. Barcha huquqlar himoyalangan.</p>';
  }
  function aboutCardHTML() {
    return '<div class="card-ui about-card" style="margin-top:14px"><h3>ℹ️ Ilova haqida</h3>' +
      '<div class="about-links"><a class="btn sm" href="qollanma/" target="_blank" rel="noopener">🎒 O\'quvchilar uchun yo\'riqnoma</a><a class="btn sm" href="qollanma/oqituvchi.html" target="_blank" rel="noopener">👩‍🏫 O\'qituvchilar uchun yo\'riqnoma</a><a class="btn sm ghost" href="maxfiylik.html" target="_blank" rel="noopener">🔐 Maxfiylik siyosati</a><a class="btn sm ghost" href="shartlar.html" target="_blank" rel="noopener">📄 Foydalanish shartlari</a><a class="btn sm ghost" href="LICENSES/" target="_blank" rel="noopener">⚖️ Litsenziyalar</a></div>' +
      '<p class="small muted" style="margin:10px 0 0">HSK Xotira v' + APP_VER + ' · ' + (location.protocol === 'https:' ? '🔒 Xavfsiz ulanish (HTTPS / SSL)' : 'Mahalliy rejim') + ' · Reklama va kuzatuv cookie\'lari ishlatilmaydi.<br>© 2026 Narzullayev Umidjon · HSK Xotira · Laoshi Zhuli. Barcha huquqlar himoyalangan. «HSK» — rasmiy imtihon nomi; ilova rasmiy HSK tashkiloti bilan bog\'liq emas.</p></div>';
  }
  function cookieBanner() {
    if (LS.get('hskm_cookie') || document.getElementById('ckBar') || /[?&]embed=/.test(location.search)) return;
    const d = document.createElement('div'); d.id = 'ckBar'; d.className = 'ck-bar'; d.setAttribute('role', 'dialog');
    d.innerHTML = '<div class="ck-ic">🍪</div><div class="ck-t"><b>Cookie va ma\'lumotlar</b><span>Ilova ishlashi uchun qurilmangizda faqat zarur ma\'lumotlar (kirish, sozlamalar, natijalar) saqlanadi. Reklama va kuzatuv cookie\'lari ishlatilmaydi. Davom etib, <a href="maxfiylik.html" target="_blank" rel="noopener">Maxfiylik siyosati</a> va <a href="shartlar.html" target="_blank" rel="noopener">Foydalanish shartlari</a>ga rozilik bildirasiz.</span></div><button class="btn primary sm" id="ckOk">Roziman</button>';
    document.body.appendChild(d);
    $('#ckOk', d).onclick = () => { LS.set('hskm_cookie', Date.now()); d.classList.add('out'); setTimeout(() => d.remove(), 300); };
  }
  setTimeout(cookieBanner, 1200);


  /* ---- 🎯 Dars testlaridagi xatolar ustida ishlash ---- */
  const zqKey = (q) => { let h = 0; const s2 = q.t + '|' + q.o.join('|'); for (let i = 0; i < s2.length; i++) h = (h * 31 + s2.charCodeAt(i)) | 0; return 'q' + (h >>> 0).toString(36); };
  function ztMissUpdate(t, ans, keys) {
    const k = t.level + '-' + t.lesson, M = (ST.ztMiss = ST.ztMiss || {}), m = (M[k] = M[k] || {});
    t.questions.forEach((q, i) => {
      const id = zqKey(q);
      if (ans[i] === keys[i]) delete m[id];
      else m[id] = { t: q.t, o: q.o, c: keys[i], n: ((m[id] && m[id].n) || 0) + 1, at: Date.now() };
    });
    if (!Object.keys(m).length) delete M[k];
  }
  function ztMissList(k) {
    const M = ST.ztMiss || {}, out = [];
    Object.keys(M).forEach((kk) => { if (k && kk !== k) return; const [lv, ls] = kk.split('-').map(Number); Object.keys(M[kk]).forEach((id) => out.push(Object.assign({ id, k: kk, lv, ls }, M[kk][id]))); });
    return out;
  }
  let ZM = null;
  function vZtm(v, arg) {
    const p = me(); if (!p) { go('home'); return; }
    if (!ZM || ZM.arg !== (arg || '')) {
      const pool = shuffle(ztMissList(arg || '').slice()).slice(0, 30);
      if (!pool.length) { v.innerHTML = '<div class="empty">🎉 Test xatolari qolmadi!<br><button class="btn primary" id="zmBack" style="margin-top:12px">Testlar ro\'yxati</button></div>'; $('#zmBack', v).onclick = () => go('zt'); return; }
      ZM = { arg: arg || '', pool: pool.map((q) => Object.assign({}, q, { ord: shuffle(q.o.map((_, i) => i)) })), i: 0, ok: 0, fixed: 0, pick: null };
    }
    zmDraw(v);
  }
  function zmDraw(v) {
    v = v || $('#app .view'); if (!v || !ZM) return;
    const n = ZM.pool.length;
    const head = '<div class="game-head"><button class="icon-btn" id="zmX">' + IC.back + '</button><div class="title"><b>🎯 Test xatolari</b><span>' + (ZM.arg ? 'HSK ' + ZM.arg.split('-')[0] + ' · ' + ZM.arg.split('-')[1] + '-dars' : 'Barcha testlar') + ' · ' + n + ' savol</span></div><div class="badge">✅ ' + ZM.ok + '</div></div>';
    if (ZM.i >= n) {
      const left = ztMissList(ZM.arg).length;
      v.innerHTML = head + '<div class="card-ui" style="text-align:center"><div style="font-size:54px">' + (ZM.ok === n ? '🏆' : '💪') + '</div><h2>' + ZM.ok + ' / ' + n + '</h2><p class="muted">' + (ZM.fixed ? ZM.fixed + ' ta savol ro\'yxatdan chiqdi. ' : '') + (left ? 'Yana ' + left + ' ta xato qoldi.' : 'Barcha xatolar tuzatildi! 🎉') + '</p>' +
        (ZM.fixed ? '<div class="rewards"><div class="reward"><span class="ri">🦴</span><b>+' + ZM.fixed + '</b><small>suyak</small></div></div>' : '') +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="zmList">Testlar ro\'yxati</button>' + (left ? '<button class="btn primary" id="zmAgain">🔁 Yana</button>' : '') + '</div></div>';
      $('#zmList', v).onclick = () => { ZM = null; go('zt'); };
      const ag = $('#zmAgain', v); if (ag) ag.onclick = () => { const a = ZM.arg; ZM = null; vZtm(v, a); };
      $('#zmX', v).onclick = () => { ZM = null; go('zt'); };
      if (ZM.ok >= Math.max(3, n * 0.9)) setTimeout(() => burst($('#app'), ['🎯', '✨', '🏆']), 150);
      return;
    }
    const q = ZM.pool[ZM.i], done = ZM.pick != null;
    v.innerHTML = head + '<div class="zt-prog"><i style="width:' + Math.round((ZM.i / n) * 100) + '%"></i></div><div class="card-ui zt-q"><div class="small muted">' + (ZM.i + 1) + ' / ' + n + ' · HSK ' + q.lv + ' · ' + q.ls + '-dars' + (q.n > 1 ? ' · ' + q.n + ' marta xato' : '') + '</div><div class="zt-text">' + esc(q.t) + '</div><div class="zt-opts">' +
      q.ord.map((oi, k) => '<button class="zt-o' + (done ? (oi === q.c ? ' right' : oi === ZM.pick ? ' wrong' : '') : '') + '" data-o="' + oi + '"' + (done ? ' disabled' : '') + '><span>' + 'ABCDEF'[k] + '</span>' + esc(q.o[oi]) + '</button>').join('') + '</div>' +
      (done ? '<div class="zm-fb ' + (ZM.pick === q.c ? 'ok' : 'bad') + '">' + (ZM.pick === q.c ? '✅ To\'g\'ri! Bu savol xatolar ro\'yxatidan chiqdi.' : '❌ To\'g\'ri javob: <b>' + esc(q.o[q.c]) + '</b>') + '</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" id="zmNext">' + (ZM.i === n - 1 ? 'Natija' : 'Keyingi →') + '</button></div>' : '') + '</div>';
    const hz = (q.t.match(/«([^»]+)»/) || [])[1]; if (hz && CJK.test(hz)) { const sb2 = document.createElement('button'); sb2.className = 'btn sm ghost'; sb2.textContent = '🔊'; sb2.style.marginLeft = '6px'; sb2.onclick = () => speak(hz, true); $('.zt-text', v).appendChild(sb2); }
    $('#zmX', v).onclick = () => { ZM = null; go('zt'); };
    $$('.zt-o', v).forEach((b) => (b.onclick = () => {
      if (ZM.pick != null) return; ZM.pick = +b.dataset.o;
      const M = ST.ztMiss || {}, m = M[q.k] || {};
      if (ZM.pick === q.c) { ZM.ok++; if (m[q.id]) { delete m[q.id]; ZM.fixed++; dogState().bones = (dogState().bones || 0) + 1; } if (!Object.keys(m).length) delete M[q.k]; addActivity({ xp: 2 }); }
      else if (m[q.id]) m[q.id].n = (m[q.id].n || 0) + 1;
      saveST(); zmDraw(v);
    }));
    const nx = $('#zmNext', v); if (nx) nx.onclick = () => { ZM.i++; ZM.pick = null; zmDraw(v); };
  }


  /* ---- 📲 O'quvchining o'zi Telegram botga ulanishi ---- */
  /* v1.20: Telegram botga ulanish — ulanmaganlarga bosh sahifada banner + kuniga bir marta oyna; ulanganda 🎁 50 suyak + nishon (server trigger) */
  function tgLink(r) { return 'https://t.me/' + encodeURIComponent(r.bot) + '?start=s_' + encodeURIComponent(r.code); }
  function tgWatch(p, onDone) {
    let n = 0; clearInterval(tgWatch.t);
    tgWatch.t = setInterval(async () => {
      if (++n > 40) { clearInterval(tgWatch.t); return; }
      if (document.hidden) return;
      try { const r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); if (r && r.linked) { clearInterval(tgWatch.t); toast('✅ Telegram bot ulandi! 🎁 Sovg\'angiz keldi', 'ok'); LS.set('hskm_tg_ok_' + sidOf(p), dayKey()); onDone && onDone(); setTimeout(() => checkGifts(true), 800); } } catch (e) {}
    }, 3000);
  }
  async function tgAsk(v) {
    const p = me(), el = $('#tgAsk', v); if (!el || !p || !p.group || navigator.onLine === false) return;
    // ulangan bo'lsa ham kuniga bir marta tekshiriladi — botni bloklagan bo'lsa, banner qaytadi
    if (LS.get('hskm_tg_ok_' + sidOf(p), 0) === dayKey()) return;
    if (prGate()) return;
    let r; try { r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); } catch (e) { return; }
    if (!r || !r.bot || !document.body.contains(el)) return;
    if (r.linked) { LS.set('hskm_tg_ok_' + sidOf(p), dayKey()); return; }
    const go1 = () => { window.open(tgLink(r), '_blank', 'noopener'); toast('Telegram\'da «Start» (Запустить) tugmasini bosing 👆', 'ok'); tgWatch(p, () => { el.remove(); }); };
    el.style.display = '';
    el.innerHTML = r.blocked
      ? '<img src="icons/kanal-logo.webp" alt="" class="tg-ask-img"><div style="flex:1"><b>⛔ Siz botni bloklab qo\'ygansiz</b><div class="small muted">Ustozingizning dars xulosalari va vazifalari kelmayapti. Tugmani bosing → Telegram\'da «Blokdan chiqarish» (Разблокировать) → «Start».</div></div><button class="btn primary sm" id="tgAskGo">📲 Qayta ulash</button>'
      : '<img src="icons/kanal-logo.webp" alt="" class="tg-ask-img"><div style="flex:1"><b>Telegram botga ulaning — 🎁 50 suyak + nishon!</b><div class="small muted">Dars xulosalari, eslatmalar, ustoz sovg\'alari, yangi vazifa va diktantlar to\'g\'ridan-to\'g\'ri Telegramingizga keladi.</div></div><button class="btn primary sm" id="tgAskGo">📲 Ulash</button>';
    $('#tgAskGo', el).onclick = go1;
    const k = 'hskm_tgask_' + dayKey();
    if (LS.get(k, 0) || openModals.length) return;
    LS.set(k, 1);
    const m = modal('<div class="tg-modal"><img src="icons/kanal-logo.webp" alt="" class="tg-modal-img"><h2>' + (r.blocked ? '⛔ Botni blokdan chiqaring' : 'Telegram botga ulaning!') + '</h2>' +
      (r.blocked ? '<p class="small">Siz HSK Xotira botini bloklab qo\'ygansiz, shuning uchun ustozingizning dars xulosalari va vazifalari kelmayapti. Tugmani bosing → Telegram\'da <b>«Blokdan chiqarish»</b> (Разблокировать) → <b>«Start»</b>.</p>' : '<div class="tg-gift">🎁 Ulanganingiz zahoti: <b>50 🦴 suyak</b> + <b>«📲 Telegram do\'sti»</b> nishoni</div>') +
      '<ul class="tg-list"><li>📚 Darsdan keyin — bugun nima o\'tildi (kelmagan bo\'lsangiz ham)</li><li>🔔 Mashq qilishni unutsangiz — kechqurun eslatma</li><li>🎁 Ustozingiz sovg\'a yuborsa — darhol xabar</li><li>📝 Yangi uyga vazifa, 🎙 diktant va 🎤 talaffuz mashqi</li><li>🎂 Tug\'ilgan kuningizda tabrik</li></ul>' +
      '<p class="small muted">Bir marta bosish kifoya: Telegram ochiladi → «Start» tugmasini bosasiz. Telefon raqamingiz so\'ralmaydi.</p>' +
      '<div class="actions"><button class="btn" data-a="no">Keyinroq</button><button class="btn primary" data-a="ok">📲 Ulash va sovg\'a olish</button></div></div>');
    m.el.querySelector('[data-a="no"]').onclick = () => m.close();
    m.el.querySelector('[data-a="ok"]').onclick = () => { m.close(); go1(); };
  }
  async function loadStgCard(v) {
    const el = $('#stgCard', v), p = me(); if (!el || !p) return;
    let r; try { r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); } catch (e) { el.remove(); return; }
    if (!r || !r.bot || !document.body.contains(el)) { el.remove(); return; }
    const draw = () => {
      el.innerHTML = '<div class="ic">📲</div><div style="flex:1"><b>Telegram bot' + (r.linked ? ' — ulangan ✅' : '') + '</b><div class="small muted">' +
        (r.linked ? 'Kechki eslatma, ustoz sovg\'alari, yangi diktant va vazifalar, chellenj natijasi Telegramga keladi.' : 'Eslatma, sovg\'a, yangi diktant va chellenj natijangiz to\'g\'ridan-to\'g\'ri Telegramingizga kelsin.') + '</div>' +
        (r.linked ? '<label class="small" style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="stgRem"' + (r.remind ? ' checked' : '') + '> Kechki eslatma (19:00 dan keyin, mashq qilinmagan kunlari)</label>' : '') + '</div>' +
        (r.linked ? '<button class="btn sm ghost" id="stgOff">Uzish</button>' : '<a class="btn primary sm" id="stgOn" href="https://t.me/' + encodeURIComponent(r.bot) + '?start=s_' + encodeURIComponent(r.code) + '" target="_blank" rel="noopener">Ulash</a>');
      const on = $('#stgOn', el); if (on) on.onclick = () => { toast('Telegram\'da «Start» ni bosing', 'ok'); tgWatch(p, () => { r.linked = true; if (document.body.contains(el)) draw(); }); setTimeout(async () => { try { r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); if (document.body.contains(el)) draw(); } catch (e) {} }, 15000); };
      const off = $('#stgOff', el); if (off) off.onclick = async () => { if (!(await confirmBox('Telegram botni uzish', 'Endi botga xabarlar kelmaydi. Keyin qayta ulashingiz mumkin.', 'Uzish', true))) return; try { await sbRpc('student_tg_set', { p_sid: sidOf(p), p_remind: null, p_unlink: true }); r = await sbRpc('student_tg_status', { p_sid: sidOf(p) }); draw(); } catch (e) { toast(e.message, 'bad'); } };
      const rem = $('#stgRem', el); if (rem) rem.onchange = async () => { try { await sbRpc('student_tg_set', { p_sid: sidOf(p), p_remind: rem.checked, p_unlink: false }); r.remind = rem.checked; toast(rem.checked ? '🔔 Eslatma yoqildi' : '🔕 Eslatma o\'chirildi', 'ok'); } catch (e) { rem.checked = !rem.checked; toast(e.message, 'bad'); } };
    };
    draw();
  }

  /* v1.38.15: @xiaogou_hsk kanaliga obuna uchun bir martalik +200 XP. A'zolikni bot tekshiradi (/kanal), mukofot — server: _channel_reward */
  async function loadChCard(v) {
    const el = $('#chCard', v), p = me(); if (!el || !p) return;
    const get = () => sbRpc('student_channel_status', { p_sid: sidOf(p) });
    let r; try { r = await get(); } catch (e) { el.remove(); return; }
    if (!r || !r.bot || !document.body.contains(el)) { el.remove(); return; }
    const draw = () => {
      if (r.done) LS.set('hskm_ch_ok_' + sidOf(p), 1);
      el.innerHTML = '<div class="ic">📣</div><div style="flex:1"><b>Kanalga obuna sovg\'asi' + (r.done ? ' ✅' : '') + '</b><div class="small muted">' +
        (r.done ? 'Siz kanal do\'stisiz. Rahmat!' : r.linked ? '@xiaogou_hsk kanaliga obuna bo\'ling, bot tekshiradi va +200 XP beradi.' : 'Avval yuqoridagi «Telegram bot» ni ulang, keyin obuna uchun +200 XP oling.') + '</div></div>' +
        (r.done || !r.linked ? '' : '<a class="btn primary sm" id="chGet" href="https://t.me/' + encodeURIComponent(r.bot) + '?start=kanal" target="_blank" rel="noopener">🎁 Olish</a>');
      const b = $('#chGet', el);
      if (b) b.onclick = () => {
        toast('Telegram\'da «Start» ni bosing', 'ok'); let n = 0; clearInterval(loadChCard.t);
        loadChCard.t = setInterval(async () => {
          if (++n > 60 || me() !== p) { clearInterval(loadChCard.t); return; }
          if (document.hidden) return;
          try { const x = await get(); if (x && x.done) { clearInterval(loadChCard.t); r = x; if (document.body.contains(el)) draw(); else LS.set('hskm_ch_ok_' + sidOf(p), 1); checkGifts(true); } } catch (e) {}
        }, 3000);
      };
    };
    draw();
  }

  /* v1.17: tug'ilgan kun — shu kuni ertalab tabrik + 🎁 sovg'a (server: _birthday_run) */
  const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  async function loadBdCard(v) {
    const el = $('#bdCard', v), p = me(); if (!el || !p) return;
    let b = null; try { b = (await sbRpc('student_bday', { p_sid: sidOf(p) })).bday; } catch (e) { el.remove(); return; }
    if (!document.body.contains(el)) return;
    const draw = (edit) => {
      const d = b ? +b.slice(3) : 0, m = b ? +b.slice(0, 2) : 0;
      el.innerHTML = '<div class="ic">🎂</div><div style="flex:1"><b>Tug\'ilgan kunim' + (b && !edit ? ': ' + d + '-' + UZ_MONTHS[m - 1] : '') + '</b><div class="small muted">' +
        (edit ? '' : b ? 'Shu kuni sizni xitoycha tabrik va 🎁 sovg\'a kutadi!' : 'Kiriting — tug\'ilgan kuningizda xitoycha tabrik va 🎁 sovg\'a olasiz. Yil kerak emas.') + '</div>' +
        (edit ? '<div class="row" style="gap:6px;margin-top:6px"><select class="input" id="bdD" style="width:auto">' + Array.from({ length: 31 }, (_, i) => '<option' + (i + 1 === d ? ' selected' : '') + '>' + (i + 1) + '</option>').join('') + '</select>' +
          '<select class="input" id="bdM" style="width:auto">' + UZ_MONTHS.map((x, i) => '<option value="' + (i + 1) + '"' + (i + 1 === m ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' : '') + '</div>' +
        (edit ? '<button class="btn primary sm" id="bdSave">Saqlash</button>' : '<button class="btn sm' + (b ? ' ghost' : ' primary') + '" id="bdEdit">' + (b ? 'O\'zgartirish' : 'Kiritish') + '</button>');
      const e1 = $('#bdEdit', el); if (e1) e1.onclick = () => draw(true);
      const sv = $('#bdSave', el); if (sv) sv.onclick = async () => {
        const dd = +$('#bdD', el).value, mm = +$('#bdM', el).value;
        if (dd > new Date(2000, mm, 0).getDate()) { toast('Bunday sana yo\'q', 'warn'); return; }
        const val = String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
        try { b = (await sbRpc('student_bday', { p_sid: sidOf(p), p_bday: val, p_set: true })).bday; toast('🎂 Saqlandi', 'ok'); draw(false); } catch (e) { toast('Xatolik: ' + e.message, 'bad'); }
      };
    };
    draw(false);
  }

  /* ================= v1.19: TALAFFUZ MASHQLARI (laoshi guruhga beradi, o'quvchi ovoz yozadi, laoshi baholaydi) ================= */
  const prKey = () => { const p = me(); return p && p.group ? 'hskm_prgate_' + sidOf(p) : null; };
  // Majburiy talaffuz mashqi faqat o'quvchini ushlab turadi: xodim qurilmasida (ci.staff) laoshi hamma bo'limni ocha oladi
  const staffDev = () => { try { return localStorage.getItem('ci.staff') === '1'; } catch (e) { return false; } };
  function prGate() { if (staffDev()) return null; const k = prKey(); if (!k) return null; const g = LS.get(k, null); return g && g.code && g.left > 0 ? g : null; }
  function prSetGate(list) {
    const k = prKey(); if (!k) return;
    const req = (list || []).find((t) => t.required && t.mine < t.n);
    LS.set(k, req ? { code: req.code, title: req.title, left: req.n - req.mine, at: Date.now() } : null);
  }
  async function prRefresh() { const p = me(); if (!p || !p.group || navigator.onLine === false) return null; try { const L = await sbRpc('my_pron', { p_sid: sidOf(p) }); prSetGate(L); return L; } catch (e) { return null; } }
  function prCardHTML() { return '<div class="install pr-card" id="prCard" style="display:none"></div>'; }
  function loadPrCard(v) {
    const el = $('#prCard', v); if (!el) return;
    prRefresh().then((L) => {
      const gt = prGate(); if (gt && route().name === 'home') { toast('🎤 Avval ustoz bergan majburiy talaffuz mashqini bajaring', 'warn'); prGate.warned = Date.now(); go('pron', gt.code); return; }
      const pend = (L || []).filter((t) => t.mine < t.n), graded = (L || []).filter((t) => t.mine >= t.n && t.graded);
      const t = pend[0]; if (!$('#prCard')) return;
      if (!t && !graded.length) { el.style.display = 'none'; return; }
      el.style.display = '';
      if (t) {
        el.classList.toggle('req', !!t.required);
        el.innerHTML = '<div class="ic">' + (t.kind === 'dialog' ? '🗣' : '🎤') + '</div><div><b>' + (t.required ? '⚠️ Majburiy: ' : t.kind === 'dialog' ? 'Dialog (rollarda): ' : 'Talaffuz mashqi: ') + '<span data-noi18n>' + esc(t.title) + '</span></b><div class="small muted">' + t.mine + '/' + t.n + ' yozildi' + (t.due ? ' · muddat ' + t.due.slice(8, 10) + '.' + t.due.slice(5, 7) : '') + (pend.length > 1 ? ' · yana ' + (pend.length - 1) + ' ta' : '') + '</div></div><button class="btn primary sm" id="prGo">' + (t.mine ? 'Davom etish' : 'Boshlash') + '</button>';
        $('#prGo', el).onclick = () => go('pron', t.code);
      } else {
        const g = graded[0]; el.classList.remove('req');
        el.innerHTML = '<div class="ic">⭐</div><div><b>Ustoz talaffuzingizni baholadi</b><div class="small muted"><span data-noi18n>' + esc(g.title) + '</span> · ' + g.graded + '/' + g.n + ' ta baholandi</div></div><button class="btn sm" id="prGo">Ko\'rish</button>';
        $('#prGo', el).onclick = () => go('pron', g.code);
      }
    });
  }

  /* ---- 🗣 Dialog: bir nechta yozuvni ketma-ket ijro etish va bitta WAV faylga birlashtirish ---- */
  let DLG_AU = null, DLG_STOP = false;
  async function dlgPlay(srcs, onLine) {
    DLG_STOP = false;
    for (let i = 0; i < srcs.length; i++) {
      if (DLG_STOP) break;
      const x = srcs[i]; onLine && onLine(i);
      if (!x) { await new Promise((r) => setTimeout(r, 600)); continue; }
      await new Promise((res) => { DLG_AU = new Audio(x); DLG_AU.onended = res; DLG_AU.onerror = res; DLG_AU.play().catch(res); });
      await new Promise((r) => setTimeout(r, 380));
    }
    onLine && onLine(-1);
  }
  function dlgStop() { DLG_STOP = true; if (DLG_AU) { DLG_AU.pause(); DLG_AU = null; } }
  async function dlgWav(srcs, name) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('Brauzer qo\'llamaydi');
    let ctx; try { ctx = new AC({ sampleRate: 24000 }); } catch (e) { ctx = new AC(); }
    const sr = ctx.sampleRate, gap = Math.round(sr * 0.45), parts = [];
    for (const u of srcs) {
      if (!u) continue;
      const buf = await (await fetch(u)).arrayBuffer();
      const a = await new Promise((ok, no) => ctx.decodeAudioData(buf, ok, no));
      const ch = a.getChannelData(0), out = new Float32Array(ch.length);
      if (a.numberOfChannels > 1) { const c2 = a.getChannelData(1); for (let i = 0; i < ch.length; i++) out[i] = (ch[i] + c2[i]) / 2; } else out.set(ch);
      parts.push(out, new Float32Array(gap));
    }
    if (ctx.close) ctx.close();
    const n = parts.reduce((t, x) => t + x.length, 0);
    if (!n) throw new Error('Yozuv yo\'q');
    const dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    let o = 44; for (const x of parts) for (let i = 0; i < x.length; i++) { const v = Math.max(-1, Math.min(1, x[i])); dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
    const blob = new Blob([dv], { type: 'audio/wav' });
    const f = new File([blob], name + '.wav', { type: 'audio/wav' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  const DLG_RC = { A: 'dlg-a', B: 'dlg-b' };


  /* ---- 🇺🇿 O'zbek tili guruhi: O'zbekcha Xotira (alohida ilova /uz/) — o'quvchilar natijasi, so'zlar va ovozlar ---- */
  const UZ_APP = new URL('../uz/', location.href).href;
  let UZ_AIDX = null;
  const uzFile = (w) => (w.k === 's' ? 'gap-' : 'soz-') + String(w.id).padStart(3, '0') + '.mp3';
  async function uzAudioIdx() { if (UZ_AIDX) return UZ_AIDX; try { UZ_AIDX = new Set(await (await fetch(UZ_APP + 'audio/index.json', { cache: 'no-cache' })).json()); } catch (e) { UZ_AIDX = new Set(); } return UZ_AIDX; }
  const uzHas = (w) => w.a || (UZ_AIDX && UZ_AIDX.has(uzFile(w)));
  async function drawTUz(code, box) {
    if (!box) return;
    let d; try { d = await sbRpc('t_uz_list', { p_pin: TP.pin, p_code: code }); } catch (e) { box.innerHTML = '<span class="small muted">❌ ' + esc(e.message) + '</span>'; return; }
    await uzAudioIdx();
    const W = d.words.filter((w) => !w.hidden), na = W.filter((w) => !uzHas(w)).length;
    box.innerHTML = '<div class="small muted" style="margin-bottom:8px">Xitoylik o\'quvchilar uchun alohida ilova: kartochkalar, juftlash, test, gap tuzish, takrorlash. So\'zlar shu guruhning Zhuli testlaridan olingan. Kirish — o\'sha shaxsiy kod.</div>' +
      '<div class="row" style="gap:6px;margin-bottom:10px;flex-wrap:wrap"><button class="btn sm" id="uzOpen">↗ Ilovani ochish</button><button class="btn sm" id="uzCopy">🔗 Havolani nusxalash</button><button class="btn sm" id="uzShare">📤 Ulashish</button></div>' +
      '<div class="tiles"><div class="tile"><b>' + W.filter((w) => w.k === 'w').length + '</b><span>so\'z</span></div><div class="tile"><b>' + W.filter((w) => w.k === 's').length + '</b><span>gap</span></div><div class="tile"><b>' + (W.length - na) + '/' + W.length + '</b><span>ovozi bor</span></div></div>' +
      (d.students.length ? '<div class="ttable-wrap" style="margin-top:10px"><table class="ttable"><thead><tr><th>O\'quvchi</th><th>Shu hafta</th><th>Jami XP</th><th>Biladi</th><th>Oxirgi</th></tr></thead><tbody>' +
        d.students.map((x) => '<tr><td>' + esc(x.avatar || '🙂') + ' ' + esc(x.name) + '</td><td>' + x.wxp + '</td><td>' + x.xp + '</td><td>' + x.known + '</td><td class="small muted">' + (x.at ? relTime(x.at) : '—') + '</td></tr>').join('') + '</tbody></table></div>' : '');
    $('#uzOpen', box).onclick = () => window.open(UZ_APP, '_blank');
    $('#uzCopy', box).onclick = () => copyText(UZ_APP);
    $('#uzShare', box).onclick = () => shareLink('乌兹别克语记忆 · O\'zbekcha Xotira — 用你的个人代码登录', UZ_APP);
  }
  async function uzWords(code, onClose) {
    let d, tab = 'w', q = '', recId = 0, R = null, au = null;
    const m = modal('<h2>📖 O\'zbekcha so\'zlar va ovozlar</h2><div id="uzM"><p class="small muted">Yuklanmoqda…</p></div><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>', { wide: true });
    const box = $('#uzM', m.el);
    const load = async () => { d = await sbRpc('t_uz_list', { p_pin: TP.pin, p_code: code }); await uzAudioIdx(); draw(); };
    const save = async (args) => { try { await sbRpc('t_uz_save', Object.assign({ p_pin: TP.pin, p_code: code, p_id: null, p_uz: null, p_zh: null, p_kind: tab, p_hidden: null, p_delete: false }, args)); await load(); } catch (e) { toast(e.message, 'bad'); } };
    const setAudio = async (id, blob) => {
      if (blob && blob.size > 420000) return toast('Fayl juda katta (400 KB dan oshmasin)', 'warn');
      try { await sbRpc('t_uz_audio', { p_pin: TP.pin, p_code: code, p_id: id, p_audio: blob ? await blobB64(blob) : null, p_mime: blob ? (blob.type || 'audio/mpeg') : null }); toast(blob ? '🔊 Saqlandi' : 'Ovoz o\'chirildi', 'ok'); await load(); } catch (e) { toast(e.message, 'bad'); }
    };
    function draw() {
      const L = d.words.filter((w) => w.k === tab && (!q || (w.uz + ' ' + w.zh).toLowerCase().includes(q.toLowerCase())));
      box.innerHTML = '<p class="small muted" style="margin-top:0">🔊 — hozirgi ovoz (ayol va erkak ovozli fayllar ilovada bor). 🎙 o\'zingiz yozsangiz yoki ⬆ mp3 yuklasangiz — o\'shanisi ishlatiladi. 👁 bilan so\'zni o\'quvchilardan yashirish mumkin.</p>' +
        '<div class="pf-kind"><button class="' + (tab === 'w' ? 'on' : '') + '" data-t="w">So\'zlar (' + d.words.filter((w) => w.k === 'w').length + ')</button><button class="' + (tab === 's' ? 'on' : '') + '" data-t="s">Gaplar (' + d.words.filter((w) => w.k === 's').length + ')</button></div>' +
        '<div class="row" style="gap:6px;margin-bottom:8px"><input class="input" id="uzQ" placeholder="🔍 Qidirish" value="' + esc(q) + '" style="flex:1"></div>' +
        '<div class="card-ui" style="padding:10px"><div class="row" style="gap:6px"><input class="input" id="uzNu" placeholder="O\'zbekcha" style="flex:1"><input class="input" id="uzNz" placeholder="中文" style="flex:1"><button class="btn sm primary" id="uzAdd">＋</button></div></div>' +
        '<div class="vlist uz-list">' + L.map((w) => '<div class="vrow uz-row' + (w.hidden ? ' off' : '') + '" data-id="' + w.id + '"><div class="m" style="flex:1;min-width:0"><div class="u"><b>' + esc(w.uz) + '</b></div><div class="small muted">' + esc(w.zh) + '</div></div>' +
          '<div class="row" style="gap:4px;flex-wrap:nowrap">' + (uzHas(w) ? '<button class="btn sm" data-pl="' + w.id + '" title="Tinglash' + (w.a ? ' (o\'zingiz yozgan)' : '') + '">🔊</button>' : '') +
          '<button class="btn sm ' + (recId === w.id ? 'danger' : uzHas(w) ? '' : 'primary') + '" data-rc="' + w.id + '" title="Ovoz yozish">' + (recId === w.id ? '⏹' : '🎙') + '</button>' +
          '<label class="btn sm" title="mp3 yuklash">⬆<input type="file" accept="audio/*" data-up="' + w.id + '" hidden></label>' +
          '<button class="btn sm" data-ed="' + w.id + '" title="Tahrirlash">✏️</button><button class="btn sm" data-hd="' + w.id + '" title="' + (w.hidden ? 'Ko\'rsatish' : 'Yashirish') + '">' + (w.hidden ? '🙈' : '👁') + '</button></div></div>').join('') + '</div>';
      $$('[data-t]', box).forEach((b) => (b.onclick = () => { tab = b.dataset.t; draw(); }));
      const qi = $('#uzQ', box); qi.oninput = () => { q = qi.value; const p = qi.selectionStart; draw(); const n = $('#uzQ', box); n.focus(); n.setSelectionRange(p, p); };
      $('#uzAdd', box).onclick = () => { const u = $('#uzNu', box).value.trim(), z = $('#uzNz', box).value.trim(); if (!u || !z) return toast('Ikkalasini yozing', 'warn'); save({ p_uz: u, p_zh: z }); };
      $$('[data-pl]', box).forEach((b) => (b.onclick = async () => { const w = d.words.find((x) => x.id === +b.dataset.pl); try { if (au) au.pause();
        if (w.a) { const r = await sbRpc('t_uz_audio_get', { p_pin: TP.pin, p_code: code, p_id: w.id }); au = new Audio(b64url(r.a, r.m)); } else au = new Audio(UZ_APP + 'audio/f/' + uzFile(w));
        au.play(); } catch (e) { toast(e.message, 'bad'); } }));
      $$('[data-up]', box).forEach((inp) => (inp.onchange = () => { const f = inp.files[0]; if (f) setAudio(+inp.dataset.up, f); }));
      $$('[data-hd]', box).forEach((b) => (b.onclick = () => { const w = d.words.find((x) => x.id === +b.dataset.hd); save({ p_id: w.id, p_uz: w.uz, p_zh: w.zh, p_kind: w.k, p_hidden: !w.hidden }); }));
      $$('[data-ed]', box).forEach((b) => (b.onclick = () => {
        const w = d.words.find((x) => x.id === +b.dataset.ed), row = b.closest('.uz-row');
        row.innerHTML = '<div class="row" style="gap:6px;flex:1"><input class="input" data-eu value="' + esc(w.uz) + '" style="flex:1"><input class="input" data-ez value="' + esc(w.zh) + '" style="flex:1"><button class="btn sm primary" data-sv>✓</button><button class="btn sm danger" data-dl title="O\'chirish">🗑</button></div>';
        $('[data-sv]', row).onclick = () => save({ p_id: w.id, p_uz: $('[data-eu]', row).value, p_zh: $('[data-ez]', row).value, p_kind: w.k });
        $('[data-dl]', row).onclick = async () => { if (await confirmBox('O\'chirish', '«' + w.uz + '» butunlay o\'chirilsinmi? (Yashirish uchun 👁 tugmasi bor)', 'O\'chirish')) save({ p_id: w.id, p_delete: true }); };
      }));
      $$('[data-rc]', box).forEach((b) => (b.onclick = async () => {
        const id = +b.dataset.rc;
        if (recId === id) { R.stop(); return; }
        if (recId) return toast('Avval joriy yozuvni to\'xtating', 'warn');
        R = recorder(12);
        const ok = await R.start(async (blob, secs) => { recId = 0; if (blob.size < 1200 || secs < 0.6) { toast('Juda qisqa', 'warn'); draw(); return; } await setAudio(id, blob); });
        if (ok !== false) { recId = id; draw(); }
      }));
    }
    m.el.querySelector('[data-a="ok"]').onclick = () => { if (R && recId) R.stop(); if (au) au.pause(); m.close(); onClose && onClose(); };
    try { await load(); } catch (e) { box.innerHTML = '<p class="small muted">❌ ' + esc(e.message) + '</p>'; }
  }

  async function vPron(v, code) {
    const p = me();
    v.innerHTML = '<div class="empty">⏳ Yuklanmoqda…</div>';
    if (!p || !p.group) { v.innerHTML = '<div class="empty">Talaffuz mashqi guruh o\'quvchilari uchun. Avval guruhga qo\'shiling.</div>'; return; }
    let d;
    try { d = code ? await sbRpc('pron_get', { p_sid: sidOf(p), p_task: code }) : null; } catch (e) { v.innerHTML = '<div class="empty">❌ ' + esc(e.message) + '<div style="margin-top:12px"><button class="btn" id="prRetry">↻ Qayta urinish</button></div></div>'; $('#prRetry', v).onclick = () => vPron(v, code); return; }
    if (route().name !== 'pron') return;
    if (!d) { await prRefresh(); const gt = prGate(); if (gt && gt.code !== code) { go('pron', gt.code); return; } v.innerHTML = '<div class="empty">❌ Bunday mashq topilmadi yoki siz bu guruhda emassiz.<div style="margin-top:12px"><button class="btn" id="prHome">🏠 Bosh sahifa</button></div></div>'; $('#prHome', v).onclick = () => go('home'); return; }
    const S2 = {}; d.subs.forEach((x) => (S2[x.i] = x));
    const local = {}; let recIdx = -1, R = null, au = null, busy = {};
    const DLG = d.kind === 'dialog', myRole = d.role || 'AB', mine = (it) => !DLG || myRole === 'AB' || it.r === myRole;
    const NEED = DLG ? (d.need || d.items.length) : d.items.length;
    const done = () => d.items.filter((it, i) => S2[i] && mine(it)).length;
    let dlgLine = -1;
    const draw = () => {
      const n = done(), all = n >= NEED;
      v.innerHTML = '<div class="game-head"><button class="icon-btn" id="prX">' + IC.back + '</button><div class="title"><b>' + (DLG ? '🗣' : '🎤') + ' <span data-noi18n>' + esc(d.title) + '</span></b><span>' + n + '/' + NEED + (DLG ? ' qatoringiz yozildi' : ' yozildi') + (d.required ? ' · majburiy' : '') + '</span></div><span></span></div>' +
        (d.required && !all ? '<div class="card-ui pr-req small">⚠️ Bu mashq <b>majburiy</b>: barcha so\'zlarni yozib bo\'lmaguningizcha ilovaning boshqa bo\'limlari yopiq turadi.</div>' : '') +
        (DLG ? '<div class="card-ui dlg-role"><div class="dlg-me ' + (DLG_RC[myRole] || 'dlg-ab') + '">' + (myRole === 'AB' ? 'A + B' : myRole) + '</div><div style="flex:1"><b>' + (myRole === 'AB' ? 'Siz ikkala rolni o\'qiysiz' : 'Sizning rolingiz: ' + myRole) + '</b><div class="small muted">' +
            (d.partner ? 'Sherigingiz: ' + esc(d.partner.avatar || '🐼') + ' <b>' + esc(d.partner.name) + '</b> (' + (myRole === 'A' ? 'B' : 'A') + ' rol) · ' + (d.partner.done ? d.partner.done + ' ta qator yozgan' : 'hali yozmagan') : 'Sherik biriktirilmagan — butun dialogni o\'zingiz o\'qing') + '</div>' +
            '<div class="small muted">Faqat o\'z qatorlaringizni yozing. Sherigingiz kelmasa, uning qatorini ham «🎙» bilan o\'qib qo\'yishingiz mumkin.</div></div></div>' +
            '<div class="row" style="gap:8px;margin:8px 0"><button class="btn primary" id="dlgAll">' + (dlgLine >= 0 ? '⏹ To\'xtatish' : '▶ Butun dialogni eshitish') + '</button><button class="btn" id="dlgWav">⬇ Bitta audio</button></div>'
          : '<div class="card-ui small muted">Har bir so\'zni avval 🔊 tinglang, so\'ng 🎙 bosib baland va aniq ayting. Yozuv ustozingizga yuboriladi, u baho va izoh qoldiradi. Qayta yozsangiz, eskisi almashadi.</div>') +
        '<div class="pr-bar"><i style="width:' + Math.round(100 * n / NEED) + '%"></i></div>' +
        '<div class="vlist">' + d.items.map((it, i) => { const sb = S2[i], rec = recIdx === i, my = mine(it);
          return '<div class="card-ui pr-item' + (sb ? ' ok' : '') + (rec ? ' rec' : '') + (DLG && !my ? ' dlg-other' : '') + (dlgLine === i ? ' dlg-now' : '') + '"><div class="pr-n' + (DLG ? ' ' + (DLG_RC[it.r] || '') : '') + '">' + (DLG ? esc(it.r || '') : i + 1) + '</div><div class="pr-w"><div class="han" data-noi18n>' + esc(it.h || '') + '</div><div class="p">' + esc(it.p || (it.h ? pyOf(it.h) : '')) + '</div>' + (it.t ? '<div class="small muted">' + esc(it.t) + '</div>' : '') +
            (sb && sb.score ? '<div class="pr-score">' + '★'.repeat(sb.score) + '<span>' + '★'.repeat(5 - sb.score) + '</span>' + (sb.comment ? ' <i>«' + esc(sb.comment) + '»</i>' : '') + '</div>' : sb ? '<div class="small pr-sent">✅ yuborildi · baho kutilmoqda</div>' : '') + '</div>' +
            '<div class="pr-act"><button class="btn sm" data-ref="' + i + '" title="Namunani tinglash">🔊</button>' +
            (local[i] ? '<button class="btn sm" data-me="' + i + '" title="Mening ovozim">▶</button>' : '') +
            '<button class="btn sm ' + (rec ? 'danger' : sb ? '' : my ? 'primary' : 'ghost') + '" data-rec="' + i + '"' + (busy[i] ? ' disabled' : '') + '>' + (busy[i] ? '⏳' : rec ? '⏹ To\'xtatish' : sb ? '🎙 Qayta' : my ? '🎙 Yozish' : '🎙') + '</button></div></div>'; }).join('') + '</div>' +
        (all ? '<div class="result-top" style="margin-top:14px"><div style="font-size:42px">🎉</div><h2>Barakalla! ' + (DLG ? 'Qatorlaringiz yuborildi' : 'Hammasi yuborildi') + '</h2><div class="small muted">Ustozingiz baholagach, shu yerda va bosh sahifada ko\'rinadi.</div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="prDone">🏠 Bosh sahifa</button></div></div>' : '');
      $('#prX', v).onclick = () => { dlgStop(); if (prGate() && d.required && !all) { toast('Avval mashqni tugating 🎤', 'warn'); return; } go('home'); };
      const pd = $('#prDone', v); if (pd) pd.onclick = () => go('home');
      const pairSrcs = async () => { const L = await sbRpc('pron_pair_audio', { p_sid: sidOf(p), p_task: d.code }); return L.map((x, i) => (local[i] && mine(d.items[i]) ? URL.createObjectURL(local[i]) : x.s && x.s.a ? b64url(x.s.a, x.s.m) : null)); };
      const da = $('#dlgAll', v); if (da) da.onclick = async () => {
        if (dlgLine >= 0) { dlgStop(); dlgLine = -1; draw(); return; }
        da.disabled = true; let L; try { L = await pairSrcs(); } catch (e) { da.disabled = false; return toast(e.message, 'bad'); }
        const miss = L.filter((x) => !x).length; if (miss) toast(miss + ' ta qator hali yozilmagan — o\'tkazib yuboriladi', 'warn');
        dlgPlay(L, (i) => { dlgLine = i; draw(); if (i >= 0) { const el = $$('.pr-item', v)[i]; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
      };
      const dw = $('#dlgWav', v); if (dw) dw.onclick = async () => { dw.disabled = true; dw.textContent = '⏳'; try { await dlgWav(await pairSrcs(), 'dialog-' + d.code); } catch (e) { toast(e.message, 'bad'); } dw.disabled = false; dw.textContent = '⬇ Bitta audio'; };
      $$('[data-ref]', v).forEach((b) => (b.onclick = () => { const it = d.items[+b.dataset.ref]; if (au) au.pause(); if (it.a) { au = new Audio(b64url(it.a, it.m)); au.play().catch(() => speak(it.h)); } else speak(it.h || it.p, true); }));
      $$('[data-me]', v).forEach((b) => (b.onclick = () => { if (au) au.pause(); au = new Audio(URL.createObjectURL(local[+b.dataset.me])); au.play().catch(() => {}); }));
      $$('[data-rec]', v).forEach((b) => (b.onclick = async () => {
        const i = +b.dataset.rec;
        if (recIdx === i) { R.stop(); return; }
        if (recIdx >= 0) { toast('Avval joriy yozuvni to\'xtating', 'warn'); return; }
        if (au) au.pause();
        R = recorder(15);
        const ok = await R.start(async (blob, secs) => {
          recIdx = -1;
          if (blob.size < 1500 || secs < 1) { toast('Yozuv juda qisqa — qaytadan urinib ko\'ring', 'warn'); draw(); return; }
          if (blob.size > 280000) { toast('Yozuv juda uzun — qisqaroq ayting', 'warn'); draw(); return; }
          local[i] = blob; busy[i] = true; draw();
          try {
            const r = await sbRpc('pron_submit', { p_sid: sidOf(p), p_task: d.code, p_idx: i, p_audio: await blobB64(blob), p_mime: blob.type || 'audio/webm', p_secs: secs });
            S2[i] = { i, secs }; busy[i] = false;
            if (r.mine >= r.n) { prSetGate((await sbRpc('my_pron', { p_sid: sidOf(p) }).catch(() => [])) || []); if (!LS.get('hskm_prdone_' + d.code, 0)) { LS.set('hskm_prdone_' + d.code, 1); addBones(15, 'Talaffuz mashqi'); } }
            else { const gt = prGate(); if (gt && gt.code === d.code) LS.set(prKey(), Object.assign(gt, { left: r.n - r.mine })); }
            draw();
            if (r.mine < r.n) { const nx = d.items.findIndex((it2, j) => !S2[j] && mine(it2)); const el = nx >= 0 ? $$('.pr-item', v)[nx] : null; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          } catch (e) { busy[i] = false; draw(); toast('Yuborilmadi: ' + e.message + ' — internetni tekshirib qayta yozing', 'bad'); }
        });
        if (ok) { recIdx = i; draw(); }
      }));
    };
    draw();
  }
  // ---- laoshi tomoni
  function prForm(g, code, done) {
    const f = { level: g.level || 1, lesson: 0 };
    const d3 = new Date(); d3.setDate(d3.getDate() + 3);
    const m = modal('<h2>🎤 Yangi talaffuz mashqi</h2><p class="small muted">O\'quvchilar har bir so\'z yoki gapni o\'z ovozi bilan yozib yuboradi, siz tinglab ⭐ baho va izoh qoldirasiz.</p>' +
      '<div class="pf-kind" id="pfK"><button class="on" data-k="words">🎤 So\'z va gaplar</button><button data-k="dialog">🗣 Dialog (rollarda)</button></div>' +
      '<label class="field">Sarlavha<input class="input" id="pfT" placeholder="Masalan: 5-dars so\'zlari talaffuzi"></label>' +
      '<div id="pfDg" hidden><p class="small muted" style="margin:0 0 8px">Guruh avtomatik <b>juftlarga</b> bo\'linadi (toq bo\'lsa bittasi ikkala rolni o\'qiydi). Har kim faqat o\'z rolidagi qatorlarni yozadi, ilova ikkalasini bitta dialog qilib birlashtiradi. Juftlarni keyin «👂 Tinglash» oynasida almashtirish mumkin.</p>' +
      '<label class="field">Darslikdagi dialog<select class="input" id="pfDl"><option value="">— tanlang yoki pastga o\'zingiz yozing —</option>' + (window.HSK_READ || []).filter((r) => r.type === 'dialog').map((r) => '<option value="' + esc(r.id) + '">HSK ' + r.level + ' · ' + esc(r.title) + ' — ' + esc(r.uz) + '</option>').join('') + '</select></label>' +
      '<label class="field">Dialog qatorlari <span class="small muted">(har qator: <b>A:</b> yoki <b>B:</b> bilan boshlanadi; pinyin va tarjima ixtiyoriy)</span><textarea class="input" id="pfDi" rows="9" placeholder="A: 你好！ | nǐ hǎo | Salom!\nB: 你好！你叫什么名字？\nA: 我叫小明。"></textarea></label></div>' +
      '<div id="pfW"><div class="grid2 tight"><label class="field">Darsdan olish<select class="input" id="pfL">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '"' + (L === f.level ? ' selected' : '') + '>HSK ' + L + '</option>').join('') + '</select></label>' +
      '<label class="field">&nbsp;<select class="input" id="pfLs"></select></label></div>' +
      '<label class="field">So\'z va gaplar <span class="small muted">(har qatorga bittasi: <span class="han">你好</span> yoki <span class="han">你好</span> | nǐ hǎo | salom)</span><textarea class="input" id="pfI" rows="8" placeholder="我是学生。\n你叫什么名字？\n谢谢 | xièxie | rahmat"></textarea></label></div>' +
      '<div class="grid2 tight"><label class="field">Muddat<input class="input" type="date" id="pfD" value="' + dayKey(d3) + '"></label>' +
      '<label class="field" id="pfRw" style="display:flex;gap:8px;align-items:flex-start;margin-top:24px"><input type="checkbox" id="pfR" style="margin-top:3px"><span><b>Avval shu mashq</b><br><span class="small muted">O\'quvchi mashqni tugatmaguncha ilovaning boshqa bo\'limlari yopiq turadi</span></span></label></div>' +
      '<div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Yaratish va yuborish</button></div>', { sticky: true });
    const el = m.el;
    const fillLs = () => { $('#pfLs', el).innerHTML = '<option value="0">— dars tanlang —</option>' + lessonsOf(f.level).map(([l, n]) => '<option value="' + l + '">' + l + '-dars (' + n + ' so\'z)</option>').join(''); };
    fillLs();
    $('#pfL', el).onchange = (e) => { f.level = +e.target.value; fillLs(); };
    $('#pfLs', el).onchange = (e) => {
      const l = +e.target.value; if (!l) return;
      const ws = words.filter((w) => w.level === f.level && w.lessons.indexOf(l) >= 0).slice(0, 30);
      const ta = $('#pfI', el); ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + ws.map((w) => w.hanzi + ' | ' + w.pinyin + ' | ' + (w.uz || '')).join('\n');
      if (!$('#pfT', el).value.trim()) $('#pfT', el).value = 'HSK ' + f.level + ' · ' + l + '-dars talaffuzi';
    };
    let kind = 'words';
    $$('#pfK [data-k]', el).forEach((b) => (b.onclick = () => {
      kind = b.dataset.k; $$('#pfK [data-k]', el).forEach((x) => x.classList.toggle('on', x === b));
      $('#pfDg', el).hidden = kind !== 'dialog'; $('#pfW', el).hidden = kind === 'dialog'; $('#pfRw', el).style.visibility = kind === 'dialog' ? 'hidden' : '';
      $('#pfT', el).placeholder = kind === 'dialog' ? 'Masalan: 3-dars dialogi' : 'Masalan: 5-dars so\'zlari talaffuzi';
    }));
    $('#pfDl', el).onchange = (e) => {
      const r = (window.HSK_READ || []).find((x) => x.id === e.target.value); if (!r) return;
      const sp = []; r.lines.forEach((l) => { if (l[0] && sp.indexOf(l[0]) < 0) sp.push(l[0]); });
      $('#pfDi', el).value = r.lines.map((l, i) => (sp.indexOf(l[0]) === 1 ? 'B' : sp.indexOf(l[0]) === 0 ? 'A' : (i % 2 ? 'B' : 'A')) + ': ' + l[1] + ' | ' + l[2] + ' | ' + l[3]).join('\n');
      if (!$('#pfT', el).value.trim()) $('#pfT', el).value = 'Dialog: ' + r.title + ' (' + r.uz + ')';
    };
    el.querySelector('[data-a="no"]').onclick = () => m.close();
    el.querySelector('[data-a="ok"]').onclick = async (ev) => {
      if (kind === 'dialog') {
        const items = $('#pfDi', el).value.split('\n').map((x) => x.trim()).filter(Boolean).map((line) => {
          const mm = line.match(/^([ABab甲乙])\s*[:：.)]\s*(.+)$/); if (!mm) return { bad: line };
          const r = /[Bb乙]/.test(mm[1]) ? 'B' : 'A'; const [h, py, t] = mm[2].split('|').map((x) => (x || '').trim());
          return { r, h, p: py || (CJK.test(h) ? pyOf(h) : ''), t: t || '' }; });
        const bad = items.find((x) => x.bad); if (bad) return toast('Har qator A: yoki B: bilan boshlansin — «' + bad.bad.slice(0, 20) + '»', 'warn');
        if (items.length < 2 || !items.some((x) => x.r === 'A') || !items.some((x) => x.r === 'B')) return toast('Dialogda A va B rollari bo\'lishi kerak', 'warn');
        if (items.length > 30) return toast('Ko\'pi bilan 30 qator', 'warn');
        ev.target.disabled = true;
        try {
          const c = await sbRpc('t_dialog_create', { p_pin: TP.pin, p_code: code, p_title: ($('#pfT', el).value || '').trim() || 'Dialog', p_items: items, p_due: $('#pfD', el).value || null });
          m.close(); toast('🗣 Dialog yuborildi — o\'quvchilar juftlarga bo\'lindi', 'ok');
          shareLink('🗣 Dialog mashqi' + (g ? ' — ' + g.name : ''), appUrl('pron/' + c)); done && done();
        } catch (e) { ev.target.disabled = false; toast(e.message, 'bad'); }
        return;
      }
      const items = $('#pfI', el).value.split('\n').map((x) => x.trim()).filter(Boolean).map((line) => { const [h, py, t] = line.split('|').map((x) => (x || '').trim()); return { h, p: py || (CJK.test(h) ? pyOf(h) : ''), t: t || '' }; });
      if (!items.length) return toast('Kamida bitta so\'z yoki gap yozing', 'warn');
      if (items.length > 30) return toast('Ko\'pi bilan 30 ta', 'warn');
      ev.target.disabled = true;
      try {
        const c = await sbRpc('t_pron_create', { p_pin: TP.pin, p_code: code, p_title: ($('#pfT', el).value || '').trim() || 'Talaffuz mashqi', p_items: items, p_required: $('#pfR', el).checked, p_due: $('#pfD', el).value || null });
        m.close(); toast('🎤 Mashq yuborildi — o\'quvchilar bosh sahifada ko\'radi', 'ok');
        const url = appUrl('pron/' + c); shareLink('🎤 Talaffuz mashqi' + (g ? ' — ' + g.name : ''), url); done && done();
      } catch (e) { ev.target.disabled = false; toast(e.message, 'bad'); }
    };
  }
  async function drawTPr(el, g, code) {
    if (!el) return;
    let L, K = null; try { [L, K] = await Promise.all([sbRpc('t_pron_list', { p_pin: TP.pin, p_code: code }), sbRpc('t_pron_keep', { p_pin: TP.pin, p_on: null, p_days: null }).catch(() => null)]); } catch (e) { el.innerHTML = '<span class="small muted">' + esc(e.message) + '</span>'; return; }
    const mb = (b) => (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' MB';
    el.innerHTML = L.length ? '<div class="vlist">' + L.map((t) => '<div class="vrow"><div class="avatar">' + (t.kind === 'dialog' ? '🗣' : '🎤') + '</div><div class="m"><div class="u"><span data-noi18n>' + esc(t.title) + '</span> ' + (t.required ? '<span class="pill warn">majburiy</span> ' : '') + (t.closed ? '<span class="pill">yopiq</span>' : '') + '</div><div class="small muted">' + t.n + ' ta · ✅ ' + t.done + ' tugatdi · ⏳ ' + (t.started - t.done) + ' boshladi' + (t.ungraded ? ' · <b>' + t.ungraded + ' ta baholanmagan</b>' : '') + (t.due ? ' · ' + t.due.slice(8, 10) + '.' + t.due.slice(5, 7) : '') + '</div></div>' +
      '<button class="btn sm primary" data-prv="' + t.code + '">👂 Tinglash</button><button class="btn sm" data-prs="' + t.code + '" title="Sozlash">⚙</button></div>').join('') + '</div>'
      : '<div class="small muted">Hali mashq yo\'q. «＋ Yangi mashq» — darsdan so\'zlarni tanlang yoki o\'zingiz yozing.</div>';
    if (K) {
      const c = K.cfg || { on: false, days: 30 };
      el.insertAdjacentHTML('beforeend', '<div class="pr-keep small"><div>🗄 Audio yozuvlar: <b>' + mb(K.total_bytes || 0) + '</b> (barcha guruhlar). ' +
        (c.on ? 'Avtomatik: <b>' + c.days + ' kundan</b> eski yozuvlar ZIP qilib admin Telegram\'iga yuboriladi, keyin serverdan o\'chadi (baho va izohlar qoladi).' : 'Avtomatik tozalash o\'chiq.') + '</div>' +
        (K.admin ? '<div class="row" style="gap:6px;margin-top:6px;align-items:center"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pkOn"' + (c.on ? ' checked' : '') + '> avtomatik</label><input class="input mini" type="number" id="pkD" min="3" max="365" value="' + (c.days || 30) + '" style="width:80px"> kun <button class="btn sm" id="pkS">Saqlash</button></div>' : '') +
        (K.last && K.last.at ? '<div class="muted" style="margin-top:4px">Oxirgi arxiv: ' + relTime(K.last.at) + (K.last.error ? ' — ❌ ' + esc(K.last.error) : (K.last.tasks || []).map((x) => ' · ' + esc(x.title) + ': ' + x.subs + ' yozuv' + (x.deleted ? ', o\'chirildi' : '')).join('')) + '</div>' : '') + '</div>');
      const ps = $('#pkS', el); if (ps) ps.onclick = async () => { try { await sbRpc('t_pron_keep', { p_pin: TP.pin, p_on: $('#pkOn', el).checked, p_days: +$('#pkD', el).value }); toast('Saqlandi', 'ok'); drawTPr(el, g, code); } catch (e) { toast(e.message, 'bad'); } };
    }
    $$('[data-prv]', el).forEach((b) => (b.onclick = () => prReview(b.dataset.prv, () => drawTPr(el, g, code))));
    $$('[data-prs]', el).forEach((b) => (b.onclick = () => {
      const t = L.find((x) => x.code === b.dataset.prs);
      const m = modal('<h2>⚙ <span data-noi18n>' + esc(t.title) + '</span></h2>' +
        '<label class="field" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="psR"' + (t.required ? ' checked' : '') + '> Majburiy (avval shu mashq)</label>' +
        '<label class="field" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="psC"' + (t.closed ? ' checked' : '') + '> Yopish (o\'quvchilar endi ko\'rmaydi)</label>' +
        (t.audio ? '<div class="pr-arch"><div class="small"><b>🔊 ' + t.audio + ' ta audio · ' + mb(t.bytes || 0) + '</b><br><span class="muted">ZIP: har o\'quvchi alohida papkada, har so\'z alohida fayl + Excel jadval (baho, izoh, sana). Admin Telegram\'iga yuboriladi.</span></div>' +
          '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-a="arc">📦 Nusxasini Telegram\'ga</button><button class="btn sm danger" data-a="arcdel">🗄 Arxivlab audioni o\'chirish</button></div></div>' : (t.archived ? '<div class="small muted" style="margin:8px 0">🗄 Audiolar ' + relTime(t.archived) + ' arxivlangan (Telegram\'dagi ZIP\'da).</div>' : '')) +
        '<div class="actions"><button class="btn danger" data-a="del">🗑 O\'chirish</button><button class="btn" data-a="sh">🔗 Havola</button><button class="btn primary" data-a="ok">Saqlash</button></div>');
      m.el.querySelector('[data-a="sh"]').onclick = () => shareLink('🎤 Talaffuz mashqi — ' + t.title, appUrl('pron/' + t.code));
      const arc = async (del) => {
        if (del && !(await confirmBox('Arxivlab o\'chirish', t.audio + ' ta audio ZIP qilib admin Telegram\'iga yuboriladi. Yuborilgach serverdan o\'chadi — baho va izohlar saqlanib qoladi, lekin ilovada endi tinglab bo\'lmaydi.', 'Arxivlash', true))) return;
        try { await sbRpc('t_pron_archive', { p_pin: TP.pin, p_task: t.code, p_del: !!del }); m.close(); toast('📦 Tayyorlanmoqda — 1 daqiqada admin Telegram\'iga keladi', 'ok'); setTimeout(() => drawTPr(el, g, code), 20000); }
        catch (e) { toast(/no_admin_tg/.test(e.raw || '') ? 'Admin Telegram botga ulanmagan' : /no_audio/.test(e.raw || '') ? 'Audio yo\'q' : e.message, 'bad'); }
      };
      const a1 = m.el.querySelector('[data-a="arc"]'); if (a1) a1.onclick = () => arc(false);
      const a2 = m.el.querySelector('[data-a="arcdel"]'); if (a2) a2.onclick = () => arc(true);
      m.el.querySelector('[data-a="ok"]').onclick = async () => { try { await sbRpc('t_pron_set', { p_pin: TP.pin, p_task: t.code, p_required: $('#psR', m.el).checked, p_closed: $('#psC', m.el).checked, p_delete: false }); m.close(); drawTPr(el, g, code); } catch (e) { toast(e.message, 'bad'); } };
      m.el.querySelector('[data-a="del"]').onclick = async () => { if (!(await confirmBox('Mashqni o\'chirish', 'Mashq va o\'quvchilarning barcha yozuvlari o\'chiriladi. Qaytarib bo\'lmaydi.', 'O\'chirish', true))) return; try { await sbRpc('t_pron_set', { p_pin: TP.pin, p_task: t.code, p_required: null, p_closed: null, p_delete: true }); m.close(); drawTPr(el, g, code); } catch (e) { toast(e.message, 'bad'); } };
    }));
  }
  async function prReview(code, onClose) {
    let d; try { d = await sbRpc('t_pron_get', { p_pin: TP.pin, p_task: code }); } catch (e) { toast(e.message, 'bad'); return; }
    let au = null, sel = null;
    const m = modal('<h2>👂 <span data-noi18n>' + esc(d.title) + '</span></h2><div id="prvBox"></div><div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>', { sticky: true });
    const box = $('#prvBox', m.el);
    const play = async (id, b) => { try { if (au) au.pause(); b && (b.textContent = '⏳'); const r = await sbRpc('t_pron_audio', { p_pin: TP.pin, p_id: id }); au = new Audio(b64url(r.a, r.m)); au.play().catch(() => toast('Ovoz chiqmadi', 'warn')); b && (b.textContent = '▶'); } catch (e) { toast(e.message, 'bad'); } };
    const draw = () => {
      if (d.kind === 'dialog') return drawDlg();
      const N = d.items.length;
      if (!sel) {
        box.innerHTML = '<div class="small muted" style="margin-bottom:8px">O\'quvchini tanlang — har bir yozuvni tinglab ⭐ qo\'ying (1–5). Baho o\'quvchiga darhol ko\'rinadi.</div><div class="rank card-ui">' +
          d.students.map((s) => { const n = s.subs.length, gr = s.subs.filter((x) => x.score).length, avg = gr ? (s.subs.reduce((a, x) => a + (x.score || 0), 0) / gr).toFixed(1) : null;
            return '<div class="rk" data-st="' + esc(s.sid) + '" style="cursor:pointer"><span>' + (n >= N ? (gr >= n ? '✅' : '🟡') : n ? '⏳' : '❌') + '</span><span class="pa">' + esc(s.avatar || '🐼') + '</span><span class="nm">' + esc(s.name) + '</span><span class="small muted">' + n + '/' + N + (avg ? ' · ⭐' + avg : '') + (n > gr ? ' · ' + (n - gr) + ' yangi' : '') + '</span></div>'; }).join('') + '</div>';
        $$('[data-st]', box).forEach((x) => (x.onclick = () => { sel = x.dataset.st; draw(); }));
        return;
      }
      const s = d.students.find((x) => x.sid === sel), sm = {}; s.subs.forEach((x) => (sm[x.i] = x));
      box.innerHTML = '<button class="btn sm ghost" id="prvBk">‹ Ro\'yxat</button> <b>' + esc(s.name) + '</b>' +
        '<div class="vlist" style="margin-top:8px">' + d.items.map((it, i) => { const x = sm[i];
          return '<div class="card-ui pr-item' + (x ? '' : ' off') + '"><div class="pr-n">' + (i + 1) + '</div><div class="pr-w"><div class="han" data-noi18n>' + esc(it.h || '') + '</div><div class="p">' + esc(it.p || '') + '</div>' +
            (x ? '<div class="pr-stars" data-sid="' + x.id + '">' + [1, 2, 3, 4, 5].map((k) => '<button class="' + (x.score >= k ? 'on' : '') + '" data-sc="' + k + '">★</button>').join('') + '<input class="input" data-cm="' + x.id + '" placeholder="Izoh (ixtiyoriy): 3-ton past" value="' + esc(x.comment || '') + '"></div>' : '<div class="small muted">yozilmagan</div>') + '</div>' +
            '<div class="pr-act"><button class="btn sm" data-tts="' + i + '" title="Namuna">🔊</button>' + (x ? (x.arch ? '<button class="btn sm" disabled title="Audio arxivlangan (Telegram\'dagi ZIP\'da)">🗄</button>' : '<button class="btn sm primary" data-pl="' + x.id + '">▶</button>') : '') + '</div></div>'; }).join('') + '</div>';
      $('#prvBk', box).onclick = () => { sel = null; draw(); };
      $$('[data-tts]', box).forEach((b) => (b.onclick = () => speak(d.items[+b.dataset.tts].h, true)));
      $$('[data-pl]', box).forEach((b) => (b.onclick = () => play(+b.dataset.pl, b)));
      const save = async (id, score, comment) => { const x = s.subs.find((y) => y.id === id); try { await sbRpc('t_pron_grade', { p_pin: TP.pin, p_id: id, p_score: score, p_comment: comment }); x.score = score; x.comment = comment; } catch (e) { toast(e.message, 'bad'); } };
      $$('.pr-stars', box).forEach((w) => {
        const id = +w.dataset.sid;
        $$('[data-sc]', w).forEach((b) => (b.onclick = async () => { const k = +b.dataset.sc; $$('[data-sc]', w).forEach((z) => z.classList.toggle('on', +z.dataset.sc <= k)); await save(id, k, $('[data-cm]', w).value.trim()); }));
        $('[data-cm]', w).onchange = (e) => { const x = s.subs.find((y) => y.id === id); save(id, x.score || null, e.target.value.trim()); };
      });
    };
    /* 🗣 Dialog: juftlar ro'yxati → juftlik dialogi (qatorlar tartibida), har qatorga ⭐, butun dialogni eshitish va bitta WAV */
    let pairSel = null, dlgNow = -1;
    const stOf = (sid) => d.students.find((x) => x.sid === sid);
    const subFor = (pr, i) => { const r = d.items[i].r, own = stOf(r === 'A' ? pr[0] : (pr[1] || pr[0])), oth = stOf(r === 'A' ? pr[1] : pr[0]);
      const a = own && own.subs.find((x) => x.i === i); if (a) return { x: a, st: own }; const b = oth && oth.subs.find((x) => x.i === i); return b ? { x: b, st: oth, sub: true } : null; };
    const pairSrcsT = async (pr) => { const out = []; for (let i = 0; i < d.items.length; i++) { const f = subFor(pr, i); if (!f || f.x.arch) { out.push(null); continue; } const r = await sbRpc('t_pron_audio', { p_pin: TP.pin, p_id: f.x.id }); out.push(b64url(r.a, r.m)); } return out; };
    const nm = (sid) => { const x = stOf(sid); return x ? esc(x.avatar || '🐼') + ' ' + esc(x.name) : '—'; };
    const prog = (sid) => { const x = stOf(sid); if (!x) return ''; const mineN = x.subs.filter((y) => x.role === 'AB' || d.items[y.i].r === x.role).length; return mineN >= x.need ? '✅' : mineN ? '⏳ ' + mineN + '/' + x.need : '❌'; };
    function drawDlg() {
      const P = d.pairs || [];
      if (!pairSel) {
        const inPair = new Set(); P.forEach((pr) => pr.forEach((x) => x && inPair.add(x)));
        const loose = d.students.filter((x) => !inPair.has(x.sid));
        box.innerHTML = '<div class="small muted" style="margin-bottom:8px">Juftlikni oching — dialogni to\'liq eshitib, har bir qatorga ⭐ qo\'ying. 🟦 A rol, 🟧 B rol.</div>' +
          '<div class="row" style="gap:6px;margin-bottom:8px;flex-wrap:wrap"><button class="btn sm" id="dpShuf">🔀 Qayta juftlash</button><button class="btn sm" id="dpEdit">✏️ Juftlarni o\'zgartirish</button></div>' +
          '<div class="vlist">' + P.map((pr, k) => '<div class="card-ui dlg-pair" data-pk="' + k + '"><div class="dlg-half"><span class="dlg-tag dlg-a">A</span><span class="dlg-nm">' + nm(pr[0]) + '</span><span class="dlg-st">' + prog(pr[0]) + '</span></div>' +
            (pr[1] ? '<div class="dlg-half"><span class="dlg-tag dlg-b">B</span><span class="dlg-nm">' + nm(pr[1]) + '</span><span class="dlg-st">' + prog(pr[1]) + '</span></div>' : '<div class="dlg-half small muted">ikkala rolni o\'zi o\'qiydi</div>') + '<span class="dlg-go">›</span></div>').join('') +
          (loose.length ? '<div class="small muted" style="padding:8px">Juftsiz (keyin qo\'shilgan): ' + loose.map((x) => esc(x.name)).join(', ') + ' — ikkala rolni o\'zi o\'qiydi</div>' : '') + '</div>';
        $$('[data-pk]', box).forEach((x) => (x.onclick = () => { pairSel = P[+x.dataset.pk]; drawDlg(); }));
        $('#dpShuf', box).onclick = async () => { if (!(await confirmBox('Qayta juftlash', 'O\'quvchilar tasodifiy yangi juftlarga bo\'linadi. Yozilgan qatorlar saqlanib qoladi.', 'Juftlash'))) return; try { d.pairs = await sbRpc('t_pron_pairs', { p_pin: TP.pin, p_task: d.code, p_pairs: null }); const nd = await sbRpc('t_pron_get', { p_pin: TP.pin, p_task: d.code }); Object.assign(d, nd); drawDlg(); } catch (e) { toast(e.message, 'bad'); } };
        $('#dpEdit', box).onclick = () => {
          const opt = (v) => '<option value="">— (yo\'q)</option>' + d.students.map((x) => '<option value="' + esc(x.sid) + '"' + (x.sid === v ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('');
          const rows = P.concat(loose.map((x) => [x.sid, null]));
          box.innerHTML = '<div class="small muted" style="margin-bottom:8px">Har qatorda A va B ni tanlang. B bo\'sh qolsa — o\'quvchi ikkala rolni o\'zi o\'qiydi.</div><div class="vlist" id="dpRows">' +
            rows.map((pr) => '<div class="row dp-row" style="gap:6px"><span class="dlg-tag dlg-a">A</span><select class="input" data-a>' + opt(pr[0]) + '</select><span class="dlg-tag dlg-b">B</span><select class="input" data-b>' + opt(pr[1]) + '</select></div>').join('') + '</div>' +
            '<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" id="dpAdd">＋ Juftlik</button><span style="flex:1"></span><button class="btn sm" id="dpNo">Bekor</button><button class="btn sm primary" id="dpOk">Saqlash</button></div>';
          $('#dpAdd', box).onclick = () => $('#dpRows', box).insertAdjacentHTML('beforeend', '<div class="row dp-row" style="gap:6px"><span class="dlg-tag dlg-a">A</span><select class="input" data-a>' + opt('') + '</select><span class="dlg-tag dlg-b">B</span><select class="input" data-b>' + opt('') + '</select></div>');
          $('#dpNo', box).onclick = () => drawDlg();
          $('#dpOk', box).onclick = async () => {
            const pr = $$('.dp-row', box).map((r) => [$('[data-a]', r).value, $('[data-b]', r).value || null]).filter((x) => x[0] || x[1]).map((x) => (x[0] ? x : [x[1], null]));
            const all = pr.flat().filter(Boolean); if (new Set(all).size !== all.length) return toast('Bir o\'quvchi ikki marta tanlangan', 'warn');
            try { d.pairs = await sbRpc('t_pron_pairs', { p_pin: TP.pin, p_task: d.code, p_pairs: pr }); const nd = await sbRpc('t_pron_get', { p_pin: TP.pin, p_task: d.code }); Object.assign(d, nd); toast('Saqlandi', 'ok'); drawDlg(); } catch (e) { toast(e.message, 'bad'); }
          };
        };
        return;
      }
      const pr = pairSel;
      box.innerHTML = '<button class="btn sm ghost" id="prvBk">‹ Juftlar</button> <span class="dlg-tag dlg-a">A</span> ' + nm(pr[0]) + (pr[1] ? ' <span class="dlg-tag dlg-b">B</span> ' + nm(pr[1]) : '') +
        '<div class="row" style="gap:8px;margin:8px 0"><button class="btn primary sm" id="dpAll">' + (dlgNow >= 0 ? '⏹ To\'xtatish' : '▶ Butun dialog') + '</button><button class="btn sm" id="dpWav">⬇ Bitta audio</button></div>' +
        '<div class="vlist">' + d.items.map((it, i) => { const f = subFor(pr, i), x = f && f.x;
          return '<div class="card-ui pr-item' + (x ? '' : ' off') + (dlgNow === i ? ' dlg-now' : '') + '"><div class="pr-n ' + (DLG_RC[it.r] || '') + '">' + esc(it.r || '') + '</div><div class="pr-w"><div class="han" data-noi18n>' + esc(it.h || '') + '</div><div class="p">' + esc(it.p || '') + '</div>' +
            (x ? '<div class="small muted">🎙 ' + esc(f.st.name) + (f.sub ? ' (sherigi o\'rniga)' : '') + '</div><div class="pr-stars" data-sid="' + x.id + '">' + [1, 2, 3, 4, 5].map((k) => '<button class="' + (x.score >= k ? 'on' : '') + '" data-sc="' + k + '">★</button>').join('') + '<input class="input" data-cm="' + x.id + '" placeholder="Izoh (ixtiyoriy)" value="' + esc(x.comment || '') + '"></div>' : '<div class="small muted">yozilmagan</div>') + '</div>' +
            '<div class="pr-act"><button class="btn sm" data-tts="' + i + '" title="Namuna">🔊</button>' + (x ? (x.arch ? '<button class="btn sm" disabled>🗄</button>' : '<button class="btn sm primary" data-pl="' + x.id + '">▶</button>') : '') + '</div></div>'; }).join('') + '</div>';
      $('#prvBk', box).onclick = () => { dlgStop(); dlgNow = -1; pairSel = null; drawDlg(); };
      $$('[data-tts]', box).forEach((b) => (b.onclick = () => speak(d.items[+b.dataset.tts].h, true)));
      $$('[data-pl]', box).forEach((b) => (b.onclick = () => play(+b.dataset.pl, b)));
      $('#dpAll', box).onclick = async (e) => {
        if (dlgNow >= 0) { dlgStop(); dlgNow = -1; drawDlg(); return; }
        e.currentTarget.disabled = true; let L; try { L = await pairSrcsT(pr); } catch (er) { toast(er.message, 'bad'); drawDlg(); return; }
        dlgPlay(L, (i) => { dlgNow = i; drawDlg(); });
      };
      $('#dpWav', box).onclick = async (e) => { const b = e.currentTarget; b.disabled = true; b.textContent = '⏳'; try { await dlgWav(await pairSrcsT(pr), 'dialog-' + d.code); } catch (er) { toast(er.message, 'bad'); } b.disabled = false; b.textContent = '⬇ Bitta audio'; };
      $$('.pr-stars', box).forEach((w) => {
        const id = +w.dataset.sid; const x = d.students.flatMap((y) => y.subs).find((y) => y.id === id);
        const save = async (score, comment) => { try { await sbRpc('t_pron_grade', { p_pin: TP.pin, p_id: id, p_score: score, p_comment: comment }); x.score = score; x.comment = comment; } catch (e) { toast(e.message, 'bad'); } };
        $$('[data-sc]', w).forEach((b) => (b.onclick = () => { const k = +b.dataset.sc; $$('[data-sc]', w).forEach((z) => z.classList.toggle('on', +z.dataset.sc <= k)); save(k, $('[data-cm]', w).value.trim()); }));
        $('[data-cm]', w).onchange = (e) => save(x.score || null, e.target.value.trim());
      });
    }
    draw();
    m.el.querySelector('[data-a="ok"]').onclick = () => { dlgStop(); if (au) au.pause(); m.close(); onClose && onClose(); };
  }

  /* ================= v1.18: YAKUN KARTASI (boshlaganimdan beri / shu oy / shu yil) ================= */
  const UZM = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  function wrapBannerHTML() {
    const d = new Date(), m = d.getMonth(), day = d.getDate(), last = new Date(d.getFullYear(), m + 1, 0).getDate();
    if (!ST.xp) return '';
    // Yil yakuni: 20-dekabr – 15-yanvar. Oy yakuni: oy tugagach, keyingi oyning 1–5 kunlari (o'tgan oy) yoki oxirgi 2 kun (shu oy)
    const yr = (m === 11 && day >= 20) || (m === 0 && day <= 15), prevMo = day <= 5, mo = day >= last - 1;
    if (!yr && !mo && !prevMo) return '';
    const pm = (m + 11) % 12, py = m === 0 ? d.getFullYear() - 1 : d.getFullYear();
    const per = yr ? 'year' : prevMo ? 'prev' : 'month';
    const key = 'wrapSeen_' + per + '_' + (yr ? (m === 0 ? d.getFullYear() - 1 : d.getFullYear()) : prevMo ? py + '-' + pm : d.getFullYear() + '-' + m);
    if (LS.get(key, 0)) return '';
    const cap = (x) => x[0].toUpperCase() + x.slice(1);
    return '<div class="install wrap-ban" data-wrap="' + per + '" data-k="' + key + '"><div class="ic">🎉</div><div><b>' + (yr ? (m === 0 ? d.getFullYear() - 1 : d.getFullYear()) + '-yil yakuni tayyor!' : prevMo ? cap(UZM[pm]) + ' oyi yakuni tayyor!' : cap(UZM[m]) + ' oyi yakuni tayyor!') + '</b><div class="small muted">Qancha so\'z, XP va kun — chiroyli kartada. Do\'stlarga ulashing!</div></div><button class="btn sm primary">Ko\'rish</button></div>';
  }
  function wrapRange(per) {
    const now = new Date(), to = dayKey(now);
    if (per === 'month') return { from: dayKey(new Date(now.getFullYear(), now.getMonth(), 1)), to, label: UZM[now.getMonth()][0].toUpperCase() + UZM[now.getMonth()].slice(1) + ' ' + now.getFullYear(), zh: now.getMonth() + 1 + '月', kind: 'oy' };
    if (per === 'prev') { const a = new Date(now.getFullYear(), now.getMonth() - 1, 1), b = new Date(now.getFullYear(), now.getMonth(), 0); return { from: dayKey(a), to: dayKey(b), label: UZM[a.getMonth()][0].toUpperCase() + UZM[a.getMonth()].slice(1) + ' ' + a.getFullYear(), zh: a.getMonth() + 1 + '月', kind: 'oy' }; }
    if (per === 'year') { const y = now.getMonth() === 0 && now.getDate() <= 15 ? now.getFullYear() - 1 : now.getFullYear(); return { from: y + '-01-01', to: y === now.getFullYear() ? to : y + '-12-31', label: y + '-yil', zh: y + '年', kind: 'yil' }; }
    const p = me(), keys = Object.keys(ST.days).filter((k) => (ST.days[k].pairs || ST.days[k].xp)).sort();
    let from = keys[0] || to; if (p && p.created > 1.6e12) { const c = dayKey(new Date(p.created)); if (c < from) from = c; }
    return { from, to, label: 'Boshlaganimdan beri', zh: '我的汉语之路', all: true, kind: 'yo\'l' };
  }
  function wrapStats(per) {
    const R = wrapRange(per), inR = (k) => k && k >= R.from && k <= R.to;
    const dk = Object.keys(ST.days).filter(inR).sort();
    let act = 0, xp = 0, secs = 0, games = 0, pairs = 0, best = 0, run = 0, prev = null;
    dk.forEach((k) => { const d = ST.days[k] || {}; xp += d.xp || 0; secs += d.secs || 0; games += d.games || 0; pairs += d.pairs || 0;
      if ((d.pairs || 0) > 0 || (d.xp || 0) > 0 || (d.games || 0) > 0) { act++; const t = new Date(k + 'T12:00:00').getTime(); run = prev && t - prev < 1.5 * 864e5 ? run + 1 : 1; prev = t; best = Math.max(best, run); } });
    const first = wrapRange('all').from;
    const words = R.all || R.from <= first ? learnedCount() : Object.values(ST.lrnAt || {}).filter((d) => d && inR(d)).length;
    let test = 0;
    if (R.all) Object.values(ST.ztBest || {}).forEach((a) => { test = Math.max(test, a || 0); });
    (ST.ztLog || []).forEach((z) => { if (inR(z.d)) test = Math.max(test, z.a || 0); });
    const badges = (ST.badges || []).filter((b) => R.all || inR(String(b.at || '').slice(0, 10))).length;
    const lessons = (ST.ztLog || []).filter((z) => R.all || inR(z.d)).reduce((m, z) => (m.add(z.k), m), new Set()).size || (R.all ? Object.keys(ST.ztBest || {}).length : 0);
    // Vaqt yozilmagan o'yinlar uchun taxmin: o'yin ≈ 1,5 daq, mashq qilingan so'z ≈ 5 soniya
    const est = Math.max(secs, games * 90 + pairs * 5);
    return { R, act, xp: R.all ? Math.max(ST.xp || 0, xp) : xp, mins: Math.round(est / 60), games: R.all ? Math.max(ST.games || 0, games) : games, pairs, words, best: R.all ? Math.max(ST.bestStreak || 0, best) : best, test: Math.round(test), badges, lessons,
      lvMin: 0, lvMax: 0, write: 0, listenMin: 0, rank: 0, of: 0, srv: false };
  }
  /* Serverdagi natijalar (barcha qurilmalar) bilan birlashtirish — kattasi olinadi */
  const WRAP_SRV = {};
  async function wrapServer(W) {
    const p = me(); if (!p || !p.group || navigator.onLine === false) return W;
    const k = W.R.from + '_' + W.R.to; let d = WRAP_SRV[k];
    if (!d) { try { d = await sbRpc('my_wrap', { p_sid: sidOf(p), p_from: W.R.all ? null : W.R.from, p_to: W.R.all ? null : W.R.to }); WRAP_SRV[k] = d; } catch (e) { return W; } }
    if (!d) return W;
    W.srv = true;
    W.act = Math.max(W.act, d.days || 0); W.best = Math.max(W.best, d.best || 0); W.games = Math.max(W.games, d.games || 0);
    W.xp = Math.max(W.xp, d.xp || 0); W.pairs = Math.max(W.pairs, d.pairs || 0);
    W.mins = Math.max(W.mins, Math.round((d.secs || 0) / 60));
    W.write = d.write || 0; W.listenMin = Math.round((d.listen_secs || 0) / 60); W.rank = d.rank || 0; W.of = d.of || 0;
    W.hard = Array.isArray(d.hard) ? d.hard : []; W.lvMin = d.lv_first || 0; W.lvMax = d.lv_last || 0; W.lvTop = d.lv_max || 0; W.acc = d.acc || 0; W.hw = d.hw || 0; W.fav = d.fav || ''; W.wday = d.wday || 0; W.hour = d.hour;
    return W;
  }
  const fmtN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const fmtDay = (k) => { const d = new Date(k + 'T12:00:00'); return d.getDate() + '-' + UZM[d.getMonth()] + ' ' + d.getFullYear(); };
  const fmtMin = (m) => (m >= 60 ? (Math.round(m / 6) / 10 + ' soat').replace('.', ',') : m + ' daq');
  /* Kartadagi 6 ta plitka: eng "zo'r" ko'rsatkichlar tanlanadi */
  function wrapTiles(W) {
    const t = [];
    t.push(W.words ? ['📚', fmtN(W.words), W.R.all ? 'so\'z o\'rgandim' : 'yangi so\'z o\'rgandim'] : ['🧠', fmtN(W.pairs), 'marta so\'z mashq qildim']);
    t.push(['⏱', fmtMin(W.mins), 'xitoy tiliga vaqt']);
    if (W.lvMin && W.lvMax > W.lvMin) t.push(['🏆', 'HSK ' + W.lvMin + ' → ' + W.lvMax, 'darajam o\'sdi']);
    else if (W.rank && W.of > 2 && W.rank <= 3) t.push(['🥇', W.rank + '-o\'rin', 'guruhimda (' + W.of + ' kishi)']);
    else if (W.test) t.push(['🏆', W.test + '%', 'eng yaxshi dars testim']);
    else t.push(['⭐', fmtN(W.xp), 'XP to\'pladim']);
    t.push(W.write >= 10 ? ['✍️', fmtN(W.write), 'ieroglif yozdim'] : ['📅', W.act, 'kun mashq qildim']);
    t.push(W.listenMin >= 5 ? ['🎧', fmtMin(W.listenMin), 'tinglash va talaffuz'] : ['🎮', fmtN(W.games), 'o\'yin o\'ynadim']);
    t.push(['🔥', W.best, 'kunlik seriya (rekord)']);
    return t;
  }
  async function drawWrap(cv, W, showName) {
    const p = me(), X = cv.getContext('2d'), w = 1080, h = 1350; cv.width = w; cv.height = h;
    const g = X.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#C62828'); g.addColorStop(.55, '#8E0E0E'); g.addColorStop(1, '#4A0606'); X.fillStyle = g; X.fillRect(0, 0, w, h);
    X.globalAlpha = .08; X.strokeStyle = '#FFD54F'; X.lineWidth = 3; for (let i = 0; i < 7; i++) { X.beginPath(); X.arc(w + 40, -40, 160 + i * 90, 0, 7); X.stroke(); X.beginPath(); X.arc(-60, h + 60, 140 + i * 80, 0, 7); X.stroke(); } X.globalAlpha = 1;
    X.fillStyle = '#FFD54F'; X.font = '900 58px "Noto Serif SC","Songti SC",serif'; X.textAlign = 'left'; X.fillText(W.R.zh, 70, 120);
    X.fillStyle = '#fff'; X.font = '800 64px system-ui,-apple-system,"Segoe UI",sans-serif'; X.fillText(W.R.label, 70, 205);
    X.font = '900 58px "Noto Serif SC","Songti SC",serif'; const zw = X.measureText(W.R.zh).width;
    X.fillStyle = '#FFE08A'; X.font = '700 28px system-ui,sans-serif'; X.fillText(W.R.kind === 'yil' ? '🐶 Xiaogou bilan bir yilim' : W.R.kind === 'oy' ? '🐶 Xiaogou bilan bir oyim' : '🐶 Xiaogou bilan yo\'lim', 70 + zw + 22, 112);
    X.fillStyle = 'rgba(255,255,255,.75)'; X.font = '500 32px system-ui,sans-serif'; X.fillText(W.R.all ? fmtDay(W.R.from) + ' dan bugungacha' : 'HSK Xotira · xitoy tili', 70, 255);
    // Doggy (kanal maskoti — o'quvchining o'z kiyimlari bilan)
    const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const svgUrl = (sv) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
    // @xiaogou_hsk kanali logosi (Doggy)
    X.fillStyle = '#fff'; X.beginPath(); X.arc(920, 160, 122, 0, 7); X.fill();
    const dg = (await img('icons/kanal-logo.webp')) || (await img(svgUrl(doggy('cheer', 240)))); if (dg) X.drawImage(dg, 802, 42, 236, 236);
    // avatar + ism
    if (showName && p) { X.fillStyle = '#fff'; X.textAlign = 'left'; X.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; X.fillText(p.avatar || '🐼', 70, 334);
      X.font = '700 40px system-ui,sans-serif'; X.fillText(String(p.name).slice(0, 24), 128, 330); }
    // plitkalar
    const T = wrapTiles(W), top = showName ? 372 : 322, tw = 455, th = 215, gx = 30, gy = 22;
    T.forEach((tl, i) => {
      const x = 70 + (i % 2) * (tw + gx), y = top + Math.floor(i / 2) * (th + gy);
      X.fillStyle = '#FFFDF7'; X.beginPath(); X.roundRect ? X.roundRect(x, y, tw, th, 30) : X.rect(x, y, tw, th); X.fill();
      X.textAlign = 'left'; X.fillStyle = '#000'; X.font = '50px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; X.fillText(tl[0], x + 30, y + 70);
      X.fillStyle = '#B71C1C'; let fs = 92; X.font = '900 ' + fs + 'px system-ui,-apple-system,sans-serif'; while (X.measureText(String(tl[1])).width > tw - 60 && fs > 40) { fs -= 6; X.font = '900 ' + fs + 'px system-ui,sans-serif'; } X.fillText(String(tl[1]), x + 30, y + 158);
      X.fillStyle = '#5b5f66'; X.font = '600 30px system-ui,sans-serif'; X.fillText(tl[2], x + 30, y + 196);
    });
    // pastki qism: QR + institut
    const by = h - 215;
    X.fillStyle = 'rgba(255,255,255,.12)'; X.beginPath(); X.roundRect ? X.roundRect(70, by, w - 140, 165, 26) : X.rect(70, by, w - 140, 165); X.fill();
    try {
      await loadScript('js/vendor/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(new URL('./', location.href).href); q.make();
      const n = q.getModuleCount(), sz = 135, c = sz / (n + 2), qx = 95, qy = by + 15; X.fillStyle = '#fff'; X.fillRect(qx, qy, sz, sz); X.fillStyle = '#111';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) X.fillRect(qx + (k + 1) * c, qy + (r + 1) * c, Math.ceil(c), Math.ceil(c));
    } catch (e) {}
    X.textAlign = 'center'; X.fillStyle = '#fff'; X.font = '700 34px system-ui,sans-serif'; X.fillText('❤️ Xiaogou men bilan faxrlanadi!', w / 2, by - 26);
    X.textAlign = 'left'; X.fillStyle = '#FFD54F'; X.font = '800 40px system-ui,sans-serif'; X.fillText('加油！ Sen ham qo\'shil!', 255, by + 64);
    X.fillStyle = '#fff'; X.font = '600 26px system-ui,sans-serif'; X.fillText('HSK Xotira — so\'zlarni o\'yin bilan o\'rgan', 255, by + 104);
    X.fillStyle = 'rgba(255,255,255,.8)'; X.font = '500 23px system-ui,sans-serif'; X.fillText('Samarqand Konfutsiy instituti · @xiaogou_hsk', 255, by + 140);
    // Konfutsiy instituti logosi
    X.fillStyle = '#fff'; X.beginPath(); X.arc(w - 150, by + 82, 64, 0, 7); X.fill();
    const ci = await img('icons/ci-logo.svg'); if (ci) X.drawImage(ci, w - 204, by + 28, 108, 108);
  }
  /* ▶ Hikoya: Spotify Wrapped uslubida — bir nechta katta slayd, bosib o'tiladi */
  const WDAY = ['', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba', 'yakshanba'];
  const KINDN = { memory: 'Xotira kartalari', due: 'Takrorlash', write: 'Ieroglif yozish', tone: 'Ohanglar', juft: 'O\'xshash tovushlar', jadval: 'Pinyin jadvali', speed: 'Tezlik', build: 'Gap tuzish', ztest: 'Dars testi', order: 'So\'z tartibi', speak: 'Talaffuz', fill: 'Bo\'sh joy', dict: 'Diktant', ch: 'Ieroglif', chain: 'Zanjir', family: 'So\'z oilasi', chengyu: 'Chengyu', pinyin: 'Pinyin kursi' };
  function wrapStory(W) {
    const name = (me() && me().name) || '';
    const S0 = [
      ['🐶', W.R.kind === 'yil' ? 'Sening Xiaogou bilan bir yiling' : W.R.kind === 'oy' ? 'Sening Xiaogou bilan bir oying' : 'Sening Xiaogou bilan yo\'ling', W.R.label + (name ? ' · ' + name : ''), 'cheer'],
      W.words ? ['📚', fmtN(W.words) + ' ta so\'z', 'o\'rganding. Har biri — yangi eshik!', 'happy'] : ['🧠', fmtN(W.pairs) + ' marta', 'so\'zlarni mashq qilding', 'happy'],
      ['⏱', fmtMin(W.mins), 'xitoy tiliga vaqt ajratding' + (W.listenMin >= 5 ? ' — shundan 🎧 ' + fmtMin(W.listenMin) + ' tinglash' : ''), 'wow'],
      W.write >= 10 ? ['✍️', fmtN(W.write) + ' ta ieroglif', 'o\'z qo\'ling bilan yozding', 'happy'] : null,
      ['🔥', W.best + ' kun', 'ketma-ket mashq — rekording! Jami ' + W.act + ' kun', 'cheer'],
      W.lvMin && W.lvMax > W.lvMin ? ['🏆', 'HSK ' + W.lvMin + ' → HSK ' + W.lvMax, 'darajang o\'sdi!', 'cheer'] : null,
      W.rank && W.of > 2 ? ['🥇', W.rank + '-o\'rin', 'guruhingdagi ' + W.of + ' kishi ichida (XP bo\'yicha)', W.rank <= 3 ? 'cheer' : 'happy'] : null,
      W.hard && W.hard[0] ? ['😤', W.hard[0].hz, 'sening eng qaysar so\'zing edi' + (W.hard[0].py ? ' (' + W.hard[0].py + (W.hard[0].uz ? ' — ' + W.hard[0].uz : '') + ')' : '') + ' — ' + W.hard[0].n + ' marta adashding. ' + (W.hard[0].ok ? 'Endi bilasan! 💪' : 'Keyingi safar albatta yengasan! 💪'), 'wow', 'hz'] : null,
      W.fav && KINDN[W.fav] ? ['🎮', KINDN[W.fav], 'eng sevimli mashqing' + (W.wday ? ' · eng faol kuning — ' + WDAY[W.wday] : '') + (W.hour != null ? ', soat ' + W.hour + ':00 atrofida' : ''), 'wave'] : null,
      ['❤️', 'Xiaogou sen bilan faxrlanadi!', '加油！ Davom etamiz 🐾', 'cheer'],
      W.R.kind === 'yil' || W.R.kind === 'oy' ? ['🎯', nyYear() + '-yil maqsading?', 'Tanlang — profilingizda ko\'rinadi, Xiaogou eslatib turadi', 'wave', 'goal'] : null
    ].filter(Boolean);
    let i = 0;
    const m = modal('<div class="wstory" id="wsBox"></div>', { sticky: false });
    const box = m.el.querySelector('#wsBox'); m.el.classList.add('wstory-modal');
    const draw = () => {
      const s = S0[i];
      box.innerHTML = '<div class="ws-bars">' + S0.map((_, k) => '<i class="' + (k < i ? 'done' : k === i ? 'on' : '') + '"></i>').join('') + '</div>' +
        '<div class="ws-dog">' + doggy(s[3], 150, (dogState().wear || [])) + '</div><div class="ws-ic">' + s[0] + '</div><div class="ws-big' + (s[4] === 'hz' ? ' han ws-hz' : '') + '">' + esc(s[1]) + '</div><div class="ws-sub">' + esc(s[2]) + '</div>' +
        (s[4] === 'goal' ? '<div class="ws-goals">' + nyOptions(W).map((g) => '<button class="btn sm' + (ST.ny && ST.ny.y === nyYear() && ST.ny.t === g ? ' primary' : '') + '" data-goal="' + esc(g) + '">' + esc(g) + '</button>').join('') + '</div>' : '') +
        '<div class="ws-nav"><button class="btn sm" data-ws="prev"' + (i ? '' : ' disabled') + '>‹</button><span class="small">' + (i + 1) + ' / ' + S0.length + '</span>' + (i < S0.length - 1 ? '<button class="btn sm primary" data-ws="next">Keyingi ›</button>' : '<button class="btn sm primary" data-ws="end">📤 Kartaga</button>') + '</div>';
      if (i === S0.length - 1) burst(m.el, ['❤️', '🐾', '🎉']);
    };
    box.onclick = (e) => {
      const gb = e.target.closest('[data-goal]');
      if (gb) { ST.ny = { y: nyYear(), t: gb.dataset.goal, at: dayKey() }; saveST(); scheduleBackup(); toast('🎯 Maqsad saqlandi: ' + gb.dataset.goal, 'ok'); burst(m.el, ['🎯', '⭐']); return draw(); }
      const b = e.target.closest('[data-ws]');
      if (b) { if (b.dataset.ws === 'end') return m.close(); i = Math.max(0, Math.min(S0.length - 1, i + (b.dataset.ws === 'next' ? 1 : -1))); return draw(); }
      if (i < S0.length - 1) { i++; draw(); }
    };
    draw();
  }
  /* 🎯 Keyingi yil maqsadi */
  function nyYear() { const d = new Date(); return d.getMonth() === 0 && d.getDate() <= 15 ? d.getFullYear() : d.getFullYear() + 1; }
  function nyOptions(W) {
    const lv = Math.max(1, W.lvTop || W.lvMax || (me() && me().target) || 1);
    return ['HSK ' + Math.min(6, lv + 1), 'HSK ' + Math.min(6, lv + 2), 'Har kuni 15 daqiqa', (Math.ceil(((W.words || 0) + 300) / 100) * 100) + ' ta so\'z', '100 kunlik seriya'].filter((x, i, a) => a.indexOf(x) === i);
  }
  function nyGoalHTML() {
    const g = ST.ny; if (!g || !g.t) return '';
    return '<div class="install ny-goal" style="margin-top:12px"><div class="ic">🎯</div><div><b>' + esc(g.y) + '-yil maqsadim: ' + esc(g.t) + '</b><div class="small muted">Xiaogou sen bilan! 加油！</div></div></div>';
  }
  /* 📨 Yil yakuni kartasi rasmini serverga yuklash (31-dekabr kuni bot shu rasmni yuboradi) */
  async function wrapUpload(force) {
    const p = me(), d = new Date();
    if (!p || !p.group || navigator.onLine === false || d.getMonth() !== 11 || d.getDate() < 15) return;
    const k = 'wrapUp_' + d.getFullYear() + '_' + dayKey(); if (!force && LS.get(k, 0)) return;
    try {
      const W = await wrapServer(wrapStats('year')); const cv = document.createElement('canvas'); await drawWrap(cv, W, true);
      const c2 = document.createElement('canvas'); c2.width = 864; c2.height = 1080; c2.getContext('2d').drawImage(cv, 0, 0, 864, 1080);
      await sbRpc('wrap_card_save', { p_sid: sidOf(p), p_period: String(d.getFullYear()), p_img: c2.toDataURL('image/jpeg', .82).split(',')[1] });
      LS.set(k, 1);
    } catch (e) {}
  }
  let WRAP = { per: 'all', name: true };
  function vWrap(v, arg) {
    const p = me(); if (!p) { go('home'); return; }
    if (arg && /^(all|month|prev|year)$/.test(arg)) WRAP.per = arg;
    if (arg === 'prev') WRAP.per = 'prev';
    const W = wrapStats(WRAP.per);
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="wBack">' + IC.back + '</button><div class="title"><b>🎉 Yakun kartam</b><span>ulashish uchun rasm</span></div><span></span></div>' +
      '<div class="seg wrap-seg">' + [['all', 'Boshlagandan beri'], ['month', 'Shu oy'], ['prev', 'O\'tgan oy'], ['year', 'Shu yil']].map(([k, t]) => '<button class="' + (WRAP.per === k ? 'on' : '') + '" data-per="' + k + '">' + t + '</button>').join('') + '</div>' +
      '<div class="wrap-prev"><canvas id="wCv"></canvas></div>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;justify-content:center;margin:10px 0"><input type="checkbox" id="wName"' + (WRAP.name ? ' checked' : '') + '> Kartada ismim ko\'rinsin</label>' +
      '<div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap"><button class="btn lg" id="wStory">▶ Hikoya</button><button class="btn primary lg" id="wShare">📤 Ulashish</button><button class="btn lg" id="wDl">⬇ Yuklab olish</button></div>' +
      '<p class="small muted center" style="margin-top:12px">' + (WRAP.per === 'all' ? 'Boshlagan kuningiz: ' + fmtDay(W.R.from) + '. ' : '') +
      (!W.R.all && !W.words ? 'Yangi so\'zlar soni shu oydan boshlab hisoblanadi — hozircha so\'z mashqlari ko\'rsatilgan. ' : '') + 'Rasm Instagram/Telegram storis o\'lchamida (1080×1350).</p>';
    const cv = $('#wCv', v);
    drawWrap(cv, W, WRAP.name);
    const per0 = WRAP.per;
    wrapServer(W).then((W2) => { if (W2.srv && WRAP.per === per0 && $('#wCv') === cv) drawWrap(cv, W2, WRAP.name); });
    if (WRAP.per === 'year') setTimeout(() => wrapUpload(false), 1500);
    $('#wStory', v).onclick = () => wrapStory(W, () => {});
    $('#wBack', v).onclick = () => history.length > 1 ? history.back() : go('profile');
    $$('[data-per]', v).forEach((b) => (b.onclick = () => { WRAP.per = b.dataset.per; vWrap(v); }));
    $('#wName', v).onchange = (e) => { WRAP.name = e.target.checked; drawWrap(cv, W, WRAP.name); };
    const blob = () => new Promise((res) => cv.toBlob(res, 'image/png'));
    const fname = () => 'hsk-xotira-' + (WRAP.per === 'all' ? 'yolim' : WRAP.per === 'year' ? 'yil' : 'oy') + '-' + dayKey() + '.png';
    $('#wDl', v).onclick = async () => { const b = await blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    $('#wShare', v).onclick = async () => {
      const b = await blob(), f = new File([b], fname(), { type: 'image/png' });
      const txt = 'Men HSK Xotira\'da ' + (W.words ? W.words + ' ta so\'z o\'rgandim' : W.xp + ' XP to\'pladim') + ' 🎉 加油！ ' + new URL('./', location.href).href + ' #HSKXotira #xitoytili';
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      $('#wDl', v).click(); toast('Rasm yuklandi — Telegram yoki Instagram\'ga joylang 📲', 'ok');
    };
  }

  /* ================= v1.21: dars bahosi, guruhlar bellashuvi, zaif so'zlar, HSK bashorati ================= */

  /* ---- 📝 Anonim dars bahosi (o'quvchi) ---- */
  function pollCardHTML() { return '<div class="install poll-card" id="pollCard" style="display:none"></div>'; }
  function loadPollCard(v) {
    const p = me(), el = $('#pollCard', v); if (!el || !p || !p.group || navigator.onLine === false) return;
    sbRpc('my_poll', { p_sid: sidOf(p) }).then((P0) => {
      if (!P0 || !$('#pollCard')) return;
      const f = { mood: 0, clear: 0 };
      const draw = () => {
        el.style.display = '';
        el.innerHTML = '<div style="flex:1"><b>📝 Bugungi dars qanday o\'tdi?</b><div class="small muted">Anonim — ustoz kim nima deganini ko\'rmaydi, faqat umumiy natijani ko\'radi.</div>' +
          '<div class="poll-row">' + [[3, '😀', 'Zo\'r'], [2, '🙂', 'Yaxshi'], [1, '😕', 'Qiyin']].map(([k, e, t]) => '<button class="poll-b' + (f.mood === k ? ' on' : '') + '" data-pm="' + k + '"><span>' + e + '</span>' + t + '</button>').join('') + '</div>' +
          (f.mood ? '<div class="small" style="margin-top:10px"><b>Mavzu tushunarli bo\'ldimi?</b></div><div class="poll-row sm">' + [[3, 'Ha, to\'liq'], [2, 'Qisman'], [1, 'Yo\'q']].map(([k, t]) => '<button class="poll-b' + (f.clear === k ? ' on' : '') + '" data-pc="' + k + '">' + t + '</button>').join('') + '</div>' +
            '<textarea class="input" id="pollN" rows="2" maxlength="300" placeholder="Ustozga istak yoki savol (ixtiyoriy, anonim)" style="margin-top:10px;width:100%"></textarea>' +
            '<div class="row" style="margin-top:8px;justify-content:flex-end"><button class="btn primary sm" id="pollGo">Yuborish</button></div>' : '') + '</div>';
        const keep = $('#pollN', el); 
        $$('[data-pm]', el).forEach((b) => (b.onclick = () => { f.mood = +b.dataset.pm; const n = keep ? keep.value : ''; draw(); const t = $('#pollN', el); if (t) t.value = n; }));
        $$('[data-pc]', el).forEach((b) => (b.onclick = () => { f.clear = +b.dataset.pc; const n = $('#pollN', el).value; draw(); $('#pollN', el).value = n; }));
        const go1 = $('#pollGo', el); if (go1) go1.onclick = async () => {
          go1.disabled = true;
          try {
            await sbRpc('poll_vote', { p_sid: sidOf(p), p_poll: P0.id, p_mood: f.mood, p_clear: f.clear || null, p_note: $('#pollN', el).value });
            addActivity({ xp: 10 }); saveST();
            el.innerHTML = '<div class="ic">💛</div><div><b>Rahmat! Fikringiz ustozga yetkazildi</b><div class="small muted">Ismingiz ko\'rsatilmaydi · +10 XP</div></div>';
            setTimeout(() => { const c = $('#pollCard'); if (c) c.style.display = 'none'; }, 4000);
          } catch (e) { go1.disabled = false; toast(e.raw === 'poll_closed' ? 'So\'rov yopilgan' : e.message, 'bad'); }
        };
      };
      draw();
    }).catch(() => {});
  }

  /* ---- 📝 Dars bahosi (o'qituvchi) ---- */
  const WD7 = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  function guessSched(name) {
    const s = String(name || '').toLowerCase(), days = [];
    [['dush', 1], ['sesh', 2], ['chor', 3], ['pay', 4], ['jum', 5], ['shanba', 6], ['yaksh', 7], ['周一', 1], ['周二', 2], ['周三', 3], ['周四', 4], ['周五', 5], ['周六', 6], ['周日', 7]].forEach(([k, d]) => { if (s.indexOf(k) >= 0 && days.indexOf(d) < 0) days.push(d); });
    if (/shanba/.test(s) && days.indexOf(6) >= 0) { const only = s.replace(/(dush|sesh|chor|pay|yaksh)shanba/g, ''); if (only.indexOf('shanba') < 0) days.splice(days.indexOf(6), 1); }
    const m = s.match(/周([一二三四五六日]{2,6})/), m2 = s.match(/周\s*([1-7](?:\s*[\/,]\s*[1-7])+)/);
    if (m) { days.length = 0; Array.from(m[1]).forEach((c) => days.push('一二三四五六日'.indexOf(c) + 1)); } else if (m2) { days.length = 0; m2[1].split(/[\/,]/).forEach((x) => days.push(+x)); }
    const tm = s.match(/(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})/), t1 = s.match(/(\d{1,2})[:.](\d{2})/);
    let end = tm ? tm[2].replace('.', ':') : '';
    if (!end && t1) { const d = new Date(2000, 0, 1, +t1[1], +t1[2] + 90); end = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
    if (end.length === 4) end = '0' + end;
    return { days: days.sort(), end };
  }
  const pct = (a, n) => (n ? Math.round((a / n) * 100) : 0);
  function pollBars(arr, labels, cls) { const n = arr.reduce((a, b) => a + b, 0); return '<div class="pbar">' + arr.map((x, i) => x ? '<i class="' + cls[i] + '" style="width:' + pct(x, n) + '%" title="' + labels[i] + ': ' + x + '">' + (pct(x, n) >= 12 ? labels[i] + ' ' + pct(x, n) + '%' : '') + '</i>' : '').join('') + '</div>'; }
  async function drawTPoll(el, g, code) {
    if (!el) return;
    let d; try { d = await sbRpc('t_poll_stats', { p_pin: TP.pin, p_code: code }); } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    const ru = d.rule || {}, gs = guessSched(g.name), days = ru.days || gs.days, end = ru.end || gs.end || '';
    const MOOD = ['😀', '🙂', '😕'], CLR = ['Ha', 'Qisman', 'Yo\'q'], MC = ['g', 'y', 'r'];
    el.innerHTML =
      '<p class="small muted" style="margin:0 0 10px">Dars tugagach o\'quvchilar HSK Xotira\'da (va Telegram botda) 1 bosishda baholaydi: 😀 / 🙂 / 😕 va «tushunarli bo\'ldimi?». Ismlar saqlanmaydi; natija kamida 3 ta ovoz bo\'lganda ko\'rinadi.</p>' +
      (d.open ? '<div class="install" style="margin:0 0 10px"><div class="ic">🟢</div><div><b>So\'rov ochiq: ' + d.open.n + '/' + d.n_students + ' ovoz</b><div class="small muted">' + 'yopilishiga ' + fmtLeft(d.open.closes) + ' qoldi</div></div></div>' : '') +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary sm" id="poNow"' + (d.open ? ' disabled' : '') + '>📝 Hozir so\'rash</button></div>' +
      '<div class="poll-auto"><label class="switch"><div><div class="t">Har darsdan keyin avtomatik so\'rash</div><div class="small muted">Tanlangan kunlarda dars tugash vaqtida o\'zi ochiladi</div></div><span class="toggle"><input type="checkbox" id="poOn"' + (ru.on ? ' checked' : '') + '><span></span></span></label>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px" id="poDays">' + WD7.map((w, i) => '<button class="chip' + (days.indexOf(i + 1) >= 0 ? ' active' : '') + '" data-d="' + (i + 1) + '">' + w + '</button>').join('') +
      '<label class="small" style="margin-left:6px">tugash: <input class="input mini" type="time" id="poEnd" value="' + esc(end) + '" style="width:110px"></label><button class="btn sm" id="poSave">Saqlash</button></div></div>' +
      (d.weeks.length ? '<h4 style="margin:14px 0 6px">Haftalar bo\'yicha</h4>' + d.weeks.map((w) => '<div class="pw"><span class="small"><b>' + w.d0.slice(8, 10) + '.' + w.d0.slice(5, 7) + '</b> haftasi · ' + w.n + ' ovoz</span>' + (w.mood ? pollBars(w.mood, MOOD, MC) + (w.clear && w.clear.some(Boolean) ? '<div class="small muted">Tushunarli: ' + pollBars(w.clear, CLR, MC) + '</div>' : '') : '<div class="small muted">kamida 3 ta ovoz kerak</div>') + '</div>').join('') : '<p class="small muted" style="margin-top:12px">Hali baholar yo\'q.</p>') +
      (d.polls.length ? '<details style="margin-top:10px"><summary class="small">Har bir dars (' + d.polls.length + ')</summary>' + d.polls.map((p) => '<div class="pw"><span class="small">' + new Date(p.at).toLocaleDateString('uz', { day: '2-digit', month: '2-digit' }) + (p.auto ? ' 🤖' : '') + ' · ' + p.n + ' ovoz</span>' + (p.mood ? pollBars(p.mood, MOOD, MC) : '<div class="small muted">' + (p.n ? 'kamida 3 ta ovoz kerak' : '—') + '</div>') + '</div>').join('') + '</details>' : '') +
      (d.notes.length ? '<h4 style="margin:14px 0 6px">💬 O\'quvchilar istaklari (30 kun, anonim)</h4><div class="poll-notes">' + d.notes.map((n) => '<div>«' + esc(n) + '»</div>').join('') + '</div>' : '');
    $('#poNow', el).onclick = async () => { try { const r = await sbRpc('t_poll_open', { p_pin: TP.pin, p_code: code }); toast('📝 So\'rov ochildi' + (r.tg ? ' · ' + r.tg + ' ta o\'quvchiga Telegram xabar ketdi' : ' · o\'quvchilar ilovani ochganda ko\'radi'), 'ok'); drawTPoll(el, g, code); } catch (e) { toast(e.message, 'bad'); } };
    $$('#poDays .chip', el).forEach((b) => (b.onclick = () => b.classList.toggle('active')));
    $('#poSave', el).onclick = async () => {
      const ds = $$('#poDays .chip.active', el).map((b) => +b.dataset.d), en = $('#poEnd', el).value, on = $('#poOn', el).checked;
      if (on && (!ds.length || !en)) return toast('Kunlar va tugash vaqtini tanlang', 'warn');
      try { const r = (await sbRpc('t_rules_get', { p_pin: TP.pin, p_code: code })) || {}; r.poll = { on, days: ds, end: en }; await sbRpc('t_rules_set', { p_pin: TP.pin, p_code: code, p_rules: r }); toast(on ? '🤖 Har darsdan keyin (' + ds.map((x) => WD7[x - 1]).join(', ') + ' ' + en + ') avtomatik so\'raladi' : 'Avtomatik so\'rov o\'chirildi', 'ok'); } catch (e) { toast(e.message, 'bad'); }
    };
    $('#poOn', el).onchange = () => $('#poSave', el).click();
  }

  /* ---- ⚔️ Guruhlar bellashuvi ---- */
  function battleCardHTML() { return '<div class="install battle-card" id="btCard" style="display:none;cursor:pointer"></div>'; }
  function fmtLeft(t) { const ms = new Date(t).getTime() - Date.now(); if (ms <= 0) return 'yakunlandi'; const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000); return d ? d + ' kun ' + h + ' soat' : h + ' soat'; }
  function battleTable(B, mine) {
    return '<div class="rank card-ui battle-rank">' + B.rows.map((r, i) => '<div class="rk' + (r.code === mine ? ' me' : '') + '"><span>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><b data-noi18n>' + esc(r.name) + '</b><em>' + r.avg + ' XP · ' + r.active + '/' + r.n + ' faol</em></div>').join('') + '</div>';
  }
  function loadBattle(v) {
    const p = me(), el = $('#btCard', v); if (!el || !p || !p.group || navigator.onLine === false) return;
    sbRpc('group_battle', { p_sid: sidOf(p) }).then((B) => {
      if (!B || !B.rows || B.rows.length < 2 || !$('#btCard')) return;
      const i = B.rows.findIndex((r) => r.code === B.mine), my = B.rows[i];
      el.style.display = '';
      const lead = B.rows[0];
      el.innerHTML = '<div class="ic">⚔️</div><div style="flex:1"><b>Guruhlar bellashuvi: ' + (my ? (i + 1) + '-o\'rin / ' + B.rows.length : 'qatnashmayapti') + '</b><div class="small muted">' +
        (my ? 'Guruhingiz o\'rtachasi <b>' + my.avg + ' XP</b>' + (i > 0 ? ' · 1-o\'ringa <b>' + Math.max(1, Math.ceil((lead.avg - my.avg) * my.n)) + ' XP</b> yetmayapti' : ' · 🥇 oldindasiz!') : '') +
        ' · g\'olib guruhning hammasiga 🦴' + B.bones + ' · ' + fmtLeft(B.ends) + ' qoldi</div></div><button class="btn sm">Jadval</button>';
      el.onclick = () => {
        const m = modal('<h2>⚔️ Guruhlar bellashuvi</h2><p class="small muted">Har hafta (dushanba–yakshanba) guruhdagi <b>barcha</b> o\'quvchilarning XP\'si qo\'shilib, o\'quvchilar soniga bo\'linadi. Shuning uchun har bir guruhdosh muhim — mashq qilmaganlarni ham chaqiring! Yakshanba 20:00 da g\'olib guruhning hammasi 🦴' + B.bones + ' va «🏆 G\'olib guruh» nishonini oladi.</p>' + battleTable(B, B.mine) +
          (B.last && B.last.name ? '<p class="small muted" style="margin-top:10px">O\'tgan hafta g\'olibi: <b data-noi18n>' + esc(B.last.name) + '</b> (' + B.last.avg + ' XP)</p>' : '') + '<div class="actions"><button class="btn primary" data-a="ok">Yopish</button></div>');
        m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
      };
    }).catch(() => {});
  }
  async function drawTBattle(el, code) {
    if (!el) return;
    let B; try { B = await sbRpc('t_battle', { p_pin: TP.pin }); } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    const cfg = B.cfg || { on: true, bones: 30 };
    el.innerHTML = '<p class="small muted" style="margin:0 0 8px">Shu hafta · o\'rtacha XP = guruhning jami XP / o\'quvchilar soni (kamida 3 o\'quvchili guruhlar). ' + (cfg.on ? 'Yakshanba 20:00 da g\'olib guruhning hammasiga 🦴' + cfg.bones + ' avtomatik yuboriladi.' : '⏸ Hozir o\'chirilgan.') + '</p>' +
      (B.rows.length ? battleTable(B, code) : '<p class="small muted">Hali guruhlar yo\'q</p>') +
      (B.hist.length ? '<p class="small muted" style="margin-top:8px">G\'oliblar: ' + B.hist.map((h) => h.week.slice(5) + '-hafta — <b>' + esc(h.name || '—') + '</b>').join(' · ') + '</p>' : '') +
      (B.admin ? '<div class="row" style="gap:8px;margin-top:10px;align-items:center"><label class="switch" style="flex:1"><div><div class="t">Bellashuv yoqilgan (admin)</div></div><span class="toggle"><input type="checkbox" id="btOn"' + (cfg.on ? ' checked' : '') + '><span></span></span></label><label class="small">🦴 <input class="input mini" type="number" id="btB" min="1" max="300" value="' + (cfg.bones || 30) + '"></label><button class="btn sm" id="btS">Saqlash</button></div>' : '');
    const bs = $('#btS', el); if (bs) bs.onclick = async () => { try { await sbRpc('t_battle_set', { p_pin: TP.pin, p_on: $('#btOn', el).checked, p_bones: +$('#btB', el).value }); toast('Saqlandi', 'ok'); drawTBattle(el, code); } catch (e) { toast(e.message, 'bad'); } };
  }

  /* ---- 📝 Zaif so'zlardan uyga vazifa ---- */
  function weakHwForm(g, code, missed) {
    const f = { n: Math.min(10, missed.length), tasks: ['memory', 'tone', 'write'], off: {} };
    const d3 = new Date(); d3.setDate(d3.getDate() + 3);
    const m = modal('<h2>📝 Zaif so\'zlardan vazifa</h2><p class="small muted">Guruh so\'nggi 30 kunda eng ko\'p xato qilgan so\'zlar. Keraksizini bosib olib tashlang.</p>' +
      '<div class="row" style="gap:6px;margin:8px 0" id="whN">' + [5, 10, 15, 20].filter((x) => x < missed.length).concat([missed.length]).map((x) => '<button class="chip" data-n="' + x + '">' + (x === missed.length ? 'hammasi (' + x + ')' : x + ' ta') + '</button>').join('') + '</div>' +
      '<div class="miss-chips" id="whW" style="margin-bottom:10px"></div>' +
      '<div class="grid2 tight"><label class="field">Sarlavha<input class="input" id="whT"></label><label class="field">Muddat<input class="input" type="date" id="whD" value="' + dayKey(d3) + '"></label></div>' +
      '<div class="field">Topshiriqlar<div class="act-grid" id="whK">' + HW_KINDS.map((k) => '<button class="act" data-k="' + k + '"><span class="ai">' + ACTS[k].ic + '</span><b>' + ACTS[k].name + '</b></button>').join('') + '</div></div>' +
      '<div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Yaratish</button></div>', { sticky: true });
    const el = m.el, sel = () => missed.slice(0, f.n).filter((x) => !f.off[x.hanzi]);
    const drawW = () => {
      $$('#whN .chip', el).forEach((b) => b.classList.toggle('active', +b.dataset.n === f.n));
      $('#whW', el).innerHTML = missed.slice(0, f.n).map((x) => { const w = words.find((y) => y.hanzi === x.hanzi); return '<span class="mchip' + (f.off[x.hanzi] ? ' off' : '') + '" data-h="' + esc(x.hanzi) + '" style="cursor:pointer' + (f.off[x.hanzi] ? ';opacity:.35;text-decoration:line-through' : '') + '"><b class="han">' + esc(x.hanzi) + '</b>' + (w ? '<small>' + esc(w.pinyin) + '</small>' : '') + '<em>' + x.n + '</em></span>'; }).join('');
      $$('#whW [data-h]', el).forEach((c) => (c.onclick = () => { f.off[c.dataset.h] = !f.off[c.dataset.h]; drawW(); }));
      const t = $('#whT', el); if (!t.dataset.ed) t.value = 'Zaif so\'zlar: ' + sel().length + ' ta';
    };
    $('#whT', el).oninput = (e) => (e.target.dataset.ed = 1);
    $$('#whN .chip', el).forEach((b) => (b.onclick = () => { f.n = Math.min(+b.dataset.n, missed.length); drawW(); }));
    const syncK = () => $$('#whK .act', el).forEach((b) => b.classList.toggle('active', f.tasks.indexOf(b.dataset.k) >= 0));
    $$('#whK .act', el).forEach((b) => (b.onclick = () => { const i = f.tasks.indexOf(b.dataset.k); if (i >= 0) f.tasks.splice(i, 1); else if (f.tasks.length < 10) f.tasks.push(b.dataset.k); syncK(); }));
    drawW(); syncK();
    el.querySelector('[data-a="no"]').onclick = () => m.close();
    el.querySelector('[data-a="ok"]').onclick = async () => {
      const ws = sel().map((x) => x.hanzi);
      if (ws.length < 2) return toast('Kamida 2 ta so\'z kerak', 'warn');
      if (!f.tasks.length) return toast('Kamida bitta topshiriq tanlang', 'warn');
      const title = $('#whT', el).value.trim() || 'Zaif so\'zlar';
      if(!await confirmBox('Vazifa yaratib, Telegram orqali yuborasizmi?',esc(title)+'<br>'+esc(code),'Tasdiqlash'))return;
      try {
        const r = await sbRpc('t_hw_words', { p_pin: TP.pin, p_code: code, p_title: title, p_level: g.level, p_words: ws, p_tasks: f.tasks.map((k) => ({ k })), p_due: $('#whD', el).value || null });
        m.close();
        const url = appUrl('hw/' + r.code);
        const m2 = modal('<div class="result-top"><div style="font-size:42px">✅</div><h2>Vazifa yaratildi</h2><p class="small muted">' + ws.length + ' ta so\'z · guruhdagi Telegram\'ga ulangan o\'quvchilarga xabar ketdi</p><div class="room-code"><span>Vazifa kodi</span><b>' + r.code + '</b></div></div><div class="actions"><button class="btn" data-a="cp">🔗 Nusxalash</button><button class="btn" data-a="sh">Ulashish</button><button class="btn primary" data-a="ok">Tayyor</button></div>');
        m2.el.querySelector('[data-a="cp"]').onclick = () => copyText(url);
        m2.el.querySelector('[data-a="sh"]').onclick = () => shareLink('📝 Uyga vazifa: ' + title + ' (' + g.name + ')', url);
        m2.el.querySelector('[data-a="ok"]').onclick = () => { m2.close(); render(); };
      } catch (e) { toast(e.message, 'bad'); }
    };
  }
  function hwWordIds(h) {
    if (!h.words || !h.words.length) return null;
    return h.words.map((hz) => { const c = words.filter((w) => w.hanzi === hz); return (c.find((w) => w.level === h.level) || c[0] || {}).id; }).filter(Boolean);
  }

  /* ---- 🎯 HSK ball bashorati ---- */
  function hskPredict(L, extra) {
    const ws = levelWords(L), n = ws.length; if (!n) return null;
    const total = L <= 2 ? 200 : 300, pass = L <= 2 ? 120 : 180;
    let lr = 0, sol = 0, mi = 0;
    ws.forEach((w) => { if (ST.learned[w.id]) lr++; if ((ST.box[w.id] || 0) >= 3) sol++; if (ST.mistakes[w.id] > 0) mi++; });
    if (extra) { lr = Math.min(n, lr + extra); sol = Math.min(n, sol + extra); }
    const zt = Object.entries(ST.ztBest || {}).filter(([k]) => +k.split('-')[0] === L).map(([, a]) => a);
    const ztAvg = zt.length ? zt.reduce((a, b) => a + b, 0) / zt.length : null;
    let k = 0.55 * (lr / n) + 0.45 * (sol / n) - 0.12 * (mi / n);
    if (ztAvg != null) { const cov = Math.min(1, zt.length / Math.max(1, lessonsOf(L).length)); const w = 0.35 * cov; k = (1 - w) * k + w * (ztAvg / 100) * Math.min(1, (lr / n) * 1.5); }
    k = Math.max(0, Math.min(1, k));
    const score = Math.round((total * (0.3 + 0.7 * k)) / 5) * 5;
    return { L, n, total, pass, lr, sol, mi, zt: zt.length, ztAvg: ztAvg == null ? null : Math.round(ztAvg), score };
  }
  function predNeed(L) { const P0 = hskPredict(L); if (!P0 || P0.score >= P0.pass + 10) return 0; for (let x = 5; x <= P0.n; x += 5) { const q = hskPredict(L, x); if (q.score >= q.pass + 10) return x; } return P0.n; }
  function predCardHTML(L) {
    const P0 = hskPredict(L); if (!P0) return '';
    const st = P0.score >= P0.pass + 20 ? ['ok', '✅ O\'tish ehtimoli yuqori'] : P0.score >= P0.pass ? ['warn', '⚠️ Chegarada — yana ozgina mashq kerak'] : ['bad', '⏳ Hali erta — so\'z boyligini oshiring'];
    const need = predNeed(L);
    return '<div class="pred-num"><b>~' + P0.score + '</b><span>/ ' + P0.total + '</span></div><div class="pred-st ' + st[0] + '">' + st[1] + '</div>' +
      '<div class="pred-bar"><i style="width:' + pct(P0.score, P0.total) + '%"></i><em style="left:' + pct(P0.pass, P0.total) + '%" title="O\'tish chegarasi"></em></div><div class="small muted" style="display:flex;justify-content:space-between"><span>0</span><span>o\'tish: ' + P0.pass + '</span><span>' + P0.total + '</span></div>' +
      '<ul class="pred-ul small"><li>O\'rganilgan so\'zlar: <b>' + P0.lr + '/' + P0.n + '</b></li><li>Mustahkam (takrorlashda 3+ marta to\'g\'ri): <b>' + P0.sol + '</b></li>' + (P0.mi ? '<li>Hali xato qilinayotgan: <b>' + P0.mi + '</b></li>' : '') + (P0.zt ? '<li>Dars testlari o\'rtachasi: <b>' + P0.ztAvg + '%</b> (' + P0.zt + ' ta)</li>' : '') + '</ul>' +
      (need ? '<p class="small" style="margin:6px 0 0">💡 Ishonchli o\'tish uchun yana <b>~' + need + ' ta so\'zni</b> o\'rganib, takrorlashda mustahkamlang.</p>' : '') +
      '<p class="small muted" style="margin:6px 0 0">Taxminiy hisob: so\'z boyligingiz, takrorlash va dars testlaringizga asoslangan. Haqiqiy imtihonda tinglash va o\'qish ko\'nikmasi ham muhim.</p>';
  }
  function predSectionHTML() {
    const p = me(), lv = LEVELS.filter((x) => levelWords(x).length && lvAllowed(x)); if (!lv.length) return '';
    const L = lv.indexOf(p && p.target) >= 0 ? p.target : lv[0];
    return '<div class="card-ui pred-card" id="predCard" style="margin-top:14px"><h3 class="row" style="justify-content:space-between"><span>🎯 HSK imtihon bashorati</span><span class="seg sm" id="predLv">' + lv.map((x) => '<button data-l="' + x + '"' + (x === L ? ' class="active"' : '') + '>HSK ' + x + '</button>').join('') + '</span></h3><div id="predB">' + predCardHTML(L) + '</div></div>';
  }
  function bindPred(v) { $$('#predLv button', v).forEach((b) => (b.onclick = () => { $$('#predLv button', v).forEach((x) => x.classList.toggle('active', x === b)); $('#predB', v).innerHTML = predCardHTML(+b.dataset.l); })); }
  function predMiniHTML() {
    const p = me(); if (!p) return ''; const L = p.target || 1; if (!lvAllowed(L)) return '';
    const P0 = hskPredict(L); if (!P0 || P0.lr < 15) return '';
    return '<div class="install pred-mini" style="cursor:pointer" data-q="profile" data-pred="1"><div class="ic">🎯</div><div><b>Hozir HSK ' + L + ' topshirsangiz: ~' + P0.score + '/' + P0.total + '</b><div class="small muted">' + (P0.score >= P0.pass ? 'O\'tish chegarasi (' + P0.pass + ') dan yuqori ✅' : 'O\'tish uchun ' + P0.pass + ' kerak — yana ' + (P0.pass - P0.score) + ' ball') + ' · taxminiy</div></div><button class="btn sm">Batafsil</button></div>';
  }

  /* ================= v1.22: tezkor e'lon, xitoycha ism ================= */

  /* ---- 📢 Tezkor e'lon (o'qituvchi → guruh) ---- */
  const ANN_TPL = [
    ['🚫', 'Bugun dars yo\'q', 'Hurmatli o\'quvchilar! Bugun dars bo\'lmaydi. Keyingi darsda ko\'rishamiz. 🙏'],
    ['⏰', 'Dars kechroq', 'Bugungi dars 30 daqiqa kechroq boshlanadi. Iltimos, vaqtida yetib keling.'],
    ['📝', 'Ertaga test', 'Ertaga test bo\'ladi! Oxirgi darslardagi so\'zlarni HSK Xotira\'da takrorlab keling. 加油！'],
    ['🏫', 'Xona o\'zgardi', 'Bugungi dars boshqa xonada bo\'ladi: ___ -xona.'],
    ['💻', 'Onlayn dars', 'Bugungi dars onlayn bo\'ladi. Havola: ___'],
    ['📚', 'Vazifani unutmang', 'Uyga vazifani bajarishni unutmang! HSK Xotira → Profil → Guruh bo\'limida vazifalar turibdi.'],
    ['🔁', 'Dars ko\'chdi', 'Bugungi dars ___ kuni soat ___ ga ko\'chirildi.'],
    ['🎉', 'Tabrik', 'Hurmatli o\'quvchilar! Sizlarni bayram bilan chin qalbimdan tabriklayman! 🎉']
  ];
  function annForm(g, code, onDone) {
    const m = modal('<h2>📢 Tezkor e\'lon</h2><p class="small muted">«' + esc(g.name) + '» guruhiga. Telegram botga ulangan o\'quvchilarga darhol boradi, qolganlar HSK Xotira\'ni ochganda bosh sahifada ko\'radi (48 soat).</p>' +
      '<div class="ann-tpl">' + ANN_TPL.map((t, i) => '<button class="chip" data-tp="' + i + '">' + t[0] + ' ' + esc(t[1]) + '</button>').join('') + '</div>' +
      '<textarea class="input" id="anT" rows="4" maxlength="1000" placeholder="E\'lon matni…" style="width:100%;margin-top:10px"></textarea>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="anP"> 👪 Ota-onalarga ham yuborish (botga ulanganlar)</label>' +
      '<div class="actions"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">📢 Yuborish</button></div>', { sticky: true });
    const el = m.el, ta = $('#anT', el);
    $$('[data-tp]', el).forEach((b) => (b.onclick = () => { ta.value = ANN_TPL[+b.dataset.tp][2]; ta.focus(); const i = ta.value.indexOf('___'); if (i >= 0) ta.setSelectionRange(i, i + 3); }));
    el.querySelector('[data-a="no"]').onclick = () => m.close();
    el.querySelector('[data-a="ok"]').onclick = async (e) => {
      const tx = ta.value.trim();
      if (tx.length < 2) return toast('E\'lon matnini yozing', 'warn');
      if (tx.indexOf('___') >= 0) return toast('«___» o\'rniga aniq ma\'lumot yozing', 'warn');
      if(!await confirmBox('E’lonni yuborasizmi?',esc(tx)+($('#anP',el).checked?'<br>O‘quvchilar va ota-onalar':'<br>O‘quvchilar'),'Tasdiqlash'))return;
      e.target.disabled = true;
      try {
        const r = await sbRpc('t_announce', { p_pin: TP.pin, p_code: code, p_text: tx, p_parents: $('#anP', el).checked });
        m.close(); toast('📢 Yuborildi: Telegram — ' + r.students + ' o\'quvchi' + (r.parents ? ', ' + r.parents + ' ota-ona' : '') + '. Qolgan ' + Math.max(0, r.total - r.students) + ' tasi ilovada ko\'radi.', 'ok'); onDone && onDone();
      } catch (err) { e.target.disabled = false; toast(err.raw === 'too_fast' ? 'Juda tez — 1 daqiqadan so\'ng urinib ko\'ring' : err.message, 'bad'); }
    };
  }
  async function drawTAnn(el, g, code) {
    if (!el) return;
    let L; try { L = await sbRpc('t_announce_list', { p_pin: TP.pin, p_code: code }); } catch (e) { el.innerHTML = '<p class="small muted">' + esc(e.message) + '</p>'; return; }
    el.innerHTML = L.length ? '<div class="vlist">' + L.map((a) => '<div class="vrow"><div class="avatar">📢</div><div class="m"><div class="u" style="white-space:pre-wrap">' + esc(a.text) + '</div><div class="e">' + relTime(a.at) + '</div></div><div class="acts"><button data-anx="' + a.id + '" title="Ilovadan olib tashlash">' + IC.trash + '</button></div></div>').join('') + '</div>' : '<p class="small muted">Hali e\'lon yo\'q.</p>';
    $$('[data-anx]', el).forEach((b) => (b.onclick = async () => { try { await sbRpc('t_announce_delete', { p_pin: TP.pin, p_id: +b.dataset.anx }); drawTAnn(el, g, code); } catch (e) { toast(e.message, 'bad'); } }));
  }

  /* ---- 🔗 Zhuli testidagi xatolar → takrorlash ro'yxati (server har kuni kechqurun yig'adi) ---- */
  let _hzMap = null;
  function hzMap() {
    if (_hzMap) return _hzMap;
    _hzMap = new Map();
    words.slice().sort((a, b) => (a.level || 9) - (b.level || 9)).forEach((w) => { const h = String(w.hanzi || '').trim(); if (h && !_hzMap.has(h)) _hzMap.set(h, w.id); });
    return _hzMap;
  }
  function zmWords(run) {
    const M = hzMap(), out = [];
    if (M.has(run)) return [M.get(run)];
    for (let i = 0; i < run.length;) {
      let hit = 0;
      for (let L = Math.min(5, run.length - i); L >= 2; L--) { const id = M.get(run.substr(i, L)); if (id != null) { out.push(id); hit = L; break; } }
      i += hit || 1;
    }
    return out;
  }
  function loadZmiss(v) {
    const p = me(), box = $('#zmBox', v); if (!box || !p || !p.group || navigator.onLine === false || !words.length) return;
    sbRpc('my_zmiss', { p_sid: sidOf(p) }).then((L) => {
      if (!L || !L.length) return;
      const ids = new Set(), titles = [];
      L.forEach((r) => {
        if (r.title && titles.indexOf(r.title) < 0) titles.push(r.title);
        (r.items || []).forEach((it) => {
          const src = (it.a && it.a.length) ? it.a : (it.q || []);
          const got = []; src.forEach((run) => zmWords(run).forEach((id) => { if (got.indexOf(id) < 0) got.push(id); }));
          got.slice(0, 3).forEach((id) => ids.add(id));
        });
      });
      const list = [...ids].filter((id) => byId.has(id));
      list.forEach((id) => { ST.mistakes[id] = (ST.mistakes[id] || 0) + 1; ST.box[id] = 1; if (!ST.due) ST.due = {}; ST.due[id] = Date.now() - 1000; });
      if (list.length) saveST();
      sbRpc('zmiss_ack', { p_sid: sidOf(p), p_ids: L.map((r) => r.id), p_words: list.length }).catch(() => {});
      if (!list.length || !$('#zmBox')) return;
      const sample = list.slice(0, 8).map((id) => esc(byId.get(id).hanzi)).join('、');
      box.innerHTML = '<div class="install zm-card"><div class="ic">🔗</div><div style="flex:1"><b>Testdagi xatolar takrorlashga qo\'shildi: ' + list.length + ' ta so\'z</b>' +
        '<div class="zm-w">' + sample + (list.length > 8 ? ' …' : '') + '</div><div class="small muted">📝 ' + esc(titles.slice(0, 2).join(', ')) + (titles.length > 2 ? ' …' : '') + '</div></div>' +
        '<button class="btn primary sm" id="zmGo">Takrorlash</button></div>';
      $('#zmGo', box).onclick = () => { box.innerHTML = ''; if (list.length < 4) return startDrill('due', { level: null, label: '📅 Bugungi takrorlash' }); startGame({ ids: list, level: null, lessons: [], types: { w: true, n: true, g: true }, mode: 'meaning', size: list.length >= 12 ? 'hard' : list.length >= 8 ? 'medium' : 'easy', teams: false, mistakesOnly: false, label: '🔗 Test xatolari' }); };
    }).catch(() => {});
  }

  function annCardHTML() { return '<div id="annBox"></div>'; }
  function loadAnn(v) {
    const p = me(), box = $('#annBox', v); if (!box || !p || !p.group || navigator.onLine === false) return;
    sbRpc('my_announce', { p_sid: sidOf(p) }).then((L) => {
      const seen = LS.get('hskm_annx', []), list = (L || []).filter((a) => seen.indexOf(a.id) < 0);
      if (!$('#annBox') || !list.length) return;
      box.innerHTML = list.map((a) => '<div class="install ann-card" data-an="' + a.id + '"><div class="ic">📢</div><div style="flex:1"><b>Ustozdan e\'lon</b><div class="ann-t">' + esc(a.text) + '</div><div class="small muted">' + esc(a.from || '') + ' · ' + relTime(a.at) + '</div></div><button class="icon-btn" data-anok="' + a.id + '" title="O\'qidim">✓</button></div>').join('');
      $$('[data-anok]', box).forEach((b) => (b.onclick = () => { const s = LS.get('hskm_annx', []); s.push(+b.dataset.anok); LS.set('hskm_annx', s.slice(-50)); const c = b.closest('.ann-card'); if (c) c.remove(); }));
    }).catch(() => {});
  }

  /* ---- 🏮 Xitoycha ism (haqiqiy ism o'zgarmaydi) ---- */
  const CN_SUR = [
    ['王', 'Wáng', 'shoh, hukmdor', 'v'], ['李', 'Lǐ', 'olxo\'ri daraxti', 'l'], ['张', 'Zhāng', 'kamonni tortmoq, kengaytirmoq', 'zj'], ['刘', 'Liú', 'qadimiy sulola familiyasi', 'l'],
    ['陈', 'Chén', 'namoyish etmoq, ko\'rsatmoq', 'ch'], ['杨', 'Yáng', 'terak daraxti', 'y'], ['赵', 'Zhào', 'qadimiy Zhao davlati', 'zj'], ['黄', 'Huáng', 'sariq, oltinrang', 'hx'],
    ['周', 'Zhōu', 'har tomonlama, mukammal', 'zj'], ['吴', 'Wú', 'qadimiy Wu davlati', 'uw'], ['林', 'Lín', 'o\'rmon', 'l'], ['何', 'Hé', 'qanday, nima — qadimiy familiya', 'hx'],
    ['高', 'Gāo', 'baland, yuksak', 'g'], ['马', 'Mǎ', 'ot (tulpor)', 'm'], ['安', 'Ān', 'tinchlik, osoyishtalik', 'ao'], ['白', 'Bái', 'oq, pok', 'b'],
    ['金', 'Jīn', 'oltin', 'j'], ['叶', 'Yè', 'barg', 'y'], ['夏', 'Xià', 'yoz fasli', 'shx'], ['宋', 'Sòng', 'qadimiy Song sulolasi', 's'],
    ['唐', 'Táng', 'Tang sulolasi — Xitoyning oltin davri', 't'], ['韩', 'Hán', 'qadimiy Han davlati', 'hx'], ['方', 'Fāng', 'to\'g\'ri, halol; tomon', 'f'], ['孔', 'Kǒng', 'Konfutsiyning familiyasi', 'kq'],
    ['康', 'Kāng', 'sog\'lom, farovon', 'kq'], ['孟', 'Mèng', 'Mensiy faylasufning familiyasi', 'm'], ['苏', 'Sū', 'tirilmoq, uyg\'onmoq', 's'], ['田', 'Tián', 'dala, ekinzor', 't'],
    ['欧阳', 'Ōuyáng', 'qo\'sh familiya — «quyoshli tomon»', 'ao'], ['任', 'Rèn', 'mas\'uliyat, vazifa', 'r'], ['潘', 'Pān', 'qadimiy familiya', 'p'], ['丁', 'Dīng', 'mustahkam, baquvvat', 'd'],
    ['罗', 'Luó', 'to\'r — qadimiy familiya', 'l'], ['魏', 'Wèi', 'ulug\'vor, yuksak', 'v'], ['南', 'Nán', 'janub', 'n'], ['钱', 'Qián', 'qadimiy familiya', 'kq'], ['沙', 'Shā', 'qum (cho\'l)', 'sh']
  ];
  const CN_F = [
    ['美玲', 'Měilíng', 'go\'zal va jarangdor (nefrit qo\'ng\'iroqchasidek)'], ['雅琳', 'Yǎlín', 'nafis va qimmatbaho nefritdek'], ['欣怡', 'Xīnyí', 'quvnoq va xotirjam'],
    ['诗涵', 'Shīhán', 'she\'riyatga boy, keng qalbli'], ['梦瑶', 'Mèngyáo', 'orzudagi qimmatbaho tosh'], ['静怡', 'Jìngyí', 'sokin va baxtiyor'], ['慧敏', 'Huìmǐn', 'dono va zukko'],
    ['丽娜', 'Lìnà', 'go\'zal va nozik'], ['雪莲', 'Xuělián', 'qor lolasi — tog\' cho\'qqisidagi noyob gul'], ['月华', 'Yuèhuá', 'oy nuri'], ['晓燕', 'Xiǎoyàn', 'tongdagi qaldirg\'och'],
    ['佳怡', 'Jiāyí', 'yaxshi va shodon'], ['思琪', 'Sīqí', 'o\'ychan, qimmatbaho tosh'], ['玉兰', 'Yùlán', 'magnoliya guli'], ['婷婷', 'Tíngtíng', 'xushqomat, nafis'],
    ['秀英', 'Xiùyīng', 'chiroyli va iqtidorli'], ['文静', 'Wénjìng', 'madaniyatli va vazmin'], ['晨曦', 'Chénxī', 'tong shafag\'i'], ['心悦', 'Xīnyuè', 'qalb quvonchi'],
    ['紫萱', 'Zǐxuān', 'binafsha gul — g\'amni unuttiruvchi'], ['春花', 'Chūnhuā', 'bahor guli'], ['兰芳', 'Lánfāng', 'orxideya xushbo\'yi'], ['雨桐', 'Yǔtóng', 'yomg\'ir va yashil daraxt'],
    ['明珠', 'Míngzhū', 'porloq marvarid'], ['乐瑶', 'Lèyáo', 'shodlik va nefrit'], ['若曦', 'Ruòxī', 'tong nuridek'], ['安琪', 'Ānqí', 'tinch, qimmatbaho tosh (farishta)'],
    ['彩云', 'Cǎiyún', 'rang-barang bulut'], ['馨月', 'Xīnyuè', 'xushbo\'y oy'], ['梓萱', 'Zǐxuān', 'yashil daraxt va gul — baxtli hayot']
  ];
  const CN_M = [
    ['浩然', 'Hàorán', 'keng va ulug\'vor ruhli'], ['子轩', 'Zǐxuān', 'yuksak va olijanob'], ['宇航', 'Yǔháng', 'koinot sari parvoz'], ['俊杰', 'Jùnjié', 'mohir va iqtidorli inson'],
    ['明哲', 'Míngzhé', 'dono va oqil'], ['志强', 'Zhìqiáng', 'irodasi kuchli'], ['天佑', 'Tiānyòu', 'osmon panohida'], ['博文', 'Bówén', 'bilimdon, keng ma\'lumotli'],
    ['伟豪', 'Wěiháo', 'buyuk va qahramon'], ['睿智', 'Ruìzhì', 'zukko va donishmand'], ['晨阳', 'Chényáng', 'tong quyoshi'], ['龙飞', 'Lóngfēi', 'parvoz qilayotgan ajdar — kuch va omad'],
    ['文杰', 'Wénjié', 'ilmli va iqtidorli'], ['国强', 'Guóqiáng', 'Vatan qudrati'], ['立新', 'Lìxīn', 'yangilik yaratuvchi'], ['安康', 'Ānkāng', 'tinch va sog\'lom'],
    ['子墨', 'Zǐmò', 'siyoh farzandi — ilmga oshno'], ['一鸣', 'Yīmíng', 'birdan dong taratuvchi'], ['思远', 'Sīyuǎn', 'uzoqni ko\'zlovchi'], ['海洋', 'Hǎiyáng', 'ummon — keng qalb'],
    ['振宇', 'Zhènyǔ', 'olamni larzaga soluvchi'], ['家豪', 'Jiāháo', 'oilaning faxri'], ['鹏飞', 'Péngfēi', 'afsonaviy qush parvozi — katta orzular'], ['云帆', 'Yúnfān', 'bulutlardagi yelkan — uzoq maqsad'],
    ['建华', 'Jiànhuá', 'go\'zallik bunyodkori'], ['俊熙', 'Jùnxī', 'kelishgan va yorqin'], ['天宇', 'Tiānyǔ', 'osmon va koinot'], ['嘉诚', 'Jiāchéng', 'yaxshi va samimiy'],
    ['勇', 'Yǒng', 'jasur'], ['磊', 'Lěi', 'tosh kabi mustahkam, ochiqko\'ngil']
  ];
  // Ohangdosh (tovushi o'xshash) — ma'no emas, ismingizning xitoycha talaffuzi
  const CN_SND = [
    ['malika', '玛利卡', 'Mǎlìkǎ', 'f'], ['madina', '玛迪娜', 'Mǎdínà', 'f'], ['laylo', '莱拉', 'Láilā', 'f'], ['layl', '莱拉', 'Láilā', 'f'], ['zarina', '扎丽娜', 'Zhālìnà', 'f'], ['nodira', '娜迪拉', 'Nàdílā', 'f'],
    ['kamila', '卡米拉', 'Kǎmǐlā', 'f'], ['fotima', '法蒂玛', 'Fǎdìmǎ', 'f'], ['oysha', '阿伊莎', 'Āyīshā', 'f'], ['dilnoza', '迪尔诺扎', 'Dí\'ěrnuòzhā', 'f'], ['sevara', '塞瓦拉', 'Sàiwǎlā', 'f'],
    ['gul', '古丽', 'Gǔlì', 'f'], ['mohinur', '莫希努尔', 'Mòxīnǔ\'ěr', 'f'], ['shahzoda', '沙赫佐达', 'Shāhèzuǒdá', 'f'], ['nilufar', '尼卢法尔', 'Nílúfǎ\'ěr', 'f'], ['dildora', '迪尔多拉', 'Dí\'ěrduōlā', 'f'],
    ['ali', '阿里', 'Ālǐ', 'm'], ['temur', '帖木儿', 'Tiēmù\'ér', 'm'], ['timur', '帖木儿', 'Tiēmù\'ér', 'm'], ['rustam', '鲁斯塔姆', 'Lǔsītǎmǔ', 'm'], ['karim', '卡里姆', 'Kǎlǐmǔ', 'm'], ['aziz', '阿齐兹', 'Āqízī', 'm'],
    ['bobur', '巴布尔', 'Bābù\'ěr', 'm'], ['umid', '乌米德', 'Wūmǐdé', 'm'], ['farrux', '法鲁赫', 'Fǎlǔhè', 'm'], ['jasur', '贾苏尔', 'Jiǎsū\'ěr', 'm'], ['sardor', '萨尔多尔', 'Sà\'ěrduō\'ěr', 'm'],
    ['akbar', '阿克巴尔', 'Ākèbā\'ěr', 'm'], ['otabek', '奥塔别克', 'Àotǎbiékè', 'm'], ['sherzod', '舍尔佐德', 'Shè\'ěrzuǒdé', 'm'], ['jahongir', '贾洪吉尔', 'Jiǎhóngjí\'ěr', 'm'], ['orzu', '奥尔祖', 'Ào\'ěrzǔ', 'm']
  ];
  function splitName(n) {
    const ws = String(n || '').trim().split(/\s+/).filter(Boolean); if (!ws.length) return { sur: '', first: '' };
    const isSur = (w) => /(ov|ev|ova|eva|yev|yeva|iy|aya|in|ina|xon)$/i.test(w) && w.length > 4;
    if (ws.length === 1) return { sur: '', first: ws[0] };
    if (isSur(ws[0]) && !isSur(ws[1])) return { sur: ws[0], first: ws[1] };
    if (isSur(ws[ws.length - 1])) return { sur: ws[ws.length - 1], first: ws[0] };
    return { sur: ws[0], first: ws[1] };
  }
  const latin = (s) => String(s || '').toLowerCase().replace(/[ʻʼ'`’‘]/g, '').replace(/[а-яё]/g, (c) => ({ а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'i', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' })[c] || '');
  function surKey(s) { s = latin(s); if (!s) return ''; if (/^(sh)/.test(s)) return 'sh'; if (/^ch/.test(s)) return 'ch'; if (/^(o|a)/.test(s)) return 'ao'; if (/^u/.test(s)) return 'uw'; if (/^(x|h)/.test(s)) return 'hx'; if (/^(k|q)/.test(s)) return 'kq'; if (/^(z|j)/.test(s)) return s[0] === 'j' ? 'j' : 'zj'; if (/^(i|e)/.test(s)) return 'y'; return s[0]; }
  function cnGuess(p) { const s = latin(splitName(p.name).sur); return /(ova|eva|yeva|aya|ina)$/.test(s) ? 'f' : 'm'; }
  const CN = { tab: null, sur: null, giv: null };
  function cnLine(cn) { return cn ? cn.s + cn.g : ''; }
  function vCnName(v) {
    const p = me(); if (!p) { go('home'); return; }
    const nm = splitName(p.name), sk = surKey(nm.sur), fl = latin(nm.first);
    if (!CN.tab) CN.tab = (p.cn && p.cn.t) || cnGuess(p);
    if (!CN.sur) CN.sur = p.cn ? CN_SUR.find((x) => x[0] === p.cn.s) || null : null;
    if (!CN.giv) CN.giv = p.cn ? { h: p.cn.g, p: p.cn.gp, m: p.cn.m, snd: p.cn.snd } : null;
    const surs = CN_SUR.filter((x) => sk && x[3].indexOf(sk) >= 0).concat(CN_SUR.filter((x) => !(sk && x[3].indexOf(sk) >= 0)));
    const snd = CN_SND.filter((x) => fl && (fl.indexOf(x[0]) === 0 || x[0].indexOf(fl) === 0) && fl.length >= 3);
    const list = CN.tab === 'f' ? CN_F : CN_M;
    const cur = CN.sur && CN.giv ? { s: CN.sur[0], sp: CN.sur[1], sm: CN.sur[2], g: CN.giv.h, gp: CN.giv.p, m: CN.giv.m, snd: CN.giv.snd } : null;
    v.innerHTML = '<div class="game-head"><button class="icon-btn" id="cnBack">' + IC.back + '</button><div class="title"><b>🏮 Xitoycha ismim</b><span>haqiqiy ismingiz o\'zgarmaydi</span></div><span></span></div>' +
      '<div class="card-ui cn-prev">' + (cur ? '<div class="cn-big" data-noi18n>' + esc(cur.s + cur.g) + '</div><div class="cn-py">' + esc(cur.sp + ' ' + cur.gp) + ' <button class="icon-btn" id="cnSay">' + IC.spk + '</button></div><div class="small muted">' + esc(p.name) + '</div>' +
        '<div class="cn-mean small"><b>' + esc(cur.s) + '</b> — ' + esc(cur.sm) + '<br><b>' + esc(cur.g) + '</b> — ' + esc(cur.snd ? 'ismingizning xitoycha talaffuzi (ohangdosh)' : cur.m) + '</div>' +
        '<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn primary" id="cnSave">' + (p.cn && cnLine(p.cn) === cur.s + cur.g ? '✅ Saqlangan' : '💾 Shu ismni tanlayman') + '</button><button class="btn" id="cnCard">🖼 Karta</button></div>'
        : '<div class="cn-big muted">？？</div><p class="small muted">Pastdan avval familiya, keyin ism tanlang</p>') + '</div>' +
      '<h3 style="margin:16px 0 6px">1. Familiya <span class="small muted">(姓 xìng — xitoyda familiya oldin yoziladi)</span></h3>' +
      '<div class="cn-grid sur">' + surs.slice(0, 16).map((x, i) => '<button class="cn-it' + (CN.sur && CN.sur[0] === x[0] ? ' on' : '') + '" data-sur="' + esc(x[0]) + '"><b data-noi18n>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><em>' + esc(x[2]) + '</em>' + (i < 3 && sk && x[3].indexOf(sk) >= 0 ? '<i>ohangdosh</i>' : '') + '</button>').join('') + '</div>' +
      '<details class="small" style="margin-top:6px"><summary>Yana familiyalar</summary><div class="cn-grid sur" style="margin-top:6px">' + surs.slice(16).map((x) => '<button class="cn-it' + (CN.sur && CN.sur[0] === x[0] ? ' on' : '') + '" data-sur="' + esc(x[0]) + '"><b data-noi18n>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><em>' + esc(x[2]) + '</em></button>').join('') + '</div></details>' +
      '<h3 style="margin:16px 0 6px">2. Ism <span class="small muted">(名 míng)</span></h3>' +
      '<div class="seg" id="cnTab"><button class="' + (CN.tab === 'f' ? 'active' : '') + '" data-tab="f">👧 Qizlar uchun</button><button class="' + (CN.tab === 'm' ? 'active' : '') + '" data-tab="m">👦 O\'g\'il bolalar uchun</button></div>' +
      (snd.filter((x) => x[3] === CN.tab).length ? '<div class="small muted" style="margin:10px 0 4px">🔊 Ismingizga ohangdosh (talaffuzi o\'xshash):</div><div class="cn-grid">' + snd.filter((x) => x[3] === CN.tab).map((x) => '<button class="cn-it snd' + (CN.giv && CN.giv.h === x[1] ? ' on' : '') + '" data-snd="' + esc(x[1]) + '"><b data-noi18n>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span><em>«' + esc(nm.first) + '» ning xitoycha talaffuzi</em></button>').join('') + '</div><div class="small muted" style="margin:10px 0 4px">✨ Ma\'noli ismlar:</div>' : '') +
      '<div class="cn-grid" style="margin-top:8px">' + list.map((x) => '<button class="cn-it' + (CN.giv && CN.giv.h === x[0] ? ' on' : '') + '" data-giv="' + esc(x[0]) + '"><b data-noi18n>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><em>' + esc(x[2]) + '</em></button>').join('') + '</div>' +
      '<p class="small muted" style="margin-top:12px">Xitoycha ism — o\'yin va mashg\'ulot uchun taxallus. Haqiqiy ismingiz, ustoz ro\'yxati va sertifikatlardagi ism o\'zgarmaydi.</p>';
    $('#cnBack', v).onclick = () => (history.length > 1 ? history.back() : go('profile'));
    $$('[data-sur]', v).forEach((b) => (b.onclick = () => { CN.sur = CN_SUR.find((x) => x[0] === b.dataset.sur); vCnName(v); }));
    $$('[data-tab]', v).forEach((b) => (b.onclick = () => { CN.tab = b.dataset.tab; vCnName(v); }));
    $$('[data-giv]', v).forEach((b) => (b.onclick = () => { const x = list.find((y) => y[0] === b.dataset.giv); CN.giv = { h: x[0], p: x[1], m: x[2] }; speak(x[0], true); vCnName(v); }));
    $$('[data-snd]', v).forEach((b) => (b.onclick = () => { const x = CN_SND.find((y) => y[1] === b.dataset.snd); CN.giv = { h: x[1], p: x[2], m: '«' + nm.first + '» ning xitoycha talaffuzi', snd: 1 }; speak(x[1], true); vCnName(v); }));
    const sy = $('#cnSay', v); if (sy) sy.onclick = () => speak(cur.s + cur.g, true);
    const sv = $('#cnSave', v); if (sv) sv.onclick = () => { p.cn = { s: cur.s, sp: cur.sp, sm: cur.sm, g: cur.g, gp: cur.gp, m: cur.m, snd: cur.snd || 0, t: CN.tab }; saveP(); scheduleBackup(); toast('🏮 Xitoycha ismingiz: ' + cur.s + cur.g + ' (' + cur.sp + ' ' + cur.gp + ')', 'ok'); vCnName(v); };
    const cc = $('#cnCard', v); if (cc) cc.onclick = () => cnCard(cur);
  }
  async function drawCnCard(cv, cur) {
    const p = me(), X = cv.getContext('2d'), w = 1080, h = 1350; cv.width = w; cv.height = h;
    const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    const g = X.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#C62828'); g.addColorStop(.55, '#8E0E0E'); g.addColorStop(1, '#4A0606'); X.fillStyle = g; X.fillRect(0, 0, w, h);
    X.globalAlpha = .08; X.strokeStyle = '#FFD54F'; X.lineWidth = 3; for (let i = 0; i < 7; i++) { X.beginPath(); X.arc(w + 40, -40, 160 + i * 90, 0, 7); X.stroke(); X.beginPath(); X.arc(-60, h + 60, 140 + i * 80, 0, 7); X.stroke(); } X.globalAlpha = 1;
    X.textAlign = 'left'; X.fillStyle = '#FFD54F'; X.font = '900 58px "Noto Serif SC","Songti SC",serif'; X.fillText('我的中文名字', 70, 120);
    X.fillStyle = '#fff'; X.font = '800 52px system-ui,-apple-system,"Segoe UI",sans-serif'; X.fillText('Mening xitoycha ismim', 70, 195);
    X.fillStyle = '#fff'; X.beginPath(); X.arc(920, 150, 112, 0, 7); X.fill();
    const dg = await img('icons/kanal-logo.webp'); if (dg) X.drawImage(dg, 812, 42, 216, 216);
    // ism plitasi
    X.fillStyle = '#FFFDF7'; X.beginPath(); X.roundRect ? X.roundRect(70, 300, w - 140, 700, 40) : X.rect(70, 300, w - 140, 700); X.fill();
    X.strokeStyle = '#C62828'; X.lineWidth = 6; X.beginPath(); X.roundRect ? X.roundRect(95, 325, w - 190, 650, 30) : X.rect(95, 325, w - 190, 650); X.stroke();
    X.textAlign = 'center'; X.fillStyle = '#B71C1C'; let fs = 260; const full = cur.s + cur.g; X.font = '900 ' + fs + 'px "Noto Serif SC","Songti SC","Noto Sans SC",serif'; while (X.measureText(full).width > w - 260 && fs > 120) { fs -= 10; X.font = '900 ' + fs + 'px "Noto Serif SC","Songti SC",serif'; }
    X.fillText(full, w / 2, 610);
    X.fillStyle = '#333'; X.font = '600 64px system-ui,sans-serif'; X.fillText(cur.sp + ' ' + cur.gp, w / 2, 720);
    X.fillStyle = '#5b5f66'; X.font = '500 36px system-ui,sans-serif';
    const wrapTxt = (t, y, mw) => { const ws = String(t).split(' '); let line = '', yy = y; ws.forEach((wd) => { const tt = line ? line + ' ' + wd : wd; if (X.measureText(tt).width > mw && line) { X.fillText(line, w / 2, yy); line = wd; yy += 46; } else line = tt; }); if (line) X.fillText(line, w / 2, yy); return yy; };
    let y = wrapTxt(cur.s + ' — ' + cur.sm, 810, w - 300);
    wrapTxt(cur.g + ' — ' + (cur.snd ? 'ismimning xitoycha talaffuzi' : cur.m), y + 56, w - 300);
    X.fillStyle = '#fff'; X.font = '700 44px system-ui,sans-serif'; X.fillText(String(p ? p.name : '').slice(0, 28), w / 2, 1075);
    // pastki qism
    const by = h - 215;
    X.fillStyle = 'rgba(255,255,255,.12)'; X.beginPath(); X.roundRect ? X.roundRect(70, by, w - 140, 165, 26) : X.rect(70, by, w - 140, 165); X.fill();
    try {
      await loadScript('js/vendor/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(new URL('./', location.href).href + '#cnname'); q.make();
      const n = q.getModuleCount(), sz = 135, c = sz / (n + 2), qx = 95, qy = by + 15; X.fillStyle = '#fff'; X.fillRect(qx, qy, sz, sz); X.fillStyle = '#111';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) X.fillRect(qx + (k + 1) * c, qy + (r + 1) * c, Math.ceil(c), Math.ceil(c));
    } catch (e) {}
    X.textAlign = 'left'; X.fillStyle = '#FFD54F'; X.font = '800 38px system-ui,sans-serif'; X.fillText('Sen ham xitoycha ism ol!', 255, by + 64);
    X.fillStyle = '#fff'; X.font = '600 26px system-ui,sans-serif'; X.fillText('HSK Xotira — xitoy tilini o\'yin bilan o\'rgan', 255, by + 104);
    X.fillStyle = 'rgba(255,255,255,.8)'; X.font = '500 23px system-ui,sans-serif'; X.fillText('Samarqand Konfutsiy instituti · @xiaogou_hsk', 255, by + 140);
    X.fillStyle = '#fff'; X.beginPath(); X.arc(w - 150, by + 82, 64, 0, 7); X.fill();
    const ci = await img('icons/ci-logo.svg'); if (ci) X.drawImage(ci, w - 204, by + 28, 108, 108);
  }
  function cnCard(cur) {
    const m = modal('<h2>🏮 Ism kartasi</h2><div class="wrap-prev"><canvas id="cnCv"></canvas></div><div class="actions"><button class="btn" data-a="dl">⬇ Yuklab olish</button><button class="btn primary" data-a="sh">📤 Ulashish</button><button class="btn" data-a="ok">Yopish</button></div>');
    const cv = $('#cnCv', m.el); drawCnCard(cv, cur);
    const blob = () => new Promise((res) => cv.toBlob(res, 'image/png')), fn = 'xitoycha-ismim-' + dayKey() + '.png';
    const dl = async () => { const b = await blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
    m.el.querySelector('[data-a="dl"]').onclick = dl;
    m.el.querySelector('[data-a="ok"]').onclick = () => m.close();
    m.el.querySelector('[data-a="sh"]').onclick = async () => {
      const b = await blob(), f = new File([b], fn, { type: 'image/png' });
      const txt = 'Mening xitoycha ismim — ' + cur.s + cur.g + ' (' + cur.sp + ' ' + cur.gp + ') 🏮 Sen ham ol: ' + new URL('./', location.href).href + '#cnname #HSKXotira #xitoytili';
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      dl(); toast('Rasm yuklandi — Telegram yoki Instagram\'ga joylang 📲', 'ok');
    };
  }

  /* ================= Ishga tushirish ================= */
  async function boot() {
    applyTheme(); updateNet();
    $('#app').innerHTML = '<div class="empty">Yuklanmoqda…</div>';
    await HSKStore.init();
    await loadWords();
    HSKStore.persist();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW:', e));
    }
    render();
    syncReminder(); scheduleReminder();
    setTimeout(flushOut, 1500); applyFreeze(); setTimeout(() => { zRecheck(); checkGifts(true); notifReward(false); syncDog(); seenPing(); lobbyJoin(); fetchAccess(true); setTimeout(() => wrapUpload(false), 6000); }, 2500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { checkGifts(false); zRecheck(); seenPing(); notifReward(false); applyFreeze(); lobbyJoin(); } });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleReminder(); });
  }
  window.HSKApp = { doggy, DOG_ITEMS, ensureDaily, dailyEvent, dogState, chItems, familyItems, chengyuItems, backupNow, b64e, duelClick, report, flushOut, sbRpc, dueIds, segSent, chainItems, drillItems, joinGroup, get ST() { return ST; }, get ON() { return ON; }, onlineJoin, hostStart, quizSend, get words() { return words; }, get G() { return G; }, get D() { return D; }, startDrill, toneSyllables, decomp, drillNext, startGame, selectPool, parseTXT, parseJSON, applyImport, flip };
  boot();
})();
