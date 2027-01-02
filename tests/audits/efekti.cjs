// Vingrinājumu efektu pamati (fx/), vēl nepieslēgti programmai.
// Lietojums: node efekti.cjs <ports>
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} efekti | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

(async () => {
  const b = await L.launch();
  try {
    const p = await (await L.ctx(b)).newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/`);
    const r = await p.evaluate(async () => {
      const { AudioEngine } = await import('/src/audio.js');
      const { shotSound, hitPop } = await import('/src/fx/shot.js');
      const { createCells } = await import('/src/fx/cells.js');
      const { targetSvg } = await import('/src/flow/targetSvg.js');
      const css = document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/css/shot-fx.css' }));
      await new Promise((res) => { css.onload = res; });
      const audio = new AudioEngine();
      const loud = shotSound(audio);
      audio.setMuted(true);
      const muted = shotSound(audio);

      const svg = targetSvg({ rings: 10, center: { x: 0.5, y: 0.5 } }, 'x');
      document.body.append(svg);
      const mark = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      mark.setAttribute('class', 'dt-shot');
      mark.innerHTML = '<circle cx="500" cy="500" r="20"></circle>';
      svg.append(mark);
      hitPop(mark);
      const added = mark.querySelectorAll('.fx-ring').length;
      await new Promise((res) => setTimeout(res, 1000));
      const left = mark.querySelectorAll('.fx-ring').length;

      const canvas = document.body.appendChild(Object.assign(document.createElement('canvas'), { className: 'fx-cells' }));
      const cells = createCells(canvas);
      const drawn = () => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v) => v);
      const frames = () => new Promise((res) => setTimeout(res, 150));
      cells.start(); await frames();
      const on = drawn();
      cells.stop(); dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 50 })); await frames();
      return { loud, muted, added, left, on, off: drawn() };
    });
    ok('šāviena skaņa skan, izslēgta skaņa klusē', r.loud === true && r.muted === false, r);
    ok('trāpījuma aplis parādās un pazūd', r.added === 1 && r.left === 0, r);
    ok('šūnu fons zīmējas un pēc apturēšanas paliek tukšs', r.on && !r.off, r);
    ok('nav JS kļūdu', !errs.length, errs);
  } catch (e) { ok('izpilde', false, e.message); }
  await b.close();
  process.exit(bad ? 1 : 0);
})();
