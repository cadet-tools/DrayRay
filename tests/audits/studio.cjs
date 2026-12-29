// DRYRAY Studio: mērķu sagatavošana drukai un stūru kodu komplekti.
const L = require('./lib.cjs');
const PORT = process.argv[2] || 8111;
const base = `http://127.0.0.1:${PORT}/`;
let bad = 0;
const ok = (cond, name, info = '') => { if (!cond) bad++; console.log(`${cond ? 'OK' : 'KĻŪDA'} ${name} ${cond ? '' : JSON.stringify(info)}`); };

(async () => {
  const browser = await L.launch();
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    const c = await L.ctx(browser, { width, height }, width < 600 ? { hasTouch: true, isMobile: true } : {});
    const p = await c.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(base);
    await L.enter(p);
    await p.click('#studioLink', { timeout: 15000 });
    await p.waitForSelector('.studio');

    if (width > 600) {
      const texts = await p.evaluate(async () => {
        const { SHEETS } = await import('./src/targets/catalog.js');
        return SHEETS.filter((s) => !s.name.lv || !s.name.en || !s.about.lv || !s.about.en || /[āčēģīķļņšūž]/i.test(s.name.en + s.about.en)).map((s) => s.id);
      });
      ok(!texts.length, 'lapu nosaukumi abās valodās', texts);
      // Komplekti: 48 dažādi, pirmie četri kā līdz šim, visiem ir bitu raksts un tas sakrīt ar OpenCV.
      const codes = await p.evaluate(async () => {
        const { MAX_SETS, CONTROL_IDS, targetSet } = await import('./src/targets/codes.js');
        const { MARKER_BITS } = await import('./src/targets/markers.js');
        const ids = Array.from({ length: MAX_SETS }, (_, i) => Object.values(targetSet(i + 1))).flat();
        const all = [...ids, ...Object.values(CONTROL_IDS)];
        return { max: MAX_SETS, first: ids.slice(0, 16), unique: new Set(all).size === all.length, missing: all.filter((id) => !MARKER_BITS[id]), top: Math.max(...all), five: ids.slice(16, 20) };
      });
      ok(codes.max === 48 && codes.unique && !codes.missing.length && codes.top < 250, '48 komplekti bez atkārtojumiem', codes);
      ok(codes.first.join() === Array.from({ length: 16 }, (_, i) => (i + 1) * 10).join(), '1.–4. komplekts nemainās', codes.first);
      ok(codes.five.join() === '1,2,3,4', '5. komplekts', codes.five);
    }

    await p.click('.studio [data-key=add]');
    await p.selectOption('.studio [data-key=id1]', 'hostage');
    await p.click('.studio [data-key=more1]');
    await p.fill('.studio [data-key=from]', '3');
    await p.press('.studio [data-key=from]', 'Tab');
    ok((await p.textContent('.studio-sum')).includes('3–8'), `${width}: 6 lapas no 3. numura`, await p.textContent('.studio-sum'));
    ok(await p.locator('.studio-sheet').count() === 6, `${width}: priekšskatījumā 6 lapas`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: nekas neiziet ārā platumā`);

    const [print] = await Promise.all([c.waitForEvent('page'), p.click('.studio [data-key=print]')]);
    await print.waitForSelector('.sheet');
    const titles = await print.$$eval('.sheet .sh-title', (x) => x.map((n) => n.textContent.match(/\d+$/)[0]));
    ok(titles.join() === '3,4,5,6,7,8', `${width}: drukas lapām numuri 3–8`, titles);
    await print.close();

    // Viena mērķa daudzums ne vairāk par 12.
    await p.fill('.studio [data-key=n0]', '999');
    await p.press('.studio [data-key=n0]', 'Tab');
    ok(await p.inputValue('.studio [data-key=n0]') === '12' && await p.locator('.studio-sheet').count() === 14, `${width}: viena mērķa ne vairāk par 12`);

    // Visa bibliotēka: 9 mērķi × izvēlētais daudzums, ar atšķirīgiem numuriem līdz 48.
    for (const [copies, pages, unique] of [['2', 18, 18], ['12', 108, 48]]) {
      await p.selectOption('.studio [data-key=copies]', copies);
      const [all] = await Promise.all([c.waitForEvent('page'), p.click('.studio [data-key=printAll]')]);
      await all.waitForSelector('.sheet');
      const nums = await all.$$eval('.sheet .sh-title', (x) => x.map((n) => n.textContent.match(/\d+$/)[0]));
      ok(nums.length === pages && new Set(nums).size === unique, `${width}: visa bibliotēka pa ${copies}`, [nums.length, new Set(nums).size]);
      await all.close();
    }

    // Vadības lapas: apgabali, druka ar saviem kodiem, skats no loga.
    await p.click('.studio [data-key=tab-control]');
    ok(await p.locator('.studio-ctl li').count() === 5, `${width}: universālā un četras vadības lapas`);
    await p.selectOption('.studio [data-key=ctl-scope1]', 'all');
    await p.selectOption('.studio [data-key=ctl-scope2]', '3');
    const scopes = await p.evaluate(async () => {
      const { applies } = await import('./src/control/scope.js');
      return [applies(0, 4), applies(1, 4), applies(2, 3), applies(2, 2), applies(3, 3), applies(4, 1)];
    });
    ok(scopes.join() === 'true,true,true,false,true,false', `${width}: lapu darbības apgabali`, scopes);
    await p.click('.studio [data-key=ctl-check2]');
    const [ctl] = await Promise.all([c.waitForEvent('page'), p.click('.studio [data-key=ctl-print]')]);
    await ctl.waitForSelector('.sheet');
    const ids = await ctl.$$eval('.sheet .sh-ids', (x) => x.map((n) => n.textContent).filter((s) => s.startsWith('TL')));
    ok(ids.length === 2 && ids[0].includes('TL 170') && ids[1].includes('TL 205'), `${width}: universālā un 2. lapa ar saviem kodiem`, ids);
    await ctl.close();
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: vadības lapas ietilpst platumā`);
    await p.evaluate(async () => { (await import('./src/studio/dialog.js')).openStudio({ window: 3 }); });
    ok((await p.textContent('.studio-dlg .studio-context')).includes('3'), `${width}: atvērts no 3. loga`);
    ok(await p.locator('.studio-dlg .studio-ctl li.on').count() === 4, `${width}: iezīmētas lapas, kas darbojas uz 3. logu`, await p.locator('.studio-dlg .studio-ctl li.on').count());
    await p.screenshot({ path: `/tmp/studio-dlg-${width}.png` });
    await p.click('.studio-close');
    await p.waitForSelector('.studio-dlg', { state: 'detached' });
    ok(await p.locator('.studio-dlg').count() === 0, `${width}: logs aizveras`);
    await p.click('.studio [data-key=tab-targets]');

    await L.lang(p, 'en');
    ok((await p.textContent('.studio h2')) === 'Target preparation' && await p.locator('.studio [data-key=tab-control]').textContent() === 'Control sheets', `${width}: angliski`);
    ok(!errors.length, `${width}: bez kļūdām konsolē`, errors);
    await c.close();
  }
  await browser.close();
  console.log(bad ? `KĻŪDA: ${bad}` : 'OK studio');
  process.exit(bad ? 1 : 0);
})();
