// Pirms saglabāšanas: node progress/check.cjs
const data = require('./data.json');
const known = ['ask', 'doing', 'test', 'built', 'ok', 'pub', 'todo', 'later'];
const bad = data.phases.flatMap((p) => p.items.filter((i) => !known.includes(i.s) || !i.t).map((i) => `${p.k}: ${JSON.stringify(i)}`));
if (isNaN(Date.parse(data.updated))) bad.push('updated nav datums');
for (const k of ['decide', 'queue', 'ask', 'now', 'next', 'log']) if (!Array.isArray(data[k])) bad.push('trūkst ' + k);
// Teksta versija AI aģentiem un cilvēkiem, ko var lasīt tieši GitHub. To neraksta ar roku.
if (!bad.length) {
  const names = { ask: 'gaida Jāni', doing: 'top tagad', test: 'testa vidē', built: 'uzbūvēts, nav testa vidē', ok: 'Jānis apstiprināja praktiski', pub: 'publicēts, nav praktiski apstiprināts', todo: 'vēl jādara', later: 'atlikts' };
  const list = (title, items) => [`## ${title}`, '', ...items.map((t) => `- ${t}`), ''];
  const md = [
    '# DRYRAY progress un plāns', '',
    `Veidots no data.json ar \`node progress/check.cjs\`; nelabot ar roku. Atjaunots ${data.updated}.`, '',
    `Publiskā vide: ${data.versions.public} (${data.versions.publicNote}). Testa vide: ${data.versions.test} (${data.versions.testNote}).`, '',
    '«Testēts» nozīmē automātiski ar imitētu kameru. Praktiski apstiprināts ir tikai tas, kur tā rakstīts.', '',
    ...list('Gaida Jāņa lēmumu', data.decide), ...list('Gaida uz testa vidi', data.queue), ...list('Gaida Jāņa pārbaudi', data.ask), ...list('Tagad notiek', data.now), ...list('Nākamais', data.next),
    ...data.phases.flatMap((p) => list(`${p.k} · ${p.title}`, p.items.map((i) => `[${names[i.s]}] ${i.t}${i.d ? ` (${i.d})` : ''}${i.n ? ` · ${i.n}` : ''}`))),
    ...list('Kas noticis', data.log.map(([d, t]) => `${d}: ${t}`))
  ].join('\n');
  require('fs').writeFileSync(require('path').join(__dirname, 'PROGRESS.md'), md);
}
console.log(bad.length ? bad.join('\n') : 'data.json kārtībā, PROGRESS.md atjaunots');
process.exit(bad.length ? 1 : 0);
