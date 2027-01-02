// Uzdevuma norise nodarbībā (09-02): katrs dalībnieks iet pa vingrinājumiem savā tempā vai visi kopā.
// Uztveršanu un punktus nemaina: loga sēriju sāk shooter.js, vingrinājumu vada drills/run.js, dueli — drills/view.js josla.
// Katram logam ir Lane (shooter.lead): kurš vingrinājums tajā tagad ir un ko dara loga poga.
import { t, put, putRaw } from '../i18n.js';
import { toast } from '../ui.js';
import { h } from '../shell/dom.js';
import { DrillRun } from '../drills/run.js';
import { drawMarks, phoneShots, sheetOfWindow, splitShots, taskMessage } from '../drills/view.js';
import { LANE_TARGETS, laneTargets } from '../drills/mix.js';
import { mixRecord } from '../drills/mixView.js';
import { stamp } from '../scenarios/link.js';
import { addResult } from '../results.js';
import { outcome } from './points.js';
import { drillOf, isDuel, pickSheets, sameSheets, sheetText, sheetsOf, shotsOf, stepName } from './model.js';

const TICK_MS = 200;
const SHEET_WAIT_MS = 4000; // pēc lapu maiņas tik ilgi gaida, līdz kamera pasaka, kura lapa redzama
const KEY = 'dryray_plan_run_v1';
const OTHERS = 'others', RIVAL = 'rival';

// Kas ko izpildījis, glabājas visu nodarbību, arī pēc lapas pārlādes: { key, done: { dalībnieks: [soļa atslēga] } }.
const load = (key) => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); return d?.key === key && d.done ? d : { key, done: {} }; } catch (_) { return { key, done: {} }; } };
let store = { key: '', done: {} };
addEventListener('dryray:owner', () => { store = { key: '', done: {} }; });

// Uzdevuma rezultāti paliek rezultātu ekrānā arī pēc iziešanas no norises. key: nodarbība; null — bez nodarbības.
export function lastBoard(key) {
  if (key && store.key !== key) store = load(key);
  if (!store.steps || (!key && !store.key.startsWith('f'))) return null;
  const left = (who) => store.steps.findIndex((x) => !(store.done[who] || []).includes(x.k));
  return boardOf(store.key, store.steps, store.pace, (who) => { const i = left(who); return i < 0 ? '' : `${i + 1}/${store.steps.length} ${stepName(store.steps[i])}`; });
}
const boardOf = (run, steps, pace, stepOf) => ({ run, name: store.name || '', steps: steps.map((x) => x.k), names: steps.map(stepName), pace, stepOf });

const silent = (audio) => Object.assign(Object.create(audio), { say() {} });

class Lane {
  constructor(plan, shooter) {
    Object.assign(this, { plan, shooter, who: undefined, at: 0, parked: true, run: null, arming: false, sheetsAt: 0, was: false });
    this.strip = h('div', { class: 'stp' });
    this.label = h('span', { class: 'task-at' });
    this.say = h('p', { class: 'task-say hidden', role: 'status' });
    shooter.root.querySelector('.who').append(this.label, this.strip);
    shooter.root.querySelector('.who').classList.add('tasked');
    shooter.root.querySelector('.view-target').append(this.say);
  }

  get step() { return this.plan.steps[this.at]; }
  get shared() { return !!this.plan.shared?.lanes.includes(this.shooter); }
  // Vingrinājumu šajā logā vada signāls (arī pauzē starp kārtām).
  get running() { return !!this.run?.running || (this.shared && this.plan.view.busy); }
  get active() { return this.shooter.isActive || this.running; }
  get shots() { return drillOf(this.step) ? Infinity : shotsOf(this.step); }
  get canArm() { return this.arming || this.running || this.shared || (!this.parked && !drillOf(this.step)); }
  get noStart() {
    const s = this.shooter;
    if ((s.isActive && !s.halted) || this.running || s.blockedBy()) return true;
    const b = this.button();
    return b ? !!b.off || (!b.next && !!s.wrongSheet) : !!s.wrongSheet;
  }

  // Loga poga: null — parastais „Sākt”.
  button() {
    if (this.shared || this.shooter.blockedBy()) return this.shared ? { key: 'win.start', off: !this.plan.view.canStart } : null;
    if (!this.parked) return null;
    const p = this.plan.pick(this);
    if (!p) return { key: 'plan.allDone', off: true };
    if (p.wait === RIVAL && this.plan.noRival(this, p.at)) return { key: 'plan.skip', next: true };
    if (p.wait) return { key: p.wait === OTHERS ? 'plan.waitOthers' : 'plan.waitRival', off: true };
    return { key: 'plan.next', params: { n: p.at + 1, name: stepName(this.plan.steps[p.at]) }, next: true };
  }

