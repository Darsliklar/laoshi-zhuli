/* ============================================================================
   Laoshi Zhuli — umumiy yordamchilar: Firebase, kirish (auth), UI komponentlar
   Kerak: shared/i18n.js, ../config.js (window.CI_CONFIG), firebase compat SDK
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI;
const CFG = CI.cfg = window.CI_CONFIG || {};
/* Katta ekranda <html> zoom qilinadi (core.css). Koordinatalarni CSS px ga o'tkazish uchun. */
CI.zf = () => { const z = parseFloat(getComputedStyle(document.documentElement).zoom); return z > 0 ? z : 1; };
CI.root = (document.currentScript && document.currentScript.src || '').replace(/shared\/app\.js.*$/, '');
if(CFG.institute) Object.keys(CFG.institute).forEach(l => { if(CFG.institute[l] && CI.D[l]) CI.D[l]['inst.name'] = CFG.institute[l]; });

/* ---------------------------------------------------------------- yordamchilar */
CI.$  = s => document.querySelector(s);
CI.$$ = s => [...document.querySelectorAll(s)];
CI.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Inline onclick ichiga xavfsiz satr: JS satri + HTML-escape */
CI.jsq = s => CI.esc(JSON.stringify(String(s == null ? '' : s)));
CI.rid = n => Array.from({length:n||10}, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*31)]).join('');
CI.CODE_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
CI.newCode = () => Array.from({length:6}, () => CI.CODE_ALPHA[Math.floor(Math.random()*CI.CODE_ALPHA.length)]).join('');
CI.sha = async text => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,'0')).join('');
};
/* O'quvchi kodi xeshi — eski Hanzi moduli bilan bir xil formula (ko'chirishda mos keladi) */
CI.codeHash = (gid, code) => CI.sha(gid + ':' + String(code||'').trim().toUpperCase());
/* 🔐 O'quvchi kodini server tekshiradi (rest-osbot /code/check): bir IP dan 15 daqiqada 10 xato → 15 daqiqa blok.
   Natija: {g, s, n, h} yoki null (noto'g'ri). Blokda xato tashlanadi (xabari tayyor). Server javob bermasa — eski usul
   (Firebase'dagi ochiq indeks; qoidalar yopilgach u ham ishlamaydi). */
CI.CODE_URL = 'https://rest-osbot.narzullayevumidjon976.workers.dev/code/check';
CI.codeLeft = null;
CI.codeBlockedMsg = w => { const m = Math.max(1, Math.ceil((+w || 900) / 60));
  return ({ ru: `⏳ Слишком много неверных попыток. Попробуйте через ${m} мин.`, en: `⏳ Too many wrong attempts. Try again in ${m} min.`, zh: `⏳ 错误次数过多，请 ${m} 分钟后再试。` })[CI.lang] || `⏳ Juda ko'p noto'g'ri urinish. ${m} daqiqadan keyin qayta urinib ko'ring.`; };
CI.codeBad = base => { const n = CI.codeLeft; if(n == null || n > 7) return base;   // 3 xatodan keyin ogohlantiriladi
  return base + ' ' + (({ ru: `(осталось попыток: ${n})`, en: `(${n} attempts left)`, zh: `（还剩 ${n} 次）` })[CI.lang] || `(yana ${n} ta urinish qoldi)`); };
CI.checkCode = async (code, gid) => {
  code = String(code || '').trim().toUpperCase(); CI.codeLeft = null;
  let j = null;
  try{
    const r = await fetch(CI.CODE_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gid ? { code, gid } : { code }), signal: AbortSignal.timeout(12000) });
    j = await r.json();
  }catch(e){ j = null; }
  if(j){
    if(j.blocked){ const e = new Error(CI.codeBlockedMsg(j.wait)); e.blocked = true; throw e; }
    if(j.ok) return { g: j.g, s: j.s, n: j.n || '', h: j.h };
    CI.codeLeft = j.left != null ? j.left : null;
    return null;
  }
  let g = gid;
  if(!g){ const c = (await CI.db.ref('codes/' + (await CI.sha('code:' + code))).once('value')).val(); g = c && c.g; }
  if(!g) return null;
  const h = await CI.codeHash(g, code); const r = (await CI.db.ref('roster/' + g + '/' + h).once('value')).val();
  return r && r.s ? { g, s: r.s, n: r.n || '', h } : null;
};
CI.pill = (cls, txt) => `<span class="pill ${cls}">${txt}</span>`;
CI.ls = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} },
  json(k, def){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; }catch(e){ return def; } }
};
/* Qurilma identifikatori (bitta telefondan bir necha o'quvchi belgilansa, laoshi ko'radi) */
CI.deviceId = () => { let d = CI.ls.get('ci.dev'); if(!d){ d = CI.rid(12); CI.ls.set('ci.dev', d); } return d; };

