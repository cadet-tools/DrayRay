// Vingrinājuma ekrāns: izvēles dialogs, norises josla virs dalībnieku logiem un rezultāts.
import { el, markChoice } from '../dom.js';
import { num, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { audio } from '../audio.js';
import { toast } from '../ui.js';
import { addResult } from '../results.js';
import { DrillRun } from './run.js';

export const PASS_MARKS = [50, 60, 70, 80, 90];
const needsOptions = (d) => d.duel || d.pass || d.targets.count > 1;
const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'lv');
const label = (node, key, params) => { put(node, key, params); return node; };
const tx = (tag, key, params, attrs = {}) => label(h(tag, attrs), key, params);

// Izvēles pirms sākuma: { players, names, targets, minScore } vai null, ja atcelts.
export function drillOptions(drill, saved = {}) {
  if (!needsOptions(drill)) return Promise.resolve({ players: 1, names: [], targets: drill.targets.count, minScore: null });
  const state = { players: drill.duel ? saved.players || 2 : 1, targets: drill.targets.count > 1 ? saved.targets || drill.targets.count : 1, minScore: saved.minScore || drill.pass?.minScore || null, names: saved.names || [] };
  const names = h('div', { class: 'drill-names' });
  const pick = (values, key, after) => {
    const box = h('div', { class: 'choices' }, ...values.map((v) => h('button', { type: 'button', 'data-v': v }, String(v))));
    const mark = () => markChoice(box, 'v', state[key]);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      audio.click();
      state[key] = Number(b.dataset.v);
      mark();
      after?.();
    });
    mark();
    return box;
  };
  const drawNames = () => names.replaceChildren(...Array.from({ length: state.players }, (_, i) => {
    const input = h('input', { type: 'text', maxlength: 24, value: state.names[i] || '', placeholder: t('person.n', { n: i + 1 }), 'aria-label': t('person.n', { n: i + 1 }) });
    input.addEventListener('input', () => { state.names[i] = input.value; });
    return input;
  }));
  const body = [h('h2', { id: 'drillDlgTitle' }, drill.name[lang()]), h('p', {}, drill.description[lang()])];
  if (drill.duel) { drawNames(); body.push(tx('h3', 'drill.players'), pick([2, 3, 4], 'players', drawNames), names, tx('p', 'drill.sheets', null, { class: 'hint' })); }
  if (drill.targets.count > 1) body.push(tx('h3', 'drill.targets'), pick([2, 3, 4], 'targets'), tx('p', 'drill.sheets', null, { class: 'hint' }));
  if (drill.pass) body.push(tx('h3', 'drill.passMark'), pick(PASS_MARKS, 'minScore'));
  const dlg = h('dialog', { class: 'dialog drill-dialog', 'aria-labelledby': 'drillDlgTitle' }, h('form', { method: 'dialog' }, ...body,
    h('div', { class: 'dialog-actions' }, tx('button', 'common.cancel', null, { value: '' }), tx('button', 'drill.go', null, { value: 'ok', class: 'go' }))));
  document.body.append(dlg);
  dlg.showModal();
  return new Promise((resolve) => dlg.addEventListener('close', () => {
    const ok = dlg.returnValue === 'ok';
    dlg.remove();
    audio.click();
    resolve(ok ? { ...state, names: state.names.slice(0, state.players).map((n) => (n || '').trim()) } : null);
  }, { once: true }));
}

const seconds = (s) => (s === null || s === undefined ? '—' : `${num(s, 2)} s`);
const targetList = (list, sep) => list.map((x) => (typeof x === 'string' ? t(`drill.zone.${x}`) : t('target.n', { n: x }))).join(sep);

export class DrillView {
  constructor() {
    this.bar = h('section', { class: 'drill-bar', 'aria-labelledby': 'appTitle' },
      this.about = h('p', { class: 'drill-about' }),
      this.message = h('p', { class: 'drill-message', role: 'status' }),
      this.board = h('ul', { class: 'drill-board' }),
      h('div', { class: 'drill-actions' },
        this.startBtn = h('button', { type: 'button', class: 'go', id: 'drillStart' }),
        this.stopBtn = tx('button', 'drill.stop', null, { type: 'button', class: 'danger', id: 'drillStop' })));
    this.sheet = h('section', { class: 'drill-result', id: 'drillResult', 'aria-live': 'polite' });
    this.startBtn.addEventListener('click', () => { audio.click(); this.run?.start(); });
    this.stopBtn.addEventListener('click', () => { audio.click(); this.run?.stop(); });
  }

