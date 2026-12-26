/* ============================================================================
   DARS ASBOBLARI — TeachBoard ichida (yoki alohida) ishlatiladi:
     🎡 Tasodifiy o'quvchi g'ildiragi · ⏱ Taymer · 👥 Guruhlarga bo'lish · 🔀 Tasodifiy tartib / juftlar
   Ro'yxat: laoshi kirgan bo'lsa — Zhuli guruhidan (bugun «kelmadi» deb belgilanganlar avtomatik chiqariladi),
   kirmagan bo'lsa — qo'lda yozilgan ro'yxat (shu qurilmada saqlanadi). Kirish shart emas.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, esc = CI.esc, $ = CI.$;
const params = new URLSearchParams(location.search);
if(params.get('embed')){ window.LZ_NO_HOME = true; document.documentElement.classList.add('lz-embed'); }
const t = (k, v) => CI.t(k, v);
CI.add({
uz:{ 'tl.title':'Tanlov va taymer', 'tl.sub':"G'ildirak, taymer, guruhlarga bo'lish", 'tl.wheel':"🎡 G'ildirak", 'tl.timer':'⏱ Taymer', 'tl.teams':"👥 Guruhlarga bo'lish", 'tl.order':'🔀 Tartib',
  'tl.src':"Ro'yxat", 'tl.manual':"✍️ O'zim yozaman", 'tl.names':"O'quvchilar", 'tl.namesPh':"Har qatorga bitta ism", 'tl.all':'Hammasi', 'tl.none':"Hech kim", 'tl.absent':'kelmadi',
  'tl.spin':'Aylantirish', 'tl.remove':"Chiqqanni ro'yxatdan olib tashlash", 'tl.again':'Yana', 'tl.picked':'Tanlandi', 'tl.reset':'Qaytarish', 'tl.empty':"Ro'yxat bo'sh — o'ng tomondan ism qo'shing yoki guruh tanlang",
  'tl.start':'▶ Boshlash', 'tl.pause':'⏸ Pauza', 'tl.min':'daq', 'tl.custom':'Boshqa (daqiqa)', 'tl.full':'⛶ To\'liq ekran',
  'tl.nTeams':'Guruhlar soni', 'tl.perTeam':'Har guruhda', 'tl.split':'🔀 Bo\'lish', 'tl.team':'{n}-guruh', 'tl.mode':'Usul',
  'tl.shuffle':'🔀 Aralashtirish', 'tl.pairs':'👫 Juftlarga bo\'lish', 'tl.next':'Keyingisi ▶', 'tl.login':"Guruh ro'yxati uchun Zhuli'ga kiring", 'tl.count':'{n} ta' },
ru:{ 'tl.title':'Выбор и таймер', 'tl.sub':'Колесо, таймер, команды', 'tl.wheel':'🎡 Колесо', 'tl.timer':'⏱ Таймер', 'tl.teams':'👥 Команды', 'tl.order':'🔀 Очерёдность',
  'tl.src':'Список', 'tl.manual':'✍️ Вручную', 'tl.names':'Ученики', 'tl.namesPh':'По одному имени в строке', 'tl.all':'Все', 'tl.none':'Никого', 'tl.absent':'отсутствует',
  'tl.spin':'Крутить', 'tl.remove':'Убирать выбранного из списка', 'tl.again':'Ещё', 'tl.picked':'Выбран(а)', 'tl.reset':'Вернуть всех', 'tl.empty':'Список пуст — добавьте имена справа или выберите группу',
  'tl.start':'▶ Старт', 'tl.pause':'⏸ Пауза', 'tl.min':'мин', 'tl.custom':'Другое (мин)', 'tl.full':'⛶ На весь экран',
  'tl.nTeams':'Количество команд', 'tl.perTeam':'Человек в команде', 'tl.split':'🔀 Разделить', 'tl.team':'Команда {n}', 'tl.mode':'Способ',
  'tl.shuffle':'🔀 Перемешать', 'tl.pairs':'👫 Разбить на пары', 'tl.next':'Следующий ▶', 'tl.login':'Войдите в Zhuli, чтобы взять список группы', 'tl.count':'{n}' },
en:{ 'tl.title':'Picker & timer', 'tl.sub':'Wheel, timer, teams', 'tl.wheel':'🎡 Wheel', 'tl.timer':'⏱ Timer', 'tl.teams':'👥 Teams', 'tl.order':'🔀 Order',
  'tl.src':'List', 'tl.manual':'✍️ Type my own', 'tl.names':'Students', 'tl.namesPh':'One name per line', 'tl.all':'All', 'tl.none':'None', 'tl.absent':'absent',
  'tl.spin':'Spin', 'tl.remove':'Remove the picked name', 'tl.again':'Again', 'tl.picked':'Picked', 'tl.reset':'Restore all', 'tl.empty':'The list is empty — add names on the right or choose a group',
  'tl.start':'▶ Start', 'tl.pause':'⏸ Pause', 'tl.min':'min', 'tl.custom':'Custom (min)', 'tl.full':'⛶ Full screen',
  'tl.nTeams':'Number of teams', 'tl.perTeam':'People per team', 'tl.split':'🔀 Split', 'tl.team':'Team {n}', 'tl.mode':'Mode',
  'tl.shuffle':'🔀 Shuffle', 'tl.pairs':'👫 Make pairs', 'tl.next':'Next ▶', 'tl.login':'Sign in to Zhuli to use a group list', 'tl.count':'{n}' },
zh:{ 'tl.title':'点名与计时', 'tl.sub':'转盘、计时器、分组', 'tl.wheel':'🎡 转盘', 'tl.timer':'⏱ 计时器', 'tl.teams':'👥 分组', 'tl.order':'🔀 顺序',
  'tl.src':'名单', 'tl.manual':'✍️ 手动输入', 'tl.names':'学生', 'tl.namesPh':'每行一个名字', 'tl.all':'全选', 'tl.none':'全不选', 'tl.absent':'缺席',
  'tl.spin':'转动', 'tl.remove':'抽中后从名单移除', 'tl.again':'再来', 'tl.picked':'抽中', 'tl.reset':'恢复全部', 'tl.empty':'名单为空——请在右侧添加名字或选择班级',
  'tl.start':'▶ 开始', 'tl.pause':'⏸ 暂停', 'tl.min':'分', 'tl.custom':'自定义（分钟）', 'tl.full':'⛶ 全屏',
  'tl.nTeams':'组数', 'tl.perTeam':'每组人数', 'tl.split':'🔀 分组', 'tl.team':'第{n}组', 'tl.mode':'方式',
  'tl.shuffle':'🔀 打乱', 'tl.pairs':'👫 两人一组', 'tl.next':'下一个 ▶', 'tl.login':'登录 Zhuli 以使用班级名单', 'tl.count':'{n}人' }
});

const S = window.TL = { tab: CI.ls.get('tl.tab') || 'wheel', src: CI.ls.get('tl.src') || '', manual: CI.ls.get('tl.manual') || '', off: {}, absent: {}, removed: {},
  removeOnPick: CI.ls.get('tl.rm') === '1', angle: 0, spinning: false, result: null,
  tm: { total: 300, left: 300, run: false, end: 0, timer: null }, teams: null, nTeams: 4, mode: 'n', order: null, cur: 0 };
const app = $('#app');
const COLORS = ['#E4572E', '#F3A712', '#29BF12', '#00A5CF', '#7A3FD1', '#DB3A7A', '#00865A', '#3D6B8E', '#C8102E', '#8A5A00', '#2E86AB', '#9C27B0'];
const PASTEL = ['#FDE2DC', '#FDF0D5', '#DDF5D8', '#D7F0F7', '#E9DDF8', '#F9DDE9', '#D9F1E7', '#DCE7F0'];
const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------------------------------------------------------------- ovoz */
let AC = null;
const beep = (f, d, v) => { try{ AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = v || .08; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d || .05)); o.stop(AC.currentTime + (d || .05)); }catch(e){} };
const fanfare = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .25, .12), i * 120));

