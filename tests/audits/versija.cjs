// Versijas numuram visur jāsakrīt: version.js, package.json, package-lock.json, CHANGELOG.md, README.md.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const v = read('app/src/version.js').match(/APP_VERSION = '([^']+)'/)[1];
const lock = JSON.parse(read('app/package-lock.json'));
const found = {
  'app/package.json': JSON.parse(read('app/package.json')).version,
  'app/package-lock.json': lock.version,
  'app/package-lock.json (packages)': lock.packages[''].version,
  'CHANGELOG.md': (read('CHANGELOG.md').match(/^## \[([^\]]+)\]/m) || [])[1],
  'README.md': (read('README.md').match(/Aktīvā versija: ([\d.]+)/) || [])[1]
};
let bad = 0;
for (const [f, x] of Object.entries(found)) if (x !== v) { bad = 1; console.log(`KĻŪDA ${f}: ${x}, jābūt ${v}`); }
if (!bad) console.log(`OK versija ${v} sakrīt visur`);
process.exit(bad);
