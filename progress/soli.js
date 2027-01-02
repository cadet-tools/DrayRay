// Aprobācijas progresa aprēķins. Viens un tas pats CONTROL panelim, testa vides aprobācijas režīmam un pārbaudēm.
// Apjoms un definīcijas: docs/nodosana/CONTROL_UN_APROBACIJA.md, sadaļa „Kā skaita progresu”.
//   Solis    = unikāls AP-nn no data.steps[]. Tas skaitās vienreiz, lai cik versijās pārbaudīts.
//   Prasība  = unikāls punkts no data.phases[].items[]. Vairāki soļi prasību skaitu nepalielina.
//   Ieraksts = viens saglabāts rezultāts vienā versijā (vēsture); procentus tie neietekmē.
//   Tehniskā pārbaude ir atsevišķs skaits un nekad nav īpašnieka apstiprinājums.
const Soli = (() => {
  const cmp = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true });
  const STATES = ['ok', 'again', 'fail', 'unclear', 'none', 'later', 'blocked', 'na'];
  const INACTIVE = ['later', 'cancelled'];
  const RESOLVED = ['ok', 'pub', 'stable', 'invalid', 'cancelled'], FIXED = ['fixed', 'approval', 'test', 'built', 'passed', 'queued', 'deploying'];

  // Visi viena soļa rezultāti pa versijām. Panelī saglabātais ir noteicošais; tās pašas versijas reģistra ierakstu otrreiz neskaita.
  function records(data, docs = {}, archive) {
    const map = new Map(data.steps.map((s) => [s.id, []]));
    const old = new Map((archive && archive.soli || []).map((x) => [x.id, x]));
    const vers = [...new Set([...data.approvals.map((a) => a.ver), ...Object.keys(docs)])].filter((v) => /^\d/.test(v) && v !== '0.0.0').sort(cmp);
    for (const ver of vers) {
      const listed = new Map(((data.approvals.find((a) => a.ver === ver) || {}).checks || []).map((c) => [c.id, c]));
      const saved = (docs[ver] || {}).checks || {};
      for (const [id, list] of map) {
        const c = listed.get(id), s = saved[id];
        if (s && s.result !== 'none') {
          for (const h of s.history || []) if (h.result !== 'none') list.push({ ver, result: h.result, at: h.at, comment: h.comment || '', images: h.images || [], from: 'panel', past: true });
          list.push({ ver, result: s.result, at: s.at, comment: s.comment || '', images: s.images || [], from: 'panel' });
        } else if (c && c.result !== 'none') {
          // Sarunā dots apstiprinājums: oriģinālais datums, versijas pieraksts un avots ir privātajā arhīvā.
          const a = c.result === 'ok' && old.get(id);
          list.push({ ver, result: c.result, at: a ? a.datums : '', comment: c.note || '', images: [], from: 'chat', ...(a && { archive: a }) });
        } else if (c || s) list.push({ ver, result: 'none', at: '', comment: '', images: [], from: 'list' });
      }
    }
    return map;
  }

  // Soļa stāvoklis versijā `ver`. Agrāka versija apstiprinājumu nepazaudē, bet, ja solis jaunākai versijai ir atkal sarakstā, tas jāpārbauda atkārtoti.
  function stepState(step, list, ver, checkInfo = {}) {
    const upto = list.filter((r) => cmp(r.ver, ver) <= 0), real = upto.filter((r) => r.result !== 'none' && !r.past), last = real[real.length - 1];
    const wait = checkInfo.wait || '';
    if (!last) return { state: wait ? 'blocked' : 'none', why: wait };
    const now = last.ver === ver, asked = upto.some((r) => r.result === 'none' && cmp(r.ver, last.ver) > 0);
    // „Neattiecas” pieder tai versijai, kurā tas ierakstīts.
    if (last.result === 'na' && !now) return { state: wait ? 'blocked' : 'none', why: wait, last };
    if (['ok', 'fail', 'unclear'].includes(last.result) && asked) return { state: 'again', last, why: last.result };
    return { state: last.result, last, now, why: last.result === 'blocked' ? last.comment : '' };
  }

  function defects(data, reported = {}) {
    const group = (st) => RESOLVED.includes(st) ? 'closed' : st === 'again' ? 'again' : FIXED.includes(st) ? 'fixed' : 'open';
    return [
      ...data.bugs.map((b) => ({ id: b.id, title: b.title, steps: b.checks || [], req: b.items || [], fixedIn: b.fixedIn || '', st: b.st, group: group(b.st), from: 'register' })),
      ...Object.values(reported).map((b) => ({ id: b.id, title: b.title, steps: b.check ? [b.check] : [], req: b.req ? b.req.split(' ') : [], st: b.st, group: group(b.st), from: b.auto ? 'auto' : 'owner', count: b.count, at: b.at, section: b.section, ver: b.ver, note: b.note, images: b.images || [], blocks: b.blocks }))
    ];
  }

  const pct = (n, all) => all ? Math.round(n / all * 100) : 0;
  function tally(steps) {
    const n = Object.fromEntries(STATES.map((k) => [k, 0]));
    for (const s of steps) n[s.state]++;
    const total = steps.length - n.na;
    return { ...n, total, done: n.ok + n.fail + n.unclear, okNow: steps.filter((s) => s.state === 'ok' && s.now).length,
      tech: steps.filter((s) => s.state !== 'na' && s.tech && s.tech.state === 'pass').length, pct: pct(n.ok, total) };
  }

  function progress(data, { docs = {}, bugs = {}, archive = null } = {}, ver = data.versions.test) {
    const recs = records(data, docs, archive), found = defects(data, bugs);
    const info = {};
    for (const a of [...data.approvals].sort((x, y) => cmp(x.ver, y.ver))) if (cmp(a.ver, ver) <= 0) for (const c of a.checks) info[c.id] = c;
    const steps = data.steps.map((s) => {
      const list = recs.get(s.id), tech = Object.entries(docs).filter(([v, d]) => cmp(v, ver) <= 0 && d.tech && d.tech[s.id]).sort((a, b) => cmp(a[0], b[0])).map(([v, d]) => ({ ver: v, ...d.tech[s.id] })).pop();
      return { ...s, techDef: s.tech || [], tech, records: list.filter((r) => r.result !== 'none'), defects: found.filter((b) => b.steps.includes(s.id)), ...stepState(s, list, ver, info[s.id]) };
    });
    // Tehniski novērsts defekts ir slēgts tikai tad, kad visi tā soļi īpašnieka apstiprināti; ja solis neizdodas, tas parādījies atkārtoti.
    for (const b of found) if (b.from === 'register' && b.group === 'fixed' && b.steps.length) {
      const own = steps.filter((s) => b.steps.includes(s.id));
      if (own.some((s) => s.state === 'fail')) b.group = 'again'; else if (own.every((s) => s.state === 'ok')) b.group = 'closed';
    }
    const chat = new Set((archive && archive.prasibas || []).map((x) => x.id));
    const reqs = [...new Map(data.phases.flatMap((p) => p.items.map((i) => [i.id, { id: i.id, t: i.t, phase: p.k, st: i.st, fact: !!(i.facts || {}).ok || chat.has(i.id), na: INACTIVE.includes(i.st) || (i.na || []).includes('ok'), built: !!(i.facts || {}).built }]))).values()]
      .filter((r) => !r.na).map((r) => {
        const own = steps.filter((s) => s.req.includes(r.id) && s.state !== 'na'), all = own.length > 0 && own.every((s) => s.state === 'ok');
        const state = own.some((s) => s.state === 'fail') ? 'fail' : r.fact || all ? (own.some((s) => s.state === 'again') ? 'again' : 'ok') : own.some((s) => ['ok', 'again', 'unclear'].includes(s.state)) ? 'part' : 'none';
        return { ...r, steps: own.map((s) => s.id), ok: r.fact || all, state };
      });
    const reqTally = (list) => ({ total: list.length, ok: list.filter((r) => r.ok && r.state !== 'fail').length, part: list.filter((r) => r.state === 'part').length, again: list.filter((r) => r.state === 'again').length, fail: list.filter((r) => r.state === 'fail').length, built: list.filter((r) => r.built).length, get pct() { return pct(this.ok, this.total); } });
    const all = steps.flatMap((s) => s.records);
    const inVer = (v) => all.filter((r) => r.ver === v);
    const vers = [...new Set([...data.approvals.map((a) => a.ver), ...all.map((r) => r.ver)])].sort(cmp).reverse();
    return {
      ver, steps, reqs, defects: found, total: tally(steps), req: reqTally(reqs),
      modules: data.modules.map((m) => ({ ...m, steps: steps.filter((s) => s.m === m.id), ...tally(steps.filter((s) => s.m === m.id)) })),
      phases: data.phases.map((p) => ({ k: p.k, t: p.title, ...reqTally(reqs.filter((r) => r.phase === p.k)) })).filter((p) => p.total),
      bugs: { total: found.length, open: found.filter((b) => b.group === 'open').length, fixed: found.filter((b) => b.group === 'fixed').length, again: found.filter((b) => b.group === 'again').length, closed: found.filter((b) => b.group === 'closed').length },
      records: { total: all.length, repeats: all.length - steps.filter((s) => s.records.length).length, noEvidence: all.filter((r) => r.result === 'ok' && !r.images.length).length },
      versions: vers.map((v) => ({ ver: v, records: inVer(v).length, ok: inVer(v).filter((r) => r.result === 'ok').length, fail: inVer(v).filter((r) => r.result === 'fail').length,
        listed: ((data.approvals.find((a) => a.ver === v) || {}).checks || []).length, sessions: Object.values((docs[v] || {}).sessions || {}), notes: Object.entries((docs[v] || {}).notes || {}).filter(([, n]) => n.text).map(([id, n]) => ({ id, text: n.text, at: n.at })), decision: (docs[v] || {}).decision || '' }))
    };
  }
  // Pirmais solis, kas vēl jāizdara; vispirms neizdevušos un atkārtojamos, ja prasa `redo`.
  const todo = (s) => ['none', 'again'].includes(s.state);
  return { progress, records, defects, cmp, todo, STATES };
})();
if (typeof module !== 'undefined') module.exports = Soli;
