// Yangi post / tahrirlash: matn, media (albomlar), tugmalar, rejalashtirish, darhol yuborish.
import { S, channel, channelUser } from './state.js';
import * as V from './vault.js';
import * as G from './github.js';
import { P, uid, encFile, historyFile, loadMediaBlob } from './store.js';
import { esc, escTg, tgLength, TEXT_LIMIT, CAPTION_LIMIT, checkHtml, previewHtml, plain } from './format.js';
import { buildPlan, describe, kindOf, validateMedia, KIND_LABEL } from './plan.js';
import { sendPost, postLink } from './telegram.js';
import { $, $$, toast, modal, confirmBox, inputToIso, isoToInput, todayKey, addDays, at, fmtDT, rel, fmtSize, nowIso } from './ui.js';

const EMOJIS = ['🏮', '🇨🇳', '🇺🇿', '📢', '🎓', '📚', '📝', '🀄', '🎉', '🎊', '📅', '⏰', '📍', '📸', '🎬', '✨', '🔥', '👉', '✅', '❗️', '💡', '🏯', '🐉', '🧧', '🍵', '🤝', '❤️'];

export function newDraft() {
  const st = S.settings || {};
  return {
    editId: null, origMedia: [], title: '', body: '', media: [], buttons: [], poll: emptyPoll(),
    opts: { footer: st.footerOn !== false, silent: false, protect: false, noPreview: false, pin: false, textFirst: false, asFiles: false, compress: st.compress !== false },
    when: '', repeat: 'none', template: '',
  };
}

export function emptyPoll() { return { on: false, q: '', options: ['', ''], type: 'regular', anon: true, multi: false, correct: 0, expl: '' }; }
const pollOn = (d) => Boolean(d.poll && d.poll.on);
const pollLine = (d) => (pollOn(d) ? `📊 ${d.poll.type === 'quiz' ? 'Viktorina' : "So'rovnoma"}: ${plain(d.poll.q || '', 40)}` : '');

function draft() { if (!S.draft) S.draft = newDraft(); return S.draft; }

function finalText(d) {
  const body = d.body.trim();
  const foot = d.opts.footer && S.settings?.footer ? S.settings.footer : '';
  return [body, foot].filter(Boolean).join('\n\n');
}

/* ---------- media ---------- */
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp|bmp)$/i.test(file.type)) return file;
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { return file; }
  const max = 2560;
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  if (sc === 1 && file.size < 1.5 * 1048576) { bmp.close?.(); return file; }
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
  if (!blob || (blob.size >= file.size && sc === 1)) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export function mediaFromBlob(blob, name, extra = {}) {
  const mime = blob.type || 'application/octet-stream';
  return { id: uid(8), name: name || 'fayl', mime, kind: kindOf(mime, name), size: blob.size, spoiler: false, blob, url: URL.createObjectURL(blob), ...extra };
}

async function addFiles(fileList, rerender) {
  const d = draft();
  const files = [...fileList];
  if (!files.length) return;
  if (d.media.length + files.length > 100) { toast("Bitta postda ko'pi bilan 100 ta fayl", 'warn'); return; }
  let n = 0;
  for (const f0 of files) {
    let f = f0;
    const k = kindOf(f.type, f.name);
    if (k === 'photo' && (d.opts.compress || f.size > 10 * 1048576)) { try { f = await shrink(f); } catch { /* asl fayl */ } }
    d.media.push(mediaFromBlob(f, f.name || `rasm-${uid(4)}.jpg`));
    n++;
  }
  toast(`➕ ${n} ta fayl qo'shildi`);
  rerender();
}

/* ---------- preview ---------- */
function mediaTile(m, i) {
  const sp = m.spoiler ? ' sp' : '';
  if (m.send === 'photo' || m.send === 'animation' && m.mime.startsWith('image/')) return `<div class="${sp}"><img src="${m.url}" alt=""></div>`;
  if (m.send === 'video' || m.send === 'animation') return `<div class="${sp}"><video src="${m.url}" muted preload="metadata"></video></div>`;
  return `<div>${i}</div>`;
}

