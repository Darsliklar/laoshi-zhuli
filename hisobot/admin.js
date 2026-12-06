/* ============================================================================
   HISOBOTLAR — faqat administrator:
     • Arizalar: «Kursga yozilish» formasidan kelganlar (ariza/), holati, izoh, Excel, forma QR kodi
     • Promokodlar: #bayram #yangiyil kabi heshteglar bilan kodlar; o'quvchi HSK Xotira → Sovg'alarim'da kiritadi
     • Haftaning a'lochilari: har yakshanba kanalga avtomatik post (sozlama, ko'rib chiqish, hozir yuborish)
   Ma'lumot Supabase'da (HB.rpc → teacher-auth sessiyasi).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, H = window.HB, esc = CI.esc, $ = CI.$;
const FORM = () => CI.siteRoot() + 'ariza/';
const STS = [['new', '🆕 Yangi', 'p-red'], ['called', "📞 Bog'lanildi", 'p-blue'], ['waiting', '⏳ Kutmoqda', 'p-yellow'], ['enrolled', '✅ Guruhga qo\'shildi', 'p-green'], ['declined', '✗ Rad etdi', 'p-gray']];
const stOf = k => STS.find(s => s[0] === k) || STS[0];
const LBL = { phone: '📞 Telefon', tg: '✈️ Telegram', age: 'Yoshi', course: 'Kurs', target: 'Maqsad daraja', studied: "Oldin o'qiganmi", duration: 'Qancha muddat',
  level: 'Hozirgi daraja', hsk_cert: 'HSK sertifikati', goal: 'Nima uchun', time_pref: 'Qulay vaqt', days: 'Kunlar', source: "Qayerdan eshitdi", note: 'Izoh', lang: 'Til' };
const fmt = s => { try{ return new Date(s).toLocaleString('uz', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }catch(e){ return s; } };
const errBox = e => `<div class="note red">${esc(CI.t('hb.sbErr', { e: e.message || e }))}</div>`;

/* ================================================================ ARIZALAR */
H.appF = CI.ls.get('hb.appF') || 'open';
H.apps = null;
H.drawApps = async body => {
  const link = FORM();
  body.innerHTML = `<div class="card no-print"><div class="qr-box"><div class="qr" id="ap-qr">${CI.qrSvg(link, { margin: 1 })}</div>
      <div style="flex:1;min-width:240px"><h2 style="margin-top:0">📝 Kursga yozilish formasi</h2>
      <p class="muted" style="margin:4px 0 8px">Hali o'qishni boshlamaganlar shu havola yoki QR orqali ariza qoldiradi. Har bir ariza shu yerga va sizning Telegram botingizga keladi.</p>
      <div class="linkbox"><input readonly value="${esc(link)}"><button class="btn-ghost btn-sm" onclick="CI.copy(${CI.jsq(link)}, this)">${CI.t('c.copy')}</button></div>
      <div class="flex mt"><a class="btn btn-ghost btn-sm" href="${esc(link)}" target="_blank">↗ Ochish</a><button class="btn-ghost btn-sm" onclick="HB.qrDl()">⬇ QR (PNG)</button><button class="btn-ghost btn-sm" onclick="HB.qrPrint()">🖨 QR e'lon</button></div></div></div></div>
    <div class="hb-bar no-print"><div><label>Ko'rsatish</label><select onchange="HB.setAppF(this.value)">
      ${[['open', 'Ishlanmaganlar (yangi, bog\'lanildi, kutmoqda)'], ['all', 'Hammasi']].concat(STS.map(s => [s[0], s[1]])).map(([v, n]) => `<option value="${v}" ${v === H.appF ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
      <div style="flex:1"></div><div><button class="btn-ghost btn-sm" onclick="HB.appsReload()">↻</button> <button class="btn-brand btn-sm" onclick="HB.appsXl()">⬇ Excel</button></div></div>
    <div id="ap-list"><p class="muted center">${CI.t('hb.load')}</p></div>`;
  try{
    if(!H.apps) H.apps = await H.rpc('t_apps', { p_status: null });
    const list = H.apps.filter(a => H.appF === 'all' || (H.appF === 'open' ? ['new', 'called', 'waiting'].includes(a.status) : a.status === H.appF));
    const cnt = k => H.apps.filter(a => a.status === k).length;
    $('#ap-list').innerHTML = `<div class="hb-kpis">${STS.map(s => `<div class="hb-kpi"><b>${cnt(s[0])}</b><small>${esc(s[1])}</small></div>`).join('')}</div>` +
      (list.length ? list.map(appCard).join('') : `<div class="card center muted">Ariza yo'q</div>`);
  }catch(e){ $('#ap-list').innerHTML = errBox(e); }
};
function appCard(a){
  const s = stOf(a.status);
  const rows = Object.keys(LBL).filter(k => a[k]).map(k => `<dt>${LBL[k]}</dt><dd>${k === 'phone' ? `<a href="tel:${esc(a.phone)}">${esc(a.phone)}</a>` : k === 'tg' ? `<a href="https://t.me/${esc(String(a.tg).replace(/^@/, ''))}" target="_blank">${esc(a.tg)}</a>` : esc(a[k])}</dd>`).join('');
  return `<div class="app-card"><h3>#${a.id} ${esc(a.name)} ${CI.pill(s[2], esc(s[1]))}</h3><div class="muted" style="font-size:12.5px">${fmt(a.created_at)}${a.handled_by ? ' · ' + esc(a.handled_by) + ' — ' + fmt(a.handled_at) : ''}</div>
    <dl>${rows}${a.admin_note ? `<dt>📌 Admin izohi</dt><dd>${esc(a.admin_note)}</dd>` : ''}</dl>
    <div class="act no-print"><select id="ap-s-${a.id}">${STS.map(x => `<option value="${x[0]}" ${x[0] === a.status ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>
      <input id="ap-n-${a.id}" placeholder="Izoh (masalan: HSK1-B ga yozildi)" value="${esc(a.admin_note || '')}" style="flex:1;min-width:180px">
      <button class="btn-p btn-sm" onclick="HB.appSave(${a.id})">Saqlash</button><button class="btn-ghost btn-sm" title="O'chirish" onclick="HB.appDel(${a.id})">🗑</button></div></div>`;
}
H.setAppF = v => { H.appF = v; CI.ls.set('hb.appF', v); H.draw(); };
H.appsReload = () => { H.apps = null; H.draw(); };
H.appSave = async id => {
  try{ const st = $('#ap-s-' + id).value, note = $('#ap-n-' + id).value.trim();
    await H.rpc('t_app_set', { p_id: id, p_status: st, p_note: note });
    const a = H.apps.find(z => z.id === id); if(a){ a.status = st; a.admin_note = note; a.handled_by = CI.myName(); a.handled_at = new Date().toISOString(); }
    CI.toast(CI.t('hb.saved'), 'ok'); H.draw(); }catch(e){ CI.toast(e.message, 'err'); }
};
H.appDel = async id => {
  if(!(await CI.confirm('Ariza #' + id + " butunlay o'chirilsinmi? Uni qaytarib bo'lmaydi.", { danger: true }))) return;
  try{ await H.rpc('t_app_delete', { p_id: id }); H.apps = H.apps.filter(a => a.id !== id); H.draw(); }catch(e){ CI.toast(e.message, 'err'); }
};
H.appsXl = () => {
  const keys = ['phone', 'tg', 'age', 'course', 'target', 'studied', 'duration', 'level', 'hsk_cert', 'goal', 'time_pref', 'days', 'source', 'note'];
  const rows = [['#', 'Sana', 'Ism', 'Holati'].concat(keys.map(k => LBL[k].replace(/^\S+ /, '')), ['Admin izohi'])];
  (H.apps || []).forEach(a => rows.push([a.id, fmt(a.created_at), a.name, stOf(a.status)[1].replace(/^\S+ /, '')].concat(keys.map(k => a[k] || ''), [a.admin_note || ''])));
  CI.downloadXlsx('Arizalar_' + CI.dayKey() + '.xlsx', [{ name: 'Arizalar', rows, cols: [5, 16, 24, 14, 16, 16, 8, 14, 12, 14, 14, 14, 12, 22, 14, 14, 14, 30, 30] }]);
};
H.qrDl = async () => { const png = await CI.qrPng(FORM(), 1024); const a = document.createElement('a'); a.href = png; a.download = 'Kursga-yozilish-QR.png'; a.click(); };
H.qrPrint = () => {
  const w = window.open('', '_blank'); if(!w) return;
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Kursga yozilish</title><style>body{font-family:Inter,Arial,sans-serif;text-align:center;padding:40px}h1{font-size:40px;margin:0 0 6px}h2{font-weight:500;color:#555;margin:0 0 24px}.q{width:420px;height:420px;margin:0 auto}.q svg{width:100%;height:100%}p{font-size:20px}</style>
    <h1>🇨🇳 Xitoy tili kurslariga yoziling!</h1><h2>${esc(CI.t('inst.name'))}</h2><div class="q">${CI.qrSvg(FORM(), { margin: 1 })}</div>
    <p>Telefon kamerasi bilan QR kodni skanerlang va qisqa formani to'ldiring.<br>Biz siz bilan bog'lanamiz.</p><p style="font-size:14px;color:#777">${esc(FORM())}</p><script>setTimeout(()=>print(),300)<\/script>`);
  w.document.close();
};

