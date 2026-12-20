// Kanal menejeri — asosiy ilova: kirish, sozlash ustasi, sahifalar.
import { S, DEFAULT_SETTINGS, channel, channelUser } from './state.js';
import * as V from './vault.js';
import * as G from './github.js';
import { P, uid, guessRepo, loadConfig, loadSecretsPublic, readEnc, encFile, loadQueue, loadHistory } from './store.js';
import { checkBot, TOKEN_RE } from './telegram.js';
import { BUILTIN } from './templates.js';
import { esc, fields, fill, autoValue, plain, previewHtml } from './format.js';
import { renderCompose, resetDraft, loadPost, sendQueued, newDraft } from './compose.js';
import { $, $$, toast, modal, confirmBox, copy, setOffset, fmtDT, fmtTime, fmtDay, dayKey, todayKey, addDays, rel, nowIso } from './ui.js';

const main = $('#main');
const SESSION_KEY = 'ccm.dk';
const FAIL_KEY = 'ccm.fails';

/* ---------- mavzu ---------- */
const theme = () => { try { return localStorage.getItem('ccm.theme') || 'light'; } catch { return 'light'; } };
function applyTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('ccm.theme', t); } catch { /* */ } }
applyTheme(theme());
$('#themeBtn2').onclick = () => applyTheme(theme() === 'dark' ? 'light' : 'dark');
$('#menuBtn').onclick = () => $('#app').classList.toggle('menu-open');
$('#scrim').onclick = () => $('#app').classList.remove('menu-open');

/* ---------- qulf ---------- */
function lockNow(reason) {
  V.lock();
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* */ }
  S.sec = null; S.queue = null; S.history = null; S.draft = null;
  if (reason) try { sessionStorage.setItem('ccm.lockmsg', reason); } catch { /* */ }
  location.reload();
}
$('#lockBtn2').onclick = () => lockNow();

let idleT = null;
function armIdle() {
  const min = Number(S.settings?.autolock) || 30;
  const reset = () => { clearTimeout(idleT); idleT = setTimeout(() => lockNow(`${min} daqiqa harakatsizlik — panel qulflandi`), min * 60000); };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((e) => document.addEventListener(e, reset, { passive: true }));
  reset();
}

function failState() { try { return JSON.parse(localStorage.getItem(FAIL_KEY) || '{"n":0,"until":0}'); } catch { return { n: 0, until: 0 }; } }
function setFail(s) { try { localStorage.setItem(FAIL_KEY, JSON.stringify(s)); } catch { /* */ } }

/* ---------- parolni CCM_DATA_KEY bilan tiklash ----------
   CCM_DATA_KEY — ma'lumotlarning o'z kaliti (GitHub Actions secret'ida turgan qiymat). U to'g'ri bo'lsa,
   secrets.enc ochiladi, yangi parol bilan kalit qayta o'raladi va config.json repo'ga yoziladi. */
function recoverByKey(done) {
  const m = modal(`<h2>🔑 Parolni tiklash</h2>
    <p class="small muted">Panel birinchi marta sozlanganda ko'rsatilgan <b>CCM_DATA_KEY</b> qiymatini kiriting (GitHub secret'ga qo'yilgan o'sha uzun kalit). GitHub secret'ning qiymatini GitHub'dan qayta ko'rib bo'lmaydi — uni o'zingiz saqlagan bo'lsangizgina tiklash mumkin.</p>
    <label class="f">CCM_DATA_KEY</label><input type="password" id="rk" autocomplete="off" spellcheck="false">
    <label class="f">Yangi parol (≥ 12 belgi)</label><input type="password" id="r1" autocomplete="new-password">
    <label class="f">Takrorlang</label><input type="password" id="r2" autocomplete="new-password">
    <div id="rm"></div><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Tiklash</button></div>`);
  $('#rk', m.el).focus(); $('[data-a=no]', m.el).onclick = m.close;
  const err = (t) => { $('#rm', m.el).innerHTML = `<div class="msg err">${esc(t)}</div>`; };
  $('[data-a=ok]', m.el).onclick = async (e) => {
    const key = $('#rk', m.el).value.trim(), a = $('#r1', m.el).value;
    if (a.length < 12) return err('Yangi parol kamida 12 belgi bo\'lsin');
    if (a !== $('#r2', m.el).value) return err('Yangi parollar mos emas');
    let raw; try { raw = V.b64.to(key); } catch { raw = null; }
    if (!raw || raw.length !== 32) return err("Bu CCM_DATA_KEY emas (32 baytli base64 kalit bo'lishi kerak)");
    const b = e.currentTarget; b.disabled = true;
    try {
      await V.restoreSession(key);
      let sec; try { sec = await loadSecretsPublic(); } catch { sec = null; }
      if (!sec || !sec.ghToken) { V.lock(); b.disabled = false; return err("Kalit to'g'ri kelmadi — ma'lumotlar ochilmadi"); }
      S.sec = sec;
      G.setRepo({ owner: sec.owner, repo: sec.repo, branch: sec.branch || 'main', token: sec.ghToken });
      const vault = await V.rewrap(a); const cfg = { ...S.cfg, vault };
      await G.commit('panel: parol CCM_DATA_KEY orqali tiklandi', [{ path: P.config, bytes: new TextEncoder().encode(JSON.stringify(cfg, null, 2) + '\n') }]);
      S.cfg = cfg; setFail({ n: 0, until: 0 }); m.close();
      toast('✅ Yangi parol o\'rnatildi. Boshqa qurilmalarda 1–2 daqiqadan keyin yangi parol bilan kiriladi.', '', 9000);
      done();
    } catch (x) { V.lock(); b.disabled = false; err(x.message || String(x)); }
  };
}

