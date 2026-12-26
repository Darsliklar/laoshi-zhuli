// ✍️ QR davomat — «ism bilan» rejimi (yangi guruh uchun): o'quvchi ismini o'zi yozadi. Ro'yxatda bo'lmasa — guruhga qo'shiladi,
// shaxsiy kod oladi va shu darsga belgilanadi; ro'yxatda bo'lsa «Bu sizmi?» deb so'raladi. Mantiq tarmoqsiz, sinovda ham ishlaydi.
// Ro'yxat telefonga hech qachon yuborilmaydi; bor o'quvchining kodi ham qaytarilmaydi — kod faqat yangi qo'shilganga beriladi.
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

/** To'liq bir xil ism (so'z tartibi, apostrof, kirill/lotin farqisiz) */
export function sameName(a: string, b: string): boolean {
  const x = nameKey(a), y = nameKey(b);
  return x.han === y.han && x.lat.length === y.lat.length && x.lat.every((w) => y.lat.includes(w)) && !!(x.han || x.lat.length);
}
/** Ro'yxatga yoziladigan ism: ism va familiya (yoki kamida 2 iyeroglif), faqat harflar. Yaroqsiz bo'lsa ''. */
export function cleanName(raw: unknown): string {
  const n = String(raw ?? '').normalize('NFC').replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, ' ').trim();
  if (n.length > 60 || !/^[\p{L}\p{M}'.()\- ]+$/u.test(n)) return '';
  const words = n.split(/[ ()\-]+/).filter((w) => (w.match(/\p{L}/gu) || []).length > 1);
  if ((n.match(/\p{Script=Han}/gu) || []).length < 2 && words.length < 2) return '';
  return n.split(' ').map((w) => w.replace(/^\p{Ll}/u, (c) => c.toUpperCase())).join(' ');
}
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', IDS = 'abcdefghjkmnpqrstuvwxyz23456789';
const hex = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))));
export const sha = async (t: string) => (await hex(t)).map((b) => b.toString(16).padStart(2, '0')).join('');
/** Bo'sh kod: shared/groups.js freeCode qoidasi — guruhdagi kodlardan ≥3 belgida farq qiladi, tizimda band emas */
async function freeCode(used: string[], db: Db): Promise<string> {
  for (let i = 0, q = 0; i < 400 && q < 20; i++) {
    const c = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => ALPHA[b % 32]).join('');
    if (new Set(c).size < 3 || /(.)\1\1/.test(c) || used.some((o) => [...c].filter((x, j) => x !== o[j]).length < 3)) continue;
    q++; if (await db.get('codes/' + await sha('code:' + c)) === null) return c;
  }
  throw new Error('code');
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
  /** Bir nechta yo'lni birdan yozadi */
  update: (paths: Record<string, unknown>) => Promise<void>;
  /** Chiptadagi urinishni hisoblaydi: {n, sid} */
  tryTicket: (key: string) => Promise<{ n: number; sid: string | null }>;
  setTicket: (key: string, sid: string) => Promise<void>;
};
export const MAX_TRIES = 8, MAX_NEW = 60;
const ID = /^[A-Za-z0-9_-]{3,40}$/;

/** {g, k, tk, dev} va: {name} — ismni qidiradi; {confirm:true} — topilgan o'quvchini belgilaydi; {add:true, name} — yangi o'quvchi. */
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
  if (t.n > MAX_TRIES * 2 || (b.confirm !== true && b.add !== true && t.n > MAX_TRIES)) return { error: 'tries' };

  const list: Record<string, any> = (await db.get('groupStudents/' + g)) || {};
  const rec: Record<string, any> = (await db.get(base + '/rec')) || {};
  const live = Object.fromEntries(Object.entries(list).filter(([, s]) => s && !s.frozen));
  // Bitta telefondan faqat bitta o'quvchi (do'sti o'rniga belgilashni qiyinlashtiradi)
  const other = (sid: string) => Object.entries(rec).some(([s, r]) => s !== sid && r && r.dev === dev && r.via === 'qr');
  const st = meta.lateMin != null && now > (meta.startedAt || 0) + meta.lateMin * 60000 ? 'l' : 'p';

  if (b.add === true) {
    const d = await hex('att:' + key), sid = Array.from(d.slice(0, 10), (x) => IDS[x % IDS.length]).join('');   // chiptaga bog'liq: qayta so'rov ikkinchi o'quvchi yaratmaydi
    if (list[sid] && rec[sid]?.dev === dev) return { ok: true, done: true, added: true, n: list[sid].name, st: rec[sid].st, at: rec[sid].at, code: list[sid].code };
    const n = cleanName(b.name);
    if (!n) return { error: 'full_name' };
    const twin = Object.values(list).find((s) => s && sameName(String(s.name || ''), n));
    if (twin) return { error: twin.frozen ? 'frozen' : 'same' };
    if (other(sid)) return { error: 'device' };
    if (Object.values(rec).filter((r) => r && r.nw).length >= MAX_NEW) return { error: 'full' };
    if (!(await db.get('groups/' + g))) return { error: 'closed' };
    const code = await freeCode(Object.values(list).map((s) => String(s?.code || '')), db);
    await db.update({
      [`groupStudents/${g}/${sid}`]: { name: n, code, addedAt: now, self: true },
      [`roster/${g}/${await sha(g + ':' + code)}`]: { s: sid, n },
      [`codes/${await sha('code:' + code)}`]: { g },
      [`${base}/rec/${sid}`]: { st, at: now, via: 'qr', nm: true, nw: true, n, tk, dev },
      [`logs/qr_${sid}`]: { at: now, action: 'group.students', byUid: '', byName: 'QR · ' + n, byEmail: '', targetName: String((await db.get(`groups/${g}/name`)) || ''), groupId: g, note: '+1 · QR · ' + n },
    });
    return { ok: true, done: true, added: true, n, st, at: now, code };
  }

  let sid = t.sid, n = '';
  if (b.confirm === true) {
    if (!sid || !live[sid]) return { error: 'expired' };
    n = String(live[sid].name || '');
  } else {
    const m = findName(live, String(b.name || '').slice(0, 80)), fresh = cleanName(b.name);
    if (m.many) return { many: true, new: fresh };
    if (!m.sid) return fresh ? { new: fresh } : { error: 'full_name' };
    sid = m.sid; n = m.n!;
  }
  if (rec[sid]) return { ok: true, already: true, n, st: rec[sid].st, at: rec[sid].at };
  if (other(sid)) return { error: 'device' };
  if (b.confirm !== true) { await db.setTicket(key, sid); return { ok: true, n, new: sameName(n, String(b.name)) ? '' : cleanName(b.name) }; }
  if (await db.create(`${base}/rec/${sid}`, { st, at: now, via: 'qr', nm: true, n, tk, dev })) return { ok: true, done: true, n, st, at: now };
  const ex = await db.get(`${base}/rec/${sid}`);
  return { ok: true, already: true, n, st: ex?.st, at: ex?.at };
}
