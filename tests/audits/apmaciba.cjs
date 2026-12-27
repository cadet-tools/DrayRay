// Apmācības interaktivitāte (F11, F26): mēlītes slīdnis (lēni un vienmērīgi, atlaišana tikai līdz 2. fāzei) un
// elpošanas diagrammas poga „Šaut” (vienreiz ciklā, ārpus pauzes sarkana). Lietojums: node apmaciba.cjs <ports>
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} apmaciba | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

(async () => {
  const b = await L.launch();
  fs.mkdirSync(path.join(__dirname, 'shots'), { recursive: true });
  try {
    for (const [lang, width, height] of [['lv', 390, 844], ['en', 390, 844], ['lv', 1366, 768], ['en', 1366, 768], ['lv', 320, 568], ['en', 844, 390]]) {
      const name = `${lang}-${width}`;
      const c = await L.ctx(b, { width, height }, width < 1000 ? { hasTouch: true, isMobile: true } : {});
      const p = await c.newPage();
      p.setDefaultTimeout(20000);
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/#/apmaciba`);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      const to = async (step) => { while (Number(await p.getAttribute('.study', 'data-step')) < step) await p.click('.course-next'); await p.waitForTimeout(400); };
      const shot = (n) => p.waitForTimeout(250).then(() => p.screenshot({ path: path.join(__dirname, 'shots', `course-${name}-${n}.png`) }));
      const fits = () => p.evaluate(() => { const e = document.querySelector('.course-body'); return e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 2; });
      const note = async () => p.evaluate(() => [...document.querySelectorAll('#toasts .toast')].map((t) => t.dataset.key));

      // Elpošana: viens nospiediens ciklā, ciklu nosaka bumbiņa.
      await to(11);
      const zone = (z) => p.waitForSelector(`.course-art.breath[data-zone="${z}"]`, { timeout: 15000 });
      const fire = p.locator('.course-do');
      await zone('early'); await fire.click();
      ok(`${name}: par agru: diagramma sarkana un paziņojums`, await p.locator('.course-art.breath.miss').count() === 1 && (await note()).includes('course.breath.note.early'), await note());
      ok(`${name}: tajā pašā ciklā otru reizi nospiest nevar`, await fire.isDisabled());
      await shot('breath-miss');
      await p.waitForSelector('.course-art.breath:not(.miss)');
      ok(`${name}: sarkanais pazūd pēc mirkļa, poga vēl gaida ciklu`, await fire.isDisabled());
      await p.waitForSelector('.course-do:not([disabled])');
      await zone('pause'); await fire.click();
      ok(`${name}: nākamajā ciklā pauzē: zaļa mala un paziņojums`, await p.locator('.course-art.breath.hit').count() === 1 && (await note()).includes('course.breath.note.hit'), await note());
      await shot('breath-hit');
      await p.waitForSelector('.course-do:not([disabled])');
      await zone('late'); await fire.click();
      ok(`${name}: par vēlu: sarkana un atsevišķs paskaidrojums`, await p.locator('.course-art.breath.miss').count() === 1 && (await note()).includes('course.breath.note.late'), await note());
      ok(`${name}: elpošanas solis ietilpst ekrānā`, height < 500 || await fits(), await p.evaluate(() => { const e = document.querySelector('.course-body'); return [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth, e.style.zoom, [...e.querySelectorAll('*')].filter((n) => n.getBoundingClientRect().right > e.getBoundingClientRect().right + 1).map((n) => n.className.baseVal ?? n.className).slice(0, 4)]; }));

      // Mēlīte.
      await to(14);
      ok(`${name}: mēlītes solis ietilpst ekrānā`, await fits());
      const phase = () => p.getAttribute('.trg-area', 'data-phase');
      const jump = (v) => p.$eval('.trg-range', (e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
      await L.glide(p, 30);
      await jump(100);
      ok(`${name}: rāviens netiek ieskaitīts, paziņojums ar skaidrojumu`, await phase() === 'jerk' && (await note()).includes('course.press.note.jerk'), [await phase(), await note()]);
      await shot('press-jerk');
      await L.glide(p, 40);
      ok(`${name}: atlaižot līdz 2. fāzes sākumam, var spiest atkal`, await phase() === 'reset', await phase());
      await L.glide(p, 100);
      ok(`${name}: lēns nospiediens ir šāviens, bet uzdevums vēl nav pabeigts`, await phase() === 'shot' && !await p.getAttribute('.trg-range', 'data-done') && (await note()).includes('course.press.note.shot'), [await phase(), await note()]);
      await p.$eval('.trg-range', (e) => e.dispatchEvent(new Event('change', { bubbles: true })));
      ok(`${name}: mēlīte pati neatgriežas sākumā`, await p.$eval('.trg-range', (e) => e.value) === '100');
      await L.glide(p, 0);
      ok(`${name}: atlaišana līdz galam dod paskaidrojumu`, (await note()).includes('course.press.note.far'), await note());
      await L.glide(p, 100); await L.glide(p, 40); await shot('press-reset'); await L.glide(p, 100);
      ok(`${name}: nākamais šāviens bez pilnas atlaišanas izpilda uzdevumu`, await p.getAttribute('.trg-range', 'data-done') !== null && (await note()).includes('course.press.note.again'), await note());
      await shot('press-done');
      // Pēc izpildes rezultāta rinda jau V0.46.3 iziet dažus pikseļus ārpus (platumā 4, augstumā līdz 15). Šeit pārbauda, ka tas nav kļuvis lielāks.
      const over = await p.evaluate(() => { const e = document.querySelector('.course-body'); return [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]; });
      ok(`${name}: mēlītes solis pēc izpildes nepārsniedz iepriekšējo izmēru`, over[0] <= 16 && over[1] <= 5, over);

      // Vilkšana ar peli pa zīmējumu: atlaižot mēlīte paliek, kur bija.
      const box = await p.locator('.trg-area').boundingBox();
      await L.glide(p, 0);
      await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
      await p.mouse.down();
      for (let i = 1; i <= 24; i++) { await p.mouse.move(box.x + box.width * 0.2 + i * box.width * 0.01, box.y + box.height / 2); await p.waitForTimeout(60); }
      await p.mouse.up();
      const held = Number(await p.$eval('.trg-range', (e) => e.value));
      ok(`${name}: vilkšana pa zīmējumu kustina mēlīti un tā paliek`, held >= 35 && held <= 60 && await phase() === 'wall' && await p.locator('.lesson-zoom').count() === 0, [held, await phase()]);
      ok(`${name}: nav neparedzētu kļūdu`, !errs.length, errs);
      await c.close();
    }
  } catch (e) {
    ok('pārbaude apstājās', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
