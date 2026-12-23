// Izglītības režīms: sākuma šūnas, uzdevuma gaita grupām pēc kārtas un kopsavilkums.
// Nelieto ne kameru, ne OpenCV.js, ne internetu. Rezultātus nesaglabā.
import { el, markChoice, onChoice } from '../dom.js';
import { t, put, putRaw, onLang, num } from '../i18n.js';
import { audio } from '../audio.js';
import { confirmAction, dialogOpen } from '../ui.js';
import { SHOOTER_COLORS } from '../shooter.js';
import { TASKS, TASK_IDS, boardOf } from './tasks.js';
import { makeBoard } from './boards.js';
import { DEMOS, aboutOf, playItems } from './library.js';

const STEPS = ['task', 'groups', 'level', 'time'];
const DEFAULTS = { task: 'add', groups: 1, rounds: 5, level: 1, time: 0, activity: '' };
const POINTS = { clean: 2, helped: 1 }; // ar pirmo reizi; ar padomu vai otro mēģinājumu

const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

export class Education {
  // saved: saglabātās izvēles; library: skolotāja aktivitātes; screen(name): ekrānu maiņa; awake(on): ekrāns nedziest.
  constructor({ saved, library, store, screen, awake, random = Math.random }) {
    Object.assign(this, { saved, library, store, screen, awake, random });
    this.set = saved.edu = { ...DEFAULTS, ...saved.edu };
    this.game = null;
    this._moveOwn();
    library.onChange(() => this.sync());
    this._wireSetup();
    this._wireGame();
    this.open('task');
    this.sync();
    onLang(() => { this.sync(); if (this.game) this.render(); });
  }

  get playing() { return !!this.game; }
  // Vai, aizejot, pazustu iesākts darbs.
  get busy() { return !!this.game && this.game.phase !== 'summary' && (this.game.turn > 0 || this.game.input.length > 0); }

  // Izvēlētā skolotāja aktivitāte vai null, ja izvēlēts demonstrācijas uzdevums.
  get activity() { return this.set.activity ? this.library.get(this.set.activity) : null; }

  // 0.16.0 ierakstītie jautājumi pirmajā palaišanā kļūst par aktivitāti bibliotēkā.
  _moveOwn() {
    const s = this.set;
    if (!s.own || s.ownMoved) return;
    const id = this.library.adoptOwn(s.own);
    if (!id) return;
    s.ownMoved = true;
    if (s.task === 'quiz') s.activity = id;
  }

  // Bibliotēkā izvēlētā aktivitāte ar tās grūtību, laiku un uzdevumu skaitu.
  use(a) {
    const s = this.set;
    s.task = a.task;
    s.activity = a.demo ? '' : a.id;
    if (!a.demo) Object.assign(s, { level: a.level, time: a.time, rounds: a.rounds });
    this.open('task');
    this.sync();
  }

  /* ---------- Sākuma šūnas ---------- */
  _wireSetup() {
    const click = (node, fn) => node.addEventListener('click', () => { audio.click(); fn(); });
    document.querySelectorAll('[data-edu-cell]').forEach((b) => click(b, () => this.open(b.dataset.eduCell, true)));
    click(el('eduNextBtn'), () => this.open(STEPS[STEPS.indexOf(this.step) + 1], true));
    const pick = (id, attr, key, cast = Number) => onChoice(id, attr, (v) => { audio.click(); this.set[key] = cast(v); this.sync(); });
    onChoice('eduTaskChooser', 'task', (v) => { audio.click(); this.use(DEMOS.find((d) => d.task === v)); });
    click(el('eduChosenClear'), () => { this.set.activity = ''; this.sync(); el('eduTaskChooser').querySelector('.on').focus(); });
    pick('eduGroupChooser', 'n', 'groups');
    pick('eduRoundChooser', 'n', 'rounds');
    pick('eduLevelChooser', 'n', 'level');
    pick('eduTimeChooser', 'n', 'time');

    click(el('eduGoBtn'), () => this.start());
  }

