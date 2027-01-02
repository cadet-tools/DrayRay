// Vingrinājuma ekrāns: izvēles dialogs, norises josla virs dalībnieku logiem un rezultāts.
import { el, markChoice } from '../dom.js';
import { num, put, putRaw, t } from '../i18n.js';
import { h } from '../shell/dom.js';
import { audio } from '../audio.js';
import { toast } from '../ui.js';
import { addResult } from '../results.js';
import { DrillRun } from './run.js';
import { marksFor } from './marks.js';
import { reviewView } from './review.js';
import { sheetById } from '../targets/catalog.js';
import { sheetNeed, sheetsFor } from '../targets/fits.js';
import { sheetNames } from '../targets/sheetWatch.js';
import { zoneMax } from '../targets/zoneHit.js';
import { MIXED_SHEET, MIX_ID, isCourse, sheetIdOf } from './mix.js';
import { mixBoard, mixMarks, mixMessage, mixRecord, mixResult, mixSheets } from './mixView.js';
import { ruleOf } from './rules.js';
import { stamp } from '../scenarios/link.js';
import { stationPicks } from './stationPicks.js';

export const PASS_MARKS = [50, 60, 70, 80, 90];
const needsOptions = (d) => d.duel || d.pass || d.targets.count > 1 || d.sheet;
// Saglabātais ieskaites slieksnis, ja tas der šim vingrinājumam.
export const passMarkFor = (d, saved) => (d.pass ? (passMarks(d).includes(saved) ? saved : d.pass.minScore) : null);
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
// lesson: { positions } — nodarbībā dalībnieki un vārdi nāk no rindas, tāpēc tos nejautā.
export function drillOptions(drill, saved = {}, lesson = null) {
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
  if (lesson) {
    if (drill.duel) body.push(tx('p', 'drill.lessonDuel', null, { class: 'hint' }));
    if (drill.targets.count > 1) body.push(tx('p', 'drill.lessonTargets', { n: drill.targets.count }, { class: 'hint' }));
    state.players = lesson.positions;
  }
  if (drill.duel && !lesson) { drawNames(); body.push(tx('h3', 'drill.players'), pick([2, 3, 4], 'players', () => { drawNames(); drawSheet(); }), names);
    if (!drill.sheet) body.push(tx('p', 'drill.sheets', null, { class: 'hint' })); }
  if (drill.targets.count > 1 && !lesson) body.push(tx('h3', 'drill.targets'), pick([2, 3, 4], 'targets'), tx('p', 'drill.sheets', null, { class: 'hint' }));
  if (drill.pass) body.push(tx('h3', 'drill.passMark'), pick(passMarks(drill), 'minScore'));
  if (drill.sheet) { drawSheet(); body.push(sheetBox); }
  const dlg = h('dialog', { class: 'dialog drill-dialog', 'aria-labelledby': 'drillDlgTitle' }, h('form', { method: 'dialog' }, ...body,
    h('div', { class: 'dialog-actions' }, tx('button', 'common.cancel', null, { value: '' }), tx('button', lesson ? 'ex.choose' : 'drill.go', null, { value: 'ok', class: 'go' }))));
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

// Vienas jauktā vingrinājuma daļas uzdevums vārdos.
const taskText = (plan) => (plan.zones ? t('drill.recall') : plan.find ? t('drill.call', { list: findText(plan.find) }) : plan.order ? t('drill.order', { list: targetList(plan.order, ' → ') }) : '');

// Uzdevuma vietas uz mērķa katrā dalībnieka logā: kameras attēlā un grafiskajā mērķī.
export function drawMarks(run) {
  const { drill } = run;
  if (drill.parts) { mixMarks(run); return; }
  for (const p of run.players) for (const s of p.shooters) {
    // Nodarbībā dalībnieka mērķus numurē pēc kārtas (run.js); bez tās katrs mērķis ir savā logā.
    const own = run.lesson && run.targets > 1 ? [s.targetIndex, ...s.extras.map((e) => e.index)].sort((a, b) => a - b) : null;
    s.marks = marksFor(run, p, (n) => (own ? own[n - 1] + 1 : n)).filter((m) => own || !m.target || m.target === s.targetIndex + 1);
    s.tintSheet = drill.rule === 'atmina';
    s.waitSignal = run.phase === 'wait';
  }
}

// Ko pēc signāla darīt, vārdos; bez īpaša uzdevuma ''.
export function taskMessage(run) {
  const { drill, plan } = run;
  if (drill.parts) return mixMessage(run, (pl) => taskText(pl));
  if (plan.zones) return t('drill.recall');
  if (plan.find) return t('drill.call', { list: findText(plan.find) });
  if (drill.rule === 'vieta') return t('drill.call', { list: targetList(plan.order, ' → ') });
  if (plan.order) return t('drill.order', { list: targetList(plan.order, ' → ') });
  if (plan.shoot) return t('drill.shoot', { list: targetList(plan.shoot, ', ') });
  return '';
}

// Šāvieni ar starplaikiem, kā pārējās sērijās.
export function splitShots(drill, list) {
  let last = 0;
  return list.map((s) => { const time = Math.max(0, s.t - last); last = drill.rounds || drill.knockout ? 0 : s.t; return { u: s.u, v: s.v, score: s.score, time, target: s.mark || s.target, trace: s.trace, ...(s.part ? { part: s.part } : {}) }; });
}

// Ko redz dalībnieka telefons: visu kārtu šāvieni kopā; sēriju „beigtu” rāda tikai, kad beidzies viss vingrinājums.
export function phoneShots(run, p) {
  if (!run || run.phase === 'ready') return null;
  const current = run.phase === 'done' || run.phase === 'between' ? [] : p.shooters[0].shots;
  return { running: run.running, shots: [...splitShots(run.drill, p.all), ...current] };
}

// Kāda lapa logam jāuzskata par savu: zonu lapas vingrinājumā punktus skaita un mērķi zīmē pēc lapas.
export const sheetOfWindow = (d, w, lesson) => { const id = d.parts ? sheetIdOf(d, w) : d.sheet; return d.parts && lesson ? MIXED_SHEET : id ? sheetById(id) : null; };

export class DrillView {
  constructor() {
    this.bar = h('section', { class: 'drill-bar', 'aria-labelledby': 'appTitle' },
      this.about = h('p', { class: 'drill-about' }),
      this.message = h('p', { class: 'drill-message', role: 'status' }),
      this.board = h('ul', { class: 'drill-board' }),
      h('div', { class: 'drill-actions' },
        this.startBtn = h('button', { type: 'button', class: 'go', id: 'drillStart' }),
        this.nextBtn = h('button', { type: 'button', class: 'go hidden', id: 'drillNext' }),
        this.stopBtn = tx('button', 'drill.stop', null, { type: 'button', class: 'danger', id: 'drillStop' })));
    this.stripBox = h('div', { class: 'drill-strip' });
    this.bar.append(this.stripBox);
    this.nextBtn.addEventListener('click', () => { audio.click(); this.step?.go(); });
    this.sheet = h('section', { class: 'drill-result', id: 'drillResult', 'aria-live': 'polite' });
    this.startBtn.addEventListener('click', () => { audio.click(); this.start(); });
    this.stopBtn.addEventListener('click', () => { audio.click(); this.run?.stop(); });
  }

  // session jau palaista; options no drillOptions.
  // task: dienas izaicinājums vai kursa nodarbība (app.js launch): { tag(), done(record), route, back }.
  // lesson: { groupName(), onResult(shooter, shots) } — vadītāja nodarbība: dalībnieki ir tie, kas ir pozīcijās.
  // scenario: saite uz Studio scenāriju (scenarios/link.js), kuram pieder rezultāts. trial(): vai tagad ir izmēģinājums, kura rezultātu nesaglabā.
  open({ drill, session, options, history, lesson = null, task = null, scenario = null, trial = () => false, step = null }) {
    this.close();
    const d = options.minScore && drill.pass ? { ...drill, pass: { minScore: options.minScore } } : drill;
    Object.assign(this, { drill: d, session, options, history, lesson, task, scenario, trial, step });
    this.bar.classList.toggle('cp', !!step);
    el('shooterGrid').before(this.bar, this.sheet);
    el('app').dataset.drill = d.id;
    // Zonu lapas vingrinājumā logi punktus skaita un mērķi zīmē pēc lapas.
    if (step) step.lanes.forEach((s) => s.root.classList.add('in-duel'));
    this._windows().forEach((s, w) => { s.sheet = sheetOfWindow(d, w, !!lesson); });
    // Trase: katrai stacijai savu kameru vai telefonu izvēlas tepat, pirms sākuma.
    if (isCourse(d) && !lesson) session.shooters.forEach((s) => s.setTitleKey('trase.station'));
    this.picks = isCourse(d) ? stationPicks({ session, drill: d, lesson: !!lesson }) : null;
    if (this.picks) this.bar.append(this.picks.node);
    this._build();
    const watch = () => {
      if (!this.run) return;
      this._watch = requestAnimationFrame(watch);
      if (this.lesson) {
        if (this.run.running && this.run.players.some((p) => p.shooters.some((s) => s.blockedBy()))) this.run.abort('drill.gone');
        // Pozīcijās cits sastāvs: jauna norise ar tiem, kas tagad ir pozīcijās.
        else if (this.run.phase === 'ready' && this._roster() !== this.roster) this._build();
      }
      const ready = String(this._ready());
      this.picks?.update(!this.run.running);
      const wrong = this.session.shooters.map((s) => s.wrongSheet).join();
      if (ready !== this.bar.dataset.ready || wrong !== this.wrong) { this.wrong = wrong; this.render(); }
    };
    this._watch = requestAnimationFrame(watch);
  }

  _ready() { return isCourse(this.drill) ? this.run.canGo : this.run.isReady; }
  _windows() { return this.step ? this.step.lanes : this.session?.shooters || []; }
  _present() { return this._windows().filter((s) => !s.blockedBy()); }
  _roster() { return this._present().map((s) => `${s.index}:${s.name}`).join('|'); }

  _build() {
    const { drill, session, options, lesson } = this;
    this.run?.dispose();
    const windows = this._windows();
    let players;
    if (lesson) {
      this.roster = this._roster();
      players = this._present().map((s) => ({ name: s.name || '', n: s.index, shooters: [s] }));
      windows.forEach((s) => { s.drillBoard = null; });
    } else {
      players = drill.duel
        ? windows.map((s, i) => ({ name: options.names[i] || '', n: i + 1, shooters: [s] }))
        : [{ name: '', n: 1, shooters: windows }];
    }
    const named = !!(drill.duel || lesson);
    this.run = new DrillRun({ drill, session, players, audio, lesson: !!lesson, onChange: () => this.render(), onDone: (s) => this._done(s) });
    this.unnamed = players.map((p) => !p.name);
    this.run.players.forEach((p) => { if (!p.name) p.name = named ? t('person.n', { n: p.n }) : ''; });
    if (lesson) this.run.players.forEach((p) => { p.shooters[0].drillBoard = () => phoneShots(this.run, p); });
    this.render();
  }


  // Sākt: nodarbībā dalībniekus nosaka brīdī, kad sāk.
  start() {
    if (this.held) return this.run.start();
    if (!this.run || this.run.running) return false;
    if (this.lesson && (this.run.phase === 'done' || this._roster() !== this.roster)) this._build();
    return this.run.start();
  }

  _split(list) { return splitShots(this.drill, list); }

  close() {
    cancelAnimationFrame(this._watch);
    this._windows().forEach((s) => { s.drillBoard = null; s.root.classList.remove('mix-now', 'in-duel'); s.marks = []; s.tintSheet = false; s.waitSignal = false; s.setTitleKey('person.n'); });
    this.session = null;
    this.step = null;
    this.lesson = null;
    this.task = null;
    this.stripBox.replaceChildren();
    this.picks?.node.remove();
    this.picks = null;
    this.run?.dispose();
    this.run = null;
    this.bar.remove();
    this.sheet.remove();
    delete el('app').dataset.drill;
    delete el('app').dataset.aside;
    delete el('app').dataset.drillDone;
  }

  get busy() { return !!this.run?.running; }
  // Trase apturēta pārrāvuma dēļ: „Sākt” to turpina.
  get held() { return this.run?.phase === 'hold'; }
  get canStart() { return !!this.run && !this.startBtn.disabled; }

  // Pēc valodas maiņas.
  refresh() {
    if (!this.run) return;
    const { drill } = this.run;
    this.run.players.forEach((p, i) => { if ((drill.duel || this.lesson) && this.unnamed[i]) p.name = t('person.n', { n: p.n }); });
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
    // Ja pārējās pozīcijās turpina šaut (uzdevumā katrs savā tempā), iznākums ir joslā un logi paliek redzami.
    const aside = phase === 'done' && !!this.step?.aside();
    if (phase === 'done' && !aside) app.dataset.drillDone = '1'; else delete app.dataset.drillDone;
    this.about.textContent = drill.parts ? mixSheets(run) : `${drill.description[lang()]} · ${t('drill.sheetName', { name: sheetNames(sheetsFor(drill.id)) })}`;
    drawMarks(run);
    if (this.step?.aside()) app.dataset.aside = '1'; else delete app.dataset.aside;
    this.stripBox.replaceChildren(...(this.step ? [this.step.strip()] : []));
    const parts = [];
    if (aside) parts.push(this._outcome());
    if (drill.rounds) parts.push(t('drill.roundOf', { n: Math.min(run.round, drill.rounds), of: drill.rounds }));
    if (drill.knockout) parts.push(t('drill.round', { n: run.round }));
    if (run.note) parts.push(t(run.note.key, run.note.params));
    else if (phase === 'count') parts.push(t('drill.count'));
    if (!run.note && phase === 'go') {
      parts.push(taskMessage(run) || t('phase.fire'));
    } else if (phase === 'ready' && !run.note) parts.push(this._readyText());
    this.message.textContent = parts.join(' · ');
    this.message.dataset.phase = phase;
    if (drill.parts) this.board.replaceChildren(...mixBoard(run));
    else this.board.replaceChildren(...run.players.map((p, i) => h('li', { class: p.out ? 'out' : null, style: `--sh:${p.shooters[0].color}` },
      h('b', {}, p.name || t('drill.you')), h('span', {}, this._status(p, i)))));
    this.bar.dataset.ready = String(this._ready());
    put(this.startBtn, this.held ? 'one.resume' : phase === 'done' ? 'drill.again' : 'drill.start');
    // Pēc nodarbības vingrinājuma sastāvs var būt mainījies: gatavību pārbauda jau jaunajam.
    this.startBtn.disabled = this.held ? !run.canGo : run.running || (!(this.lesson && phase === 'done') && !run.isReady);
    const next = phase === 'done' ? this.step?.next() : null;
    this.nextBtn.classList.toggle('hidden', !next || !aside);
    if (next) putRaw(this.nextBtn, next);
    this.startBtn.classList.toggle('go', !(next && aside));
    this.stopBtn.classList.toggle('hidden', !!aside);
    put(this.stopBtn, 'drill.stop'); // valodu varēja nomainīt, kamēr josla nebija lapā
    this.stopBtn.disabled = !run.running;
    if (phase !== 'done') this.sheet.replaceChildren();
  }

  _readyText() {
    const run = this.run;
    if (run.isReady) return t('drill.ready');
    const wrong = run.players.flatMap((p) => p.shooters).find((s) => s.wrongSheet);
    if (wrong) return isCourse(run.drill) ? t('trase.need') : run.drill.parts && !this.lesson ? t('mix.needSheets') : t(sheetNeed(wrong.wrongSheet));
    if (this.lesson && run.players.length < run.minPlayers) return t('drill.needPlayers', { n: run.minPlayers });
    if (run.players.some((p) => p.shooters.some((s) => run.missingTargets(s)))) return t('drill.lessonTargets', { n: run.targets });
    return t(isCourse(run.drill) ? 'trase.need' : run.drill.parts ? (this.lesson ? 'mix.needLane' : 'mix.needSheets') : 'drill.needTarget');
  }

  _done(summary) {
    const { drill, players } = summary;
    for (const p of players) {
      const shooter = p.shooters[0];
      const shots = this._split(p.all);
      if (shots.length && !this.trial()) {
        const kept = addResult({ exercise: drill.id, participant: this.lesson ? shooter.index : drill.duel ? p.n : 0, group: !!(drill.duel || this.lesson), distance: this.history.distance(), shots, task: this.task?.tag() || '',
          ...(drill.id === MIX_ID ? { mix: mixRecord(this.run, p) } : {}), ...stamp(this.scenario),
          set: drill.duel || this.lesson ? this.run.session.setId : '',
          ...(this.lesson ? { name: shooter.name || '', groupName: this.lesson.groupName() } : {}) });
        if (kept?.unsaved) toast('toast.historyFull', 'warn');
        this.task?.done(kept);
      }
      this.lesson?.onResult(shooter, shots, summary, p);
    }
    if (this.step) this.render(); // nākamais vingrinājums zināms tikai tagad
    this._result(summary);
    this.sheet.querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // Kas uzvarējis vai pabeidzis: viena rinda joslā.
  _outcome() {
    const { drill, players, winner } = this.run.summary;
    return drill.duel ? (winner === null ? t('drill.draw') : t('drill.winner', { name: players[winner].name })) : t('phase.done');
  }

  // Uzdevumā: uz nākamo vingrinājumu, lapu maiņa un josliņa. Esošās pogas paliek.
  _stepParts(actions, title) {
    if (!this.step) return [title, actions];
    const next = this.step.next(), note = this.step.note();
    if (next) {
      const go = h('button', { type: 'button', class: 'go', id: 'stepNext' }, next);
      go.addEventListener('click', () => { audio.click(); this.step?.go(); });
      actions.querySelector('button.go').classList.replace('go', 'again');
      actions.prepend(go);
    }
    const box = h('div', { class: 'stage-box' }, note ? h('p', { class: 'step-note' }, note) : null, actions);
    return [h('div', { class: 'step-head' }, title, this.step.strip()), box];
  }
  _bindResult() {
    this.sheet.querySelector('.stage-actions :is(button.again,button.go:not(#stepNext))').addEventListener('click', () => { audio.click(); this.start(); });
    // Atpakaļ pie pozīcijām: atbrīvot vietas un aicināt nākamos.
    this.sheet.querySelector('.drill-lanes')?.addEventListener('click', () => { audio.click(); if (this.step) this.step.back(); else this._build(); });
  }

  _result({ drill, plan, players, winner, standings, rounds }) {
    if (drill.parts) { this._mixResult(); return; }
    const duel = !!drill.duel;
    const one = players[0].result;
    // Nodarbībā vairāki dalībnieki vienā vingrinājumā, kas nav duelis: tabula bez uzvarētāja.
    const group = !duel && !!this.lesson && players.length > 1;
    if (group) winner = null;
    let caption, big = null;
    if (group) caption = drill.name[lang()];
    else if (duel) caption = winner === null ? t('drill.draw') : t('drill.winner', { name: players[winner].name });
    else if (drill.rounds) { caption = t('drill.meanTime'); big = seconds(standings[0].mean); }
    else {
      const line = ruleOf(drill).headline(one, drill);
      caption = t(line.head, line.params);
      if ('seconds' in line) big = seconds(line.seconds);
      else if (line.big !== undefined) big = shown(line.big);
    }

    // Kolonnas pēc noteikuma: [virsraksts, vērtība].
    let cols;
    if (drill.rounds) cols = [...(duel ? [['drill.colWon', (p, i) => standings[i].won]] : []), ['drill.colMean', (p, i) => seconds(standings[i].mean)], ['drill.colHits', (p, i) => `${standings[i].hits}/${rounds.length}`]];
    else if (drill.knockout) cols = [['drill.colPlace', (p, i) => { const at = rounds.findIndex((r) => r.loser === i); return at < 0 ? (winner === i ? 1 : '—') : players.length - rounds.slice(0, at).filter((r) => r.loser !== null).length; }]];
    else cols = ruleOf(drill).columns.map(([k, get, as]) => [k, (p) => shown(get(p.result), as)]);
    const table = h('table', { class: 'result-table drill-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t(duel || this.lesson ? 'drill.colName' : 'drill.colWho')), ...cols.map(([k]) => h('th', { scope: 'col' }, t(k))))),
      h('tbody', {}, ...players.map((p, i) => h('tr', { class: winner === i ? 'hi' : null }, h('th', { scope: 'row' }, p.name || t('drill.you')), ...cols.map(([, get]) => h('td', {}, String(get(p, i))))))));
    const title = h('h2', { tabindex: -1 }, caption);
    const single = players.length === 1;
    this.sheet.classList.toggle('single', single);
    // Katram dalībniekam mērķis ar trāpījumiem, atskaņošana, analīze un šāvieni.
    const reviews = players.map((p) => reviewView({ drill, plan, shots: this._split(p.all), name: single ? '' : p.name, remember: single && !this.lesson }));
    const [top, actions] = this._stepParts(h('div', { class: 'stage-actions' },
        h('button', { type: 'button', class: 'go' }, t('drill.again')),
        ...(this.lesson ? [h('button', { type: 'button', class: 'drill-lanes' }, t('drill.toLanes'))] : [this.task ? h('a', { class: 'btn-link', href: `#/${this.task.route}`, 'data-route': this.task.route }, t(this.task.back)) : h('a', { class: 'btn-link', href: '#/vingrinajumi', 'data-route': 'vingrinajumi' }, t('solo.another'))]),
        h('a', { class: 'btn-link', href: '#/', 'data-route': '' }, t('common.toStart'))), title);
    const head = h('div', { class: 'drill-head' }, top, ...(big ? [h('p', { class: 'drill-big' }, big)] : []), h('div', { class: 'hist-scroll' }, table), actions);
    this.sheet.replaceChildren(head, ...(single ? reviews[0] : [h('div', { class: 'drill-reviews' }, ...reviews.map((nodes) => h('section', { class: 'drill-review' }, ...nodes)))]));
    this._bindResult();
  }

  // Jauktais: punkti katrai daļai un kopā, un katrai daļai savs mērķis ar trāpījumiem.
  _mixResult() {
    const actions = h('div', { class: 'stage-actions' },
      h('button', { type: 'button', class: 'go' }, t('drill.again')),
      this.lesson ? h('button', { type: 'button', class: 'drill-lanes' }, t('drill.toLanes')) : h('a', { class: 'btn-link', href: '#/studio', 'data-route': 'studio' }, t('mix.back')),
      h('a', { class: 'btn-link', href: '#/', 'data-route': '' }, t('common.toStart')));
    this.sheet.classList.remove('single');
    const [strip, box] = this._stepParts(actions, null);
    this.sheet.replaceChildren(...mixResult(this.run, box));
    if (strip) this.sheet.querySelector('.drill-head').prepend(strip);
    this._bindResult();
  }
}