function renderPreview(el) {
  const d = draft();
  const text = finalText(d);
  const steps = buildPlan(text, d.media, d.buttons, d.opts);
  const msgs = steps.map((s) => {
    const cap = s.caption && text && s.type !== 'text' ? `<div class="tg-text">${previewHtml(text)}</div>` : '';
    let body = '';
    if (s.type === 'text') body = `<div class="tg-text">${text ? previewHtml(text) : '👆'}</div>`;
    else {
      const vis = s.items.filter((m) => ['photo', 'video', 'animation'].includes(m.send));
      const files = s.items.filter((m) => !['photo', 'video', 'animation'].includes(m.send));
      if (vis.length) body += `<div class="tg-grid n${vis.length}">${vis.map((m, i) => mediaTile(m, i)).join('')}</div>`;
      body += files.map((m) => `<div class="tg-file"><span class="fi">${m.send === 'audio' ? '♪' : '⬇'}</span><div><b>${esc(m.name)}</b><br><span class="muted small">${fmtSize(m.size)}</span></div></div>`).join('');
      body += cap;
    }
    const btns = s.buttons?.length ? `<div class="tg-btns">${s.buttons.map((r) => `<div class="r">${r.map((b) => `<span>${esc(b.text || '…')}</span>`).join('')}</div>`).join('')}</div>` : '';
    return `<div class="tg-msg">${body}<div class="tg-time">👁 ${d.opts.silent ? '🔕 ' : ''}${d.opts.pin ? '📌 ' : ''}hozir</div></div>${btns}`;
  }).join('');
  const pv = pollOn(d) ? `<div class="tg-msg"><div class="tg-text"><b>${esc(d.poll.q || 'Savol…')}</b><br><span class="muted small">${d.poll.anon !== false ? 'Anonim ' : ''}${d.poll.type === 'quiz' ? 'viktorina' : "so'rovnoma"}${d.poll.multi && d.poll.type !== 'quiz' ? ' · bir nechta javob' : ''}</span>${d.poll.options.filter((x) => x.trim()).map((o, i) => `<div style="margin-top:6px;padding:6px 10px;border:1px solid rgba(0,0,0,.12);border-radius:8px">${d.poll.type === 'quiz' && i === +d.poll.correct ? '✅ ' : '○ '}${esc(o)}</div>`).join('')}</div><div class="tg-time">👁 hozir</div></div>` : '';
  el.innerHTML = `
    <div class="tg-head"><span class="seal small">孔</span><div><b>${esc(channel())}</b><small>Telegram ko'rinishi</small></div></div>
    ${msgs || pv ? msgs + pv : '<div class="tg-msg"><div class="tg-text muted">Matn yozing yoki fayl qo\'shing…</div></div>'}`;
  const len = tgLength(text);
  const limit = d.media.length ? (len <= CAPTION_LIMIT ? CAPTION_LIMIT : TEXT_LIMIT) : TEXT_LIMIT;
  return { steps, len, limit, text };
}

/* ---------- validation ---------- */
function validate(d, text) {
  const errs = [];
  if (!d.body.trim() && !d.media.length && !pollOn(d)) errs.push("Matn yozing yoki fayl qo'shing");
  if (pollOn(d)) {
    const P = d.poll, op = P.options.map((x) => x.trim()).filter(Boolean);
    if (!P.q.trim()) errs.push("So'rovnoma savoli bo'sh");
    if (P.q.trim().length > 300) errs.push("So'rovnoma savoli 300 belgidan oshmasin");
    if (op.length < 2) errs.push("So'rovnomada kamida 2 ta javob bo'lsin");
    if (op.length > 10) errs.push("So'rovnomada ko'pi bilan 10 ta javob");
    if (op.some((x) => x.length > 100)) errs.push("Javob varianti 100 belgidan oshmasin");
    if (new Set(op).size !== op.length) errs.push('Javob variantlari takrorlanmasin');
    if (P.type === 'quiz' && !(P.options[+P.correct] || '').trim()) errs.push("Viktorina: to'g'ri javobni belgilang");
    if (P.expl.length > 200) errs.push('Izoh 200 belgidan oshmasin');
  }
  const h = checkHtml(text); if (h) errs.push(h);
  if (tgLength(text) > TEXT_LIMIT) errs.push(`Matn juda uzun: ${tgLength(text)} > ${TEXT_LIMIT} belgi`);
  errs.push(...validateMedia(d.media, d.opts));
  d.buttons.flat().forEach((b) => {
    if (!b.text.trim()) errs.push("Tugma nomi bo'sh");
    if (!/^(https?:\/\/|tg:\/\/)\S+$/i.test(b.url.trim())) errs.push(`Tugma havolasi noto'g'ri: «${b.url || '(bo\'sh)'}»`);
  });
  return errs;
}

