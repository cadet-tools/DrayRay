// LV/EN vārdnīcas pārbaude bez pārlūka: abas valodas, vienādi parametri, visas atslēgas lietotas un neviena netrūkst.
const fs = require('fs');
const path = require('path');
const app = path.join(__dirname, '../../app');
const read = (f) => fs.readFileSync(path.join(app, f), 'utf8');
let bad = 0;
const ok = (name, list) => { if (list.length) bad++; console.log(`${list.length ? 'KĻŪDA' : 'OK  '} valodas | ${name}${list.length ? ' | ' + list.join('; ') : ''}`); };

(async () => {
  global.localStorage = { getItem: () => null, setItem() {} };
  const { textTable } = await import('data:text/javascript;base64,' + Buffer.from(read('src/i18n.js')).toString('base64'));
  const T = textTable();
  const keys = Object.keys(T);
  const forms = (v) => (typeof v === 'object' ? Object.values(v) : [v]);
  const params = (v) => [...new Set(forms(v).join(' ').match(/\{\w+\}/g) || [])].sort().join();

  ok('katrai atslēgai ir abas valodas', keys.filter((k) => T[k].length !== 2 || T[k].some((v) => forms(v).some((s) => !s || !s.trim()))));
  ok('abās valodās ir vienādi parametri', keys.filter((k) => params(T[k][0]) !== params(T[k][1])));
  ok('daudzskaitlim ir visas formas', keys.filter((k) => T[k].some((v, i) => typeof v === 'object' && (i ? ['one', 'other'] : ['zero', 'one', 'other']).some((f) => !v[f]))));
  ok('angļu tekstos nav latviešu burtu', keys.filter((k) => forms(T[k][1]).some((s) => /[āčēģīķļņšūž]/i.test(s))));

  const files = ['index.html', 'dev.html', 'targets/generator.html', ...fs.readdirSync(path.join(app, 'src'), { recursive: true }).filter((f) => f.endsWith('.js') && f !== 'i18n.js').map((f) => `src/${f.split(path.sep).join('/')}`)];
  const code = files.map(read).join('\n');
  const isKey = /['":`]((?:app|own|cap|mix|lang|common|person|target|camera|setup|cell|shooters|shots|mode|cams|bar|all|one|status|cam|phase|win|score|legend|light|set|cal|aruco|toast|dlg|print|edu|task|about|level|shape|lib|cat|ed|nav|foot|boot|acc|who|menu|home|ex|prep|equip|safety|solo|feed|calib|dist|hist|rounds|grp|conn|reg|me|rot|queue|note|an|course|res|dm|lane|zoom|scan|tip|studio|drill|control|proj|prog|day|crs|rep|voice|listen|sc|tour|sheet|alert|drive|lic|adm|beta|srv|trase|gate|start|st|hub|replay|plan)\.[a-zA-Z0-9.]+)(?=['";`])/g;
  const used = new Set([...code.matchAll(isKey)].map((m) => m[1]));
  ok('visas lietotās atslēgas ir vārdnīcā', [...used].filter((k) => !T[k]));
  // Saliktas atslēgas: `cell.${solis}`, `${all|one}.poga`.
  const dynamic = /^plan\.(kind|pace|paceHint|sub)\.|^(dm\.(level|src|flag|shape|size)|an|course|cell|all|one|edu\.cell|task|about|level|shape|cat|lib|nav|who|ex|prep|drill\.(zone|shade|shape)|tour\.ex\d|drive|lic|adm|beta|srv|gate|st|hub)\.|^replay\.(right|left|up|down)$/;
  ok('vārdnīcā nav lieku atslēgu', keys.filter((k) => !used.has(k) && !dynamic.test(k)));

  // Teksti kodā ārpus vārdnīcas (komentāri neskaitās).
  const stray = [];
  for (const f of files) {
    if (f === 'src/edu/questions.js') continue; // abu valodu jautājumus pārbauda izglitiba.cjs
    if (f.startsWith('src/drills/catalog/')) continue; // abas valodas prasa vingrinājuma shēma (drilli-logika)
    if (f === 'src/tour/content.js') continue; // abu valodu pārus pārbauda celvedis.cjs
    if (f === 'src/tour/match.js') continue; // meklēšanas vārdi, ne ekrāna teksts
    if (f === 'src/tour/tour.js') continue; // vides maiņas soļi ir [lv, en] pāros
    if (f === 'src/targets/catalog.js') continue; // lapu tekstiem abas valodas pārbauda lapas.cjs
    if (f.startsWith('src/content/')) continue; // garie teksti: abu valodu uzbūvi salīdzina zemāk
    const body = read(f).replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$|\s\/\/ .*$/gm, '').replace(/<p id="boot"[\s\S]*?<\/p>/, '');
    body.split('\n').forEach((line) => { if (/[āčēģīķļņšūž]/i.test(line)) stray.push(`${f}: ${line.trim().slice(0, 60)}`); });
  }
  ok('nav tekstu ārpus vārdnīcas', stray);
  // Garajiem tekstiem abās valodās vienāda uzbūve: tie paši bloki, punktu un rindu skaits, tās pašas saites.
  const shape = (list) => JSON.stringify(list.map(([type, data]) => [type, Array.isArray(data) ? data.length : 1, (JSON.stringify(data).match(/\]\(([^)]+)\)/g) || []).join()]));
  const uneven = [];
  const url = (code) => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  const info = url(read('src/content/info.js'));
  for (const f of fs.readdirSync(path.join(app, 'src/content')).filter((n) => n !== 'info.js')) {
    const mod = (await import(url(read(`src/content/${f}`).replace("'./info.js'", `'${info}'`)))).default;
    for (const [name, pair] of Object.entries(mod.lv ? { '': mod } : mod)) {
      if (shape(pair.lv) !== shape(pair.en)) uneven.push(`${f} ${name}`.trim());
      if (/[āčēģīķļņšūž]/i.test(JSON.stringify(pair.en).replace(/Jānis/g, ''))) uneven.push(`${f}: latviešu burti angļu tekstā`);
    }
  }
  ok('garajiem tekstiem abās valodās vienāda uzbūve', uneven);
  process.exit(bad ? 1 : 0);
})();
