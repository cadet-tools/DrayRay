// Rezultātu ekrāns otram displejam vai projektoram: vietas, pozīcijas, rinda un izsaukums.
// Logu (results.html) zīmē atverošā lapa. Nodarbības datus (rinda, dalībnieki) tikai lasa; glabā savu sēriju sarakstu un numurus.
import { h } from '../shell/dom.js';
import { el } from '../dom.js';
import { getLang, put, t } from '../i18n.js';
import { cleanName } from '../storage.js';
import { loadPrivacy } from '../data/profile.js';
import { fullName, loadPeople } from '../data/people.js';
import { loadQueue } from './queue.js';
import { toast } from '../ui.js';

export const SERIES_KEY = 'dryray_scoreboard_v1';
const NUMBERS_KEY = 'dryray_numbers_v1';
const OPTIONS_KEY = 'dryray_scoreboard_options_v1';
const ROWS = 10, NEXT = 4, PAGE_MS = 8000, CALL_MS = 7000, COLS_MAX = 4;

const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* krātuve pilna: paliek atmiņā */ } };

let memory = []; // sērijas, ja rezultātu glabāšana privātuma iestatījumos izslēgta
addEventListener('dryray:owner', () => { memory = []; });
// Jauna nodarbība sāk jaunu tablo; bez nodarbības glabā līdz „Notīrīt”.
let lessonKey = () => 'free';

function seriesList() {
  if (!loadPrivacy().keepResults) return memory.filter((s) => s.key === lessonKey());
  const saved = read(SERIES_KEY);
  return (Array.isArray(saved) ? saved : []).filter((s) => s && s.key === lessonKey() && Array.isArray(s.scores));
}
function saveSeries(list) {
  memory = list;
  if (loadPrivacy().keepResults) write(SERIES_KEY, list);
}

// Dalībnieka numurs nemainās visu nodarbību, arī ja kādu izdzēš.
export function numberOf(id) {
  let data = read(NUMBERS_KEY);
  if (data?.key !== lessonKey()) data = { key: lessonKey(), last: 0, ids: {} };
  if (!data.ids[id]) {
    // Saraksta secībā, lai numurs nav atkarīgs no tā, kurš pirmais parādās ekrānā.
    for (const p of [...loadPeople().list.filter((x) => !x.past), { id }]) data.ids[p.id] ||= ++data.last;
    write(NUMBERS_KEY, data);
  }
  return data.ids[id];
}

const nameOf = (p) => cleanName(fullName(p));

// Pabeigta sērija grupas treniņā. position: loga numurs (1…4); name: vārds logā.
export function recordSeries(position, name, shots) {
  const { list } = loadPeople();
  const lane = loadQueue()?.lanes[position - 1];
  const person = list.find((p) => p.id === lane?.id && nameOf(p) === name) || (name ? list.find((p) => nameOf(p) === name) : null);
  const who = person?.id || (name ? `n:${name}` : `p:${position}`);
  saveSeries([...seriesList(), { key: lessonKey(), who, name, position, scores: shots.map((s) => s.score) }]);
}

// Labota sērija: aizstāj pēdējo šīs pozīcijas ierakstu ar tiem pašiem punktiem.
export function replaceSeries(position, before, shots) {
  const list = seriesList();
  const scores = JSON.stringify(before.map((s) => s.score));
  const at = list.findLastIndex((s) => s.position === position && JSON.stringify(s.scores) === scores);
  if (at < 0) return;
  list[at] = { ...list[at], scores: shots.map((s) => s.score) };
  saveSeries(list);
}
export const undoSeries = () => saveSeries(seriesList().slice(0, -1));
export const clearSeries = () => saveSeries([]);

const options = () => ({ names: true, results: true, call: true, ...read(OPTIONS_KEY) });

// Vietas: punktu summa, tad desmitnieku skaits; vienādiem tā pati vieta.
export function standings() {
  const byWho = new Map();
  for (const s of seriesList()) {
    const row = byWho.get(s.who) || { who: s.who, name: s.name, position: s.position, series: [], total: 0, tens: 0 };
    const sum = s.scores.reduce((a, b) => a + b, 0);
    row.series.push(sum);
    row.total += sum;
    row.tens += s.scores.filter((x) => x === 10).length;
    byWho.set(s.who, row);
  }
  const rows = [...byWho.values()].sort((a, b) => b.total - a.total || b.tens - a.tens || a.name.localeCompare(b.name, 'lv'));
  rows.forEach((r, i) => { const prev = rows[i - 1]; r.place = prev && prev.total === r.total && prev.tens === r.tens ? prev.place : i + 1; });
  return rows;
}

