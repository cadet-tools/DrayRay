// Vingrinājuma ekrāns: izvēles dialogs, norises josla virs dalībnieku logiem un rezultāts.
import { el, markChoice } from '../dom.js';
import { num, put, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { audio } from '../audio.js';
import { toast } from '../ui.js';
import { addResult } from '../results.js';
import { DrillRun } from './run.js';
import { sheetById } from '../targets/catalog.js';
import { zoneMax } from '../targets/zoneHit.js';
import { ruleOf } from './rules.js';

export const PASS_MARKS = [50, 60, 70, 80, 90];
const needsOptions = (d) => d.duel || d.pass || d.targets.count > 1 || d.sheet;
// Ieskaites sliekšņi: 50–90 % no sērijas augstākā iespējamā rezultāta.
const passMarks = (d) => (d.sheet ? PASS_MARKS.map((x) => Math.round((x / 100) * zoneMax(sheetById(d.sheet)) * d.shots)) : PASS_MARKS);
// Vingrinājumam ar savu lapu: kura jāizdrukā un saite uz drukāšanu.
function sheetNote(id, count) {
  const sheet = sheetById(id);
  const link = tx('a', 'lib.print', { n: count }, { class: 'btn-link', href: `targets/generator.html?t=${id}&n=${count}&print=1`, target: '_blank', rel: 'noopener' });
  return h('div', { class: 'drill-sheet' }, tx('p', 'drill.sheetNeeded', { name: sheet.name[lang()] }), link);
}
const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'lv');
const label = (node, key, params) => { put(node, key, params); return node; };
const tx = (tag, key, params, attrs = {}) => label(h(tag, attrs), key, params);

// Izvēles pirms sākuma: { players, names, targets, minScore } vai null, ja atcelts.
export function drillOptions(drill, saved = {}) {
  if (!needsOptions(drill)) return Promise.resolve({ players: 1, names: [], targets: drill.targets.count, minScore: null });
  const state = { players: drill.duel ? saved.players || 2 : 1, targets: drill.targets.count > 1 ? saved.targets || drill.targets.count : 1, minScore: passMarks(drill).includes(saved.minScore) && drill.pass ? saved.minScore : drill.pass?.minScore || null, names: saved.names || [] };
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
  const sheetBox = h('div', {});
  const drawSheet = () => { if (drill.sheet) sheetBox.replaceChildren(sheetNote(drill.sheet, state.players)); };
  const body = [h('h2', { id: 'drillDlgTitle' }, drill.name[lang()]), h('p', {}, drill.description[lang()])];
  if (drill.duel) { drawNames(); body.push(tx('h3', 'drill.players'), pick([2, 3, 4], 'players', () => { drawNames(); drawSheet(); }), names);
    if (!drill.sheet) body.push(tx('p', 'drill.sheets', null, { class: 'hint' })); }
  if (drill.targets.count > 1) body.push(tx('h3', 'drill.targets'), pick([2, 3, 4], 'targets'), tx('p', 'drill.sheets', null, { class: 'hint' }));
  if (drill.pass) body.push(tx('h3', 'drill.passMark'), pick(passMarks(drill), 'minScore'));
  if (drill.sheet) { drawSheet(); body.push(sheetBox); }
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
// Noteikuma vērtība ekrānam: sekundes, skaitlis ar valodas decimālzīmi vai teksts.
const shown = (x, as) => (as === 'seconds' ? seconds(x) : x && typeof x === 'object' ? num(x.num, x.digits) : String(x));
const item = (x) => (typeof x !== 'string' ? t('target.n', { n: x }) : /^(dot-)?\d+$/.test(x) ? x.replace('dot-', '') : t(`drill.zone.${x}`));
const targetList = (list, sep) => list.map(item).join(sep);
const findText = (f) => (f.kind ? `${t(`drill.shade.${f.color}`)} ${t(`drill.shape.${f.kind}`)}` : t('drill.findNumber', { shade: t(`drill.shade.${f.color}`), n: f.number }));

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
    // Zonu lapas vingrinājumā logi punktus skaita un mērķi zīmē pēc lapas.
    windows.forEach((s) => { s.sheet = d.sheet ? sheetById(d.sheet) : null; });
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
      return `${drill.duel ? `${t('drill.won', { n: won })} · ` : ''}${seconds(r && ruleOf(drill).roundTime(r))}`;
    }
    if (!r) return '—';
    const [key, params] = ruleOf(drill).status(r, drill, this.run.plan);
    return t(key, params);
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
    // Atmiņas uzdevumā secību rāda tikai līdz signālam.
    if (drill.memory && phase === 'wait') parts.push(t('drill.order', { list: targetList(run.plan.order, ' → ') }));
    if (!run.note && phase === 'go') {
      if (drill.memory) parts.push(t('drill.recall'));
      else if (run.plan.find) parts.push(t('drill.call', { list: findText(run.plan.find) }));
      else if (drill.rule === 'vieta') parts.push(t('drill.call', { list: targetList(run.plan.order, ' → ') }));
      else if (run.plan.order) parts.push(t('drill.order', { list: targetList(run.plan.order, ' → ') }));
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
      const shots = p.all.map((s) => { const time = Math.max(0, s.t - last); last = drill.rounds || drill.knockout ? 0 : s.t; return { u: s.u, v: s.v, score: s.score, time, target: s.target }; });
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
    else {
      const line = ruleOf(drill).headline(one, drill);
      head = t(line.head, line.params);
      if ('seconds' in line) big = seconds(line.seconds);
      else if (line.big !== undefined) big = shown(line.big);
    }

    // Kolonnas pēc noteikuma: [virsraksts, vērtība].
    let cols;
    if (drill.rounds) cols = [...(duel ? [['drill.colWon', (p, i) => standings[i].won]] : []), ['drill.colMean', (p, i) => seconds(standings[i].mean)], ['drill.colHits', (p, i) => `${standings[i].hits}/${rounds.length}`]];
    else if (drill.knockout) cols = [['drill.colPlace', (p, i) => { const at = rounds.findIndex((r) => r.loser === i); return at < 0 ? (winner === i ? 1 : '—') : players.length - rounds.slice(0, at).filter((r) => r.loser !== null).length; }]];
    else cols = ruleOf(drill).columns.map(([k, get, as]) => [k, (p) => shown(get(p.result), as)]);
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
