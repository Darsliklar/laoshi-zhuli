/* ============================================================================
   LAOSHI — 🎲 Bazadan savollar: HSK so'zlari, misol gaplar, darslik dialoglari va o'qish matnlaridan
   avtomatik test savollari yasaydi (bir javobli). Ma'lumot: ../hsk-xotira/js/{data,examples,reading}.js
   va laoshi/bank-dialogs.js — faqat kerak bo'lganda yuklanadi.
   Tinglash savollari: q.say — o'qiladigan matn (kodlangan), o'quvchi 🔊 bosadi: Google TTS (zh-CN) → Youdao → brauzer.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, L = window.L, esc = CI.esc, $ = CI.$;
const QG = L.qgen = {};
const SRC = ['../hsk-xotira/js/data.js?v=qg1', '../hsk-xotira/js/examples.js?v=qg1', '../hsk-xotira/js/reading.js?v=qg1', 'bank-dialogs.js?v=qg1'];

/* --- tinglash matnini kodlash (javob ochiq ko'rinmasin) --- */
QG.enc = s => '~' + btoa(unescape(encodeURIComponent([...String(s)].reverse().join(''))));
QG.dec = s => { s = String(s || ''); if(!s.startsWith('~')) return s; try { return [...decodeURIComponent(escape(atob(s.slice(1))))].reverse().join(''); } catch { return ''; } };

const TYPES = [
  ['w2u', 'So\'z', 'Hanzi → tarjima', '«学校» so\'zi nima degani?'],
  ['u2w', 'So\'z', 'Tarjima → hanzi', '«maktab» xitoychada qanday?'],
  ['w2p', 'So\'z', 'Hanzi → pinyin', '«学校» qanday o\'qiladi?'],
  ['fill', 'Gap', 'Gapni to\'ldirish', '我每天去＿＿。 → 学校'],
  ['lw', 'Tinglash', 'Tinglab ieroglifni tanlash', '🔊 → 学校 / 医院 / 商店'],
  ['lu', 'Tinglash', 'Tinglab tarjimani tanlash', '🔊 → maktab / kasalxona'],
  ['dl', 'Dialog', 'Dialog gapi tarjimasi', 'Dialogdagi gap → o\'zbekcha'],
  ['dk', 'Dialog', 'Bu gapni kim aytdi?', 'Dialog + gap → so\'zlovchi'],
  ['df', 'Dialog', 'Dialogdagi bo\'sh joy', 'Dialog gapidan so\'z tushib qolgan'],
  ['dh', 'Dialog', 'Dialog gapini tinglash', '🔊 gap → o\'zbekcha tarjima'],
  ['rd', 'Matn', 'Matn bo\'yicha savol', 'O\'qish matni + savol (HSK 1–3)'],
];
let S = null;

function load(){
  if(QG._p) return QG._p;
  QG._p = Promise.all(SRC.map(u => new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => bad(new Error(u + ' yuklanmadi')); document.head.appendChild(s);
  }))).catch(e => { QG._p = null; throw e; });
  return QG._p;
}

/* --- yordamchilar --- */
const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const hanLen = s => [...String(s)].filter(c => /\p{Script=Han}/u.test(c)).length;
const norm = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
function parseLessons(v){
  const out = new Set();
  String(v || '').split(/[,\s]+/).filter(Boolean).forEach(p => {
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/); if(m){ for(let i = +m[1]; i <= +m[2] && i - +m[1] < 200; i++) out.add(i); }
    else if(/^\d+$/.test(p)) out.add(+p);
  });
  return out;
}
/** Bitta javobli savol: to'g'ri + 3 ta chalg'ituvchi (takrorsiz) */
function mc(text, right, wrongs, extra){
  const seen = new Set([norm(right)]), opts = [right];
  for(const w of shuffle(wrongs)){ const n = norm(w); if(!w || seen.has(n)) continue; seen.add(n); opts.push(w); if(opts.length === 4) break; }
  if(opts.length < 3) return null;
  const ord = shuffle(opts.map((_, i) => i));
  return { type: 'single', q: Object.assign({ text, options: ord.map(i => opts[i]) }, extra || {}), key: { c: ord.indexOf(0) }, _k: norm(text + (extra && extra.say || '')) };
}

function words(){
  const B = window.HSK_BASE, f = B.fields, ix = k => f.indexOf(k);
  return B.rows.map(r => ({ hanzi: r[ix('hanzi')], pinyin: r[ix('pinyin')], uz: String(r[ix('uz')] || '').split(/[;]/)[0].trim(), level: +r[ix('level')], lessons: r[ix('lessons')] || [], type: r[ix('type')] }))
    .filter(w => w.hanzi && w.uz && w.type !== 'n');
}

