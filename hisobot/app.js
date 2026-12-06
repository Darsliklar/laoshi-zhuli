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

CI.add({
uz:{
  'hb.title':'Hisobotlar', 'hb.sub':"Natijalar, oylik hisobot, arizalar",
  'hb.tab.res':'📊 Test natijalari', 'hb.tab.month':'🗓 Oylik hisobot', 'hb.tab.apps':'📝 Arizalar', 'hb.tab.promo':"🎁 Promokod va a'lochilar",
  'hb.group':'Guruh', 'hb.section':"Bo'lim", 'hb.all':'Hammasi', 'hb.other':'Boshqa', 'hb.uz':"O'zbek tili",
  'hb.load':'Yuklanmoqda…', 'hb.noTests':"Bu bo'limda test yo'q.", 'hb.noStudents':"Guruhda o'quvchi yo'q.",
  'hb.student':"O'quvchi", 'hb.avg':"O'rtacha", 'hb.done':'Yechgan', 'hb.excel':'Excel', 'hb.print':'Chop etish',
  'hb.legend.na':'— yechmagan', 'hb.legend.lk':"🔒 natijani ko'rishga ruxsat yo'q (boshqa laoshining testi)",
  'hb.open':'Ochiq', 'hb.closed':'Yopiq', 'hb.draft':'Qoralama',
  'hb.tmenu':'Test: {t}', 'hb.forGroup':'Hozir ochiq guruh: {g}', 'hb.noGroup':'guruhga biriktirilmagan',
  'hb.openHere':'✅ «{g}» guruhiga ochish', 'hb.openHereQ':"Test «{g}» guruhiga ochiladi.{prev}",
  'hb.prevGroup':" Diqqat: hozir u «{p}» guruhiga ochiq — o'sha guruh o'quvchilari endi bu testni yangidan boshlay olmaydi (eski natijalari saqlanadi).",
  'hb.copyHere':'📄 «{g}» guruhiga nusxa olib ochish', 'hb.moveHere':"↪ Testni shu guruhga ko'chirish",
  'hb.copyHint':"«Nusxa olib ochish» — test shu guruh uchun alohida nusxa bo'lib ochiladi. Boshqa guruhlar o'z testini yechishda davom etadi, jadvalda esa ikkalasi bitta dars ustunida ko'rinadi.",
  'hb.copied':"Nusxa «{g}» guruhiga ochildi ✅", 'hb.noKeys':"Bu testning javob kalitlarini o'qishga ruxsat yo'q — test egasi yoki admin nusxa olishi kerak.",
  'hb.close':'⏸ Yopish', 'hb.reopen':'▶️ Qayta ochish', 'hb.openTest':'↗ Testni ochish', 'hb.noRight':"Bu testni faqat egasi yoki admin o'zgartira oladi.",
  'hb.saved':'Saqlandi', 'hb.month':'Oy', 'hb.lessons':'Darslar', 'hb.hours':'Soat', 'hb.att':'Davomat', 'hb.tests':'Testlar',
  'hb.pay':"To'lov", 'hb.teacher':'Laoshi', 'hb.students':"O'quvchilar", 'hb.present':'Keldi', 'hb.late':'Kechikdi', 'hb.absent':'Kelmadi', 'hb.excused':'Sababli',
  'hb.sum':'Jami', 'hb.mGroups':'Guruhlar', 'hb.mHint':"Darslar davomat yozuvlaridan sanaladi (1 dars = 90 daqiqa). Test o'rtachasi — shu oyda baholangan natijalar.",
  'hb.none':"Ma'lumot yo'q", 'hb.pick':'Guruhni tanlang', 'hb.adminOnly':"Bu bo'lim faqat administrator uchun.",
  'hb.p.paid':"To'lagan", 'hb.p.part':'Qisman', 'hb.p.none':"To'lamagan", 'hb.p.free':'Ozod',
  'hb.sbErr':"Server bilan ulanib bo'lmadi: {e}"
},
ru:{ 'hb.title':'Отчёты', 'hb.sub':'Результаты, месячный отчёт, заявки', 'hb.tab.res':'📊 Результаты тестов', 'hb.tab.month':'🗓 Месячный отчёт', 'hb.tab.apps':'📝 Заявки', 'hb.tab.promo':'🎁 Промокоды и лучшие',
  'hb.group':'Группа', 'hb.section':'Раздел', 'hb.all':'Все', 'hb.student':'Ученик', 'hb.avg':'Среднее', 'hb.month':'Месяц', 'hb.lessons':'Уроки', 'hb.hours':'Часы', 'hb.att':'Посещаемость' },
en:{ 'hb.title':'Reports', 'hb.sub':'Results, monthly report, applications', 'hb.tab.res':'📊 Test results', 'hb.tab.month':'🗓 Monthly report', 'hb.tab.apps':'📝 Applications', 'hb.tab.promo':'🎁 Promo codes & top students',
  'hb.group':'Group', 'hb.section':'Section', 'hb.all':'All', 'hb.student':'Student', 'hb.avg':'Average', 'hb.month':'Month', 'hb.lessons':'Lessons', 'hb.hours':'Hours', 'hb.att':'Attendance' },
zh:{ 'hb.title':'报表', 'hb.sub':'成绩、月报、报名', 'hb.tab.res':'📊 测验成绩', 'hb.tab.month':'🗓 月度报告', 'hb.tab.apps':'📝 报名申请', 'hb.tab.promo':'🎁 优惠码与优秀学生',
  'hb.group':'班级', 'hb.section':'类别', 'hb.all':'全部', 'hb.student':'学生', 'hb.avg':'平均', 'hb.month':'月份', 'hb.lessons':'课次', 'hb.hours':'课时', 'hb.att':'出勤' }
});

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

