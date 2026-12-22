// Izglītības uzdevumu loģika bez ekrāna: sagatavo uzdevumu, pārbauda atbildi un paskaidro to.
// rnd ir gadījumskaitļu avots (0..1), lai testi var atkārtot vienu un to pašu uzdevumu.
import { t, getLang } from '../i18n.js';
import { QUESTIONS } from './questions.js';

export const LEVELS = [1, 2, 3];
export const SHAPES = ['circle', 'triangle', 'square', 'diamond', 'star', 'plus', 'hexagon', 'ring', 'arrow'];

const int = (rnd, lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
const sum = (list) => list.reduce((a, b) => a + b, 0);
const same = (a, b) => a.x === b.x && a.y === b.y;
const minus = (n) => String(n).replace('-', '−');
export const shuffle = (list, rnd) => {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) { const j = int(rnd, 0, i); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
// Latviešu pierakstā koordinātas atdala semikols, jo komats ir decimālzīme.
export const pointText = (p) => `(${minus(p.x)}${getLang() === 'lv' ? ';' : ','} ${minus(p.y)})`;
const pick = (v) => (Array.isArray(v) ? v[getLang() === 'lv' ? 0 : 1] : v);

/* ---------- U1. Izrēķini un trāpi ---------- */
// Vieta mērķī (-1..1) -> gredzens 1..10; ārpus mērķa 0.
export const ringAt = (x, y) => { const r = Math.hypot(x, y); return r >= 1 ? 0 : 10 - Math.floor(r * 10); };
export const ringValue = (p, ring) => (p.double && ring >= 7 ? ring * 2 : ring);

export function sumSolutions(p, limit = 3) {
  const rings = Array.from({ length: 10 }, (_, i) => 10 - i).filter((r) => r !== p.banned);
  const out = [];
  const walk = (from, chosen, left) => {
    if (out.length >= 60) return;
    if (chosen.length === p.taps) { if (left === 0) out.push(chosen); return; }
    for (let i = from; i < rings.length; i++) {
      const v = ringValue(p, rings[i]);
      if (v <= left) walk(i, [...chosen, rings[i]], left - v);
    }
  };
  walk(0, [], p.goal);
  // Vienmērīgi izraugās dažādus, nevis trīs gandrīz vienādus.
  const step = Math.max(1, Math.floor(out.length / limit));
  return out.filter((_, i) => i % step === 0).slice(0, limit);
}
const sumText = (p, rings) => rings.map((r) => ringValue(p, r)).join(' + ');

const add = {
  id: 'add', board: 'target',
  make(level, rnd) {
    const p = { taps: level === 3 ? 4 : level === 1 ? int(rnd, 2, 3) : 3, banned: level === 2 ? int(rnd, 5, 10) : 0, double: level === 3 };
    let rings;
    do {
      rings = Array.from({ length: p.taps }, () => int(rnd, level === 1 ? 2 : 3, 10));
      p.goal = sum(rings.map((r) => ringValue(p, r)));
    } while (rings.includes(p.banned) || (level === 1 && p.goal > 20) || new Set(rings).size === 1);
    return p;
  },
  ask: (p) => t('edu.add.ask', { goal: p.goal, n: p.taps })
    + (p.banned ? ` ${t('edu.add.banned', { ring: p.banned })}` : '') + (p.double ? ` ${t('edu.add.double')}` : ''),
  full: (p, input) => input.length === p.taps,
  total: (p, input) => sum(input.map((s) => ringValue(p, s.ring))),
  check: (p, input) => add.total(p, input) === p.goal && input.every((s) => s.ring !== p.banned),
  retry(p, input) {
    const diff = p.goal - add.total(p, input);
    return t(diff > 0 ? 'edu.add.less' : 'edu.add.more', { got: add.total(p, input), d: Math.abs(diff) });
  },
  // Nosauc gredzenu, ar kuru no pašreizējās izvēles vēl var sasniegt summu.
  hint(p, input) {
    const [next] = sumSolutions({ ...p, goal: p.goal - add.total(p, input), taps: p.taps - input.length }, 1);
    return next?.length ? t('edu.add.hint', { ring: next[0] }) : t('edu.add.hintUndo');
  },
  explain(p, input) {
    const mine = input.length ? input.map((s) => s.ring).sort((a, b) => b - a).join() : '';
    const right = add.full(p, input) && add.check(p, input);
    const others = sumSolutions(p, 4).filter((r) => r.join() !== mine).slice(0, 3).map((r) => sumText(p, r));
    if (!others.length) return t('edu.add.only');
    return t(right ? 'edu.add.others' : 'edu.add.solutions', { list: others.join('; ') });
  }
};

/* ---------- U2. Koordinātas ---------- */
const coord = {
  id: 'coord', board: 'grid',
  make(level, rnd) {
    const [min, max] = level === 1 ? [0, 10] : level === 2 ? [-5, 5] : [-6, 6];
    const one = () => ({ x: int(rnd, min, max), y: int(rnd, min, max) });
    let goal, start;
    // Izvairās no punktiem, kur x = y: tur samainītas koordinātas paliktu nepamanītas.
    do { goal = one(); } while (goal.x === goal.y || (level === 2 && goal.x >= 0 && goal.y >= 0) || goal.x === 0 || goal.y === 0);
    if (level === 3) do { start = one(); } while (start.x === goal.x || start.y === goal.y);
    return { min, max, goal, start };
  },
  ask(p) {
    if (!p.start) return t('edu.coord.ask', { p: pointText(p.goal) });
    const dx = p.goal.x - p.start.x, dy = p.goal.y - p.start.y;
    return t('edu.coord.move', {
      p: pointText(p.start), dx: Math.abs(dx), dy: Math.abs(dy),
      h: t(dx > 0 ? 'edu.right' : 'edu.left'), v: t(dy > 0 ? 'edu.up' : 'edu.down')
    });
  },
  full: (p, input) => input.length === 1,
  check: (p, input) => same(input[0], p.goal),
  retry(p, input) {
    const swapped = input[0].x === p.goal.y && input[0].y === p.goal.x;
    return t(swapped ? 'edu.coord.swapped' : 'edu.coord.wrong', { p: pointText(input[0]) });
  },
  hint: (p) => t(p.start ? 'edu.coord.hintMove' : 'edu.coord.hint', { x: minus(p.goal.x) }),
  explain(p) {
    if (!p.start) return t('edu.coord.explain', { p: pointText(p.goal), x: minus(p.goal.x), y: minus(p.goal.y) });
    const step = (d) => (d < 0 ? `− ${-d}` : `+ ${d}`);
    return `x: ${minus(p.start.x)} ${step(p.goal.x - p.start.x)} = ${minus(p.goal.x)}. y: ${minus(p.start.y)} ${step(p.goal.y - p.start.y)} = ${minus(p.goal.y)}.`;
  }
};

/* ---------- U3. Vidējais un izkliede ---------- */
const avg = (list) => ({ x: sum(list.map((q) => q.x)) / list.length, y: sum(list.map((q) => q.y)) / list.length });
// Vidējais attālums līdz grupas vidējam punktam.
export const spread = (list) => { const m = avg(list); return sum(list.map((q) => Math.hypot(q.x - m.x, q.y - m.y))) / list.length; };
export const offset = (list) => { const m = avg(list); return Math.hypot(m.x, m.y); };

function cluster(rnd, away, wide) {
  const a = rnd() * Math.PI * 2;
  return Array.from({ length: 5 }, (_, i) => {
    const b = (i / 5) * Math.PI * 2 + rnd() * 0.6, r = wide * (0.75 + rnd() * 0.25);
    return { x: Math.cos(a) * away + Math.cos(b) * r, y: Math.sin(a) * away + Math.sin(b) * r };
  });
}

const mean = {
  id: 'mean', board: (level) => (level === 3 ? 'pair' : 'grid'),
  make(level, rnd) {
    if (level === 3) {
      // Viena grupa ir cieši kopā, bet nobīdīta; otra ap centru, bet izkliedēta.
      const groups = shuffle([cluster(rnd, 0.55, 0.13), cluster(rnd, 0.06, 0.42)], rnd);
      const by = rnd() < 0.5 ? 'spread' : 'offset';
      const measure = by === 'spread' ? spread : offset;
      return { groups, by, goal: measure(groups[0]) < measure(groups[1]) ? 0 : 1, single: true };
    }
    const n = level === 1 ? 3 : 4;
    let points, goal;
    do {
      points = Array.from({ length: n }, () => ({ x: int(rnd, 0, 10), y: level === 1 ? 0 : int(rnd, 0, 10) }));
      goal = avg(points);
    } while (!Number.isInteger(goal.x) || !Number.isInteger(goal.y) || new Set(points.map((q) => `${q.x},${q.y}`)).size < n
      || (level === 1 && points.some((q) => q.x === goal.x)) || points.some((q) => same(q, goal)));
    return { min: 0, max: 10, line: level === 1, points, goal };
  },
  ask: (p) => (p.single ? t(p.by === 'spread' ? 'edu.mean.askSpread' : 'edu.mean.askOffset') : t(p.line ? 'edu.mean.askLine' : 'edu.mean.ask')),
  full: (p, input) => input.length === 1,
  check: (p, input) => (p.single ? input[0] === p.goal : same(input[0], p.goal)),
  retry: (p, input) => t('edu.mean.wrong', { p: p.line ? minus(input[0].x) : pointText(input[0]) }),
  hint(p) {
    if (p.single) return t(p.by === 'spread' ? 'edu.mean.hintSpread' : 'edu.mean.hintOffset');
    const all = (k) => sum(p.points.map((q) => q[k]));
    return t(p.line ? 'edu.mean.hintLine' : 'edu.mean.hint', { x: all('x'), y: all('y'), n: p.points.length });
  },
  explain(p) {
    if (p.single) return t(p.by === 'spread' ? 'edu.mean.explainSpread' : 'edu.mean.explainOffset', { g: 'AB'[p.goal] });
    const sign = getLang() === 'lv' ? ':' : '÷';
    const calc = (k) => `(${p.points.map((q) => q[k]).join(' + ')}) ${sign} ${p.points.length} = ${p.goal[k]}`;
    return p.line ? calc('x') : `x: ${calc('x')}. y: ${calc('y')}.`;
  }
};

/* ---------- U4. Reakcijas laiks ---------- */
const react = {
  id: 'react', board: 'react', timed: false,
  make: (level, rnd) => ({
    level,
    wait: 1500 + rnd() * 2500,
    // 2. līmenī pirms īstās zīmes var parādīties viltus zīme.
    decoys: level === 2 ? Array.from({ length: int(rnd, 0, 2) }, () => 900 + rnd() * 1200) : [],
    cell: level === 3 ? int(rnd, 0, 8) : 0
  }),
  ask: (p) => t(['edu.react.ask1', 'edu.react.ask2', 'edu.react.ask3'][p.level - 1]),
  full: (p, input) => input.length === 1,
  check: () => true,
  explain: (p, input) => t('edu.react.explain', { ms: input[0] })
};

/* ---------- U5. Atbilžu lauki ---------- */
const quiz = {
  id: 'quiz', board: 'fields',
  // shared.pool: jautājumi, kas šajā spēlē vēl nav bijuši (visām grupām kopīgi); kad beidzas, sāk no jauna.
  make(level, rnd, ctx) {
    const { shared } = ctx;
    if (!shared.pool?.length) shared.pool = shuffle(shared.own || QUESTIONS[level], rnd);
    const item = shared.pool.pop();
    return { item, options: shuffle(item.answers.map((_, i) => i), rnd), single: item.answers.length === 2 };
  },
  ask: (p) => pick(p.item.ask),
  option: (p, i) => pick(p.item.answers[p.options[i]]),
  full: (p, input) => input.length === 1,
  check: (p, input) => p.options[input[0]] === 0,
  // Padoms izslēdz nepareizās atbildes, atstājot divas.
  hint: () => t('edu.quiz.hint'),
  dropped: (p) => p.options.map((v, i) => [v, i]).filter(([v]) => v !== 0).slice(1).map(([, i]) => i),
  retry: (p, input) => t('edu.quiz.wrong', { a: quiz.option(p, input[0]) }),
  explain: (p) => `${t('edu.quiz.right', { a: pick(p.item.answers[0]) })}\n${pick(p.item.why)}`.trim()
};

/* ---------- U6. Secība ---------- */
const memory = {
  id: 'memory', board: 'memory', timed: false,
  // Garums aug, kad grupai izdodas, un samazinās, kad neizdodas.
  make(level, rnd, ctx) {
    const fields = [4, 6, 9][level - 1];
    const length = Math.max(2, Math.min(12, ctx.length ?? level + 2));
    const seq = [];
    while (seq.length < length) { const s = int(rnd, 0, fields - 1); if (s !== seq.at(-1)) seq.push(s); }
    return { fields, seq, pace: [750, 620, 500][level - 1], single: true };
  },
  ask: (p) => t('edu.memory.ask', { n: p.seq.length }),
  full: (p, input) => input.length === p.seq.length,
  check: (p, input) => p.seq.every((s, i) => s === input[i]),
  explain: (p) => t('edu.memory.explain', { list: p.seq.map((s) => t(`shape.${SHAPES[s]}`)).join(' → ') }),
  after(ctx, ok, p) { ctx.length = p.seq.length + (ok ? 1 : -1); }
};

export const TASKS = { add, coord, mean, react, quiz, memory };
export const TASK_IDS = Object.keys(TASKS);
export const boardOf = (task, level) => (typeof task.board === 'function' ? task.board(level) : task.board);
