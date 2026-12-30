/* 📊 HSK mashq imtihoni natijasi: kod + 考生序号 + parol. Ochiq bazadan shifrlangan bitta yozuv olinadi va shu telefonda ochiladi. */
(function () {
'use strict';
const root = document.getElementById('n'), K = window.QSir, DB = ((window.CI_CONFIG || {}).firebase || {}).databaseURL, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LG = { uz: 'O‘zb', ru: 'Рус', en: 'Eng', zh: '中文' }; let L = 'uz', R = null, V = { c: '', n: '', p: '' };
try { L = localStorage.getItem('ci.lang') || ({ ru: 'ru', en: 'en', zh: 'zh' })[navigator.language.slice(0, 2)] || 'uz'; } catch (e) {} if (!LG[L]) L = 'uz';
const Z = (uz, ru, en, zh) => ({ uz, ru, en, zh })[L];
const h = new URLSearchParams(location.hash.slice(1)); V = { c: h.get('c') || '', n: h.get('n') || '', p: h.get('p') || '' }; addEventListener('hashchange', () => { if (/[#&]c=/.test(location.hash)) location.reload(); });
if (h.get('o')) return location.replace('../imtihon/' + location.hash);   // bot tugmasidagi onlayn ruxsatnoma
if (location.hash) history.replaceState(null, '', location.pathname);
const get = async p => { const r = await fetch(DB.replace(/\/$/, '') + '/' + p + '.json', { cache: 'no-store' }); if (!r.ok) throw Error('net'); return r.json(); };
const tabs = () => `<nav class="lg">${Object.entries(LG).map(([k, n]) => `<button data-l="${k}" class="${k === L ? 'on' : ''}">${n}</button>`).join('')}</nav>`;
function form(err) {
  R = null; root.innerHTML = tabs() + `<form class="c"><h1>${Z('HSK mashq imtihoni natijasi', 'Результат пробного экзамена HSK', 'HSK mock exam result', 'HSK 模拟考试成绩')}${L === 'zh' ? '' : '<small>HSK 模拟考试成绩查询</small>'}</h1><p>${Z('Uchalasi ham ruxsatnomangizda yozilgan.', 'Все три указаны в вашем пропуске.', 'All three are printed on your ticket.', '以下信息均印在准考证上。')}</p>
  <label for="c">${Z('Imtihon kodi', 'Код экзамена', 'Exam code', '考试代码')}</label><input id="c" value="${esc(V.c)}" placeholder="M4-00000" autocomplete="off" autocapitalize="characters" maxlength="10">
  <label for="k">${Z('Raqamingiz', 'Ваш номер', 'Your number', '考生序号')}${L === 'zh' ? '' : ' (考生序号)'}</label><input id="k" value="${esc(V.n)}" placeholder="00001" inputmode="numeric" autocomplete="off" maxlength="5">
  <label for="p">${Z('Natija paroli', 'Пароль для результата', 'Result password', '查询密码')}</label><input id="p" value="${esc(V.p)}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10">
  <div class="e" role="alert">${esc(err || '')}</div><button class="b">${Z('Natijani ko‘rish', 'Показать результат', 'See the result', '查询')}</button></form>`;
}
async function go() {
  const c = K.normCode(V.c), n = parseInt(V.n, 10), p = K.normPw(V.p), b = root.querySelector('.b');
  if (!c || !(n > 0) || p.length !== 8) return form(Z('Kod, raqam va parolni ruxsatnomadagidek yozing.', 'Введите код, номер и пароль как в пропуске.', 'Enter the code, number and password exactly as on your ticket.', '请按准考证填写代码、序号和密码。'));
  b.disabled = true; b.textContent = '⏳';
  try {
    const t = 'tests/' + K.tidOf(c), d = await K.derive(c, n, p), x = await get(t + '/pub/' + d.id);
    if (x) { R = await K.open(d, x); return show(); }
    const e = await get(t + '/paper/exam'); form(!e ? Z('Bunday kodli imtihon topilmadi.', 'Экзамен с таким кодом не найден.', 'No exam with this code was found.', '未找到此代码的考试。') : !e.at ? Z('Natijalar hali e’lon qilinmagan. Laoshi e’lon qilgach qayta kiring.', 'Результаты ещё не опубликованы. Зайдите позже.', 'Results have not been published yet. Come back later.', '成绩尚未公布，请稍后再查。') : Z('Raqam yoki parol noto‘g‘ri.', 'Неверный номер или пароль.', 'Wrong number or password.', '序号或密码错误。'));
  } catch (e) { form(Z('Internetga ulanib bo‘lmadi. Qayta urinib ko‘ring.', 'Нет соединения. Попробуйте ещё раз.', 'Could not connect. Try again.', '网络连接失败，请重试。')); }
}
const SN = () => ({ l: Z('Tinglash', 'Аудирование', 'Listening', '听力'), r: Z('O‘qish', 'Чтение', 'Reading', '阅读'), w: Z('Yozish', 'Письмо', 'Writing', '书写'), q: Z('Javoblar', 'Ответы', 'Answers', '答题') });
function show() {
  const r = R, S = SN(); root.innerHTML = tabs() + `<div class="c"><h1>${esc(r.n)}<small>${esc(r.t)}</small></h1><p class="m">${esc(r.c)} · 考生序号 ${String(r.no).padStart(5, '0')} · ${esc((r.d || '').split('-').reverse().join('.'))}</p>${r.ab ? `<div class="sc"><span class="r no">${r.ab === 2 ? Z('Javob varag‘ingiz topilmadi', 'Ваш бланк не найден', 'No answer sheet found', '未找到答题卡') : Z('Siz qatnashmagansiz', 'Вы не участвовали', 'You did not take part', '缺考')}</span></div><p>${Z('Imtihonda qatnashgan bo‘lsangiz, laoshingizga ayting.', 'Если вы сдавали экзамен, сообщите преподавателю.', 'If you took the exam, tell your teacher.', '如您参加了考试，请联系老师。')}</p>` : `<div class="sc"><b>${r.sc}</b><span> / ${r.mx}</span><br><br><span class="r ${r.ok ? '' : 'no'}">${!r.ok && r.un ? Z('Yozma qism hali baholanmoqda', 'Письменная часть ещё проверяется', 'The written part is still being marked', '书写部分正在批改') : r.ok ? Z('O‘tdingiz 🎉', 'Сдано 🎉', 'Passed 🎉', '通过 🎉') : Z('Bu safar yetmadi, yana ozgina', 'Чуть-чуть не хватило', 'Not yet, keep going', '还差一点，继续加油')}</span></div>
  ${r.s.map(([k, v]) => `<div class="s"><div><span>${S[k]}</span><span>${v} / 100</span></div><i><u style="width:${v}%"></u></i></div>`).join('')}${r.on ? `<p class="m w">🌐 ${Z('Onlayn topshirilgan', 'Сдано онлайн', 'Taken online', '在线完成')}</p>` : ''}${r.w.length ? `<div class="w">${Z('Xato yoki bo‘sh savollar', 'Ошибки или пустые', 'Wrong or blank questions', '错题或未答')}: <b>${r.w.join(', ')}</b></div>` : ''}<p class="m w">${Z('Bu mashq natijasi, rasmiy HSK natijasi emas.', 'Это результат тренировки, а не официальный результат HSK.', 'This is a practice result, not an official HSK result.', '本成绩仅为模拟考试成绩，非 HSK 官方成绩。')}</p>`}<button class="b g" data-o="1">${Z('Boshqa natija', 'Другой результат', 'Another result', '查询其他成绩')}</button></div>`;
}
const keep = () => { const v = i => { const e = document.getElementById(i); return e ? e.value : null; }; if (v('c') != null) V = { c: v('c'), n: v('k'), p: v('p') }; };
root.addEventListener('submit', e => { e.preventDefault(); keep(); go(); });
root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.l) { keep(); L = b.dataset.l; try { localStorage.setItem('ci.lang', L); } catch (x) {} document.documentElement.lang = L; R ? show() : form(); } if (b.dataset.o) { V = { c: V.c, n: '', p: '' }; form(); } });
form(); if (V.c && V.n && V.p) go();
})();
