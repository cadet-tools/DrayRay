// Individuālais treniņš: starts (maketis 10), treniņš (11), rezultāts (12).
// Uztveršanu un punktus dara Session/Shooter; šeit tikai rāda to datus.
import { TARGET_CONFIG } from '../config.js';
import { el } from '../dom.js';
import { num, put, putRaw } from '../i18n.js';
import { audio } from '../audio.js';
import { targetSvg } from './targetSvg.js';

export class SoloView {
  // getSession: aktīvā sesija; onView(view): 'start' | 'train' | 'result'.
  constructor({ getSession, onView }) {
    this.getSession = getSession;
    this.onView = onView;
    this.exercise = null;
    this.view = '';
    this.key = '';
    this.train = targetSvg(TARGET_CONFIG);
    this.result = targetSvg(TARGET_CONFIG);
    el('trainTarget').append(this.train);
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
      // Bez neviena šāviena nav ko rādīt: atpakaļ pie kameras attēla.
      if (!sh.shots.length) sh.restart();
    });
    on('trainRetry', (s, sh) => s.retryCamera(sh.camera));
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

  close() { this.exercise = null; this.view = ''; }

  _setView(view) {
    if (view === this.view) return;
    this.view = view;
    this.onView(view);
  }

  update() {
    const session = this.getSession();
    const shooter = session?.shooters[0];
    const scored = this.exercise.scored;
    if (!shooter) { this._setView('start'); el('soloStart').disabled = true; put(el('soloStart'), 'solo.waitCamera'); return; }
    const { state, shots } = shooter;
    const running = shooter.isActive;
    // Sērija bez neviena šāviena pēc pārtraukšanas ir atpakaļ pie starta.
    const view = running ? 'train' : state === 'done' && shots.length ? 'result' : 'start';
    this._setView(view);

    const safe = el('soloSafe').checked;
    const found = !!shooter.H && shooter.camera.ready;
    const start = el('soloStart');
    start.disabled = !safe || !found || running;
    put(start, !safe ? 'solo.needSafety' : !found ? 'solo.needTarget' : 'one.start');
    el('soloTest').disabled = !found;
    put(el('soloTest'), state === 'armed' ? 'win.testOff' : 'solo.test');

    const key = [view, state, shots.length, shooter.shotCount, shooter.countLabel, shooter.camera.error, document.documentElement.lang].join('|');
    if (key === this.key) return;
    this.key = key;
    if (view === 'train') this._renderTrain(shooter, scored);
    if (view === 'result') this._renderResult(shooter, scored);
  }

  _renderTrain(shooter, scored) {
    const { shots, shotCount } = shooter;
    const of = Number.isFinite(shotCount);
    if (of) put(el('trainShot'), 'solo.shotOf', { n: Math.min(shots.length + 1, shotCount), of: shotCount });
    else put(el('trainShot'), 'solo.shotN', { n: shots.length + 1 });
    put(el('trainLabel'), scored ? 'score.points' : 'solo.hits');
    const total = shots.reduce((s, x) => s + x.score, 0);
    putRaw(el('trainTotal'), String(scored ? total : shots.length));
    el('trainLastBox').classList.toggle('hidden', !scored);
    putRaw(el('trainLast'), shots.length ? String(shots[shots.length - 1].score) : '—');
    this.train.setShots(shots);
    el('trainChips').replaceChildren(...Array.from({ length: of ? shotCount : 0 }, (_, i) => {
      const chip = document.createElement('span');
      chip.className = 'chip' + (shots[i] ? '' : ' empty') + (i === shots.length - 1 ? ' last' : '');
      if (shots[i]) chip.textContent = scored ? shots[i].score : '•';
      return chip;
    }));
    const counting = shooter.countLabel != null && shooter.countLabel !== 'fire';
    el('trainCount').classList.toggle('hidden', !counting);
    el('trainCount').textContent = counting ? shooter.countLabel : '';
    const paused = shooter.state === 'paused';
    put(el('trainPause'), paused ? 'one.resume' : 'one.pause');
    el('trainPause').disabled = shooter.state === 'countdown';
    put(el('trainStop'), scored ? 'one.stop' : 'solo.finish');
    const error = shooter.camera.error;
    const note = el('trainNote');
    note.className = `status ${error ? 'bad' : paused ? 'warn' : 'live'}`;
    put(note, error || (paused ? 'status.paused' : shooter.state === 'countdown' ? 'status.countdown' : 'status.live'));
    el('trainRetry').classList.toggle('hidden', !error);
  }

  _renderResult(shooter, scored) {
    const { shots } = shooter;
    const total = shots.reduce((s, x) => s + x.score, 0);
    put(el('resultLabel'), scored ? 'solo.yourResult' : 'solo.hits');
    putRaw(el('resultTotal'), String(scored ? total : shots.length));
    el('resultOf').classList.toggle('hidden', !scored);
    if (scored) put(el('resultOf'), 'solo.of', { n: shots.length * TARGET_CONFIG.rings });
    put(el('resultTime'), 'score.timeTotal', { s: num(shots.reduce((s, x) => s + (x.time || 0), 0), 2) });
    el('resultFree').classList.toggle('hidden', scored);
    el('resultPointsHead').classList.toggle('hidden', !scored);
    el('resultRows').replaceChildren(...shots.map((shot, i) => {
      const row = document.createElement('tr');
      const cells = [`${i + 1}.`, ...(scored ? [String(shot.score)] : []), `${num(shot.time || 0, 2)} s`];
      row.append(...cells.map((c) => { const td = document.createElement('td'); td.textContent = c; return td; }));
      return row;
    }));
    this.result.setShots(shots);
  }
}