/* ---------- render ---------- */
export function renderCompose(main) {
  const d = draft();
  const editing = Boolean(d.editId);
  main.innerHTML = `
  <div class="page-head"><div><h1>${editing ? 'Postni tahrirlash' : 'Yangi post'} <span class="zh">${editing ? '编辑' : '发布'}</span></h1>
    <p class="sub">Matn, rasm/video/audio/fayl, tugmalar — darhol yuboring yoki vaqtini belgilang.</p></div>
    <div class="row"><button class="btn" id="useTpl">⭐ Shablondan</button>${editing ? '<button class="btn ghost" id="cancelEdit">✕ Tahrirni bekor qilish</button>' : ''}</div></div>
  <div class="composer">
    <div class="card">
      <label class="f" for="cTitle">Sarlavha <span class="muted small">(faqat panel uchun, kanalga chiqmaydi)</span></label>
      <input type="text" id="cTitle" maxlength="120" placeholder="Masalan: Bahor bayrami tadbiri" value="${esc(d.title)}">
      <label class="f" for="cBody">Matn</label>
      <div class="toolbar">
        <button type="button" data-wrap="b" title="Qalin"><b>B</b></button><button type="button" data-wrap="i" title="Kursiv"><i>I</i></button>
        <button type="button" data-wrap="u" title="Tagiga chizilgan"><u>U</u></button><button type="button" data-wrap="s" title="O'chirilgan"><s>S</s></button>
        <button type="button" data-wrap="tg-spoiler">▒ Spoiler</button><button type="button" data-wrap="blockquote">❝ Iqtibos</button>
        <button type="button" data-wrap="code">&lt;/&gt;</button><button type="button" id="cLink">🔗 Havola</button>
        <button type="button" id="cTag"># Teg</button>
      </div>
      <textarea id="cBody" rows="11" placeholder="Matnni shu yerga yozing…&#10;&#10;Masalan: 🏮 Bahor bayrami 春节 munosabati bilan…">${esc(d.body)}</textarea>
      <div class="counter" id="cCount"></div>
      <div class="emoji-bar">${EMOJIS.map((e) => `<button type="button" data-emoji="${e}">${e}</button>`).join('')}</div>

      <div class="section-title">📎 Media <span class="muted small" id="mInfo"></span></div>
      <div class="drop" id="drop" tabindex="0">⬆ Fayllarni shu yerga tashlang yoki <b>tanlash uchun bosing</b><br><span class="small">Rasm, video, audio, PDF/Word, GIF · 10 tadan ko'p rasm avtomatik bir nechta albomga bo'linadi · Ctrl+V bilan rasm qo'yish mumkin</span></div>
      <input type="file" id="fileIn" multiple hidden accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.rar,.txt">
      <div class="thumbs" id="thumbs"></div>

      <div class="section-title">🔘 Tugmalar <span class="muted small">(havola tugmalari, ixtiyoriy)</span></div>
      <div class="btn-rows" id="btnRows"></div>
      <button type="button" class="btn sm" id="addBtn">＋ Tugma qo'shish</button>
      <p class="muted small" style="margin:4px 0 0">Har qatorda 3 tagacha tugma — qator yonidagi «＋» yonma-yon tugma qo'shadi.</p>

      <div class="section-title">📊 So'rovnoma <span class="muted small">(ixtiyoriy — post ostidan alohida xabar bo'lib chiqadi)</span></div>
      <label class="check"><input type="checkbox" id="pOn"> So'rovnoma / viktorina qo'shish</label>
      <div id="pollBox"></div>

      <div class="section-title">⚙ Sozlamalar</div>
      <div class="opts">
        <label class="check"><input type="checkbox" data-o="footer"> Oxiriga kanal imzosi</label>
        <label class="check"><input type="checkbox" data-o="silent"> 🔕 Ovozsiz (bildirishnomasiz)</label>
        <label class="check"><input type="checkbox" data-o="pin"> 📌 Kanalda pin qilish</label>
        <label class="check"><input type="checkbox" data-o="protect"> 🛡 Nusxalash/forward taqiqi</label>
        <label class="check"><input type="checkbox" data-o="noPreview"> Havola ko'rinishini o'chirish</label>
        <label class="check"><input type="checkbox" data-o="textFirst"> Matn medialardan oldin alohida</label>
        <label class="check"><input type="checkbox" data-o="asFiles"> Rasm/videoni fayl sifatida (asl sifat)</label>
        <label class="check"><input type="checkbox" data-o="compress"> Katta rasmlarni siqish (tezroq)</label>
      </div>

      <div class="section-title">🗓 Vaqt <span class="muted small">(kanal vaqti, UTC${(S.cfg?.tzOffset ?? 300) >= 0 ? '+' : ''}${(S.cfg?.tzOffset ?? 300) / 60})</span></div>
      <div class="when">
        <input type="datetime-local" id="cWhen" value="${esc(d.when)}">
        <select id="cRepeat"><option value="none">Bir marta</option><option value="daily">🔁 Har kuni</option><option value="weekly">🔁 Har hafta</option></select>
      </div>
      <div class="chips" id="whenChips"></div>
      <div id="cErr"></div>
      <div class="actions-bar">
        <button class="btn primary big" id="sendNow">🚀 Hozir yuborish</button>
        <button class="btn gold big" id="schedule">🗓 ${editing ? "O'zgarishni saqlash" : 'Rejalashtirish'}</button>
        <button class="btn ghost" id="saveTpl">⭐ Shablon sifatida</button>
        <span class="grow"></span>
        <button class="btn ghost" id="clear">Tozalash</button>
      </div>
      <div class="progress" id="prog" hidden><i></i></div>
      <div class="hint" id="progTxt"></div>
    </div>
    <aside class="sticky">
      <div class="tg" id="preview"></div>
      <div class="card plan"><b>Yuborish rejasi</b><ol id="planList"></ol></div>
    </aside>
  </div>`;

  const ta = $('#cBody', main);
  $('#cRepeat', main).value = d.repeat;
  $$('[data-o]', main).forEach((c) => { c.checked = Boolean(d.opts[c.dataset.o]); });

  const refresh = () => {
    const { steps, len, limit, text } = renderPreview($('#preview', main));
    const c = $('#cCount', main);
    c.textContent = `${len} / ${limit} belgi${d.media.length && len > CAPTION_LIMIT ? ' · matn alohida xabarda ketadi' : ''}`;
    c.classList.toggle('over', len > TEXT_LIMIT);
    $('#planList', main).innerHTML = steps.length ? describe(steps, Boolean(text.trim())).map((x) => `<li>${esc(x.replace(/^\d+\)\s*/, ''))}</li>`).join('') : '<li>—</li>';
    const kinds = {};
    d.media.forEach((m) => { kinds[m.kind] = (kinds[m.kind] || 0) + 1; });
    const total = d.media.reduce((a, m) => a + m.size, 0);
    $('#mInfo', main).textContent = d.media.length ? `${Object.entries(kinds).map(([k, n]) => `${KIND_LABEL[k].split(' ')[0]} ${n}`).join(' · ')} · ${fmtSize(total)}` : '';
  };

  const drawThumbs = () => {
    const box = $('#thumbs', main);
    let vis = 0;
    box.innerHTML = d.media.map((m, i) => {
      let sep = '';
      const isVis = !d.opts.asFiles && (m.kind === 'photo' || m.kind === 'video');
      if (isVis) { if (vis && vis % 10 === 0) sep = `<div class="album-sep">— ${vis / 10 + 1}-albom —</div>`; vis++; }
      const inner = m.kind === 'photo' || (m.kind === 'animation' && m.mime.startsWith('image/')) ? `<img src="${m.url}" alt="">`
        : m.kind === 'video' || m.kind === 'animation' ? `<video src="${m.url}" muted preload="metadata"></video>`
        : `<div class="ficon">${m.kind === 'audio' ? '🎵' : '📄'}</div>`;
      const canSp = ['photo', 'video', 'animation'].includes(m.kind);
      return `${sep}<div class="thumb${m.spoiler ? ' spoiler' : ''}" draggable="true" data-i="${i}">${inner}
        <span class="num">${i + 1}</span>
        <div class="tb">${i ? `<button data-mv="-1" title="Oldinga">◀</button>` : ''}${i < d.media.length - 1 ? `<button data-mv="1" title="Orqaga">▶</button>` : ''}${canSp ? `<button data-sp class="${m.spoiler ? 'on' : ''}" title="Spoiler (xira)">🙈</button>` : ''}<button data-rm title="O'chirish">✕</button></div>
        <div class="meta">${esc(KIND_LABEL[m.kind].split(' ')[0])} ${esc(m.name)} · ${fmtSize(m.size)}</div></div>`;
    }).join('');
    $$('.thumb', box).forEach((t) => {
      const i = +t.dataset.i;
      t.querySelector('[data-rm]').onclick = () => { const [x] = d.media.splice(i, 1); if (x.url) URL.revokeObjectURL(x.url); drawThumbs(); refresh(); };
      const sp = t.querySelector('[data-sp]'); if (sp) sp.onclick = () => { d.media[i].spoiler = !d.media[i].spoiler; drawThumbs(); refresh(); };
      t.querySelectorAll('[data-mv]').forEach((b) => (b.onclick = () => { const j = i + Number(b.dataset.mv); [d.media[i], d.media[j]] = [d.media[j], d.media[i]]; drawThumbs(); refresh(); }));
      t.addEventListener('dragstart', (e) => { t.classList.add('dragging'); e.dataTransfer.setData('text/x-idx', String(i)); });
      t.addEventListener('dragend', () => t.classList.remove('dragging'));
      t.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('text/x-idx')) e.preventDefault(); });
      t.addEventListener('drop', (e) => {
        const from = Number(e.dataTransfer.getData('text/x-idx'));
        if (Number.isNaN(from) || e.dataTransfer.files.length) return;
        e.preventDefault(); e.stopPropagation();
        const [x] = d.media.splice(from, 1); d.media.splice(i, 0, x); drawThumbs(); refresh();
      });
    });
  };

  const drawButtons = () => {
    const box = $('#btnRows', main);
    box.innerHTML = d.buttons.map((r, i) => `<div class="brow-grp" data-i="${i}" style="display:flex;flex-direction:column;gap:4px;margin-bottom:8px;padding-left:${r.length > 1 ? 8 : 0}px;border-left:${r.length > 1 ? '3px solid var(--gold,#c9a227)' : '0'}">${r.map((b, j) => `<div class="brow" data-j="${j}"><input type="text" data-k="text" placeholder="Tugma nomi" maxlength="64" value="${esc(b.text)}"><input type="url" data-k="url" placeholder="https://…" value="${esc(b.url)}">${j === 0 && r.length < 3 ? '<button class="btn sm" data-add title="Shu qatorga yonma-yon tugma">＋</button>' : ''}<button class="btn sm danger" data-rm>✕</button></div>`).join('')}</div>`).join('');
    $$('.brow-grp', box).forEach((grp) => {
      const i = +grp.dataset.i;
      $$('.brow', grp).forEach((row) => {
        const j = +row.dataset.j;
        $$('input', row).forEach((inp) => (inp.oninput = () => { d.buttons[i][j][inp.dataset.k] = inp.value; refresh(); }));
        $('[data-rm]', row).onclick = () => { d.buttons[i].splice(j, 1); if (!d.buttons[i].length) d.buttons.splice(i, 1); drawButtons(); refresh(); };
        const ad = $('[data-add]', row); if (ad) ad.onclick = () => { if (d.buttons.flat().length >= 12) return toast("Ko'pi bilan 12 ta tugma", 'warn'); d.buttons[i].push({ text: '', url: '' }); drawButtons(); refresh(); };
      });
    });
  };

  const drawPoll = () => {
    if (!d.poll) d.poll = emptyPoll();
    const P = d.poll, box = $('#pollBox', main);
    $('#pOn', main).checked = P.on;
    if (!P.on) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <input type="text" id="pQ" maxlength="300" placeholder="Savol (masalan: Qaysi kuni dars qulay?)" value="${esc(P.q)}" style="width:100%;margin:6px 0">
      <div id="pOpts">${P.options.map((o, i) => `<div class="brow" data-i="${i}">${P.type === 'quiz' ? `<label title="To'g'ri javob" style="display:flex;align-items:center"><input type="radio" name="pCor" data-cor ${+P.correct === i ? 'checked' : ''}></label>` : ''}<input type="text" data-o maxlength="100" placeholder="${i + 1}-javob" value="${esc(o)}">${P.options.length > 2 ? '<button class="btn sm danger" data-rm>✕</button>' : ''}</div>`).join('')}</div>
      ${P.options.length < 10 ? '<button type="button" class="btn sm" id="pAdd">＋ Javob qo\'shish</button>' : ''}
      <div class="opts" style="margin-top:8px">
        <label class="check"><input type="radio" name="pT" value="regular" ${P.type !== 'quiz' ? 'checked' : ''}> 📊 Oddiy so'rovnoma</label>
        <label class="check"><input type="radio" name="pT" value="quiz" ${P.type === 'quiz' ? 'checked' : ''}> 🧠 Viktorina (bitta to'g'ri javob)</label>
        <label class="check"><input type="checkbox" id="pAnon" ${P.anon !== false ? 'checked' : ''}> 🕶 Anonim (kim nima tanlagani ko'rinmaydi)</label>
        ${P.type !== 'quiz' ? `<label class="check"><input type="checkbox" id="pMulti" ${P.multi ? 'checked' : ''}> ☑️ Bir nechta javob tanlash mumkin</label>` : ''}
      </div>
      ${P.type === 'quiz' ? `<input type="text" id="pExpl" maxlength="200" placeholder="Izoh (ixtiyoriy — noto'g'ri javob berganga ko'rsatiladi)" value="${esc(P.expl)}" style="width:100%;margin-top:6px">` : ''}
      <p class="muted small" style="margin:6px 0 0">ℹ️ Kanalda so'rovnomalar Telegram qoidasiga ko'ra doim anonim bo'ladi; «anonim emas» faqat guruhlarda ishlaydi.</p>`;
    $('#pQ', box).oninput = (e) => { P.q = e.target.value; refresh(); };
    $$('#pOpts .brow', box).forEach((row) => {
      const i = +row.dataset.i;
      $('[data-o]', row).oninput = (e) => { P.options[i] = e.target.value; refresh(); };
      const rm = $('[data-rm]', row); if (rm) rm.onclick = () => { P.options.splice(i, 1); if (+P.correct >= P.options.length) P.correct = 0; drawPoll(); refresh(); };
      const c = $('[data-cor]', row); if (c) c.onchange = () => { P.correct = i; refresh(); };
    });
    const pa = $('#pAdd', box); if (pa) pa.onclick = () => { P.options.push(''); drawPoll(); refresh(); $$('#pOpts input[data-o]', box).at(-1)?.focus(); };
    $$('[name=pT]', box).forEach((r) => (r.onchange = () => { P.type = r.value; drawPoll(); refresh(); }));
    $('#pAnon', box).onchange = (e) => { P.anon = e.target.checked; refresh(); };
    const pm = $('#pMulti', box); if (pm) pm.onchange = (e) => { P.multi = e.target.checked; refresh(); };
    const pe = $('#pExpl', box); if (pe) pe.oninput = (e) => { P.expl = e.target.value; };
  };

  const drawChips = () => {
    const today = todayKey();
    const slots = S.settings?.slots?.length ? S.settings.slots : ['09:00', '18:00'];
    const opts = [];
    const in1h = new Date(Date.now() + 3600000); in1h.setMinutes(Math.ceil(in1h.getMinutes() / 5) * 5, 0, 0);
    opts.push(['+1 soat', isoToInput(in1h.toISOString())]);
    slots.forEach((s) => { const iso = at(today, s); if (Date.parse(iso) > Date.now() + 120000) opts.push([`Bugun ${s}`, isoToInput(iso)]); });
    slots.forEach((s) => opts.push([`Ertaga ${s}`, isoToInput(at(addDays(today, 1), s))]));
    $('#whenChips', main).innerHTML = opts.slice(0, 9).map(([l, v]) => `<button type="button" class="chip${d.when === v ? ' active' : ''}" data-v="${v}">${l}</button>`).join('');
    $$('#whenChips .chip', main).forEach((c) => (c.onclick = () => { d.when = c.dataset.v; $('#cWhen', main).value = d.when; drawChips(); }));
  };

  // events
  $('#cTitle', main).oninput = (e) => { d.title = e.target.value; };
  ta.oninput = () => { d.body = ta.value; refresh(); };
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#sendNow', main).click(); } });
  const insert = (txt, sel = false) => { const s = ta.selectionStart; const e2 = ta.selectionEnd; ta.setRangeText(txt, s, e2, sel ? 'select' : 'end'); ta.focus(); d.body = ta.value; refresh(); };
  $$('[data-wrap]', main).forEach((b) => (b.onclick = () => { const t = b.dataset.wrap; const s = ta.selectionStart; const e2 = ta.selectionEnd; insert(`<${t}>${ta.value.slice(s, e2)}</${t}>`, true); }));
  $$('[data-emoji]', main).forEach((b) => (b.onclick = () => insert(b.dataset.emoji)));
  $('#cLink', main).onclick = () => {
    const s = ta.selectionStart; const e2 = ta.selectionEnd; const sel = ta.value.slice(s, e2);
    const m = modal(`<h2>🔗 Havola</h2><label class="f">Matn</label><input type="text" id="lT" value="${esc(sel)}"><label class="f">Manzil</label><input type="url" id="lU" placeholder="https://…"><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Qo'shish</button></div>`);
    $('#lU', m.el).focus();
    $('[data-a=no]', m.el).onclick = m.close;
    $('[data-a=ok]', m.el).onclick = () => {
      const u = $('#lU', m.el).value.trim(); const t = $('#lT', m.el).value.trim() || u;
      if (!/^(https?:\/\/|tg:\/\/)/i.test(u)) { toast("Manzil https:// bilan boshlansin", 'warn'); return; }
      m.close(); ta.setSelectionRange(s, e2); insert(`<a href="${escTg(u)}">${escTg(t)}</a>`);
    };
  };
  $('#cTag', main).onclick = () => insert('\n\n#KonfutsiyInstituti #SamDChTI #xitoy_tili');
  $$('[data-o]', main).forEach((c) => (c.onchange = () => { d.opts[c.dataset.o] = c.checked; drawThumbs(); refresh(); }));
  $('#cWhen', main).oninput = (e) => { d.when = e.target.value; drawChips(); };
  $('#cRepeat', main).onchange = (e) => { d.repeat = e.target.value; };
  $('#addBtn', main).onclick = () => { if (d.buttons.length >= 8 || d.buttons.flat().length >= 12) return toast("Ko'pi bilan 8 qator / 12 ta tugma", 'warn'); d.buttons.push([{ text: '', url: '' }]); drawButtons(); refresh(); $$('#btnRows input', main).at(-2)?.focus(); };
  $('#pOn', main).onchange = (e) => { if (!d.poll) d.poll = emptyPoll(); d.poll.on = e.target.checked; drawPoll(); refresh(); };

  const drop = $('#drop', main); const fileIn = $('#fileIn', main);
  const rer = () => { drawThumbs(); refresh(); };
  drop.onclick = () => fileIn.click();
  drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileIn.click(); } };
  fileIn.onchange = () => { addFiles(fileIn.files, rer); fileIn.value = ''; };
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); addFiles(e.dataTransfer.files, rer); });
  main.addEventListener('paste', (e) => { const fs = [...(e.clipboardData?.files || [])]; if (fs.length) { e.preventDefault(); addFiles(fs, rer); } });

  $('#clear', main).onclick = async () => { if (d.body || d.media.length) { if (!(await confirmBox('Tozalash', 'Matn va fayllar o\'chiriladi.', 'Tozalash', true))) return; } resetDraft(); renderCompose(main); };
  const ce = $('#cancelEdit', main); if (ce) ce.onclick = () => { resetDraft(); location.hash = '#queue'; };
  $('#useTpl', main).onclick = () => { location.hash = '#templates'; };
  $('#saveTpl', main).onclick = () => saveAsTemplate(d);
  $('#sendNow', main).onclick = () => doSendNow(main);
  $('#schedule', main).onclick = () => doSchedule(main);

  drawThumbs(); drawButtons(); drawPoll(); drawChips(); refresh();
  if (!d.body) ta.focus();
}