/* Supabase (arizalar, promokodlar): Firebase kirishi orqali teacher-auth sessiyasi */
const SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', SBK = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
H.pin = null;
H.sbSession = async (force) => {
  if(H.pin && !force) return H.pin;
  if(!force){ try{ const c = JSON.parse(sessionStorage.getItem('hb.pin') || 'null'); if(c && c.u === CI.me() && Date.now() - c.at < 20 * 3600e3){ H.pin = c.p; return H.pin; } }catch(e){} }
  const idToken = await CI.user.getIdToken(true);
  const r = await fetch(SB + '/functions/v1/teacher-auth', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: JSON.stringify({ idToken }) });
  const d = await r.json().catch(() => ({}));
  if(!r.ok || !d.token) throw new Error(d.error || ('HTTP ' + r.status));
  H.pin = d.token; try{ sessionStorage.setItem('hb.pin', JSON.stringify({ u: CI.me(), p: d.token, at: Date.now() })); }catch(e){}
  return H.pin;
};
H.rpc = async (fn, args, retry) => {
  const pin = await H.sbSession(retry);
  const r = await fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: JSON.stringify(Object.assign({ p_pin: pin }, args || {})) });
  const d = await r.json().catch(() => null);
  if(!r.ok){ const msg = (d && (d.message || d.hint)) || ('HTTP ' + r.status); if(/bad_session/.test(msg) && !retry){ H.pin = null; return H.rpc(fn, args, true); } throw new Error(msg); }
  return d;
};

/* ---------------------------------------------------------------- karkas */
CI.requireTeacher(app, () => { G.listen(() => draw()); draw(); }, { onProfile: () => draw() });
document.addEventListener('ci:lang', () => { if(CI.user && CI.profile) draw(); });

