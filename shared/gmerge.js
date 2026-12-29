/* 🧬 Guruhlarni birlashtirish (faqat admin): Guruhlar → ⋯. Eski guruhdagi hamma o'quvchi tanlangan guruhga o'tadi, eskisi arxivlanadi.
   Tartib: 1) serverda zaxira (t_group_merge_start) → 2) Firebase'da bitta yozuv bilan ko'chirish → 3) server (t_group_merge_done) → 4) takror yozuvlarni birlashtirish.
   Uzilib qolsa, qolgan joyidan davom ettiriladi (CI.ls: g.merge). SQL: tools/group-merge.sql */
(function () {
  'use strict';
  const CI = window.CI, G = CI.G, esc = CI.esc, L = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz, M = CI.GM = {};
  const norm = x => String(x || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '');
  M.norm = norm;
  const rpc = async (fn, a) => { if (!CI.sbRpc) await CI.loadScript(CI.root + 'shared/sb.js'); return CI.sbRpc(fn, a); };
  const val = p => CI.db.ref(p).once('value').then(s => s.val() || {});
  /* Bir xil ismlilar: har o'quvchi ko'pi bilan bitta juftga tushadi */
  M.match = (A, B) => { const out = {}, used = new Set(); for (const [sid, s] of Object.entries(A)) { const n = norm(s.name), k = n && Object.keys(B).find(x => !used.has(x) && norm(B[x].name) === n); if (k) { out[sid] = k; used.add(k); } } return out; };

  /* pairs: { eskiSid: yangiGuruhdagiSid } — bir odam */
  M.run = async (from, to, pairs, onStep) => {
    if (!CI.isAdmin()) throw new Error('no_access');
    onStep(L('Tekshirilmoqda…', 'Проверка…', 'Checking…', '正在检查…'));
    const mo = CI.dayKey().slice(0, 7);
    const [A, B, attA, attB, tests, pay, cfg] = await Promise.all([G.loadStudents(from), G.loadStudents(to), val('attendance/' + from), val('attendance/' + to),
      CI.db.ref('tests').orderByChild('groupId').equalTo(from).once('value').then(s => s.val() || {}), val('payments'), val('payCfg')]);
    for (const [d, k] of Object.entries(pairs)) if (!A[d] || !B[k]) throw new Error('changed');
    if (new Set(Object.values(pairs)).size !== Object.keys(pairs).length) throw new Error('changed');
    const fee = m => { const f = ((pay[m] || {})[from] || {})._fee; return f != null ? +f || 0 : +((cfg.groups || {})[from]) || 0; };
    const months = Object.keys(pay).filter(m => m >= mo && pay[m][from]);
    const id = await rpc('t_group_merge_start', { p_from: from, p_to: to, p_backup: { students: A, pairs, tests: Object.keys(tests), payments: Object.fromEntries(months.map(m => [m, pay[m][from]])), group: G.groups[from] } });
    onStep(L("O'quvchilar ko'chirilmoqda…", 'Перенос учеников…', 'Moving students…', '正在转移学生…'));
    const up = {}, used = new Set(Object.values(B).map(s => s.code)), codes = [];
    for (const [sid, s] of Object.entries(A)) {
      let code = s.code; if (used.has(code)) { code = await G.freeCode(used); if (!pairs[sid]) codes.push([s.name, code]); } used.add(code);
      const n = Object.assign({}, s, { code, movedFrom: from, movedAt: Date.now() });
      up['groupStudents/' + to + '/' + sid] = n; up['groupStudents/' + from + '/' + sid] = null;
      up['roster/' + from + '/' + await CI.codeHash(from, s.code)] = null;
      if (code !== s.code) up['codes/' + await CI.codeIdx(s.code)] = null;
      if (!s.frozen) { up['roster/' + to + '/' + await CI.codeHash(to, code)] = { s: sid, n: s.name }; up['codes/' + await CI.codeIdx(code)] = { g: to }; }
      // Shu kuni ikkala guruhda ham dars bo'lgan bo'lsa, davomati yangi jurnalda ham ko'rinadi. Boshqa kunlar eski (arxiv) jurnalda qoladi
      for (const [k, v] of Object.entries(attA)) { const r = v && v.rec && v.rec[sid]; if (r && attB[k] && attB[k].rec && !attB[k].rec[sid]) up['attendance/' + to + '/' + k + '/rec/' + sid] = r; }
      // Shu va keyingi oylar to'lovi: summa aniq yoziladi, guruh narxi boshqacha bo'lsa ham o'zgarmaydi
      for (const m of months) { const r = pay[m][from][sid]; if (!r) continue; const x = Object.assign({}, r); if (x.st === 'paid' && x.amt == null) x.amt = fee(m); up['payments/' + m + '/' + to + '/' + sid] = x; up['payments/' + m + '/' + from + '/' + sid] = null; }
      const st = ((cfg.stopped || {})[from] || {})[sid]; if (st) { up['payCfg/stopped/' + to + '/' + sid] = st; up['payCfg/stopped/' + from + '/' + sid] = null; }
    }
    for (const tid of Object.keys(tests)) up['tests/' + tid + '/groupId'] = to;
    up['groups/' + from + '/archived'] = true; up['groups/' + from + '/mergedTo'] = to;
    const p = { id, from, to, pairs, u: CI.me() };
    await CI.db.ref().update(up);
    CI.ls.set('g.merge', JSON.stringify(p));
    CI.log('group.merge', { targetName: (G.groups[to] || {}).name, groupId: to, note: (G.groups[from] || {}).name + ' → ' + (G.groups[to] || {}).name + ' · ' + Object.keys(A).length });
    const r = await M.finish(p, onStep);
    return Object.assign(r, { moved: Object.keys(A).length, tests: Object.keys(tests).length, codes });
  };
  M.finish = async (p, onStep) => {
    onStep(L('Server yangilanmoqda…', 'Обновление сервера…', 'Updating the server…', '正在更新服务器…'));
    const sx = await rpc('t_group_merge_done', { p_id: p.id });
    await G.loadStudents(p.to); const cache = {}, P = Object.entries(p.pairs), S = () => G.students[p.to] || {}; let n = 0;
    const att = P.length ? await val('attendance/' + p.from) : {}, up = {};
    for (const [drop, keep] of P) for (const [k, v] of Object.entries(att)) { const r = v && v.rec && v.rec[drop]; if (!r) continue; if (!v.rec[keep]) up[k + '/rec/' + keep] = r; up[k + '/rec/' + drop] = null; }
    for (const [drop, keep] of P) {
      n++; if (!S()[drop] || !S()[keep]) continue;
      onStep(L(`Takrorlar birlashtirilmoqda: ${n}/${P.length}`, `Объединение дублей: ${n}/${P.length}`, `Merging duplicates: ${n}/${P.length}`, `正在合并重复学生：${n}/${P.length}`));
      const D = S()[drop], K = S()[keep]; if (D.addedAt && (!K.addedAt || D.addedAt < K.addedAt)) await CI.db.ref('groupStudents/' + p.to + '/' + keep + '/addedAt').set(D.addedAt);
      if (!K.movedFrom) await CI.db.ref('groupStudents/' + p.to + '/' + keep + '/movedFrom').set(p.from);
      await G.mergeStudents(p.to, keep, drop, null, cache); await G.loadStudents(p.to);
    }
    if (Object.keys(up).length) await CI.db.ref('attendance/' + p.from).update(up);
    CI.ls.set('g.merge', '');
    return { dups: P.length, chat: !!sx.chat, homework: sx.homework || 0 };
  };
  const pending = () => { try { const p = JSON.parse(CI.ls.get('g.merge') || 'null'); return p && p.u === CI.me() && G.groups[p.to] ? p : null; } catch (e) { return null; } };
  const errT = e => { const m = String(e && e.message || e); return /not_synced/.test(m) ? L('Yangi guruh serverda hali yo\'q. Kabinetdan chiqib qayta kiring va yana urining.', 'Новой группы ещё нет на сервере. Выйдите, войдите снова и повторите.', 'The target group is not on the server yet. Sign out, sign in and try again.', '目标班级尚未同步，请重新登录后再试。')
    : /changed/.test(m) ? L("Ro'yxat shu orada o'zgargan. Oynani qayta oching.", 'Список изменился. Откройте окно снова.', 'The list has changed. Reopen this window.', '名单已变更，请重新打开。') : /no_access/.test(m) ? L('Faqat admin uchun.', 'Только для админа.', 'Admins only.', '仅限管理员。') : CI.errMsg(e); };

  M.open = async from => {
    if (!CI.isAdmin()) return;
    const g = G.groups[from], m = CI.modal({ title: '🧬 ' + L("Boshqa guruhga qo'shib yuborish", 'Объединить с другой группой', 'Merge into another group', '合并到其他班级'), wide: true, html: '<div id="gm"></div>' }), box = m.el.querySelector('#gm');
    let busy = false;
    const go = async (fn, foot) => {
      if (busy) return; busy = true; m.el.querySelectorAll('.m-act button').forEach(b => b.disabled = true);
      box.innerHTML = `<p id="gmS" role="status">⏳</p><p class="muted small">${L('Oynani yopmang.', 'Не закрывайте окно.', 'Keep this window open.', '请不要关闭窗口。')}</p>`;
      try { const r = await fn(x => { const s = box.querySelector('#gmS'); if (s) s.textContent = '⏳ ' + x; }); box.innerHTML = foot(r); }
      catch (e) { const p = pending(); box.innerHTML = `<div class="note red">${esc(errT(e))}</div>${p ? `<p>${L("O'quvchilar ko'chirilgan, oxirgi qadam tugamadi. Hech narsa yo'qolmagan.", 'Ученики перенесены, последний шаг не завершён. Ничего не потеряно.', 'The students were moved but the last step did not finish. Nothing is lost.', '学生已转移，最后一步未完成，数据没有丢失。')}</p><button class="btn-brand" id="gmR">🔄 ${L('Davom ettirish', 'Продолжить', 'Continue', '继续')}</button>` : ''}`; const b = box.querySelector('#gmR'); if (b) b.onclick = () => go(s => M.finish(p, s), done); }
      busy = false; m.el.querySelectorAll('.m-act button').forEach(b => b.disabled = false);
    };
    const done = r => `<h3>✅ ${L('Guruhlar birlashtirildi', 'Группы объединены', 'The groups are merged', '班级已合并')}</h3><ul style="padding-left:22px">${r.moved != null ? `<li>${L(`${r.moved} o'quvchi o'tdi`, `Перенесено учеников: ${r.moved}`, `${r.moved} students moved`, `已转移 ${r.moved} 名学生`)}</li>` : ''}${r.dups ? `<li>${L(`${r.dups} ta takror yozuv birlashtirildi`, `Объединено дублей: ${r.dups}`, `${r.dups} duplicate records merged`, `已合并 ${r.dups} 条重复记录`)}</li>` : ''}${r.tests ? `<li>${L(`${r.tests} ta test yangi guruhga o'tdi`, `Перенесено тестов: ${r.tests}`, `${r.tests} tests moved`, `已转移 ${r.tests} 个测验`)}</li>` : ''}${r.chat ? `<li>${L('Guruh chati ham yangi guruhga ulandi', 'Чат группы тоже подключён к новой группе', 'The group chat is now linked to the new group', '班级群也已绑定到新班级')}</li>` : ''}</ul>${(r.codes || []).length ? `<div class="note"><b>${L('Kodi yangilanganlar:', 'Код изменён:', 'New codes:', '代码已更换：')}</b> ${r.codes.map(([n, c]) => esc(n) + ' <b class="code">' + esc(c) + '</b>').join(', ')}</div>` : ''}`;
    const p0 = pending(); if (p0) { box.innerHTML = `<p>${L('Oldingi birlashtirish tugamagan:', 'Прошлое объединение не завершено:', 'An earlier merge did not finish:', '上次合并未完成：')} <b>${esc((G.groups[p0.from] || {}).name || '')} → ${esc(G.groups[p0.to].name)}</b></p><button class="btn-brand" id="gmR">🔄 ${L('Davom ettirish', 'Продолжить', 'Continue', '继续')}</button>`; box.querySelector('#gmR').onclick = () => go(s => M.finish(p0, s), done); return; }
    const T = Object.entries(G.groups).filter(([id, x]) => id !== from && !x.archived).sort((a, b) => String(a[1].name).localeCompare(String(b[1].name)));
    if (!T.length) { box.innerHTML = `<p class="muted">${L("Boshqa guruh yo'q", 'Других групп нет', 'There are no other groups', '没有其他班级')}</p>`; return; }
    await G.loadTeachers().catch(() => {});
    const own = x => esc((G.teachers[x.ownerUid] || {}).name || x.ownerName || '—');
    const same = T.find(([, x]) => norm(x.name) === norm(g.name));
    box.innerHTML = `<p><b>${esc(g.name)}</b> <span class="muted">· ${own(g)}</span></p><label>${L("Qaysi guruhga qo'shilsin?", 'В какую группу перенести?', 'Merge into which group?', '合并到哪个班级？')}</label><select id="gmT"><option value="">${L('Tanlang', 'Выберите', 'Choose', '请选择')}</option>${T.map(([id, x]) => `<option value="${esc(id)}" ${same && same[0] === id ? 'selected' : ''}>${esc(x.name)} · ${own(x)}</option>`).join('')}</select><div id="gmP" class="mt"></div>`;
    const sel = box.querySelector('#gmT'), plan = box.querySelector('#gmP');
    sel.onchange = async () => {
      const to = sel.value; plan.innerHTML = to ? '<p class="muted">⏳</p>' : ''; if (!to) return;
      let A, B; try { [A, B] = await Promise.all([G.loadStudents(from), G.loadStudents(to)]); } catch (e) { plan.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; return; }
      if (sel.value !== to || busy) return;
      const auto = M.match(A, B), la = G.sortedStudents(from, true), lb = G.sortedStudents(to, true), nd = Object.keys(auto).length;
      if (!la.length) { plan.innerHTML = `<p class="muted">${L("Bu guruhda o'quvchi yo'q. Uni oddiy «Arxivga olish» bilan yoping.", 'В этой группе нет учеников. Просто отправьте её в архив.', 'This group has no students. Simply archive it.', '该班级没有学生，直接归档即可。')}</p>`; return; }
      const opts = c => `<option value="">➕ ${L("Yangi o'quvchi bo'lib o'tadi", 'Перейдёт как новый ученик', 'Moves as a new student', '作为新学生转入')}</option>` + lb.map(([id, s]) => `<option value="${esc(id)}" ${c === id ? 'selected' : ''}>🔗 ${L('Shu odam:', 'Это он:', 'Same person:', '同一人：')} ${esc(s.name)}</option>`).join('');
      plan.innerHTML = `${nd ? `<div class="note">⚠️ ${L(`${nd} o'quvchi ikkala guruhda ham bor. Ular bitta yozuv bo'lib birlashadi, yangi guruhdagi kodi qoladi. Bitta ismli ikki xil odam bo'lsa, qatorda «Yangi o'quvchi»ni tanlang.`, `${nd} учеников есть в обеих группах. Их записи объединятся, останется код новой группы. Если это однофамильцы, выберите «новый ученик».`, `${nd} students are in both groups. Their records will be merged and the code from the new group stays. If two different people share a name, choose “new student”.`, `有 ${nd} 名学生同时在两个班级，将合并为一条记录并保留新班级的代码。如为同名不同人，请选择“作为新学生转入”。`)}</div>` : ''}
        ${nd === la.length ? `<div class="note red">${L("Bu guruhdagi hamma o'quvchi yangi guruhda ham bor. Eski nusxa bo'lsa, birlashtirmasdan arxivga olish ham kifoya.", 'Все ученики уже есть в новой группе. Если это старая копия, достаточно архива.', 'Every student is already in the other group. If this is an old copy, archiving it is enough.', '该班所有学生都已在目标班级。如只是旧副本，归档即可。')}</div>` : ''}
        <div class="tbl mt"><table>${la.map(([id, s], i) => `<tr><td><span class="muted">${i + 1}.</span> ${s.frozen ? '🧊 ' : ''}${esc(s.name)}</td><td><select data-s="${esc(id)}" style="min-width:150px">${opts(auto[id])}</select></td></tr>`).join('')}</table></div>
        <p class="muted small">${L("O'quvchilar, kodlar, test natijalari, vazifalar va shu oy to'lovi o'tadi. Oldingi davomat arxivdagi guruhda saqlanadi va o'quvchining umumiy foizida hisoblanadi. Eski guruh o'chmaydi, arxivga tushadi. Takror yozuvlarni qayta ajratib bo'lmaydi.", 'Переходят ученики, коды, результаты тестов, задания и оплата за этот месяц. Прежняя посещаемость хранится в архивной группе и входит в общий процент ученика. Старая группа не удаляется, а уходит в архив. Объединённые дубли нельзя разделить обратно.', "Students, codes, test results, homework and this month's payments move. Earlier attendance stays in the archived group and counts in each student's overall percentage. The old group is archived, not deleted. Merged duplicates cannot be split again.", '学生、代码、测验成绩、作业和本月缴费会转移。以前的考勤保存在归档班级中，并计入学生总出勤率。旧班级只归档不删除。合并后的重复记录无法再拆分。')}</p>
        <button class="btn-brand" id="gmGo">🧬 ${L('Birlashtirish', 'Объединить', 'Merge', '合并')}</button>`;
      plan.querySelector('#gmGo').onclick = async () => {
        const pairs = {}; plan.querySelectorAll('[data-s]').forEach(x => { if (x.value) pairs[x.dataset.s] = x.value; });
        if (new Set(Object.values(pairs)).size !== Object.keys(pairs).length) return CI.toast(L("Ikki o'quvchi bitta odamga bog'langan. To'g'rilang.", 'Два ученика связаны с одним человеком. Исправьте.', 'Two students point to the same person. Correct it.', '两名学生关联到同一人，请修改。'), 'err');
        const nm = esc(G.groups[to].name);
        if (!await CI.confirm(L(`«${esc(g.name)}» → «${nm}»\n${la.length} o'quvchi o'tadi, shundan ${Object.keys(pairs).length} tasi takror sifatida birlashadi. Boshlaymizmi?`, `«${esc(g.name)}» → «${nm}»\nПерейдут ${la.length}, из них дублей: ${Object.keys(pairs).length}. Начать?`, `“${esc(g.name)}” → “${nm}”\n${la.length} students move, ${Object.keys(pairs).length} of them as duplicates. Start?`, `「${esc(g.name)}」→「${nm}」\n共转移 ${la.length} 名学生，其中 ${Object.keys(pairs).length} 名为重复合并。开始吗？`), { danger: true })) return;
        go(s => M.run(from, to, pairs, s), done);
      };
    };
    if (sel.value) sel.onchange();
  };
})();
