/* 🖥 Imtihon kuni: proyektor ekrani (bo'limlar vaqti, audio), 🚪 eshikdagi qabul. Vaqtlar rasmiy HSK 1–6 savol kitobidagidek. */
(function () {
'use strict';
const CI = window.CI, Q = window.QSheet, K = window.QSir, esc = CI.esc, C = window.QZ, { S, Z, $, app, top, fail } = C;
const MIN = { 0: { l: 20, f: 3, r: 20, w: 20, q: 40 }, 1: { l: 15, f: 3, r: 17, w: 10 }, 2: { l: 25, f: 3, r: 22, w: 10 }, 3: { l: 35, f: 5, r: 30, w: 15 }, 4: { l: 30, f: 5, r: 40, w: 25 }, 5: { l: 30, f: 5, r: 45, w: 40 }, 6: { l: 35, f: 5, r: 50, w: 45 } };
const NM = () => ({ i: ['填写个人信息', Z('Ism va raqamni yozish', 'Имя и номер', 'Name and number', ''), '请在答题卡上填写姓名，填涂考生序号。', Z('Ismingizni yozing va 考生序号 kataklarini bo‘yang.', 'Напишите имя и закрасьте ячейки 考生序号.', 'Write your name and fill in your 考生序号.', '')], l: ['听力', Z('Tinglash', 'Аудирование', 'Listening', ''), '听力考试进行中，请保持安静。', Z('Tinglash ketmoqda, jim turing.', 'Идёт аудирование, соблюдайте тишину.', 'Listening in progress. Please keep quiet.', '')], f: ['填涂答题卡', Z('Javoblarni varaqqa ko‘chirish', 'Перенос ответов', 'Fill in the sheet', ''), '请把听力答案涂在答题卡上。', Z('Tinglash javoblarini varaqqa bo‘yang.', 'Закрасьте ответы аудирования на бланке.', 'Fill in your listening answers on the sheet.', '')], r: ['阅读', Z('O‘qish', 'Чтение', 'Reading', ''), '请直接在答题卡上作答。', Z('Javobni to‘g‘ridan-to‘g‘ri varaqqa bo‘yang.', 'Отмечайте ответы сразу на бланке.', 'Mark your answers directly on the sheet.', '')], w: ['书写', Z('Yozish', 'Письмо', 'Writing', ''), '请把答案写在答题卡上。', Z('Javobni varaqqa yozing.', 'Пишите ответы на бланке.', 'Write your answers on the sheet.', '')], q: ['答题', Z('Javob berish', 'Ответы', 'Answering', ''), '请在答题卡上作答。', Z('Javobni varaqqa bo‘yang.', 'Отмечайте ответы на бланке.', 'Mark your answers on the sheet.', '')], z: ['考试结束', Z('Imtihon tugadi', 'Экзамен окончен', 'The exam is over', ''), '请停笔，把答题卡放在桌上。', Z('Qalamni qo‘ying, varaqni stolda qoldiring.', 'Положите карандаш, оставьте бланк на столе.', 'Put down your pencil and leave the sheet on the desk.', '')] });
const LS = tid => 'qz.scr.' + tid, load = tid => { try { return JSON.parse(localStorage.getItem(LS(tid))) || null; } catch (e) { return null; } };
let R = null, tick = 0, aud = null, wl = null, AC = null;
const stages = x => { const o = [['i', 5]], M = MIN[x.paper.lv] || MIN[0], seen = new Set(); (x.order || []).forEach(id => { const s = x.questions[id].sec || 'q'; if (seen.has(s)) return; seen.add(s); o.push([s, M[s] || 20]); if (s === 'l') o.push(['f', M.f]); }); return o; };
const save = () => { try { localStorage.setItem(LS(S.tid), JSON.stringify(R)); } catch (e) {} };
const tone = (f, t, d) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(.25, a); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g); g.connect(AC.destination); o.start(a); o.stop(a + d); } catch (e) {} };
const bell = () => { tone(1318, 0, 1.5); tone(988, .5, 1.8); };
const say = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} };
const cur = () => R.i < 0 ? null : R.st[R.i] || ['z', 0];
const byAud = () => { const c = cur(); return !!(aud && c && c[0] === 'l' && aud.duration > 0); };
const left = () => byAud() ? Math.max(0, (aud.duration - aud.currentTime) * 1000) : R.run ? Math.max(0, R.end - Date.now()) : R.left;
const mmss = ms => { const s = Math.ceil(ms / 1000); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); }, hm = t => new Date(t).toTimeString().slice(0, 5);

