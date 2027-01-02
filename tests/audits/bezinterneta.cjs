// 03-15: izvietotās programmas lapa pēc pirmās ielādes atveras bez interneta. Būvē publisko vidi pagaidu mapē,
// pasniedz ar pāradresāciju kā Cloudflare („lapa.html” → „lapa”) un tad izslēdz serveri. IMITĒTA kamera.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lib.cjs');
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} bezinterneta | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dryray-sw-'));
  execFileSync(process.execPath, [path.join(__dirname, '../../cloudflare/build-test.cjs'), dir, '--publiska'], { stdio: 'ignore' });
  const server = http.createServer((req, res) => {
    let name = decodeURIComponent(req.url.split('?')[0]).slice(1);
    if (name.endsWith('.html')) { res.writeHead(307, { location: '/' + name.replace(/(index)?\.html$/, '') }); return res.end(); }
    name ||= 'index.html';
    const file = [name, `${name}.html`].map((f) => path.join(dir, f)).find((f) => f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const b = await L.launch();
  const c = await L.ctx(b, { width: 390, height: 844 });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base);
  await p.waitForSelector('#boot', { state: 'detached' });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  await p.reload();
  await p.waitForSelector('#boot', { state: 'detached', timeout: 20000 });
  const home = await p.waitForSelector('#setup [data-role=solo]', { state: 'visible', timeout: 15000 }).then(() => true, () => false);
  ok('bez servera sākumlapa atveras pēc pārlādes', home, errs);
  await p.click('#setup [data-role=solo]');
  const cv = await p.waitForFunction(() => window.cv?.Mat || window.cv?.aruco || window.cv?.getPredefinedDictionary, null, { timeout: 60000 }).then(() => true, () => false);
  ok('mērķa atpazīšanas bibliotēka ielādējas bez interneta', cv, await p.evaluate(() => typeof window.cv));
  for (const page of ['results.html', 'projector']) {
    const q = await c.newPage();
    q.on('pageerror', (e) => errs.push(e.message));
    const shown = await q.goto(base + page).then((r) => r.status(), (e) => e.message);
    ok(`bez interneta atveras ${page}`, shown === 200, shown);
    await q.close();
  }
  ok('lapas kļūdu nav', !errs.length, errs);
  await b.close();
  fs.rmSync(dir, { recursive: true, force: true });
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA ${e.stack}`); process.exit(1); });
