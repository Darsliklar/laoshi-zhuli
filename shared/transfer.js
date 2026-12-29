/* 🔁 Guruhni laoshidan laoshiga o'tkazish (Kabinet va Testlar → Guruhlar).
   Laoshi o'z guruhini taklif qiladi, ikkinchi laoshi tasdiqlaydi; admin va «groups_transfer» ruxsati borlar darhol o'tkaza oladi.
   Hammasini server bajaradi: chinese-content-manager worker/rest.js → /transfer, tools/group-transfer.sql */
(function () {
  'use strict';
  const CI = window.CI, esc = CI.esc, L = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz, GT = CI.GT = {};
  let mem = null, at = 0, who = '';
  const ERR = {
    no_access: () => L("Bu guruhni o'tkazish huquqi sizda yo'q.", 'У вас нет права передать эту группу.', 'You are not allowed to transfer this group.', '您没有转交该班级的权限。'),
    gone: () => L("So'rov eskirgan: hal qilingan, bekor qilingan yoki muddati o'tgan.", 'Запрос устарел: уже решён, отменён или истёк.', 'This request is no longer open: it was handled, cancelled or has expired.', '该请求已失效：已处理、已取消或已过期。'),
    changed: () => L("Guruhning laoshisi shu orada o'zgargan. Sahifani yangilang.", 'Преподаватель группы уже изменился. Обновите страницу.', "The group's teacher has changed in the meantime. Reload the page.", '该班级的老师已变更，请刷新页面。'),
    pending_exists: () => L("Bu guruh uchun ochiq so'rov bor. Avval uni bekor qiling.", 'Для этой группы уже есть открытый запрос. Сначала отмените его.', 'This group already has an open request. Cancel it first.', '该班级已有待处理的请求，请先取消。'),
    bad_teacher: () => L('Boshqa faol laoshini tanlang.', 'Выберите другого активного преподавателя.', 'Choose another active teacher.', '请选择其他在职老师。'),
    not_found: () => L('Guruh topilmadi yoki arxivda.', 'Группа не найдена или в архиве.', 'The group was not found or is archived.', '未找到该班级或已归档。'),
    too_many: () => L("Bugun juda ko'p so'rov yuborildi. Ertaga urinib ko'ring.", 'Сегодня отправлено слишком много запросов. Попробуйте завтра.', 'Too many requests today. Try again tomorrow.', '今天请求过多，请明天再试。')
  };
  const msg = e => (ERR[e && e.code] || (() => navigator.onLine === false ? L("Internet yo'q", 'Нет интернета', 'You are offline', '没有网络') : L("Serverga ulanib bo'lmadi. Birozdan keyin qayta urining.", 'Не удалось связаться с сервером. Попробуйте позже.', 'Could not reach the server. Try again shortly.', '无法连接服务器，请稍后再试。')))();
  async function api(a, args, again) {
    if (!CI.sbSession) await CI.loadScript(CI.root + 'shared/sb.js');
    const pin = await CI.sbSession(again), r = await fetch(CI.SEC_URL.replace('/auth/device', '/transfer'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ a, pin, ...args }), signal: AbortSignal.timeout(20000) });
    const d = await r.json().catch(() => ({}));
    if (d.err === 'bad_session' && !again) return api(a, args, true);
    if (!d.ok) throw Object.assign(new Error(d.err || 'server'), { code: d.err });
    return d;
  }
  GT.load = async force => { if (!force && mem && who === CI.me() && Date.now() - at < 60000) return mem; const u = CI.me(), d = await api('list'); if (u !== CI.me()) throw new Error('changed'); mem = d; at = Date.now(); who = u; return d; };
  GT.count = () => mem && who === CI.me() ? mem.inn.length : 0;
  const dt = v => new Date(v).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  const changed = () => { mem = null; window.dispatchEvent(new Event('ci:transfer')); };

  /* Menga kelgan takliflar: Kabinet bosh sahifasi va Guruhlar tepasida */
  GT.banner = async (el, force) => {
    if (!el || (CI.cfg && CI.cfg.emulator)) return;
    let d; try { d = await GT.load(force); } catch (e) { return; }
    if (!el.isConnected) return;
    el.innerHTML = d.inn.map(x => `<div class="gt-in" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;border:2px solid #c8963e;background:rgba(200,150,62,.12);border-radius:16px;padding:14px 18px;margin:0 0 14px"><div style="flex:1 1 260px;min-width:0"><b>🔁 ${L(`${esc(x.from_name)} sizga «${esc(x.gname)}» guruhini topshirmoqchi`, `${esc(x.from_name)} хочет передать вам группу «${esc(x.gname)}»`, `${esc(x.from_name)} wants to hand over the group “${esc(x.gname)}” to you`, `${esc(x.from_name)} 想把班级「${esc(x.gname)}」交给您`)}</b>${x.note ? `<div>💬 ${esc(x.note)}</div>` : ''}<div class="muted small">${L("Qabul qilsangiz, o'quvchilar, kodlar, davomat va guruh chati ham sizga o'tadi.", 'Если примете, к вам перейдут ученики, коды, посещаемость и чат группы.', 'If you accept, the students, codes, attendance and group chat move to you too.', '接收后，学生、代码、考勤和班级群也由您管理。')} ${L('Muddati', 'До', 'Open until', '有效期至')}: ${dt(x.expires_at)}</div></div>
      <div style="display:flex;gap:8px"><button type="button" class="btn-brand" data-gt="accept" data-id="${esc(x.id)}">✅ ${L('Qabul qilaman', 'Принимаю', 'Accept', '接收')}</button><button type="button" class="btn-ghost" data-gt="decline" data-id="${esc(x.id)}">${L("Yo'q", 'Нет', 'No', '不接收')}</button></div></div>`).join('');
    el.querySelectorAll('[data-gt]').forEach(b => b.onclick = async () => {
      const a = b.dataset.gt, x = d.inn.find(y => y.id === b.dataset.id); if (!x) return;
      if (a === 'decline' && !await CI.confirm(L(`«${esc(x.gname)}» guruhini qabul qilmaysizmi?`, `Не принимать группу «${esc(x.gname)}»?`, `Decline the group “${esc(x.gname)}”?`, `不接收班级「${esc(x.gname)}」吗？`))) return;
      el.querySelectorAll('button').forEach(y => y.disabled = true);
      try { await api(a, { id: x.id }); CI.toast(a === 'accept' ? L(`«${x.gname}» endi sizning guruhingiz`, `«${x.gname}» теперь ваша группа`, `“${x.gname}” is now your group`, `「${x.gname}」现在由您负责`) : L('Rad etildi', 'Отклонено', 'Declined', '已拒绝'), 'ok'); CI.log('group.transfer', { targetName: x.gname, groupId: x.zgid, note: a + ' ← ' + x.from_name }); }
      catch (e) { CI.toast(msg(e), 'err'); }
      changed(); GT.banner(el, true);
    });
  };

  /* gid berilsa — shu guruh; berilmasa hamma guruhdan tanlanadi (Kabinet, admin va ruxsati borlar) */
  GT.open = async gid => {
    const m = CI.modal({ title: '🔁 ' + L("Guruhni boshqa laoshiga o'tkazish", 'Передать группу другому преподавателю', 'Transfer a group to another teacher', '把班级转给其他老师'), wide: true, html: `<p class="muted">…</p>` }), box = m.el.querySelector('.m-body');
    let d, T, G;
    try { [d, T, G] = await Promise.all([GT.load(true), CI.db.ref('teachers').once('value').then(s => s.val() || {}), CI.db.ref('groups').once('value').then(s => s.val() || {})]); }
    catch (e) { box.innerHTML = `<div class="note red">${esc(msg(e))}</div>`; return; }
    const me = d.me, can = g => g && !g.archived && (me.transfer || (me.give && g.ownerUid === me.uid)), name = u => (T[u] || {}).name || '—';
    const list = Object.entries(G).filter(([, g]) => can(g)).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name)));
    if (gid ? !can(G[gid]) : !list.length) { box.innerHTML = `<div class="note red">${esc(ERR.no_access())}</div>`; return; }
    const ST = { accepted: '✅ ' + L("o'tdi", 'передана', 'moved', '已转'), declined: '✖️ ' + L('rad etildi', 'отклонено', 'declined', '未接收'), cancelled: '🚫 ' + L('bekor qilindi', 'отменено', 'cancelled', '已取消'), expired: '⌛ ' + L("muddati o'tdi", 'истекло', 'expired', '已过期'), failed: '⚠️ ' + L('bajarilmadi', 'не выполнено', 'failed', '未完成') };
    const line = x => `${esc(x.gname)}<div class="muted small">${esc(x.from_name)} → ${esc(x.to_name)}</div>`;
    box.innerHTML = `<form id="gtF">
      ${gid ? `<p><b>${esc(G[gid].name)}</b> <span class="muted">· ${L('hozirgi laoshi', 'сейчас ведёт', 'current teacher', '现任老师')}: ${esc(name(G[gid].ownerUid))}</span></p>` : `<label>${L('Guruh', 'Группа', 'Group', '班级')}</label><select name="g">${list.map(([id, g]) => `<option value="${esc(id)}">${esc(g.name)} · ${esc(name(g.ownerUid))}</option>`).join('')}</select>`}
      <label>${L('Yangi laoshi', 'Новый преподаватель', 'New teacher', '新老师')}</label><select name="t" required></select>
      ${me.transfer ? `<div style="margin:12px 0"><label class="chk"><input type="radio" name="how" value="direct" ${gid && G[gid].ownerUid === me.uid ? '' : 'checked'}> ${L("Darhol o'tkazish (tasdiqsiz)", 'Передать сразу (без подтверждения)', 'Transfer now (no confirmation)', '立即转交（无需确认）')}</label><label class="chk"><input type="radio" name="how" value="ask" ${gid && G[gid].ownerUid === me.uid ? 'checked' : ''}> ${L("Yangi laoshi tasdiqlagach o'tkazish", 'Передать после подтверждения новым преподавателем', 'Transfer once the new teacher confirms', '新老师确认后再转交')}</label></div>` : `<p class="muted small">${L("Yangi laoshi tasdiqlagandan keyin guruh o'tadi. Unga Telegram va Kabinetda xabar boradi.", 'Группа перейдёт после подтверждения. Новый преподаватель получит сообщение в Telegram и в кабинете.', 'The group moves once the new teacher confirms. They get a message in Telegram and in their cabinet.', '新老师确认后班级才会转交，对方会在 Telegram 和工作台收到通知。')}</p>`}
      <label class="chk"><input type="checkbox" name="keep"> <span id="gtKeep"></span></label>
      <label>${L('Izoh (ixtiyoriy)', 'Комментарий (необязательно)', 'Note (optional)', '备注（选填）')}</label><input name="n" maxlength="300">
      <p class="muted small">${L("Guruh, o'quvchilar, ularning kodlari, davomat va guruh chati yangi laoshiga o'tadi. Eski laoshi tuzgan testlar uning o'zida qoladi.", 'К новому преподавателю переходят группа, ученики, их коды, посещаемость и чат. Тесты прежнего преподавателя остаются у него.', "The group, students, their codes, attendance and group chat move to the new teacher. Tests made by the previous teacher stay with them.", '班级、学生、学生代码、考勤和班级群会转给新老师，原老师编写的测验仍归原老师。')}</p>
      <button class="btn-brand" type="submit"></button></form>
      ${d.out.length ? `<h3 class="mt">⏳ ${L('Javob kutilmoqda', 'Ждут ответа', 'Waiting for an answer', '等待答复')}</h3><div class="tbl"><table>${d.out.map(x => `<tr><td>${line(x)}</td><td class="nowrap muted">${dt(x.expires_at)}</td><td style="text-align:right"><button type="button" class="btn-ghost btn-xs" data-x="${esc(x.id)}">🚫 ${L('Bekor qilish', 'Отменить', 'Cancel', '取消')}</button></td></tr>`).join('')}</table></div>` : ''}
      ${d.log.length ? `<details class="mt"><summary>${L('Oldingi o\'tkazishlar', 'Прошлые передачи', 'Past transfers', '历史记录')}</summary><div class="tbl"><table>${d.log.map(x => `<tr><td>${line(x)}</td><td class="nowrap">${ST[x.status] || ''}</td><td class="nowrap muted">${dt(x.at)}</td></tr>`).join('')}</table></div></details>` : ''}`;
    const f = box.querySelector('#gtF'), E = n => f.elements.namedItem(n), cur = () => gid || E('g').value, how = () => me.transfer ? f.querySelector('[name=how]:checked').value : 'ask', go = f.querySelector('button[type=submit]');
    const paint = () => {
      const g = G[cur()], old = E('t').value;
      E('t').innerHTML = `<option value="">${L('Tanlang', 'Выберите', 'Choose', '请选择')}</option>` + Object.entries(T).filter(([u, x]) => x.active !== false && u !== g.ownerUid).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name))).map(([u, x]) => `<option value="${esc(u)}" ${u === old ? 'selected' : ''}>${esc(x.name)}</option>`).join('');
      box.querySelector('#gtKeep').textContent = g.ownerUid === me.uid ? L("Men yordamchi laoshi bo'lib qolaman", 'Я останусь помощником в группе', 'I stay on as a helper teacher', '我继续担任协助老师') : L("Eski laoshi yordamchi bo'lib qoladi", 'Прежний преподаватель останется помощником', 'The previous teacher stays on as a helper', '原老师继续担任协助老师');
      go.textContent = how() === 'direct' ? '🔁 ' + L("O'tkazish", 'Передать', 'Transfer', '转交') : '📨 ' + L("So'rov yuborish", 'Отправить запрос', 'Send request', '发送请求');
    };
    f.onchange = paint; paint();
    f.onsubmit = async ev => {
      ev.preventDefault(); const id = cur(), g = G[id], to = E('t').value, direct = how() === 'direct'; if (!to) return;
      const nm = name(to); if (direct && !await CI.confirm(L(`«${esc(g.name)}» guruhi ${esc(name(g.ownerUid))}dan ${esc(nm)}ga hoziroq o'tkazilsinmi?`, `Передать группу «${esc(g.name)}» сейчас? ${esc(name(g.ownerUid))} → ${esc(nm)}`, `Transfer “${esc(g.name)}” now? ${esc(name(g.ownerUid))} → ${esc(nm)}`, `现在就把「${esc(g.name)}」从 ${esc(name(g.ownerUid))} 转给 ${esc(nm)} 吗？`))) return;
      go.disabled = true;
      try {
        const r = await api('new', { gid: id, to, direct, keep: E('keep').checked, note: E('n').value });
        CI.log('group.transfer', { targetName: g.name, groupId: id, note: name(g.ownerUid) + ' → ' + nm + (direct ? '' : ' (?)') });
        CI.toast((direct ? L(`Guruh ${nm}ga o'tdi`, `Группа передана: ${nm}`, `The group moved to ${nm}`, `班级已转给 ${nm}`) : L(`So'rov yuborildi: ${nm}`, `Запрос отправлен: ${nm}`, `Request sent: ${nm}`, `请求已发送：${nm}`)) + (r.told ? '' : ' · ' + L("Telegrami ulanmagan, xabarni Kabinetda ko'radi", 'Telegram не подключён, увидит в кабинете', 'no Telegram linked, they will see it in the cabinet', '对方未绑定 Telegram，将在工作台看到')), 'ok');
        changed(); m.close();
      } catch (e) { CI.toast(msg(e), 'err'); go.disabled = false; }
    };
    box.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { b.disabled = true; try { await api('cancel', { id: b.dataset.x }); CI.toast('✓', 'ok'); b.closest('tr').remove(); changed(); } catch (e) { CI.toast(msg(e), 'err'); b.disabled = false; } });
  };
})();