/* ---------------------------------------------------------------- ro'yxat */
function allNames(){
  if(S.src && S.src !== '*' && G.students[S.src]) return G.sortedStudents(S.src).map(([sid, s]) => ({ id: sid, name: s.name }));
  return S.manual.split('\n').map(x => x.trim()).filter(Boolean).map((n, i) => ({ id: 'm' + i + ':' + n, name: n }));
}
const active = () => allNames().filter(o => !S.off[o.id] && !S.removed[o.id]);
async function loadAbsent(gid){
  S.absent = {}; S.off = {};
  try{
    const d = CI.dayKey();
    const att = (await CI.db.ref('attendance/' + gid).once('value')).val() || {};
    Object.keys(att).filter(k => k.startsWith(d)).forEach(k => { const rec = att[k].rec || {}; for(const [sid, r] of Object.entries(rec)) if(r && r.st === 'a') S.absent[sid] = true; });
    Object.keys(S.absent).forEach(sid => { S.off[sid] = true; });
  }catch(e){}
}
S.setSrc = async v => { S.src = v; CI.ls.set('tl.src', v); S.removed = {}; S.result = null; S.order = null; S.teams = null;
  if(v && v !== '*'){ await G.loadStudents(v); await loadAbsent(v); } else { S.off = {}; S.absent = {}; } draw(); };
