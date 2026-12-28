// 03. posma aprobācijas piezīmes (25.12.2026.): dalības pabeigšana, neaktīva nodarbība, privātums, paziņojumi,
// iepriekšējās nodarbības ieraksti un izkārtojums 320–1920 px. IMITĒTA kamera un starpnieks; ar īstu telefonu NAV pārbaudīts.
// Lietojums: node aprobacija.cjs <ports>
const path = require('path');
const L = require('./lib.cjs');
const relayScript = require('./relaysim.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} aprobacija | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };
const URL = `http://127.0.0.1:${port}/`;
const PHONE = { hasTouch: true, isMobile: true };
const WIDTHS = [[320, 640], [360, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 768], [1920, 1080], [844, 390], [667, 375]];

// Horizontāla pārplūšana un redzamas pogas, kas pārklājas, iziet ārpus platuma vai kurām nogriezts teksts.
const audit = (p) => p.evaluate(() => {
  const found = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) found.push(`lapa platāka par ekrānu: ${document.documentElement.scrollWidth}`);
  const top = [...document.querySelectorAll('dialog[open]')].pop() || document.querySelector('.conn-board') || document.body;
  // Ritināmā blokā apgriezta poga neko nepārklāj: skaita tikai redzamo daļu.
  const visible = (b) => {
    const own = b.getBoundingClientRect();
    let { left, right, top: t, bottom } = own;
    for (let n = b.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowY === 'visible' && s.overflowX === 'visible') continue;
      const c = n.getBoundingClientRect();
      left = Math.max(left, c.left); right = Math.min(right, c.right); t = Math.max(t, c.top); bottom = Math.min(bottom, c.bottom);
    }
    return { left, right, top: t, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - t) };
  };
  const seen = [...top.querySelectorAll('button, a.btn-link, summary.sum-btn')].filter((b) => b.checkVisibility({ visibilityProperty: true }) && !b.closest('.hex, .ring, .sidenav, .bell'))
    .filter((b) => !b.classList.contains('bell'))
    .map((b) => ({ b, r: visible(b), label: (b.textContent || b.getAttribute('aria-label') || b.className).trim().slice(0, 30) })).filter((x) => x.r.width && x.r.height);
  for (const x of seen) {
    let clip = x.b.parentElement;
    while (clip && !['auto', 'scroll'].includes(getComputedStyle(clip).overflowX)) clip = clip.parentElement;
    if (!clip || clip === document.documentElement) { if (x.r.left < -1 || x.r.right > innerWidth + 1) found.push(`ārpus ekrāna: ${x.label}`); }
    if (x.b.scrollWidth > x.b.clientWidth + 2 && getComputedStyle(x.b).display !== 'inline') found.push(`nogriezts teksts: ${x.label}`);
  }
  for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) {
    const a = seen[i], c = seen[j];
    if (a.b.contains(c.b) || c.b.contains(a.b)) continue;
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
    // Pielipināta josla (sticky) drīkst iet pāri ritināmam saturam.
    const fixed = (n) => !!n.closest('.appbar, .prep-foot, .stage-actions');
    if (w > 1 && h > 1 && fixed(a.b) === fixed(c.b)) found.push(`pārklājas: ${a.label} / ${c.label}`);
  }
  return found;
});

