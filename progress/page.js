// Progresa lapa. Saturs ir data.json; jaunāko lasa no GitHub, lai atjaunošanai nevajag jaunu izvietošanu.
// Lapa neko nemaina un neko neizvieto: tā tikai rāda datus. Statusi un aprēķini ir calc.js.
// Testa vides kopija (/progress/) ved uz DRYRAY CONTROL; panelim cita adrese, tāpēc cilpa neveidojas.
if (location.hostname.startsWith('dryray-tests.')) location.replace(`https://dryray-control.cadet-latvia.workers.dev/${location.hash}`);
const LIVE = 'https://raw.githubusercontent.com/cadet-tools/drayray/claude/project-thread-v2vjrk/progress/data.json';
const GH = 'https://github.com/cadet-tools/DrayRay';
const DEPLOY = { ready: 'Gatavs izvietošanai', checks: 'Gaida pārbaudes', permission: 'Gaida tavu atļauju', merge: 'Gaida citu apvienošanu', deploying: 'Notiek izvietošana', failed: 'Izvietošana neizdevās' };
const RESULT = { none: 'Nav pārbaudīts', ok: 'Pārbaudīts — darbojas', fail: 'Pārbaudīts — nedarbojas', unclear: 'Neskaidri definēts uzdevums', again: 'Jāpārbauda atkārtoti', na: 'Nav attiecināms', later: 'Atlikts', blocked: 'Bloķēts' };
const BRANCH = { active: 'Aktīvie izstrādes zari', waiting: 'Gaida integrāciju', unfinished: 'Nepabeigtie darbi', integrated: 'Jau integrētie', history: 'Vēsturiskie un aizstātie', restore: 'Atjaunošanas punkti' };
const OLD = { ask: 'waiting', doing: 'doing', test: 'approval', built: 'built', ok: 'ok', pub: 'pub', todo: 'planned', later: 'later' };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = (d) => d ? d.slice(-5).split('-').reverse().join('.') + '.' : '';
const when = (d) => !d ? '' : d.length <= 10 ? d.split('-').reverse().join('.') + '.' : new Date(d).toLocaleString('lv-LV', { timeZone: 'Europe/Riga', dateStyle: 'medium', timeStyle: 'short' });
const link = (url, text) => /^https:\/\//.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : '';
const branch = (b) => b && b !== '–' ? link(`${GH}/tree/${b}`, b) : '';

let data, source = '', loadedAt, failed = false, view = 'phase';
const filter = { st: '', agent: '', ver: '', phase: '', prio: '' };
let query = '';
const open = new Set();

const st = (i) => ST[i.st] ? i.st : OLD[i.s];
const label = (s) => ST[s] ? `<span class="st"><span class="dot" style="--c:var(${ST[s][1]})"></span>${ST[s][0]}</span>` : '<span class="st">Nezināms</span>';
const marks = (i) => `<span class="marks">${FACTS.map(([k, name]) => (i.na || []).includes(k) ? `<span class="no">∅ ${name}: neattiecas</span>`
  : `<span class="${(i.facts || {})[k] === true ? 'yes' : 'no'}">${(i.facts || {})[k] === true ? '✓' : '–'} ${name}</span>`).join('')}</span>`;
const text = (x) => JSON.stringify(x).toLowerCase();
// Filtrs attiecas uz ierakstu tikai tad, ja tam vispār ir šāds lauks.
function match(x, f) {
  if (query && !text(x).includes(query)) return false;
  return Object.entries(filter).every(([k, v]) => !v || f[k] === undefined || f[k] === v);
}
const fields = (i, phase) => ({ st: st(i), agent: i.agent || '', ver: i.ver || '', phase: phase.k });
const row = (i, extra) => `<li id="p-${esc(i.id)}">${label(st(i))}<div>${esc(i.t)}<br><small>${[i.id, day(i.d), i.agent, i.ver, extra, i.main && 'apvienots main, nav programmas izvietošana', i.n, i.orig && `sākotnēji: «${i.orig}»`].filter(Boolean).map(esc).join(' · ')}</small>${marks(i)}</div></li>`;
const bar = (items) => `<span class="bar">${Object.keys(ST).map((s) => [s, items.filter((i) => st(i) === s).length]).filter(([, n]) => n)
  .map(([s, n]) => `<i style="--c:var(${ST[s][1]});flex:${n}" title="${ST[s][0]}: ${n}"></i>`).join('')}</span>`;
const none = '<p class="mut">Nekas neatbilst vai pašlaik nav ierakstu.</p>';
const card = (title, lines, extra = '') => `<article class="card"><h3>${title}</h3>${lines.filter(([, v]) => v).map(([k, v]) => `<p><small>${k}:</small> ${v}</p>`).join('')}${extra}</article>`;
const fill = (id, list, n = list.length) => { $(id).innerHTML = list.join('') || none; const c = $(`n-${id}`); if (c) c.textContent = n; };

function plan() {
  const searching = query || Object.values(filter).some(Boolean);
  const items = (p) => p.items.filter((i) => match(i, fields(i, p)));
  if (view === 'date') {
    const all = data.phases.flatMap((p) => items(p).map((i) => ({ i, p })));
    all.sort((a, b) => (b.i.d || '').localeCompare(a.i.d || ''));
    $('plan').innerHTML = `<div class="box"><ul class="items">${all.map(({ i, p }) => row(i, `${p.k} ${p.title}`)).join('')}</ul></div>`;
    return;
  }
  $('plan').innerHTML = data.phases.map((p) => {
    const shown = items(p);
    if (!shown.length) return '';
    const n = (k) => { const c = count(p.items, k); return `${c.done}/${c.total}`; };
    return `<details class="ph" data-k="${esc(p.k)}"${searching || open.has(p.k) ? ' open' : ''}><summary>
      <span class="num">${esc(p.k)}</span><span><h3>${esc(p.title)}</h3><small>${esc(p.goal)}</small></span>
      <span class="pct"><small>uzbūvētas</small> ${n('built')}<br><small>pārbaudītas ${n('auto')} · aprobētas ${n('ok')}</small></span>${bar(p.items)}</summary>
      <ul class="items">${shown.map((i) => row(i)).join('')}</ul>
      ${p.link ? `<p style="padding:0 14px 10px">${link(p.link, 'Sīkāks apraksts')}</p>` : ''}</details>`;
  }).join('') || none;
}

