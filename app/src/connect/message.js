// Ziņas starp ierīcēm (posms 03). Tīras funkcijas bez pārlūka un tīkla.
// Viss, kas atnāk no citas ierīces, ir nedroši dati: pieņem tikai zināmus tipus un laukus ar pārbaudītām vērtībām.
export const PROTOCOL = 1;
export const MESSAGE_MAX = 32000; // zīmes

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const EVENT_ID = /^[A-Za-z0-9_-]{1,64}:\d{6,12}$/;
export const isId = (v) => typeof v === 'string' && ID.test(v);
const eventId = (v) => typeof v === 'string' && EVENT_ID.test(v);
const within = (min, max) => (v) => typeof v === 'number' && v >= min && v <= max;
const oneOf = (...list) => (v) => list.includes(v);

// Trāpījumi tāfelē: [u, v, punkti, laiks sekundēs].
export const BOARD_MAX = 60;
export const TRACE_SENT = 20; // kustības līnijas punkti vienam šāvienam
// Plašas robežas: ar „Tvert ap mērķi” trāpījums var būt tālu no lapas.
const point = (x) => Array.isArray(x) && x.length === 2 && within(-10, 10)(x[0]) && within(-10, 12)(x[1]);
// Kustības līnijas punkts: [u, v, sekundes kopš trāpījuma]; laiks vajadzīgs tādai pašai atskaņošanai kā vadītāja ekrānā.
const step = (x) => Array.isArray(x) && (x.length === 2 || (x.length === 3 && within(0, 60)(x[2]))) && point(x.slice(0, 2));
const trace = (x) => Array.isArray(x) && x.length <= TRACE_SENT && x.every(step);
const shot = (x) => Array.isArray(x) && x.length === 4 && within(-10, 10)(x[0]) && within(-10, 12)(x[1]) && within(0, 10)(x[2]) && within(0, 1e6)(x[3]);

// Nodarbības uzdevumā: kurš vingrinājums tagad un kurš pēc tā (nosaukumu telefons liek savā valodā).
const planStep = (x) => !!x && typeof x === 'object' && typeof x.ex === 'string' && x.ex.length <= 20 && Number.isInteger(x.shots) && within(0, 999)(x.shots) && typeof x.name === 'string' && x.name.length <= 60;
const planAt = (x) => planStep(x) && Number.isInteger(x.n) && Number.isInteger(x.of) && within(1, 20)(x.n) && within(1, 20)(x.of) && (x.next === null || planStep(x.next));

export const LESSON_STEPS = ['waiting', 'presence', 'approval', 'safety', 'approved', 'queued', 'next', 'goto', 'inpos', 'seated', 'leave', 'complete', 'rejected', 'excluded', 'finished'];

export const STATION_STATES = ['searching', 'ready', 'running', 'paused', 'stopped', 'error'];

