// 0.14.0 saskarnes regresijas testi ar IMITĒTU kameru (nav fiziska lāzera tests).
// Lietojums: node saskarne.cjs <ports> <grupa>, grupas: sakums dalibnieki iestatijumi dialogi statusi valoda ekrani druka
// „ekrani” var sadalīt pēc platuma, piemēram: node saskarne.cjs 8111 ekrani 1920,1366
const L = require('./lib.cjs');
const [port, grp, part] = process.argv.slice(2);
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} ${grp} | ${name}${pass ? '' : ' | ' + (typeof info === 'string' ? info : JSON.stringify(info))}`); };
const FOUR = [20, 330, 640, 950].map((x) => ({ x, y: 60, w: 290 }));
const ONE = [{ x: 420, y: 20, w: 400 }];

async function open(b, { vp, sheets = 1, saved, lang } = {}) {
  const c = await L.ctx(b, vp);
  if (saved || lang) {
    await c.addInitScript(([s, l]) => {
      if (sessionStorage.getItem('sakts')) return;
      sessionStorage.setItem('sakts', '1');
      if (s) localStorage.setItem('dryray_settings_v1', JSON.stringify(s));
      if (l) localStorage.setItem('dryray_lang', l);
    }, [saved, lang]);
  }
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
  p.imgs = [Array.from({ length: sheets }, (_, i) => L.sheets[i]), sheets === 1 ? ONE : FOUR.slice(0, sheets)];
  await start(p);
  return p;
}
async function start(p) {
  await p.goto(`http://127.0.0.1:${port}/#/iestatijumi`);
  await L.enter(p);
  await p.waitForFunction(() => window.cv && window.cv.Mat, null, { timeout: 40000 });
  await p.evaluate(([u, pos]) => window.__sim.load(u, pos), p.imgs);
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const texts = (p, s) => p.$$eval(s, (e) => e.map((x) => x.textContent.trim()));
const phases = (p, re, all = true) => p.waitForFunction(([r, all]) => {
  const list = [...document.querySelectorAll('.phase')].map((x) => new RegExp(r).test(x.textContent));
  return list.length && (all ? list.every(Boolean) : list.some(Boolean));
}, [re, all], { timeout: 12000 });
const count = (p, n) => p.evaluate((n) => document.querySelector(`#shooterChooser [data-n="${n}"]`).click(), n);
const go = async (p, n) => { await count(p, n); await L.start(p); };
const shot = (p, k = 0, d = 0) => p.evaluate(([k, d]) => window.__sim.shot(k, 105 + d, 148.5), [k, d]);
const live = async (p) => { await p.click('#startAllBtn'); await phases(p, 'Šauj|Shoot', false); await p.waitForTimeout(400); };
const noErrors = (p) => ok('nav JS kļūdu', !p.errs.length, p.errs);

