/* ============================================================================
   HISOBOTLAR — laoshi paneli
     • Test natijalari: guruh × dars testlari (HSK 1–3, O'zbek…) foizlari, Excel, testni guruhga ochish/yopish
     • Oylik hisobot: darslar soni, soatlar, davomat %, test o'rtachasi, to'lovlar (admin) → Excel
     • Arizalar, Promokodlar va a'lochilar — admin.js (faqat administrator)
   Ma'lumot: Firebase (tests, results, groupStudents, attendance, payments) + Supabase (arizalar, promokodlar).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, esc = CI.esc, $ = CI.$;
const t = (k, v) => CI.t(k, v);
const app = $('#app');
const H = window.HB = { tab: CI.ls.get('hb.tab') || 'res', gid: CI.ls.get('hb.gid') || '', sec: CI.ls.get('hb.sec') || 'HSK 3',
  month: CI.dayKey().slice(0, 7), tests: null, res: {}, resErr: {} };

/* Matnlar: i18n.js (hb.*) */

/* ---------------------------------------------------------------- yordamchi */
const SECS = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'UZ', 'OTHER', 'ALL'];
const secName = s => s === 'ALL' ? t('hb.all') : s === 'OTHER' ? t('hb.other') : s === 'UZ' ? t('hb.uz') : s;
H.secOf = title => {
  const s = String(title || '');
  const m = s.match(/hsk\s*[-_]?\s*([1-6])/i); if(m) return 'HSK ' + m[1];
  if(/o['‘ʻ’`]?zbek|uzbek|узбек/i.test(s)) return 'UZ';
  return 'OTHER';
};
H.lessonOf = title => { const s = String(title || ''); const m = s.match(/(\d{1,2})\s*[-–]?\s*(?:dars|урок|lesson|课)/i) || s.match(/(?:dars|урок|lesson|第)\s*[-–#]?\s*(\d{1,2})/i); return m ? +m[1] : null; };
H.pct = r => { if(!r) return null; if(r.percent != null) return Math.round(+r.percent); if(r.maxScore) return Math.round(r.score / r.maxScore * 100); return null; };
H.cls = p => p == null ? 'na' : p >= 86 ? 'g5' : p >= 71 ? 'g4' : p >= 56 ? 'g3' : 'g2';
const canEditTest = x => !!x && (CI.isAdmin() || x.ownerUid === CI.me());
const groupsList = () => G.mine(false);
const gName = gid => (G.groups[gid] || {}).name || '—';
H.toast = (m, k) => CI.toast(m, k);

/* Supabase (arizalar, promokodlar): shared/sb.js — Firebase kirishi orqali teacher-auth sessiyasi */
H.rpc = (fn, args) => CI.sbRpc(fn, args);

/* ---------------------------------------------------------------- karkas */
CI.requireTeacher(app, () => { G.listen(() => draw()); draw(); if(CI.loadCaps && !CI.isAdmin()) Promise.all([CI.loadCaps(true), CI.loadPay ? CI.loadPay() : 0]).then(() => draw()); }, { onProfile: () => draw() });
document.addEventListener('ci:lang', () => { if(CI.user && CI.profile) draw(); });

/* Botdagi «🗑 O'chirish joyi» havolasi: ?g=<guruh>&tm=<test> — shu guruh natijalari va test oynasi ochiladi */
(() => { const q = new URLSearchParams(location.search), g = q.get('g'), tm = q.get('tm');
  if(g && tm){ H.tab = 'res'; H.gid = g; H.sec = 'ALL'; H.openTm = tm; history.replaceState(null, '', location.pathname); }
  else if(q.get('tab') === 'apps'){ H.tab = 'apps'; if(['all','new'].includes(q.get('filter')))H.appF=q.get('filter'); if(/^\d+$/.test(q.get('app') || '')){ H.appFocus = +q.get('app'); H.appF = 'all'; } history.replaceState(null, '', location.pathname); }
  else if(['tg','bot','audit','month','risk','health','backup','limits','res','promo','pause','dups','lead'].includes(q.get('tab'))){ H.tab = q.get('tab'); history.replaceState(null, '', location.pathname); } })();
const SYS_MOVED = { pause: 'pause', health: 'sys/health', limits: 'sys/limits', backup: 'sys/backup', audit: 'sys/audit' };
H.go = tab => { if(SYS_MOVED[tab]){ location.assign(CI.root + 'kabinet/#settings/' + SYS_MOVED[tab]); return; } if(tab === 'tg' || tab === 'bot'){ location.assign(CI.root + 'kabinet/#routes'+(tab==='bot'?'/auto':'')); return; } H.tab = tab; CI.ls.set('hb.tab', tab); draw(); };
/* Bo'limlar guruhlarga ajratilgan: yuqorida guruh, pastida uning bo'limlari */
const SECTIONS = [
  { id: 'rep', tabs: ['res', 'month', 'lead', 'risk'] },
  { id: 'adm', tabs: ['apps', 'dups', 'promo'], admin: true, caps: { apps: 'apps_view', dups: 'students_admin', promo: 'channel_view' } }

];
const counter=k=>['sys','adm','apps','health'].includes(k)?'<span hidden data-report-count="'+k+'"></span>':'';
let checked=0,counts={},owner,request=0;
H.counts=async(force=false)=>{
 if(!CI.isAdmin()||document.hidden||!navigator.onLine)return;
 const who=CI.me();
 if(who!==owner){owner=who;counts={};checked=0}
 if(force||Date.now()-checked>=60000){
  checked=Date.now();
  const id=++request;
  try{
   const data=await H.rpc('t_panel_badges',{});
   if(id!==request||who!==CI.me()||!CI.isAdmin())return;
   counts=data;
  }catch{return}
 }
 document.querySelectorAll('[data-report-count]').forEach(el=>{
  const sys=['sys','health'].includes(el.dataset.reportCount);
  const n=sys?counts.bad+counts.warn:counts.apps;
  el.hidden=!n;el.textContent=n?(sys&&counts.bad?'! ':'')+n:'';
  el.style.cssText='margin-left:6px;padding:2px 7px;border-radius:12px;font-size:13px;'+(sys&&counts.bad?'background:#b42332;color:white':'background:#ffeab5;color:#724000');
 });
};
setInterval(()=>H.counts(),60000);
document.addEventListener('visibilitychange',()=>H.counts());
function draw(){
  if(SYS_MOVED[H.tab]){ const k = H.tab; CI.ls.set('hb.tab', 'res'); H.tab = 'res'; location.replace(CI.root + 'kabinet/#settings/' + SYS_MOVED[k]); return; }
  if(H.tab === 'tg' || H.tab === 'bot'){ CI.ls.set('hb.tab','res'); location.replace(CI.root + 'kabinet/#routes'+(H.tab==='bot'?'/auto':'')); return; }
  const admin = CI.isAdmin();
  const okTab = (x, v) => admin || !x.caps || (CI.granted && CI.granted(x.caps[v]));
  const secs = SECTIONS.map(x => x.admin && !admin ? Object.assign({}, x, { tabs: x.tabs.filter(v => okTab(x, v)) }) : x).filter(x => (admin || !x.admin || x.tabs.length));
  if(!secs.some(x => x.tabs.includes(H.tab)) || (H.tab === 'lead' && !admin)) H.tab = 'res';
  const cur = secs.find(x => x.tabs.includes(H.tab));
  app.innerHTML = CI.topbar({ title: t('hb.title'), sub: t('hb.sub'), right: CI.userMenu() }) +
    (secs.length > 1 ? `<div class="hb-secs no-print">${secs.map(x => `<button class="hb-sec ${x === cur ? 'on' : ''}" onclick="HB.go('${x === cur ? H.tab : x.tabs[0]}')">${t('hb.sec.' + x.id)}${counter(x.id)}</button>`).join('')}</div>` : '') +
    `<div class="tabs no-print">${cur.tabs.filter(v => v !== 'lead' || admin).map(v => `<button class="tab ${H.tab === v ? 'on' : ''}" onclick="HB.go('${v}')">${t('hb.tab.' + v)}${counter(v)}</button>`).join('')}</div><div id="hb-body"></div>`;
  H.counts();
  const body = $('#hb-body');
  if(!G.loaded){ body.innerHTML = `<p class="muted center">${t('hb.load')}</p>`; return; }
  ({ res: drawRes, month: drawMonth, apps: H.drawApps, promo: H.drawPromo, backup: H.drawBackup, limits: H.drawLimits, health: H.drawHealth, audit: H.drawAudit, risk: H.drawRisk, lead: H.drawLead, pause: H.drawPause, dups: H.drawDups, bot: H.drawBot, tg: H.drawTg }[H.tab] || drawRes)(body);
}
H.draw = draw;
H.loadTests = f => loadTests(f); H.loadRes = (tid, f) => loadRes(tid, f);

function groupSelect(id, onchange){
  const gs = groupsList();
  if(!H.gid || !G.groups[H.gid]) H.gid = gs.length ? gs[0][0] : '';
  return `<select id="${id}" onchange="${onchange}">${gs.map(([gid, g]) => `<option value="${gid}" ${gid === H.gid ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>`;
}

/* ================================================================ TEST NATIJALARI */
async function loadTests(force){
  if(H.tests && !force) return H.tests;
  const all = (await CI.db.ref('tests').once('value')).val() || {};
  H.tests = Object.entries(all).filter(([, x]) => x && x.title && x.status !== 'deleted').map(([tid, x]) => ({ tid, x, sec: H.secOf(x.title), les: H.lessonOf(x.title) }));
  H.tests.sort((a, b) => SECS.indexOf(a.sec) - SECS.indexOf(b.sec) || (a.les == null ? 999 : a.les) - (b.les == null ? 999 : b.les) || String(a.x.title).localeCompare(String(b.x.title), undefined, { numeric: true }) || (a.x.createdAt || 0) - (b.x.createdAt || 0));
  return H.tests;
}
const pendingRes = new Map();
function loadRes(tid, force){
  if(pendingRes.has(tid)) return pendingRes.get(tid);
  const result=readResult(tid,force).finally(()=>pendingRes.delete(tid));
  pendingRes.set(tid,result);
  return result;
}
async function readResult(tid, force){
  if(H.res[tid] && !H.resErr[tid] && !force) return H.res[tid];
  try{ H.res[tid] = (await CI.db.ref('results/' + tid).once('value')).val() || {}; delete H.resErr[tid]; }
  catch(e){ H.res[tid] = {}; H.resErr[tid] = true; }
  return H.res[tid];
}
/* studentId → eng yaxshi foiz (barcha urinishlar ichida) */
function bestBy(resObj){
  const m = {};
  for(const [k, r] of Object.entries(resObj || {})){
    const sid = k.replace(/-\d+$/, ''); const p = H.pct(r); if(p == null) continue;
    if(!m[sid] || p > m[sid].p) m[sid] = { p, at: r.gradedAt || 0, n: +(k.match(/-(\d+)$/) || [0, 1])[1] };
  }
  return m;
}

H.setGid = v => { H.gid = v; CI.ls.set('hb.gid', v); const sec = H.secOf((G.groups[v] || {}).name); if(/^HSK/.test(sec)){ H.sec = sec; CI.ls.set('hb.sec', sec); } draw(); };
H.setSec = v => { H.sec = v; CI.ls.set('hb.sec', v); draw(); };
H.refresh = () => { H.tests = null; H.res = {}; H.resErr = {}; draw(); };

async function drawRes(body){
  const gs = groupsList();
  if(!gs.length){ body.innerHTML = `<div class="card center muted">${t('g.none')}</div>`; return; }
  body.innerHTML = `<div class="hb-bar no-print">
      <div><label>${t('hb.group')}</label>${groupSelect('hb-g', 'HB.setGid(this.value)')}</div>
      <div><label>${t('hb.section')}</label><select onchange="HB.setSec(this.value)">${SECS.map(s => `<option value="${s}" ${s === H.sec ? 'selected' : ''}>${esc(secName(s))}</option>`).join('')}</select></div>
      <div style="flex:1"></div>
      <div><button class="btn-ghost btn-sm" onclick="HB.refresh()">↻</button> <button class="btn-ghost btn-sm" onclick="window.print()">🖨 ${t('hb.print')}</button> <button class="btn-brand btn-sm" id="hb-xl">⬇ ${t('hb.excel')}</button></div>
    </div><div id="hb-mx"><p class="muted center">${t('hb.load')}</p></div>`;
  const gid = H.gid;
  try{
    const [tests] = await Promise.all([loadTests(), G.loadStudents(gid)]);
    if(gid !== H.gid || H.tab !== 'res') return;
    const inst = tests.filter(o => H.sec === 'ALL' || o.sec === H.sec);
    await Promise.all(inst.map(o => loadRes(o.tid)));
    if(gid !== H.gid || H.tab !== 'res') return;
    // Bir testning nusxalari (sourceId) bitta ustunga birlashadi: har guruh o'z nusxasini yechadi, jadvalda bitta dars bo'lib ko'rinadi
    const byId = {}; tests.forEach(o => { byId[o.tid] = o; });
    const rootOf = o => { let r = o, n = 0; while(r.x.sourceId && byId[r.x.sourceId] && n++ < 10) r = byId[r.x.sourceId]; return r.tid; };
    const cmap = {}; let cols = [];
    inst.forEach(o => { const k = rootOf(o); if(!cmap[k]){ cmap[k] = { tid: k, inst: [], sec: o.sec, les: o.les, x: (byId[k] || o).x }; cols.push(cmap[k]); } cmap[k].inst.push(o); });
    cols.forEach(c => { c.rep = c.inst.find(o => o.x.groupId === gid) || c.inst.find(o => o.tid === c.tid) || c.inst[0]; c.x = c.rep.x; c.err = c.inst.every(o => H.resErr[o.tid]); });
    const studs = G.sortedStudents(gid);
    const sids = new Set(studs.map(([sid]) => sid));
    const best = {}; cols.forEach(c => { const m = {}; c.inst.forEach(o => { const b = bestBy(H.res[o.tid]); for(const [sid, v] of Object.entries(b)) if(!m[sid] || v.p > m[sid].p) m[sid] = v; }); best[c.tid] = m; });
    // Bo'lim «Hammasi» bo'lsa faqat shu guruhga tegishli yoki shu guruh o'quvchilari yechgan testlar qoladi
    if(H.sec === 'ALL') cols = cols.filter(c => c.inst.some(o => o.x.groupId === gid) || Object.keys(best[c.tid]).some(s => sids.has(s)));
    H._cur = { gid, cols, studs, best };
    const box = $('#hb-mx');
    if(!cols.length){ box.innerHTML = `<div class="card center muted">${t('hb.noTests')}</div>`; return; }
    if(!studs.length){ box.innerHTML = `<div class="card center muted">${t('hb.noStudents')}</div>`; return; }
    const colAvg = cols.map(o => { const v = studs.map(([sid]) => (best[o.tid][sid] || {}).p).filter(p => p != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; });
    const rows = studs.map(([sid, s], i) => {
      const ps = cols.map(o => (best[o.tid][sid] || {}).p);
      const done = ps.filter(p => p != null); const avg = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : null;
      return `<tr><td class="nm" title="${esc(s.name)}">${i + 1}. ${esc(s.name)}</td>${cols.map((o, j) => {
        const p = ps[j]; if(p == null) return `<td><span class="sc ${o.err ? 'lk' : 'na'}">${o.err ? '🔒' : '—'}</span></td>`;
        const b = best[o.tid][sid]; return `<td><span class="sc ${H.cls(p)}" title="${b.n > 1 ? t('hb.try', { n: b.n }) + ' · ' : ''}${b.at ? CI.fmtDT(b.at) : ''}">${p}%</span></td>`; }).join('')}
        <td><span class="sc ${H.cls(avg)}">${avg == null ? '—' : avg + '%'}</span></td><td>${done.length}/${cols.length}</td></tr>`; }).join('');
    const totDone = studs.reduce((a, [sid]) => a + cols.filter(o => best[o.tid][sid]).length, 0);
    const allV = []; studs.forEach(([sid]) => cols.forEach(o => { const b = best[o.tid][sid]; if(b) allV.push(b.p); }));
    const allAvg = allV.length ? Math.round(allV.reduce((a, b) => a + b, 0) / allV.length) : null;
    box.innerHTML = `<div class="hb-kpis"><div class="hb-kpi"><b>${studs.length}</b><small>${t('hb.students')}</small></div>
        <div class="hb-kpi"><b>${cols.length}</b><small>${t('hb.tests')} · ${esc(secName(H.sec))}</small></div>
        <div class="hb-kpi"><b>${allAvg == null ? '—' : allAvg + '%'}</b><small>${(t('hb.avg')+' · '+({uz:'Eng yaxshi',ru:'Лучшие',en:'Best',zh:'最高分'})[CI.lang])}</small></div>
        <div class="hb-kpi"><b>${Math.round(totDone / Math.max(1, studs.length * cols.length) * 100)}%</b><small>${t('hb.done')}</small></div></div>
      <div class="mx"><table><thead><tr><th class="nm">${t('hb.student')}</th>${cols.map((o, j) => `<th><div class="th-t" onclick="HB.testMenu('${o.tid}')" title="${esc(o.x.title)}">
          <span class="st-dot ${o.x.status === 'open' && o.x.groupId === gid ? 'open' : o.x.status === 'closed' || o.x.status === 'open' ? 'closed' : 'draft'}"></span><b>${o.les != null ? o.les : j + 1}</b><small>${esc(o.les != null ? o.sec.replace('UZ', t('hb.uzShort')) : o.x.title)}</small></div></th>`).join('')}
        <th>${(t('hb.avg')+' · '+({uz:'Eng yaxshi',ru:'Лучшие',en:'Best',zh:'最高分'})[CI.lang])}</th><th>${t('hb.done')}</th></tr></thead><tbody>${rows}</tbody>
        <tfoot><tr><td class="nm">${(t('hb.avg')+' · '+({uz:'Eng yaxshi',ru:'Лучшие',en:'Best',zh:'最高分'})[CI.lang])}</td>${colAvg.map(p => `<td><span class="sc ${H.cls(p)}">${p == null ? '—' : p + '%'}</span></td>`).join('')}<td><span class="sc ${H.cls(allAvg)}">${allAvg == null ? '—' : allAvg + '%'}</span></td><td></td></tr></tfoot></table></div>
      <div class="hb-legend"><span><span class="sc g5">86+</span></span><span><span class="sc g4">71–85</span></span><span><span class="sc g3">56–70</span></span><span><span class="sc g2">0–55</span></span>
        <span>${t('hb.legend.na')}</span>${Object.keys(H.resErr).length ? `<span>${t('hb.legend.lk')}</span>` : ''}
        <span><span class="st-dot open"></span> ${t('hb.open')}</span><span><span class="st-dot closed"></span> ${t('hb.closed')}</span><span>👆 ${t('hb.legendClick')}</span></div>`;
    $('#hb-xl').onclick = resExcel;
    if(H.openTm){ const tm = H.openTm; H.openTm = null; const c = cols.find(x => x.tid === tm || x.inst.some(o => o.tid === tm)); if(c) setTimeout(() => H.testMenu(c.tid), 200); }
  }catch(e){ const b = $('#hb-mx'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
}

function resExcel(){
  const c = H._cur; if(!c) return;
  const head = ['#', t('hb.student')].concat(c.cols.map(o => o.x.title), [(t('hb.avg')+' · '+({uz:'Eng yaxshi',ru:'Лучшие',en:'Best',zh:'最高分'})[CI.lang]) + ' %', t('hb.done')]);
  const rows = [head];
  c.studs.forEach(([sid, s], i) => {
    const ps = c.cols.map(o => (c.best[o.tid][sid] || {}).p); const done = ps.filter(p => p != null);
    rows.push([i + 1, s.name].concat(ps.map(p => p == null ? '' : p), [done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : '', done.length + '/' + c.cols.length]));
  });
  rows.push(['', (t('hb.avg')+' · '+({uz:'Eng yaxshi',ru:'Лучшие',en:'Best',zh:'最高分'})[CI.lang])].concat(c.cols.map(o => { const v = c.studs.map(([sid]) => (c.best[o.tid][sid] || {}).p).filter(p => p != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : ''; }), ['', '']));
  const links = [['#', t('hb.xTest'), t('hb.xStatus'), t('hb.xLink')]].concat(c.cols.map((o, i) => [i + 1, o.x.title, o.x.status, CI.siteRoot() + 'laoshi/?t=' + o.rep.tid]));
  CI.downloadXlsx(CI.safeName(gName(c.gid) + '_' + secName(H.sec) + '_' + t('hb.xRes')) + '.xlsx', [
    { name: t('hb.xRes'), rows, cols: [4, 28].concat(c.cols.map(() => 14), [12, 10]) },
    { name: t('hb.tests'), rows: links, cols: [4, 40, 10, 60] }]);
}

H.testMenu = async key => {
  const col = ((H._cur || {}).cols || []).find(c => c.tid === key); if(!col) return;
  const o = col.rep, x = o.x, gid = H.gid, can = canEditTest(x);
  const mine = col.inst.find(z => z.x.groupId === gid);           // shu guruhning o'z nusxasi
  const busy = !mine && x.groupId && x.groupId !== gid && x.status === 'open';   // boshqa guruh hozir yechyapti
  const acts = [];
  if(mine){
    if(mine.x.status !== 'open' && canEditTest(mine.x)) acts.push({ label: t('hb.reopen'), cls: 'btn-brand', fn: () => { setStatus(mine, 'open'); } });
    if(mine.x.status === 'open' && canEditTest(mine.x)) acts.push({ label: t('hb.close'), cls: 'btn-ghost', fn: () => { setStatus(mine, 'closed'); } });
  } else {
    acts.push({ label: t('hb.copyHere', { g: esc(gName(gid)) }), cls: 'btn-brand', fn: () => { copyHere(col); } });
    if(can && !busy) acts.push({ label: t('hb.moveHere'), cls: 'btn-ghost', fn: () => { openHere(o); } });
  }
  const link = CI.siteRoot() + 'laoshi/?t=' + (mine || o).tid;
  acts.push({ label: t('hb.openTest'), cls: 'btn-ghost', fn: () => { window.open(CI.siteRoot() + 'laoshi/#live/' + (mine || o).tid, '_blank'); } });
  acts.push({ label: t('c.close'), cls: 'btn-ghost' });
  const where = col.inst.map(z => `${esc(z.x.groupId ? gName(z.x.groupId) : t('hb.noGroup'))} ${CI.pill(z.x.status === 'open' ? 'p-green' : 'p-gray', z.x.status === 'open' ? t('hb.open') : z.x.status === 'closed' ? t('hb.closed') : t('hb.draft'))}`).join('<br>');
  // shu guruhga ochilgan nusxalar — 2 marta (yoki ko'proq) ochilib qolsa, ortiqchasini (1 ta bo'lsa ham) o'chirish mumkin
  const here = col.inst.filter(z => z.x.groupId === gid).sort((a, b) => (a.x.createdAt || 0) - (b.x.createdAt || 0));
  const nRes = z => Object.keys(H.res[z.tid] || {}).length;
  const hereHTML = here.length ? `<div class="mt" style="border-top:1px solid var(--line);padding-top:8px">
      ${here.length > 1 ? `<div class="note red" style="margin-bottom:6px">⚠️ ${t('hb.dupOpen', { n: here.length, g: esc(gName(gid)) })}</div>` : ''}
      ${here.map((z, i) => `<div class="flex" style="justify-content:space-between;align-items:center;gap:8px;padding:4px 0">
        <span>${i + 1}. ${CI.pill(z.x.status === 'open' ? 'p-green' : 'p-gray', z.x.status === 'open' ? t('hb.open') : t('hb.closed'))} 🕒 ${z.x.createdAt ? esc(CI.fmtDT(z.x.createdAt)) : '—'} · ${t('hb.nRes', { n: nRes(z) })}${z.x.ownerName ? ' · ' + esc(z.x.ownerName) : ''}</span>
        ${canEditTest(z.x) ? `<button class="btn-ghost btn-sm" style="color:var(--red)" onclick="HB.delCopy('${z.tid}')">🗑 ${t('hb.delCopy')}</button>` : ''}</div>`).join('')}</div>` : '';
  H._delCol = col;
  CI.modal({ title: esc(x.title), html: `<p style="line-height:1.9">${where}</p>${hereHTML}
     ${mine ? `<div class="linkbox mt"><input readonly value="${esc(link)}"><button class="btn-ghost btn-sm" onclick="CI.copy(${CI.jsq(link)}, this)">${t('c.copy')}</button></div>`
       : `<div class="note mt">${t('hb.copyHint', { g: esc(gName(gid)) })}</div>`}`, actions: acts });
};
// Guruhga ochilgan test nusxasini o'chirish (savatga — CI.trashPut, tiklasa bo'ladi)
H.delCopy = async tid => {
  const col = H._delCol, z = col && col.inst.find(o => o.tid === tid); if(!z) return;
  const n = Object.keys(H.res[tid] || {}).length;
  if(!(await CI.confirm(t('hb.delCopyQ', { name: esc(z.x.title), g: esc(gName(z.x.groupId)), n }), { danger: true }))) return;
  try{
    const [k, s, r] = await Promise.all(['testKeys/', 'sessions/', 'results/'].map(p => CI.db.ref(p + tid).once('value').then(v => v.val()).catch(() => null)));
    if(CI.trashPut) await CI.trashPut('test', z.x.ownerUid, z.x.title, { test: z.x, keys: k, sessions: s, results: r }, { refId: tid });
    await CI.db.ref().update({ ['tests/' + tid]: null, ['testKeys/' + tid]: null, ['sessions/' + tid]: null, ['results/' + tid]: null });
    CI.log('test.delete', { targetName: z.x.title, testId: tid, groupId: z.x.groupId, note: gName(z.x.groupId) });
    document.querySelectorAll('.modal-bg,.modal-wrap,.ci-modal').forEach(m => m.remove());
    H.tests = null; delete H.res[tid]; CI.toast(t('hb.delCopyOk'), 'ok'); draw();
  }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
};
async function copyHere(col){
  const src = col.inst.find(z => z.tid === col.tid) || col.rep, gid = H.gid;
  try{
    let keys = null;
    for(const z of [src].concat(col.inst)){ try{ keys = (await CI.db.ref('testKeys/' + z.tid).once('value')).val(); }catch(e){} if(keys) break; }
    if(!keys){ try{ keys = (await CI.db.ref('libKeys/' + src.tid).once('value')).val(); }catch(e){} }
    if(!keys || !keys.answers) return CI.toast(t('hb.noKeys'), 'err');
    const nid = CI.rid(10), copy = JSON.parse(JSON.stringify(src.x));
    ['shared', 'updatedBy', 'startAt', 'endAt'].forEach(k => delete copy[k]);
    Object.assign(copy, { ownerUid: CI.me(), ownerName: CI.myName(), createdAt: Date.now(), updatedAt: Date.now(), status: 'open', sourceId: src.tid, groupId: gid });
    await CI.db.ref().update({ ['tests/' + nid]: copy, ['testKeys/' + nid]: { answers: keys.answers, pin: (window.L && window.L.newPin ? window.L.newPin() : String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000)) } });
    CI.log('test.copy', { targetName: copy.title, testId: nid, groupId: gid, note: gName(gid) });
    H.tests = null; CI.toast(t('hb.copied', { g: gName(gid) }), 'ok'); draw();
  }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
}
async function openHere(o){
  const gid = H.gid;
  if(!(await CI.confirm(t('hb.openHereQ', { g: esc(gName(gid)), prev: '' })))) return;
  try{ await CI.db.ref('tests/' + o.tid).update({ groupId: gid, status: 'open' }); o.x.groupId = gid; o.x.status = 'open';
    CI.log('test.open', { targetName: o.x.title, groupId: gid, note: gName(gid) }); CI.toast(t('hb.saved'), 'ok'); draw(); }
  catch(e){ CI.toast(CI.errMsg(e), 'err'); }
}
async function setStatus(o, st){
  try{ await CI.db.ref('tests/' + o.tid + '/status').set(st); o.x.status = st; CI.toast(t('hb.saved'), 'ok'); draw(); }
  catch(e){ CI.toast(CI.errMsg(e), 'err'); }
}

/* ================================================================ OYLIK HISOBOT */
H.setMonth = v => { if(/^\d{4}-\d{2}$/.test(v)){ H.month = v; draw(); } };
H.shiftMonth = d => { const [y, m] = H.month.split('-').map(Number); const dt = new Date(y, m - 1 + d, 1); H.month = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0'); draw(); };
H.mGid = CI.ls.get('hb.mgid') || '*';
H.setMGid = v => { H.mGid = v; CI.ls.set('hb.mgid', v); draw(); };

async function monthData(gid, month, tests){
  const [att, pay] = await Promise.all([
    CI.db.ref('attendance/' + gid).once('value').then(s => s.val() || {}).catch(() => ({})),
    (CI.canPay ? CI.canPay() : CI.isAdmin()) ? CI.db.ref('payments/' + month + '/' + gid).once('value').then(s => s.val() || {}).catch(() => null) : Promise.resolve(null),
    G.loadStudents(gid)
  ]);
  const keys = Object.keys(att).filter(k => k.startsWith(month) && (att[k].rec || (att[k].meta && (att[k].meta.closedAt || att[k].meta.open)))).sort();
  const studs = G.sortedStudents(gid);
  const gTests = tests;
  await Promise.all(gTests.map(o => loadRes(o.tid)));
  const per = studs.map(([sid, s]) => {
    const c = { p: 0, l: 0, a: 0, e: 0 };
    keys.forEach(k => { const r = (att[k].rec || {})[sid]; if(r && c[r.st] != null) c[r.st]++; else if(r == null) c.a += 0; });
    const marked = c.p + c.l + c.a; const attPct = marked ? Math.round((c.p + c.l) / marked * 100) : null;
    const tv = [];
    gTests.forEach(o => { for(const [k, r] of Object.entries(H.res[o.tid] || {})){ if(k.replace(/-\d+$/, '') !== sid) continue; const at = r.gradedAt ? CI.dayKey(new Date(r.gradedAt)) : ''; if(at.startsWith(month)){ const p = H.pct(r); if(p != null) tv.push(p); } } });
    const testAvg = tv.length ? Math.round(tv.reduce((a, b) => a + b, 0) / tv.length) : null;
    const py = pay ? pay[sid] : null;
    return { sid, name: s.name, c, attPct, testN: tv.length, testAvg, pay: py };
  });
  const attV = per.map(r => r.attPct).filter(v => v != null), tV = per.map(r => r.testAvg).filter(v => v != null);
  return { gid, name: gName(gid), owner: (G.groups[gid] || {}).ownerName || '', lessons: keys.length, hours: +(keys.reduce((n,k) => n + (Number(att[k].meta?.durationMin) > 0 ? Number(att[k].meta.durationMin) : 90),0)/60).toFixed(2), per,
    attAvg: attV.length ? Math.round(attV.reduce((a, b) => a + b, 0) / attV.length) : null,
    testAvg: tV.length ? Math.round(tV.reduce((a, b) => a + b, 0) / tV.length) : null,
    paid: pay ? per.filter(r => r.pay && (r.pay.st === 'paid' || r.pay.st === 'free')).length : null,
    sum: pay ? per.reduce((a, r) => a + (r.pay && +r.pay.amt || 0), 0) : null };
}

async function drawMonth(body){
  const gs = groupsList();
  body.innerHTML = `<div class="hb-bar no-print">
      <div><label>${t('hb.month')}</label><div class="flex"><button class="btn-ghost btn-sm" onclick="HB.shiftMonth(-1)">‹</button><input type="month" value="${H.month}" onchange="HB.setMonth(this.value)" style="width:auto"><button class="btn-ghost btn-sm" onclick="HB.shiftMonth(1)">›</button></div></div>
      <div><label>${t('hb.group')}</label><select onchange="HB.setMGid(this.value)"><option value="*">${t('hb.all')}</option>${gs.map(([gid, g]) => `<option value="${gid}" ${gid === H.mGid ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></div>
      <div style="flex:1"></div>
      <div><button class="btn-ghost btn-sm" onclick="window.print()">🖨 ${t('hb.print')}</button> <button class="btn-brand btn-sm" id="hb-mxl">⬇ ${t('hb.excel')}</button></div></div>
    <p class="muted no-print" style="font-size:13px">${t('hb.mHint')}</p><div id="hb-m"><p class="muted center">${t('hb.load')}</p></div>`;
  const month = H.month, sel = H.mGid;
  try{
    const tests = await loadTests();
    const ids = (sel === '*' ? gs.map(([g]) => g) : [sel]).filter(g => G.groups[g]);
    const data = await Promise.all(ids.map(g => monthData(g, month, tests)));
    if(H.month !== month || H.tab !== 'month') return;
    H._month = data;
    const admin = CI.canPay ? CI.canPay() : CI.isAdmin();
    const tl = data.reduce((a, d) => a + d.lessons, 0);
    const box = $('#hb-m');
    box.innerHTML = `<p class="muted">${({uz:'Barcha baholangan urinishlar · Davomiylik kiritilmasa 90 daqiqa',ru:'Все оценённые попытки · По умолчанию 90 мин',en:'All graded attempts · Default duration 90 min',zh:'所有已评分的尝试 · 默认90分钟'})[CI.lang]}</p><div class="hb-kpis"><div class="hb-kpi"><b>${data.length}</b><small>${t('hb.mGroups')}</small></div>
        <div class="hb-kpi"><b>${tl}</b><small>${t('hb.lessons')}</small></div><div class="hb-kpi"><b>${(+data.reduce((n,d)=>n+d.hours,0).toFixed(2)).toLocaleString()}</b><small>${t('hb.hours')}</small></div>
        <div class="hb-kpi"><b>${data.reduce((a, d) => a + d.per.length, 0)}</b><small>${t('hb.students')}</small></div></div>
      <div class="tbl mb"><table><thead><tr><th>${t('hb.group')}</th><th>${t('hb.teacher')}</th><th>${t('hb.lessons')}</th><th>${t('hb.hours')}</th><th>${t('hb.students')}</th><th>${t('hb.att')}</th><th>${t('hb.tests')}</th>${admin ? `<th>${t('hb.pay')}</th>` : ''}</tr></thead>
        <tbody>${data.map(d => `<tr><td><b>${esc(d.name)}</b></td><td>${esc(d.owner)}</td><td>${d.lessons}</td><td>${d.hours}</td><td>${d.per.length}</td>
          <td><span class="sc ${H.cls(d.attAvg)}">${d.attAvg == null ? '—' : d.attAvg + '%'}</span></td><td><span class="sc ${H.cls(d.testAvg)}">${d.testAvg == null ? '—' : d.testAvg + '%'}</span></td>
          ${admin ? `<td>${d.paid == null ? '—' : d.paid+'/'+d.per.length}${d.sum ? ' · ' + d.sum.toLocaleString() : ''}</td>` : ''}</tr>`).join('') || `<tr><td colspan="8" class="muted center">${t('hb.none')}</td></tr>`}</tbody></table></div>
      ${data.map(d => `<div class="card"><h2 style="font-size:18px">${esc(d.name)} <span class="muted" style="font-size:13px;font-weight:500">· ${d.lessons} ${t('hb.lessons').toLowerCase()} · ${d.hours} ${t('hb.hours').toLowerCase()}</span></h2>
        ${d.per.length ? `<div class="tbl"><table><thead><tr><th>${t('hb.student')}</th><th>✓ ${t('hb.present')}</th><th>⏰ ${t('hb.late')}</th><th>✗ ${t('hb.absent')}</th><th>${t('hb.excused')}</th><th>${t('hb.att')}</th><th>${t('hb.tests')}</th>${admin ? `<th>${t('hb.pay')}</th>` : ''}</tr></thead><tbody>
        ${d.per.map(r => `<tr><td>${esc(r.name)}</td><td>${r.c.p}</td><td>${r.c.l}</td><td>${r.c.a}</td><td>${r.c.e}</td><td><span class="sc ${H.cls(r.attPct)}">${r.attPct == null ? '—' : r.attPct + '%'}</span></td>
          <td>${r.testN ? `<span class="sc ${H.cls(r.testAvg)}">${r.testAvg}%</span> <small class="muted">(${r.testN})</small>` : '—'}</td>
          ${admin ? `<td>${r.pay ? t('hb.p.' + r.pay.st) + (r.pay.amt ? ' · ' + (+r.pay.amt).toLocaleString() : '') : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : `<p class="muted">${t('hb.noStudents')}</p>`}</div>`).join('')}`;
    $('#hb-mxl').onclick = monthExcel;
  }catch(e){ const b = $('#hb-m'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
}

function monthExcel(){
  const data = H._month || []; const admin = CI.canPay ? CI.canPay() : CI.isAdmin();
  const sum = [[t('hb.group'), t('hb.teacher'), t('hb.lessons'), t('hb.hours'), t('hb.students'), t('hb.att') + ' %', t('hb.tests') + ' %'].concat(admin ? [t('hb.xPaid'), t('hb.xIncome')] : [])];
  data.forEach(d => sum.push([d.name, d.owner, d.lessons, d.hours, d.per.length, d.attAvg == null ? '' : d.attAvg, d.testAvg == null ? '' : d.testAvg].concat(admin ? [d.paid == null ? '—' : d.paid + '/' + d.per.length, d.sum ?? '—'] : [])));
  sum.push([t('hb.sum'), '', data.reduce((a, d) => a + d.lessons, 0), data.reduce((a, d) => a + d.hours, 0), data.reduce((a, d) => a + d.per.length, 0), '', ''].concat(admin ? ['', data.some(d=>d.sum==null) ? '—' : data.reduce((a,d)=>a+d.sum,0)] : []));
  const sheets = [{ name: H.month + ' ' + t('hb.xSummary'), rows: sum, cols: [30, 20, 10, 8, 12, 14, 12, 12, 16] }];
  data.forEach(d => {
    const rows = [[t('hb.student'), t('hb.present'), t('hb.late'), t('hb.absent'), t('hb.excused'), t('hb.att') + ' %', t('hb.tests') + ' (' + t('hb.xCount') + ')', t('hb.tests') + ' %'].concat(admin ? [t('hb.pay'), t('hb.xAmount')] : [])];
    d.per.forEach(r => rows.push([r.name, r.c.p, r.c.l, r.c.a, r.c.e, r.attPct == null ? '' : r.attPct, r.testN, r.testAvg == null ? '' : r.testAvg].concat(admin ? [r.pay ? t('hb.p.' + r.pay.st) : '', r.pay && r.pay.amt ? +r.pay.amt : ''] : [])));
    sheets.push({ name: d.name, rows, cols: [28, 8, 10, 9, 9, 12, 12, 10, 12, 12] });
  });
  CI.downloadXlsx(CI.safeName(t('hb.tab.month').replace(/^\S+\s/, '')) + '_' + H.month + '.xlsx', sheets);
}
})();
