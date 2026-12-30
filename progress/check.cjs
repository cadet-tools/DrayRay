// Pirms saglabāšanas: node progress/check.cjs
// Pārbauda data.json, atvasina vecos laukus un pārraksta PROGRESS.md.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { ST, FACTS, count, allItems } = require('./calc.js');
const { merge3 } = require('./merge.js');

const DEPLOY = { ready: 'Gatavs izvietošanai', checks: 'Gaida pārbaudes', permission: 'Gaida Jāņa atļauju', merge: 'Gaida citu apvienošanu', deploying: 'Notiek izvietošana', failed: 'Izvietošana neizdevās' };
const RESULT = { none: 'Nav pārbaudīts', ok: 'Pārbaudīts — darbojas', fail: 'Pārbaudīts — nedarbojas', unclear: 'Neskaidri definēts uzdevums', again: 'Jāpārbauda atkārtoti', na: 'Nav attiecināms', later: 'Atlikts', blocked: 'Bloķēts' };
const BRANCH = { active: 'Aktīvie izstrādes zari', waiting: 'Gaida integrāciju', unfinished: 'Nepabeigtie darbi', integrated: 'Jau integrētie', history: 'Vēsturiskie un aizstātie', restore: 'Atjaunošanas punkti' };
const NOTE = { done: 'izdarīts', open: 'vēl nav izdarīts', unknown: 'nav zināms' };
const LISTS = { notes: 'id', decisions: 'id', approvals: 'id', bugs: 'id', deploy: 'id', work: 'id', releases: 'v', restore: 'ref', branches: 'ref', modules: 'id', steps: 'id' };
const gh = 'https://github.com/cadet-tools/DrayRay';

function validate(data, previous) {
  const bad = [];
  if (isNaN(Date.parse(data.updated))) bad.push('updated nav datums');
  for (const k of ['ask', 'now', 'next', 'log', 'phases', ...Object.keys(LISTS)]) if (!Array.isArray(data[k])) bad.push('trūkst ' + k);
  if (!data.integration || !data.backup) bad.push('trūkst integration vai backup');
  if (bad.length) return bad;
  for (const b of data.branches) if (!BRANCH[b.kind]) bad.push(`${b.ref}: nezināms zara veids ${b.kind}`);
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
  // Katrai testa versijai kopš 0.61.0 vajag aprobācijas punktus panelī (Jāņa lēmums 29.12.2026.).
  const test = (data.versions || {}).test || '';
  if (test.localeCompare('0.61.0', undefined, { numeric: true }) >= 0 && !data.approvals.some((a) => a.ver === test && a.checks.length)) bad.push(`testa versijai ${test} nav aprobācijas punktu (approvals[])`);
  for (const a of data.approvals) {
    for (const x of a.items) if (!ids.has(x)) bad.push(`${a.id}: nav punkta ${x}`);
    for (const c of a.checks) if (!RESULT[c.result]) bad.push(`${a.id}: nezināms rezultāts ${c.result}`);
    dupes(a.checks.map((c) => c.id), `${a.id} pārbaudes punkti`);
    // Viena dokumenta saite vairākām versijām ir tikai ar paskaidrojumu (tableNote).
    if (a.table && !a.tableNote && data.approvals.some((x) => x !== a && x.table === a.table && x.ver.localeCompare(a.ver, undefined, { numeric: true }) < 0)) bad.push(`${a.id}: tabulas saite jau ir citai versijai; vajag tableNote`);
    for (const x of a.bugs) if (!data.bugs.some((b) => b.id === x)) bad.push(`${a.id}: nav kļūdas ${x}`);
  }
  // Piezīme no sarunas: «izdarīts» tikai ar pierādījumu.
  for (const n of data.notes) if (!NOTE[n.st] || !n.t || (n.st === 'done' && !n.e)) bad.push(`${n.id}: piezīmei vajag tekstu, stāvokli un pierādījumu`);
  // Soļu apraksti (ko darīt, kam jānotiek) testa vides aprobācijas režīmam. Rezultāti paliek approvals[] un privātajā glabātuvē.
  const checks = new Set(data.approvals.flatMap((a) => a.checks.filter((c) => c.result !== 'na').map((c) => c.id))), steps = new Set(data.steps.map((s) => s.id));
  for (const s of data.steps) {
    if (!data.modules.some((m) => m.id === s.m)) bad.push(`${s.id}: nav moduļa ${s.m}`);
    if (!checks.has(s.id)) bad.push(`${s.id}: solis nav nevienā aprobācijā (approvals[].checks)`);
    for (const k of ['t', 'en', 'todo', 'todoEn', 'expect', 'expectEn']) if (!s[k]) bad.push(`${s.id}: trūkst ${k}`);
    for (const x of s.req || []) if (!ids.has(x)) bad.push(`${s.id}: nav prasības ${x}`);
    if (!Array.isArray(s.at) || !s.at.length || !Array.isArray(s.req) || !s.req.length) bad.push(`${s.id}: trūkst sadaļas vai prasības`);
    for (const x of s.tech || []) if (!['see', 'pass'].includes(x.k) || !x.css || !x.t || !x.en) bad.push(`${s.id}: nepilnīgs tehniskais kritērijs`);
  }
  for (const x of checks) if (!steps.has(x)) bad.push(`${x}: aprobācijas punktam nav soļa apraksta (steps[])`);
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
    for (const a of previous.approvals || []) { const now = data.approvals.find((x) => x.id === a.id); if (now) lost(a.checks.map((c) => c.id || c.t), now.checks.map((c) => (a.checks[0].id ? c.id : c.t)), `${a.id} pārbaudes punkts`); }
    for (const b of previous.bugs || []) { const now = data.bugs.find((x) => x.id === b.id); if (now && now.orig !== b.orig) bad.push(`${b.id}: sākotnējo formulējumu (orig) nemaina`); }
    for (const i of old) { const now = items.find((x) => x.id === i.id); if (now && (now.history || []).length < (i.history || []).length) bad.push(`${i.id}: pazudusi statusu vēsture`); }
  }
  return bad;
}

