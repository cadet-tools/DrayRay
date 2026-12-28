// Vairākas kameras vienai personai (individuālais treniņš) ar IMITĒTĀM kamerām, katrai savs attēls.
// Tā ir programmatūras pārbaude, nevis īstu kameru vai lāzera tests. Lietojums: node kameras.cjs 8111
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed += 1; console.log(`${ok ? 'OK' : 'KĻŪDA'} ${name}${extra ? `: ${extra}` : ''}`); };
const POS = { x: 440, y: 90, w: 380 };

(async () => {
  require('fs').mkdirSync(`${__dirname}/shots`, { recursive: true });
  const b = await L.launch();
  try {
    for (const [vp, lang] of [[{ width: 1366, height: 768 }, 'lv'], [{ width: 390, height: 844 }, 'en']]) {
      const c = await L.ctx(b, vp, vp.width < 500 ? { isMobile: true, hasTouch: true } : {});
      const p = await c.newPage();
      const errs = []; p.on('pageerror', (e) => errs.push(e.message));
      const sim = async () => {
        await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
        await p.evaluate(async ([sheets, pos]) => {
          const { Shooter } = await import('/src/shooter.js');
          const up = Shooter.prototype.update;
          Shooter.prototype.update = function () { window.__one = this; return up.call(this); };
          await window.__sim.view('camA', sheets[0], pos);
          await window.__sim.view('camB', sheets[1], pos);
          await window.__sim.view('camC', sheets[2], pos);
        }, [L.sheets, POS]);
      };
      const open = async () => {
        await p.goto(`http://127.0.0.1:${port}/`);
        await p.waitForSelector('#intro', { state: 'detached' });
        await p.evaluate((l) => document.querySelector(`[data-lang-set="${l}"]`)?.click(), lang);
        if (await p.isVisible('[data-role=solo]')) await p.click('[data-role=solo]');
        await sim();
        await p.evaluate(() => { location.hash = '#/vingrinajumi'; });
        await p.click('#exList [data-ex=p3]');
        await p.waitForSelector('#safetyDlg[open]'); await p.click('#safetyOk', { timeout: 30000 });
      };
      await open();
      await p.waitForSelector('#postAdd', { state: 'visible', timeout: 20000 });
      await p.check('#soloSafe');
      const state = () => p.evaluate(() => { const s = window.__one; return { cams: s.cameras.map((x) => x.deviceId), posts: s.posts.map((x) => [x.index, !!x.H]), found: s.targetsFound, state: s.state, shots: s.shots.map((q) => ({ score: q.score, target: q.target })) }; });
      await p.click('#postAdd');
      await p.waitForFunction(() => window.__one.posts.length === 1 && window.__one.targetsFound, null, { timeout: 20000 });
      await p.click('#postAdd');
      await p.waitForFunction(() => window.__one.posts.length === 2 && window.__one.targetsFound, null, { timeout: 20000 });
      check(`${lang}: divas papildu kameras, visi mērķi atrasti`, (await state()).cams.join() === 'camA,camB,camC', JSON.stringify(await state()));
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${__dirname}/shots/kameras_start_${vp.width}.png`, fullPage: true });
      check(`${lang}: nav horizontālas ritjoslas`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

      await p.click('#soloStart');
      await p.waitForFunction(() => window.__one.state === 'live', null, { timeout: 15000 });
      await p.waitForTimeout(500);
      const shot = (id) => p.evaluate((i) => window.__sim.views[i].shot(105, 148.5), id);
      await shot('camB');
      await shot('camC');
      check(`${lang}: šāvieni no abām papildu kamerām vienā sērijā`, JSON.stringify((await state()).shots) === JSON.stringify([{ score: 10, target: 2 }, { score: 10, target: 3 }]), JSON.stringify(await state()));
      await p.screenshot({ path: `${__dirname}/shots/kameras_trenins_${vp.width}.png` });
      await shot('camA');
      await p.waitForFunction(() => window.__one.state === 'done', null, { timeout: 5000 }).catch(() => {});
      const end = await state();
      check(`${lang}: trešais šāviens (loga kamera) beidz sēriju`, end.state === 'done' && end.shots[2]?.target === 1 && end.shots[2].score === 10, JSON.stringify(end));
      await shot('camB');
      check(`${lang}: pēc sērijas vairs neskaita`, (await state()).shots.length === 3);
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${__dirname}/shots/kameras_rezultats_${vp.width}.png`, fullPage: true });

      await p.reload(); await open();
      await p.waitForFunction(() => window.__one?.posts.length === 2 && window.__one.targetsFound, null, { timeout: 30000 }).catch(() => {});
      check(`${lang}: papildu kameras saglabājas`, (await state()).posts.length === 2, JSON.stringify(await state()));
      // Papildu kameras atvienošanās sērijas laikā: sērija pauzē, rezultāts nepazūd.
      await p.check('#soloSafe');
      await p.click('#soloStart');
      await p.waitForFunction(() => window.__one.state === 'live', null, { timeout: 15000 });
      await p.evaluate(() => { const t = window.__one.posts[1].camera.video.srcObject.getVideoTracks()[0]; t.stop(); t.dispatchEvent(new Event('ended')); });
      await p.waitForTimeout(600);
      check(`${lang}: pazudusi papildu kamera aptur sēriju`, (await state()).state === 'paused' && await p.isVisible('#trainRetry'), JSON.stringify(await state()));
      await p.click('#trainRetry');
      await p.waitForTimeout(1200);
      await p.click('#trainPause');
      check(`${lang}: kameru atjauno, un sēriju turpina`, (await state()).state === 'live', JSON.stringify(await state()));
      await p.click('#trainStop'); await p.waitForTimeout(300);
      if ((await state()).state === 'paused') await p.click('#trainStop');
      await p.waitForSelector('#postAdd', { state: 'visible' });
      // 5. mērķis (jaunie stūru kodi): lapu uzzīmē no OpenCV vārdnīcas, kodi ņemti no targets/codes.js.
      await p.evaluate(async (pos) => {
        const { targetSet } = await import('/src/targets/codes.js');
        const cv = window.cv, ids = targetSet(5), dict = cv.getPredefinedDictionary(cv.DICT_4X4_250);
        const sheet = document.createElement('canvas'); sheet.width = 1050; sheet.height = 1485;
        const g = sheet.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1050, 1485); g.imageSmoothingEnabled = false;
        const at = { topLeft: [12, 12], topRight: [163, 12], bottomRight: [163, 250], bottomLeft: [12, 250] };
        for (const [corner, id] of Object.entries(ids)) {
          const mat = new cv.Mat(), m = document.createElement('canvas');
          if (dict.generateImageMarker) dict.generateImageMarker(id, 60, mat, 1); else dict.drawMarker(id, 60, mat, 1);
          cv.imshow(m, mat); mat.delete();
          g.drawImage(m, at[corner][0] * 5, at[corner][1] * 5, 175, 175);
        }
        await window.__sim.view('camD', sheet.toDataURL(), pos);
      }, POS);
      await p.click('#postAdd');
      await p.waitForFunction(() => window.__one.posts.length === 3, null, { timeout: 15000 });
      await p.locator('#postList .post').last().locator('select').nth(1).selectOption('4');
      await p.waitForFunction(() => window.__one.posts.some((x) => x.index === 4 && x.H), null, { timeout: 15000 }).catch(() => {});
      check(`${lang}: 5. mērķis ar jaunajiem kodiem atrasts`, (await state()).posts.some(([i, h]) => i === 4 && h), JSON.stringify(await state()));
      await p.check('#soloSafe');
      await p.click('#soloStart');
      await p.waitForFunction(() => window.__one.state === 'live', null, { timeout: 15000 });
      await p.waitForTimeout(500);
      await p.evaluate(() => window.__sim.views.camD.shot(105, 148.5));
      check(`${lang}: trāpījums 5. mērķī`, (await state()).shots.some((q) => q.target === 5 && q.score === 10), JSON.stringify(await state()));
      await p.click('#trainStop'); await p.waitForTimeout(300);
      if ((await state()).state === 'paused') await p.click('#trainStop');
      await p.waitForTimeout(800);
      if (await p.isVisible('#resultView')) await p.click('#resultAgain').then(() => p.click('#trainStop')).catch(() => {});
      await p.waitForTimeout(800);
      await p.reload(); await open();
      await p.waitForFunction(() => window.__one?.posts.length === 3, null, { timeout: 30000 }).catch(() => {});
      check(`${lang}: 5. mērķa kamera saglabāta`, await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).solo.windowPosts[0].some((x) => x.target === 4)));
      await p.waitForSelector('#postAdd', { state: 'visible' });
      const before = await state();
      await p.locator('#postList .post button').first().click();
      await p.waitForTimeout(800);
      check(`${lang}: kameru var noņemt, un tā izslēdzas`, (await state()).posts.length === before.posts.length - 1 && (await state()).cams.length === before.cams.length - 1, JSON.stringify(await state()));
      check(`${lang}: bez JS kļūdām`, !errs.length, errs.join());
      await c.close();
    }
  } finally { await b.close(); }
  process.exitCode = failed ? 1 : 0;
})();