  // session jau palaista; options no drillOptions.
  open({ drill, session, options, history }) {
    this.close();
    const d = options.minScore && drill.pass ? { ...drill, pass: { minScore: options.minScore } } : drill;
    const windows = session.shooters;
    const players = drill.duel
      ? windows.map((s, i) => ({ name: options.names[i] || '', n: i + 1, shooters: [s] }))
      : [{ name: '', n: 1, shooters: windows }];
    this.history = history;
    el('shooterGrid').before(this.bar, this.sheet);
    el('app').dataset.drill = d.id;
    this.run = new DrillRun({ drill: d, session, players, audio, onChange: () => this.render(), onDone: (s) => this._done(s) });
    this.run.players.forEach((p) => { if (!p.name) p.name = drill.duel ? t('person.n', { n: p.n }) : ''; });
    this.unnamed = players.map((p) => !p.name);
    this.render();
    const watch = () => {
      if (!this.run) return;
      this._watch = requestAnimationFrame(watch);
      const ready = String(this.run.isReady);
      if (ready !== this.bar.dataset.ready) this.render();
    };
    this._watch = requestAnimationFrame(watch);
  }

  close() {
    cancelAnimationFrame(this._watch);
    this.run?.dispose();
    this.run = null;
    this.bar.remove();
    this.sheet.remove();
    delete el('app').dataset.drill;
    delete el('app').dataset.drillDone;
  }

  get busy() { return !!this.run?.running; }

  // Pēc valodas maiņas.
  refresh() {
    if (!this.run) return;
    const { drill } = this.run;
    this.run.players.forEach((p, i) => { if (drill.duel && this.unnamed[i]) p.name = t('person.n', { n: p.n }); });
    this.render();
    if (this.run.phase === 'done') this._result(this.run.summary);
  }

  _status(p, i) {
    const { drill } = this.run;
    const r = p.result;
    if (p.out) return t('drill.out');
    if (this.run.forfeit?.has(i)) return t('drill.forfeit');
    if (drill.rounds) {
      const won = this.run.rounds.filter((round) => { const best = Math.min(...round.map((x) => x ?? Infinity)); return round[i] === best && best !== Infinity && round.filter((x) => x === best).length === 1; }).length;
      const last = r?.shots.find((s) => s.score > 0);
      return `${drill.duel ? `${t('drill.won', { n: won })} · ` : ''}${seconds(last?.t)}`;
    }
    if (!r) return '—';
    if (drill.rule === 'seciba' || drill.rule === 'izvele') return t('drill.progress', { n: r.progress, of: (this.run.plan.order || this.run.plan.shoot).length, e: r.errors });
    if (drill.rule === 'atrums') return t('drill.hits', { n: r.hits, of: drill.shots });
    return t('drill.points', { n: r.score, of: r.shots.length });
  }

  render() {
    const run = this.run;
    if (!run) return;
    const { drill, phase } = run;
    const app = el('app');
    if (phase === 'done') app.dataset.drillDone = '1'; else delete app.dataset.drillDone;
    this.about.textContent = drill.description[lang()];
    const parts = [];
    if (drill.rounds) parts.push(t('drill.roundOf', { n: Math.min(run.round, drill.rounds), of: drill.rounds }));
    if (drill.knockout) parts.push(t('drill.round', { n: run.round }));
    if (run.note) parts.push(t(run.note.key, run.note.params));
    else if (phase === 'count') parts.push(t('drill.count'));
    else if (phase === 'go') {
      if (run.plan.order) parts.push(t('drill.order', { list: targetList(run.plan.order, ' → ') }));
      else if (run.plan.shoot) parts.push(t('drill.shoot', { list: targetList(run.plan.shoot, ', ') }));
      else parts.push(t('phase.fire'));
    } else if (phase === 'ready') parts.push(t(run.isReady ? 'drill.ready' : 'drill.needTarget'));
    this.message.textContent = parts.join(' · ');
    this.message.dataset.phase = phase;
    this.board.replaceChildren(...run.players.map((p, i) => h('li', { class: p.out ? 'out' : null, style: `--sh:${p.shooters[0].color}` },
      h('b', {}, p.name || t('drill.you')), h('span', {}, this._status(p, i)))));
    this.bar.dataset.ready = String(run.isReady);
    put(this.startBtn, phase === 'done' ? 'drill.again' : 'drill.start');
    this.startBtn.disabled = run.running || !run.isReady;
    this.stopBtn.disabled = !run.running;
    if (phase !== 'done') this.sheet.replaceChildren();
  }

