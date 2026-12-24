/* ============================================================================
   HISOBOTLAR — faqat administrator:
     • Arizalar: «Kursga yozilish» formasidan kelganlar (ariza/), holati, izoh, Excel, forma QR kodi,
       «Guruhga qo'shish» — ariza egasi bir bosishda Zhuli guruhiga kod bilan qo'shiladi, unga tayyor xabar
     • Promokodlar: #bayram #yangiyil kabi heshteglar bilan kodlar; o'quvchi HSK Xotira → Sovg'alarim'da kiritadi
     • Haftaning a'lochilari: har yakshanba kanalga avtomatik post (sozlama, ko'rib chiqish, hozir yuborish)
   Ma'lumot Supabase'da (HB.rpc → teacher-auth sessiyasi). Matnlar — i18n.js (ha.*).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('ha.' + k, v);
const FORM = () => CI.siteRoot() + 'ariza/';
const STS = [['new', '🆕', 'p-red'], ['called', '📞', 'p-blue'], ['waiting', '⏳', 'p-yellow'], ['enrolled', '✅', 'p-green'], ['declined', '✗', 'p-gray']];
const stName = k => { const s = STS.find(x => x[0] === k) || STS[0]; return s[1] + ' ' + T('st.' + s[0]); };
const stCls = k => (STS.find(x => x[0] === k) || STS[0])[2];
const LK = ['phone', 'email', 'tg', 'age', 'course', 'target', 'studied', 'duration', 'level', 'hsk_cert', 'goal', 'time_pref', 'days', 'source', 'note', 'lang'];
const lbl = k => k==='email'?'✉️ '+editText('email'):(k === 'phone' ? '📞 ' : k === 'tg' ? '✈️ ' : '') + T('l.' + k);
const LOC = { uz: 'uz-UZ', ru: 'ru-RU', en: 'en-GB', zh: 'zh-CN' };
const fmt = s => { try{ return new Date(s).toLocaleString(LOC[CI.lang] || 'uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }catch(e){ return s; } };
/* Forma javoblari o'zbekcha saqlanadi — panel tiliga o'giriladi (ariza/options.js) */
const LI = { uz: 1, ru: 2, en: 3, zh: 4 };
const ansTr = (k, v) => { const O = (window.ARIZA_OPT || {})[k]; if(!O || !v) return v;
  return String(v).split(', ').map(x => { const o = O.find(z => z[0] === x); return o ? o[LI[CI.lang] || 1] : x; }).join(', '); };
CI.add({
uz:{ 'ha.tst':'Daraja testi', 'ha.tstHint':'Oddiy havola va QR uchun. Quyidagi ikki QR har doim o\'z holatida ishlaydi.', 'ha.tstOn':'Yoqilgan — arizadan keyin 10 daqiqalik test', 'ha.tstOff':'O\'chirilgan — faqat ariza',
  'ha.qrT':'Testli QR', 'ha.qrTd':'Ariza + daraja testi (masalan, ochiq eshiklar kuni, HSK 3+ guruhlarga yig\'ish)', 'ha.qr0':'Testsiz QR', 'ha.qr0d':'Faqat ariza, 2 daqiqa (masalan, ko\'chadagi e\'lon, yangi boshlovchilar)',
  'ha.qrMain':'Oddiy havola ({link}) yuqoridagi tugmaga qarab testli yoki testsiz ochiladi.', 'ha.tst0':'Boshlang\'ich (HSK 1 dan)', 'ha.tstRes':'Test natijasi', 'ha.posterT':'Ariza oxirida 10 daqiqalik daraja testi bor' },
ru:{ 'ha.tst':'Тест уровня', 'ha.tstHint':'Для обычной ссылки и QR. Два QR ниже всегда работают в своём режиме.', 'ha.tstOn':'Включён — после заявки тест на 10 минут', 'ha.tstOff':'Выключен — только заявка',
  'ha.qrT':'QR с тестом', 'ha.qrTd':'Заявка + тест уровня (день открытых дверей, набор в HSK 3+)', 'ha.qr0':'QR без теста', 'ha.qr0d':'Только заявка, 2 минуты (объявления, начинающие)',
  'ha.qrMain':'Обычная ссылка ({link}) открывается с тестом или без — по переключателю выше.', 'ha.tst0':'Начальный (с HSK 1)', 'ha.tstRes':'Результат теста', 'ha.posterT':'В конце заявки — тест уровня на 10 минут' },
en:{ 'ha.tst':'Level test', 'ha.tstHint':'For the plain link and QR. The two QR codes below always keep their own mode.', 'ha.tstOn':'On — a 10-minute test after the form', 'ha.tstOff':'Off — form only',
  'ha.qrT':'QR with test', 'ha.qrTd':'Form + level test (open day, recruiting HSK 3+ groups)', 'ha.qr0':'QR without test', 'ha.qr0d':'Form only, 2 minutes (posters, beginners)',
  'ha.qrMain':'The plain link ({link}) opens with or without the test depending on the switch above.', 'ha.tst0':'Beginner (from HSK 1)', 'ha.tstRes':'Test result', 'ha.posterT':'A 10-minute level test at the end of the form' },
zh:{ 'ha.tst':'水平测试', 'ha.tstHint':'用于普通链接和二维码。下面两个二维码始终按各自模式工作。', 'ha.tstOn':'已开启——报名后进行10分钟测试', 'ha.tstOff':'已关闭——只填报名表',
  'ha.qrT':'带测试的二维码', 'ha.qrTd':'报名＋水平测试（开放日、招收HSK 3+班）', 'ha.qr0':'不带测试的二维码', 'ha.qr0d':'只报名，2分钟（海报、零基础）',
  'ha.qrMain':'普通链接（{link}）是否带测试由上面的开关决定。', 'ha.tst0':'零基础（从HSK 1开始）', 'ha.tstRes':'测试结果', 'ha.posterT':'报名最后有10分钟水平测试' }
});
const errBox = e => `<div class="note red">${esc(CI.t('hb.sbErr', { e: e.message || e }))}</div>`;

