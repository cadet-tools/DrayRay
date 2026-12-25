// Kļūdu analīzes loģika ar zināmām trāpījumu grupām. Bez pārlūka; praksē sliekšņi nav pārbaudīti.
const path = require('path');
const { pathToFileURL } = require('url');

(async () => {
  const { analyseGroup } = await import(pathToFileURL(path.join(__dirname, '../../app/src/analysis/group.js')));
  const cfg = { ringStep: 0.045, targetAspect: 273 / 186 };
  // Punkti gredzena platumos no centra: x pa labi, y uz leju.
  const shots = (list) => list.map(([x, y]) => ({ u: 0.5 + x * cfg.ringStep, v: cfg.targetAspect / 2 + y * cfg.ringStep }));
  const around = (x, y, rx, ry) => shots(Array.from({ length: 8 }, (_, i) => [x + rx * Math.cos(i * Math.PI / 4), y + ry * Math.sin(i * Math.PI / 4)]));
  let failed = 0;
  const check = (name, got, want) => {
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (!ok) failed += 1;
    console.log(`${ok ? 'OK ' : 'NĒ '} ${name}${ok ? '' : `: ${JSON.stringify(got)} != ${JSON.stringify(want)}`}`);
  };
  const run = (list, hand) => analyseGroup(list, cfg, hand);
  const pick = (r) => [r.shape, r.sector, r.causes];

  check('par maz šāvienu', run(shots([[0, 0], [1, 1]])), { state: 'few', count: 2, need: 1 });
  const three = run(shots([[-1, -5], [4, 3], [-4, 2]]));
  check('trīs negrupēti', [three.state, three.shape, three.early, three.causes[0]], ['ok', 'scattered', true, 'focus']);
  check('cieša centrā', pick(run(around(0, 0, 0.6, 0.6))), ['tight', null, []]);
  check('pa kreisi', pick(run(around(-4, 0, 2, 2))), ['normal', 'w', ['finger', 'sights']]);
  check('lejā pa kreisi', pick(run(around(-3, 3, 2, 2))), ['normal', 'sw', ['shoulder', 'sights']]);
  check('lejā', pick(run(around(0, 4, 2, 2))), ['normal', 's', ['support', 'sights']]);
  check('lejā pa labi', pick(run(around(3, 3, 2, 2))), ['normal', 'se', ['jerk', 'sights']]);
  check('augšā pa labi', pick(run(around(3, -3, 2, 2))), ['normal', 'ne', ['palm', 'sights']]);
  check('augšā pa kreisi', pick(run(around(-3, -3, 2, 2))), ['normal', 'nw', ['follow', 'anticipate', 'sights']]);
  check('pa labi: shēmās iemesla nav', pick(run(around(4, 0, 2, 2))), ['normal', 'e', ['sights']]);
  check('kreilim puses mainās', pick(run(around(3, 3, 2, 2), 'left')), ['normal', 'se', ['shoulder', 'sights']]);
  check('kreilim pirksts pa labi', pick(run(around(4, 0, 2, 2), 'left')), ['normal', 'e', ['finger', 'sights']]);
  check('cieša ārpus centra', pick(run(around(3, -3, 0.5, 0.5))), ['tight', 'ne', ['palm', 'forced', 'sights']]);
  check('horizontāli', pick(run(around(0, 0, 4, 0.4))), ['horizontal', null, ['cant', 'frontsight']]);
  check('vertikāli', pick(run(around(0, 0, 0.4, 4))), ['vertical', null, ['breath', 'eye', 'stance']]);
  check('izkliedēta', pick(run(around(0, 0, 5, 5))), ['scattered', null, ['focus', 'stance', 'breath', 'finger']]);
  const flyer = run([...around(0, 0, 0.6, 0.6), ...shots([[9, 9]])]);
  check('viens tāls šāviens', [flyer.outliers, flyer.shape, flyer.sector], [1, 'tight', null]);
  const sink = run(shots([[0, -2], [1, -2], [0, -1], [0, 1], [1, 2], [0, 2]]));
  check('slīd uz leju', [sink.seen, sink.causes.includes('support')], [['sinking'], true]);
  const quick = run(around(0, 0, 2, 2).map((s) => ({ ...s, time: 0.4 })));
  check('ātra šaušana', [quick.seen, quick.causes], [['fast'], ['anticipate']]);
  const data = around(-4, 0, 2, 2), before = JSON.stringify(data);
  run(data);
  check('trāpījumus nemaina', JSON.stringify(data) === before, true);

  console.log(failed ? `Neizturēti: ${failed}` : 'Viss izturēts.');
  process.exit(failed ? 1 : 0);
})();
