// Kuri aprobācijas soļi jāatkārto pēc izmaiņām (P23): node progress/atkartot.cjs <vecais commit> [jaunais commit]
// Mainītos failus salīdzina ar data.json modules[].files. Tas ir priekšlikums izstrādātājam: sīkam, nesaistītam labojumam soļus neatkārto.
// Izvēlētos soļus ieraksta jaunās versijas approvals[].checks ar result „none”; tad CONTROL un panelis tos rāda kā „Jāpārbauda atkārtoti”.
const cp = require('child_process'), path = require('path');
const affected = (data, files) => data.modules.filter((m) => m.files.some((f) => files.some((x) => x.startsWith(f)))).map((m) => ({ module: m, files: files.filter((x) => m.files.some((f) => x.startsWith(f))), steps: data.steps.filter((s) => s.m === m.id) }));
module.exports = { affected };
if (require.main === module) {
  const [from, to = 'HEAD'] = process.argv.slice(2);
  if (!from) { console.log('Lietojums: node progress/atkartot.cjs <vecais commit> [jaunais commit]'); process.exit(1); }
  const files = cp.execFileSync('git', ['diff', '--name-only', from, to], { cwd: path.join(__dirname, '..'), encoding: 'utf8' }).split('\n').filter(Boolean);
  const list = affected(require('./data.json'), files);
  for (const x of list) console.log(`${x.module.t}\n  mainīts: ${x.files.join(', ')}\n  soļi: ${x.steps.map((s) => s.id).join(', ')}\n`);
  const known = new Set(list.flatMap((x) => x.files)), rest = files.filter((f) => f.startsWith('app/') && !known.has(f));
  if (rest.length) console.log(`Nav piesaistīti modulim (izvērtē pats): ${rest.join(', ')}`);
  if (!list.length && !rest.length) console.log('Programmas failu izmaiņu nav; neko neatkārto.');
}
