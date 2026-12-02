/* HSK Xotira O'yini — asosiy ilova mantig'i (Vanilla JS, tashqi kutubxonasiz) */
(function () {
  'use strict';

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
    ['learned', 'best', 'mistakes', 'box', 'days', 'ach', 'lvPlayed'].forEach((k) => { if (!ST[k] || typeof ST[k] !== 'object') ST[k] = {}; });
    if (!Array.isArray(ST.history)) ST.history = [];
  }
  let ST; loadST();
  const saveS = () => LS.set('hskm_settings', S);
  const saveST = () => { if (P.active) LS.set('hskm_stats_' + P.active, ST); };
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
  const lessonWord = (lv) => (lv <= 3 ? 'dars' : 'to\'plam');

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
    if (!(ST.days[dayKey(d)] && ST.days[dayKey(d)].pairs > 0)) d.setDate(d.getDate() - 1);
    while (ST.days[dayKey(d)] && ST.days[dayKey(d)].pairs > 0) { n++; d.setDate(d.getDate() - 1); }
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
    checkAch(); saveST();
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
    return { name: h[0] || 'home', arg: h[1] };
  }
  function go(name, arg) {
    const h = '#' + name + (arg != null ? '/' + arg : '');
    if (location.hash === h) render(); else location.hash = h;
  }
  addEventListener('hashchange', render);
  $$('#nav button').forEach((b) => (b.onclick = () => go(b.dataset.go)));

  function render() {
    const r = route();
    if (r.name !== 'game' && G && !G.done) stopTimer();
    if (r.name !== 'review') FL = null;
    document.body.classList.toggle('in-game', r.name === 'game' || r.name === 'drill');
    $$('#nav button').forEach((b) => b.classList.toggle('active', b.dataset.go === r.name || (r.name === 'setup' && b.dataset.go === 'home') || (r.name === 'data' && b.dataset.go === 'settings')));
    if (r.name !== 'game') releaseWake();
    const app = $('#app');
    app.innerHTML = '';
    const v = document.createElement('div'); v.className = 'view'; app.appendChild(v);
    const fn = { home: vHome, setup: vSetup, game: vGame, vocab: vVocab, review: vReview, data: vData, settings: vSettings, profile: vProfile, drill: vDrill, online: vOnline }[r.name] || vHome;
    fn(v, r.arg);
    window.scrollTo(0, 0);
  }

  /* ================= Bosh sahifa ================= */
  function vHome(v) {
    const p = me();
    const td = todayAct(), g = goal(), st = streak(), L = lvlInfo(ST.xp);
    const acc = ST.totalMoves ? Math.round((ST.totalPairs / ST.totalMoves) * 100) : 0;
    const mist = mistakeIds().length;
    const target = p ? p.target : 1;
    const hr = new Date().getHours();
    const hello = hr < 5 ? 'Xayrli tun' : hr < 12 ? 'Xayrli tong' : hr < 18 ? 'Xayrli kun' : 'Xayrli kech';
    v.innerHTML =
      '<section class="hero me-hero">' +
      '<div class="me-top"><button class="avatar big" id="hAv" title="Profil">' + esc(p ? p.avatar : '🐼') + '</button>' +
      '<div class="me-name"><span>' + hello + ',</span><b>' + esc(p ? p.name : 'O\'quvchi') + '</b><div class="me-badges"><span class="pill">🔥 ' + st + ' kun</span><span class="pill">⭐ ' + L.l + '-daraja</span><span class="pill">📚 ' + learnedCount() + ' so\'z</span></div></div>' +
      '<div class="goal-ring" title="Bugungi maqsad">' + ring(td.pairs / g, 92, 9, Math.min(999, td.pairs) + '/' + g) + '<span>bugun</span></div></div>' +
      '<div class="xpbar"><div class="xpbar-t"><span>XP ' + ST.xp + '</span><span>' + L.cur + ' / ' + L.need + ' → ' + (L.l + 1) + '-daraja</span></div><div class="xpbar-b"><i style="width:' + L.pct + '%"></i></div></div>' +
      '<div class="row" style="margin-top:16px"><button class="btn lg hero-btn" id="hGo">' + IC.play + ' Davom ettirish · HSK ' + target + '</button>' + '<button class="btn lg hero-btn2" id="hOn">👥 Onlayn</button>' + (mist ? '<button class="btn lg hero-btn2" id="hMis">' + IC.target + ' ' + mist + '</button>' : '') + '</div>' +
      '</section>' +
      (remDue() ? '<div class="install remind"><div class="ic">🔔</div><div><b>Bugun hali mashq qilmadingiz</b><div class="small muted">5 daqiqa ajrating — ' + goal() + ' juftlik maqsad sizni kutmoqda' + (st ? ', 🔥 ' + st + ' kunlik seriyani uzmang' : '') + '</div></div><button class="btn primary sm" id="remGo">Boshlash</button></div>' : '') +
      installBanner() +
      '<div class="section-title"><h2>HSK darajasini tanlang</h2></div>' +
      '<div class="levels" id="levels"></div>' +
      '<div class="section-title"><h2>Tezkor</h2></div>' +
      '<div class="quick">' +
      '<div class="card-ui" data-q="online"><div class="ic" style="font-size:22px">👥</div><div><b>Onlayn o\'yin</b><div class="muted small">Do\'stlar bilan poyga yoki sinf viktorinasi</div></div></div>' +
      '<div class="card-ui" data-q="profile"><div class="ic">' + IC.user + '</div><div><b>Mening natijalarim</b><div class="muted small">' + ST.games + ' o\'yin · ' + (ST.totalMoves ? acc + '% aniqlik' : 'hali o\'ynalmagan') + ' · ' + Object.keys(ST.ach).length + '/' + ACH.length + ' yutuq</div></div></div>' +
      '<div class="card-ui" data-q="review"><div class="ic red">' + IC.target + '</div><div><b>Takrorlash</b><div class="muted small">' + (mist ? mist + ' ta so\'z takrorlashni kutmoqda' : 'Kartochkalar va Leitner qutilari') + '</div></div></div>' +
      '<div class="card-ui" data-q="vocab"><div class="ic green">' + IC.book + '</div><div><b>Lug\'at</b><div class="muted small">Qidirish, tinglash, tahrirlash</div></div></div>' +
      '<a class="card-ui tg-card" href="' + TG_URL + '" target="_blank" rel="noopener"><div class="ic tg">✈️</div><div><b>Telegram kanalimiz</b><div class="muted small">@xiaogou_hsk — har kuni yangi so\'zlar va viktorina</div></div></a>' +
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
      b.className = 'level-card' + (Lv === target ? ' mine' : '');
      b.disabled = !ws.length;
      b.innerHTML = '<span class="deco">' + ['一', '二', '三', '四', '五', '六'][Lv - 1] + '</span>' + (Lv === target ? '<span class="badge tag">mening darajam</span>' : '') +
        '<span class="lv">HSK</span><span class="big">' + Lv + '</span>' +
        '<span class="meta"><b>' + ws.length + '</b> ta so\'z · ' + lessonsOf(Lv).length + ' ' + lessonWord(Lv) + (hasUz ? '' : '<br><span class="small">faqat inglizcha tarjima</span>') + '</span>' +
        '<span class="bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="small muted">' + lrn + ' ta o\'rganildi (' + pct + '%)' + (best != null ? ' · 🏆 ' + best : '') + '</span>';
      b.onclick = () => go('setup', Lv);
      lv.appendChild(b);
    });
    $$('[data-q]', v).forEach((c) => (c.onclick = () => go(c.dataset.q)));
    $('#hAv', v).onclick = () => go('profile');
    $('#hGo', v).onclick = () => {
      const ls = (S.lastLessons[target] || []).filter((x) => lessonsOf(target).some((l) => l[0] === x));
      startGame({ level: target, lessons: ls, types: Object.assign({}, S.types), mode: S.mode, size: S.size, teams: false, mistakesOnly: false });
    };
    const hm = $('#hMis', v); if (hm) hm.onclick = () => go('review');
    $('#hOn', v).onclick = () => go('online');
    const rg = $('#remGo', v); if (rg) rg.onclick = () => $('#hGo', v).click();
    bindInstall(v);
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
        '<label class="field" style="margin-top:12px">Ismingiz<input class="input" id="pfN" maxlength="24" value="' + esc(d.name) + '" placeholder="Masalan: Umid" autofocus></label>' +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Avatar</p><div class="av-grid" id="pfA">' + AVATARS.map((a) => '<button class="avatar" data-a="' + a + '">' + a + '</button>').join('') + '</div>' +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Kunlik maqsad (juft so\'z)</p><div class="seg" id="pfG">' + GOALS.map((x) => '<button data-g="' + x + '">' + x + '</button>').join('') + '</div>' +
        '<p class="small muted" style="margin:14px 0 6px;font-weight:600">Qaysi darajani o\'qiyapsiz?</p><div class="seg" id="pfT">' + LEVELS.map((x) => '<button data-t="' + x + '">HSK ' + x + '</button>').join('') + '</div>' +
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
        const name = $('#pfN', m.el).value.trim() || 'O\'quvchi';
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
      '<div class="card-ui prof-head"><div class="avatar xl">' + esc(p.avatar) + '</div><div style="flex:1;min-width:0"><h2>' + esc(p.name) + '</h2><div class="muted small">HSK ' + p.target + ' o\'quvchisi · kunlik maqsad ' + p.goal + ' juft · ' + new Date(p.created || Date.now()).toLocaleDateString() + ' dan beri</div>' +
      '<div class="xpbar" style="margin-top:10px"><div class="xpbar-t"><span><b>' + L.l + '-daraja</b> · ' + ST.xp + ' XP</span><span>' + L.cur + '/' + L.need + '</span></div><div class="xpbar-b"><i style="width:' + L.pct + '%"></i></div></div></div>' +
      '<button class="icon-btn" id="pEd" aria-label="Tahrirlash">' + IC.edit + '</button></div>' +
      '<div class="tiles">' +
      '<div class="tile"><b>🔥 ' + st + '</b><span>kun ketma-ket</span></div><div class="tile"><b>🏅 ' + (ST.bestStreak || 0) + '</b><span>eng uzun seriya</span></div>' +
      '<div class="tile"><b>📚 ' + learnedCount() + '</b><span>o\'rganilgan so\'z</span></div><div class="tile"><b>🎮 ' + ST.games + '</b><span>o\'yin</span></div>' +
      '<div class="tile"><b>🎯 ' + (ST.totalMoves ? acc + '%' : '—') + '</b><span>o\'rtacha aniqlik</span></div><div class="tile"><b>⏱ ' + Math.round((ST.totalTime || 0) / 60) + '</b><span>daqiqa o\'yin</span></div>' +
      '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3 class="row" style="justify-content:space-between"><span>Shu hafta</span><span class="small muted">' + weekPairs + ' juft</span></h3><div class="week">' +
      days.map((d) => { const n = (ST.days[dayKey(d)] || {}).pairs || 0; return '<div class="wk' + (dayKey(d) === dayKey() ? ' today' : '') + (n >= goal() ? ' done' : '') + '"><span class="n">' + (n || '') + '</span><div class="col"><i style="height:' + Math.round((n / maxP) * 100) + '%"></i><em style="bottom:' + Math.round((goal() / maxP) * 100) + '%"></em></div><span>' + wd[d.getDay()] + '</span></div>'; }).join('') +
      '</div><p class="small muted" style="margin:8px 0 0">Chiziq — kunlik maqsad (' + goal() + ' juft). Yashil ustun — maqsad bajarilgan kun.</p></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>So\'nggi 12 hafta</h3><div class="heat">' + heat.join('') + '</div></div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>Darajalar bo\'yicha</h3>' + LEVELS.filter((x) => levelWords(x).length).map((x) => { const ws = levelWords(x), n = ws.filter((w) => ST.learned[w.id]).length, pc = Math.round((n / ws.length) * 100); return '<div class="lvrow"><b>HSK ' + x + '</b><div class="bar"><i style="width:' + pc + '%"></i></div><span class="small muted">' + n + '/' + ws.length + '</span></div>'; }).join('') + '</div>' +
      '<div class="section-title"><h2>Yutuqlar</h2><span class="muted small">' + Object.keys(ST.ach).length + ' / ' + ACH.length + '</span></div>' +
      '<div class="ach">' + ACH.map(([id, ic, name, desc]) => '<div class="a' + (ST.ach[id] ? ' on' : '') + '" title="' + esc(desc) + '"><div class="ai">' + ic + '</div><b>' + esc(name) + '</b><span>' + esc(desc) + '</span></div>').join('') + '</div>' +
      '<div class="section-title"><h2>O\'quvchilar</h2><button class="btn sm primary" id="pNew">' + IC.plus + ' Yangi</button></div>' +
      '<div class="vlist">' + P.list.map((x) => { const s2 = x.id === P.active ? ST : LS.get('hskm_stats_' + x.id, {}); return '<div class="vrow' + (x.id === P.active ? ' cur' : '') + '"><div class="avatar">' + esc(x.avatar) + '</div><div class="m"><div class="u">' + esc(x.name) + (x.id === P.active ? ' <span class="badge">faol</span>' : '') + '</div><div class="e">HSK ' + x.target + ' · ' + (s2.games || 0) + ' o\'yin · ' + (s2.xp || 0) + ' XP · ' + Object.keys(s2.learned || {}).length + ' so\'z</div></div><div class="acts">' + (x.id !== P.active ? '<button data-sw="' + x.id + '" aria-label="Tanlash">' + IC.play + '</button>' : '') + '<button data-ex="' + x.id + '" aria-label="Eksport">' + IC.down + '</button><button data-del="' + x.id + '" aria-label="O\'chirish">' + IC.trash + '</button></div></div>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="pIm">' + IC.up + ' Natijalarni import qilish</button><input type="file" id="pImF" accept=".json,application/json" class="hidden"></div>' +
      '<p class="small muted">Eksport — o\'quvchining natijalarini faylga saqlaydi. Shu faylni boshqa qurilmada import qilib, davom ettirish mumkin.</p>';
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
      if (!P.active) { await newProfile(true); go('home'); } else render();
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
          const np = Object.assign({}, d.profile, { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) });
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
    else pool = pool.filter((w) => w.uz || w.en);
    return pool;
  }
  function vSetup(v, arg) {
    const L = Number(arg) || 1;
    if (!levelWords(L).length) { go('home'); return; }
    const sel = {
      level: L,
      lessons: (S.lastLessons[L] || []).filter((x) => lessonsOf(L).some((l) => l[0] === x)),
      types: Object.assign({}, S.types), mode: S.mode, size: S.size, teams: S.teams, mistakesOnly: false, act: S.act || 'memory'
    };
    const lessons = lessonsOf(L);
    const mistakeSet = new Set(mistakeIds());
    const lessonHasMistake = (l) => words.some((w) => w.level === L && w.lessons.includes(l) && mistakeSet.has(w.id));
    v.innerHTML =
      '<div class="game-head"><button class="icon-btn" id="bk" aria-label="Orqaga">' + IC.back + '</button>' +
      '<div class="title"><b>HSK ' + L + ' — o\'yinni sozlash</b><span>' + levelWords(L).length + ' ta so\'z, ' + lessons.length + ' ' + lessonWord(L) + '</span></div></div>' +
      '<div class="setup">' +
      '<div class="card-ui"><h3>Mashq turi</h3><div class="act-grid" id="acts">' + Object.entries(ACTS).map(([k, a]) => '<button class="act" data-k="' + k + '"><span class="ai">' + a.ic + '</span><b>' + a.name + '</b></button>').join('') + '</div><p class="small muted" id="actHint" style="margin:10px 0 0"></p></div>' +
      '<div class="card-ui"><h3><span>' + (L <= 3 ? 'Darslar' : 'To\'plamlar (50 tadan)') + '</span><span class="row"><button class="btn sm" id="lsAll">Hammasi</button><button class="btn sm ghost" id="lsNone">Tozalash</button></span></h3><div class="chips" id="lsChips"></div><p class="small muted" style="margin:10px 0 0">Hech narsa tanlanmasa — butun daraja. Qizil nuqta: shu darsda xato qilingan so\'z bor.</p></div>' +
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
  function cardText(w) { return S.cardLang === 'en' ? (w.en || w.uz) : (w.uz || w.en); }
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
  function layoutBoard(board) {
    const n = G.cards.length, W = innerWidth, H = innerHeight, narrow = W < 600, land = W > H && H < 520;
    let cols;
    if (land) cols = n <= 8 ? n / 2 : n <= 12 ? 6 : n <= 16 ? 8 : 8;
    else if (n <= 6) cols = 3;
    else if (n <= 8) cols = 4;
    else if (n <= 12) cols = narrow && H > W ? 3 : 4;
    else if (n <= 16) cols = 4;
    else if (n <= 20) cols = narrow ? 4 : 5;
    else cols = narrow ? 4 : 6;
    const rows = Math.ceil(n / cols);
    const top = board.getBoundingClientRect().top + window.scrollY;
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
    const uniq = Array.from(new Map(sp.found.map((w) => [w.id, w])).values());
    const m = modal('<div class="result-top"><div style="font-size:42px">⚡</div><h2>Vaqt tugadi!</h2>' + (rec ? '<div class="record">🏆 Yangi rekord: ' + sp.score + ' ball</div>' : '<div class="muted small">Rekord: ' + (prev ? prev.score : sp.score) + ' ball</div>') + '</div>' +
      '<div class="res-grid"><div><b>' + sp.score + '</b><span>ball</span></div><div><b>' + sp.total + '</b><span>topilgan juft</span></div><div><b>×' + Math.min(5, sp.maxCombo) + ' (' + sp.maxCombo + ')</b><span>eng uzun kombo</span></div><div><b>' + acc + '%</b><span>aniqlik</span></div></div>' +
      (uniq.length ? '<h3>Topilgan so\'zlar</h3><div class="wordlist">' + uniq.map((w) => '<div class="wl-item' + (G.missed.has(w.id) ? ' miss' : '') + '"><span class="h">' + esc(w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(w.pinyin) + '</div><div class="u">' + esc(w.uz || w.en) + '</div></div><button class="icon-btn" data-say="' + esc(w.hanzi) + '">' + IC.spk + '</button></div>').join('') + '</div>' : '') +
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
      if (G.missed.has(w.id)) ST.box[w.id] = 1;
      else {
        ST.learned[w.id] = 1;
        ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1);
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
    if (G.cfg.online) { onlineFinished(); return; }
    const nextL = G.cfg.level && G.cfg.level < 6 && levelWords(G.cfg.level + 1).length ? G.cfg.level + 1 : null;
    let teamLine = '';
    if (G.cfg.teams) teamLine = '<p style="font-size:18px;font-weight:800;margin:8px 0 0">' + (G.scores[0] === G.scores[1] ? 'Durang! ' + G.scores[0] + ' : ' + G.scores[1] : (G.scores[0] > G.scores[1] ? '1-jamoa' : '2-jamoa') + ' g\'alaba qozondi! ' + G.scores[0] + ' : ' + G.scores[1]) + '</p>';
    const m = modal(
      '<div class="result-top"><div class="stars">' + '★'.repeat(stars) + '<span class="off">' + '★'.repeat(3 - stars) + '</span></div>' +
      '<h2>' + (acc >= 90 ? 'Ajoyib!' : acc >= 65 ? 'Yaxshi natija!' : 'Tugatdingiz!') + '</h2>' + teamLine +
      (isRecord ? '<div class="record">🏆 Yangi rekord: ' + score + ' ball</div>' : '<div class="muted small" style="margin-top:6px">Ball: ' + score + (prev ? ' · rekord: ' + prev.score : '') + '</div>') + '</div>' +
      '<div class="goal-line">' + ring(td.pairs / goal(), 46, 6) + '<div><b>Bugun: ' + td.pairs + ' / ' + goal() + ' juft</b><div class="small muted">+' + (pairs * 10 + bonus) + ' XP · 🔥 ' + streak() + ' kun ketma-ket</div></div></div>' +
      '<div class="res-grid"><div><b>' + moves + '</b><span>yurish</span></div><div><b>' + fmtTime(secs) + '</b><span>vaqt</span></div><div><b>' + pairs + '</b><span>topilgan juft</span></div><div><b>' + acc + '%</b><span>aniqlik</span></div></div>' +
      '<h3>Shu o\'yindagi so\'zlar</h3><div class="wordlist">' + G.pairs.map((w) => '<div class="wl-item' + (G.missed.has(w.id) ? ' miss' : '') + '"><span class="h">' + esc(w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(w.pinyin) + '</div><div class="u">' + esc(w.uz || w.en) + '</div></div><button class="icon-btn" data-say="' + esc(w.hanzi) + '" aria-label="Tinglash">' + IC.spk + '</button></div>').join('') + '</div>' +
      tgLine() +
      '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button>' + (nextL ? '<button class="btn" data-a="next">HSK ' + nextL + ' ga o\'tish</button>' : '') + '<button class="btn primary" data-a="again">' + IC.refresh + ' Qayta o\'ynash</button></div>', { sticky: true });
    $$('[data-say]', m.el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); G = null; go('home'); };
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
    write: { ic: '✍️', name: 'Yozish', hint: 'Iyeroglifni barmoq yoki sichqoncha bilan to\'g\'ri tartibda chizing. Xato chiziqda maslahat beriladi.' }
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
    return [];
  }
  function drillCount(kind, cfg) {
    const pool = drillPool(cfg);
    if (kind === 'tone') return pool.filter((w) => toneSyllables(w)).length;
    if (kind === 'build') { const s = new Set(); pool.forEach((w) => Array.from(w.hanzi).forEach((c) => { if (decomp(c)) s.add(c); })); return s.size; }
    if (kind === 'write') return pool.filter((w) => w.type !== 'g' && Array.from(w.hanzi).length <= 3).length;
    return pool.length;
  }
  let D = null;
  async function startDrill(kind, cfg) {
    const items = drillItems(kind, cfg);
    if (!items.length) { toast('Bu tanlovda mashq uchun mos so\'z topilmadi', 'warn'); return; }
    if (kind === 'write') {
      try { await ensureWriter([cfg.level]); } catch (e) { toast('Yozish ma\'lumotlari yuklanmadi: ' + e.message, 'bad'); return; }
    }
    D = { kind, cfg, items, i: 0, ok: 0, res: [], start: Date.now() };
    if (route().name === 'drill') render(); else go('drill');
  }
  function drillMark(w, good) {
    if (good) { ST.learned[w.id] = 1; ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1); if (ST.mistakes[w.id]) { ST.mistakes[w.id]--; if (ST.mistakes[w.id] <= 0) delete ST.mistakes[w.id]; } addActivity({ pairs: 1, xp: 5 }); }
    else { ST.box[w.id] = 1; ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; saveST(); }
  }
  function vDrill(v) {
    if (!D) { go('home'); return; }
    holdWake();
    const A = ACTS[D.kind], it = D.items[D.i];
    v.innerHTML = '<div class="drill"><div class="game-head"><button class="icon-btn" id="dX" aria-label="Chiqish">' + IC.back + '</button><div class="title"><b>' + A.ic + ' ' + A.name + '</b><span>' + (D.cfg.label || 'HSK ' + D.cfg.level) + ' · ' + (D.i + 1) + ' / ' + D.items.length + '</span></div><span class="pill2">✓ ' + D.ok + '</span></div>' +
      '<div class="progress"><i style="width:' + (D.i / D.items.length) * 100 + '%"></i></div><div id="dBody"></div></div>';
    $('#dX', v).onclick = async () => { if (D.i > 0 && !(await confirmBox('Mashqdan chiqasizmi?', 'Natija saqlanmaydi (topilgan so\'zlar hisobga olingan).', 'Chiqish'))) return; D = null; releaseWake(); history.length > 1 ? history.back() : go('home'); };
    const body = $('#dBody', v);
    ({ build: drawBuild, tone: drawTone, write: drawWrite })[D.kind](body, it);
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
    const prev = ST.best[key], rec = D.cfg.level && (!prev || acc > prev.score);
    if (rec) ST.best[key] = { score: acc, date: new Date().toISOString() };
    if (D.cfg.level) ST.lvPlayed[D.cfg.level] = 1;
    if (acc === 100) ST.perfect = (ST.perfect || 0) + 1;
    addActivity({ games: 1, xp: Math.round(acc / 10), secs: Math.round((Date.now() - D.start) / 1000) });
    const stars = acc >= 90 ? 3 : acc >= 60 ? 2 : 1;
    const m = modal('<div class="result-top"><div class="stars">' + '★'.repeat(stars) + '<span class="off">' + '★'.repeat(3 - stars) + '</span></div><h2>' + A.ic + ' ' + A.name + ': ' + ok + ' / ' + n + '</h2>' +
      (rec ? '<div class="record">🏆 Yangi rekord: ' + acc + '%</div>' : '<div class="muted small" style="margin-top:6px">Aniqlik ' + acc + '%' + (prev ? ' · rekord ' + prev.score + '%' : '') + '</div>') + '</div>' +
      '<div class="wordlist" style="margin-top:12px">' + D.res.map((r) => '<div class="wl-item' + (r.good ? '' : ' miss') + '"><span class="h">' + esc(r.w.hanzi) + '</span><div style="flex:1"><div class="p">' + esc(r.w.pinyin) + '</div><div class="u">' + esc(r.w.uz || r.w.en) + (r.note ? ' · <span class="muted">' + esc(r.note) + '</span>' : '') + '</div></div><button class="icon-btn" data-say="' + esc(r.w.hanzi) + '">' + IC.spk + '</button></div>').join('') + '</div>' +
      tgLine() +
      '<div class="actions"><button class="btn" data-a="home">Bosh sahifa</button><button class="btn primary" data-a="again">' + IC.refresh + ' Yana</button></div>', { sticky: true });
    $$('[data-say]', m.el).forEach((b) => (b.onclick = () => speakBtn(b.dataset.say)));
    const cfg = D.cfg, kind = D.kind;
    m.el.querySelector('[data-a="home"]').onclick = () => { m.close(); D = null; go('home'); };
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
    body.innerHTML = '<div class="card-ui drill-card"><div class="muted small">Qaysi ikki bo\'lakdan iborat?</div><div class="ctx han">' + ctx + '</div><div class="f-py" style="font-size:18px">' + esc(py ? py.sy : d.py || '') + '</div><div class="muted">' + esc(w.uz || w.en) + '</div>' +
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
      '<div class="muted small" style="margin-top:10px">' + esc(w.uz || w.en) + '</div>' +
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
    body.innerHTML = '<div class="card-ui drill-card"><div class="f-py" style="font-size:20px">' + esc(w.pinyin) + '</div><div class="muted">' + esc(w.uz || w.en) + '</div>' +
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

  function onMeta(extra) { let p = me() || { name: 'O\'quvchi', avatar: '🐼' }; const tn = useLocalNet() && (location.search.match(/[?&]name=([^&]+)/) || [])[1]; if (tn) p = { name: decodeURIComponent(tn), avatar: '🧪' }; return Object.assign({ pid: myPid(), name: p.name, avatar: p.avatar, host: ON && ON.role === 'host', joined: (ON && ON.joined) || Date.now() }, extra || {}); }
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
    if (changed && route().name === 'online' && ['lobby', 'connecting', 'wait', 'play', 'results'].includes(ON.phase)) softRender();
  }
  function softRender() { const el = $('#onlineView'); if (el) drawOnline(el); else if (route().name === 'online') render(); }
  function hostAnnounce() { if (isHost()) ON.net.send({ t: 'room', mode: ON.mode, setup: ON.setupInfo || null, phase: ON.phase }); }
  function onMsg(m) {
    if (!ON || !m || !m.t) return;
    switch (m.t) {
      case 'hi': if (isHost()) hostAnnounce(); break;
      case 'room': if (!isHost()) { ON.mode = m.mode; ON.setupInfo = m.setup; } softRender(); break;
      case 'closed': if (!isHost()) { toast('Xona yopildi', 'warn'); onlineLeave(); } break;
      case 'start': raceStart(m); break;
      case 'prog': ON.board[m.pid] = Object.assign(ON.board[m.pid] || {}, m); updRaceBoard(); if (isHost()) raceCheckEnd(); break;
      case 'end': raceEnd(m); break;
      case 'q': quizShowQ(m); break;
      case 'ans': if (isHost()) quizAnswer(m); break;
      case 'rev': if (!isHost()) quizReveal(m); break;
      case 'final': if (!isHost()) quizFinal(m); break;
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
    } else quizStart(pool);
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
      const others = shuffle(pool.filter((x) => x.id !== w.id && x.hanzi !== w.hanzi && fold(x.uz || x.en) !== fold(w.uz || w.en))).slice(0, 3);
      const opts = shuffle([w].concat(others));
      return { w, k, opts, correct: opts.indexOf(w) };
    }), score: {}, answers: {}, dur: s.qsec * 1000 };
    ON.phase = 'quiz'; quizNext();
  }
  function quizNext() {
    const Q = ON.quiz; Q.i++;
    if (Q.i >= Q.qs.length) { const board = quizBoard(); ON.phase = 'final'; ON.net.send({ t: 'final', board }); ON.finalBoard = board; addActivity({ games: 1, xp: 10 }); render(); return; }
    const q = Q.qs[Q.i]; Q.answers = {}; Q.sentAt = Date.now();
    const prompt = q.k === 'h2m' ? { hanzi: q.w.hanzi, pinyin: q.w.pinyin } : q.k === 'm2h' ? { text: q.w.uz || q.w.en } : { say: q.w.hanzi };
    const opts = q.opts.map((o) => (q.k === 'h2m' ? (o.uz || o.en) : o.hanzi));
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
    return Object.entries(Q.score).map(([pid, s]) => { const p = ON.people.find((x) => x.pid === pid) || s.who || { name: '…', avatar: '👤' }; return { pid, name: p.name, avatar: p.avatar, pts: s.pts, ok: s.ok }; }).sort((a, b) => b.pts - a.pts);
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
    const msg = { t: 'rev', i: Q.i, n: Q.qs.length, correct: q.correct, res, board: board.slice(0, 10), full: board.map((b, i) => ({ pid: b.pid, rank: i + 1, pts: b.pts })), dist, word: { hanzi: q.w.hanzi, pinyin: q.w.pinyin, uz: q.w.uz || q.w.en } };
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
  function quizFinal(m) { ON.phase = 'final'; ON.finalBoard = m.board; addActivity({ games: 1, xp: 10 }); render(); }
  function quizSend(c) {
    if (!ON || ON.myAns != null || ON.phase !== 'q') return;
    ON.myAns = c;
    ON.net.send({ t: 'ans', pid: myPid(), i: ON.q.i, c, ms: Date.now() - ON.qAt });
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    softRender();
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
        (isHost() ? '<div class="row" style="margin-top:14px"><button class="btn primary lg" id="qAgain" style="flex:1">' + IC.refresh + ' Yangi viktorina</button></div>' : '') + tgLine();
      bindX();
      const qa = $('#qAgain', el); if (qa) qa.onclick = () => { ON.phase = 'lobby'; ON.quiz = null; hostAnnounce(); hostStart(); };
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
      '<div class="card-ui"><h3>➕ Xona ochish</h3><div class="act-grid two" id="oModes">' + Object.entries(OMODES).map(([k, m]) => '<button class="act" data-k="' + k + '"><span class="ai">' + m.ic + '</span><b>' + m.name + '</b></button>').join('') + '</div><p class="small muted" id="oHint" style="margin:10px 0"></p>' +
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
      $('#fPairs', el).classList.toggle('hidden', st.mode !== 'race');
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
      const s = { mode: st.mode, level: L, lessons, pairs: +$('#oPairs', el).value, limit: +$('#oPairs', el).value >= 12 ? 150 : 90, qn: +$('#oQn', el).value, qsec: +$('#oQs', el).value };
      const n = selectPool({ level: L, lessons, types: { w: true, n: false, g: false }, mode: 'meaning' }).length;
      if (n < (s.mode === 'race' ? s.pairs : 4)) return toast('Bu darsda so\'z yetarli emas (' + n + ' ta)', 'warn');
      const c = String(Math.floor(1000 + Math.random() * 9000));
      onlineJoin(c, 'host', s).then(() => { if (!ON) return; ON.mode = s.mode; ON.setupInfo = OMODES[s.mode].name + ' · HSK ' + L + (lessons.length ? ', ' + lessons[0] + '-' + lessonWord(L) : '') + ' · ' + (s.mode === 'race' ? s.pairs + ' juft' : s.qn + ' savol, ' + s.qsec + ' s'); ON.net.track(onMeta()); hostAnnounce(); softRender(); });
    };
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
      '<div class="card-ui"><h3>Darajadan takrorlash</h3><p class="muted small">Tanlangan darajadan 20 ta tasodifiy so\'z kartochka ko\'rinishida.</p><div class="row" style="margin-top:12px"><select class="input" id="rLv" style="width:auto">' + LEVELS.filter((L) => levelWords(L).length).map((L) => '<option value="' + L + '">HSK ' + L + '</option>').join('') + '</select><button class="btn" id="rLvGo">Boshlash</button></div></div>' +
      '</div>' +
      '<div class="card-ui" style="margin-top:14px"><h3>Yodlash qutilari (Leitner)</h3><p class="muted small" style="margin-top:4px">Har to\'g\'ri topilgan so\'z keyingi qutiga o\'tadi, xato qilingani 1-qutiga qaytadi.</p><div class="leit" style="margin-top:10px">' + boxes.map((n, i) => '<div><b>' + n + '</b><span>' + (i + 1) + '-quti</span></div>').join('') + '</div></div>' +
      '<div class="section-title"><h3>Xato so\'zlar ro\'yxati</h3>' + (mids.length ? '<button class="btn sm danger" id="rClr">Ro\'yxatni tozalash</button>' : '') + '</div>' +
      '<div class="vlist">' + (mids.length ? mids.slice(0, 200).map((id) => { const w = byId.get(id); return '<div class="vrow"><div class="h">' + esc(w.hanzi) + '</div><div class="m"><div><b>' + esc(w.pinyin) + '</b><span class="u">' + esc(w.uz || w.en) + '</span></div><div class="tags"><span class="badge gray">HSK ' + w.level + '</span><span class="badge" style="background:var(--bad-soft);color:var(--bad)">xato: ' + ST.mistakes[id] + '</span></div></div><div class="acts"><button data-say="' + esc(w.hanzi) + '">' + IC.spk + '</button></div></div>'; }).join('') : '<div class="empty">Bo\'sh</div>') + '</div>';
    const rg = $('#rGame', v); rg.onclick = () => startGame({ ids: mids, level: null, lessons: [], types: { w: true, n: true, g: true }, mode: S.mode === 'listen' ? 'meaning' : S.mode, size: S.size, teams: false, mistakesOnly: true, label: 'Xato so\'zlar' });
    $('#rFlash', v).onclick = () => { FL = { list: shuffle(mids).slice(0, 20), i: 0, known: 0, flipped: false, title: 'Xato so\'zlar' }; render(); };
    $('#rLvGo', v).onclick = () => { const L = +$('#rLv', v).value; FL = { list: shuffle(levelWords(L).filter((w) => w.uz || w.en)).slice(0, 20).map((w) => w.id), i: 0, known: 0, flipped: false, title: 'HSK ' + L }; render(); };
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
      '<div class="face b2"><div class="f-han" style="font-size:44px">' + esc(w.hanzi) + '</div><div class="f-py" style="font-size:20px">' + esc(w.pinyin) + '</div><div class="f-uz" style="font-size:22px;margin-top:14px">' + esc(w.uz || '') + '</div><div class="f-en" style="font-size:15px">' + esc(w.en || '') + '</div></div></div></div>' +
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
      if (ok) { addActivity({ pairs: 1, xp: 5 }); FL.known++; ST.box[w.id] = Math.min(5, (ST.box[w.id] || 0) + 1); if (ST.mistakes[w.id]) { ST.mistakes[w.id]--; if (ST.mistakes[w.id] <= 0) delete ST.mistakes[w.id]; } ST.learned[w.id] = 1; }
      else { ST.box[w.id] = 1; ST.mistakes[w.id] = (ST.mistakes[w.id] || 0) + 1; }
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
      '<div class="section-title" style="margin-top:4px"><h2>Sozlamalar</h2></div>' +
      '<div class="grid2">' +
      '<div class="card-ui"><h3>Ko\'rinish</h3>' +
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
      '<div class="card-ui"><h3>🔔 Kunlik eslatma</h3><p class="small muted" style="margin:8px 0 4px">Ixtiyoriy. Belgilangan vaqtgacha mashq qilmagan bo\'lsangiz, eslatadi.</p>' +
      '<label class="switch"><div><div class="t">Eslatmani yoqish</div></div><span class="toggle"><input type="checkbox" id="remOn"><span></span></span></label>' +
      '<label class="field" style="margin-top:8px">Vaqt<input type="time" class="input" id="remT" style="max-width:160px"></label>' +
      '<p class="small" id="remS" style="margin:10px 0 0"></p></div>' +
      '<div class="card-ui"><h3>✈️ Telegram kanal</h3><p class="small muted" style="margin:8px 0 12px">Har kuni yangi HSK so\'zlari, misollar va kechki viktorina.</p><a class="btn primary" href="' + TG_URL + '" target="_blank" rel="noopener">@xiaogou_hsk kanaliga o\'tish</a></div>' +
      '<div class="card-ui"><h3>Lug\'at ma\'lumotlari</h3><p class="small muted" style="margin:8px 0 12px">TXT/JSON import va eksport, so\'z bazasini tiklash.</p><button class="btn" id="goData">' + IC.up + ' Ma\'lumotlar bo\'limi</button></div>' +
      '<div class="card-ui"><h3>Statistika (' + esc(me() ? me().name : '') + ')</h3><p class="small muted" style="margin:8px 0 12px">' + ST.games + ' ta o\'yin, ' + Object.keys(ST.learned).length + ' ta o\'rganilgan juft, ' + Object.keys(ST.best).length + ' ta rekord, ' + mistakeIds().length + ' ta xato so\'z.</p>' +
      '<div class="row"><button class="btn danger" id="stClr">Statistikani tozalash</button></div>' +
      (ST.history.length ? '<h3 style="margin-top:16px">So\'nggi o\'yinlar</h3><div class="wordlist">' + ST.history.slice(0, 12).map((h) => '<div class="wl-item"><div style="flex:1"><b>' + (h.level ? 'HSK ' + h.level : 'Aralash') + '</b> · ' + (SIZES[h.size] ? SIZES[h.size].name : '') + ' · ' + (MODES[h.mode] ? MODES[h.mode].short : '') + '<div class="small muted">' + new Date(h.d).toLocaleString() + '</div></div><div class="small">' + h.moves + ' yurish · ' + fmtTime(h.secs) + ' · ' + h.acc + '%</div></div>').join('') + '</div>' : '') +
      '</div></div>' +
      '<p class="small muted" style="text-align:center;margin-top:20px">HSK Xotira O\'yini · baza ' + esc(window.HSK_BASE.version) + ' · ' + words.length + ' so\'z</p>';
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
    remOn.onchange = async () => { await setReminder(remOn.checked, remT.value); remUpd(); if (remOn.checked) toast('Eslatma har kuni ' + remT.value + ' da', 'ok'); };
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
    if (!P.active) { render(); await newProfile(true); }
    render();
    syncReminder(); scheduleReminder();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') scheduleReminder(); });
  }
  window.HSKApp = { get ON() { return ON; }, onlineJoin, hostStart, quizSend, get words() { return words; }, get G() { return G; }, get D() { return D; }, startDrill, toneSyllables, decomp, drillNext, startGame, selectPool, parseTXT, parseJSON, applyImport, flip };
  boot();
})();
