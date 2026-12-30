// Skati: ?skats=solis | trenins | zinot | parskats, &atverts=1 (telefonā atvērta lapa), &vieta=<adrese programmā>
const q = new URLSearchParams(location.search), $ = (s) => document.querySelector(s);
const view = q.get('skats') || 'solis';
const [data, { moduli }] = await Promise.all(['../progress/data.json', './moduli.json'].map((u) => fetch(u).then((r) => r.json())));
const res = {};
// approvals[] ir no jaunākās uz vecāko; „ok” jebkurā versijā ir saglabāts apstiprinājums.
for (const a of data.approvals) for (const c of a.checks) if (!res[c.id] || c.result === 'ok') res[c.id] = { ...c, ver: a.ver };
const all = moduli.flatMap(([, ids]) => ids), ok = all.filter((id) => res[id].result === 'ok').length;
const items = data.phases.flatMap((p) => p.items).filter((i) => !['later', 'cancelled', 'idea'].includes(i.st) && !(i.na || []).includes('ok') && !/^NA/.test(i.id));
const held = all.filter((id) => res[id].wait).length;
const itemsOk = items.filter((i) => i.facts?.ok).length;
Object.assign($('.ap-total progress'), { max: all.length, value: ok });
$('.ap-total-text').textContent = `Pārbaudīti ${ok} no ${all.length}`;

const STEPS = {
  solis: { m: 0, id: 'AP-76', req: '07-10', place: 'Sākums', state: 'Nav pārbaudīts',
    todo: 'Nospied „?” augšā pa labi. Atkārto to vēl divās sadaļās.', expect: 'Atveras logs „Ceļvedis” ar lauku „Ko gribi izdarīt?” un šīs sadaļas scenārijiem.',
    tech: [['y', '✓', 'Sadaļa „Sākums” atvērta', 'Darbība konstatēta'], ['', '–', 'Ceļveža logs atveras', 'Vēl nav konstatēts'], ['ask', '?', 'Vai teksts ir saprotams', 'Vajag tavu vērtējumu']], bug: 'B-06 · gaida atkārtotu pārbaudi' },
  trenins: { m: 5, id: 'AP-25', req: '06-09', place: 'Treniņš', state: 'Nav pārbaudīts',
    todo: 'Apskati dalībnieku logus.', expect: 'Vārds redzams pilnībā, pogas ir zem tā.',
    tech: [['y', '✓', 'Treniņa skats atvērts', 'Darbība konstatēta'], ['y', '✓', 'Vārds loga galvenē nav apgriezts', 'Tehniskais kritērijs izpildīts'], ['ask', '?', 'Vai izskatās labi', 'Vajag tavu vērtējumu']], bug: '' }
};
const S = STEPS[view] || STEPS.solis, [mName, ids] = moduli[S.m], pos = ids.indexOf(S.id) + 1, mOk = ids.filter((id) => res[id].result === 'ok').length;
const panel = $('.ap-panel');
panel.classList.toggle('open', q.has('atverts'));
const bar = `<div class="ap-bar"><div><b>${res[S.id].t}</b><small>${mName} · ${pos}. solis no ${ids.length}</small></div><button type="button">${q.has('atverts') ? 'Sakļaut' : 'Atvērt'}</button></div>`;
const head = `${bar}<div class="ap-module"><div><b>${mName}</b><button type="button">Mainīt moduli</button></div><progress max="${ids.length}" value="${pos}"></progress></div>`;
panel.innerHTML = view === 'zinot' ? `${head}
  <div class="ap-step"><h2>Ziņot par problēmu</h2>
    <label class="ap-field"><span>Kas nav kārtībā?</span><input type="text" value="Paraugs: teksts logā par sīku"></label>
    <label class="ap-field"><span>Piezīme (nav obligāta)</span><textarea rows="2" placeholder="Ko darīji pirms tam, ko gaidīji"></textarea></label>
    <div class="ap-shot"><img src="./paraugs.png" alt="Ekrānuzņēmums"><div><button type="button">Atzīmēt uz attēla</button><button type="button">Noņemt</button></div></div>
    <label class="ap-check"><input type="checkbox">Tālāk pārbaudīt nevar</label>
    <p class="ap-auto">Pievienos pats: ${S.id}, prasība ${S.req}, sadaļa „${S.place}”, versija 0.74.0, laiks, dators, Chrome.</p></div>
  <div class="ap-acts"><button type="button">Atcelt</button><button type="button" class="go">Saglabāt</button></div>` : `${head}
  <div class="ap-step"><p class="ap-meta">${pos}. solis no ${ids.length} · ${S.id} · prasība ${S.req}</p><h2>${res[S.id].t}</h2>
    <div class="ap-where"><span class="ap-state">${S.state}</span><button type="button">Atvērt sadaļu</button></div>
    <h3>Ko darīt</h3><p>${S.todo}</p><h3>Kam jānotiek</h3><p>${S.expect}</p>
    <h3>Programma konstatēja</h3><ul class="ap-tech">${S.tech.map(([c, i, t, n]) => `<li><b class="${c}">${i}</b><span>${t}<small>${n}</small></span></li>`).join('')}</ul>
    ${S.bug ? `<h3>Saistītais defekts</h3><p>${S.bug}</p>` : ''}</div>
  <div class="ap-acts"><button type="button" class="go">Darbojas</button><button type="button" class="danger">Nedarbojas</button>
    <div class="ap-two wide"><button type="button">Ziņot par problēmu</button><button type="button">Atlikt</button></div>
    <button type="button">Atpakaļ</button><button type="button">Tālāk</button></div>`;