CI.downloadFile = (name, text, mime) => {
  const blob = text instanceof Blob ? text : new Blob([text], {type: mime || 'text/plain;charset=utf-8'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
};
CI.csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
CI.toCsv = rows => '﻿' + rows.map(r => r.map(CI.csvCell).join(',')).join('\r\n');
CI.safeName = s => String(s||'file').replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/-+/g,'-').slice(0, 80);
/* Tashqi skriptni kerak bo'lganda yuklash */
CI.loadScript = src => new Promise((ok, fail) => {
  if(document.querySelector(`script[data-src="${src}"]`)) return ok();
  const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = () => fail(new Error('load ' + src));
  document.head.appendChild(s);
});
/* Excel (.xlsx) — SheetJS faqat yuklab olishda yuklanadi (telefonlar uchun yengil) */
CI.downloadXlsx = async (name, sheets) => {
  if(!window.XLSX){ try{ await CI.loadScript(CI.root + 'shared/vendor/xlsx.full.min.js'); }catch(e){} }
  if(!window.XLSX){ const first = sheets[0]; return CI.downloadFile(name.replace(/\.xlsx$/,'.csv'), CI.toCsv(first.rows), 'text/csv;charset=utf-8'); }
  const wb = XLSX.utils.book_new();
  sheets.forEach(s => { const ws = XLSX.utils.aoa_to_sheet(s.rows); if(s.cols) ws['!cols'] = s.cols.map(w => ({wch:w}));
    XLSX.utils.book_append_sheet(wb, ws, String(s.name||'Sheet').replace(/[\\/?*[\]:]/g,' ').slice(0,31)); });
  XLSX.writeFile(wb, name);
};
CI.copy = (text, btn) => {
  const ok = () => { if(btn){ const o = btn.innerHTML; btn.innerHTML = CI.t('c.copied'); setTimeout(() => btn.innerHTML = o, 1500); } else CI.toast(CI.t('c.copied'), 'ok'); };
  if(navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, () => prompt('', text));
  else { prompt('', text); }
};
/* Sahifa manzili (papka) — QR va havolalar uchun */
CI.here = () => location.origin + location.pathname.replace(/[^/]*$/, '');
CI.siteRoot = () => new URL(CI.root || './', location.href).href;

/* ---------------------------------------------------------------- QR (qrcode-generator, MIT) */
CI.qrSvg = (text, opts) => {
  opts = opts || {};
  if(!window.qrcode) return `<div class="muted">QR?</div>`;
  const q = qrcode(0, opts.ecc || 'M'); q.addData(text, 'Byte'); q.make();
  const n = q.getModuleCount(), m = opts.margin == null ? 2 : opts.margin, s = n + m*2;
  let d = '';
  for(let r=0; r<n; r++) for(let c=0; c<n; c++) if(q.isDark(r, c)) d += `M${c+m} ${r+m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" ${opts.size?`width="${opts.size}" height="${opts.size}"`:''}>
    <rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="${opts.color||'#111'}"/></svg>`;
};
CI.qrPng = (text, px) => new Promise(res => {
  const svg = CI.qrSvg(text, {size: px || 512});
  const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = px || 512;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/png')); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});

/* ---------------------------------------------------------------- toast, modal, menyu */
CI.toast = (msg, type, ms) => {
  let box = CI.$('.toasts'); if(!box){ box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const el = document.createElement('div'); el.className = 'toast ' + (type||''); el.textContent = msg; box.appendChild(el);
  setTimeout(() => el.remove(), ms || 2600);
};
/* CI.modal({title, html, actions:[{label, cls, fn(close) }], wide, onClose}) → close() */
CI.modal = o => {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" style="${o.wide?'max-width:920px':''}" role="dialog" aria-modal="true">
    ${o.title?`<h2>${o.title}</h2>`:''}<div class="m-body">${o.html||''}</div>
    <div class="m-act">${(o.actions||[{label:CI.t('c.close'), cls:'btn-ghost'}]).map((a,i)=>`<button class="${a.cls||'btn-p'}" data-i="${i}">${a.label}</button>`).join('')}</div></div>`;
  const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); o.onClose && o.onClose(); };
  const onKey = e => { if(e.key === 'Escape') close(); };
  bg.addEventListener('click', e => { if(e.target === bg && !o.sticky) close(); });
  bg.querySelectorAll('.m-act button').forEach(b => b.onclick = () => { const a = (o.actions||[])[+b.dataset.i]; if(!a || !a.fn) return close(); const r = a.fn(close, bg); if(r !== false && !a.keep) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(bg);
  const f = bg.querySelector('input,textarea,select'); if(f) setTimeout(() => f.focus(), 30);
  return { close, el: bg };
};
CI.confirm = (msg, opts) => new Promise(res => {
  opts = opts || {};
  CI.modal({ title: opts.title || CI.t('c.confirm'), html: `<p style="white-space:pre-line">${msg}</p>`, onClose: () => res(false),
    actions: [{label: CI.t('c.cancel'), cls:'btn-ghost'}, {label: opts.ok || CI.t('c.yes'), cls: opts.danger ? 'btn-red' : 'btn-p', fn: close => { res(true); }}] });
});
CI.prompt = (title, def, opts) => new Promise(res => {
  opts = opts || {}; let done = false;
  CI.modal({ title, html: `${opts.hint?`<p class="muted">${opts.hint}</p>`:''}<input id="ci-prompt" value="${CI.esc(def||'')}" ${opts.type?`type="${opts.type}"`:''}>`,
    onClose: () => { if(!done) res(null); },
    actions: [{label: CI.t('c.cancel'), cls:'btn-ghost'}, {label: CI.t('c.ok'), cls:'btn-p', fn: () => { done = true; res(CI.$('#ci-prompt').value); }}] });
  setTimeout(() => { const i = CI.$('#ci-prompt'); if(i) i.addEventListener('keydown', e => { if(e.key === 'Enter'){ done = true; res(i.value); i.closest('.modal-bg').remove(); } }); }, 40);
});
CI.menuHtml = (id, items) => `<div class="menu"><button class="btn-ghost btn-sm menu-btn" onclick="CI.toggleMenu(event,'${id}')" aria-label="${CI.t('c.more')}">⋯</button>
  <div class="menu-pop hidden" id="${id}">${items.filter(Boolean).map(it => `<button class="menu-item ${it.danger?'danger':''}" onclick="CI.closeMenus();${CI.esc(it.fn)}">${it.label}</button>`).join('')}</div></div>`;
CI.closeMenus = () => CI.$$('.menu-pop').forEach(p => p.classList.add('hidden'));
/* Menyu ekranga nisbatan (position:fixed) ochiladi — jadval yoki kartochka ichida kesilib qolmasligi uchun */
CI.toggleMenu = (ev, id) => {
  ev.stopPropagation();
  const el = document.getElementById(id); if(!el) return;
  const was = !el.classList.contains('hidden'); CI.closeMenus(); if(was) return;
  el.classList.remove('hidden');
  const r = ev.currentTarget.getBoundingClientRect();
  el.style.position = 'fixed'; el.style.left = 'auto'; el.style.bottom = 'auto';
  const z = CI.zf();
  el.style.right = Math.max(8, (window.innerWidth - r.right) / z) + 'px';
  const h = el.offsetHeight * z, below = window.innerHeight - r.bottom;
  el.style.top = (below < h + 12 && r.top > h + 12 ? r.top - h - 6 : r.bottom + 6) / z + 'px';
  if(el.getBoundingClientRect().left < 8){ el.style.right = 'auto'; el.style.left = '8px'; }
};
window.addEventListener('scroll', () => CI.closeMenus(), true);
window.addEventListener('resize', () => CI.closeMenus());
document.addEventListener('click', e => { if(!e.target.closest('.menu')) CI.closeMenus(); });

/* Sarlavha: logo + nom + til + (foydalanuvchi) */
CI.topbar = o => {
  o = o || {};
  return `<header class="topbar">
    <a class="tb-home" href="${CI.root || '../'}kabinet/" title="${CI.t('c.home')}">
      <img class="tb-logo" src="${CI.root}shared/logo.svg" alt="">
      <div class="tb-title"><b>${o.title || CI.t('app.name')}</b><small>${o.sub || CI.t('inst.name')}</small></div></a>
    <div class="tb-act">${CI.profile ? `<a class="btn btn-ghost" href="${CI.root}kabinet/">⌂ ${({uz:"Kabinet",ru:"Кабинет",en:"Workspace",zh:"工作台"})[CI.lang]}</a>` : ""}${o.right || ''}${CI.langSwitcher()}</div></header>`;
};
CI.bg = () => { if(!CI.$('.ci-bg')){ const d = document.createElement('div'); d.className = 'ci-bg'; document.body.prepend(d); } };

/* ---------------------------------------------------------------- Firebase */
CI.fbReady = !!(CFG.firebase && CFG.firebase.apiKey && CFG.firebase.databaseURL);
CI.db = null; CI.auth = null; CI.user = null; CI.profile = null;
CI.initFirebase = () => {
  if(!CI.fbReady || CI.db) return !!CI.db;
  if(!window.firebase) return false;
  if(!firebase.apps.length) firebase.initializeApp(CFG.firebase);
  CI.db = firebase.database();
  if(firebase.auth) CI.auth = firebase.auth();
  if(CFG.emulator){ // tools/ ichidagi testlar uchun
    CI.db.useEmulator(CFG.emulator.host || '127.0.0.1', CFG.emulator.dbPort || 9000);
    if(CI.auth && CFG.emulator.authPort) CI.auth.useEmulator(`http://${CFG.emulator.host||'127.0.0.1'}:${CFG.emulator.authPort}`);
  }
  return true;
};
CI.serverNow = () => firebase.database.ServerValue.TIMESTAMP;
/* Jonli ulanishdan mustaqil o'qish (REST). Ba'zi tarmoqlarda (VPN, antivirus, proksi) Firebase'ning doimiy ulanishi
   yozishni o'tkazadi, lekin jonli yangilanishlarni yetkazmaydi — shunda panellar ma'lumotni shu yo'l bilan ham tekshiradi. */
CI.restGet = async path => {
  const base = CFG.emulator ? `http://${CFG.emulator.host || '127.0.0.1'}:${CFG.emulator.dbPort || 9000}` : CFG.firebase.databaseURL.replace(/\/+$/, '');
  const qs = []; if(CFG.emulator) qs.push('ns=' + (CFG.firebase.projectId + '-default-rtdb'));
  if(CI.user) qs.push('auth=' + encodeURIComponent(await CI.user.getIdToken()));
  const r = await fetch(base + '/' + path + '.json' + (qs.length ? '?' + qs.join('&') : ''), { cache: 'no-store' });
  if(!r.ok) throw new Error('REST ' + r.status);
  return r.json();
};
/* Kalitlar tartibidan qat'i nazar taqqoslash uchun */
CI.stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, kk) => (o[kk] = x[kk], o), {}) : x);
/* Ulanish holati belgisi (sarlavhada) */
CI.connected = null;
CI.watchConnection = () => {
  if(CI._connW || !CI.db) return; CI._connW = true;
  CI.db.ref('.info/connected').on('value', s => { CI.connected = !!s.val(); CI.$$('.ci-conn').forEach(el => upd(el)); });
  const upd = el => { el.className = 'ci-conn ' + (CI.connected ? 'on' : 'off'); el.title = CI.t(CI.connected ? 'conn.on' : 'conn.off'); };
};
CI.connBadge = () => { CI.watchConnection(); return `<span class="ci-conn ${CI.connected ? 'on' : CI.connected === false ? 'off' : ''}" title="${CI.esc(CI.t(CI.connected ? 'conn.on' : 'conn.off'))}"></span>`; };
CI.errMsg = e => {
  const c = (e && (e.code || e.message) || '') + '';
  if(/PERMISSION_DENIED|permission/i.test(c)) return CI.t('c.denied');
  if(/network|unavailable|offline/i.test(c)) return CI.t('c.netErr');
  return (e && e.message) || String(e);
};
CI.isAdmin = () => !!(CI.profile && CI.profile.role === 'admin');
CI.me = () => CI.user && CI.user.uid;
CI.myName = () => (CI.profile && CI.profile.name) || (CI.user && CI.user.email) || '';

