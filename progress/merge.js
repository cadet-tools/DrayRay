// Trīspusēja data.json apvienošana: divu aģentu paralēlas izmaiņas saglabā abas; ja abi mainījuši vienu un to pašu
// lauku atšķirīgi, tas ir konflikts un nekas netiek pārrakstīts klusi.
const KEYS = { phases: 'k', items: 'id', decisions: 'id', approvals: 'id', checks: 'id', notes: 'id', bugs: 'id', deploy: 'id', work: 'id', releases: 'v', restore: 'ref', branches: 'ref', modules: 'id', steps: 'id' };
// Atvasinātie un tehniskie lauki, ko pārbaude raksta pati.
const DERIVED = ['updated', 'lineage', 's', 'p', 'decide', 'queue'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function merge(base, ours, theirs, path, name, conflicts) {
  if (same(ours, theirs) || same(base, theirs)) return ours;
  if (same(base, ours)) return theirs;
  if (object(ours) && object(theirs)) {
    const out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(ours)])) {
      const v = DERIVED.includes(k) ? ours[k] ?? theirs[k] : merge((base || {})[k], ours[k], theirs[k], `${path}.${k}`, k, conflicts);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(ours) && Array.isArray(theirs)) return list(base || [], ours, theirs, path, name, conflicts);
  conflicts.push(`${path.slice(1)}: saglabāts ${JSON.stringify(theirs)}, tavs ${JSON.stringify(ours)}`);
  return theirs;
}

// Ieraksti ar id apvienojas pa id, pārējie saraksti pa saturu. Dzēstais paliek dzēsts, pievienotais pievienots.
function list(base, ours, theirs, path, name, conflicts) {
  const key = (x) => (KEYS[name] && object(x) && x[KEYS[name]] !== undefined ? x[KEYS[name]] : JSON.stringify(x));
  const map = (l) => new Map(l.map((x) => [key(x), x]));
  const [b, o, t] = [map(base), map(ours), map(theirs)];
  const out = [...t.keys()];
  [...o.keys()].forEach((k, i, all) => { if (!t.has(k)) out.splice(i ? out.indexOf(all[i - 1]) + 1 : 0, 0, k); });
  return out.flatMap((k) => {
    if (o.has(k) && t.has(k)) return [merge(b.get(k), o.get(k), t.get(k), `${path}[${k}]`, name, conflicts)];
    const left = o.get(k) ?? t.get(k);
    if (!b.has(k)) return [left];
    if (!same(b.get(k), left)) { conflicts.push(`${path.slice(1)}[${k}]: viens dzēsis, otrs mainījis`); return [left]; }
    return [];
  });
}

function merge3(base, ours, theirs) {
  const conflicts = [];
  const data = merge(base, ours, theirs, '', '', conflicts);
  data.updated = [ours.updated, theirs.updated].sort().pop();
  data.lineage = [...new Set([...(theirs.lineage || []), ...(ours.lineage || [])])];
  return { data, conflicts };
}
module.exports = { merge3 };
