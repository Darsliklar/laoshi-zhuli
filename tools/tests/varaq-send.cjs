// 📤 tools/varaq-send.ts (tarmoqsiz)
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vs-')), f = path.join(dir, 'f.ts'); fs.copyFileSync(path.join(__dirname, '../varaq-send.ts'), f);
try { execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', path.join(__dirname, 'varaq-send.mjs'), f], { stdio: 'inherit' }); } finally { fs.rmSync(dir, { recursive: true }); }
