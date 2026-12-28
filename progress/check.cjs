// Pirms saglabāšanas: node progress/check.cjs
// Pārbauda data.json, atvasina vecos laukus un pārraksta PROGRESS.md.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { ST, FACTS, count, allItems } = require('./calc.js');

const DEPLOY = { ready: 'Gatavs izvietošanai', checks: 'Gaida pārbaudes', permission: 'Gaida Jāņa atļauju', merge: 'Gaida citu apvienošanu', deploying: 'Notiek izvietošana', failed: 'Izvietošana neizdevās' };
const RESULT = { none: 'Nav pārbaudīts', ok: 'Pārbaudīts — darbojas', fail: 'Pārbaudīts — nedarbojas', unclear: 'Neskaidri definēts uzdevums', again: 'Jāpārbauda atkārtoti', na: 'Nav attiecināms' };
const LISTS = { decisions: 'id', approvals: 'id', bugs: 'id', deploy: 'id', work: 'id', releases: 'v', restore: 'ref' };
const gh = 'https://github.com/cadet-tools/DrayRay';

function validate(data, previous) {
  const bad = [];
  if (isNaN(Date.parse(data.updated))) bad.push('updated nav datums');
  for (const k of ['ask', 'now', 'next', 'log', 'phases', ...Object.keys(LISTS)]) if (!Array.isArray(data[k])) bad.push('trūkst ' + k);
  if (bad.length) return bad;
  const items = allItems(data);
  const dupes = (list, what) => { const seen = new Set(); for (const x of list) { if (!x) bad.push(`${what}: trūkst id`); else if (seen.has(x)) bad.push(`${what}: dubults ${x}`); seen.add(x); } };
  dupes(items.map((i) => i.id), 'punkti');
  dupes(items.map((i) => i.t), 'punktu nosaukumi');
  for (const [k, id] of Object.entries(LISTS)) dupes(data[k].map((x) => x[id]), k);
  for (const i of items) {
    if (!ST[i.st]) bad.push(`${i.id}: nezināms statuss ${i.st}`);
    for (const k of [...Object.keys(i.facts || {}), ...(i.na || [])]) if (!FACTS.some(([f]) => f === k)) bad.push(`${i.id}: nezināms fakts ${k}`);
    if (i.st === 'ok' && !(i.facts || {}).ok) bad.push(`${i.id}: «apstiprināja» bez apstiprinājuma fakta`);
    if ((i.st === 'pub' || i.st === 'stable') && !(i.facts || {}).pub) bad.push(`${i.id}: «publicēts» bez publicēšanas fakta`);
  }
  const ids = new Set(items.map((i) => i.id));
  // Katrai testa versijai kopš 0.61.0 vajag aprobācijas tabulu (Jāņa prasība 28.12.2026.).
  const test = (data.versions || {}).test || '';
  if (test.localeCompare('0.61.0', undefined, { numeric: true }) >= 0 && !data.approvals.some((a) => a.ver === test && /^https:\/\//.test(a.table || ''))) bad.push(`testa versijai ${test} nav aprobācijas tabulas saites (approvals[].table)`);
  for (const a of data.approvals) {
    for (const x of a.items) if (!ids.has(x)) bad.push(`${a.id}: nav punkta ${x}`);
    for (const c of a.checks) if (!RESULT[c.result]) bad.push(`${a.id}: nezināms rezultāts ${c.result}`);
    for (const x of a.bugs) if (!data.bugs.some((b) => b.id === x)) bad.push(`${a.id}: nav kļūdas ${x}`);
  }
  for (const w of data.work) for (const x of w.items || []) if (!ids.has(x)) bad.push(`${w.id}: nav punkta ${x}`);
  for (const b of data.bugs) if (!ST[b.st] || !b.orig) bad.push(`${b.id}: trūkst statusa vai sākotnējā teksta`);
  for (const q of data.deploy) if (!DEPLOY[q.state]) bad.push(`${q.id}: nezināms rindas stāvoklis ${q.state}`);
  // Neko, kas jau saglabāts, nedrīkst pazaudēt vai pārrakstīt ar vecāku kopiju.
  if (previous) {
    if (previous.updated > data.updated) bad.push('data.json ir vecāks par saglabāto (vispirms paņem jaunāko)');
    const lost = (old, now, what) => { for (const x of old) if (!now.includes(x)) bad.push(`pazudis ${what}: ${x}`); };
    const old = allItems(previous);
    lost(old.map((i) => i.id || i.t), items.map((i) => (old[0] && old[0].id ? i.id : i.t)), 'punkts');
    for (const [k, id] of Object.entries(LISTS)) lost((previous[k] || []).map((x) => x[id]), data[k].map((x) => x[id]), k);
    if ((previous.log || []).length > data.log.length) bad.push('pazuduši ieraksti sadaļā «Kas noticis»');
  }
  return bad;
}

// Statusu vēsture un lauki, ko lasa agrāk izvietota lapas versija.
function derive(data) {
  for (const i of data.phases.flatMap((p) => p.items)) {
    i.history = i.history || [];
    if (!i.history.length || i.history[i.history.length - 1][1] !== i.st) i.history.push([data.updated, i.st]);
    i.s = ST[i.st][2];
    if ((i.facts || {}).pub && i.s !== 'pub') i.p = 1; else delete i.p;
  }
  data.decide = data.decisions.filter((d) => !d.answer).map((d) => `${d.later ? 'Atlikts: ' : ''}${d.q}`);
  data.queue = data.deploy.filter((q) => !q.done).map((q) => `${q.ver} ${q.name}: ${DEPLOY[q.state].toLowerCase()}`);
}

function markdown(data) {
  const list = (title, rows) => [`## ${title}`, '', ...(rows.length ? rows.map((t) => `- ${t}`) : ['Pašlaik nekas.']), ''];
  const items = allItems(data);
  const facts = (i) => FACTS.map(([k, name]) => `${name}: ${(i.na || []).includes(k) ? 'neattiecas' : (i.facts || {})[k] ? 'jā' : 'nē'}`).join('; ');
  const join = (...x) => x.filter(Boolean).join(' · ');
  const v = data.versions;
  return [
    '# DRYRAY progress un plāns', '',
    `Veidots no data.json ar \`node progress/check.cjs\`; nelabot ar roku. Atjaunots ${data.updated}.`, '',
    `Publiskā vide: ${v.public} (${v.publicNote}). Testa vide: ${v.test} (${v.testNote}). Izvietošanā: ${(v.deploying || []).map((x) => `${x.v} (${x.env})`).join(', ') || 'nekas'}.`, '',
    ...list('Progress pēc prasību skaita', FACTS.map(([k, name, note]) => { const c = count(items, k); return `${name}: ${c.done}/${c.total} (${c.pct}%), ${note}`; })),
    'Atliktās un atceltās prasības, kā arī neattiecināmās, netiek skaitītas. Tas nav darba stundu vai termiņa mērs.', '',
    ...list('Gaida Jāņa lēmumu', data.decisions.filter((d) => !d.answer).map((d) => join(d.id, d.q, `prioritāte ${d.prio}`, d.blocking ? 'BLOĶĒ darbu' : 'nebloķē', d.later && 'apzināti atlikts', d.why, d.impact))),
    ...list('Lēmumu vēsture', data.decisions.filter((d) => d.answer).map((d) => join(d.id, d.date, d.q, `atbilde: ${d.answer}`))),
    ...list('Gaida uz testa vidi', data.deploy.filter((q) => !q.done).map((q) => join(q.ver, q.name, DEPLOY[q.state], q.summary, q.agent, `zars ${q.branch}`, q.pr, `pārbaudes: ${q.checks}`, `kārta ${q.order}`, `atkarīgs no ${q.depends}`, q.why, `mainīts ${q.changed}`))),
    ...list('Izvietotie no rindas', data.deploy.filter((q) => q.done).map((q) => join(q.ver, q.name, q.summary))),
    ...list('Paralēlie darbi', data.work.map((w) => join(w.id, w.name, w.goal, `posms ${w.phase}`, w.agent, `zars ${w.branch}`, w.pr, `versija ${w.ver}`, `sākts ${w.started}`, `pēdējā darbība ${w.last}`, ST[w.status][0], w.blockers, w.resume && `jāturpina no: ${w.resume}`))),
    ...list('Gaida Jāņa pārbaudi', data.ask),
    ...data.approvals.flatMap((a) => list(`Aprobācija ${a.ver} (izvietota ${a.deployed})`, [`Iekļauts: ${a.fixes}`, `Atkārtotās pārbaudes: ${a.retests}`, `Kā pārbaudīt: ${a.how}`, `Jāņa gala apstiprinājums: ${a.decision || 'nav'}`, `Aprobācijas tabula: ${a.table || 'nav'}`, ...a.checks.map((c) => join(c.t, RESULT[c.result], c.note)), `Prasības: ${a.items.join(', ')}`])),
    ...list('Kļūdas', data.bugs.map((b) => join(b.id, b.title, `«${b.orig}» (${b.source})`, `konstatēta ${b.found} ${b.foundIn}`, `prioritāte ${b.prio}`, b.agent, ST[b.st][0], b.fixedIn && `labota ${b.fixedIn}`, `aprobācija: ${b.approbation}`, b.link))),
    ...list('Tagad notiek', data.now), ...list('Nākamais', data.next),
    ...data.phases.flatMap((p) => list(`${p.k} · ${p.title}`, p.items.map((i) => join(`${i.id} [${ST[i.st][0]}] ${i.t}`, i.agent, i.ver, i.d, i.n, facts(i))))),
    ...list('Versiju vēsture', data.releases.map((r) => join(r.v, r.date, r.summary, r.agent, r.commit && `commit ${r.commit}`, r.pr, `pārbaudes: ${r.checks}`, r.env, `aprobācija: ${r.approbation}`, r.published ? 'publicēta' : 'nav publicēta'))),
    ...list('Atjaunošanas punkti', data.restore.map((r) => join(r.ver, r.date, r.ref, r.commit, r.why, `apstiprināts: ${r.approved}`, `${gh}/tree/${r.ref}`))),
    ...list('Kas noticis', data.log.map(([d, t]) => `${d}: ${t}`))
  ].join('\n');
}

module.exports = { validate, derive, markdown, DEPLOY, RESULT };
if (require.main === module) {
  const file = path.join(__dirname, 'data.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const read = (ref) => { try { return JSON.parse(cp.execSync(`git show ${ref}:progress/data.json`, { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { return null; } };
  const bad = [...new Set([...validate(data, read('HEAD')), ...validate(data, read('origin/claude/project-thread-v2vjrk'))])];
  if (!bad.length) {
    derive(data);
    fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
    fs.writeFileSync(path.join(__dirname, 'PROGRESS.md'), markdown(data));
  }
  console.log(bad.length ? bad.join('\n') : 'data.json kārtībā, PROGRESS.md atjaunots');
  process.exit(bad.length ? 1 : 0);
}