/* Jurnalga yozish (xato bo'lsa ham asosiy amal to'xtamaydi) */
CI.log = (action, info) => {
  if(!CI.db || !CI.user) return Promise.resolve();
  const rec = Object.assign({ at: CI.serverNow(), action, byUid: CI.me(), byName: CI.myName(), byEmail: CI.user.email || '' }, info || {});
  CI.auditMirror(action, info);
  return CI.db.ref('logs').push(rec).catch(e => console.warn('log', e));
};
/* 📜 Har bir amal o'chirib bo'lmaydigan jurnalga ham yoziladi (Supabase audit_log, hash-zanjir).
   Laoshi kimligi serverda sessiyadan aniqlanadi. Internet bo'lmasa navbatda turadi va keyingi safar yuboriladi. */
CI.auditMirror = (action, info) => {
  if(CFG.emulator) return;
  const i = Object.assign({}, info || {});
  const g = i.groupId && CI.G && CI.G.groups && CI.G.groups[i.groupId];
  const now = Date.now(); const item = { u: CI.me(), clientAt: now, a: action, t: i.targetName || i.title || null, g: g ? g.name : (i.groupName || null), d: Object.assign(i, { clientAt: Date.now(), page: location.pathname.split('/').slice(-2, -1)[0] || '' }) };
  delete item.d.targetName;
  let q = []; try{ q = JSON.parse(localStorage.getItem('lz.auditq') || '[]'); }catch(e){}
  q.push(item); q = q.slice(-200);
  try{ localStorage.setItem('lz.auditq', JSON.stringify(q)); }catch(e){}
  CI.auditFlush();
};
CI.auditFlush = async () => {
  if(CFG.emulator) return;
  if(CI._auditBusy || !CI.user) return; CI._auditBusy = true;
  try{
    if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js');
    for(;;){
      let q = []; try{ q = JSON.parse(localStorage.getItem('lz.auditq') || '[]'); }catch(e){}
      const k = q.findIndex(x => !x.u || x.u === CI.me());   // boshqa laoshining navbatdagi yozuvi uning o'zi kirganda yuboriladi
      if(k < 0) break;
      const it = q[k];
      await CI.sbRpc('t_audit_add', { p_action: String(it.a).replace(/[^a-zA-Z0-9_.]/g, '_').slice(0, 60) || 'x', p_target: it.t, p_grp: it.g, p_details: it.d });
      q = JSON.parse(localStorage.getItem('lz.auditq') || '[]'); const j = q.findIndex(x => x.clientAt === it.clientAt && x.a === it.a && x.u === it.u); q.splice(j >= 0 ? j : 0, 1); localStorage.setItem('lz.auditq', JSON.stringify(q));
    }
  }catch(e){ console.warn('audit', e && e.message); }
  CI._auditBusy = false;
};
/* Korzinka */
CI.trashPut = (kind, ownerUid, title, payload, extra) => {
  const id = CI.rid(12);
  return CI.db.ref('trash/' + (ownerUid || CI.me()) + '/' + id).set(Object.assign({ kind, title: title||'', payload: JSON.stringify(payload||null),
    deletedAt: Date.now(), deletedBy: CI.me(), deletedByName: CI.myName() }, extra || {})).then(() => id);
};

