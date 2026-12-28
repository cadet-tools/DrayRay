// Pirms saglabāšanas: node progress/check.cjs
const data = require('./data.json');
const known = ['ask', 'doing', 'test', 'built', 'ok', 'pub', 'todo', 'later'];
const bad = data.phases.flatMap((p) => p.items.filter((i) => !known.includes(i.s) || !i.t).map((i) => `${p.k}: ${JSON.stringify(i)}`));
if (isNaN(Date.parse(data.updated))) bad.push('updated nav datums');
for (const k of ['decide', 'ask', 'now', 'next', 'log']) if (!Array.isArray(data[k])) bad.push('trūkst ' + k);
console.log(bad.length ? bad.join('\n') : 'data.json kārtībā');
process.exit(bad.length ? 1 : 0);
