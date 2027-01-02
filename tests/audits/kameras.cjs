// Vairākas kameras vienai personai (individuālais treniņš) ar IMITĒTĀM kamerām, katrai savs attēls.
// Tā ir programmatūras pārbaude, nevis īstu kameru vai lāzera tests. Lietojums: node kameras.cjs 8111
const L = require('./lib.cjs');
const port = process.argv[2] || 8111;
const only = process.argv[3]; // 'nodarbiba': vadītāja daļa atsevišķi, lai katra ietilpst laika ierobežojumā
let failed = 0;
const check = (name, ok, extra = '') => { if (!ok) failed += 1; console.log(`${ok ? 'OK' : 'KĻŪDA'} ${name}${extra ? `: ${extra}` : ''}`); };
const POS = { x: 440, y: 90, w: 380 };

// Viena papildu kamera ar diviem mērķiem: abas lapas vienā attēlā, katrs šāviens ieskaitīts vienreiz.
async function shared(b) {
  const c = await L.ctx(b, { width: 1366, height: 900 });
  const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/`);
  await p.waitForSelector('#intro', { state: 'detached' });
  await L.enter(p);
  await L.pane(p, 'shooters');
  await L.start(p);
  await p.waitForSelector('.details-toggle', { state: 'visible', timeout: 30000 });
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(async (sheets) => {
    const { Shooter } = await import('/src/shooter.js');
    const up = Shooter.prototype.update;
    Shooter.prototype.update = function () { if (this.index === 1) window.__one = this; return up.call(this); };
    await window.__sim.view('camA', sheets[0], { x: 420, y: 90, w: 380 });
    await window.__sim.view('camB', sheets[2], { x: 200, y: 90, w: 380, more: [{ url: sheets[3], pos: { x: 700, y: 90, w: 380 } }] });
  }, L.sheets);
  const win = p.locator('.shooter').nth(0);
  await win.locator('.details-toggle').click();
  await win.locator('.camera-select').selectOption({ label: 'Imitēta kamera A' });
  await win.locator('.win-post-add').click();
  await p.waitForFunction(() => window.__one.posts.length === 1 && window.__one.targetsFound, null, { timeout: 30000 });
  await win.locator('.win-posts .post-more').click();
  await p.waitForFunction(() => window.__one.posts.length === 2 && window.__one.targetsFound, null, { timeout: 30000 }).catch(() => {});
  const posts = await p.evaluate(() => window.__one.posts.map((x) => [x.index + 1, x.camera.deviceId, !!x.H]));
  check('viena papildu kamera ar diviem mērķiem, abi atrasti', JSON.stringify(posts) === '[[3,"camB",true],[4,"camB",true]]', JSON.stringify(posts));
  await win.locator('.details-close').click();
  await win.locator('button.start').click();
  await p.waitForFunction(() => window.__one.state === 'live', null, { timeout: 20000 });
  await p.waitForTimeout(1200);
  for (const k of [0, 1, 0]) {
    await p.evaluate((n) => window.__sim.views.camB.shot(105, 148.5, 130, '#ff2a2a', n), k);
    await p.waitForTimeout(500);
  }
  const shots = await p.evaluate(() => window.__one.shots.map((q) => q.target));
  check('šāvieni divos vienas kameras mērķos, bez dubultiem', JSON.stringify(shots) === '[3,4,3]', JSON.stringify(shots));
  // Kameras veids pieder kamerai: B kļūst par IR, loga kamera A paliek parastā.
  await win.locator('.restart').click();
  if (await p.isVisible('#confirmOk')) await p.click('#confirmOk');
  await win.locator('.details-toggle').click();
  await win.locator('.win-posts .post .camera-type').first().selectOption('ir');
  await p.waitForFunction(() => window.__one.posts.every((x) => x.camera.profile === 'ir' && x.camera.running), null, { timeout: 20000 });
  const types = await p.evaluate(() => ({ main: [window.__one.camera.profile, window.__one.settings.cameraProfile], post: [...new Set(window.__one.posts.map((x) => `${x.engine.settings.cameraProfile}:${x.engine.settings.threshold}`))], base: window.__one.settings.threshold, saved: JSON.parse(localStorage.getItem('dryray_camera_types')) }));
  check('jaukti kameru veidi: katrai kamerai savi uztveršanas iestatījumi', types.main.join() === 'webcam,webcam' && types.post.length === 1 && types.post[0].startsWith('ir:') && types.saved.camB === 'ir', JSON.stringify(types));
  await p.screenshot({ path: `${__dirname}/shots/kameras_veids.png` });
  check('bez kļūdām', !errs.length, errs.join());
  await c.close();
}

// Vadītāja nodarbība: kameras pievieno dalībnieka logā; šāvieni no visām krājas viņa sērijā.
async function lesson(b) {
  const c = await L.ctx(b, { width: 1366, height: 900 });
  const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const open = async () => {
    await p.goto(`http://127.0.0.1:${port}/`);
    await p.waitForSelector('#intro', { state: 'detached' });
    await L.enter(p);
    await L.pane(p, 'shooters');
    await L.start(p);
    await p.waitForSelector('.details-toggle', { state: 'visible', timeout: 30000 });
    await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
    await p.evaluate(async (sheets) => {
      const { Shooter } = await import('/src/shooter.js');
      const up = Shooter.prototype.update;
      Shooter.prototype.update = function () { if (this.index === 1) window.__one = this; return up.call(this); };
      for (const [i, id] of [[0, 'camA'], [2, 'camB'], [3, 'camC'], [1, 'camD']]) await window.__sim.view(id, sheets[i], { x: 420, y: 90, w: 380 });
    }, L.sheets);
  };
  const win = p.locator('.shooter').nth(0);
  const posts = () => p.evaluate(() => window.__one.posts.map((x) => [x.index, x.camera.deviceId, !!x.H]));
  await open();
  await win.locator('.details-toggle').click();
  await win.locator('.camera-select').selectOption({ label: 'Imitēta kamera A' });
  await win.locator('.details-close').click();
  for (let n = 1; n <= 2; n++) {
    await win.locator('.win-cam-add').click();
    await p.waitForFunction((k) => window.__one.posts.length === k && window.__one.targetsFound, n, { timeout: 20000 });
  }
  check('nodarbība: divas papildu kameras dalībnieka logā', (await posts()).map((x) => x[1]).join() === 'camB,camC' && await win.locator('.win-tile').count() === 2, JSON.stringify(await posts()));
  await win.locator('.win-tile').first().click();
  check('nodarbība: kameru var parādīt pa visu logu', await win.locator('.win-tile:visible').count() === 1);
  await win.locator('.win-tile:visible').click();
  await win.locator('button.start').click();
  await p.waitForFunction(() => window.__one.state === 'live', null, { timeout: 15000 });
  await p.waitForTimeout(600);
  for (const cam of ['camB', 'camC', 'camA']) { await p.evaluate((i) => window.__sim.views[i].shot(105, 148.5), cam); await p.waitForTimeout(400); }
  const shots = await p.evaluate(() => window.__one.shots.map((q) => [q.score, q.target]));
  check('nodarbība: šāvieni no visām kamerām vienā sērijā', JSON.stringify(shots) === '[[10,3],[10,4],[10,1]]', JSON.stringify(shots));
  await p.screenshot({ path: `${__dirname}/shots/kameras_nodarbiba.png` });
  await open();
  await p.waitForFunction(() => window.__one?.posts.length === 2, null, { timeout: 30000 }).catch(() => {});
  check('nodarbība: papildu kameras saglabājas', (await posts()).length === 2, JSON.stringify(await posts()));
  await p.locator('.shooter').nth(0).locator('.details-toggle').click();
  await p.locator('.shooter').nth(0).locator('.win-posts .post button').first().click();
  await p.waitForFunction(() => window.__one.posts.length === 1, null, { timeout: 10000 }).catch(() => {});
  check('nodarbība: kameru var noņemt', (await posts()).length === 1, JSON.stringify(await posts()));
  const swap = await p.evaluate(() => {
    const [one, two] = window.__one.neighbours();
    const before = [one.targetIndex, two.targetIndex];
    one.changeTarget(before[1]);
    return { before, after: [one.targetIndex, two.targetIndex] };
  });
  check('nodarbība: mērķi var pārlikt uz citu logu (logi samainās)', swap.after.join() === [...swap.before].reverse().join(), JSON.stringify(swap));
  check('nodarbība: bez JS kļūdām', !errs.length, errs.join());
  await c.close();
}