/* ---------------------------------------------------------------- Kirish (laoshi/admin) */
CI.add({
uz:{
  'auth.title':'Laoshi kirishi', 'auth.email':'Email', 'auth.pass':'Parol', 'auth.login':'Kirish', 'auth.logout':'Chiqish',
  'auth.forgot':'Parolni unutdingizmi?', 'auth.resetSent':"Parolni tiklash havolasi emailingizga yuborildi.",
  'auth.noAccount':"Hisob faqat administrator tomonidan ochiladi. Administratorga murojaat qiling.",
  'auth.boot.title':'Administrator hisobini yaratish', 'auth.boot.text':"Tizimda hali hech kim yo'q. Bu forma faqat bir marta chiqadi: shu yerda yaratilgan hisob administrator bo'ladi.",
  'auth.boot.btn':'Administratorni yaratish', 'auth.name':'Ism-familiya', 'auth.pass2':'Parol (kamida 10 belgi, kichik harf va raqam)',
  'auth.restricted':'Hisobingiz cheklangan', 'auth.restrictedText':"Administrator hisobingizni vaqtincha cheklagan. Unga murojaat qiling.",
  'auth.noProfile':"Bu email uchun laoshi profili topilmadi. Administratorga murojaat qiling.",
  'auth.e.wrong':"Email yoki parol noto'g'ri.", 'auth.e.many':"Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.",
  'auth.e.email':"Email noto'g'ri yozilgan.", 'auth.e.weak':"Parol kamida 10 belgi bo'lsin, ichida kichik lotin harfi va raqam bo'lsin.", 'auth.e.inuse':"Bu email allaqachon band.",
  'auth.e.net':"Internet aloqasini tekshiring.", 'auth.e.fields':"Barcha maydonlarni to'ldiring.",
  'auth.changePass':'Parolni almashtirish', 'auth.curPass':'Joriy parol', 'auth.newPass':'Yangi parol', 'auth.newPass2':'Yangi parol (takror)',
  'auth.e.hint':"Katta-kichik harf va klaviatura tilini tekshiring yoki parolni tiklash havolasini bosing. Ko'p xatodan keyin kirish vaqtincha cheklanadi.", 'auth.e.mismatch':'Yangi parollar mos emas.', 'auth.passChanged':'Parol almashtirildi.',
  'conn.on':'Jonli ulanish bor', 'conn.off':"Jonli ulanish yo'q — ma'lumot har bir necha soniyada yangilanadi",
  'setup.title':'Firebase sozlanmagan', 'setup.text':"Sayt ishlashi uchun <code>config.js</code> fayliga Firebase sozlamalarini yozing. Qadam-baqadam ko'rsatma: <b>QOLLANMA.md → 2-bo'lim</b>."
},
ru:{
  'auth.title':'Вход для преподавателя', 'auth.email':'Email', 'auth.pass':'Пароль', 'auth.login':'Войти', 'auth.logout':'Выйти',
  'auth.forgot':'Забыли пароль?', 'auth.resetSent':'Ссылка для сброса пароля отправлена на ваш email.',
  'auth.noAccount':'Учётные записи создаёт только администратор. Обратитесь к нему.',
  'auth.boot.title':'Создание учётной записи администратора', 'auth.boot.text':'В системе ещё нет пользователей. Эта форма появляется только один раз: созданная здесь учётная запись станет администратором.',
  'auth.boot.btn':'Создать администратора', 'auth.name':'Имя и фамилия', 'auth.pass2':'Пароль (не менее 10 символов, строчная буква и цифра)',
  'auth.restricted':'Учётная запись ограничена', 'auth.restrictedText':'Администратор временно ограничил вашу учётную запись. Обратитесь к нему.',
  'auth.noProfile':'Профиль преподавателя для этого email не найден. Обратитесь к администратору.',
  'auth.e.wrong':'Неверный email или пароль.', 'auth.e.many':'Слишком много попыток. Попробуйте позже.',
  'auth.e.email':'Email указан неверно.', 'auth.e.weak':'Пароль: не менее 10 символов, включая строчную латинскую букву и цифру.', 'auth.e.inuse':'Этот email уже занят.',
  'auth.e.net':'Проверьте подключение к интернету.', 'auth.e.fields':'Заполните все поля.',
  'auth.changePass':'Сменить пароль', 'auth.curPass':'Текущий пароль', 'auth.newPass':'Новый пароль', 'auth.newPass2':'Новый пароль (повтор)',
  'auth.e.hint':'Проверьте регистр и раскладку клавиатуры или восстановите пароль по ссылке ниже. После многих ошибок вход временно ограничивается.', 'auth.e.mismatch':'Новые пароли не совпадают.', 'auth.passChanged':'Пароль изменён.',
  'conn.on':'Живое соединение есть', 'conn.off':'Нет живого соединения — данные обновляются каждые несколько секунд',
  'setup.title':'Firebase не настроен', 'setup.text':'Чтобы сайт заработал, впишите настройки Firebase в файл <code>config.js</code>. Пошаговая инструкция: <b>QOLLANMA.md → раздел 2</b>.'
},
en:{
  'auth.title':'Teacher sign-in', 'auth.email':'Email', 'auth.pass':'Password', 'auth.login':'Sign in', 'auth.logout':'Sign out',
  'auth.forgot':'Forgot password?', 'auth.resetSent':'A password reset link has been sent to your email.',
  'auth.noAccount':'Accounts are created only by an administrator. Please contact them.',
  'auth.boot.title':'Create the administrator account', 'auth.boot.text':'There are no users yet. This form appears only once: the account created here becomes the administrator.',
  'auth.boot.btn':'Create administrator', 'auth.name':'Full name', 'auth.pass2':'Password (10+ characters, a lowercase letter and a digit)',
  'auth.restricted':'Your account is restricted', 'auth.restrictedText':'An administrator has temporarily restricted your account. Please contact them.',
  'auth.noProfile':'No teacher profile was found for this email. Please contact the administrator.',
  'auth.e.wrong':'Wrong email or password.', 'auth.e.many':'Too many attempts. Please try again later.',
  'auth.e.email':'The email address is invalid.', 'auth.e.weak':'The password must be at least 10 characters, with a lowercase letter and a digit.', 'auth.e.inuse':'This email is already in use.',
  'auth.e.net':'Check your internet connection.', 'auth.e.fields':'Please fill in all fields.',
  'auth.changePass':'Change password', 'auth.curPass':'Current password', 'auth.newPass':'New password', 'auth.newPass2':'New password (again)',
  'auth.e.hint':'Check capitals and keyboard layout, or reset the password with the link below. Too many errors temporarily limit sign-in.', 'auth.e.mismatch':'The new passwords do not match.', 'auth.passChanged':'Password changed.',
  'conn.on':'Live connection active', 'conn.off':'No live connection — data refreshes every few seconds',
  'setup.title':'Firebase is not configured', 'setup.text':'To make the site work, put your Firebase settings into <code>config.js</code>. Step-by-step guide: <b>QOLLANMA.md → section 2</b>.'
},
zh:{
  'auth.title':'教师登录', 'auth.email':'邮箱', 'auth.pass':'密码', 'auth.login':'登录', 'auth.logout':'退出',
  'auth.forgot':'忘记密码？', 'auth.resetSent':'重置密码的链接已发送到您的邮箱。',
  'auth.noAccount':'账号只能由管理员创建，请联系管理员。',
  'auth.boot.title':'创建管理员账号', 'auth.boot.text':'系统中还没有任何用户。此表单只出现一次：在这里创建的账号将成为管理员。',
  'auth.boot.btn':'创建管理员', 'auth.name':'姓名', 'auth.pass2':'密码（至少 10 位，含小写字母和数字）',
  'auth.restricted':'您的账号已被限制', 'auth.restrictedText':'管理员暂时限制了您的账号，请联系管理员。',
  'auth.noProfile':'未找到该邮箱的教师资料，请联系管理员。',
  'auth.e.wrong':'邮箱或密码错误。', 'auth.e.many':'尝试次数过多，请稍后再试。',
  'auth.e.email':'邮箱格式不正确。', 'auth.e.weak':'密码至少 10 位，并包含小写字母和数字。', 'auth.e.inuse':'该邮箱已被使用。',
  'auth.e.net':'请检查网络连接。', 'auth.e.fields':'请填写所有字段。',
  'auth.changePass':'修改密码', 'auth.curPass':'当前密码', 'auth.newPass':'新密码', 'auth.newPass2':'再次输入新密码',
  'auth.e.hint':'请检查大小写和输入法，或通过下方链接重置密码。错误过多会暂时限制登录。', 'auth.e.mismatch':'两次输入的新密码不一致。', 'auth.passChanged':'密码已修改。',
  'conn.on':'实时连接正常', 'conn.off':'没有实时连接——数据每隔几秒刷新一次',
  'setup.title':'尚未配置 Firebase', 'setup.text':'请在 <code>config.js</code> 文件中填写 Firebase 设置，网站才能运行。详细步骤见 <b>QOLLANMA.md 第 2 节</b>。'
}
});

/* 🔐 Parol siyosati (Firebase konsoli bilan bir xil): 10+ belgi, kichik harf, raqam. */
CI.passOk = p => /^(?=.*[a-z])(?=.*[0-9]).{10,}$/.test(String(p || ''));
CI.tempPass = () => { const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let out;
  do{ out = Array.from(crypto.getRandomValues(new Uint32Array(12)), n => abc[n % abc.length]).join(''); }while(!CI.passOk(out)); return out; };
CI.authErr = e => {
  const c = (e && e.code) || '';
  if(/wrong-password|user-not-found|invalid-credential|invalid-login/.test(c)) return CI.t('auth.e.wrong');
  if(/too-many/.test(c)) return CI.t('auth.e.many');
  if(/invalid-email/.test(c)) return CI.t('auth.e.email');
  if(/weak-password|password-does-not-meet/.test(c) || /PASSWORD_DOES_NOT_MEET/.test((e && e.message) || '')) return CI.t('auth.e.weak');
  if(/email-already/.test(c)) return CI.t('auth.e.inuse');
  if(/network/.test(c)) return CI.t('auth.e.net');
  return CI.errMsg(e);
};

CI.setupScreen = () => `<div class="card narrow mt2"><h2>⚙️ ${CI.t('setup.title')}</h2><p>${CI.t('setup.text')}</p></div>`;

/* Laoshi kirishini talab qilish. ok(user, profile) — muvaffaqiyatli kirganda (va til almashganda emas).
   el — forma chiziladigan element. Profil yangilansa CI.profile o'zgaradi. */
