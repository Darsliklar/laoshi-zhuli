/* 💬 Suhbatlar — botga kelgan xabarlar, javob yozish va guruhlar holati. Faqat admin.
   Kirish: Telegram Mini App (initData) yoki Kabinet hisobi. Ma'lumot: tg-inbox edge funksiyasi; botning ishiga aralashmaydi. */
(() => {
'use strict';
const API = 'https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-inbox', app = document.getElementById('app'), TG = window.Telegram && Telegram.WebApp, mini = TG && TG.initData ? TG : null;
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const lang = () => (window.CI && CI.lang) || ls.get('ci.lang') || (mini && { ru: 'ru', en: 'en', zh: 'zh' }[String(mini.initDataUnsafe?.user?.language_code || '').slice(0, 2)]) || 'uz';
const Z = (u, r, e, z) => ({ uz: u, ru: r, en: e, zh: z })[lang()] || u;
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = s => app.querySelector(s);
const S = { s: null, list: [], cur: null, th: [], tab: ls.get('ct.tab') || 'private', svc: ls.get('ct.svc') === '1', q: '', reply: null, draft: {}, gr: {}, open: false, people: null, old: false, busy: false, last: Date.now(), files: {} };

/* ---------- server ---------- */
async function call(b, blob) {
  const go = async x => fetch(API, { method: 'POST', cache: 'no-store', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x), signal: AbortSignal.timeout(blob ? 60000 : 20000) });
  let r = await go({ ...b, s: S.s });
  if (r.status === 401) { await login(); r = await go({ ...b, s: S.s }); }
  if (r.ok && blob) return r.blob();
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) throw Object.assign(new Error(d.reason || 'net'), { reason: d.reason || 'net' });
  return d;
}
async function login() {
  const id = mini ? { initData: mini.initData } : { pin: await CI.sbSession() };
  let r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'login', ...id }) });
  if (r.status === 401 && !mini) r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: 'login', pin: await CI.sbSession(true) }) });
  const d = await r.json().catch(() => ({}));
  if (!d.s) throw Object.assign(new Error('auth'), { reason: r.status === 401 ? 'auth' : 'net' });
  S.s = d.s;
}
const WHY = r => ({ auth: Z('Kirish muddati tugadi yoki bu bo‘lim sizga ochiq emas (faqat admin).', 'Сеанс истёк или раздел вам недоступен (только админ).', 'Your session ended or this section is admin only.', '登录已过期，或仅限管理员使用。'),
  blocked: Z('Bu odam botni bloklagan — xabar yetib bormaydi.', 'Пользователь заблокировал бота.', 'This person has blocked the bot.', '对方已屏蔽机器人。'), fast: Z('Juda tez yuborilyapti. Bir daqiqa kuting.', 'Слишком часто. Подождите минуту.', 'Too many messages. Wait a minute.', '发送过快，请稍等一分钟。'),
  dup: Z('Bu xabar hozirgina yuborildi.', 'Это сообщение только что отправлено.', 'This message was just sent.', '这条消息刚刚已发送。'), target: Z('Bu chatga yozib bo‘lmaydi.', 'В этот чат писать нельзя.', 'You cannot write to this chat.', '无法向此聊天发送。'),
  big: Z('Fayl 20 MB dan katta. Uni Telegram’da oching.', 'Файл больше 20 МБ. Откройте его в Telegram.', 'The file is over 20 MB. Open it in Telegram.', '文件超过 20 MB，请在 Telegram 中打开。'), gone: Z('Fayl topilmadi.', 'Файл не найден.', 'File not found.', '找不到文件。'),
  old: Z('Bu xabarni endi o‘chirib bo‘lmaydi (48 soatdan oshgan).', 'Сообщение уже нельзя удалить (прошло 48 часов).', 'This message can no longer be deleted (over 48 hours).', '超过 48 小时，无法删除。') })[r] || Z('Internet yoki serverda uzilish. Qayta urinib ko‘ring.', 'Нет связи с сервером. Попробуйте ещё раз.', 'Connection problem. Try again.', '网络或服务器异常，请重试。');

