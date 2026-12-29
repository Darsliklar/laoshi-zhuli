/* 🐞 «Muammo bor»: xodim xato joyni yozadi, adminga Telegramda sahifa, qurilma va oxirgi xatolar bilan boradi.
   Ochilishi: «Yo'riqnoma» oynasi (shared/tour.js) va Kabinet → «Muammolar». Server: chinese-content-manager worker /bug, tools/bug-reports.sql
   Kodlar, tokenlar va havola parametrlari yuborilmaydi. */
(function () {
  'use strict';
  if (window.LZ_BUG) return;
  var me = document.currentScript && document.currentScript.src, ROOT = me ? new URL('../', me).href : '../';
  var URLB = 'https://rest-osbot.narzullayevumidjon976.workers.dev/bug', SB = 'https://tpxxsijbrgmtjjynzkqs.supabase.co', KEY = 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
  var lang = function () { return (window.CI && CI.lang) || localStorage.getItem('ci.lang') || 'uz'; };
  var L = function (uz, ru, en, zh) { return ({ uz: uz, ru: ru, en: en, zh: zh })[lang()] || uz; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var clean = function (s) { return String(s || '').replace(/[?#][^\s:)]*/g, '').replace(/[A-Za-z0-9_-]{20,}/g, '…').replace(/\b(?=[A-Z0-9]*\d)[A-Z0-9]{5,10}\b/g, '•').slice(0, 260); };
  function page() {
    var rel = location.pathname.slice(new URL(ROOT).pathname.length).replace(/index\.html$/, '') || '/';
    var h = location.hash.slice(1).split('/').filter(function (x) { return /^[a-z][a-z0-9-]{0,20}$/.test(x); }).slice(0, 2).join('/');
    return rel + (h ? '#' + h : '');
  }
  async function pin(again) {
    if (window.CI && CI.user && CI.loadScript) { if (!CI.sbSession) await CI.loadScript(CI.root + 'shared/sb.js'); return CI.sbSession(again); }
    var t = ''; try { t = JSON.parse(localStorage.getItem('hskm_tsess') || '""'); } catch (e) { t = localStorage.getItem('hskm_tsess') || ''; }
    if (/^[0-9a-f]{64}$/.test(t)) return t; throw new Error('login');
  }
  async function call(send, again) {
    var p = await pin(again), r = await send(p), d = await r.json().catch(function () { return {}; }), m = String(d.err || d.message || '');
    if (/bad_session/.test(m)) { if (!again && window.CI && CI.user) return call(send, true); throw new Error('login'); }
    if (!r.ok || d.ok === false) throw new Error(m || 'server'); return d;
  }
  var post = function (b) { return call(function (p) { return fetch(URLB, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ pin: p }, b)), signal: AbortSignal.timeout(30000) }); }); };
  var list = function () { return call(function (p) { return fetch(SB + '/rest/v1/rpc/t_bugs', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ p_pin: p }) }); }); };
  var err = function (e) { var m = String(e && e.message); return /login/.test(m) ? L('Avval Kabinetga kiring.', 'Сначала войдите в кабинет.', 'Sign in to the cabinet first.', '请先登录工作台。') : /too_many/.test(m) ? L("Bugun juda ko'p xabar yuborildi.", 'Сегодня отправлено слишком много сообщений.', 'Too many reports today.', '今天反馈次数过多。') : /invalid/.test(m) ? L('Muammoni bir-ikki so\'z bilan yozing.', 'Опишите проблему в двух словах.', 'Describe the problem in a few words.', '请简单描述问题。') : L("Yuborilmadi. Internetni tekshirib, qayta urining.", 'Не отправлено. Проверьте интернет и повторите.', 'Not sent. Check the connection and try again.', '发送失败，请检查网络后重试。'); };
  /* Rasm: eng uzun tomoni 1400 px gacha kichraytiriladi */
  async function shrink(file) {
    var im = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    for (var q = 0.8; q > 0.2; q -= 0.2) { var u = c.toDataURL('image/jpeg', q); if (u.length < 800000) return u; } throw new Error('img');
  }
  var CSS = '.lzb{position:fixed;inset:0;z-index:100000;background:rgba(12,28,23,.5);display:grid;place-items:center;padding:14px;font:16px/1.45 system-ui,"PingFang SC",sans-serif;color:#1d2b27}.lzb *{box-sizing:border-box}.lzb>div{background:#fff;border-radius:18px;width:min(560px,100%);max-height:92vh;overflow:auto;padding:20px}.lzb h2{margin:0;font:700 20px/1.3 system-ui,sans-serif;color:inherit}.lzb header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.lzb textarea,.lzb input[type=text]{width:100%;border:1px solid #b9c8c1;border-radius:12px;padding:10px 12px;font:inherit;background:#fff;color:inherit;min-height:0}.lzb button,.lzb .f{border:1px solid #b9c8c1;background:#fff;color:#1d2b27;border-radius:11px;padding:9px 14px;font:600 15px/1.2 system-ui,sans-serif;cursor:pointer;min-height:42px;width:auto;margin:0;display:inline-flex;align-items:center;gap:6px}.lzb button.p{background:#087556;border-color:#087556;color:#fff}.lzb button:disabled{opacity:.55}.lzb .r{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.lzb small{color:#56645f;font-size:13.5px}.lzb img{max-width:100%;max-height:150px;border-radius:10px;margin-top:10px;border:1px solid #d5dfda}.lzb li{list-style:none;border-top:1px solid #dfe7e3;padding:11px 0;overflow-wrap:anywhere}.lzb ul{margin:14px 0 0;padding:0}.lzb li.d{opacity:.65}.lzb .m{margin-top:10px;font-weight:600}.lzb .e{color:#a32a19}.lzb :focus-visible{outline:3px solid #087556;outline-offset:2px}body.dark .lzb>div{background:#1b2723;color:#e6eeea}body.dark .lzb textarea,body.dark .lzb input[type=text],body.dark .lzb button:not(.p),body.dark .lzb .f{background:#24332e;color:#e6eeea;border-color:#40544d}body.dark .lzb small{color:#a9bab3}body.dark .lzb li{border-color:#33443e}body.dark .lzb .e{color:#ff9c8b}';
  var box = null, back = null;
  function shut() { if (box) box.remove(); box = null; document.removeEventListener('keydown', key, true); document.removeEventListener('paste', paste, true); if (back && back.isConnected) back.focus(); }
  function key(e) { if (e.key === 'Escape') { e.stopPropagation(); shut(); } }
  var img = '';
  async function take(f) { if (!f || !/^image\//.test(f.type)) return; var o = box && box.querySelector('#lzbI'); try { img = await shrink(f); if (o) o.innerHTML = '<img alt="" src="' + img + '"> <button type="button" data-rm>✕</button>'; } catch (e) { img = ''; if (o) o.textContent = L('Rasm ochilmadi', 'Не удалось открыть изображение', 'Could not open the picture', '无法打开图片'); } }
  function paste(e) { var f = [].map.call((e.clipboardData || {}).items || [], function (x) { return x.kind === 'file' && x.getAsFile(); }).filter(Boolean)[0]; if (f) { e.preventDefault(); take(f); } }
  async function rows() {
    var u = box && box.querySelector('ul'); if (!u) return; var d; try { d = await list(); } catch (e) { return; } if (!box) return;
    u.innerHTML = d.rows.length ? '<b>' + (d.admin ? L('Hamma xabarlar', 'Все сообщения', 'All reports', '全部反馈') : L('Mening xabarlarim', 'Мои сообщения', 'My reports', '我的反馈')) + (d.open ? ' · ' + L('ochiq', 'открыто', 'open', '待处理') + ': ' + d.open : '') + '</b>' + d.rows.map(function (r) {
      return '<li class="' + (r.status === 'done' ? 'd' : '') + '"><b>#' + r.num + '</b> ' + (r.status === 'done' ? '✅' : '🟠') + ' ' + esc(r.text) + '<br><small>' + (d.admin ? esc(r.by_name) + ' · ' : '') + esc(r.page) + ' · ' + new Date(r.created_at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + (r.has_img ? ' · 🖼' : '') + '</small>' + (r.answer ? '<br>💬 ' + esc(r.answer) : '') +
        (d.admin && r.info && (r.info.errs || []).length ? '<br><small>⚠️ ' + esc(r.info.errs[r.info.errs.length - 1]) + '</small>' : '') +
        (d.admin && r.status !== 'done' ? '<div class="r" style="margin-top:8px"><input type="text" maxlength="500" style="flex:1 1 180px" placeholder="' + L('Javob (ixtiyoriy)', 'Ответ (необязательно)', 'Reply (optional)', '回复（选填）') + '"><button type="button" data-d="' + esc(r.id) + '">✅ ' + L('Hal qilindi', 'Решено', 'Fixed', '已解决') + '</button></div>' : '') + '</li>'; }).join('') : '';
  }
  function open(o) {
    shut(); back = document.activeElement; img = ''; var pg = page(), only = o && o.list;
    if (!document.getElementById('lzb-css')) { var st = document.createElement('style'); st.id = 'lzb-css'; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement('div'); box.className = 'lzb notr'; box.setAttribute('data-notr', '');
    box.innerHTML = '<div role="dialog" aria-modal="true" aria-label="🐞"><header><h2>🐞 ' + L('Muammo bor', 'Есть проблема', 'Report a problem', '反馈问题') + '</h2><button type="button" data-x aria-label="' + L('Yopish', 'Закрыть', 'Close', '关闭') + '">✕</button></header>' +
      '<textarea rows="' + (only ? 2 : 4) + '" maxlength="1000" placeholder="' + L('Nima ishlamadi yoki tushunarsiz? Masalan: «Saqlash» bosilsa hech narsa bo\'lmayapti', 'Что не работает или непонятно? Например: кнопка «Сохранить» не реагирует', 'What is broken or unclear? For example: nothing happens when I press “Save”', '哪里出错或不清楚？例如：点“保存”没有反应') + '"></textarea>' +
      '<div id="lzbI"></div><div class="r"><label class="f">🖼 ' + L('Skrinshot', 'Скриншот', 'Screenshot', '截图') + '<input type="file" accept="image/*" hidden></label><button type="button" class="p" data-s>📨 ' + L('Yuborish', 'Отправить', 'Send', '发送') + '</button></div>' +
      '<p class="m" role="status" hidden></p><small>' + L('Sahifa', 'Страница', 'Page', '页面') + ': ' + esc(pg) + '. ' + L("Qurilma turi va oxirgi xato ham qo'shiladi. Parol va kodlar yuborilmaydi.", 'Также добавятся тип устройства и последняя ошибка. Пароли и коды не отправляются.', 'Your device type and the last error are included. Passwords and codes are not sent.', '会附带设备类型和最近的错误，不会发送密码和代码。') + '</small><ul></ul></div>';
    document.body.appendChild(box); var ta = box.querySelector('textarea'), ms = box.querySelector('.m'), say = function (t, bad) { ms.hidden = false; ms.className = 'm' + (bad ? ' e' : ''); ms.textContent = t; };
    document.addEventListener('keydown', key, true); document.addEventListener('paste', paste, true); if (innerWidth > 700) ta.focus();
    box.querySelector('input[type=file]').onchange = function (e) { take(e.target.files[0]); e.target.value = ''; };
    box.onclick = async function (ev) {
      if (ev.target === box || ev.target.closest('[data-x]')) return shut();
      if (ev.target.closest('[data-rm]')) { img = ''; box.querySelector('#lzbI').innerHTML = ''; return; }
      var b = ev.target.closest('[data-d]');
      if (b) { b.disabled = true; try { await post({ a: 'done', id: b.dataset.d, answer: b.previousElementSibling.value }); rows(); } catch (e) { b.disabled = false; say(err(e), true); } return; }
      b = ev.target.closest('[data-s]'); if (!b) return;
      if (ta.value.trim().length < 3) { say(err({ message: 'invalid' }), true); return ta.focus(); }
      b.disabled = true; say(L('Yuborilmoqda…', 'Отправка…', 'Sending…', '正在发送…'));
      try {
        var vers = [].map.call(document.scripts, function (s) { var m = /([\w-]+\.js)\?v=([\w.]+)/.exec(s.src); return m && s.src.indexOf(ROOT) === 0 ? m[1] + ' ' + m[2] : ''; }).filter(Boolean).reverse().join(', ').slice(0, 160);
        var r = await post({ a: 'new', page: pg, text: ta.value.trim(), img: img ? img.split(',')[1] : undefined, info: { ua: navigator.userAgent, scr: innerWidth + 'x' + innerHeight, lang: lang(), ver: vers, errs: (window.LZ_ERR || []).map(clean) } });
        ta.value = ''; img = ''; box.querySelector('#lzbI').innerHTML = '';
        say('✅ ' + L('Rahmat! Muammo #' + r.num + ' adminga yuborildi. Hal bo\'lsa, Telegramda xabar keladi.', 'Спасибо! Проблема №' + r.num + ' отправлена админу. Когда решат, придёт сообщение в Telegram.', 'Thank you! Problem #' + r.num + ' was sent to the admin. You will get a Telegram message when it is fixed.', '谢谢！问题 #' + r.num + ' 已发给管理员，解决后会在 Telegram 通知您。')); rows();
      } catch (e) { say(err(e), true); } b.disabled = false;
    };
    rows();
  }
  window.LZ_BUG = { open: open };
})();