  _done(summary) {
    const { drill, players } = summary;
    for (const p of players) {
      if (!p.all.length) continue;
      // Vēsturē glabā šāvienus ar starplaikiem, kā pārējās sērijās.
      let last = 0;
      const shots = p.all.map((s) => { const time = Math.max(0, s.t - last); last = drill.rounds || drill.knockout ? 0 : s.t; return { u: s.u, v: s.v, score: s.score, time }; });
      const kept = addResult({ exercise: drill.id, participant: drill.duel ? p.n : 0, group: !!drill.duel, distance: this.history.distance(), shots, set: drill.duel ? this.run.session.setId : '' });
      if (kept?.unsaved) toast('toast.historyFull', 'warn');
    }
    this._result(summary);
    this.sheet.querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  _result({ drill, players, winner, standings, rounds }) {
    const duel = !!drill.duel;
    const one = players[0].result;
    let head, big = null;
    if (duel) head = winner === null ? t('drill.draw') : t('drill.winner', { name: players[winner].name });
    else if (drill.rounds) { head = t('drill.meanTime'); big = seconds(standings[0].mean); }
    else if (drill.rule === 'grupesana') { head = t('drill.groupSize'); big = one.mm === null ? '—' : `${num(one.mm, 0)} mm`; }
    else if (drill.pass) { head = t(one.passed ? 'drill.passed' : 'drill.failed', { n: drill.pass.minScore }); big = String(one.score); }
    else if (drill.rule === 'atrums') { head = t(one.done ? 'drill.time' : 'drill.notDone'); big = one.done ? seconds(one.time) : `${one.hits}/${drill.shots}`; }
    else if (drill.rule === 'jaukts') { head = t('drill.rate'); big = num(one.rate, 2); }
    else if (drill.rule === 'seciba') { head = t(one.done ? 'drill.done' : 'drill.notDone'); big = one.done ? seconds(one.time) : null; }
    else if (drill.rule === 'izvele') { head = t(one.done && !one.errors ? 'drill.done' : one.done ? 'drill.doneErrors' : 'drill.notDone'); big = one.done ? seconds(one.time) : null; }
    else { head = t('drill.points', { n: one.score, of: one.shots.length }); }

    // Kolonnas pēc noteikuma: [virsraksts, vērtība].
    let cols;
    if (drill.rounds) cols = [...(duel ? [['drill.colWon', (p, i) => standings[i].won]] : []), ['drill.colMean', (p, i) => seconds(standings[i].mean)], ['drill.colHits', (p, i) => `${standings[i].hits}/${rounds.length}`]];
    else if (drill.knockout) cols = [['drill.colPlace', (p, i) => { const at = rounds.findIndex((r) => r.loser === i); return at < 0 ? (winner === i ? 1 : '—') : players.length - rounds.slice(0, at).filter((r) => r.loser !== null).length; }]];
    else {
      cols = [['score.points', (p) => p.result.score], ['drill.colHits', (p) => p.result.hits], ['score.time', (p) => seconds(p.result.time)]];
      if (drill.rule === 'jaukts') cols.push(['drill.colRate', (p) => num(p.result.rate, 2)]);
      if (drill.rule === 'seciba' || drill.rule === 'izvele') cols = [['drill.colDone', (p) => `${p.result.progress}`], ['drill.colErrors', (p) => p.result.errors], ['score.time', (p) => seconds(p.result.time)]];
    }
    const table = h('table', { class: 'result-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t(duel ? 'drill.colName' : 'drill.colWho')), ...cols.map(([k]) => h('th', { scope: 'col' }, t(k))))),
      h('tbody', {}, ...players.map((p, i) => h('tr', { class: winner === i ? 'hi' : null }, h('th', { scope: 'row' }, p.name || t('drill.you')), ...cols.map(([, get]) => h('td', {}, String(get(p, i))))))));
    const title = h('h2', { tabindex: -1 }, head);
    this.sheet.replaceChildren(title, ...(big ? [h('p', { class: 'drill-big' }, big)] : []), h('div', { class: 'hist-scroll' }, table),
      h('div', { class: 'stage-actions' },
        h('button', { type: 'button', class: 'go' }, t('drill.again')),
        h('a', { class: 'btn-link', href: '#/vingrinajumi', 'data-route': 'vingrinajumi' }, t('solo.another')),
        h('a', { class: 'btn-link', href: '#/', 'data-route': '' }, t('common.toStart'))));
    this.sheet.querySelector('button.go').addEventListener('click', () => { audio.click(); this.run?.start(); });
  }
}