/* ================================================================ PROMOKODLAR + A'LOCHILAR */
const TAGS = ['bayram', 'yangiyil', 'navruz', 'hsk', 'chellenj', 'kanal', 'mustaqillik', '8mart', 'bahor'];
const KINDS = [['bones', '🦴 Suyak'], ['xp', '⭐ XP ball'], ['box', '📦 Sirli quti'], ['item', '👕 Doggy buyumi'], ['badge', '🏅 Faqat nishon']];
const ITEMS = [['laurel', 'Dafna gulchambari'], ['star', 'Laoshi yulduzi'], ['trophy', 'Chempion kubogi'], ['bg_gold', 'Oltin nur (fon)'], ['fur_gold', 'Oltin rang'], ['emperor', 'Imperator toji 皇冠']];
H.promos = null; H.honor = null;
H.drawPromo = async body => {
  body.innerHTML = `<div class="card"><h2 style="margin-top:0">🏆 Haftaning a'lochilari</h2>
      <p class="muted" style="margin-top:4px">Har yakshanba soat 20:05 da HSK Xotira'da eng ko'p XP to'plagan o'quvchilar kanalga e'lon qilinadi (ism + familiyaning bosh harfi). Har guruhdan top-N; ularga avtomatik sovg'a guruh qoidalarida (HSK Xotira → o'qituvchi paneli → Qoidalar → «Haftaning top-3») yoqiladi.</p>
      <div id="hn-box"><p class="muted">${CI.t('hb.load')}</p></div></div>
    <div class="card"><div class="flex" style="justify-content:space-between"><h2 style="margin:0">🎟 Promokodlar</h2><button class="btn-brand btn-sm" onclick="HB.promoEdit()">➕ Yangi promokod</button></div>
      <p class="muted" style="margin-top:6px">O'quvchi kodni HSK Xotira → 🎁 Sovg'alarim → «Promokod» ga yozadi va sovg'ani darhol oladi (har o'quvchi bir marta). Kodni #bayram, #yangiyil kabi heshteglar bilan kanalga e'lon qilishingiz mumkin.</p>
      <div id="pr-list"><p class="muted">${CI.t('hb.load')}</p></div></div>`;
  try{
    const [hn, pr] = await Promise.all([H.rpc('t_honor', {}), H.promos ? Promise.resolve(H.promos) : H.rpc('t_promos', {})]);
    H.honor = hn; H.promos = pr; drawHonor(); drawPromos();
  }catch(e){ $('#hn-box').innerHTML = errBox(e); $('#pr-list').innerHTML = ''; }
};
function drawHonor(){
  const h = H.honor; const b = $('#hn-box'); if(!b || !h) return;
  b.innerHTML = `<div class="flex" style="gap:14px;flex-wrap:wrap;align-items:center">
      <label class="chk" style="margin:0"><input type="checkbox" ${h.on ? 'checked' : ''} onchange="HB.honorSet({p_on:this.checked})"> Har yakshanba avtomatik yuborish</label>
      <label style="margin:0;display:flex;gap:6px;align-items:center">Har guruhdan <select style="width:auto" onchange="HB.honorSet({p_top:+this.value})">${[1, 2, 3, 4, 5].map(n => `<option ${n === h.top ? 'selected' : ''}>${n}</option>`).join('')}</select> kishi</label>
      <button class="btn-p btn-sm" onclick="HB.honorPost()" ${h.preview ? '' : 'disabled'}>📣 Hozir kanalga yuborish</button></div>
    <div class="mt"><b style="font-size:13px">Ko'rinishi (shu daqiqadagi holat, oxirgi 7 kun):</b><div class="honor-pre mt">${h.preview ? h.preview.replace(/<(\/?)b>/g, '<$1b>').replace(/\n/g, '<br>') : "Bu hafta hali hech kim XP to'plamagan."}</div></div>`;
}
H.honorSet = async args => { try{ H.honor = await H.rpc('t_honor', args); drawHonor(); CI.toast(CI.t('hb.saved'), 'ok'); }catch(e){ CI.toast(e.message, 'err'); } };
H.honorPost = async () => {
  if(!(await CI.confirm("A'lochilar ro'yxati hozir @xiaogou_hsk kanaliga yuborilsinmi?"))) return;
  try{ H.honor = await H.rpc('t_honor', { p_post: true }); drawHonor(); CI.toast('📣 Navbatga qo\'yildi — 1 daqiqada kanalda', 'ok'); }catch(e){ CI.toast(e.message, 'err'); }
};
const kindTxt = p => p.kind === 'item' ? '👕 ' + ((ITEMS.find(i => i[0] === p.item) || [0, p.item])[1]) : p.kind === 'badge' ? '🏅 nishon' : p.kind === 'box' ? '📦 Sirli quti' : (p.kind === 'xp' ? '⭐ ' : '🦴 ') + (p.amount || 0);
function drawPromos(){
  const b = $('#pr-list'); if(!b) return;
  const now = Date.now();
  b.innerHTML = (H.promos || []).length ? `<div class="tbl"><table><thead><tr><th>Kod</th><th>Heshteglar</th><th>Sovg'a</th><th>Ishlatildi</th><th>Muddat</th><th>Holat</th><th></th></tr></thead><tbody>
    ${H.promos.map(p => { const exp = p.ends_at && new Date(p.ends_at).getTime() < now; const full = p.max_uses && p.uses >= p.max_uses;
      return `<tr><td><b style="font-family:ui-monospace,monospace;letter-spacing:1px">${esc(p.code)}</b></td><td>${(p.tags || []).map(x => '#' + esc(x)).join(' ')}</td>
      <td>${esc(kindTxt(p))}${p.badge ? '<br><small>' + esc(p.badge) + '</small>' : ''}</td><td>${p.uses}${p.max_uses ? ' / ' + p.max_uses : ''}</td>
      <td>${p.ends_at ? fmt(p.ends_at) : '∞'}</td><td>${!p.active ? CI.pill('p-gray', "o'chiq") : exp ? CI.pill('p-gray', 'tugagan') : full ? CI.pill('p-yellow', 'limit') : CI.pill('p-green', 'faol')}</td>
      <td class="nowrap"><button class="btn-ghost btn-xs" title="Kanalga e'lon" onclick="HB.promoPost(${CI.jsq(p.code)})">📣</button><button class="btn-ghost btn-xs" onclick="HB.promoEdit(${CI.jsq(p.code)})">✏️</button><button class="btn-ghost btn-xs" onclick="HB.promoDel(${CI.jsq(p.code)})">🗑</button></td></tr>`; }).join('')}</tbody></table></div>` : `<p class="muted center">Hali promokod yo'q.</p>`;
}
const genCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
H.promoEdit = code => {
  const p = (H.promos || []).find(z => z.code === code) || { code: '', tags: ['bayram'], kind: 'bones', amount: 50, active: true };
  const tags = new Set(p.tags || []);
  const dt = s => s ? new Date(new Date(s).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  const m = CI.modal({ title: code ? '✏️ ' + esc(code) : '🎟 Yangi promokod', html: `
    <label>Kod (lotin harflari va raqamlar)</label><div class="flex"><input id="pe-code" value="${esc(p.code)}" ${code ? 'readonly' : ''} maxlength="24" style="font-family:ui-monospace,monospace;letter-spacing:2px;text-transform:uppercase;flex:1" placeholder="YANGIYIL2027">${code ? '' : `<button class="btn-ghost btn-sm" id="pe-gen">🎲</button>`}</div>
    <label>Heshteglar</label><div class="tagchips" id="pe-tags">${TAGS.map(x => `<button type="button" data-t="${x}" class="${tags.has(x) ? 'on' : ''}">#${x}</button>`).join('')}</div>
    <input id="pe-tag2" class="mt" placeholder="Boshqa heshteg (vergul bilan): masalan  qish, sovg'a" value="${esc([...tags].filter(x => !TAGS.includes(x)).join(', '))}">
    <div class="grid2"><div><label>Sovg'a turi</label><select id="pe-kind">${KINDS.map(([k, n]) => `<option value="${k}" ${k === p.kind ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div id="pe-amw"><label>Miqdor</label><input id="pe-am" type="number" min="1" max="1000" value="${p.amount || 50}"></div>
      <div id="pe-itw"><label>Buyum</label><select id="pe-it">${ITEMS.map(([k, n]) => `<option value="${k}" ${k === p.item ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <label>Nishon (ixtiyoriy)</label><input id="pe-badge" maxlength="36" value="${esc(p.badge || '')}" placeholder="🎄 Yangi yil 2027">
    <label>Xabar</label><input id="pe-msg" maxlength="200" value="${esc(p.msg || '')}" placeholder="Yangi yilingiz bilan! 新年快乐！">
    <div class="grid2"><div><label>Necha kishi ishlata oladi (bo'sh = cheksiz)</label><input id="pe-max" type="number" min="0" value="${p.max_uses || ''}"></div>
      <div><label>Amal qilish muddati (bo'sh = cheksiz)</label><input id="pe-end" type="datetime-local" value="${dt(p.ends_at)}"></div></div>
    <label class="chk mt"><input type="checkbox" id="pe-act" ${p.active !== false ? 'checked' : ''}> Faol</label>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '💾 Saqlash', cls: 'btn-brand', keep: true, fn: (close) => { save(close); return false; } }] });
  const el = m.el, kindSync = () => { const k = $('#pe-kind', el).value; $('#pe-amw', el).style.display = (k === 'bones' || k === 'xp') ? '' : 'none'; $('#pe-itw', el).style.display = k === 'item' ? '' : 'none'; };
  kindSync(); $('#pe-kind', el).onchange = kindSync;
  if($('#pe-gen', el)) $('#pe-gen', el).onclick = () => { $('#pe-code', el).value = genCode(); };
  el.querySelectorAll('#pe-tags button').forEach(b => b.onclick = () => { const x = b.dataset.t; if(tags.has(x)) tags.delete(x); else tags.add(x); b.classList.toggle('on'); });
  async function save(close){
    const extra = $('#pe-tag2', el).value.split(/[,\s#]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
    const all = [...new Set([...tags].filter(x => TAGS.includes(x)).concat(extra))];
    const end = $('#pe-end', el).value;
    const body = { code: $('#pe-code', el).value.trim().toUpperCase(), tags: all, kind: $('#pe-kind', el).value, amount: +$('#pe-am', el).value || 0, item: $('#pe-it', el).value,
      badge: $('#pe-badge', el).value.trim(), msg: $('#pe-msg', el).value.trim(), max_uses: +$('#pe-max', el).value || 0, ends_at: end ? new Date(end).toISOString() : '', active: $('#pe-act', el).checked };
    if(!/^[A-Z0-9_-]{3,24}$/.test(body.code)) return CI.toast("Kod 3–24 belgi: lotin harflari, raqam, - yoki _", 'err');
    try{ await H.rpc('t_promo_save', { p: body }); H.promos = await H.rpc('t_promos', {}); drawPromos(); close(); CI.toast(CI.t('hb.saved'), 'ok'); }catch(e){ CI.toast(e.message, 'err'); }
  }
};
H.promoDel = async code => {
  if(!(await CI.confirm('Promokod ' + esc(code) + " o'chirilsinmi? Uni ishlatganlarning sovg'alari o'zida qoladi.", { danger: true }))) return;
  try{ await H.rpc('t_promo_delete', { p_code: code }); H.promos = H.promos.filter(p => p.code !== code); drawPromos(); }catch(e){ CI.toast(e.message, 'err'); }
};
H.promoPost = code => {
  const p = H.promos.find(z => z.code === code); if(!p) return;
  const def = `🎁 Sovg'a kodi!\n\nHSK Xotira'ni oching → 🎁 Sovg'alarim → «Promokod» ga yozing:\n\n👉 ${p.code} 👈\n\nSovg'a: ${kindTxt(p)}${p.badge ? ' + ' + p.badge : ''}${p.max_uses ? '\nFaqat birinchi ' + p.max_uses + ' kishi uchun!' : ''}${p.ends_at ? '\n⏰ ' + fmt(p.ends_at) + ' gacha' : ''}\n\n${(p.tags || []).map(x => '#' + x).join(' ')}`;
  CI.modal({ title: "📣 Kanalga e'lon", html: `<p class="muted">@xiaogou_hsk kanaliga «🎁 Kodni kiritish» tugmasi bilan yuboriladi. Matnni o'zgartirishingiz mumkin.</p><textarea id="pp-tx" rows="11" style="width:100%">${esc(def)}</textarea>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '📣 Yuborish', cls: 'btn-brand', fn: () => {
      const tx = $('#pp-tx').value.trim();
      H.rpc('t_promo_post', { p_code: code, p_text: tx }).then(() => CI.toast("📣 Navbatga qo'yildi — 1 daqiqada kanalda", 'ok'), e => CI.toast(e.message, 'err')); } }] });
};
})();
