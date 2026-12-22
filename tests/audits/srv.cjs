// Testa serveris: katra saglabātā versija savā portā. Palaid: node srv.cjs
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const V = {
  8100: 'legacy/P0_cadet_ekrana_spele', 8101: null, 8103: 'legacy/P3_laserrange',
  8104: 'legacy/P4_aruco_node_start', 8105: 'legacy/V2_multi_savejs', 8106: 'legacy/V3_IR',
  8107: 'legacy/V4_IR', 8108: 'legacy/V5_IR', 8109: 'legacy/D1_dryray_pirmais_dizains',
  8110: 'legacy/D2_dryray_sunu_izvelne', 8111: 'app'
};
const flat = { '/lazertesteris.html': 'legacy/P1_lazertesteris', '/treninsapp.html': 'legacy/P2_treninsapp' };
const M = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
for (const [port, dir] of Object.entries(V)) {
  http.createServer((q, a) => {
    let u;
    try { u = decodeURIComponent(q.url.split('?')[0]); } catch (_) { a.writeHead(400).end(); return; }
    if (u === '/') u = '/index.html';
    const base = path.join(root, dir || flat[u] || 'nav');
    const f = path.join(base, u);
    if (!f.startsWith(base + path.sep)) { a.writeHead(403).end(); return; }
    fs.readFile(f, (e, d) => {
      if (e) { a.writeHead(404).end(); return; }
      a.writeHead(200, { 'Content-Type': M[path.extname(f)] || 'application/octet-stream' }); a.end(d);
    });
  }).listen(Number(port), '127.0.0.1');
}
console.log('Porti 8100-8111 gatavi');