function overview() {
  const items = allItems(data);
  const v = data.versions || {};
  const n = (...s) => items.filter((i) => s.includes(st(i))).length;
  const openDecisions = (data.decisions || []).filter((d) => !d.answer);
  const tiles = [
    ['Publiskā versija', v.public, v.publicNote, link(v.publicUrl, 'Atvērt')],
    ['Testa versija', v.test, v.testNote, link(v.testUrl, 'Atvērt')],
    ['Tiek izvietota', (v.deploying || []).map((x) => x.v).join(', ') || 'nekas', (v.deploying || []).map((x) => `${x.env}: ${x.note}`).join('; ') || 'nav aktīvas izvietošanas'],
    ['Izstrādē', n('doing', 'testing'), 'prasības', '<a href="#work">Paralēlie darbi</a>'],
    ['Gaida testa vidi', (data.deploy || []).filter((q) => !q.done).length, 'ieraksti rindā', '<a href="#queue">Rinda</a>'],
    ['Gaida tavu aprobāciju', n('approval', 'test'), 'prasības', '<a href="#approve">Aprobācija</a>'],
    ['Bloķēti', n('blocked', 'failed') + (data.work || []).filter((w) => w.status === 'blocked').length, 'prasības un darbi'],
    ['Gaida lēmumu', openDecisions.length, `${openDecisions.filter((d) => !d.later).length} steidzami`, '<a href="#decisions">Lēmumi</a>']
  ];
  $('tiles').innerHTML = tiles.map(([a, b, c, l = '']) => `<div class="tile"><small>${a}</small><b>${esc(b)}</b><small>${esc(c)}</small> ${l}</div>`).join('');
  $('progress').innerHTML = FACTS.map(([k, name, note]) => { const c = count(items, k); return `<div class="meter"><p><b>${name}: ${c.done}/${c.total}</b> <small>${c.pct}% · ${note}</small></p><span class="bar"><i style="--c:var(--ok);flex:${c.done}"></i><i style="flex:${c.total - c.done}"></i></span></div>`; }).join('');
  $('allbar').innerHTML = bar(items) + `<small>${Object.keys(ST).map((s) => [s, n(s)]).filter(([, c]) => c).map(([s, c]) => `<span class="key"><span class="dot" style="--c:var(${ST[s][1]})"></span>${ST[s][0]} ${c}</span>`).join('')}</small>`;
}

