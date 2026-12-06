// Ma'lumotlar qatlami: hamma narsa shifrlangan holda GitHub repo'da saqlanadi.
import * as V from './vault.js';
import * as G from './github.js';

export const P = {
  config: 'config.json',
  secrets: 'data/secrets.enc',
  settings: 'data/settings.enc',
  templates: 'data/templates.enc',
  queueDir: 'data/queue',
  historyDir: 'data/history',
  mediaDir: 'media',
};

export const uid = (n = 10) => {
  const a = crypto.getRandomValues(new Uint8Array(n));
  return [...a].map((x) => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
};

/** Sahifa manzilidan owner/repo ni taxmin qilish (owner.github.io/repo/) */
export function guessRepo() {
  const h = location.hostname;
  const m = /^([a-z0-9-]+)\.github\.io$/i.exec(h);
  const seg = location.pathname.split('/').filter(Boolean)[0] || '';
  return { owner: m ? m[1] : '', repo: m ? (seg && !seg.includes('.') ? seg : `${m[1]}.github.io`) : '' };
}

async function fetchPublic(path, asBytes) {
  const tries = [new URL(path, location.href).href + `?t=${Date.now()}`];
  const g = guessRepo();
  if (g.owner) tries.push(`https://raw.githubusercontent.com/${g.owner}/${g.repo}/main/kanal/${path}?t=${Date.now()}`);
  for (const u of tries) {
    try {
      const r = await fetch(u, { cache: 'no-store' });
      if (r.ok) return asBytes ? new Uint8Array(await r.arrayBuffer()) : r.json();
    } catch { /* keyingisi */ }
  }
  return null;
}

/** config.json — ochiq (faqat kanal nomi va o'ralgan kalit) */
export async function loadConfig() { return fetchPublic(P.config, false); }

/** secrets.enc — kirishdan keyin (GitHub token hali yo'q, shuning uchun ochiq manzildan) */
export async function loadSecretsPublic() {
  const b = await fetchPublic(P.secrets, true);
  return b ? V.openJSON(b) : null;
}

export async function readEnc(path) {
  const b = await G.readBytes(path);
  return b ? V.openJSON(b) : null;
}

export async function encFile(path, obj) { return { path, bytes: await V.sealJSON(obj) }; }

/** Navbatdagi postlar */
export async function loadQueue() {
  const files = (await G.list(P.queueDir)).filter((f) => f.name.endsWith('.enc'));
  const out = await Promise.all(files.map(async (f) => {
    try { const p = await readEnc(f.path); return p ? { ...p, _path: f.path } : null; } catch (e) { return { id: f.name.replace('.enc', ''), _path: f.path, _broken: e.message }; }
  }));
  return out.filter(Boolean).sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/** Tarix: so'nggi oylar (har yozuv alohida fayl — Actions bilan to'qnashuv bo'lmaydi) */
export async function loadHistory(months = 2) {
  const now = new Date();
  const keys = [];
  for (let i = 0; i < months; i++) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); }
  const lists = await Promise.all(keys.map((k) => G.list(`${P.historyDir}/${k}`)));
  const files = lists.flat().filter((f) => f.name.endsWith('.enc')).sort((a, b) => b.name.localeCompare(a.name)).slice(0, 60);
  const out = await Promise.all(files.map(async (f) => { try { return await readEnc(f.path); } catch { return null; } }));
  return out.filter(Boolean).sort((a, b) => String(b.sent_at).localeCompare(String(a.sent_at)));
}

export function historyFile(entry) {
  const t = new Date(entry.sent_at || Date.now());
  const ym = `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`;
  const stamp = t.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  return `${P.historyDir}/${ym}/${stamp}_${entry.id}_${uid(4)}.enc`;
}

/** Media faylni o'qib, deshifrlash → Blob */
export async function loadMediaBlob(m) {
  const b = await G.readBytes(m.path);
  if (!b) throw new Error(`Media topilmadi: ${m.name}`);
  return new Blob([await V.open(b)], { type: m.mime || 'application/octet-stream' });
}
