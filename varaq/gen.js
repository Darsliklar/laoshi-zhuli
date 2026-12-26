/* 📄 Tayyor vazifalar — topshiriq tuzuvchi (sof mantiq, brauzer va Node'da bir xil ishlaydi).
   Manba: dars so'zlari (HSK_BASE), misol gaplar (HSK_EX), dars dialoglari (HSK_DLG), hikoyalar (HSK_READ).
   Bir xil {L, n, seed} — har doim bir xil varaq: qog'ozdagi va telefondagi topshiriq mos keladi. */
(function (G) {
  'use strict';
  const W = G.window || G;
  const F = () => W.HSK_BASE.fields, han = /[\u4e00-\u9fff]/;
  function rng(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let cache = null;
  function base() {
    if (cache && cache.src === W.HSK_BASE) return cache;
    const ix = {}; F().forEach((k, i) => ix[k] = i);
    const all = W.HSK_BASE.rows.filter(r => r[ix.type] === 'w' && han.test(r[ix.hanzi])).map(r => ({ hz: r[ix.hanzi], py: r[ix.pinyin], uz: r[ix.uz], en: r[ix.en], L: r[ix.level], ls: r[ix.lessons] || [] }));
    const dict = new Set(W.HSK_BASE.rows.map(r => r[ix.hanzi]));
    return cache = { src: W.HSK_BASE, all, dict };
  }
  const levels = () => [...new Set(base().all.map(w => w.L))].sort((a, b) => a - b);
  const lessons = L => [...new Set(base().all.filter(w => w.L === L).flatMap(w => w.ls))].sort((a, b) => a - b);
  function words(L, n) { const s = new Set(); return base().all.filter(w => w.L === L && w.ls.includes(n) && !s.has(w.hz) && s.add(w.hz)); }
  const dialogs = (L, n) => (W.HSK_DLG || []).filter(d => d.level === L && d.lesson === n && d.lines.length > 1);
  const stories = L => (W.HSK_READ || []).filter(r => !L || r.level === L);
  // Gapni so'zlarga ajratish: lug'atdagi eng uzun moslik
  function seg(t) { const d = base().dict, out = []; let i = 0; while (i < t.length) { if (!han.test(t[i])) { if (/[A-Za-z0-9]/.test(t[i])) { let j = i; while (j < t.length && /[A-Za-z0-9]/.test(t[j])) j++; out.push(t.slice(i, j)); i = j; } else i++; continue; } let k = Math.min(4, t.length - i); while (k > 1 && !d.has(t.slice(i, i + k))) k--; out.push(t.slice(i, i + k)); i += k; } return out; }
  const plain = t => String(t).replace(/[^\u4e00-\u9fffA-Za-z0-9]/g, '');
  // Darsning misol gaplari: har so'zdan, takrorsiz
  function sents(L, n, r, extra) { const seen = new Set(), o = []; for (const w of mix(words(L, n), r)) for (const e of mix((W.HSK_EX || {})[w.hz] || [], r)) { const p = plain(e[0]); if (seen.has(p) || p.length < 4 || p.length > 17 || !e[2]) continue; seen.add(p); o.push({ zh: e[0], py: e[1], uz: e[2], w: w.hz }); break; }
    // Misol gaplari yo'q darajada (HSK 4) — darsning ishlatilmay qolgan matnidagi qisqa gaplar
    if (o.length < 4 && extra) for (const l of mix(extra.lines, r)) { const p = plain(l[1]); if (seen.has(p) || p.length < 4 || p.length > 26 || !l[3]) continue; seen.add(p); o.push({ zh: l[1], py: l[2], uz: l[3], w: '' }); }
    return o; }
  const S = (id, skill, type, uz, zh, items, x) => Object.assign({ id, skill, type, uz, zh, items }, x || {});
  const AB = 'ABCDEFGH';

  function lesson(L, n, seed) {
    const r = rng(L + '.' + n + '.' + seed), ws = words(L, n), out = [], D = mix(dialogs(L, n), r), pool = sents(L, n, r, D[3]);
    let at = 0; const take = k => pool.slice(at, at += k);
    // ---- 👂 eshitish
    const p1 = take(L > 3 ? 0 : 5);
    if (p1.length >= 4) { const uz = [...new Set(pool.map(x => x.uz))];
      out.push(S('a1', 'a', 'pick', 'Tinglang va to‘g‘ri tarjimani belgilang.', '听录音，选择正确的翻译。', p1.map(x => { const o = mix(uz.filter(u => u !== x.uz), r).slice(0, 2), all = mix([x.uz, ...o], r); return { say: x.zh, py: x.py, opts: all, ans: all.indexOf(x.uz) }; })));
    } else if (ws.length >= 6) { const q = mix(ws, r).slice(0, 8);
      out.push(S('a1', 'a', 'pick', 'So‘zni tinglang va to‘g‘ri ma’nosini belgilang.', '听词语，选择正确的意思。', q.map(x => { const all = mix([x.uz, ...mix([...new Set(ws.map(w => w.uz))].filter(u => u !== x.uz), r).slice(0, 2)], r); return { say: x.hz, py: x.py, opts: all, ans: all.indexOf(x.uz) }; }))); }
    if (D[0]) { const lines = D[0].lines.slice(0, 7), used = new Set(), cand = ws.map(w => w.hz).sort((a, b) => b.length - a.length); let left = 5;
      const items = lines.map(l => { let g = null; if (left > 0) for (const h of cand) { const i = l[1].indexOf(h); if (i < 0 || used.has(h) || !seg(l[1]).includes(h)) continue; used.add(h); left--; g = { pre: l[1].slice(0, i), post: l[1].slice(i + h.length), ans: h }; break; } return Object.assign({ sp: l[0], say: l[1], py: l[2], uz: l[3] }, g || { text: l[1] }); });
      if (used.size >= 2) out.push(S('a2', 'a', 'gap', 'Dialogni tinglang, bo‘sh joyga mos so‘zni yozing.', '听对话，选词填空。', items, { box: mix([...used], r), title: D[0].title })); }
    // ---- 📖 o'qish
    if (D[1]) { const d = D[1], L2 = d.lines.slice(0, 6), pick = mix(L2.map((l, i) => i).filter(i => plain(L2[i][1]).length > 2), r).slice(0, 4).sort((a, b) => a - b), rt = mix(pick, r);
      if (pick.length >= 2) out.push(S('b1', 'b', 'match', 'Matnni o‘qing. Belgilangan gaplarga mos tarjima harfini yozing.', '读课文，给画线的句子选择正确的翻译。', pick.map(i => ({ q: L2[i][1], ans: rt.indexOf(i) })), { text: L2.map((l, i) => ({ sp: l[0], zh: l[1], py: l[2], no: pick.indexOf(i) + 1 || 0 })), title: d.title, opts: rt.map(i => L2[i][3]) })); }
    if (D[2] && D[2].lines.length >= 3) { const l = D[2].lines.slice(0, 5), idx = mix(l.map((_, i) => i), r); if (idx.every((x, i) => x === i)) idx.reverse();
      out.push(S('b2', 'b', 'order', 'Gaplarni to‘g‘ri tartibga keltiring: 1, 2, 3 … deb raqamlang.', '给下列句子排序。', idx.map(i => ({ sp: l[i][0], q: l[i][1], py: l[i][2], ans: i + 1 })))); }
    if (!D.length && ws.length >= 6) { const q = mix(ws, r).slice(0, 8), rt = mix(q, r); out.push(S('b1', 'b', 'match', 'So‘zni o‘qing va mos tarjima harfini yozing.', '读词语，选择正确的翻译。', q.map(w => ({ q: w.hz, ans: rt.indexOf(w) })), { opts: rt.map(w => w.uz) })); }
    // ---- ✍️ yozish
    const h = mix(ws.filter(w => [...w.hz].length <= 4 && !/[（(…]/.test(w.hz)), r).slice(0, 8);
    if (h.length) out.push(S('c1', 'c', 'hanzi', 'Pinyin bo‘yicha ieroglifni yozing.', '看拼音写汉字。', h.map(w => ({ py: w.py, uz: w.uz, ans: w.hz }))));
    const b = pool.slice(at).map(x => ({ x, k: seg(x.zh) })).filter(o => o.k.length >= 4 && o.k.length <= 8).slice(0, 3);
    if (b.length) out.push(S('c2', 'c', 'build', 'So‘zlardan gap tuzing.', '连词成句。', b.map(o => { let t = mix(o.k, r); if (t.join() === o.k.join()) t = t.slice().reverse(); return { toks: t, uz: o.x.uz, ans: o.x.zh }; })));
    const bs = new Set(b.map(o => o.x)), c = pool.slice(at).filter(x => !bs.has(x)).slice(0, 2);
    if (c.length) out.push(S('c3', 'c', 'trans', 'Xitoychaga tarjima qiling.', '翻译成汉语。', c.map(x => ({ q: x.uz, ans: x.zh }))));
    return out;
  }
  function story(id, seed) {
    const s = (W.HSK_READ || []).find(x => x.id === id); if (!s) return [];
    const r = rng(id + '.' + seed), out = [];
    out.push(S('b1', 'b', 'quiz', 'Matnni o‘qing va savollarga javob bering.', '读短文，回答问题。', s.qs.map(q => ({ q: q[0], opts: q[1], ans: q[2] })), { text: s.lines.map(l => ({ sp: l[0], zh: l[1], py: l[2], no: 0 })), title: s.title, sub: s.uz, listen: true }));
    const b = mix(s.lines, r).map(l => ({ l, k: seg(l[1]) })).filter(o => o.k.length >= 4 && o.k.length <= 9).slice(0, 3);
    if (b.length) out.push(S('c2', 'c', 'build', 'Matnga qaramasdan, so‘zlardan gap tuzing.', '连词成句。', b.map(o => { let t = mix(o.k, r); if (t.join() === o.k.join()) t = t.slice().reverse(); return { toks: t, uz: o.l[3], ans: o.l[1] }; })));
    const used = new Set(b.map(o => o.l)), c = mix(s.lines.filter(l => !used.has(l)), r).slice(0, 2);
    if (c.length) out.push(S('c3', 'c', 'trans', 'Xitoychaga tarjima qiling.', '翻译成汉语。', c.map(l => ({ q: l[3], ans: l[1] }))));
    return out;
  }
  /* o: {L, n, seed, k:'abc'} yoki {r:'s1-1', seed} */
  function build(o) { const k = o.k || 'abc'; return (o.r ? story(o.r, o.seed || 1) : lesson(+o.L, +o.n, o.seed || 1)).filter(s => k.includes(s.skill)); }
  const points = secs => secs.reduce((a, s) => a + s.items.filter(i => i.ans !== undefined).length, 0);
  const api = { build, points, levels, lessons, words, dialogs, stories, seg, plain, AB };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else W.VARAQ = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
