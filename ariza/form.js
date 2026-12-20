/* ============================================================================
   KURSGA YOZILISH — hali o'qishni boshlamaganlar uchun ochiq forma (kirish shart emas).
   Javob Supabase'dagi apply_submit() ga ketadi → admin Hisobotlar → Arizalar'da ko'radi
   va bir vaqtda admin Telegram botiga xabar keladi.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, esc = CI.esc, $ = CI.$;
const SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', SBK = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
const t = (k, v) => CI.t(k, v);

const OPT = window.ARIZA_OPT;
const LI = { uz: 1, ru: 2, en: 3, zh: 4 };
const lbl = o => o[LI[CI.lang] || 1];

CI.add({
uz:{ 'f.title':'Kursga yozilish', 'f.sub':"Xitoy tili kurslariga ariza qoldiring — 2 daqiqa. Biz siz bilan o'zimiz bog'lanamiz.",
  'f.s1':'Siz haqingizda', 'f.name':'Ism va familiya', 'f.phone':'Telefon raqami', 'f.phoneH':'Masalan: +998 90 123 45 67', 'f.tg':'Telegram (ixtiyoriy)', 'f.tgH':'@username — xabar yozishimiz uchun', 'f.age':'Yoshingiz',
  'f.s2':'Qaysi kurs?', 'f.course':'Kurs', 'f.target':'Qaysi darajagacha o\'qimoqchisiz?', 'f.goal':'Nima uchun o\'rganmoqchisiz? (bir nechtasini tanlash mumkin)',
  'f.s3':'Tajribangiz', 'f.studied':'Oldin xitoy tilini o\'qiganmisiz?', 'f.duration':'Qancha muddat o\'qigansiz?', 'f.level':'Hozirgi darajangiz (taxminan)', 'f.cert':'HSK sertifikatingiz bormi?',
  'f.s4':'Qulay vaqt', 'f.time':'Kunning qaysi vaqti qulay?', 'f.days':'Qaysi kunlar qulay?', 'f.source':'Biz haqimizda qayerdan eshitdingiz?', 'f.note':'Savol yoki izoh (ixtiyoriy)',
  'f.consent':"Ma'lumotlarim faqat kursga yozish va men bilan bog'lanish uchun ishlatilishiga roziman.", 'f.privacy':'Maxfiylik siyosati',
  'f.send':'Arizani yuborish', 'f.sending':'Yuborilmoqda…', 'f.e.req':"Belgilangan maydonlarni to'ldiring", 'f.e.phone':"Telefon raqamini to'g'ri yozing", 'f.e.consent':'Roziligingizni belgilang',
  'f.e.often':"Siz yaqinda ariza yuborgansiz. Birozdan so'ng qayta urinib ko'ring.", 'f.e.net':"Yuborib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  'f.ok':'Rahmat! Arizangiz qabul qilindi', 'f.okText':"Ariza raqami: #{id}. Tez orada siz bilan bog'lanamiz.", 'f.okTg':'Yangiliklar uchun kanalimizga obuna bo\'ling', 'f.okBot':'Javobni Telegram\'da olish', 'f.okBotH':'Botda «Raqamni ulashish» ni bosing — qaror, birinchi dars sanasi va guruh havolasi shu yerga keladi.', 'f.again':'Yana bitta ariza' },
ru:{ 'f.title':'Запись на курс', 'f.sub':'Оставьте заявку на курсы китайского языка — 2 минуты. Мы сами с вами свяжемся.',
  'f.s1':'О вас', 'f.name':'Имя и фамилия', 'f.phone':'Номер телефона', 'f.phoneH':'Например: +998 90 123 45 67', 'f.tg':'Telegram (необязательно)', 'f.tgH':'@username — чтобы написать вам', 'f.age':'Возраст',
  'f.s2':'Какой курс?', 'f.course':'Курс', 'f.target':'До какого уровня хотите учиться?', 'f.goal':'Зачем вам язык? (можно несколько)',
  'f.s3':'Ваш опыт', 'f.studied':'Изучали ли вы китайский раньше?', 'f.duration':'Как долго?', 'f.level':'Ваш текущий уровень (примерно)', 'f.cert':'Есть сертификат HSK?',
  'f.s4':'Удобное время', 'f.time':'Какое время дня удобно?', 'f.days':'Какие дни удобны?', 'f.source':'Откуда вы о нас узнали?', 'f.note':'Вопрос или комментарий (необязательно)',
  'f.consent':'Я согласен(на), что мои данные будут использованы только для записи на курс и связи со мной.', 'f.privacy':'Политика конфиденциальности',
  'f.send':'Отправить заявку', 'f.sending':'Отправка…', 'f.e.req':'Заполните отмеченные поля', 'f.e.phone':'Укажите правильный номер телефона', 'f.e.consent':'Отметьте согласие',
  'f.e.often':'Вы недавно уже отправили заявку. Попробуйте позже.', 'f.e.net':'Не удалось отправить. Проверьте интернет и попробуйте снова.',
  'f.ok':'Спасибо! Заявка принята', 'f.okText':'Номер заявки: #{id}. Мы скоро свяжемся с вами.', 'f.okTg':'Подпишитесь на наш канал', 'f.okBot':'Получить ответ в Telegram', 'f.okBotH':'В боте нажмите «Отправить номер» — решение, дата первого занятия и ссылка на группу придут туда.', 'f.again':'Ещё одна заявка' },
en:{ 'f.title':'Course application', 'f.sub':'Apply for Chinese language courses — it takes 2 minutes. We will contact you.',
  'f.s1':'About you', 'f.name':'Full name', 'f.phone':'Phone number', 'f.phoneH':'e.g. +998 90 123 45 67', 'f.tg':'Telegram (optional)', 'f.tgH':'@username — so we can message you', 'f.age':'Age',
  'f.s2':'Which course?', 'f.course':'Course', 'f.target':'Which level do you aim for?', 'f.goal':'Why are you learning? (choose any)',
  'f.s3':'Your experience', 'f.studied':'Have you studied Chinese before?', 'f.duration':'For how long?', 'f.level':'Your current level (approx.)', 'f.cert':'Do you have an HSK certificate?',
  'f.s4':'Schedule', 'f.time':'Preferred time of day', 'f.days':'Preferred days', 'f.source':'How did you hear about us?', 'f.note':'Question or comment (optional)',
  'f.consent':'I agree that my data will be used only to enrol me and contact me.', 'f.privacy':'Privacy policy',
  'f.send':'Send application', 'f.sending':'Sending…', 'f.e.req':'Please fill in the marked fields', 'f.e.phone':'Please enter a valid phone number', 'f.e.consent':'Please tick the consent box',
  'f.e.often':'You have just sent an application. Please try again later.', 'f.e.net':'Could not send. Check your connection and try again.',
  'f.ok':'Thank you! Application received', 'f.okText':'Application #{id}. We will contact you soon.', 'f.okTg':'Follow our channel', 'f.okBot':'Get the answer in Telegram', 'f.okBotH':'In the bot, tap “Share number” — the decision, first class date and group link will arrive there.', 'f.again':'Another application' },
zh:{ 'f.title':'课程报名', 'f.sub':'报名汉语课程，只需2分钟。我们会主动联系您。',
  'f.s1':'个人信息', 'f.name':'姓名', 'f.phone':'电话号码', 'f.phoneH':'例如：+998 90 123 45 67', 'f.tg':'Telegram（选填）', 'f.tgH':'@用户名，方便联系您', 'f.age':'年龄',
  'f.s2':'报名课程', 'f.course':'课程', 'f.target':'想学到什么水平？', 'f.goal':'学习目的（可多选）',
  'f.s3':'学习经历', 'f.studied':'以前学过汉语吗？', 'f.duration':'学了多久？', 'f.level':'目前水平（大概）', 'f.cert':'有HSK证书吗？',
  'f.s4':'方便的时间', 'f.time':'一天中什么时间方便？', 'f.days':'哪几天方便？', 'f.source':'您是怎么知道我们的？', 'f.note':'问题或备注（选填）',
  'f.consent':'我同意我的信息仅用于报名和联系我。', 'f.privacy':'隐私政策',
  'f.send':'提交报名', 'f.sending':'正在提交…', 'f.e.req':'请填写标记的必填项', 'f.e.phone':'请输入正确的电话号码', 'f.e.consent':'请勾选同意',
  'f.e.often':'您刚刚提交过报名，请稍后再试。', 'f.e.net':'提交失败，请检查网络后重试。',
  'f.ok':'谢谢！报名已收到', 'f.okText':'报名编号：#{id}。我们会尽快联系您。', 'f.okTg':'关注我们的频道', 'f.okBot':'在Telegram中获取回复', 'f.okBotH':'在机器人中点击“分享号码”，录取结果、第一节课日期和群链接都会发到那里。', 'f.again':'再报一个' }
});

CI.add({
uz:{ 't.title':'Daraja testi', 't.intro':"Darajangizni aniqlab, sizni mos guruhga joylashtiramiz. Taxminan 10 daqiqa, 20 tagacha savol. Savollar javobingizga qarab osonlashadi yoki qiyinlashadi.", 't.tip':"Bilmasangiz, taxmin qilmang — «Bilmayman» tugmasini bosing. Shunda natija aniqroq chiqadi.",
  't.start':'Testni boshlash', 't.skip':'Testsiz yuborish', 't.q':'{n}-savol', 't.fill':"Bo'sh joyga mos so'zni tanlang", 't.py':'Pinyinga mos so\'zni tanlang', 't.idk':'🤷 Bilmayman', 't.time':'Vaqt tugadi — natija hisoblanmoqda', 't.lvl':'Taxminiy darajangiz', 't.lvl0':"Boshlang'ich — HSK 1 dan boshlaysiz", 't.lvlN':'HSK {n} — keyingi daraja: {next}', 't.ok':"{ok} / {n} to'g'ri" },
ru:{ 't.title':'Тест уровня', 't.intro':'Определим ваш уровень и подберём подходящую группу. Около 10 минут, до 20 вопросов. Вопросы становятся легче или сложнее в зависимости от ответов.', 't.tip':'Если не знаете — не угадывайте, нажмите «Не знаю». Так результат будет точнее.',
  't.start':'Начать тест', 't.skip':'Отправить без теста', 't.q':'Вопрос {n}', 't.fill':'Выберите слово для пропуска', 't.py':'Выберите слово по пиньиню', 't.idk':'🤷 Не знаю', 't.time':'Время вышло — считаем результат', 't.lvl':'Ваш примерный уровень', 't.lvl0':'Начальный — начнёте с HSK 1', 't.lvlN':'HSK {n} — следующий уровень: {next}', 't.ok':'Верно: {ok} из {n}' },
en:{ 't.title':'Level test', 't.intro':'We will estimate your level and place you in the right group. About 10 minutes, up to 20 questions. Questions get easier or harder depending on your answers.', 't.tip':"If you don't know, don't guess — press «I don't know». The result will be more accurate.",
  't.start':'Start the test', 't.skip':'Send without the test', 't.q':'Question {n}', 't.fill':'Choose the word that fits the gap', 't.py':'Choose the word for this pinyin', 't.idk':"🤷 I don't know", 't.time':"Time's up — calculating", 't.lvl':'Your estimated level', 't.lvl0':'Beginner — you will start from HSK 1', 't.lvlN':'HSK {n} — next level: {next}', 't.ok':'{ok} of {n} correct' },
zh:{ 't.title':'水平测试', 't.intro':'我们将评估您的水平，并为您安排合适的班级。约10分钟，最多20题。题目会根据您的回答变难或变容易。', 't.tip':'不会的题请不要猜，点击“不知道”，这样结果更准确。',
  't.start':'开始测试', 't.skip':'不测试，直接提交', 't.q':'第{n}题', 't.fill':'选择合适的词填空', 't.py':'选择与拼音对应的词', 't.idk':'🤷 不知道', 't.time':'时间到，正在计算结果', 't.lvl':'您的大概水平', 't.lvl0':'零基础——从HSK 1开始', 't.lvlN':'HSK {n}——下一级：{next}', 't.ok':'答对 {ok} / {n}' }
});

/* ---- Daraja testi: ?test=1 — majburan yoqilgan, ?test=0 — o'chirilgan, aks holda admin sozlamasi (apply_cfg) ---- */
const QS = new URLSearchParams(location.search).get('test');
let TEST = QS === '1' ? true : QS === '0' ? false : null;
if(TEST === null) fetch(SB + '/rest/v1/rpc/apply_cfg', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: '{}' })
  .then(r => r.json()).then(d => { TEST = !!(d && d.test); }).catch(() => { TEST = false; });