  // Spiests „Sākt” vai „Tālāk” (arī no vadības lapas un balss). true: loga parastā sērija nav jāsāk.
  start() {
    if (this.shooter.blockedBy()) return false;
    if (this.shared) { if (!this.plan.view.busy) this.plan.view.start(); return true; }
    if (this.running) return true;
    if (this.parked) { this.plan.next(this); return true; }
    // Kamera vēl nav pateikusi, kura lapa ir priekšā: sāk pati, tiklīdz tas zināms (tick).
    if (!this.sheetsReady) { this.want = true; toast('plan.wait', 'ok'); return true; }
    if (!drillOf(this.step)) return false;
    this.startDrill();
    return true;
  }
  stop() { this.want = false; if (this.shared) this.plan.view.run?.stop(); else this.run?.stop(); }

  // „Restartēt”: to pašu vingrinājumu no jauna.
  onRestart() {
    if (this.shared) { if (this.plan.view.busy) this.plan.view.run.stop(); return; }
    if (this.run) { this.run.dispose(); this.run = null; this._clear(); }
    if (this.who && this.plan.doneOf(this.who).includes(this.step?.k)) this.parked = false;
  }

  get sheetsReady() { return this.shooter.mode !== 'auto' || !this.sheetsAt || this.shooter.sheetKnown || performance.now() - this.sheetsAt > SHEET_WAIT_MS; }

  // Logs pāriet uz vingrinājumu: lapas, mērķi un šāvienu skaits. parked: vēl gaida „Tālāk”.
  set(at, parked = false) {
    const s = this.shooter, before = this.fixed ? this.step : null, step = this.plan.steps[at], drill = drillOf(step);
    const change = !before || !sameSheets(before, step);
    this.run?.dispose();
    this.run = null;
    this._clear();
    this.want = false;
    this.at = at;
    this.fixed = true;
    s.sheet = drill ? sheetOfWindow(drill, 0, true) : null;
    s.restart();
    this.parked = parked;
    if (change) { s.sheetKnown = false; this.sheetsAt = performance.now(); }
    this._aim(sheetsOf(step).length);
    s.render();
    return change;
  }

  // Dalībnieka mērķi: viens vai vairāki; numuri tādi paši kā drukā (drills/mix.js laneTargets).
  _aim(n) {
    const s = this.shooter, own = laneTargets(n, this.plan.session.shooters.length)[s.index - 1];
    const now = [s.targetIndex, ...s.extras.filter((x) => !x.camera).map((x) => x.index)];
    if (n === 1) { if (now.length > 1) s.setExtras([]); return; }
    if (now.slice().sort((a, b) => a - b).join() === own.join()) return;
    s.setExtras([]);
    if (s.targetIndex !== own[0] && !s.targetOwner?.(own[0])) s.setTarget(own[0]);
    s.setExtras(own.slice(1));
  }

  _clear() {
    Object.assign(this.shooter, { marks: [], tintSheet: false, waitSignal: false, drillBoard: null });
    this.say.classList.add('hidden');
    this.was = false;
  }

  startDrill() {
    const { session, audio } = this.plan, s = this.shooter;
    this.run?.dispose();
    const drill = drillOf(this.step);
    const run = this.run = new DrillRun({ drill, session, players: [{ name: s.name || t('person.n', { n: s.index }), n: s.index, shooters: [s] }], audio: silent(audio), lesson: true,
      onChange: () => this._changed(run), onDone: (summary) => this._done(run, summary) });
    s.drillBoard = () => phoneShots(run, run.players[0]);
    this.arming = true;
    const ok = run.start();
    this.arming = false;
    if (!ok) toast(run.note?.key || 'drill.needTarget', 'warn');
  }

  _changed(run) {
    if (run !== this.run) return;
    drawMarks(run);
    const text = run.note && run.phase !== 'ready' ? t(run.note.key, run.note.params) : run.phase === 'go' ? taskMessage(run) : '';
    const round = run.running && run.drill.rounds ? t('drill.roundOf', { n: Math.min(run.round, run.drill.rounds), of: run.drill.rounds }) : '';
    putRaw(this.say, [round, text].filter(Boolean).join(' · '));
    this.say.classList.toggle('hidden', !this.say.textContent);
    // Apturēts vai pārtraukts: logs atkal gatavs tam pašam vingrinājumam.
    if (run.phase === 'ready' && this.was) {
      if (run.note) toast(run.note.key, 'warn', run.note.params);
      queueMicrotask(() => { if (run === this.run) this.shooter.restart(); });
    }
    this.was = run.running;
  }

