// Progresa lapa. Saturs ir data.json; jaunāko lasa no GitHub, lai atjaunošanai nevajag jaunu izvietošanu.
// Lapa neko nemaina un neko neizvieto: tā tikai rāda datus. Statusi un aprēķini ir calc.js.
const LIVE = 'https://raw.githubusercontent.com/cadet-tools/drayray/claude/project-thread-v2vjrk/progress/data.json';
const GH = 'https://github.com/cadet-tools/DrayRay';
const DEPLOY = { ready: 'Gatavs izvietošanai', checks: 'Gaida pārbaudes', permission: 'Gaida tavu atļauju', merge: 'Gaida citu apvienošanu', deploying: 'Notiek izvietošana', failed: 'Izvietošana neizdevās' };
const RESULT = { none: 'Nav pārbaudīts', ok: 'Pārbaudīts — darbojas', fail: 'Pārbaudīts — nedarbojas', unclear: 'Neskaidri definēts uzdevums', again: 'Jāpārbauda atkārtoti', na: 'Nav attiecināms' };
const OLD = { ask: 'waiting', doing: 'doing', test: 'approval', built: 'built', ok: 'ok', pub: 'pub', todo: 'planned', later: 'later' };

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = (d) => d ? d.slice(-5).split('-').reverse().join('.') + '.' : '';
const when = (d) => !d ? '' : d.length <= 10 ? d.split('-').reverse().join('.') + '.' : new Date(d).toLocaleString('lv-LV', { timeZone: 'Europe/Riga', dateStyle: 'medium', timeStyle: 'short' });
const link = (url, text) => /^https:\/\//.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : '';
const branch = (b) => b && b !== '–' ? link(`${GH}/tree/${b}`, b) : '';