(async () => {
  require('fs').mkdirSync(`${__dirname}/shots`, { recursive: true });
  const b = await L.launch();
  try {
    for (const [vp, lang] of only ? [] : [[{ width: 1366, height: 768 }, 'lv'], [{ width: 390, height: 844 }, 'en']]) {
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
      await p.click('#shooterGrid .cam-add');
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
      // Lielais laukums: tik daļās, cik kameru; vienu var parādīt pa visu.
      const tiles = () => p.evaluate(() => [...document.querySelectorAll('#shooterGrid > :is(.shooter,.cam-tile)')].filter((e) => e.offsetParent).map((e) => [e.classList[0], Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]));
      check(`${lang}: trīs kameras, trīs daļas lielajā laukumā`, (await tiles()).length === 3, JSON.stringify(await tiles()));
      await p.screenshot({ path: `${__dirname}/shots/kameras_dalas_${vp.width}.png` });
      const whole = await p.$eval('#shooterGrid', (e) => e.clientWidth);
      await p.locator('#shooterGrid .cam-tile .cam-focus').first().click();
      let shown = await tiles();
      check(`${lang}: viena kamera pa visu laukumu`, shown.length === 1 && shown[0][0] === 'cam-tile' && shown[0][1] >= whole - 4, JSON.stringify(shown));
      await p.screenshot({ path: `${__dirname}/shots/kameras_liela_${vp.width}.png` });
      await p.locator('#shooterGrid .cam-tile:not(.tile-off) .cam-focus').click();
      check(`${lang}: „Rādīt visas” atjauno`, (await tiles()).length === 3);
      await p.locator('#shooterGrid .shooter .cam-focus').click();
      shown = await tiles();
      check(`${lang}: loga kamera pa visu laukumu`, shown.length === 1 && shown[0][0] === 'shooter', JSON.stringify(shown));
      await p.locator('#shooterGrid .shooter .cam-focus').click();
      await p.locator('#postList .post-big').last().click();
      check(`${lang}: poga sānu panelī rāda to kameru`, (await tiles()).length === 1);
      await p.locator('#shooterGrid .cam-tile:not(.tile-off) .cam-focus').click();
      // Rokturi starp kameru logiem.
      if (vp.width > 900) {
        const sizes = () => p.$$eval('#shooterGrid > :is(.shooter,.cam-tile)', (list) => list.map((e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]));
        const drag = async (sel, dx, dy) => { const box = await p.locator(sel).boundingBox(); const x = box.x + box.width / 2, y = box.y + box.height / 4; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); };
        const even = await sizes();
        await drag('.cam-handle--x', 100, 0);
        let now = await sizes();
        check('rokturis maina logu platumu', now[0][0] > even[0][0] + 60 && now[1][0] < even[1][0] - 60, JSON.stringify([even, now]));
        await drag('.cam-handle--y', 0, -80);
        now = await sizes();
        check('rokturis maina logu augstumu', now[0][1] < even[0][1] - 40 && now[2][1] > even[2][1] + 40, JSON.stringify([even, now]));
        await p.screenshot({ path: `${__dirname}/shots/kameras_izmeri.png` });
        await p.locator('#shooterGrid .cam-tile .cam-focus').first().click();
        check('viena kamera: rokturu nav un tā ir pa visu', await p.locator('.cam-handle').count() === 0 && (await tiles())[0][1] >= whole - 4, JSON.stringify(await tiles()));
        await p.locator('#shooterGrid .cam-tile:not(.tile-off) .cam-focus').click();
        check('pēc atgriešanās izmēri saglabāti', JSON.stringify(await sizes()) === JSON.stringify(now), JSON.stringify([now, await sizes()]));
        await p.dblclick('.cam-handle--x', { position: { x: 10, y: 40 } }); await p.dblclick('.cam-handle--y', { position: { x: 40, y: 10 } });
        check('dubultklikšķis atjauno vienādus', JSON.stringify(await sizes()) === JSON.stringify(even), JSON.stringify([even, await sizes()]));
      } else check(`${lang}: telefonā rokturu starp kamerām nav`, await p.locator('.cam-handle').count() === 0);
      // Paneļa platums.
      if (vp.width > 900) {
        const side = () => p.$eval('#soloSide', (e) => Math.round(e.getBoundingClientRect().width));
        const from = await side(), box = await p.locator('#sideDivider').boundingBox();
        await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
        await p.mouse.move(box.x - 150, box.y + box.height / 2, { steps: 5 }); await p.mouse.up();
        const wide = await side();
        check('rokturis paplašina sānu paneli', wide > from + 100, `${from} -> ${wide}`);
        await p.screenshot({ path: `${__dirname}/shots/kameras_platums.png` });
        check('platums saglabājas', await p.evaluate(() => Number(localStorage.getItem('dryray_side_width')) > 0));
        await p.focus('#sideDivider'); await p.keyboard.press('ArrowRight');
        check('bultiņa sašaurina', await side() < wide);
        await p.dblclick('#sideDivider');
        check('dubultklikšķis atjauno platumu', Math.abs((await side()) - from) <= 2, `${from} -> ${await side()}`);
      } else check(`${lang}: telefonā roktura nav`, !(await p.isVisible('#sideDivider')));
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
      const used = await p.$eval('#postList .post select', (e) => e.value);
      const rowsBefore = await p.locator('#postList .post').count();
      await p.selectOption('#soloCameras select', used);
      await p.waitForTimeout(1500);
      check(`${lang}: par loga kameru izvēlēta papildu kamera pazūd no saraksta`, await p.locator('#postList .post').count() === rowsBefore - 1 && await p.evaluate((u) => ![...document.querySelectorAll('#postList .post select:first-child')].some((e) => e.value === u), used), JSON.stringify(await state()));
      const before = await state();
      await p.locator('#postList .post button').first().click();
      await p.waitForTimeout(800);
      check(`${lang}: kameru var noņemt, un tā izslēdzas`, (await state()).posts.length === before.posts.length - 1 && (await state()).cams.length === before.cams.length - 1, JSON.stringify(await state()));
      // Daudz logu: 12 imitētas kameras, pievieno no lielā laukuma līdz 11 logiem.
      await p.evaluate(() => { window.__sim.devs = 'ABCDEFGHIJKL'.split(''); navigator.mediaDevices.dispatchEvent(new Event('devicechange')); });
      await p.waitForTimeout(800);
      for (let n = await p.evaluate(() => window.__one.posts.length); n < 10; n++) {
        await p.click('#shooterGrid .cam-add');
        await p.waitForFunction((k) => window.__one.posts.length === k, n + 1, { timeout: 20000 });
        await p.waitForTimeout(250);
      }
      await p.waitForTimeout(1200);
      const many = await tiles();
      check(`${lang}: 11 logi lielajā laukumā, visi redzami`, many.length === 11 && many.every(([, w, hh]) => w >= 150 && hh >= 120), JSON.stringify(many));
      await p.screenshot({ path: `${__dirname}/shots/kameras_daudz_${vp.width}.png` });
      check(`${lang}: bez JS kļūdām`, !errs.length, errs.join());
      await c.close();
    }
    if (only === 'nodarbiba') { await shared(b); await lesson(b); }
  } finally { await b.close(); }
  process.exitCode = failed ? 1 : 0;
})();
