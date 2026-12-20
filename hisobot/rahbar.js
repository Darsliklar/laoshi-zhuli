/* ============================================================================
   📊 RAHBARIYAT HISOBOTI — choraklik / yillik / ixtiyoriy oylar oralig'i (faqat admin)
   Avtomatik: guruhlar, darslar va soatlar, faol o'quvchilar, yangi/ketgan/ko'chgan, davomat,
   test natijalari, HSK darajalari bo'yicha taqsimot, laoshilar, (ixtiyoriy) to'lovlar.
   Qo'lda (Supabase lead_report): HSK imtihon natijalari, madaniy tadbirlar, xulosa matni.
   Chiqish: chop etish / PDF (A4) va Excel. Til — sayt interfeysi tili (4 til).
   ============================================================================ */
(function(){
'use strict';
const CI = window.CI, G = CI.G, H = window.HB, esc = CI.esc, $ = CI.$;
const T = (k, v) => CI.t('ld.' + k, v);

CI.add({
uz:{ 'hb.tab.lead':'🏛 Rahbariyat hisoboti', 'ld.inst':'Samarqand davlat chet tillari instituti qoshidagi Konfutsiy instituti', 'ld.title':'Faoliyat hisoboti',
  'ld.year':'Yil', 'ld.period':'Davr', 'ld.q':'{n}-chorak', 'ld.y':'Butun yil', 'ld.custom':'Oylar oralig\'i', 'ld.from':'dan', 'ld.to':'gacha', 'ld.pay':"To'lovlarni qo'shish",
  'ld.print':'Chop etish / PDF', 'ld.excel':'Excel', 'ld.load':'Hisoblanmoqda…', 'ld.hint':"Raqamlar Laoshi Zhuli davomati, testlari va o'quvchilar ro'yxatidan avtomatik olinadi. HSK imtihonlari, tadbirlar va xulosani pastda o'zingiz to'ldirasiz — ular saqlanadi.",
  'ld.k.groups':'Faol guruhlar', 'ld.k.lessons':"O'tilgan darslar", 'ld.k.hours':'Dars soatlari', 'ld.k.students':"Faol o'quvchilar", 'ld.k.new':"Yangi o'quvchilar", 'ld.k.left':"Ketganlar", 'ld.k.att':"O'rtacha davomat", 'ld.k.test':"Testlar o'rtachasi",
  'ld.s.trend':"Oylar bo'yicha", 'ld.c.lessons':'Darslar soni', 'ld.c.students':"Faol o'quvchilar", 'ld.c.att':'Davomat, %',
  'ld.s.groups':"Guruhlar bo'yicha", 'ld.s.levels':"Darajalar bo'yicha o'quvchilar", 'ld.s.teachers':"O'qituvchilar bo'yicha", 'ld.s.move':"O'quvchilar harakati", 'ld.s.pay':"To'lovlar",
  'ld.s.hsk':'HSK imtihon natijalari', 'ld.s.events':'Madaniy tadbirlar', 'ld.s.note':'Xulosa va rejalar',
  'ld.h.group':'Guruh', 'ld.h.teacher':"O'qituvchi", 'ld.h.lessons':'Darslar', 'ld.h.hours':'Soat', 'ld.h.students':"O'quvchilar", 'ld.h.att':'Davomat', 'ld.h.test':'Testlar', 'ld.h.level':'Daraja', 'ld.h.groups':'Guruhlar',
  'ld.h.month':'Oy', 'ld.h.sum':'Summa', 'ld.h.paid':"To'laganlar", 'ld.total':'Jami',
  'ld.m.new':"Yangi qo'shilgan", 'ld.m.moved':"Boshqa guruhga o'tgan", 'ld.m.left':"Chiqarilgan / o'chirilgan", 'ld.m.back':'Qaytgan (muzdan chiqarilgan)',
  'ld.h.lvl':'Daraja', 'ld.h.sat':'Topshirdi', 'ld.h.pass':"O'tdi", 'ld.h.avg':"O'rtacha ball", 'ld.h.date':'Sana', 'ld.h.event':'Tadbir', 'ld.h.people':'Ishtirokchilar',
  'ld.add':"+ Qator qo'shish", 'ld.save':'💾 Saqlash', 'ld.saved':'Saqlandi', 'ld.notePh':'Asosiy natijalar, muammolar, keyingi davr rejalari…', 'ld.empty':"Ma'lumot kiritilmagan",
  'ld.other':'Boshqa', 'ld.uz':"O'zbek tili", 'ld.made':'Tayyorlandi: {d}', 'ld.sign':'Direktor', 'ld.none':"Bu davrda dars bo'lmagan" },
ru:{ 'hb.tab.lead':'🏛 Отчёт для руководства', 'ld.inst':'Институт Конфуция при Самаркандском государственном институте иностранных языков', 'ld.title':'Отчёт о деятельности',
  'ld.year':'Год', 'ld.period':'Период', 'ld.q':'{n} квартал', 'ld.y':'Весь год', 'ld.custom':'Диапазон месяцев', 'ld.from':'с', 'ld.to':'по', 'ld.pay':'Добавить оплаты',
  'ld.print':'Печать / PDF', 'ld.excel':'Excel', 'ld.load':'Считаем…', 'ld.hint':'Цифры берутся автоматически из посещаемости, тестов и списков учеников Laoshi Zhuli. Экзамены HSK, мероприятия и выводы вы заполняете ниже — они сохраняются.',
  'ld.k.groups':'Активные группы', 'ld.k.lessons':'Проведено уроков', 'ld.k.hours':'Учебных часов', 'ld.k.students':'Активные ученики', 'ld.k.new':'Новые ученики', 'ld.k.left':'Ушли', 'ld.k.att':'Средняя посещаемость', 'ld.k.test':'Средний балл тестов',
  'ld.s.trend':'По месяцам', 'ld.c.lessons':'Количество уроков', 'ld.c.students':'Активные ученики', 'ld.c.att':'Посещаемость, %',
  'ld.s.groups':'По группам', 'ld.s.levels':'Ученики по уровням', 'ld.s.teachers':'По преподавателям', 'ld.s.move':'Движение учеников', 'ld.s.pay':'Оплаты',
  'ld.s.hsk':'Результаты экзаменов HSK', 'ld.s.events':'Культурные мероприятия', 'ld.s.note':'Выводы и планы',
  'ld.h.group':'Группа', 'ld.h.teacher':'Преподаватель', 'ld.h.lessons':'Уроки', 'ld.h.hours':'Часы', 'ld.h.students':'Ученики', 'ld.h.att':'Посещ.', 'ld.h.test':'Тесты', 'ld.h.level':'Уровень', 'ld.h.groups':'Группы',
  'ld.h.month':'Месяц', 'ld.h.sum':'Сумма', 'ld.h.paid':'Оплатили', 'ld.total':'Итого',
  'ld.m.new':'Новые', 'ld.m.moved':'Перешли в другую группу', 'ld.m.left':'Исключены / удалены', 'ld.m.back':'Вернулись (разморожены)',
  'ld.h.lvl':'Уровень', 'ld.h.sat':'Сдавали', 'ld.h.pass':'Сдали', 'ld.h.avg':'Средний балл', 'ld.h.date':'Дата', 'ld.h.event':'Мероприятие', 'ld.h.people':'Участники',
  'ld.add':'+ Добавить строку', 'ld.save':'💾 Сохранить', 'ld.saved':'Сохранено', 'ld.notePh':'Основные результаты, проблемы, планы на следующий период…', 'ld.empty':'Данные не внесены',
  'ld.other':'Другое', 'ld.uz':'Узбекский язык', 'ld.made':'Подготовлено: {d}', 'ld.sign':'Директор', 'ld.none':'В этот период уроков не было' },
en:{ 'hb.tab.lead':'🏛 Management report', 'ld.inst':'Confucius Institute at Samarkand State Institute of Foreign Languages', 'ld.title':'Activity report',
  'ld.year':'Year', 'ld.period':'Period', 'ld.q':'Q{n}', 'ld.y':'Full year', 'ld.custom':'Month range', 'ld.from':'from', 'ld.to':'to', 'ld.pay':'Include payments',
  'ld.print':'Print / PDF', 'ld.excel':'Excel', 'ld.load':'Calculating…', 'ld.hint':'Figures come automatically from Laoshi Zhuli attendance, tests and student lists. Fill in HSK exams, events and the summary below — they are saved.',
  'ld.k.groups':'Active groups', 'ld.k.lessons':'Lessons held', 'ld.k.hours':'Teaching hours', 'ld.k.students':'Active students', 'ld.k.new':'New students', 'ld.k.left':'Left', 'ld.k.att':'Average attendance', 'ld.k.test':'Average test score',
  'ld.s.trend':'By month', 'ld.c.lessons':'Lessons', 'ld.c.students':'Active students', 'ld.c.att':'Attendance, %',
  'ld.s.groups':'By group', 'ld.s.levels':'Students by level', 'ld.s.teachers':'By teacher', 'ld.s.move':'Student movement', 'ld.s.pay':'Payments',
  'ld.s.hsk':'HSK exam results', 'ld.s.events':'Cultural events', 'ld.s.note':'Summary and plans',
  'ld.h.group':'Group', 'ld.h.teacher':'Teacher', 'ld.h.lessons':'Lessons', 'ld.h.hours':'Hours', 'ld.h.students':'Students', 'ld.h.att':'Attendance', 'ld.h.test':'Tests', 'ld.h.level':'Level', 'ld.h.groups':'Groups',
  'ld.h.month':'Month', 'ld.h.sum':'Amount', 'ld.h.paid':'Paid', 'ld.total':'Total',
  'ld.m.new':'New', 'ld.m.moved':'Moved to another group', 'ld.m.left':'Removed / withdrawn', 'ld.m.back':'Returned (unfrozen)',
  'ld.h.lvl':'Level', 'ld.h.sat':'Sat', 'ld.h.pass':'Passed', 'ld.h.avg':'Average score', 'ld.h.date':'Date', 'ld.h.event':'Event', 'ld.h.people':'Participants',
  'ld.add':'+ Add row', 'ld.save':'💾 Save', 'ld.saved':'Saved', 'ld.notePh':'Key results, issues, plans for the next period…', 'ld.empty':'No data entered',
  'ld.other':'Other', 'ld.uz':'Uzbek', 'ld.made':'Prepared: {d}', 'ld.sign':'Director', 'ld.none':'No lessons in this period' },
zh:{ 'hb.tab.lead':'🏛 领导报告', 'ld.inst':'撒马尔罕国立外国语学院孔子学院', 'ld.title':'工作报告',
  'ld.year':'年份', 'ld.period':'时间段', 'ld.q':'第{n}季度', 'ld.y':'全年', 'ld.custom':'月份范围', 'ld.from':'从', 'ld.to':'到', 'ld.pay':'包含缴费',
  'ld.print':'打印 / PDF', 'ld.excel':'Excel', 'ld.load':'计算中…', 'ld.hint':'数据自动取自 Laoshi Zhuli 的考勤、测验和学生名单。HSK 考试、文化活动和总结请在下方填写，会自动保存。',
  'ld.k.groups':'在读班级', 'ld.k.lessons':'已上课次', 'ld.k.hours':'课时', 'ld.k.students':'在读学生', 'ld.k.new':'新学生', 'ld.k.left':'离开', 'ld.k.att':'平均出勤率', 'ld.k.test':'测验平均分',
  'ld.s.trend':'按月份', 'ld.c.lessons':'上课次数', 'ld.c.students':'在读学生', 'ld.c.att':'出勤率（%）',
  'ld.s.groups':'按班级', 'ld.s.levels':'按等级的学生人数', 'ld.s.teachers':'按教师', 'ld.s.move':'学生变动', 'ld.s.pay':'缴费',
  'ld.s.hsk':'HSK 考试成绩', 'ld.s.events':'文化活动', 'ld.s.note':'总结与计划',
  'ld.h.group':'班级', 'ld.h.teacher':'教师', 'ld.h.lessons':'课次', 'ld.h.hours':'课时', 'ld.h.students':'学生', 'ld.h.att':'出勤', 'ld.h.test':'测验', 'ld.h.level':'等级', 'ld.h.groups':'班级数',
  'ld.h.month':'月份', 'ld.h.sum':'金额', 'ld.h.paid':'已缴费', 'ld.total':'合计',
  'ld.m.new':'新加入', 'ld.m.moved':'转到其他班', 'ld.m.left':'退出 / 删除', 'ld.m.back':'返回（解冻）',
  'ld.h.lvl':'等级', 'ld.h.sat':'参加', 'ld.h.pass':'通过', 'ld.h.avg':'平均分', 'ld.h.date':'日期', 'ld.h.event':'活动', 'ld.h.people':'参加人数',
  'ld.add':'+ 添加一行', 'ld.save':'💾 保存', 'ld.saved':'已保存', 'ld.notePh':'主要成果、问题、下一阶段计划……', 'ld.empty':'未填写',
  'ld.other':'其他', 'ld.uz':'乌兹别克语', 'ld.made':'制表日期：{d}', 'ld.sign':'院长', 'ld.none':'该时间段没有上课' }
});

const MN = {
  uz: ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],
  ru: ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  zh: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'] };
const mName = m => (MN[CI.lang] || MN.uz)[+m.slice(5) - 1];
const mShort = m => CI.lang === 'zh' ? mName(m) : mName(m).slice(0, 3);
const now = new Date();
const L = H.ld = H.ld || { year: now.getFullYear(), per: 'Q' + (Math.floor(now.getMonth() / 3) + 1), from: now.getFullYear() + '-01', to: CI.dayKey().slice(0, 7), pay: false };
const LVL = ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'UZ', 'OTHER'];
const lvlName = s => s === 'UZ' ? T('uz') : s === 'OTHER' ? T('other') : s;
const lvlOf = name => { const m = String(name || '').match(/hsk\s*[-_]?\s*([1-6])/i); return m ? 'HSK ' + m[1] : H.secOf(name); };

function months(){
  const out = [];
  let a, b;
  if(L.per === 'Y'){ a = L.year + '-01'; b = L.year + '-12'; }
  else if(L.per === 'C'){ a = L.from <= L.to ? L.from : L.to; b = L.from <= L.to ? L.to : L.from; }
  else { const q = +L.per.slice(1); a = L.year + '-' + String(q * 3 - 2).padStart(2, '0'); b = L.year + '-' + String(q * 3).padStart(2, '0'); }
  let y = +a.slice(0, 4), m = +a.slice(5);
  while(out.length < 36){ const k = y + '-' + String(m).padStart(2, '0'); if(k > b) break; out.push(k); if(++m > 12){ m = 1; y++; } }
  return out;
}
const periodKey = ms => L.per === 'C' ? ms[0] + '_' + ms[ms.length - 1] : L.year + '-' + (L.per === 'Y' ? 'Y' : L.per);
const periodLabel = ms => L.per === 'Y' ? (CI.lang === 'zh' ? L.year + '年' : L.year + ' — ' + T('y').toLowerCase())
  : L.per === 'C' ? `${mName(ms[0])} ${ms[0].slice(0, 4)} – ${mName(ms[ms.length - 1])} ${ms[ms.length - 1].slice(0, 4)}`
  : (CI.lang === 'zh' ? L.year + '年' + T('q', { n: L.per.slice(1) }) : L.year + ' · ' + T('q', { n: L.per.slice(1) }));

/* ---------------------------------------------------------------- hisoblash */
async function compute(ms){
  const first = ms[0], last = ms[ms.length - 1];
  const t0 = new Date(+first.slice(0, 4), +first.slice(5) - 1, 1).getTime();
  const t1 = new Date(+last.slice(0, 4), +last.slice(5), 1).getTime();
  const gs = G.mine(true);
  const tests = await H.loadTests();
  await Promise.all(tests.map(o => H.loadRes(o.tid)));
  const [logs, pays] = await Promise.all([
    CI.db.ref('logs').orderByChild('at').startAt(t0).endAt(t1).once('value').then(s => s.val() || {}).catch(() => ({})),
    L.pay ? Promise.all(ms.map(m => CI.db.ref('payments/' + m).once('value').then(s => [m, s.val() || {}]).catch(() => [m, {}]))) : []
  ]);
  const byMonth = Object.fromEntries(ms.map(m => [m, { lessons: 0, hours: 0, act: new Set(), ok: 0, mk: 0, sum: 0, paid: 0 }]));
  const groups = [], teachers = {}, levels = {}, actAll = new Set();
  const mv = { new: 0, moved: 0, left: 0, back: 0 };
  const tv = [];
  await Promise.all(gs.map(([gid]) => G.loadStudents(gid)));
  const atts = await Promise.all(gs.map(([gid]) => CI.db.ref('attendance/' + gid).once('value').then(s => s.val() || {}).catch(() => ({}))));
  gs.forEach(([gid, g], i) => {
    const att = atts[i], studs = G.students[gid] || {};
    // yangi va ko'chganlar — groupStudents vaqt belgilaridan
    for(const s of Object.values(studs)){
      if(!s) continue;
      if(s.movedFrom){ if(s.movedAt >= t0 && s.movedAt < t1) mv.moved++; }
      else if(s.addedAt >= t0 && s.addedAt < t1) mv.new++;
    }
    let lessons = 0, hours = 0, ok = 0, mk = 0; const act = new Set();
    for(const [k, v] of Object.entries(att)){
      const m = k.slice(0, 7); if(!byMonth[m] || !v || !(v.rec || (v.meta && (v.meta.closedAt || v.meta.open)))) continue;
      const hr = (Number(v.meta && v.meta.durationMin) > 0 ? Number(v.meta.durationMin) : 90) / 60;
      lessons++; hours += hr; byMonth[m].lessons++; byMonth[m].hours += hr;
      for(const [sid, r] of Object.entries(v.rec || {})){
        if(!r || !r.st || r.st === 'e') continue;
        mk++; byMonth[m].mk++;
        if(r.st === 'p' || r.st === 'l'){ ok++; byMonth[m].ok++; act.add(sid); byMonth[m].act.add(gid + '/' + sid); actAll.add(gid + '/' + sid); }
      }
    }
    // testlar: shu guruh o'quvchilarining davrdagi baholangan urinishlari
    const sids = new Set(Object.keys(studs)); const gt = [];
    tests.forEach(o => { for(const [k, r] of Object.entries(H.res[o.tid] || {})){
      if(!r || !r.gradedAt || r.gradedAt < t0 || r.gradedAt >= t1) continue;
      if(!sids.has(k.replace(/-\d+$/, ''))) continue;
      const p = H.pct(r); if(p != null){ gt.push(p); tv.push(p); } } });
    let sum = 0, paid = 0;
    (pays || []).forEach(([m, P]) => { const pg = P[gid] || {}; for(const [sid, r] of Object.entries(pg)){ if(sid === '_fee' || !r) continue; sum += +r.amt || 0; if(r.st === 'paid' || r.st === 'free') paid++; } byMonth[m].sum += Object.entries(pg).reduce((a, [sid, r]) => a + (sid !== '_fee' && r ? +r.amt || 0 : 0), 0); });
    if(!lessons && !act.size) return;   // bu davrda ishlamagan guruh
    const owner = g.ownerName || '—';
    const row = { gid, name: g.name, owner, lvl: lvlOf(g.name), lessons, hours: +hours.toFixed(1), students: act.size,
      att: mk ? Math.round(ok / mk * 100) : null, test: gt.length ? Math.round(gt.reduce((a, b) => a + b, 0) / gt.length) : null, sum, paid };
    groups.push(row);
    const tt = teachers[owner] = teachers[owner] || { name: owner, groups: 0, lessons: 0, hours: 0 };
    tt.groups++; tt.lessons += lessons; tt.hours += hours;
    const lv = levels[row.lvl] = levels[row.lvl] || { groups: 0, students: 0 };
    lv.groups++; lv.students += act.size;
  });
  // ketganlar — admin jurnalidan
  const seen = new Set();
  for(const x of Object.values(logs)){
    if(!x || !x.action) continue;
    const key = x.action + '|' + (x.targetName || '') + '|' + (x.groupId || '');
    if(seen.has(key)) continue; seen.add(key);
    if(x.action === 'group.studentRemove' || x.action === 'group.studentFreeze') mv.left++;
    else if(x.action === 'group.studentUnfreeze') mv.back++;
  }
  groups.sort((a, b) => LVL.indexOf(a.lvl) - LVL.indexOf(b.lvl) || String(a.name).localeCompare(String(b.name), undefined, { numeric: true }));
  const trend = ms.map(m => { const b = byMonth[m]; return { m, lessons: b.lessons, hours: +b.hours.toFixed(1), students: b.act.size, att: b.mk ? Math.round(b.ok / b.mk * 100) : null, sum: b.sum }; });
  const okAll = trend.reduce((a, x) => a + byMonth[x.m].ok, 0), mkAll = trend.reduce((a, x) => a + byMonth[x.m].mk, 0);
  return { ms, groups, trend, mv, levels, teachers: Object.values(teachers).sort((a, b) => b.lessons - a.lessons).map(x => Object.assign(x, { hours: +x.hours.toFixed(1) })),
    kpi: { groups: groups.length, lessons: groups.reduce((a, x) => a + x.lessons, 0), hours: +groups.reduce((a, x) => a + x.hours, 0).toFixed(1), students: actAll.size,
      att: mkAll ? Math.round(okAll / mkAll * 100) : null, test: tv.length ? Math.round(tv.reduce((a, b) => a + b, 0) / tv.length) : null },
    pay: L.pay ? { sum: trend.reduce((a, x) => a + x.sum, 0), byMonth: trend.map(x => [x.m, x.sum]) } : null };
}

/* ---------------------------------------------------------------- grafik (bitta seriya, ustunlar) */
function bars(title, data, unit, max){
  const W = 330, Hh = 150, padL = 8, padB = 22, padT = 18, n = data.length || 1;
  const top = max || Math.max(1, ...data.map(d => d[1] || 0));
  const bw = Math.min(34, (W - padL * 2) / n - 6), step = (W - padL * 2) / n;
  const y = v => padT + (Hh - padT - padB) * (1 - (v || 0) / top);
  return `<figure class="ld-ch"><figcaption>${esc(title)}</figcaption><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(title)}">
    <line x1="${padL}" x2="${W - padL}" y1="${Hh - padB}" y2="${Hh - padB}" stroke="#C9C6BC" stroke-width="1"/>
    ${data.map((d, i) => { const x = padL + step * i + (step - bw) / 2, v = d[1], yy = y(v), h = Math.max(0, Hh - padB - yy);
      return `<g><title>${esc(d[0])}: ${v == null ? '—' : v + unit}</title>
        ${v ? `<path d="M${x},${Hh - padB} V${yy + 4} Q${x},${yy} ${x + 4},${yy} H${x + bw - 4} Q${x + bw},${yy} ${x + bw},${yy + 4} V${Hh - padB} Z" fill="#009758"/>` : ''}
        <text x="${x + bw / 2}" y="${(v ? yy : Hh - padB) - 4}" text-anchor="middle" font-size="10" fill="#212A33">${v == null ? '—' : v + unit}</text>
        <text x="${x + bw / 2}" y="${Hh - 7}" text-anchor="middle" font-size="9.5" fill="#5A6672">${esc(d[0])}</text></g>`; }).join('')}
  </svg></figure>`;
}

/* ---------------------------------------------------------------- qo'lda kiritiladigan qism */
let MAN = { hsk: [], ev: [], note: '' }, manKey = '';
async function loadMan(k){
  manKey = k;
  try{ const d = await H.rpc('t_lead_get', { p_period: k }); if(manKey !== k) return; MAN = Object.assign({ hsk: [], ev: [], note: '' }, d || {}); }
  catch(e){ MAN = { hsk: [], ev: [], note: '' }; }
}
function manHtml(){
  const inp = (sec, i, f, v, w, type) => `<input class="ld-in" data-s="${sec}" data-i="${i}" data-f="${f}" value="${esc(v ?? '')}" ${type ? `type="${type}"` : ''} style="width:${w}">`;
  const hsk = MAN.hsk.length ? MAN.hsk : [{}];
  const ev = MAN.ev.length ? MAN.ev : [{}];
  return `<section class="ld-sec"><h3>🎓 ${T('s.hsk')}</h3>
    <table class="ld-t"><thead><tr><th>${T('h.lvl')}</th><th>${T('h.sat')}</th><th>${T('h.pass')}</th><th>${T('h.avg')}</th></tr></thead><tbody>
    ${hsk.map((r, i) => `<tr><td>${inp('hsk', i, 'lvl', r.lvl, '110px')}</td><td>${inp('hsk', i, 'sat', r.sat, '70px', 'number')}</td><td>${inp('hsk', i, 'pass', r.pass, '70px', 'number')}</td><td>${inp('hsk', i, 'avg', r.avg, '80px', 'number')}</td></tr>`).join('')}
    </tbody></table><button class="btn-ghost btn-sm no-print" onclick="HB.ldAdd('hsk')">${T('add')}</button></section>
  <section class="ld-sec"><h3>🏮 ${T('s.events')}</h3>
    <table class="ld-t"><thead><tr><th>${T('h.date')}</th><th>${T('h.event')}</th><th>${T('h.people')}</th></tr></thead><tbody>
    ${ev.map((r, i) => `<tr><td>${inp('ev', i, 'date', r.date, '130px', 'date')}</td><td>${inp('ev', i, 'name', r.name, '100%')}</td><td>${inp('ev', i, 'n', r.n, '70px', 'number')}</td></tr>`).join('')}
    </tbody></table><button class="btn-ghost btn-sm no-print" onclick="HB.ldAdd('ev')">${T('add')}</button></section>
  <section class="ld-sec"><h3>📝 ${T('s.note')}</h3>
    <textarea id="ld-note" class="ld-note" rows="5" placeholder="${esc(T('notePh'))}">${esc(MAN.note || '')}</textarea>
    <div class="ld-noteP">${esc(MAN.note || '')}</div>
    <div class="no-print mt"><button class="btn-brand btn-sm" onclick="HB.ldSave()">${T('save')}</button> <small class="muted" id="ld-st"></small></div></section>`;
}
function readMan(){
  document.querySelectorAll('.ld-in').forEach(el => { const s = el.dataset.s, i = +el.dataset.i; MAN[s] = MAN[s] || []; MAN[s][i] = MAN[s][i] || {}; MAN[s][i][el.dataset.f] = el.value.trim(); });
  const n = $('#ld-note'); if(n) MAN.note = n.value.trim();
  MAN.hsk = (MAN.hsk || []).filter(r => r && (r.lvl || r.sat || r.pass || r.avg));
  MAN.ev = (MAN.ev || []).filter(r => r && (r.date || r.name || r.n));
}
H.ldAdd = sec => { readMan(); if(!MAN[sec].length) MAN[sec].push({}); MAN[sec].push({}); $('#ld-man').innerHTML = manHtml(); };
H.ldSave = async () => {
  readMan(); const st = $('#ld-st'); if(st) st.textContent = '…';
  try{ await H.rpc('t_lead_set', { p_period: manKey, p_data: MAN }); if(st) st.textContent = '✅ ' + T('saved'); $('#ld-man').innerHTML = manHtml(); }
  catch(e){ if(st) st.textContent = '⚠️ ' + CI.errMsg(e); }
};

/* ---------------------------------------------------------------- chizish */
H.ldSet = (k, v) => { L[k] = k === 'year' ? +v : k === 'pay' ? !!v : v; H.draw(); };
H.drawLead = async body => {
  if(!CI.isAdmin()){ body.innerHTML = ''; return; }
  const ys = []; for(let y = now.getFullYear(); y >= 2025; y--) ys.push(y);
  const ms = months(), pk = periodKey(ms);
  body.innerHTML = `<div class="hb-bar no-print">
      <div><label>${T('year')}</label><select onchange="HB.ldSet('year',this.value)" ${L.per === 'C' ? 'disabled' : ''}>${ys.map(y => `<option ${y === L.year ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
      <div><label>${T('period')}</label><select onchange="HB.ldSet('per',this.value)">${['Q1', 'Q2', 'Q3', 'Q4'].map(q => `<option value="${q}" ${L.per === q ? 'selected' : ''}>${T('q', { n: q[1] })}</option>`).join('')}
        <option value="Y" ${L.per === 'Y' ? 'selected' : ''}>${T('y')}</option><option value="C" ${L.per === 'C' ? 'selected' : ''}>${T('custom')}</option></select></div>
      ${L.per === 'C' ? `<div><label>${T('from')}</label><input type="month" value="${L.from}" onchange="HB.ldSet('from',this.value)" style="width:auto"></div><div><label>${T('to')}</label><input type="month" value="${L.to}" onchange="HB.ldSet('to',this.value)" style="width:auto"></div>` : ''}
      <div><label>&nbsp;</label><label class="flex" style="gap:6px;font-weight:500"><input type="checkbox" ${L.pay ? 'checked' : ''} onchange="HB.ldSet('pay',this.checked)"> ${T('pay')}</label></div>
      <div style="flex:1"></div>
      <div><button class="btn-ghost btn-sm" onclick="HB.ldPrint()">🖨 ${T('print')}</button> <button class="btn-brand btn-sm" id="ld-xl">⬇ ${T('excel')}</button></div></div>
    <p class="muted no-print" style="font-size:13px">${T('hint')}</p>
    <div id="ld-r"><p class="muted center">${T('load')}</p></div>`;
  try{
    const [R] = await Promise.all([compute(ms), loadMan(pk)]);
    if(H.tab !== 'lead' || periodKey(months()) !== pk) return;
    H._lead = R;
    paint(R, ms);
    $('#ld-xl').onclick = () => excel(R, ms);
  }catch(e){ const b = $('#ld-r'); if(b) b.innerHTML = `<div class="note red">${esc(CI.errMsg(e))}</div>`; }
};
H.ldPrint = () => { readMan(); const p = document.querySelector('.ld-noteP'); if(p) p.textContent = MAN.note || ''; window.print(); };

function paint(R, ms){
  const k = R.kpi, pct = v => v == null ? '—' : v + '%';
  const kp = (v, l) => `<div class="hb-kpi"><b>${v}</b><small>${l}</small></div>`;
  const lv = LVL.filter(x => R.levels[x]);
  $('#ld-r').innerHTML = `<div class="ld">
    <header class="ld-head"><div class="ld-inst">${esc(T('inst'))}</div><h2>${esc(T('title'))}</h2><div class="ld-per">${esc(periodLabel(ms))}</div></header>
    ${R.groups.length ? '' : `<div class="note">${T('none')}</div>`}
    <div class="hb-kpis ld-kpis">${kp(k.groups, T('k.groups'))}${kp(k.lessons, T('k.lessons'))}${kp(k.hours.toLocaleString(), T('k.hours'))}${kp(k.students, T('k.students'))}
      ${kp(R.mv.new, T('k.new'))}${kp(R.mv.left, T('k.left'))}${kp(pct(k.att), T('k.att'))}${kp(pct(k.test), T('k.test'))}</div>
    ${ms.length > 1 ? `<section class="ld-sec"><h3>📈 ${T('s.trend')}</h3><div class="ld-chs">
      ${bars(T('c.lessons'), R.trend.map(x => [mShort(x.m), x.lessons]), '')}
      ${bars(T('c.students'), R.trend.map(x => [mShort(x.m), x.students]), '')}
      ${bars(T('c.att'), R.trend.map(x => [mShort(x.m), x.att]), '%', 100)}</div></section>` : ''}
    <section class="ld-sec"><h3>👥 ${T('s.groups')}</h3><div class="tbl"><table class="ld-t"><thead><tr><th>${T('h.group')}</th><th>${T('h.teacher')}</th><th>${T('h.lessons')}</th><th>${T('h.hours')}</th><th>${T('h.students')}</th><th>${T('h.att')}</th><th>${T('h.test')}</th>${R.pay ? `<th>${T('h.sum')}</th>` : ''}</tr></thead><tbody>
      ${R.groups.map(g => `<tr><td><b>${esc(g.name)}</b></td><td>${esc(g.owner)}</td><td>${g.lessons}</td><td>${g.hours}</td><td>${g.students}</td><td><span class="sc ${H.cls(g.att)}">${pct(g.att)}</span></td><td><span class="sc ${H.cls(g.test)}">${pct(g.test)}</span></td>${R.pay ? `<td>${g.sum.toLocaleString('ru-RU')}</td>` : ''}</tr>`).join('')}
      <tr class="ld-tot"><td>${T('total')}</td><td></td><td>${k.lessons}</td><td>${k.hours}</td><td>${k.students}</td><td>${pct(k.att)}</td><td>${pct(k.test)}</td>${R.pay ? `<td>${R.pay.sum.toLocaleString('ru-RU')}</td>` : ''}</tr></tbody></table></div></section>
    <div class="ld-two">
      <section class="ld-sec"><h3>📚 ${T('s.levels')}</h3><table class="ld-t"><thead><tr><th>${T('h.level')}</th><th>${T('h.groups')}</th><th>${T('h.students')}</th></tr></thead><tbody>
        ${lv.map(x => `<tr><td>${esc(lvlName(x))}</td><td>${R.levels[x].groups}</td><td>${R.levels[x].students}</td></tr>`).join('')}</tbody></table></section>
      <section class="ld-sec"><h3>🔄 ${T('s.move')}</h3><table class="ld-t"><tbody>
        <tr><td>🆕 ${T('m.new')}</td><td><b>${R.mv.new}</b></td></tr><tr><td>↔️ ${T('m.moved')}</td><td><b>${R.mv.moved}</b></td></tr>
        <tr><td>🚪 ${T('m.left')}</td><td><b>${R.mv.left}</b></td></tr><tr><td>♻️ ${T('m.back')}</td><td><b>${R.mv.back}</b></td></tr></tbody></table></section>
    </div>
    <section class="ld-sec"><h3>👩‍🏫 ${T('s.teachers')}</h3><table class="ld-t"><thead><tr><th>${T('h.teacher')}</th><th>${T('h.groups')}</th><th>${T('h.lessons')}</th><th>${T('h.hours')}</th></tr></thead><tbody>
      ${R.teachers.map(x => `<tr><td>${esc(x.name)}</td><td>${x.groups}</td><td>${x.lessons}</td><td>${x.hours}</td></tr>`).join('')}</tbody></table></section>
    ${R.pay ? `<section class="ld-sec"><h3>💰 ${T('s.pay')}</h3><table class="ld-t"><thead><tr><th>${T('h.month')}</th><th>${T('h.sum')}</th></tr></thead><tbody>
      ${R.pay.byMonth.map(([m, s]) => `<tr><td>${esc(mName(m))} ${m.slice(0, 4)}</td><td>${s.toLocaleString('ru-RU')}</td></tr>`).join('')}
      <tr class="ld-tot"><td>${T('total')}</td><td>${R.pay.sum.toLocaleString('ru-RU')}</td></tr></tbody></table></section>` : ''}
    <div id="ld-man">${manHtml()}</div>
    <footer class="ld-foot"><span>${esc(T('made', { d: CI.dayKey() }))}</span><span>${T('sign')}: ______________________</span></footer>
  </div>`;
}

function excel(R, ms){
  readMan();
  const pl = periodLabel(ms), s = [];
  s.push({ name: T('title').slice(0, 28), cols: [34, 16], rows: [[T('inst')], [T('title') + ' · ' + pl], [],
    [T('k.groups'), R.kpi.groups], [T('k.lessons'), R.kpi.lessons], [T('k.hours'), R.kpi.hours], [T('k.students'), R.kpi.students],
    [T('m.new'), R.mv.new], [T('m.moved'), R.mv.moved], [T('m.left'), R.mv.left], [T('m.back'), R.mv.back],
    [T('k.att') + ' %', R.kpi.att ?? ''], [T('k.test') + ' %', R.kpi.test ?? '']].concat(R.pay ? [[T('s.pay'), R.pay.sum]] : []) });
  s.push({ name: T('s.trend').slice(0, 28), cols: [16, 10, 10, 14, 12, 14], rows: [[T('h.month'), T('h.lessons'), T('h.hours'), T('c.students'), T('h.att') + ' %'].concat(R.pay ? [T('h.sum')] : [])]
    .concat(R.trend.map(x => [mName(x.m) + ' ' + x.m.slice(0, 4), x.lessons, x.hours, x.students, x.att ?? ''].concat(R.pay ? [x.sum] : []))) });
  s.push({ name: T('s.groups').slice(0, 28), cols: [30, 20, 10, 8, 12, 12, 12, 14], rows: [[T('h.group'), T('h.teacher'), T('h.lessons'), T('h.hours'), T('h.students'), T('h.att') + ' %', T('h.test') + ' %'].concat(R.pay ? [T('h.sum')] : [])]
    .concat(R.groups.map(g => [g.name, g.owner, g.lessons, g.hours, g.students, g.att ?? '', g.test ?? ''].concat(R.pay ? [g.sum] : []))) });
  s.push({ name: T('s.teachers').slice(0, 28), cols: [24, 10, 10, 10], rows: [[T('h.teacher'), T('h.groups'), T('h.lessons'), T('h.hours')]].concat(R.teachers.map(x => [x.name, x.groups, x.lessons, x.hours])) });
  s.push({ name: 'HSK', cols: [14, 12, 12, 14], rows: [[T('h.lvl'), T('h.sat'), T('h.pass'), T('h.avg')]].concat(MAN.hsk.map(r => [r.lvl || '', r.sat || '', r.pass || '', r.avg || ''])) });
  s.push({ name: T('s.events').slice(0, 28), cols: [14, 40, 14], rows: [[T('h.date'), T('h.event'), T('h.people')]].concat(MAN.ev.map(r => [r.date || '', r.name || '', r.n || ''])).concat(MAN.note ? [[], [T('s.note')], [MAN.note]] : []) });
  CI.downloadXlsx(CI.safeName(T('title') + ' ' + pl) + '.xlsx', s);
}
})();
