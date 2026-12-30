// Lapas aprēķinu un datu pārbaudes: node progress/test.cjs
const assert = require('assert');
const { count, allItems, ST } = require('./calc.js');
const { validate, derive, markdown } = require('./check.cjs');
const data = require('./data.json');
const copy = () => JSON.parse(JSON.stringify(data));
const it = (id, st, facts, na) => ({ id, t: id, st, facts, na });

// Uzbūvēts nav tas pats, kas pārbaudīts.
const set = [it('a', 'built', { built: true }), it('b', 'pub', { built: true, auto: true, pub: true }), it('c', 'later', { built: true }), it('d', 'cancelled', {}), it('e', '???', undefined)];
assert.deepStrictEqual(count(set, 'built'), { done: 2, total: 3, pct: 67 });
assert.deepStrictEqual(count(set, 'auto'), { done: 1, total: 3, pct: 33 });
// Neattiecināmais netiek skaitīts, dubultais skaitās vienreiz.
assert.strictEqual(count([it('a', 'pub', { pub: true }, ['ok']), it('a', 'pub', {}, ['ok'])], 'ok').total, 0);
assert.strictEqual(count([set[0], set[0]], 'built').total, 1);

assert.deepStrictEqual(validate(data), []);
const dup = copy(); dup.phases[0].items.push(dup.phases[0].items[0]);
assert(validate(dup).some((x) => x.includes('dubult')));
const lost = copy(); lost.phases[1].items.pop(); lost.bugs.pop();
assert.strictEqual(validate(lost, data).filter((x) => x.startsWith('pazudis')).length, 2);
const stale = copy(); stale.updated = '2000-01-01T00:00:00Z';
assert(validate(stale, data).some((x) => x.includes('vecāks')));
// Statusa maiņa paliek vēsturē; veca lapa joprojām saņem savus laukus.
const changed = copy(); const item = changed.phases[0].items[0]; item.st = 'blocked'; changed.updated = '2027-01-01T00:00:00Z'; derive(changed);
assert.strictEqual(item.history[item.history.length - 1][1], 'blocked');
assert(changed.phases.every((p) => p.items.every((i) => i.s === ST[i.st][2])));
assert(Array.isArray(changed.decide) && Array.isArray(changed.queue));
// PROGRESS.md satur visu, ko rāda lapa.
const md = markdown(data);
for (const x of [...allItems(data).map((i) => i.t), ...data.bugs.map((b) => b.orig), ...data.work.map((w) => w.name), ...data.releases.map((r) => r.v), ...data.restore.map((r) => r.ref), ...data.branches.map((b) => b.ref), ...data.integration.order, data.backup.todo, ...data.decisions.map((d) => d.q)]) assert(md.includes(x), 'PROGRESS.md trūkst: ' + x);
// Divi aģenti paralēli: abu izmaiņas paliek; viena un tā paša lauka atšķirīga maiņa ir konflikts.
const { merge3 } = require('./merge.js');
const a = copy(), b = copy();
a.phases[0].items[0].n = 'A piezīme'; a.log.unshift(['2027-01-01', 'A notikums']); a.now.push('A dara');
b.phases[0].items[0].agent = 'Codex'; b.phases[0].items[1].n = 'B piezīme'; b.log.unshift(['2027-01-01', 'B notikums']);
b.approvals[0].checks[0].note = 'B pārbaude';
const both = merge3(data, a, b);
assert.deepStrictEqual(both.conflicts, []);
const [first, second] = both.data.phases[0].items;
assert.deepStrictEqual([first.n, first.agent, second.n, both.data.approvals[0].checks[0].note], ['A piezīme', 'Codex', 'B piezīme', 'B pārbaude']);
assert.deepStrictEqual(both.data.log.slice(0, 2).map((l) => l[1]).sort(), ['A notikums', 'B notikums']);
assert(both.data.now.includes('A dara'));
assert.deepStrictEqual(validate(both.data, a), []);
assert.deepStrictEqual(validate(both.data, b), []);
const clash = copy(); clash.phases[0].items[0].n = 'cita piezīme';
assert.strictEqual(merge3(data, a, clash).conflicts.length, 1);
// Sākotnējie formulējumi un punktu identifikatori nepazūd.
const reworded = copy(); const before = reworded.phases[0].items[0].t; reworded.phases[0].items[0].t = before + ' (precizēts)'; derive(reworded, data);
assert.strictEqual(reworded.phases[0].items[0].orig, before);
const bug = copy(); bug.bugs[0].orig = 'cits';
assert(validate(bug, data).some((x) => x.includes('orig')));
const noid = copy(); noid.approvals[0].checks.pop();
assert(validate(noid, data).some((x) => x.includes('pārbaudes punkts')));
console.log('Lapas pārbaudes izturētas');