function lockScreen() {
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'lock-screen';
    let msg0 = ''; try { msg0 = sessionStorage.getItem('ccm.lockmsg') || ''; sessionStorage.removeItem('ccm.lockmsg'); } catch { /* */ }
    box.innerHTML = `<div class="lock-card">
      <span class="seal">孔</span><h2>Kanal menejeri</h2>
      <p class="muted">${esc(channel())}<br><span class="small">撒马尔罕孔子学院</span></p>
      <form autocomplete="on">
        <input type="text" name="username" value="kanal-menejeri" autocomplete="username" hidden>
        <input type="password" name="pw" placeholder="Parol" autocomplete="current-password" required>
        <label class="check" style="margin-top:8px"><input type="checkbox" name="rem"> Brauzer yopilguncha eslab qolish</label>
        <div class="msg ${msg0 ? 'info' : ''}" id="lmsg" ${msg0 ? '' : 'hidden'}>${esc(msg0)}</div>
        <button class="btn primary big" style="width:100%;margin-top:12px" type="submit">🔓 Kirish</button>
        <p class="small" style="margin:12px 0 0;text-align:center"><a href="#" id="forgot">Parolni unutdingizmi? CCM_DATA_KEY bilan tiklash</a></p>
      </form>
      <p class="small muted" style="margin-top:14px">🔒 Barcha postlar va fayllar AES-256 bilan shifrlangan</p></div>`;
    document.body.appendChild(box);
    const form = $('form', box); const msg = $('#lmsg', box);
    form.pw.value = ''; form.pw.focus();   // brauzer boshqa saqlangan parolni avtomatik qo'yib qo'ymasin
    $('#forgot', box).onclick = (e) => { e.preventDefault(); recoverByKey(() => { box.remove(); resolve(); }); };
    const say = (t, k = 'err') => { msg.hidden = false; msg.className = `msg ${k}`; msg.textContent = t; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fs = failState();
      if (Date.now() < fs.until) { say(`⏳ Juda ko'p urinish. ${Math.ceil((fs.until - Date.now()) / 1000)} soniya kuting.`); return; }
      const btn = $('button', form); btn.disabled = true; say('Tekshirilmoqda…', 'info');
      try {
        await V.unlock(S.cfg.vault, form.pw.value);
        setFail({ n: 0, until: 0 });
        if (form.rem.checked) try { sessionStorage.setItem(SESSION_KEY, V.sessionKey()); } catch { /* */ }
        box.remove();
        resolve();
      } catch (err) {
        // Faqat haqiqatan noto'g'ri parol urinish sifatida sanaladi; boshqa xatolar (brauzer, tarmoq) o'zi ko'rsatiladi
        if (err && err.message !== "Parol noto'g'ri") { say('⚠️ ' + (err.message || err) + ' — sahifani yangilab qayta urinib ko\'ring.'); btn.disabled = false; return; }
        const n = fs.n + 1;
        setFail({ n, until: Date.now() + Math.min(2 ** n, 300) * 1000 });
        form.pw.value = '';
        say(`❌ Parol noto'g'ri. Keyingi urinish ${Math.min(2 ** n, 300)} soniyadan keyin.`);
        btn.disabled = false;
      }
    };
  });
}