export function resetDraft() {
  (S.draft?.media || []).forEach((m) => m.url && URL.revokeObjectURL(m.url));
  S.draft = newDraft();
}

function progress(main, frac, txt) {
  const p = $('#prog', main); const t = $('#progTxt', main);
  if (!p) return;
  p.hidden = frac == null; if (frac != null) p.firstElementChild.style.width = `${Math.round(frac * 100)}%`;
  t.textContent = txt || '';
}

function lockButtons(main, on) { $$('.actions-bar .btn', main).forEach((b) => { b.disabled = on; }); }

function showErrs(main, errs) {
  $('#cErr', main).innerHTML = errs.length ? `<div class="msg err">${errs.map((e) => `• ${esc(e)}`).join('<br>')}</div>` : '';
  if (errs.length) $('#cErr', main).scrollIntoView({ behavior: 'smooth', block: 'center' });
  return !errs.length;
}

/* ---------- darhol yuborish ---------- */
async function doSendNow(main) {
  const d = draft();
  const text = finalText(d);
  if (!showErrs(main, validate(d, text))) return;
  const steps = buildPlan(text, d.media, d.buttons, d.opts);
  const ok = await confirmBox('🚀 Hozir yuborilsinmi?', `<p><b>${esc(channel())}</b> kanaliga darhol yuboriladi:</p><ol class="small">${[...describe(steps, Boolean(text.trim())), pollLine(d)].filter(Boolean).map((x) => `<li>${esc(x.replace(/^\d+\)\s*/, ''))}</li>`).join('')}</ol>`, '🚀 Yuborish');
  if (!ok) return;
  lockButtons(main, true);
  try {
    const res = await sendPost(S.sec.botToken, channel(), { text, buttons: d.buttons, opts: d.opts, poll: d.poll }, d.media,
      (i, n) => progress(main, (i - 0.5) / n, `Yuborilmoqda: ${i}/${n} xabar…`));
    progress(main, 1, 'Yuborildi ✅');
    const link = postLink(channelUser(), res.ids[0]);
    toast(`✅ Kanalga yuborildi${link ? ` · <a href="${esc(link)}" target="_blank" rel="noopener">ochish</a>` : ''}`, '', 8000);
    const entry = histEntry(d, text, { ok: true, ids: res.ids, link, via: 'panel' });
    const files = [await encFile(historyFile(entry), entry)];
    const remove = [];
    if (d.editId && d.repeat === 'none') { remove.push(`${P.queueDir}/${d.editId}.enc`, ...d.origMedia); }
    G.commit(`panel: yuborildi ${entry.id}`, files, remove).then(() => {
      if (S.history) S.history.unshift(entry);
      if (remove.length && S.queue) S.queue = S.queue.filter((q) => q.id !== d.editId);
    }).catch((e) => toast(`⚠️ Post yuborildi, lekin tarixga yozilmadi: ${esc(e.message)}`, 'warn', 9000));
    resetDraft();
    setTimeout(() => renderCompose(main), 600);
  } catch (e) {
    progress(main, null, '');
    showErrs(main, [`Yuborilmadi: ${e.message}`]);
    lockButtons(main, false);
  }
}