/* ================================================================ ARIZALAR */
H.appF = H.appF || (H.appFocus ? 'all' : (CI.ls.get('hb.appF') || 'open'));
H.apps = null;
H.drawApps = async body => {
  const link = FORM(), lT = link + '?test=1', l0 = link + '?test=0';
  const qrCard = (u, h, d, k) => `<div class="qr-box" style="flex:1;min-width:280px"><div class="qr">${CI.qrSvg(u, { margin: 1 })}</div>
      <div style="flex:1;min-width:160px"><h3 style="margin:0 0 4px">${h}</h3><p class="muted" style="margin:0 0 8px;font-size:13px">${d}</p>
      <div class="linkbox"><input readonly value="${esc(u)}"><button class="btn-ghost btn-sm" onclick="CI.copy(${CI.jsq(u)}, this)">${CI.t('c.copy')}</button></div>
      <div class="flex mt"><a class="btn btn-ghost btn-sm" href="${esc(u)}" target="_blank">↗</a><button class="btn-ghost btn-sm" onclick="HB.qrDl('${k}')">⬇ QR</button><button class="btn-ghost btn-sm" onclick="HB.qrPrint('${k}')">🖨</button></div></div></div>`;
  body.innerHTML = `<div class="card no-print"><h2 style="margin-top:0">📝 ${T('form')}</h2><p class="muted" style="margin:4px 0 10px">${T('formHint')}</p>
      <div class="flex" style="gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;background:#FBF8F3;border-radius:12px">
        <b>🧪 ${T('tst')}</b><span id="ap-tst" class="muted">…</span><span style="flex:1"></span><span class="muted" style="font-size:12.5px">${T('tstHint')}</span></div>
      <div class="flex" style="gap:14px;flex-wrap:wrap;align-items:stretch">${qrCard(lT, '🧪 ' + T('qrT'), T('qrTd'), 't')}${qrCard(l0, '📝 ' + T('qr0'), T('qr0d'), '0')}</div>
      <p class="muted" style="font-size:12.5px;margin:10px 0 0">${T('qrMain', { link: esc(link) })}</p></div>
    <div class="hb-bar no-print"><div><label>${T('show')}</label><select onchange="HB.setAppF(this.value)">
      ${[['open', T('f.open')], ['all', T('f.all')]].concat(STS.map(s => [s[0], stName(s[0])])).map(([v, n]) => `<option value="${v}" ${v === H.appF ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
      <div style="flex:1"></div><div><button class="btn-ghost btn-sm" onclick="HB.appsReload()">↻</button> <button class="btn-brand btn-sm" onclick="HB.appsXl()">⬇ Excel</button></div></div>
    <div id="ap-list"><p class="muted center">${CI.t('hb.load')}</p></div>`;
  tstPaint();
  try{
    if(!H.apps) H.apps = await H.rpc('t_apps', { p_status: null });
    const list = H.apps.filter(a => H.appF === 'all' || (H.appF === 'open' ? ['new', 'called', 'waiting'].includes(a.status) : a.status === H.appF));
    const cnt = k => H.apps.filter(a => a.status === k).length;
    $('#ap-list').innerHTML = `<div class="hb-kpis">${STS.map(s => `<div class="hb-kpi"><b>${cnt(s[0])}</b><small>${esc(stName(s[0]))}</small></div>`).join('')}</div>` +
      (list.length ? list.map(appCard).join('') : `<div class="card center muted">${T('none')}</div>`);
    if(H.appFocus){ const el = document.getElementById('ap-' + H.appFocus); H.appFocus = null;
      if(el){ el.style.outline = '3px solid #00865a'; el.style.outlineOffset = '3px'; setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150); } }
  }catch(e){ $('#ap-list').innerHTML = errBox(e); }
};
H.tstOn = null;
async function tstPaint(set){
  const b = $('#ap-tst'); if(!b) return;
  try{ const r = await H.rpc('t_apply_cfg', set == null ? {} : { p_test: set }); H.tstOn = !!r.test; }catch(e){ b.innerHTML = esc(e.message); return; }
  b.innerHTML = `<label class="flex" style="gap:8px;cursor:pointer;margin:0;color:var(--ink)"><input type="checkbox" ${H.tstOn ? 'checked' : ''} onchange="HB.tstSet(this.checked)" style="width:20px;height:20px"> ${H.tstOn ? '✅ ' + T('tstOn') : '⏸ ' + T('tstOff')}</label>`;
  if(set != null) CI.toast(CI.t('hb.saved'), 'ok');
}
H.tstSet = on => tstPaint(!!on);
const tLevel = a => a.test_level == null ? '' : (a.test_level === 0 ? T('tst0') : 'HSK ' + a.test_level) + (a.test && a.test.n ? ` · ${a.test.ok}/${a.test.n}` : '') + (a.test && a.test.secs ? ` · ${Math.round(a.test.secs / 60)} min` : '');
const editText = key => ({
  edit:['Tahrirlash','Изменить','Edit','编辑'],
  name:['Ism va familiya','Имя и фамилия','Full name','姓名'],
  email:['Elektron pochta','Электронная почта','Email','电子邮箱'],
  phone:['Raqam o‘zgarsa, eski Telegram ulanishi uziladi. Arizachi yangi raqamni botda tasdiqlashi kerak. Davom etasizmi?',
    'Старый чат будет отвязан. Заявителю нужно подтвердить новый номер в боте. Продолжить?',
    'The old Telegram chat will be disconnected. The applicant must verify the new number in the bot. Continue?',
    '旧的 Telegram 绑定将解除，申请人需在机器人中验证新号码。继续吗？'],
  stale:['Ariza yangilangan. Ro‘yxatni yangilab, qayta oching.','Заявка изменилась. Обновите список.','The application changed. Refresh the list.','申请已更新，请刷新列表。'],
  bad:['Ma’lumotlarni tekshiring','Проверьте данные','Check the details','请检查信息'],
  relink:['Saqlandi. Botga qayta ulanish kerak.','Сохранено. Подключите бот заново.','Saved. Reconnect Telegram.','已保存，请重新绑定机器人。']
})[key][(LI[CI.lang]||1)-1];

H.appEdit = id => {
  if(!(CI.granted ? CI.granted('apps_edit') : CI.isAdmin())) return;
  const a=H.apps?.find(x=>x.id===id);
  if(!a)return;
  const fields=['name',...LK];
  const field=k=>{
    const v=String(a[k]??''), label=k==='name'?editText('name'):lbl(k);
    const options=k==='lang'?['uz','ru','en','zh']:window.ARIZA_OPT?.[k]?.map(row=>row[0]);
    const text=x=>esc(k==='lang'?x.toUpperCase():ansTr(k,x));
    let input;
    if(k==='goal'&&options){
      const chosen=v?v.split(', '):[];
      return `<fieldset style="grid-column:1/-1;border:0;padding:0;min-width:0"><legend>${label}</legend><div class="flex" style="flex-wrap:wrap;gap:12px">${[...new Set([...options,...chosen])].map(x=>`<label><input style="width:auto" type="checkbox" name="goal" value="${esc(x)}" ${chosen.includes(x)?'checked':''}> ${text(x)}</label>`).join('')}</div></fieldset>`;
    }
    if(options){
      const values=[...new Set(['',...options,v])];
      input=`<select name="${k}" ${k==='lang'&&v?'required':''}>${values.map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${x?text(x):'—'}</option>`).join('')}</select>`;
    }else if(k==='note')input=`<textarea rows="3" name="note" maxlength="1000">${esc(v)}</textarea>`;
    else input=`<input type="${k==='phone'?'tel':k==='email'?'email':'text'}" name="${k}" value="${esc(v)}" maxlength="${({name:80,tg:40,phone:24})[k]||254}" ${k==='name'?'required minlength="2"':k==='phone'?'required placeholder="+998 90 123 45 67"':k==='tg'?'placeholder="@username"':''}>`;
    return `<label style="min-width:0;${k==='note'?'grid-column:1/-1':''}">${label}${input}</label>`;
  };
  const phoneKey=s=>{const digits=String(s).replace(/\D/g,'');return digits.length===9?'998'+digits:digits};
  let busy=false;
  const modal=CI.modal({title:'✏️ '+editText('edit')+' · #'+id,wide:true,sticky:true,
    html:`<form autocomplete="off" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px">${fields.map(field).join('')}</form>`,
    actions:[{label:CI.t('c.cancel'),cls:'btn-ghost'},{label:CI.t('c.save'),cls:'btn-brand',keep:true,fn:()=>form.requestSubmit()}]});
  const form=modal.el.querySelector('form'),save=modal.el.querySelector('.m-act .btn-brand');
  const read=()=>{const d=new FormData(form);return Object.fromEntries(fields.map(k=>[k,d.getAll(k).join(', ').trim()]))};
  const initial=read();
  form.onsubmit=async ev=>{
    ev.preventDefault();
    if(busy)return;
    const values=read(),changes=Object.fromEntries(Object.entries(values).filter(([k,v])=>v!==initial[k]));
    if(!Object.keys(changes).length){modal.close();return}
    if(phoneKey(values.phone)!==phoneKey(a.phone)&&!window.confirm(editText('phone')))return;
    busy=save.disabled=true;
    try{
      const res=await H.rpc('t_app_edit',{p_id:id,p_seen:a.handled_at||null,p_changes:changes});
      modal.close();H.appFocus=id;H.appsReload();
      CI.toast(res.detached?editText('relink'):CI.t('c.saved'),'ok');
    }catch(e){
      const key=/bad_(email|phone|name|tg|lang)/.exec(e.message)?.[1];
      if(key)form.elements.namedItem(key)?.focus();
      CI.toast(/stale/.test(e.message)?editText('stale'):key?editText('bad')+' · '+(key==='name'?editText('name'):lbl(key)):e.message,'err');
    }finally{busy=save.disabled=false}
  };
};