const loadBank = () => window.ARIZA_TEST ? Promise.resolve() : new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'test-bank.js?v=1'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });

const V = { course: OPT.course[0][0], goal: new Set() };
const app = $('#app');
const radios = (k) => `<div class="ch" data-k="${k}">${OPT[k].map((o, i) => `<label class="${V[k] === o[0] ? 'sel' : ''}"><input type="radio" name="${k}" value="${i}" ${V[k] === o[0] ? 'checked' : ''}>${esc(lbl(o))}</label>`).join('')}</div>`;
const checks = (k) => `<div class="ch" data-k="${k}" data-multi="1">${OPT[k].map((o, i) => `<label class="${V[k].has(o[0]) ? 'sel' : ''}"><input type="checkbox" value="${i}" ${V[k].has(o[0]) ? 'checked' : ''}>${esc(lbl(o))}</label>`).join('')}</div>`;
const keep = id => { const e = $('#' + id); return e ? e.value : (V['_' + id] || ''); };

function draw(){
  ['f-name', 'f-phone', 'f-tg', 'f-note'].forEach(id => { const e = $('#' + id); if(e) V['_' + id] = e.value; });
  const ck = $('#f-ok'); if(ck) V._ok = ck.checked;
  document.title = t('f.title') + ' · ' + t('inst.name');
  const fresh = V.studied && V.studied !== OPT.studied[0][0];
  app.innerHTML = `<div class="top-r">${CI.langSwitcher()}</div>
  <div class="af-hero"><img src="../shared/logo.svg" alt=""><h1>${t('f.title')}</h1><p>${esc(t('inst.name'))}</p><p class="mt" style="font-size:14.5px">${t('f.sub')}</p></div>
  <div class="card"><h2>👤 ${t('f.s1')}</h2>
    <label>${t('f.name')} <span class="req">*</span></label><input id="f-name" autocomplete="name" maxlength="80" value="${esc(V['_f-name'] || '')}">
    <label>${t('f.phone')} <span class="req">*</span></label><input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="+998 __ ___ __ __" value="${esc(V['_f-phone'] || '')}"><div class="hint">${t('f.phoneH')}</div>
    <label>${t('f.tg')}</label><input id="f-tg" maxlength="40" placeholder="@username" value="${esc(V['_f-tg'] || '')}"><div class="hint">${t('f.tgH')}</div>
    <label>${t('f.age')}</label>${radios('age')}</div>
  <div class="card"><h2>📚 ${t('f.s2')}</h2>
    <label>${t('f.course')}</label>${radios('course')}
    <label>${t('f.target')}</label>${radios('target')}
    <label>${t('f.goal')}</label>${checks('goal')}</div>
  <div class="card"><h2>🎓 ${t('f.s3')}</h2>
    <label>${t('f.studied')} <span class="req">*</span></label>${radios('studied')}
    ${fresh ? `<label>${t('f.duration')}</label>${radios('duration')}<label>${t('f.level')}</label>${radios('level')}<label>${t('f.cert')}</label>${radios('hsk_cert')}` : ''}</div>
  <div class="card"><h2>🕒 ${t('f.s4')}</h2>
    <label>${t('f.time')}</label>${radios('time_pref')}
    <label>${t('f.days')}</label>${radios('days')}
    <label>${t('f.source')}</label>${radios('source')}
    <label>${t('f.note')}</label><textarea id="f-note" rows="3" maxlength="400">${esc(V['_f-note'] || '')}</textarea></div>
  <div class="card"><label class="consent"><input type="checkbox" id="f-ok" ${V._ok ? 'checked' : ''}><span>${t('f.consent')} <a href="../hsk-xotira/maxfiylik.html" target="_blank">${t('f.privacy')}</a></span></label>
    <div id="f-msg"></div><button class="btn-red btn-block btn-lg mt" id="f-go">📨 ${t('f.send')}</button></div>
  <p class="center muted" style="font-size:12.5px">© ${new Date().getFullYear()} ${esc(t('inst.name'))}</p>`;
  app.querySelectorAll('.ch').forEach(box => {
    const k = box.dataset.k, multi = box.dataset.multi;
    box.querySelectorAll('input').forEach(inp => inp.onchange = () => {
      const v = OPT[k][+inp.value][0];
      if(multi){ if(inp.checked) V[k].add(v); else V[k].delete(v); inp.parentNode.classList.toggle('sel', inp.checked); }
      else { V[k] = v; box.querySelectorAll('label').forEach(l => l.classList.toggle('sel', l.contains(inp))); if(k === 'studied') draw(); }
    });
  });
  $('#f-go').onclick = send;
}