if (view === 'parskats') {
  $('.ap-app').hidden = true; $('.ap-app').style.display = 'none'; panel.style.display = 'none';
  const page = $('.ap-page'); page.hidden = false;
  $('.ap-over').textContent = 'Uz pārbaudi';
  const st = (c, n, t) => `<span class="ap-state" style="--c:var(${c})">${t} ${n}</span>`;
  const bugs = data.bugs, by = (s) => bugs.filter((b) => b.st === s).length;
  page.innerHTML = `<div class="ap-headrow"><h1>Aprobācijas pārskats</h1><button type="button">Atvērt CONTROL</button><button type="button" class="go">Sākt no 1. soļa</button></div>
  <div class="ap-sum">
    <div><p><b>${ok} no ${all.length}</b><small>soļi pārbaudīti</small></p><progress max="${all.length}" value="${ok}"></progress></div>
    <div><p><b>${ok} no ${all.length}</b><small>soļi darbojas</small></p><progress class="good" max="${all.length}" value="${ok}"></progress></div>
    <div><p><b>${itemsOk} no ${items.length}</b><small>prasības apstiprinātas</small></p><progress class="good" max="${items.length}" value="${itemsOk}"></progress></div></div>
  <div class="ap-counts">${st('--line-2', all.length - ok - held, 'Nav pārbaudīti')}${st('--go', ok, 'Darbojas')}${st('--muted', 0, 'Tikai tehniski pārbaudīti')}${st('--bad', 0, 'Neizturēja')}${st('--warn', 0, 'Jāpārbauda atkārtoti')}${st('--muted', 0, 'Atlikti')}${st('--brand', held, 'Bloķēti')}</div>
  <div class="ap-cols"><section><h2>Moduļi</h2><ul class="ap-list">${moduli.map(([n, l]) => { const d = l.filter((id) => res[id].result === 'ok').length; return `<li><div>${n}</div><progress class="good" max="${l.length}" value="${d}"></progress><span class="n">${d}/${l.length}</span><button type="button">${d === l.length ? 'Skatīt' : d ? 'Turpināt' : 'Sākt'}</button></li>`; }).join('')}</ul></section>
  <section><h2>Defekti (${bugs.length})</h2><ul class="ap-list"><li><div>Salaboti, gaida tavu pārbaudi</div><span class="n">${by('approval')}</span></li><li><div>Top labojums</div><span class="n">${by('doing')}</span></li><li><div>Atvērti</div><span class="n">${bugs.length - by('approval') - by('doing')}</span></li></ul>
  <h2>Vēsture</h2><ul class="ap-list">${data.approvals.slice().sort((a, b) => b.ver.localeCompare(a.ver, 'lv', { numeric: true })).slice(0, 4).map((a) => `<li><div>${a.ver}<small>${a.checks.length} soļi, darbojas ${a.checks.filter((c) => c.result === 'ok').length}</small></div><button type="button">Skatīt</button></li>`).join('')}</ul></section></div>`;
} else $('.ap-app').src = `../index.html#/${q.get('vieta') || ''}`;
