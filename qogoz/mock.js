/* 📚 Tayyor HSK mock testlar: PDFdan o'qib olish (tuzilish, kalit, vaqtlar), varaq yoki imtihon ochish, savollar kitobi.
   PDF va kalit ochiq saytda turmaydi: jadval mock_tests (RLS), yopiq ombor mock-tests (tools/mock-tests.sql, tools/mock-files.ts). Boshida faqat adminga ochiq. */
(function (root) {
'use strict';
const S0 = root.QSheet || require('./sheet.js'), NEW = S0.NEW, pad = n => 'q' + String(n).padStart(3, '0');
const nOpt = t => t === 'tf' || t === 'dc' ? 2 : +t.replace('m', '') || 0;

/* ---------- PDF matnidan o'qish (sof funksiyalar, tools/tests/mock-tests.cjs) ---------- */
const FOOT = /HSK（.级）模拟练习卷.*非官方试卷/, HEAD = /^(听力|阅读|书写|写作)\s*·/;
/* PDF shriftlari ⼀ ⽣ ⻋ kabi radikal kodlarini beradi — oddiy ieroglifga (（），： o'zgarmaydi) */
const SUP = { '⻁': '虎', '⻄': '西', '⻅': '见', '⻆': '角', '⻉': '贝', '⻋': '车', '⻓': '长', '⻔': '门', '⻘': '青', '⻙': '韦', '⻚': '页', '⻛': '风', '⻜': '飞', '⻝': '食', '⻢': '马', '⻣': '骨', '⻤': '鬼', '⻥': '鱼', '⻦': '鸟', '⻨': '麦', '⻩': '黄', '⻬': '齐', '⻮': '齿', '⻰': '龙', '⺟': '母', '⻳': '龟' };
const norm = s => s.replace(/[\u2e80-\u2eff]/g, c => SUP[c] || c).replace(/[\u2f00-\u2fdf]/g, c => c.normalize('NFKC'));
/* bet matnlari → {role:'q'|'t', lv, no, ver} */
function kind(pages) {
  const a = pages.join('\n'), m = a.match(/HSK\s*（([一二三四五六])级）/), n = a.match(/模拟练习卷\s*(\d{1,3})/), v = a.match(/V(\d+(?:\.\d+)*)/); if (!m || !n) return null;
  const t = /参考答案\s*·\s*HSK/.test(a), sh = pages.findIndex(p => /^\s*答题卡\s*·\s*HSK/.test(p)); if (!t && sh < 1) return null;
  return { role: t ? 't' : 'q', lv: '一二三四五六'.indexOf(m[1]) + 1, no: +n[1], ver: v ? 'V' + v[1] : '', sheet: t ? -1 : sh };
}
/* Eski 答题卡 dagi kataklar: savol → variantlar soni */
function boxes(pages, sh) { const o = {}; for (const m of pages.slice(sh).join('\n').matchAll(/(\d+)\.((?:\s+[A-J])+)(?=\s|$)/g)) o[+m[1]] = m[2].trim().split(/\s+/).length; return o; }
function times(pages) { const a = pages[0] || '', g = r => { const m = a.match(r); return m ? +m[1] : 0; }, o = { l: g(/听力：.*?约?\s*(\d+)\s*分钟/), f: g(/有\s*(\d+)\s*分钟填写答题卡/), r: g(/阅读：.*?(\d+)\s*分钟/), w: g(/(?:书写|写作)：.*?(\d+)\s*分钟/) }; Object.keys(o).forEach(k => { if (!o[k]) delete o[k]; }); return o; }
/* {rows, tm, wn, key, err:[…]}: tuzilish yangi HSK andozasidan olinadi va PDFdagi kataklar bilan solishtiriladi */
function read(lv, qp, sh, tp) {
  const N = NEW[lv], err = []; if (!N) return { err: ['lv'] }; const list = []; N.rows.forEach(([s, c, t]) => { for (let i = 0; i < c; i++) list.push({ n: list.length + 1, s, t }); });
  const bx = boxes(qp, sh), tot = (qp[0].match(/考试共\s*(\d+)\s*题/) || [])[1]; if (tot && +tot !== list.length) err.push(['total', +tot, list.length]);
  list.forEach(q => { const o = nOpt(q.t); if ((bx[q.n] || 0) !== o) err.push(['box', q.n, bx[q.n] || 0, o]); }); Object.keys(bx).forEach(n => { if (+n > list.length) err.push(['box', +n, bx[n], 0]); });
  const all = tp.join('\n'), K = all.slice(all.search(/参考答案\s*·\s*HSK/)).split('\n').filter(l => !FOOT.test(l)), one = {}, ref = {}, key = {}, isL = n => list[n - 1] && /^(line|gz)/.test(list[n - 1].t); let cur = 0;
  K.forEach(l => {
    if (HEAD.test(l.trim())) { cur = 0; return; } const m = l.match(/^\s*(\d+)\.\s*(.*)$/);
    if (m && isL(+m[1])) { cur = +m[1]; ref[cur] = m[2].trim(); return; }
    if (cur && l.trim()) { ref[cur] += l.trim(); return; }
    for (const k of l.matchAll(/(\d+)\.\s*([A-J]|[\u3400-\u9fff])(?=\s|$)/g)) one[+k[1]] = k[2];
  });
  list.forEach(q => { const o = nOpt(q.t), v = one[q.n]; if (o) { const j = v ? S0.LET.indexOf(v) : -1; if (j < 0 || j >= o) err.push(['key', q.n, v || '—']); else key[pad(q.n)] = j; } else if (q.t === 'hz') { if (!v || S0.LET.includes(v)) err.push(['key', q.n, v || '—']); else key[pad(q.n)] = v; } else if (ref[q.n]) key[pad(q.n)] = ref[q.n].slice(0, 1200); });
  const tm = times(qp); return { rows: N.rows, wn: N.wn || null, tm: tm.l && tm.r ? tm : N.tm, key, err, n: list.length };
}
if (typeof module !== 'undefined') { module.exports = { norm, kind, boxes, times, read }; return; }

/* ---------- sahifa ---------- */
const CI = root.CI, esc = CI.esc, C = root.QZ, { S, Z, $, app, top, fail } = C, SEC = C.SEC;
let M = null, busy = false;   // {admin, items}
const FN = 'https://tpxxsijbrgmtjjynzkqs.supabase.co/functions/v1/mock-files', CN = '一二三四五六';
const item = id => M && M.items.find(m => m.id === id), idOf = k => 'H' + k.lv + '-' + String(k.no).padStart(2, '0');
async function load(force) { if (M && !force) return M; try { M = await CI.sbRpc('t_mock_list', {}); } catch (e) { if (force) throw e; M = null; } return M; }
const homeBtn = () => { if (!M) { load().then(() => { if (M && (M.add || M.items.length) && S.view === 'home') C.home(); }); return ''; } return M.add || M.items.length ? `<button class="btn-brand" data-a="mk-open" id="qz-mock">📚 ${Z('Tayyor mock testlar', 'Готовые тесты', 'Ready mock tests', '现成模拟试卷')}</button>` : ''; };
const ERR = { session: () => Z('Sessiya tugagan. Qaytadan kiring.', 'Сессия истекла. Войдите снова.', 'Your session has expired. Sign in again.', '登录已过期，请重新登录。'), no_access: () => Z('Bu testga ruxsat yo‘q.', 'Нет доступа к этому тесту.', 'You do not have access to this test.', '您没有此试卷的权限。'), missing: () => Z('Bu testning PDF fayli yuklanmagan.', 'PDF этого теста не загружен.', 'The PDF for this test has not been uploaded.', '此试卷的 PDF 尚未上传。'), too_big: () => Z('Fayl 15 MB dan katta.', 'Файл больше 15 МБ.', 'The file is over 15 MB.', '文件超过 15 MB。') };
async function api(op, id, f, body, again) {
  const pin = await CI.sbSession(again), r = await fetch(`${FN}?op=${op}&id=${id}${f ? '&f=' + f : ''}`, { method: 'POST', headers: { 'x-lz-pin': pin, ...(body ? { 'Content-Type': 'application/pdf' } : {}) }, body: body || undefined }), j = await r.json().catch(() => ({}));
  if (j.reason === 'session' && !again) return api(op, id, f, body, true); if (!j.ok) throw Error(ERR[j.reason] ? ERR[j.reason]() : Z('Server javob bermadi. Qayta urinib ko‘ring.', 'Сервер не ответил. Попробуйте снова.', 'The server did not respond. Try again.', '服务器无响应，请重试。')); return j;
}
const bytes = async (id, f) => { const r = await fetch((await api('get', id, f)).url, { referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error(ERR.missing()); return new Uint8Array(await r.arrayBuffer()); };
const libs = {}, lib = (src, g) => root[g] ? Promise.resolve(root[g]) : libs[src] = libs[src] || new Promise((y, n) => { const s = document.createElement('script'); s.src = src; s.onload = () => y(root[g]); s.onerror = () => { delete libs[src]; n(Error(Z('Internetni tekshiring.', 'Проверьте интернет.', 'Check your internet connection.', '请检查网络。'))); }; document.head.append(s); });
const PDFL = () => lib('lib/pdf-lib.min.js', 'PDFLib');
const save = (u, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: 'application/pdf' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };

/* Test yoki imtihon sahifasidagi tugmalar (faqat testga ruxsati borga) */
const bar = x => { const id = x.paper && x.paper.mk; if (!id) return ''; if (!M) { load().then(() => { if (item(id)) S.view === 'print' ? C.printView(S.tid) : root.QX.redraw(); }); return ''; } if (!item(id)) return ''; const b = (a, t, f) => `<button class="btn-ghost" data-a="${a}" data-id="${id}" data-f="${f}">${t}</button>`;
  return `<span class="mk-b">${b('mk-pdf', '📄 ' + Z('Savollar', 'Вопросы', 'Questions', '试题'), 'q')}${b('mk-all', '📑 ' + Z('Savollar + javob varag‘i', 'Вопросы + бланк', 'Questions + answer sheet', '试题 + 答题卡'), '')}${b('mk-pdf', '🎧 ' + Z('Audio matni va javoblar', 'Текст аудио и ответы', 'Script and answers', '听力原文及答案'), 't')}</span>`; };

async function open() { C.stopCam(); S.view = 'mock'; app.innerHTML = '<p class="muted center mt2">⏳</p>'; try { await load(true); } catch (e) { fail(e); return C.home(); } if (S.view === 'mock') draw(); }
function draw() {
  const L = M.items, cnt = m => m.rows.reduce((a, r) => a + +r[1], 0), sec = m => Object.entries(m.rows.reduce((o, [s, c]) => (o[s] = (o[s] || 0) + +c, o), {})).map(([s, c]) => `${s === 'w' && m.lv > 3 ? Z('Yozish', 'Письмо', 'Writing', '写作') : SEC()[s][1]} ${c}`).join(' · ');
  app.innerHTML = `<div class="qz notr">${top(Z('Tayyor mock testlar', 'Готовые тесты', 'Ready mock tests', '现成模拟试卷'), true)}
  <div class="card"><p class="lead" style="margin:0">${Z('«Imtihon ochish»da savollar tuzilishi va javoblar kaliti tayyor turadi, javob varag‘ini kamera tekshiradi.', 'При открытии экзамена структура и ключ уже заполнены, бланк проверяет камера.', 'When you open an exam, the structure and answer key are already filled in and the camera checks the sheet.', '开考时题型和答案已自动填好，答题卡由摄像头批改。')}</p>
  ${M.add ? `<div class="qz-row"><button class="btn-brand" data-a="mk-new" id="mk-new">＋ ${Z('Test yuklash', 'Загрузить тест', 'Upload a test', '上传试卷')}</button>${M.admin ? `<button class="btn-ghost" data-a="mk-up">📦 ${Z('ZIP bilan birdan', 'Сразу из ZIP', 'Several from a ZIP', 'ZIP 批量导入')}</button><input type="file" id="mk-f" multiple accept=".zip,.pdf,application/pdf,application/zip" hidden>` : ''}${window.QO && L.some(m => m.mine) ? `<button class="btn-ghost" data-a="mk-aud" id="mk-aud">🎧 ${Z('Audiolar (MP3)', 'Аудио (MP3)', 'Audio (MP3)', '听力音频（MP3）')}</button><input type="file" id="mk-af" multiple accept="audio/mpeg,audio/mp4,.mp3,.m4a" hidden>` : ''}<span class="qz-inf" id="mk-s"></span></div>
  <p class="lead mt" style="margin-bottom:0">${M.admin ? Z('Yangi test faqat sizga ko‘rinadi. Hamma laoshilarga ochishni har testda tanlaysiz. Bitta laoshiga ruxsat: Kabinet → Huquqlar → «Mock testlar» (ko‘rish) yoki «Mock test yuklash».', 'Новый тест видите только вы. Открыть всем учителям можно у каждого теста. Одному учителю: Кабинет → Права → «Mock testlar» (просмотр) или «Mock test yuklash» (загрузка).', 'Only you can see a new test. Open it to all teachers on each test. For one teacher: Workspace → Permissions → “Mock testlar” (view) or “Mock test yuklash” (upload).', '新试卷仅您可见，可在每份试卷上向全部老师开放。单独授权：工作台 → 权限 → “Mock testlar”（查看）或“Mock test yuklash”（上传）。') : Z('Siz yuklagan testni siz va admin ko‘rasiz. Boshqa laoshilarga admin ochadi.', 'Загруженный вами тест видите вы и админ. Другим учителям его открывает админ.', 'You and the admin can see tests you upload. The admin opens them to other teachers.', '您上传的试卷仅您和管理员可见，由管理员向其他老师开放。')}</p>` : ''}</div>
  ${L.length ? L.map(m => `<div class="card mk-c"><div class="mk-h"><i class="lv${m.lv}">HSK ${m.lv}<small>${m.std}</small></i><div><b>${esc(m.title)}</b><small>${cnt(m)} ${Z('savol', 'вопр.', 'questions', '题')} · ${sec(m)}${m.ver ? ' · ' + esc(m.ver) : ''}${m.by ? ' · ' + esc(m.by) : ''}</small></div>
    ${M.admin ? `<label class="mk-v">${Z('Kimga ochiq', 'Кому открыт', 'Open to', '开放给')}<select data-mv="${m.id}"><option value="admin">🔒 ${Z('Faqat admin', 'Только админ', 'Admin only', '仅管理员')}</option><option value="all" ${m.vis === 'all' ? 'selected' : ''}>👥 ${Z('Hamma laoshilar', 'Все учителя', 'All teachers', '全部老师')}</option></select></label>` : ''}</div>
   <div class="qz-row"><button class="btn-brand" data-a="mk-ex" data-id="${m.id}">🎓 ${Z('Imtihon ochish', 'Открыть экзамен', 'Open an exam', '开设考试')}</button><button class="btn-ghost" data-a="mk-sh" data-id="${m.id}">🖨 ${Z('Guruhga varaq', 'Бланк для группы', 'Sheets for a group', '班级答题卡')}</button><button class="btn-ghost" data-a="mk-pdf" data-id="${m.id}" data-f="q">📄 ${Z('Savollar', 'Вопросы', 'Questions', '试题')}</button><button class="btn-ghost" data-a="mk-pdf" data-id="${m.id}" data-f="t">🎧 ${Z('Audio matni va javoblar', 'Текст аудио и ответы', 'Script and answers', '听力原文及答案')}</button>${window.QO ? `<button class="btn-ghost" data-a="mk-on" data-id="${m.id}">🌐 ${Z('Onlayn fayllar', 'Файлы для онлайна', 'Online files', '在线文件')}</button>` : ''}${m.mine ? `<button class="btn-ghost mk-x" data-a="mk-ed" data-id="${m.id}">✏️ ${Z('Tahrirlash', 'Изменить', 'Edit', '编辑')}</button><button class="btn-ghost" data-a="mk-del" data-id="${m.id}" aria-label="${Z('O‘chirish', 'Удалить', 'Delete', '删除')}">🗑</button>` : ''}</div></div>`).join('') : `<div class="card"><p class="lead" style="margin:0">${M.add ? Z('Hali test yuklanmagan.', 'Тестов пока нет.', 'No tests yet.', '还没有试卷。') : Z('Hozircha ochiq test yo‘q.', 'Открытых тестов пока нет.', 'No tests are open yet.', '暂无开放的试卷。')}</p></div>`}</div>`;
}

/* ---------- yuklash (admin) ---------- */
const say = t => { const e = $('#mk-s'); if (e) e.textContent = t; };
const PDFJ = async () => { const P = await lib('lib/pdf.min.js', 'pdfjsLib'); P.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return P; };
async function textOf(p) { const t = await p.getTextContent(), R = []; t.items.filter(z => z.str.trim()).forEach(z => { const y = z.transform[5], h = Math.abs(z.transform[3]) || 10; let r = R.find(q => Math.abs(q.y - y) < Math.min(3, h * .35)); if (!r) R.push(r = { y, a: [] }); r.a.push({ x: z.transform[4], w: z.width, h, s: z.str }); });
  return R.sort((a, b) => b.y - a.y).map(r => { let s = '', e = null; r.a.sort((a, b) => a.x - b.x).forEach(z => { if (e != null && z.x - e > z.h * .35) s += '  '; s += norm(z.s); e = z.x + z.w; }); return s; }).join('\n'); }
async function pages(u8) {   // PDF → har betning qatorlari
  const P = await PDFJ(), d = await P.getDocument({ data: u8.slice(), isEvalSupported: false }).promise, out = [];
  for (let i = 1; i <= d.numPages; i++) out.push(await textOf(await d.getPage(i)));
  d.destroy(); return out;
}
const MSG = e => e[0] === 'total' ? Z(`Muqovada ${e[1]} savol, andozada ${e[2]}`, `На обложке ${e[1]} вопр., в шаблоне ${e[2]}`, `The cover says ${e[1]} questions, the template has ${e[2]}`, `封面 ${e[1]} 题，模板 ${e[2]} 题`) : e[0] === 'box' ? Z(`${e[1]}-savol: varaqda ${e[2]} katak, bo‘lishi kerak ${e[3]}`, `Вопрос ${e[1]}: на бланке ${e[2]} ячеек, нужно ${e[3]}`, `Question ${e[1]}: ${e[2]} boxes on the sheet, expected ${e[3]}`, `第 ${e[1]} 题：答题卡 ${e[2]} 个选项，应为 ${e[3]} 个`) : e[0] === 'key' ? Z(`${e[1]}-savol: javob o‘qilmadi (${e[2]})`, `Вопрос ${e[1]}: ответ не прочитан (${e[2]})`, `Question ${e[1]}: answer not read (${e[2]})`, `第 ${e[1]} 题：答案未识别（${e[2]}）`) : Z('Bu daraja uchun andoza yo‘q', 'Нет шаблона для этого уровня', 'No template for this level', '此级别没有模板');
async function up(fs) {
  if (busy) return; busy = true; try {
    const F = []; for (const f of fs) { say('⏳ ' + f.name); if (/\.zip$/i.test(f.name)) { const z = await (await lib('../sertifikat/lib/jszip.min.js', 'JSZip')).loadAsync(f); for (const e of Object.values(z.files)) if (!e.dir && /\.pdf$/i.test(e.name) && !/(^|\/)(\.|__MACOSX)/.test(e.name)) F.push([e.name.split('/').pop(), await e.async('uint8array')]); } else F.push([f.name, new Uint8Array(await f.arrayBuffer())]); }
    const T = {}, bad = []; let i = 0; for (const [name, u] of F) { say(`⏳ ${Z('O‘qilmoqda', 'Чтение', 'Reading', '读取中')} ${++i}/${F.length}`); let p, k = null; try { p = await pages(u); k = kind(p); } catch (e) { /* ochilmagan PDF */ } if (!k) { bad.push(name); continue; } const o = T[idOf(k)] = T[idOf(k)] || { id: idOf(k), lv: k.lv, no: k.no }; o[k.role] = { u, p, sh: k.sheet }; if (k.ver) o.ver = k.ver; }
    const A = Object.values(T).sort((a, b) => a.id < b.id ? -1 : 1); A.forEach(o => { o.title = `HSK ${o.lv} · 模拟练习卷 ${String(o.no).padStart(2, '0')}`; if (o.q && o.t) Object.assign(o, read(o.lv, o.q.p, o.q.sh, o.t.p)); else o.err = [[o.q ? 'not' : 'noq']]; });
    say(''); if (!A.length) { CI.toast(Z('Bu fayllar tanilmadi. «Test yuklash»ni bosib, ma’lumotlarni qo‘lda kiriting.', 'Тест в файлах не распознан. Нажмите «Загрузить тест» и введите данные вручную.', 'These files were not recognised. Use “Upload a test” and enter the details yourself.', '无法识别这些文件，请点击“上传试卷”手动填写。'), 'err', 7000); return; }
    const okA = A.filter(o => !o.err.length), two = e => e[0] === 'not' ? Z('Javoblar PDFi (o‘qituvchi) yo‘q', 'Нет PDF с ответами (для учителя)', 'The teacher PDF with answers is missing', '缺少教师用 PDF（答案）') : e[0] === 'noq' ? Z('Savollar PDFi (o‘quvchi) yo‘q', 'Нет PDF с вопросами (для ученика)', 'The student PDF is missing', '缺少学生用 PDF（试题）') : MSG(e);
    await new Promise(done => { const w = CI.modal({ title: '📚 ' + Z('Topilgan testlar', 'Найденные тесты', 'Tests found', '识别到的试卷'), sticky: true, html: `<div class="qz notr" id="mk-m">${A.map(o => `<div class="mk-i ${o.err.length ? 'no' : ''}"><b>${o.err.length ? '⚠️' : '✅'} ${esc(o.title)}</b><small>${o.err.length ? o.err.slice(0, 4).map(two).map(esc).join('<br>') + (o.err.length > 4 ? '<br>+' + (o.err.length - 4) : '') : `${o.n} ${Z('savol', 'вопр.', 'questions', '题')} · ${Z('kalit', 'ключ', 'key', '答案')} ${Object.keys(o.key).length} · ${Z('eski javob varag‘i olib tashlanadi', 'старый бланк будет убран', 'the old answer sheet will be removed', '将移除原答题卡')}${item(o.id) ? ' · 🔄 ' + Z('eskisi almashadi', 'заменит прежний', 'replaces the old one', '将覆盖原试卷') : ''}`}</small></div>`).join('')}${bad.length ? `<p class="lead">${Z('Tanilmadi', 'Не распознано', 'Not recognised', '无法识别')}: ${bad.map(esc).join(', ')}</p>` : ''}</div>`,
      actions: [{ label: CI.t('c.cancel'), cls: 'btn-ghost', fn: () => { done(); } }, ...(okA.length ? [{ label: `📤 ${Z('Yuklash', 'Загрузить', 'Upload', '上传')} (${okA.length})`, cls: 'btn-brand', keep: true, fn: (close, el) => { el.querySelectorAll('button').forEach(b => b.disabled = true); storeZip(okA, t => { const b = el.querySelector('.btn-brand'); if (b) b.textContent = t; }).then(n => { close(); CI.toast(`✓ ${n} ${Z('ta test yuklandi. Hozircha faqat sizga ochiq.', 'тест(ов) загружено. Пока видны только вам.', 'tests uploaded. Only you can see them for now.', '份试卷已上传，目前仅您可见。')}`, 'ok', 6000); done(); }, e => { fail(e); close(); done(); }); return false; } }] : [])] }); if (!w) done(); });
    await load(true); if (S.view === 'mock') draw();
  } catch (e) { fail(e); } finally { busy = false; say(''); }
}
async function storeZip(A, step) {
  const { PDFDocument } = await PDFL(); let n = 0;
  for (const o of A) { step(`⏳ ${n + 1} / ${A.length}`); const d = await PDFDocument.load(o.q.u); for (let i = d.getPageCount() - 1; i >= o.q.sh; i--) d.removePage(i);
    await api('put', o.id, 'q', await d.save()); await api('put', o.id, 't', o.t.u);
    await CI.sbRpc('t_mock_save', { p_body: { id: o.id, lv: o.lv, title: o.title, ver: o.ver || null, std: '3.0', rows: o.rows, key: o.key, tm: o.tm, wn: o.wn } }); n++; }
  return n;
}

/* ---------- bitta testni qo'lda kiritish: muharrir (qogoz.js edit) ustiga E.lib ---------- */
const newId = lv => { const a = crypto.getRandomValues(new Uint8Array(6)); return `H${lv}-` + [...a].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); };
const flat = R => JSON.stringify(R.map(x => x.map(String))), same = (a, b) => flat(a) === flat(b);
const defTm = l => { const T = l.sheet === 'new' && NEW[l.lv] ? NEW[l.lv].tm : root.QD.MIN[l.lv]; return { l: T.l, f: T.f, r: T.r, ...(T.w ? { w: T.w } : {}) }; };
function form0(m) {
  const lv = m ? m.lv : 4, E = C.blank(lv, false); S.view = 'edit';
  E.lib = { id: m ? m.id : null, lv, std: m ? m.std : '3.0', sheet: m ? 'own' : 'new', tm: m && m.tm, q: null, t: null, keep: 0, ver: m ? m.ver : null };
  if (m) { E.title = m.title; E.rows = C.toRows(m.rows); C.setKey(E, m.key); E.lib.sheet = same(m.rows, S0.HSK[lv]) ? 'old' : NEW[lv] && same(m.rows, NEW[lv].rows) ? 'new' : 'own'; E.lib.tm = m.tm || defTm(E.lib); } else tpl(E);
  S.E = E; C.edit(); C.loadTpl(); scrollTo(0, 0);
}
/* Varaq namunasini qo'yish. HSK 6 ning yangi namunasi hali yo'q */
function tpl(E) { const l = E.lib; if (l.sheet === 'new' && !NEW[l.lv]) { l.sheet = 'own'; E.rows = C.toRows(S0.HSK[l.lv]); E.open = true; } else if (l.sheet !== 'own') { E.rows = C.toRows(l.sheet === 'new' ? NEW[l.lv].rows : S0.HSK[l.lv]); E.open = false; } E.tpl = null; E.st = 'of'; l.tm = defTm(l); }
function sync(E) { const l = E.lib; if (E.tpl || E.lv !== l.lv) { E.lv = l.lv; if (E.tpl) l.sheet = 'own'; } if (l.sheet !== 'own' && !same(C.outRows(E), l.sheet === 'new' ? NEW[l.lv].rows : S0.HSK[l.lv])) l.sheet = 'own'; E.mk = { id: null, tm: l.tm, wn: l.lv > 3 && l.sheet !== 'old' && l.std === '3.0' ? '写作' : null }; }
function keep(E) { const l = E.lib, n = id => { const e = $(id); return e ? Math.max(0, Math.min(180, Math.round(+e.value || 0))) : 0; }; const o = { l: n('#mk-tl'), f: n('#mk-tf'), r: n('#mk-tr'), w: n('#mk-tw') }; Object.keys(o).forEach(k => { if (!o[k]) delete o[k]; }); l.tm = o; if ($('#mk-kp')) l.keep = Math.max(1, Math.min(l.q.n, Math.round(+$('#mk-kp').value) || l.q.n)); }
const title = E => E.lib.id ? Z('Testni tahrirlash', 'Изменить тест', 'Edit test', '编辑试卷') : Z('Test yuklash', 'Загрузить тест', 'Upload a test', '上传试卷');
function form(E) {
  const l = E.lib, seg = (a, L, v) => `<div class="qz-lv" id="${a}">${L.map(([k, t]) => `<button data-a="${a}" data-v="${k}" class="${String(v) === k ? 'on' : ''}">${t}</button>`).join('')}</div>`, tm = (k, t) => `<label>${t}<input id="mk-t${k}" type="number" min="0" max="180" value="${(l.tm || {})[k] || ''}"></label>`;
  const file = (k, t, need) => { const f = l[k]; return `<div class="mk-fl ${f ? 'on' : ''}"><div><b>${t}</b><small>${f ? esc(f.name) + ` · ${f.n} ${Z('bet', 'стр.', 'pages', '页')}` : l.id ? Z('Yuklangan. Yangisini tanlasangiz, almashadi.', 'Загружено. Новый файл заменит прежний.', 'Uploaded. A new file will replace it.', '已上传，选择新文件将替换。') : need}</small></div><button class="btn-ghost btn-sm" data-a="mk-pick" data-v="${k}">${f ? Z('Almashtirish', 'Заменить', 'Change', '更换') : Z('PDF tanlash', 'Выбрать PDF', 'Choose PDF', '选择 PDF')}</button><input type="file" id="mk-p${k}" accept=".pdf,application/pdf" hidden></div>`; };
  return `<div class="card" id="mk-form">${file('q', Z('Savollar', 'Вопросы', 'Questions', '试题'), Z('PDF, 15 MB gacha', 'PDF до 15 МБ', 'PDF, up to 15 MB', 'PDF，不超过 15 MB'))}
   ${l.q ? `<div class="mk-cut"><label for="mk-kp">${Z('Savollar nechanchi betgacha', 'Вопросы до страницы', 'Questions end on page', '试题到第几页为止')}</label><input id="mk-kp" type="number" min="1" max="${l.q.n}" value="${l.keep}"><small>${l.keep < l.q.n ? Z(`${l.keep + 1}–${l.q.n}-betlar (eski javob varag‘i) olib tashlanadi, o‘rniga bizning varaq qo‘yiladi.`, `Стр. ${l.keep + 1}–${l.q.n} (старый бланк) уберём и поставим наш бланк.`, `Pages ${l.keep + 1}–${l.q.n} (the old answer sheet) will be removed and ours used instead.`, `第 ${l.keep + 1}–${l.q.n} 页（原答题卡）将移除，改用我们的答题卡。`) : Z('Oxirida eski javob varag‘i bo‘lsa, undan oldingi bet raqamini yozing.', 'Если в конце есть старый бланк, укажите страницу перед ним.', 'If there is an old answer sheet at the end, enter the page before it.', '如末尾有原答题卡，请填写它前一页的页码。')}</small></div>` : ''}
   ${file('t', Z('Audio matni va javoblar', 'Текст аудио и ответы', 'Script and answers', '听力原文及答案'), Z('Ixtiyoriy, faqat laoshi ko‘radi', 'Необязательно, видит только учитель', 'Optional, only teachers see it', '可选，仅老师可见'))}
   ${l.msg ? `<div class="note" id="mk-msg">${l.msg}</div>` : ''}
   <label>${Z('Imtihon', 'Экзамен', 'Exam', '考试版本')}</label>${seg('mk-std', [['2.0', 'HSK 2.0 · ' + Z('eski', 'старый', 'old', '旧版')], ['3.0', 'HSK 3.0 · ' + Z('yangi', 'новый', 'new', '新版')]], l.std)}
   <label>${Z('Daraja', 'Уровень', 'Level', '级别')}</label>${seg('mk-lv', [1, 2, 3, 4, 5, 6].map(n => [String(n), String(n)]), l.lv)}
   <label>${Z('Javob varag‘i', 'Бланк ответов', 'Answer sheet', '答题卡')}</label>${seg('mk-shv', [['old', Z('Eski namuna', 'Старый образец', 'Old format', '旧版')], ...(NEW[l.lv] ? [['new', Z('Yangi namuna', 'Новый образец', 'New format', '新版')]] : []), ['own', Z('Qo‘lda', 'Вручную', 'Custom', '自定义')]], l.sheet)}
   ${NEW[l.lv] || l.std === '2.0' ? '' : `<p class="lead" style="margin:0 0 8px">${Z('HSK 6 ning 3.0 namunasi yo‘q. Tuzilishni pastda o‘zingiz kiriting.', 'Образца HSK 6 (3.0) нет. Задайте структуру ниже.', 'There is no 3.0 format for HSK 6. Set the structure below.', '暂无 HSK 6（3.0）答题卡样式，请在下方自行设置结构。')}</p>`}
   ${l.sheet === 'own' && S.tpl && S.tpl.length ? `<div class="qz-tp" id="qz-tpl">${S.tpl.map(p => `<span class="${E.tpl === p.id ? 'on' : ''}"><button data-tp="${p.id}">${esc(p.name)}</button></span>`).join('')}</div>` : ''}
   <label for="qz-t">${Z('Nomi', 'Название', 'Name', '名称')}</label><input id="qz-t" maxlength="120" value="${esc(E.title)}" placeholder="HSK ${l.lv} · ${l.std === '2.0' ? `H${l.lv}1001` : '模拟练习卷 01'}">
   <label>${Z('Vaqt, daqiqa', 'Время, минут', 'Time, minutes', '时间（分钟）')}</label><div class="mk-tm">${tm('l', Z('Tinglash', 'Аудирование', 'Listening', '听力'))}${tm('f', Z('Varaqqa ko‘chirish', 'Перенос в бланк', 'Copying answers', '填涂'))}${tm('r', Z('O‘qish', 'Чтение', 'Reading', '阅读'))}${tm('w', Z('Yozish', 'Письмо', 'Writing', '书写'))}</div></div>`;
}
async function pick(k, f) {
  const E = S.E, l = E.lib; C.keep(); if (f.size > 15 * 1048576) return CI.toast(ERR.too_big(), 'err'); CI.toast('⏳ ' + Z('Fayl o‘qilmoqda', 'Файл читается', 'Reading the file', '正在读取文件'), '', 2000); let p; const u = new Uint8Array(await f.arrayBuffer());
  try { p = await pages(u); } catch (e) { return CI.toast(/password/i.test(e.name + e.message) ? Z('PDF parol bilan himoyalangan. Parolsiz nusxasini tanlang.', 'PDF защищён паролем. Выберите копию без пароля.', 'This PDF is password-protected. Choose a copy without a password.', '此 PDF 有密码保护，请选择无密码的文件。') : Z('PDF ochilmadi. Boshqa fayl tanlang.', 'PDF не открывается. Выберите другой файл.', 'The PDF could not be opened. Choose another file.', 'PDF 无法打开，请选择其他文件。'), 'err', 6000); }
  if (S.E !== E) return; const i = kind(p); l[k] = { name: f.name, n: p.length, u, p, i }; l.msg = ''; if (k === 'q') { const sh = p.findIndex((t, j) => j && /^\s*(?:HSK[^\n]{0,20}\n\s*)?答\s*题\s*卡/.test(t)); l.keep = sh > 0 ? sh : p.length; if (!E.title.trim()) E.title = i ? `HSK ${i.lv} · 模拟练习卷 ${String(i.no).padStart(2, '0')}` : f.name.replace(/\.pdf$/i, '').slice(0, 120); if (i) l.ver = i.ver; }
  const q = l.q, t = l.t; if (q && t && q.i && t.i && q.i.role === 'q' && t.i.role === 't' && q.i.lv === t.i.lv) { const r = read(q.i.lv, q.p, q.i.sheet, t.p); if (r.rows && !r.err.length) { l.std = '3.0'; l.lv = q.i.lv; l.sheet = 'new'; tpl(E); l.tm = r.tm; E.lv = l.lv; C.setKey(E, r.key); l.msg = '✅ ' + Z(`Daraja, vaqtlar va ${Object.keys(r.key).length} ta javob PDFdan olindi. Saqlashdan oldin ko‘zdan kechiring.`, `Уровень, время и ${Object.keys(r.key).length} ответов взяты из PDF. Проверьте перед сохранением.`, `The level, times and ${Object.keys(r.key).length} answers were read from the PDFs. Check them before saving.`, `已从 PDF 读取级别、时间和 ${Object.keys(r.key).length} 个答案，请在保存前核对。`); } else l.msg = '⚠️ ' + Z('Javoblarni PDFdan to‘liq o‘qib bo‘lmadi, qo‘lda kiriting.', 'Не удалось полностью прочитать ответы из PDF, введите их вручную.', 'The answers could not be fully read from the PDF. Enter them yourself.', '无法从 PDF 完整读取答案，请手动填写。') + (r.err[0] ? ' ' + esc(MSG(r.err[0])) : ''); }
  C.edit();
}
async function store(E, it) {
  const l = E.lib; if (busy) return; if (!l.id && !l.q) return CI.toast(Z('Savollar PDFini tanlang.', 'Выберите PDF с вопросами.', 'Choose the questions PDF.', '请选择试题 PDF。'), 'err');
  const key = {}; it.forEach(q => { if (q.v != null && q.v !== '') key[pad(q.n)] = q.v; }); const id = l.id || newId(l.lv), b = $('[data-a=save]'); busy = true; if (b) b.disabled = true; try {
    if (l.id && l.id[1] !== String(l.lv)) return CI.toast(Z('Saqlangan testning darajasi o‘zgarmaydi. Boshqa daraja uchun yangi test yuklang.', 'У сохранённого теста уровень не меняется. Загрузите новый тест.', 'The level of a saved test cannot change. Upload a new test for another level.', '已保存试卷的级别不可更改，请另行上传。'), 'err', 6000);
    if (l.q) { let u = l.q.u; if (l.keep < l.q.n) { const { PDFDocument } = await PDFL(), d = await PDFDocument.load(u); for (let i = d.getPageCount() - 1; i >= l.keep; i--) d.removePage(i); u = await d.save(); } await api('put', id, 'q', u); } if (l.t) await api('put', id, 't', l.t.u);
    await CI.sbRpc('t_mock_save', { p_body: { id, lv: l.lv, std: l.std, title: E.title, ver: l.ver || null, rows: C.outRows(E), key, tm: l.tm, wn: E.mk.wn } }); CI.toast(l.id ? Z('Saqlandi', 'Сохранено', 'Saved', '已保存') : '✓ ' + Z('Yuklandi. Boshqa laoshilar hozircha ko‘rmaydi.', 'Загружено. Другие учителя пока не видят.', 'Uploaded. Other teachers cannot see it yet.', '已上传，其他老师暂不可见。'), 'ok', 5000); busy = false; await open();
  } catch (e) { fail(e); } finally { busy = false; if (b) b.disabled = false; }
}

/* ---------- savollar kitobi + bizning 答题卡 ---------- */
async function png(svg) { const im = new Image(), W = 2480, H = 3508; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${W}" height="${H}" `)); await im.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.drawImage(im, 0, 0, W, H); return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/png'))).arrayBuffer()); }
async function book(tid, id) {
  const x = S.tests[tid], { PDFDocument } = await PDFL(), d = await PDFDocument.load(await bytes(id, 'q')), A = [595.276, 841.89]; if (d.getPageCount() % 2) d.addPage(A);   // javob varag'i alohida qog'ozdan boshlansin (ikki tomonlama chop)
  for (const s of C.svgs(C.info(tid), null)) { const p = d.addPage(A); p.drawImage(await d.embedPng(await png(s)), { x: 0, y: 0, width: A[0], height: A[1] }); }
  if (C.isEx(x)) C.printed(tid, 1); save(await d.save(), (C.isEx(x) ? x.paper.exam.code : id) + '_savollar_va_varaq.pdf');
}
async function click(d, b) {
  if (d.a === 'mk-open') return open(); if (d.a === 'mk-up') return busy || $('#mk-f').click(); if (d.a === 'mk-aud') return $('#mk-af').click(); if (d.a === 'mk-new') return form0(null); if (d.a === 'mk-pick') return $('#mk-p' + d.v).click();
  if (['mk-std', 'mk-lv', 'mk-shv'].includes(d.a)) { const E = S.E, l = E.lib; C.keep(); if (d.a === 'mk-lv') { l.lv = E.lv = +d.v; if (l.sheet === 'own' && NEW[l.lv]) l.sheet = l.std === '2.0' ? 'old' : 'new'; } else if (d.a === 'mk-std') { l.std = d.v; l.sheet = d.v === '2.0' ? 'old' : 'new'; } else { l.sheet = d.v; if (d.v === 'own') E.open = true; } tpl(E); return C.edit(); } const id = d.id; b.disabled = true; try {
    if (d.a === 'mk-ex' || d.a === 'mk-sh') { const m = await CI.sbRpc('t_mock_get', { p_id: id }); return C.fromMock(m, d.a === 'mk-ex'); }
    if (d.a === 'mk-ed') return form0(await CI.sbRpc('t_mock_get', { p_id: id }));
    if (d.a === 'mk-pdf') save(await bytes(id, d.f), id + (d.f === 'q' ? '_savollar' : '_audio_matni_va_javoblar') + '.pdf');
    if (d.a === 'mk-on') await window.QO.files(id, item(id).rows.map(r => [r[0], +r[1], String(r[2])])).catch(window.QO.er);
    if (d.a === 'mk-all') await book(S.tid, id);
    if (d.a === 'mk-del' && await CI.confirm(Z('Test kutubxonadan o‘chsinmi: ', 'Удалить тест из библиотеки: ', 'Delete this test from the library: ', '从题库删除：') + esc(item(id).title) + '?<br><small>' + Z('Shu test bilan ochilgan imtihonlar va natijalari qoladi.', 'Экзамены и результаты по нему останутся.', 'Exams already opened from it and their results stay.', '已开设的考试和成绩会保留。') + '</small>', { danger: true })) { await CI.sbRpc('t_mock_del', { p_id: id }); await api('del', id).catch(() => {}); await load(true); draw(); }
  } catch (e) { fail(e); } finally { b.disabled = false; }
}
app.addEventListener('change', async ev => { const t = ev.target; if (t.id === 'mk-f') { ev.stopImmediatePropagation(); const f = [...t.files]; t.value = ''; if (f.length) await up(f); return; }
  if (t.id === 'mk-af') { ev.stopImmediatePropagation(); const f = [...t.files]; t.value = ''; if (f.length) await window.QO.many(f, M.items).catch(window.QO.er); return; }
  if (t.id === 'mk-pq' || t.id === 'mk-pt') { ev.stopImmediatePropagation(); const f = t.files[0]; t.value = ''; if (f) await pick(t.id.slice(-1), f).catch(fail); return; } if (t.id === 'mk-kp') { C.keep(); return C.edit(); }
  const id = t.dataset.mv; if (!id) return; const m = item(id), was = m.vis; t.disabled = true; try { if (t.value === 'all' && !await CI.confirm(Z('Bu test, kaliti va audio matni hamma laoshilarga ochilsinmi?', 'Открыть тест, ключ и текст аудио всем учителям?', 'Open this test, its key and script to all teachers?', '将此试卷、答案和听力原文开放给全部老师？'))) { t.value = was; return; } await CI.sbRpc('t_mock_vis', { p_id: id, p_vis: t.value }); m.vis = t.value; CI.toast(t.value === 'all' ? '👥 ' + Z('Hamma laoshilarga ochildi', 'Открыто всем учителям', 'Open to all teachers', '已向全部老师开放') : '🔒 ' + Z('Faqat adminga ochiq', 'Только для админа', 'Admin only', '仅管理员可见'), 'ok'); } catch (e) { t.value = was; fail(e); } finally { t.disabled = false; } }, true);
document.addEventListener('ci:lang', () => { if (S.view === 'mock' && M) draw(); });
root.QM = { textOf, pdfOf: async id => ({ P: await PDFJ(), u8: await bytes(id, 'q') }), png, PDFL, form, sync, keep, title, store, homeBtn, open, bar, click, load, reset: () => { M = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
