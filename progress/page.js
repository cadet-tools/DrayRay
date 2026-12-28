// Progresa lapa. Saturs ir data.json; jaunāko lasa no GitHub, lai atjaunošanai nevajag jaunu izvietošanu.
const LIVE = 'https://raw.githubusercontent.com/cadet-tools/drayray/claude/project-thread-v2vjrk/progress/data.json';
// kods: [nosaukums, krāsa, cik liela daļa no punkta ir padarīta]
const ST = {
  ask: ['Gaida tevi', '--ask', 0], doing: ['Top tagad', '--doing', .25], test: ['Testa vidē', '--test', .75],
  built: ['Uzbūvēts, nav testā', '--built', .5], ok: ['Tu apstiprināji praktiski', '--ok', 1], pub: ['Publicēts, nav apstiprināts', '--pub', 1],
  todo: ['Vēl jādara', '--todo', 0], later: ['Atlikts', '--later', null]
};
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = (d) => d ? d.split('-').reverse().join('.') + '.' : '';
let data, view = 'phase', filter = '', query = '';
const open = new Set();

// Četri līmeņi, ko nedrīkst sajaukt (Jāņa prasība 28.12.2026.).
const LEVELS = [
  ['Uzbūvēts', (i) => ['built', 'test', 'ok', 'pub'].includes(i.s), 'kods ir gatavs'],
  ['Testēts', (i) => ['built', 'test', 'ok', 'pub'].includes(i.s), 'automātiski, ar imitētu kameru'],
  ['Publicēts', (i) => i.s === 'pub' || !!i.p, 'publiskajā vidē vai galvenajā versijā'],
  ['Tu apstiprināji', (i) => i.s === 'ok', 'praktiski, ar īstām ierīcēm']
];
const share = (items, has) => {
  const counted = items.filter((i) => i.s !== 'later');
  return counted.length ? counted.filter(has).length / counted.length * 100 : 0;
};
const marks = (i) => `<span class="marks">${LEVELS.map(([name, has]) => `<span class="${has(i) ? 'yes' : 'no'}">${has(i) ? '✓' : '–'} ${name}</span>`).join('')}</span>`;
const shown = (i, phase) => (!filter || i.s === filter) && (!query || `${i.t} ${i.n || ''} ${phase.title}`.toLowerCase().includes(query));
const label = (s) => `<span class="st"><span class="dot" style="--c:var(${ST[s][1]})"></span>${ST[s][0]}</span>`;
const row = (i, extra) => `<li>${label(i.s)}<div>${esc(i.t)}<br><small>${[day(i.d), extra, i.n].filter(Boolean).map(esc).join(' · ')}</small>${marks(i)}</div></li>`;
const bar = (items) => `<span class="bar">${Object.keys(ST).map((s) => [s, items.filter((i) => i.s === s).length]).filter(([, n]) => n)
  .map(([s, n]) => `<i style="--c:var(${ST[s][1]});flex:${n}" title="${ST[s][0]}: ${n}"></i>`).join('')}</span>`;

function plan() {
  const searching = filter || query;
  if (view === 'date') {
    const all = data.phases.flatMap((p) => p.items.filter((i) => shown(i, p)).map((i) => ({ i, p })));
    all.sort((a, b) => (b.i.d || '').localeCompare(a.i.d || ''));
    $('plan').innerHTML = `<div class="box"><ul class="items">${all.map(({ i, p }) => row(i, `${p.k} ${p.title}`)).join('')}</ul></div>`;
  } else {
    $('plan').innerHTML = data.phases.map((p) => {
      const items = p.items.filter((i) => shown(i, p));
      if (!items.length) return '';
      return `<details class="ph" data-k="${esc(p.k)}"${searching || open.has(p.k) ? ' open' : ''}><summary>
        <span class="num">${esc(p.k)}</span><span><h3>${esc(p.title)}</h3><small>${esc(p.goal)}</small></span>
        <span class="pct"><small>uzbūvēts</small> ${Math.round(share(p.items, LEVELS[0][1]))}%<br><small>apstiprināts ${Math.round(share(p.items, LEVELS[3][1]))}%</small></span>${bar(p.items)}</summary>
        <ul class="items">${items.map((i) => row(i)).join('')}</ul>
        ${p.link ? `<p style="padding:0 14px 10px"><a href="${esc(p.link)}" target="_blank" rel="noopener">Sīkāks apraksts</a></p>` : ''}</details>`;
    }).join('') || '<p class="mut">Nekas neatbilst.</p>';
  }
}

