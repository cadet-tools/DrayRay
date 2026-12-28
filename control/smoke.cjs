// Pārbauda izvietoto paneli: bez frāzes neko nerāda, ar frāzi atveras sākuma ekrāns un sadaļas.
const { chromium } = require('playwright');
const site = process.argv[2];
(async () => {
  const closed = await fetch(site + '/data.json');
  if (closed.status !== 401) throw new Error('bez frāzes jābūt 401, ir ' + closed.status);
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(site + '/');
  await page.fill('input', process.env.TEST_PHRASE.trim());
  await page.keyboard.press('Enter');
  await page.waitForSelector('#home a.go', { timeout: 30000 });
  if (await page.locator('#home a.go').count() !== 8) throw new Error('sākuma ekrānā nav astoņu pogu');
  await page.click('a.go[href="#aprobacija"]');
  await page.waitForSelector('#approve-sec:visible');
  await page.click('#back');
  await page.waitForSelector('#home:visible');
  if (errors.length) throw new Error(errors.join('; '));
  await browser.close();
  console.log('Panelis pārbaudīts: ' + site);
})().catch((e) => { console.error(e.message); process.exit(1); });
