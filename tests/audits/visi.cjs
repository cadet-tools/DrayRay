// Visas automātiskās pārbaudes ar vienu komandu: npm test. To pašu palaiž GitHub Actions.
// Visur IMITĒTA kamera; tas nav fiziska lāzera tests.
// Atsevišķas grupas: node visi.cjs saskarne  vai  node visi.cjs "stabilitate.cjs 8111 kludas"
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');

const PORT = 8111;
const LIMIT_MS = 180000;
const group = (file, names) => names.map((n) => ({ cmd: `${file} ${PORT} ${n}` }));
const JOBS = [
  { cmd: 'versija.cjs' },
  { cmd: 'valodas.cjs' },
  { cmd: 'licences.cjs' },
  { cmd: 'grupa.cjs' },
  ...group('platforma.cjs', ['boot', 'navigacija', 'valodas', 'konti', 'kajene', 'tastatura', 'pieejamiba', 'resursi', 'ekrani 360,390', 'ekrani 768,1024', 'ekrani 1366,1920', 'ekrani 2560,3840']),
  ...group('saskarne.cjs', ['ekrani 1920,1366', 'ekrani 1280,820', 'ekrani 768,390,320', 'ekrani 1024,844', 'ekrani 683,360',
    'sakums', 'dalibnieki', 'iestatijumi', 'dialogi', 'statusi', 'valoda', 'druka']),
  ...group('stabilitate.cjs', ['bezsaiste', 'navigacija', 'kludas', 'pieejamiba', 'mobilais', 'ilgums']),
  ...group('izglitiba.cjs', ['logika', 'rezims', 'pieskariens add,coord', 'pieskariens mean,react', 'pieskariens quiz,memory', 'tastatura', 'stunda', 'jautajumi', 'pieejamiba',
    'ekrani 3840,1920,1366', 'ekrani 1280,1180,1024', 'ekrani 820,768,844', 'ekrani 390,360,320']),
  ...group('biblioteka.cjs', ['logika', 'redaktors', 'biblioteka', 'fails', 'drosiba', 'pieejamiba',
    'ekrani 3840,1920,1366', 'ekrani 1280,1180,1024', 'ekrani 820,768,844', 'ekrani 390,360,320']),
  ...group('faze2.cjs', ['pauze', 'kamera', 'saglabat', 'valoda', 'izkartojums']),
  ...group('celi.cjs', ['individuali', 'kludas', 'atradumi', 'atsauksmes', 'uztversana', 'telefons', 'sarkanais', 'gulus', 'vesture', 'analize', 'krajums', 'vaditajs', 'sakumlapas']),
  { cmd: `konta.cjs ${PORT}` },
  { cmd: `bez-pieteiksanas.cjs ${PORT}` },
  { cmd: `konti-dati.cjs ${PORT}` },
  { cmd: `drive.cjs ${PORT}` },
  { cmd: `licences-serveris.cjs ${PORT}` },
  { cmd: `bezinterneta.cjs` },
  { cmd: `savienojums.cjs ${PORT}` },
  { cmd: `starpnieks.cjs ${PORT}` },
  // Divas pārlūka sesijas ar video plūsmu: noslogotā datorā 130 ms uzplaiksnījums pazūd (B-04), tāpēc skrien viena pati.
  { cmd: `telefons.cjs ${PORT}`, solo: true },
  { cmd: `dalibnieks.cjs ${PORT}` },
  // Divas valodas ar pilnu nodarbības gaitu un sērijām: ap 4 min.
  { cmd: `pieteiksanas.cjs ${PORT}`, limit: 420000 },
  { cmd: `ekrans.cjs ${PORT}` },
  { cmd: `merki.cjs ${PORT}` },
  { cmd: `studio.cjs ${PORT}` },
  ...group('scenariji.cjs', ['individuali', 'vingrinajums', 'vaditajs', 'izmeginasana', 'rezimi', 'iestatijumi', 'datori', 'jauktais']),
  // Abas uz GitHub ilgst 140–160 s (180 s ir par maz rezervei); pārbaudes tās pašas.
  { cmd: `kameras.cjs ${PORT}`, limit: 300000 },
  { cmd: `kameras.cjs ${PORT} nodarbiba` },
  { cmd: `labojumi.cjs ${PORT}` },
  ...group('bridinajumi.cjs', ['kartites', 'nepareizs', 'vairaki', 'atskirt', 'kameras']),
  ...group('mekle.cjs', ['mekle', 'jauta', 'serija', 'divi', 'dala', 'numurs', 'zonas', 'kodi']),
  ...group('atskanosana.cjs', ['logika', 'dators', 'telefons']),
  { cmd: `rezultati.cjs ${PORT}` },
  { cmd: `dalibnieku-dati.cjs ${PORT}` },
  { cmd: `progress.cjs ${PORT}` },
  { cmd: `parskats.cjs ${PORT}` },
  { cmd: `balss.cjs ${PORT} iestatijumi` },
  { cmd: `balss.cjs ${PORT} serija` },
  { cmd: `balss.cjs ${PORT} dalibnieki` },
  { cmd: `balss.cjs ${PORT} signals` },
  ...group('klausisanas.cjs', ['macisana', 'savaBalss', 'serija', 'dalibnieki', 'signals']),
  ...group('izaicinajumi.cjs', ['logika', 'diena', 'vingrinajums', 'kurss', 'skati']),
  { cmd: `pozicijas.cjs ${PORT}` },
  { cmd: `skeneris.cjs ${PORT}` },
  { cmd: `apmaciba.cjs ${PORT}`, limit: 420000 },
  { cmd: `aprobacija.cjs ${PORT}`, limit: 420000 },
  { cmd: `apkart.cjs ${PORT}`, limit: 300000 },
  { cmd: `paligs.cjs ${PORT}` },
  { cmd: `celvedis.cjs ${PORT}`, limit: 600000 }, // katru scenāriju iziet pa solim trīs skatos
  { cmd: 'drilli-logika.mjs' },
  { cmd: 'vadibas-lapa.mjs' },
  ...group('drilli.cjs', ['parskats', 'grupesana', 'ieskaite', 'laiks', 'atrums', 'signals', 'izvele', 'seciba', 'precizitate', 'priekslaicigs', 'atrums2', 'reakcija', 'secibaduelis', 'izslegsana', 'neizskirts', 'vieta', 'laiksignals', 'serija', 'duelis101', 'zonas', 'kvalifikacija', 'apli', 'siluetuduelis', 'kilnieks', 'kilniekaduelis', 'galva', 'figuras', 'atmina', 'nepareizaLapa', 'jauktais', 'jauktaisKartas', 'viensNumurs', 'drukasNumurs', 'apluseciba', 'sektori', 'duelis301', 'lapas', 'telefons', 'vaditajs', 'nodarbibasDuelis', 'nodarbibasKartas', 'nodarbibasMerki', 'valodas']),
  // Aprobācijas režīms testa vides būvē ar īsto serveri un imitētu GitHub.
  ...group('aprobacijas-rezims.cjs', ['gaita', 'bezsaiste', 'kludas', 'skati', 'publiska', 'logi', 'komentari']),
  { cmd: `projektors.cjs ${PORT}` },
  // Uztveršanas etalons: tie paši kadri, tie paši notikumi.
  { cmd: `dzinejs.cjs ${PORT}` },
  ...group('uzdevums.cjs', ['logika', 'sagatavosana', 'temps', 'lapas', 'duelis', 'kopa', 'rinda', 'ekrans', 'telefons']),
  ...group('trase.cjs', ['redaktors', 'stacijas', 'parravums', 'vaditajs']),
  ...group('lapas.cjs', ['katalogs', 'druka', 'biblioteka', 'vadiba']),
  // Uztveršanas pamats: imitēti punkti zināmās vietās. K1–K6 šeit netiek vērtētas.
  { cmd: `suite.cjs app ${PORT} score`, expect: '[[10,9,8,5,0]]' }
];

