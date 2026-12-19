/* ============================================================================
   ⚠️ KETIB QOLISH XAVFI — har bir o'quvchi uchun bitta ball (0–100) va sabablari.
   Manbalar: davomat (Firebase attendance), to'lovlar (payments — faqat admin),
   Zhuli testlari (results), HSK Xotira / O'zbekcha Xotira faolligi (Supabase t_risk_act).
   Ball qanday hisoblanadi — pastdagi RULES. Hech narsa avtomatik yuborilmaydi:
   laoshi ro'yxatni ko'radi, o'quvchi bilan bog'lanadi va «📞 Gaplashdim» deb belgilaydi.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('rk.' + k, v);

CI.add({
uz:{ 'hb.tab.risk':'⚠️ Ketib qolish xavfi', 'rk.hint':"Davomat, to'lov, testlar va ilovadagi faollik birlashtirilgan. Ball qancha yuqori bo'lsa, o'quvchi tashlab ketishi ehtimoli shuncha katta. Oxirgi 30 kun hisobga olinadi.",
  'rk.high':'Yuqori xavf', 'rk.mid':"O'rtacha", 'rk.low':'Yaxshi', 'rk.all':'Hammasi', 'rk.onlyRisk':'Faqat xavfdagilar', 'rk.group':'Guruh', 'rk.student':"O'quvchi", 'rk.score':'Ball', 'rk.why':'Sabablari',
  'rk.abs':'{n} ta darsga ketma-ket kelmadi', 'rk.att':'Davomat {p}%', 'rk.unpaid':"{m} oyi to'lanmagan", 'rk.part':"{m} oyi qisman to'langan", 'rk.tests':"{n} ta testni topshirmadi", 'rk.drop':"Test natijasi tushdi: {a}% → {b}%",
  'rk.app':"{n} kundan beri ilovaga kirmagan", 'rk.appNever':'Ilovaga hech kirmagan', 'rk.ok':"Hammasi joyida", 'rk.called':"📞 Gaplashdim", 'rk.calledAt':'📞 {d} gaplashilgan', 'rk.undo':'Bekor',
  'rk.none':"Bu guruhda o'quvchi yo'q", 'rk.load':'Hisoblanmoqda…', 'rk.noLessons':"Oxirgi 30 kunda darsi bo'lmagan guruhlar ko'rsatilmadi: {g}", 'rk.excel':'Excel', 'rk.payNote':"To'lov ma'lumoti faqat administratorga ko'rinadi", 'rk.how':'Ball qanday hisoblanadi?',
  'rk.howText':"Ketma-ket qoldirilgan darslar: 1 → +10, 2 → +25, 3+ → +40 · Davomat 60% dan past → +15, 80% dan past → +7 · Joriy oy to'lanmagan (10-sanadan keyin) → +25, qisman → +10 · O'tgan oy to'lanmagan → +15 · 2+ testni topshirmagan → +12 · Test natijasi 15%+ tushgan → +10 · Ilovaga 7+ kun kirmagan → +8, 14+ kun → +15 · 50+ ball = yuqori xavf, 25–49 = o'rtacha." },
ru:{ 'hb.tab.risk':'⚠️ Риск ухода', 'rk.hint':'Посещаемость, оплата, тесты и активность в приложении вместе. Чем выше балл, тем выше вероятность, что ученик уйдёт. Учитываются последние 30 дней.',
  'rk.high':'Высокий риск', 'rk.mid':'Средний', 'rk.low':'Хорошо', 'rk.all':'Все', 'rk.onlyRisk':'Только в зоне риска', 'rk.group':'Группа', 'rk.student':'Ученик', 'rk.score':'Балл', 'rk.why':'Причины',
  'rk.abs':'Пропустил {n} урока подряд', 'rk.att':'Посещаемость {p}%', 'rk.unpaid':'{m} не оплачен', 'rk.part':'{m} оплачен частично', 'rk.tests':'Не сдал тестов: {n}', 'rk.drop':'Результат упал: {a}% → {b}%',
  'rk.app':'Не заходил в приложение {n} дн.', 'rk.appNever':'Ни разу не заходил в приложение', 'rk.ok':'Всё в порядке', 'rk.called':'📞 Поговорил', 'rk.calledAt':'📞 поговорили {d}', 'rk.undo':'Отмена',
  'rk.none':'В группе нет учеников', 'rk.load':'Считаем…', 'rk.noLessons':'Группы без уроков за 30 дней не показаны: {g}', 'rk.excel':'Excel', 'rk.payNote':'Данные об оплате видит только администратор', 'rk.how':'Как считается балл?',
  'rk.howText':'Пропуски подряд: 1 → +10, 2 → +25, 3+ → +40 · Посещаемость ниже 60% → +15, ниже 80% → +7 · Текущий месяц не оплачен (после 10-го) → +25, частично → +10 · Прошлый месяц не оплачен → +15 · Не сдал 2+ теста → +12 · Результат упал на 15%+ → +10 · Нет в приложении 7+ дней → +8, 14+ → +15 · 50+ = высокий риск, 25–49 = средний.' },
en:{ 'hb.tab.risk':'⚠️ Dropout risk', 'rk.hint':'Attendance, payments, tests and app activity combined. The higher the score, the more likely the student is to drop out. Based on the last 30 days.',
  'rk.high':'High risk', 'rk.mid':'Medium', 'rk.low':'Fine', 'rk.all':'All', 'rk.onlyRisk':'At risk only', 'rk.group':'Group', 'rk.student':'Student', 'rk.score':'Score', 'rk.why':'Reasons',
  'rk.abs':'Missed {n} lessons in a row', 'rk.att':'Attendance {p}%', 'rk.unpaid':'{m} not paid', 'rk.part':'{m} partly paid', 'rk.tests':'Skipped {n} tests', 'rk.drop':'Test results dropped: {a}% → {b}%',
  'rk.app':'Not in the app for {n} days', 'rk.appNever':'Never opened the app', 'rk.ok':'All good', 'rk.called':'📞 Talked', 'rk.calledAt':'📞 talked {d}', 'rk.undo':'Undo',
  'rk.none':'No students in this group', 'rk.load':'Calculating…', 'rk.noLessons':'Groups with no lessons in 30 days are hidden: {g}', 'rk.excel':'Excel', 'rk.payNote':'Payment data is visible to the administrator only', 'rk.how':'How is the score calculated?',
  'rk.howText':'Lessons missed in a row: 1 → +10, 2 → +25, 3+ → +40 · Attendance below 60% → +15, below 80% → +7 · This month unpaid (after the 10th) → +25, partly → +10 · Last month unpaid → +15 · Skipped 2+ tests → +12 · Results dropped 15%+ → +10 · Not in the app 7+ days → +8, 14+ → +15 · 50+ = high risk, 25–49 = medium.' },
zh:{ 'hb.tab.risk':'⚠️ 流失风险', 'rk.hint':'综合出勤、缴费、测验和App活跃度。分数越高，学生越可能流失。统计最近30天。',
  'rk.high':'高风险', 'rk.mid':'中等', 'rk.low':'良好', 'rk.all':'全部', 'rk.onlyRisk':'只看有风险的', 'rk.group':'班级', 'rk.student':'学生', 'rk.score':'分数', 'rk.why':'原因',
  'rk.abs':'连续缺课{n}次', 'rk.att':'出勤率{p}%', 'rk.unpaid':'{m}未缴费', 'rk.part':'{m}部分缴费', 'rk.tests':'{n}次测验未参加', 'rk.drop':'成绩下降：{a}% → {b}%',
  'rk.app':'{n}天未打开App', 'rk.appNever':'从未打开App', 'rk.ok':'一切正常', 'rk.called':'📞 已沟通', 'rk.calledAt':'📞 {d}已沟通', 'rk.undo':'撤销',
  'rk.none':'该班没有学生', 'rk.load':'计算中…', 'rk.noLessons':'最近30天没有上课的班级未显示：{g}', 'rk.excel':'Excel', 'rk.payNote':'缴费信息仅管理员可见', 'rk.how':'分数怎么算？',
  'rk.howText':'连续缺课：1次 +10，2次 +25，3次以上 +40 · 出勤率低于60% +15，低于80% +7 · 本月未缴费（10号以后）+25，部分 +10 · 上月未缴费 +15 · 2次以上测验未参加 +12 · 成绩下降15%以上 +10 · 7天以上未打开App +8，14天以上 +15 · 50分以上为高风险，25–49为中等。' }
});

const DAY = 864e5;
const monthKey = d => CI.dayKey(d).slice(0, 7);
const level = s => s >= 50 ? 'high' : s >= 25 ? 'mid' : 'low';
const LV = { high: ['🔴', 'g2'], mid: ['🟠', 'g3'], low: ['🟢', 'g5'] };
const calledKey = 'rk.called';
const called = () => CI.ls.get(calledKey) || {};
H.rkF = CI.ls.get('rk.f') || 'risk';
H.rkG = CI.ls.get('rk.g') || '*';

async function groupRisk(gid, tests, admin){
  const now = new Date(), from = CI.dayKey(new Date(Date.now() - 30 * DAY));
  const cm = monthKey(now), pm = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 15));
  const [att, payC, payP, stopped, act] = await Promise.all([
    CI.db.ref('attendance/' + gid).once('value').then(s => s.val() || {}).catch(() => ({})),
    admin ? CI.db.ref('payments/' + cm + '/' + gid).once('value').then(s => s.val() || {}).catch(() => null) : null,
    admin ? CI.db.ref('payments/' + pm + '/' + gid).once('value').then(s => s.val() || {}).catch(() => null) : null,
    admin ? CI.db.ref('payCfg/stopped/' + gid).once('value').then(s => s.val() || {}).catch(() => null) : {},
    H.rpc('t_risk_act', { p_gid: gid }).catch(() => []),
    G.loadStudents(gid)
  ]);
  // oxirgi 30 kundagi o'tgan darslar (eski → yangi)
  const keys = Object.keys(att).filter(k => k.slice(0, 10) >= from && att[k] && (att[k].rec || (att[k].meta && att[k].meta.closedAt))).sort();
  const studs = G.sortedStudents(gid);
  const actBy = {}; (act || []).forEach(a => { actBy[a.zsid] = a; });
  // testlar: guruhdan kamida yarmi 30 kun ichida topshirgan testlar → "guruh testi"
  const sids = new Set(studs.map(([sid]) => sid));
  const tv = {}; studs.forEach(([sid]) => { tv[sid] = []; });
  const gTests = [];
  tests.forEach(o => {
    const R = H.res[o.tid] || {}; const took = new Set();
    for(const [k, r] of Object.entries(R)){
      const sid = k.replace(/-\d+$/, ''); if(!sids.has(sid) || !r || !r.gradedAt) continue;
      const day = CI.dayKey(new Date(r.gradedAt)); const p = H.pct(r);
      if(p != null) tv[sid].push([r.gradedAt, p]);
      if(day >= from) took.add(sid);
    }
    if(took.size && took.size >= Math.max(2, studs.length / 2)) gTests.push(took);
  });
  const rows = studs.map(([sid, s]) => {
    let score = 0; const why = [];
    // 1) davomat
    let streak = 0, mk = 0, ok = 0;
    for(let i = keys.length - 1; i >= 0; i--){ const r = (att[keys[i]].rec || {})[sid]; if(!r || r.st === 'e') continue; if(r.st === 'a') streak++; else break; }
    keys.forEach(k => { const r = (att[k].rec || {})[sid]; if(r && r.st !== 'e'){ mk++; if(r.st === 'p' || r.st === 'l') ok++; } });
    if(streak){ score += streak >= 3 ? 40 : streak === 2 ? 25 : 10; why.push(['a', T('abs', { n: streak })]); }
    const attP = mk >= 3 ? Math.round(ok / mk * 100) : null;
    if(attP != null && attP < 80){ score += attP < 60 ? 15 : 7; why.push(['a', T('att', { p: attP })]); }
    // 2) to'lov (faqat admin)
    if(admin && payC && payP && stopped && !stopped[sid]){
      const c = payC[sid], p = payP[sid];
      if((!c || c.st === 'none') && now.getDate() > 10){ score += 25; why.push(['p', T('unpaid', { m: cm })]); }
      else if(c && c.st === 'part'){ score += 10; why.push(['p', T('part', { m: cm })]); }
      if(p && (p.st === 'none' || p.st === 'part')){ score += 15; why.push(['p', T(p.st === 'none' ? 'unpaid' : 'part', { m: pm })]); }
    }
    // 3) testlar
    const miss = gTests.filter(took => !took.has(sid)).length;
    if(miss >= 2){ score += 12; why.push(['t', T('tests', { n: miss })]); }
    const v = tv[sid].sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if(v.length >= 4){
      const last = v.slice(-2), prev = v.slice(-6, -2);
      const a = Math.round(prev.reduce((x, y) => x + y, 0) / prev.length), b = Math.round(last.reduce((x, y) => x + y, 0) / last.length);
      if(a - b >= 15){ score += 10; why.push(['t', T('drop', { a, b })]); }
    }
    // 4) ilova
    const ac = actBy[sid];
    if(ac){
      const d = ac.last_seen ? Math.floor((Date.now() - new Date(ac.last_seen)) / DAY) : null;
      if(d == null){ score += 8; why.push(['x', T('appNever')]); }
      else if(d >= 14){ score += 15; why.push(['x', T('app', { n: d })]); }
      else if(d >= 7){ score += 8; why.push(['x', T('app', { n: d })]); }
    }
    score = Math.min(100, score);
    return { gid, sid, name: s.name, score, lv: level(score), why, attP, streak };
  });
  return { rows, lessons: keys.length };
}

H.drawRisk = async body => {
  const admin = CI.isAdmin();
  const gs = G.mine(false);
  body.innerHTML = `<div class="hb-bar no-print">
      <div><label>${T('group')}</label><select onchange="HB.rkSetG(this.value)"><option value="*">${T('all')}</option>${gs.map(([gid, g]) => `<option value="${gid}" ${gid === H.rkG ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select></div>
      <div><label>&nbsp;</label><div class="flex"><button class="btn-sm ${H.rkF === 'risk' ? 'btn-brand' : 'btn-ghost'}" onclick="HB.rkSetF('risk')">${T('onlyRisk')}</button><button class="btn-sm ${H.rkF === 'all' ? 'btn-brand' : 'btn-ghost'}" onclick="HB.rkSetF('all')">${T('all')}</button></div></div>
      <div style="flex:1"></div><div><button class="btn-ghost btn-sm" id="rk-xl">⬇ ${T('excel')}</button></div></div>
    <p class="muted" style="font-size:13px">${T('hint')}${admin ? '' : ' ' + T('payNote') + '.'} <a href="#" id="rk-how">${T('how')}</a></p><div id="rk-howt"></div>
    <div id="rk-b"><p class="muted center">${T('load')}</p></div>`;
  $('#rk-how').onclick = e => { e.preventDefault(); const b = $('#rk-howt'); b.innerHTML = b.innerHTML ? '' : `<div class="note mb" style="font-size:13px">${esc(T('howText'))}</div>`; };
  try{
    const tests = await H.loadTests();
    await Promise.all(tests.map(o => H.loadRes(o.tid)));
    const ids = (H.rkG === '*' ? gs.map(([g]) => g) : [H.rkG]).filter(g => G.groups[g]);
    const per = await Promise.all(ids.map(g => groupRisk(g, tests, admin)));
    if(H.tab !== 'risk') return;
    // oxirgi 30 kunda darsi bo'lmagan guruhlar (arxiv, tugagan) — chiqarilmaydi
    const idle = [], rows = [];
    per.forEach((x, i) => { if(!x.lessons && H.rkG === '*') idle.push(G.groups[ids[i]].name); else rows.push(...x.rows); });
    H._risk = rows;
    paint(idle);
  }catch(e){ const b = $('#rk-b'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
  $('#rk-xl').onclick = excel;
};

function paint(idle){
  const box = $('#rk-b'); if(!box) return;
  const rows = (H._risk || []).slice().sort((a, b) => b.score - a.score || String(a.name).localeCompare(String(b.name)));
  const c = { high: 0, mid: 0, low: 0 }; rows.forEach(r => c[r.lv]++);
  const show = H.rkF === 'risk' ? rows.filter(r => r.lv !== 'low') : rows;
  const cl = called();
  const IC = { a: '📅', p: '💰', t: '📝', x: '📱' };
  box.innerHTML = `<div class="hb-kpis"><div class="hb-kpi"><b style="color:#BE3A2B">${c.high}</b><small>🔴 ${T('high')}</small></div><div class="hb-kpi"><b style="color:#96650a">${c.mid}</b><small>🟠 ${T('mid')}</small></div><div class="hb-kpi"><b style="color:#0b6b45">${c.low}</b><small>🟢 ${T('low')}</small></div></div>
    ${idle && idle.length ? `<p class="muted" style="font-size:12.5px">${esc(T('noLessons', { g: idle.join(', ') }))}</p>` : ''}
    <div class="tbl"><table><thead><tr><th>${T('score')}</th><th>${T('student')}</th><th>${T('group')}</th><th>${T('why')}</th><th></th></tr></thead><tbody>
    ${show.map(r => { const k = r.gid + '/' + r.sid, cd = cl[k];
      return `<tr${cd ? ' style="opacity:.6"' : ''}><td><span class="sc ${LV[r.lv][1]}">${LV[r.lv][0]} ${r.score}</span></td><td><b>${esc(r.name)}</b></td><td class="muted" style="font-size:13px">${esc((G.groups[r.gid] || {}).name || '')}</td>
        <td style="font-size:13px">${r.why.length ? r.why.map(w => `<div>${IC[w[0]]} ${esc(w[1])}</div>`).join('') : `<span class="muted">${T('ok')}</span>`}</td>
        <td class="nowrap">${r.lv === 'low' ? '' : cd ? `<small class="muted">${esc(T('calledAt', { d: cd }))}</small> <button class="btn-ghost btn-sm" onclick="HB.rkCall('${k}',0)">${T('undo')}</button>` : `<button class="btn-ghost btn-sm" onclick="HB.rkCall('${k}',1)">${T('called')}</button>`}</td></tr>`; }).join('') || `<tr><td colspan="5" class="muted center">🎉 ${T('ok')}</td></tr>`}
    </tbody></table></div>`;
}
H.rkCall = (k, on) => { const c = called(); if(on) c[k] = CI.dayKey(); else delete c[k];
  // 30 kundan eski belgilar o'chadi — o'quvchi yana xavfga tushsa, qaytadan ko'rinadi
  const lim = CI.dayKey(new Date(Date.now() - 30 * DAY)); Object.keys(c).forEach(x => { if(c[x] < lim) delete c[x]; });
  CI.ls.set(calledKey, c); paint(); };
H.rkSetF = f => { H.rkF = f; CI.ls.set('rk.f', f); paint(); document.querySelectorAll('[onclick^="HB.rkSetF"]').forEach(b => { const on = b.getAttribute('onclick').includes("'" + f + "'"); b.className = 'btn-sm ' + (on ? 'btn-brand' : 'btn-ghost'); }); };
H.rkSetG = g => { H.rkG = g; CI.ls.set('rk.g', g); H.draw(); };
function excel(){
  const rows = (H._risk || []).slice().sort((a, b) => b.score - a.score);
  const out = [[T('score'), T('student'), T('group'), T('why')]].concat(rows.map(r => [r.score, r.name, (G.groups[r.gid] || {}).name || '', r.why.map(w => w[1]).join('; ')]));
  CI.downloadXlsx('xavf_' + CI.dayKey() + '.xlsx', [{ name: T('high').slice(0, 25), rows: out, cols: [8, 28, 28, 70] }]);
}
})();