  open(step, focus = false) {
    this.step = step;
    document.querySelectorAll('[data-edu-cell]').forEach((b) => {
      const on = b.dataset.eduCell === step;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    for (const p of STEPS) document.querySelector(`[data-edu-pane="${p}"]`).classList.toggle('hidden', p !== step);
    const i = STEPS.indexOf(step);
    putRaw(el('eduDetailNo'), String(i + 1));
    put(el('eduDetailTitle'), `edu.cell.${step}`);
    this._renderNext();
    if (!focus) return;
    const detail = el('eduDetail');
    detail.focus({ preventScroll: true });
    if (detail.getBoundingClientRect().bottom > window.innerHeight) detail.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }

  _renderNext() {
    const next = STEPS[STEPS.indexOf(this.step) + 1];
    el('eduNextBtn').classList.toggle('hidden', !next);
    if (next) put(el('eduNextLabel'), 'setup.next', { name: t(`edu.cell.${next}`) });
  }

  sync() {
    const s = this.set, a = this.activity, task = TASKS[s.task];
    if (!a) s.activity = ''; // izdzēsta šeit vai citā cilnē
    const usesOwn = !!a?.questions;
    const timed = task.timed !== false;
    markChoice(el('eduTaskChooser'), 'task', a ? '' : s.task);
    markChoice(el('eduGroupChooser'), 'n', s.groups);
    this._choice('eduRoundChooser', s.rounds, String(s.rounds));
    markChoice(el('eduLevelChooser'), 'n', s.level);
    this._choice('eduTimeChooser', s.time, t('edu.sec', { n: s.time }));
    el('eduLevelChooser').querySelectorAll('button').forEach((b) => { b.disabled = usesOwn; });
    el('eduTimeChooser').querySelectorAll('button').forEach((b) => { b.disabled = !timed; });

    el('eduChosen').classList.toggle('hidden', !a);
    if (a) {
      putRaw(el('eduChosenTitle'), a.title);
      if (aboutOf(a)) putRaw(el('eduChosenAbout'), aboutOf(a)); else if (a.questions) put(el('eduChosenAbout'), 'lib.questions', { n: a.questions.length }); else put(el('eduChosenAbout'), `about.${a.task}`);
    }
    el('eduTaskAbout').classList.toggle('hidden', !!a);
    put(el('eduTaskAbout'), `about.${s.task}`);
    put(el('eduLevelAbout'), usesOwn ? 'edu.levelOwn' : `level.${s.task}${s.level}`);
    put(el('eduTimeAbout'), timed ? 'edu.timeHint' : 'edu.timeNone');

    const cur = (k) => document.querySelector(`[data-edu-cur="${k}"]`);
    if (a) putRaw(cur('task'), a.title); else put(cur('task'), `task.${s.task}`);
    putRaw(cur('groups'), String(s.groups));
    putRaw(cur('level'), String(s.level));
    if (timed && s.time) put(cur('time'), 'edu.sec', { n: s.time }); else put(cur('time'), 'edu.off');
    put(cur('library'), 'lib.count', { n: DEMOS.length + this.library.items.length });
    this._renderNext();
    this.store();
  }

  // Aktivitātes laiks vai skaits, kura nav gatavajās pogās, parādās kā papildu poga.
  _choice(id, value, label) {
    const box = el(id);
    box.querySelector('[data-extra]')?.remove();
    if (!box.querySelector(`[data-n="${value}"]`)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.n = value;
      b.dataset.extra = '';
      b.textContent = label;
      box.append(b);
    }
    markChoice(box, 'n', value);
  }

  /* ---------- Spēles gaita ---------- */
  _wireGame() {
    el('eduMain').addEventListener('click', () => { audio.click(); this._primary(); });
    el('eduUndo').addEventListener('click', () => { audio.click(); this._undo(); });
    el('eduHint').addEventListener('click', () => { audio.click(); this._hint(); });
    el('eduFullBtn').addEventListener('click', () => {
      audio.click();
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {});
    });
    el('eduFullBtn').classList.toggle('hidden', !document.documentElement.requestFullscreen);
    document.addEventListener('fullscreenchange', () => this._renderFull());
    // Paslēptā logā mērījums nebūtu patiess, tāpēc gaidīšanu atceļ.
    document.addEventListener('visibilitychange', () => {
      const g = this.game;
      if (document.hidden && g?.phase === 'react' && g.board.cancel()) { g.phase = 'ready'; g.note = { key: 'edu.react.hidden', kind: 'warn' }; this.render(); }
    });
    this.clock = setInterval(() => this._tick(), 200);
  }

  start() {
    const s = this.set, a = this.activity;
    const shared = { own: (a && playItems(a)) || null };
    this.game = {
      id: s.task, title: a?.title, task: TASKS[s.task], level: s.level, rounds: s.rounds,
      time: TASKS[s.task].timed === false ? 0 : s.time,
      groups: Array.from({ length: s.groups }, () => ({ points: 0, turns: [], ctx: { shared } })),
      turn: -1, input: [], phase: 'ready'
    };
    this.awake(true);
    this.screen('edu');
    this._renderFull();
    this._next();
  }

  // Beidz uzdevumu bez jautājuma; par apstiprinājumu rūpējas leave().
  stop() {
    this.game?.board?.cancel?.();
    this.game = null;
    this.awake(false);
    el('eduBoard').replaceChildren();
  }

  async leave() {
    if (this.busy && !(await confirmAction({ title: 'edu.leaveTitle', text: 'edu.leaveText', ok: 'edu.leaveOk' }))) return false;
    this.stop();
    return true;
  }

  get group() { const g = this.game; return g.turn % g.groups.length; }

  _next() {
    const g = this.game;
    g.turn += 1;
    if (g.turn >= g.groups.length * g.rounds) { this._summary(); return; }
    this._deal();
  }

  _deal() {
    const g = this.game;
    const kind = boardOf(g.task, g.level);
    g.problem = g.task.make(g.level, this.random, g.groups[this.group].ctx);
    Object.assign(g, { input: [], hint: false, tries: 0, ok: false, note: null, points: 0, left: g.time * 1000 });
    // Reakcijai un secībai grupa pati saka, kad ir gatava.
    g.phase = kind === 'react' || kind === 'memory' ? 'ready' : 'input';
    this._mount(kind);
    window.scrollTo(0, 0);
    if (g.phase === 'ready') el('eduMain').focus({ preventScroll: true }); else g.board.focus();
  }

  _mount(kind) {
    const g = this.game;
    g.kind = kind;
    g.board?.cancel?.();
    g.board = makeBoard(kind, g.problem, {
      onInput: (v) => this._input(v),
      onEarly: () => { audio.wrong(); g.phase = 'ready'; g.note = { key: 'edu.react.early', kind: 'warn' }; this.render(); el('eduMain').focus({ preventScroll: true }); },
      onUndo: () => this._undo(),
      say: (text) => { el('eduSay').textContent = text; }
    });
    el('eduBoard').dataset.kind = kind;
    el('eduBoard').replaceChildren(g.board.el);
    this.render();
  }

  _input(value) {
    const g = this.game;
    if (!g || (g.phase !== 'input' && g.phase !== 'react')) return;
    const { task, problem: p } = g;
    if (g.kind === 'target') {
      if (!value.ring) { g.note = { key: 'edu.add.outside', kind: 'warn' }; this.render(); return; }
      if (value.ring === p.banned) { audio.wrong(); g.note = { key: 'edu.add.isBanned', kind: 'warn', params: { ring: p.banned } }; this.render(); return; }
      if (task.full(p, g.input)) { g.note = { key: 'edu.add.enough', kind: 'warn' }; this.render(); return; }
      g.input.push(value);
    } else if (g.kind === 'memory') {
      g.board.flash(value, 220);
      g.input.push(value);
      const i = g.input.length - 1;
      if (g.input[i] !== p.seq[i]) { this._finish(false); return; }
      if (task.full(p, g.input)) { this._finish(true); return; }
    } else if (g.kind === 'react') {
      g.input = [value];
      this._finish(true);
      return;
    } else {
      g.input = [value]; // jauns pieskāriens pārvieto atbildi, līdz to pārbauda
    }
    g.note = null;
    audio.click();
    this.render();
  }

  _undo() {
    const g = this.game;
    if (g?.phase !== 'input' || g.kind === 'memory' || !g.input.length) return;
    g.input.pop();
    g.note = null;
    this.render();
    if (el('eduUndo').disabled) g.board.focus();
  }

  _hint() {
    const g = this.game;
    if (g.phase !== 'input' || !g.task.hint) return;
    g.hint = true;
    g.note = { text: () => g.task.hint(g.problem, g.input), kind: '' };
    // Noteiktu padomu nosaka tagad, lai tas nemainās līdz ar nākamajiem pieskārieniem.
    if (g.id === 'add') { const now = g.input.slice(); g.note.text = () => g.task.hint(g.problem, now); }
    if (g.kind === 'fields' && g.task.dropped(g.problem).includes(g.input[0])) g.input = [];
    this.render();
    if (el('eduHint').disabled) g.board.focus();
  }

  _primary() {
    const g = this.game;
    if (!g) return;
    if (g.phase === 'ready') this._begin();
    else if (g.phase === 'input') this._check();
    else if (g.phase === 'done') this._next();
    else if (g.phase === 'summary') this.start();
  }

  async _begin() {
    const g = this.game;
    g.note = null;
    if (g.kind === 'react') {
      g.phase = 'react';
      this.render();
      g.board.focus();
      g.board.begin();
      return;
    }
    g.phase = 'watch';
    const { board } = g;
    this.render();
    await board.play(() => this.game === g && g.board === board);
    if (this.game !== g || g.board !== board) return;
    g.phase = 'input';
    this.render();
    board.focus();
  }

  _check() {
    const g = this.game, { task, problem: p, input } = g;
    if (!task.full(p, input)) return;
    if (task.check(p, input)) { this._finish(true); return; }
    g.tries += 1;
    if (p.single || g.tries > 1) { this._finish(false); return; }
    // Vēl viens mēģinājums: pasaka, kas nesakrīt, bet ne atbildi.
    audio.wrong();
    const wrong = input.slice();
    g.note = { text: () => `${task.retry(p, wrong)} ${t('edu.tryAgain')}`, kind: 'warn' };
    g.input = [];
    this.render();
    g.board.focus();
  }

  _finish(ok, late = false) {
    const g = this.game, { task, problem: p } = g;
    const group = g.groups[this.group];
    Object.assign(g, { ok, late, phase: 'done', note: null });
    if (g.kind !== 'react' && ok) g.points = g.tries || g.hint ? POINTS.helped : POINTS.clean;
    group.points += g.points;
    group.turns.push({ problem: p, input: g.input.slice(), ok, late });
    task.after?.(group.ctx, ok, p);
    if (ok) audio.right(); else audio.wrong();
    this.render();
    el('eduMain').focus({ preventScroll: true });
  }

  _tick() {
    const g = this.game, now = performance.now();
    const passed = Math.min(1000, now - (this.last || now));
    this.last = now;
    if (!g?.time || g.phase !== 'input' || document.hidden || dialogOpen()) return;
    g.left -= passed;
    if (g.left <= 0) { g.left = 0; this._finish(false, true); } else this._renderClock();
  }

  _summary() {
    const g = this.game;
    g.phase = 'summary';
    g.input = [];
    g.board?.cancel?.();
    g.board = null;
    this.render();
    el('eduMain').focus({ preventScroll: true });
  }

  /* ---------- Ekrāns ---------- */
  _renderFull() {
    const on = !!document.fullscreenElement;
    put(el('eduFullLabel'), on ? 'edu.fullOff' : 'edu.fullOn');
    el('eduFullBtn').setAttribute('aria-pressed', String(on));
  }

  _renderClock() {
    const g = this.game, node = el('eduClock');
    const show = !!g?.time && (g.phase === 'input' || g.phase === 'done');
    node.classList.toggle('hidden', !show);
    if (!show) return;
    const n = Math.ceil(g.left / 1000);
    put(node, 'edu.sec', { n });
    node.classList.toggle('low', n <= 10);
  }

  render() {
    const g = this.game, summary = g.phase === 'summary', done = g.phase === 'done';
    const { task, problem: p, input } = g;
    const now = summary ? 0 : this.group;
    el('edu').style.setProperty('--sh', SHOOTER_COLORS[now]);
    el('edu').classList.toggle('is-summary', summary);

    if (summary) put(el('eduStatus'), 'edu.finished');
    else put(el('eduStatus'), 'edu.turn', { g: now + 1, n: Math.floor(g.turn / g.groups.length) + 1, of: g.rounds });
    putRaw(el('eduTitle'), `${g.title || t(`task.${g.id}`)} · ${t('edu.levelNo', { n: g.level })}`);
    el('eduAsk').textContent = summary ? t('edu.summary') : task.ask(p);

    // Vērtību lauciņi ir tikai uzdevumam, kurā saskaita.
    const boxes = el('eduBoxes');
    boxes.classList.toggle('hidden', summary || g.kind !== 'target');
    if (!summary && g.kind === 'target') {
      boxes.replaceChildren(...Array.from({ length: p.taps }, (_, i) => {
        const b = document.createElement('span');
        b.className = input[i] ? 'box' : 'box empty';
        b.textContent = input[i] ? String(task.total(p, [input[i]])) : '?';
        return b;
      }));
    }
    const progress = el('eduProgress');
    if (summary || done) putRaw(progress, '');
    else if (g.kind === 'target') {
      const got = task.total(p, input);
      if (!input.length) putRaw(progress, '');
      else if (got > p.goal) put(progress, 'edu.add.over', { got, d: got - p.goal });
      else put(progress, 'edu.add.progress', { got, d: p.goal - got, n: p.taps - input.length });
    } else if (g.phase === 'watch') put(progress, 'edu.memory.watch');
    else if (g.kind === 'memory' && g.phase === 'input') put(progress, 'edu.memory.progress', { n: input.length, of: p.seq.length });
    else putRaw(progress, '');

    this._renderNote();
    this._renderClock();
    this._renderGroups();
    this._renderButtons();
    if (summary) this._renderSummary();
    else {
      g.board.draw({ input, open: g.phase === 'input', done, ok: g.ok, hint: g.hint });
    }
  }

  _renderNote() {
    const g = this.game, verdict = el('eduVerdict'), why = el('eduWhy');
    let kind = '', text = '', more = '';
    if (g.phase === 'done') {
      kind = g.ok ? 'ok' : 'bad';
      if (g.late) text = t('edu.late');
      else if (g.kind === 'react') text = t('edu.react.done');
      else text = g.ok ? t(g.points === POINTS.clean ? 'edu.right2' : 'edu.right1') : t('edu.wrong');
      more = g.task.explain(g.problem, g.input);
    } else if (g.note) {
      ({ kind } = g.note);
      text = g.note.text ? g.note.text() : t(g.note.key, g.note.params);
    }
    verdict.className = `status ${kind}`;
    if (verdict.textContent !== text) verdict.textContent = text;
    if (why.textContent !== more) why.textContent = more;
    // Telefonā skaidrojums var būt zem laukuma.
    if (text) why.parentElement.scrollIntoView({ block: 'nearest' });
  }

  // Skaitlis pie grupas: punkti, vidējais laiks vai garākā secība.
  _result(group) {
    const { id } = this.game;
    const good = group.turns.filter((x) => x.ok);
    if (id === 'react') return good.length ? `${Math.round(mean(good.map((x) => x.input[0])))} ms` : '–';
    if (id === 'memory') return String(Math.max(0, ...good.map((x) => x.problem.seq.length)));
    return String(group.points);
  }

  _renderGroups() {
    const g = this.game;
    put(el('eduGroupsTitle'), g.id === 'react' ? 'edu.colMean' : g.id === 'memory' ? 'edu.colLongest' : 'edu.colPoints');
    el('eduGroups').replaceChildren(...g.groups.map((group, i) => {
      const li = document.createElement('li');
      li.className = 'edu-group';
      li.style.setProperty('--sh', SHOOTER_COLORS[i]);
      li.innerHTML = `<span class="badge" aria-hidden="true">${i + 1}</span><span class="edu-gname"></span><b></b>`;
      const active = g.phase !== 'summary' && i === this.group;
      if (active) li.setAttribute('aria-current', 'true');
      li.querySelector('.edu-gname').textContent = t('edu.group', { n: i + 1 });
      li.querySelector('b').textContent = this._result(group);
      return li;
    }));
  }

  _renderButtons() {
    const g = this.game, main = el('eduMain');
    const input = g.phase === 'input', summary = g.phase === 'summary';
    const free = g.kind !== 'memory' && g.kind !== 'react';
    el('eduUndo').classList.toggle('hidden', summary || !free);
    el('eduHint').classList.toggle('hidden', summary || !g.task.hint);
    el('eduUndo').disabled = !input || !g.input.length;
    el('eduHint').disabled = !input || (g.hint && g.id !== 'add') || (g.kind === 'fields' && g.problem.options.length < 3)
      || (g.id === 'add' && g.task.full(g.problem, g.input));
    const last = g.turn + 1 >= g.groups.length * g.rounds;
    put(main, { ready: 'edu.start', watch: 'edu.start', react: 'edu.start', input: 'edu.check', done: last ? 'edu.toSummary' : 'edu.next', summary: 'edu.again' }[g.phase]);
    main.disabled = g.phase === 'watch' || g.phase === 'react' || (input && !g.task.full(g.problem, g.input));
    main.classList.toggle('hidden', input && g.kind === 'memory');
  }

  _renderSummary() {
    const g = this.game, special = g.id === 'react' || g.id === 'memory';
    const box = document.createElement('div');
    box.className = 'edu-summary';
    box.tabIndex = 0; // ritināms ar tastatūru
    const add = (parent, tag, text, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; n.textContent = text; parent.append(n); return n; };
    const table = document.createElement('table');
    const head = add(add(table, 'thead', ''), 'tr', '');
    const cols = g.id === 'react' ? ['edu.colGroup', 'edu.colMean', 'edu.colBest', 'edu.colAll']
      : g.id === 'memory' ? ['edu.colGroup', 'edu.colLongest', 'edu.colRight'] : ['edu.colGroup', 'edu.colRight', 'edu.colPoints'];
    cols.forEach((c) => { add(head, 'th', t(c)).scope = 'col'; });
    const body = add(table, 'tbody', '');
    g.groups.forEach((group, i) => {
      const tr = add(body, 'tr', '');
      const th = add(tr, 'th', '');
      th.scope = 'row';
      th.style.setProperty('--sh', SHOOTER_COLORS[i]);
      add(th, 'span', String(i + 1), 'badge').setAttribute('aria-hidden', 'true');
      add(th, 'span', t('edu.group', { n: i + 1 }));
      const right = `${group.turns.filter((x) => x.ok).length} / ${group.turns.length}`;
      const ms = group.turns.map((x) => x.input[0]);
      const cells = g.id === 'react' ? [this._result(group), `${Math.min(...ms)} ms`, ms.join(', ')]
        : g.id === 'memory' ? [this._result(group), right] : [right, this._result(group)];
      cells.forEach((c) => add(tr, 'td', c));
    });
    box.append(table);
    if (g.id === 'react') add(box, 'p', t('edu.react.note'), 'hint');
    if (!special) {
      const missed = g.groups.flatMap((group, i) => group.turns.filter((x) => !x.ok).map((x) => ({ ...x, i })));
      const all = g.groups.flatMap((x) => x.turns);
      add(box, 'p', t('edu.share', { p: num((100 * (all.length - missed.length)) / all.length, 0) }));
      if (missed.length) {
        add(box, 'h3', t('edu.repeat'));
        const list = add(box, 'ul', '');
        missed.forEach((x) => {
          const li = add(list, 'li', '');
          li.style.setProperty('--sh', SHOOTER_COLORS[x.i]);
          add(li, 'span', String(x.i + 1), 'badge');
          const text = add(li, 'span', '');
          add(text, 'b', g.task.ask(x.problem));
          add(text, 'span', g.task.explain(x.problem, x.input));
        });
      } else add(box, 'p', t('edu.allRight'), 'status ok');
    }
    el('eduBoard').dataset.kind = 'summary';
    el('eduBoard').replaceChildren(box);
  }
}
