/* ============================================================================
   👥 GURUH SOZLAMALARI — bitta guruhning barcha sozlamalari BITTA oynada.
   CI.groupSettings(gid, tab?) — istalgan sahifadan ochiladi (Guruhlar, Davomat, Dars xulosasi, Kabinet).
     🗓 Dars      — kunlar, soat, xona, darsni qismlab o'tish  (server: t_group_sched)
     📲 Telegram  — guruh chati (t_group_chat_code), avtomatik xabarlar (t_group_auto)
     🎮 HSK Xotira — o'yin sozlamalari HSK Xotira laoshi panelida (havola)
     💵 To'lov    — oylik narx Davomat → To'lovlar'da (havola, faqat admin)
   Kerak: shared/app.js, shared/sb.js (CI.sbRpc).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI; if(!CI) return;
const esc = s => CI.esc(s);
const L = {
  title: ['Guruh sozlamalari', 'Настройки группы', 'Group settings', '班级设置'],
  open: ['⚙ Guruh sozlamalari', '⚙ Настройки группы', '⚙ Group settings', '⚙ 班级设置'],
  tSched: ['🗓 Dars', '🗓 Урок', '🗓 Lessons', '🗓 上课'], tTg: ['📲 Telegram', '📲 Telegram', '📲 Telegram', '📲 Telegram'], tGame: ['🎮 HSK Xotira', '🎮 HSK Xotira', '🎮 HSK Xotira', '🎮 HSK Xotira'], tPay: ["💵 To'lov", '💵 Оплата', '💵 Payment', '💵 学费'],
  days: ['Dars kunlari', 'Дни занятий', 'Class days', '上课日'], dn: ['Du,Se,Ch,Pa,Ju,Sh,Ya', 'Пн,Вт,Ср,Чт,Пт,Сб,Вс', 'Mo,Tu,We,Th,Fr,Sa,Su', '一,二,三,四,五,六,日'],
  time: ['Boshlanish soati', 'Время начала', 'Start time', '开始时间'], room: ['Xona', 'Кабинет', 'Room', '教室'], roomPh: ['ixtiyoriy, masalan 204', 'необязательно, напр. 204', 'optional, e.g. 204', '选填，如204'],
  parts: ["🔢 Darsni matnlar bo'yicha qismlab o'taman (HSK 1: 3 qism, HSK 2–4: 4 qism)", '🔢 Прохожу урок по частям (по текстам учебника)', '🔢 Teach each lesson in parts (by textbook texts)', '🔢 按课文分部分上课'],
  save: ['💾 Saqlash', '💾 Сохранить', '💾 Save', '💾 保存'], saved: ['Saqlandi', 'Сохранено', 'Saved', '已保存'],
  needSched: ["Avval «🗓 Dars» bo'limida kun va soatni saqlang — eslatmalar shunga qarab yuboriladi.", 'Сначала сохраните дни и время во вкладке «🗓 Урок».', 'Save the days and time in «🗓 Lessons» first.', '请先在「🗓 上课」中保存上课日和时间。'],
  offdays: ["📅 Dars yo'q kunlar (bayram, ta'til) →", '📅 Дни без занятий →', '📅 Days off →', '📅 停课日 →'],
  auto: ['Avtomatik xabarlar (shu guruh uchun)', 'Автосообщения (для этой группы)', 'Automatic messages (this group)', '自动消息（本班）'],
  k_warm: ["⏰ Dars oldidan isinish — o'quvchilarga 2 soat oldin o'tgan dars so'zlari", '⏰ Разминка за 2 часа до урока', '⏰ Warm-up 2 hours before class', '⏰ 课前2小时复习'],
  k_prep: ['🔔 Menga darsdan 5 daqiqa oldin eslatma (xona + QR davomat)', '🔔 Мне — за 5 минут до урока', '🔔 Remind me 5 minutes before class', '🔔 课前5分钟提醒我'],
  k_prompt: ["📨 Darsdan keyin «qaysi dars o'tildi?» so'rovi", '📨 После урока — «какой урок прошли?»', '📨 After class — «which lesson?» prompt', '📨 课后询问「上了哪一课」'],
  k_attcheck: ['✅ Davomat belgilanmasa eslatma', '✅ Напоминание, если посещаемость не отмечена', '✅ Reminder if attendance is not marked', '✅ 未考勤提醒'],
  chat: ['Guruhning Telegram chati', 'Telegram-чат группы', 'Group Telegram chat', '班级Telegram群'], chatOn: ['✅ Ulangan', '✅ Подключён', '✅ Linked', '✅ 已绑定'], chatOff: ['Ulanmagan', 'Не подключён', 'Not linked', '未绑定'],
  link: ['🔗 Ulash', '🔗 Подключить', '🔗 Link', '🔗 绑定'], unlink: ['Uzish', 'Отключить', 'Unlink', '解绑'],
  linkHow: ["1) Botni (@{bot}) Telegram guruhga qo'shing va admin qiling. 2) Faqat biriktirilgan laoshi o‘z Telegram hisobidan guruhga yozadi: <code>/ulash {code}</code> (24 soat amal qiladi).", '1) Добавьте бота @{bot} в группу и сделайте админом. 2) Только назначенный преподаватель пишет в группе: <code>/ulash {code}</code>', '1) Add @{bot} to the group as admin. 2) Only the assigned teacher can send in the group: <code>/ulash {code}</code>', '1) 把 @{bot} 加入群并设为管理员。2) 仅限指定老师在群里发送：<code>/ulash {code}</code>'],
  game: ["Ochiq darajalar, dars testlari, avtomatik rag'bat, jang va talaffuz mashqlari — HSK Xotira laoshi panelida.", 'Уровни, тесты, награды, битвы — в панели учителя HSK Xotira.', 'Levels, tests, rewards, battles — in the HSK Xotira teacher panel.', '等级、测验、奖励、对战——在HSK Xotira教师面板。'],
  gameGo: ['🎮 HSK Xotira sozlamalarini ochish ↗', '🎮 Открыть настройки HSK Xotira ↗', '🎮 Open HSK Xotira settings ↗', '🎮 打开HSK Xotira设置 ↗'],
  pay: ["Oylik to'lov har oy uchun alohida saqlanadi (o'tgan oylar narxi o'zgarmaydi), shuning uchun u Davomat → To'lovlar'da belgilanadi.", 'Ежемесячная плата задаётся в Посещаемость → Оплата.', 'The monthly fee is set in Attendance → Payments.', '月学费在 考勤 → 学费 中设置。'],
  payGo: ["💵 To'lovlarni ochish ↗", '💵 Открыть оплату ↗', '💵 Open payments ↗', '💵 打开学费 ↗'],
  tFreeze: ['❄️ Muzlatish', '❄️ Заморозка', '❄️ Freeze', '❄️ 冻结'],
  frozenNow: ['❄️ Guruh muzlatilgan', '❄️ Группа заморожена', '❄️ Group is frozen', '❄️ 班级已冻结'],
  freezeHint: ["Guruh amalda to'xtagan yoki keyinroq qayta ochilsa — muzlating. Avtomatik eslatmalar (dars oldidan isinish, 5 daqiqa eslatma, xulosa so'rovi, davomat eslatmasi) va «Telegram chatini ulang» eslatmalari to'xtaydi. O'quvchilar, kodlar va natijalar saqlanadi. Admin va laoshiga xabar boradi.", 'Если группа временно не занимается — заморозьте: автонапоминания остановятся, данные сохранятся.', 'If the group has paused — freeze it: automatic reminders stop, all data is kept.', '班级暂停时可冻结：自动提醒停止，数据保留。'],
  until: ['Qachongacha (ixtiyoriy — shu kuni o\'zi ochiladi)', 'До какого числа (необязательно)', 'Until (optional — reopens automatically)', '截止日期（选填，到期自动恢复）'],
  note: ['Sabab (ixtiyoriy)', 'Причина (необязательно)', 'Reason (optional)', '原因（选填）'],
  freeze: ['❄️ Muzlatish', '❄️ Заморозить', '❄️ Freeze', '❄️ 冻结'], unfreeze: ['▶ Qayta ochish', '▶ Разморозить', '▶ Reopen', '▶ 恢复'],
  noSb: ["Bu guruh hali serverga ulanmagan (o'quvchi qo'shilgach o'zi ulanadi).", 'Группа ещё не подключена к серверу.', 'This group is not on the server yet.', '该班级尚未同步到服务器。'],
};
const T = k => { const v = L[k]; return v ? (v[['uz', 'ru', 'en', 'zh'].indexOf(CI.lang)] || v[0]) : k; };
let tabMem = 'sched';

CI.groupSettings = async (gid, tab) => {
  const g = ((CI.G || {}).groups || {})[gid] || {};
  const m = CI.modal({ title: '⚙ ' + esc(g.name || T('title')), wide: true, html: `<p class="muted">…</p>` });
  const body = m.el.querySelector('.m-body');
  let info;
  try{ info = await CI.sbRpc('t_lesson_info', { p_gid: gid }); }catch(e){ body.innerHTML = `<div class="note red">${esc(CI.errMsg ? CI.errMsg(e) : e.message)}</div>`; return; }
  if(!info || !info.code){ body.innerHTML = `<div class="note">${T('noSb')}</div>`; return; }
  let S = Object.assign({ days: [], time: '' }, info.sched || {});
  tab = tab || tabMem;
  const tabs = ['sched', 'tg', 'game', 'freeze'].concat(CI.isAdmin() ? ['pay'] : []);
  const draw = () => {
    tabMem = tab;
    const dn = T('dn').split(',');
    const head = `<div class="flex" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">${tabs.map(k => `<button class="${k === tab ? 'btn-p' : 'btn-ghost'} btn-sm" data-gt="${k}">${T({ sched: 'tSched', tg: 'tTg', game: 'tGame', pay: 'tPay', freeze: 'tFreeze' }[k])}</button>`).join('')}</div>`;
    let h = info.frozen ? `<div class="note" style="background:#e8f3ff;border-color:#b9d8f7;margin-bottom:10px">${T('frozenNow')}${info.frozen.until ? ' · 📅 ' + esc(String(info.frozen.until).split('-').reverse().join('.')) : ''}${info.frozen.note ? ' · 💬 ' + esc(info.frozen.note) : ''}${info.frozen.by ? ' · 👤 ' + esc(info.frozen.by) : ''}</div>` : '';
    if(tab === 'freeze'){
      h += `<p class="muted">${T('freezeHint')}</p>` + (info.frozen ? `<button class="btn-p" id="gs-unf">${T('unfreeze')}</button>` :
        `<div class="row"><div><label>${T('until')}</label><input type="date" id="gs-until"></div><div><label>${T('note')}</label><input id="gs-note" maxlength="200"></div></div><button class="btn-p mt" id="gs-frz">${T('freeze')}</button>`);
    } else if(tab === 'sched'){
      h += `<label>${T('days')}</label><div class="flex" style="gap:6px;flex-wrap:wrap">${dn.map((d, i) => `<label class="chk" style="margin:0;padding:5px 11px;border:1px solid var(--line);border-radius:99px"><input type="checkbox" data-day="${i + 1}" ${(S.days || []).includes(i + 1) ? 'checked' : ''}> ${esc(d)}</label>`).join('')}</div>
        <div class="row mt"><div><label>${T('time')}</label><input type="time" id="gs-tm" value="${esc(S.time || '')}"></div><div><label>${T('room')}</label><input id="gs-room" maxlength="40" placeholder="${esc(T('roomPh'))}" value="${esc(S.room || '')}"></div></div>
        <label class="chk mt"><input type="checkbox" id="gs-parts" ${S.parts ? 'checked' : ''}> ${T('parts')}</label>
        <div class="flex mt" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><a href="${CI.root}davomat/?tab=off" class="muted">${T('offdays')}</a><button class="btn-p" id="gs-save">${T('save')}</button></div>`;
    } else if(tab === 'tg'){
      const chatOn = info.chat && info.chat.on;
      h += `<div class="card" style="margin:0 0 12px"><b>${T('chat')}</b> — ${chatOn ? `${T('chatOn')}${info.chat.title ? ' · ' + esc(info.chat.title) : ''}` : `<span class="muted">${T('chatOff')}</span>`}
          <div class="mt"><button class="btn-ghost btn-sm" id="gs-chat">${chatOn ? T('unlink') : T('link')}</button></div><div id="gs-how"></div></div>
        <b>${T('auto')}</b>${S.time ? ['warm', 'prep', 'prompt', 'attcheck'].map(k => `<label class="chk"><input type="checkbox" data-auto="${k}" ${S[k] !== false ? 'checked' : ''}> ${T('k_' + k)}</label>`).join('') : `<div class="note mt">${T('needSched')}</div>`}`;
    } else if(tab === 'game'){
      h += `<p class="muted">${T('game')}</p><a class="btn btn-p" target="_blank" rel="noopener" href="${CI.root}hsk-xotira/#teacher/${encodeURIComponent(info.code)}">${T('gameGo')}</a>`;
    } else {
      h += `<p class="muted">${T('pay')}</p><a class="btn btn-p" href="${CI.root}davomat/?tab=pay">${T('payGo')}</a>`;
    }
    body.innerHTML = head + h;
    body.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { tab = b.dataset.gt; draw(); });
    const sv = body.querySelector('#gs-save');
    if(sv) sv.onclick = async () => {
      const days = [...body.querySelectorAll('[data-day]')].filter(x => x.checked).map(x => +x.dataset.day), tm = body.querySelector('#gs-tm').value;
      if(!days.length || !tm) return CI.toast(T('days') + ' / ' + T('time') + ': ?', 'err');
      sv.disabled = true;
      try{ S = Object.assign(S, await CI.sbRpc('t_group_sched', { p_gid: gid, p_sched: { days, time: tm, room: body.querySelector('#gs-room').value.trim(), parts: body.querySelector('#gs-parts').checked } }));
        CI.toast(T('saved'), 'ok'); document.dispatchEvent(new CustomEvent('ci:groupSettings', { detail: { gid, sched: S } })); draw(); }
      catch(e){ sv.disabled = false; CI.toast(CI.errMsg ? CI.errMsg(e) : e.message, 'err'); }
    };
    body.querySelectorAll('[data-auto]').forEach(c => c.onchange = async () => {
      c.disabled = true;
      try{ S = Object.assign(S, await CI.sbRpc('t_group_auto', { p_code: info.code, p_key: c.dataset.auto, p_on: c.checked })); CI.toast(T('saved'), 'ok'); }
      catch(e){ c.checked = !c.checked; CI.toast(CI.errMsg ? CI.errMsg(e) : e.message, 'err'); }
      c.disabled = false;
    });
    const fz = body.querySelector('#gs-frz'), uf = body.querySelector('#gs-unf');
    const doFreeze = async (on, b) => { b.disabled = true;
      try{ const r = await CI.sbRpc('t_group_freeze', { p_gid: gid, p_on: on, p_note: on ? body.querySelector('#gs-note').value.trim() : null, p_until: on ? (body.querySelector('#gs-until').value || null) : null });
        info.frozen = r.frozen_at ? { at: r.frozen_at, until: r.frozen_until, note: r.frozen_note, by: CI.myName() } : null; CI.toast(T('saved'), 'ok');
        document.dispatchEvent(new CustomEvent('ci:groupSettings', { detail: { gid, sched: S, frozen: info.frozen } })); draw(); }
      catch(e){ b.disabled = false; CI.toast(CI.errMsg ? CI.errMsg(e) : e.message, 'err'); } };
    if(fz) fz.onclick = () => doFreeze(true, fz);
    if(uf) uf.onclick = () => doFreeze(false, uf);
    const ch = body.querySelector('#gs-chat');
    if(ch) ch.onclick = async () => {
      try{
        if(info.chat && info.chat.on){ if(!(await CI.confirm(T('unlink') + '?'))) return; await CI.sbRpc('t_group_chat_code', { p_gid: gid, p_unlink: true }); info.chat = null; draw(); return; }
        const r = await CI.sbRpc('t_group_chat_code', { p_gid: gid });
        body.querySelector('#gs-how').innerHTML = `<div class="note mt" style="font-size:13.5px">${T('linkHow').replace('{bot}', esc(r.bot || 'rest_osbot')).replace('{code}', esc(r.code))}</div>`;
      }catch(e){ CI.toast(CI.errMsg ? CI.errMsg(e) : e.message, 'err'); }
    };
  };
  draw();
};
CI.groupSettingsBtn = (gid, cls) => `<button type="button" class="${cls || 'btn-ghost btn-sm'}" onclick="CI.groupSettings('${String(gid).replace(/[^A-Za-z0-9_-]/g, '')}')">${T('open')}</button>`;
})();
