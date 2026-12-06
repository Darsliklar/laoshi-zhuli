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

/* Variantlar: [qiymat (adminga shu ko'rinadi), uz, ru, en, zh] */
const OPT = {
  course: [["Xitoy tili", "Xitoy tili", "Китайский язык", "Chinese", "汉语"], ["Xitoy tili (bolalar uchun)", "Xitoy tili — bolalar uchun", "Китайский для детей", "Chinese for kids", "少儿汉语"], ["O'zbek tili (chet elliklar uchun)", "O'zbek tili (chet elliklar uchun)", "Узбекский язык (для иностранцев)", "Uzbek (for foreigners)", "乌兹别克语（外国人）"]],
  age: [["14 yoshgacha", "14 gacha", "до 14", "under 14", "14岁以下"], ["14–17", "14–17", "14–17", "14–17", "14–17"], ["18–25", "18–25", "18–25", "18–25", "18–25"], ["26–35", "26–35", "26–35", "26–35", "26–35"], ["36+", "36+", "36+", "36+", "36+"]],
  studied: [["Yo'q, noldan", "Yo'q, noldan boshlayman", "Нет, с нуля", "No, from zero", "没有，零基础"], ["Mustaqil", "O'zim mustaqil", "Самостоятельно", "On my own", "自学"], ["Kursda / repetitor", "Kursda yoki repetitor bilan", "На курсах / с репетитором", "Course / tutor", "培训班/家教"], ["Maktab / universitet", "Maktab yoki universitetda", "В школе / вузе", "School / university", "学校/大学"], ["Xitoyda", "Xitoyda", "В Китае", "In China", "在中国"]],
  duration: [["3 oydan kam", "3 oydan kam", "менее 3 мес.", "under 3 months", "不到3个月"], ["3–6 oy", "3–6 oy", "3–6 мес.", "3–6 months", "3–6个月"], ["6–12 oy", "6–12 oy", "6–12 мес.", "6–12 months", "6–12个月"], ["1–2 yil", "1–2 yil", "1–2 года", "1–2 years", "1–2年"], ["2 yildan ko'p", "2 yildan ko'p", "более 2 лет", "over 2 years", "2年以上"]],
  level: [["Bilmayman", "Bilmayman / noldan", "Не знаю / с нуля", "Not sure / beginner", "不清楚/零基础"], ["HSK 1", "HSK 1", "HSK 1", "HSK 1", "HSK 1"], ["HSK 2", "HSK 2", "HSK 2", "HSK 2", "HSK 2"], ["HSK 3", "HSK 3", "HSK 3", "HSK 3", "HSK 3"], ["HSK 4", "HSK 4", "HSK 4", "HSK 4", "HSK 4"], ["HSK 5+", "HSK 5 va yuqori", "HSK 5+", "HSK 5+", "HSK 5及以上"]],
  hsk_cert: [["Yo'q", "Yo'q", "Нет", "No", "没有"], ["HSK 1", "HSK 1", "HSK 1", "HSK 1", "HSK 1"], ["HSK 2", "HSK 2", "HSK 2", "HSK 2", "HSK 2"], ["HSK 3", "HSK 3", "HSK 3", "HSK 3", "HSK 3"], ["HSK 4", "HSK 4", "HSK 4", "HSK 4", "HSK 4"], ["HSK 5–6", "HSK 5–6", "HSK 5–6", "HSK 5–6", "HSK 5–6"]],
  target: [["HSK 1", "HSK 1", "HSK 1", "HSK 1", "HSK 1"], ["HSK 2", "HSK 2", "HSK 2", "HSK 2", "HSK 2"], ["HSK 3", "HSK 3", "HSK 3", "HSK 3", "HSK 3"], ["HSK 4", "HSK 4", "HSK 4", "HSK 4", "HSK 4"], ["HSK 5–6", "HSK 5–6", "HSK 5–6", "HSK 5–6", "HSK 5–6"], ["So'zlashuv", "So'zlashuv (imtihonsiz)", "Разговорный", "Speaking only", "口语"]],
  goal: [["HSK imtihoni", "HSK imtihoni / sertifikat", "Экзамен HSK", "HSK exam", "HSK考试"], ["Xitoyda o'qish (grant)", "Xitoyda o'qish, grant", "Учёба в Китае (грант)", "Study in China (scholarship)", "留学/奖学金"], ["Ish / biznes", "Ish yoki biznes", "Работа / бизнес", "Work / business", "工作/商务"], ["Sayohat", "Sayohat", "Путешествия", "Travel", "旅游"], ["Qiziqish", "Shunchaki qiziqaman", "Интерес", "Just interested", "兴趣"]],
  time_pref: [["Ertalab (9–12)", "Ertalab (9:00–12:00)", "Утро (9–12)", "Morning (9–12)", "上午（9–12）"], ["Kunduzi (12–16)", "Kunduzi (12:00–16:00)", "День (12–16)", "Afternoon (12–16)", "中午（12–16）"], ["Kechqurun (16–19)", "Kechqurun (16:00–19:00)", "Вечер (16–19)", "Evening (16–19)", "傍晚（16–19）"], ["Farqi yo'q", "Farqi yo'q", "Не важно", "Any time", "都可以"]],
  days: [["Se–Pa–Sha", "Seshanba, payshanba, shanba", "Вт, Чт, Сб", "Tue, Thu, Sat", "周二、四、六"], ["Du–Chor–Ju", "Dushanba, chorshanba, juma", "Пн, Ср, Пт", "Mon, Wed, Fri", "周一、三、五"], ["Dam olish kunlari", "Faqat shanba-yakshanba", "Только выходные", "Weekends only", "仅周末"], ["Farqi yo'q", "Farqi yo'q", "Не важно", "Any", "都可以"]],
  source: [["Telegram", "Telegram", "Telegram", "Telegram", "Telegram"], ["Instagram", "Instagram", "Instagram", "Instagram", "Instagram"], ["Tanishlar", "Do'st yoki tanishdan", "От знакомых", "Friends", "朋友介绍"], ["Universitet / maktab", "Universitet yoki maktabda", "В вузе / школе", "University / school", "学校"], ["Boshqa", "Boshqa", "Другое", "Other", "其他"]]
};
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
  'f.ok':'Rahmat! Arizangiz qabul qilindi', 'f.okText':"Ariza raqami: #{id}. Tez orada siz bilan bog'lanamiz.", 'f.okTg':'Yangiliklar uchun kanalimizga obuna bo\'ling', 'f.again':'Yana bitta ariza' },
