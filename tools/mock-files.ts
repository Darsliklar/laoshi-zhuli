// 📚 Mock test PDFlari: yopiq 'mock-tests' ombori. Yuklash va o'chirish — admin yoki mock_add huquqli laoshi (o'zinikini), olish — mock_file_ok ruxsati bilan (5 daqiqalik havola).
// So'rov: POST ?op=put|get|del&id=H4-01&f=q|t, sarlavha x-lz-pin — Kabinet sessiyasi; put da tana — PDF.
// Deploy: Supabase'dagi index.ts shu faylni commit SHA bilan import qiladi va Deno.serve((r) => handler(r, deps())) chaqiradi.
const SITE = 'https://darsliklar.github.io', MAX = 15 * 1024 * 1024;
const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'content-type,x-lz-pin', 'Access-Control-Allow-Methods': 'POST,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', Vary: 'Origin' };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const no = (reason: string, s = 400) => json({ ok: false, reason }, s);

// deno-lint-ignore no-explicit-any
export async function handler(req: Request, sb: any): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return no('method', 405);
  const q = new URL(req.url).searchParams, op = q.get('op') ?? '', id = q.get('id') ?? '', f = q.get('f') ?? '', pin = req.headers.get('x-lz-pin') ?? '';
  if (!['put', 'get', 'del'].includes(op) || !/^H[1-6]-[a-z0-9]{2,8}$/.test(id) || (op !== 'del' && !['q', 't'].includes(f))) return no('invalid');
  if (!/^[a-f0-9]{64}$/i.test(pin)) return no('session', 401);
  const { data: ok, error } = await sb.rpc('mock_file_ok', { p_pin: pin, p_id: id, p_op: op });
  if (error) return no(/bad_session/.test(error.message ?? '') ? 'session' : 'server', /bad_session/.test(error.message ?? '') ? 401 : 500);
  if (ok !== true) return no('no_access', 403);
  const box = sb.storage.from('mock-tests'), path = `${id}/${f}.pdf`;
  if (op === 'get') {
    const { data, error: e } = await box.createSignedUrl(path, 300);
    return e || !data?.signedUrl ? no('missing', 404) : json({ ok: true, url: data.signedUrl });
  }
  if (op === 'del') { const { error: e } = await box.remove([`${id}/q.pdf`, `${id}/t.pdf`]); return e ? no('server', 500) : json({ ok: true }); }
  if (Number(req.headers.get('content-length') ?? 0) > MAX) return no('too_big', 413);
  const b = new Uint8Array(await req.arrayBuffer());
  if (b.length > MAX) return no('too_big', 413);
  if (b.length < 200 || String.fromCharCode(...b.slice(0, 5)) !== '%PDF-') return no('not_pdf');
  const { error: e } = await box.upload(path, b, { contentType: 'application/pdf', upsert: true });
  return e ? no('server', 500) : json({ ok: true, size: b.length });
}