const run = (cmd, limit = LIMIT_MS) => new Promise((resolve) => {
  const started = Date.now();
  const child = spawn(process.execPath, cmd.split(' '), { cwd: __dirname });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { out += d; });
  const timer = setTimeout(() => { out += `\nKĻŪDA pārsniegts ${limit / 1000} s laiks`; child.kill('SIGKILL'); }, limit);
  child.on('close', (code) => { clearTimeout(timer); resolve({ code, out, s: Math.round((Date.now() - started) / 1000) }); });
});

const portOpen = () => new Promise((resolve) => {
  const s = net.connect(PORT, '127.0.0.1');
  s.on('connect', () => { s.destroy(); resolve(true); });
  s.on('error', () => resolve(false));
});

(async () => {
  const only = process.argv[2];
  const jobs = JOBS.filter((j) => !only || j.cmd.includes(only));
  if (!jobs.length) { console.log(`Nav tādas grupas: ${only}`); process.exit(1); }
  fs.mkdirSync(`${__dirname}/shots`, { recursive: true });

  let server = null;
  if (!(await portOpen())) {
    server = spawn(process.execPath, ['srv.cjs'], { cwd: __dirname, stdio: 'ignore' });
    for (let i = 0; i < 50 && !(await portOpen()); i++) await new Promise((r) => setTimeout(r, 100));
  }
  let failed = 0, checks = 0;
  const rows = [];
  try {
    // Mērķu attēlus vienmēr veido no pašreizējām drukas lapām.
    const gen = await run('gen.cjs');
    if (gen.code) throw new Error(`Mērķu attēli nav sagatavoti:\n${gen.out}`);

    const queue = jobs.filter((j) => !j.solo), alone = jobs.filter((j) => j.solo);
    const worker = async (list) => {
      for (let job; (job = list.shift());) {
        const r = await run(job.cmd, job.limit);
        const okCount = (r.out.match(/^OK/gm) || []).length;
        const pass = !r.code && !/^KĻŪDA/m.test(r.out) && (job.expect ? r.out.includes(job.expect) : okCount > 0);
        checks += job.expect && pass ? 1 : okCount;
        if (!pass) failed++;
        rows.push([pass ? 'OK' : 'KĻŪDA', job.cmd.replace(` ${PORT}`, ''), job.expect ? 1 : okCount, r.s]);
        console.log(`${pass ? 'OK   ' : 'KĻŪDA'} ${job.cmd} (${r.s} s)`);
        if (!pass) console.log(r.out.split('\n').filter((l) => !/^OK/.test(l)).join('\n'));
      }
    };
    const workers = process.env.AUDIT_SERIAL === '1' ? 1 : Math.max(1, Math.min(3, os.cpus().length - 1));
    await Promise.all(Array.from({ length: workers }, () => worker(queue)));
    await worker(alone);
  } catch (e) {
    failed++;
    console.log(e.message);
  } finally {
    server?.kill();
  }
  const total = `${checks} pārbaudes izturētas, ${failed} grupas ar kļūdām (no ${jobs.length}).`;
  console.log(`\n${total}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## DRYRAY saskarnes testi\n\n${total} Imitēta kamera, nevis fizisks lāzers.\n\n| Rezultāts | Grupa | Pārbaudes | Laiks, s |\n|---|---|---|---|\n${rows.map((r) => `| ${r.join(' | ')} |`).join('\n')}\n`);
  }
  process.exit(failed ? 1 : 0);
})();
