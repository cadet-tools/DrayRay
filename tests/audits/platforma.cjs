// 0.18.0 produkta platforma: BOOT, augšējā josla un izvēlne, lapas, kontu saskarne, kājene un ekrānu izmēri.
// Lietojums: node platforma.cjs <ports> <grupa> [platumi]. Ierīces ir emulētas, kamera imitēta.
const L = require('./lib.cjs');
const axe = require('axe-core').source;
const [port, grp, part] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const base = `http://127.0.0.1:${port}/`;
// Sānu izvēlnes adreses katrā vidē (maketi 14 un 19).
const PROGRAM = ['merki', 'savienot', 'kas', 'projektors', 'konts', 'iestatijumi', 'atbalsts', 'par'];
const NAV = {
  solo: ['celvedis', '', 'vingrinajumi', 'pamatkurss', 'progress', 'apmaciba', 'duelis', 'studio', 'aprikojums', ...PROGRAM],
  instructor: ['celvedis', '', 'nodarbiba', 'vingrinajumi', 'dalibnieki', 'rezultati', 'aprikojums', 'drosiba', 'apmaciba', 'studio', ...PROGRAM]
};
const MENU = ['', 'kas', 'vingrinajumi', 'iestatijumi'];
const PAGES = ['demo', 'celvedis', 'instrukcija', 'par', 'atbalsts', 'privatums', 'noteikumi', 'pieteikties', 'konts', 'konts-privatums', 'piekluve', 'abonementi'];

async function open(b, route = '', { vp = { width: 1366, height: 768 }, motion, watch } = {}) {
  const c = await L.ctx(b, vp);
  if (watch) await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const i = document.querySelector('#intro:not(.hidden) img'); window.__anim = i && getComputedStyle(i).animationName; }));
  await c.addInitScript(() => {
    let since = null;
    new MutationObserver(() => {
      const i = document.querySelector('#intro:not(.hidden)');
      if (i && since === null) since = performance.now();
      if (since !== null && window.__bootMs === undefined && !document.getElementById('intro')) window.__bootMs = Math.round(performance.now() - since);
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  });
  const p = await c.newPage();
  if (motion) await p.emulateMedia({ reducedMotion: motion });
  p.setDefaultTimeout(8000);
  p.errs = [];
  p.outside = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(base)) p.outside.push(r.url()); });
  await p.goto(base + (route ? `#/${route}` : ''));
  await p.waitForSelector('#appbar', { state: 'attached' });
  await p.waitForSelector('#boot', { state: 'detached' });
  return p;
}
const home = (p) => p.waitForSelector('#intro', { state: 'detached' });
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const route = (p) => p.evaluate(() => location.hash);
const active = (p) => p.evaluate(() => document.activeElement.id || document.activeElement.getAttribute('data-route'));
// Izvēlne ir sākumlapās; citās lapās vispirms „Uz sākumu”.
const toHome = async (p) => { if (await p.isVisible('#backHome')) await p.click('#backHome'); };
const viaMenu = async (p, r) => { await toHome(p); await p.click('#menuBtn'); await p.click(`#navDlg a[data-route="${r}"]`); };
const atHome = async (b, opts) => { const p = await open(b, '', opts); await home(p); await L.enter(p); return p; };
const page = (p, r) => p.waitForSelector(`#info[data-route="${r}"]:not(.hidden)`);
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);
const timed = async (p) => { const t = Date.now(); await home(p); return Date.now() - t; };
const shownFor = async (p) => { await home(p); return p.evaluate(() => window.__bootMs); };

