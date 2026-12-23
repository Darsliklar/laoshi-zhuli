/* Make Easy PPT — faqat laoshi (o'qituvchi/admin) hisobi bilan ochiladi. O'quvchilar uchun yopiq.
   Kirish oynasi portaldagi bilan bir xil (CI.requireTeacher). Kirgandan keyin core.css olib tashlanadi —
   PPT dizayni buzilmaydi. */
(function () {
  "use strict";
  var V = "?v=4";
  var list = ["../shared/i18n.js", "../config.js", "../shared/vendor/firebase-app-compat.js",
    "../shared/vendor/firebase-auth-compat.js", "../shared/vendor/firebase-database-compat.js", "../shared/app.js" + V, "../shared/sb.js?v=staff4"];
  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "../shared/core.css?v=3"; css.id = "lz-gate-css";
  document.head.appendChild(css);
  var box = document.createElement("div"); box.id = "lzGate";
  box.innerHTML = '<p style="text-align:center;margin-top:20vh;color:#888">Yuklanmoqda…</p>';
  document.body.appendChild(box);
  function load(i) {
    if (i >= list.length) return start();
    var s = document.createElement("script"); s.src = list[i];
    s.onload = function () { load(i + 1); };
    s.onerror = function () { box.innerHTML = '<p style="text-align:center;margin-top:20vh">⚠ Kirish tizimini yuklab bo\'lmadi. Internetni tekshiring.</p>'; };
    document.head.appendChild(s);
  }
  function start() {
    var inner = document.createElement("div"); inner.className = "wrap"; box.innerHTML = ""; box.appendChild(inner);
    CI.requireTeacher(inner, function () {
      document.documentElement.classList.add("lz-ok");
      box.remove(); css.remove();
      window.dispatchEvent(new Event("resize"));
    }, { title: "Make Easy PPT — laoshi kirishi", onLogout: function () { location.reload(); } });
  }
  load(0);
})();
