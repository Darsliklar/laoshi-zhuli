// ✍️ QR davomat — «ism bilan» rejimi: ismni ro'yxatdan topish va belgilash mantig'i (tarmoqsiz, sinovda ham ishlaydi).
// Ro'yxat telefonga hech qachon yuborilmaydi: o'quvchi ismini yozadi, server faqat bitta mos ismni qaytaradi.
const CYR: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
const HAN = /\p{Script=Han}+/gu;

/** Ismni solishtiriladigan ko'rinishga keltiradi: kirill→lotin, apostrof/urg'u yo'q, x=h, q=k, ye=e, qo'sh harf bitta. */
export function nameKey(raw: unknown): { lat: string[]; han: string } {
  const s = String(raw ?? '').normalize('NFKC').toLowerCase();
  const han = (s.match(HAN) || []).join('');
  const lat = s.replace(HAN, ' ').replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? '')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/['’‘ʻʼ`´"]/g, '')
    .split(/[^a-z]+/).filter((w) => w.length > 1)
    .map((w) => w.replace(/kh/g, 'h').replace(/x/g, 'h').replace(/q/g, 'k').replace(/w/g, 'v').replace(/dj|zh/g, 'j').replace(/iy/g, 'i').replace(/ye/g, 'e').replace(/(.)\1+/g, '$1'));
  return { lat: [...new Set(lat)], han };
}

/** Bitta harf farqi (qo'shilgan, tushib qolgan yoki almashgan). */
export function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let x = a.length, y = b.length; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  return x - i <= 1 && y - i <= 1;
}

export type Match = { sid?: string; n?: string; many?: number };
/** Aynan mos ismlar bo'lsa faqat o'shalar olinadi; bo'lmasa bitta harf xatosi kechiriladi. Bir nechta mos kelsa — tanlamaydi. */
export function findName(list: Record<string, { name?: string } | null> | null, typed: string): Match {
  const q = nameKey(typed);
  if (q.han.length < 2 && q.lat.join('').length < 3) return {};
  const all = Object.entries(list || {}).filter(([, v]) => v && v.name).map(([sid, v]) => ({ sid, n: String(v!.name), k: nameKey(v!.name) }));
  const by = (eq: (a: string, b: string) => boolean) => all.filter(({ k }) => {
    if (q.han.length > 1 && k.han) return k.han === q.han || (k.han.length > 1 && (k.han.includes(q.han) || q.han.includes(k.han)));
    if (!q.lat.length || !k.lat.length) return false;
    const hit = q.lat.filter((w) => k.lat.some((z) => eq(w, z))).length;
    return hit === q.lat.length || hit >= 2 || k.lat.every((z) => q.lat.some((w) => eq(w, z)));
  });
  let m = by((a, b) => a === b);
  if (!m.length) m = by(near);
  if (m.length > 1) {   // to'liq bir xil yozilgani bitta bo'lsa — o'sha
    const full = m.filter(({ k }) => k.lat.length === q.lat.length && k.lat.every((z) => q.lat.includes(z)) && (!q.han || k.han === q.han));
    if (full.length === 1 && q.lat.length > 1) m = full;
  }
  if (m.length > 1) return { many: m.length };
  return m.length ? { sid: m[0].sid, n: m[0].n } : {};
}

export type Db = {
  get: (path: string) => Promise<any>;
  /** Faqat yozuv yo'q bo'lsa yozadi; allaqachon bor bo'lsa false */
  create: (path: string, value: unknown) => Promise<boolean>;
  /** Chiptadagi urinishni hisoblaydi: {n, sid} */
  tryTicket: (key: string) => Promise<{ n: number; sid: string | null }>;
  setTicket: (key: string, sid: string) => Promise<void>;
};
export const MAX_TRIES = 8;
const ID = /^[A-Za-z0-9_-]{3,40}$/;

/** {g, k, tk, dev, name} — ismni topadi; {g, k, tk, dev, confirm:true} — topilgan o'quvchini belgilaydi. */
export async function attName(b: any, db: Db, now = Date.now()): Promise<Record<string, unknown>> {
  const { g, k, tk, dev } = b || {};
  if (![g, tk, dev].every((x) => typeof x === 'string' && ID.test(x)) || !/^\d{4}-\d\d-\d\d(_[2-4])?$/.test(String(k))) return { error: 'bad' };
  const base = `attendance/${g}/${k}`;
  const [meta, ticket] = await Promise.all([db.get(base + '/meta'), db.get(`attTickets/${g}/${k}/${tk}`)]);
  if (!meta || meta.open !== true || (meta.closeAt && now >= meta.closeAt)) return { error: 'closed' };
  if (meta.by !== 'name') return { error: 'code_only' };
  if (!ticket || !(ticket.at > now - 300000)) return { error: 'expired' };
  const key = `${g}/${k}/${tk}`;
  const t = await db.tryTicket(key);
  if (t.n > MAX_TRIES * 2) return { error: 'tries' };

  const list = await db.get('groupStudents/' + g);
  let sid = t.sid, n = '';
  if (b.confirm === true) {
    if (!sid || !list?.[sid]) return { error: 'expired' };
    n = String(list[sid].name || '');
  } else {
    if (t.n > MAX_TRIES) return { error: 'tries' };
    const m = findName(list, String(b.name || '').slice(0, 80));
    if (m.many) return { error: 'many' };
    if (!m.sid) return { error: 'none' };
    sid = m.sid; n = m.n!;
  }
  const rec = (await db.get(base + '/rec')) || {};
  if (rec[sid]) return { ok: true, already: true, n, st: rec[sid].st, at: rec[sid].at };
  // Bitta telefondan faqat bitta o'quvchi (ism rejimida do'sti o'rniga belgilashni qiyinlashtiradi)
  if (Object.entries(rec).some(([s, r]: [string, any]) => s !== sid && r && r.dev === dev && r.via === 'qr')) return { error: 'device' };
  if (b.confirm !== true) { await db.setTicket(key, sid); return { ok: true, n }; }
  const st = meta.lateMin != null && now > (meta.startedAt || 0) + meta.lateMin * 60000 ? 'l' : 'p';
  const row = { st, at: now, via: 'qr', nm: true, n, tk, dev };
  if (await db.create(`${base}/rec/${sid}`, row)) return { ok: true, done: true, n, st, at: now };
  const ex = await db.get(`${base}/rec/${sid}`);
  return { ok: true, already: true, n, st: ex?.st, at: ex?.at };
}