CI.requireTeacher = (el, ok, opts) => {
  opts = opts || {};
  if(!CI.fbReady){ el.innerHTML = CI.setupScreen(); return; }
  CI.initFirebase();
  let started = false, profRef = null, stopTracking=()=>{};
  function track(user){
    const id=user.uid, cutoff=CI.db.ref('staffCutoff/'+id), conn=CI.db.ref('.info/connected');
    const tab=CI.db.ref('staffOnline/'+id).push();
    const ua=navigator.userAgent, platform=/Android|iPhone|iPad|Windows|Macintosh|Linux/.exec(ua)?.[0]||'Web';
    const device=platform+' · '+(/Edg/.test(ua)?'Edge':/Chrome|CriOS/.test(ua)?'Chrome':/Firefox/.test(ua)?'Firefox':/Safari/.test(ua)?'Safari':'Web');
    let live=true, online=false, last='';
    const visit=()=>{
      if(!live||!online||!CI.profile||CI.profile.active===false)return;
      const page=(location.pathname.split('/').filter(Boolean).filter(x=>x!=='index.html').pop()||'home').slice(0,30)+(location.hash.match(/^#[a-z]{1,18}$/)?.[0]||'');
      tab.set({device,page,at:CI.serverNow()}).catch(()=>{});
      if(page!==last){last=page;CI.db.ref('logs').push({at:CI.serverNow(),action:'page.view',byUid:id,note:page}).catch(()=>{last=''})}
    };
    const connected=async snap=>{
      online=false;if(!snap.val())return;
      try{await tab.onDisconnect().remove();if(live){online=true;visit()}}catch{}
    };
    const check=async snap=>{
      if(!snap.exists())return;
      try{const token=await user.getIdTokenResult();
        if(live&&Number(token.claims.auth_time)*1000<=snap.val())await CI.auth.signOut()
      }catch{}
    };
    cutoff.on('value',check);conn.on('value',connected);
    const timer=setInterval(visit,90000);
    window.addEventListener('ci:visit',visit);window.addEventListener('hashchange',visit);
    stopTracking=()=>{live=false;clearInterval(timer);cutoff.off('value',check);conn.off('value',connected);
      window.removeEventListener('ci:visit',visit);window.removeEventListener('hashchange',visit);tab.remove().catch(()=>{})};
  }
  const draw = (mode, msg) => {
    if(mode === 'boot'){
      el.innerHTML = `<div class="card narrow mt2"><h2>🛡 ${CI.t('auth.boot.title')}</h2><p class="muted">${CI.t('auth.boot.text')}</p>
        <label>${CI.t('auth.name')}</label><input id="a-name" autocomplete="name">
        <label>${CI.t('auth.email')}</label><input id="a-email" type="email" autocomplete="username">
        <label>${CI.t('auth.pass2')}</label><input id="a-pass" type="password" autocomplete="new-password">
        <div id="a-msg"></div><button class="btn-brand btn-block mt2" id="a-go">${CI.t('auth.boot.btn')}</button></div>`;
      CI.$('#a-go').onclick = boot;
    } else if(mode === 'restricted'){
      el.innerHTML = `<div class="card narrow mt2 center"><h2 style="justify-content:center">⛔ ${CI.t('auth.restricted')}</h2><p class="muted">${CI.t('auth.restrictedText')}</p>
        <button class="btn-ghost mt" onclick="CI.logout()">${CI.t('auth.logout')}</button></div>`;
    } else if(mode === 'noprofile'){
      el.innerHTML = `<div class="card narrow mt2 center"><p>${CI.t('auth.noProfile')}</p><button class="btn-ghost mt" onclick="CI.logout()">${CI.t('auth.logout')}</button></div>`;
    } else {
      el.innerHTML = `<div class="card narrow mt2${opts.brand ? ' login-card' : ''}" style="max-width:420px">${opts.brand || ''}<h2>🔐 ${opts.title || CI.t('auth.title')}</h2>
        <label>${CI.t('auth.email')} / Laoshi ID</label><input id="a-email" type="text" autocomplete="username">
        <label>${CI.t('auth.pass')} / PIN</label><input id="a-pass" type="password" autocomplete="current-password">
        <div id="a-msg"></div><button class="btn-p btn-block mt2" id="a-go">${CI.t('auth.login')}</button>
        <div class="flex mt" style="justify-content:space-between"><a href="#" id="a-forgot" class="muted">${CI.t('auth.forgot')}</a></div>
        <p class="muted mt">${CI.t('auth.noAccount')}</p></div>`;
      CI.$('#a-go').onclick = login;
      CI.$('#a-pass').addEventListener('keydown', e => { if(e.key === 'Enter') login(); });
      CI.$('#a-forgot').onclick = e => { e.preventDefault(); forgot(); };
    }
    if(msg) setMsg(msg);
  };
  const setMsg = (m, t) => { const b = CI.$('#a-msg'); if(b) b.innerHTML = m ? `<div class="note ${t||'red'}">${m}</div>` : ''; };
  const val = id => (CI.$(id) && CI.$(id).value || '').trim();
  let fails = 0;   // faqat maslahat uchun; haqiqiy cheklov serverda (Firebase va auth-guard)
  function login(){
    const e = val('#a-email'), p = CI.$('#a-pass').value;
    if(!e || !p) return setMsg(CI.t('auth.e.fields'));
    CI.$('#a-go').disabled = true;
    const signIn=async()=>{
      if(!/^L-[a-f0-9]{16}$/i.test(e))return CI.auth.signInWithEmailAndPassword(e,p);
      if(CFG.emulator)throw Error('offline');
      const res=await fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-laoshi',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'staffLogin',code:e,pin:p}),signal:AbortSignal.timeout(12000)});
      const data=await res.json().catch(()=>({}));
      if(res.status===429){const e=new Error(CI.codeBlockedMsg(data.wait));e.blocked=true;throw e}
      if(res.status>=500)throw {code:'auth/network-request-failed'};
      if(!res.ok||!data.token)throw {code:'auth/wrong-password'};
      return CI.auth.signInWithCustomToken(data.token);
    };
    signIn().catch(err => { if(/wrong-password|invalid-credential|invalid-login|user-not-found/.test((err && err.code) || '')) fails++;
      setMsg(CI.authErr(err) + (fails >= 3 ? '<br>' + CI.t('auth.e.hint') : '')); const b = CI.$('#a-go'); if(b) b.disabled = false; });
  }
  function forgot(){
    const e = val('#a-email'); if(!e) return setMsg(CI.t('auth.e.email'));
    // hisob bor-yo'qligi javobdan bilinmasin: topilmasa ham javob bir xil
    CI.auth.sendPasswordResetEmail(e).then(() => setMsg(CI.t('auth.resetSent'), 'green'), err => /user-not-found/.test((err && err.code) || '') ? setMsg(CI.t('auth.resetSent'), 'green') : setMsg(CI.authErr(err)));
  }
  function boot(){
    const n = val('#a-name'), e = val('#a-email'), p = CI.$('#a-pass').value;
    if(n.length < 2 || !e) return setMsg(CI.t('auth.e.fields')); if(!CI.passOk(p)) return setMsg(CI.t('auth.e.weak'));
    CI.$('#a-go').disabled = true;
    CI.auth.createUserWithEmailAndPassword(e, p).then(cred => {
      const u = cred.user.uid;
      return CI.db.ref('teachers/' + u).set({ name: n, email: e, role: 'admin', active: true, createdAt: Date.now() })
        .then(() => CI.db.ref('system/bootstrapped').set(Date.now()));
    }).catch(err => { setMsg(CI.authErr(err)); const b = CI.$('#a-go'); if(b) b.disabled = false; });
  }
  const showLogin = () => CI.db.ref('system/bootstrapped').once('value')
    .then(s => draw(s.exists() ? 'login' : 'boot'), () => draw('login'));
  CI._redrawAuth = () => { if(!CI.user) showLogin(); };
  CI.auth.onAuthStateChanged(user => {
    stopTracking();stopTracking=()=>{}; started=false;
    if(profRef){ profRef.off(); profRef = null; }
    CI.user = user; CI.profile = null;
    if(!user){ try{ localStorage.removeItem('ci.admin'); }catch(e){} started = false; el.innerHTML = `<p class="muted center mt2">${CI.t('c.loading')}</p>`; showLogin(); opts.onLogout && opts.onLogout(); return; }
    track(user);
    profRef = CI.db.ref('teachers/' + user.uid);
    profRef.on('value', s => {
      const p = s.val();
      if(!p){ if(!started) draw('noprofile'); return; }
      CI.profile = p;
      try{ localStorage.setItem('ci.admin', p.role === 'admin' && p.active !== false ? '1' : '0'); }catch(e){}   // portalda admin bo'limlarini ko'rsatish uchun
      if(p.active === false){ started = false; draw('restricted'); return; }
      if(!started){ started = true; CI.deviceGate(user, el).then(pass => { if(!pass || CI.user !== user) return; ok(user, p); try{ localStorage.setItem('ci.staff', '1'); }catch(e){} window.dispatchEvent(new Event("ci:visit")); if(CI._tgAsk) setTimeout(CI.tgAsk, 1500); setTimeout(() => CI.auditFlush(), 4000); }); } else if(opts.onProfile) opts.onProfile(p);
    }, err => { el.innerHTML = `<div class="card narrow mt2"><div class="note red">${CI.errMsg(err)}</div><button class="btn-ghost" onclick="CI.logout()">${CI.t('auth.logout')}</button></div>`; });
  });
  document.addEventListener('ci:lang', () => { if(!CI.user && CI.$('#a-go')) showLogin(); });
};
/* 🔐 Yangi qurilmadan kirish: tanish qurilma — darhol; notanish — Telegram'da «Siz kiryapsizmi? ✅/❌» kutiladi.
   ❌ yoki 15 daqiqa javobsiz — server barcha sessiyalarni yopadi (staffCutoff).
   B-2: secCfg/gate yoqilgan bo'lsa, tasdiqni Firebase qoidalari va serverlar ham talab qiladi (secOk/<uid>/<auth_time>).
   Tasdiq serveri javob bermasa: gate o'chiq yoki shu kirish oldin tasdiqlangan bo'lsa — sahifa ochiladi, aks holda qayta urinish so'raladi. */
CI.SEC_URL = 'https://rest-osbot.narzullayevumidjon976.workers.dev/auth/device';
CI.deviceGate = async (user, el) => {
  if(CFG.emulator && !CFG.emulator.secUrl) return true;
  const SEC = (CFG.emulator && CFG.emulator.secUrl) || CI.SEC_URL;
  const L = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz;
  let tok, at;
  try{ const r = await user.getIdTokenResult(); tok = r.token; at = r.claims.auth_time; }catch(e){ return true; }
  const ck = 'ci.devok2.' + user.uid + '.' + at;
  const card = (ico, title, text, btn) => { el.innerHTML = `<div class="card narrow mt2 center" style="max-width:440px"><div style="font-size:46px">${ico}</div><h2 style="justify-content:center">${title}</h2><p class="muted">${text}</p>${btn || ''}<button class="btn-ghost mt" onclick="CI.logout()">${CI.t('auth.logout')}</button></div>`; return false; };
  const noServer = async () => {
    try{
      if((await CI.db.ref('secCfg/gate').once('value')).val() !== true) return true;
      if((await CI.db.ref('secOk/' + user.uid + '/' + at).once('value')).exists()) return true;
    }catch(e){ return true; }   // eski qoidalar: gate hali yo'q
    return card('📡', L('Tasdiq serveri javob bermadi', 'Сервер подтверждения не отвечает', 'Approval server is not responding', '验证服务器无响应'), L("Bir daqiqadan keyin qayta urinib ko'ring. Ma'lumotlaringiz joyida.", 'Попробуйте через минуту. Ваши данные на месте.', 'Try again in a minute. Your data is safe.', '请一分钟后重试，您的数据安全。'), `<button class="btn-brand mt" onclick="location.reload()">↻ ${L('Qayta urinish', 'Повторить', 'Try again', '重试')}</button> `);
  };
  let dev = '';
  try{ dev = localStorage.getItem('ci.dev') || ''; if(!/^[a-f0-9]{32}$/.test(dev)){ dev = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('ci.dev', dev); } }catch(e){ dev = '0'.repeat(32); }
  const ua = navigator.userAgent, label = (/Android|iPhone|iPad|Windows|Macintosh|Linux/.exec(ua)?.[0] || 'Web') + ' · ' + (/Edg/.test(ua) ? 'Edge' : /YaBrowser/.test(ua) ? 'Yandex' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Web');
  const pass = () => {
    try{ sessionStorage.setItem(ck, '1'); }catch(e){}
    // /sessiyalar orqali shu qurilma chiqarilsa — 3 daqiqada sahifa ham chiqadi
    if(!CI._devWatch) CI._devWatch = setInterval(async () => {
      if(CI.user !== user){ clearInterval(CI._devWatch); CI._devWatch = null; return; }
      try{ const t2 = await user.getIdToken(); const x = await (await fetch(SEC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: t2, dev, label, check: 1 }), signal: AbortSignal.timeout(10000) })).json();
        if(x && x.kicked){ try{ sessionStorage.removeItem(ck); }catch(e){} await CI.auth.signOut(); } }catch(e){}
    }, 180000);
    return true;
  };
  try{ if(sessionStorage.getItem(ck)) return pass(); }catch(e){}
  let r;
  try{ r = await (await fetch(SEC, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: tok, dev, label, lang: (() => { try{ return localStorage.getItem('ci.lang') || ''; }catch(e){ return ''; } })() }), signal: AbortSignal.timeout(10000) })).json(); }
  catch(e){ return noServer(); }
  if(r && r.kicked){ try{ sessionStorage.removeItem(ck); }catch(e){} await CI.auth.signOut(); return false; }
  if(r && r.ok){ if(r.unlinked) CI._tgAsk = true; return pass(); }   // botga ulanmagan laoshi: kiradi, keyin ulanish taklif qilinadi
  if(r && r.limited) return card('⏳', L("So'rovlar juda ko'p", 'Слишком много запросов', 'Too many requests', '请求过多'), CI.codeBlockedMsg(r.wait));
  if(!r || !r.pending) return noServer();
  el.innerHTML = `<div class="card narrow mt2 center" style="max-width:440px"><div style="font-size:46px">🔐</div>
    <h2 style="justify-content:center">${L('Yangi qurilma', 'Новое устройство', 'New device', '新设备')}</h2>
    <p class="muted">${L("Telegram'dagi botga «Siz kiryapsizmi?» xabari yuborildi. <b>✅ Ha, menman</b> tugmasini bosing — sahifa o'zi ochiladi.", 'В Telegram-бот отправлено сообщение «Это вы?». Нажмите <b>✅</b> — страница откроется сама.', 'A “Is this you?” message was sent to your Telegram bot. Press <b>✅</b> and this page opens by itself.', '已向您的 Telegram 机器人发送“是您本人吗？”消息。点击 <b>✅</b> 后页面会自动打开。')}</p>
    <p class="muted" style="font-size:13px">${L("Telegramingiz ulanmagan bo'lsa, so'rov adminga boradi. 15 daqiqada tasdiqlanmasa kirish bekor qilinadi.", 'Если Telegram не подключён, запрос уйдёт админу. Без подтверждения за 15 минут вход отменяется.', 'If your Telegram is not linked, the admin gets the request. Without approval in 15 minutes the sign-in is cancelled.', '如未绑定 Telegram，请求将发给管理员。15 分钟内未确认则取消登录。')}</p>
    <p class="mt" style="font-size:22px">⏳</p><button class="btn-ghost mt" onclick="CI.logout()">${CI.t('auth.logout')}</button></div>`;
  const t0 = Date.now();
  while(CI.user === user && Date.now() - t0 < 16 * 60e3){
    await new Promise(res => setTimeout(res, 4000));
    if(CI.user !== user) return false;
    try{
      const tk = await user.getIdToken();
      const s = await (await fetch(SEC + '?pid=' + encodeURIComponent(r.pending), { headers: { Authorization: 'Bearer ' + tk }, signal: AbortSignal.timeout(8000) })).json();
      if(s.ok) return pass();
      if(s.st === 'no' || s.st === 'timeout' || s.st === 'gone'){ await CI.auth.signOut(); return false; }
    }catch(e){}
  }
  if(CI.user === user) await CI.auth.signOut();
  return false;
};
CI.logout = () => { CI.log('auth.logout'); try{ localStorage.removeItem('ci.staff'); }catch(e){} return CI.auth.signOut(); };
CI.userMenu = extra => CI.user ? CI.connBadge() + CI.menuHtml('ci-um', [
  {label: '👤 ' + CI.esc(CI.myName()), fn: ''},
  {label: '⚙ ' + ({uz:'Mening sozlamalarim',ru:'Мои настройки',en:'My settings',zh:'我的设置'})[CI.lang], fn: 'CI.mySettings()'},
  {label:'▦ '+({uz:'Kabinet',ru:'Кабинет',en:'Workspace',zh:'工作台'})[CI.lang],fn:"location.assign(CI.root+'kabinet/#home')"},
  {label:'🔔 '+({uz:'Bildirishnomalar',ru:'Уведомления',en:'Notifications',zh:'通知'})[CI.lang],fn:"location.assign(CI.root+'kabinet/#alerts')"}].concat(extra || [], [
  {label: '🚪 ' + CI.t('auth.logout'), fn: 'CI.logout()', danger: true}])) : '';