  _done(run, summary) {
    if (run !== this.run) return;
    const p = summary.players[0], shots = splitShots(run.drill, p.all), s = this.shooter;
    // Vairāku kārtu vingrinājumā logā paliek visi šāvieni, ne tikai pēdējās kārtas.
    if (run.drill.rounds) { s.shots = p.all.map((x, i) => ({ ...shots[i], trace: x.trace || [] })); s._resultKey = ''; }
    else if (!p.all.length && s.shots.length) { s.shots = []; s._resultKey = ''; } // atkārtoti par agru: nekas nav ieskaitīts
    this.say.classList.add('hidden');
    this.plan.keep(this, shots, outcome(summary, p), { exercise: run.drill.id, ...(run.drill.parts ? { mix: mixRecord(run, p) } : {}) });
    s._refreshScore();
    s.render();
  }

  // Dalībnieka josliņa: izpildīts, tagad, nākamais.
  draw() {
    const { plan, shooter } = this, { steps } = plan;
    const away = !this.who || this.shared || (shooter.blockedBy() && shooter.blockedBy().kind === 'free');
    this.strip.classList.toggle('hidden', away);
    this.label.classList.toggle('hidden', away || !steps[this.at]);
    if (away) return;
    const done = plan.doneOf(this.who), p = this.parked ? plan.pick(this) : null;
    // Pabeigtam rāda tikko šauto; kas gaida pretinieku, redz dueli, ko gaida.
    const at = this.parked && p && !done.includes(steps[this.at]?.k) ? p.at : this.at;
    fillStrip(this.strip, steps, done, this.parked ? -1 : this.at, this.parked ? p?.at ?? -1 : -1);
    const over = this.parked && done.includes(steps[this.at]?.k), next = over && p && !p.wait ? steps[p.at] : null;
    if (next && !sameSheets(steps[this.at], next)) put(this.label, 'plan.change', { list: sheetText(plan.sheets[p.at]) });
    else putRaw(this.label, `${at + 1}/${steps.length} ${stepName(steps[at])}`);
    this.label.classList.toggle('warn', !!next && !sameSheets(steps[this.at], next));
  }

  // Dalībnieka telefonam: kurš vingrinājums un kas būs pēc tā.
  info() {
    const { steps } = this.plan, step = this.step;
    if (!this.who || !step) return null;
    const done = this.plan.doneOf(this.who), next = steps.find((x, i) => i !== this.at && !done.includes(x.k) && (i > this.at || !steps.slice(this.at + 1).some((y) => !done.includes(y.k))));
    const short = (x) => ({ ex: x.ex, shots: Number.isFinite(shotsOf(x)) && shotsOf(x) ? shotsOf(x) : 0, name: (x.link ? stepName(x) : '').slice(0, 60) });
    return { n: this.at + 1, of: steps.length, ...short(step), next: next ? short(next) : null };
  }

  dispose() {
    this.run?.dispose();
    this.run = null;
    this._clear();
    for (const n of [this.strip, this.label, this.say]) n.remove();
    this.shooter.root.querySelector('.who').classList.remove('tasked');
    this.shooter.lead = null;
  }
}

// Vienmēr blakus ciparam arī zīme vai ietvars, ne tikai krāsa.
export function fillStrip(node, steps, done, now, next) {
  const key = [document.documentElement.lang, steps.map((x) => x.k), done, now, next].join('|');
  if (node.dataset.key === key) return;
  node.dataset.key = key;
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', t('plan.progress', { n: steps.filter((x) => done.includes(x.k)).length, of: steps.length }));
  node.replaceChildren(...steps.map((x, i) => {
    const over = done.includes(x.k);
    return h('i', { class: i === now ? 'now' : over ? 'done' : i === next ? 'nx' : null, title: `${i + 1}. ${stepName(x)}` }, over && i !== now ? '✓' : String(i + 1));
  }));
}

