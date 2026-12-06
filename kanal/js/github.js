// GitHub REST API: shifrlangan fayllarni o'qish/yozish (bir nechta faylni bitta commit bilan).
import { b64 } from './vault.js';

const API = 'https://api.github.com';
let CFG = { owner: '', repo: '', branch: 'main', token: '' };
// Zhuli ichida panel repo'ning `kanal/` papkasida turadi: hamma yo'llar shu papkaga nisbatan.
export const DIR = 'kanal/';
const fp = (p) => DIR + String(p).replace(/^\/+/, '');
const rp = (p) => (p.startsWith(DIR) ? p.slice(DIR.length) : p);

export function setRepo(c) { CFG = { ...CFG, ...c }; }
export const repoInfo = () => ({ ...CFG, token: undefined });

async function gh(path, opts = {}) {
  if (!CFG.token) throw new Error('GitHub token kiritilmagan');
  const headers = { Authorization: `Bearer ${CFG.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.headers || {}) };
  if (opts.json !== undefined) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(API + path, { method: opts.method || 'GET', headers, body: opts.json !== undefined ? JSON.stringify(opts.json) : undefined, cache: 'no-store' });
  } catch { throw new Error("GitHub'ga ulanib bo'lmadi (internetni tekshiring)"); }
  if (opts.raw && res.ok) return res;
  if (res.status === 204) return null;
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  if (!res.ok) {
    const e = new Error(res.status === 401 ? "GitHub token noto'g'ri yoki muddati o'tgan"
      : res.status === 403 ? `GitHub ruxsat bermadi: ${body?.message || ''}`
      : res.status === 404 ? 'GitHub: topilmadi (repo nomi yoki token huquqlarini tekshiring)'
      : `GitHub xatosi ${res.status}: ${body?.message || ''}`);
    e.status = res.status;
    throw e;
  }
  return body;
}

const R = () => `/repos/${encodeURIComponent(CFG.owner)}/${encodeURIComponent(CFG.repo)}`;
const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');

/** Repo va token huquqlarini tekshirish */
export async function checkRepo() {
  const r = await gh(R());
  if (!r.permissions?.push) throw new Error("Tokenda bu repo'ga yozish huquqi yo'q (Contents: Read and write)");
  return { full: r.full_name, private: r.private, branch: r.default_branch };
}

/** Faylni bayt sifatida o'qish (100 MB gacha). Yo'q bo'lsa — null */
export async function readBytes(path) {
  try {
    const res = await gh(`${R()}/contents/${encPath(fp(path))}?ref=${encodeURIComponent(CFG.branch)}`, { raw: true, headers: { Accept: 'application/vnd.github.raw+json' } });
    return new Uint8Array(await res.arrayBuffer());
  } catch (e) { if (e.status === 404) return null; throw e; }
}

/** Papkadagi fayllar ro'yxati */
export async function list(dir) {
  try {
    const r = await gh(`${R()}/contents/${encPath(fp(dir))}?ref=${encodeURIComponent(CFG.branch)}`);
    return Array.isArray(r) ? r.map((x) => ({ name: x.name, path: rp(x.path), type: x.type, size: x.size })) : [];
  } catch (e) { if (e.status === 404) return []; throw e; }
}

/**
 * Bitta commit: files = [{path, bytes}] (qo'shish/yangilash), remove = [path] (o'chirish).
 * Kimdir (masalan Actions) oraliqda commit qilsa — qayta urinadi.
 */
export async function commit(message, files = [], remove = [], onProgress) {
  const blobs = [];
  let i = 0;
  for (const f of files) {
    onProgress?.(`Yuklanmoqda ${++i}/${files.length}…`);
    const b = await gh(`${R()}/git/blobs`, { method: 'POST', json: { content: b64.from(f.bytes), encoding: 'base64' } });
    blobs.push({ path: fp(f.path), sha: b.sha });
  }
  for (let attempt = 1; attempt <= 5; attempt++) {
    onProgress?.('Saqlanmoqda…');
    const ref = await gh(`${R()}/git/ref/heads/${encodeURIComponent(CFG.branch)}`);
    const head = ref.object.sha;
    const hc = await gh(`${R()}/git/commits/${head}`);
    let rm = remove.filter(Boolean).map(fp);
    if (rm.length) {
      // faqat mavjud fayllarni o'chiramiz (yo'q fayl uchun API xato beradi)
      const tree = await gh(`${R()}/git/trees/${hc.tree.sha}?recursive=1`);
      const have = new Set((tree.tree || []).filter((t) => t.type === 'blob').map((t) => t.path));
      rm = rm.filter((p) => have.has(p));
    }
    const entries = [
      ...blobs.map((b) => ({ path: b.path, mode: '100644', type: 'blob', sha: b.sha })),
      ...rm.map((p) => ({ path: p, mode: '100644', type: 'blob', sha: null })),
    ];
    if (!entries.length) return head;
    const tree = await gh(`${R()}/git/trees`, { method: 'POST', json: { base_tree: hc.tree.sha, tree: entries } });
    const c = await gh(`${R()}/git/commits`, { method: 'POST', json: { message, tree: tree.sha, parents: [head] } });
    try {
      await gh(`${R()}/git/refs/heads/${encodeURIComponent(CFG.branch)}`, { method: 'PATCH', json: { sha: c.sha, force: false } });
      return c.sha;
    } catch (e) {
      if (e.status !== 422 && e.status !== 409) throw e;
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw new Error("Saqlab bo'lmadi: repo bir vaqtda o'zgaryapti, birozdan so'ng qayta urining");
}

/** Publish workflow'ni qo'lda ishga tushirish */
export async function dispatch(workflow, inputs = {}) {
  await gh(`${R()}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`, { method: 'POST', json: { ref: CFG.branch, inputs } });
}

/** Oxirgi workflow ishga tushishlari (holat paneli uchun) */
export async function runs(workflow, n = 5) {
  try {
    const r = await gh(`${R()}/actions/workflows/${encodeURIComponent(workflow)}/runs?per_page=${n}`);
    return r.workflow_runs || [];
  } catch { return []; }
}
