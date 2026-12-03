/* HSK Xotira — 4 tilli interfeys (uz/ru/en/zh). Laoshi Zhuli bilan bir xil kalit: localStorage 'ci.lang'. */
(function () {
  'use strict';
  var LANGS = [['uz', "O'zbekcha", 'UZ'], ['ru', 'Русский', 'RU'], ['en', 'English', 'EN'], ['zh', '中文', '中文']];
  var IDX = { ru: 0, en: 1, zh: 2 };
  var KEY = 'ci.lang';
  var D = window.HSK_I18N || {};
  function valid(l) { return l === 'uz' || l === 'ru' || l === 'en' || l === 'zh'; }
  var lang = 'uz';
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (q && valid(q)) { lang = q; localStorage.setItem(KEY, q); }
    else { var s = localStorage.getItem(KEY); if (s && valid(s)) lang = s; }
  } catch (e) {}

  var LAT = /[A-Za-zЀ-ӿ]/;
  var cache = {};
  var LASTKEY = '';
  function look(s) { var v = D[s]; if (v) LASTKEY = s; return v ? v[IDX[lang]] : null; }
  // Matn bo'lagini tarjima qilish (raqam, emoji, tinish belgilari saqlanadi)
  var EDGE = /^([\s\d.,:;·%+×\-–—()\/!?…|•«»"“”'→←↓↑⬆︎▶️⏳✅❌🦴🔥⭐️←-⯿\uD83C-􏰀-\uDFFF️‍]*)([\s\S]*?)([\s\d.,:;·%+×\-–—()\/!?…|•«»"“”'→←↓↑⬆︎▶️⏳✅❌🦴🔥⭐️←-⯿\uD83C-􏰀-\uDFFF️‍]*)$/;
  function piece(s) {
    var r = look(s); if (r != null) return r;
    var t = s.trim(); if (t !== s) { r = look(t); if (r != null) return s.replace(t, r); }
    // chetlarni bosqichma-bosqich olib tashlab ko'rish
    var m = EDGE.exec(s);
    if (m && m[2] && (m[1] || m[3])) {
      r = look(m[2]); if (r != null) return m[1] + r + m[3];
      // faqat bir tomonni
      var a = look((m[1] + m[2]).trim()); if (a != null) return a + m[3];
      var b = look((m[2] + m[3]).trim()); if (b != null) return m[1] + b;
    }
    var cj = /^([\u3400-\u9fff\s]+)([\s\S]+)$/.exec(s);
    if (cj && LAT.test(cj[2])) { r = piece(cj[2]); if (r != null) return cj[1] + r; }
    return null;
  }
  // Raqamli qoliplar (masalan «3-dars», «2-daraja», «6 juft»)
  var RULES = [
    [/(\d+)[–-](\d+)-dars\b/g, ['уроки $1–$2', 'lessons $1–$2', '第$1–$2课']],
    [/(\d+)-dars\b/g, ['урок $1', 'lesson $1', '第$1课']],
    [/(\d+)-daraja\b/g, ['уровень $1', 'level $1', '$1级']],
    [/(\d+)-bosqich\b/g, ['этап $1', 'stage $1', '第$1关']],
    [/(\d+) ta dars\b/g, ['$1 уроков', '$1 lessons', '$1课']],
    [/(\d+) dars\b/g, ['$1 уроков', '$1 lessons', '$1课']],
    [/(\d+) juft\b/g, ['$1 пар', '$1 pairs', '$1对']],
    [/(\d+) kunlik\b/g, ['$1-дневная', '$1-day', '$1天']],
    [/(\d+) kun\b/g, ['$1 дн.', '$1 days', '$1天']],
    [/(\d+) shahar\b/g, ['$1 городов', '$1 cities', '$1座城市']],
    [/(\d+) bosqich\b/g, ['$1 этапов', '$1 stages', '$1关']],
    [/(\d+) yutuq\b/g, ['$1 достижений', '$1 achievements', '$1项成就']],
    [/(\d+) suyak\b/g, ['$1 косточек', '$1 bones', '$1根骨头']],
    [/(\d+) ta so'z\b/g, ['$1 слов', '$1 words', '$1个词']],
    [/(\d+) ta o'quvchi\b/g, ['$1 учеников', '$1 students', '$1名学生']],
    [/(\d+) o'quvchi\b/g, ['$1 учеников', '$1 students', '$1名学生']],
    [/(\d+) ta guruh\b/g, ['$1 групп', '$1 groups', '$1个班级']],
    [/(\d+) savol\b/g, ['$1 вопросов', '$1 questions', '$1道题']],
    [/(\d+) ta\b/g, ['$1', '$1', '$1个']]
  ];
  function rules(s) {
    var k = IDX[lang], out = s;
    for (var i = 0; i < RULES.length; i++) out = out.replace(RULES[i][0], RULES[i][1][k]);
    return out;
  }
  var SEP = /(\s[·—–|•→]\s|:\s|\.\s|!\s|\?\s|\s\(|\)\s?|«|»|\n|\s\/\s)/;
  function part(p, prev, next) {
    var c = [(prev || '') + p + (next || ''), p + (next || ''), (prev || '') + p, p, p.trim(), p.trim() + ':', (prev || '').trim() + p.trim()];
    for (var i = 0; i < c.length; i++) {
      if (!c[i]) continue;
      if ((i === 0 && (!prev || !next)) || (i === 1 && !next) || ((i === 2 || i === 6) && !prev)) continue;
      var x;
      if (i <= 2 || i === 6) { x = look(c[i]); if (x == null) { var ct = c[i].trim(); x = look(ct); if (x != null) x = c[i].replace(ct, x); } }
      else x = piece(c[i]);
      if (x != null) {
        var w = /\s|[:(«»!?.]/.test(LASTKEY.trim());
        if (i === 2 || i === 6) return { t: x, eat: -1, w: w };
        if (i === 1) return { t: x, eat: 1, w: w };
        if (i === 0) return { t: x, eat: 2, w: w };
        if (i === 5) return { t: x.replace(/[:：]\s*$/, ''), w: w };
        return { t: x, w: w };
      }
    }
    return null;
  }
  function splitTr(s, re) {
    var ps = s.split(re); if (ps.length < 2) return null;
    var out = [], ok = 0, bad = 0, okW = 0;
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i];
      if (i % 2 === 1 || !p || !LAT.test(p)) { out.push(p); continue; }
      var r = part(p, ps[i - 1], ps[i + 1]);
      if (r) {
        ok++; if (r.w) okW++;
        if (r.eat === -1 || r.eat === 2) out.pop();
        out.push(r.t);
        if (r.eat === 1 || r.eat === 2) { out.push(''); i++; ps[i] = ''; }
      } else {
        var pv = ps[i - 1] || '', sub = re !== SEP ? splitTr(p, SEP) : null, rr = rules(pv + (sub || p));
        if (rr !== pv + p) { ok++; okW++; out.pop(); out.push(rr); } else { bad++; out.push(p); }
      }
    }
    if (!ok) return null;
    if (bad && !okW) return null;   // so'z ma'nolarini (masalan «Siz (hurmat)») buzmaslik
    return out.join('');
  }
  function tr(s) {
    if (lang === 'uz' || !s || !LAT.test(s)) return s;
    var c = cache[s]; if (c !== undefined) return c;
    var r = piece(s);
    if (r == null) r = splitTr(s, /(\d+(?:[.,/–-]\d+)*%?)/);
    if (r == null) r = splitTr(s, /([.!?]\s+)/);
    if (r == null) r = splitTr(s, SEP);
    if (r == null) r = s;
    r = rules(r);
    cache[s] = r;
    return r;
  }

  var ORIG = new WeakMap(), SET = new WeakMap();
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  function skip(el) {
    while (el && el.nodeType === 1) {
      var n = el.nodeName;
      if (n === 'SCRIPT' || n === 'STYLE' || n === 'TEXTAREA' || n === 'CODE' || n === 'PRE') return true;
      if (el.hasAttribute('data-noi18n') || el.isContentEditable) return true;
      el = el.parentNode;
    }
    return false;
  }
  function doText(n) {
    var cur = n.data;
    if (SET.get(n) === cur) return;           // o'zimiz qo'ygan qiymat
    if (!LAT.test(cur)) { ORIG.delete(n); return; }
    if (skip(n.parentNode)) return;
    ORIG.set(n, cur);
    var t = tr(cur);
    if (t !== cur) { SET.set(n, t); n.data = t; } else SET.delete(n);
  }
  function doEl(el) {
    if (el.nodeType !== 1 || skip(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a); if (v == null) continue;
      var key = 'data-i18o-' + a, o = el.getAttribute(key);
      var prev = el.getAttribute('data-i18s-' + a);
      if (o == null || v !== prev) { o = v; el.setAttribute(key, v); }
      var t = lang === 'uz' ? o : tr(o);
      if (t !== v) el.setAttribute(a, t);
      el.setAttribute('data-i18s-' + a, t);
    }
    if (el.nodeName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) {
      var ov = el.getAttribute('data-i18o-value'); if (ov == null) { ov = el.value; el.setAttribute('data-i18o-value', ov); }
      el.value = lang === 'uz' ? ov : tr(ov);
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skip(root)) return; doEl(root); }
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  function restoreAll() {
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) { var o = ORIG.get(n); if (o != null) { SET.delete(n); if (n.data !== o) n.data = o; } }
  }
  var titleO = document.title;
  function doTitle() { var t = lang === 'uz' ? titleO : tr(titleO); if (document.title !== t) document.title = t; }

  var mo = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') { if (ATTRS.indexOf(m.attributeName) >= 0) doEl(m.target); }
      else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });

  // alert/confirm/prompt matnlari
  ['alert', 'confirm', 'prompt'].forEach(function (k) {
    var f = window[k]; if (!f) return;
    window[k] = function (msg) { var a = Array.prototype.slice.call(arguments); if (typeof msg === 'string') a[0] = tr(msg); return f.apply(window, a); };
  });

  function applyLangAttr() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.documentElement.dataset.ui = lang;
  }
  function picker() {
    var h = document.querySelector('.topbar'); if (!h || document.getElementById('langSel')) return;
    var s = document.createElement('select');
    s.id = 'langSel'; s.className = 'lang-sel'; s.setAttribute('data-noi18n', ''); s.setAttribute('aria-label', 'Til / Язык / Language / 语言');
    LANGS.forEach(function (l) { var o = document.createElement('option'); o.value = l[0]; o.textContent = l[2]; o.title = l[1]; s.appendChild(o); });
    s.value = lang;
    s.addEventListener('change', function () { setLang(s.value); });
    var th = document.getElementById('themeBtn');
    h.insertBefore(s, th || null);
  }
  function setLang(l, fromStorage) {
    if (!valid(l) || l === lang) return;
    lang = l; cache = {};
    if (!fromStorage) try { localStorage.setItem(KEY, l); } catch (e) {}
    applyLangAttr();
    restoreAll();
    if (lang !== 'uz') walk(document.body);
    else { var els = document.querySelectorAll('[data-i18o-placeholder],[data-i18o-title],[data-i18o-aria-label],[data-i18o-value]'); for (var i = 0; i < els.length; i++) doEl(els[i]); }
    doTitle();
    var s = document.getElementById('langSel'); if (s) s.value = l;
    try { window.dispatchEvent(new CustomEvent('ci:lang', { detail: l })); } catch (e) {}
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY && e.newValue && valid(e.newValue)) setLang(e.newValue, true); });

  window.HSKI18N = { LANGS: LANGS, get lang() { return lang; }, t: function (s) { return tr(s); }, set: setLang };

  function start() {
    applyLangAttr();
    picker();
    if (lang !== 'uz') walk(document.body);
    doTitle();
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  applyLangAttr();
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
