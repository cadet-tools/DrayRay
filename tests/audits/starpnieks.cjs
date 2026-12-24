// Posms 03.b: starpnieka kods (starpnieks/Code.gs) un savienošana starp divām atsevišķām pārlūka sesijām.
// Starpnieks šeit darbojas Node ar imitētām Google klasēm; īsts Apps Script un divas ierīces tīklā NAV pārbaudītas.
// Lietojums: node starpnieks.cjs <ports>
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} starpnieks | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// Imitētas CacheService, LockService un ContentService ar pārbīdāmu pulksteni.
function relayScript() {
  const store = new Map(), log = [];
  let clock = 0;
  const cache = {
    get: (k) => { const e = store.get(k); return e && e.until > clock ? e.value : null; },
    put: (k, value, s) => { if (s > 21600 || value.length > 100000) throw new Error('limits'); store.set(k, { value, until: clock + s }); log.push(value); },
    remove: (k) => store.delete(k),
    removeAll: (keys) => keys.forEach((k) => store.delete(k))
  };
  const ctx = vm.createContext({
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../starpnieks/Code.gs'), 'utf8'), ctx);
  return {
    get: () => ctx.doGet().text,
    post: (contents) => ctx.doPost({ postData: { contents } }).text,
    call: (q) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(q) } }).text),
    forward: (s) => { clock += s; },
    log
  };
}

(async () => {
  const relay = relayScript();
  const room = 'a'.repeat(32);
  const health = JSON.parse(relay.get());
  ok('darbspējas pārbaude neizpauž neko citu', health.ok && health.service === 'dryray-starpnieks' && Object.keys(health).join() === 'ok,service,version', health);
  ok('nezināmu istabu noraida', relay.call({ a: 'take', room, to: 'host' }).error === 'gone');
  relay.call({ a: 'create', room });
  ok('to pašu istabu divreiz neizveido', relay.call({ a: 'create', room }).error === 'used');
  relay.call({ a: 'join', room });
  ok('kods ir vienreizējs', relay.call({ a: 'join', room }).error === 'used');
  relay.call({ a: 'put', room, to: 'host', msg: 'x' });
  ok('ziņu izņem vienu reizi', relay.call({ a: 'take', room, to: 'host' }).messages.join() === 'x' && relay.call({ a: 'take', room, to: 'host' }).messages.length === 0);
  ok('lielas un nederīgas ziņas noraida', relay.call({ a: 'put', room, to: 'host', msg: 'x'.repeat(20001) }).ok === false
    && relay.call({ a: 'put', room, to: 'cits', msg: 'x' }).ok === false && relay.call({ a: 'take', room: '../x', to: 'host' }).ok === false
    && JSON.parse(relay.post('nav JSON')).ok === false);
  const full = Array.from({ length: 11 }, () => relay.call({ a: 'put', room, to: 'guest', msg: 'y' }).ok);
  ok('pastkaste nav bezgalīga', full.filter(Boolean).length === 10, full);
  relay.call({ a: 'create', room: 'b'.repeat(32) });
  relay.forward(601);
  ok('nenoskenēts kods noveco pēc 10 minūtēm', relay.call({ a: 'join', room: 'b'.repeat(32) }).error === 'gone');

  const b = await L.launch();
  try {
    const open = async () => {
      // Katrai ierīcei sava pārlūka sesija, tāpēc kopīga BroadcastChannel vai localStorage nav.
      const c = await L.ctx(b, { width: 390, height: 844 });
      await c.route('https://relay.test/**', (r) => r.fulfill({ body: relay.post(r.request().postData()), contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' } }));
      const p = await c.newPage();
      p.setDefaultTimeout(40000);
      p.errs = [];
      p.on('pageerror', (e) => p.errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/`);
      return p;
    };
    const pair = (p, role, cfg) => p.evaluate(async ([r, c]) => {
      const m = await import('./src/connect/pairing.js');
      const { createRelay } = await import('./src/connect/relay.js');
      const { createLink } = await import('./src/connect/link.js');
      window.__got = [];
      try {
        const id = r === 'host' ? 'dators' : 'tel-3';
        const s = await (r === 'host' ? m.hostPair : m.guestPair)({
          relay: createRelay('https://relay.test/exec'), secret: c.secret, deviceId: id, iceServers: [], pollMs: 100, waitMs: c.waitMs || 20000,
          ...(c.reject ? { approve: () => false } : {})
        });
        window.__link = createLink({ sessionId: s.sessionId, deviceId: id, peer: s.peer, transport: s.transport, onMessage: (x) => window.__got.push(x) });
        return { ok: true, peer: s.peer, room: s.sessionId };
      } catch (e) { return { ok: false, code: e.code || e.message }; }
    }, [role, cfg]);
    const secretOf = (p) => p.evaluate(async () => (await import('./src/connect/pairing.js')).newSecret());
    const started = async (p, cfg) => { const result = pair(p, 'host', cfg); await p.waitForTimeout(600); return { result }; };

    const pc = await open(), tel = await open();
    const secret = await secretOf(pc);
    const host = await started(pc, { secret });
    const [g, h] = await Promise.all([pair(tel, 'guest', { secret }), host.result]);
    ok('telefons un dators savienojas tieši', g.ok && h.ok && h.peer === 'tel-3' && g.peer === 'dators' && g.room === h.room, [h, g]);
    await tel.evaluate(() => window.__link.send('hit', { targetId: 'm2', u: 0.5, vPos: 0.7 }));
    await tel.waitForFunction(() => window.__link.pending() === 0);
    const got = await pc.evaluate(() => window.__got);
    ok('trāpījums pienāk pa tiešo savienojumu un tiek apstiprināts', got.length === 1 && got[0].u === 0.5, got);
    ok('starpnieks neredz noslēpumu un saturu', !relay.log.some((v) => v.includes(secret) || v.includes('candidate') || v.includes('tel-3')));
    const third = await open();
    const again = await pair(third, 'guest', { secret });
    ok('to pašu kodu trešā ierīce izmantot nevar', !again.ok && again.code === 'used', again);

    const s2 = await secretOf(pc);
    const host2 = await started(pc, { secret: s2, reject: true });
    const [g2, h2] = await Promise.all([pair(third, 'guest', { secret: s2 }), host2.result]);
    ok('vadītājs ierīci var noraidīt', !h2.ok && h2.code === 'rejected' && !g2.ok && g2.code === 'rejected', [h2, g2]);

    const s3 = await secretOf(pc);
    const none = await pair(third, 'guest', { secret: s3 });
    ok('neeksistējošu kodu noraida', !none.ok && none.code === 'gone', none);
    const lone = await pair(pc, 'host', { secret: s3, waitMs: 700 });
    ok('ja neviens nenoskenē, beidzas ar „timeout”', !lone.ok && lone.code === 'timeout', lone);
    ok('nederīgu kodu noraida', (await pair(third, 'guest', { secret: 'abc' })).code === 'bad-code');
    ok('nav JS kļūdu', ![pc, tel, third].some((p) => p.errs.length), [pc.errs, tel.errs, third.errs]);
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
