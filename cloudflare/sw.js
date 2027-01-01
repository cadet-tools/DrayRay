// Programma atveras un strādā bez interneta (03-15). Failu sarakstu un būves numuru ieraksta build-test.cjs.
// Ar internetu vienmēr ņem no tīkla, tāpēc jauna versija ir redzama uzreiz; saglabāto lieto tikai, ja tīkls neatbild.
const BUILD = '__BUILD__';
const FILES = __FILES__;
const CACHE = `dryray-${BUILD}`;
const scope = new URL('./', self.location.href).pathname;

// Cloudflare „lapa.html” pāradresē uz „lapa”, tāpēc abas adreses ir viens ieraksts.
const keyOf = (path) => {
  const name = decodeURIComponent(path.slice(scope.length)) || 'index.html';
  return [name, `${name}.html`].find((f) => FILES.includes(f)) || null;
};
// Pāradresētu atbildi pārlūks lapas atvēršanai nepieņem.
const plain = async (response) => (response.redirected ? new Response(await response.blob(), { status: response.status, headers: response.headers }) : response);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const file of FILES) {
      const response = await fetch(new Request(scope + file, { cache: 'reload' }));
      if (!response.ok) throw new Error(`${file}: ${response.status}`);
      await cache.put(scope + file, await plain(response));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('dryray-') && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(scope)) return;
  // Kas prasa tikai svaigu atbildi (jaunas versijas pārbaude), nedrīkst saņemt saglabāto.
  if (event.request.cache === 'no-store') return;
  const file = keyOf(url.pathname);
  if (!file) return;
  event.respondWith((async () => {
    try {
      return await fetch(event.request);
    } catch (error) {
      const saved = await (await caches.open(CACHE)).match(scope + file);
      if (saved) return saved;
      throw error;
    }
  })());
});
