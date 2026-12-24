// Posms 03: savienojuma slānis starp divām viena pārlūka lapām. Tīkls starp divām ierīcēm šeit netiek pārbaudīts.
// Lietojums: node savienojums.cjs <ports>
const L = require('./lib.cjs');
const port = process.argv[2];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} savienojums | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

// Lapā: saite ar transportu, kam var pārraut savienojumu (__net.up) vai pazaudēt apstiprinājumus (__net.dropAcks).
const open = (p, cfg) => p.evaluate(async (c) => {
  const { createLink } = await import('./src/connect/link.js');
  const { broadcastTransport } = await import('./src/connect/transports/broadcast.js');
  const base = broadcastTransport('tests');
  const net = window.__net = { up: true, dropAcks: false, fail: 0, raw: [] };
  let reopen = () => {};
  net.restore = () => { net.up = true; reopen(); };
  window.__got = [];
  window.__link?.close();
  window.__link = createLink({
    ...c,
    retryMs: c.retryMs ?? 50,
    transport: {
      send: (t) => { if (net.up && !(net.dropAcks && JSON.parse(t).type === 'ack')) base.send(t); },
      onMessage: (fn) => base.onMessage((t) => { if (net.up) { net.raw.push(t); fn(t); } }),
      onOpen: (fn) => { reopen = fn; },
      close: base.close
    },
    onMessage: (m) => { if (net.fail > 0) { net.fail--; throw new Error('apstrādes kļūda (tīša)'); } window.__got.push(m); }
  });
}, cfg);
const send = (p, type, f) => p.evaluate(([t, x]) => window.__link.send(t, x), [type, f]);
const got = (p) => p.evaluate(() => window.__got);
const pending = (p) => p.evaluate(() => window.__link.pending());
const empty = (p) => p.waitForFunction(() => window.__link.pending() === 0);
const pause = (p, ms = 250) => p.waitForTimeout(ms);
const hit = (u) => ({ targetId: 'm2', u, vPos: 0.7 });