/* ⚙ MENING SOZLAMALARIM — laoshining shaxsiy sozlamalari bitta oynada: parol, Telegram bot, til, tungi rejim (Kabinet). */
CI.mySettings = () => {
  const L = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz;
  const dark = /\/kabinet\//.test(location.pathname);
  const m = CI.modal({ title: '⚙ ' + L('Mening sozlamalarim', 'Мои настройки', 'My settings', '我的设置'), html: `
    <div class="lrow"><div class="lrow-main"><div class="lrow-title">👤 ${CI.esc(CI.myName())}</div><div class="lrow-sub">${CI.esc((CI.profile && CI.profile.email) || (CI.user && CI.user.email) || '')}</div></div></div>
    <div class="lrow"><div class="lrow-main"><div class="lrow-title">🔑 ${CI.t('auth.changePass')}</div></div><div class="lrow-act"><button class="btn-ghost btn-sm" data-ms="pass">${L('O‘zgartirish', 'Изменить', 'Change', '修改')}</button></div></div>
    <div class="lrow"><div class="lrow-main"><div class="lrow-title">📲 ${CI.t('tg.menu')}</div><div class="lrow-sub">${L('Ulash, qaysi xabarlar kelishi, uzish', 'Подключение и уведомления', 'Link and notifications', '绑定与通知')}</div></div><div class="lrow-act"><button class="btn-ghost btn-sm" data-ms="tg">${L('Sozlash', 'Настроить', 'Set up', '设置')}</button></div></div>
    <div class="lrow"><div class="lrow-main"><div class="lrow-title">🌐 ${L('Til', 'Язык', 'Language', '语言')}</div></div><div class="lrow-act">${CI.langSwitcher()}</div></div>
    ${dark ? `<div class="lrow"><div class="lrow-main"><div class="lrow-title">🌙 ${L('Tungi rejim', 'Тёмная тема', 'Dark mode', '深色模式')}</div></div><div class="lrow-act"><input type="checkbox" data-ms="dark" style="width:20px;height:20px" ${document.body.classList.contains('dark') ? 'checked' : ''}></div></div>` : ''}
    <p class="muted" style="font-size:12.5px;margin-top:10px">${L('Guruh sozlamalari (jadval, guruh chati, eslatmalar) — har bir guruh yonidagi ⚙ tugmasida.', 'Настройки групп — кнопка ⚙ у каждой группы.', 'Group settings — the ⚙ button next to each group.', '班级设置——每个班级旁的⚙按钮。')}</p>` });
  m.el.querySelectorAll('[data-ms]').forEach(b => {
    if(b.dataset.ms === 'pass') b.onclick = () => { m.close(); CI.changePassword(); };
    if(b.dataset.ms === 'tg') b.onclick = () => { m.close(); CI.tgModal(); };
    if(b.dataset.ms === 'dark') b.onchange = () => { document.body.classList.toggle('dark', b.checked); CI.ls.set('darkPanel', b.checked); };
  });
};
/* 📲 Laoshining Telegram boti: ulash, xabarnomalar, uzish (server: t_tg_status, t_tg_link, t_tg_set).
   Guruh chatlari va guruh avtomatikasi — Hisobotlar → «📲 Telegram». */