/* ---------- sozlash ustasi (birinchi marta) ---------- */
function wizard() {
  return new Promise((resolve) => {
    const g = guessRepo();
    const W = { step: 1, pw: '', owner: g.owner, repo: g.repo, branch: 'main', gh: '', bot: '', chan: '@samarkand_confucius_institute', ghOk: false, botOk: false };
    const box = document.createElement('div');
    box.className = 'lock-screen';
    document.body.appendChild(box);
    const draw = () => {
      const steps = `<div class="steps">${[1, 2, 3, 4].map((i) => `<span class="${i <= W.step ? 'on' : ''}"></span>`).join('')}</div>`;
      let body = '';
      if (W.step === 1) body = `<h2>1. Panel paroli</h2><p class="muted small">Parol bilan barcha ma'lumotlar shifrlanadi. Uni hech qayerga yozib qo'ymang va unutmang — tiklab bo'lmaydi.</p>
        <label class="f">Parol (kamida 12 belgi)</label><input type="password" id="w1" autocomplete="new-password" value="${esc(W.pw)}">
        <label class="f">Parolni takrorlang</label><input type="password" id="w2" autocomplete="new-password" value="${esc(W.pw)}">
        <div class="hint" id="wStr"></div>`;
      if (W.step === 2) body = `<h2>2. GitHub repo</h2><p class="muted small">Postlar shu repo'da shifrlangan holda saqlanadi. <b>Fine-grained token</b>: faqat shu repo, <i>Contents: Read and write</i> va <i>Actions: Read and write</i> huquqlari bilan.</p>
        <div class="grid-2" style="margin-top:0"><div><label class="f">Egasi (owner)</label><input type="text" id="wo" value="${esc(W.owner)}"></div><div><label class="f">Repo nomi</label><input type="text" id="wr" value="${esc(W.repo)}"></div></div>
        <label class="f">Branch</label><input type="text" id="wb" value="${esc(W.branch)}">
        <label class="f">GitHub token</label><input type="password" id="wt" placeholder="github_pat_…" value="${esc(W.gh)}">
        <div id="wmsg"></div>`;
      if (W.step === 3) body = `<h2>3. Telegram bot</h2><p class="muted small">@BotFather'da bot yarating va uni kanalga <b>administrator</b> qiling («Post messages» va «Pin messages» huquqlari).</p>
        <label class="f">Bot token</label><input type="password" id="wk" placeholder="123456789:AA…" value="${esc(W.bot)}">
        <label class="f">Kanal</label><input type="text" id="wc" value="${esc(W.chan)}">
        <div id="wmsg"></div>`;
      if (W.step === 4) body = `<h2>4. Yakunlash</h2><p>Hammasi tayyor. «Yaratish» bosilganda:</p><ul class="small"><li>tasodifiy 256-bit kalit yaratiladi va parolingiz bilan o'raladi;</li><li>bot token va GitHub token shifrlanib repo'ga yoziladi;</li><li>sizga GitHub Actions uchun <b>CCM_DATA_KEY</b> ko'rsatiladi.</li></ul><div id="wmsg"></div>`;
      if (W.step === 5) body = `<h2>✅ Tayyor!</h2><p>Oxirgi qadam — rejalashtirilgan postlar avtomatik ketishi uchun GitHub'ga bitta secret qo'shing:</p>
        <ol class="small"><li><a href="https://github.com/${esc(W.owner)}/${esc(W.repo)}/settings/secrets/actions/new" target="_blank" rel="noopener">Settings → Secrets and variables → Actions → New repository secret</a></li>
        <li>Name: <b class="mono">CCM_DATA_KEY</b></li><li>Secret: quyidagi kalit</li></ol>
        <div class="keybox" id="dk">${esc(V.dataKeyB64())}</div>
        <div class="row" style="margin-top:8px"><button class="btn sm" id="cpk">📋 Nusxa olish</button></div>
        <div class="msg warn">⚠️ Bu kalitni faqat GitHub secret'ga qo'ying, boshqa joyda saqlamang. Keyinroq «Sozlamalar»dan parol bilan qayta ko'rish mumkin.</div>`;
      box.innerHTML = `<div class="lock-card wizard"><div class="row"><span class="seal">孔</span><div><h2 style="margin:0">Kanal menejerini sozlash</h2><span class="muted small">Samarqand Konfutsiy instituti · 撒马尔罕孔子学院</span></div></div>${steps}${body}
        <div class="foot row" style="justify-content:flex-end;margin-top:16px">${W.step > 1 && W.step < 5 ? '<button class="btn" id="wBack">← Orqaga</button>' : ''}<button class="btn primary" id="wNext">${W.step === 4 ? '🔐 Yaratish' : W.step === 5 ? 'Panelga o\'tish →' : 'Keyingisi →'}</button></div></div>`;
      const say = (t, k = 'err') => { const e = $('#wmsg', box); if (e) e.innerHTML = `<div class="msg ${k}">${t}</div>`; };
      const b = $('#wBack', box); if (b) b.onclick = () => { W.step--; draw(); };
      if (W.step === 1) {
        const s = () => { const p = $('#w1', box).value; const sc = (p.length >= 12) + (p.length >= 16) + /[A-Z]/.test(p) + /[a-z]/.test(p) + /\d/.test(p) + /[^A-Za-z0-9]/.test(p); $('#wStr', box).textContent = p ? `Kuchi: ${['juda zaif', 'juda zaif', 'zaif', "o'rtacha", 'yaxshi', 'kuchli', 'juda kuchli'][sc]}` : ''; };
        $('#w1', box).oninput = s; s(); $('#w1', box).focus();
      }
      if (W.step === 5) $('#cpk', box).onclick = () => copy(V.dataKeyB64());
      $('#wNext', box).onclick = async () => {
        const btn = $('#wNext', box);
        if (W.step === 1) {
          const a = $('#w1', box).value; const c = $('#w2', box).value;
          if (a.length < 12) return toast('Parol kamida 12 belgi bo\'lsin', 'warn');
          if (a !== c) return toast('Parollar mos emas', 'warn');
          W.pw = a; W.step = 2; return draw();
        }
        if (W.step === 2) {
          W.owner = $('#wo', box).value.trim(); W.repo = $('#wr', box).value.trim(); W.branch = $('#wb', box).value.trim() || 'main'; W.gh = $('#wt', box).value.trim();
          G.setRepo({ owner: W.owner, repo: W.repo, branch: W.branch, token: W.gh });
          btn.disabled = true; say('Tekshirilmoqda…', 'info');
          try { const r = await G.checkRepo(); W.branch = $('#wb', box).value.trim() || r.branch; G.setRepo({ branch: W.branch }); W.step = 3; draw(); } catch (e) { say(esc(e.message)); btn.disabled = false; }
          return;
        }
        if (W.step === 3) {
          W.bot = $('#wk', box).value.trim(); W.chan = $('#wc', box).value.trim();
          if (!TOKEN_RE.test(W.bot)) return say("Bot token formati noto'g'ri");
          if (!/^@[A-Za-z0-9_]{4,}$|^-100\d+$/.test(W.chan)) return say('Kanal @username yoki -100… ko\'rinishida bo\'lsin');
          btn.disabled = true; say('Tekshirilmoqda…', 'info');
          try {
            const r = await checkBot(W.bot, W.chan);
            if (r.can && !r.can.admin) { say(`@${esc(r.bot)} kanalda admin emas. Kanal → Administratorlar → botni qo'shing.`); btn.disabled = false; return; }
            toast(`✅ @${esc(r.bot)} → ${esc(r.title)}`); W.step = 4; draw();
          } catch (e) { say(esc(e.message)); btn.disabled = false; }
          return;
        }
        if (W.step === 4) {
          btn.disabled = true; say('Shifrlanmoqda va saqlanmoqda…', 'info');
          try {
            const vault = await V.createVault(W.pw);
            const cfg = { app: 'ci-channel-manager', v: 1, channel: W.chan, tzOffset: 300, vault, created: nowIso() };
            const sec = { botToken: W.bot, ghToken: W.gh, owner: W.owner, repo: W.repo, branch: W.branch };
            await G.commit('panel: dastlabki sozlash', [
              { path: P.config, bytes: new TextEncoder().encode(JSON.stringify(cfg, null, 2) + '\n') },
              await encFile(P.secrets, sec), await encFile(P.settings, DEFAULT_SETTINGS), await encFile(P.templates, []),
            ]);
            S.cfg = cfg; S.sec = sec; S.settings = { ...DEFAULT_SETTINGS }; S.templates = [];
            W.step = 5; draw();
          } catch (e) { say(esc(e.message)); btn.disabled = false; }
          return;
        }
        if (W.step === 5) { box.remove(); resolve(); }
      };
    };
    draw();
  });
}

