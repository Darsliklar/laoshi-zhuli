/* Daraja o'tish testi — o'quvchi sahifasi. Javoblar serverda (lt_submit) tekshiriladi, kalitlar brauzerga kelmaydi. */
(function () {
'use strict';
const SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', SBK = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
const app = document.getElementById('app'), T = window.LV_TESTS || [];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LS = { get: k => { try { return JSON.parse(localStorage.getItem('lt.' + k) || 'null'); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('lt.' + k, JSON.stringify(v)); } catch (e) {} }, del: k => { try { localStorage.removeItem('lt.' + k); } catch (e) {} } };
const L = ['A', 'B', 'C', 'D', 'E', 'F'];
const qs = new URLSearchParams(location.search);
const APP = /^\d{1,12}$/.test(qs.get('app') || '') ? qs.get('app') : null;
const S = { test: T.find(t => t.id === qs.get('t')) || null, name: (qs.get('n') || '').slice(0, 80), group: qs.get('g') || '', ans: {}, start: 0, timer: null };
const items = t => t.sections.flatMap(s => s.items.map(i => Object.assign({ pts: s.pts }, i)));
const hero = `<div class="hero"><img src="../shared/logo.svg" alt=""><h1>Daraja o'tish testi · 升级测试</h1><p>Samarqand davlat chet tillari instituti qoshidagi Konfutsiy instituti</p></div>`;

function intro() {
  const me = LS.get('me') || {};
  S.name = S.name || (APP ? '' : me.name) || ''; S.group = S.group || me.group || '';
  app.innerHTML = hero + `<div class="card"><h2>1. Testni tanlang</h2><div class="tests">${T.map(t => `<button data-t="${t.id}" class="${S.test && S.test.id === t.id ? 'on' : ''}"><b>${esc(t.title)}</b><small>${items(t).length} ta savol · ${t.mins} daqiqa</small></button>`).join('')}</div></div>
  <div class="card"><h2>2. Ma'lumotlaringiz</h2>
    <label class="f">Ism va familiya *</label><input id="nm" maxlength="80" autocomplete="name" value="${esc(S.name)}" ${APP ? 'readonly' : ''}>
    ${APP ? `<div class="note ok">📝 Ariza #${esc(APP)} — natija arizangizga qo'shiladi</div>` : `<label class="f">Guruh (masalan: HSK 2, 10:30)</label><input id="gr" maxlength="60" value="${esc(S.group)}">`}
    <div class="note ok">⏱ Vaqt chegaralangan. Bilmagan savolni bo'sh qoldiring — taxmin qilmang. 70% dan yuqori natija — keyingi darajaga o'tish uchun.</div>
    <div id="err"></div><button class="btn-g btn-block" id="go">▶ Testni boshlash</button></div>
  <p class="center small muted">Laoshilar uchun: <a href="natijalar.html">natijalar</a></p>`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.test = T.find(t => t.id === b.dataset.t); app.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); });
  document.getElementById('go').onclick = () => {
    S.name = document.getElementById('nm').value.trim().replace(/\s+/g, ' '); const gr = document.getElementById('gr'); S.group = gr ? gr.value.trim() : '';
    const err = m => document.getElementById('err').innerHTML = `<div class="note red">${m}</div>`;
    if (!S.test) return err('Testni tanlang');
    if (S.name.length < 3) return err('Ism va familiyani yozing');
    LS.set('me', { name: S.name, group: S.group });
    const d = LS.get('draft.' + S.test.id);
    if (d && d.name === S.name && Date.now() - d.start < S.test.mins * 60e3) { S.ans = d.ans || {}; S.start = d.start; }
    else { S.ans = {}; S.start = Date.now(); }
    run();
  };
}

function save() { LS.set('draft.' + S.test.id, { name: S.name, start: S.start, ans: S.ans }); progress(); }
function progress() {
  const all = items(S.test), done = all.filter(i => String(S.ans[i.id] || '').trim()).length;
  const p = document.querySelector('.prog i'); if (p) p.style.width = (100 * done / all.length) + '%';
  const c = document.getElementById('cnt'); if (c) c.textContent = done + '/' + all.length;
}
function tick() {
  const left = Math.max(0, S.test.mins * 60 - Math.floor((Date.now() - S.start) / 1000));
  const el = document.getElementById('tm'); if (!el) return;
  el.textContent = '⏱ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  el.classList.toggle('low', left < 120);
  if (!left) { clearInterval(S.timer); submit(true); }
}

function qHtml(it, sec) {
  const a = S.ans[it.id] || '', n = `<span class="n">${esc(it.id)}</span>`;
  const img = it.img ? `<img class="qi" src="img/${it.img}" alt="">` : '';
  if (it.type === 'tf') return `<div class="q">${n}${img}<span class="txt">${esc(it.q)}</span>${it.claim ? `<div class="claim">★ ${esc(it.claim)}</div>` : ''}
    <div class="opts" data-id="${it.id}">${['√', '×'].map(v => `<button data-v="${v}" class="${a === v ? 'on' : ''}">${v === '√' ? "✔ To'g'ri" : "✘ Noto'g'ri"}</button>`).join('')}</div></div>`;
  if (it.type === 'pick') return `<div class="q">${n}<span class="txt">${esc(it.q)}</span>
    <div class="opts" data-id="${it.id}">${sec.bank.map(b => `<button data-v="${b[0]}" class="${a === b[0] ? 'on' : ''}">${b[0]}</button>`).join('')}</div></div>`;
  if (it.type === 'mc') {
    if (it.imgOpts) return `<div class="q">${n}<span class="txt">${esc(it.q)}</span><div class="opts" data-id="${it.id}">${it.imgOpts.map((src, i) => `<button data-v="${L[i]}" class="${a === L[i] ? 'on' : ''}">${L[i]}<img src="img/${src}" alt=""></button>`).join('')}</div></div>`;
    return `<div class="q">${n}<span class="txt">${esc(it.q)}</span>${img}<div class="opts col" data-id="${it.id}">${it.opts.map((o, i) => `<button data-v="${L[i]}" class="${a === L[i] ? 'on' : ''}"><b>${L[i]}.</b> ${esc(o)}</button>`).join('')}</div></div>`;
  }
  if (it.type === 'hanzi') return `<div class="q">${n}<span class="txt">${esc(it.q)}</span><div class="opts"><span class="py">${esc(it.py)} →</span><input class="hz" data-in="${it.id}" maxlength="2" value="${esc(a)}" lang="zh" autocomplete="off"></div></div>`;
  if (it.type === 'order' || it.type === 'seq') {
    const parts = it.type === 'order' ? it.words.map((w, i) => [String(i), w]) : it.parts;
    const used = (S.ans['_' + it.id] || []);
    const line = used.map(k => { const p = parts.find(x => x[0] === k); return `<button data-rm="${k}">${esc(it.type === 'seq' ? k : p[1])}</button>`; }).join('');
    return `<div class="q">${n}<span class="txt">${it.type === 'order' ? "So'zlarni bosib, to'g'ri tartibda gap tuzing" : "Gaplarni bosib, to'g'ri tartibga qo'ying"}</span>
      <div class="ansline" data-line="${it.id}">${line || '<span class="ph">Javob shu yerda yig\'iladi…</span>'}</div>
      <div class="${it.type === 'order' ? 'chips' : 'seqp'}" data-pool="${it.id}">${parts.map(p => `<button data-add="${p[0]}" ${used.includes(p[0]) ? (it.type === 'order' ? 'disabled' : 'class="used" disabled') : ''}>${it.type === 'seq' ? `<b>${p[0]}</b> ` : ''}${esc(p[1])}</button>`).join('')}</div>
      ${used.length ? `<button class="small" data-clear="${it.id}" style="margin-top:6px">↺ Qaytadan</button>` : ''}</div>`;
  }
  if (it.type === 'write') return `<div class="q">${n}${img}<span class="txt">So'z: <b style="font-size:20px">${esc(it.word)}</b> — rasmga qarab gap tuzing</span><textarea data-in="${it.id}" rows="2" maxlength="200" lang="zh">${esc(a)}</textarea></div>`;
  if (it.type === 'speak') return `<div class="q">${n}<span class="txt">So'zlar: <b style="font-size:20px">${it.words.map(esc).join('、')}</b></span>
    <div class="note ok">🗣 Bu og'zaki qism — laoshi bilan suhbatda baholanadi (35 ball). Xohlasangiz, aytmoqchi bo'lgan fikringizni shu yerga qisqacha yozing.</div><textarea data-in="${it.id}" rows="4" maxlength="400" lang="zh">${esc(a)}</textarea></div>`;
  return '';
}

function run() {
  const t = S.test;
  app.innerHTML = `<div class="bar"><b>${esc(t.title)}</b><div class="prog"><i></i></div><span id="cnt" class="small"></span><span class="t" id="tm"></span></div>` +
    t.sections.map(sec => `<div class="card sec"><h2>${esc(sec.title)}</h2>
      ${sec.text ? `<div class="read" lang="zh">${esc(sec.text)}</div>` : ''}
      ${sec.img ? `<img class="secimg" src="img/${sec.img}" alt="">` : ''}
      ${sec.bank && sec.bank.some(b => b[1] || b[2]) ? `<div class="bank">${sec.bank.map(b => `<div><b>${b[0]}</b>${esc(b[1] || '')}${b[2] ? `<img src="img/${b[2]}" alt="">` : ''}</div>`).join('')}</div>` : ''}
      ${sec.example ? `<div class="ex">Namuna: ${sec.example.img ? `<img src="img/${sec.example.img}" alt="">` : ''}${esc(sec.example.text || '')}${sec.example.ans ? ' → <b>' + esc(sec.example.ans) + '</b>' : ''}</div>` : ''}
      ${sec.items.map(it => qHtml(it, sec)).join('')}</div>`).join('') +
    `<div class="card"><div id="err"></div><button class="btn-g btn-block" id="send">📨 Javoblarni yuborish</button><p class="small muted center">Javoblaringiz shu qurilmada saqlanib turadi — sahifa yopilsa ham qaytib davom ettirasiz.</p></div>`;
  bind(); progress(); clearInterval(S.timer); S.timer = setInterval(tick, 1000); tick(); scrollTo(0, 0);
}
function redrawQ(id) {
  const it = items(S.test).find(i => i.id === id), sec = S.test.sections.find(s => s.items.some(i => i.id === id));
  const old = app.querySelector(`[data-line="${id}"]`).closest('.q'); const tmp = document.createElement('div'); tmp.innerHTML = qHtml(it, sec);
  old.replaceWith(tmp.firstElementChild);
}
function bind() {
  app.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const box = b.closest('.opts[data-id]');
    if (box && b.dataset.v) { S.ans[box.dataset.id] = b.dataset.v; box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); save(); return; }
    const pool = b.closest('[data-pool]');
    if (pool && b.dataset.add != null) { const id = pool.dataset.pool, k = '_' + id; S.ans[k] = (S.ans[k] || []).concat(b.dataset.add); setOrder(id); return; }
    const line = b.closest('[data-line]');
    if (line && b.dataset.rm != null) { const id = line.dataset.line, k = '_' + id; S.ans[k] = (S.ans[k] || []).filter(x => x !== b.dataset.rm); setOrder(id); return; }
    if (b.dataset.clear) { S.ans['_' + b.dataset.clear] = []; setOrder(b.dataset.clear); return; }
    if (b.id === 'send') submit(false);
  };
  app.oninput = e => { const id = e.target.dataset && e.target.dataset.in; if (id) { S.ans[id] = e.target.value; save(); } };
}
function setOrder(id) {
  const it = items(S.test).find(i => i.id === id), used = S.ans['_' + id] || [];
  S.ans[id] = it.type === 'order' ? used.map(k => it.words[+k]).join('') : used.join('');
  if (!used.length) S.ans[id] = '';
  save(); redrawQ(id);
}

