// Savienojuma slānis (posms 03): vienīgā vieta, caur kuru programma runā ar citu ierīci.
// Ierīce saglabā, sūta, gaida apstiprinājumu; to pašu eventId divreiz neieskaita. Apraksts: README.md.
import { PROTOCOL, TYPES, cleanMessage, isId, parseMessage } from './message.js';

export const QUEUE_MAX = 1000;
export const SEEN_MAX = 5000;
const RETRY_MS = 1000;
const RETRY_MAX_MS = 15000;

// deviceId: šī ierīce. peer: ja norādīts, pieņem ziņas tikai no šīs ierīces.
// onMessage(msg): ja met kļūdu, ziņu neapstiprina un sūtītājs to atsūtīs vēlreiz.
export function createLink({ sessionId, deviceId, peer = null, transport, onMessage = () => {}, onChange = () => {}, storage = globalThis.localStorage, now = Date.now, retryMs = RETRY_MS }) {
  if (!isId(sessionId) || !isId(deviceId) || (peer !== null && !isId(peer))) throw new Error('connect: invalid sessionId, deviceId or peer');
  const key = `dryray_link_v1:${sessionId}:${deviceId}:${peer || '*'}`;
  let data = { seq: 0, queue: [], seen: [] };
  try {
    const saved = JSON.parse(storage.getItem(key) || 'null');
    if (saved && Number.isInteger(saved.seq) && Array.isArray(saved.queue) && Array.isArray(saved.seen)) {
      data = { seq: saved.seq, queue: saved.queue.filter(cleanMessage), seen: saved.seen.filter((x) => typeof x === 'string') };
    }
  } catch (_) { /* bojāts vai nepieejams: sāk no jauna */ }
  const seen = new Set(data.seen);
  let persisted = true, closed = false, timer = null, delay = retryMs;

  const save = () => {
    try { storage.setItem(key, JSON.stringify({ seq: data.seq, queue: data.queue, seen: [...seen] })); persisted = true; }
    catch (_) { persisted = false; }
  };
  const changed = () => onChange({ pending: data.queue.length, persisted });
  const put = (msg) => { try { transport.send(JSON.stringify(msg)); } catch (_) { /* paliek rindā */ } };
  const build = (type, fields) => cleanMessage({
    ...fields, v: PROTOCOL, type, sessionId, deviceId, t: fields.t ?? now(),
    eventId: `${deviceId}:${String(data.seq + 1).padStart(6, '0')}`
  });

  const schedule = () => {
    if (timer !== null || closed || !data.queue.length) return;
    timer = setTimeout(() => {
      timer = null;
      delay = Math.min(delay * 2, Math.max(RETRY_MAX_MS, retryMs));
      data.queue.forEach(put);
      schedule();
    }, delay);
  };

  // Nosūta visu neapstiprināto tūlīt, piemēram, kad savienojums atjaunots.
  function flush() {
    if (closed) return;
    clearTimeout(timer); timer = null; delay = retryMs;
    data.queue.forEach(put);
    schedule();
  }

  // Atdod eventId. null: ziņa nav derīga vai rinda pilna; izsaucējam tas jāparāda, nevis jānoklusē.
  function send(type, fields = {}) {
    if (closed || type === 'ack') return null;
    const msg = build(type, fields);
    if (!msg) return null;
    if (TYPES[type].reliable) {
      if (data.queue.length >= QUEUE_MAX) return null;
      data.queue.push(msg);
    }
    data.seq += 1;
    save();
    put(msg);
    schedule();
    changed();
    return msg.eventId;
  }

  const acknowledge = (id) => {
    const msg = build('ack', { ack: id });
    data.seq += 1;
    save();
    put(msg);
  };

  function receive(text) {
    if (closed) return;
    const msg = parseMessage(text);
    if (!msg || msg.sessionId !== sessionId || msg.deviceId === deviceId || (peer && msg.deviceId !== peer)) return;
    if (msg.type === 'ack') {
      const left = data.queue.filter((m) => m.eventId !== msg.ack);
      if (left.length === data.queue.length) return;
      data.queue = left;
      delay = retryMs;
      save();
      changed();
      return;
    }
    if (!seen.has(msg.eventId)) {
      try { onMessage(msg); } catch (e) { console.error(e); return; }
      seen.add(msg.eventId);
      if (seen.size > SEEN_MAX) seen.delete(seen.values().next().value);
      save();
    }
    // Atkārtotu ziņu apstiprina vēlreiz: iepriekšējais apstiprinājums varēja pazust.
    if (TYPES[msg.type].reliable) acknowledge(msg.eventId);
  }

  transport.onMessage(receive);
  transport.onOpen(flush);
  flush();

  return {
    send,
    flush,
    pending: () => data.queue.length,
    persisted: () => persisted,
    close() { closed = true; clearTimeout(timer); transport.close(); }
  };
}
