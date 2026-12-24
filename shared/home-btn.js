/* Laoshi Zhuli — barcha bo'limlarda bir xil "← Kabinet" tugmasi (Kabinet'ga qaytish).
   Ulash: <script src="../shared/home-btn.js" defer></script>
   O'chirish: sahifada window.LZ_NO_HOME = true. Pastki menyu bo'lsa: html { --lz-home-bottom: 70px } */
(function () {
  if (window.LZ_NO_HOME || document.getElementById('lz-home')) return;
  // O'quvchi test/portal rejimida ko'rsatilmaydi (testdan chiqib ketmasin)
  if (/[?&](t|portal)(=|&|$)/.test(location.search)) return;
  var me = document.currentScript && document.currentScript.src;
  var root = me ? new URL('../', me).href : '../';
  var lang = '';
  try { lang = localStorage.getItem('ci.lang') || ''; } catch (e) {}
  var tip = { ru: 'В кабинет', en: 'Back to Kabinet', zh: '返回工作台' }[lang] || 'Kabinet\'ga qaytish';
  // HSK Xotira'da faqat xodimga (o'quvchini Kabinet kirish oynasiga yubormaymiz)
  if (/\/hsk-xotira\//.test(location.pathname)) { var st0 = ''; try { st0 = localStorage.getItem('ci.staff') || ''; } catch (e) {} if (!st0) return; }
  var css = '#lz-home{position:fixed;left:12px;bottom:calc(12px + var(--lz-home-bottom,0px) + env(safe-area-inset-bottom,0px));z-index:9999;' +
    'display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 13px 0 5px;border-radius:999px;background:#fff;color:#2b2436;' +
    'font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;border:1px solid rgba(0,0,0,.08);' +
    'box-shadow:0 4px 14px rgba(20,10,40,.18);transition:transform .15s,box-shadow .15s;-webkit-tap-highlight-color:transparent}' +
    '#lz-home:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(20,10,40,.24)}' +
    '#lz-home img{width:28px;height:28px;border-radius:50%;background:#fff}' +
    '#lz-home .lz-a{opacity:.55;margin-left:-2px}' +
    '@media (max-width:340px){#lz-home{padding:0 5px;gap:0}#lz-home span{display:none}}' +
    '@media print{#lz-home{display:none!important}}';
  function add() {
    if (document.getElementById('lz-home')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var a = document.createElement('a');
    a.id = 'lz-home'; a.href = root + 'kabinet/'; a.title = tip + ' — Laoshi Zhuli'; a.setAttribute('aria-label', a.title);
    a.innerHTML = '<img src="' + root + 'shared/logo.svg" alt=""><span><span class="lz-a">←</span> ' + ({ ru: 'Кабинет', en: 'Kabinet', zh: '工作台' }[lang] || 'Kabinet') + '</span>';
    document.body.appendChild(a);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
