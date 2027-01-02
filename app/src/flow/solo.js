// Individuālais treniņš: starts (maketis 10), treniņš (11), rezultāts (12).
// Uztveršanu un punktus dara Session/Shooter; šeit tikai rāda to datus.
import { sheetNeed } from '../targets/fits.js';
import { TARGET_CONFIG } from '../config.js';
import { el } from '../dom.js';
import { num, put, putRaw, t } from '../i18n.js';
import { groupStats } from '../scoring.js';
import { audio } from '../audio.js';
import { hasTargets, targetTable } from './targetSplit.js';
import { analysisButton } from '../analysis/view.js';
import { hoverOrTap, targetSvg } from './targetSvg.js';
import { replayPanel } from './replay.js';
import { ALERT_BODY, alertOf, viewAlert } from './viewAlert.js';

export class SoloView {
  // getSession: aktīvā sesija; onView(view): 'start' | 'train' | 'result'.
  constructor({ getSession, onView }) {
    this.getSession = getSession;
    this.onView = onView;
    this.exercise = null;
    this.view = '';
    this.key = '';
    this.train = targetSvg(TARGET_CONFIG);
    this.result = targetSvg(TARGET_CONFIG).zoomable();
    this.traces = true;
    this.sheet = null;
    el('trainTarget').append(this.train);
    el('trainAlert').innerHTML = `<div class="va-card">${ALERT_BODY}</div>`;
    this.alert = viewAlert(el('trainAlert'));
    el('resultTarget').append(this.result);

    const on = (id, fn) => el(id).addEventListener('click', () => {
      audio.click();
      const s = this.getSession();
      if (s?.shooters.length) fn(s, s.shooters[0]);
    });
    el('soloSafe').addEventListener('change', () => this.update());
    on('soloStart', (s) => s.startAll());
    on('soloTest', (s, sh) => sh._toggleArm());
    on('trainPause', (s) => s.togglePauseAll());
    on('trainStop', (s, sh) => {
      s.stopAll();
      // Brīvajā treniņā poga saucas „Pabeigt”, tāpēc pauzes starpsoļa nav.
      if (this.exercise && !this.exercise.scored && sh.halted) s.stopAll();
      // Bez neviena šāviena nav ko rādīt: atpakaļ pie kameras attēla.
      if (!sh.shots.length) sh.restart();
    });
    on('trainRetry', (s, sh) => s.retryCamera(sh.cameras.find((c) => c.error) || sh.camera));
    on('trainRestart', (s, sh) => sh._requestRestart());
    on('resultTraces', () => { this.traces = !this.traces; this.key = ''; });
    on('resultReplay', (s, sh) => this._openReplay(sh));
    on('resultAgain', (s, sh) => {
      // Tas pats uzdevums: drošības animāciju neatkārto.
      sh.restart();
      s.startAll();
    });
    const loop = () => { if (this.exercise) this.update(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  open(exercise, safe) {
    this.exercise = exercise;
    this.key = '';
    this.view = '';
    el('soloSafe').checked = safe;
    this.train.setShots([]);
    this.update();
  }

  // Brīvajā treniņā ar zonu lapu rāda tās zīmējumu un punktus; rezultātu tāpat nesaglabā.
  _useSheet(sheet) {
    if (sheet === this.sheet) return;
    this.sheet = sheet;
    const train = targetSvg(TARGET_CONFIG, '', sheet), result = targetSvg(TARGET_CONFIG, '', sheet).zoomable();
    this.train.replaceWith(train);
    this.result.replaceWith(result);
    Object.assign(this, { train, result });
  }

  close() { this.exercise = null; this.view = ''; this.replay?.close(); }

  // Atskaņošanas laikā paliek mērķis, rezultāts un tabula; pārējās pogas atgriežas, kad to aizver.
  _openReplay(shooter) {
    this.replay?.close();
    const shots = shooter.shots;
    if (!shots.length) return;
    this.replay = replayPanel(this.result, shots, {
      points: this.exercise.scored || !!this.sheet,
      onShot: (i) => this._highlight?.(i),
      onClose: () => { this.replay = null; el('resultView').classList.remove('replaying'); el('resultReplay').focus({ preventScroll: true }); }
    });
    el('resultView').classList.add('replaying');
    el('resultView').querySelector('.stage-actions').before(this.replay.node);
  }

  _setView(view) {
    if (view === this.view) return;
    if (view !== 'result') this.replay?.close();
    this.view = view;
    this.onView(view);
  }

  update() {
    const session = this.getSession();
    const shooter = session?.shooters[0];
    const scored = this.exercise.scored;
    if (!shooter) { this._setView('start'); el('soloStart').disabled = true; put(el('soloStart'), 'solo.waitCamera'); return; }
    this._useSheet(scored ? null : shooter.sheetFor());
    const { state, shots } = shooter;
    const running = shooter.isActive;
    // Sērija bez neviena šāviena pēc pārtraukšanas ir atpakaļ pie starta.
    const view = running ? 'train' : state === 'done' && shots.length ? 'result' : 'start';
    this._setView(view);

    const safe = el('soloSafe').checked;
    const found = shooter.targetsFound;
    const start = el('soloStart');
    start.disabled = !safe || !found || running;
    put(start, !safe ? 'solo.needSafety' : shooter.wrongSheet ? sheetNeed(shooter.wrongSheet) : !found ? 'solo.needTarget' : 'one.start');
    el('soloTest').disabled = !found;
    el('soloTogether').querySelectorAll('button').forEach((b) => { b.disabled = !safe || running; });
    put(el('soloTest'), state === 'armed' ? 'win.testOff' : 'solo.test');

    // Gaismas rādītājs: kameras skatā tas ir uz attēla, grafiskajā — blakus.
    const light = el('app').dataset.feed === 'graphic' && shooter.lightHud.classList.contains('show')
      ? [...shooter.lightHud.children].map((n) => n.textContent).filter(Boolean).join(' · ') : '';
    if (el('trainLight').textContent !== light) el('trainLight').textContent = light;

    // Grafiskajā skatā kameras loga nav, tāpēc brīdinājums ir uz grafiskā mērķa.
    const warning = view === 'train' && el('app').dataset.feed === 'graphic' ? alertOf(shooter) : null;
    this.alert(warning && { ...warning, small: true });

    // Rezultātā kameras stāvoklis neko nemaina; pārzīmēšana pārtrauktu atskaņošanu.
    // Pēdējā šāviena kustība pienāk vēl mirkli pēc sērijas beigām.
    const live = view === 'result' ? [shooter.tracingLast] : [state, shooter.prepShots.length, shooter.shotCount, shooter.countLabel, shooter.cameras.map((c) => c.error).join(), shooter.anyProblem];
    const key = [view, this.sheet?.id, shots.length, ...live, this.traces, document.documentElement.lang].join('|');
    if (key === this.key) return;
    this.replay?.close();
    this.key = key;
    if (view === 'start') this._renderTest(shooter);
    if (view === 'train') this._renderTrain(shooter, scored);
    if (view === 'result') this._renderResult(shooter, scored);
  }

  // „Pārbaudīt lāzeru”: punkti un saraksts arī kā skaitļi, ne tikai uz attēla.
  _renderTest(shooter) {
    const list = shooter.prepShots;
    el('soloTestScore').classList.toggle('hidden', shooter.state !== 'armed');
    put(el('testCount'), 'score.testShots', { n: list.length });
    putRaw(el('testSum'), list.length ? `· ${t('score.total')}: ${list.reduce((s, x) => s + x.score, 0)}` : '');
    el('testChips').replaceChildren(...list.slice(-10).map((shot, i, shown) => {
      const chip = document.createElement('span');
      chip.className = 'chip' + (shot.score ? '' : ' miss') + (i === shown.length - 1 ? ' last' : '');
      chip.textContent = shot.score;
      return chip;
    }));
    el('testRows').replaceChildren(...list.map((shot, i) => {
      const row = document.createElement('li');
      row.textContent = `${i + 1}. ${shot.score} · ${num(shot.time || 0, 2)} s`;
      return row;
    }));
  }

  _renderTrain(shooter, scored) {
    const { shots, shotCount } = shooter;
    const of = Number.isFinite(shotCount);
    if (of) put(el('trainShot'), 'solo.shotOf', { n: Math.min(shots.length + 1, shotCount), of: shotCount });
    else put(el('trainShot'), 'solo.shotN', { n: shots.length + 1 });
    const points = scored || !!this.sheet;
    put(el('trainLabel'), points ? 'score.points' : 'solo.hits');
    const total = shots.reduce((s, x) => s + x.score, 0);
    putRaw(el('trainTotal'), String(points ? total : shots.length));
    el('trainLastBox').classList.toggle('hidden', !points);
    putRaw(el('trainLast'), shots.length ? String(shots[shots.length - 1].score) : '—');
    this.train.setShots(shots);
    el('trainChips').replaceChildren(...Array.from({ length: of ? shotCount : 0 }, (_, i) => {
      const chip = document.createElement('span');
      chip.className = 'chip' + (shots[i] ? '' : ' empty') + (i === shots.length - 1 ? ' last' : '');
      if (shots[i]) chip.textContent = scored ? shots[i].score : '•';
      return chip;
    }));
    const counting = shooter.countLabel != null;
    el('trainCount').classList.toggle('hidden', !counting);
    el('trainCount').textContent = !counting ? '' : shooter.countLabel === 'fire' ? t('phase.fire') : shooter.countLabel;
    const paused = shooter.state === 'paused';
    put(el('trainPause'), paused ? 'one.resume' : 'one.pause');
    el('trainPause').disabled = shooter.state === 'countdown';
    put(el('trainStop'), shooter.halted ? 'win.finish' : scored ? 'one.stop' : 'solo.finish');
    const error = shooter.cameras.find((c) => c.error)?.error;
    const note = el('trainNote');
    const problem = shooter.anyProblem && `status.target${shooter.anyProblem === 'moved' ? 'Moved' : 'Lost'}`;
    note.className = `status ${error || problem ? 'bad' : paused ? 'warn' : 'live'}`;
    put(note, error || problem || (paused ? 'status.paused' : shooter.state === 'countdown' ? 'status.countdown' : 'status.live'));
    el('trainRetry').classList.toggle('hidden', !error);
    put(el('trainRetry'), error === 'cam.lostPhone' ? 'conn.restore' : 'cam.retry');
  }

  _renderResult(shooter, scored) {
    const { shots } = shooter;
    const total = shots.reduce((s, x) => s + x.score, 0);
    const points = scored || !!this.sheet;
    put(el('resultLabel'), points ? 'solo.yourResult' : 'solo.hits');
    putRaw(el('resultTotal'), String(points ? total : shots.length));
    el('resultOf').classList.toggle('hidden', !points);
    if (points) put(el('resultOf'), 'solo.of', { n: shooter.maxPoints(shots) });
    put(el('resultTime'), 'score.timeTotal', { s: num(shots.reduce((s, x) => s + (x.time || 0), 0), 2) });
    el('resultDistance').classList.toggle('hidden', !shooter.distance);
    if (shooter.distance) putRaw(el('resultDistance'), `${t('dist.label')}: ${shooter.distance} m`);
    el('resultFree').classList.toggle('hidden', scored);
    el('resultPointsHead').classList.toggle('hidden', !points);
    const highlight = this._highlight = (i) => {
      this.result.highlight(i);
      [...el('resultRows').children].forEach((row, n) => row.classList.toggle('hi', n === i));
    };
    const many = shots.some((s) => s.target);
    el('resultTargetHead').classList.toggle('hidden', !many);
    el('resultRows').replaceChildren(...shots.map((shot, i) => {
      const row = document.createElement('tr');
      const cells = [`${i + 1}.`, ...(many ? [String(shot.target)] : []), ...(points ? [String(shot.score)] : []), `${num(shot.time || 0, 2)} s`];
      row.append(...cells.map((c) => { const td = document.createElement('td'); td.textContent = c; return td; }));
      hoverOrTap(row, i, highlight);
      return row;
    }));
    this.result.setShots(shots, { traces: this.traces, connect: true, onHover: highlight });
    const group = shots.length >= 2 ? groupStats(shots, TARGET_CONFIG.calibrationWidthCm) : null;
    el('resultGroup').classList.toggle('hidden', !group);
    if (group) put(el('resultGroup'), 'solo.group', { mm: group.mm.toFixed(0) });
    const missed = shots.filter((s) => !s.score).length;
    el('resultMissed').classList.toggle('hidden', !missed);
    if (missed) putRaw(el('resultMissed'), `${t('legend.missed', { n: missed })} · ○`);
    const split = hasTargets(shots) && new Set(shots.map((s) => s.target)).size > 1;
    el('resultSplit').replaceChildren(...(split ? [targetTable(shots)] : []));
    // Pārzīmē tikai jaunai sērijai, lai aizvērts bloks neatveras pats.
    const series = shots.map((x) => `${x.u},${x.v}`).join();
    if (series !== this.analysed) { this.analysed = series; el('resultAnalysis').replaceChildren(...[this.sheet ? null : analysisButton(shots)].filter(Boolean)); }
    el('resultTraces').setAttribute('aria-pressed', String(this.traces));
    put(el('resultTraces'), 'solo.traces', { state: t(this.traces ? 'win.on' : 'win.off').toLowerCase() });
  }
}