function appCard(a){
  const rows = LK.filter(k => a[k]).map(k => `<dt>${lbl(k)}</dt><dd>${k === 'phone' ? `<a href="tel:${esc(a.phone)}">${esc(a.phone)}</a>` : k === 'tg' ? `<a href="https://t.me/${esc(String(a.tg).replace(/^@/, ''))}" target="_blank">${esc(a.tg)}</a>` : k === 'lang' ? esc(String(a.lang).toUpperCase()) : esc(ansTr(k, a[k]))}</dd>`).join('');
  return `<div class="app-card" id="ap-${a.id}"><h3>#${a.id} ${esc(a.name)} ${CI.pill(stCls(a.status), esc(stName(a.status)))}</h3><div class="muted" style="font-size:12.5px">${fmt(a.created_at)}${a.handled_by ? ' · ' + esc(a.handled_by) + ' — ' + fmt(a.handled_at) : ''}</div>
    <dl>${a.test_level != null ? `<dt>🧪 ${T('tstRes')}</dt><dd><b>${esc(tLevel(a))}</b></dd>` : ''}${a.lt ? `<dt>📝 ${({uz:"Daraja o'tish testi",ru:'Тест уровня',en:'Level-up test',zh:'升级测试'})[CI.lang] || 'Daraja testi'}</dt><dd><b>${esc(a.lt.test)} · ${a.lt.auto}/${a.lt.auto_max}${a.lt.manual_max ? ' (+' + a.lt.manual_max + ' laoshi)' : ''} · ${a.lt.pct}%</b> <a href="../daraja-test/natijalar.html" target="_blank">↗</a></dd>` : ''}${rows}${a.admin_note ? `<dt>📌 ${T('adminNote')}</dt><dd>${esc(a.admin_note)}</dd>` : ''}</dl>
    <div class="act no-print">${(CI.granted ? CI.granted('apps_edit') : CI.isAdmin())?`<button class="btn-ghost btn-sm" onclick="HB.appEdit(${a.id})">✏️ ${editText('edit')}</button>`:''}${a.status !== 'enrolled' ? `<button class="btn-brand btn-sm" onclick="HB.appEnroll(${a.id})">➕ ${T('enroll')}</button>` : ''}
      <select id="ap-s-${a.id}">${STS.map(x => `<option value="${x[0]}" ${x[0] === a.status ? 'selected' : ''}>${esc(stName(x[0]))}</option>`).join('')}</select>
      <input id="ap-n-${a.id}" placeholder="${esc(T('notePh'))}" value="${esc(a.admin_note || '')}" style="flex:1;min-width:180px">
      <button class="btn-p btn-sm" onclick="HB.appSave(${a.id})">${CI.t('c.save')}</button><button class="btn-ghost btn-sm" title="${esc(CI.t('c.delete'))}" onclick="HB.appDel(${a.id})">🗑</button></div></div>`;
}
H.setAppF = v => { H.appF = v; CI.ls.set('hb.appF', v); H.draw(); };
H.appsReload = () => { H.counts(true); H.apps = null; H.draw(); };
async function setApp(id, st, note){
  await H.rpc('t_app_set', { p_id: id, p_status: st, p_note: note });
  H.counts(true);
  const a = H.apps.find(z => z.id === id); if(a){ a.status = st; a.admin_note = note; a.handled_by = CI.myName(); a.handled_at = new Date().toISOString(); }
}
H.appSave = async id => {
  try{ await setApp(id, $('#ap-s-' + id).value, $('#ap-n-' + id).value.trim()); CI.toast(CI.t('hb.saved'), 'ok'); H.draw(); }catch(e){ CI.toast(e.message, 'err'); }
};
H.appDel = async id => {
  if(!(await CI.confirm(T('delQ', { id }), { danger: true }))) return;
  try{ await H.rpc('t_app_delete', { p_id: id }); H.apps = H.apps.filter(a => a.id !== id); H.draw(); }catch(e){ CI.toast(e.message, 'err'); }
};

/* ---- Arizadan guruhga bir bosishda ---- */
H.appEnroll = id => {
  const a = (H.apps || []).find(z => z.id === id); if(!a) return;
  const gs = G.mine(false); if(!gs.length) return CI.toast(CI.t('g.none'), 'err');
  // Ariza darajasiga mos guruhni oldindan tanlash (masalan «HSK 1» → nomida HSK1/HSK 1 bo'lgan guruh)
  const want = a.test_level != null ? [null, String(Math.max(1, a.test_level))] : String(a.level && !/bilmay/i.test(a.level) ? a.level : (/noldan/i.test(a.studied || '') ? 'HSK 1' : a.target || '')).match(/hsk\s*([1-6])/i);
  const pre = want ? (gs.find(([, g]) => new RegExp('hsk\\s*-?\\s*' + want[1], 'i').test(g.name)) || [])[0] : null;
  CI.modal({ title: '➕ ' + T('enroll'), html: `
    <label>${T('enrollName')}</label><input id="en-name" maxlength="80" value="${esc(a.name)}">
    <label>${T('enrollGroup')}</label><select id="en-g">${gs.map(([gid, g]) => `<option value="${gid}" ${gid === pre ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select>
    <p class="muted mt" style="font-size:13px">${T('enrollHint')}</p>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '➕ ' + T('enroll'), cls: 'btn-brand', keep: true, fn: (close, bg) => { go(close, bg); return false; } }] });
  async function go(close, bg){
    const name = $('#en-name', bg).value.trim().replace(/\s+/g, ' '), gid = $('#en-g', bg).value;
    if(name.length < 2) return CI.toast(CI.t('g.e.students'), 'err');
    try{
      bg.querySelectorAll('.m-act button').forEach(b => b.disabled = true);
      await G.addStudents(gid, [name]);
      const st = (G.lastAdded || [])[0]; if(!st) throw new Error('?');
      const gname = (G.groups[gid] || {}).name || '';
      await setApp(id, 'enrolled', ((a.admin_note ? a.admin_note + ' · ' : '') + gname + ' · ' + st.code).slice(0, 500)).catch(() => {});
      close(); H.draw(); showMsg(a, st, gid);
    }catch(e){ bg.querySelectorAll('.m-act button').forEach(b => b.disabled = false); CI.toast(CI.errMsg(e), 'err'); }
  }
};
function showMsg(a, st, gid){
  const lang = ['uz', 'ru', 'en', 'zh'].includes(a.lang) ? a.lang : 'uz';
  const tr = (k, v) => { let s = (CI.D[lang] || {})['ha.' + k] || CI.D.uz['ha.' + k] || k; if(v) s = s.replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m); return s; };
  const msg = tr('welcome', { name: st.name, group: (G.groups[gid] || {}).name || '', code: st.code, portal: G.portalLink(gid), hsk: CI.siteRoot() + 'hsk-xotira/', inst: (CI.D[lang] || CI.D.uz)['inst.name'] || CI.t('inst.name') });
  const tg = a.tg ? String(a.tg).replace(/^@/, '').replace(/[^\w]/g, '') : '';
  const phone = String(a.phone || '').replace(/[^\d+]/g, '');
  CI.modal({ title: '✅ ' + T('enrolledT'), wide: true, html: `<p>${T('enrolled', { name: '<b>' + esc(st.name) + '</b>', group: '<b>' + esc((G.groups[gid] || {}).name || '') + '</b>', code: '<b class="code">' + esc(st.code) + '</b>' })}</p>
    <label>${T('msgTitle')} <span class="muted" style="font-weight:400">(${lang.toUpperCase()})</span></label><textarea id="en-msg" rows="9" style="width:100%">${esc(msg)}</textarea>
    <p class="muted" style="font-size:13px">${T('msgHint')}</p>
    <div class="flex mt" style="flex-wrap:wrap"><button class="btn-brand btn-sm" id="en-copy">📋 ${T('copyMsg')}</button>
      ${tg ? `<a class="btn btn-ghost btn-sm" href="https://t.me/${esc(tg)}" target="_blank" rel="noopener">✈️ ${T('openTg', { tg: '@' + esc(tg) })}</a>` : ''}
      ${phone ? `<a class="btn btn-ghost btn-sm" id="en-sms" href="#">💬 SMS</a>` : ''}
      <button class="btn-ghost btn-sm" onclick="CI.G.printCodes('${gid}')">🖨 ${CI.t('g.print')}</button></div>` });
  $('#en-copy').onclick = e => CI.copy($('#en-msg').value, e.currentTarget);
  const sms = $('#en-sms'); if(sms) sms.onclick = e => { e.preventDefault(); location.href = 'sms:' + phone + '?body=' + encodeURIComponent($('#en-msg').value); };
}