function enter(i) {
  if (aud) aud.pause(); R.i = i; const c = R.st[i]; R.warn = false;
  if (!c) { R.run = false; R.left = 0; bell(); setTimeout(() => say('考试结束，请停笔。'), 1800); save(); return paint(); }
  R.left = c[1] * 60000; R.end = Date.now() + R.left; R.run = true; bell(); const n = NM()[c[0]][0];
  if (c[0] === 'l' && aud) { aud.currentTime = 0; setTimeout(() => { if (R && cur() === c && R.run) aud.play().catch(() => {}); }, 2200); } else setTimeout(() => say({ i: '考试现在开始，请填写个人信息。', f: '听力考试结束，请填涂答题卡。', l: '听力考试现在开始。' }[c[0]] || n + '考试现在开始。'), 1800);
  save(); paint();
}
function toggle() { if (!cur() || cur()[0] === 'z') return; if (R.run) { R.left = left(); R.run = false; if (aud) aud.pause(); } else { R.end = Date.now() + R.left; R.run = true; if (cur()[0] === 'l' && aud) aud.play().catch(() => {}); } save(); paint(); }
function step() {
  if (!R || S.view !== 'screen') return; const c = cur(), t = $('#sc-t'), k = $('#sc-k'); if (k) k.textContent = hm(Date.now()); if (!c || c[0] === 'z' || !t) return;
  const l = left(); t.textContent = mmss(l); t.className = l <= 60000 ? 'low' : ''; const e = $('#sc-e'); if (e) e.textContent = endAt();
  if (!R.run) return; if (!R.warn && c[0] !== 'l' && c[1] > 6 && l <= 5 * 60000) { R.warn = true; tone(880, 0, .6); say('还有五分钟。'); save(); }
  if (l <= 0) { if (Date.now() - R.end > 3600e3) { R.run = false; R.left = 0; return save(); } enter(R.i + 1); }
}
const endAt = () => '≈ ' + hm(Date.now() + (cur() ? left() : 0) + R.st.slice(R.i < 0 ? 0 : R.i + 1).reduce((a, s) => a + s[1] * 60000, 0));
async function screen(tid) {
  try { await C.watch(tid); } catch (e) { return fail(e); } S.view = 'screen'; S.tid = tid; const x = S.tests[tid]; R = load(tid); if (!R || !R.st) R = { st: stages(x), i: -1, run: false, left: 0, end: 0 };
  clearInterval(tick); tick = setInterval(step, 250); try { wl = await navigator.wakeLock.request('screen'); } catch (e) {} paint();
}
function leave() { clearInterval(tick); if (door.st) { door.st.getTracks().forEach(t => t.stop()); door.st = null; } clearTimeout(door.to); if (S.view === 'screen') { if (aud) aud.pause(); if (R && R.run && cur() && cur()[0] === 'l' && aud) { R.left = left(); R.run = false; save(); } R = null; if (wl) wl.release().catch(() => {}); wl = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); try { speechSynthesis.cancel(); } catch (e) {} } return true; }
function paint() {
  const tid = S.tid, x = S.tests[tid], e = S.keys[tid].exam, c = cur(), N = NM(), b = (k, t, cl = '', at = '') => `<button data-x="${k}" class="${cl}" ${at}>${t}</button>`;
  if (!c) { app.innerHTML = `<div class="qz notr">${top(Z('Imtihon ekrani', 'Экран экзамена', 'Exam screen', '考试大屏'))}<button class="btn-ghost btn-sm" data-a="hub" data-t="${tid}" style="margin:0 0 12px">← ${Z('Imtihon', 'Экзамен', 'Exam', '考试')}</button><div class="card"><h2>${esc(x.title)}</h2><p class="lead">${Z('Vaqtlar rasmiy HSK tartibida. Kerak bo‘lsa, daqiqasini o‘zgartiring. Bo‘limlar o‘zi almashadi.', 'Время как на официальном HSK. При необходимости измените минуты. Разделы сменяются сами.', 'Timings follow the official HSK. Change the minutes if needed. Sections move on by themselves.', '时间与官方 HSK 一致，可按需修改分钟数。各部分自动切换。')}</p>
   <div class="sc-set">${R.st.map(([k, m], i) => `<label><span>${N[k][0]}${N[k][1] ? `<small>${N[k][1]}</small>` : ''}</span><input type="number" min="1" max="180" value="${m}" data-sm="${i}"> ${Z('daq', 'мин', 'min', '分')}</label>`).join('')}</div>
   ${R.st.some(s => s[0] === 'l') ? `<label>${Z('Tinglash audiosi (kompyuteringizdagi MP3)', 'Аудио для аудирования (MP3 с компьютера)', 'Listening audio (an MP3 on this computer)', '听力音频（电脑中的 MP3）')}</label><div class="qz-row" style="margin-top:0"><input type="file" accept="audio/*" id="sc-f" style="flex:1 1 240px;margin:0"><span class="qz-inf" id="sc-fi">${aud && aud.duration ? '✓ ' + esc(aud.nm) + ' · ' + mmss(aud.duration * 1000) : ''}</span>${b('sc-test', '🔊 ' + Z('Ovozni sinash', 'Проверить звук', 'Test sound', '试音'), 'btn-ghost')}</div><p class="lead">${Z('Audio tanlansa, tinglash u tugaganda yakunlanadi. Fayl hech qayerga yuborilmaydi.', 'С аудио раздел закончится вместе с записью. Файл никуда не отправляется.', 'With audio, listening ends when the recording ends. The file is not uploaded anywhere.', '选择音频后，录音播完听力即结束。文件不会上传。')}</p>` : ''}
   <div class="qz-row">${b('sc-go', '▶ ' + Z('Imtihonni boshlash', 'Начать экзамен', 'Start the exam', '开始考试'), 'btn-brand btn-lg')}<span class="qz-inf">${Z('Jami', 'Всего', 'Total', '共')} <b id="sc-sum">${R.st.reduce((a, s) => a + +s[1], 0)}</b> ${Z('daqiqa', 'мин', 'min', '分钟')}</span></div></div></div>`; return; }
  const n = N[c[0]], z = c[0] === 'z';
  app.innerHTML = `<div class="xscr notr" id="sc"><header><div><b>${esc(x.title)}</b><span>考试代码 ${esc(e.code)}</span></div><div class="r"><b id="sc-k">${hm(Date.now())}</b><span>${z ? '' : Z('Tugashi', 'Конец', 'Ends', '结束') + ' <i id="sc-e">' + endAt() + '</i>'}</span></div></header>
   <main><h1>${n[0]}</h1>${n[1] ? `<h2>${n[1]}</h2>` : ''}${z ? '<div class="ok">✓</div>' : `<div id="sc-t">${mmss(left())}</div>`}<p>${n[2]}${n[3] ? `<br><small>${n[3]}</small>` : ''}</p>${R.run || z ? '' : `<div class="pz">⏸ ${Z('To‘xtatilgan', 'Пауза', 'Paused', '已暂停')}</div>`}</main>
   <footer><div class="tl">${R.st.map((s, i) => `<span class="${i < R.i ? 'd' : i === R.i ? 'on' : ''}">${N[s[0]][0]}<small>${s[1]}′</small></span>`).join('')}</div><div class="ct">${z ? b('sc-new', '↺') : b('sc-tg', R.run ? '❚❚' : '▶', 'm') + b('sc-add', '+1 ' + Z('daq', 'мин', 'min', '分')) + b('sc-nx', '⏭ ' + Z('Keyingi bo‘lim', 'Следующий раздел', 'Next section', '下一部分')) + (c[0] === 'l' && !aud ? `<label class="fl">🎧 MP3<input type="file" accept="audio/*" id="sc-f"></label>` : '')}${b('sc-fs', '⛶')}<button data-a="hub" data-t="${tid}">✕</button></div></footer></div>`;
}
function pick(f) { if (!f) return; if (aud) { aud.pause(); URL.revokeObjectURL(aud.src); } const a = new Audio(URL.createObjectURL(f)); a.nm = f.name.slice(0, 60); a.onended = () => { if (R && S.view === 'screen' && cur() && cur()[0] === 'l') enter(R.i + 1); }; a.onerror = () => { aud = null; CI.toast(Z('Bu audio ochilmadi. MP3 fayl tanlang.', 'Аудио не открылось. Выберите MP3.', 'This audio could not be opened. Choose an MP3.', '无法打开该音频，请选择 MP3。'), 'err'); }; a.onloadedmetadata = () => { aud = a; if (R && cur() && cur()[0] === 'l' && R.run) a.play().catch(() => {}); if (R && !cur()) { const s = R.st.find(q => q[0] === 'l'); if (s) s[1] = Math.max(1, Math.ceil(a.duration / 60)); } if (S.view === 'screen') paint(); }; }

