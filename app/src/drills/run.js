// Vingrinājuma norise: signāls, priekšlaicīgs šāviens, kārtas, beigas. Uztveršanu nemaina: tikai sāk un
// beidz dalībnieku logu sērijas un nolasa to šāvienus. Priekšlaicīgu šāvienu pamana tā, ka logs uztver jau
// pirms signāla, un viss, kas reģistrēts līdz signālam, ir par agru.
import { TARGET_CONFIG } from '../config.js';
import { sheetById } from '../targets/catalog.js';
import { zoneInfo } from '../targets/zoneHit.js';
import { scoreOf } from '../scoring.js';
import { zoneAt } from '../targets/zoneHit.js';
import { isCourse, ownTargets, sheetIdOf } from './mix.js';
import { finished, firstWins, knockoutLoser, plan, reactionStandings, reactionWinner, result, ruleOf, winner } from './rules.js';

export const DELAY = [2000, 5000]; // nejaušais signāls, ms
const MEMORY_DELAY = [4000, 6000]; // atmiņas uzdevumā līdz signālam jāpaspēj iegaumēt iekrāsotās figūras
const PAUSE_MS = 2500;             // starp kārtām un pēc priekšlaicīga šāviena
const IDLE_ROUNDS = 3;             // izslēgšanā tik kārtas bez neviena šāviena nozīmē neizšķirtu

// Loga „Pārtraukt” (stopEarly) kopš 0.53.0 sēriju tikai aptur; vingrinājumam to vajag uzreiz pabeigt.
const end = (s) => { s.stopEarly(); if (s.halted) s.finishHalted(); };
// Vairāku kameru logam (0.56.0) gatavību pasaka pats logs.
// Pirms signāla jāiegaumē iekrāsotās figūras („Atmiņa”, arī kā jauktā vingrinājuma daļa).
const remembers = (d) => d.rule === 'atmina' || !!d.memory;
const ready = (s) => s.targetsFound ?? (s.H && s.camera.ready && !s.targetProblem);

export class DrillRun {
  // players: [{ name, shooters: [Shooter] }]; onChange() pēc katras izmaiņas; onDone(summary).
  // lesson: vadītāja nodarbība — katra pozīcija ir savs dalībnieks, un visi viņa mērķi ir vienā logā.
  constructor({ drill, session, players, audio, onChange, onDone, lesson = false, random = Math.random }) {
    Object.assign(this, { drill, session, audio, onChange, onDone, random });
    this.players = players.map((p) => ({ ...p, out: false, result: null, shots: [], all: [] }));
    this.lesson = lesson;
    this.targets = lesson ? drill.targets.count : Math.max(...this.players.map((p) => p.shooters.length));
    this.minPlayers = drill.duel ? 2 : 1;
    this.phase = 'ready'; // ready | count | wait | go | hold | between | done
    this.round = 1;
    this.plan = {};
    this.note = null;     // { key, params } paziņojums dalībniekiem
    this.rounds = [];     // reakcija: laiki; izslēgšana: { shots, loser }
    this._token = 0;
    this._frame = requestAnimationFrame(() => this._loop());
  }

  get alive() { return this.players.map((p, i) => (p.out ? -1 : i)).filter((i) => i >= 0); }
  get running() { return this.phase !== 'ready' && this.phase !== 'done'; }

  _set(phase, note = null) { this.phase = phase; this.note = note; this.onChange(); }
  _later(ms, fn) { const token = this._token; setTimeout(() => { if (token === this._token) fn(); }, ms); }

  // Visi vingrinājuma logi redz mērķi un kamera strādā. Jauktajā arī jāzina, ka katrā logā ir tā daļas lapa.
  get isReady() { return this.players.length >= (this.lesson ? this.minPlayers : 1) && this.players.every((p) => p.shooters.every((s) => ready(s) && !this.missingTargets(s) && (!this.drill.parts || s.sheetKnown))); }
  missingTargets(s) { return this.lesson && this.targets > 1 && s.extras.length + 1 < this.targets; }

  start() {
    if (this.phase === 'hold') return this._resume();
    if (this.running) return false;
    if (this.phase === 'done') this._resetMatch();
    if (!this.isReady) { this._set('ready', { key: 'drill.needTarget' }); return false; }
    this.audio.resume();
    this.warned = new Set();
    this._arm();
    return true;
  }

  _resetMatch() {
    this.round = 1;
    this.rounds = [];
    this.players.forEach((p) => { p.out = false; p.all = []; p.result = null; p.shots = []; });
  }

  _halt() {
    this._token += 1;
    this.session.stopAnnounced = true; // kopējo beigu signālu starp kārtām neatskaņo
    this.players.forEach((p) => p.shooters.forEach((s) => end(s)));
  }