ru:{ 'f.title':'Запись на курс', 'f.sub':'Оставьте заявку на курсы китайского языка — 2 минуты. Мы сами с вами свяжемся.',
  'f.s1':'О вас', 'f.name':'Имя и фамилия', 'f.phone':'Номер телефона', 'f.phoneH':'Например: +998 90 123 45 67', 'f.tg':'Telegram (необязательно)', 'f.tgH':'@username — чтобы написать вам', 'f.age':'Возраст',
  'f.s2':'Какой курс?', 'f.course':'Курс', 'f.target':'До какого уровня хотите учиться?', 'f.goal':'Зачем вам язык? (можно несколько)',
  'f.s3':'Ваш опыт', 'f.studied':'Изучали ли вы китайский раньше?', 'f.duration':'Как долго?', 'f.level':'Ваш текущий уровень (примерно)', 'f.cert':'Есть сертификат HSK?',
  'f.s4':'Удобное время', 'f.time':'Какое время дня удобно?', 'f.days':'Какие дни удобны?', 'f.source':'Откуда вы о нас узнали?', 'f.note':'Вопрос или комментарий (необязательно)',
  'f.consent':'Я согласен(на), что мои данные будут использованы только для записи на курс и связи со мной.', 'f.privacy':'Политика конфиденциальности',
  'f.send':'Отправить заявку', 'f.sending':'Отправка…', 'f.e.req':'Заполните отмеченные поля', 'f.e.phone':'Укажите правильный номер телефона', 'f.e.consent':'Отметьте согласие',
  'f.e.often':'Вы недавно уже отправили заявку. Попробуйте позже.', 'f.e.net':'Не удалось отправить. Проверьте интернет и попробуйте снова.',
  'f.ok':'Спасибо! Заявка принята', 'f.okText':'Номер заявки: #{id}. Мы скоро свяжемся с вами.', 'f.okTg':'Подпишитесь на наш канал', 'f.again':'Ещё одна заявка' },
