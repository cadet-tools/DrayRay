// Licenču sarakstam jāatbilst projektam: katrs resurss, fonts, bibliotēka un ārējā adrese ir docs/DRAYRAY_LICENCES.md.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const files = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const doc = read('docs/DRAYRAY_LICENCES.md');
let bad = 0;
const ok = (name, list) => { if (list.length) bad++; console.log(`${list.length ? 'KĻŪDA' : 'OK  '} licences | ${name}${list.length ? ' | ' + list.join('; ') : ''}`); };

ok('katrs programmas resurss ir sarakstā', files('app/assets').map((f) => path.basename(f)).filter((f) => !doc.includes(f)));
ok('katrs dizaina fails ir sarakstā', files('design').map((f) => f.replace('design/', '')).filter((f) => !doc.includes(f)));
const deps = Object.entries(JSON.parse(read('tests/audits/package-lock.json')).packages).filter(([k]) => k);
ok('katra testu bibliotēka ir sarakstā ar pareizu licenci', deps.map(([k, v]) => [k.replace(/^.*node_modules\//, ''), v.license])
  .filter(([n, lic]) => !doc.split('\n').some((l) => l.includes(n) && l.includes(lic))).map((x) => x.join(' ')));
const appDeps = Object.keys(JSON.parse(read('app/package-lock.json')).packages).filter(Boolean);
ok('programmai nav npm atkarību', appDeps);
const code = files('app').filter((f) => /\.(html|css|js|cjs)$/.test(f)).map(read).join('\n');
const urls = [...new Set(code.match(/https:\/\/[\w.-]+\.\w+/g) || [])];
ok('katra ārējā adrese ir sarakstā', urls.filter((u) => !doc.includes(u)));
process.exit(bad ? 1 : 0);