/* ---------- ma'lumotlarni yuklash ---------- */
async function loadPrivate() {
  if (!S.sec) {
    S.sec = await loadSecretsPublic();
    if (!S.sec) throw new Error("data/secrets.enc topilmadi — sahifa hali yangilanmagan bo'lishi mumkin, 1–2 daqiqadan so'ng qayta oching");
  }
  G.setRepo({ owner: S.sec.owner, repo: S.sec.repo, branch: S.sec.branch || 'main', token: S.sec.ghToken });
  const [st, tp] = await Promise.all([readEnc(P.settings).catch(() => null), readEnc(P.templates).catch(() => null)]);
  S.settings = { ...DEFAULT_SETTINGS, ...(st || S.settings || {}) };
  S.templates = Array.isArray(tp) ? tp : S.templates || [];
}

async function ensureQueue(force) { if (force || !S.queue) S.queue = await loadQueue(); updateCount(); return S.queue; }
async function ensureHistory(force) { if (force || !S.history) S.history = await loadHistory(2); return S.history; }
function updateCount() { const n = (S.queue || []).length; const c = $('#qCnt'); c.hidden = !n; c.textContent = n; }

/* ---------- umumiy bo'laklar ---------- */
const kindsIcons = (p) => {
  const c = {}; (p.media || []).forEach((m) => { c[m.kind] = (c[m.kind] || 0) + 1; });
  const ic = { photo: '🖼', video: '🎬', audio: '🎵', document: '📄', animation: '🎞' };
  return Object.entries(c).map(([k, n]) => `${ic[k]}${n > 1 ? n : ''}`).join(' ');
};
const late = (p) => Date.parse(p.at) < Date.now() - 20 * 60000;

function queueItem(p, withDay, compact) {
  const failTxt = p.fail && p.fail.at === p.at ? `<span class="bad-t">❌ ${p.fail.n} marta xato: ${esc(p.fail.error || '')}${p.fail.n >= 3 ? ' — tuzatib qayta saqlang' : ''}</span>` : '';
  return `<li class="li" data-id="${esc(p.id)}">
    <span class="t">${withDay ? `<span class="small muted">${esc(fmtDay(dayKey(p.at)))}</span><br>` : ''}${fmtTime(p.at)}</span>
    <div class="b"><b>${esc(p._broken ? '⚠️ Ochib bo\'lmadi' : p.title || plain(p.body || p.text, 70) || '(matnsiz)')}</b>
      <small>${p._broken ? esc(p._broken) : `${kindsIcons(p)} ${p.buttons?.length ? '🔘' : ''}${p.poll ? '📊' : ''} ${p.repeat === 'daily' ? '🔁 har kuni' : p.repeat === 'weekly' ? '🔁 har hafta' : ''} ${p.opts?.pin ? '📌' : ''} · ${failTxt || (late(p) ? '<span class="warn-t">⏳ kechikmoqda — GitHub Actions ishlayaptimi?</span>' : rel(p.at))}`}</small></div>
    ${compact ? '<a class="btn sm" href="#queue">›</a>' : `<div class="acts">${p._broken ? '' : `<button class="btn sm" data-a="edit" title="Tahrirlash">✏️</button><button class="btn sm" data-a="now" title="Hozir yuborish">⚡</button><button class="btn sm" data-a="copy" title="Nusxa">⧉</button>`}<button class="btn sm danger" data-a="del" title="O'chirish">🗑</button></div>`}</li>`;
}

function bindQueue(el, rerender) {
  $$('.li[data-id]', el).forEach((li) => {
    const p = (S.queue || []).find((x) => x.id === li.dataset.id);
    if (!p) return;
    li.querySelectorAll('[data-a]').forEach((b) => (b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'edit') loadPost(p, 'edit');
      if (a === 'copy') loadPost(p, 'copy');
      if (a === 'now') { if (await confirmBox('⚡ Hozir yuborish', `«${esc(p.title || plain(p.text, 60))}» hozir kanalga yuboriladi.`, '🚀 Yuborish')) sendQueued(p, rerender); }
      if (a === 'del') {
        if (!(await confirmBox("O'chirish", `«${esc(p.title || plain(p.text, 60))}» navbatdan va barcha fayllari bilan o'chiriladi.`, "🗑 O'chirish", true))) return;
        b.disabled = true;
        try { await G.commit(`panel: o'chirildi ${p.id}`, [], [p._path, ...(p.media || []).map((m) => m.path)]); S.queue = S.queue.filter((x) => x.id !== p.id); toast("🗑 O'chirildi"); rerender(); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); b.disabled = false; }
      }
    }));
  });
}

function histItem(h) {
  return `<li class="li"><span class="t">${h.ok ? '✅' : '❌'}</span>
    <div class="b"><b>${esc(h.title || h.preview || h.id)}</b><small>${fmtDT(h.sent_at)} · ${h.via === 'actions' ? '🤖 avtomatik' : '👤 paneldan'}${h.media ? ` · 📎 ${h.media}` : ''}${h.error ? ` · <span class="bad-t">${esc(h.error)}</span>` : ''}</small></div>
    <div class="acts">${h.link ? `<a class="btn sm" href="${esc(h.link)}" target="_blank" rel="noopener">↗ Ochish</a>` : ''}</div></li>`;
}