/* --- savol yasash --- */
function make(o){
  const all = words(), lv = new Set(o.levels), les = parseLessons(o.lessons);
  const pool = all.filter(w => lv.has(w.level) && (!les.size || w.lessons.some(x => les.has(x))));
  const near = w => { const same = all.filter(x => x.hanzi !== w.hanzi && x.type === w.type && Math.abs(x.level - w.level) <= 1 && x.uz !== w.uz);
    const len = same.filter(x => hanLen(x.hanzi) === hanLen(w.hanzi)); return len.length >= 6 ? len : same; };
  const dlg = (window.HSK_DLG || []).filter(d => lv.has(d.level) && (!les.size || les.has(d.lesson)));
  const rd = (window.HSK_READ || []).filter(r => lv.has(+r.level));
  const EX = window.HSK_EX || {};
  const out = [], used = new Set();
  const push = x => { if(x && !used.has(x._k)){ used.add(x._k); delete x._k; out.push(x); return true; } return false; };
  const dlgText = (d, hide) => `«${d.title}» (${d.level}-HSK, ${d.lesson}-dars)\n` + d.lines.map((l, i) => i === hide ? null : `${l[0]}: ${l[1]}`).filter(Boolean).join('\n');
  const tries = n => n * 6 + 20;

  for(const [ty, n] of Object.entries(o.counts)){
    if(!n) continue;
    let got = 0;
    for(let t = 0; t < tries(n) && got < n; t++){
      let x = null;
      if(['w2u', 'u2w', 'w2p', 'lw', 'lu', 'fill'].includes(ty)){
        if(!pool.length) break;
        const w = pick(pool), d = near(w);
        if(ty === 'w2u') x = mc(`«${w.hanzi}» so'zi nima degani?`, w.uz, d.map(z => z.uz));
        else if(ty === 'u2w') x = mc(`«${w.uz}» xitoycha qanday bo'ladi?`, w.hanzi, d.map(z => z.hanzi));
        else if(ty === 'w2p') x = mc(`«${w.hanzi}» qanday o'qiladi?`, w.pinyin, d.filter(z => norm(z.pinyin) !== norm(w.pinyin)).map(z => z.pinyin));
        else if(ty === 'lw') x = mc('🔊 Tinglang va eshitgan so\'zingizni tanlang.', w.hanzi, d.map(z => z.hanzi), { say: QG.enc(w.hanzi) });
        else if(ty === 'lu') x = mc('🔊 Tinglang: bu so\'z nima degani?', w.uz, d.map(z => z.uz), { say: QG.enc(w.hanzi) });
        else if(ty === 'fill'){
          const ex = (EX[w.hanzi] || []).filter(e => e[0].includes(w.hanzi));
          const dl = dlg.flatMap(dd => dd.lines).filter(l => l[1].includes(w.hanzi) && l[1].length > w.hanzi.length + 2).map(l => [l[1], l[2], l[3]]);
          const e = pick(ex.concat(dl)); if(!e) continue;
          const gap = e[0].replace(w.hanzi, '＿＿');
          x = mc(`Bo'sh joyga mos so'zni tanlang:\n${gap}${e[2] ? `\n(${e[2]})` : ''}`, w.hanzi, d.filter(z => !e[0].includes(z.hanzi)).map(z => z.hanzi));
        }
      } else if(['dl', 'dk', 'df', 'dh'].includes(ty)){
        if(!dlg.length) break;
        const dd = pick(dlg), i = Math.floor(Math.random() * dd.lines.length), l = dd.lines[i];
        if(!l[1] || !l[3] || (ty !== 'df' && hanLen(l[1]) < 4)) continue;
        const others = shuffle(dlg.filter(z => z.level <= dd.level + 1)).flatMap(z => z.lines).filter(z => z[1] !== l[1]);
        if(ty === 'dl') x = mc(`«${dd.title}» dialogidan:\n${l[1]}\n\nBu gap nima degani?`, l[3], dd.lines.filter(z => z !== l).map(z => z[3]).concat(others.slice(0, 20).map(z => z[3])));
        else if(ty === 'dh') x = mc(`🔊 «${dd.title}» dialogidan bir gapni tinglang. U nima degani?`, l[3], dd.lines.filter(z => z !== l).map(z => z[3]).concat(others.slice(0, 20).map(z => z[3])), { say: QG.enc(l[1]) });
        else if(ty === 'dk'){
          const sp = [...new Set(dd.lines.map(z => z[0]).filter(Boolean))]; if(sp.length < 2) continue;
          const extra = [...new Set(others.map(z => z[0]).filter(z => z && !sp.includes(z)))];
          x = mc(`${dlgText(dd, i)}\n\n«${l[1]}» — bu gapni kim aytdi?`, l[0], sp.filter(z => z !== l[0]).concat(shuffle(extra).slice(0, 3)));
        } else {
          const cand = words().filter(w => lv.has(w.level) && w.type === 'w' && hanLen(w.hanzi) >= 1 && l[1].includes(w.hanzi) && w.hanzi.length < l[1].length - 1)
            .sort((a, b) => b.hanzi.length - a.hanzi.length);
          const w = cand[0]; if(!w) continue;
          const lines = dd.lines.map((z, j) => `${z[0]}: ${j === i ? z[1].replace(w.hanzi, '＿＿') : z[1]}`).join('\n');
          x = mc(`«${dd.title}» dialogi. Bo'sh joyga mos so'zni tanlang:\n${lines}\n(${l[3]})`, w.hanzi, near(w).filter(z => !l[1].includes(z.hanzi)).map(z => z.hanzi));
        }
      } else if(ty === 'rd'){
        if(!rd.length) break;
        const r = pick(rd), qq = pick(r.qs || []); if(!qq) continue;
        const txt = `«${r.title}» (${r.uz})\n` + r.lines.map(z => (z[0] ? z[0] + ': ' : '') + z[1]).join('\n');
        const opts = qq[1], right = opts[qq[2]];
        x = mc(`${txt}\n\n${qq[0]}`, right, opts.filter((_, j) => j !== qq[2]));
      }
      if(push(x)) got++;
    }
  }
  return { list: shuffle(out), pool: pool.length, dlg: dlg.length, rd: rd.length };
}
QG.make = make;   // sinov uchun

