// Projektora mērķu spēles noteikumi: tikai dati un tīras funkcijas (bez ekrāna un kameras).
// Jaunu veidu pievieno kā ierakstu TYPES: plāksnes, spēlētāju skaits un laika ierobežojums.
export const STAGE = { w: 1600, h: 900 };
export const PLATE_R = 58;
export const SWING_MS = 450;
export const COUNTDOWN_MS = 3000;

const ROWS = [180, 302, 424, 546, 668, 790];
const OFFSET = 270;
export const plateX = (side) => STAGE.w / 2 + (side ? OFFSET : -OFFSET);
export const plateY = (row) => ROWS[row];

export const TYPES = {
  // Duelis ar pagriežamām plāksnēm: divatā katrs šauj savas puses plāksnes, trāpītā pārlec pretiniekam.
  tree: { players: [1, 2], sides: [0, 1, 0, 1, 0, 1], limitMs: 60000 }
};

export function createRound(typeId = 'tree', players = 1) {
  return {
    type: typeId, players, phase: 'idle', startAt: 0, endAt: 0, winner: null, lastHit: null,
    shots: [], // katra ieskaitītā šāviena vieta pārskatam pēc spēles
    plates: TYPES[typeId].sides.map((side, row) => ({ row, side, from: side, down: false, swingAt: -1e12 })),
    stats: Array.from({ length: players }, () => ({ shots: 0, hits: 0, times: [] }))
  };
}

export function startRound(state, now) {
  Object.assign(state, createRound(state.type, state.players), { phase: 'countdown', startAt: now + COUNTDOWN_MS });
}

// Spēlētājs pēc ekrāna puses: kamera divus lāzerus neatšķir.
export const shooterAt = (state, x) => (state.players === 2 && x >= STAGE.w / 2 ? 1 : 0);
export const platesLeft = (state, player) => state.plates.filter((p) => (state.players === 2 ? p.side === player : !p.down)).length;

function finish(state, now, winner) {
  state.phase = 'done';
  state.endAt = now;
  state.winner = winner;
}

export function tick(state, now) {
  if (state.phase === 'countdown' && now >= state.startAt) state.phase = 'live';
  const limit = TYPES[state.type].limitMs;
  if (state.phase === 'live' && now - state.startAt >= limit) {
    let winner = null;
    if (state.players === 2) {
      const [a, b] = [platesLeft(state, 0), platesLeft(state, 1)];
      winner = a === b ? -1 : a < b ? 0 : 1;
    }
    finish(state, state.startAt + limit, winner);
  }
}

// Punkts skatuves koordinātēs. Atgriež 'hit', 'miss' vai null (šāviens neskaitās).
export function shoot(state, x, y, now) {
  tick(state, now);
  state.lastHit = { x, y, at: now };
  if (state.phase !== 'live') return null;
  const player = shooterAt(state, x);
  const stats = state.stats[player];
  stats.shots += 1;
  const plate = state.plates.find((p) => !p.down && now - p.swingAt >= SWING_MS
    && (state.players === 1 || p.side === player)
    && Math.hypot(x - plateX(p.side), y - plateY(p.row)) <= PLATE_R);
  state.shots.push({ x, y, at: now - state.startAt, player, hit: !!plate });
  if (!plate) return 'miss';
  stats.hits += 1;
  stats.times.push(now - state.startAt);
  plate.swingAt = now;
  plate.from = plate.side;
  if (state.players === 2) {
    plate.side = 1 - plate.side;
    if (!platesLeft(state, player)) finish(state, now, player);
  } else {
    plate.down = true;
    if (!platesLeft(state, 0)) finish(state, now, 0);
  }
  return 'hit';
}