let approvedKey, data, source = '', loadedAt, failed = false, view = 'phase';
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
const row = (i, extra) => `<li id="p-${esc(i.id)}">${label(st(i))}<div>${esc(i.t)}<br><small>${[i.id, day(i.d), i.agent, i.ver, extra, i.n].filter(Boolean).map(esc).join(' · ')}</small>${marks(i)}</div></li>`;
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

  const approvals = (data.approvals || []).filter((a) => match(a, { ver: a.ver }));
  // Ievadīto komentāru nedrīkst pazaudēt: formas pārzīmē tikai, ja mainās pašas aprobācijas vai filtrs.
  const key = JSON.stringify(approvals);
  if (key !== approvedKey) { approvedKey = key; fill('approve', approvals.map((a) => {
    const done = a.checks.filter((c) => c.result !== 'none' && c.result !== 'again').length;
    const reqs = allItems(data).filter((i) => a.items.includes(i.id));
    return card(esc(`Versija ${a.ver}`), [['Izvietota', when(a.deployed)], ['Jaunie labojumi', esc(a.fixes)], ['Atkārtoti pārbaudītās kļūdas', esc(a.retests)], ['Kā pārbaudīt', esc(a.how)], ['Pārbaudes', `${done} pabeigtas, ${a.checks.length - done} atlikušas`], ['Tavs apstiprinājums', esc(a.decision || 'vēl nav')], ['Atrastās kļūdas', esc(a.bugs.join(', ') || 'nav pierakstītas')], ['Aprobācijas tabula', link(a.table, 'Atvērt un aizpildīt')], ['Saites', a.links.filter(([, u]) => u !== a.table).map(([t, u]) => link(u, t)).join(' · ')]],
      `<ul class="items">${a.checks.map((c) => `<li><span class="st"><span class="dot" style="--c:var(${{ ok: '--ok', fail: '--ask', again: '--test' }[c.result] || '--todo'})"></span>${RESULT[c.result]}</span><div>${esc(c.t)} <small>${esc(c.note)}</small></div></li>`).join('')}</ul>
      <details><summary class="plain">Iekļautās prasības (${reqs.length})</summary><ul>${reqs.map((i) => `<li>${esc(i.t)}</li>`).join('')}</ul></details>
      <div class="mark" data-ver="${esc(a.ver)}"></div>`);
  })); approvals.forEach((a) => marking(a)); }

  const bugs = (data.bugs || []).filter((b) => match(b, { agent: b.agent, ver: b.foundIn, st: b.st, prio: b.prio }));
  fill('bugs', bugs.map((b) => card(esc(`${b.id} · ${b.title}`), [['Stāvoklis', label(b.st)], [esc(b.source), `«${esc(b.orig)}»`], ['Skaidrojums', esc(b.interpretation)], ['Konstatēta', `${when(b.found)} · ${esc(b.foundIn)}`], ['Prioritāte', esc(b.prio)], ['Atbild', esc(b.agent)], ['Labota versijā', esc(b.fixedIn)], ['Aprobācija', esc(b.approbation)], ['Vēsture', esc((b.history || []).join('; '))], ['Dokuments', link(b.link, 'Atvērt')]])));

  const releases = (data.releases || []).filter((r) => match(r, { agent: r.agent, ver: r.v }));
  fill('releases', releases.map((r) => card(esc(`${r.v} · ${when(r.date)}`), [['Kopsavilkums', esc(r.summary)], ['Izstrādāja', esc(r.agent)], ['GitHub', [r.commit ? link(`${GH}/commit/${r.commit}`, `commit ${r.commit}`) : '', link(r.pr, 'PR')].filter(Boolean).join(' · ')], ['Pārbaudes', esc(r.checks)], ['Vide', esc(r.env)], ['Aprobācija', esc(r.approbation)], ['Aprobācijas tabula', link(r.table, 'Atvērt')], ['Publicēšana', r.published ? 'Publicēta' : 'Nav publicēta']])));
  $('log').innerHTML = (data.log || []).filter((l) => match(l, {})).map(([d, t]) => `<li><b>${day(d)}</b> ${esc(t)}</li>`).join('');

  // Pārbaužu rezultāti no tā paša datu avota: automātiskās un Jāņa praktiskās, katrai versijai.
  const tested = (data.releases || []).filter((r) => r.checks && !/^Nav pierakstīts/.test(r.checks) && match(r, { agent: r.agent, ver: r.v }));
  fill('tests', tested.map((r) => {
    const a = (data.approvals || []).find((x) => x.ver === r.v);
    const n = (k) => a.checks.filter((c) => c.result === k).length;
    return card(esc(`${r.v} · ${when(r.date)}`), [['Automātiskās pārbaudes', esc(r.checks)], ['Praktiskā aprobācija', esc(r.approbation)],
      ['Praktiskie punkti', a ? `darbojas ${n('ok')}, nedarbojas ${n('fail')}, atkārtoti ${n('again')}, nav pārbaudīts ${n('none')}` : ''], ['Aprobācijas tabula', link(r.table, 'Atvērt')]]);
  }));

  const restore = (data.restore || []).filter((r) => match(r, { ver: r.ver }));
  fill('restore', restore.map((r) => card(esc(`${r.ver} · ${when(r.date)}`), [['Zars vai tags', link(r.url, r.ref)], ['Commit', link(`${GH}/commit/${r.commit}`, r.commit)], ['Kāpēc izveidots', esc(r.why)], ['Apstiprināts', esc(r.approved)]])));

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
const VIEWS = { progress: ['Izstrādes progress', 'state', 'plan'], darbi: ['Paralēlie darbi', 'work', 'queue'], aprobacija: ['Aprobācija', 'approve'], defekti: ['Defektu reģistrs', 'bugs'],
  versijas: ['Versiju pārvaldība', 'releases', 'queue'], lemumi: ['Lēmumi', 'decisions'], parbaudes: ['Pārbaužu rezultāti', 'tests'], atjaunosana: ['Atjaunošanas punkti', 'restore'] };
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
    if (!data || next.updated > data.updated) { data = next; if (from === 'copy') source = 'copy'; render(); }
    return true;
  } catch { return false; }
}
async function refresh() {
  $('reload').disabled = true;
  failed = !(await load(LIVE, 'live'));
  $('reload').disabled = false;
  status();
}
$('reload').onclick = refresh;
load('data.json', 'copy').then(refresh);
setInterval(refresh, 5 * 60e3);

