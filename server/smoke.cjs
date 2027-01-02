// Pārbaude pēc izvietošanas: serveris atbild, bez Google pieteikšanās neko nedod, sveša lapa tiek noraidīta.
// Lietojums: node server/smoke.cjs <API adrese> <atļautā lapa>
const [url, site] = process.argv.slice(2);
const origin = new URL(site).origin;
const call = (from, body) => fetch(url, { method: 'POST', headers: { origin: from, 'content-type': 'text/plain' }, body: JSON.stringify(body) });

(async () => {
  let last;
  // Jaunam Worker adrese var sākt atbildēt ar nokavēšanos.
  for (let i = 0; i < 12; i++) {
    try {
      const own = await call(origin, { a: 'me' }), other = await call('https://example.com', { a: 'me' });
      last = [own.status, own.headers.get('access-control-allow-origin'), other.status];
      if (last.join() === [401, origin, 403].join()) {
        // Skaitītāju pārbauda ar neesošu funkciju: datubāzē neko neraksta.
        if ((await call(origin, { a: 'stat', feature: 'nav', version: '0.0.0' })).status === 400) { console.log('API strādā'); return; }
      }
    } catch (error) { last = error.message; }
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.error('API pārbaude neizdevās:', last);
  process.exit(1);
})();