function histEntry(d, text, r) {
  return {
    id: d.editId || uid(), title: d.title || plain(d.body, 60), preview: plain(text, 220),
    media: d.media.length, kinds: [...new Set(d.media.map((m) => m.kind))], scheduled_at: d.editId ? inputToIso(d.when) : null,
    sent_at: nowIso(), ...r,
  };
}

/* ---------- rejalashtirish ---------- */
async function doSchedule(main) {
  const d = draft();
  const text = finalText(d);
  const errs = validate(d, text);
  if (!d.when) errs.push('Yuborish vaqtini tanlang');
  if (!showErrs(main, errs)) return;
  const iso = inputToIso(d.when);
  if (Date.parse(iso) < Date.now() - 60000) {
    if (await confirmBox('Vaqt o\'tib ketgan', `Tanlangan vaqt (${fmtDT(iso)}) o'tib ketgan. Hozir yuborilsinmi?`, '🚀 Hozir yuborish')) return doSendNow(main);
    return;
  }
  const id = d.editId || uid();
  const qPath = `${P.queueDir}/${id}.enc`;
  lockButtons(main, true);
  try {
    if (d.editId) {
      const still = await G.readBytes(qPath);
      if (!still) {
        lockButtons(main, false);
        if (await confirmBox('Post allaqachon yuborilgan', 'Bu post navbatda yo\'q (ehtimol, avtomatik yuborilgan). Yangi post sifatida rejalashtirilsinmi?', 'Ha, yangi post')) { d.editId = null; d.origMedia = []; d.media.forEach((m) => { delete m.path; }); return doSchedule(main); }
        return;
      }
    }
    const files = []; const keep = new Set();
    const media = [];
    let i = 0;
    for (const m of d.media) {
      i++;
      progress(main, (i - 1) / (d.media.length + 1), `Shifrlanmoqda ${i}/${d.media.length}: ${m.name}`);
      let path = m.path;
      if (path && path.startsWith(`${P.mediaDir}/${id}/`)) keep.add(path);
      else {
        path = `${P.mediaDir}/${id}/${m.id}.enc`;
        files.push({ path, bytes: await V.seal(new Uint8Array(await m.blob.arrayBuffer())) });
      }
      media.push({ id: m.id, name: m.name, mime: m.mime, kind: m.kind, size: m.size, spoiler: m.spoiler, path });
    }
    const now = nowIso();
    const post = {
      v: 1, id, title: d.title || plain(d.body, 60) || (pollOn(d) ? '📊 ' + plain(d.poll.q, 50) : ''), body: d.body, text, media, buttons: d.buttons, poll: pollOn(d) ? d.poll : null,
      opts: d.opts, at: iso, repeat: d.repeat, template: d.template || '',
      created: d.created || now, updated: now,
    };
    files.push(await encFile(qPath, post));
    const remove = d.origMedia.filter((p) => !keep.has(p));
    const total = files.length;
    await G.commit(`panel: ${d.editId ? 'tahrirlandi' : 'rejalashtirildi'} ${id}`, files, remove, (t) => {
      const m = /(\d+)\/(\d+)/.exec(t);
      progress(main, m ? 0.2 + 0.75 * (+m[1] / +m[2]) : 0.97, `GitHub'ga ${t.toLowerCase()} (${total} fayl, shifrlangan)`);
    });
    progress(main, 1, 'Saqlandi ✅');
    if (S.queue) { S.queue = S.queue.filter((q) => q.id !== id); S.queue.push({ ...post, _path: qPath }); S.queue.sort((a, b) => a.at.localeCompare(b.at)); }
    toast(`🗓 Rejalashtirildi: ${fmtDT(iso)} (${rel(iso)})`, '', 7000);
    resetDraft();
    location.hash = '#queue';
  } catch (e) {
    progress(main, null, '');
    showErrs(main, [`Saqlanmadi: ${e.message}`]);
    lockButtons(main, false);
  }
}