// Atzīmēšana: rezultāts, komentārs un attēli pie katras pārbaudes. Glabā testa vides serveris GitHub repozitorijā.
const SAVE = '../aprobacija/dati';
const drafts = {};
// Attēlu samazina un pārveido par JPEG, lai nesūtītu lielus failus un failā nepaliktu slēpti dati.
async function shrink(file) {
  const image = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * k), height: Math.round(image.height * k) });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
}
async function api(body, ver) {
  const r = await fetch(body ? SAVE : `${SAVE}?ver=${ver}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
async function marking(a) {
  const box = document.querySelector(`.mark[data-ver="${a.ver}"]`);
  if (!box) return;
  let doc;
  try { doc = await api(null, a.ver); } catch { box.innerHTML = '<p class="mut">Atzīmēšana lapā šeit nav pieslēgta.</p>'; return; }
  const rows = [...a.checks.map((c) => c.t), 'Citas piezīmes'];
  const pictures = (files = []) => files.map((f) => `<a href="../aprobacija/attels?ver=${a.ver}&f=${esc(f)}" target="_blank"><img src="../aprobacija/attels?ver=${a.ver}&f=${esc(f)}" alt="Pievienots attēls" loading="lazy"></a>`).join('');
  box.innerHTML = `<h4>Atzīmē aprobāciju</h4>${rows.map((t, n) => {
    const was = doc.checks[t] || {}, draft = drafts[a.ver + t] || {};
    const result = draft.result ?? was.result ?? 'none';
    const c = a.checks[n] || {};
    return `<form data-n="${n}"><p><b>${n + 1}. ${esc(t)}</b></p>${c.todo ? `<p><small>Ko izdarīt:</small> ${esc(c.todo)}</p>` : ''}${c.expect ? `<p><small>Kam jābūt:</small> ${esc(c.expect)}</p>` : ''}
      <select name="result" aria-label="Rezultāts">${Object.entries(RESULT).map(([k, name]) => `<option value="${k}"${k === result ? ' selected' : ''}>${name}</option>`).join('')}</select>
      <textarea name="comment" rows="2" maxlength="4000" placeholder="Komentārs. Attēlu var arī ielīmēt šeit.">${esc(draft.comment ?? was.comment ?? '')}</textarea>
      <div class="shots">${pictures(was.images)}</div>
      <input type="file" name="files" accept="image/*" multiple aria-label="Pievienot attēlus">
      <button>Saglabāt</button> <span class="mut said" role="status">${was.at ? `Saglabāts ${when(was.at)}` : ''}</span></form>`;
  }).join('')}
  <p><label>Lēmums: <select class="decision"><option value="">Vēl nav</option><option value="approved"${doc.decision === 'approved' ? ' selected' : ''}>Apstiprinu</option><option value="fix"${doc.decision === 'fix' ? ' selected' : ''}>Vispirms jāizlabo</option></select></label></p>
  <p><button class="done">${doc.done ? 'Atsākt aprobāciju' : 'Aprobācija pabeigta'}</button> <span class="mut said" role="status">${doc.done ? `Pabeigta ${when(doc.done)}. Tagad vari uzrakstīt Claude: «aprobācija pabeigta».` : ''}</span></p>`;
  box.querySelectorAll('form').forEach((form) => {
    const t = rows[form.dataset.n], said = form.querySelector('.said'), pasted = [];
    form.oninput = () => { drafts[a.ver + t] = { result: form.result.value, comment: form.comment.value }; said.textContent = 'Vēl nav saglabāts'; };
    form.comment.onpaste = (e) => { const images = [...e.clipboardData.files].filter((f) => f.type.startsWith('image/')); if (images.length) { pasted.push(...images); said.textContent = `Ielīmēti attēli: ${pasted.length}. Spied «Saglabāt».`; e.preventDefault(); } };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true; said.textContent = 'Saglabā…';
      try {
        const images = await Promise.all([...form.files.files, ...pasted].slice(0, 6).map(shrink));
        const saved = (await api({ ver: a.ver, check: { id: t, result: form.result.value, comment: form.comment.value, images } })).checks[t];
        delete drafts[a.ver + t]; pasted.length = 0; form.files.value = '';
        form.querySelector('.shots').innerHTML = pictures(saved.images);
        said.textContent = `Saglabāts ${when(saved.at)}`;
      } catch { said.textContent = 'Neizdevās saglabāt. Ievadītais paliek šeit; mēģini vēlreiz.'; }
      button.disabled = false;
    };
  });
  box.querySelector('.done').onclick = async (e) => {
    const said = e.target.nextElementSibling;
    if (Object.keys(drafts).some((k) => k.startsWith(a.ver))) { said.textContent = 'Vispirms saglabā iesāktās rindas.'; return; }
    try { await api({ ver: a.ver, done: !doc.done, note: '', decision: box.querySelector('.decision').value }); await marking(a); } catch { said.textContent = 'Neizdevās saglabāt. Mēģini vēlreiz.'; }
  };
}
