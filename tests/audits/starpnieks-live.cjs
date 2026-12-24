// Izvietotā starpnieka pārbaude ar īsto adresi no config.js: protokols un divu pārlūka sesiju savienošana.
// Vajag internetu uz script.google.com, tāpēc nav „npm test” sastāvā. Divas ierīces dažādos tīklos tā NEPĀRBAUDA.
// Lietojums: node starpnieks-live.cjs
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { randomBytes } = require('crypto');
const L = require('./lib.cjs');
const URL_ = fs.readFileSync(path.join(__dirname, '../../app/src/connect/config.js'), 'utf8').match(/RELAY_URL = '([^']+)'/)[1];
let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(`${pass ? 'OK  ' : 'KĻŪDA'} īstais starpnieks | ${name}${pass ? '' : ' | ' + JSON.stringify(info)}`); };

(async () => {
  let server, b;
  try {
    const health = await (await fetch(URL_)).text();
    console.log(`GET: ${health.includes('dryray-starpnieks') ? health : 'bez darbspējas atbildes (izvietota koda versija 1)'}`);
    let cors = '';
    const call = async (q) => {
      const t = Date.now();
      const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8', Origin: 'https://dryray-tests.cadet-latvia.workers.dev' }, body: JSON.stringify(q) });
      cors = res.headers.get('access-control-allow-origin');
      const reply = await res.json();
      console.log(`     ${q.a}: ${Date.now() - t} ms`);
      return reply;
    };
    const room = randomBytes(16).toString('hex');
    ok('create', (await call({ a: 'create', room })).ok);
    ok('join', (await call({ a: 'join', room })).ok);
    ok('kods ir vienreizējs', (await call({ a: 'join', room })).error === 'used');
    ok('put', (await call({ a: 'put', room, to: 'host', msg: 'parbaude' })).ok);
    ok('take', (await call({ a: 'take', room, to: 'host' })).messages?.join() === 'parbaude');
    ok('close', (await call({ a: 'close', room })).ok && (await call({ a: 'take', room, to: 'host' })).error === 'gone');
    ok('pārlūkam atļauta piekļuve (CORS)', cors === '*', cors);

    server = spawn(process.execPath, ['srv.cjs'], { cwd: __dirname, stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 1000));
    b = await L.launch();
    // Atsevišķas pārlūka sesijas bez testu maršrutētāja: pieprasījumi iet uz īsto starpnieku un STUN.
    const open = async () => {
      const p = await (await b.newContext()).newPage();
      p.setDefaultTimeout(90000);
      await p.goto('http://127.0.0.1:8111/');
      return p;
    };
    const pc = await open(), tel = await open();
    const secret = await pc.evaluate(async () => (await import('./src/connect/pairing.js')).newSecret());
    const pair = (p, role) => p.evaluate(async ([r, s]) => {
      const m = await import('./src/connect/pairing.js');
      const { createRelay } = await import('./src/connect/relay.js');
      const { RELAY_URL, ICE_SERVERS } = await import('./src/connect/config.js');
      try {
        const x = await (r === 'host' ? m.hostPair : m.guestPair)({ relay: createRelay(RELAY_URL), secret: s, deviceId: r, iceServers: ICE_SERVERS });
        if (r === 'host') x.transport.onMessage((t) => { window.__got = t; });
        else x.transport.send('sveiki');
        return { ok: true };
      } catch (e) { return { ok: false, code: e.code || e.message }; }
    }, [role, secret]);
    const t = Date.now();
    const host = pair(pc, 'host');
    await pc.waitForTimeout(5000);
    const [g, h] = await Promise.all([pair(tel, 'guest'), host]);
    ok('divas pārlūka sesijas savienojas caur īsto starpnieku', g.ok && h.ok, [h, g]);
    if (g.ok && h.ok) await pc.waitForFunction(() => window.__got === 'sveiki');
    console.log(`     savienošana: ${Math.round((Date.now() - t) / 1000)} s`);
  } catch (e) {
    ok('pārbaude pabeigta', false, e.message);
  } finally {
    await b?.close();
    server?.kill();
    process.exit(bad ? 1 : 0);
  }
})();