(async () => {
  const b = await L.launch();
  try {
    const c = await L.ctx(b, { width: 1366, height: 768 });
    const pc = await c.newPage(), tel = await c.newPage();
    const errs = [];
    for (const p of [pc, tel]) {
      p.setDefaultTimeout(8000);
      p.on('pageerror', (e) => errs.push(e.message));
      await p.goto(`http://127.0.0.1:${port}/`);
    }
    const PC = { sessionId: 's-1', deviceId: 'dators', peer: 'tel-3' };
    const TEL = { sessionId: 's-1', deviceId: 'tel-3', peer: 'dators' };
    await open(pc, PC); await open(tel, TEL);

    const id = await send(tel, 'hit', hit(0.5));
    await empty(tel);
    let g = await got(pc);
    ok('trāpījums pienāk un tiek apstiprināts', id === 'tel-3:000001' && g.length === 1 && g[0].u === 0.5 && g[0].targetId === 'm2', g);

    await pc.evaluate(() => { window.__net.dropAcks = true; });
    await send(tel, 'hit', hit(0.1));
    await pause(tel, 400);
    ok('bez apstiprinājuma paliek rindā un tiek sūtīts atkārtoti', await pending(tel) === 1 && await pc.evaluate(() => window.__net.raw.length) >= 3);
    ok('atkārtoti sūtīto ieskaita vienu reizi', (await got(pc)).length === 2, await got(pc));
    await pc.evaluate(() => { window.__net.dropAcks = false; });
    await empty(tel);
    ok('pēc apstiprinājuma rinda tukša', true);

    await tel.evaluate(() => { window.__net.up = false; });
    for (const u of [0.2, 0.3, 0.4]) await send(tel, 'hit', hit(u));
    await pause(tel);
    ok('pārrāvumā trāpījumi gaida ierīcē', await pending(tel) === 3 && (await got(pc)).length === 2);
    await tel.evaluate(() => window.__net.restore());
    await empty(tel);
    g = await got(pc);
    ok('pēc savienojuma atjaunošanas pienāk visi, secībā, pa vienam', g.map((m) => m.u).join() === '0.5,0.1,0.2,0.3,0.4', g.map((m) => m.u));

    // Sūtītāja pārlāde pārrāvuma laikā.
    await tel.evaluate(() => { window.__net.up = false; });
    await send(tel, 'hit', hit(0.6));
    await tel.reload(); await open(tel, TEL);
    await empty(tel);
    g = await got(pc);
    ok('rinda pārdzīvo sūtītāja pārlādi', g.length === 6 && g[5].u === 0.6, g);
    const after = await send(tel, 'hit', hit(0.7));
    ok('numurs pēc pārlādes neatkārtojas', Number(after.split(':')[1]) > Number(g[5].eventId.split(':')[1]), after);
    await empty(tel);

    // Saņēmēja pārlāde: vecu ziņu neieskaita vēlreiz.
    const old = await pc.evaluate(() => window.__net.raw.at(-1));
    await pc.reload(); await open(pc, PC);
    await tel.evaluate(async (t) => { const ch = new BroadcastChannel('dryray:tests'); ch.postMessage(t); ch.close(); }, old);
    await pause(pc);
    ok('saņēmēja pārlāde neļauj ieskaitīt divreiz', (await got(pc)).length === 0 && await pc.evaluate(() => window.__net.raw.length) === 1, await got(pc));

    await pc.evaluate(() => { window.__net.fail = 1; });
    await send(tel, 'hit', hit(0.8));
    await empty(tel);
    ok('ja apstrāde neizdodas, ziņu atsūta vēlreiz', (await got(pc)).map((m) => m.u).join() === '0.8', await got(pc));

    const before = (await got(pc)).length;
    const forged = { v: 1, type: 'hit', eventId: 'tel-3:000900', sessionId: 's-1', deviceId: 'tel-3', targetId: 'm2', t: 1, u: 0.5, vPos: 0.5 };
    await tel.evaluate((f) => {
      const ch = new BroadcastChannel('dryray:tests');
      [
        'nav JSON', 'x'.repeat(3000), 'null',
        { ...f, v: 2 }, { ...f, type: '__proto__' }, { ...f, u: '0.5' }, { ...f, u: 9 }, { ...f, targetId: '<img>' },
        { ...f, sessionId: 's-2' }, { ...f, deviceId: 'tel-4', eventId: 'tel-4:000001' }, { ...f, eventId: 'tel-4:000001' }
      ].forEach((m) => ch.postMessage(typeof m === 'string' ? m : JSON.stringify(m)));
      ch.postMessage(JSON.stringify({ ...f, eventId: 'tel-3:000901', liekais: 'x' }));
      ch.close();
    }, forged);
    await pause(pc);
    g = await got(pc);
    ok('nederīgas, svešas sesijas un svešas ierīces ziņas atmet', g.length === before + 1 && g.at(-1).eventId === 'tel-3:000901', g);
    ok('liekos laukus nepieņem', !('liekais' in g.at(-1)), g.at(-1));

    ok('nederīgu ziņu nenosūta', await send(tel, 'hit', { targetId: 'm2', u: NaN, vPos: 0 }) === null && await send(tel, 'ack', { ack: id }) === null && await pending(tel) === 0);
    await tel.evaluate(() => { window.__net.up = false; });
    await send(tel, 'status', { targetId: 'm2', state: 'ready' });
    ok('stāvokļa ziņu rindā neglabā', await pending(tel) === 0);
    const full = await tel.evaluate(() => { let n = 0; while (n < 2000 && window.__link.send('hit', { targetId: 'm2', u: 0.5, vPos: 0.5 })) n++; return [n, window.__link.pending()]; });
    ok('pilna rinda atsaka, nevis klusi izmet', full[0] === 1000 && full[1] === 1000, full);
    // Apstrādes kļūda augstāk ir tīša; citām JS kļūdām jābūt nullei.
    ok('nav JS kļūdu', !errs.length, errs);
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b.close();
    process.exit(bad ? 1 : 0);
  }
})();