// reliable: glabā rindā un sūta, līdz saņēmējs apstiprina. Pārējām svarīgs tikai jaunākais stāvoklis.
export const TYPES = {
  // u, vPos: vieta mērķa plaknē, kā dzinēja u un v. Dzinējs pieļauj nelielu iziešanu ārpus robežas.
  hit: { reliable: true, fields: { targetId: isId, u: within(-0.2, 1.2), vPos: within(-0.2, 3) } },
  status: { reliable: false, fields: { targetId: isId, state: oneOf(...STATION_STATES) } },
  // Dalībnieka telefonam: tikai viņa paša vārds, numurs un trāpījumi (pēdējie BOARD_MAX; count un total ir par visiem).
  // Nodarbības gaita dalībnieka telefonam: viņa paša solis un vieta, vadītāja ieslēgtās iespējas un ilgums.
  lesson: { reliable: false, fields: {
    targetId: isId, step: oneOf(...LESSON_STEPS), no: within(0, 9999), position: within(0, 99), positions: within(0, 99), ahead: within(0, 999), series: within(0, 99), of: within(0, 99), pass: within(0, 99), passes: within(0, 99), moved: (v) => typeof v === 'boolean',
    fullscreen: (v) => typeof v === 'boolean', awake: (v) => typeof v === 'boolean',
    // Vai telefonā pirms pozīcijas rāda apmācību.
    course: (v) => v === undefined || typeof v === 'boolean',
    // Vai vadītāja dators redz dalībnieka mērķi: redz, pazudis, pakustināts, skats aizvērts, nav pozīcijas.
    target: (v) => v === undefined || ['ok', 'lost', 'moved', 'off', 'none'].includes(v)
  } },
  // Abas puses ik pa brīdim atgādina, ka savienojums ir dzīvs.
  ping: { reliable: false, fields: { targetId: isId } },
  // Telefons, kas kļūst par kameru, pasaka savu modeli (noklusējuma nosaukumam).
  hello: { reliable: true, fields: { targetId: isId, model: (v) => typeof v === 'string' && v.length <= 40 } },
  // Dalībnieka darbība: esmu klāt, izlasīju drošības noteikumus, esmu pozīcijā, atstāju pozīciju.
  here: { reliable: true, fields: { targetId: isId, what: oneOf('presence', 'safety', 'position', 'left', 'again', 'quit') } },
  board: { reliable: false, fields: {
    targetId: isId, state: oneOf(...STATION_STATES), n: within(1, 99), ex: (v) => typeof v === 'string' && v.length <= 20, name: (v) => typeof v === 'string' && v.length <= 60,
    // hidden: vadītājs rezultātu rāda tikai pēc sērijas.
    hidden: (v) => v === undefined || typeof v === 'boolean', scored: (v) => typeof v === 'boolean', count: within(0, 1000), total: within(0, 10000), best: within(0, 10), of: within(0, 1000),
    // call: atskaites cipars vai „fire”; elapsed: sekundes kopš starta.
    call: (v) => typeof v === 'string' && /^(\d{1,2}|fire)?$/.test(v), elapsed: within(0, 1e6),
    shots: (v) => Array.isArray(v) && v.length <= BOARD_MAX && v.every(shot),
    traces: (v) => Array.isArray(v) && v.length <= BOARD_MAX && v.every(trace),
    // Mērķa numurs katram šāvienam (0: nav norādīts). Atsevišķs lauks, lai vecāks telefons ziņu joprojām saprot.
    targets: (v) => v === undefined || (Array.isArray(v) && v.length <= BOARD_MAX && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 12)),
    // lines: vai vadītājs rāda kustības līnijas arī nekustīgā mērķī.
    lines: (v) => v === undefined || typeof v === 'boolean',
    task: (v) => v === undefined || planAt(v)
  } },
  command: { reliable: true, fields: { targetId: isId, action: oneOf('start', 'pause', 'resume', 'stop') } },
  ack: { reliable: false, fields: { ack: eventId } }
};

const COMMON = {
  type: (v) => Object.hasOwn(TYPES, v),
  eventId,
  sessionId: isId,
  deviceId: isId,
  t: within(0, Number.MAX_SAFE_INTEGER)
};

// Atdod tīru ziņu (tikai zināmie lauki) vai null.
export function cleanMessage(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== PROTOCOL || !COMMON.type(raw.type)) return null;
  const clean = { v: PROTOCOL };
  for (const [key, valid] of [...Object.entries(COMMON), ...Object.entries(TYPES[raw.type].fields)]) {
    if (!valid(raw[key])) return null;
    clean[key] = raw[key];
  }
  // eventId pieder sūtītājam: citas ierīces numurus aizņemt nevar.
  return clean.eventId.startsWith(`${clean.deviceId}:`) ? clean : null;
}

export function parseMessage(text) {
  if (typeof text !== 'string' || text.length > MESSAGE_MAX) return null;
  try { return cleanMessage(JSON.parse(text)); } catch (_) { return null; }
}