export class PlanRun {
  // deps: { laneOf(shooter) -> { id, name } | null, others() -> [dalībnieku id rindā], record(position, name, shots, extra), seriesDone(id),
  //         trial(), distance(), groupName(), lessonKey() | null }
  constructor({ session, view, audio, plan, deps }) {
    Object.assign(this, { session, view, audio, deps, steps: plan.steps, pace: plan.pace, name: plan.name, sheets: pickSheets(plan.steps), shared: null });
    // Bez nodarbības (vārdi ierakstīti ar roku) katra palaišana ir jauns uzdevums.
    this.key = deps.lessonKey() || `f${Date.now().toString(36)}`;
    if (store.key !== this.key) store = load(this.key);
    Object.assign(store, { steps: plan.steps, pace: plan.pace, name: plan.name });
    this.lanes = session.shooters.map((s) => (s.lead = new Lane(this, s)));
    this.timer = setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  doneOf(who) { return store.done[who] || []; }
  _mark(who, k) {
    const list = this.doneOf(who);
    if (list.includes(k)) return false;
    store.done[who] = [...list, k];
    if (this.deps.lessonKey()) try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) { /* krātuve pilna: paliek atmiņā */ }
    return true;
  }
  left(who) { const done = this.doneOf(who); return this.steps.map((x, i) => i).filter((i) => !done.includes(this.steps[i].k)); }

  get present() { return this.lanes.filter((l) => l.who && !l.shooter.blockedBy()); }
  get busy() { return this.lanes.some((l) => l.running); }
  includes(shooter) { return !!shooter?.lead?.running; }

  // Nākamais vingrinājums šim logam: null — viss izpildīts; wait — pagaidām jāgaida.
  pick(lane) {
    if (!lane.who) return null;
    const left = this.left(lane.who);
    if (this.pace === 'all') {
      const all = this.present, at = this.steps.findIndex((x) => all.some((l) => !this.doneOf(l.who).includes(x.k)));
      if (at < 0) return null;
      if (!left.includes(at) || all.some((l) => l !== lane && l.active)) return { at, wait: OTHERS };
      return isDuel(this.steps[at]) && all.length < 2 ? { at, wait: RIVAL } : { at };
    }
    if (!left.length) return null;
    for (const at of left) if (!isDuel(this.steps[at]) || this.rivals(lane, at).length) return { at };
    return { at: left[0], wait: RIVAL };
  }
  // Duelim gatavie pretinieki: brīvi un visu pirms dueļa jau izšāvuši. Kamēr tādu nav, dalībnieks šauj nākamo un atgriežas vēlāk.
  rivals(lane, at) {
    return this.present.filter((l) => l !== lane && l.parked && !l.active && !l.shared && this.left(l.who).includes(at) && !this.left(l.who).some((i) => i < at && !isDuel(this.steps[i])));
  }
  // Vai pretinieka nav un nebūs: citiem šis duelis jau izšauts vai dalībnieks ir viens.
  noRival(lane, at) {
    const k = this.steps[at].k, others = [...this.present.filter((l) => l !== lane).map((l) => l.who), ...this.deps.others()];
    return !others.some((who) => who !== lane.who && !this.doneOf(who).includes(k));
  }

  // „Tālāk” vienā logā.
  next(lane) {
    const p = this.pick(lane);
    if (!p) return;
    if (p.wait === RIVAL && this.noRival(lane, p.at)) { this.skip(lane, p.at); return; }
    if (p.wait) { toast(p.wait === OTHERS ? 'plan.waitOthers' : 'plan.waitRival', 'warn'); return; }
    const duel = isDuel(this.steps[p.at]), all = this.pace === 'all';
    if (duel || (all && drillOf(this.steps[p.at]))) { this.open(p.at, all ? this.present : [lane, ...this.rivals(lane, p.at)].slice(0, 4)); return; }
    const group = all ? this.present : [lane];
    const changed = group.map((l) => l.set(p.at)).some(Boolean);
    if (changed) return; // vispirms jānomaina lapas un jāatrod mērķi; pēc tam „Sākt”
    if (all) this.session.startAll(); else lane.shooter.startSolo();
  }
  skip(lane, at) {
    this._mark(lane.who, this.steps[at].k);
    this._seriesDone(lane, true);
    this.tick();
  }