async function submit(auto) {
  const t = S.test, all = items(t), empty = all.filter(i => !String(S.ans[i.id] || '').trim() && i.type !== 'speak');
  if (!auto && empty.length && !confirm(`${empty.length} ta savolga javob berilmagan. Baribir yuborasizmi?`)) return;
  const btn = document.getElementById('send'); if (btn) { btn.disabled = true; btn.textContent = '⏳ Yuborilmoqda…'; }
  const answers = {}; all.forEach(i => { if (S.ans[i.id]) answers[i.id] = String(S.ans[i.id]).slice(0, 400); });
  try {
    const r = await fetch(SB + '/rest/v1/rpc/lt_submit', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK },
      body: JSON.stringify({ p: { test: t.id, name: S.name, group: S.group, app: APP, answers, secs: Math.round((Date.now() - S.start) / 1000) } }) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && d.message) || 'HTTP ' + r.status);
    clearInterval(S.timer); LS.del('draft.' + t.id); result(d);
  } catch (e) {
    if (btn) { btn.disabled = false; btn.textContent = '📨 Javoblarni yuborish'; }
    const m = /too_often/.test(e.message) ? 'Hozirgina yuborilgan — bir necha daqiqadan keyin qayta urinib ko\'ring' : 'Yuborilmadi: ' + e.message + '. Internetni tekshirib, qayta bosing.';
    const el = document.getElementById('err'); if (el) el.innerHTML = `<div class="note red">${esc(m)}</div>`; else alert(m);
  }
}
function result(d) {
  const tot = d.auto_max + d.manual_max, pct = Math.round(100 * d.auto / tot), pend = d.manual_max > 0;
  const passSure = 100 * d.auto / tot > 70, failSure = 100 * (d.auto + d.manual_max) / tot <= 70;
  const verdict = passSure ? "✅ Tabriklaymiz! Keyingi darajaga o'tish uchun yetarli." : failSure ? "Hozircha 70% ga yetmadi. Laoshingiz bilan takrorlab, qayta topshirasiz." : "⏳ Yozma/og'zaki qismni laoshi baholaydi — yakuniy natijani laoshingiz aytadi.";
  app.innerHTML = hero + `<div class="card res"><h2>${esc(S.test.title)} · ${esc(S.name)}</h2>
    <div class="big ${failSure ? 'bad' : ''}">${pct}%</div>
    <p>Avtomatik tekshirildi: <b>${d.auto}/${d.auto_max}</b> ball${pend ? ` · laoshi baholaydi: <b>${d.manual_max}</b> ball` : ''}</p>
    <div class="note ${failSure ? 'red' : 'ok'}">${verdict}</div>
    <div class="grid-res">${Object.keys(d.detail).sort((a, b) => a - b).map(k => `<span class="${d.detail[k] === true ? 'y' : d.detail[k] === false ? 'x' : 'm'}" title="${k}">${k}</span>`).join('')}</div>
    <p class="small muted">🟩 to'g'ri · 🟥 xato · 🟨 laoshi tekshiradi. Natija institut ma'muriyatiga yuborildi.</p>
    <button class="btn-block" onclick="location.href=location.pathname">↩ Bosh sahifa</button></div>`;
  scrollTo(0, 0);
}

if (S.test && (LS.get('me') || {}).name && LS.get('draft.' + S.test.id)) { S.name = LS.get('me').name; }
intro();
})();