// Statusu vēsture un lauki, ko lasa agrāk izvietota lapas versija.
// Prasības sākotnējais formulējums paliek arī pēc precizēšanas.
function derive(data, previous) {
  const before = new Map((previous ? allItems(previous) : []).map((i) => [i.id, i]));
  for (const i of data.phases.flatMap((p) => p.items)) {
    const old = before.get(i.id);
    if (old && old.t !== i.t && !i.orig) i.orig = old.orig || old.t;
  }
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
    ...list('Piezīmes no Claude saziņas', data.notes.map((n) => join(n.id, n.d, n.g, n.t, NOTE[n.st], n.e))),
    ...list('Kļūdas', data.bugs.map((b) => join(b.id, b.title, `«${b.orig}» (${b.source})`, `konstatēta ${b.found} ${b.foundIn}`, `prioritāte ${b.prio}`, b.agent, ST[b.st][0], b.fixedIn && `labota ${b.fixedIn}`, `aprobācija: ${b.approbation}`, b.link))),
    ...list('Tagad notiek', data.now), ...list('Nākamais', data.next),
    ...data.phases.flatMap((p) => list(`${p.k} · ${p.title}`, p.items.map((i) => join(`${i.id} [${ST[i.st][0]}] ${i.t}`, i.agent, i.ver, i.d, i.n, facts(i))))),
    ...list('Versiju vēsture', data.releases.map((r) => join(r.v, r.date, r.summary, r.agent, r.commit && `commit ${r.commit}`, r.pr, `pārbaudes: ${r.checks}`, r.env, `aprobācija: ${r.approbation}`, r.published ? 'publicēta' : 'nav publicēta'))),
    ...list('Atjaunošanas punkti', data.restore.map((r) => join(r.ver, r.date, r.ref, r.commit, r.why, `apstiprināts: ${r.approved}`, `${gh}/tree/${r.ref}`))),
    ...list('Integrācija: nākamā vienotā testa versija', [`Statuss: ${data.integration.status}`, ...data.integration.order.map((x, n) => `Secība ${n + 1}: ${x}`), ...data.integration.blockers.map((x) => `Šķērslis: ${x}`), ...data.integration.prs.map((p) => `PR ${p.n}: ${p.t}`)]),
    ...Object.entries(BRANCH).flatMap(([k, name]) => list(`Zari: ${name}`, data.branches.filter((b) => b.kind === k).map((b) => join(b.ref, b.commit, b.date, b.what, b.pr && `PR ${b.pr}`, b.n)))),
    ...list('Rezerves kopija', [`Instrukcija: ${data.backup.doc}`, `Pēdējā pārbaudītā kopija: ${data.backup.checked}`, `Atjaunošanas pārbaude: ${data.backup.restore}`, `Īpašnieka kopija: ${data.backup.owner}`, `Īpašniekam jāizdara: ${data.backup.todo}`]),
    ...list('Kas noticis', data.log.map(([d, t]) => `${d}: ${t}`))
  ].join('\n');
}

