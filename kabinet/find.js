/* 🔎 O'quvchini topish: Kabinet qidiruviga ism yozilsa, sizga ochiq guruhlardan topadi. Admin — hamma guruh, laoshi — o'zi olib boradigan yoki a'zo bo'lgan guruhlar.
   Ro'yxat birinchi qidiruvda yuklanadi va 5 daqiqa saqlanadi (faqat xotirada). Kod ko'rsatilmaydi. */
(() => {
  'use strict';
  const CI = window.CI, e = CI.esc, Z = (uz, ru, en, zh) => ({ uz, ru, en, zh })[CI.lang] || uz, F = window.FS = {};
  const CY = { а:'a',б:'b',в:'v',г:'g',ғ:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',қ:'q',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ў:'o',ф:'f',х:'x',ҳ:'h',ц:'s',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'i',ь:'',э:'e',ю:'yu',я:'ya' };
  // Kirill va lotin, apostrof va katta-kichik harf farq qilmaydi; x/h va «ye» ham bir xil hisoblanadi
  F.norm = x => String(x || '').toLowerCase().replace(/[а-яёғқўҳ]/g, c => CY[c] ?? c).normalize('NFKD').replace(/[\u0300-\u036f'`´‘’ʻʼ]/g, '').replace(/kh/g, 'h').replace(/x/g, 'h').replace(/iy\b/g, 'i').replace(/ye/g, 'e').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  let idx = null, at = 0, who = '', job = null, tick = 0, T = {};
  const val = p => CI.db.ref(p).once('value').then(s => s.val() || {});
  F.load = () => {
    const me = CI.me(); if (idx && who === me && Date.now() - at < 3e5) return Promise.resolve(idx); if (job && who === me) return job;
    who = me; return job = (async () => {
      const [g, tch] = await Promise.all([val('groups'), val('teachers').catch(() => ({}))]); T = tch;
      const mine = Object.entries(g).filter(([, x]) => CI.isAdmin() || x.ownerUid === me || (x.members && x.members[me])), out = [];
      await Promise.all(mine.map(async ([gid, x]) => { let s; try { s = await val('groupStudents/' + gid); } catch (err) { return; } for (const [sid, st] of Object.entries(s)) out.push({ gid, sid, g: x, s: st, n: F.norm(st.name) }); }));
      if (who !== me) throw new Error('changed'); idx = out; at = Date.now(); return out;
    })().finally(() => { job = null; });
  };
  F.find = (rows, q) => { const w = F.norm(q).split(' ').filter(Boolean); if (!w.length) return [];
    const raw = q.trim().toLowerCase(); return rows.filter(r => w.every(x => r.n.includes(x)) || String(r.s.name).toLowerCase().includes(raw)).sort((a, b) => (!!a.g.archived - !!b.g.archived) || (!!a.s.frozen - !!b.s.frozen) || (b.n.startsWith(w[0]) - a.n.startsWith(w[0])) || a.n.localeCompare(b.n)); };
  const own = g => (T[g.ownerUid] || {}).name || g.ownerName || '';
  F.paint = async (box, q) => {
    const my = ++tick; if (!box) return; if (q.trim().length < 2) { box.innerHTML = ''; return; }
    if (!idx || who !== CI.me()) box.innerHTML = `<p class="fs-w">⏳ ${Z('O‘quvchilar qidirilmoqda…', 'Ищем учеников…', 'Searching students…', '正在查找学生…')}</p>`;
    let L; try { L = F.find(await F.load(), q); } catch (err) { if (my === tick) box.innerHTML = ''; return; }
    if (my !== tick || !box.isConnected) return;
    box.innerHTML = L.length ? `<h2>👤 ${Z('O‘quvchilar', 'Ученики', 'Students', '学生')} <small>${L.length}</small></h2><div class="fs-l">${L.slice(0, 12).map((r, i) => `<button type="button" data-fs="${i}"><b>${r.s.frozen ? '🧊 ' : ''}${e(r.s.name)}</b><span>${e(r.g.name)}${r.g.archived ? ' 📦' : ''}</span><small>${e(own(r.g))}</small></button>`).join('')}</div>${L.length > 12 ? `<p class="fs-w">${Z(`yana ${L.length - 12} ta, ismni to‘liqroq yozing`, `ещё ${L.length - 12}, уточните имя`, `${L.length - 12} more, type a longer name`, `另有 ${L.length - 12} 名，请输入更完整的姓名`)}</p>` : ''}` : '';
    const none = box.parentElement && box.parentElement.querySelector(':scope>p'); if (none) none.hidden = L.length > 0;
    box.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => F.open(L[+b.dataset.fs]));
  };
  F.open = async r => {
    const m = CI.modal({ title: `👤 ${e(r.s.name)}`, html: `<div class="fs-c"><p><b>${e(r.g.name)}</b>${r.g.archived ? ' 📦' : ''}${own(r.g) ? ' · ' + e(own(r.g)) : ''}${r.s.frozen ? ' · 🧊' : ''}</p><div id="fsS"><p>⏳</p></div><div class="row fs-b">${CI.isAdmin() && CI.studentCard ? `<button type="button" class="btn-p" data-c>📇 ${Z('To‘liq karta', 'Полная карточка', 'Full profile', '完整资料')}</button>` : ''}<button type="button" class="btn-p" data-g>👥 ${Z('Guruhda ochish', 'Открыть в группе', 'Open in group', '在班级中打开')}</button></div></div>` }), el = m.el;
    const c = el.querySelector('[data-c]'); if (c) c.onclick = () => { m.close(); CI.studentCard(r.gid, r.sid); };
    el.querySelector('[data-g]').onclick = () => { try { sessionStorage.setItem('g.open', r.gid); } catch (err) {} location.href = '../laoshi/#groups'; };
    try {
      if (!CI.G || !CI.G.sinceStats) await CI.loadScript('../shared/groups.js?v=12');
      const x = (await CI.G.sinceStats(r.gid, r.sid))[0], box = el.querySelector('#fsS'); if (!box) return;
      const d = v => v.split('-').reverse().join('.'), cell = (a, b, s) => `<div><small>${a}</small><b>${b}</b>${s ? `<small>${s}</small>` : ''}</div>`;
      box.innerHTML = x ? `<div class="fs-g">${cell(Z('Davomat', 'Посещаемость', 'Attendance', '出勤率'), x.pct == null ? '—' : x.pct + '%', x.all ? `${x.came}/${x.all}` : '')}${cell(Z('Qachondan beri', 'С какого дня', 'Since', '开始日期'), x.since ? d(x.since) : '—', x.since ? e(CI.G.howLong(x.since)) : '')}${cell(Z('Oxirgi kelgan', 'Был последний раз', 'Last attended', '最近出勤'), x.last ? d(x.last) : '—', '')}</div>` : '';
    } catch (err) { const box = el.querySelector('#fsS'); if (box) box.innerHTML = `<p>${e(CI.errMsg(err))}</p>`; }
  };
})();
