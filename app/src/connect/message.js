// Ziņas starp ierīcēm (posms 03). Tīras funkcijas bez pārlūka un tīkla.
// Viss, kas atnāk no citas ierīces, ir nedroši dati: pieņem tikai zināmus tipus un laukus ar pārbaudītām vērtībām.
export const PROTOCOL = 1;
export const MESSAGE_MAX = 2000; // zīmes

const ID = /^[A-Za-z0-9_-]{1,64}$/;
const EVENT_ID = /^[A-Za-z0-9_-]{1,64}:\d{6,12}$/;
export const isId = (v) => typeof v === 'string' && ID.test(v);
const eventId = (v) => typeof v === 'string' && EVENT_ID.test(v);
const within = (min, max) => (v) => typeof v === 'number' && v >= min && v <= max;
const oneOf = (...list) => (v) => list.includes(v);

export const STATION_STATES = ['searching', 'ready', 'running', 'paused', 'stopped', 'error'];

// reliable: glabā rindā un sūta, līdz saņēmējs apstiprina. Pārējām svarīgs tikai jaunākais stāvoklis.
export const TYPES = {
  // u, vPos: vieta mērķa plaknē, kā dzinēja u un v. Dzinējs pieļauj nelielu iziešanu ārpus robežas.
  hit: { reliable: true, fields: { targetId: isId, u: within(-0.2, 1.2), vPos: within(-0.2, 3) } },
  status: { reliable: false, fields: { targetId: isId, state: oneOf(...STATION_STATES) } },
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