const msg = (m) => { $('#f-msg').innerHTML = m ? `<div class="note red mt">${m}</div>` : ''; };
async function send(){
  const name = $('#f-name').value.trim().replace(/\s+/g, ' '), phone = $('#f-phone').value.trim();
  app.querySelectorAll('.err-f').forEach(e => e.classList.remove('err-f'));
  const bad = [];
  if(name.length < 2) bad.push('#f-name');
  const digits = phone.replace(/\D/g, '');
  if(digits.length < 9 || digits.length > 15) bad.push('#f-phone');
  if(!V.studied) bad.push('.ch[data-k="studied"]');
  if(bad.length){ bad.forEach(s => { const e = $(s); if(e) e.classList.add('err-f'); }); $(bad[0]).scrollIntoView({ behavior: 'smooth', block: 'center' }); return msg(bad.includes('#f-phone') && bad.length === 1 ? t('f.e.phone') : t('f.e.req')); }
  if(!$('#f-ok').checked) return msg(t('f.e.consent'));
  const fresh = V.studied !== OPT.studied[0][0];
  V._p = { name, phone: digits.length === 9 ? '+998' + digits : '+' + digits, tg: $('#f-tg').value.trim(), age: V.age || '', course: V.course || '', target: V.target || '',
    goal: [...V.goal].join(', '), studied: V.studied, duration: fresh ? (V.duration || '') : '', level: fresh ? (V.level || '') : '', hsk_cert: fresh ? (V.hsk_cert || '') : '',
    time_pref: V.time_pref || '', days: V.days || '', source: V.source || '', note: $('#f-note').value.trim(), lang: CI.lang };
  // Oldin o'qiganlar uchun daraja testi (yoqilgan bo'lsa). Noldan boshlovchilarga test kerak emas.
  if(TEST === null){ const b = $('#f-go'); b.disabled = true; for(let i = 0; i < 30 && TEST === null; i++) await new Promise(r => setTimeout(r, 100)); b.disabled = false; }
  if(TEST && fresh) return testIntro();
  submit($('#f-go'));
}
async function submit(b){
  const p = Object.assign({}, V._p);
  if(V._test){ p.test_level = V._test.level; p.test = { n: V._test.n, ok: V._test.ok, secs: V._test.secs, per: V._test.per }; }
  const label = b ? b.innerHTML : ''; if(b){ b.disabled = true; b.textContent = t('f.sending'); } msg('');
  try{
    const r = await fetch(SB + '/rest/v1/rpc/apply_submit', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: JSON.stringify({ p }) });
    const d = await r.json().catch(() => null);
    if(!r.ok){ const m = (d && d.message) || ''; throw new Error(/too_often/.test(m) ? t('f.e.often') : /bad_phone/.test(m) ? t('f.e.phone') : /bad_name/.test(m) ? t('f.e.req') : t('f.e.net')); }
    done(d.id);
  }catch(e){ if(b){ b.disabled = false; b.innerHTML = label; } msg(e.message && !/fetch/i.test(e.message) ? e.message : t('f.e.net')); }
}