/* ---------- sahifalar ---------- */
async function vDashboard() {
  main.innerHTML = `<div class="page-head"><div><h1>Bosh sahifa <span class="zh">控制台</span></h1><p class="sub">${esc(channel())} · ${esc(fmtDay(todayKey()))}</p></div>
    <div class="row"><a class="btn primary" href="#compose">✎ Yangi post</a><a class="btn" href="#templates">⭐ Shablonlar</a></div></div><div class="card empty">⏳ Yuklanmoqda…</div>`;
  let q = []; let h = [];
  try { [q, h] = await Promise.all([ensureQueue(), ensureHistory()]); } catch (e) { main.lastElementChild.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; return; }
  const today = todayKey();
  const todayQ = q.filter((p) => dayKey(p.at) === today);
  const month = h.filter((x) => x.ok && x.sent_at.slice(0, 7) === nowIso().slice(0, 7)).length;
  const fails = h.filter((x) => !x.ok && Date.parse(x.sent_at) > Date.now() - 7 * 86400000).length;
  const next = q.find((p) => !p._broken);
  main.lastElementChild.remove();
  main.insertAdjacentHTML('beforeend', `
    <div class="stats">
      <div class="stat"><span>Rejalashtirilgan</span><b>${q.length}</b></div>
      <div class="stat"><span>Bugun chiqadi</span><b>${todayQ.length}</b></div>
      <div class="stat"><span>Shu oy yuborildi</span><b>${month}</b></div>
      <div class="stat"><span>Xato (7 kun)</span><b class="${fails ? 'bad-t' : ''}">${fails}</b></div>
    </div>
    <div class="grid-2">
      <div class="card"><h3>⏭ Keyingi post</h3>${next ? `<ul class="list">${queueItem(next, true, true)}</ul>` : '<div class="empty">Navbat bo\'sh. <a href="#compose">Post yarating</a>.</div>'}
        <h3 style="margin-top:16px">📅 Yaqin kunlar</h3>${q.length > 1 ? `<ul class="list">${q.slice(1, 6).map((p) => queueItem(p, true, true)).join('')}</ul>` : '<div class="empty">—</div>'}</div>
      <div class="card"><h3>✓ Oxirgi yuborilganlar</h3>${h.length ? `<ul class="list">${h.slice(0, 6).map(histItem).join('')}</ul>` : '<div class="empty">Hali yuborilgan post yo\'q.</div>'}
        <h3 style="margin-top:16px">🤖 Avtomatik yuborish</h3><div id="runs" class="small muted">Tekshirilmoqda…</div></div>
    </div>`);
  bindQueue(main, vDashboard);
  runsBox($('#runs', main));
}

async function runsBox(el) {
  const r = await G.runs('kanal-publish.yml', 5);
  if (!r.length) { el.innerHTML = `<div class="msg warn">GitHub Actions hali ishlamagan yoki ko'rinmayapti. <b>CCM_DATA_KEY</b> secret qo'shilganini va Actions yoqilganini tekshiring.</div>`; return; }
  const last = r[0];
  const ok = last.conclusion === 'success';
  el.innerHTML = `<div class="msg ${last.status !== 'completed' ? 'info' : ok ? 'ok' : 'err'}">${last.status !== 'completed' ? '⏳ Hozir ishlayapti' : ok ? '✅ Oxirgi tekshiruv muvaffaqiyatli' : '❌ Oxirgi tekshiruvda xato'} · ${esc(fmtDT(last.updated_at || last.created_at))}
    · <a href="${esc(last.html_url)}" target="_blank" rel="noopener">loglar</a></div><div class="hint">Navbat har ~5 daqiqada tekshiriladi. GitHub ba'zan 5–15 daqiqa kechiktiradi.</div>`;
}

async function vQueue() {
  main.innerHTML = `<div class="page-head"><div><h1>Rejalashtirilgan <span class="zh">定时</span></h1><p class="sub">Vaqti kelganda GitHub Actions avtomatik yuboradi</p></div>
    <div class="row"><button class="btn" id="rf">↻ Yangilash</button><button class="btn" id="run">🤖 Tekshiruvni hozir ishga tushirish</button><a class="btn primary" href="#compose">✎ Yangi post</a></div></div><div id="qb" class="card empty">⏳ Yuklanmoqda…</div>`;
  $('#rf', main).onclick = async () => { S.queue = null; vQueue(); };
  $('#run', main).onclick = async () => { try { await G.dispatch('kanal-publish.yml', {}); toast('🤖 Ishga tushirildi — 1–2 daqiqada vaqti kelgan postlar yuboriladi'); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); } };
  let q;
  try { q = await ensureQueue(); } catch (e) { $('#qb', main).innerHTML = `<div class="msg err">${esc(e.message)}</div>`; return; }
  const today = todayKey();
  const counts = {}; q.forEach((p) => { const k = dayKey(p.at); counts[k] = (counts[k] || 0) + 1; });
  const strip = Array.from({ length: 14 }, (_, i) => addDays(today, i)).map((k) => `<a href="#queue" data-day="${k}" class="${counts[k] ? 'has' : ''} ${k === today ? 'today' : ''}"><span>${['Yak', 'Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha'][new Date(k + 'T12:00:00Z').getUTCDay()]}</span><b>${+k.slice(8)}</b><i>${counts[k] || ''}</i></a>`).join('');
  const days = [...new Set(q.map((p) => dayKey(p.at)))];
  const box = $('#qb', main);
  box.classList.remove('empty');
  box.innerHTML = `<div class="strip">${strip}</div>${q.length ? days.map((k) => `<div class="day-h" id="d-${k}">${esc(fmtDay(k))} · ${counts[k]} ta</div><ul class="list">${q.filter((p) => dayKey(p.at) === k).map((p) => queueItem(p, false)).join('')}</ul>`).join('') : '<div class="empty">Navbat bo\'sh. <a href="#compose">Yangi post</a> yarating yoki <a href="#templates">shablondan</a> foydalaning.</div>'}`;
  $$('.strip a', box).forEach((a) => (a.onclick = (e) => { e.preventDefault(); const t = $(`#d-${a.dataset.day}`, box); if (t) t.scrollIntoView({ behavior: 'smooth' }); else toast('Bu kunga post yo\'q'); }));
  bindQueue(box, vQueue);
}