S.toggle = (id, on) => { if(on) delete S.off[id]; else S.off[id] = true; drawSide(); if(S.tab === 'wheel') drawWheel(); };
S.allOn = on => { allNames().forEach(o => { if(on) delete S.off[o.id]; else S.off[o.id] = true; }); drawSide(); if(S.tab === 'wheel') drawWheel(); };
S.manualSave = v => { S.manual = v; CI.ls.set('tl.manual', v); if(S.tab === 'wheel') drawWheel(); };
S.go = tab => { S.tab = tab; CI.ls.set('tl.tab', tab); draw(); };

/* ---------------------------------------------------------------- karkas */
function draw(){
  const gs = CI.user && CI.profile ? G.mine(false) : [];
  app.innerHTML = (params.get('embed') ? '' : CI.topbar({ title: t('tl.title'), sub: t('tl.sub'), right: CI.user ? CI.userMenu() : '' })) +
    `<div class="tl-top"><div class="tabs" style="margin:0">${['wheel', 'timer', 'teams', 'order'].map(v => `<button class="tab ${S.tab === v ? 'on' : ''}" onclick="TL.go('${v}')">${t('tl.' + v)}</button>`).join('')}</div>
      ${params.get('embed') ? `<div style="margin-left:auto">${CI.langSwitcher()}</div>` : ''}</div>
    <div class="tl-grid"><div class="tl-stage" id="tl-stage"></div><div class="tl-side" id="tl-side"></div></div>`;
  drawSide(gs); drawStage();
}
function drawSide(gs){
  const box = $('#tl-side'); if(!box) return;
  if(S.tab === 'timer'){ box.innerHTML = ''; box.style.display = 'none'; return; }
  box.style.display = '';
  gs = gs || (CI.user && CI.profile ? G.mine(false) : []);
  const list = allNames(), manual = !S.src || S.src === '*';
  box.innerHTML = `<div class="card"><h3>${t('tl.src')}</h3>
      <select onchange="TL.setSrc(this.value)"><option value="*" ${manual ? 'selected' : ''}>${t('tl.manual')}</option>${gs.map(([gid, g]) => `<option value="${gid}" ${gid === S.src ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
      ${!CI.user ? `<p class="muted" style="font-size:12.5px;margin:6px 0 0"><a href="../davomat/" target="_blank">${t('tl.login')}</a></p>` : ''}
      ${manual ? `<textarea class="mt" rows="10" placeholder="${esc(t('tl.namesPh'))}" oninput="TL.manualSave(this.value)">${esc(S.manual)}</textarea>` :
        `<div class="flex mt" style="justify-content:space-between"><b style="font-size:13px">${t('tl.names')} · ${active().length}/${list.length}</b>
          <span><a href="#" onclick="TL.allOn(true);return false">${t('tl.all')}</a> · <a href="#" onclick="TL.allOn(false);return false">${t('tl.none')}</a></span></div>
         <div class="tl-names mt">${list.map(o => `<label class="${S.off[o.id] || S.removed[o.id] ? 'off' : ''}"><input type="checkbox" ${S.off[o.id] ? '' : 'checked'} onchange="TL.toggle(${CI.jsq(o.id)}, this.checked)">${esc(o.name)}${S.absent[o.id] ? `<span class="ab">${t('tl.absent')}</span>` : ''}</label>`).join('')}</div>`}
    </div>`;
}
function drawStage(){
  const st = $('#tl-stage'); if(!st) return;
  if(S.tab === 'wheel') return stageWheel(st);
  if(S.tab === 'timer') return stageTimer(st);
  if(S.tab === 'teams') return stageTeams(st);
  return stageOrder(st);
}

/* ================================================================ 🎡 G'ILDIRAK */
function stageWheel(st){
  st.innerHTML = `<div class="wh-wrap"><canvas id="wh" width="900" height="900"></canvas><div class="wh-ptr"></div><div class="wh-hub" onclick="TL.spin()">GO</div></div>
    <div class="wh-act"><button class="btn-brand btn-lg" id="wh-go" onclick="TL.spin()">🎡 ${t('tl.spin')}</button>
      <label class="chk" style="margin:0"><input type="checkbox" ${S.removeOnPick ? 'checked' : ''} onchange="TL.setRm(this.checked)"> ${t('tl.remove')}</label>
      ${Object.keys(S.removed).length ? `<button class="btn-ghost btn-sm" onclick="TL.restore()">↺ ${t('tl.reset')} (${Object.keys(S.removed).length})</button>` : ''}</div>`;
  drawWheel();
}
S.setRm = v => { S.removeOnPick = v; CI.ls.set('tl.rm', v ? '1' : '0'); };
S.restore = () => { S.removed = {}; draw(); };
function drawWheel(){
  const c = $('#wh'); if(!c) return;
  const x = c.getContext('2d'), W = c.width, R = W / 2 - 8, items = active();
  x.clearRect(0, 0, W, W);
  if(!items.length){ x.fillStyle = '#F4F2EC'; x.beginPath(); x.arc(W / 2, W / 2, R, 0, 7); x.fill(); x.fillStyle = '#9aa0a6'; x.font = '600 30px Inter,sans-serif'; x.textAlign = 'center';
    wrap(x, t('tl.empty'), W / 2, W / 2 - 40, W * .6, 38); return; }
  const n = items.length, seg = Math.PI * 2 / n;
  x.save(); x.translate(W / 2, W / 2); x.rotate(S.angle);
  items.forEach((o, i) => {
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * seg, (i + 1) * seg); x.closePath();
    x.fillStyle = COLORS[i % COLORS.length]; if(n % COLORS.length === 1 && i === n - 1) x.fillStyle = COLORS[(i + 3) % COLORS.length]; x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
    x.save(); x.rotate(i * seg + seg / 2); x.textAlign = 'right'; x.fillStyle = '#fff';
    const fs = Math.max(14, Math.min(40, 520 / Math.max(6, n) + 8)); x.font = `700 ${fs}px Inter,sans-serif`;
    let s = o.name; while(x.measureText(s).width > R - 110 && s.length > 3) s = s.slice(0, -2) + '…';
    x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 4; x.fillText(s, R - 24, fs / 3); x.restore();
  });
  x.restore();
  x.beginPath(); x.arc(W / 2, W / 2, R, 0, 7); x.lineWidth = 8; x.strokeStyle = '#1f2124'; x.stroke();
}
function wrap(x, text, cx, y, maxW, lh){ const w = text.split(' '); let line = ''; for(const word of w){ const tst = line ? line + ' ' + word : word; if(x.measureText(tst).width > maxW && line){ x.fillText(line, cx, y); line = word; y += lh; } else line = tst; } x.fillText(line, cx, y); }
S.spin = () => {
  const items = active(); if(S.spinning || !items.length) return;
  S.spinning = true; const b = $('#wh-go'); if(b) b.disabled = true;
  const n = items.length, seg = Math.PI * 2 / n, win = Math.floor(Math.random() * n);
  // ko'rsatkich o'ng tomonda (0 rad): g'olib segment markazi 0 ga kelishi kerak
  const target = -(win * seg + seg / 2) + (Math.random() - .5) * seg * .6;
  const start = S.angle, spins = 6 + Math.floor(Math.random() * 3);
  const TAU = Math.PI * 2, end = start + ((((target - start) % TAU) + TAU) % TAU) + spins * TAU;
  const total = end - start, dur = 4200 + Math.random() * 1200, t0 = performance.now();
  let lastSeg = -1;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    S.angle = start + total * e; drawWheel();
    const cur = Math.floor((((-S.angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / seg);
    if(cur !== lastSeg){ lastSeg = cur; beep(900, .03, .05); }
    if(k < 1) return requestAnimationFrame(step);
    S.spinning = false; if(b) b.disabled = false;
    const o = items[win]; S.result = o; fanfare(); showResult(o);
  };
  requestAnimationFrame(step);
};
function showResult(o){
  const st = $('#tl-stage'); if(!st) return;
  const d = document.createElement('div'); d.className = 'big-result';
  d.innerHTML = `<small>🎉 ${t('tl.picked')}</small><b>${esc(o.name)}</b><div class="wh-act"><button class="btn-brand" id="br-again">🎡 ${t('tl.again')}</button></div>`;
  st.appendChild(d);
  const close = () => { d.remove(); if(S.removeOnPick){ S.removed[o.id] = true; draw(); } };
  d.querySelector('#br-again').onclick = e => { e.stopPropagation(); close(); setTimeout(S.spin, 150); };
  d.onclick = close;
}

/* ================================================================ ⏱ TAYMER */
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function stageTimer(st){
  const T = S.tm, C = 2 * Math.PI * 45, frac = T.total ? T.left / T.total : 0;
  st.innerHTML = `<div class="tm-ring ${T.left <= 0 && T.total ? 'done' : ''}" id="tm-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="#EEF0F2" stroke-width="6"/>
      <circle id="tm-arc" cx="50" cy="50" r="45" fill="none" stroke="${frac < .2 ? '#BE3A2B' : frac < .5 ? '#E3A21A' : '#00865A'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg>
      <div class="num" id="tm-num">${fmtT(Math.ceil(T.left))}</div></div>
    <div class="wh-act"><button class="btn-brand btn-lg" onclick="TL.tmToggle()">${T.run ? t('tl.pause') : t('tl.start')}</button>
      <button class="btn-ghost" onclick="TL.tmSet(${T.total})">↺</button><button class="btn-ghost" onclick="TL.full()">${t('tl.full')}</button></div>
    <div class="tm-pre">${[0.5, 1, 2, 3, 5, 10, 15, 20].map(m => `<button class="btn-ghost btn-sm" onclick="TL.tmSet(${m * 60})">${m < 1 ? '30 s' : m + ' ' + t('tl.min')}</button>`).join('')}
      <input type="number" min="1" max="180" placeholder="${esc(t('tl.custom'))}" style="width:150px" onchange="TL.tmSet(Math.round(+this.value*60))"></div>`;
}
S.tmSet = s => { if(!(s > 0)) return; clearInterval(S.tm.timer); S.tm = { total: s, left: s, run: false, timer: null }; drawStage(); };
S.tmToggle = () => {
  const T = S.tm;
  if(T.run){ T.run = false; clearInterval(T.timer); T.left = Math.max(0, (T.end - Date.now()) / 1000); drawStage(); return; }
  if(T.left <= 0) T.left = T.total;
  T.run = true; T.end = Date.now() + T.left * 1000;
  T.timer = setInterval(() => {
    T.left = Math.max(0, (T.end - Date.now()) / 1000);
    const n = $('#tm-num'), a = $('#tm-arc');
    if(n) n.textContent = fmtT(Math.ceil(T.left));
    if(a){ const C = 2 * Math.PI * 45, f = T.left / T.total; a.setAttribute('stroke-dashoffset', C * (1 - f)); a.setAttribute('stroke', f < .2 ? '#BE3A2B' : f < .5 ? '#E3A21A' : '#00865A'); }
    if(T.left <= 3 && T.left > 0 && Math.abs(T.left - Math.round(T.left)) < .13) beep(660, .08, .1);
    if(T.left <= 0){ clearInterval(T.timer); T.run = false; [0, 400, 800].forEach(d => setTimeout(() => beep(880, .35, .2), d)); drawStage(); }
  }, 120);
  drawStage();
};
S.full = () => { const el = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen ? el.requestFullscreen() : Promise.resolve())).catch(() => {}); };

/* ================================================================ 👥 GURUHLARGA BO'LISH */
function stageTeams(st){
  st.style.justifyContent = 'flex-start';
  st.innerHTML = `<div class="flex" style="flex-wrap:wrap;gap:10px;align-items:flex-end;width:100%;margin-bottom:14px">
      <div><label>${t('tl.mode')}</label><select onchange="TL.tMode(this.value)"><option value="n" ${S.mode === 'n' ? 'selected' : ''}>${t('tl.nTeams')}</option><option value="per" ${S.mode === 'per' ? 'selected' : ''}>${t('tl.perTeam')}</option></select></div>
      <div><label>&nbsp;</label><input type="number" min="2" max="20" value="${S.nTeams}" style="width:90px" onchange="TL.tN(+this.value)"></div>
      <button class="btn-brand" onclick="TL.split()">${t('tl.split')}</button><span class="muted">${t('tl.names')}: ${active().length}</span></div>
    <div class="tm-teams" id="tm-teams">${(S.teams || []).map((tm, i) => `<div class="tm-team" style="background:${PASTEL[i % PASTEL.length]};animation:pop .3s ${i * .06}s ease both">
      <h4>${t('tl.team', { n: i + 1 })} <span class="muted" style="font-size:12px;font-family:var(--sans)">· ${tm.length}</span></h4>${tm.map(o => `<div>${esc(o.name)}</div>`).join('')}</div>`).join('') || `<p class="muted">${active().length ? '' : t('tl.empty')}</p>`}</div>`;
}
S.tMode = v => { S.mode = v; };
S.tN = v => { S.nTeams = Math.max(2, Math.min(20, v || 2)); };
S.split = () => {
  const a = shuffle(active()); if(!a.length) return;
  const k = S.mode === 'n' ? Math.min(S.nTeams, a.length) : Math.max(1, Math.ceil(a.length / S.nTeams));
  S.teams = Array.from({ length: k }, () => []); a.forEach((o, i) => S.teams[i % k].push(o)); fanfare(); drawStage();
};

/* ================================================================ 🔀 TARTIB / JUFTLAR */
function stageOrder(st){
  st.style.justifyContent = 'flex-start';
  const o = S.order;
  st.innerHTML = `<div class="flex" style="gap:10px;flex-wrap:wrap;margin-bottom:14px"><button class="btn-brand" onclick="TL.shuffleOrder()">${t('tl.shuffle')}</button>
      <button class="btn-ghost" onclick="TL.pairs()">${t('tl.pairs')}</button>${o && !o.pairs ? `<button class="btn-ghost" onclick="TL.nextOrd()">${t('tl.next')}</button>` : ''}</div>
    <div class="ord-list">${!o ? `<p class="muted center">${active().length ? '' : t('tl.empty')}</p>` : o.pairs ?
      o.list.map((p, i) => `<div style="animation-delay:${i * .05}s"><i>${i + 1}</i>${p.map(x => esc(x.name)).join(' &nbsp;🤝&nbsp; ')}</div>`).join('') :
      o.list.map((x, i) => `<div class="${i === S.cur ? 'cur' : ''}" style="animation-delay:${i * .04}s"><i>${i + 1}</i>${esc(x.name)}${i === S.cur ? ' 👈' : ''}</div>`).join('')}</div>`;
}
S.shuffleOrder = () => { const a = shuffle(active()); if(!a.length) return; S.order = { list: a }; S.cur = 0; beep(700, .1); drawStage(); };
S.nextOrd = () => { if(!S.order) return; S.cur = (S.cur + 1) % S.order.list.length; beep(800, .06); drawStage(); };
S.pairs = () => { const a = shuffle(active()); if(!a.length) return; const p = []; for(let i = 0; i < a.length; i += 2) p.push(a.slice(i, i + 2)); if(p.length > 1 && p[p.length - 1].length === 1) p[p.length - 2].push(p.pop()[0]); S.order = { pairs: true, list: p }; fanfare(); drawStage(); };

/* ---------------------------------------------------------------- klaviatura: Space — aylantirish/taymer */
addEventListener('keydown', e => {
  if(/input|textarea|select/i.test((e.target || {}).tagName || '')) return;
  if(e.code === 'Space'){ e.preventDefault(); if(S.tab === 'wheel') S.spin(); else if(S.tab === 'timer') S.tmToggle(); }
});
document.addEventListener('ci:lang', draw);
/* 📱 Telefon pult */
const closeRes = () => { const e = document.querySelector('.big-result'); if(e) e.click(); };
window.LZ_PULT_A = { page: 'asboblar',
  state: () => ({ i: null, n: 0, acts: ['wheel', 'spin', 'teams', 'split', 'order', 'shuffle', 'pairs'], on: { wheel: S.tab === 'wheel', teams: S.tab === 'teams', order: S.tab === 'order' },
    res: S.tab === 'wheel' ? (S.spinning ? '…' : S.result ? S.result.name : '') : S.tab === 'order' && S.order && !S.order.pairs ? S.order.list[S.cur].name : '' }),
  next: () => { if(S.tab === 'order' && S.order) S.nextOrd(); else if(S.tab === 'wheel') window.LZ_PULT_A.act('spin'); },
  prev: () => { closeRes(); if(S.tab === 'order' && S.order && !S.order.pairs){ S.cur = (S.cur - 1 + S.order.list.length) % S.order.list.length; drawStage(); } },
  act: id => { closeRes(); if(id === 'wheel' || id === 'teams' || id === 'order') S.go(id); else if(id === 'spin'){ if(S.tab !== 'wheel') S.go('wheel'); S.spin(); } else if(id === 'split'){ if(S.tab !== 'teams') S.go('teams'); S.split(); } else if(id === 'shuffle' || id === 'pairs'){ if(S.tab !== 'order') S.go('order'); id === 'pairs' ? S.pairs() : S.shuffleOrder(); } } };

/* ---------------------------------------------------------------- kirish (ixtiyoriy) */
draw();
if(CI.fbReady && window.firebase){
  CI.initFirebase();
  CI.auth.onAuthStateChanged(async user => {
    CI.user = user; CI.profile = null;
    if(!user){ draw(); return; }
    try{ CI.profile = (await CI.db.ref('teachers/' + user.uid).once('value')).val(); }catch(e){}
    if(!CI.profile || CI.profile.active === false){ CI.profile = null; draw(); return; }
    G.listen(async () => {
      if(S.src && S.src !== '*' && G.groups[S.src] && !G.students[S.src]){ await G.loadStudents(S.src); await loadAbsent(S.src); }
      if(!S._first){ S._first = 1; draw(); }
    });
  });
}
})();
