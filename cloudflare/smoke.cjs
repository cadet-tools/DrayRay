// Izvietotās testa vides pārbaude: bez frāzes nekas nav pieejams; ar frāzi programma atveras un ir īstā (ne imitētā).
// Lietojums: (tests/audits) TEST_PHRASE=… node ../../cloudflare/smoke.cjs <adrese> [commit]
const path = require('path');
const pw = require(path.join(__dirname, '../tests/audits/node_modules/playwright-core'));

const site = process.argv[2].replace(/\/?$/, '/');
const commit = (process.argv[3] || '').slice(0, 7);
// Vienīgā atļautā cita vietne: testa vides DRYRAY API (licences un anonīmie lietojuma skaitītāji).
const API = 'dryray-api-test.cadet-latvia.workers.dev';
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} testa vide | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // Jauna adrese un jauna versija Cloudflare tīklā parādās ar nokavēšanos (pirmoreiz līdz dažām minūtēm), līdz tam atbild 404.
  for (let i = 0; i < 36; i++) {
    const status = await fetch(site, { redirect: 'manual' }).then((r) => r.status, () => 0);
    if (status === 401) break;
    await wait(5000);
  }
  // Negaidītu atbildi (piemēram, 429) izraksta ar galvenēm un saturu, lai redzētu, kurš to sūta un kāpēc.
  // Publiskā adrese rāda, vai ierobežojums skar tikai testa vidi. Pieprasījums ir bez frāzes, noslēpumu tajā nav.
  const describe = async (url) => {
    const r = await fetch(url, { redirect: 'manual' }).catch((e) => ({ error: e.message }));
    if (r.error) return console.log(`INFO ${url} | ${r.error}`);
    const head = ['server', 'cf-ray', 'retry-after', 'content-type', 'cf-mitigated'].map((h) => `${h}=${r.headers.get(h)}`).join(' ');
    const body = (await r.text()).replace(/<(style|script)[\s\S]*?<\/\1>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    console.log(`INFO ${url} | ${r.status} | ${head} | ${body.slice(0, 600)}`);
  };
  if (await fetch(site, { redirect: 'manual' }).then((r) => r.status !== 401, () => true)) {
    await describe(site);
    await describe(site.replace('dryray-tests.', 'dryray.'));
  }
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const c = await b.newContext({ viewport: { width: 1366, height: 768 } });
  for (const p of ['', 'src/version.js', 'vendor/opencv.js', 'targets/generator']) {
    const r = await fetch(site + p, { redirect: 'manual' });
    ok(`bez frāzes slēgts: /${p}`, r.status === 401, r.status);
  }
  const wrong = await c.request.post(site + 'ieeja', { data: { phrase: 'nepareiza-fraze-123' } });
  ok('nepareiza frāze noraidīta', wrong.status() === 403, wrong.status());
  const right = await c.request.post(site + 'ieeja', { data: { phrase: process.env.TEST_PHRASE } });
  ok('pareizā frāze pieņemta', right.status() === 204, right.status());

  const page = await c.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) problems.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => { if (/^http/.test(r.url()) && ![new URL(site).host, API].includes(new URL(r.url()).host)) problems.push(`cita vietne ${r.url()}`); });
  // Uzreiz pēc izvietošanas Cloudflare brīdi var atbildēt ar divu versiju failiem (testa vidē iepriekšējais ir cits PR).
  // Tāpēc lapu ielādē vēlreiz; kļūda, kas paliek pēc minūtes, ir īsta.
  let seen, opened;
  for (let i = 0; ; i++) {
    problems.length = 0;
    await page.goto(site);
    opened = await page.waitForSelector('#setup:not(.hidden)', { timeout: 20000 }).then(() => true, () => false);
    seen = await page.getAttribute('#testBadge', 'data-commit', { timeout: 5000 }).catch(() => null);
    if (opened && !problems.length && (!commit || seen === commit)) break;
    if (i >= 5) break;
    await wait(10000);
  }
  ok('izvietota pareizā versija', !commit || seen === commit, { seen, commit });
  ok('programma atveras', opened, problems);
  ok('bez imitētās demonstrācijas', !await page.$('.demo-bar'));
  // Aprobācijas slēdzis ir programmas augšējā joslā, panelis ir atsevišķa lapa tajā pašā vidē.
  ok('aprobācijas slēdzis augšējā joslā', await page.waitForSelector('.ap-sw', { state: 'attached', timeout: 10000 }).then(() => true, () => false));
  { const r = await c.request.get(`${site}aprobacija/panelis.html`); ok('aprobācijas paneļa lapa', r.status() === 200 && (await r.text()).includes('aprobacija/panel.js'), r.status()); }
  // Secret nolasa, kad darbu ieliek rindā: ja īpašnieka frāzi maina pēc tam, serveris to nepieņem un vajag izvietot vēlreiz.
  if (process.env.OWNER_PHRASE) { const r = await c.request.get(`${site}aprobacija/es`); ok('īpašnieka ieeja ir aktīva', (await r.json().catch(() => ({}))).ready === true, r.status()); }
  // Testa frāze vien nedod tiesības aprobācijas datiem.
  for (const path of ['viss', 'dati?ver=0.0.0', 'defekti']) { const r = await c.request.get(`${site}aprobacija/${path}`); ok(`aprobācijas dati slēgti bez īpašnieka: ${path}`, [403, 503].includes(r.status()), r.status()); }
  ok('nav kļūdu un citu vietņu', !problems.length, problems);
  await b.close();
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.log(`KĻŪDA testa vide | ${e.message}`); process.exit(1); });