(async () => {
  const relay = relayScript();
  const b = await L.launch();
  let stage = '';
  try {
    const open = async (vp, url, lang, extra = {}, role = '') => {
      const c = await L.ctx(b, vp, extra);
      if (role) await c.addInitScript((r) => { if (!localStorage.getItem('dryray_settings_v1')) localStorage.setItem('dryray_settings_v1', JSON.stringify({ role: r, setup: {} })); }, role);
      await c.route(/\/src\/connect\/config\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: "export const RELAY_URL = 'https://relay.test/exec';\nexport const ICE_SERVERS = [];" }));
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(40000);
      p.errs = [];
      p.on('pageerror', (e) => { if (p.url() !== 'about:blank' && !/getUserMedia|localStorage/.test(e.message)) p.errs.push(e.message); });
      await p.goto(url);
      await p.waitForSelector('#intro', { state: 'detached' });
      await L.lang(p, lang);
      return p;
    };
    const shot = (p, name) => p.waitForTimeout(700).then(() => p.screenshot({ path: path.join(__dirname, 'shots', `apr-${name}.png`) }));
    const widths = async (p, name) => {
      const before = p.viewportSize();
      const all = [];
      for (const [width, height] of WIDTHS) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(120);
        const f = await audit(p);
        if (f.length) all.push(`${width}×${height}: ${[...new Set(f)].join('; ')}`);
      }
      await p.setViewportSize(before);
      await p.waitForTimeout(150);
      ok(`${name}: 320–1920 px bez pārplūšanas un pārklātām pogām`, !all.length, all);
    };
    const lesson = (p, s) => p.waitForSelector(`.reg-form[data-lesson="${s}"]`);
    const step = (p, s) => p.waitForSelector(`.reg-form[data-step="${s}"]`);

    for (const [lang, vp] of [['lv', { width: 390, height: 844 }], ['en', { width: 360, height: 640 }]]) {
      stage = `${lang} sākums`;
      const pc = await open({ width: 1366, height: 768 }, URL, lang, {}, 'instructor');
      await pc.evaluate(() => { location.hash = '#/nodarbiba'; });
      await pc.click('#prepSteps [data-step=form]');
      await pc.waitForSelector('#regGroup');
      await pc.fill('#regGroup', 'VAM 10.A'); await pc.press('#regGroup', 'Tab');
      await pc.click('#prepSteps [data-step=list]');
      await pc.click('#regOpen');
      await pc.waitForSelector('#regBody .conn-qr');
      const link = await pc.locator('#regBody .conn-url').textContent();
      ok(`${lang}: QR logā četri bloki un datorā nav jāritina`, await pc.locator('#regBody .qr-block').count() === 4 && await pc.$eval('#regBody', (e) => e.scrollHeight <= e.clientHeight + 2), await pc.$eval('#regBody', (e) => [e.scrollHeight, e.clientHeight]));
      await shot(pc, `pc-qr-${lang}`);
      await widths(pc, `${lang}: QR logs`);
      await pc.click('#regClose');

      // A18: neaizpildīta anketa pēc pārlādes paliek anketa.
      stage = `${lang} anketa`;
      const tel = await open(vp, link, lang, PHONE);
      await tel.fill('#regName', 'Anna');
      await tel.reload(); await tel.waitForSelector('#intro', { state: 'detached' });
      await step(tel, 'idle');
      ok(`${lang}: pēc pārlādes anketa ar ierakstīto vārdu, nevis ierīču savienošana`, await tel.inputValue('#regName') === 'Anna' && await tel.locator('.conn[data-side="pc"]').count() === 0);
      // A19: privātums anketā.
      await tel.click('.p-privacy-link');
      await tel.waitForSelector('.p-dlg[open] .p-privacy h2');
      ok(`${lang}: privātuma politika atveras anketā`, (await tel.locator('.p-dlg').textContent()).includes('Google'));
      await shot(tel, `tel-privacy-${lang}`);
      await widths(tel, `${lang}: privātuma logs`);
      await tel.locator('.p-dlg .dialog-actions button').click();
      await widths(tel, `${lang}: anketa`);
      await shot(tel, `tel-form-${lang}`);
      await tel.fill('#regSurname', 'Ozola');
      await tel.click('.reg-form button[type=submit]');
      await lesson(tel, 'approval');
      // A10: vadītājs redz, ka pievienojās.
      await pc.waitForSelector('.presence-item');
      ok(`${lang}: vadītājam paziņojums par pievienošanos`, (await pc.locator('.presence-item').first().textContent()).includes('Anna Ozola'));
      await shot(pc, `pc-joined-${lang}`);
      await pc.waitForSelector('.presence-item', { state: 'detached', timeout: 9000 });
      ok(`${lang}: paziņojums pats pazūd`, true);
      await widths(pc, `${lang}: dalībnieku lapa`);
      await shot(pc, `pc-people-${lang}`);
      await widths(tel, `${lang}: gaidīšana`);
      await shot(tel, `tel-wait-${lang}`);

      // „Atpakaļ” neaizved uz ierīču savienošanu vai sākumu.
      await tel.evaluate(() => { location.hash = ''; });
      await tel.waitForTimeout(300);
      ok(`${lang}: kamēr dalība nav pabeigta, cita adrese atgriež dalībnieka ekrānā`, await tel.evaluate(() => location.hash) === '#/savienot' && await tel.locator('.conn-board').isVisible());

      // A20, A17, B12: dalībnieks pats beidz dalību.
      stage = `${lang} beigt dalību`;
      await tel.click('.p-quit');
      await tel.waitForSelector('.p-dlg[open]');
      await shot(tel, `tel-quit-ask-${lang}`);
      await tel.locator('.p-dlg .dialog-actions button').first().click();
      ok(`${lang}: „Atcelt” dalību nebeidz`, await tel.locator('.reg-form[data-lesson="approval"]').count() === 1);
      await tel.click('.p-quit');
      await tel.locator('.p-dlg .dialog-actions button.danger').click();
      await step(tel, 'done');
      ok(`${lang}: pēc „Beigt dalību” noslēguma ekrāns, nevis ierīču savienošana`, await tel.locator('.conn[data-side="pc"]').count() === 0);
      await pc.waitForFunction(() => /Beidza dalību|Left the lesson/.test(document.querySelector('.reg-list').textContent));
      ok(`${lang}: vadītājs redz, ka dalība beigta`, await pc.locator('.reg-list li button.reject').count() === 0);
      await tel.waitForFunction(() => /redz|can see/.test(document.querySelector('.p-body').textContent));
      await shot(tel, `tel-done-${lang}`);
      await widths(tel, `${lang}: dalība pabeigta`);
      await tel.reload(); await tel.waitForSelector('#intro', { state: 'detached' });
      await step(tel, 'done');
      ok(`${lang}: pēc pārlādes joprojām „Dalība pabeigta”`, true);

      // A13, A15: vadītāja lapa aizvērta → „nav aktīva”, nevis bezgalīga sinhronizācija.
      stage = `${lang} neaktīva`;
      const tel2 = await open(vp, link, lang, PHONE);
      await tel2.fill('#regName', 'Bruno'); await tel2.fill('#regSurname', 'Kalns');
      await tel2.click('.reg-form button[type=submit]');
      await lesson(tel2, 'approval');
      const url = pc.url();
      await pc.goto('about:blank');
      await tel2.waitForSelector('.p-state', { timeout: 60000 });
      ok(`${lang}: telefonā „nodarbība nav aktīva”, nav „Sinhronizē datus”`, await tel2.locator('.p-sync').count() === 0 && /aktīva|active/.test(await tel2.locator('.p-state h1').textContent()), await tel2.locator('.p-body').textContent());
      await shot(tel2, `tel-inactive-${lang}`);
      await widths(tel2, `${lang}: neaktīva nodarbība`);
      await pc.goto(url); await pc.waitForSelector('#intro', { state: 'detached' });
      await tel2.waitForSelector('.p-state', { state: 'detached', timeout: 60000 });
      // Beigas uzzina savienots telefons, tāpēc gaida tiešo savienojumu.
      await tel2.waitForSelector('.p-top .conn-status.ok', { timeout: 60000 });
      ok(`${lang}: vadītājam atgriežoties, telefons pats atjaunojas`, true);

      // A14: jaunā nodarbībā vecie dalībnieki nav sarakstā un nav saskaitīti.
      stage = `${lang} jauna nodarbība`;
      await pc.click('#prepSteps [data-step=form]');
      await pc.waitForSelector('#regGroup');
      await pc.fill('#regGroup', 'VAM 11.B'); await pc.press('#regGroup', 'Tab');
      await pc.locator('#confirmDlg[open] #confirmOk').click({ timeout: 5000 }).catch(() => {});
      await pc.click('#prepSteps [data-step=list]');
      await pc.waitForSelector('.reg-earlier');
      ok(`${lang}: jaunā nodarbībā iepriekšējie ir atsevišķi`, await pc.locator('.reg-box > .reg-list li').count() === 0 && await pc.locator('.reg-earlier li').count() >= 1);
      await lesson(tel2, 'finished');
      ok(`${lang}: telefons bez jaunā koda jaunajā nodarbībā neparādās`, true);
      await shot(tel2, `tel-finished-${lang}`);
      await widths(tel2, `${lang}: nodarbība pabeigta`);
      await pc.waitForTimeout(4000);
      ok(`${lang}: vecais telefons nepievienojas`, await pc.locator('.reg-box > .reg-list li').count() === 0);

      // A21: beigtas nodarbības kods tiek noraidīts uzreiz.
      stage = `${lang} beigts kods`;
      await pc.click('#regOpen');
      await pc.waitForSelector('#regBody .reg-code b');
      const code = (await pc.locator('#regBody .reg-code b').textContent()).replace(' ', '');
      const link2 = await pc.locator('#regBody .conn-url').textContent();
      await pc.waitForTimeout(6000);
      await pc.click('#regClose');
      await pc.click('.reg-lesson button'); await pc.click('.reg-lesson button');
      await pc.waitForTimeout(1500);
      const tel3 = await open(vp, `${URL}#/kods`, lang, PHONE);
      await tel3.fill('#joinCode', code);
      const t0 = Date.now();
      await tel3.click('.p-center button[type=submit]');
      await tel3.waitForSelector('.p-center .field-error');
      ok(`${lang}: beigtas nodarbības kodu noraida dažās sekundēs`, Date.now() - t0 < 8000, Date.now() - t0);
      await shot(tel3, `tel-code-${lang}`);
      await widths(tel3, `${lang}: kods`);
      const tel4 = await open(vp, link2, lang, PHONE);
      await tel4.fill('#regName', 'Dace'); await tel4.fill('#regSurname', 'Vilks');
      await tel4.click('.reg-form button[type=submit]');
      await step(tel4, 'gone');
      ok(`${lang}: beigtas nodarbības QR saitei „nav aktīva”`, true);

      // A12: vēstures kartītes un sākumlapa.
      stage = `${lang} vēsture`;
      await pc.evaluate(() => {
        const list = Array.from({ length: 6 }, (_, i) => ({ eventId: `e${i}`, deviceId: 'd', time: Date.now() - i * 40000000, exercise: 'p5', participant: 1, group: true, name: `Aleksandra Bērziņa-Kalniņa ${i}`, groupName: 'VAM 10.A', distance: 10, total: 42,
          shots: [0, 1, 2, 3, 4].map((k) => ({ u: 0.5 + k / 100, v: 0.7, score: 8, time: 1.2 })) }));
        localStorage.setItem('dryray_results_v1', JSON.stringify({ deviceId: 'd', list, deleted: [] }));
        location.hash = '#/rezultati';
      });
      await pc.waitForSelector('.hist-item', { state: 'attached' });
      await widths(pc, `${lang}: rezultāti un vēsture`);
      await pc.locator('.hist-events').scrollIntoViewIfNeeded();
      await shot(pc, `pc-history-${lang}`);
      for (const [hash, name] of [['', 'vadītāja sākums'], ['#/kas', 'kas trenējas'], ['#/privatums', 'privātums']]) {
        await pc.evaluate((h) => { location.hash = h || '#/'; }, hash);
        await pc.waitForTimeout(300);
        await widths(pc, `${lang}: ${name}`);
      }
      await pc.evaluate(() => { location.hash = '#/kas'; });
      await pc.waitForTimeout(300);
      ok(`${lang}: „Kas trenējas?” ekrānā ir tā pati kājene`, await pc.isVisible('#foot'));
      await shot(pc, `pc-who-${lang}`);
      ok(`${lang}: nav JS kļūdu`, [pc, tel, tel2, tel3, tel4].every((p) => !p.errs.length), [pc.errs, tel.errs, tel2.errs, tel3.errs, tel4.errs]);
      for (const p of [pc, tel, tel2, tel3, tel4]) await p.context().close();
    }
  } catch (e) {
    ok('pārbaude pabeigta', false, `${stage}: ${e.message} ${String(e.stack).split('\n').filter((l) => l.includes('aprobacija.cjs:')).join(' ')}`);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