async function vHistory() {
  main.innerHTML = `<div class="page-head"><div><h1>Yuborilganlar <span class="zh">已发布</span></h1><p class="sub">Oxirgi 2 oy</p></div><div class="row"><button class="btn" id="rf">↻ Yangilash</button><a class="btn" href="https://t.me/${esc(channelUser())}" target="_blank" rel="noopener">↗ Kanalni ochish</a></div></div><div id="hb" class="card empty">⏳ Yuklanmoqda…</div>`;
  $('#rf', main).onclick = () => { S.history = null; vHistory(); };
  try {
    const h = await ensureHistory();
    const b = $('#hb', main); b.classList.remove('empty');
    b.innerHTML = h.length ? `<ul class="list">${h.map(histItem).join('')}</ul>` : '<div class="empty">Hali hech narsa yuborilmagan.</div>';
  } catch (e) { $('#hb', main).innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
}

function vTemplates() {
  const all = [...S.templates.map((t) => ({ ...t, custom: true })), ...BUILTIN];
  main.innerHTML = `<div class="page-head"><div><h1>Shablonlar <span class="zh">模板</span></h1><p class="sub">Shablonni tanlang — maydonlarni to'ldirasiz va post tayyor. <b>{{Maydon}}</b> — o'zgaruvchan joy.</p></div>
    <div class="row"><button class="btn primary" id="newT">＋ Yangi shablon</button></div></div>
    <div class="tpls">${all.map((t) => `<div class="card tpl" data-id="${esc(t.id)}"><div class="row"><span class="ic">${esc(t.icon || '⭐')}</span><div class="grow"><b>${esc(t.name)}</b><br><span class="small muted">${t.custom ? 'Sizning shabloningiz' : 'Tayyor shablon'}${t.hint ? ` · ${esc(t.hint)}` : ''}</span></div></div>
      <div class="pv">${esc(plain(t.text, 180))}</div>
      <div class="row"><button class="btn primary sm" data-a="use">Ishlatish</button>${t.custom ? '<button class="btn sm" data-a="edit">✏️</button><button class="btn sm danger" data-a="del">🗑</button>' : '<button class="btn sm" data-a="clone">⧉ Nusxa olib tahrirlash</button>'}</div></div>`).join('')}</div>`;
  $('#newT', main).onclick = () => editTemplate(null);
  $$('.tpl', main).forEach((card) => {
    const t = all.find((x) => x.id === card.dataset.id);
    card.querySelectorAll('[data-a]').forEach((b) => (b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'use') useTemplate(t);
      if (a === 'edit') editTemplate(t);
      if (a === 'clone') editTemplate({ ...t, id: null, name: `${t.name} (mening)`, builtin: false });
      if (a === 'del') {
        if (!(await confirmBox("Shablonni o'chirish", `«${esc(t.name)}» o'chiriladi.`, "O'chirish", true))) return;
        const list = S.templates.filter((x) => x.id !== t.id);
        try { await G.commit(`panel: shablon o'chirildi ${t.id}`, [await encFile(P.templates, list)]); S.templates = list; vTemplates(); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); }
      }
    }));
  });
}

function useTemplate(t) {
  const fs = fields(t.text);
  const go = (vals) => {
    resetDraft();
    const d = S.draft;
    d.body = fill(t.text, vals);
    d.title = t.name;
    d.buttons = JSON.parse(JSON.stringify(t.buttons || []));
    if (t.poll) d.poll = { ...d.poll, ...JSON.parse(JSON.stringify(t.poll)), on: true };
    d.opts = { ...d.opts, ...(t.opts || {}) };
    d.template = t.id;
    location.hash = '#compose';
    if (location.hash === '#compose') route();
  };
  const ask = fs.filter((f) => !autoValue(f));
  if (!ask.length) return go({});
  const m = modal(`<h2>${esc(t.icon || '⭐')} ${esc(t.name)}</h2><p class="muted small">Maydonlarni to'ldiring (bo'sh qoldirsangiz, keyin editorda yozasiz).</p>
    ${ask.map((f, i) => `<label class="f">${esc(f)}</label>${/matn|mazmun|reja|tavsif|tabrik|misol \(x/i.test(f) ? `<textarea data-f="${i}" rows="3"></textarea>` : `<input type="text" data-f="${i}">`}`).join('')}
    <div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Editorga o'tish →</button></div>`, 'wide');
  $('[data-f]', m.el)?.focus();
  $('[data-a=no]', m.el).onclick = m.close;
  $('[data-a=ok]', m.el).onclick = () => {
    const vals = {};
    ask.forEach((f, i) => { const v = $(`[data-f="${i}"]`, m.el).value; vals[f] = v || `{{${f}}}`; });
    m.close();
    go(Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, v])));
    // to'ldirilmagan maydonlar qolsa — eslatma
    if (Object.values(vals).some((v) => /^\{\{/.test(v))) setTimeout(() => toast("Ba'zi maydonlar to'ldirilmadi — matndagi {{…}} joylarni yozing", 'warn'), 400);
  };
}

