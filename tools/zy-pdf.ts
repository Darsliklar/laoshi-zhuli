// /zuoye → 🖨 yozish daftari (田字格) va 📝 diktant varag'i PDF qilib Telegram guruh chatiga.
// _zy_cb dars tanlanganda net.http_post bilan chaqiradi: {key: cron_key, id: zuoye_req.id}.
// Shriftlar: Google Fonts (faqat kerakli belgilar — &text= bilan kichik TTF), PDF: pdf-lib + fontkit.
// Bot tokeni: TG_BOT_TOKEN (tg-notify bilan umumiy secret).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { PDFDocument, rgb, PDFFont, PDFPage, PDFImage } from 'npm:pdf-lib@1.17.1';
import fontkit from 'npm:@pdf-lib/fontkit@1.1.1';

const TOKEN = (Deno.env.get('TG_BOT_TOKEN') ?? '').trim();
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });

type W = { hz: string; py: string; uz: string };
const MM = 72 / 25.4;
const RED = rgb(0.82, 0.42, 0.42), PINK = rgb(0.9, 0.64, 0.64), GREY = rgb(0.79, 0.8, 0.82), INK = rgb(0.07, 0.07, 0.07), MUT = rgb(0.42, 0.45, 0.5), GREEN = rgb(0, 0.59, 0.35), LINE = rgb(0.82, 0.84, 0.86);

async function gfont(family: string, weight: number, text: string): Promise<Uint8Array> {
  const uniq = [...new Set([...text])].join('');
  const url = `https://fonts.googleapis.com/css?family=${family.replace(/ /g, '+')}:${weight}&text=${encodeURIComponent(uniq)}`;
  for (const ua of ['Mozilla/4.0', 'Mozilla/5.0 (Windows NT 6.1; rv:2.0) Gecko/20100101 Firefox/3.6']) {
    const css = await (await fetch(url, { headers: { 'User-Agent': ua } })).text();
    const m = css.match(/url\((https:[^)]+)\)\s*format\('(truetype|opentype)'\)/) || css.match(/url\((https:[^)]+\.(?:ttf|otf))\)/);
    if (m) return new Uint8Array(await (await fetch(m[1])).arrayBuffer());
  }
  throw new Error('font ' + family);
}
const isHan = (c: string) => /\p{Script=Han}/u.test(c);

function header(p: PDFPage, f: PDFFont, fb: PDFFont, title: string, sub: string, y0: number) {
  const W = p.getWidth(), L = 10 * MM, R = W - 10 * MM;
  p.drawText(title, { x: L, y: y0, size: 15, font: fb, color: INK });
  p.drawText(sub, { x: L, y: y0 - 14, size: 9, font: f, color: MUT });
  const sx = R - 92 * MM;
  p.drawText('Ism:', { x: sx, y: y0 - 4, size: 10, font: f, color: INK });
  p.drawLine({ start: { x: sx + 22, y: y0 - 6 }, end: { x: sx + 50 * MM, y: y0 - 6 }, thickness: 0.7, color: INK });
  p.drawText('Sana:', { x: sx + 54 * MM, y: y0 - 4, size: 10, font: f, color: INK });
  p.drawLine({ start: { x: sx + 54 * MM + 28, y: y0 - 6 }, end: { x: R, y: y0 - 6 }, thickness: 0.7, color: INK });
  p.drawLine({ start: { x: L, y: y0 - 20 }, end: { x: R, y: y0 - 20 }, thickness: 1.2, color: INK });
  return y0 - 32;
}
function cell(p: PDFPage, x: number, y: number, s: number) {
  p.drawRectangle({ x, y, width: s, height: s, borderColor: RED, borderWidth: 0.8 });
  const d = { thickness: 0.5, color: PINK, dashArray: [2, 2] };
  p.drawLine({ start: { x: x + s / 2, y }, end: { x: x + s / 2, y: y + s }, ...d });
  p.drawLine({ start: { x, y: y + s / 2 }, end: { x: x + s, y: y + s / 2 }, ...d });
}
function glyph(p: PDFPage, ch: string, x: number, y: number, s: number, f: PDFFont, color = INK) {
  const size = s * 0.78, w = f.widthOfTextAtSize(ch, size);
  p.drawText(ch, { x: x + (s - w) / 2, y: y + (s - size) / 2 + size * 0.12, size, font: f, color });
}
function fit(t: string, f: PDFFont, size: number, max: number) {
  if (f.widthOfTextAtSize(t, size) <= max) return t;
  while (t.length > 1 && f.widthOfTextAtSize(t + '…', size) > max) t = t.slice(0, -1);
  return t + '…';
}