// ---------- Logs ----------
let win = null, timer = 0, drawn = '';
let source = () => ({ shooters: [], exercise: '', groupName: '', distance: null });
const seen = []; // katrā pozīcijā pēdējais izsauktais
let calls = [], callUntil = 0;

const pad = (n) => String(n).padStart(2, '0');

function labels() {
  const { list } = loadPeople();
  const { names } = options();
  // Numurs ir tikai pieteiktiem vai ar roku pievienotiem dalībniekiem.
  return (who, position, typed = '') => {
    const person = list.find((p) => p.id === who);
    const no = person ? pad(numberOf(person.id)) : '';
    const name = person ? nameOf(person) : typed || (who.startsWith('n:') ? who.slice(2) : '');
    const fallback = t('res.target', { n: position });
    return { no, name: names ? name || fallback : no ? '' : fallback };
  };
}

function positions(q, label) {
  const { shooters } = source();
  const state = (s, stage) => {
    if (stage === 'leave') return ['res.leave', 'wait'];
    if (stage === 'called') return ['res.goto', 'wait'];
    if (stage === 'waiting') return ['res.wait', 'wait'];
    if (s?.isActive) return ['res.shooting', 'ok'];
    if (s?.isDone) return ['res.done', 'wait'];
    return ['res.inPlace', 'ok'];
  };
  const item = (i, who, s, stage) => {
    const [key, tone] = state(s, stage);
    const count = key === 'res.shooting' && Number.isFinite(s.shotCount) ? ` · ${t('res.ofShots', { n: s.shots.length, of: s.shotCount })}` : '';
    return { position: i + 1, ...(who ? label(who, i + 1, s?.name) : { no: '', name: '' }), free: !who, text: who ? t(key) + count : t('res.free'), tone: who ? tone : '' };
  };
  if (q) return q.lanes.map((lane, i) => item(i, lane?.id, shooters[i], lane?.stage));
  return shooters.map((s, i) => item(i, s.name ? `n:${s.name}` : `p:${i + 1}`, s, ''));
}

function view() {
  const q = loadQueue();
  const data = loadPeople();
  const label = labels();
  const { exercise, groupName, distance } = source();
  const rows = standings().map((r) => ({ ...r, ...label(r.who, r.position, r.name) }));
  return {
    lang: getLang(),
    opts: options(),
    group: data.group || groupName || '',
    sub: [exercise, distance ? `${distance} m` : '', q && q.series * q.passes > 1 ? t('res.seriesPlan', { n: q.series * q.passes }) : ''].filter(Boolean).join(' · '),
    planned: q ? q.series * q.passes : 0,
    rows,
    lanes: positions(q, label),
    // Pirms pirmajiem rezultātiem rāda, kas ir pieteikušies.
    people: data.list.filter((p) => !p.past && !p.left).map((p) => label(p.id, 0, nameOf(p))),
    next: q ? q.queue.map((id) => label(id, 0)) : []
  };
}

// Jaunpienācējus pozīcijās parāda izsaukuma ekrānā. Atverot logu, jau šaujošos neizsauc.
function watchCalls(first) {
  const lanes = loadQueue()?.lanes || [];
  lanes.forEach((lane, i) => {
    const id = lane?.id || '';
    if (id && seen[i] !== id && !(first && lane.stage !== 'called')) calls.push({ id, position: i + 1 });
    seen[i] = id;
  });
  seen.length = lanes.length;
  calls = calls.filter((c) => seen[c.position - 1] === c.id);
  if (!options().call) calls = [];
}

const tag = (doc, name, cls, ...children) => {
  const n = doc.createElement(name);
  if (cls) n.className = cls;
  n.append(...children.filter((c) => c !== null && c !== ''));
  return n;
};