  // Kopīga josla: duelis vai, ja visi iet kopā, jebkurš vingrinājums ar signālu.
  open(at, lanes) {
    const step = this.steps[at], shooters = lanes.map((l) => l.shooter);
    lanes.forEach((l) => l.set(at));
    this.shared = { at, lanes: shooters };
    this.view.open({ drill: drillOf(step), session: this.session, options: { names: [], minScore: null }, history: { distance: this.deps.distance }, scenario: step.link || null, trial: this.deps.trial,
      lesson: { groupName: this.deps.groupName, onResult: (s, shots, summary, p) => this.sharedDone(s, shots, summary, p) },
      step: { lanes: shooters,
        strip: () => { const strip = h('div', { class: 'stp' }); fillStrip(strip, this.steps, this._shared().flatMap((l) => this.doneOf(l.who)).filter((k, _, all) => all.filter((x) => x === k).length === this._shared().length), this.view.run?.phase === 'done' ? -1 : at, -1); return h('div', { class: 'stp-n' }, strip, h('span', {}, `${at + 1}/${this.steps.length}`)); },
        aside: () => this.lanes.some((l) => l.who && !l.shared),
        next: () => { const go = this._after(); return !go.length ? null : go.every((x) => x === go[0]) ? t('plan.next', { n: go[0] + 1, name: stepName(this.steps[go[0]]) }) : t('plan.nextEach'); },
        note: () => { const go = this._after(); const list = [...new Set(go)].filter((i) => !sameSheets(step, this.steps[i])).map((i) => sheetText(this.sheets[i])); return list.length ? t('plan.changeFirst', { list: list.join(' · ') }) : ''; },
        go: () => this.leave(true), back: () => this.leave(false) } });
    // Kamēr visi ir šajā vingrinājumā, augšā ir tā nosaukums.
    this.deps.title?.(this.lanes.some((l) => l.who && !l.shared) ? '' : stepName(step));
    this.session.refreshStatus();
  }
  _shared() { return this.lanes.filter((l) => this.shared?.lanes.includes(l.shooter)); }
  // Ko katrs dueļa dalībnieks šaus pēc tam.
  _after() {
    return this._shared().filter((l) => !l.shooter.blockedBy()).map((l) => {
      const left = this.left(l.who);
      return left.find((i) => !isDuel(this.steps[i])) ?? left[0];
    }).filter((i) => i !== undefined);
  }
  sharedDone(shooter, shots, summary, p) {
    const lane = shooter.lead;
    lane.parked = true;
    // Vēstures ierakstu saglabā drills/view.js.
    this.keep(lane, shots, outcome(summary, p), null);
  }
  // No kopīgās joslas atpakaļ pie logiem. go: uzreiz uz nākamo vingrinājumu.
  leave(go) {
    const lanes = this._shared();
    this.view.close();
    this.shared = null;
    this.deps.title?.('');
    lanes.forEach((l) => { l.parked = true; });
    if (go) {
      if (this.pace === 'all') { if (lanes[0]) this.next(lanes[0]); }
      else for (const l of lanes) { const p = !l.shared && !l.shooter.blockedBy() && this.pick(l); if (p && !p.wait) { if (isDuel(this.steps[p.at])) this.next(l); else l.set(p.at); } }
    }
    this.session.refreshStatus();
  }

  // Pabeigts vingrinājums: vēsture, rezultātu ekrāns, rinda. own: ieraksta lauki; null — ieraksts jau ir.
  keep(lane, shots, out, own) {
    const { shooter, step } = lane, { deps } = this;
    if (!deps.trial()) {
      if (own && shots.length) {
        const kept = addResult({ participant: shooter.index, group: true, distance: deps.distance(), shots, task: '', ...stamp(step.link), set: `${this.key}-${step.k}`, name: shooter.name || '', groupName: deps.groupName(), ...own });
        shooter.resultId = kept?.eventId || null;
        if (kept?.unsaved) toast('toast.historyFull', 'warn');
      }
      deps.record(shooter.index, shooter.name, shots, { step: step.k, run: this.key, time: shots.reduce((n, x) => n + (x.time || 0), 0), ...(out ? { out } : {}) });
    }
    const first = this._mark(lane.who, step.k);
    lane.parked = true;
    this._seriesDone(lane, first);
  }
  _seriesDone(lane, first) { if (first || !this.left(lane.who).length) this.deps.seriesDone(lane.shooter); }

  // Loga parasta sērija beigusies (Session onFinish). Vingrinājuma kārtas šeit neskaita. Atgriež vēstures ieraksta id.
  finish(shooter) {
    const lane = shooter.lead;
    shooter.resultId = null;
    if (!lane?.who || lane.parked || lane.run || lane.shared || drillOf(lane.step) || !shooter.shots.length) return;
    this.keep(lane, shooter.shots, null, { exercise: lane.step.ex });
  }