// Aprobācijas progress (soli.js, A15): katrs solis un prasība vienreiz, vēsture atsevišķi, tehniskais nav apstiprinājums.
const Soli = require('./soli.js');
const { affected } = require('./atkartot.cjs');
{
  const c = (id, result = 'none') => ({ id, t: id, result });
  const step = (id, req) => ({ id, m: 'm', at: ['sakums'], req, t: id });
  const base = { versions: { test: '1.2.0' }, modules: [{ id: 'm', t: 'M', files: ['app/x/'] }], steps: [step('S1', ['R1']), step('S2', ['R1']), step('S3', ['R2']), step('S4', ['R3'])],
    phases: [{ k: '01', title: 'P', items: [{ id: 'R1', t: '1', st: 'test' }, { id: 'R2', t: '2', st: 'test', facts: { ok: true } }, { id: 'R3', t: '3', st: 'later' }] }],
    approvals: [{ ver: '1.2.0', checks: [c('S1')] }, { ver: '1.1.0', checks: [c('S1'), c('S2'), c('S3', 'ok')] }, { ver: '1.0.0', checks: [c('S1', 'fail')] }],
    bugs: [{ id: 'B1', title: 'b', st: 'approval', checks: ['S2'] }] };
  const say = (result, more = {}) => ({ result, at: '2026-12-30T10:00:00Z', comment: '', images: [], history: [], ...more });
  let p = Soli.progress(base, { docs: { '1.1.0': { checks: { S1: say('ok', { history: [say('fail')] }), S2: say('ok') }, tech: { S4: { state: 'pass' } } } } });
  const st = (x) => p.steps.find((s) => s.id === x).state;
  assert.deepStrictEqual([st('S1'), st('S2'), st('S3'), st('S4')], ['again', 'ok', 'ok', 'none']);
  assert.deepStrictEqual([p.total.total, p.total.ok, p.total.okNow, p.total.tech], [4, 2, 0, 1]);
  // S1 trīs ieraksti (1.0.0, 1.1.0 un tā iepriekšējais) nepalielina ne soļu, ne prasību skaitu; atlikta prasība nav apjomā.
  assert.strictEqual(p.records.total, 5);
  assert.strictEqual(p.records.repeats, 2);
  assert.deepStrictEqual([p.req.total, p.req.ok, p.req.part], [2, 1, 1]);
  assert.strictEqual(p.bugs.closed, 1);
  // Tā paša soļa jauns rezultāts šajā versijā; neizdevies solis defektu atver no jauna un prasību vairs neskaita kā apstiprinātu.
  p = Soli.progress(base, { docs: { '1.2.0': { checks: { S1: say('ok'), S2: say('fail'), S3: say('fail') } } } });
  assert.deepStrictEqual([st('S1'), p.total.okNow, p.bugs.again, p.req.ok], ['ok', 1, 1, 0]);
  // Vecākā versijā jaunākas versijas rezultātus nerāda.
  assert.strictEqual(Soli.progress(base, {}, '1.0.0').total.ok, 0);
  assert.deepStrictEqual(affected(base, ['app/x/a.js'])[0].steps.length, 4);
  // Agrākie apstiprinājumi no sarunām skaitļus nemaina, jo tie paši jau ir reģistrā.
  const arch = { prasibas: ['T-02', 'T-03', 'T-06', '03-01', '03-02', '03-03', '03-04', '03-07', '05-07'].map((id) => ({ id })), soli: [{ id: 'AP-14', datums: '2026-12-28' }] };
  const a = Soli.progress(data), b = Soli.progress(data, { archive: arch });
  assert.deepStrictEqual([a.total.ok, a.req.ok, a.records.total], [b.total.ok, b.req.ok, b.records.total]);
  assert.strictEqual(b.req.total, count(allItems(data), 'ok').total);
  assert(b.steps.find((s) => s.id === 'AP-14').records[0].at === '2026-12-28');
}
console.log('Aprobācijas progress: izturēts');