/* ---------- shablon sifatida saqlash ---------- */
function saveAsTemplate(d) {
  if (!d.body.trim()) { toast('Avval matn yozing', 'warn'); return; }
  const m = modal(`<h2>⭐ Shablon sifatida saqlash</h2>
    <label class="f">Nomi</label><input type="text" id="tN" maxlength="60" value="${esc(d.title)}">
    <label class="f">Belgi (emoji)</label><input type="text" id="tI" maxlength="4" value="⭐">
    <p class="hint">Matndagi o'zgaruvchan joylarni <b>{{Maydon nomi}}</b> ko'rinishida yozsangiz, shablonni ishlatganda ular so'raladi. Media saqlanmaydi.</p>
    <div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Saqlash</button></div>`);
  $('#tN', m.el).focus();
  $('[data-a=no]', m.el).onclick = m.close;
  $('[data-a=ok]', m.el).onclick = async () => {
    const name = $('#tN', m.el).value.trim();
    if (!name) return toast('Nom kiriting', 'warn');
    const t = { id: uid(), icon: $('#tI', m.el).value.trim() || '⭐', name, text: d.body, buttons: d.buttons, poll: pollOn(d) ? JSON.parse(JSON.stringify(d.poll)) : null, opts: { ...d.opts }, hint: '' };
    const list = [...S.templates, t];
    try { await G.commit(`panel: shablon ${t.id}`, [await encFile(P.templates, list)]); S.templates = list; m.close(); toast('⭐ Shablon saqlandi'); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); }
  };
}

