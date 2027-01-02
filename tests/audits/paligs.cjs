// „?” skaidrojumi: pogas pie nosaukumiem, atvēršana, aizvēršana, abas valodas, plats un šaurs ekrāns. Imitēta kamera.
const L = require('./lib.cjs');
const port = Number(process.argv[2] || 8111);
let bad = 0;
const ok = (name, pass, extra = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} paligs | ${name}${extra ? ' | ' + extra : ''}`); };

(async () => {
  const b = await L.launch();
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    const c = await L.ctx(b, { width: w, height: h });
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/`);
    await L.enter(p);
    await p.evaluate(() => { location.hash = '#/aprikojums'; });
    const btn = p.locator('#prep [data-i18n="mode.question"] .tip-btn');
    await btn.waitFor();
    ok(`${w}: viena poga pie nosaukuma`, await btn.count() === 1);
    for (const lang of ['lv', 'en']) {
      await L.lang(p, lang);
      await btn.click();
      const pop = p.locator('#tipPop');
      const box = await pop.boundingBox();
      const text = await pop.textContent();
      ok(`${w} ${lang}: skaidrojums redzams un ietilpst ekrānā`, !!box && box.x >= 0 && box.y >= 0 && box.x + box.width <= w && box.y + box.height <= h, text.slice(0, 40));
      ok(`${w} ${lang}: teksts pareizajā valodā`, text.startsWith(lang === 'lv' ? 'Automātiski' : 'Automatic'));
      await p.screenshot({ path: `${__dirname}/shots/paligs_${w}_${lang}.png` });
      await p.keyboard.press('Escape');
      ok(`${w} ${lang}: Esc aizver`, !(await pop.isVisible()));
    }
    await btn.click();
    await p.mouse.click(5, h - 5);
    ok(`${w}: klikšķis ārpus aizver`, !(await p.locator('#tipPop').isVisible()));
    // Lauka nosaukums: „?” nekļūst par lauka vadīklu.
    const field = await p.evaluate(() => [...document.querySelectorAll('label .tip-btn')].every((x) => x.closest('label').control !== x));
    ok(`${w}: lauki paliek saistīti ar nosaukumiem`, field);
    ok(`${w}: bez kļūdām`, !errors.length, errors.join('; '));
    await c.close();
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
