// Saliek ADMIN adreses failus (cloudflare/wrangler.admin.json): app/admin.html ar programmas stiliem un moduļiem.
// Lietojums: node cloudflare/build-admin.cjs [mape], noklusējums dist-admin
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'dist-admin'));
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['css', 'src', 'assets']) fs.cpSync(path.join(root, 'app', item), path.join(out, item), { recursive: true });
const page = fs.readFileSync(path.join(root, 'app/admin.html'), 'utf8');
if (!page.includes('<html lang="lv"')) throw new Error('admin.html: nav atrasts <html lang="lv"');
fs.writeFileSync(path.join(out, 'index.html'), page.replace('</body>', `<div style="position:fixed;left:50%;transform:translateX(-50%);top:env(safe-area-inset-top,0px);z-index:99;pointer-events:none;white-space:nowrap;font:600 9px/13px Arial,sans-serif;color:#0a0d0e;background:#ffb020;border-radius:0 0 7px 7px;padding:0 8px">TESTA VIDE · ${require('fs').readFileSync(path.join(__dirname, '../app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1]}</div>\n</body>`));
console.log(`ADMIN sagatavots: ${out}`);
