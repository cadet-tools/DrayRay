// Saliek privāto testa vidi: īstā programma no app/ ar īstu kameru, mērķu atpazīšana no tās pašas adreses.
// Lietojums: (tests/audits) npm ci, tad  node cloudflare/build-test.cjs [mape], noklusējums dist-test
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'dist-test'));
const cv = path.join(root, 'tests/audits/node_modules/@techstark/opencv-js');

const edit = (file, from, to) => {
  const f = path.join(out, file);
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes(from)) throw new Error(`${file}: nav atrasts „${from}”`);
  fs.writeFileSync(f, s.replaceAll(from, to));
};

fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'css', 'src', 'assets', 'targets']) fs.cpSync(path.join(root, 'app', item), path.join(out, item), { recursive: true });
fs.copyFileSync(path.join(root, 'AUTORTIESIBAS.md'), path.join(out, 'AUTORTIESIBAS.md'));
fs.mkdirSync(path.join(out, 'vendor'));
fs.copyFileSync(path.join(cv, 'dist/opencv.js'), path.join(out, 'vendor/opencv.js'));
fs.copyFileSync(path.join(cv, 'LICENSE'), path.join(out, 'vendor/opencv-LICENSE.txt'));
edit('src/aruco-opencv.js', 'https://docs.opencv.org/4.x/opencv.js', './vendor/opencv.js');

// Maza zīme stūrī, lai testa vidi nesajauc ar publisko. Izkārtojumu tā nemaina.
const version = fs.readFileSync(path.join(root, 'app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
const commit = (process.env.GITHUB_SHA || 'local').slice(0, 7);
edit('index.html', '</body>', `<div id="testBadge" data-commit="${commit}" style="position:fixed;left:4px;bottom:2px;z-index:99;pointer-events:none;font:10px/1 Arial,sans-serif;color:#ffb020;opacity:.8">TESTA VIDE · TEST · ${version} · ${commit}</div>\n</body>`);
require('./offline.cjs')(out);
console.log(`Testa vide sagatavota: ${out} (${version}, ${commit})`);