/* ================================================================ DARAJA TESTI
   Moslashuvchan: har bosqichda 3 ta savol. 2+ to'g'ri → daraja oshadi, aks holda tushadi.
   O'tilgan eng yuqori daraja — natija (0 = boshlang'ich). 10 daqiqa. */
function testIntro(){
  window.scrollTo(0, 0);
  app.innerHTML = `<div class="top-r">${CI.langSwitcher()}</div><div class="card ok-box mt2" style="text-align:left"><div class="big" style="text-align:center">🧪</div>
    <h2 style="justify-content:center;font-size:22px">${t('t.title')}</h2><p>${t('t.intro')}</p><div class="note mt">💡 ${t('t.tip')}</div>
    <div id="f-msg"></div><button class="btn-red btn-block btn-lg mt" id="t-go">▶ ${t('t.start')}</button>
    <p class="center mt"><a href="#" id="t-skip">${t('t.skip')}</a></p></div>`;
  $('#t-go').onclick = async () => { $('#t-go').disabled = true; try{ await loadBank(); runTest(); }catch(e){ $('#t-go').disabled = false; msg(t('f.e.net')); } };
  $('#t-skip').onclick = e => { e.preventDefault(); V._test = null; submit(e.currentTarget); };
}
function runTest(){
  const BANK = window.ARIZA_TEST, MAXL = 5, PER = 3, LIMIT = 600;
  const self = String(V._p.level || '').match(/HSK\s*([1-6])/i);
  let lv = Math.min(MAXL, Math.max(1, self ? +self[1] : 1));
  const used = new Set(), passed = {}, failed = {}, per = {};
  let stageOk = 0, stageN = 0, qn = 0, okAll = 0, stages = 0, finished = false;
  const t0 = Date.now();
  const pick = l => { const pool = (BANK[l] || []).filter((q, i) => !used.has(l + ':' + i)); if(!pool.length) return null; const q = pool[Math.floor(Math.random() * pool.length)]; used.add(l + ':' + BANK[l].indexOf(q)); return q; };
  const timer = setInterval(() => { const left = LIMIT - Math.floor((Date.now() - t0) / 1000); const el = $('#t-tm'); if(el) el.textContent = Math.floor(Math.max(0, left) / 60) + ':' + String(Math.max(0, left) % 60).padStart(2, '0'); if(left <= 0) finish(true); }, 500);
  function finish(timeout){
    if(finished) return; finished = true; clearInterval(timer);
    const lvls = Object.keys(passed).map(Number); const level = lvls.length ? Math.max(...lvls) : 0;
    V._test = { level, n: qn, ok: okAll, secs: Math.round((Date.now() - t0) / 1000), per };
    window.scrollTo(0, 0);
    app.innerHTML = `<div class="top-r">${CI.langSwitcher()}</div><div class="card ok-box mt2">${timeout ? `<p class="muted">⏰ ${t('t.time')}</p>` : ''}<div class="big">🎓</div>
      <p class="muted" style="margin:0">${t('t.lvl')}</p><h2 style="justify-content:center;font-size:28px;margin:6px 0">${level ? 'HSK ' + level : '🌱'}</h2>
      <p>${level ? t('t.lvlN', { n: level, next: level >= MAXL ? 'HSK 5–6' : 'HSK ' + (level + 1) }) : t('t.lvl0')}</p><p class="muted">${t('t.ok', { ok: okAll, n: qn })}</p>
      <div id="f-msg"></div><button class="btn-red btn-block btn-lg mt" id="t-send">📨 ${t('f.send')}</button></div>`;
    $('#t-send').onclick = e => submit(e.currentTarget);
  }
  function stageEnd(){
    stages++; const ok = stageOk >= 2; stageOk = 0; stageN = 0;
    if(ok){ passed[lv] = 1; if(lv >= MAXL || failed[lv + 1] || stages >= 7) return finish(); lv++; }
    else { failed[lv] = 1; if(lv <= 1 || passed[lv - 1] || stages >= 7) return finish(); lv--; }
    ask();
  }
  function ask(){
    if(finished) return;
    const q = pick(lv); if(!q) return stageEnd();
    qn++; stageN++;
    const [prompt, ans, opts, kind] = q;
    app.innerHTML = `<div class="card mt2"><div class="flex" style="justify-content:space-between;color:var(--ink-soft);font-size:13.5px"><b>${t('t.q', { n: qn })}</b><span>⏱ <b id="t-tm">10:00</b></span></div>
      <div style="height:6px;background:#EFE7DC;border-radius:9px;margin:8px 0 14px"><i style="display:block;height:100%;width:${Math.min(100, Math.round(qn / 18 * 100))}%;background:var(--red);border-radius:9px"></i></div>
      <p class="muted" style="margin:0 0 6px">${kind === 'p' ? t('t.py') : t('t.fill')}</p>
      <div style="font-family:var(--serif);font-size:${kind === 'p' ? 26 : 28}px;line-height:1.5;text-align:center;padding:14px 6px;background:#FBF8F3;border-radius:14px">${esc(prompt)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">${opts.map((o, i) => `<button class="btn-ghost btn-lg t-o" data-i="${i}" style="font-family:var(--serif);font-size:22px;padding:14px">${esc(o)}</button>`).join('')}</div>
      <button class="btn-ghost btn-block mt t-o" data-i="-1">${t('t.idk')}</button></div>`;
    app.querySelectorAll('.t-o').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i, right = i >= 0 && opts[i] === ans;
      per[lv] = per[lv] || [0, 0]; per[lv][1]++; if(right){ per[lv][0]++; stageOk++; okAll++; }
      if(stageN >= PER) stageEnd(); else ask();
    });
  }
  ask();
}
const LVT = {1:['1-2','HSK 1 → HSK 2'],2:['2-3','HSK 2 → HSK 3'],3:['3-4a','HSK 3 → HSK 4上'],4:['4a-4b','HSK 4上 → HSK 4下'],5:['4b-5a','HSK 4下 → HSK 5上']};
const LVTX = { uz: ['📝 Yana bitta qadam: daraja o\'tish testi', 'Taxminiy darajangiz bo\'yicha {t} testi (taxminan 20–30 daqiqa). Natija arizangizga qo\'shiladi va sizni to\'g\'ri guruhga joylashga yordam beradi.', 'Testni boshlash'],
  ru: ['📝 Ещё один шаг: тест уровня', 'Тест {t} по вашему примерному уровню (около 20–30 минут). Результат добавится к заявке.', 'Начать тест'],
  en: ['📝 One more step: level test', 'The {t} test for your estimated level (about 20–30 min). The result is added to your application.', 'Start the test'],
  zh: ['📝 下一步：升级测试', '根据您的大概水平进行{t}测试（约20–30分钟），成绩将加入您的报名。', '开始测试'] };