function render() {
  const items = data.phases.flatMap((p) => p.items);
  const count = (s) => items.filter((i) => i.s === s).length;
  const planPhases = data.phases.filter((p) => p.k !== 'K');
  const total = (has) => Math.round(planPhases.reduce((n, p) => n + share(p.items, has), 0) / planPhases.length);
  $('when').textContent = 'Atjaunots ' + new Date(data.updated).toLocaleString('lv-LV', { timeZone: 'Europe/Riga', dateStyle: 'long', timeStyle: 'short' }) + ' (Latvijas laiks). Datumi ir 2026. gada.';
  const v = data.versions;
  $('tiles').innerHTML = [
    ...LEVELS.map(([name, has, note]) => [name, total(has) + '%', note]),
    ['Publiskā vide', v.public, v.publicNote], ['Testa vide', v.test, v.testNote],
    ['Idejas un darbi', items.length, `${count('ok')} apstiprināti · ${count('pub')} publicēti · ${count('test') + count('built') + count('doing')} ceļā · ${count('todo')} vēl jādara`]
  ].map(([a, b, c]) => `<div class="tile"><small>${a}</small><b>${esc(b)}</b><small>${esc(c)}</small></div>`).join('');
  for (const k of ['decide', 'queue', 'ask', 'now', 'next']) $(k).innerHTML = (data[k] || []).map((t) => `<li>${esc(t)}</li>`).join('') || '<li class="mut">Pašlaik nekas.</li>';
  $('filters').innerHTML = [['', 'Visi', items.length], ...Object.keys(ST).map((s) => [s, ST[s][0], count(s)])]
    .map(([s, name, n]) => `<button data-f="${s}" aria-pressed="${s === filter}">${s ? `<span class="dot" style="--c:var(${ST[s][1]})"></span>` : ''}${name} ${n}</button>`).join('');
  $('log').innerHTML = data.log.map(([d, t]) => `<li><b>${day(d)}</b> ${esc(t)}</li>`).join('');
  $('foot').textContent = 'Procenti ir vidēji pa posmiem, skaitot punktus, ne darba stundas. «Testēts» ir automātiskas pārbaudes ar imitētu kameru. «Publicēts» neapliecina pārbaudi ar īstu lāzeru.';
  plan();
}

$('filters').onclick = (e) => { const b = e.target.closest('button'); if (b) { filter = b.dataset.f; render(); } };
$('views').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'all') {
    const every = data.phases.every((p) => open.has(p.k));
    data.phases.forEach((p) => every ? open.delete(p.k) : open.add(p.k));
  } else {
    view = b.dataset.v;
    for (const x of $('views').querySelectorAll('[data-v]')) x.setAttribute('aria-pressed', x === b);
  }
  plan();
};
$('plan').addEventListener('toggle', (e) => { const k = e.target.dataset.k; if (k && !filter && !query) e.target.open ? open.add(k) : open.delete(k); }, true);
$('q').oninput = (e) => { query = e.target.value.trim().toLowerCase(); plan(); };

// Vispirms līdzi izvietotā kopija, tad GitHub, ja tur ir jaunāka.
async function load(url) {
  try {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) return;
    const next = await r.json();
    if (!data || next.updated > data.updated) { data = next; render(); }
  } catch { /* paliek iepriekšējā kopija */ }
}
load('data.json').then(() => load(LIVE)).then(() => { if (!data) $('when').textContent = 'Datus neizdevās ielādēt. Atjauno lapu.'; });
setInterval(() => load(LIVE), 5 * 60e3);
