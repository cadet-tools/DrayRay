const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = Number(process.argv[2]) || 8000;
// Parasti programma redzama tikai saja datora. Ar vardu "tikls" to var atvert ari planseti vai
// tafele taja pasa Wi-Fi; der tikai izglitibas rezimam, jo kamerai parluks prasa localhost vai HTTPS.
const shared = process.argv[3] === 'tikls';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent(req.url.split('?')[0]);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Nederiga adrese');
    return;
  }
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.normalize(path.join(root, reqPath));

  if (!filePath.startsWith(root + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Fails nav atrasts');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': mime[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Ports ${port} jau ir aiznemts. Aizver iepriekso servera logu un megini velreiz.`);
  } else {
    console.error('Servera kluda:', err.message);
  }
  process.exit(1);
});

server.listen(port, shared ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`DrayRay darbojas: http://localhost:${port}`);
  if (shared) {
    Object.values(os.networkInterfaces()).flat()
      .filter((a) => a.family === 'IPv4' && !a.internal)
      .forEach((a) => console.log(`Citas ierices saja tikla: http://${a.address}:${port}`));
    console.log('Lieto tikai uzticama tikla.');
  }
  console.log('Lai apturetu, nospied Ctrl+C.');
});
