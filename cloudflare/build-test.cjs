// Saliek Cloudflare vidi: īstā programma no app/ ar īstu kameru, mērķu atpazīšana no tās pašas adreses.
// Lietojums: (tests/audits) npm ci, tad  node cloudflare/build-test.cjs [mape], noklusējums dist-test (testa vide ar zīmi)
// vai  node cloudflare/build-test.cjs _site --publiska  (publiskā vide, bez testa zīmes)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'dist-test'));
const publiska = process.argv.includes('--publiska');
const cv = path.join(root, 'tests/audits/node_modules/@techstark/opencv-js');

const edit = (file, from, to) => {
  const f = path.join(out, file);
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes(from)) throw new Error(`${file}: nav atrasts „${from}”`);
  fs.writeFileSync(f, s.replaceAll(from, to));
};

fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'projector.html', 'results.html', 'dev.html', 'css', 'src', 'assets', 'targets']) fs.cpSync(path.join(root, 'app', item), path.join(out, item), { recursive: true });
fs.copyFileSync(path.join(root, 'AUTORTIESIBAS.md'), path.join(out, 'AUTORTIESIBAS.md'));
// Jāņa progresa un plāna lapa (progress/README.md): tikai testa vidē, atsevišķa no programmas.
fs.cpSync(path.join(root, 'progress'), path.join(out, 'progress'), { recursive: true });
edit('index.html', '</head>', '<script src="progress/redirect.js"></script></head>');
// Aprobācijas režīms (aprobacija/): tikai testa vidē. Pieliek slēdzi augšējā joslā; panelis ir atsevišķs logs aprobacija/panelis.html.
if (!publiska) {
  fs.cpSync(path.join(root, 'aprobacija'), path.join(out, 'aprobacija'), { recursive: true });
  edit('index.html', '<head>', '<head><script src="./aprobacija/start.js"></script>');
}
fs.mkdirSync(path.join(out, 'vendor'));
fs.copyFileSync(path.join(cv, 'dist/opencv.js'), path.join(out, 'vendor/opencv.js'));
fs.copyFileSync(path.join(cv, 'LICENSE'), path.join(out, 'vendor/opencv-LICENSE.txt'));
edit('src/aruco-opencv.js', 'https://docs.opencv.org/4.x/opencv.js', './vendor/opencv.js');

// Vides žetons pie logo (app/css/env.css): vidi ieraksta būve, pirmkodā tās nav (lokālā). Testa vidē paliek arī neredzams
// #testBadge ar versiju un commit: to lasa aprobācija, izstrādātāja režīms un izvietošanas pārbaude.
const version = fs.readFileSync(path.join(root, 'app/src/version.js'), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
const commit = (process.env.GITHUB_SHA || 'local').slice(0, 7);
for (const page of ['index.html', 'projector.html', 'results.html']) edit(page, '<html lang="lv"', `<html data-env="${publiska ? 'public' : 'test'}" lang="lv"`);
for (const page of publiska ? [] : ['index.html', 'results.html']) edit(page, '</body>', `<div id="testBadge" data-commit="${commit}" hidden>TESTA VIDE · ${version}</div>\n</body>`);
// DRYRAY API (10. posms): tikai testa vidē testa serveris un tā publiskā atslēga (nav noslēpums). Publiskajā būvē abi paliek tukši.
if (!publiska) edit('src/access/config.js', "LICENCE_URL = ''", "LICENCE_URL = 'https://dryray-api-test.cadet-latvia.workers.dev/api'");
if (!publiska) edit('src/access/config.js', "LICENCE_PUBLIC_KEY = ''", "LICENCE_PUBLIC_KEY = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA1GdHyhBYiw/iNjuCLj1FLIrwaO8zJxpnA7B/4vDkg0P+Hl3jyFbBSKu0PANZT+M+zq35r3a/vPtIZXKQX3ZjtS1m1QZNNIw6e+icvF0GuAABb4m0xOKScqLVIOyZQHfPAr+bIDx2K84L1xUpTv4iQaSG/qwxe/wcfd2SGbfu1ejj6GFdRF2qslQOT85ON7x4+gaogztoawCbJ+bDaJV/7hDWisTDYSpS3JZFPEQMS0XOrWXF0XUbhlIJyZD720yUNVE4kg1WbFuDJE+SAMWSRT+7FfcJ0O3vZRQt4Ln83oLhHZGYPtiX/LaZLiE7qw+kNvKpnm5TnyFhoZfL/iwhuwIDAQAB'");

if (!publiska) edit('src/access/config.js', 'LICENCE_ENFORCE = false', 'LICENCE_ENFORCE = true');

// Darbam bez interneta (03-15): visi programmas faili pārlūka kešā. Progresa lapa un aprobācija bez interneta nav vajadzīgas.
const files = ['index.html', 'projector.html', 'results.html', 'css', 'src', 'assets', 'targets', 'vendor'].flatMap(function list(item) {
  const full = path.join(out, item);
  return fs.statSync(full).isDirectory() ? fs.readdirSync(full).flatMap((name) => list(`${item}/${name}`)) : [item];
}).filter((f) => !f.endsWith('.md'));
const sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
const stamp = require('crypto').createHash('sha256').update(sw);
for (const f of files) stamp.update(f).update(fs.readFileSync(path.join(out, f)));
fs.writeFileSync(path.join(out, 'sw.js'), sw.replace('__BUILD__', stamp.digest('hex').slice(0, 16)).replace('__FILES__', () => JSON.stringify(files)));
for (const page of ['index.html', 'projector.html', 'results.html']) edit(page, '</body>', "<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.error);</script>\n</body>");

console.log(`${publiska ? 'Publiskā' : 'Testa'} vide sagatavota: ${out} (${version}, ${commit})`);