  // „Apturēt”: kārtas un iznākumu neieskaita.
  stop() {
    if (this.running) this.audio.say?.('stop');
    this._halt();
    this._resetMatch();
    this._set('ready');
  }

  // Dalībnieks pozīcijā vairs nav (atvienojies vai noņemts): kārtu neieskaita.
  abort(key) { if (this.running) this._fail(key); }

  _fail(key) {
    this._halt();
    this._set('ready', { key });
  }

  _arm() {
    this._token += 1;
    this.session.stopAnnounced = true;
    this.session.setId = Date.now().toString(36);
    this.forfeit = new Set();
    this.asleep = new Map();
    this.skews = new Map();
    this.heldMs = 0;
    this.plan = plan(this.drill, this.targets, this.random);
    const playing = this.alive.map((i) => this.players[i]);
    this.players.forEach((p) => { p.shots = []; p.result = null; });
    for (const p of playing) {
      for (const s of p.shooters) {
        end(s);
        if (this.lesson) s.perTarget = false; // vingrinājumā šāvienu skaits ir viens visiem mērķiem
        if (!s.armForGroupCountdown()) { this._fail('drill.needTarget'); return; }
        // Ātrumā un uzdevumos skaita nav: sēriju beidz vingrinājuma noteikumi.
        s.shotCount = this.drill.shots && this.drill.rule !== 'atrums' ? this.drill.shots : Infinity;
      }
    }
    this.playing = playing.flatMap((p) => p.shooters);
    const token = this._token;
    if (this.drill.start === 'signals') {
      this._set('count');
      this.audio.countdown(this.session.settings.countdownFrom, {
        isCancelled: () => token !== this._token,
        onTick: (n) => this.playing.forEach((s) => s.showCountdown(n)),
        onFire: () => { if (token === this._token) { this._open(); this._signal(false); } }
      });
      return;
    }
    this._open();
    if (this.drill.start === 'uzreiz') { this.audio.countBeep(true); this._signal(false); return; }
    this.playing.forEach((s) => { s.countLabel = null; s.render(); });
    this._set('wait', { key: remembers(this.drill) ? 'drill.remember' : 'drill.wait' });
    this.audio.say?.('ready');
    const [from, to] = remembers(this.drill) ? MEMORY_DELAY : DELAY;
    this._later(from + this.random() * (to - from), () => this._signal(true));
  }

  _open() {
    this.playing.forEach((s) => s.goLive());
    this.liveAt = performance.now();
    this.signalAt = null;
  }

  _signal(announce) {
    if (this._interrupted()) return;
    const token = this._token;
    if (this.phase === 'wait') this._read(); // tas, kas reģistrēts līdz šim brīdim, ir pirms signāla
    if (token !== this._token) return;
    this.signalAt = performance.now();
    this.delay = announce ? (this.signalAt - this.liveAt) / 1000 : 0;
    if (announce) {
      this.audio.countBeep(true);
      this.playing.forEach((s) => { if (!s.isLive) return; s.countLabel = 'fire'; s.render(); setTimeout(() => { if (s.countLabel === 'fire') { s.countLabel = null; s.render(); } }, 900); });
    }
    this._set('go');
  }

  // Kamera pazuda vai lapa paslēpta: kārtu sāk no jauna ar „Sākt”.
  _interrupted() {
    if (isCourse(this.drill) && this.phase === 'go') return this._courseGap();
    if (!this.playing.some((s) => s.isPaused || s.camera.error)) return false;
    this._fail('drill.interrupted');
    return true;
  }

  // ---------- Trase: pārrāvums kādā stacijā ----------
  // Logi, kuros tagad jāšauj: individuāli tās stacijas logs, kura notiek; nodarbībā dalībnieka logs.
  get needed() {
    return this.players.flatMap((p) => (this.lesson ? p.shooters : [p.shooters[this.drill.parts[p.result ? p.result.active : 0]?.window]])).filter((s) => s && this.playing.includes(s) && !s.isDone);
  }
  get canGo() { return this.phase === 'hold' ? this.needed.every(ready) : this.isReady; }

