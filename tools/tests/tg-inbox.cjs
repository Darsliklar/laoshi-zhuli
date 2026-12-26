// 💬 tools/tg-inbox.ts: imzo, sessiya, admin tekshiruvi, yuborish chegaralari (tarmoqsiz)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ib-')), f = path.join(dir, 'f.ts');
fs.writeFileSync(f, fs.readFileSync(path.join(__dirname, '../tg-inbox.ts'), 'utf8').replace(/^import \{ createClient \}.*$/m, 'const createClient = (...a: any[]) => (globalThis as any).SBX;'));
try { execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', path.join(__dirname, 'tg-inbox.mjs'), f], { stdio: 'inherit' }); } finally { fs.rmSync(dir, { recursive: true }); }