export async function buildWrite(words: W[], sub: string, f: PDFFont, fb: PDFFont, fh: PDFFont, doc: PDFDocument) {
  const A4: [number, number] = [595.28, 841.89], s = 15 * MM, L = 10 * MM, n = Math.floor((A4[0] - 20 * MM) / s), TR = 3;
  let p = doc.addPage(A4), y = header(p, f, fb, 'Ieroglif yozish daftari · 汉字练习', sub, A4[1] - 14 * MM);
  words.forEach((w, i) => {
    const chars = [...w.hz].filter(isHan); if (!chars.length) return;
    const need = 16 + chars.length * s + 8;
    if (y - need < 26 * MM) { p = doc.addPage(A4); y = A4[1] - 12 * MM; }
    let x = L;
    const no = (i + 1) + '.'; p.drawText(no, { x, y: y - 11, size: 9, font: f, color: MUT }); x += f.widthOfTextAtSize(no, 9) + 4;
    p.drawText(w.hz, { x, y: y - 12, size: 13, font: fh, color: INK }); x += fh.widthOfTextAtSize(w.hz, 13) + 8;
    p.drawText(w.py, { x, y: y - 11, size: 10, font: fb, color: GREEN }); x += fb.widthOfTextAtSize(w.py, 10) + 8;
    p.drawText(fit(w.uz, f, 9.5, A4[0] - 10 * MM - x), { x, y: y - 11, size: 9.5, font: f, color: INK });
    y -= 16;
    for (const ch of chars) {
      y -= s;
      for (let k = 0; k < n; k++) {
        const cx = L + k * s; cell(p, cx, y, s);
        if (k === 0) glyph(p, ch, cx, y, s, fh); else if (k <= TR) glyph(p, ch, cx, y, s, fh, GREY);
      }
    }
    y -= 8;
  });
}

export async function buildDict(words: W[], sub: string, f: PDFFont, fb: PDFFont, doc: PDFDocument) {
  const A4: [number, number] = [595.28, 841.89], L = 10 * MM, R = A4[0] - 10 * MM, rh = 34, bs = 11 * MM;
  const cNo = L, cPy = L + 9 * MM, cTr = L + 45 * MM, cHz = L + 112 * MM;
  let p = doc.addPage(A4), y = header(p, f, fb, 'Diktant · 听写', sub, A4[1] - 14 * MM);
  const th = () => {
    for (const [t, x] of [['№', cNo], ['Pinyin', cPy], ['Tarjima', cTr], ['汉字 · Ieroglif', cHz]] as [string, number][]) p.drawText(t, { x, y: y - 10, size: 8.5, font: fb, color: MUT });
    y -= 14; p.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 1, color: INK });
  };
  th();
  words.forEach((w, i) => {
    if (y - rh < 30 * MM) { p = doc.addPage(A4); y = A4[1] - 12 * MM; th(); }
    const mid = y - rh / 2 - 3.5;
    p.drawText(String(i + 1), { x: cNo, y: mid, size: 10, font: f, color: MUT });
    p.drawText(fit(w.py, fb, 11, cTr - cPy - 6), { x: cPy, y: mid, size: 11, font: fb, color: GREEN });
    p.drawText(fit(w.uz, f, 10, cHz - cTr - 8), { x: cTr, y: mid, size: 10, font: f, color: INK });
    const nc = [...w.hz].filter(isHan).length;
    for (let k = 0; k < nc; k++) cell(p, cHz + k * (bs - 0.8), y - (rh + bs) / 2, bs);
    y -= rh; p.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 0.5, color: LINE });
  });
  p.drawText(`Natija: ______ / ${words.length}`, { x: L, y: y - 22, size: 11, font: f, color: INK });
}

// Har sahifa tagida: kuchukcha, kanal, sayt va bot
const SITE = 'darsliklar.github.io/laoshi-zhuli/hsk-xotira', KANAL = 't.me/xiaogou_hsk', BOT = '@rest_osbot';
function footer(doc: PDFDocument, f: PDFFont, fb: PDFFont, dog: PDFImage | null) {
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const L = 10 * MM, R = p.getWidth() - 10 * MM, y = 7 * MM, h = 13 * MM;
    p.drawLine({ start: { x: L, y: y + h + 2 }, end: { x: R, y: y + h + 2 }, thickness: 0.5, color: LINE });
    let x = L;
    if (dog) { p.drawImage(dog, { x, y, width: h, height: h }); x += h + 3 * MM; }
    p.drawText('HSK Xotira — har kuni 15 daqiqa mashq qiling!', { x, y: y + h - 10, size: 9.5, font: fb, color: INK });
    p.drawText(`Sayt: ${SITE}   ·   Kanal: ${KANAL}   ·   Bot: ${BOT}`, { x, y: y + 3, size: 8.5, font: f, color: MUT });
    const pg = `${i + 1}/${pages.length}`;
    p.drawText(pg, { x: R - f.widthOfTextAtSize(pg, 8.5), y: y + 3, size: 8.5, font: f, color: MUT });
  });
}

