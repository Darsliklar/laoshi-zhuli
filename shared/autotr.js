/* 🌐 Laoshi Zhuli — avtomatik tarjima qatlami.
   Sahifadagi qattiq yozilgan o'zbekcha matnlarni tanlangan tilga (ci.lang: ru | en | zh) almashtiradi.
   Lug'atlar: shared/tr/{ru,en,zh}.js → window.LZ_TR[lang] = { "o'zbekcha matn": "tarjima", "{n} ta so'z": "{n} words" }
   Ulash: <script src="../shared/autotr.js" defer></script>   O'chirish: elementga class="notr" yoki data-notr
   Tarjima qilinmaydi: script, style, textarea, code, pre, input matni, contenteditable. */
(function () {
  'use strict';
  if (window.LZ_AUTOTR) return; window.LZ_AUTOTR = true;
  var me = document.currentScript && document.currentScript.src;
  var base = me ? new URL('tr/', me).href : '../shared/tr/';
  var VER = '3';
  window.LZ_TR = window.LZ_TR || {};
  function lang() { try { var l = localStorage.getItem('ci.lang') || ''; return /^(ru|en|zh)$/.test(l) ? l : ''; } catch (e) { return ''; } }
  var cur = lang(); if (!cur) return;
  var D = null, loading = {};
  function load(l, cb) {
    if (window.LZ_TR[l]) return cb(window.LZ_TR[l]);
    if (loading[l]) return loading[l].push(cb);
    loading[l] = [cb];
    var s = document.createElement('script'); s.src = base + l + '.js?v=' + VER; s.async = true;
    s.onload = function () { var d = window.LZ_TR[l] || {}; (loading[l] || []).forEach(function (f) { f(d); }); loading[l] = null; };
    s.onerror = function () { loading[l] = null; };
    (document.head || document.documentElement).appendChild(s);
  }
  var APOS = /[‘’`ʻʼ]/g;
  function norm(s) { return s.replace(APOS, "'").replace(/\s+/g, ' ').trim(); }
  var NUM = /\d+(?:[.,]\d+)?/g;
  function look(k) {
    var v = D[k]; if (v != null) return v;
    if (/\d/.test(k)) {
      var nums = k.match(NUM), tpl = k.replace(NUM, '{n}'), t = D[tpl];
      if (t != null) { var i = 0; return t.replace(/\{n\}/g, function () { return nums[i++] || ''; }); }
    }
    return null;
  }
  // "🎉 Saqlandi!" → prefiks (emoji/belgilar) + asos + oxiri (: … ! ? .)
  var EDGE = /^([^A-Za-z\u00C0-\u024F'"«(]*)([\s\S]*?)([\s:.…!?»)\]]*)$/;
  function tr(text) {
    if (!text || text.length < 2 || !/[A-Za-z]{2}/.test(text)) return null;
    var k = norm(text); if (!k) return null;
    var v = look(k);
    if (v == null) { var m = k.match(EDGE); if (m && m[2] && m[2] !== k) { var c = look(m[2]); if (c != null) v = m[1] + c + m[3]; } }
    if (v == null) return null;
    var lead = text.match(/^\s*/)[0], tail = text.match(/\s*$/)[0];
    return lead + v + tail;
  }
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT|svg|SVG|INPUT|SELECT)$/;
  function skip(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (SKIP.test(n.nodeName) && n.nodeName !== 'SELECT') return true;
      if (n.isContentEditable || (n.classList && n.classList.contains('notr')) || (n.hasAttribute && n.hasAttribute('data-notr'))) return true;
    }
    return false;
  }
  var ATTR = ['placeholder', 'title', 'aria-label', 'data-tip'];
  function doEl(el) {
    for (var i = 0; i < ATTR.length; i++) { var a = el.getAttribute(ATTR[i]); if (a) { var t = tr(a); if (t != null && t !== a) el.setAttribute(ATTR[i], t); } }
    if (el.nodeName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type) && el.value) { var t2 = tr(el.value); if (t2 != null) el.value = t2; }
  }
  var busy = false;
  function walk(root) {
    if (!D || !root) return;
    busy = true;
    try {
      if (root.nodeType === 3) { if (root.parentNode && !skip(root.parentNode)) { var t0 = tr(root.nodeValue); if (t0 != null && t0 !== root.nodeValue) root.nodeValue = t0; } return; }
      if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
      if (root.nodeType === 1) { if (skip(root) && root.nodeName !== 'INPUT') return; doEl(root); }
      var w = document.createTreeWalker(root, 5 /* element + text */, null), n;
      while ((n = w.nextNode())) {
        if (n.nodeType === 3) { var p = n.parentNode; if (!p || SKIP.test(p.nodeName)) continue; if (p.closest && p.closest('.notr,[data-notr],[contenteditable=""],[contenteditable=true],textarea,code,pre,script,style')) continue; var t = tr(n.nodeValue); if (t != null && t !== n.nodeValue) n.nodeValue = t; }
        else if (n.nodeType === 1) { if (n.closest && n.closest('.notr,[data-notr]')) continue; doEl(n); }
      }
      if (document.title) { var tt = tr(document.title); if (tt != null && tt !== document.title) document.title = tt; }
    } finally { busy = false; }
  }
  var queue = [], sched = false;
  function flush() {
    sched = false;
    var l = lang();
    if (l !== cur) { cur = l; if (!l) { D = null; return; } return load(l, function (d) { D = d; walk(document.body); }); }
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) if (q[i].isConnected !== false) walk(q[i]);
  }
  function push(n) { queue.push(n); if (!sched) { sched = true; (window.requestAnimationFrame || setTimeout)(flush); } }
  function start(d) {
    D = d; walk(document.body);
    new MutationObserver(function (ms) {
      if (busy) return;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) push(m.addedNodes[j]);
        else if (m.type === 'characterData') push(m.target);
        else if (m.type === 'attributes') push(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR.concat(['value']) });
    window.addEventListener('storage', function (e) { if (e.key === 'ci.lang') push(document.body); });
  }
  // Boshqa skriptlar uchun: LZ_tr("matn") — lug'atdan tarjima (bo'lmasa o'zi)
  window.LZ_tr = function (s) { var t = D && tr(String(s)); return t == null ? s : t; };
  function boot() { load(cur, start); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