/* ---------- 🚪 qabul ---------- */
const door = { q: '', last: null };
const inn = tid => Object.values((S.keys[tid].exam || {}).list || {}).filter(c => c.in).length;
async function openDoor(tid) { C.stopCam(); try { await C.watch(tid); } catch (e) { return fail(e); } S.view = 'door'; S.tid = tid; door.q = ''; door.last = null;
  app.innerHTML = `<div class="qz notr">${top('🚪 ' + Z('Qabul', 'Регистрация', 'Check-in', '签到'))}<button class="btn-ghost btn-sm" data-a="hub" data-t="${tid}" style="margin:0 0 12px">← ${Z('Imtihon', 'Экзамен', 'Exam', '考试')}</button><div class="card"><div id="dr-l"></div><div class="qz-top"><input type="search" id="dr-q" placeholder="${Z('Raqam yoki ism', 'Номер или имя', 'Number or name', '序号或姓名')}" autocomplete="off">${'BarcodeDetector' in window ? `<button class="btn-p" data-x="dr-cam">📷 ${Z('Ruxsatnoma QRi', 'QR пропуска', 'Ticket QR', '扫准考证')}</button>` : ''}</div><div class="qz-v" id="dr-v" hidden style="min-height:0;margin-top:12px"><video playsinline muted autoplay></video></div></div><div class="card" id="dr-ls"></div></div>`; doorDraw(); }