  // „Sākt visiem”: katrs sāk savu vingrinājumu. true: parastās sērijas lai sāk session.startAll.
  startAll() {
    if (this.shared && !this.view.busy && this._shared().length === this.present.length) { this.view.start(); return false; }
    if (this.lanes.length === 1 && this.lanes[0].parked && !this.lanes[0].active) { this.next(this.lanes[0]); return false; }
    const idle = this.present.filter((l) => !l.active && !l.shared && !l.shooter.halted);
    // Kāda loga lapa vēl jāpārbauda: visi sāks kopā, tiklīdz tas izdarīts (tick).
    if (idle.some((l) => !l.parked && !l.sheetsReady)) { this.want = true; toast('plan.wait', 'ok'); return false; }
    if (this.pace === 'all' && idle.some((l) => l.parked)) { const l = idle.find((x) => x.parked && !this.pick(x)?.wait); if (l) this.next(l); return false; }
    for (const l of idle) {
      if (!l.parked) continue;
      const p = this.pick(l);
      if (!p || p.wait || l.shared) continue;
      if (isDuel(this.steps[p.at])) { this.next(l); continue; }
      l.hold = l.set(p.at);
    }
    const ready = idle.filter((l) => !l.parked && !l.shared && !l.hold && l.sheetsReady);
    idle.forEach((l) => { l.hold = false; });
    ready.filter((l) => drillOf(l.step) && l.shooter.isReady).forEach((l) => l.startDrill());
    return ready.some((l) => !drillOf(l.step)) || this.present.some((l) => l.shooter.halted);
  }
  stopAll() { this.want = false; this.lanes.forEach((l) => { l.want = false; }); this.lanes.forEach((l) => { if (l.running) l.stop(); }); }

  // Vingrinājums un nākamais pēc dalībnieka: rezultātu ekrānam.
  stepOf(who) {
    const lane = this.lanes.find((l) => l.who === who), i = lane && !(lane.parked && this.doneOf(who).includes(lane.step?.k)) ? lane.at : this.left(who)[0];
    return i === undefined ? '' : `${i + 1}/${this.steps.length} ${stepName(this.steps[i])}`;
  }
  get board() {
    return boardOf(this.key, this.steps, this.pace, (who) => this.stepOf(who));
  }

  sheetsFor(shooter) {
    const step = shooter.lead?.step, list = step && sheetsOf(step);
    return list ? { sheets: [...new Set(list.flat())], ownSheets: list.length > 1 ? list : null } : null;
  }
  // Mērķu numuri, kas pieder šai pozīcijai: ja nākamā vingrinājuma lapa jau karājas ar savu numuru, logs to paņem pats.
  numbers(shooter) { const n = this.session.shooters.length; return Array.from({ length: Math.floor(LANE_TARGETS / n) }, (_, w) => w * n + shooter.index - 1); }

  tick() {
    for (const lane of this.lanes) {
      const s = lane.shooter, who = this.deps.laneOf(s);
      if (lane.run?.running && s.blockedBy()) lane.run.abort('drill.gone');
      if (who !== lane.who && !lane.active) {
        lane.who = who;
        const left = who ? this.left(who) : [];
        // Pirmais vingrinājums ir uzreiz gatavs; duelis gaida, līdz nospiež „Tālāk”.
        const at = left[0] ?? 0;
        if (!lane.shared) lane.set(at, !left.length || isDuel(this.steps[at]) || (this.pace === 'all' && !!drillOf(this.steps[at])));
      }
      if (lane.want && (lane.active || lane.parked || s.blockedBy())) lane.want = false;
      if (lane.want && lane.sheetsReady) { lane.want = false; s.startSolo(); }
      lane.draw();
    }
    if (this.want && !this.present.some((l) => !l.parked && !l.active && !l.sheetsReady)) { this.want = false; this.session.startAll(); }
    // Kopīgās pogas seko tam, ko katrs logs tagad var.
    const can = this.lanes.map((l) => `${l.button()?.key}${l.noStart}`).join();
    if (can !== this._can) { this._can = can; this.session.refreshStatus(); this.lanes.forEach((l) => l.shooter.render()); }
    // Duelis paliek bez dalībniekiem: joslu aizver, lai logi atkal brīvi.
    if (this.shared && !this.view.run) this.shared = null;
  }

  dispose() {
    clearInterval(this.timer);
    if (this.shared) { this.view.close(); this.shared = null; }
    this.lanes.forEach((l) => l.dispose());
  }
}
