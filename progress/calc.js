// Kopīgie statusi un aprēķini lapai (page.js), pārbaudei (check.cjs) un testam (test.cjs).
// Statuss: [nosaukums, krāsa, vecais kods `s` (to vēl lasa agrāk izvietota lapa)]
const ST = {
  idea: ['Ideja', '--todo', 'todo'], planned: ['Plānots', '--todo', 'todo'], waiting: ['Gaida izstrādi', '--todo', 'todo'],
  doing: ['Izstrādē', '--doing', 'doing'], built: ['Uzbūvēts', '--built', 'built'], testing: ['Notiek automātiskās pārbaudes', '--doing', 'doing'],
  passed: ['Automātiskās pārbaudes izturētas', '--built', 'built'], queued: ['Gaida uz testa vidi', '--built', 'built'],
  deploying: ['Notiek izvietošana', '--doing', 'doing'], test: ['Testa vidē', '--test', 'test'], approval: ['Gaida Jāņa aprobāciju', '--test', 'test'],
  failed: ['Aprobācijā konstatētas kļūdas', '--ask', 'ask'], ok: ['Jānis apstiprināja', '--ok', 'ok'], pubwait: ['Gaida publicēšanu', '--ok', 'ok'],
  merged: ['Apvienots galvenajā zarā', '--pub', 'pub'], pub: ['Publicēts', '--pub', 'pub'], stable: ['Stabilizēts', '--pub', 'pub'], blocked: ['Bloķēts', '--ask', 'ask'],
  paused: ['Apturēts', '--later', 'later'], later: ['Atlikts', '--later', 'later'], cancelled: ['Atcelts', '--later', 'later']
};
// Pieci neatkarīgi fakti: [atslēga, nosaukums, paskaidrojums]. Neko nesecina no statusa vai cita fakta.
const FACTS = [
  ['built', 'Uzbūvēts', 'kods vai darbs ir gatavs'], ['auto', 'Automātiski pārbaudīts', 'ar imitētu kameru'],
  ['test', 'Testa vidē', 'ir vai ir bijis testa vidē'], ['ok', 'Praktiski aprobēts', 'Jānis, ar īstām ierīcēm'], ['pub', 'Publicēts', 'programma izvietota publiskajā vidē']
];
const INACTIVE = ['later', 'cancelled'];
const allItems = (data) => data.phases.flatMap((p) => p.items.map((i) => ({ ...i, phase: p.k, phaseTitle: p.title })));
const unique = (items) => [...new Map(items.map((i) => [i.id || i.t, i])).values()];
// Cik prasībām fakts ir izpildīts no tām, uz kurām tas attiecas. Atliktās un atceltās neskaita.
function count(items, key) {
  const list = unique(items).filter((i) => !INACTIVE.includes(i.st) && !(i.na || []).includes(key));
  const done = list.filter((i) => i.facts && i.facts[key] === true).length;
  return { done, total: list.length, pct: list.length ? Math.round(done / list.length * 100) : 0 };
}
if (typeof module !== 'undefined') module.exports = { ST, FACTS, INACTIVE, allItems, unique, count };