/* ---------- navbatdagi postni editorga yuklash ---------- */
export async function loadPost(post, mode) {
  const m = modal(`<h2>⏳ Yuklanmoqda…</h2><p class="muted" id="lp">Fayllar deshifrlanmoqda</p><div class="progress"><i id="lpb"></i></div>`);
  try {
    const media = [];
    let i = 0;
    for (const x of post.media || []) {
      i++; $('#lp', m.el).textContent = `${i}/${post.media.length}: ${x.name}`; $('#lpb', m.el).style.width = `${(i / post.media.length) * 100}%`;
      const blob = await loadMediaBlob(x);
      media.push({ ...mediaFromBlob(blob, x.name, { id: mode === 'edit' ? x.id : uid(8), spoiler: Boolean(x.spoiler) }), ...(mode === 'edit' ? { path: x.path } : {}) });
    }
    resetDraft();
    const d = S.draft;
    Object.assign(d, {
      editId: mode === 'edit' ? post.id : null, origMedia: mode === 'edit' ? (post.media || []).map((x) => x.path) : [],
      title: mode === 'edit' ? post.title || '' : `${post.title || ''} (nusxa)`.trim(), body: post.body ?? post.text ?? '', media,
      buttons: JSON.parse(JSON.stringify(post.buttons || [])), poll: post.poll ? { ...emptyPoll(), ...JSON.parse(JSON.stringify(post.poll)) } : emptyPoll(), opts: { ...d.opts, ...(post.opts || {}) },
      when: mode === 'edit' ? isoToInput(post.at) : '', repeat: mode === 'edit' ? post.repeat || 'none' : 'none', template: post.template || '', created: mode === 'edit' ? post.created : undefined,
    });
    m.close();
    location.hash = '#compose';
    return true;
  } catch (e) { m.close(); toast(`❌ ${esc(e.message)}`, 'bad'); return false; }
}