/* --- oyna --- */
QG.open = async () => {
  S = S || { levels: [1], lessons: '', counts: { w2u: 5, u2w: 3, fill: 4, lw: 3, dl: 3 }, res: null };
  S.m = CI.modal({ title: '🎲 Bazadan savollar', wide: true, html: '<div id="qg"><p class="muted">Yuklanmoqda…</p></div>', sticky: true,
    actions: [{ label: 'Bekor qilish', cls: 'btn-ghost' }, { label: '🎲 Yasash', cls: 'btn-ghost', keep: true, fn: () => { gen(); return false; } },
      { label: '＋ Testga qo\'shish', cls: 'btn-brand', fn: () => { if(!S.res || !S.res.list.length){ CI.toast('Avval «Yasash» ni bosing', 'warn'); return false; } L.editor.addMany(S.res.list); S.res = null; } }] });
  try { await load(); } catch(e){ $('#qg').innerHTML = `<div class="note red">${esc(e.message)}</div>`; return; }
  draw();
};
function draw(){
  const el = $('#qg'); if(!el) return;
  const groups = [...new Set(TYPES.map(x => x[1]))];
  el.innerHTML = `
    <label style="margin-top:0">Daraja</label>
    <div class="flex">${[1,2,3,4,5,6].map(l => `<button class="btn-xs ${S.levels.includes(l)?'btn-p':'btn-ghost'}" onclick="L.qgen.lv(${l})">HSK ${l}</button>`).join(' ')}</div>
    <label>Darslar <span class="muted" style="font-weight:400">(bo'sh — hammasi; masalan: 1-5 yoki 3,7,8)</span></label>
    <input id="qg-les" value="${esc(S.lessons)}" placeholder="1-5" oninput="L.qgen.les(this.value)" style="max-width:260px">
    <label>Savol turlari va soni</label>
    <div class="grid2">${groups.map(g => `<div><b class="muted" style="font-size:12.5px">${g}</b>${TYPES.filter(x => x[1] === g).map(([k, , nm, ex]) => `
      <div class="flex" style="padding:3px 0"><input type="number" min="0" max="50" value="${S.counts[k] || 0}" style="width:64px;padding:4px 6px" onchange="L.qgen.cnt('${k}',this.value)">
        <span><b>${nm}</b> <span class="muted" style="font-size:12px">${esc(ex)}</span></span></div>`).join('')}</div>`).join('')}</div>
    <p class="muted" style="font-size:12.5px">Dialoglar — 新HSK教程 1–3 darslik matnlari, o'qish matnlari — HSK 1–3. Tinglash savollarida o'quvchi 🔊 tugmasini bosadi — Google putonghua ovozi (internet kerak).</p>
    <div id="qg-res">${resHtml()}</div>`;
}
function resHtml(){
  const r = S.res; if(!r) return '';
  const total = Object.values(S.counts).reduce((a, b) => a + (+b || 0), 0);
  return `<div class="note ${r.list.length < total ? 'amber' : 'green'} mt">${r.list.length} ta savol tayyor${r.list.length < total ? ` (so'ralgan: ${total} — tanlangan dars/darajada material kam)` : ''} · so'zlar: ${r.pool}, dialoglar: ${r.dlg}, matnlar: ${r.rd}</div>
    <ol style="max-height:300px;overflow:auto;padding-left:22px">${r.list.map(x => `<li style="margin:6px 0">${esc(x.q.text).replace(/\n/g, '<br>')}
      <div class="muted" style="font-size:12.5px">${x.q.options.map((o, j) => j === x.key.c ? `<b style="color:var(--green,#2a7)">✓ ${esc(o)}</b>` : esc(o)).join(' · ')}
      ${x.q.say ? ` <button class="btn-ghost btn-xs" onclick="L.qgen.play('${esc(x.q.say)}')">▶</button>` : ''}</div></li>`).join('')}</ol>`;
}
function gen(){
  if(!S.levels.length){ CI.toast('Darajani tanlang', 'warn'); return; }
  S.res = make({ levels: S.levels, lessons: S.lessons, counts: S.counts });
  const el = $('#qg-res'); if(el) el.innerHTML = resHtml();
}
QG.lv = l => { S.levels = S.levels.includes(l) ? S.levels.filter(x => x !== l) : S.levels.concat(l).sort(); S.res = null; draw(); };
QG.les = v => { S.lessons = v; S.res = null; };
QG.cnt = (k, v) => { S.counts[k] = Math.max(0, Math.min(50, +v || 0)); };

/* 🔊 Ovoz: Google (onlayn, putonghua) → Youdao → brauzer ovozi */
const VOICE = [t => 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&ttsspeed=0.8&q=' + encodeURIComponent(t),
  t => 'https://dict.youdao.com/dictvoice?le=zh&audio=' + encodeURIComponent(t)];
let cur = null;
function playUrl(url){
  return new Promise((ok, bad) => {
    const a = new Audio(); a.preload = 'auto'; a.referrerPolicy = 'no-referrer';
    let done = false; const fin = (y, e) => { if(done) return; done = true; clearTimeout(tm); y ? ok() : bad(e || new Error('audio')); };
    const tm = setTimeout(() => fin(false, new Error('timeout')), 6000);
    a.addEventListener('playing', () => fin(true)); a.addEventListener('error', () => fin(false));
    a.src = url; cur = a; const p = a.play(); if(p && p.catch) p.catch(e => fin(false, e));
  });
}
// Uzun matn (dars dialogi) gap-gapga bo'linib ketma-ket o'qiladi (Google 200 belgidan ko'pini o'qimaydi)
let playTok = 0;
const sayChunks = text => {
  const out = []; let c = '';
  for(const p of String(text).split(/(?<=[。！？!?；;\n])/)){
    if(c && (c + p).length > 170){ out.push(c); c = ''; }
    c += p;
    while(c.length > 170){ out.push(c.slice(0, 170)); c = c.slice(170); }
  }
  if(c.trim()) out.push(c);
  return out;
};
const waitEnd = a => new Promise(res => { if(!a || a.ended){ res(); return; } const f = () => res(); a.addEventListener('ended', f, { once: true }); a.addEventListener('pause', f, { once: true }); a.addEventListener('error', f, { once: true }); });
QG.play = async enc => {
  const text = QG.dec(enc).slice(0, 3000); if(!text) return;
  const my = ++playTok;
  try { if(cur){ cur.pause(); cur = null; } } catch {}
  try { if('speechSynthesis' in window) speechSynthesis.cancel(); } catch {}
  for(const part of sayChunks(text)){
    if(my !== playTok) return;
    let ok = false;
    for(const u of VOICE){ try { await playUrl(u(part)); ok = true; break; } catch { /* keyingisi */ } }
    if(!ok){ if(my === playTok && !(L.hz && L.hz.speak(text, 0.75))) CI.toast('Ovozni ijro etib bo\'lmadi — internetni tekshiring', 'warn'); return; }
    await waitEnd(cur);
  }
};

/* o'quvchi va muharrir uchun: 🔊 tugmasi */
QG.sayBtn = (q, big) => q && q.say ? `<button type="button" class="${big ? 'btn-p' : 'btn-ghost btn-xs'}" style="${big ? 'font-size:18px;padding:10px 18px;margin:6px 0 10px' : ''}"
  onclick="L.qgen.play('${esc(q.say)}')">🔊 Tinglash</button>` : '';
})();