function sections() {
  const P = (k) => (data.phases.find((p) => p.k === k) || {}).title || k;
  const decisions = (data.decisions || []).filter((d) => match(d, { prio: d.prio }));
  const dec = (d) => card(esc(`${d.id} · ${d.q}`), [['Kāpēc vajag', esc(d.why)], ['Prioritāte', esc(d.prio)], ['Ietekme', esc(d.impact)], ['Bloķē darbu', d.answer ? '' : d.blocking ? 'Jā' : 'Nē'], ['Atbilde', esc(d.answer)], ['Izlemts', when(d.date)]]);
  const group = (title, list) => `<h4>${title} (${list.length})</h4><div class="grid">${list.map(dec).join('') || '<p class="mut">Nav.</p>'}</div>`;
  $('decisions').innerHTML = group('Steidzamie', decisions.filter((d) => !d.answer && !d.later)) + group('Apzināti atliktie', decisions.filter((d) => !d.answer && d.later)) + group('Lēmumu vēsture', decisions.filter((d) => d.answer));
  $('n-decisions').textContent = decisions.filter((d) => !d.answer).length;

  const queue = (data.deploy || []).filter((q) => match(q, { agent: q.agent, ver: q.ver }));
  const dq = (q) => card(esc(`${q.ver} · ${q.name}`), [['Stāvoklis', `<b>${esc(q.done ? 'Izvietots' : DEPLOY[q.state])}</b>`], ['Izmaiņas', esc(q.summary)], ['Atbild', esc(q.agent)], ['Zars', branch(q.branch)], ['PR', link(q.pr, 'Atvērt PR')], ['Automātiskās pārbaudes', esc(q.checks)], ['Kārta', esc(q.order)], ['Atkarības', esc(q.depends)], ['Kāpēc gaida', esc(q.why)], ['Stāvoklis mainīts', when(q.changed)]]);
  const waiting = queue.filter((q) => !q.done).sort((a, b) => a.order - b.order);
  fill('queue', [...waiting.map(dq), ...queue.filter((q) => q.done).map(dq)], waiting.length);

  const work = (data.work || []).filter((w) => match(w, { agent: w.agent, ver: w.ver, phase: w.phase, st: w.status }));
  fill('work', work.map((w) => {
    const own = allItems(data).filter((i) => (w.items || []).includes(i.id));
    const done = own.filter((i) => (i.facts || {}).built).length;
    return card(esc(w.name), [['Stāvoklis', label(w.status)], ['Mērķis', esc(w.goal)], ['Posms', esc(`${w.phase} ${P(w.phase)}`)], ['Atbild', esc(w.agent)], ['Zars', branch(w.branch)], ['PR', link(w.pr, 'Atvērt PR')], ['Plānotā versija', esc(w.ver)], ['Sākts', when(w.started)], ['Pēdējā darbība', when(w.last)],
      ['Apakšdarbi', own.length ? `${done} gatavi, ${own.length - done} atlikuši` : 'nav sadalīts'], ['Šķēršļi un atkarības', esc(w.blockers)], ['Jāturpina no', esc(w.resume)]]);
  }));

  approbations();

  const bugs = (data.bugs || []).filter((b) => match(b, { agent: b.agent, ver: b.foundIn, st: b.st, prio: b.prio }));
  const plain = !Object.values(filter).some(Boolean) || filter.ver;
  const found = plain ? Object.values(saved.bugs).filter((b) => match(b, { ver: b.ver })).sort((x, y) => y.last.localeCompare(x.last)) : [];
  fill('bugs', [...found.map((b) => card(esc(`${b.id} · ${b.title}`), [['Stāvoklis', esc(BUG[b.st])], ['Avots', b.auto ? 'Programma konstatēja automātiski aprobācijas laikā' : 'Tu ziņoji aprobācijas laikā'], ['Piezīme', esc(b.note)], ['Solis un prasība', esc([b.check, b.req].filter(Boolean).join(' · '))], ['Kur', esc([b.section, b.ver, b.dev].filter(Boolean).join(' · '))], ['Reizes', b.count > 1 ? esc(b.count) : ''], ['Bloķē pārbaudi', b.blocks ? 'Jā' : ''], ['Pēdējoreiz', when(b.last)]],
    (b.images || []).length ? `<div class="shots">${b.images.map((f) => `<a href="../aprobacija/attels?ver=defekti&f=${esc(f)}" target="_blank"><img src="../aprobacija/attels?ver=defekti&f=${esc(f)}" alt="Pievienots attēls" loading="lazy"></a>`).join('')}</div>` : '')), ...bugs.map((b) => card(esc(`${b.id} · ${b.title}`), [['Stāvoklis', label(b.st)], [esc(b.source), `«${esc(b.orig)}»`], ['Skaidrojums', esc(b.interpretation)], ['Konstatēta', `${when(b.found)} · ${esc(b.foundIn)}`], ['Prioritāte', esc(b.prio)], ['Atbild', esc(b.agent)], ['Labota versijā', esc(b.fixedIn)], ['Aprobācija', esc(b.approbation)], ['Vēsture', esc((b.history || []).join('; '))], ['Dokuments', link(b.link, 'Atvērt')]]))], bugs.length + found.length);

  const releases = (data.releases || []).filter((r) => match(r, { agent: r.agent, ver: r.v }));
  fill('releases', releases.map((r) => card(esc(`${r.v} · ${when(r.date)}`), [['Kopsavilkums', esc(r.summary)], ['Izstrādāja', esc(r.agent)], ['GitHub', [r.commit ? link(`${GH}/commit/${r.commit}`, `commit ${r.commit}`) : '', link(r.pr, 'PR')].filter(Boolean).join(' · ')], ['Pārbaudes', esc(r.checks)], ['Vide', esc(r.env)], ['Aprobācija', approbation(r)], ['Aprobācijas uzskaite', record(r.v)], ['Aprobācijas tabula', table(r)], ['Publicēšana', r.published ? 'Programma publiskajā vidē' : 'Nav publiskajā vidē']])));
  $('log').innerHTML = (data.log || []).filter((l) => match(l, {})).map(([d, t]) => `<li><b>${day(d)}</b> ${esc(t)}</li>`).join('');

  // Pārbaužu rezultāti no tā paša datu avota: automātiskās un Jāņa praktiskās, katrai versijai.
  const tested = (data.releases || []).filter((r) => (r.tests || approvalOf(r.v) || (r.checks && !/^Nav pierakstīts/.test(r.checks))) && match(r, { agent: r.agent, ver: r.v }));
  const run = (t) => [esc(t.type), `<b>${esc(TEST[t.status] || 'nav zināms')}</b>`, when(t.date), t.passed != null ? `izturētas ${t.passed}, grupas ar kļūdām ${t.failed}` : 'skaits nav pierakstīts', link(t.url, 'žurnāls')].filter(Boolean).join(' · ');
  fill('tests', tested.map((r) => card(esc(`${r.v} · ${when(r.date)}`), [['Automātiskās pārbaudes', (r.tests || []).map(run).join('<br>') || esc(r.checks)], ['Praktiskā aprobācija', approbation(r)], ['Aprobācijas uzskaite', record(r.v)], ['Aprobācijas tabula', table(r)]])));

  const restore = (data.restore || []).filter((r) => match(r, { ver: r.ver }));
  fill('restore', restore.map((r) => card(esc(`${r.ver} · ${when(r.date)}`), [['Zars vai tags', link(r.url, r.ref)], ['Commit', link(`${GH}/commit/${r.commit}`, r.commit)], ['Kāpēc izveidots', esc(r.why)], ['Apstiprināts', esc(r.approved)]])));

  // Zaru karte un integrācijas secība; vecākā datu kopijā šo lauku var nebūt.
  const g = data.integration, branches = (data.branches || []).filter((b) => match(b, {}));
  const bullets = (list) => `<ul class="plain">${list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  $('n-branches').textContent = branches.length;
  $('branches').innerHTML = (g ? `<div class="grid">${card('Nākamā vienotā testa versija', [['Statuss', esc(g.status)]])}${card('Integrācijas secība', [], bullets(g.order.map((x, n) => `${n + 1}. ${x}`)))}${card('Integrācijas šķēršļi', [], bullets(g.blockers))}${card('Atvērtie PR', [], `<ul class="plain">${g.prs.map((p) => `<li>${link(`${GH}/pull/${p.n}`, `PR ${p.n}`)}: ${esc(p.t)}</li>`).join('')}</ul>`)}</div>` : '')
    + Object.entries(BRANCH).map(([k, name]) => [name, branches.filter((b) => b.kind === k)]).filter(([, l]) => l.length).map(([name, l]) => `<h4>${name} (${l.length})</h4><section class="box"><ul class="plain">${l.map((b) => `<li>${branch(b.ref)}<br><small>${[b.commit, when(b.date), b.pr && `PR ${b.pr}`].filter(Boolean).map(esc).join(' · ')}</small><br>${esc([b.what, b.n].filter(Boolean).join('; '))}</li>`).join('')}</ul></section>`).join('') || none;
  const b = data.backup;
  $('backup').innerHTML = b ? card('Neatkarīga rezerves kopija', [['Instrukcija', link(b.doc, 'Atvērt')], ['Pēdējā pārbaudītā kopija', esc(b.checked)], ['Atjaunošanas pārbaude', esc(b.restore)], ['Tava kopija', esc(b.owner)], ['Tev jāizdara', esc(b.todo)]]) : none;

  for (const k of ['ask', 'now', 'next']) $(k).innerHTML = (data[k] || []).filter((t) => match(t, {})).map((t) => `<li>${esc(t)}</li>`).join('') || '<li class="mut">Pašlaik nekas.</li>';
}

function selects() {
  const items = allItems(data);
  const uniq = (list) => [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'lv', { numeric: true }));
  const options = {
    agent: uniq([...items, ...(data.work || []), ...(data.bugs || [])].map((x) => x.agent)).map((x) => [x, x]),
    ver: uniq([...(data.releases || []).map((r) => r.v), ...items.map((i) => i.ver)]).reverse().map((x) => [x, x]),
    phase: data.phases.map((p) => [p.k, `${p.k} ${p.title}`]),
    st: Object.entries(ST).map(([k, [name]]) => [k, name]),
    prio: uniq([...(data.bugs || []), ...(data.decisions || [])].map((x) => x.prio)).map((x) => [x, x])
  };
  for (const [k, list] of Object.entries(options)) {
    const s = $(`f-${k}`);
    s.innerHTML = `<option value="">${s.dataset.all}</option>` + list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
    s.value = filter[k];
  }
}

function status() {
  const parts = [];
  if (data) parts.push(`Dati atjaunoti ${when(data.updated)}`);
  if (loadedAt) parts.push(`jaunākos datus lapa ielādēja ${when(loadedAt.toISOString())}`);
  $('when').textContent = parts.join(', ') + (parts.length ? ' (Latvijas laiks).' : '');
  const warn = !data ? (failed ? 'Datus neizdevās ielādēt. Spied «Atjaunot datus».' : 'Ielādē datus…')
    : failed ? `Jaunākos datus neizdevās ielādēt. Rāda saglabāto kopiju no ${when(data.updated)}.`
      : source === 'copy' ? 'Rāda līdzi izvietoto kopiju.' : '';
  $('warn').textContent = warn;
  $('warn').hidden = !warn;
}

function render() {
  selects(); overview(); sections(); plan(); status();
  $('foot').textContent = 'Procenti un skaitļi ir prasību skaits, nevis darba stundas vai atlikušais laiks. Atliktās, atceltās un neattiecināmās prasības neskaita. «Automātiski pārbaudīts» ir pārbaude ar imitētu kameru. «Publicēts» neapliecina pārbaudi ar īstu lāzeru.';
}

$('filters').onchange = (e) => { filter[e.target.id.slice(2)] = e.target.value; sections(); plan(); };
$('clear').onclick = () => { for (const k in filter) filter[k] = ''; query = ''; $('q').value = ''; render(); };
$('views').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || !data) return;
  if (b.id === 'all') {
    const every = data.phases.every((p) => open.has(p.k));
    data.phases.forEach((p) => every ? open.delete(p.k) : open.add(p.k));
  } else {
    view = b.dataset.v;
    for (const x of $('views').querySelectorAll('[data-v]')) x.setAttribute('aria-pressed', x === b);
  }
  plan();
};
$('plan').addEventListener('toggle', (e) => { const k = e.target.dataset.k; if (k && !query && !Object.values(filter).some(Boolean)) e.target.open ? open.add(k) : open.delete(k); }, true);
$('q').oninput = (e) => { query = e.target.value.trim().toLowerCase(); if (data) { sections(); plan(); } };
// Sākuma ekrāns un sadaļas. Adrese aiz # nosaka, ko rāda; vecās saites uz bloku atver tā sadaļu.
const VIEWS = { progress: ['Izstrādes progress', 'state', 'plan'], darbi: ['Paralēlie darbi', 'work', 'branches', 'queue'], aprobacija: ['Aprobācija', 'approve'], defekti: ['Defektu reģistrs', 'bugs'],
  versijas: ['Versiju pārvaldība', 'releases', 'queue'], lemumi: ['Lēmumi', 'decisions'], parbaudes: ['Pārbaužu rezultāti', 'tests'], atjaunosana: ['Atjaunošanas punkti', 'restore', 'backup'] };
const SECTIONS = [...new Set(Object.values(VIEWS).flatMap((v) => v.slice(1)))];
function route() {
  const hash = location.hash.slice(1);
  const name = VIEWS[hash] ? hash : Object.keys(VIEWS).find((k) => VIEWS[k].indexOf(hash) > 0);
  $('home').hidden = !!name;
  $('app').hidden = !name;
  if (!name) return;
  const [title, ...shown] = VIEWS[name];
  $('title').textContent = title;
  for (const id of SECTIONS) { const s = $(`${id}-sec`); s.hidden = !shown.includes(id); s.open = shown.includes(id); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();

// Vispirms līdzi izvietotā kopija, tad GitHub, ja tur ir jaunāka.
async function load(url, from) {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) return false;
    const next = await r.json();
    if (!Array.isArray(next.phases)) return false;
    if (from === 'live') { loadedAt = new Date(); source = 'live'; }
    if (!data || next.updated > data.updated) { data = next; if (from === 'copy') source = 'copy'; render(); marks_load(); }
    return true;
  } catch { return false; }
}
async function refresh() {
  $('reload').disabled = true;
  failed = !(await load(LIVE, 'live'));
  await marks_load();
  $('reload').disabled = false;
  status();
}
$('reload').onclick = refresh;
load('data.json', 'copy').then(refresh);
setInterval(refresh, 5 * 60e3);

// Atzīmēšana: rezultāts, komentārs un attēli pie katra pārbaudes punkta. Katrai versijai savs ieraksts, ko glabā
// paneļa serveris privātā GitHub repozitorijā. Punktu atpazīst pēc nemainīga id, ne pēc teksta.
const SAVE = '../aprobacija/dati';
const TEST = { passed: 'Izturētas', failed: 'Neizturētas', running: 'Notiek', unknown: 'Rezultāts nav pierakstīts' };
const NOTES = { id: 'piezimes', t: 'Citas piezīmes' };
const DRAFTS = 'dryray-aprobacija-melnraksti';
const docs = {};
const BUG = { open: 'Atvērts', fixed: 'Tehniski novērsts, gaida tavu pārbaudi', again: 'Parādījās atkārtoti', ok: 'Tu apstiprināji labojumu', invalid: 'Nav kļūda' };
// Testa vides aprobācijas režīma defekti un agrākie apstiprinājumi; `me` ir īpašnieka tiesības (rakstīt drīkst tikai īpašnieks).
const saved = { bugs: {}, archive: null };
let me = { owner: null, ready: true };
// Nesaglabātais paliek arī pēc datu atjaunošanas un lapas pārlādes.
const drafts = (() => { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch { return {}; } })();
const stored = () => { try { localStorage.setItem(DRAFTS, JSON.stringify(drafts)); return true; } catch { return false; } };
window.addEventListener('beforeunload', (e) => { if (Object.keys(drafts).length && !stored()) e.preventDefault(); });

// Sarunā pateiktās piezīmes (data.notes): atzīmes tām glabājas atsevišķi no versiju aprobācijām.
const PZ = 'piezimes';
const approvalOf = (ver) => (ver === PZ ? { ver: PZ, checks: data.notes || [] } : (data.approvals || []).find((a) => a.ver === ver));
const savedOf = (ver, c) => { const checks = (docs[ver] || {}).checks || {}; return checks[c.id] || checks[c.t]; };
// Lapā saglabātais rezultāts ir spēkā uzreiz; `seen` reģistrā nozīmē, ka aģents to jau ir izvērtējis.
function effective(a, c) {
  const was = savedOf(a.ver, c);
  return was ? { result: was.result, at: was.at, fresh: !(c.seen >= was.at) } : { result: c.result };
}
function summary(a) {
  const results = a.checks.map((c) => effective(a, c));
  const counts = Object.entries(RESULT).map(([k, name]) => [name.replace('Pārbaudīts — ', ''), results.filter((r) => r.result === k).length]).filter(([, n]) => n);
  const fresh = results.filter((r) => r.fresh).length;
  return `${counts.map(([name, n]) => `${name}: ${n}`).join(', ')}${fresh ? ` · ${fresh} tavi ieraksti vēl nav aģenta izvērtēti` : ''}`;
}
const approbation = (r) => { const a = approvalOf(r.v); return a ? esc(`${summary(a)}${(docs[r.v] || {}).done ? ' · tu atzīmēji aprobāciju kā pabeigtu' : ''}`) : esc(r.approbation); };
const record = (ver) => { const a = approvalOf(ver); return a ? `<a href="#aprobacija" data-ver="${esc(ver)}">${esc(`${a.id}, versija ${ver}`)}</a>` : ''; };
const table = (r) => { const a = approvalOf(r.v); return link(r.table, 'Atvērt') + (r.table && a && a.tableNote ? ` <small>${esc(a.tableNote)}</small>` : ''); };

// Kopsavilkums pēc tā paša aprēķina kā testa vides panelī (soli.js).
function soliView() {
  if (!data.steps) { $('soli').innerHTML = ''; return; }
  const p = Soli.progress(data, { docs, bugs: saved.bugs, archive: saved.archive }), t = p.total, r = p.req;
  const line = (n, all) => `<span class="bar"><i style="--c:var(--ok);flex:${n}"></i><i style="flex:${Math.max(all - n, 0)}"></i></span>`;
  const rows = (list, name) => list.map((m) => `<tr><td>${esc(name(m))}<br><small>${[m.fail && `nedarbojas ${m.fail}`, m.again && `jāpārbauda atkārtoti ${m.again}`, m.later && `atlikti ${m.later}`, m.blocked && `bloķēti ${m.blocked}`].filter(Boolean).join(' · ')}</small></td><td style="width:30%">${line(m.ok, m.total)}</td><td class="n">${m.ok}/${m.total}</td></tr>`).join('');
  const notes = p.steps.flatMap((s) => s.records.filter((x) => x.from === 'panel' && x.comment).map((x) => ({ s, x }))).sort((a, b) => b.x.at.localeCompare(a.x.at));
  const open = p.steps.filter((s) => ['none', 'again'].includes(s.state));
  const loose = p.versions.flatMap((v) => v.notes.map((n) => ({ ver: v.ver, ...n }))).sort((a, b) => b.at.localeCompare(a.at));
  const sessions = p.versions.flatMap((v) => v.sessions.map((s) => ({ v: v.ver, ...s }))).sort((a, b) => b.last.localeCompare(a.last));
  const old = saved.archive;
  $('soli').innerHTML = `<div class="box"><h3>Aprobācijas progress, versija ${esc(p.ver)}</h3>
   <p><b>${t.ok}/${t.total}</b> aprobācijas soļi un <b>${r.ok}/${r.total}</b> prasības ir tavi apstiprinājumi. Tehniski pārbaudīti (konstatēja programma, nav tavs apstiprinājums): <b>${t.tech}/${t.total}</b>.</p>
   <p><small>Soļi: šajā versijā apstiprināti ${t.okNow}, agrākās versijās ${t.ok - t.okNow}, nav pārbaudīti ${t.none}, jāpārbauda atkārtoti ${t.again}, nedarbojas ${t.fail}, neskaidri ${t.unclear}, atlikti ${t.later}, bloķēti ${t.blocked}, neattiecas ${t.na} (procentos neskaita). Vēsturē ${p.records.total} rezultāti, no tiem ${p.records.repeats} atkārtoti; ${p.records.noEvidence} soļu apstiprinājumiem nav pierādījumu faila. Defekti: atvērti ${p.bugs.open}, novērsti un gaida pārbaudi ${p.bugs.fixed}, atkārtojušies ${p.bugs.again}, slēgti ${p.bugs.closed}.</small></p>
   ${fold('s-mod', `Pa moduļiem (${p.modules.length})`, `<table>${rows(p.modules, (m) => m.t)}</table>`)}
   ${fold('s-phase', `Prasības pa posmiem (${p.phases.length})`, `<table>${rows(p.phases, (m) => `${m.k} · ${m.t}`)}</table>`)}
   ${fold('s-ver', 'Pa versijām', `<table>${p.versions.map((v) => `<tr><td>${esc(v.ver)}</td><td>pārbaudāmi ${v.listed}</td><td>ieraksti ${v.records}</td><td>darbojas ${v.ok}</td><td>nedarbojas ${v.fail}</td></tr>`).join('')}</table>`)}
   ${fold('s-open', `Vēl jāpārbauda (${open.length})`, `<ul>${open.map((s) => `<li>${esc(s.id)} · ${esc(s.t)}${s.state === 'again' ? ' <small>(atkārtoti)</small>' : ''}</li>`).join('')}</ul>`)}
   ${fold('s-notes', `Tavi komentāri (${notes.length + loose.length})`, `<ul>${loose.map((n) => `<li>${esc(n.id === 'zinojums' ? 'Iesākts ziņojums' : n.id)} · ${esc(n.ver)} · ${when(n.at)} · vērtējuma vēl nav<br>${esc(n.text)}</li>`).join('')}${notes.map(({ s, x }) => `<li>${esc(s.id)} · ${esc(x.ver)} · ${when(x.at)} · ${RESULT[x.result]}<br>${esc(x.comment)}</li>`).join('')}</ul>`)}
   ${fold('s-ses', `Aprobācijas sesijas (${sessions.length})`, `<ul>${sessions.map((s) => `<li>${esc(s.v)} · ${when(s.start)} līdz ${when(s.last)} · ${esc(s.dev)} · apstājās pie ${esc(s.step)}${s.end ? '' : ' · nav pabeigta'}</li>`).join('')}</ul>`)}
   ${old ? fold('s-old', `Agrākie apstiprinājumi no sarunām (${old.prasibas.length} prasības, ${old.soli.length} soļi)`, `<p><small>Pierādījumu failu nav. Tās pašas prasības un soļi augšā ieskaitīti vienreiz.</small></p><ul>${[...old.prasibas, ...old.soli].map((x) => `<li>${esc(x.id)} · ${esc(x.kas)} · ${when(x.datums)} · ${esc(x.versija || 'versija nav zināma')}${x.citats ? `<br>«${esc(x.citats)}»` : ''}<br><small>${esc([x.tverums, x.avots, x.pieradijumi].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul>`) : ''}</div>`;
}
function ownerView() {
  $('owner').innerHTML = me.owner === null ? '' : me.owner ? '<form><span>Saglabāt vari: esi pieslēdzies kā īpašnieks.</span><button data-out>Iziet</button></form>'
    : me.ready ? '<form><label for="phrase">Lai saglabātu rezultātus, ievadi īpašnieka frāzi:</label><input id="phrase" type="password" autocomplete="current-password" required><button>Ieiet</button><span class="mut" role="status"></span></form>'
      : '<p>Rezultātus saglabāt vēl nevar: serverī nav iestatīta īpašnieka frāze.</p>';
}
$('owner').addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = !!e.target.querySelector('[data-out]'), said = e.target.querySelector('[role=status]');
  const r = await fetch(`../aprobacija/${out ? 'iziet' : 'ieeja'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(out ? {} : { phrase: $('phrase').value }) }).catch(() => ({ status: 0 }));
  if (r.status === 204) { me.owner = !out; ownerView(); } else if (said) said.textContent = { 403: 'Frāze nav pareiza.', 429: 'Pārāk daudz mēģinājumu. Pamēģini pēc 10 minūtēm.' }[r.status] || 'Neizdevās. Mēģini vēlreiz.';
});

function approbations() {
  soliView();
  const list = (data.approvals || []).filter((a) => match(a, { ver: a.ver }));
  const focus = document.activeElement, form = focus && focus.closest && focus.closest('form[data-key]');
  const at = form && { key: form.dataset.key, name: focus.name, from: focus.selectionStart, to: focus.selectionEnd };
  fill('approve', [...notesCard(), ...list.map((a) => {
    const reqs = allItems(data).filter((i) => a.items.includes(i.id));
    const older = (c) => (data.approvals || []).filter((x) => x.ver.localeCompare(a.ver, undefined, { numeric: true }) < 0).flatMap((x) => x.checks.filter((o) => o.id === c.id).map((o) => `${x.ver}: ${RESULT[effective(x, o).result]}`)).join('; ');
    return card(esc(`Versija ${a.ver}`), [['Uzskaite', esc(`${a.id} (tikai šai versijai)`)], ['Izvietota', when(a.deployed)], ['Jaunie labojumi', esc(a.fixes)], ['Atkārtoti pārbaudītās kļūdas', esc(a.retests)], ['Kā pārbaudīt', esc(a.how)], ['Kopsavilkums', esc(summary(a))], ['Tavs apstiprinājums versijai', esc(a.decision || 'vēl nav')], ['Atrastās kļūdas', esc(a.bugs.join(', ') || 'nav pierakstītas')], ['Aprobācijas tabula', table({ v: a.ver, table: a.table })], ['Saites', a.links.filter(([, u]) => u !== a.table).map(([t, u]) => link(u, t)).join(' · ')]],
      `<ul class="items">${a.checks.map((c) => { const r = effective(a, c); return `<li><span class="st"><span class="dot" style="--c:var(${{ ok: '--ok', fail: '--ask', again: '--test' }[r.result] || '--todo'})"></span>${RESULT[r.result]}</span><div>${esc(c.t)} <small>${esc([c.id, r.at ? `tavs ieraksts ${when(r.at)}${r.fresh ? ', aģents vēl nav izvērtējis' : ', izvērtēts'}` : c.note, older(c) && `iepriekš ${older(c)}`].filter(Boolean).join(' · '))}</small></div></li>`; }).join('')}</ul>
      <details><summary class="plain">Iekļautās prasības (${reqs.length})</summary><ul>${reqs.map((i) => `<li>${esc(i.t)}</li>`).join('')}</ul></details>
      <div class="mark" data-ver="${esc(a.ver)}">${marking(a)}</div>`);
  })], list.length);
  if (!at) return;
  const field = document.querySelector(`form[data-key="${at.key}"] [name="${at.name}"]`);
  if (field) { field.focus(); if (at.from != null) field.setSelectionRange(at.from, at.to); }
}

function markForm(ver, c, n) {
  // Apraksts ir soļu sarakstā, ja pašam punktam tā nav.
  c = { ...(data.steps || []).find((s) => s.id === c.id), ...c };
  const address = (f) => `../aprobacija/attels?ver=${ver}&f=${esc(f)}`;
  const pictures = (files = []) => files.map((f) => `<span><a href="${address(f)}" target="_blank"><img src="${address(f)}" alt="Pievienots attēls" loading="lazy"></a><button type="button" data-mark-saved="${address(f)}">Atzīmēt kļūdu</button></span>`).join('');
  const key = `${ver}|${c.id}`, was = savedOf(ver, c) || {}, draft = drafts[key];
  const result = draft ? draft.result : was.result || 'none';
  const waiting = draft ? draft.images.map((d, i) => `<span><img src="data:image/jpeg;base64,${d}" alt="Vēl nesaglabāts attēls"><button type="button" data-mark="${i}">Atzīmēt kļūdu</button><button type="button" data-drop="${i}">Noņemt</button></span>`).join('') : '';
  return `<form data-key="${esc(key)}" data-n="${n}">${ver === PZ ? '' : `<p><b>${n + 1}. ${esc(c.t)}</b></p>`}${c.todo ? `<p><small>Ko izdarīt:</small> ${esc(c.todo)}</p>` : ''}${c.expect ? `<p><small>Kam jābūt:</small> ${esc(c.expect)}</p>` : ''}
      <select name="result" aria-label="Rezultāts">${Object.entries(RESULT).map(([k, name]) => `<option value="${k}"${k === result ? ' selected' : ''}>${name}</option>`).join('')}</select>
      <textarea name="comment" rows="2" maxlength="4000" placeholder="Komentārs. Attēlu var arī ielīmēt šeit.">${esc(draft ? draft.comment : was.comment || '')}</textarea>
      <div class="shots">${pictures(was.images)}${waiting}</div>
      <label>Pievienot attēlu (vai ielīmē ekrānuzņēmumu ar Ctrl+V komentāra laukā)<input type="file" name="files" accept="image/*" multiple></label>
      <button>Saglabāt</button> <span class="mut said" role="status">${esc(draft ? draft.said || 'Vēl nav saglabāts' : was.at ? `Saglabāts ${when(was.at)}` : '')}</span></form>`;
}

// Atvērtās sadaļas paliek atvērtas arī pēc pārzīmēšanas.
const opened = new Set(['g-open']);
const fold = (key, summary, body) => `<details data-fold="${esc(key)}"${opened.has(key) ? ' open' : ''}><summary class="plain">${summary}</summary>${body}</details>`;
const NOTE_ST = { open: ['Vēl nav izdarīts', '--ask'], unknown: ['Nav zināms', '--test'], done: ['Izdarīts', '--ok'] };
function notesCard() {
  const all = (data.notes || []).filter((n) => match(n, {}));
  if (!all.length) return [];
  const doc = docs[PZ];
  const line = (n) => {
    const was = savedOf(PZ, n);
    const body = !doc ? '<p class="mut">Ielādē atzīmes…</p>' : doc.off ? '<p class="mut">Atzīmēšana lapā šeit nav pieslēgta.</p>' : markForm(PZ, n, 0);
    const extra = [n.id, day(n.d), n.e, was && `tavs ieraksts: ${RESULT[was.result]}`].filter(Boolean).join(' · ');
    return `<li>${fold(n.id, `${esc(n.t)}<br><small>${esc(extra)}</small>`, `<div class="mark" data-ver="${PZ}">${body}</div>`)}</li>`;
  };
  const groups = Object.entries(NOTE_ST).map(([st, [name, colour]]) => {
    const list = all.filter((n) => n.st === st);
    const topics = [...new Set(list.map((n) => n.g))].map((g) => `<h4>${esc(g)}</h4><ul class="notes">${list.filter((n) => n.g === g).map(line).join('')}</ul>`).join('');
    return fold(`g-${st}`, `<span class="dot" style="--c:var(${colour})"></span> <b>${name}: ${list.length}</b>`, topics);
  }).join('');
  return [card('Piezīmes no Claude saziņas', [['Ierakstīja', 'Claude, no Claude saziņas'], ['Kopā', `${all.length}`], ['Ko nozīmē', '«Izdarīts» ir testa vai publiskajā vidē. Tas nav tavs apstiprinājums.']], groups)];
}

function marking(a) {
  const doc = docs[a.ver];
  if (!doc) return '<p class="mut">Ielādē atzīmes…</p>';
  if (doc.off) return '<p class="mut">Atzīmēšana lapā šeit nav pieslēgta.</p>';
  return `<h4>Atzīmē aprobāciju</h4>${[...a.checks, NOTES].map((c, n) => markForm(a.ver, c, n)).join('')}
  <p><label>Lēmums: <select class="decision"><option value="">Vēl nav</option><option value="approved"${doc.decision === 'approved' ? ' selected' : ''}>Apstiprinu</option><option value="fix"${doc.decision === 'fix' ? ' selected' : ''}>Vispirms jāizlabo</option></select></label></p>
  <p><button type="button" class="done">${doc.done ? 'Atsākt aprobāciju' : 'Aprobācija pabeigta'}</button> <span class="mut said" role="status">${esc(doc.said || (doc.done ? `Pabeigta ${when(doc.done)}. Tagad vari uzrakstīt Claude: «aprobācija pabeigta».` : ''))}</span></p>`;
}

async function api(body, ver) {
  const r = await fetch(body ? SAVE : `${SAVE}?ver=${ver}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  if (!r.ok) throw Object.assign(new Error(r.status), await r.json().catch(() => ({})), { status: r.status });
  return r.json();
}
// Nolasa visu versiju atzīmes. Ja neizdodas, paliek iepriekš nolasītās.
async function marks_load() {
  if (!data) return;
  let changed = false;
  const other = await fetch('../aprobacija/es', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (other && (other.owner !== me.owner || other.ready !== me.ready)) { me = other; ownerView(); }
  const every = await fetch('../aprobacija/viss', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (every && JSON.stringify(saved) !== JSON.stringify({ bugs: every.bugs, archive: every.archive })) { Object.assign(saved, { bugs: every.bugs, archive: every.archive }); changed = true; }
  await Promise.all([...(data.approvals || []), ...((data.notes || []).length ? [{ ver: PZ }] : [])].map(async (a) => {
    let next;
    try { next = every && a.ver !== PZ && a.ver !== '0.0.0' ? every.docs[a.ver] || { ver: a.ver, checks: {}, done: '', note: '' } : await api(null, a.ver); } catch { if (docs[a.ver]) return; next = { off: true, checks: {} }; }
    const { said, ...old } = docs[a.ver] || {};
    if (JSON.stringify(old) !== JSON.stringify(next)) { docs[a.ver] = next; changed = true; }
  }));
  if (changed) sections();
}

// Iesākto rindu glabā melnrakstā; `base` ir saglabātā ieraksta laiks, kuru lietotājs redzēja, kad sāka rakstīt.
function draftOf(form) {
  const [ver, id] = form.dataset.key.split('|');
  const c = [...approvalOf(ver).checks, NOTES].find((x) => x.id === id), was = savedOf(ver, c) || {};
  const draft = drafts[form.dataset.key] || (drafts[form.dataset.key] = { base: was.at || '', images: [] });
  return Object.assign(draft, { result: form.elements.result.value, comment: form.elements.comment.value, said: '', changed: Date.now() });
}
async function attach(form, files) {
  const draft = draftOf(form);
  const room = Math.max(0, 6 - draft.images.length);
  try { draft.images.push(...await Promise.all(files.slice(0, room).map(shrink))); } catch { draft.said = 'Attēlu neizdevās nolasīt.'; }
  if (files.length > room) draft.said = 'Vienā saglabāšanā var būt 6 attēli; pārējos pievieno pēc saglabāšanas.';
  if (!stored()) draft.said = 'Nesaglabāts. Attēli ir tikai šajā atvērtajā lapā; spied «Saglabāt».';
  approbations();
}
$('approve').addEventListener('toggle', (e) => { const k = e.target.dataset.fold; if (k) opened[e.target.open ? 'add' : 'delete'](k); }, true);
$('approve').addEventListener('input', (e) => { const form = e.target.closest('form'); if (!form || e.target.type === 'file') return; draftOf(form); stored(); form.querySelector('.said').textContent = 'Vēl nav saglabāts'; });
$('approve').addEventListener('change', (e) => { if (e.target.type === 'file') attach(e.target.closest('form'), [...e.target.files]); });
$('approve').addEventListener('paste', (e) => { const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/')); if (images.length && e.target.closest('form')) { e.preventDefault(); attach(e.target.closest('form'), images); } });
$('approve').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target, [ver, id] = form.dataset.key.split('|');
  const c = [...approvalOf(ver).checks, NOTES].find((x) => x.id === id);
  const draft = drafts[form.dataset.key] || draftOf(form), sent = draft.changed, images = draft.images.slice();
  form.querySelector('button:not([type])').disabled = true;
  form.querySelector('.said').textContent = 'Saglabā…';
  try {
    docs[ver] = await api({ ver, check: { id, title: c.t, base: draft.base, result: draft.result, comment: draft.comment, images } });
    // Ja saglabāšanas laikā ir ierakstīts vēl kas, tas paliek melnrakstā.
    if (draft.changed === sent && draft.images.length === images.length) delete drafts[form.dataset.key];
    else Object.assign(draft, { base: docs[ver].checks[id].at, images: draft.images.slice(images.length) });
  } catch (error) {
    if (error.status === 409 && error.current) {
      docs[ver].checks[id] = error.current;
      draft.base = error.current.at;
      draft.said = `Šo punktu pa to laiku saglabāja citur: ${RESULT[error.current.result]}, «${error.current.comment}». Tavs ievadītais paliek šeit; spied «Saglabāt» vēlreiz, lai to aizstātu (iepriekšējais paliek vēsturē).`;
    } else if (error.status === 403) { me.owner = false; ownerView(); draft.said = 'Nav saglabāts: ievadi īpašnieka frāzi sadaļas augšā un spied vēlreiz. Ievadītais paliek šeit.'; }
    else draft.said = 'Neizdevās saglabāt. Ievadītais paliek šeit; mēģini vēlreiz.';
  }
  stored();
  sections();
});
$('approve').addEventListener('click', async (e) => {
  const drop = e.target.dataset.drop, box = e.target.closest('.mark');
  if (drop !== undefined) { const form = e.target.closest('form'); draftOf(form).images.splice(Number(drop), 1); stored(); approbations(); return; }
  const { mark, markSaved } = e.target.dataset;
  if (mark !== undefined || markSaved) {
    const key = e.target.closest('form').dataset.key;
    const marked = await annotate(markSaved || `data:image/jpeg;base64,${drafts[key].images[mark]}`);
    const form = document.querySelector(`form[data-key="${key}"]`);
    if (!marked || !form) return;
    const draft = draftOf(form);
    if (mark !== undefined) draft.images[Number(mark)] = marked;
    else if (draft.images.length < 6) draft.images.push(marked);
    else draft.said = 'Vienā saglabāšanā var būt 6 attēli; vispirms saglabā.';
    if (!stored()) draft.said = 'Nesaglabāts. Attēli ir tikai šajā atvērtajā lapā; spied «Saglabāt».';
    approbations();
    return;
  }
  if (!e.target.classList.contains('done')) return;
  const ver = box.dataset.ver, doc = docs[ver], decision = box.querySelector('.decision').value;
  const said = e.target.nextElementSibling;
  if (!doc.done && Object.keys(drafts).some((k) => k.startsWith(`${ver}|`))) { said.textContent = 'Vispirms saglabā iesāktās rindas.'; return; }
  const seen = Object.values(doc.checks).map((c) => c.at).sort().pop() || '';
  try { docs[ver] = await api({ ver, done: !doc.done, note: '', decision, seen }); sections(); } catch (error) {
    if (error.status === 409) { await marks_load(); docs[ver].said = 'Pa to laiku saglabāts kas jauns. Apskati rindas un spied vēlreiz.'; sections(); } else said.textContent = error.status === 403 ? 'Ievadi īpašnieka frāzi sadaļas augšā.' : 'Neizdevās saglabāt. Mēģini vēlreiz.';
  }
});

// Saite uz konkrētas versijas uzskaiti.
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-ver]'); if (a && data) { filter.ver = a.dataset.ver; render(); } });

// Paneļa paša versija (raksta izvietošana); testa vides kopijā tās nav.
fetch('build.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((b) => {
  if (b) for (const el of document.querySelectorAll('.build')) el.textContent = `Paneļa versija ${b.version} · būve ${b.build} · izvietots ${when(b.deployed)}`;
}).catch(() => {});