function draw() {
  const doc = win.document;
  const d = (name, cls, ...children) => tag(doc, name, cls, ...children);
  const v = view();
  const page = Math.floor(Date.now() / PAGE_MS) % Math.max(1, Math.ceil(v.rows.length / ROWS));
  if (calls.length && !callUntil) callUntil = Date.now() + CALL_MS;
  if (callUntil && (Date.now() > callUntil || !calls.length)) { calls.splice(0, v.lanes.length || 1); callUntil = calls.length ? Date.now() + CALL_MS : 0; }
  const clock = new Date().toTimeString().slice(0, 5);
  const key = JSON.stringify([v, page, calls]);
  if (key === drawn) { doc.querySelector('.rs-clock').textContent = clock; return; }
  drawn = key;

  const logo = d('img', 'rs-logo');
  logo.src = 'assets/dryray-logo.png';
  logo.alt = 'DRYRAY';
  const head = d('header', '', logo,
    d('div', 'rs-title', d('h1', '', [t('res.title'), v.group].filter(Boolean).join(' · ')), d('p', '', calls.length ? t('res.call') : v.sub)),
    d('b', 'rs-clock', clock));
  const foot = d('footer', '', d('span', '', 'CADET.LV · DRYRAY'));
  const who = (x, cls = '') => d('span', `rs-who ${cls}`, x.no ? d('span', 'rs-no', x.no) : null, x.name);

  let main;
  if (calls.length) {
    const label = labels();
    const now = calls.slice(0, v.lanes.length || 1).map((c) => ({ ...c, ...label(c.id, c.position) }));
    const box = (key, value, cls) => d('div', `rs-box ${cls}`, d('small', '', t(key)), d('b', '', String(value)));
    const one = now.length === 1;
    const cards = now.map((c) => d('div', 'rs-card', d('div', 'rs-name', c.name || c.no),
      d('div', 'rs-boxes', c.no && c.name ? box('res.yourNo', c.no, '') : null, box('res.position', c.position, 'red'))));
    const next = v.next[0];
    main = d('main', `rs-calls ${one ? 'one' : 'many'}`, d('h2', '', t('res.goTo')), d('div', 'rs-cards', ...cards),
      next ? d('p', 'rs-then', `${t('res.then')}: ${[next.no, next.name].filter(Boolean).join(' · ')}`) : null);
  } else {
    const panels = [];
    if (v.opts.results) {
      const most = Math.max(v.planned, ...v.rows.map((r) => r.series.length), 1);
      const cols = most > COLS_MAX ? 0 : most;
      const th = (text, cls = '') => d('th', cls, text);
      const table = d('table', v.opts.names ? '' : 'rs-anon', d('thead', '', d('tr', '', th(t('res.place'), 'l'), th(t('res.who'), 'l'),
        ...(cols ? Array.from({ length: cols }, (_, i) => th(t('res.seriesNo', { n: i + 1 }))) : [th(t('res.seriesCount'))]), th(t('res.tens'), 'rs-tens'), th(t('res.total')))),
      d('tbody', '', ...v.rows.slice(page * ROWS, (page + 1) * ROWS).map((r) => d('tr', r.place <= 3 ? 'top' : '', d('td', 'rs-place', `${r.place}.`), d('td', 'l', who(r)),
        ...(cols ? Array.from({ length: cols }, (_, i) => d('td', 'rs-s', String(r.series[i] ?? '–'))) : [d('td', 'rs-s', String(r.series.length))]),
        d('td', 'rs-s rs-tens', String(r.tens)), d('td', 'rs-sum', String(r.total))))));
      const pages = Math.ceil(v.rows.length / ROWS);
      panels.push(d('section', 'rs-results', d('h2', '', t('res.results') + (pages > 1 ? ` · ${page + 1}/${pages}` : '')),
        v.rows.length ? table : d('p', 'rs-empty', t('res.empty')),
        !v.rows.length && v.people.length ? d('h3', 'rs-signed-title', t('res.signed', { n: v.people.length })) : null,
        !v.rows.length && v.people.length ? d('ul', 'rs-signed', ...v.people.slice(0, 40).map((x) => d('li', '', who(x)))) : null,
        !v.rows.length && v.people.length > 40 ? d('p', 'rs-more', t('res.more', { n: v.people.length - 40 })) : null));
    }
    if (v.lanes.length || v.next.length) {
      const lanes = v.lanes.map((l) => d('div', `rs-lane ${l.free ? 'free' : ''}`, d('div', 'rs-pos', d('small', '', t('res.position')), d('b', '', String(l.position))),
        d('div', 'rs-state', l.free ? null : who(l), d('span', `rs-st ${l.tone}`, l.text))));
      const next = v.next.slice(0, NEXT).map((n, i) => d('li', i ? '' : 'one', who(n), d('em', '', i ? t('res.inLine', { n: i + 1 }) : t('res.ready'))));
      panels.push(d('section', 'rs-places', v.lanes.length ? d('h2', '', t('res.now')) : null, ...lanes,
        next.length ? d('h2', '', t('res.next')) : null, next.length ? d('ol', 'rs-next', ...next) : null,
        v.next.length > NEXT ? d('p', 'rs-more', t('res.more', { n: v.next.length - NEXT })) : null));
    }
    if (!panels.length) panels.push(d('p', 'rs-empty', t('res.empty')));
    main = d('main', panels.length > 1 ? 'rs-two' : '', ...panels);
  }
  doc.documentElement.lang = v.lang;
  doc.title = `DRYRAY · ${t('res.title')}`;
  doc.body.replaceChildren(head, main, foot);
}

