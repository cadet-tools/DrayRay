// Uzņem maketa attēlus. Vispirms: node cloudflare/build-test.cjs /tmp/site ; (cd /tmp/site && python3 -m http.server 8123)
// Tad: CHROME=<pārlūks> node docs/makets/aprobacijas-rezims/uznem.cjs /tmp/site 8123
const fs = require('fs'), path = require('path');
const L = require('../../../tests/audits/lib.cjs');
const [site, port] = process.argv.slice(2), to = path.join(site, 'aprobacija-makets');
fs.cpSync(__dirname, to, { recursive: true });
const PHONE = { isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' };
const url = (s) => `http://127.0.0.1:${port}/${s}`;
// Slēdzis izslēgtā stāvoklī (testa būve to ieliks pati, publiskajā būvē tā nav).
const OFF = `<button type="button" class="ap-switch" role="switch" aria-checked="false"><i></i><span>Aprobācija</span></button>`;
const css = fs.readFileSync(path.join(__dirname, 'makets.css'), 'utf8').split('\n').filter((l) => l.startsWith('.ap-switch')).join('\n');

(async () => {
  const b = await L.launch();
  const open = async (vp, phone) => {
    const c = await L.ctx(b, vp, { deviceScaleFactor: 2, ...(phone ? PHONE : {}) }), p = await c.newPage();
    p.on('pageerror', (e) => console.log('KĻŪDA', e.message));
    await p.goto(url('#/kas'));
    await p.waitForSelector('#boot', { state: 'detached' });
    await L.lang(p, 'lv');
    if (!phone) await p.click('#setup [data-role=instructor]');
    await p.evaluate(() => { location.hash = '#/'; });
    return p;
  };
  const shot = (p, name) => p.screenshot({ path: path.join(__dirname, `${name}.png`) });
  const ap = async (p, query, name, act) => {
    await p.goto(url(`aprobacija-makets/makets.html?${query}`));
    if (!query.includes('parskats')) {
      const f = await (await p.waitForSelector('.ap-app')).contentFrame();
      await f.waitForSelector('#boot', { state: 'detached' });
      await f.waitForSelector('#intro', { state: 'detached' });
      if (act) await act(f);
    } else await p.waitForSelector('.ap-list');
    await p.waitForTimeout(500);
    const wide = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('.ap-step,.ap-page')].map((e) => e.scrollWidth - e.clientWidth)]);
    if (wide.some((x) => x > 0)) console.log('PĀR MALU', name, wide);
    await shot(p, name);
  };
  const guide = async (f) => { await f.click('#guideBtn'); await f.waitForSelector('#guideDlg[open]'); };
  const desktop = async () => {
    const p = await open({ width: 1366, height: 768 });
    await p.waitForSelector('#intro', { state: 'detached' });
    await p.addStyleTag({ content: css });
    await p.evaluate((h) => document.querySelector('#roleLink').insertAdjacentHTML('beforebegin', h), OFF);
    await shot(p, 'dators-1-izslegts');
    await ap(p, 'skats=solis', 'dators-2-solis');
    // Ekrānuzņēmuma paraugs ziņošanas skatam.
    const el = await p.waitForSelector('.ap-app'); await guide(await el.contentFrame()); await p.waitForTimeout(300);
    await el.screenshot({ path: path.join(to, 'paraugs.png') });
    fs.copyFileSync(path.join(to, 'paraugs.png'), '/tmp/paraugs.png');
    await ap(p, 'skats=zinot', 'dators-3-zinot', guide);
    await ap(p, 'skats=trenins&vieta=nodarbiba', 'dators-4-trenins', async (f) => { await L.start(f); await f.waitForSelector('#app:not(.hidden)'); await p.waitForTimeout(1500); });
    await ap(p, 'skats=parskats', 'dators-5-parskats');
  };
  const phone = async () => {
    const p = await open({ width: 390, height: 844 }, true);
    await p.waitForSelector('#intro', { state: 'detached' });
    await p.addStyleTag({ content: css + '.sidenav .ap-switch{margin:4px 0 4px 16px;min-height:52px}' });
    await p.click('#menuBtn');
    await p.evaluate((h) => document.querySelector('#navList').insertAdjacentHTML('afterbegin', h), OFF);
    await shot(p, 'telefons-1-izvelne');
    await ap(p, 'skats=solis', 'telefons-2-saklauts');
    await ap(p, 'skats=solis&atverts=1', 'telefons-3-solis');
    await ap(p, 'skats=zinot&atverts=1', 'telefons-4-zinot', guide);
    await ap(p, 'skats=parskats', 'telefons-5-parskats');
  };
  // Telefona ziņošanas skats lieto datora uzņemto paraugu, tāpēc secīgi.
  await desktop(); await phone();
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
