/* 📸 Varaq nusxasi: kamera o'qigan varaq tekislanadi, ustiga qaysi katak o'qilgani va to'g'ri-xatosi chiziladi.
   Nusxalar faqat SHU qurilmada (IndexedDB) vaqtincha turadi: zip bo'lib laoshining o'z Telegramiga ketgach o'chadi, ketmasa — 30 kunda. Bazaga yozilmaydi. */
(function () {
'use strict';
const CI = window.CI, Q = window.QSheet, P = Q.P, esc = CI.esc, C = window.QZ, X = window.QX, { S, Z, fail } = C, k = 5;   // k — px/mm
const FN = 'https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/tg-inbox', PART = 18e6;
const key = (tid, sid) => 'S/' + tid + '/' + sid, rng = tid => IDBKeyRange.bound(key(tid, ''), key(tid, '\uffff'));
let has = {}, hasT = '';   // {sid: 1 — oldi, 2 — ikkala bet}

/* Suratdagi varaq → tekis A4 rasm */
function grab(z) {
  const W = P.w * k, H = P.h * k, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), o = q.createImageData(W, H), d = z.img.data, iw = z.img.width, ih = z.img.height, M = z.F.M;
  for (let j = 0, t = 0; j < H; j++) for (let i = 0; i < W; i++, t += 4) { const p = M((i + .5) / k, (j + .5) / k), a = p[0] | 0, b = p[1] | 0; o.data[t + 3] = 255; if (a < 0 || b < 0 || a >= iw || b >= ih) { o.data[t] = o.data[t + 1] = o.data[t + 2] = 236; continue; } const s = (b * iw + a) * 4; o.data[t] = d[s]; o.data[t + 1] = d[s + 1]; o.data[t + 2] = d[s + 2]; }
  q.putImageData(o, 0, 0); return c;
}
const GR = '#0a8f4f', RD = '#d3261b', BL = '#1a66d6', OR = '#d98200';
function strip(q, who, code, r) { q.fillStyle = '#fff'; q.fillRect(0, 0, P.w * k, 8 * k); q.fillStyle = '#111'; q.textBaseline = 'middle'; q.font = `700 ${3.6 * k}px Inter,Arial,sans-serif`; q.fillText((Q.no5(who.no || 0) + ' · ' + who.name).slice(0, 48), 4 * k, 4.2 * k); q.textAlign = 'right'; q.font = `600 ${3.1 * k}px Inter,Arial,sans-serif`; q.fillText(r + code, (P.w - 4) * k, 4.2 * k); q.textAlign = 'left'; }
/* Kataklar holati (sof hisob): [{x, y, s:'ok'|'bad'|'key'|'none', n}] — sinovda ham ishlatiladi */
function marks(L, ans, key, fix) {
  const o = [], fx = new Set(fix || []); L.cells.forEach(c => {
    const K = key[c.q || c.id] || {}, v = ans[c.id], idx = c.q ? [Q.LET.indexOf(((K.accepted || [])[0] || '')[c.g])] : c.k === 'tf' ? [K.c === true ? 0 : 1] : [].concat(K.c), sel = v == null ? [] : c.k === 'tf' ? [v ? 0 : 1] : [].concat(v);
    c.b.forEach(([x, y], j) => { const a = sel.includes(j), b = idx.includes(j); if (a || b) o.push({ x, y, s: a ? b ? 'ok' : 'bad' : 'key' }); }); if (!sel.length) o.push({ x: c.b[0][0] - P.bw / 2 - 1.1, y: c.y, s: 'none' }); if (fx.has(c.id)) o.push({ x: c.b[c.b.length - 1][0] + P.bw / 2 + 1.5, y: c.y, s: 'fix' });
  }); return o;
}
function paint(c, L, ans, key, fix) {
  const q = c.getContext('2d'), w = P.bw + .9, h = P.bh + .7; marks(L, ans, key, fix).forEach(m => { q.beginPath(); q.setLineDash([]); if (m.s === 'none' || m.s === 'fix') { q.fillStyle = m.s === 'none' ? OR : BL; q.arc(m.x * k, m.y * k, .75 * k, 0, 7); return q.fill(); } q.lineWidth = (m.s === 'key' ? .35 : .55) * k; q.strokeStyle = m.s === 'bad' ? RD : GR; if (m.s === 'key') q.setLineDash([.8 * k, .6 * k]); q.rect((m.x - w / 2) * k, (m.y - h / 2) * k, w * k, h * k); q.stroke(); });
}
const jpg = c => new Promise((y, n) => c.toBlob(b => b ? y(b) : n(new Error('jpeg')), 'image/jpeg', .72));
async function put(tid, sid, m) { const o = await X.tx('readonly', s => s.get(key(tid, sid))).catch(() => null) || {}; await X.tx('readwrite', s => { s.put({ ...o, ...m, at: Date.now() }, key(tid, sid)); }); if (hasT === tid) has[sid] = m.b || o.b ? 2 : 1; }
/* Oldi bet (javoblar belgilangan) */
async function save(H, res, K) {
  const c = H.full; H.full = null; if (!c) return; const { tid, I } = H.z, au = new Set(I.sp.filter(s => s.k !== 'man').map(s => s.id)), ok = Object.entries(res.verdicts).filter(([id, v]) => au.has(id) && v === 'correct').length;
  try { paint(c, I.L, H.ans, K.answers || {}, H.fix); strip(c.getContext('2d'), H.who, I.x.paper.exam.code, `✓ ${ok} / ${au.size}   ·   `); await put(tid, H.who.sid, { f: await jpg(c) }); } catch (e) { console.warn('nusxa', e); }
}
async function saveBack(H) { const c = H.full; H.full = null; if (!c) return; try { strip(c.getContext('2d'), H.who, H.z.I.x.paper.exam.code, ''); await put(H.z.tid, H.who.sid, { b: await jpg(c) }); } catch (e) { console.warn('nusxa', e); } }
async function load(tid) { hasT = tid; has = {}; try { const K = await X.tx('readonly', s => s.getAll(rng(tid))), N = await X.tx('readonly', s => s.getAllKeys(rng(tid))); if (hasT === tid) N.forEach((n, i) => { has[n.split('/')[2]] = K[i].b ? 2 : 1; }); } catch (e) {} }
const count = tid => hasT === tid ? Object.keys(has).length : 0, of = (tid, sid) => hasT === tid ? has[sid] || 0 : 0;
async function view(tid, sid) {
  const v = await X.tx('readonly', s => s.get(key(tid, sid))).catch(() => null), c = X.ex(tid).list[sid]; if (!v) return; const U = [v.f, v.b].filter(Boolean).map(b => URL.createObjectURL(b));
  const d = (cl, t) => `<span><i class="${cl}"></i>${t}</span>`; CI.modal({ title: '📸 ' + Q.no5(c.no) + ' · ' + esc(c.name), wide: true, onClose: () => U.forEach(u => URL.revokeObjectURL(u)), html: `<div class="qz notr"><div class="nx-l">${d('ok', Z('to‘g‘ri', 'верно', 'right', '正确'))}${d('bad', Z('xato', 'ошибка', 'wrong', '错误'))}${d('key', Z('to‘g‘ri javob', 'верный ответ', 'correct answer', '正确答案'))}${d('none', Z('bo‘sh', 'пусто', 'blank', '未答'))}${d('fix', Z('o‘zingiz tasdiqlagan', 'подтверждено вами', 'confirmed by you', '您已确认'))}</div>${U.map(u => `<a href="${u}" target="_blank" rel="noopener"><img class="nx" src="${u}" alt=""></a>`).join('')}</div>` });
}

/* ---------- ZIP (siqilmasdan: JPEG o'zi siqilgan) ---------- */
const CT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CT[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ 0xffffffff) >>> 0; };
function zip(F) {   // [{name, data:Uint8Array}]
  const out = [], cd = [], T = new TextEncoder(), D = new Date(), tm = D.getHours() << 11 | D.getMinutes() << 5 | D.getSeconds() >> 1, dt = Math.max(0, D.getFullYear() - 1980) << 9 | D.getMonth() + 1 << 5 | D.getDate(); let off = 0, cl = 0;
  F.forEach(f => { const n = T.encode(f.name), c = crc(f.data), s = f.data.length, a = new DataView(new ArrayBuffer(30)), b = new DataView(new ArrayBuffer(46));
    a.setUint32(0, 0x04034b50, true); b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true); [[a, 4], [b, 6]].forEach(([v, p]) => { v.setUint16(p, 20, true); v.setUint16(p + 2, 0x800, true); v.setUint16(p + 6, tm, true); v.setUint16(p + 8, dt, true); v.setUint32(p + 10, c, true); v.setUint32(p + 14, s, true); v.setUint32(p + 18, s, true); v.setUint16(p + 22, n.length, true); }); b.setUint32(42, off, true);
    out.push(new Uint8Array(a.buffer), n, f.data); cd.push(new Uint8Array(b.buffer), n); off += 30 + n.length + s; cl += 46 + n.length; });
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, F.length, true); e.setUint16(10, F.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true); return new Blob([...out, ...cd, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
const cell = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
function csv(tid) { const x = S.tests[tid], R = X.rows(tid), SX = [...new Set(Object.values(x.questions).map(q => q.sec))]; return '\ufeff' + [['考生序号', Z('Ism', 'Имя', 'Name', '姓名'), Z('Guruh', 'Группа', 'Group', '班级'), ...SX.map(s => C.SEC()[s][1]), Z('Ball', 'Балл', 'Score', '总分')], ...R.map(({ c, b }) => { const m = b && Object.fromEntries(X.secs(x, b.r)); return [Q.no5(c.no), c.name, c.gid ? C.gname(c.gid) : '', ...SX.map(s => b ? m[s] : ''), b ? b.r.score : '']; })].map(r => r.map(cell).join(';')).join('\r\n'); }
async function pack(tid) {   // → [{name, blob, n, keys}] har biri 18 MB gacha
  const e = X.ex(tid), nof = kk => (e.list[kk.split('/')[2]] || {}).no || 0, N = (await X.tx('readonly', s => s.getAllKeys(rng(tid)))).sort((a, b) => nof(a) - nof(b)), parts = []; let cur = null; const add = () => parts.push(cur = { F: [], n: 0, size: 0, keys: [] });
  for (const kk of N) { const v = await X.tx('readonly', s => s.get(kk)), c = e.list[kk.split('/')[2]]; if (!v || !c) continue; const nm = Q.no5(c.no) + '_' + (CI.safeName(c.name).replace(/^[.-]+/, '') || 'x'), L = []; for (const [b, t] of [[v.f, 'oldi'], [v.b, 'orqa']]) if (b) L.push({ name: `${nm}_${t}.jpg`, data: new Uint8Array(await b.arrayBuffer()) }); const sz = L.reduce((a, f) => a + f.data.length, 0); if (!cur || cur.size + sz > PART) add(); cur.F.push(...L); cur.size += sz; cur.n++; cur.keys.push([kk, v.at]); }
  if (parts.length) parts[0].F.unshift({ name: 'natijalar.csv', data: new TextEncoder().encode(csv(tid)) }); return parts.map((p, i) => ({ name: `${e.code}_varaqlar${parts.length > 1 ? '_' + (i + 1) : ''}.zip`, blob: zip(p.F), n: p.n, keys: p.keys }));
}
async function drop(tid, keys) { for (const [kk, at] of keys) { const v = await X.tx('readonly', s => s.get(kk)); if (v && v.at === at) await X.tx('readwrite', s => { s.delete(kk); }); } await load(tid); }   // yuborish paytida qayta tekshirilgani qoladi
async function send(tid, b) {
  const n = count(tid), x = S.tests[tid], e = X.ex(tid); if (!n) return false;
  if (!await CI.confirm(Z(`${n} ta varaq nusxasi va natijalar jadvali bitta zip bo‘lib sizning Telegramingizga boradi. Keyin nusxalar shu qurilmadan o‘chadi.`, `${n} копий бланков и таблица результатов уйдут одним zip в ваш Telegram. После этого копии удалятся с этого устройства.`, `${n} sheet copies and the results table will be sent to your own Telegram as a zip. The copies are then deleted from this device.`, `${n} 份答题卡副本和成绩表将打包成 zip 发送到您本人的 Telegram，之后从本设备删除。`), { ok: '📤 ' + Z('Yuborish', 'Отправить', 'Send', '发送') })) return false;
  const was = b && b.innerHTML; if (b) { b.disabled = true; b.textContent = '⏳'; } let ok = false;
  try {
    const parts = await pack(tid), pin = await CI.sbSession(); let i = 0;
    for (const p of parts) { if (b) b.textContent = `⏳ ${++i} / ${parts.length}`; const f = new FormData(); f.set('pin', pin); f.set('caption', `📸 ${e.code} · ${x.title} · ${p.n} ${Z('ta varaq', 'бланков', 'sheets', '份答题卡')}${parts.length > 1 ? ` (${i || 1}/${parts.length})` : ''}`.slice(0, 300)); f.set('file', p.blob, p.name); const r = await fetch(FN, { method: 'POST', body: f, signal: AbortSignal.timeout(120000) }), j = await r.json().catch(() => ({})); if (!j.ok) throw Error(j.reason || 'server'); await drop(tid, p.keys); }
    CI.log('test.copies', { targetName: x.title, testId: tid, note: String(n) }); CI.toast('📤 ' + Z('Telegramingizga yuborildi', 'Отправлено в ваш Telegram', 'Sent to your Telegram', '已发送到您的 Telegram'), 'ok', 5000); ok = true;
  } catch (er) { CI.toast(er.message === 'unlinked' ? Z('Hisobingiz Telegram botga ulanmagan. Zipni yuklab oling yoki botga ulaning.', 'Ваш аккаунт не подключён к боту. Скачайте zip или подключите бота.', 'Your account is not linked to the bot. Download the zip or link the bot.', '您的账号未绑定机器人，请下载 zip 或先绑定。') : Z('Yuborilmadi, nusxalar joyida. Qayta urinib ko‘ring yoki zipni yuklab oling.', 'Не отправлено, копии на месте. Повторите или скачайте zip.', 'Not sent; the copies are still here. Try again or download the zip.', '发送失败，副本仍在。请重试或下载 zip。'), 'err', 7000); }
  if (b && b.isConnected) { b.disabled = false; b.innerHTML = was; } C.refresh(); return ok;
}
async function dl(tid, b) { b.disabled = true; try { for (const p of await pack(tid)) { const a = document.createElement('a'); a.href = URL.createObjectURL(p.blob); a.download = p.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); await new Promise(r => setTimeout(r, 400)); } } catch (e) { fail(e); } b.disabled = false; }
const bar = tid => count(tid) ? `<button class="btn-ghost" data-x="nx-send">📤 ${Z('Nusxalarni Telegramimga', 'Копии в мой Telegram', 'Copies to my Telegram', '副本发到我的 Telegram')} (${count(tid)})</button><button class="btn-ghost" data-x="nx-dl" title="${Z('Zipni yuklab olish', 'Скачать zip', 'Download zip', '下载 zip')}" aria-label="${Z('Zipni yuklab olish', 'Скачать zip', 'Download zip', '下载 zip')}">⬇️ zip</button>` : '';
async function click(d, b) { const t = S.tid; if (d.x === 'nx-send') { await send(t, b); return true; } if (d.x === 'nx-dl') { await dl(t, b); return true; } if (d.x === 'nx') { await view(t, d.s); return true; } return false; }
window.QN = { grab, marks, save, saveBack, load, count, of, bar, send, click, zip, crc, csv };
})();
