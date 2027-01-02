// Pārbaude pēc izvietošanas: ADMIN adrese bez Cloudflare Access neko nedod, arī ne ar viltotu galveni.
// Lietojums: node cloudflare/smoke-admin.cjs <ADMIN adrese>
const site = process.argv[2];
const call = (path, options = {}) => fetch(new URL(path, site), { redirect: 'manual', ...options });
const closed = (r) => [403, 503].includes(r.status) || (r.status >= 300 && r.status < 400 && /cloudflareaccess\.com/.test(r.headers.get('location') || ''));

(async () => {
  let last;
  for (let i = 0; i < 12; i++) {
    try {
      const all = [await call('/'), await call('/src/adminMain.js'), await call('/api', { method: 'POST', body: '{"a":"overview"}' }),
        await call('/api', { method: 'POST', headers: { 'cf-access-jwt-assertion': 'a.b.c', 'x-access-email': 'x@example.com' }, body: '{"a":"whoami"}' })];
      last = all.map((r) => r.status);
      if (all.every(closed)) { console.log(`ADMIN adrese slēgta bez Access: ${last.join(' ')}`); return; }
    } catch (error) { last = error.message; }
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.error('ADMIN pārbaude neizdevās:', last);
  process.exit(1);
})();
