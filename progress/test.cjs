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
