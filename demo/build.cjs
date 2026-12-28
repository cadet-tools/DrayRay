// Saliek publisko demonstrāciju GitHub Pages: programma no app/ bez izmaiņām, imitēta kamera un norāde „izstrādes demonstrācija”.
// Lietojums: (tests/audits) npm ci, tad  node demo/build.cjs [mape], noklusējums _site
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, '_site'));
const cv = path.join(root, 'tests/audits/node_modules/@techstark/opencv-js');

const edit = (file, pairs) => {
  const f = path.join(out, file);
  let s = fs.readFileSync(f, 'utf8');
  for (const [from, to] of pairs) {
    if (!s.includes(from)) throw new Error(`${file}: nav atrasts „${from}”`);
    s = s.replaceAll(from, to);
  }
  fs.writeFileSync(f, s);
};

fs.rmSync(out, { recursive: true, force: true });
// Tikai tas, ko atver pārlūks; palaišanas skripti un Node.js serveris demonstrācijai nav vajadzīgi.
for (const item of ['index.html', 'projector.html', 'results.html', 'dev.html', 'css', 'src', 'assets', 'targets']) fs.cpSync(path.join(root, 'app', item), path.join(out, item), { recursive: true });
fs.copyFileSync(path.join(root, 'AUTORTIESIBAS.md'), path.join(out, 'AUTORTIESIBAS.md'));

// Mērķu atpazīšana no šīs pašas adreses, lai demonstrācija nav atkarīga no citas vietnes.
fs.mkdirSync(path.join(out, 'vendor'));
fs.copyFileSync(path.join(cv, 'dist/opencv.js'), path.join(out, 'vendor/opencv.js'));
fs.copyFileSync(path.join(cv, 'LICENSE'), path.join(out, 'vendor/opencv-LICENSE.txt'));
edit('src/aruco-opencv.js', [['https://docs.opencv.org/4.x/opencv.js', './vendor/opencv.js']]);

// Marķieru raksti no drukas lapas, lai imitētie mērķi vienmēr sakrīt ar īstajiem.
const markers = fs.readFileSync(path.join(root, 'app/src/targets/markers.js'), 'utf8').match(/export const MARKER_BITS = (\{[\s\S]*?\n\});/)[1];
fs.writeFileSync(path.join(out, 'demo.js'), `window.DEMO_MARKERS = 'app' in document.currentScript.dataset ? ${markers} : null;\n${fs.readFileSync(path.join(__dirname, 'demo.js'), 'utf8')}`);

const style = `<style>:root{--demo-h:26px}
.demo-bar{height:var(--demo-h,26px);display:flex;align-items:center;justify-content:center;padding:0 8px;background:#ffb020;color:#201400;font:500 12px/1 Inter,"Segoe UI",Arial,sans-serif;white-space:pre;overflow:hidden}
@media print{.demo-bar{display:none}}</style>`;
edit('index.html', [
  ['</head>', `  ${style}\n  <script src="./demo.js" data-app></script>\n</head>`],
  ['Programma neielādējās. Palaid START_WINDOWS.bat un atver http://localhost:8000.', 'Demonstrācija neielādējās. Atjauno lapu vai atver to jaunākā pārlūkā.'],
  ['The app did not load. Run START_WINDOWS.bat and open http://localhost:8000.', 'The demo did not load. Reload the page or open it in a newer browser.']
]);
edit('targets/generator.html', [['</head>', `${style}\n<script src="../demo.js"></script>\n</head>`]]);
// Norāde aizņem vienu rindu, tāpēc pilna augstuma ekrāni ir par to zemāki.
for (const css of ['css/app.css', 'css/shell.css', 'css/flow.css']) edit(css, [['100dvh', 'calc(100dvh - var(--demo-h))']]);
// Kešatmiņa: GitHub Pages ļauj pārlūkam failus paturēt 10 minūtes. Bez versijas adresē pēc publicēšanas jaunā lapa
// saņem vecos moduļus un programma neielādējas. Tāpēc katrai salikšanai savas failu adreses.
const stamp = require('crypto').createHash('sha256');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(out).sort();
files.filter((f) => !f.includes(`${path.sep}vendor${path.sep}`)).forEach((f) => stamp.update(fs.readFileSync(f)));
const v = stamp.digest('hex').slice(0, 10);
for (const f of files.filter((n) => /\.(js|html)$/.test(n) && !n.includes(`${path.sep}vendor${path.sep}`))) {
  const s = fs.readFileSync(f, 'utf8');
  const next = f.endsWith('.js')
    ? s.replace(/((?:\bfrom\s*|\bimport\s*\(?\s*)['"])(\.{1,2}\/[^'"?]+\.js)(['"])/g, `$1$2?v=${v}$3`)
    : s.replace(/((?:src|href)=")((?:\.{1,2}\/)?[^":#?]+\.(?:js|css))(")/g, `$1$2?v=${v}$3`);
  if (next !== s) fs.writeFileSync(f, next);
}
console.log(`Demonstrācija sagatavota: ${out}`);
