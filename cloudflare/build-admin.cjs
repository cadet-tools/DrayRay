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
fs.writeFileSync(path.join(out, 'index.html'), page.replace('<html lang="lv"', '<html data-env="test" lang="lv"'));
console.log(`ADMIN sagatavots: ${out}`);