  // Pazudusi kamera aptur trasi tikai tad, ja tajā stacijā tagad jāšauj. Citā stacijā logs gaida un pats atsākas.
  _courseGap() {
    const broken = (s) => s.isPaused || !!s.camera.error;
    this._sleepers();
    if (this.needed.some(broken)) { this._hold(); return true; }
    this.playing.filter((s) => s.isPaused && ready(s)).forEach((s) => this._wake(s));
    return false;
  }
  // Loga pulkstenis pauzē stāv, trases pulkstenis iet: starpību pieskaita loga nākamajam šāvienam.
  _sleepers() { this.playing.filter((s) => s.isPaused && !this.asleep.has(s)).forEach((s) => this.asleep.set(s, { at: s._pausedAt, held: this.heldMs })); }
  _wake(s) {
    const { at, held } = this.asleep.get(s), ms = performance.now() - at - (this.heldMs - held);
    s.resume();
    if (s.isPaused) return;
    this.asleep.delete(s);
    this.skews.set(s, [...(this.skews.get(s) || []), { n: s.shots.length, s: ms / 1000 }]);
  }
  _hold() {
    this.heldAt = performance.now();
    this.playing.forEach((s) => s.pause());
    this._sleepers();
    this.audio.wrong?.();
    this._set('hold', { key: 'trase.hold' });
  }
  // „Turpināt”: pauzes laiku trasei nepieskaita.
  _resume() {
    if (!this.canGo) { this.onChange(); return false; }
    const ms = performance.now() - this.heldAt;
    this.signalAt += ms;
    this.heldMs += ms;
    this.playing.filter((s) => s.isPaused && ready(s)).forEach((s) => this._wake(s));
    this.audio.countBeep(true);
    this._set('go');
    return true;
  }

  // Dalībnieka šāvieni šajā kārtā; loga laiki ir starplaiki, šeit — sekundes kopš signāla.
  _shotsOf(p) {
    const list = [];
    for (const s of p.shooters) {
      let at = 0;
      // Nodarbībā dalībnieka mērķus numurē pēc kārtas: 1, 2, 3, lai kādi mērķi būtu pozīcijā.
      const own = this.lesson && this.targets > 1 ? [s.targetIndex, ...s.extras.map((e) => e.index)].sort((a, b) => a - b) : null;
      const mixed = this.lesson && this.drill.parts ? ownTargets(s) : null;
      const skews = this.skews.get(s) || [];
      for (const [k, x] of s.shots.entries()) {
        at += (x.time || 0) + skews.reduce((sum, w) => sum + (w.n === k ? w.s : 0), 0);
        if (mixed) { list.push(this._mixedShot(s, x, mixed, at)); continue; }
        // Jauktajā vingrinājumā katram logam sava lapa; mērķi numurē pēc logiem.
        const sheet = this.drill.parts ? s.sheet : this.drill.sheet && sheetById(this.drill.sheet);
        list.push({ ...(sheet ? zoneInfo(sheet, x.u, x.v) : {}), u: x.u, v: x.v, score: x.score, trace: x.trace, target: this.drill.parts ? p.shooters.indexOf(s) + 1 : own ? own.indexOf((x.target || s.targetIndex + 1) - 1) + 1 : s.targetIndex + 1, mark: x.target || s.targetIndex + 1, t: at - (this.delay || 0) });
      }
    }
    return list.sort((a, b) => a.t - b.t);
  }

  // Jauktais nodarbībā: vienā logā vairākas lapas, tāpēc punktus nosaka pēc tās lapas, kurā trāpīts.
  _mixedShot(s, x, own, at) {
    const w = own.indexOf((x.target || s.targetIndex + 1) - 1), id = sheetIdOf(this.drill, w), sheet = id ? sheetById(id) : null;
    const score = x.own ??= sheet ? zoneAt(sheet, x.u, x.v)?.score || 0 : scoreOf(x.u, x.v, this.session.settings);
    return { shot: x, ...(sheet ? zoneInfo(sheet, x.u, x.v) : {}), u: x.u, v: x.v, score, trace: x.trace, target: w + 1, mark: own[w] + 1, t: at - (this.delay || 0) };
  }

  // Logā redzamie punkti ir tie paši, ko ieskaita daļa; neieskaitītam šāvienam 0.
  _showMixed(p) {
    const given = new Map(p.result.shots.map((x) => [x.shot, x.score]));
    p.shots.forEach((x) => { x.shot.score = given.get(x.shot) || 0; });
    p.shooters[0]._refreshScore();
  }

  _read() {
    const aspect = TARGET_CONFIG.targetAspect;
    if (this.phase === 'wait') {
      const early = this.alive.find((i) => !this.forfeit.has(i) && this.players[i].shooters.some((s) => s.shots.length));
      if (early !== undefined) this._falseStart(early);
      return;
    }
    if (this.phase !== 'go') return;
    const now = (performance.now() - this.signalAt) / 1000;
    const ctx = { ...this.plan, now, aspect, widthCm: this.session.settings.calibrationWidthCm };
    let changed = false;
    for (const i of this.alive) {
      if (this.forfeit.has(i)) continue;
      const p = this.players[i];
      const shots = this._shotsOf(p);
      // Jauktajā daļa var beigties arī bez šāviena: ar savu laika limitu.
      const expired = p.result?.parts?.some((x) => x.state === 'now' && now >= x.until);
      if (p.result && shots.length === p.shots.length && !expired) continue;
      const before = p.result?.active;
      p.shots = shots;
      p.result = result(this.drill, shots, ctx);
      if (this.drill.parts && this.lesson) this._showMixed(p);
      if (this.drill.parts) this._closeParts(p, before);
      if (finished(this.drill, p.result)) p.shooters.forEach((s) => end(s));
      changed = true;
    }
    const playing = this.alive.filter((i) => !this.forfeit.has(i)).map((i) => this.players[i]);
    const late = this.drill.timeLimit !== null && now > this.drill.timeLimit;
    const all = playing.every((p) => p.result && finished(this.drill, p.result));
    const first = firstWins(this.drill) && playing.some((p) => p.result?.done);
    if (late || all || first) this._endRound(ctx);
    else if (changed) this.onChange();
  }