// Diktantda so'zlar aralash (har dars uchun bir xil tartib)
function seeded<T>(a: T[], seed: number) { const r = a.slice(); let x = seed || 1; for (let i = r.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }

async function tgDoc(chat: number, bytes: Uint8Array, name: string, caption: string) {
  const fd = new FormData();
  fd.append('chat_id', String(chat)); fd.append('caption', caption); fd.append('parse_mode', 'HTML');
  fd.append('document', new Blob([bytes], { type: 'application/pdf' }), name);
  return await (await fetch(`https://api.telegram.org/bot${TOKEN}/sendDocument`, { method: 'POST', body: fd })).json();
}

const log = async (o: unknown) => { try { await sb.from('app_secrets').upsert({ k: 'zy_pdf_last', v: JSON.stringify({ at: new Date().toISOString(), ...(o as object) }) }); } catch (_) { /* */ } };

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { data: ck } = await sb.from('app_secrets').select('v').eq('k', 'cron_key').maybeSingle();
    if (!body.key || !ck || body.key !== ck.v) return json({ ok: false }, 401);
    const { data: r } = await sb.from('zuoye_req').select('id, group_code, chat_id, level, hw_code, lesson, part').eq('id', body.id).maybeSingle();
    if (!r || !r.lesson) return json({ ok: false, error: 'no_req' });
    const { data: ws } = await sb.rpc('_zy_words', { p_level: r.level, p_lesson: r.lesson, p_part: r.part ?? null });
    const words: W[] = (ws ?? []).map((x: any) => ({ hz: x.hanzi, py: x.pinyin || '', uz: String(x.uz || '').split(/[;]/)[0].trim() }));
    if (!words.length) return json({ ok: false, error: 'no_words' });
    const sub = `HSK ${r.level} · ${r.lesson}-dars` + (r.part ? ` (${r.part}-qism)` : '');
    const text = words.map((w) => w.hz + w.py + w.uz).join('') + 'Ieroglif yozish daftari 汉字练习 Diktant 听写 Pinyin Tarjima Ieroglif Ism Sana Natija ·№…/0123456789.-:@_— HSK Xotira har kuni 15 daqiqa mashq qiling! Sayt Kanal Bot ' + SITE + KANAL + BOT + sub;
    const hzText = words.map((w) => w.hz).join('');
    const [fReg, fBold, fHan] = await Promise.all([gfont('Noto Sans SC', 400, text), gfont('Noto Sans SC', 700, text), gfont('Noto Serif SC', 600, hzText + '汉字练习')]);
    let dogBytes: Uint8Array | null = null;
    try { const rr = await fetch('https://darsliklar.github.io/laoshi-zhuli/hsk-xotira/icons/doggy-print.png'); if (rr.ok) dogBytes = new Uint8Array(await rr.arrayBuffer()); } catch (_) { /* rasmsiz */ }
    const mk = async () => { const d = await PDFDocument.create(); d.registerFontkit(fontkit); return d; };
    const d1 = await mk(), d2 = await mk();
    const e = async (d: PDFDocument) => [await d.embedFont(fReg), await d.embedFont(fBold), await d.embedFont(fHan)] as PDFFont[];
    const [a1, b1, h1] = await e(d1); await buildWrite(words, sub, a1, b1, h1, d1);
    const [a2, b2] = await e(d2); await buildDict(seeded(words, r.level * 1000 + r.lesson * 10 + (r.part ?? 0)), sub, a2, b2, d2);
    footer(d1, a1, b1, dogBytes ? await d1.embedPng(dogBytes) : null);
    footer(d2, a2, b2, dogBytes ? await d2.embedPng(dogBytes) : null);
    d1.setTitle('Yozish daftari · ' + sub); d2.setTitle('Diktant · ' + sub);
    const tag = `HSK${r.level}-${r.lesson}` + (r.part ? `q${r.part}` : '');
    const tail = `\n\n🌐 <a href="https://${SITE}/">HSK Xotira</a> · 📢 <a href="https://${KANAL}">Kanal</a> · 🤖 ${BOT}`;
    const s1 = await tgDoc(r.chat_id, await d1.save(), `yozish-${tag}.pdf`, `✍️ <b>Ieroglif yozish daftari</b> · ${sub}\nChop eting: 1-katak namuna, kulranglar ustidan yozing, qolganini o'zingiz to'ldiring.` + tail);
    const s2 = await tgDoc(r.chat_id, await d2.save(), `diktant-${tag}.pdf`, `📝 <b>Diktant varag'i</b> · ${sub}\nPinyin va tarjimaga qarab ieroglifni kataklarga yozing.` + tail);
    const out = { ok: !!(s1.ok && s2.ok), id: r.id, write: s1.ok ? 'ok' : s1.description, dict: s2.ok ? 'ok' : s2.description };
    await log(out);
    return json(out);
  } catch (e) { await log({ ok: false, error: String(e) }); return json({ ok: false, error: String(e) }, 500); }
});