const G = {
  async sakums(b) {
    const p = await open(b);
    for (const [name, pane] of [['shooters', 'shooters'], ['shots', 'exercise'], ['mode', 'equip'], ['cameras', 'equip']]) {
      await L.pane(p, name);
      const vis = await p.$$eval('[data-pane]', (e) => e.filter((x) => x.checkVisibility()).map((x) => x.dataset.pane));
      ok(`sagatavošanā „${name}” redzams tikai savs panelis`, vis.join() === pane, vis);
    }
    await L.pane(p, 'shots');
    const path = [];
    while (await p.isVisible('#nextBtn')) { await p.click('#nextBtn'); if (await p.$eval('#safetyDlg', (e) => e.open)) await p.click('#safetyOk'); path.push(await text(p, '#prepCount')); }
    ok('„Tālāk” iziet visus soļus un beidzas pie pēdējā', path.join() === 'Solis 2 no 6,Solis 3 no 6,Solis 4 no 6,Solis 5 no 6,Solis 6 no 6', path);
    await L.pane(p, 'shots'); await p.fill('#setupShotCustom', '7'); await p.press('#setupShotCustom', 'Enter');
    await L.pane(p, 'mode'); await p.click('#setupModeSeg [data-m="manual"]');
    await p.click('#cameraChooser [data-n="3"]');
    ok('liekas kameras tiek paskaidrotas', /2 kameras/.test(await text(p, '#camCountHint')), await text(p, '#camCountHint'));
    await L.pane(p, 'shots'); await p.fill('#setupShotCustom', '0'); await p.click('#setupShotCustomBtn');
    ok('nederīgs skaits: kļūda blakus laukam, vērtība nemainās', await p.isVisible('#setupShotError') && await p.evaluate(() => JSON.parse(localStorage.getItem('dryray_settings_v1')).setup.shotCount) === 7);
    noErrors(p);
  },

  async dalibnieki(b) {
    const p = await open(b, { sheets: 4 });
    await L.pane(p, 'names');
    await count(p, 4);
    await p.fill('#nameInputs input >> nth=0', '  Anna   Ozola '); await p.fill('#nameInputs input >> nth=1', '<img src=x onerror=alert(1)>'); await p.fill('#nameInputs input >> nth=2', 'Stop Kalns');
    ok('vārdi redzami sadalījumā', (await texts(p, '#assignPreview b')).slice(0, 3).join('|') === 'Anna Ozola|<img src=x onerror=alert(1)>|Stop Kalns', await texts(p, '#assignPreview b'));
    ok('katram savs mērķis', (await texts(p, '.ai-target')).join() === 'Mērķis 1,Mērķis 2,Mērķis 3,Mērķis 4');
    await L.start(p); await phases(p, '^Gatavs');
    const names = await texts(p, '.name');
    ok('vārds katrā logā; HTML netiek izpildīts', names[0] === 'Anna Ozola' && /^<img/.test(names[1]) && names[3] === 'User D' && !(await p.$('.shooter img')), names);
    await L.lang(p, 'en');
    ok('ievadītus vārdus netulko', (await texts(p, '.name')).slice(2).join() === 'Stop Kalns,User D', await texts(p, '.name'));
    await L.lang(p, 'lv');
    ok('visiem dažādas krāsas', await p.$$eval('.shooter', (e) => new Set(e.map((x) => x.style.getPropertyValue('--sh'))).size) === 4);
    ok('4 logi: pogas sauc „visiem” un katrā logā ir savas', await text(p, '#startAllBtn') === 'Sākt visiem' && await p.isVisible('.start'));
    // Viens dalībnieks var sākt atsevišķi.
    await p.click('.start >> nth=1'); await phases(p, 'Šauj', false); await p.waitForTimeout(400); await shot(p, 1);
    const ph = await texts(p, '.phase');
    ok('atsevišķs starts neietekmē citus', ph[1] === 'Šauj! 1/5' && ph[0] === 'Gatavs' && ph[2] === 'Gatavs', ph);
    ok('punkti, vidējais un šāvienu vietas', await p.$$eval('.shooter', (e) => { const s = e[1]; return ['.s-total', '.s-shots', '.s-last', '.s-best', '.s-avg'].map((q) => s.querySelector(q).textContent).join('|') + '|' + s.querySelectorAll('.chip').length + '|' + s.querySelectorAll('.chip.empty').length; }) === '10|1 / 5|10|10|10,0|5|4');
    ok('sērijā mērķi mainīt nevar', await p.$$eval('.target-select', (e) => e.map((x) => x.disabled).join()) === 'false,true,false,false');
    await p.click('.start >> nth=1'); await p.click('.finish-toggle >> nth=1'); await phases(p, 'Pabeigts', false);
    ok('beigās redzams šāvienu saraksts ar laiku', /Kopējais laiks: \d+,\d\d s/.test(await p.$$eval('.shot-catalog', (e) => e[1].innerText)));
    // Mērķa un kameras detaļas.
    await p.click('.details-toggle >> nth=0');
    ok('detaļas rāda kameru un kodus', /10 \/ 20 \/ 30 \/ 40/.test(await p.$eval('.details', (e) => e.innerText)));
    await p.click('.trace-toggle >> nth=0'); ok('kustības līnijas var izslēgt', await text(p, '.trace-toggle') === 'Izslēgtas');
    // Četri logi, četri mērķi: ārpus sērijas mērķi var pārlikt uz citu logu, logi samainās.
    ok('mērķi citos logos nav rezervēti', await p.$eval('.target-select', (e) => [...e.options].map((o) => o.disabled).join()) === 'false,false,false,false,false,false,false,false');
    await p.selectOption('.target-select >> nth=0', '3');
    ok('mērķa pārlikšana samaina logus', await p.$$eval('.target-select', (e) => e.map((x) => x.value).join()) === '3,1,2,0');
    await p.context().close();

    const q = await open(b); await go(q, 1); await phases(q, '^Gatavs');
    ok('1 dalībnieks: viena vadības rinda bez vārda „visiem”', await text(q, '#startAllBtn') === 'Sākt' && !(await q.isVisible('.start')) && !(await q.isVisible('.restart')));
    await q.click('.fullscreen-toggle'); await q.waitForTimeout(400);
    ok('pilnekrānā vadība ir pašā logā', await q.isVisible('.start'));
    await q.evaluate(() => document.exitFullscreen()); await q.waitForTimeout(300);
    await q.click('.arm-toggle'); await q.waitForTimeout(300); await shot(q);
    ok('tests skaita atsevišķi un to pasaka', await text(q, '.phase') === 'Tests · 1 šāviens' && /netiek skaitīti/.test(await text(q, '#appStatus')), [await text(q, '.phase'), await text(q, '#appStatus')]);
    await q.click('.arm-toggle');
    await q.click('.details-toggle >> nth=0');
    await q.selectOption('.target-select >> nth=0', '2'); await q.waitForTimeout(600);
    ok('mērķa maiņa uz brīvu mērķi darbojas', /90 \/ 100/.test(await text(q, '.codes')), await text(q, '.codes'));
    await q.selectOption('.target-select >> nth=0', '0'); await q.click('.details-toggle >> nth=0'); await phases(q, '^Gatavs');
    ok('pēc testa rezultāts ir tukšs', await text(q, '.s-shots') === '0 / 5' && await text(q, '.s-total') === '0');
    noErrors(q);
  },

  async iestatijumi(b) {
    const p = await open(b);
    await L.pane(p, 'names');
    await p.fill('#nameInputs input >> nth=0', 'Anna Ozola');
    await go(p, 1); await phases(p, '^Gatavs');
    await p.click('#settingsToggle');
    for (const t of ['series', 'camera', 'sound', 'advanced']) {
      await p.click(`#tab-${t}`);
      const vis = await p.$$eval('[role=tabpanel]', (e) => e.filter((x) => x.checkVisibility()).map((x) => x.id).join());
      ok(`cilne „${t}” rāda tikai savu saturu`, vis === `set-${t}`, vis);
    }
    await p.keyboard.press('ArrowRight'); ok('bultiņas pārslēdz cilnes', await p.getAttribute('#tab-series', 'aria-selected') === 'true');
    await p.click('#shotPresets [data-n="10"]');
    ok('šāvienu skaits mainās logā un tiek paziņots', await text(p, '.s-shots') === '0 / 10' && /10 šāvienu/.test(await text(p, '#toasts')), await text(p, '#toasts'));
    await p.click('#guidesBtn'); ok('kodu norādes izslēdzas', await text(p, '#guidesBtn') === 'Kodi: izslēgti');
    const set = (id, v) => p.$eval(id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, v);
    await set('#volume', 40); await set('#exposure', 90); await set('#thr', 200); await set('#ref', 300); await set('#glareContrast', 30); await set('#glareArea', 20); await set('#spotSize', 25);
    await p.click('#tab-advanced'); await p.click('#colorSeg [data-c="red"]'); await p.click('#muteBtn');
    ok('web kamerai IR kanālu nerāda', await p.$eval('#irChannelField', (e) => e.classList.contains('hidden')));
    const all = () => p.evaluate(() => [...document.querySelectorAll('#settingsPanel input[type=range]')].map((x) => x.value).join() + '|' + ['#colorSeg', '#shotPresets'].map((s) => document.querySelector(s + ' .on').textContent).join() + '|' + document.querySelector('#guidesBtn').textContent + '|' + document.querySelector('#muteBtn').textContent.trim());
    const before = await all();
    ok('vērtības panelī', before === '90,40,200,300,30,20,25|Sarkans,10|Kodi: izslēgti|Skaņa: izslēgta', before);
    await start(p);
    const chosen = (q) => q.evaluate(() => ['#shooterChooser', '#setupShotPresets', '#setupModeSeg', '#cameraChooser'].map((s) => { const on = document.querySelector(`${s} .on`); return on ? on.dataset.n || on.dataset.m : ''; }).join('|'));
    ok('pēc pārlādes sagatavošana sakrīt', (await chosen(p)).startsWith('1|10|') && await p.inputValue('#nameInputs input >> nth=0') === 'Anna Ozola', await chosen(p));
    await L.start(p); await phases(p, '^Gatavs');
    ok('pēc pārlādes viss saglabājies', await all() === before, await all());
    ok('vārds saglabājies', await text(p, '.name') === 'Anna Ozola');
    await p.click('#settingsToggle'); await p.click('#tab-camera'); await p.click('#resetPanelBtn');
    ok('noklusējums atjauno kameru, bet ne skaļumu', /^100,40,220,200,22,14,18\|Sarkans/.test(await all()), await all());
    await p.keyboard.press('Escape'); ok('Esc aizver paneli', !(await p.isVisible('#settingsPanel')));
    await p.click('#backBtn');
    await L.pane(p, 'cameras'); await p.click('#setupCamProfileSeg [data-p="ir"]'); await L.start(p); await phases(p, '^Gatavs');
    await p.click('#settingsToggle'); await p.click('#tab-camera');
    ok('IR kamerai ir kanāls un savs slieksnis', await p.isVisible('#irChannelField') && await p.inputValue('#thr') === '235', await p.inputValue('#thr'));
    // 0.13.0 saglabātie dati bez vārdiem.
    const q = await open(b, { saved: { setup: { shooterCount: 3, cameraCount: 1, shotCount: 3, detectionMode: 'auto', cameraProfile: 'webcam', deviceIds: [] }, ui: { volume: 20 }, panel: { webcam: { threshold: 190 }, ir: {} } } });
    ok('0.13.0 iestatījumi tiek pārņemti', await chosen(q) === '3|3|auto|1' && await q.inputValue('#volume') === '20', await chosen(q));
    noErrors(p); noErrors(q);
  },

  async dialogi(b) {
    const p = await open(b); await go(p, 1); await phases(p, '^Gatavs');
    await live(p); await shot(p);
    await p.click('#backBtn');
    ok('iziešana sērijas laikā prasa apstiprinājumu', await p.isVisible('#confirmDlg') && await text(p, '#confirmTitle') === 'Beigt treniņu?');
    ok('fokuss uz „Atcelt”', await p.evaluate(() => document.activeElement.id) === 'confirmCancel');
    await p.keyboard.press('p'); ok('taustiņi zem dialoga nestrādā', /^Šauj/.test(await text(p, '.phase')), await text(p, '.phase'));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok('Esc atceļ, sērija turpinās ar rezultātu', await p.isVisible('#app') && await text(p, '.phase') === 'Šauj! 1/5', await text(p, '.phase'));
    await p.click('#restartAllBtn'); await p.click('#confirmCancel'); ok('restarts atcelts, rezultāts paliek', await text(p, '.phase') === 'Šauj! 1/5');
    await p.keyboard.press('r'); ok('arī taustiņš R prasa apstiprinājumu', await p.isVisible('#confirmDlg'));
    await p.click('#confirmOk'); await phases(p, '^Gatavs'); ok('apstiprināts restarts sāk no nulles', await text(p, '.s-shots') === '0 / 5');
    await live(p); await shot(p); await L.stop(p, '#stopAllBtn'); await phases(p, 'Pabeigts');
    ok('pārtraucot rezultāts paliek un tiek paziņots', await text(p, '.s-total') === '10' && /apturēta/.test(await text(p, '#toasts')));
    await p.click('#restartAllBtn'); await phases(p, '^Gatavs'); ok('pabeigtu sēriju restartē bez jautājuma', !(await p.isVisible('#confirmDlg')));
    await p.click('#backBtn'); ok('bez sērijas izvēlnē atgriežas uzreiz', await p.isVisible('#setup'));
    ok('kameras izslēgtas', await p.evaluate(() => window.__sim.streams.every((s) => s.getTracks().every((t) => t.readyState === 'ended'))));
    await L.start(p); await phases(p, '^Gatavs'); await live(p); await p.click('#backBtn'); await p.click('#confirmOk');
    ok('apstiprināta iziešana', await p.isVisible('#setup') && !(await p.isVisible('#app')));
    noErrors(p);
  },

  async statusi(b) {
    const p = await open(b, { sheets: 2 });
    await go(p, 3); await phases(p, '^Gatavs', false); await p.waitForTimeout(700);
    ok('daļēja gatavība ar skaitu', /^Gatavi 2 no 3/.test(await text(p, '#appStatus')), await text(p, '#appStatus'));
    ok('neatrastais mērķis savā logā', (await texts(p, '.phase'))[2] === 'Mērķis nav atrasts', await texts(p, '.phase'));
    ok('bez sērijas „Pauze” un „Pārtraukt” nav pieejamas', await p.isDisabled('#pauseAllBtn') && await p.isDisabled('#stopAllBtn'));
    await p.click('#startAllBtn'); ok('daļējs starts tiek paskaidrots', /Sāk 2 no 3/.test(await text(p, '#toasts')), await text(p, '#toasts'));
    await phases(p, 'Šauj', false); ok('trešais nesāk', (await texts(p, '.phase'))[2] === 'Mērķis nav atrasts');
    await p.click('.start >> nth=0'); await p.click('.finish-toggle >> nth=0'); await p.waitForTimeout(200);
    ok('statuss skaita pabeigušos', /Pabeiguši 1 no 3/.test(await text(p, '#appStatus')), await text(p, '#appStatus'));
    await p.context().close();
    const q = await open(b); await q.evaluate(() => window.__sim.load([], [])); await go(q, 1); await q.waitForTimeout(900);
    ok('bez mērķa neraksta „Gatavs”', /^Mērķis nav atrasts/.test(await text(q, '#appStatus')), await text(q, '#appStatus'));
    await q.click('#startAllBtn'); ok('starts bez mērķa pasaka, ko darīt', /Parādi kamerai/.test(await text(q, '#toasts')) && await text(q, '.phase') === 'Mērķis nav atrasts');
    await q.click('.arm-toggle', { force: true }).catch(() => {}); ok('tests bez mērķa nav pieejams', await q.isDisabled('.arm-toggle'));
    // Otrais treniņš ar lēnu kameru: iepriekšējie logi un aktīvas pogas nedrīkst palikt.
    const z = await open(b, { sheets: 2 }); await go(z, 2); await phases(z, '^Gatavs'); await z.click('#backBtn');
    await z.evaluate(() => { const g = navigator.mediaDevices.getUserMedia; navigator.mediaDevices.getUserMedia = async (k) => { await new Promise((r) => setTimeout(r, 1500)); return g(k); }; });
    await go(z, 2); await z.waitForTimeout(300);
    ok('kamēr kamera slēdzas, nav veco logu', !(await z.$$('.shooter')).length && await text(z, '#appStatus') === 'Ieslēdz kameras…', await text(z, '#appStatus'));
    ok('kamēr kamera slēdzas, vadība nav pieejama', await z.$$eval('.global-controls button', (e) => e.every((x) => x.disabled)), await z.$$eval('.global-controls button', (e) => e.map((x) => [x.id, x.disabled, x.className])));
    await z.keyboard.press('Space'); ok('taustiņš tad neko nesāk', !(await text(z, '#toasts')));
    await phases(z, '^Gatavs'); await live(z); ok('pēc ieslēgšanas treniņš sākas', (await texts(z, '.phase')).every((x) => /^Šauj/.test(x)));
    noErrors(z);
    noErrors(q);
  },

  async valoda(b) {
    const p = await open(b, { sheets: 2 });
    const raw = () => p.evaluate(() => [...document.querySelectorAll('[data-i18n]')].filter((e) => !e.textContent.trim()).map((e) => e.dataset.i18n));
    ok('nav tukšu tekstu (LV)', !(await raw()).length, await raw());
    const attrs = () => p.evaluate(() => [...document.querySelectorAll('[title],[aria-label],[placeholder]')].flatMap((e) => ['title', 'aria-label', 'placeholder'].map((a) => e.getAttribute(a))).filter((v) => v && /[āčēģīķļņšūž]/i.test(v)));
    await L.lang(p, 'en');
    ok('EN: padomi un apraksti bez latviešu teksta', !(await attrs()).length, await attrs());
    ok('lapas valoda un nosaukums', await p.evaluate(() => document.documentElement.lang + '|' + document.title) === 'en|DRYRAY — laser shooting training');
    await go(p, 2); await phases(p, '^Ready'); await p.waitForTimeout(300);
    ok('EN treniņā', await text(p, '#appStatus') === 'Everyone is ready. Press “Start all”.' && !(await attrs()).length, [await text(p, '#appStatus'), await attrs()]);
    // Valodas maiņa sērijas laikā nedrīkst neko pārtraukt.
    await live(p); await shot(p); await L.lang(p, 'lv');
    ok('maiņa sērijas laikā', (await texts(p, '.phase')).join() === 'Šauj! 1/5,Šauj! 0/5' && await text(p, '#pauseAllBtn') === 'Pauze visiem' && await text(p, '.s-avg') === '10,0', await texts(p, '.phase'));
    await L.lang(p, 'en'); ok('decimālzīme pēc valodas', await text(p, '.s-avg') === '10.0');
    await p.reload(); ok('valoda saglabājas', await p.getAttribute('html', 'lang') === 'en');
    noErrors(p);
  },

  async ekrani(b) {
    const sizes = [[1920, 1080], [1366, 768], [1280, 720], [1024, 768], [820, 1180], [768, 1024], [844, 390], [683, 384], [390, 844], [360, 640], [320, 568]]
      .filter(([w]) => !part || part.split(',').includes(String(w)));
    const check = (p) => p.evaluate(() => {
      const vis = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
      const name = (e) => `${e.id || e.className}:${e.textContent.trim().slice(0, 20)}`;
      const buttons = [...document.querySelectorAll('button,select,input')].filter(vis);
      const drawer = document.querySelector('.drawer:not(.hidden)');
      return {
        horizontali: document.documentElement.scrollWidth > innerWidth ? [document.documentElement.scrollWidth] : [],
        arpus: buttons.filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).map(name),
        mazas: buttons.filter((e) => e.type !== 'range' && e.getBoundingClientRect().height < 40).map(name),
        nogriezti: [...document.querySelectorAll('button,.hex-label,.hex-value,.stat b,.stat span,h1,h2:not(.name),h3')].filter(vis).filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(name),
        sikiBurti: [...document.querySelectorAll('body *')].filter((e) => vis(e) && !e.children.length && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13).map(name),
        parklajas: drawer ? [] : [...document.querySelectorAll('.shooter')].flatMap((s) => {
          const r = (q) => s.querySelector(q).getBoundingClientRect();
          const box = s.getBoundingClientRect(), v = r('.view-target'), side = r('.side'), head = r('.shooter-head'), ctl = r('.shooter-controls'), sc = r('.scoreboard');
          const hit = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
          const out = [];
          if (hit(v, side)) out.push('attēls/punkti'); if (hit(v, head)) out.push('attēls/galvene'); if (hit(sc, ctl)) out.push('punkti/pogas');
          if (side.bottom > box.bottom + 1 || ctl.bottom > box.bottom + 1) out.push('ārpus loga'); if (v.height < 130 || v.width < 130) out.push(`attēls ${Math.round(v.width)}x${Math.round(v.height)}`);
          return out;
        })
      };
    });
    const empty = (r) => Object.values(r).every((x) => !x.length);
    const only = (r) => Object.fromEntries(Object.entries(r).filter(([, v]) => v.length).map(([k, v]) => [k, v.slice(0, 5)]));
    await Promise.all(['lv', 'en'].map(async (lang) => {
      for (const [w, h] of sizes) {
        const p = await open(b, { vp: { width: w, height: h }, sheets: 4, lang });
        const problems = {};
        let at = 'sākums';
        try {
        const see = async (name) => { at = name; const r = await check(p); if (!empty(r)) problems[name] = only(r); };
        for (const c of ['shooters', 'shots', 'mode', 'cameras']) { await L.pane(p, c); if (c === 'shooters') await count(p, 4); if (c === 'cameras') { await p.click('#cameraChooser [data-n="4"]'); await p.click('#enumBtn'); await p.waitForTimeout(150); await p.click('#cameraChooser [data-n="1"]'); } await see(`sākums/${c}`); }
        for (const n of [1, 2, 3, 4]) {
          await go(p, n); await phases(p, '^(Gatavs|Ready)'); await see(`gatavs ${n}`);
          if (n === 4 || n === 1) {
            await p.click('#startAllBtn'); await phases(p, 'Šauj|Shoot'); await p.waitForTimeout(400); await shot(p, 0); await see(`sērija ${n}`);
            await L.stop(p, '#stopAllBtn'); await p.waitForTimeout(150); await see(`beigas ${n}`);
          }
          if (n === 4) for (const t of ['series', 'camera', 'sound', 'advanced']) { if (!(await p.isVisible('#settingsPanel'))) await p.click('#settingsToggle'); await p.click(`#tab-${t}`); await see(`iestatījumi/${t}`); }
          if (n === 4) await p.click('#settingsClose');
          await p.click('#backBtn');
        }
        } catch (e) { problems.izpilde = `pēc „${at}”: ${e.message.slice(0, 300)}`; await p.screenshot({ path: `shots/kluda_${w}_${lang}.png` }); }
        if (p.errs.length) problems.js = p.errs;
        ok(`${w}x${h} ${lang.toUpperCase()}: nekas nepārklājas, nav nogriezts un ir sasniedzams`, !Object.keys(problems).length, problems);
        await p.context().close();
      }
    }));
  },

  async druka(b) {
    const c = await L.ctx(b); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/targets/generator.html`); await p.waitForSelector('.sheet');
    ok('4 lapas ar 5 kodiem katrā', await p.$$eval('.sheet', (e) => e.map((s) => s.querySelectorAll('.mwrap svg').length).join()) === '5,5,5,5');
    ok('lapa ir A4', await p.$eval('.sheet', (e) => { const r = e.getBoundingClientRect(); return Math.abs(r.width - 793.7) < 1 && Math.abs(r.height - 1122.5) < 1; }));
    await p.click('[data-lang-set="en"]');
    ok('EN bez latviešu teksta', !/[āčēģīķļņšūž]/i.test(await p.evaluate(() => document.body.innerText)) && (await texts(p, '.sheet .sh-title'))[1] === 'DRYRAY — TARGET 2');
    ok('valodas maiņa lapas nedubulto', (await p.$$('.sheet')).length === 4);
    noErrors(p);
  }
};

(async () => {
  const b = await L.launch();
  try { await G[grp](b); } catch (e) { bad++; console.log(`KĻŪDA ${grp} | izpilde | ${e.message.slice(0, 500)}`); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