CI.add({
uz:{ 'tg.menu':'Telegram bot', 'tg.title':'📲 Telegram bot', 'tg.off':"Telegramingiz hali botga ulanmagan. Ulansangiz, bot sizga dars oldidan eslatma, darsdan keyin xulosa so'rovi, davomat eslatmasi va haftalik hisobotni yuboradi. Botda lug'at, /davomat, /reja va /hisobot ham ishlaydi.", 'tg.link':'📨 Telegramni ulash', 'tg.wait':"Telegram ochildi — botda <b>START</b> tugmasini bosing. Ochilmasa, havolani bosing:", 'tg.check':'🔄 Ulandimi? Tekshirish', 'tg.on':'✅ Telegram ulangan', 'tg.hw':"O'quvchi vazifani bajarganda xabar", 'tg.in':"3 kun mashq qilmaganlar (har kuni kechqurun)", 'tg.unlink':'Uzish', 'tg.unlinkQ':"Telegram uzilsinmi? Bot sizga xabar yubormay qo'yadi.", 'tg.groups':"👥 Guruhlarim va Telegram chatlari →", 'tg.saved':'Saqlandi', 'tg.notYet':"Hali ulanmadi — botda START bosganingizni tekshiring." },
ru:{ 'tg.menu':'Telegram-бот', 'tg.title':'📲 Telegram-бот', 'tg.off':'Ваш Telegram ещё не подключён к боту. После подключения бот присылает напоминание перед уроком, запрос итогов после урока, напоминание о посещаемости и недельный отчёт. В боте также работают словарь, /davomat, /reja и /hisobot.', 'tg.link':'📨 Подключить Telegram', 'tg.wait':'Telegram открыт — нажмите в боте <b>START</b>. Если не открылся, нажмите ссылку:', 'tg.check':'🔄 Проверить подключение', 'tg.on':'✅ Telegram подключён', 'tg.hw':'Сообщать, когда ученик выполнил задание', 'tg.in':'Кто не занимался 3 дня (каждый вечер)', 'tg.unlink':'Отключить', 'tg.unlinkQ':'Отключить Telegram? Бот перестанет присылать вам сообщения.', 'tg.groups':'👥 Мои группы и чаты Telegram →', 'tg.saved':'Сохранено', 'tg.notYet':'Ещё не подключено — проверьте, что нажали START в боте.' },
en:{ 'tg.menu':'Telegram bot', 'tg.title':'📲 Telegram bot', 'tg.off':'Your Telegram is not linked to the bot yet. Once linked, the bot sends you a reminder before class, a summary request after class, attendance reminders and a weekly report. The dictionary, /davomat, /reja and /hisobot also work in the bot.', 'tg.link':'📨 Link Telegram', 'tg.wait':'Telegram opened — press <b>START</b> in the bot. If it did not open, use the link:', 'tg.check':'🔄 Check the link', 'tg.on':'✅ Telegram linked', 'tg.hw':'Notify when a student finishes homework', 'tg.in':'Students inactive for 3 days (every evening)', 'tg.unlink':'Unlink', 'tg.unlinkQ':'Unlink Telegram? The bot will stop messaging you.', 'tg.groups':'👥 My groups and Telegram chats →', 'tg.saved':'Saved', 'tg.notYet':'Not linked yet — make sure you pressed START in the bot.' },
zh:{ 'tg.menu':'Telegram 机器人', 'tg.title':'📲 Telegram 机器人', 'tg.off':'您的 Telegram 还没有绑定机器人。绑定后，机器人会发送课前提醒、课后总结确认、考勤提醒和每周报告。机器人里还可以查词典、使用 /davomat、/reja 和 /hisobot。', 'tg.link':'📨 绑定 Telegram', 'tg.wait':'已打开 Telegram，请在机器人中点击 <b>START</b>。没有打开的话，请点链接：', 'tg.check':'🔄 检查是否绑定', 'tg.on':'✅ Telegram 已绑定', 'tg.hw':'学生完成作业时通知我', 'tg.in':'3天没练习的学生（每天晚上）', 'tg.unlink':'解绑', 'tg.unlinkQ':'解绑 Telegram？机器人将不再给您发消息。', 'tg.groups':'👥 我的班级和 Telegram 群 →', 'tg.saved':'已保存', 'tg.notYet':'还没有绑定，请确认已在机器人中点击 START。' }
});
CI.tgModal = async done => {
  const T = k => CI.t('tg.' + k), E = CI.esc;
  try{ if(!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); }catch(e){ return CI.toast(CI.errMsg(e), 'err'); }
  const m = CI.modal({ title: T('title'), html: '<div id="tg-b" class="muted">' + CI.t('c.loading') + '</div>', onClose: done, actions: [{ label: CI.t('c.close'), cls: 'btn-ghost' }] });
  const box = m.el.querySelector('#tg-b'), q = s => box.querySelector(s);
  const grp = /\/laoshi\//.test(location.pathname) && location.hash === '#groups' ? '' : '<p class="mt"><a href="' + CI.root + 'laoshi/#groups">⚙ ' + T('groups') + '</a></p>';
  const draw = async again => {
    let s; try{ s = await CI.sbRpc('t_tg_status', {}); }catch(e){ box.innerHTML = '<div class="note red">' + E(CI.errMsg(e)) + '</div>'; return; }
    box.className = '';
    if(!s.linked){
      box.innerHTML = (again ? '<div class="note red">' + T('notYet') + '</div>' : '') + '<p>' + T('off') + '</p><button class="btn-p" id="tg-l">' + T('link') + '</button>' + grp;
      q('#tg-l').onclick = async () => {
        const button=q('#tg-l');
        button.disabled=true;button.textContent=CI.t('c.loading');
        let w;try{w=window.open('', '_blank')}catch{}
        let r; try{ r = await CI.sbRpc('t_tg_link', {}); }catch(e){ if(w) w.close(); button.disabled=false;button.textContent=T('link');return CI.toast(CI.errMsg(e), 'err'); }
        const url = 'https://t.me/' + String(r.bot||s.bot||'rest_osbot').replace(/^@/,'') + '?start=' + encodeURIComponent(r.code);
        try{if(w&&!w.closed) w.location = url;}catch{}
        box.innerHTML = '<p>' + T('wait') + '<br><a href="' + E(url) + '" target="_blank" rel="noopener">' + E(url) + '</a></p><button class="btn-p" id="tg-c">' + T('check') + '</button>';
        q('#tg-c').onclick = () => draw(true);
      };
      return;
    }
    box.innerHTML = '<p><b>' + T('on') + '</b> · @' + E(s.bot) + '</p>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="tg-hw" ' + (s.hw ? 'checked' : '') + ' style="width:18px;height:18px">' + T('hw') + '</label>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="tg-in" ' + (s.inactive ? 'checked' : '') + ' style="width:18px;height:18px">' + T('in') + '</label>' +
      '<button class="btn-ghost btn-sm mt" id="tg-u">' + T('unlink') + '</button>' + grp;
    const upd = () => CI.sbRpc('t_tg_set', { p_hw: q('#tg-hw').checked, p_inactive: q('#tg-in').checked, p_unlink: false }).then(() => CI.toast(T('saved'), 'ok'), e => CI.toast(CI.errMsg(e), 'err'));
    q('#tg-hw').onchange = upd; q('#tg-in').onchange = upd;
    q('#tg-u').onclick = async () => { if(!await CI.confirm(T('unlinkQ'), { danger: true })) return; try{ await CI.sbRpc('t_tg_set', { p_hw: null, p_inactive: null, p_unlink: true }); }catch(e){} draw(); };
  };
  draw();
};
// Ulanmagan laoshiga kirgandan keyin bir marta (shu tab sessiyasida) bot ulash oynasi
CI.tgAsk = () => {
  try{ if(sessionStorage.getItem('ci.tgask')) return; sessionStorage.setItem('ci.tgask', '1'); }catch(e){}
  const L = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz;
  CI.modal({ title: '📲 ' + L('Telegram botga ulaning', 'Подключите Telegram-бот', 'Link the Telegram bot', '请绑定 Telegram 机器人'),
    html: '<p>' + L("Telegramingiz botga ulanmagan. Ulansangiz, yangi qurilmadan kirishni o'zingiz tasdiqlaysiz (adminni kutmaysiz), dars eslatmalari va o'quvchilar xabarlari keladi.",
      'Ваш Telegram не подключён к боту. После подключения вход с нового устройства подтверждаете вы сами (без админа), приходят напоминания и сообщения учеников.',
      'Your Telegram is not linked to the bot. Once linked, you confirm new-device sign-ins yourself (no waiting for the admin) and get class reminders and student messages.',
      '您的 Telegram 尚未绑定机器人。绑定后，新设备登录由您本人确认（无需等待管理员），还能收到上课提醒和学员消息。') + '</p>',
    actions: [{ label: L('Keyinroq', 'Позже', 'Later', '稍后'), cls: 'btn-ghost' }, { label: '📲 ' + L('Ulash', 'Подключить', 'Link', '绑定'), cls: 'btn-p', fn: () => setTimeout(() => CI.tgModal(), 50) }] });
};
CI.changePassword = () => {
  CI.modal({ title: '🔑 ' + CI.t('auth.changePass'), html: `<label>${CI.t('auth.curPass')}</label><input id="cp-0" type="password" autocomplete="current-password">
    <label>${CI.t('auth.newPass')}</label><input id="cp-1" type="password" autocomplete="new-password">
    <label>${CI.t('auth.newPass2')}</label><input id="cp-2" type="password" autocomplete="new-password"><div id="cp-msg"></div>`,
    actions: [{label: CI.t('c.cancel'), cls: 'btn-ghost'}, {label: CI.t('c.save'), cls: 'btn-p', keep: true, fn: close => {
      const a = CI.$('#cp-0').value, b = CI.$('#cp-1').value, c = CI.$('#cp-2').value, msg = m => CI.$('#cp-msg').innerHTML = `<div class="note red">${m}</div>`;
      if(!CI.passOk(b)) return msg(CI.t('auth.e.weak')); if(b !== c) return msg(CI.t('auth.e.mismatch'));
      const cred = firebase.auth.EmailAuthProvider.credential(CI.user.email, a);
      CI.user.reauthenticateWithCredential(cred).then(() => CI.user.updatePassword(b))
        .then(() => { close(); CI.toast(CI.t('auth.passChanged'), 'ok'); CI.log('auth.password'); }, e => msg(CI.authErr(e)));
    }}] });
};

/* 🔐 audit 2026-12-24: admin hisobida harakatsizlikdan keyin avtomatik chiqish (barcha varaqlar bo'yicha).
   Muddat: CI_CONFIG.idleLogoutMin (standart 120 daqiqa, 0 — o'chiq). Faqat admin roli uchun. */
(function(){
  const KEY = 'ci.lastAct', MIN = Number((window.CI_CONFIG || {}).idleLogoutMin ?? 120);
  if(!(MIN > 0)) return;
  let last = 0;
  const mark = () => { const n = Date.now(); if(n - last < 15000) return; last = n; try{ localStorage.setItem(KEY, String(n)); }catch(e){} };
  ['pointerdown','keydown','wheel','touchstart','visibilitychange'].forEach(ev => addEventListener(ev, mark, { passive: true }));
  mark();
  setInterval(() => {
    if(!CI.user || !CI.profile || CI.profile.role !== 'admin') return;
    let t = last; try{ t = Math.max(t, Number(localStorage.getItem(KEY)) || 0); }catch(e){}
    if(Date.now() - t > MIN * 60000){ try{ CI.log && CI.log('auth.idleLogout'); }catch(e){} CI.logout && CI.logout(); }
  }, 60000);
})();
})();