  // Jauktais: logu, kura visas daļas beigušās, aptur; pēc kārtas nākamo daļu piesaka ar signālu.
  _closeParts(p, before) {
    const { parts, active } = p.result;
    // Nodarbībā visas daļas ir vienā logā, un dalībnieki ir katrs savā daļā.
    if (!this.lesson) p.shooters.forEach((s, w) => { if (this.drill.parts.every((x, i) => x.window !== w || parts[i].end !== null)) end(s); });
    if (before >= 0 && active >= 0 && active !== before && this.players.length === 1) this.audio.countBeep(true);
  }

  // Pirmais priekšlaicīgais šāviens sāk kārtu no jauna; atkārtotu neieskaita un kārtu šis dalībnieks zaudē.
  _falseStart(i) {
    const name = this.players[i].name;
    if (!this.warned.has(i)) {
      this.warned.add(i);
      this._halt();
      this.audio.wrong?.();
      this._set('between', { key: 'drill.early', params: { name } });
      this._later(PAUSE_MS, () => this._arm());
      return;
    }
    this.forfeit.add(i);
    this.players[i].shooters.forEach((s) => end(s));
    this.audio.wrong?.();
    this.note = { key: 'drill.earlyAgain', params: { name } };
    if (this.alive.every((n) => this.forfeit.has(n))) this._endRound({ ...this.plan, aspect: TARGET_CONFIG.targetAspect, widthCm: this.session.settings.calibrationWidthCm });
    else this.onChange();
  }

  _endRound(ctx) {
    this.playing.forEach((s) => end(s));
    this._token += 1;
    for (const i of this.alive) {
      const p = this.players[i];
      if (this.forfeit.has(i)) p.shots = [];
      p.result = result(this.drill, p.shots, ctx);
      p.all.push(...p.result.shots);
    }
    const d = this.drill;
    if (d.knockout) return this._endKnockout();
    if (d.rounds) {
      this.rounds.push(this.players.map((p) => ruleOf(d).roundTime(p.result)));
      if (this.round < d.rounds) return this._next();
      const standings = reactionStandings(this.rounds, this.players.length);
      return this._finish({ standings, winner: this.players.length > 1 ? reactionWinner(standings) : null });
    }
    return this._finish({ winner: this.players.length > 1 ? winner(d, this.players.map((p) => p.result)) : null });
  }

  _endKnockout() {
    const alive = this.alive;
    const shots = {};
    alive.forEach((i) => { shots[i] = this.players[i].result.shots[0]; });
    const loser = knockoutLoser(alive, shots);
    this.rounds.push({ shots: this.players.map((p, i) => (alive.includes(i) ? shots[i] || null : undefined)), loser });
    if (loser !== null) this.players[loser].out = true;
    if (this.alive.length === 1) return this._finish({ winner: this.alive[0] });
    const idle = this.rounds.slice(-IDLE_ROUNDS);
    if (idle.length === IDLE_ROUNDS && idle.every((r) => r.shots.every((s) => !s))) return this._finish({ winner: null });
    return this._next(loser === null ? { key: 'drill.extra' } : { key: 'drill.dropped', params: { name: this.players[loser].name } });
  }

  _next(note) {
    this.round += 1;
    this.warned = new Set();
    this._set('between', note || { key: 'drill.roundDone' });
    this._later(PAUSE_MS, () => this._arm());
  }

  _finish(extra) {
    this.audio.say?.('done');
    this.summary = { drill: this.drill, plan: this.plan, rounds: this.rounds, players: this.players, ...extra };
    this._set('done');
    this.onDone(this.summary);
  }

  _loop() {
    this._frame = requestAnimationFrame(() => this._loop());
    if (this.phase !== 'wait' && this.phase !== 'go') return;
    if (!this._interrupted()) this._read();
  }

  dispose() {
    this._token += 1;
    cancelAnimationFrame(this._frame);
    this.phase = 'ready';
  }
}