module.exports = { validate, derive, markdown, DEPLOY, RESULT };
if (require.main === module) {
  const file = path.join(__dirname, 'data.json');
  const git = (args) => { try { return cp.execSync(`git ${args}`, { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }).toString(); } catch { return ''; } };
  const parse = (t) => { try { return JSON.parse(t); } catch { return null; } };
  const read = (ref) => parse(git(`show ${ref}:progress/data.json`));
  const stop = (lines) => { console.log(lines.join('\n')); process.exit(1); };
  const raw = fs.readFileSync(file, 'utf8');
  let data = parse(raw);
  const together = (base, ours, theirs) => {
    const m = merge3(base, ours, theirs);
    if (m.conflicts.length) stop(['Konflikts ar cita aģenta izmaiņām, nekas nav saglabāts:', ...m.conflicts]);
    console.log('Apvienots ar cita aģenta izmaiņām.');
    return m.data;
  };
  // Git konflikta marķieri: apvieno no trim git versijām.
  if (!data) {
    const [base, ours, theirs] = [1, 2, 3].map((n) => parse(git(`show :${n}:progress/data.json`)));
    if (!base || !ours || !theirs) stop(['data.json nav nolasāms']);
    data = together(base, ours, theirs);
  }
  git('fetch -q origin claude/project-thread-v2vjrk');
  const latest = read('origin/claude/project-thread-v2vjrk'), head = read('HEAD');
  // lineage: kuras saglabātās versijas šī kopija ietver. Ja kādas trūkst, kopija ir novecojusi un jāapvieno.
  for (const other of [head, latest]) {
    const stamp = other && (other.lineage || []).slice(-1)[0];
    if (!stamp || (data.lineage || []).includes(stamp)) continue;
    const common = [...(data.lineage || [])].reverse().find((s) => other.lineage.includes(s));
    const base = common && git('log --all --format=%H -- data.json').split('\n').filter(Boolean).map(read).find((d) => d && (d.lineage || []).slice(-1)[0] === common);
    if (!base) stop(['data.json ir novecojusi kopija: paņem jaunāko (git pull) un atkārto savas izmaiņas']);
    data = together(base, data, other);
  }
  const bad = [...new Set([...validate(data, head), ...validate(data, latest)])];
  if (bad.length) stop(bad);
  derive(data, head);
  const content = (d) => JSON.stringify({ ...d, lineage: undefined });
  if (!head || content(head) !== content(data) || !data.lineage) data.lineage = [...(data.lineage || []), `${data.updated}#${require('crypto').randomBytes(3).toString('hex')}`].slice(-300);
  fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
  fs.writeFileSync(path.join(__dirname, 'PROGRESS.md'), markdown(data));
  console.log('data.json kārtībā, PROGRESS.md atjaunots');
}
