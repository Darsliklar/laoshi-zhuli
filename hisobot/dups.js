/* ============================================================================
   👥 BIR XIL ISMLILAR (faqat administrator)
   Barcha guruhlardagi bir xil (yoki juda o'xshash) ismli o'quvchilarni topadi va har juftlikni
   yonma-yon solishtiradi: test natijalari, davomat, to'lov, HSK Xotira (o'yinlar, XP, faol kunlar,
   kuchukcha, bot, ota-ona), qaysi qurilma/brauzerdan kirgani (Zhuli test sessiyalari va QR davomat).
   Amallar: 🧊 muzlatish (qaytarsa bo'ladi), 🔗 birlashtirish (bir guruhda bo'lsa), 🗑 o'chirish.
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('dp.' + k, v);
CI.add({
uz:{ 'hb.tab.dups':"👥 Bir xil ismlilar", 'dp.hint':"Barcha guruhlarda ismi bir xil bo'lgan o'quvchilar. Har juftlikda ikkala yozuvning yutuqlari va qaysi qurilmadan kirgani ko'rsatiladi. Qaysi biri ishlatilayotganini ko'rib, ikkinchisini muzlating (qaytarsa bo'ladi) yoki o'chiring.",
  'dp.loading':"Barcha guruhlar, natijalar va qurilmalar o'qilmoqda…", 'dp.none':"Bir xil ismli o'quvchi topilmadi 🎉", 'dp.pairs':"{n} ta juftlik", 'dp.group':'Guruh', 'dp.code':'Kod',
  'dp.tests':'Zhuli testlari', 'dp.best':"o'rtacha {p}%", 'dp.att':'Davomat', 'dp.pay':"To'lovlar", 'dp.months':'{n} oy', 'dp.game':'HSK Xotira', 'dp.games':"{n} o'yin · {xp} XP · {d} kun",
  'dp.dog':'🐶 kuchukcha', 'dp.tg':'Bot', 'dp.tg.ok':'✅ ulangan', 'dp.tg.blocked':'⛔ bloklagan', 'dp.tg.none':'— ulanmagan', 'dp.parents':'👨‍👩‍👧 ota-ona: {n}', 'dp.last':"Oxirgi faollik",
  'dp.dev':'Qurilmalar', 'dp.noDev':"— qurilma ma'lumoti yo'q", 'dp.same':"⚠️ Ikkala yozuvga BIR qurilmadan kirilgan — bu bitta odam", 'dp.diff':"Qurilmalar har xil — ehtimol ikki xil odam (adashlar)",
  'dp.empty':"bo'sh yozuv", 'dp.active':"ishlatilayapti", 'dp.suggest':"Tavsiya: bo'sh yozuvni muzlating",
  'dp.freeze':'🧊 Muzlatish', 'dp.unfreeze':'♻️ Muzdan chiqarish', 'dp.del':"🗑 O'chirish", 'dp.merge':'🔗 Birlashtirish', 'dp.frozen':'🧊 muzlatilgan',
  'dp.freezeQ':"{name} ({group}, kod {code}) muzlatilsinmi?\n\nKodi ishlamay qoladi, ro'yxatlarda (davomat, to'lov, hisobot) ko'rinmaydi, botdan avtomatik xabar bormaydi. Barcha natijalari saqlanadi — istalgan vaqt «Muzdan chiqarish» mumkin.",
  'dp.delQ':"{name} ({group}, kod {code}) guruhdan o'chirilsinmi?\n\nKodi ishlamay qoladi. Eski natijalar bazada qoladi, lekin ro'yxatdan yo'qoladi. Qaytarib bo'lmaydi — ishonchingiz komil bo'lmasa, muzlating.",
  'dp.done':'Bajarildi', 'dp.sbErr':"Firebase'da bajarildi, HSK Xotira'da xato: {e}", 'dp.ua':'{n} marta', 'dp.qr':'QR davomat', 'dp.test':'test' },
ru:{ 'hb.tab.dups':'👥 Одинаковые имена', 'dp.hint':'Ученики с одинаковыми именами во всех группах. Для каждой пары — достижения обеих записей и с каких устройств входили. Посмотрите, какая запись используется, и заморозьте (можно вернуть) или удалите другую.',
  'dp.loading':'Читаю группы, результаты и устройства…', 'dp.none':'Одинаковых имён не найдено 🎉', 'dp.pairs':'Пар: {n}', 'dp.group':'Группа', 'dp.code':'Код',
  'dp.tests':'Тесты Zhuli', 'dp.best':'в среднем {p}%', 'dp.att':'Посещаемость', 'dp.pay':'Оплаты', 'dp.months':'{n} мес.', 'dp.game':'HSK Xotira', 'dp.games':'{n} игр · {xp} XP · {d} дн.',
  'dp.dog':'🐶 щенок', 'dp.tg':'Бот', 'dp.tg.ok':'✅ подключён', 'dp.tg.blocked':'⛔ заблокировал', 'dp.tg.none':'— не подключён', 'dp.parents':'👨‍👩‍👧 родители: {n}', 'dp.last':'Последняя активность',
  'dp.dev':'Устройства', 'dp.noDev':'— нет данных об устройствах', 'dp.same':'⚠️ В обе записи входили с ОДНОГО устройства — это один человек', 'dp.diff':'Устройства разные — возможно, два разных человека (тёзки)',
  'dp.empty':'пустая запись', 'dp.active':'используется', 'dp.suggest':'Совет: заморозьте пустую запись',
  'dp.freeze':'🧊 Заморозить', 'dp.unfreeze':'♻️ Разморозить', 'dp.del':'🗑 Удалить', 'dp.merge':'🔗 Объединить', 'dp.frozen':'🧊 заморожен',
  'dp.freezeQ':'Заморозить {name} ({group}, код {code})?\n\nКод перестанет работать, ученик скрыт из списков (посещаемость, оплата, отчёты), бот не шлёт автосообщения. Все результаты сохраняются — можно разморозить в любой момент.',
  'dp.delQ':'Удалить {name} ({group}, код {code}) из группы?\n\nКод перестанет работать. Старые результаты остаются в базе, но исчезнут из списков. Отменить нельзя — если не уверены, заморозьте.',
  'dp.done':'Готово', 'dp.sbErr':'В Firebase готово, ошибка в HSK Xotira: {e}', 'dp.ua':'{n} раз', 'dp.qr':'QR-посещаемость', 'dp.test':'тест' },
en:{ 'hb.tab.dups':'👥 Same names', 'dp.hint':'Students with the same name across all groups. Each pair shows both records\' achievements and the devices used. See which record is in use, then freeze (reversible) or delete the other.',
  'dp.loading':'Reading groups, results and devices…', 'dp.none':'No duplicate names found 🎉', 'dp.pairs':'{n} pairs', 'dp.group':'Group', 'dp.code':'Code',
  'dp.tests':'Zhuli tests', 'dp.best':'avg {p}%', 'dp.att':'Attendance', 'dp.pay':'Payments', 'dp.months':'{n} mo', 'dp.game':'HSK Memory', 'dp.games':'{n} games · {xp} XP · {d} days',
  'dp.dog':'🐶 puppy', 'dp.tg':'Bot', 'dp.tg.ok':'✅ linked', 'dp.tg.blocked':'⛔ blocked', 'dp.tg.none':'— not linked', 'dp.parents':'👨‍👩‍👧 parents: {n}', 'dp.last':'Last active',
  'dp.dev':'Devices', 'dp.noDev':'— no device data', 'dp.same':'⚠️ Both records were used from the SAME device — same person', 'dp.diff':'Different devices — possibly two different people',
  'dp.empty':'empty record', 'dp.active':'in use', 'dp.suggest':'Suggestion: freeze the empty record',
  'dp.freeze':'🧊 Freeze', 'dp.unfreeze':'♻️ Unfreeze', 'dp.del':'🗑 Delete', 'dp.merge':'🔗 Merge', 'dp.frozen':'🧊 frozen',
  'dp.freezeQ':'Freeze {name} ({group}, code {code})?\n\nThe code stops working, the student is hidden from lists and gets no automatic bot messages. All results are kept — you can unfreeze any time.',
  'dp.delQ':'Delete {name} ({group}, code {code}) from the group?\n\nThe code stops working. Old results stay in the database but disappear from lists. Cannot be undone — freeze instead if unsure.',
  'dp.done':'Done', 'dp.sbErr':'Done in Firebase, HSK Memory error: {e}', 'dp.ua':'{n}×', 'dp.qr':'QR attendance', 'dp.test':'test' },
zh:{ 'hb.tab.dups':'👥 同名学生', 'dp.hint':'所有班级中同名的学生。每一对显示两条记录的成绩以及登录设备。确认哪条在用后，冻结（可恢复）或删除另一条。',
  'dp.loading':'正在读取班级、成绩和设备…', 'dp.none':'没有同名学生 🎉', 'dp.pairs':'{n} 对', 'dp.group':'班级', 'dp.code':'代码',
  'dp.tests':'Zhuli 测验', 'dp.best':'平均 {p}%', 'dp.att':'考勤', 'dp.pay':'缴费', 'dp.months':'{n} 个月', 'dp.game':'HSK 记忆', 'dp.games':'{n} 局 · {xp} XP · {d} 天',
  'dp.dog':'🐶 小狗', 'dp.tg':'机器人', 'dp.tg.ok':'✅ 已绑定', 'dp.tg.blocked':'⛔ 已屏蔽', 'dp.tg.none':'— 未绑定', 'dp.parents':'👨‍👩‍👧 家长：{n}', 'dp.last':'最近活动',
  'dp.dev':'设备', 'dp.noDev':'— 无设备信息', 'dp.same':'⚠️ 两条记录来自同一设备——是同一个人', 'dp.diff':'设备不同——可能是两个同名的人',
  'dp.empty':'空记录', 'dp.active':'在用', 'dp.suggest':'建议：冻结空记录',
  'dp.freeze':'🧊 冻结', 'dp.unfreeze':'♻️ 解冻', 'dp.del':'🗑 删除', 'dp.merge':'🔗 合并', 'dp.frozen':'🧊 已冻结',
  'dp.freezeQ':'冻结 {name}（{group}，代码 {code}）？\n\n代码失效，名单中隐藏，机器人不再自动发消息。所有成绩保留，可随时解冻。',
  'dp.delQ':'从班级删除 {name}（{group}，代码 {code}）？\n\n代码失效。旧成绩留在数据库但从名单消失。无法撤销——不确定请冻结。',
  'dp.done':'完成', 'dp.sbErr':'Firebase 已完成，HSK 记忆出错：{e}', 'dp.ua':'{n} 次', 'dp.qr':'二维码考勤', 'dp.test':'测验' }
});

const norm = x => String(x || '').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');
const uaShort = ua => {
  ua = String(ua || ''); if(!ua) return '';
  const os = /Android ([\d.]+)/.test(ua) ? 'Android ' + RegExp.$1 : /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '?';
  const model = (ua.match(/Android [\d.]+; ([^;)]+)/) || [])[1];
  const br = /YaBrowser\/(\d+)/.test(ua) ? 'Yandex ' + RegExp.$1 : /Edg\/(\d+)/.test(ua) ? 'Edge ' + RegExp.$1 : /OPR\/(\d+)/.test(ua) ? 'Opera ' + RegExp.$1 : /SamsungBrowser\/(\d+)/.test(ua) ? 'Samsung ' + RegExp.$1 :
    /Chrome\/(\d+)/.test(ua) ? 'Chrome ' + RegExp.$1 : /Firefox\/(\d+)/.test(ua) ? 'Firefox ' + RegExp.$1 : /Safari/.test(ua) ? 'Safari' : '';
  return (/Mobi|Android|iPhone/.test(ua) ? '📱 ' : '💻 ') + os + (model && model !== 'K' ? ' (' + model.trim() + ')' : '') + (br ? ' · ' + br : '');
};
const fmt = ts => ts ? CI.fmtDT(ts) : '—';

async function collect(){
  // 1) barcha guruh o'quvchilari (arxivdagi guruhlar ko'rsatilmaydi — arxivdan chiqarilsa, yana ko'rinadi)
  const gids = Object.keys(G.groups).filter(g => !G.groups[g].archived);
  await Promise.all(gids.map(g => G.loadStudents(g).catch(() => {})));
  const byName = {};
  gids.forEach(gid => Object.entries(G.students[gid] || {}).forEach(([sid, s]) => {
    const k = norm(s.name); if(k.length < 3) return;
    (byName[k] = byName[k] || []).push({ gid, sid, s });
  }));
  const pairs = Object.values(byName).filter(a => a.length > 1);
  if(!pairs.length) return [];
  const ids = new Set(pairs.flat().map(x => x.sid));
  const st = {}; ids.forEach(id => st[id] = { tests: 0, sum: 0, np: 0, last: 0, att: { p: 0, a: 0, all: 0 }, pay: 0, dev: {} });
  const addDev = (sid, dev, ua, at, how) => {
    if(!dev && !ua) return;
    const k = dev || ua; const d = st[sid].dev[k] = st[sid].dev[k] || { dev, ua: '', n: 0, last: 0, how: new Set() };
    if(ua) d.ua = ua; d.n++; d.how.add(how); if(at > d.last) d.last = at;
  };
  // 2) Zhuli test natijalari va sessiyalari (qurilma: dev + userAgent)
  const tests = await H.loadTests();
  await Promise.all(tests.map(async o => {
    const res = await H.loadRes(o.tid);
    for(const [k, r] of Object.entries(res || {})){
      const sid = k.replace(/-\d+$/, ''); if(!ids.has(sid)) continue;
      const x = st[sid]; x.tests++; const p = H.pct(r); if(p != null){ x.sum += p; x.np++; }
      const at = r.gradedAt || r.submittedAt || 0; if(at > x.last) x.last = at;
    }
    let ses = {}; try{ ses = (await CI.db.ref('sessions/' + o.tid).once('value')).val() || {}; }catch(e){}
    for(const [k, s] of Object.entries(ses)){
      const sid = (s && s.studentId) || k.replace(/-\d+$/, ''); if(!ids.has(sid)) continue;
      addDev(sid, s.dev, s.ua, s.startedAt || 0, 'test');
      if((s.startedAt || 0) > st[sid].last) st[sid].last = s.startedAt;
    }
  }));
  // 3) davomat (QR orqali belgilansa — qurilma ham bor)
  const gset = new Set(pairs.flat().map(x => x.gid));
  await Promise.all([...gset].map(async gid => {
    let att = {}; try{ att = (await CI.db.ref('attendance/' + gid).once('value')).val() || {}; }catch(e){}
    Object.values(att).forEach(les => Object.entries((les && les.rec) || {}).forEach(([sid, r]) => {
      if(!ids.has(sid) || !r) return; const a = st[sid].att; a.all++;
      if(r.st === 'p' || r.st === 'l') a.p++; else if(r.st === 'a') a.a++;
      if(r.via === 'qr') addDev(sid, r.dev, '', r.at || 0, 'qr');
    }));
  }));
  // 4) to'lovlar
  try{
    const pay = (await CI.db.ref('payments').once('value')).val() || {};
    Object.values(pay).forEach(gs => Object.values(gs || {}).forEach(p => Object.entries(p || {}).forEach(([sid, v]) => { if(ids.has(sid) && v && (v.paid || v.amount || v.sum)) st[sid].pay++; })));
  }catch(e){}
  // 5) HSK Xotira (Supabase)
  let sb = {}; try{ sb = await H.rpc('t_dup_stats', { p_zsids: [...ids] }) || {}; }catch(e){ console.warn('dup sb', e.message); }
  return pairs.map(list => {
    list.forEach(x => {
      x.st = st[x.sid]; x.sb = sb[x.sid] || null;
      const sbLast = x.sb && x.sb.last ? Date.parse(x.sb.last) : 0;
      x.score = x.st.tests * 3 + x.st.att.all + x.st.pay * 2 + (x.sb ? x.sb.games + (x.sb.tg === 'ok' ? 5 : 0) + x.sb.parents * 3 : 0);
      x.lastAll = Math.max(x.st.last || 0, sbLast);
    });
    // qurilma kesishuvi
    const sets = list.map(x => new Set(Object.keys(x.st.dev)));
    let same = false; for(let i = 0; i < sets.length; i++) for(let j = i + 1; j < sets.length; j++) if([...sets[i]].some(d => sets[j].has(d))) same = true;
    const anyDev = sets.some(s => s.size);
    return { list: list.sort((a, b) => !!a.s.frozen - !!b.s.frozen || b.score - a.score), same, anyDev };
  }).sort((a, b) => (b.list.some(x => !x.s.frozen) && b.list.filter(x => !x.s.frozen).length > 1) - (a.list.some(x => !x.s.frozen) && a.list.filter(x => !x.s.frozen).length > 1) || b.list[0].score - a.list[0].score);
}

function card(x, best){
  const g = G.groups[x.gid] || {}, s = x.s, a = x.st.att, sb = x.sb;
  const devs = Object.values(x.st.dev).sort((p, q) => q.last - p.last);
  const tag = s.frozen ? `<span class="pill" style="background:#e5e7eb">${T('frozen')}</span>` : x.score === 0 ? `<span class="pill" style="background:#fee2e2;color:#b91c1c">${T('empty')}</span>` : x === best ? `<span class="pill" style="background:#dcfce7;color:#166534">${T('active')}</span>` : '';
  return `<div class="dp-c" style="flex:1;min-width:260px;border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;${s.frozen ? 'opacity:.6' : ''}">
    <div style="display:flex;justify-content:space-between;gap:6px;align-items:start"><b>${esc(s.name)}</b>${tag}</div>
    <div class="muted" style="font-size:13px">${T('group')}: <b>${esc(g.name || x.gid)}</b>${g.archived ? ' 📦' : ''} · ${T('code')}: <code>${esc(s.code)}</code>${s.addedAt ? ' · ' + CI.fmtD(s.addedAt) : ''}</div>
    <table style="font-size:13px;margin-top:8px;width:100%"><tbody>
      <tr><td class="muted">📝 ${T('tests')}</td><td><b>${x.st.tests}</b>${x.st.np ? ' · ' + T('best', { p: Math.round(x.st.sum / x.st.np) }) : ''}</td></tr>
      <tr><td class="muted">📋 ${T('att')}</td><td>${a.all ? `<b>${a.p}</b>/${a.all}${a.a ? ` <span class="muted">(❌${a.a})</span>` : ''}` : '—'}</td></tr>
      <tr><td class="muted">💰 ${T('pay')}</td><td>${x.st.pay ? T('months', { n: x.st.pay }) : '—'}</td></tr>
      <tr><td class="muted">🎮 ${T('game')}</td><td>${sb ? T('games', { n: sb.games, xp: sb.xp, d: sb.days }) + (sb.dog ? ' · ' + T('dog') : '') : '—'}</td></tr>
      <tr><td class="muted">🤖 ${T('tg')}</td><td>${sb ? T('tg.' + (sb.tg || 'none')) + (sb.parents ? ' · ' + T('parents', { n: sb.parents }) : '') : '—'}</td></tr>
      <tr><td class="muted">🕒 ${T('last')}</td><td>${fmt(x.lastAll)}</td></tr>
    </tbody></table>
    <div style="font-size:13px;margin-top:6px"><span class="muted">📱 ${T('dev')}:</span>
      ${devs.length ? devs.slice(0, 5).map(d => `<div>${esc(uaShort(d.ua) || (d.how.has('qr') ? T('qr') : '?'))} <span class="muted">· ${esc(String(d.dev || '').slice(0, 6) || '—')} · ${T('ua', { n: d.n })} · ${fmt(d.last)}</span></div>`).join('') : `<div class="muted">${T('noDev')}</div>`}
    </div>
    <div class="mt" style="display:flex;gap:6px;flex-wrap:wrap">
      ${s.frozen ? `<button class="btn-sm" onclick="HB.dupAct('unfreeze','${x.gid}','${x.sid}')">${T('unfreeze')}</button>`
        : `<button class="btn-sm" onclick="HB.dupAct('freeze','${x.gid}','${x.sid}')">${T('freeze')}</button>
           <button class="btn-ghost btn-sm" style="color:var(--red)" onclick="HB.dupAct('del','${x.gid}','${x.sid}')">${T('del')}</button>`}
    </div></div>`;
}

let BODY = null;
H.drawDups = async body => {
  BODY = body;
  body.innerHTML = `<div class="card"><p class="muted">${T('hint')}</p><p class="muted">⏳ ${T('loading')}</p></div>`;
  let pairs;
  try{ pairs = await collect(); }catch(e){ body.innerHTML = `<div class="card err">${esc(CI.errMsg(e))}</div>`; return; }
  if(!pairs.length){ body.innerHTML = `<div class="card"><p class="muted">${T('hint')}</p><p class="center">${T('none')}</p></div>`; return; }
  body.innerHTML = `<div class="card"><p class="muted">${T('hint')}</p><b>${T('pairs', { n: pairs.length })}</b></div>` + pairs.map(p => {
    const live = p.list.filter(x => !x.s.frozen), best = live[0];
    const sameG = live.length === 2 && live[0].gid === live[1].gid;
    const note = p.same ? `<div style="color:var(--red);font-weight:600">${T('same')}</div>` : p.anyDev && p.list.filter(x => Object.keys(x.st.dev).length).length > 1 ? `<div class="muted">${T('diff')}</div>` : '';
    const sug = live.length > 1 && live.some(x => x.score === 0) && live.some(x => x.score > 0) ? `<div class="muted">💡 ${T('suggest')}</div>` : '';
    return `<div class="card">${note}${sug}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">${p.list.map(x => card(x, best)).join('')}</div>
      ${sameG ? `<div class="mt"><button class="btn-ghost btn-sm" onclick="CI.G.uiMerge('${live[0].gid}','${live[0].sid}')">${T('merge')}</button></div>` : ''}
    </div>`;
  }).join('');
};

H.dupAct = async (act, gid, sid) => {
  await G.loadStudents(gid);
  const s = (G.students[gid] || {})[sid]; if(!s) return;
  const v = { name: esc(s.name), group: esc((G.groups[gid] || {}).name || gid), code: esc(s.code) };
  if(act === 'freeze' || act === 'del'){
    if(!await CI.confirm(T(act === 'freeze' ? 'freezeQ' : 'delQ', v), { danger: act === 'del' })) return;
  }
  try{
    if(act === 'del'){ await G.removeStudent(gid, sid); try{ await H.rpc('t_student_freeze', { p_zsid: sid, p_on: true }); }catch(e){} }
    else {
      const on = act === 'freeze';
      await G.freezeStudent(gid, sid, on);
      try{ await H.rpc('t_student_freeze', { p_zsid: sid, p_on: on }); }catch(e){ CI.toast(T('sbErr', { e: e.message }), 'err'); }
    }
    CI.toast(T('done'), 'ok');
    if(BODY) H.drawDups(BODY);
  }catch(e){ CI.toast(CI.errMsg(e), 'err'); }
};
})();