/* ---------- ko'rinish ---------- */
const day = d => { const x = new Date(d), n = new Date(), k = v => v.toDateString(); if (k(x) === k(n)) return Z('Bugun', 'Сегодня', 'Today', '今天'); n.setDate(n.getDate() - 1); if (k(x) === k(n)) return Z('Kecha', 'Вчера', 'Yesterday', '昨天'); return String(x.getDate()).padStart(2, '0') + '.' + String(x.getMonth() + 1).padStart(2, '0'); };
const hm = d => { const x = new Date(d); return String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0'); };
const when = d => !d ? '' : new Date(d).toDateString() === new Date().toDateString() ? hm(d) : day(d);
const KN = k => ({ photo: '🖼 ' + Z('Rasm', 'Фото', 'Photo', '图片'), voice: '🎤 ' + Z('Ovozli xabar', 'Голосовое', 'Voice message', '语音'), audio: '🎵 ' + Z('Audio', 'Аудио', 'Audio', '音频'), video: '🎬 ' + Z('Video', 'Видео', 'Video', '视频'), document: '📎 ' + Z('Fayl', 'Файл', 'File', '文件'), sticker: '🙂 ' + Z('Stiker', 'Стикер', 'Sticker', '贴纸'), contact: '📱 ' + Z('Telefon raqamini yubordi', 'Отправил номер телефона', 'Shared a phone number', '发送了电话号码'), location: '📍 ' + Z('Joylashuv', 'Геопозиция', 'Location', '位置'), poll: '📊 ' + Z('So‘rovnoma', 'Опрос', 'Poll', '投票') })[k] || '';
const ROLE = w => !w ? '' : ({ student: Z('O‘quvchi', 'Ученик', 'Student', '学生'), teacher: Z('Laoshi', 'Преподаватель', 'Teacher', '老师'), parent: Z('Ota-ona', 'Родитель', 'Parent', '家长'), applicant: Z('Ariza topshirgan', 'Подал заявку', 'Applicant', '报名者') })[w.role] || Z('Ulanmagan', 'Не подключён', 'Not linked', '未绑定');
const nameOf = c => (c.id[0] === '-' ? c.title : (c.who && c.who.name) || c.tg || c.title) || (c.user ? '@' + c.user : Z('Nomsiz', 'Без имени', 'Unnamed', '未命名'));
const subOf = c => c.id[0] === '-' ? (c.tg && c.tg !== c.title ? c.tg : Z('Guruh', 'Группа', 'Group', '班级群')) : [ROLE(c.who || {}), c.who && c.who.group, c.user && '@' + c.user].filter(Boolean).join(' · ');
const cur = () => S.list.find(c => c.id === S.cur) || S.extra;
const total = t => S.list.filter(c => c.type === t).reduce((a, c) => a + c.unread, 0);

function shell() {
  document.body.classList.add('ct'); app.className = 'ct-app notr'; if (mini) { document.body.classList.toggle('dark', mini.colorScheme === 'dark'); mini.ready(); mini.expand && mini.expand(); mini.disableVerticalSwipes && mini.disableVerticalSwipes(); }
  app.innerHTML = `<section class="ct-l"><div class="ct-h"><img src="../shared/logo.svg" alt=""><b>${Z('Suhbatlar', 'Чаты', 'Chats', '聊天')}<small id="ct-st"></small></b><span class="x"><button class="ct-ib" id="ct-new" title="${Z('Yangi suhbat', 'Новый чат', 'New chat', '新聊天')}" aria-label="${Z('Yangi suhbat', 'Новый чат', 'New chat', '新聊天')}">✏️</button>${mini ? '' : `<a class="ct-ib" href="../kabinet/" title="${Z('Kabinet', 'Кабинет', 'Cabinet', '工作台')}" aria-label="${Z('Kabinet', 'Кабинет', 'Cabinet', '工作台')}">🏠</a>`}</span></div>
   <div class="ct-f" id="ct-tabs"></div><div class="ct-q"><input type="search" id="ct-q" placeholder="${Z('Ism yoki guruh', 'Имя или группа', 'Name or group', '姓名或班级')}"><label id="ct-svl"><input type="checkbox" id="ct-svc" ${S.svc ? 'checked' : ''}> ${Z('Bot buyruqlarini ham ko‘rsatish (/natija, lug‘at…)', 'Показывать и команды боту', 'Also show bot commands', '同时显示机器人命令')}</label></div><div class="ct-ls" id="ct-ls"></div></section><section class="ct-r" id="ct-r"></section>`;
  side(); right();
}
function side() {
  if (!$('#ct-tabs')) return;
  const tab = (k, l) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${l}${total(k) ? `<i>${total(k)}</i>` : ''}</button>`;
  $('#ct-tabs').innerHTML = tab('private', '👤 ' + Z('Odamlar', 'Люди', 'People', '个人')) + tab('group', '👥 ' + Z('Guruhlar', 'Группы', 'Groups', '班级群'));
  $('#ct-svl').hidden = S.tab !== 'private';
  const q = S.q.toLowerCase();
  let h;
  if (S.people) h = `<p class="ct-wait" style="padding:12px">${Z('Botga ulangan o‘quvchini tanlang', 'Выберите ученика, подключённого к боту', 'Pick a student linked to the bot', '选择已绑定机器人的学生')}</p>` + S.people.filter(p => !q || (p.name + ' ' + p.group).toLowerCase().includes(q)).map(p => `<button class="ct-i" data-p="${e(p.id)}"><span class="ct-av p student">${e([...p.name][0] || '?')}</span><b>${e(p.name)}</b><time></time><p>${e(p.group || '')}</p></button>`).join('');
  else {
    const L = S.list.filter(c => c.type === S.tab && (c.type === 'group' || S.svc || c.human || c.dir === 'out') && (!q || (nameOf(c) + ' ' + subOf(c)).toLowerCase().includes(q)));
    h = L.map(c => `<button class="ct-i ${c.id === S.cur ? 'on' : ''}" data-c="${e(c.id)}"><span class="ct-av ${c.type === 'group' ? '' : 'p ' + e((c.who || {}).role || '')}">${c.type === 'group' ? '班' : e([...nameOf(c)][0] || '?')}</span><b>${e(nameOf(c))}</b><time>${when(c.at)}</time><p>${c.at ? (c.dir === 'out' ? '↩ ' : '') + e(c.text || Z('fayl yoki rasm', 'файл или фото', 'file or photo', '文件或图片')) : Z('Hali xabar kelmagan', 'Сообщений пока нет', 'No messages yet', '暂无消息')}</p>${c.unread ? `<em>${c.unread}</em>` : ''}</button>`).join('') ||
      `<p class="ct-wait">${S.tab === 'group' ? Z('Botga ulangan guruh yo‘q.', 'Нет подключённых групп.', 'No linked groups.', '没有绑定的群。') : Z('Hali hech kim yozmagan. Yangi xabarlar shu yerda chiqadi.', 'Пока никто не писал. Новые сообщения появятся здесь.', 'Nobody has written yet. New messages will appear here.', '还没有人发消息，新消息会显示在这里。')}</p>`;
  }
  const b = $('#ct-ls'); if (b._h !== h) { b._h = h; const y = b.scrollTop; b.innerHTML = h; b.scrollTop = y; }
  const n = total('private') + total('group'); document.title = (n ? '(' + n + ') ' : '') + Z('Suhbatlar', 'Чаты', 'Chats', '聊天') + ' · Laoshi Zhuli';
}
function right() {
  const c = cur(), R = $('#ct-r'); app.classList.toggle('th', !!c);
  if (mini && mini.BackButton) c ? mini.BackButton.show() : mini.BackButton.hide();
  if (!c) { R.innerHTML = `<div class="ct-none"><span>聊</span>${Z('Chapdan suhbatni tanlang. O‘quvchi botga yozgan xabarlarga shu yerdan bot nomidan javob berasiz.', 'Выберите чат слева. Отвечать ученикам можно отсюда, от имени бота.', 'Pick a chat on the left. Your replies go out from the bot.', '请在左侧选择聊天。您的回复将以机器人的名义发送。')}</div>`; return; }
  const g = c.id[0] === '-';
  const quick = g ? [] : [Z('Xabaringizni oldim, tez orada javob beraman.', 'Сообщение получил, скоро отвечу.', 'Got your message, I will reply soon.', '消息收到，我稍后回复。'), Z('Darsda gaplashamiz.', 'Обсудим на уроке.', 'Let’s talk in class.', '上课时再说。'), Z('Rahmat!', 'Спасибо!', 'Thank you!', '谢谢！')];
  R.innerHTML = `<div class="ct-h"><button class="ct-ib bk" id="ct-bk" aria-label="${Z('Orqaga', 'Назад', 'Back', '返回')}">←</button><b>${e(nameOf(c))}<small>${e(subOf(c))}</small></b></div>${g ? '<div id="ct-gr"></div>' : ''}<div class="ct-ms" id="ct-ms"><p class="ct-wait">…</p></div>
   <div class="ct-w">${quick.length ? `<div class="ck">${quick.map(x => `<button data-qk="${e(x)}">${e(x)}</button>`).join('')}</div>` : ''}<div id="ct-rp"></div><div class="rw"><textarea id="ct-tx" rows="1" maxlength="4000" placeholder="${g ? Z('Guruhga (hamma ko‘radi)', 'В группу (видят все)', 'To the group (all see it)', '发到群（所有人可见）') : Z('Javob yozing', 'Напишите ответ', 'Write a reply', '输入回复')}"></textarea><button class="ct-go" id="ct-go">${Z('Yuborish', 'Отправить', 'Send', '发送')}</button></div><div class="er" id="ct-er" role="status"></div></div>`;
  const tx = $('#ct-tx'); tx.value = S.draft[c.id] || ''; grow(tx); replyBar(); if (S.th.of === c.id) msgs(true); if (g) group();
}
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(150, t.scrollHeight + 2) + 'px'; };
function replyBar() { const b = $('#ct-rp'); if (b) b.innerHTML = S.reply ? `<div class="rp"><span>↩ <b>${e(S.reply.name || '')}</b> ${e(S.reply.text || KN(S.reply.kind))}</span><button id="ct-rx" aria-label="${Z('Bekor qilish', 'Отмена', 'Cancel', '取消')}">×</button></div>` : ''; }
function msgs(force) {
  const b = $('#ct-ms'); if (!b) return;
  const byMid = {}; S.th.forEach(m => { if (m.mid) byMid[m.mid] = m; });
  let d = '', h = S.old && S.th.length ? `<button class="ct-old" id="ct-old">${Z('Oldingi xabarlar', 'Ранние сообщения', 'Earlier messages', '更早的消息')}</button>` : '';
  const g = S.cur[0] === '-';
  S.th.filter(m => S.svc || g || !m.svc || m.auto && S.svc).forEach(m => {
    const k = day(m.at); if (k !== d) { d = k; h += `<span class="ct-d">${k}</span>`; }
    if (m.kind === 'join' || m.kind === 'left') { h += `<span class="ct-sys">${m.kind === 'join' ? '👋 ' + e(m.text) + ' ' + Z('guruhga qo‘shildi', 'вступил(а) в группу', 'joined the group', '加入了群') : '🚪 ' + e(m.text) + ' ' + Z('guruhdan chiqdi', 'покинул(а) группу', 'left the group', '离开了群')} · ${hm(m.at)}</span>`; return; }
    const q = m.reply && byMid[m.reply], f = m.file, id = m.k;
    let body = '';
    if (f) body += S.files[id] ? media(m, S.files[id]) : `<button class="ct-fb" data-f="${id}">${KN(m.kind)}${f.name ? ': ' + e(f.name) : ''}${f.dur ? ' · ' + Math.floor(f.dur / 60) + ':' + String(f.dur % 60).padStart(2, '0') : ''}${f.size ? ' · ' + (f.size > 1e6 ? (f.size / 1e6).toFixed(1) + ' MB' : Math.ceil(f.size / 1e3) + ' KB') : ''}</button>`;
    else if (m.kind !== 'text' && m.kind !== 'sticker') body += `<div>${KN(m.kind)}</div>`;
    if (m.text) body += `<div class="t"${m.kind === 'sticker' ? ' style="font-size:34px"' : ''}>${m.gone ? '<s>' : ''}${e(m.text)}${m.gone ? '</s>' : ''}</div>`;
    h += `<div class="ct-m ${m.dir} ${m.svc ? 'svc' : ''} ${m.auto ? 'auto' : ''}" id="${id}">${g && m.dir === 'in' ? `<span class="n">${e(m.name || '')}${m.staff ? ` <i>· ${Z('laoshi', 'преподаватель', 'teacher', '老师')}</i>` : ''}</span>` : ''}${m.auto ? `<span class="n"><i>🤖 ${Z('avtomatik xabar', 'автосообщение', 'automatic message', '自动消息')}</i></span>` : ''}${q ? `<button class="q" data-go="${q.k}">${e(q.text || KN(q.kind))}</button>` : ''}${body}
     <div class="z">${m.dir === 'in' && !m.svc ? `<button data-re="${id}">↩ ${Z('Javob', 'Ответить', 'Reply', '回复')}</button>` : ''}${m.dir === 'out' && !m.auto && !m.gone && Date.now() - Date.parse(m.at) < 47 * 36e5 ? `<button class="del" data-del="${e(m.mid)}">${Z('O‘chirish', 'Удалить', 'Delete', '删除')}</button>` : ''}<span>${m.gone ? Z('o‘chirilgan', 'удалено', 'deleted', '已删除') + ' · ' : ''}${m.author ? e(m.author) + ' · ' : ''}${hm(m.at)}</span></div></div>`;
  });
  if (!h || !d) h += `<p class="ct-wait">${g ? Z('Hozircha xabar yo‘q. Guruhda yangi yozilganlar shu yerda chiqadi.', 'Сообщений пока нет. Новые появятся здесь.', 'No messages yet. New ones will appear here.', '暂无消息，群里的新消息会显示在这里。') : Z('Bu yerda faqat bot buyruqlari bor. Ko‘rish uchun «Bot buyruqlarini ham ko‘rsatish»ni belgilang.', 'Здесь только команды боту. Включите их показ в списке слева.', 'Only bot commands here. Tick “Also show bot commands” to see them.', '这里只有机器人命令，勾选“同时显示机器人命令”即可查看。')}</p>`;
  if (b._h === h) return; const end = force || b.scrollHeight - b.scrollTop - b.clientHeight < 90, y = b.scrollTop; b._h = h; b.innerHTML = h; b.scrollTop = end ? b.scrollHeight : y;
}
const media = (m, u) => m.kind === 'photo' ? `<a href="${u}" target="_blank"><img class="ph" src="${u}" alt=""></a>` : m.kind === 'voice' || m.kind === 'audio' ? `<audio controls src="${u}"></audio>` : m.kind === 'video' ? `<video controls playsinline src="${u}"></video>` : `<a class="ct-fb" href="${u}" download="${e((m.file.name || 'fayl').replace(/[^\p{L}\p{N}._ -]/gu, '_'))}">⬇ ${e(m.file.name || Z('Yuklab olish', 'Скачать', 'Download', '下载'))}</a>`;
function group() {
  const b = $('#ct-gr'), r = S.gr[S.cur]; if (!b) return; if (!r) { b.innerHTML = ''; return; }
  const G = r.group, a = G.att, n7 = (G.days || []).reduce((x, d) => x + d.n, 0), mx = Math.max(1, ...(G.days || []).map(d => d.n)), asks = G.asks || [], left = (G.moves || []).filter(m => m.k === 'left').length;
  const P = (t, c) => `<span class="ct-p ${c || ''}">${t}</span>`, dt = s => s ? String(s).slice(8, 10) + '.' + String(s).slice(5, 7) : '';
  const h = `<details class="ct-g" ${S.open ? 'open' : ''}><summary>${asks.length ? P('❓ ' + Z(asks.length + ' ta javobsiz savol', 'Без ответа: ' + asks.length, asks.length + ' unanswered', asks.length + ' 个问题未答'), 'w') : P('✓ ' + Z('Javobsiz savol yo‘q', 'Все вопросы закрыты', 'No open questions', '没有未答问题'), 'ok')}${P('💬 ' + Z('bugun ', 'сегодня ', 'today ', '今天 ') + ((G.days || []).at(-1)?.n || 0))}${P('🤖 ' + Z('ulangan ', 'подключены ', 'linked ', '已绑定 ') + G.linked + '/' + G.total)}${a ? P('📋 ' + dt(a.day) + ' · ' + (a.missed ? Z('davomat olinmagan', 'не отмечена', 'no attendance', '未考勤') : Z('kelmadi: ', 'не были: ', 'absent: ', '缺勤：') + a.absent), a.missed ? 'w' : '') : ''}</summary>
  <div class="ct-gb">${asks.length ? `<div><h4>${Z('Javobsiz savollar (7 kun)', 'Вопросы без ответа (7 дней)', 'Unanswered questions (7 days)', '未答问题（7 天）')}</h4>${asks.map(q => `<button class="ask" data-ask="${e(q.mid)}">${e(q.text)}<br><small>${e(q.name)} · ${when(q.at)}</small></button>`).join('')}</div>` : ''}
   <div><h4>${Z('Faollik, 7 kun: ', 'Активность, 7 дней: ', 'Activity, 7 days: ', '7 天活跃度：') + n7}</h4><div class="ct-bars">${(G.days || []).map(d => `<div>${d.n || ''}<i style="height:${Math.round(d.n / mx * 34)}px"></i>${dt(d.d).slice(0, 2)}</div>`).join('')}</div>${(G.top || []).length ? `<p>${Z('Eng faollar: ', 'Самые активные: ', 'Most active: ', '最活跃：') + G.top.map(x => e(x.name) + ' (' + x.n + ')').join(', ')}</p>` : ''}${left ? `<p>🚪 ${Z('7 kunda chiqqanlar: ', 'Вышли за 7 дней: ', 'Left in 7 days: ', '7 天内退群：') + left}</p>` : ''}</div>
   <div><h4>${Z('Tarkib', 'Состав', 'Members', '成员')}</h4><p>${Z('Telegram guruhda: ', 'В группе Telegram: ', 'In the Telegram group: ', 'Telegram 群人数：') + (r.members ?? '—')}</p>${(G.groups || []).map(x => `<p>${e(x.name)} · ${e(x.teacher || '—')}</p>`).join('')}${(G.missing || []).length ? `<p>${Z('Botga ulanmagan: ', 'Не подключены к боту: ', 'Not linked to the bot: ', '未绑定机器人：') + G.missing.map(e).join(', ')}</p>` : ''}</div>
   ${(G.hw || []).length ? `<div><h4>${Z('Faol vazifalar', 'Активные задания', 'Active homework', '进行中的作业')}</h4>${G.hw.map(x => `<p>📝 ${e(x.title)} · ${dt(x.due)}</p>`).join('')}</div>` : ''}</div>
  ${r.seesAll ? '' : `<p class="ct-note">⚠️ ${Z('Bot bu guruhda admin emas, shuning uchun oddiy yozishmalarni Telegram unga bermaydi. Hammasini ko‘rish uchun botni guruhda admin qiling.', 'Бот не админ в этой группе, поэтому Telegram не передаёт ему обычные сообщения. Сделайте бота админом.', 'The bot is not an admin in this group, so Telegram does not pass it ordinary messages. Make the bot an admin to see everything.', '机器人不是此群的管理员，Telegram 不会向它转发普通消息。请将机器人设为管理员。')}</p>`}</details>`;
  if (b._h !== h) { const m = $('#ct-ms'), end = m && m.scrollHeight - m.scrollTop - m.clientHeight < 90; b._h = h; b.innerHTML = h; if (end) m.scrollTop = m.scrollHeight; }
}

/* ---------- ish ---------- */
const status = t => { const x = $('#ct-st'); if (x) x.textContent = t; };
async function sync(first) {
  if (S.busy) return; S.busy = true; const id = S.cur;
  try {
    const d = await call({ op: 'sync', chat: id || undefined });
    S.list = d.list; status(Z('yangilandi ', 'обновлено ', 'updated ', '已更新 ') + hm(Date.now()));
    if (id && id === S.cur) {
      const was = S.th.of === id ? S.th : [], nw = d.thread || [], keys = new Set(nw.map(m => m.k)), t0 = nw.length ? nw[0].at : '';
      const T = [...was.filter(m => !keys.has(m.k) && m.at < t0), ...nw]; T.of = id; const fresh = S.th.of !== id; S.th = T; if (fresh) S.old = nw.length >= 60; msgs(fresh);
      const c = S.list.find(x => x.id === id); if (c && c.unread && document.visibilityState === 'visible') { c.unread = 0; call({ op: 'read', chat: id }).catch(() => {}); }
    }
    side();
  } catch (x) { status(x.reason === 'auth' ? Z('kirish kerak', 'нужен вход', 'sign in', '请登录') : Z('aloqa yo‘q, qayta urinilyapti', 'нет связи, повтор', 'offline, retrying', '离线，正在重试')); if (first || x.reason === 'auth') throw x; } finally { S.busy = false; }
}
async function openChat(id, extra) {
  S.cur = id; S.extra = extra || null; S.reply = null; S.th = []; S.old = false; S.people = null; S.open = matchMedia('(min-width:900px)').matches; $('#ct-q').value = S.q = ''; side(); right();
  if (id[0] === '-') call({ op: 'group', chat: id }).then(r => { S.gr[id] = r; if (S.cur === id) group(); }).catch(() => {});
  for (let i = 0; i < 20 && S.busy; i++) await new Promise(r => setTimeout(r, 100));
  await sync().catch(() => {});
}
function back() { S.cur = null; S.extra = null; S.th = []; S.reply = null; side(); right(); }
async function send(force) {
  const t = $('#ct-tx'), text = t.value.trim(), id = S.cur, b = $('#ct-go'), er = $('#ct-er'); if (!text || b.disabled) return;
  b.disabled = true; er.textContent = '';
  try {
    const r = await call({ op: 'send', chat: id, text, reply: S.reply ? S.reply.mid : undefined, force: force === true });
    delete S.draft[id]; if (S.cur === id) { t.value = ''; grow(t); S.reply = null; replyBar(); if (r.saved === false) er.textContent = Z('Yuborildi, lekin tarixga yozilmadi.', 'Отправлено, но не сохранено в истории.', 'Sent, but not saved to the history.', '已发送，但未保存到记录。'); }
    for (let i = 0; i < 20 && S.busy; i++) await new Promise(r => setTimeout(r, 100));
    await sync().catch(() => {}); const m = $('#ct-ms'); if (m) m.scrollTop = m.scrollHeight;
  } catch (x) {
    if (S.cur !== id) return;
    if (x.reason === 'quiet') er.innerHTML = `🌙 ${Z('Bu guruhda hozir jim vaqt.', 'Сейчас в группе тихие часы.', 'It is quiet hours in this group.', '此群现在是免打扰时间。')} <button id="ct-fc">${Z('Baribir yuborish', 'Всё равно отправить', 'Send anyway', '仍然发送')}</button>`;
    else er.textContent = WHY(x.reason);
  } finally { b.disabled = false; }
}
app.addEventListener('click', async ev => {
  const T = ev.target, x = s => T.closest(s); let b;
  S.last = Date.now();
  if ((b = x('[data-tab]'))) { S.tab = b.dataset.tab; S.people = null; ls.set('ct.tab', S.tab); return side(); }
  if ((b = x('[data-c]'))) return openChat(b.dataset.c);
  if ((b = x('[data-p]'))) { const p = S.people.find(q => q.id === b.dataset.p); S.tab = 'private'; return openChat(p.id, { id: p.id, type: 'private', title: p.name, who: { role: 'student', name: p.name, group: p.group }, unread: 0 }); }
  if (x('#ct-new')) { if (S.people) { S.people = null; return side(); } try { S.people = (await call({ op: 'people' })).people; side(); $('#ct-q').focus(); } catch (e2) { status(WHY(e2.reason)); } return; }
  if (x('#ct-bk')) return back();
  if (x('#ct-go')) return send(); if (x('#ct-fc')) return send(true);
  if (x('#ct-rx')) { S.reply = null; return replyBar(); }
  if ((b = x('[data-qk]'))) { const t = $('#ct-tx'); t.value = (t.value ? t.value + ' ' : '') + b.dataset.qk; grow(t); return t.focus(); }
  if ((b = x('[data-re]'))) { S.reply = S.th.find(m => m.k === b.dataset.re); replyBar(); return $('#ct-tx').focus(); }
  if ((b = x('[data-ask]'))) { const m = S.th.find(q => q.mid === b.dataset.ask) || { mid: b.dataset.ask, text: b.textContent }; S.reply = m; replyBar(); show(m.k); return $('#ct-tx').focus(); }
  if ((b = x('[data-go]'))) return show(b.dataset.go);
  if ((b = x('[data-f]'))) { const m = S.th.find(q => q.k === b.dataset.f); b.disabled = true; b.textContent = '⏳'; try { S.files[m.k] = URL.createObjectURL(await call({ op: 'file', id: m.k }, true)); msgs(); } catch (e2) { b.disabled = false; b.textContent = WHY(e2.reason); } return; }
  if ((b = x('[data-del]'))) { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = Z('Hammadan o‘chirilsinmi? Ha', 'Удалить у всех? Да', 'Delete for everyone? Yes', '为所有人删除？是'); return; } b.disabled = true; try { await call({ op: 'del', chat: S.cur, mid: b.dataset.del }); await sync(); } catch (e2) { $('#ct-er').textContent = WHY(e2.reason); b.disabled = false; } return; }
  if (x('#ct-old')) { const id = S.cur; try { const d = await call({ op: 'older', chat: id, before: S.th[0].at }); if (S.cur !== id) return; const T2 = [...d.thread, ...S.th]; T2.of = id; S.th = T2; S.old = d.thread.length >= 60; const m = $('#ct-ms'), hh = m.scrollHeight; msgs(); m.scrollTop = m.scrollHeight - hh; } catch (e2) { $('#ct-er').textContent = WHY(e2.reason); } }
});
function show(k) { const m = k && document.getElementById(k); if (m) { m.scrollIntoView({ block: 'center' }); m.classList.add('fl'); setTimeout(() => m.classList.remove('fl'), 1600); } }
app.addEventListener('input', ev => { S.last = Date.now(); if (ev.target.id === 'ct-q') { S.q = ev.target.value; side(); } if (ev.target.id === 'ct-tx') { S.draft[S.cur] = ev.target.value; grow(ev.target); } });
app.addEventListener('change', ev => { if (ev.target.id === 'ct-svc') { S.svc = ev.target.checked; ls.set('ct.svc', S.svc ? '1' : '0'); side(); if (S.cur) msgs(); } });
app.addEventListener('toggle', ev => { if (ev.target.classList.contains('ct-g')) { S.open = ev.target.open; const m = $('#ct-ms'); if (m) m.scrollTop = m.scrollHeight; } }, true);
app.addEventListener('keydown', ev => { if (ev.target.id === 'ct-tx' && ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && matchMedia('(pointer:fine)').matches) { ev.preventDefault(); send(); } if (ev.key === 'Escape' && S.cur && !S.reply) back(); });

/* Yangilanish: ochiq turganda 6 s, 3 daqiqa tegilmasa 20 s, boshqa oynada 60 s */
let timer;
function loop() { clearTimeout(timer); const w = document.visibilityState !== 'visible' ? 60e3 : Date.now() - S.last > 180e3 ? 20e3 : 6e3; timer = setTimeout(async () => { let ok = true; try { await sync(); } catch (e) { ok = false; } if (ok) loop(); else fail('auth'); }, w); }
document.addEventListener('visibilitychange', () => { if (S.s && document.visibilityState === 'visible') { S.last = Date.now(); sync().catch(() => {}); loop(); } });
function fail(r) { app.innerHTML = `<div class="ct-wait" style="grid-column:1/-1">${e(WHY(r))}<br><br><button class="btn-brand" onclick="location.reload()">${Z('Qayta ochish', 'Открыть снова', 'Reload', '重新打开')}</button></div>`; }
async function start() { try { await login(); shell(); await sync(true); loop(); const c = new URLSearchParams(location.search).get('c'); if (c && S.list.some(x => x.id === c)) openChat(c); } catch (x) { document.body.classList.add('ct'); fail(x.reason); } }
if (mini) { mini.BackButton && mini.BackButton.onClick(back); start(); }
else (async () => {
  for (const u of ['i18n.js', '../config.js', 'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'vendor/firebase-database-compat.js', 'app.js?v=dg1', 'sb.js?v=pay1']) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../shared/' + u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  CI.requireTeacher(app, () => CI.isAdmin() ? start() : fail('auth'), { onLogout: () => { clearTimeout(timer); S.s = null; document.body.classList.remove('ct'); app.className = 'wrap'; } });
})().catch(() => fail('net'));
})();