en:{ 'f.title':'Course application', 'f.sub':'Apply for Chinese language courses — it takes 2 minutes. We will contact you.',
  'f.s1':'About you', 'f.name':'Full name', 'f.phone':'Phone number', 'f.phoneH':'e.g. +998 90 123 45 67', 'f.tg':'Telegram (optional)', 'f.tgH':'@username — so we can message you', 'f.age':'Age',
  'f.s2':'Which course?', 'f.course':'Course', 'f.target':'Which level do you aim for?', 'f.goal':'Why are you learning? (choose any)',
  'f.s3':'Your experience', 'f.studied':'Have you studied Chinese before?', 'f.duration':'For how long?', 'f.level':'Your current level (approx.)', 'f.cert':'Do you have an HSK certificate?',
  'f.s4':'Schedule', 'f.time':'Preferred time of day', 'f.days':'Preferred days', 'f.source':'How did you hear about us?', 'f.note':'Question or comment (optional)',
  'f.consent':'I agree that my data will be used only to enrol me and contact me.', 'f.privacy':'Privacy policy',
  'f.send':'Send application', 'f.sending':'Sending…', 'f.e.req':'Please fill in the marked fields', 'f.e.phone':'Please enter a valid phone number', 'f.e.consent':'Please tick the consent box',
  'f.e.often':'You have just sent an application. Please try again later.', 'f.e.net':'Could not send. Check your connection and try again.',
  'f.ok':'Thank you! Application received', 'f.okText':'Application #{id}. We will contact you soon.', 'f.okTg':'Follow our channel', 'f.again':'Another application' },
zh:{ 'f.title':'课程报名', 'f.sub':'报名汉语课程，只需2分钟。我们会主动联系您。',
  'f.s1':'个人信息', 'f.name':'姓名', 'f.phone':'电话号码', 'f.phoneH':'例如：+998 90 123 45 67', 'f.tg':'Telegram（选填）', 'f.tgH':'@用户名，方便联系您', 'f.age':'年龄',
  'f.s2':'报名课程', 'f.course':'课程', 'f.target':'想学到什么水平？', 'f.goal':'学习目的（可多选）',
  'f.s3':'学习经历', 'f.studied':'以前学过汉语吗？', 'f.duration':'学了多久？', 'f.level':'目前水平（大概）', 'f.cert':'有HSK证书吗？',
  'f.s4':'方便的时间', 'f.time':'一天中什么时间方便？', 'f.days':'哪几天方便？', 'f.source':'您是怎么知道我们的？', 'f.note':'问题或备注（选填）',
  'f.consent':'我同意我的信息仅用于报名和联系我。', 'f.privacy':'隐私政策',
  'f.send':'提交报名', 'f.sending':'正在提交…', 'f.e.req':'请填写标记的必填项', 'f.e.phone':'请输入正确的电话号码', 'f.e.consent':'请勾选同意',
  'f.e.often':'您刚刚提交过报名，请稍后再试。', 'f.e.net':'提交失败，请检查网络后重试。',
  'f.ok':'谢谢！报名已收到', 'f.okText':'报名编号：#{id}。我们会尽快联系您。', 'f.okTg':'关注我们的频道', 'f.again':'再报一个' }
});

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
  const p = { name, phone: digits.length === 9 ? '+998' + digits : (phone.startsWith('+') ? '+' : '+') + digits, tg: $('#f-tg').value.trim(), age: V.age || '', course: V.course || '', target: V.target || '',
    goal: [...V.goal].join(', '), studied: V.studied, duration: fresh ? (V.duration || '') : '', level: fresh ? (V.level || '') : '', hsk_cert: fresh ? (V.hsk_cert || '') : '',
    time_pref: V.time_pref || '', days: V.days || '', source: V.source || '', note: $('#f-note').value.trim(), lang: CI.lang };
  const b = $('#f-go'); b.disabled = true; b.textContent = t('f.sending'); msg('');
  try{
    const r = await fetch(SB + '/rest/v1/rpc/apply_submit', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SBK, Authorization: 'Bearer ' + SBK }, body: JSON.stringify({ p }) });
    const d = await r.json().catch(() => null);
    if(!r.ok){ const m = (d && d.message) || ''; throw new Error(/too_often/.test(m) ? t('f.e.often') : /bad_phone/.test(m) ? t('f.e.phone') : /bad_name/.test(m) ? t('f.e.req') : t('f.e.net')); }
    done(d.id);
  }catch(e){ b.disabled = false; b.textContent = '📨 ' + t('f.send'); msg(e.message && !/fetch/i.test(e.message) ? e.message : t('f.e.net')); }
}
function done(id){
  window.scrollTo(0, 0);
  app.innerHTML = `<div class="top-r">${CI.langSwitcher()}</div><div class="card ok-box mt2"><div class="big">🎉</div><h2 style="justify-content:center;font-size:22px">${t('f.ok')}</h2>
    <p class="muted">${t('f.okText', { id })}</p>
    <a class="btn btn-brand mt" href="https://t.me/xiaogou_hsk" target="_blank" rel="noopener">✈️ ${t('f.okTg')}</a>
    <p class="mt"><a href="#" id="f-again">${t('f.again')}</a></p></div>`;
  $('#f-again').onclick = e => { e.preventDefault(); location.reload(); };
}
draw();
document.addEventListener('ci:lang', () => { if($('#f-go')) draw(); });
})();
