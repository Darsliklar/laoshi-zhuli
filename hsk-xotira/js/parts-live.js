/* Laoshilar o'zgartirgan qism chegaralari (Supabase: lesson_parts_live) parts.js ustiga qo'yiladi.
   Oxirgi javob localStorage'da saqlanadi — internet bo'lmasa ham oxirgi holat ishlaydi. */
(function () {
  'use strict';
  var KEY = 'hsk.partsLive', P = window.HSK_PARTS = window.HSK_PARTS || {};
  var BASE = JSON.parse(JSON.stringify(P));
  function apply(o) { Object.keys(o || {}).forEach(function (k) { if (Array.isArray(o[k]) && o[k].length) P[k] = o[k]; }); }
  try { apply(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) {}
  window.HSK_PARTS_READY = fetch('https://tpxxsijbrgmtjjynzkqs.supabase.co/rest/v1/rpc/lesson_parts_live', {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: 'sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj', Authorization: 'Bearer sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj' }, body: '{}'
  }).then(function (r) { return r.ok ? r.json() : null; }).then(function (o) {
    if (!o) return;
    Object.keys(P).forEach(function (k) { if (BASE[k]) P[k] = BASE[k]; });   // asl holat, keyin tahrirlanganlar
    apply(o);
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }).catch(function () {});
  window.HSK_PARTS_SET = function (k, parts) { P[k] = parts; try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); o[k] = parts; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
})();