H.go = tab => { H.tab = tab; CI.ls.set('hb.tab', tab); draw(); };
function draw(){
  const admin = CI.isAdmin();
  if(!admin && (H.tab === 'apps' || H.tab === 'promo')) H.tab = 'res';
  const tabs = [['res'], ['month']].concat(admin ? [['apps'], ['promo']] : []);
  app.innerHTML = CI.topbar({ title: t('hb.title'), sub: t('hb.sub'), right: CI.userMenu() }) +
    `<div class="tabs no-print">${tabs.map(([v]) => `<button class="tab ${H.tab === v ? 'on' : ''}" onclick="HB.go('${v}')">${t('hb.tab.' + v)}</button>`).join('')}</div><div id="hb-body"></div>`;
  const body = $('#hb-body');
  if(!G.loaded){ body.innerHTML = `<p class="muted center">${t('hb.load')}</p>`; return; }
  if(H.tab === 'res') drawRes(body);
  else if(H.tab === 'month') drawMonth(body);
  else if(H.tab === 'apps') H.drawApps(body);
  else if(H.tab === 'promo') H.drawPromo(body);
}
H.draw = draw;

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
async function loadRes(tid, force){
  if(H.res[tid] && !force) return H.res[tid];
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
        const b = best[o.tid][sid]; return `<td><span class="sc ${H.cls(p)}" title="${b.n > 1 ? b.n + '-urinish · ' : ''}${b.at ? CI.fmtDT(b.at) : ''}">${p}%</span></td>`; }).join('')}
        <td><span class="sc ${H.cls(avg)}">${avg == null ? '—' : avg + '%'}</span></td><td>${done.length}/${cols.length}</td></tr>`; }).join('');
    const totDone = studs.reduce((a, [sid]) => a + cols.filter(o => best[o.tid][sid]).length, 0);
    const allV = []; studs.forEach(([sid]) => cols.forEach(o => { const b = best[o.tid][sid]; if(b) allV.push(b.p); }));
    const allAvg = allV.length ? Math.round(allV.reduce((a, b) => a + b, 0) / allV.length) : null;
    box.innerHTML = `<div class="hb-kpis"><div class="hb-kpi"><b>${studs.length}</b><small>${t('hb.students')}</small></div>
        <div class="hb-kpi"><b>${cols.length}</b><small>${t('hb.tests')} · ${esc(secName(H.sec))}</small></div>
        <div class="hb-kpi"><b>${allAvg == null ? '—' : allAvg + '%'}</b><small>${t('hb.avg')}</small></div>
        <div class="hb-kpi"><b>${Math.round(totDone / Math.max(1, studs.length * cols.length) * 100)}%</b><small>${t('hb.done')}</small></div></div>
      <div class="mx"><table><thead><tr><th class="nm">${t('hb.student')}</th>${cols.map((o, j) => `<th><div class="th-t" onclick="HB.testMenu('${o.tid}')" title="${esc(o.x.title)}">
          <span class="st-dot ${o.x.status === 'open' && o.x.groupId === gid ? 'open' : o.x.status === 'closed' || o.x.status === 'open' ? 'closed' : 'draft'}"></span><b>${o.les != null ? o.les : j + 1}</b><small>${esc(o.les != null ? o.sec.replace('UZ', "O'zb") : o.x.title)}</small></div></th>`).join('')}
        <th>${t('hb.avg')}</th><th>${t('hb.done')}</th></tr></thead><tbody>${rows}</tbody>
        <tfoot><tr><td class="nm">${t('hb.avg')}</td>${colAvg.map(p => `<td><span class="sc ${H.cls(p)}">${p == null ? '—' : p + '%'}</span></td>`).join('')}<td><span class="sc ${H.cls(allAvg)}">${allAvg == null ? '—' : allAvg + '%'}</span></td><td></td></tr></tfoot></table></div>
      <div class="hb-legend"><span><span class="sc g5">86+</span></span><span><span class="sc g4">71–85</span></span><span><span class="sc g3">56–70</span></span><span><span class="sc g2">0–55</span></span>
        <span>${t('hb.legend.na')}</span>${Object.keys(H.resErr).length ? `<span>${t('hb.legend.lk')}</span>` : ''}
        <span><span class="st-dot open"></span> ${t('hb.open')}</span><span><span class="st-dot closed"></span> ${t('hb.closed')}</span><span>👆 ustun raqamini bosing — testni shu guruhga ochish yoki yopish</span></div>`;
    $('#hb-xl').onclick = resExcel;
  }catch(e){ const b = $('#hb-mx'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
}

function resExcel(){
  const c = H._cur; if(!c) return;
  const head = ['#', t('hb.student')].concat(c.cols.map(o => o.x.title), [t('hb.avg') + ' %', t('hb.done')]);
  const rows = [head];
  c.studs.forEach(([sid, s], i) => {
    const ps = c.cols.map(o => (c.best[o.tid][sid] || {}).p); const done = ps.filter(p => p != null);
    rows.push([i + 1, s.name].concat(ps.map(p => p == null ? '' : p), [done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : '', done.length + '/' + c.cols.length]));
  });
  rows.push(['', t('hb.avg')].concat(c.cols.map(o => { const v = c.studs.map(([sid]) => (c.best[o.tid][sid] || {}).p).filter(p => p != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : ''; }), ['', '']));
  const links = [['#', 'Test', 'Holati', 'Havola']].concat(c.cols.map((o, i) => [i + 1, o.x.title, o.x.status, CI.siteRoot() + 'laoshi/?t=' + o.rep.tid]));
  CI.downloadXlsx(CI.safeName(gName(c.gid) + '_' + secName(H.sec) + '_natijalar') + '.xlsx', [
    { name: 'Natijalar (%)', rows, cols: [4, 28].concat(c.cols.map(() => 14), [12, 10]) },
    { name: 'Testlar', rows: links, cols: [4, 40, 10, 60] }]);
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
  CI.modal({ title: esc(x.title), html: `<p style="line-height:1.9">${where}</p>
     ${mine ? `<div class="linkbox mt"><input readonly value="${esc(link)}"><button class="btn-ghost btn-sm" onclick="CI.copy(${CI.jsq(link)}, this)">${t('c.copy')}</button></div>`
       : `<div class="note mt">${t('hb.copyHint', { g: esc(gName(gid)) })}</div>`}`, actions: acts });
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
    await CI.db.ref().update({ ['tests/' + nid]: copy, ['testKeys/' + nid]: { answers: keys.answers, pin: String(Math.floor(1000 + Math.random() * 9000)) } });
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
    CI.isAdmin() ? CI.db.ref('payments/' + month + '/' + gid).once('value').then(s => s.val() || {}).catch(() => ({})) : Promise.resolve(null),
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
  return { gid, name: gName(gid), owner: (G.groups[gid] || {}).ownerName || '', lessons: keys.length, hours: keys.length * 1.5, per,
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
    const admin = CI.isAdmin();
    const tl = data.reduce((a, d) => a + d.lessons, 0);
    const box = $('#hb-m');
    box.innerHTML = `<div class="hb-kpis"><div class="hb-kpi"><b>${data.length}</b><small>${t('hb.mGroups')}</small></div>
        <div class="hb-kpi"><b>${tl}</b><small>${t('hb.lessons')}</small></div><div class="hb-kpi"><b>${(tl * 1.5).toLocaleString()}</b><small>${t('hb.hours')}</small></div>
        <div class="hb-kpi"><b>${data.reduce((a, d) => a + d.per.length, 0)}</b><small>${t('hb.students')}</small></div></div>
      <div class="tbl mb"><table><thead><tr><th>${t('hb.group')}</th><th>${t('hb.teacher')}</th><th>${t('hb.lessons')}</th><th>${t('hb.hours')}</th><th>${t('hb.students')}</th><th>${t('hb.att')}</th><th>${t('hb.tests')}</th>${admin ? `<th>${t('hb.pay')}</th>` : ''}</tr></thead>
        <tbody>${data.map(d => `<tr><td><b>${esc(d.name)}</b></td><td>${esc(d.owner)}</td><td>${d.lessons}</td><td>${d.hours}</td><td>${d.per.length}</td>
          <td><span class="sc ${H.cls(d.attAvg)}">${d.attAvg == null ? '—' : d.attAvg + '%'}</span></td><td><span class="sc ${H.cls(d.testAvg)}">${d.testAvg == null ? '—' : d.testAvg + '%'}</span></td>
          ${admin ? `<td>${d.paid}/${d.per.length}${d.sum ? ' · ' + d.sum.toLocaleString() : ''}</td>` : ''}</tr>`).join('') || `<tr><td colspan="8" class="muted center">${t('hb.none')}</td></tr>`}</tbody></table></div>
      ${data.map(d => `<div class="card"><h2 style="font-size:18px">${esc(d.name)} <span class="muted" style="font-size:13px;font-weight:500">· ${d.lessons} ${t('hb.lessons').toLowerCase()} · ${d.hours} ${t('hb.hours').toLowerCase()}</span></h2>
        ${d.per.length ? `<div class="tbl"><table><thead><tr><th>${t('hb.student')}</th><th>✓ ${t('hb.present')}</th><th>⏰ ${t('hb.late')}</th><th>✗ ${t('hb.absent')}</th><th>${t('hb.excused')}</th><th>${t('hb.att')}</th><th>${t('hb.tests')}</th>${admin ? `<th>${t('hb.pay')}</th>` : ''}</tr></thead><tbody>
        ${d.per.map(r => `<tr><td>${esc(r.name)}</td><td>${r.c.p}</td><td>${r.c.l}</td><td>${r.c.a}</td><td>${r.c.e}</td><td><span class="sc ${H.cls(r.attPct)}">${r.attPct == null ? '—' : r.attPct + '%'}</span></td>
          <td>${r.testN ? `<span class="sc ${H.cls(r.testAvg)}">${r.testAvg}%</span> <small class="muted">(${r.testN})</small>` : '—'}</td>
          ${admin ? `<td>${r.pay ? t('hb.p.' + r.pay.st) + (r.pay.amt ? ' · ' + (+r.pay.amt).toLocaleString() : '') : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : `<p class="muted">${t('hb.noStudents')}</p>`}</div>`).join('')}`;
    $('#hb-mxl').onclick = monthExcel;
  }catch(e){ const b = $('#hb-m'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
}

function monthExcel(){
  const data = H._month || []; const admin = CI.isAdmin();
  const sum = [[t('hb.group'), t('hb.teacher'), t('hb.lessons'), t('hb.hours'), t('hb.students'), t('hb.att') + ' %', t('hb.tests') + ' %'].concat(admin ? ["To'lagan", "Tushum (so'm)"] : [])];
  data.forEach(d => sum.push([d.name, d.owner, d.lessons, d.hours, d.per.length, d.attAvg == null ? '' : d.attAvg, d.testAvg == null ? '' : d.testAvg].concat(admin ? [d.paid + '/' + d.per.length, d.sum || 0] : [])));
  sum.push([t('hb.sum'), '', data.reduce((a, d) => a + d.lessons, 0), data.reduce((a, d) => a + d.hours, 0), data.reduce((a, d) => a + d.per.length, 0), '', ''].concat(admin ? ['', data.reduce((a, d) => a + (d.sum || 0), 0)] : []));
  const sheets = [{ name: H.month + ' umumiy', rows: sum, cols: [30, 20, 10, 8, 12, 14, 12, 12, 16] }];
  data.forEach(d => {
    const rows = [[t('hb.student'), t('hb.present'), t('hb.late'), t('hb.absent'), t('hb.excused'), t('hb.att') + ' %', t('hb.tests') + ' (soni)', t('hb.tests') + ' %'].concat(admin ? [t('hb.pay'), "Miqdor"] : [])];
    d.per.forEach(r => rows.push([r.name, r.c.p, r.c.l, r.c.a, r.c.e, r.attPct == null ? '' : r.attPct, r.testN, r.testAvg == null ? '' : r.testAvg].concat(admin ? [r.pay ? t('hb.p.' + r.pay.st) : '', r.pay && r.pay.amt ? +r.pay.amt : ''] : [])));
    sheets.push({ name: d.name, rows, cols: [28, 8, 10, 9, 9, 12, 12, 10, 12, 12] });
  });
  CI.downloadXlsx('Oylik_hisobot_' + H.month + '.xlsx', sheets);
}
})();