H.appsXl = () => {
  const keys = LK.filter(k => k !== 'lang');
  const rows = [['#', T('date'), CI.t('hb.student'), T('status'), T('tstRes')].concat(keys.map(k => k==='email'?editText('email'):T('l.' + k)), [T('adminNote')])];
  (H.apps || []).forEach(a => rows.push([a.id, fmt(a.created_at), a.name, T('st.' + a.status), tLevel(a)].concat(keys.map(k => ansTr(k, a[k]) || ''), [a.admin_note || ''])));
  CI.downloadXlsx(CI.safeName(T('sheet')) + '_' + CI.dayKey() + '.xlsx', [{ name: T('sheet'), rows, cols: [5, 16, 24, 14, 16, 16, 28, 8, 14, 12, 14, 14, 14, 12, 22, 14, 14, 14, 30, 30] }]);
};
const FL = k => FORM() + (k === 't' ? '?test=1' : k === '0' ? '?test=0' : '');
H.qrDl = async k => { const png = await CI.qrPng(FL(k), 1024); const a = document.createElement('a'); a.href = png; a.download = 'ariza-QR' + (k === 't' ? '-test' : k === '0' ? '-testsiz' : '') + '.png'; a.click(); };
H.qrPrint = k => {
  const w = window.open('', '_blank'); if(!w) return;
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(T('form'))}</title><style>body{font-family:Inter,Arial,sans-serif;text-align:center;padding:40px}h1{font-size:40px;margin:0 0 6px}h2{font-weight:500;color:#555;margin:0 0 24px}.q{width:420px;height:420px;margin:0 auto}.q svg{width:100%;height:100%}p{font-size:20px}</style>
    <h1>${esc(T('posterH'))}</h1><h2>${esc(CI.t('inst.name'))}</h2><div class="q">${CI.qrSvg(FL(k), { margin: 1 })}</div>
    <p>${esc(T('posterP'))}</p>${k === 't' ? `<p>🧪 ${esc(T('posterT'))}</p>` : ''}<p style="font-size:14px;color:#777">${esc(FL(k))}</p><script>setTimeout(()=>print(),300)<\/script>`);
  w.document.close();
};

/* ================================================================ PROMOKODLAR + A'LOCHILAR */
const TAGS = ['bayram', 'yangiyil', 'navruz', 'hsk', 'chellenj', 'kanal', 'mustaqillik', '8mart', 'bahor'];
const KINDS = ['bones', 'xp', 'box', 'item', 'badge'];
const KIC = { bones: '🦴', xp: '⭐', box: '📦', item: '👕', badge: '🏅' };
const ITEMS = ['laurel', 'star', 'trophy', 'bg_gold', 'fur_gold', 'emperor'];
const ITEM_UZ = { laurel: 'Dafna gulchambari', star: 'Laoshi yulduzi', trophy: 'Chempion kubogi', bg_gold: 'Oltin nur', fur_gold: 'Oltin rang', emperor: 'Imperator toji 皇冠' };
H.promos = null; H.honor = null;
H.drawPromo = async body => {
  body.innerHTML = `<div class="card"><h2 style="margin-top:0">🏆 ${T('honor')}</h2>
      <p class="muted" style="margin-top:4px">${T('honorHint')}</p>
      <div id="hn-box"><p class="muted">${CI.t('hb.load')}</p></div></div>
    <div class="card"><div class="flex" style="justify-content:space-between"><h2 style="margin:0">🎟 ${T('promos')}</h2><button class="btn-brand btn-sm" onclick="HB.promoEdit()">➕ ${T('pNew')}</button></div>
      <p class="muted" style="margin-top:6px">${T('promoHint')}</p>
      <div id="pr-list"><p class="muted">${CI.t('hb.load')}</p></div></div>`;
  try{
    const [hn, pr] = await Promise.all([H.rpc('t_honor', {}), H.promos ? Promise.resolve(H.promos) : H.rpc('t_promos', {})]);
    H.honor = hn; H.promos = pr; drawHonor(); drawPromos();
  }catch(e){ $('#hn-box').innerHTML = errBox(e); $('#pr-list').innerHTML = ''; }
};
function drawHonor(){
  const h = H.honor; const b = $('#hn-box'); if(!b || !h) return;
  b.innerHTML = `<div class="flex" style="gap:14px;flex-wrap:wrap;align-items:center">
      <label class="chk" style="margin:0"><input type="checkbox" ${h.on ? 'checked' : ''} onchange="HB.honorSet({p_on:this.checked})"> ${T('honorAuto')}</label>
      <label style="margin:0;display:flex;gap:6px;align-items:center">${T('honorPer')} <select style="width:auto" onchange="HB.honorSet({p_top:+this.value})">${[1, 2, 3, 4, 5].map(n => `<option ${n === h.top ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn-p btn-sm" onclick="HB.honorPost()" ${h.preview ? '' : 'disabled'}>📣 ${T('honorPost')}</button></div>
    <div class="mt"><b style="font-size:13px">${T('honorPrev')}</b><div class="honor-pre mt">${h.preview ? h.preview.replace(/\n/g, '<br>') : esc(T('honorEmpty'))}</div></div>`;
}
H.honorSet = async args => { try{ H.honor = await H.rpc('t_honor', args); drawHonor(); CI.toast(CI.t('hb.saved'), 'ok'); }catch(e){ CI.toast(e.message, 'err'); } };
H.honorPost = async () => {
  if(!(await CI.confirm(T('honorPostQ')))) return;
  try{ H.honor = await H.rpc('t_honor', { p_post: true }); drawHonor(); CI.toast('📣 ' + T('queued'), 'ok'); }catch(e){ CI.toast(e.message, 'err'); }
};
const kindTxt = p => KIC[p.kind] + ' ' + (p.kind === 'item' ? T('i.' + p.item) : p.kind === 'badge' ? T('k.badge') : p.kind === 'box' ? T('k.box') : (p.amount || 0) + ' ' + T('k.' + p.kind));
const kindUz = p => p.kind === 'item' ? '👕 ' + (ITEM_UZ[p.item] || p.item) : p.kind === 'badge' ? '🏅 nishon' : p.kind === 'box' ? '📦 Sirli quti' : (p.kind === 'xp' ? '⭐ ' + (p.amount || 0) + ' XP' : '🦴 ' + (p.amount || 0) + ' suyak');
function drawPromos(){
  const b = $('#pr-list'); if(!b) return;
  const now = Date.now();
  b.innerHTML = (H.promos || []).length ? `<div class="tbl"><table><thead><tr><th>${T('pCode')}</th><th>${T('pTags')}</th><th>${T('pGift')}</th><th>${T('pUsed')}</th><th>${T('pUntil')}</th><th>${T('status')}</th><th></th></tr></thead><tbody>
    ${H.promos.map(p => { const exp = p.ends_at && new Date(p.ends_at).getTime() < now; const full = p.max_uses && p.uses >= p.max_uses;
      return `<tr><td><b style="font-family:ui-monospace,monospace;letter-spacing:1px">${esc(p.code)}</b></td><td>${(p.tags || []).map(x => '#' + esc(x)).join(' ')}</td>
      <td>${esc(kindTxt(p))}${p.badge ? '<br><small>' + esc(p.badge) + '</small>' : ''}</td><td>${p.uses}${p.max_uses ? ' / ' + p.max_uses : ''}</td>
      <td>${p.ends_at ? fmt(p.ends_at) : '∞'}</td><td>${!p.active ? CI.pill('p-gray', T('pOff')) : exp ? CI.pill('p-gray', T('pExp')) : full ? CI.pill('p-yellow', T('pLimit')) : CI.pill('p-green', T('pOn'))}</td>
      <td class="nowrap"><button class="btn-ghost btn-xs" title="${esc(T('pPost'))}" onclick="HB.promoPost(${CI.jsq(p.code)})">📣</button><button class="btn-ghost btn-xs" title="${esc(CI.t('c.edit'))}" onclick="HB.promoEdit(${CI.jsq(p.code)})">✏️</button><button class="btn-ghost btn-xs" title="${esc(CI.t('c.delete'))}" onclick="HB.promoDel(${CI.jsq(p.code)})">🗑</button></td></tr>`; }).join('')}</tbody></table></div>` : `<p class="muted center">${T('pNone')}</p>`;
}
const genCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
H.promoEdit = code => {
  const p = (H.promos || []).find(z => z.code === code) || { code: '', tags: ['bayram'], kind: 'bones', amount: 50, active: true };
  const tags = new Set(p.tags || []);
  const dt = s => s ? new Date(new Date(s).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  const m = CI.modal({ title: code ? '✏️ ' + esc(code) : '🎟 ' + T('pNew'), html: `
    <label>${T('pCodeL')}</label><div class="flex"><input id="pe-code" value="${esc(p.code)}" ${code ? 'readonly' : ''} maxlength="24" style="font-family:ui-monospace,monospace;letter-spacing:2px;text-transform:uppercase;flex:1" placeholder="YANGIYIL2027">${code ? '' : `<button class="btn-ghost btn-sm" id="pe-gen">🎲</button>`}</div>
    <label>${T('pTags')}</label><div class="tagchips" id="pe-tags">${TAGS.map(x => `<button type="button" data-t="${x}" class="${tags.has(x) ? 'on' : ''}">#${x}</button>`).join('')}</div>
    <input id="pe-tag2" class="mt" placeholder="${esc(T('pTagsPh'))}" value="${esc([...tags].filter(x => !TAGS.includes(x)).join(', '))}">
    <div class="grid2"><div><label>${T('pKind')}</label><select id="pe-kind">${KINDS.map(k => `<option value="${k}" ${k === p.kind ? 'selected' : ''}>${KIC[k]} ${T('k.' + k)}</option>`).join('')}</select></div>
      <div id="pe-amw"><label>${T('pAmount')}</label><input id="pe-am" type="number" min="1" max="1000" value="${p.amount || 50}"></div>
      <div id="pe-itw"><label>${T('pItem')}</label><select id="pe-it">${ITEMS.map(k => `<option value="${k}" ${k === p.item ? 'selected' : ''}>${T('i.' + k)}</option>`).join('')}</select></div></div>
    <label>${T('pBadge')}</label><input id="pe-badge" maxlength="36" value="${esc(p.badge || '')}" placeholder="🎄 Yangi yil 2027">
    <label>${T('pMsg')}</label><input id="pe-msg" maxlength="200" value="${esc(p.msg || '')}" placeholder="Yangi yilingiz bilan! 新年快乐！">
    <div class="grid2"><div><label>${T('pMax')}</label><input id="pe-max" type="number" min="0" value="${p.max_uses || ''}"></div>
      <div><label>${T('pEnd')}</label><input id="pe-end" type="datetime-local" value="${dt(p.ends_at)}"></div></div>
    <label class="chk mt"><input type="checkbox" id="pe-act" ${p.active !== false ? 'checked' : ''}> ${T('pOn')}</label>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '💾 ' + CI.t('c.save'), cls: 'btn-brand', keep: true, fn: (close) => { save(close); return false; } }] });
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
    if(!/^[A-Z0-9_-]{3,24}$/.test(body.code)) return CI.toast(T('pBadCode'), 'err');
    try{ await H.rpc('t_promo_save', { p: body }); H.promos = await H.rpc('t_promos', {}); drawPromos(); close(); CI.toast(CI.t('hb.saved'), 'ok');
      // Yangi promokod: kanalga e'lon oynasi darrov ochiladi (rasm + matn, ko'rinishi bilan)
      if(!code && body.active && H.promos.some(z => z.code === body.code)) setTimeout(() => H.promoPost(body.code), 250); }catch(e){ CI.toast(e.message, 'err'); }
  }
};
H.promoDel = async code => {
  if(!(await CI.confirm(T('pDelQ', { code: esc(code) }), { danger: true }))) return;
  try{ await H.rpc('t_promo_delete', { p_code: code }); H.promos = H.promos.filter(p => p.code !== code); drawPromos(); }catch(e){ CI.toast(e.message, 'err'); }
};
/* 📣 Promokodni kanalga: rasm + matn bitta postda. Ko'rinish (preview) doim yoqiq — matnni o'zgartirsangiz rasm ham yangilanadi */
function promoCard(p, cv){
  const W = 1200, Hh = 675, c = cv.getContext('2d'); cv.width = W; cv.height = Hh;
  const g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#c8102e'); g.addColorStop(1, '#7a0a1c'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
  c.globalAlpha = .08; c.fillStyle = '#fff'; c.font = '900 420px serif'; c.textAlign = 'right'; c.fillText('礼', W - 20, Hh - 40); c.globalAlpha = 1;
  c.fillStyle = '#ffd166'; c.textAlign = 'left'; c.font = '800 44px system-ui,sans-serif'; c.fillText("🎁 Sovg'a kodi · 礼物码", 70, 110);
  const code = p.code; let fs = 150; c.font = '900 ' + fs + 'px ui-monospace,Menlo,monospace'; while (c.measureText(code).width > W - 220 && fs > 60){ fs -= 8; c.font = '900 ' + fs + 'px ui-monospace,Menlo,monospace'; }
  const cw = c.measureText(code).width, bx = 70, by = 160, bh = fs + 70;
  c.fillStyle = 'rgba(255,255,255,.96)'; c.beginPath(); c.roundRect ? c.roundRect(bx, by, cw + 90, bh, 28) : c.rect(bx, by, cw + 90, bh); c.fill();
  c.setLineDash([14, 10]); c.strokeStyle = '#c8102e'; c.lineWidth = 5; c.stroke(); c.setLineDash([]);
  c.fillStyle = '#c8102e'; c.fillText(code, bx + 45, by + bh / 2 + fs * .36);
  c.fillStyle = '#fff'; c.font = '700 46px system-ui,sans-serif'; c.fillText(kindUz(p) + (p.badge ? ' + ' + p.badge : ''), 70, by + bh + 80);
  c.font = '500 34px system-ui,sans-serif'; c.fillStyle = '#ffe9ec';
  const sub = [p.max_uses ? 'Faqat birinchi ' + p.max_uses + ' kishi uchun!' : '', p.ends_at ? (d => '⏰ ' + [d.getDate(), d.getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' gacha')(new Date(p.ends_at)) : ''].filter(Boolean).join('   ·   ');
  if (sub) c.fillText(sub, 70, by + bh + 135);
  c.font = '600 30px system-ui,sans-serif'; c.fillStyle = '#ffd166'; c.fillText("HSK Xotira → 🎁 Sovg'alarim → Promokod", 70, Hh - 50);
  c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText('@xiaogou_hsk', W - 60, Hh - 50);
}
H.promoPost = code => {
  const p = (H.promos || []).find(z => z.code === code); if(!p) return;
  // Kanal o'zbek tilida — e'lon matni o'zbekcha (tahrirlash mumkin)
  const def = `🎁 Sovg'a kodi!\n\nHSK Xotira'ni oching → 🎁 Sovg'alarim → «Promokod» ga yozing:\n\n👉 ${p.code} 👈\n\nSovg'a: ${kindUz(p)}${p.badge ? ' + ' + p.badge : ''}${p.max_uses ? '\nFaqat birinchi ' + p.max_uses + ' kishi uchun!' : ''}${p.ends_at ? '\n⏰ ' + new Date(p.ends_at).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' gacha' : ''}${p.msg ? '\n\n' + p.msg : ''}`;
  const m = CI.modal({ title: '📣 ' + T('pPost'), html: `<p class="muted">${T('pPostHint')}</p>
    <div class="pp-wrap"><div class="pp-ed"><label class="chk"><input type="checkbox" id="pp-img" checked> 🖼 Rasm bilan yuborish</label>
      <textarea id="pp-tx" rows="11" style="width:100%">${esc(def)}</textarea><div class="muted" id="pp-n" style="font-size:12px;text-align:right"></div></div>
    <div class="pp-pv"><div class="muted" style="font-size:12px;margin-bottom:4px">👁 Kanalda shunday ko'rinadi</div><div class="tgpost"><canvas id="pp-cv"></canvas><div class="tgtx" id="pp-pvtx"></div><div class="tgbtn">🎁 Kodni kiritish</div></div></div></div>`,
    actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost' }, { label: '📣 ' + T('send'), cls: 'btn-brand', keep: true, fn: (close) => { send(close); return false; } }] });
  const el = m.el, cv = $('#pp-cv', el), tx = $('#pp-tx', el), img = $('#pp-img', el);
  promoCard(p, cv);
  const upd = () => { const n = tx.value.trim().length, lim = img.checked ? 1024 : 3500; $('#pp-pvtx', el).textContent = tx.value; cv.style.display = img.checked ? '' : 'none';
    const nb = $('#pp-n', el); nb.textContent = n + ' / ' + lim; nb.style.color = n > lim ? '#c8102e' : ''; };
  tx.oninput = upd; img.onchange = upd; upd();
  let busy = false;
  async function send(close){
    if (busy) return; const t = tx.value.trim(), lim = img.checked ? 1024 : 3500;
    if (t.length < 5) return CI.toast(T('pPostHint'), 'err');
    if (t.length > lim) return CI.toast('Matn juda uzun: ' + t.length + ' / ' + lim + (img.checked ? ' (rasm izohi uchun Telegram cheklovi)' : ''), 'err');
    busy = true;
    try { const b64 = img.checked ? cv.toDataURL('image/jpeg', .88).split(',')[1] : null;
      await H.rpc('t_promo_post', { p_code: code, p_text: t, p_img: b64, p_preview: true }); CI.toast('📣 ' + T('queued'), 'ok'); close(); }
    catch (e) { CI.toast(e.message, 'err'); } finally { busy = false; }
  }
};

/* ================================================================ ZAXIRA NUSXA */
H.drawBackup = async body => {
  body.innerHTML = `<div class="card"><h2 style="margin-top:0">🗄 ${T('bk.title')}</h2><p class="muted">${T('bk.hint')}</p><div id="bk-box"><p class="muted">${CI.t('hb.load')}</p></div></div>
    <div class="card" id="rt-box"><h2 style="margin-top:0;font-size:17px">🧪 ${T('rt.title')}</h2><p class="muted">${CI.t('hb.load')}</p></div>
    <div class="card"><h2 style="margin-top:0;font-size:17px">🔑 ${T('bk.setup')}</h2><ol style="line-height:1.75;padding-left:20px;margin:6px 0">${[1, 2, 3, 4, 5].map(i => `<li>${T('bk.s' + i)}</li>`).join('')}</ol>
      <p class="muted" style="font-size:13px">${T('bk.safe')}</p></div>
    <div class="card"><h2 style="margin-top:0;font-size:17px">♻️ ${T('bk.restore')}</h2><p class="muted" style="margin:0">${T('bk.restoreHint')}</p></div>
    <div class="card"><h2 style="margin-top:0;font-size:17px">⬇ ${({uz:"Qo'lda zaxira (Firebase: testlar, guruhlar, davomat)",ru:'Ручная копия (Firebase)',en:'Manual backup (Firebase)',zh:'手动备份（Firebase）'})[CI.lang] || "Qo'lda zaxira"}</h2>
      <p class="muted">${({uz:"JSON faylni yuklab olish, fayldan tiklash va eski «Laoshi Test» zaxirasini import qilish.",ru:'Скачать JSON, восстановить из файла, импорт старой копии.',en:'Download JSON, restore from file, import old backup.',zh:'下载JSON、从文件恢复、导入旧备份。'})[CI.lang] || ''}</p>
      <a class="btn btn-ghost" href="../laoshi/#backup">${({uz:'Ochish',ru:'Открыть',en:'Open',zh:'打开'})[CI.lang] || 'Ochish'} →</a></div>`;
  const draw = r => {
    const l = r.last;
    const fbOk = l && l.firebase === 'ok';
    $('#bk-box').innerHTML = `<div class="hb-kpis">
        <div class="hb-kpi"><b style="font-size:18px">${l ? fmt(l.at) : '—'}</b><small>${T('bk.last')}</small></div>
        <div class="hb-kpi"><b style="font-size:18px">${l ? (l.ok ? '✅' : '❌') + ' ' + (l.bytes ? Math.round(l.bytes / 1024) + ' KB' : '') : '—'}</b><small>${T('bk.state')}</small></div>
        <div class="hb-kpi"><b style="font-size:18px">${l ? (fbOk ? '✅ ' + T('bk.full') : '⚠️ ' + T('bk.partial')) : '—'}</b><small>Firebase</small></div></div>
      ${l && l.error ? `<div class="note red">${esc(l.error === 'no_admin_chat' ? T('bk.noChat') : l.error)}</div>` : ''}
      ${!r.linked ? `<div class="note">${T('bk.noChat')}</div>` : ''}
      <div class="flex mt"><button class="btn-brand" id="bk-now">📤 ${T('bk.now')}</button><span class="muted" style="font-size:13px">${T('bk.when')}</span></div>`;
    $('#bk-now').onclick = async e => {
      const btn = e.currentTarget; btn.disabled = true;
      try{ await H.rpc('t_backup', { p_now: true }); CI.toast('📤 ' + T('bk.sent'), 'ok'); setTimeout(() => H.rpc('t_backup', {}).then(draw).catch(() => {}), 9000); }
      catch(err){ CI.toast(err.message, 'err'); btn.disabled = false; }
    };
  };
  try{ draw(await H.rpc('t_backup', {})); }catch(e){ $('#bk-box').innerHTML = errBox(e); }
  drawRestore();
};
/* 🧪 Zaxiradan tiklash sinovi: har oy 2-sanada server oxirgi zaxirani Telegram'dan olib, haqiqatan tiklab ko'radi */
async function drawRestore(){
  const box = $('#rt-box'); if(!box) return;
  const show = r => {
    if(!$('#rt-box')) return;
    box.innerHTML = `<div class="flex" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0;font-size:17px">🧪 ${T('rt.title')}</h2><button class="btn btn-sm" id="rt-now">▶ ${T('rt.now')}</button></div>
      <p class="muted" style="font-size:13px">${T('rt.hint')}</p>` +
      (!r ? `<div class="note yellow">${T('rt.never')}</div>` :
      `<div class="note ${r.ok ? 'green' : 'red'}"><b>${r.ok ? '✅ ' + T('rt.ok') : '🚨 ' + T('rt.bad')}</b> · ${T('rt.at', { t: fmt(r.at), b: r.backup_at ? fmt(r.backup_at) : '—' })}</div>
      <table class="tbl" style="margin-top:8px">${(r.checks || []).map(c => `<tr><td style="width:28px">${c.ok ? '✅' : '❌'}</td><td><b>${esc(c.name)}</b><div class="muted" style="font-size:12.5px">${esc(c.msg)}</div></td></tr>`).join('')}</table>
      ${r.tables && Object.keys(r.tables).length ? `<details class="mt"><summary class="muted">${T('rt.tables')}</summary><table class="tbl" style="margin-top:6px"><tr><th></th><th>${T('rt.inBackup')}</th><th>${T('rt.restored')}</th><th>${T('rt.nowCol')}</th></tr>
        ${Object.entries(r.tables).sort((a, b) => b[1].backup - a[1].backup).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.backup}</td><td>${x.restored === x.backup ? '✅ ' : '❌ '}${x.restored}</td><td class="muted">${x.now ?? '—'}</td></tr>`).join('')}</table></details>` : ''}`);
    $('#rt-now').onclick = async e => { e.currentTarget.disabled = true; e.currentTarget.textContent = '⏳ ' + T('rt.running');
      try{ const before = r && r.at; await H.rpc('t_restore_test', { p_now: true });
        for(let i = 0; i < 30; i++){ await new Promise(z => setTimeout(z, 4000)); const x = await H.rpc('t_restore_test', {}); if(x && x.at !== before){ show(x); return; } }
        show(await H.rpc('t_restore_test', {})); }catch(err){ CI.toast(err.message, 'err'); show(r); } };
  };
  try{ show(await H.rpc('t_restore_test', {})); }catch(e){ box.innerHTML = `<h2 style="margin-top:0;font-size:17px">🧪 ${T('rt.title')}</h2>` + errBox(e); }
}

/* ================================================================ 📜 AMALLAR TARIXI (o'chirib bo'lmaydigan jurnal) */
const AU_CAT = [['', 'all'], ['test.', 'test'], ['group.', 'group'], ['pay.', 'pay'], ['att.', 'att'], ['teacher.', 'teacher'], ['auth.', 'auth'], ['backup.', 'backup'], ['trash.', 'trash'], ['db.', 'db']];
H.drawAudit = async body => {
  H.au = H.au || { days: 30, cat: '', q: '' };
  body.innerHTML = `<div class="card"><div class="flex" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0">📜 ${T('au.title')}</h2>
      <span class="flex" style="gap:6px"><a class="btn btn-ghost btn-sm" href="../laoshi/#logs">🧾 ${({uz:'Sayt amallari (Firebase)',ru:'Действия на сайте',en:'Site actions',zh:'网站操作'})[CI.lang] || 'Firebase'}</a><button class="btn-ghost btn-sm" id="au-ver">🔒 ${T('au.verify')}</button></span></div>
    <p class="muted" style="font-size:13px">${T('au.hint')}</p><div id="au-vres"></div>
    <div class="flex mt" style="flex-wrap:wrap;gap:8px">
      <select id="au-cat" style="max-width:220px">${AU_CAT.map(([v, k]) => `<option value="${v}" ${H.au.cat === v ? 'selected' : ''}>${T('au.cat.' + k)}</option>`).join('')}</select>
      <select id="au-days" style="max-width:150px">${[1, 7, 30, 90, 365].map(d => `<option value="${d}" ${H.au.days === d ? 'selected' : ''}>${T('au.days', { n: d })}</option>`).join('')}</select>
      <input id="au-q" placeholder="🔍 ${T('au.search')}" value="${esc(H.au.q)}" style="flex:1;min-width:160px"></div></div>
    <div class="card" id="au-list"><p class="muted">${CI.t('hb.load')}</p></div>`;
  const load = async () => {
    H.au = { cat: $('#au-cat').value, days: +$('#au-days').value, q: $('#au-q').value.trim() };
    const box = $('#au-list'); box.innerHTML = `<p class="muted">${CI.t('hb.load')}</p>`;
    try{
      const rows = await H.rpc('t_audit_list', { p_days: H.au.days, p_action: H.au.cat || null, p_q: H.au.q || null, p_limit: 1000 });
      if(!rows.length){ box.innerHTML = `<p class="muted">${T('au.empty')}</p>`; return; }
      const lab = a => { const k = 'ha.au.a.' + a; const v = CI.t(k); return v !== k ? v : a; };
      const det = d => { if(!d) return ''; const o = Object.assign({}, d); ['clientAt', 'page', 'groupId', 'testId', 'note'].forEach(k => delete o[k]);
        const parts = Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v));
        return [d.note, parts.join(' · ')].filter(Boolean).join(' — '); };
      let lastDay = '';
      box.innerHTML = `<p class="muted" style="font-size:12.5px;margin-top:0">${T('au.count', { n: rows.length })}</p><div class="tbl au-tbl"><table>` + rows.map(r => {
        const d = new Date(r.at), loc = LOC[CI.lang] || 'uz-UZ', p2 = n => String(n).padStart(2, '0'), day = p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear();
        const head = day !== lastDay ? `<tr class="au-day"><td colspan="4" style="background:#f6f6f6;font-weight:700">${esc(day)}</td></tr>` : ''; lastDay = day;
        return head + `<tr class="au-row"><td class="muted nowrap">${d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', hour12: false })}</td>
          <td><b>${esc(lab(r.action))}</b> <span class="au-src">${r.src === 'db' ? '🛢 ' + T('au.srcDb') : '🌐 ' + T('au.srcWeb')}</span><div class="au-det">${esc(det(r.details))}</div></td>
          <td>${esc(r.target || '')}${r.grp ? `<div class="muted" style="font-size:12px">👥 ${esc(r.grp)}</div>` : ''}</td>
          <td class="muted nowrap">${esc(r.teacher_name || '—')}</td></tr>`; }).join('') + `</table></div>`;
    }catch(e){ box.innerHTML = errBox(e); }
  };
  ['au-cat', 'au-days'].forEach(id => ($('#' + id).onchange = load));
  let tm; $('#au-q').oninput = () => { clearTimeout(tm); tm = setTimeout(load, 400); };
  $('#au-ver').onclick = async e => { const btn = e.currentTarget; btn.disabled = true;
    try{ const v = await H.rpc('t_audit_verify', {});
      $('#au-vres').innerHTML = v.ok ? `<div class="note green">🔒 ${T('au.verOk', { n: v.n })}</div>` : `<div class="note red">⚠️ ${T('au.verBad', { id: v.broken_id })}</div>`; }
    catch(err){ CI.toast(err.message, 'err'); } btn.disabled = false; };
  load();
};

/* ================================================================ LIMITLAR (bepul tariflar) */
H.drawLimits = async (body, fresh) => {
  const kb = b => b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round((b || 0) / 1024) + ' KB';
  const bar = (label, used, lim, fmtF, sub) => { const p = lim ? Math.min(100, used * 100 / lim) : 0, c = p >= 95 ? '#d32f2f' : p >= 80 ? '#e0a100' : '#1a8a5a';
    return `<div style="margin:12px 0"><div class="flex" style="justify-content:space-between"><b>${label}</b><span>${fmtF(used)} / ${fmtF(lim)} · <b style="color:${c}">${p.toFixed(p < 10 ? 1 : 0)}%</b></span></div>
      <div style="height:10px;border-radius:6px;background:#eee;overflow:hidden;margin-top:6px"><i style="display:block;height:100%;width:${Math.max(p, 0.5)}%;background:${c}"></i></div>${sub ? `<div class="muted" style="font-size:12.5px;margin-top:4px">${sub}</div>` : ''}</div>`; };
  body.innerHTML = `<div class="card"><div class="flex" style="justify-content:space-between"><h2 style="margin:0">📈 ${T('lm.title')}</h2><button class="btn-ghost btn-sm" id="lm-re">${T('lm.refresh')}</button></div>
    <p class="muted">${T('lm.hint')}</p></div><div class="card" id="lm-sb"><h3 style="margin-top:0">🟢 ${T('lm.sb')}</h3><p class="muted">${CI.t('hb.load')}</p></div>
    <div class="card" id="lm-fb"><h3 style="margin-top:0">🔥 ${T('lm.fb')}</h3><p class="muted">${CI.t('hb.load')}</p></div>`;
  $('#lm-re').onclick = () => H.drawLimits(body, true);
  const LP = H.rpc('t_limits', {});
  LP.then(r => {
    $('#lm-sb').innerHTML = `<h3 style="margin-top:0">🟢 ${T('lm.sb')}</h3>` + bar(T('lm.db'), r.db_bytes, r.db_limit, kb) + bar(T('lm.files'), r.storage_bytes, r.storage_limit, kb) +
      `<p class="muted" style="font-size:13px">${T('lm.students', { n: r.students, a: r.active7, q: r.queue_pending })}</p>
      <details><summary class="muted">${T('lm.top')}</summary><table class="tbl" style="margin-top:6px">${r.tables.map(x => `<tr><td>${esc(x.name)}</td><td style="text-align:right">${kb(x.bytes)}</td><td class="muted" style="text-align:right">${x.rows}</td></tr>`).join('')}</table></details>`;
  }).catch(e => { $('#lm-sb').innerHTML += `<div class="note red">${esc(e.message || e)}</div>`; });
  try {
    const idToken = await firebase.auth().currentUser.getIdToken();
    const r = await L_gas({ action: 'usage', idToken, fresh: !!fresh });
    const box = $('#lm-fb'); if(!box) return;
    if(!r || !r.ok){ const er = String(r && r.error || '');
      // Bepul (Spark) tarifda Cloud Monitoring ishlamaydi — saqlangan hajmni zaxira nusxadan olamiz
      const bk = await LP.then(x => x.backup).catch(() => null);
      const con = 'https://console.firebase.google.com/project/' + ((CI.cfg.firebase || {}).projectId || 'laoshi-zhuli') + '/database/usage';
      box.innerHTML = `<h3 style="margin-top:0">🔥 ${T('lm.fb')}</h3>` +
        (bk && bk.fbBytes ? bar(T('lm.stored'), bk.fbBytes, 1073741824, kb, T('lm.fromBackup', { t: new Date(bk.at).toLocaleString() })) : '') +
        `<div class="note ${/billing|monitoring_denied/i.test(er) ? 'blue' : 'yellow'}">${/billing|monitoring_denied/i.test(er) ? T('lm.noBilling') : /monitoring_denied/.test(er) ? T('lm.noMon') : /401|token|SERVICE_ACCOUNT/i.test(er) ? T('lm.noSa') : esc(er)}</div>
        <a class="btn-ghost btn-sm mt" href="${con}" target="_blank" rel="noopener">📊 ${T('lm.console')}</a>`; return; }
    const n = x => String(Math.round(x));
    box.innerHTML = `<h3 style="margin-top:0">🔥 ${T('lm.fb')}</h3>` + bar(T('lm.stored'), r.storageBytes, r.limits.storageBytes, kb) +
      bar(T('lm.down'), r.sentBytesMonth, r.limits.sentBytesMonth, kb, T('lm.day', { v: kb(r.sentBytesDay) })) +
      bar(T('lm.conn'), r.connMax24h, r.limits.conn, n) + bar(T('lm.load'), (r.loadMax24h || 0) * 100, 100, v => Math.round(v) + '%') +
      `<p class="muted" style="font-size:12.5px">${T('lm.at', { t: new Date(r.at).toLocaleString() })}</p>`;
  } catch(e) { const box = $('#lm-fb'); if(box) box.innerHTML += `<div class="note red">${esc(e.message || e)}</div>`; }
};
/* 🩺 Tizim holati — har kuni 07:50 (Toshkent) server o'zi tekshiradi; nosozlik bo'lsa admin Telegram'iga darhol yozadi */
H.drawHealth = body => { body.innerHTML = `<div class="card" id="lm-hc"><h3 style="margin-top:0">🩺 ${T('hc.title')}</h3><p class="muted">${CI.t('hb.load')}</p></div>`; drawHealth(); };
async function drawHealth(now){
  const box = $('#lm-hc'); if(!box) return;
  const show = h => {
    if(!$('#lm-hc')) return;
    const ago = h && h.at ? Math.round((Date.now() - Date.parse(h.at)) / 3600e3) : null;
    box.innerHTML = `<div class="flex" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h3 style="margin:0">🩺 ${T('hc.title')}</h3><button class="btn btn-sm" id="hc-now">🔄 ${T('hc.now')}</button></div>
      <p class="muted" style="font-size:13px">${T('hc.hint')}</p>` +
      (!h ? `<div class="note yellow">${T('hc.never')}</div>` :
      `<div class="note ${h.ok ? (h.warn ? 'yellow' : 'green') : 'red'}"><b>${h.ok ? (h.warn ? '🟡 ' + T('hc.warn') : '✅ ' + T('hc.ok')) : '🚨 ' + T('hc.bad')}</b> · ${T('hc.at', { t: new Date(h.at).toLocaleString() })}${ago > 30 ? ' — ⚠️ ' + T('hc.stale') : ''}</div>
      <table class="tbl" style="margin-top:8px">${(h.checks || []).map(c => `<tr><td style="width:28px">${c.ok ? (c.warn ? '🟡' : '✅') : '❌'}</td><td><b>${esc(T('hc.c.' + c.id))}</b><div class="muted" style="font-size:12.5px">${esc(c.msg)}</div></td><td class="muted" style="text-align:right;font-size:12px">${c.ms != null ? (c.ms / 1000).toFixed(1) + 's' : ''}</td></tr>`).join('')}</table>`);
    $('#hc-now').onclick = async e => { e.currentTarget.disabled = true; e.currentTarget.textContent = '⏳ ' + T('hc.running');
      try{ const before = h && h.at; await H.rpc('t_health', { p_now: true });
        for(let i = 0; i < 15; i++){ await new Promise(r => setTimeout(r, 3000)); const x = await H.rpc('t_health', {}); if(x && x.at !== before){ show(x); return; } }
        show(await H.rpc('t_health', {})); }catch(err){ CI.toast(err.message, 'err'); show(h); } };
  };
  try{ show(await H.rpc('t_health', {})); }catch(e){ box.innerHTML = `<h3 style="margin-top:0">🩺 ${T('hc.title')}</h3><div class="note red">${esc(e.message || e)}</div>`; }
}
/* Apps Script'ga so'rov (laoshi/core.js dagi L.gas bilan bir xil) */
async function L_gas(payload){
  const r = await fetch(CI.cfg.appsScriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  return r.json();
}
})();