/* ---------- navbatdagi postni darhol yuborish ---------- */
export async function sendQueued(post, onDone) {
  const m = modal(`<h2>🚀 Yuborilmoqda…</h2><p class="muted" id="lp">Fayllar tayyorlanmoqda</p><div class="progress"><i id="lpb"></i></div>`);
  const set = (t, f) => { const a = $('#lp', m.el); if (a) a.textContent = t; const b = $('#lpb', m.el); if (b) b.style.width = `${f * 100}%`; };
  try {
    const media = [];
    let i = 0;
    for (const x of post.media || []) { i++; set(`Deshifrlash ${i}/${post.media.length}`, 0.4 * i / post.media.length); media.push({ ...x, blob: await loadMediaBlob(x) }); }
    const res = await sendPost(S.sec.botToken, channel(), post, media, (k, n) => set(`Yuborilmoqda ${k}/${n}`, 0.4 + 0.5 * k / n));
    set('Saqlanmoqda…', 0.95);
    const link = postLink(channelUser(), res.ids[0]);
    const entry = { id: post.id, title: post.title, preview: plain(post.text, 220), media: (post.media || []).length, kinds: [...new Set((post.media || []).map((x) => x.kind))], scheduled_at: post.at, sent_at: nowIso(), ok: true, ids: res.ids, link, via: 'panel' };
    const files = [await encFile(historyFile(entry), entry)];
    const remove = [];
    if (post.repeat && post.repeat !== 'none') {
      const step = post.repeat === 'weekly' ? 7 * 86400000 : 86400000;
      let t = Date.parse(post.at); while (t <= Date.now()) t += step;
      files.push(await encFile(post._path || `${P.queueDir}/${post.id}.enc`, { ...post, _path: undefined, at: new Date(t).toISOString(), updated: nowIso() }));
    } else remove.push(post._path || `${P.queueDir}/${post.id}.enc`, ...(post.media || []).map((x) => x.path));
    try { await G.commit(`panel: yuborildi ${post.id}`, files, remove); } catch (e) { toast(`⚠️ Yuborildi, lekin navbat yangilanmadi: ${esc(e.message)}`, 'warn', 9000); }
    m.close();
    toast(`✅ Yuborildi${link ? ` · <a href="${esc(link)}" target="_blank" rel="noopener">ochish</a>` : ''}`, '', 8000);
    S.queue = null; S.history = null;
    onDone?.();
  } catch (e) { m.close(); toast(`❌ Yuborilmadi: ${esc(e.message)}`, 'bad', 9000); }
}
