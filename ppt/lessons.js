/* Make Easy PPT — "📚 Darslik": HSK darajasi va darsni tanlab, so'zlarni avtomatik slaydga aylantirish.
   So'zlar ro'yxati: ../hsk-xotira/js/data.js (HSK_BASE). Rasm, misollar, izoh: Doggy API (index.html ichidagi loadApi). */
(function () {
  "use strict";
  var BASE = null, byHanzi = {}, titles = {};
  var LEVELS = [1, 2, 3, 4, 5, 6];
  var st = { level: 1, lesson: 1, off: {} };
  try { var sv = JSON.parse(localStorage.getItem("ds:lesson-pick") || "{}"); if (sv.level) { st.level = sv.level; st.lesson = sv.lesson || 1; } } catch (e) {}

  function loadBase() {
    if (BASE) return Promise.resolve(BASE);
    return new Promise(function (res, rej) {
      if (window.HSK_BASE) return res(index(window.HSK_BASE));
      var s = document.createElement("script");
      s.src = "../hsk-xotira/js/data.js?v=20261226";
      s.onload = function () { window.HSK_BASE ? res(index(window.HSK_BASE)) : rej(new Error("HSK bazasi topilmadi")); };
      s.onerror = function () { rej(new Error("HSK bazasini yuklab bo'lmadi")); };
      document.head.appendChild(s);
    });
  }
  function index(hb) {
    var f = hb.fields, I = {}; f.forEach(function (k, i) { I[k] = i; });
    BASE = hb.rows.map(function (r) {
      return { hanzi: r[I.hanzi], pinyin: r[I.pinyin], uz: r[I.uz], level: r[I.level], lessons: r[I.lessons] || [], type: r[I.type] };
    });
    BASE.forEach(function (w) { if (!byHanzi[w.hanzi] || w.level < byHanzi[w.hanzi].level) byHanzi[w.hanzi] = w; });
    return BASE;
  }
  // index.html'dagi mergeWordData shu orqali o'zbekcha tarjima/pinyinni oladi
  window.MEPPT_BASE = function (h) { return byHanzi[h] || null; };
  loadBase().catch(function () {});

  function loadTitles(level) {
    if (level === 4 && !titles[4]) titles[4] = {1:"我们来中国学习了",2:"租到了合适的房子",3:"手机扫一下",4:"很高兴能帮到你",5:"“不怕辣”和“怕不辣”",6:"我陪你去看病",7:"在工作中学习",8:"该放松时就放松",9:"遇见你，刚刚好",10:"南方不懂北方的冷",11:"活到老学到老",12:"幸福的家庭",13:"美好的日子",14:"合适才买",15:"我去应聘了",16:"计划赶不上变化",17:"运动让我更健康",18:"科技改变生活",19:"他们都很棒",20:"看不完也读不完"}; // 新HSK教程 4 上/下
    if (titles[level] || level > 3) return Promise.resolve(titles[level] || {});
    return fetch("dialogs/hsk" + level + ".json").then(function (r) { return r.json(); }).then(function (d) {
      var t = {}; (d || []).forEach(function (l) { t[l.lesson] = l.title; }); titles[level] = t; return t;
    }).catch(function () { return {}; });
  }
  function lessonCount(level) {
    var m = 0; BASE.forEach(function (w) { if (w.level === level) w.lessons.forEach(function (x) { if (x > m) m = x; }); });
    return m;
  }
  function wordsOf(level, lesson, names) {
    var seen = {};
    return BASE.filter(function (w) {
      if (w.level !== level || !w.lessons.length) return false;
      if (Math.min.apply(null, w.lessons) !== lesson) return false;   // so'z birinchi kiritilgan dars
      if (w.type === "n" && !names) return false;
      if (seen[w.hanzi]) return false; seen[w.hanzi] = 1; return true;
    });
  }

  /* ---------- UI ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#lzLesson{position:fixed;inset:0;z-index:90;background:rgba(20,18,15,.55);display:none;align-items:center;justify-content:center;padding:3vh 3vw}" +
    "#lzLesson.on{display:flex}" +
    "#lzLesson .lp{background:var(--paper-raised);color:var(--ink);border-radius:18px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);width:min(1100px,100%);max-height:94vh;display:flex;flex-direction:column;overflow:hidden}" +
    "#lzLesson header{display:flex;align-items:center;gap:12px;padding:16px 22px;border-bottom:1px solid var(--line)}" +
    "#lzLesson header h3{margin:0;font-size:18px;flex:1}" +
    "#lzLesson .x{border:none;background:transparent;font-size:22px;cursor:pointer;color:var(--ink-soft)}" +
    "#lzLesson .lv{display:flex;gap:6px;padding:12px 22px 0;flex-wrap:wrap}" +
    "#lzLesson .lv button,#lzLesson .ls button{border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:100px;padding:7px 16px;cursor:pointer;font:inherit;font-weight:600}" +
    "#lzLesson .lv button.on{background:var(--jade);border-color:var(--jade);color:#fff}" +
    "#lzLesson .body{display:grid;grid-template-columns:minmax(220px,320px) 1fr;gap:0;min-height:0;flex:1}" +
    "#lzLesson .ls{overflow:auto;padding:14px 12px 14px 22px;border-right:1px solid var(--line);display:flex;flex-direction:column;gap:6px}" +
    "#lzLesson .ls button{border-radius:10px;text-align:left;font-weight:500;padding:8px 12px;display:flex;gap:8px;align-items:baseline}" +
    "#lzLesson .ls button b{min-width:58px;white-space:nowrap;color:var(--seal)}#lzLesson .ls button small{margin-left:auto;color:var(--ink-faint)}" +
    "#lzLesson .ls button.on{background:var(--jade-tint);border-color:var(--jade)}" +
    "#lzLesson .wd{overflow:auto;padding:16px 22px;display:flex;flex-direction:column;gap:12px}" +
    "#lzLesson .wd h4{margin:0;font-size:16px}" +
    "#lzLesson .chips{display:flex;flex-wrap:wrap;gap:8px}" +
    "#lzLesson .chip{border:1px solid var(--jade);background:var(--jade-tint);color:var(--ink);border-radius:12px;padding:6px 12px;cursor:pointer;text-align:center;line-height:1.25}" +
    "#lzLesson .chip .h{font-size:22px;font-family:'Noto Serif SC','Songti SC',serif;display:block}#lzLesson .chip .p{font-size:11px;color:var(--ink-soft)}" +
    "#lzLesson .chip.off{opacity:.35;border-color:var(--line);background:var(--paper);text-decoration:line-through}" +
    "#lzLesson .opts{display:flex;flex-wrap:wrap;gap:16px;font-size:13.5px;color:var(--ink-soft);align-items:center}" +
    "#lzLesson footer{display:flex;gap:10px;align-items:center;padding:14px 22px;border-top:1px solid var(--line)}" +
    "#lzLesson footer .note{flex:1;font-size:12.5px;color:var(--ink-faint)}" +
    "#lzLesson .go{background:var(--seal);color:#fff;border:none;border-radius:12px;padding:11px 22px;font:inherit;font-weight:700;cursor:pointer;font-size:15px}" +
    "#lzLesson .go:disabled{opacity:.5;cursor:wait}" +
    "@media(max-width:720px){#lzLesson .body{grid-template-columns:1fr}#lzLesson .ls{max-height:30vh;border-right:none;border-bottom:1px solid var(--line)}}";
  document.head.appendChild(css);

  var ov = document.createElement("div");
  ov.id = "lzLesson";
  ov.innerHTML =
    '<div class="lp" role="dialog" aria-label="Darslikdan so\'zlar">' +
    '<header><h3>📚 Darslikdan slayd yasash</h3><button class="x" title="Yopish (Esc)">✕</button></header>' +
    '<div class="lv"></div>' +
    '<div class="body"><div class="ls"></div><div class="wd"></div></div>' +
    '<footer><span class="note">Rasm, misollar va izohlar Doggy API\'dan avtomatik olinadi.</span>' +
    '<button class="go">▶ Slaydlarni yasash</button></footer></div>';
  document.body.appendChild(ov);
  var $ = function (s) { return ov.querySelector(s); };
  var optClear = true, optNames = false;

  function open() {
    ov.classList.add("on");
    $(".wd").innerHTML = "<p>Yuklanmoqda…</p>";
    loadBase().then(render).catch(function (e) { $(".wd").innerHTML = "<p>⚠ " + e.message + "</p>"; });
  }
  function close() { ov.classList.remove("on"); }

  function render() {
    $(".lv").innerHTML = LEVELS.map(function (l) {
      return '<button data-l="' + l + '" class="' + (l === st.level ? "on" : "") + '">HSK ' + l + "</button>";
    }).join("");
    loadTitles(st.level).then(function (t) {
      var n = lessonCount(st.level);
      if (st.lesson > n) st.lesson = 1;
      var real = st.level <= 4;
      var h = "";
      for (var i = 1; i <= n; i++) {
        var c = wordsOf(st.level, i, optNames).length;
        h += '<button data-n="' + i + '" class="' + (i === st.lesson ? "on" : "") + '"><b>' + (st.level === 4 && i > 20 ? "Qo'shimcha " + (i - 20) : real ? i + "-dars" : i + "-qism") + "</b>" +
          '<span>' + (t[i] || "") + "</span><small>" + c + "</small></button>";
      }
      $(".ls").innerHTML = h;
      var on = $(".ls button.on"); if (on) on.scrollIntoView({ block: "nearest" });
      renderWords(t);
    });
  }
  function renderWords(t) {
    var list = wordsOf(st.level, st.lesson, optNames);
    var real = st.level <= 4;
    var head = "HSK " + st.level + " · " + (real ? st.lesson + "-dars" : st.lesson + "-qism") + ((t && t[st.lesson]) ? " — " + t[st.lesson] : "");
    $(".wd").innerHTML =
      "<h4>" + head + "</h4>" +
      '<div class="opts"><span>' + list.length + " ta so'z · bosib o'chirib/yoqib qo'ying</span>" +
      '<label><input type="checkbox" id="lpAll" checked> hammasi</label>' +
      '<label><input type="checkbox" id="lpNames"' + (optNames ? " checked" : "") + "> atoqli otlar ham</label>" +
      '<label><input type="checkbox" id="lpClear"' + (optClear ? " checked" : "") + "> avvalgi so'zlarni tozalash</label></div>" +
      '<div class="chips">' + list.map(function (w) {
        return '<button class="chip' + (st.off[w.hanzi] ? " off" : "") + '" data-h="' + w.hanzi + '" title="' + (w.uz || "").replace(/"/g, "&quot;") + '"><span class="h">' + w.hanzi + '</span><span class="p">' + (w.pinyin || "") + "</span></button>";
      }).join("") + "</div>" +
      (real ? "" : '<p style="font-size:12px;color:var(--ink-faint);margin:0">HSK 5–6 uchun darslik bo\'linmasi yo\'q — so\'zlar 50 tadan qismlarga bo\'lingan.</p>');
    $(".go").textContent = "▶ " + selected().length + " ta so'zdan slayd yasash";
  }
  function selected() {
    return wordsOf(st.level, st.lesson, optNames).filter(function (w) { return !st.off[w.hanzi]; }).map(function (w) { return w.hanzi; });
  }
  function save() { try { localStorage.setItem("ds:lesson-pick", JSON.stringify({ level: st.level, lesson: st.lesson })); } catch (e) {} }

  ov.addEventListener("click", function (e) {
    var b = e.target.closest("button, input");
    if (e.target === ov || (b && b.classList.contains("x"))) return close();
    if (!b) return;
    if (b.dataset.l) { st.level = +b.dataset.l; st.lesson = 1; st.off = {}; save(); return render(); }
    if (b.dataset.n) { st.lesson = +b.dataset.n; st.off = {}; save(); return render(); }
    if (b.dataset.h) { st.off[b.dataset.h] = !st.off[b.dataset.h]; b.classList.toggle("off"); $(".go").textContent = "▶ " + selected().length + " ta so'zdan slayd yasash"; return; }
    if (b.id === "lpAll") { st.off = {}; if (!b.checked) wordsOf(st.level, st.lesson, optNames).forEach(function (w) { st.off[w.hanzi] = true; }); return renderWords(titles[st.level]); }
    if (b.id === "lpNames") { optNames = b.checked; return render(); }
    if (b.id === "lpClear") { optClear = b.checked; return; }
    if (b.classList.contains("go")) return build(b);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov.classList.contains("on")) { e.stopPropagation(); close(); } }, true);

  function build(btn) {
    var list = selected();
    if (!list.length || !window.MEPPT) return;
    btn.disabled = true; btn.textContent = "⏳ API'dan olinmoqda…";
    var done = function () { btn.disabled = false; close(); };
    Promise.resolve(optClear ? window.MEPPT.clear() : null).then(function () {
      window.MEPPT.add(list, done);
      setTimeout(function () { if (btn.disabled) done(); }, 20000);
    });
  }

  function hook() {
    var b = document.getElementById("lessonBtn");
    if (b) b.addEventListener("click", open);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", hook) : hook();
})();