function editTemplate(t) {
  const isNew = !t || !t.id;
  const tt = t || { icon: '⭐', name: '', text: '', buttons: [], opts: {} };
  const m = modal(`<h2>${isNew ? 'Yangi shablon' : 'Shablonni tahrirlash'}</h2>
    <div class="when" style="grid-template-columns:80px 1fr"><div><label class="f">Belgi</label><input type="text" id="tI" maxlength="4" value="${esc(tt.icon || '⭐')}"></div><div><label class="f">Nomi</label><input type="text" id="tN" maxlength="60" value="${esc(tt.name)}"></div></div>
    <label class="f">Izoh (qanday media mos)</label><input type="text" id="tH" maxlength="80" value="${esc(tt.hint || '')}">
    <label class="f">Matn <span class="muted small">— {{Maydon}} ko'rinishida o'zgaruvchan joylar; {{bugun}} avtomatik</span></label><textarea id="tT" rows="10">${esc(tt.text)}</textarea>
    <label class="f">Tugmalar <span class="muted small">(har qatorda: Nomi | https://havola; yonma-yon tugmalar orasiga ||)</span></label><textarea id="tB" rows="3">${esc((tt.buttons || []).map((r) => r.map((b) => `${b.text} | ${b.url}`).join(' || ')).join('\n'))}</textarea>
    <div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Saqlash</button></div>`, 'wide');
  $('[data-a=no]', m.el).onclick = m.close;
  $('[data-a=ok]', m.el).onclick = async () => {
    const name = $('#tN', m.el).value.trim(); const text = $('#tT', m.el).value;
    if (!name || !text.trim()) return toast('Nom va matn kerak', 'warn');
    const buttons = $('#tB', m.el).value.split('\n').map((l) => l.split('||').map((c) => c.split('|').map((x) => x.trim())).filter((x) => x[0] && x[1]).slice(0, 3).map(([a, b]) => ({ text: a, url: b }))).filter((r) => r.length);
    if (buttons.flat().some((b) => !/^https?:\/\//i.test(b.url))) return toast('Tugma havolasi https:// bilan boshlansin', 'warn');
    const nt = { id: isNew ? uid() : tt.id, icon: $('#tI', m.el).value.trim() || '⭐', name, hint: $('#tH', m.el).value.trim(), text, buttons, poll: tt.poll || null, opts: tt.opts || {} };
    const list = isNew ? [...S.templates, nt] : S.templates.map((x) => (x.id === nt.id ? nt : x));
    try { await G.commit(`panel: shablon ${nt.id}`, [await encFile(P.templates, list)]); S.templates = list; m.close(); toast('⭐ Saqlandi'); vTemplates(); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); }
  };
}

function vSettings() {
  const st = S.settings; const sec = S.sec;
  main.innerHTML = `<div class="page-head"><div><h1>Sozlamalar <span class="zh">设置</span></h1><p class="sub">Barcha qiymatlar shifrlangan holda saqlanadi</p></div></div>
  <div class="grid-2" style="margin-top:0">
    <div class="card"><h3>✍️ Post imzosi va vaqtlar</h3>
      <label class="f">Imzo (har post oxiriga, HTML)</label><textarea id="sF" rows="3">${esc(st.footer)}</textarea>
      <div class="tg" style="min-height:0;margin-top:6px"><div class="tg-msg"><div class="tg-text" id="sFp"></div></div></div>
      <label class="check" style="margin-top:8px"><input type="checkbox" id="sFo" ${st.footerOn ? 'checked' : ''}> Yangi postlarda imzo standart yoqilgan</label>
      <label class="check"><input type="checkbox" id="sC" ${st.compress !== false ? 'checked' : ''}> Katta rasmlarni standart siqish</label>
      <label class="f">Tezkor vaqtlar (vergul bilan)</label><input type="text" id="sS" value="${esc(st.slots.join(', '))}">
      <label class="f">Avtomatik qulflash (daqiqa)</label><input type="number" id="sA" min="5" max="480" value="${esc(st.autolock)}">
      <div class="row" style="margin-top:12px"><button class="btn primary" id="sSave">Saqlash</button></div></div>
    <div class="card"><h3>📡 Telegram</h3>
      <p class="small">Kanal: <b>${esc(channel())}</b> · Bot token: <span class="mono">${esc(sec.botToken.split(':')[0])}:••••••</span></p>
      <div class="row"><button class="btn" id="tChk">🔎 Botni tekshirish</button><button class="btn" id="tNew">🔑 Bot tokenni almashtirish</button></div><div id="tMsg"></div>
      <h3 style="margin-top:18px">🐙 GitHub</h3>
      <p class="small">Repo: <b>${esc(sec.owner)}/${esc(sec.repo)}</b> (${esc(sec.branch)}) · Token: <span class="mono">${esc(sec.ghToken.slice(0, 11))}••••</span></p>
      <div class="row"><button class="btn" id="gNew">🔑 GitHub tokenni almashtirish</button></div>
      <div id="runs2" class="small" style="margin-top:8px"></div></div>
  </div>
  <div class="card" style="margin-top:14px"><h3>🔐 Xavfsizlik</h3>
    <div class="row"><button class="btn" id="pw">Parolni almashtirish</button><button class="btn" id="dk">CCM_DATA_KEY ni ko'rsatish</button><button class="btn danger" id="lk">🔒 Hozir qulflash</button></div>
    <p class="hint">Parol almashtirilganda ma'lumotlar qayta shifrlanmaydi (kalit o'zgarmaydi), shuning uchun GitHub secret'ni yangilash shart emas. Parol yoki kalit begona qo'lga tushgan deb o'ylasangiz — repo'ni yangidan sozlang.</p></div>`;
  const fp = () => { $('#sFp', main).innerHTML = previewHtml($('#sF', main).value); };
  $('#sF', main).oninput = fp; fp();
  $('#sSave', main).onclick = async () => {
    const slots = $('#sS', main).value.split(/[,\s]+/).filter((x) => /^\d{1,2}:\d{2}$/.test(x)).map((x) => x.padStart(5, '0')).sort();
    const ns = { ...st, footer: $('#sF', main).value.trim(), footerOn: $('#sFo', main).checked, compress: $('#sC', main).checked, slots: slots.length ? slots : st.slots, autolock: Math.max(5, Math.min(480, Number($('#sA', main).value) || 30)) };
    try { await G.commit('panel: sozlamalar', [await encFile(P.settings, ns)]); S.settings = ns; toast('✅ Saqlandi'); } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); }
  };
  $('#tChk', main).onclick = async () => {
    const box = $('#tMsg', main); box.innerHTML = '<div class="msg info">Tekshirilmoqda…</div>';
    try { const r = await checkBot(sec.botToken, channel()); box.innerHTML = `<div class="msg ${r.can && !r.can.admin ? 'warn' : 'ok'}">@${esc(r.bot)} → ${esc(r.title)} ${r.can ? (r.can.admin ? '· admin ✅' : '· admin emas ⚠️') : ''}${r.can && !r.can.pin ? ' · pin huquqi yo\'q' : ''}</div>`; } catch (e) { box.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; }
  };
  const saveSec = async (patch, check) => {
    const ns = { ...sec, ...patch };
    if (check) await check(ns);
    await G.commit('panel: kalitlar yangilandi', [await encFile(P.secrets, ns)]);
    S.sec = ns; G.setRepo({ token: ns.ghToken }); toast('🔑 Yangilandi'); vSettings();
  };
  const askOne = (title, ph, fn) => {
    const m = modal(`<h2>${title}</h2><input type="password" id="v1" placeholder="${esc(ph)}"><div id="vm"></div><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Saqlash</button></div>`);
    $('#v1', m.el).focus(); $('[data-a=no]', m.el).onclick = m.close;
    $('[data-a=ok]', m.el).onclick = async () => { const v = $('#v1', m.el).value.trim(); try { await fn(v); m.close(); } catch (e) { $('#vm', m.el).innerHTML = `<div class="msg err">${esc(e.message)}</div>`; } };
  };
  $('#tNew', main).onclick = () => askOne('🔑 Yangi bot token', '123456789:AA…', (v) => saveSec({ botToken: v }, async (ns) => { if (!TOKEN_RE.test(v)) throw new Error("Token formati noto'g'ri"); await checkBot(ns.botToken, channel()); }));
  $('#gNew', main).onclick = () => askOne('🔑 Yangi GitHub token', 'github_pat_…', (v) => saveSec({ ghToken: v }, async () => { G.setRepo({ token: v }); try { await G.checkRepo(); } catch (e) { G.setRepo({ token: sec.ghToken }); throw e; } }));
  $('#lk', main).onclick = () => lockNow();
  const reauth = (then) => {
    const m = modal(`<h2>Parolni tasdiqlang</h2><input type="password" id="op" autocomplete="current-password"><div id="om"></div><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Davom etish</button></div>`);
    $('#op', m.el).focus(); $('[data-a=no]', m.el).onclick = m.close;
    $('[data-a=ok]', m.el).onclick = async () => { try { await V.unlock(S.cfg.vault, $('#op', m.el).value); m.close(); then(); } catch (e) { $('#om', m.el).innerHTML = `<div class="msg err">${esc(e.message)}</div>`; } };
  };
  $('#dk', main).onclick = () => reauth(() => {
    const m = modal(`<h2>CCM_DATA_KEY</h2><p class="small muted">Faqat GitHub → Settings → Secrets → Actions ga qo'ying.</p><div class="keybox">${esc(V.dataKeyB64())}</div><div class="foot"><button class="btn" data-a="cp">📋 Nusxa</button><button class="btn primary" data-a="ok">Yopish</button></div>`);
    $('[data-a=cp]', m.el).onclick = () => copy(V.dataKeyB64()); $('[data-a=ok]', m.el).onclick = m.close;
  });
  $('#pw', main).onclick = () => reauth(() => {
    const m = modal(`<h2>Yangi parol</h2><label class="f">Yangi parol (≥ 12 belgi)</label><input type="password" id="n1" autocomplete="new-password"><label class="f">Takrorlang</label><input type="password" id="n2" autocomplete="new-password"><div class="foot"><button class="btn" data-a="no">Bekor</button><button class="btn primary" data-a="ok">Almashtirish</button></div>`);
    $('#n1', m.el).focus(); $('[data-a=no]', m.el).onclick = m.close;
    $('[data-a=ok]', m.el).onclick = async () => {
      const a = $('#n1', m.el).value; if (a.length < 12) return toast('Kamida 12 belgi', 'warn'); if (a !== $('#n2', m.el).value) return toast('Mos emas', 'warn');
      try {
        const vault = await V.rewrap(a); const cfg = { ...S.cfg, vault };
        await G.commit('panel: parol almashtirildi', [{ path: P.config, bytes: new TextEncoder().encode(JSON.stringify(cfg, null, 2) + '\n') }]);
        S.cfg = cfg; m.close(); toast('✅ Parol almashtirildi. Sahifa 1–2 daqiqada yangilanadi — boshqa qurilmalarda yangi parol bilan kiriladi.', '', 9000);
      } catch (e) { toast(`❌ ${esc(e.message)}`, 'bad'); }
    };
  });
  runsBox($('#runs2', main));
}