// null, kamēr logs ielādējas. Ja lapa neatveras, logu aizver un to pasaka vienu reizi.
function screenBody() {
  try {
    const doc = win.document;
    if (doc.readyState !== 'complete' || win.location.href === 'about:blank') return null;
    if (doc.body && 'screen' in doc.body.dataset) return doc.body;
  } catch (_) { /* pārlūka kļūdas lapa ir „cita vietne” */ }
  clearInterval(timer);
  win.close();
  win = null;
  toast('res.failed', 'bad');
  return null;
}

function tick() {
  if (!win || win.closed) { clearInterval(timer); win = null; return; }
  watchCalls(false);
  const body = screenBody();
  if (!body) return;
  if (!body.onclick) {
    drawn = '';
    body.onclick = () => { win.document.documentElement.requestFullscreen?.().catch(() => {}); };
  }
  draw();
}

export function openScreen() {
  if (win && !win.closed) { win.focus(); return true; }
  // Sava tukša lapa ar stiliem: programmu tajā otrreiz neielādē, saturu zīmē šis logs.
  win = window.open('results.html', 'dryray-results', 'popup,width=1280,height=720');
  if (!win) return false;
  drawn = ''; calls = []; callUntil = 0; seen.length = 0;
  watchCalls(true);
  clearInterval(timer);
  timer = setInterval(tick, 500);
  return true;
}

// Vadītāja logs: atvēršana un tas, ko rāda publiski.
export function initScoreboard(getSource, getLessonKey) {
  source = getSource;
  lessonKey = getLessonKey;
  const dlg = el('resDlg');
  const boxes = [...dlg.querySelectorAll('input[data-opt]')];
  const show = () => {
    boxes.forEach((b) => { b.checked = options()[b.dataset.opt]; });
    el('resUndo').disabled = el('resClear').disabled = !seriesList().length;
    delete el('resClear').dataset.sure;
    put(el('resClear'), 'res.clear');
  };
  for (const id of ['resBtnSetup', 'resBtn']) el(id).addEventListener('click', () => { el('resBlocked').classList.add('hidden'); show(); dlg.showModal(); });
  el('resOpen').addEventListener('click', () => { if (openScreen()) dlg.close(); else el('resBlocked').classList.remove('hidden'); });
  boxes.forEach((b) => b.addEventListener('change', () => write(OPTIONS_KEY, { ...options(), [b.dataset.opt]: b.checked })));
  el('resUndo').addEventListener('click', () => { undoSeries(); show(); });
  el('resClear').addEventListener('click', () => {
    const b = el('resClear');
    if (!b.dataset.sure) { b.dataset.sure = '1'; put(b, 'grp.deleteSure'); return; }
    clearSeries(); show();
  });
  el('resClose').addEventListener('click', () => dlg.close());
  window.addEventListener('pagehide', () => win?.close());
}
