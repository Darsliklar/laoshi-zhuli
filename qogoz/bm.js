/* 📋 HSK 批量报名表 (.xls): o'qish, tekshirish va rasmiy shablonni to'ldirish. Sof funksiyalar, tools/tests/royxat.cjs.
   Yozishda shablon yozuvlari (BIFF8) o'z holicha qoladi: varaq nomlari, sarlavha, tanlov ro'yxatlari. Faqat o'quvchi qatorlari qo'yiladi. */
(function (root) {
'use strict';
const LV = ['HSK一级', 'HSK二级', 'HSK三级', 'HSK四级', 'HSK五级', 'HSK六级', 'HSK（七—九级）'];
/* kalit, sarlavha, majburiymi. 16-ustun darajaga qarab boshqacha */
const COL = [['name', '证件姓名', 1], ['cn', '中文姓名'], ['idt', '证件类型', 1], ['ido', '其它证件名称'], ['idn', '证件编号', 1], ['sex', '性别', 1], ['dob', '出生日期', 1], ['nat', '国籍代码', 1], ['paid', '缴费状态'], ['lang', '母语代码', 1], ['mail', '邮箱'], ['tel', '联系电话'], ['yrs', '学习汉语年限', 1], ['note', '备注'], ['type', '考生类型', 1], ['eth', '考生民族'], ['x', ''], ['half', '半年内是否参加过HSK考试'], ['halfLv', '半年内最近一次报名HSK科目'], ['halfSc', '半年内最近一次HSK分数']];
const xName = l => l < 2 ? '推广码' : l < 6 ? '关联HS口语（HSK3.0）' : '翻译部分语种';
const OPT = { idt: ['护照', '身份证', '居留证', '其它请填在右边'], sex: ['男', '女'], paid: ['已缴费', '未缴费'], yrs: ['6个月以下', '6-12个月', '1年', '2年', '3年', '4年', '5年', '5-10年', '10年以上'], type: ['普通', '政府奖学金生', '少数民族生'], half: ['是', '否'], halfLv: LV,
  eth: '汉族 阿昌族 白族 保安族 布朗族 布依族 藏族 朝鲜族 达斡尔族 傣族 德昂族 东乡族 侗族 独龙族 俄罗斯族 鄂伦春族 鄂温克族 高山族 哈尼族 哈萨克族 赫哲族 回族 基诺族 京族 景颇族 柯尔克孜族 拉祜族 黎族 傈僳族 珞巴族 满族 毛南族 门巴族 蒙古族 苗族 仫佬族 纳西族 怒族 普米族 羌族 撒拉族 畲族 水族 塔吉克族 塔塔尔族 土家族 土族 佤族 维吾尔族 乌孜别克族 锡伯族 瑶族 彝族 仡佬族 裕固族 壮族'.split(' ') };
const xOpt = l => l < 2 ? null : l < 6 ? [`HSK（${'三四五六'[l - 2]}级）口语`] : ['英语', '越南语', '泰语', '日语', '韩语', '蒙古语', '西班牙语', '俄语'];

/* ---------- o'qish ---------- */
const clean = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u200b-\u200f\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim(), p2 = n => String(n).padStart(2, '0');
/* Har xil yozilgan sana → 2007-07-19; tushunarsiz bo'lsa o'z holicha qoladi va tekshiruv ko'rsatadi */
function date(v) {
  if (typeof v === 'number' && v > 10000 && v < 60000) { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5); return d.toISOString().slice(0, 10); }
  const s = clean(v); let m = s.match(/^(\d{4})[-./年 ]+(\d{1,2})[-./月 ]+(\d{1,2})日?$/) || s.match(/^(\d{4})(\d{2})(\d{2})$/); if (m) return `${m[1]}-${p2(m[2])}-${p2(m[3])}`; m = s.match(/^(\d{1,2})[-./ ](\d{1,2})[-./ ](\d{4})$/); return m ? `${m[3]}-${p2(m[2])}-${p2(m[1])}` : s;
}
const okDate = s => { const d = new Date(s + 'T00:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s && +s.slice(0, 4) > 1920 && d < new Date(); };
const lvOf = n => { const s = clean(n).replace(/\s/g, ''), m = s.match(/HSK[（(]?([一二三四五六七1-7])/i); return m ? '一二三四五六七'.includes(m[1]) ? '一二三四五六七'.indexOf(m[1]) : +m[1] - 1 : -1; };
/* XLSX kitobi → {rows:[[…]×7], n, skip:[varaq nomi]} */
function parse(wb, XLSX) {
  const rows = LV.map(() => []); let n = 0, seen = 0; const key = h => clean(h).replace(/[*＊\s]/g, '');
  wb.SheetNames.forEach(sn => { const l = lvOf(sn); if (l < 0) return; const A = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' }), hi = A.slice(0, 5).findIndex(r => r.some(c => key(c) === '证件姓名')); if (hi < 0) return; seen++;
    const at = {}; A[hi].forEach((h, i) => { const k = key(h), c = COL.find(c => c[1] === k) || (/^(推广码|关联HS|翻译部分)/.test(k) ? COL[16] : null); if (c) at[c[0]] = i; });
    A.slice(hi + 1).forEach(r => { const o = {}; COL.forEach(([k]) => { const v = at[k] == null ? '' : r[at[k]], s = k === 'dob' ? date(v) : clean(v); if (s) o[k] = s; }); if (o.name || o.idn || o.cn) { rows[l].push(o); n++; } }); });
  return { rows, n, ok: seen > 0 };
}
/* Qator kamchiliklari: [kalit, sabab] — 'need' (bo'sh), 'bad' (noto'g'ri), 'latin' (lotin emas) */
function check(o, l) {
  const e = []; COL.forEach(([k, , r]) => { if (r && !o[k]) e.push([k, 'need']); }); if (l > 5 && !o.x) e.push(['x', 'need']);
  if (o.name && !/^[A-Za-z .'’‘ʻ-]+$/.test(o.name) && !/^[\u3400-\u9fff·]+$/.test(o.name)) e.push(['name', 'latin']); if (o.dob && !okDate(o.dob)) e.push(['dob', 'bad']); if (o.idt === OPT.idt[3] && !o.ido) e.push(['ido', 'need']);
  ['nat', 'lang'].forEach(k => { if (o[k] && !/^\d{3}$/.test(o[k])) e.push([k, 'bad']); }); if (o.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.mail)) e.push(['mail', 'bad']); Object.keys(OPT).forEach(k => { if (o[k] && !OPT[k].includes(o[k])) e.push([k, 'bad']); }); if (o.half === '是' && !o.halfLv) e.push(['halfLv', 'need']); return e;
}
const same = (a, b) => a.idn && b.idn && a.idn.replace(/\s/g, '').toUpperCase() === b.idn.replace(/\s/g, '').toUpperCase();

/* ---------- shablonni to'ldirish (BIFF8) ---------- */
const cat = L => { const o = new Uint8Array(L.reduce((a, x) => a + x.length, 0)); let i = 0; L.forEach(x => { o.set(x, i); i += x.length; }); return o; };
const rec = (t, n) => { const b = new Uint8Array(4 + n), v = new DataView(b.buffer); v.setUint16(0, t, true); v.setUint16(2, n, true); return [b, v]; };
const DROP = new Set([0x20b, 0xd7]), CELL = new Set([0xfd, 0x201, 0x203, 0x204, 0x205, 0x27e, 0xbe, 0xbd, 0x06, 0xd6]);
/* data[i] — i-varaq (0–6) qatorlari, har biri 20 ta matn. Har bir katak matn (LABEL) bo'lib yoziladi: raqam va sana Excelda o'zgarib ketmaydi */
function stream(w, data) {
  const V = new DataView(w.buffer, w.byteOffset, w.byteLength), S = []; let o = 0, cur = null;
  while (o + 4 <= w.length) { const t = V.getUint16(o, true), n = V.getUint16(o + 2, true); if (t === 0x809) S.push(cur = []); if (!cur) throw Error('biff'); cur.push([t, o, n]); o += 4 + n; }
  const glob = S[0], parts = [], pos = []; let at = glob.reduce((a, r) => a + 4 + r[2], 0); const head = w.slice(0, at);
  S.slice(1).forEach((R, i) => {
    const D = data[i], L = []; pos.push(at); if (!D || i > 6) R.forEach(([t, p, n]) => { if (!DROP.has(t)) L.push(w.subarray(p, p + 4 + n)); }); else {
      const xf = Array(20).fill(15), last = D.length; let put = 0; R.forEach(([t, p, n]) => { if (t === 0x7d) { const a = V.getUint16(p + 4, true), b = V.getUint16(p + 6, true), x = V.getUint16(p + 10, true); for (let c = a; c <= b && c < 20; c++) xf[c] = x; } });
      const body = () => { D.forEach((r, j) => { const [b, v] = rec(0x208, 16); v.setUint16(4, j + 1, true); v.setUint16(8, 20, true); v.setUint16(10, 285, true); v.setUint32(16, 0x0f0100, true); L.push(b); }); D.forEach((r, j) => r.forEach((s, c) => { s = String(s || '').slice(0, 250); if (!s) return; const [b, v] = rec(0x204, 9 + s.length * 2); v.setUint16(4, j + 1, true); v.setUint16(6, c, true); v.setUint16(8, xf[c], true); v.setUint16(10, s.length, true); b[12] = 1; for (let k = 0; k < s.length; k++) v.setUint16(13 + k * 2, s.charCodeAt(k), true); L.push(b); })); };
      R.forEach(([t, p, n]) => { if (DROP.has(t) || t === 0x1b8) return; const row = V.getUint16(p + 4, true);
        if (t === 0x200) { const b = w.slice(p, p + 4 + n), v = new DataView(b.buffer); v.setUint32(8, last + 1, true); L.push(b); return; }
        if ((t === 0x208 || CELL.has(t)) && row > 0) return; if (t === 0x23e && !put) { put = 1; body(); } L.push(w.subarray(p, p + 4 + n)); }); if (!put) throw Error('biff'); }
    const x = cat(L); parts.push(x); at += x.length; });
  const hv = new DataView(head.buffer); let k = 0; glob.forEach(([t, p]) => { if (t === 0x85) hv.setUint32(p + 4, pos[k++], true); }); if (k !== parts.length) throw Error('biff'); return cat([head, ...parts]);
}
const flat = o => COL.map(([k]) => o[k] || '');
/* tpl — shablon baytlari, rows — 7 ta ro'yxat → yangi .xls baytlari */
function fill(tpl, rows, XLSX) { const C = XLSX.CFB, c = C.read(tpl, { type: 'array' }), f = C.find(c, 'Workbook') || C.find(c, '/Workbook'), n = C.utils.cfb_new(); C.utils.cfb_add(n, '/Workbook', stream(Uint8Array.from(f.content), rows.map(L => L.map(flat)))); C.utils.cfb_del(n, '/\u0001Sh33tJ5'); return new Uint8Array(C.write(n, { type: 'array' })); }
const M = { LV, COL, OPT, xName, xOpt, parse, check, same, date, okDate, fill, stream, lvOf }; if (typeof module !== 'undefined') module.exports = M; else root.BM = M;
})(typeof window !== 'undefined' ? window : globalThis);