/* ---------- marshrutlash ---------- */
const VIEWS = { dashboard: vDashboard, compose: () => renderCompose(main), queue: vQueue, templates: vTemplates, history: vHistory, settings: vSettings };
function route() {
  const v = (location.hash.replace('#', '') || 'dashboard').split('/')[0];
  const fn = VIEWS[v] || vDashboard;
  $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.view === v));
  $('#app').classList.remove('menu-open');
  window.scrollTo(0, 0);
  Promise.resolve(fn()).catch((e) => { main.innerHTML = `<div class="card"><div class="msg err">${esc(e.message)}</div></div>`; });
}
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', (e) => { const d = S.draft; if (V.isOpen() && d && (d.body.trim() || d.media.length)) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- ishga tushish ---------- */
(async function boot() {
  S.cfg = await loadConfig();
  if (!S.cfg || !S.cfg.vault) {
    document.body.classList.add('locked');
    await wizard();
  } else {
    let restored = false;
    try { const k = sessionStorage.getItem(SESSION_KEY); if (k) { await V.restoreSession(k); restored = true; } } catch { /* */ }
    if (!restored) await lockScreen();
  }
  setOffset(S.cfg.tzOffset ?? 300);
  $('#chanLine').textContent = channel();
  try { await loadPrivate(); } catch (e) {
    main.innerHTML = `<div class="card"><div class="msg err">${esc(e.message)}</div><div class="row" style="margin-top:10px"><button class="btn" id="rl">↻ Qayta urinish</button></div></div>`;
    $('#rl', main).onclick = () => location.reload();
    document.body.classList.remove('locked');
    return;
  }
  document.body.classList.remove('locked');
  if (!S.draft) S.draft = newDraft();
  armIdle();
  route();
  ensureQueue().catch(() => {});
})();