const G = {
  async boot(b) {
    const p = await open(b);
    ok('BOOT rāda oriģinālo logotipu', await p.isVisible('#intro img') && /assets\/dryray-logo\.png$/.test(await p.getAttribute('#intro img', 'src')));
    ok('BOOT nav „Izlaist” pogas', !(await p.$('#intro button')));
    ok('kamēr tas redzams, zem tā neko nevar nospiest', await p.evaluate(() => ['appbar', 'setup', 'foot'].every((id) => document.getElementById(id).inert)));
    const ms = await shownFor(p);
    ok('animācija ilgst apmēram 3 s', ms > 2800 && ms < 4500, `${ms} ms`);
    ok('pirmajā reizē pēc tam jautā „Kas trenējas?”, bez paneļiem un izvēlnes', await p.isVisible('[data-role=solo]') && await p.isVisible('[data-role=instructor]') && !(await p.isVisible('#detail')) && !(await p.isVisible('#settingsPanel')) && !(await p.isVisible('#navDlg')));
    ok('fokuss uz jautājumu', await active(p) === 'whoTitle', await active(p));
    noErrors(p);
    for (const [how, act] of [['Esc', (q) => q.keyboard.press('Escape')], ['Enter', (q) => q.keyboard.press('Enter')], ['klikšķi', (q) => q.mouse.click(20, 200)]]) {
      const q = await open(b); await act(q);
      ok(`izlaižama ar ${how}`, await timed(q) < 700 && await q.isVisible('#setup') && !(await q.isVisible('#app')));
    }
    // Animācijas stāvokli nolasa brīdī, kad lapa ir gatava, pirms īsais BOOT paguvis pazust.
    const r = await open(b, '', { motion: 'reduce', watch: true });
    ok('samazinātas kustības režīmā nekas nekustas', await r.evaluate(() => window.__anim) === 'none', await r.evaluate(() => window.__anim));
    const short = await shownFor(r); ok('samazinātas kustības režīmā arī apmēram 3 s', short > 2800 && short < 4500, `${short} ms`);
    const d = await open(b, 'par');
    ok('tieša saite atveras bez animācijas', !(await d.$('#intro')) && await d.isVisible('#info'));
    const x = await open(b, 'nav-tadas'); await home(x);
    ok('nezināma adrese ved uz sākumu', await x.isVisible('[data-role=solo]'));
  },

  async navigacija(b) {
    const p = await atHome(b);
    for (const role of ['instructor', 'solo']) {
      if (role === 'solo') { await viaMenu(p, 'kas'); await p.click('[data-role=solo]'); }
      await p.click('#menuBtn');
      const routes = await p.$$eval('#navDlg a', (l) => l.map((a) => a.dataset.route));
      ok(`${role}: izvēlnes sadaļas paredzētajā secībā`, routes.join() === NAV[role].join(), routes);
      ok(`${role}: izglītības izvēlnē nav`, !routes.includes('izglitiba'));
      await p.keyboard.press('Escape');
      ok(`${role}: Esc aizver un atgriež fokusu`, !(await p.isVisible('#navDlg')) && await active(p) === 'menuBtn', await active(p));
      for (const r of NAV[role].filter((x) => x !== 'drosiba')) {
        await viaMenu(p, r);
        ok(`${role}: izvēlne atver „${r || 'sākums'}”`, await route(p) === (r ? `#/${r}` : '') && !(await p.isVisible('#navDlg'))
          && await p.getAttribute(`#navDlg a[data-route="${r}"]`, 'aria-current') === 'page', await route(p));
        if (r === 'kas') await p.click(`[data-role=${role}]`); else await toHome(p);
      }
    }
    await viaMenu(p, 'kas'); await p.click('[data-role=instructor]');
    await viaMenu(p, 'atbalsts'); await page(p, 'atbalsts');
    await p.goBack(); await p.waitForSelector('#homeInstr:visible'); ok('pārlūka „Atpakaļ” ved uz iepriekšējo ekrānu', await route(p) === '', await route(p));
    await p.click('#homeInstr a[href="#/dalibnieki"]');
    ok('šūna atver tikai savu lapu', await route(p) === '#/dalibnieki' && await p.isVisible('#regBox') && !(await p.isVisible('#prepSteps')));
    await p.click('.brand'); await p.waitForSelector('#homeInstr:visible');
    ok('logotips ved uz sākumu', await route(p) === '' && !(await p.isVisible('#detail')));

    // Sērijas laikā josla un izvēlne ir tā pati, bet iziešana pārjautā.
    await p.evaluate((u) => window.__sim.load(u, [{ x: 420, y: 20, w: 400 }]), L.sheets.slice(0, 1));
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await L.start(p);
    await p.waitForFunction(() => /^Gatavs/.test(document.querySelector('.phase')?.textContent));
    ok('treniņā ir savs virsraksts, kopējās joslas un kājenes nav', !(await p.isVisible('#appbar')) && !(await p.isVisible('#foot')) && await p.isVisible('#appTitle'));
    await p.click('#startAllBtn'); await p.waitForFunction(() => /^Šauj/.test(document.querySelector('.phase').textContent));
    await p.click('#app .brand');
    await p.waitForSelector('#confirmDlg[open]'); ok('sērijas laikā logotips pārjautā', true);
    await p.click('#confirmCancel'); ok('„Atcelt” paliek treniņā', await p.isVisible('#app') && /^Šauj/.test(await text(p, '.phase')));
    await p.click('#app .brand'); await p.click('#confirmOk'); await p.waitForSelector('#setup:not(.hidden)');
    ok('apstiprinot logotips beidz treniņu un izslēdz kameru', await p.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    await p.goBack(); await p.waitForTimeout(200); ok('„Atpakaļ” neatver aizvērto treniņu', !(await p.isVisible('#app')));
    noErrors(p);
  },

  async valodas(b) {
    const p = await open(b, 'par');
    for (const r of PAGES) {
      await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r);
      const lv = await text(p, '#info main');
      await L.lang(p, 'en');
      const en = await text(p, '#info main');
      const left = en.replace(/Jānis/g, '').match(/\S*[āčēģīķļņšūž]\S*/gi);
      ok(`„${r}”: abās valodās, angļu tekstā nav latviešu vārdu`, lv.length > 30 && en.length > 30 && lv !== en && !left, left || [lv.length, en.length]);
      await L.lang(p, 'lv');
    }
    await L.lang(p, 'en'); await p.reload();
    ok('valoda saglabājas', await p.getAttribute('html', 'lang') === 'en');
    noErrors(p);
  },

  async konti(b) {
    const p = await atHome(b);
    await viaMenu(p, 'konts'); await page(p, 'konts');
    const links = () => p.$$eval('#infoBody a[data-route]', (l) => l.map((a) => a.dataset.route).join());
    ok('bez konta: pieslēgšanās, nevis tukša konta lapa', !!(await p.$('#signIn')) && !(await p.$('#profileForm')) && !(await p.$('#infoBody dl')) && await links() === 'noteikumi,privatums,konts-privatums,piekluve', await links());
    await p.click('#infoBody a[data-route=piekluve]'); await page(p, 'piekluve');
    ok('piekļuves statuss bez konta', /bez konta/.test(await text(p, '#accessNow')) && await p.$$eval('#infoBody tbody tr', (l) => l.length) === 5);
    await p.evaluate(() => { location.hash = '#/konts'; }); await page(p, 'konts');

    // Pieteikta lietotāja skatu pārbauda ar testa sniedzēju. Programmā ir Google sniedzējs, bet neviens nav pieteicies.
    ok('programmā ir Google sniedzējs, neviens nav pieteicies', await p.evaluate(async () => { const a = (await import('/src/account/auth.js')); return !!a.authProvider()?.driveToken && a.currentUser() === null; }));
    await p.evaluate(async () => {
      let user = { name: '<b>Testa lietotājs</b>', email: 'tests@example.com' };
      (await import('/src/account/auth.js')).setAuthProvider({ user: () => user, signOut: async () => { user = null; } });
    });
    const cards = () => p.$$eval('.account-card:not(.account-nav)', (l) => l.map((x) => x.id).join());
    await p.waitForSelector('#cardAccount');
    ok('pieteikts: pārskata bloki', await cards() === 'cardAccount,cardLicence,cardBeta,cardTrials,cardOffline,cardDrive', await cards());
    ok('pieteikts: vārds un e-pasts kā teksts', (await p.$$eval('#cardAccount dd', (l) => l.map((x) => x.textContent))).join() === '<b>Testa lietotājs</b>,tests@example.com' && !(await p.$('#infoBody dd b')));
    const sections = await p.$$eval('.account-nav a', (l) => l.map((a) => a.dataset.route).join());
    ok('sānu izvēlnē piecas sadaļas', sections === 'konts,licence,konts-beta,konts-dati,konts-privatums', sections);
    await p.click('#signOut');
    await p.waitForSelector('#info', { state: 'hidden' });
    ok('pēc izrakstīšanās sākuma ekrāns', await p.evaluate(() => ['', '#/'].includes(location.hash)));

    // Vietējo datu lejupielāde un dzēšana.
    await p.evaluate(() => { location.hash = '#/konts-privatums'; localStorage.setItem('cits_projekts', '1'); }); await page(p, 'konts-privatums');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('#dataExport')]);
    const saved = JSON.parse(require('fs').readFileSync(await file.path(), 'utf8'));
    ok('lejupielāde satur tikai DRYRAY datus', Object.keys(saved).length > 0 && Object.keys(saved).every((k) => k.startsWith('dryray')), Object.keys(saved));
    await p.evaluate(() => { localStorage.setItem('dryray_library_v1', 'x'); });
    await p.click('#dataDelete'); await p.click('#confirmCancel'); ok('„Atcelt” neko nedzēš', await p.evaluate(() => localStorage.getItem('dryray_library_v1')) === 'x');
    await p.click('#dataDelete'); await Promise.all([p.waitForEvent('load'), p.click('#confirmOk')]);
    await page(p, 'konts-privatums');
    ok('dzēšana noņem DRYRAY datus un neaiztiek citus', await p.evaluate(() => localStorage.getItem('dryray_library_v1') === null && localStorage.getItem('cits_projekts') === '1'));
    noErrors(p);
  },

  async kajene(b) {
    const p = await open(b, 'iestatijumi');
    const version = require('fs').readFileSync(`${__dirname}/../../app/src/version.js`, 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
    const foot = await text(p, '#foot');
    ok('kājenē tikai CADET.LV, DRYRAY, versija un privātuma politika', await p.getAttribute('#footDev img', 'alt') === 'CADET.LV' && foot.replace(/\s+/g, ' ').trim() === `DRYRAY v${version} Privātuma politika` && !/Eglis/.test(foot), foot);
    ok('izstrādātāja saite ir saziņas adrese', await p.getAttribute('#footDev', 'href') === 'mailto:cadet.latvia@gmail.com');
    ok('kājenes saite uz privātuma politiku', (await p.$$eval('#foot a[data-route]', (l) => l.map((a) => a.dataset.route))).join() === 'privatums');
    await p.evaluate(() => { location.hash = '#/par'; }); await page(p, 'par');
    for (const r of ['privatums', 'noteikumi', 'instrukcija']) {
      await p.click(`#infoBody a[href="#/${r}"]`); await page(p, r);
      ok(`„Par DRYRAY” saite „${r}” atver lapu ar saturu`, (await text(p, '#infoBody')).length > 200 && await p.isVisible('#foot') && await active(p) === 'infoHeading', await active(p));
      await p.goBack(); await page(p, 'par');
    }
    for (const r of ['privatums', 'noteikumi']) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r); ok(`„${r}” skaidri atzīmēts kā projekts`, /^Projekts pārskatīšanai/.test(await text(p, '#infoBody .note'))); }
    // Visas saites saturā ved uz esošu lapu.
    const broken = [];
    for (const r of PAGES) {
      await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r);
      for (const href of await p.$$eval('#infoBody a[data-route]', (l) => l.map((a) => a.dataset.route))) if (href && ![...PAGES, ...MENU, ...NAV.solo, ...NAV.instructor].includes(href)) broken.push(`${r} → ${href}`);
    }
    ok('saturā nav nederīgu iekšējo saišu', !broken.length, broken);
    noErrors(p);
  },

  async tastatura(b) {
    const p = await atHome(b);
    await p.focus('.brand');
    const seen = ['brand'];
    for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const e = document.activeElement; return e.id || e.dataset.route; })); }
    ok('Tab secība augšējā joslā un sākumlapā', seen.join() === 'brand,roleLink,studioLink,guideBtn,menuBtn,safetyHex', seen);
    await p.focus('#menuBtn'); await p.keyboard.press('Enter');
    for (let i = 0; i < 16; i++) await p.keyboard.press('Tab');
    ok('atvērta izvēlne neizlaiž fokusu aiz sevis', await p.evaluate(() => document.getElementById('navDlg').contains(document.activeElement) || document.activeElement === document.body));
    await p.focus('#navDlg a[data-route=par]'); await p.keyboard.press('Enter'); await page(p, 'par');
    ok('sadaļu var atvērt ar tastatūru, fokuss uz virsrakstu', await active(p) === 'infoHeading');
    await p.focus('#backHome'); await p.keyboard.press('Enter'); await p.focus('#menuBtn'); await p.keyboard.press('Enter'); await p.focus('#navDlg a[data-route=konts]'); await p.keyboard.press('Enter'); await page(p, 'konts');
    await p.focus('#signIn');
    ok('pieteikšanās poga ir sasniedzama ar tastatūru', await active(p) === 'signIn');
    const ring = await p.evaluate(() => { document.querySelector('#backHome').focus(); const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.getPropertyValue('--w').trim()} ${s.getPropertyValue('--edge').trim()}`; });
    ok('fokuss ir redzams: mala pa pogas formu, bez taisnstūra', ring === 'none 3px #fff', ring);
    noErrors(p);
  },

  async pieejamiba(b) {
    for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
      const p = await open(b, '', { vp }); await home(p);
      const check = async (name) => {
        const v = await p.evaluate(async () => (await window.axe.run(document)).violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).slice(0, 3)}`));
        ok(`axe ${vp.width}: ${name}`, !v.length, v);
      };
      await p.evaluate(axe);
      await check('„Kas trenējas?”');
      for (const role of ['solo', 'instructor']) {
        await p.evaluate(() => { location.hash = '#/kas'; }); await p.click(`[data-role=${role}]`); await check(`sākums ${role}`);
        await p.click('#menuBtn'); await check(`izvēlne ${role}`); await p.keyboard.press('Escape');
      }
      for (const r of ['vingrinajumi', 'iestatijumi', 'pamatkurss', 'dalibnieki', 'aprikojums']) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await p.waitForTimeout(100); await check(r); }
      for (const r of PAGES) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r); await check(r); }
      await p.evaluate(() => { location.hash = '#/konts'; }); await page(p, 'konts'); await check('profils');
      await p.evaluate(() => { location.hash = '#/konts-privatums'; }); await page(p, 'konts-privatums'); await check('privātums');
      noErrors(p);
    }
  },

  async resursi(b) {
    const p = await open(b); const failed = [];
    p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) failed.push(`${r.status()} ${r.url()}`); });
    await p.reload(); await home(p);
    for (const r of PAGES) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r); }
    ok('nav neielādētu resursu un attēlu', !failed.length && await p.evaluate(() => [...document.images].every((i) => !i.complete || i.naturalWidth > 0)), failed);
    noErrors(p);
  },

  async ekrani(b) {
    const sizes = [[360, 800], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [2560, 1440], [3840, 2160]].filter(([w]) => !part || part.split(',').includes(String(w)));
    for (const [w, h] of sizes) {
      const p = await atHome(b, { vp: { width: w, height: h } });
      const look = async (name, shot) => {
        const r = await p.evaluate(() => {
          const shown = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
          const label = (e) => `${e.id || e.className}:${e.textContent.trim().slice(0, 20)}`;
          const root = document.querySelector('dialog[open]') || document.body;
          const controls = [...root.querySelectorAll('button,a[href],input,select')].filter(shown);
          return {
            horizontali: document.documentElement.scrollWidth > innerWidth ? [document.documentElement.scrollWidth] : [],
            arpus: controls.filter((e) => { const q = e.getBoundingClientRect(); return q.right > innerWidth + 1 || q.left < -1; }).map(label),
            mazas: controls.filter((e) => !e.closest('p,td') && e.type !== 'checkbox' && e.getBoundingClientRect().height < 40).map(label),
            siki: [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.children.length && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13).map(label),
            nogriezti: [...document.querySelectorAll('button,.hex-label,.hex-value,h1,h2,a')].filter(shown).filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && e.clientWidth > 2).map(label),
            josla: (() => { const q = [...document.querySelectorAll('#menuBtn,#backHome')].find((e) => e.getBoundingClientRect().height); if (!q) return []; const r = q.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight ? [] : ['joslas poga nav redzama']; })()
          };
        });
        const problems = Object.fromEntries(Object.entries(r).filter(([, v]) => v.length).map(([k, v]) => [k, v.slice(0, 4)]));
        ok(`${w}x${h} ${name}`, !Object.keys(problems).length, problems);
        if (shot) await p.screenshot({ path: `shots/platforma-${w}x${h}-${shot}.png` });
      };
      for (const role of ['instructor', 'solo']) {
        if (role === 'solo') { await p.evaluate(() => { location.hash = '#/kas'; }); await look('kas trenējas', 'kas'); await p.click('[data-role=solo]'); }
        await look(`sākums ${role}`, `sakums-${role}`);
        // Šūnu gredzens sākumā redzams viss, bez ritināšanas, un aizņem lielu daļu ekrāna.
        const ring = await p.$eval(role === 'solo' ? '#homeSolo' : '#homeInstr', (e) => { const q = e.getBoundingClientRect(); return { bottom: Math.round(q.bottom), share: Math.max(q.width / innerWidth, q.height / innerHeight), scroll: document.documentElement.scrollHeight - innerHeight }; });
        ok(`${w}x${h} sākums ${role} bez ritināšanas, gredzens aizņem vismaz pusi`, ring.bottom <= h && ring.scroll <= 1 && ring.share >= 0.5, ring);
        await p.click('#menuBtn'); await look(`izvēlne ${role}`, `izvelne-${role}`); await p.keyboard.press('Escape');
      }
      for (const r of ['vingrinajumi', 'iestatijumi', 'pamatkurss', 'dalibnieki', 'aprikojums']) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await p.waitForTimeout(100); await look(r, r); }
      for (const r of PAGES) { await p.evaluate((x) => { location.hash = `#/${x}`; }, r); await page(p, r); await look(r, ['instrukcija', 'pieteikties', 'piekluve'].includes(r) ? r : null); }
      // Uzdevuma un bibliotēkas ekrāni paliek derīgi ar jauno joslu.
      await p.evaluate(() => { location.hash = '#/izglitiba'; }); await p.waitForSelector('#eduGoBtn:visible'); await look('arhīvs');
      noErrors(p);
      await p.context().close();
    }
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.slice(0, 600)}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