function doorDraw() {
  const tid = S.tid, L = C.roster(tid), q = door.q.toLowerCase(), l = door.last && S.keys[tid].exam.list[door.last], e = $('#dr-ls'); if (!e) return;
  $('#dr-l').innerHTML = l ? `<div class="dr-ok"><b>${esc(l.name)}</b><span>${Q.no5(l.no)} · ${l.room ? Z('xona', 'ауд.', 'room', '考场') + ' <b>' + esc(l.room) + '</b> · ' : ''}${Z('o‘rin', 'место', 'seat', '座位')} <b>${l.seat}</b></span></div>` : '';
  e.innerHTML = `<h2 style="font-size:17px">${Z('Keldi', 'Пришли', 'Arrived', '已到')}: ${inn(tid)} / ${L.length}</h2>` + L.filter(([, c]) => !q || c.name.toLowerCase().includes(q) || Q.no5(c.no).includes(q)).map(([sid, c]) => `<button class="dr ${c.in ? 'on' : ''}" data-x="dr-t" data-s="${sid}"><i>${c.in ? '✓' : ''}</i><span><b>${esc(c.name)}</b><small>${Q.no5(c.no)} · ${esc(c.room ? c.room + ' · ' : '')}${c.seat}</small></span></button>`).join('');
}
async function mark(sid, on) { const c = S.keys[S.tid].exam.list[sid]; if (!c) return; c.in = on ? Date.now() : null; door.last = on ? sid : null; doorDraw(); try { await CI.db.ref().update({ [`testKeys/${S.tid}/exam/list/${sid}/in`]: c.in }); } catch (e) { c.in = on ? null : Date.now(); doorDraw(); fail(e); } }
async function doorCam(b) {
  if (door.st) { door.st.getTracks().forEach(t => t.stop()); door.st = null; $('#dr-v').hidden = true; return; }
  try { door.st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); } catch (e) { return CI.toast(Z('Kameraga ruxsat berilmadi.', 'Нет доступа к камере.', 'Camera access was denied.', '无法使用摄像头。'), 'err'); }
  const v = $('#dr-v video'), D = new BarcodeDetector({ formats: ['qr_code'] }); $('#dr-v').hidden = false; v.srcObject = door.st; v.play().catch(() => {}); let was = '';
  const loop = async () => { if (!door.st || S.view !== 'door') return; try { const r = (await D.detect(v))[0]; if (r && r.rawValue !== was) { was = r.rawValue; const h = new URLSearchParams(was.split('#')[1] || ''), e = S.keys[S.tid].exam, f = K.normCode(h.get('c')) === e.code && Object.entries(e.list).find(([, c]) => c.no === +h.get('n') && c.pw === K.normPw(h.get('p'))); if (f) { tone(880, 0, .15); tone(1175, .12, .2); if (f[1].in) { door.last = f[0]; doorDraw(); } else await mark(f[0], true); } else { tone(220, 0, .35); CI.toast(Z('Bu ruxsatnoma shu imtihonga emas.', 'Пропуск не от этого экзамена.', 'This ticket is not for this exam.', '此准考证不属于本场考试。'), 'err'); } } } catch (e) {} door.to = setTimeout(loop, 280); }; loop();
}

