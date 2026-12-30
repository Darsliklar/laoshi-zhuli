// 🌐 Onlayn mashq imtihoni fayllari: yopiq 'onl-media' ombori, ichida faqat SHIFRLANGAN savol betlari va audio (kalitlar onl_media jadvalida, bo'lim boshlanganda beriladi).
// POST JSON: {op:'files', tok} — o'quvchi, kirgan va rozilik bergan bo'lsa; {op:'mine', pin, id} — testga ruxsati bor laoshi;
//            {op:'put', pin, id, f:[l|r|w|a]} — yuklash havolalari, testni tahrirlay oladigan laoshi; {op:'tidy', pin, id} — jadvalda yo'q eski fayllarni o'chirish.
// Deploy: Supabase'dagi index.ts shu faylni commit SHA bilan import qiladi va Deno.serve((r) => handler(r, deps())) chaqiradi.
const SITE = 'https://darsliklar.github.io', BOX = 'onl-media', ID = /^H[1-6]-[a-z0-9]{2,8}$/, HOUR = 3600;
const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const no = (reason: string, s = 400) => json({ ok: false, reason }, s);
// deno-lint-ignore no-explicit-any
type A = any;
async function links(sb: A, id: string, files: Record<string, { n: string }>) {
  const L = Object.entries(files ?? {}), url: Record<string, string> = {}; if (!L.length) return url;
  const { data, error } = await sb.storage.from(BOX).createSignedUrls(L.map(([, v]) => `${id}/${v.n}`), 3 * HOUR); if (error) throw new Error('sign');
  L.forEach(([k], i) => { if (data[i]?.signedUrl) url[k] = data[i].signedUrl; }); return url;
}
export async function handler(req: Request, sb: A): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return no('method', 405);
  const raw = await req.text(); if (raw.length > 4000) return no('invalid'); let b: A; try { b = JSON.parse(raw); } catch (_) { return no('invalid'); }
  try {
    if (b?.op === 'files') {
      if (!/^[a-f0-9]{64}$/.test(b.tok ?? '')) return no('token', 401); const { data, error } = await sb.rpc('onl_files', { p_tok: b.tok }); if (error) return no('server', 500);
      return data?.id ? json({ ok: true, url: await links(sb, data.id, data.files) }) : no('token', 401);
    }
    if (!['mine', 'put', 'tidy'].includes(b?.op) || !ID.test(b.id ?? '')) return no('invalid'); if (!/^[a-f0-9]{64}$/i.test(b.pin ?? '')) return no('session', 401);
    const { data: ok, error } = await sb.rpc('mock_file_ok', { p_pin: b.pin, p_id: b.id, p_op: b.op === 'mine' ? 'get' : 'put' });
    if (error) return /bad_session/.test(error.message ?? '') ? no('session', 401) : no('server', 500); if (ok !== true) return no('no_access', 403);
    if (b.op === 'put') {
      if (!Array.isArray(b.f) || !b.f.length || b.f.length > 4 || !b.f.every((k: unknown) => typeof k === 'string' && /^[lrwa]$/.test(k))) return no('invalid'); const out: Record<string, A> = {};
      for (const k of new Set(b.f as string[])) { const n = crypto.randomUUID().replace(/-/g, '').slice(0, 16) + '-' + k, { data, error: e } = await sb.storage.from(BOX).createSignedUploadUrl(`${b.id}/${n}`); if (e || !data?.signedUrl) return no('server', 500); out[k] = { n, url: data.signedUrl }; }
      return json({ ok: true, up: out });
    }
    const { data: m } = await sb.from('onl_media').select('files').eq('mock_id', b.id).maybeSingle();
    if (b.op === 'mine') return json({ ok: true, url: await links(sb, b.id, m?.files ?? {}) });
    const keep = new Set(Object.values((m?.files ?? {}) as Record<string, { n: string }>).map((x) => x.n)), { data: all } = await sb.storage.from(BOX).list(b.id, { limit: 200 });
    // 3 soatdan yangi faylga tegilmaydi: boshqa oynada yuklanayotgan yoki imtihonda ochiq turgan bo'lishi mumkin
    const old = (all ?? []).filter((x: A) => !keep.has(x.name) && Date.now() - Date.parse(x.created_at) > 3 * HOUR * 1000).map((x: A) => `${b.id}/${x.name}`); if (old.length) await sb.storage.from(BOX).remove(old);
    return json({ ok: true, n: old.length });
  } catch (_) { return no('server', 500); }
}
