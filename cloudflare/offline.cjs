// Lapa pēc pirmās ielādes atveras bez interneta (03.f). Saliktajā mapē pievieno sw.js ar visu failu sarakstu;
// app/ paliek bez tā, jo no datora (START_WINDOWS) tā strādā bez interneta jau tāpat.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Kamēr ir tīkls, viss nāk no tīkla. Kešatmiņa ir tikai rezerve, un tajā vienmēr ir viena vesela versija.
const worker = (cache, files) => `const CACHE = '${cache}';
const FILES = ${JSON.stringify(files)};
// Cloudflare „/x.html” pāradresē uz „/x”; saglabā zem abām adresēm un bez pāradresācijas pazīmes, citādi lapu nevar atvērt.
const save = async (c, f) => {
  const res = await fetch(new Request(f, { cache: 'reload' }));
  if (!res.ok) throw new Error(f + ': ' + res.status);
  const body = await res.blob();
  const copy = () => new Response(body, { headers: res.headers });
  await c.put(f, copy());
  if (res.redirected) await c.put(res.url, copy());
};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => save(c, f)))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('dryray-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const saved = () => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }));
  e.respondWith((async () => {
    const net = fetch(req);
    // Wi-Fi bez interneta mēdz nevis atteikt, bet klusēt: pēc 5 s ņem saglabāto.
    const slow = new Promise((done) => setTimeout(done, 5000)).then(saved);
    try { return (await Promise.race([net, slow])) || await net; }
    catch (err) { const hit = await saved(); if (hit) return hit; throw err; }
  })());
});
`;
// Telefona pievienošanās lapām (#/savienot/…) visu programmu nelejupielādē: tām internets vajag tāpat.
const register = `<script>if ('serviceWorker' in navigator && !location.hash.startsWith('#/savienot/')) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));</script>\n</body>`;

module.exports = (out) => {
  const index = path.join(out, 'index.html');
  const html = fs.readFileSync(index, 'utf8');
  if (!html.includes('</body>')) throw new Error('index.html: nav atrasts „</body>”');
  fs.writeFileSync(index, html.replace('</body>', register));
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  const files = walk(out).sort();
  const hash = crypto.createHash('sha256');
  for (const f of files) hash.update(path.relative(out, f)).update(fs.readFileSync(f));
  // index.html ir „./”.
  const list = ['./', ...files.map((f) => path.relative(out, f).split(path.sep).join('/')).filter((f) => f !== 'index.html').map((f) => './' + f)];
  fs.writeFileSync(path.join(out, 'sw.js'), worker('dryray-' + hash.digest('hex').slice(0, 10), list));
};
