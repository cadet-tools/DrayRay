const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

// OpenCV.js no npm, jo docs.opencv.org testa vidē nav sasniedzams.
const cvp = process.env.CVP || path.join(__dirname, 'node_modules/@techstark/opencv-js/dist/opencv.js');

const launch = () => chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
});

async function ctx(browser, viewport) {
  const c = await browser.newContext({ viewport: viewport || { width: 1440, height: 900 } });
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => (
    /opencv.*\.js/.test(r.request().url())
      ? r.fulfill({ path: cvp, contentType: 'text/javascript' })
      : r.abort()
  ));
  await c.addInitScript({ path: path.join(__dirname, 'simcam.js') });
  return c;
}

const sheets = [1, 2, 3, 4].map((i) => {
  const f = path.join(__dirname, `sheet${i}.png`);
  return fs.existsSync(f) ? 'data:image/png;base64,' + fs.readFileSync(f).toString('base64') : '';
});

module.exports = { launch, ctx, sheets, cvp };