async function click(d, b) {
  switch (d.x) {
    case 'screen': await screen(S.tid); return true; case 'door': await openDoor(S.tid); return true;
    case 'sc-go': R.t0 = Date.now(); enter(0); full(); return true; case 'sc-tg': toggle(); return true; case 'sc-nx': if (await CI.confirm(Z('Keyingi bo‘limga o‘tilsinmi?', 'Перейти к следующему разделу?', 'Move on to the next section?', '进入下一部分？'))) enter(R.i + 1); return true;
    case 'sc-add': if (byAud()) return true; if (R.run) R.end += 60000; else R.left += 60000; save(); step(); return true; case 'sc-fs': full(); return true; case 'sc-new': R = { st: stages(S.tests[S.tid]), i: -1, run: false, left: 0, end: 0 }; save(); paint(); return true;
    case 'sc-test': if (aud) { if (aud.paused) { aud.currentTime = 0; aud.play().catch(() => {}); setTimeout(() => { if (R && R.i < 0) aud.pause(); }, 6000); } else aud.pause(); } else { bell(); setTimeout(() => say('听力考试现在开始。'), 1500); } return true;
    case 'dr-t': await mark(d.s, !S.keys[S.tid].exam.list[d.s].in); return true; case 'dr-cam': await doorCam(b); return true; }
  return false;
}
const full = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); };
app.addEventListener('input', e => { if (e.target.id === 'dr-q') { door.q = e.target.value.trim(); doorDraw(); } if (e.target.dataset.sm != null && R) { R.st[+e.target.dataset.sm][1] = Math.max(1, Math.min(180, +e.target.value || 1)); $('#sc-sum').textContent = R.st.reduce((a, s) => a + +s[1], 0); } });
app.addEventListener('change', e => { if (e.target.id === 'sc-f') pick(e.target.files[0]); });
addEventListener('beforeunload', e => { if (S.view === 'screen' && R && R.run) e.preventDefault(); });
window.QD = { NM, screen, openDoor, doorDraw, leave, click, stages, inn, get R() { return R; } };
})();
