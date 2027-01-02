const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

// OpenCV.js no npm, jo docs.opencv.org testa vidē nav sasniedzams.
const cvp = process.env.CVP || path.join(__dirname, 'node_modules/@techstark/opencv-js/dist/opencv.js');

const launch = () => chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required',
    ...(process.env.AUDIT_CPU === '1' ? ['--disable-gpu'] : [])]
});

// Kalibrēšanas piedāvājumu pārējās pārbaudēs noraida kā lietotājs; pašu logu pārbauda grupa „telefons”.
function skipCalib() {
  new MutationObserver(() => {
    if (!window.__keepCalib && document.querySelector('#calibDlg[open]')) document.querySelector('#calibSkip').click();
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['open'] });
}

async function ctx(browser, viewport, extra = {}) {
  const c = await browser.newContext({ viewport: viewport || { width: 1440, height: 900 }, ...extra });
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => (
    /opencv.*\.js/.test(r.request().url())
      ? r.fulfill({ path: cvp, contentType: 'text/javascript' })
      : r.abort()
  ));
  await c.addInitScript({ path: path.join(__dirname, 'simcam.js') });
  await c.addInitScript(skipCalib);
  return c;
}

const sheets = [1, 2, 3, 4].map((i) => {
  const f = path.join(__dirname, `sheet${i}.png`);
  return fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '';
});

// Palīgi vecajām pārbaudēm, kurām vajag tikai treniņa logus. Īsto ceļu caur „Kas trenējas?”, vedni un drošību pārbauda celi.cjs.
// Pirmajā atvēršanā izvēlas vadītāja vidi; telefonā tās nav, tāpēc individuālo.
async function enter(p) {
  await p.waitForSelector('#setup, #info', { state: 'attached' });
  if (await p.isVisible('#setup [data-role=instructor]')) await p.click('#setup [data-role=instructor]');
  else if (await p.isVisible('#setup [data-role=solo]')) await p.click('#setup [data-role=solo]');
}
// Grupas treniņš ar sākuma stāvoklī izvēlētajām vērtībām: apstiprina drošību un spiež „Uz treniņu”.
const start = (p) => p.evaluate(() => {
  // Nodarbībā obligāts vārds un uzvārds: tukšos laukus aizpilda.
  document.querySelectorAll('#nameInputs input').forEach((input, i) => {
    if (input.value.trim().includes(' ')) return;
    input.value = `User ${'ABCDEFGH'[i]}`;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const checks = document.querySelector('#safetyChecks');
  checks.querySelectorAll('input').forEach((x) => { x.checked = true; });
  checks.dispatchEvent(new Event('change', { bubbles: true }));
  document.querySelector('#launchBtn').click();
});
// Viena vadītāja sagatavošanas lapa (tiešā adrese); vingrinājums un šāvienu skaits ir vedņa pirmajā solī.
const PANE = { shooters: 'nodarbiba', names: 'dalibnieki', shots: 'nodarbiba', mode: 'aprikojums', cameras: 'aprikojums' };
const pane = async (p, name) => {
  await p.evaluate((h) => { location.hash = h; }, `#/${PANE[name]}`);
  // Vednī jau esot, adrese nemainās: atgriežas uz pirmo soli.
  const step = { shooters: 'shooters', shots: 'exercise' }[name];
  if (step) await p.evaluate((s) => document.querySelector(`#prepSteps [data-step=${s}]`)?.click(), step);
  await p.waitForSelector(`#prep [data-pane="${{ shooters: 'shooters', names: 'list', shots: 'exercise', mode: 'equip', cameras: 'equip' }[name]}"]:not(.hidden)`);
};
const lang = (p, l) => p.evaluate((x) => document.querySelector(`[data-lang-set="${x}"]`).click(), l);

// „Pārtraukt” sēriju aptur (to var turpināt); otrs spiediens pabeidz.
const stop = async (p, id) => {
  await p.click(id);
  if (await p.evaluate(() => !!document.querySelector('.finish-toggle:not(.hidden)'))) await p.click(id);
};

// Apmācības mēlīte: vienmērīga kustība līdz vērtībai (pa 5 vienībām), nevis lēciens, ko vingrinājums skaita par rāvienu.
async function glide(p, to) {
  let v = Number(await p.$eval('.trg-range', (e) => e.value));
  while (v !== to) {
    v = v < to ? Math.min(to, v + 5) : Math.max(to, v - 5);
    await p.$eval('.trg-range', (e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await p.waitForTimeout(90);
  }
}
// Izpildīts uzdevums: šāviens, atlaišana līdz 2. fāzes sākumam un nākamais šāviens.
async function squeeze(p) {
  await glide(p, 0); await glide(p, 100); await glide(p, 40); await glide(p, 100);
  await p.waitForSelector('.trg-range[data-done]');
}

module.exports = { glide, squeeze, stop, skipCalib, launch, ctx, sheets, cvp, enter, start, lang, pane };