function done(id){
  window.scrollTo(0, 0);
  app.innerHTML = `<div class="top-r">${CI.langSwitcher()}</div><div class="card ok-box mt2"><div class="big">🎉</div><h2 style="justify-content:center;font-size:22px">${t('f.ok')}</h2>
    <p class="muted">${t('f.okText', { id })}</p>${V._test ? `<p>🎓 ${t('t.lvl')}: <b>${V._test.level ? 'HSK ' + V._test.level : t('t.lvl0')}</b></p>` : ''}
    ${V._test && LVT[V._test.level] ? (x => `<div class="note mt" style="text-align:left"><b>${x[0]}</b><br>${esc(x[1].replace('{t}', LVT[V._test.level][1]))}<br>
      <a class="btn btn-red btn-block mt" href="../daraja-test/?t=${LVT[V._test.level][0]}&app=${id}&n=${encodeURIComponent(V._p.name)}">▶ ${x[2]}</a></div>`)(LVTX[CI.lang] || LVTX.uz) : ''}
    <a class="btn btn-brand mt" href="https://t.me/rest_osbot?start=ariza_${id}" target="_blank" rel="noopener">🤖 ${t('f.okBot')}</a>
    <p class="muted" style="font-size:13px">${t('f.okBotH')}</p>
    <a class="btn btn-ghost mt" href="https://t.me/xiaogou_hsk" target="_blank" rel="noopener">✈️ ${t('f.okTg')}</a>
    <p class="mt"><a href="#" id="f-again">${t('f.again')}</a></p></div>`;
  $('#f-again').onclick = e => { e.preventDefault(); location.reload(); };
}
draw();
document.addEventListener('ci:lang', () => { if($('#f-go')) draw(); });
})();
