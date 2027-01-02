// Vēro tikai to, kas vajadzīgs aprobācijai: kura sadaļa atvērta, vai izpildās soļa tehniskais kritērijs un vai programmā rodas kļūda.
// Nelasa ievades laukus, neieraksta ekrānu, attēlu vai skaņu un programmu nemaina. Izslēgtā režīmā nedara neko.
export const clean = (s) => String(s || '')
  .replace(/https?:\/\/[^\s"')]+/g, (u) => { try { return new URL(u).pathname.split('/').pop() || '/'; } catch { return ''; } })
  .replace(/#\/?savienot\/\S*/g, '#/savienot').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '…').replace(/["„“”«»][^"„“”«»]*["„“”«»]/g, '„…”').replace(/[\w-]{20,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, 200);

export function device() {
  const u = navigator.userAgent, b = /Edg\/(\d+)/.exec(u) || /Firefox\/(\d+)/.exec(u) || /Chrome\/(\d+)/.exec(u) || /Version\/(\d+).*Safari/.exec(u);
  const os = /iPhone|iPad/.exec(u)?.[0] || (/Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : '?');
  const name = /Edg\//.test(u) ? 'Edge' : /Firefox/.test(u) ? 'Firefox' : /Chrome/.test(u) ? 'Chrome' : 'Safari';
  return `${os}, ${name} ${b ? b[1] : ''}`.trim();
}

export function watch({ section, met, event, problem }) {
  let on = false, last = '', step = null, done = new Set(), tick = performance.now(), quiet = tick + 15000;
  const where = () => {
    const app = document.getElementById('app');
    if (app && !app.classList.contains('hidden')) return 'trenins';
    return decodeURI(location.hash).replace(/^#\/?/, '').split('/')[0] || 'sakums';
  };
  // Redzams, nevis tikai ielikts lapā.
  const shown = (css) => { try { return [...document.querySelectorAll(css)].some((x) => x === document.documentElement || x.getClientRects().length > 0); } catch { return false; } };
  const err = (kind, text) => { const x = clean(text); if (on && x) problem({ kind, title: x, section: where(), sig: `${kind}|${where()}|${x}`.slice(0, 200) }); };
  addEventListener('error', (e) => {
    if (e.target && e.target !== window && e.target.tagName) err('resource', `${e.target.tagName.toLowerCase()} ${e.target.src || e.target.href || ''}`);
    else err('error', `${e.message} (${String(e.filename || '').split('/').pop()}:${e.lineno || 0})`);
  }, true);
  addEventListener('unhandledrejection', (e) => err('error', e.reason?.message || String(e.reason)));
  addEventListener('offline', () => on && event('offline'));
  addEventListener('online', () => on && event('online'));
  try {
    new PerformanceObserver((l) => { for (const r of l.getEntries()) if (r.responseStatus >= 400 && new URL(r.name).origin === location.origin) err('resource', `HTTP ${r.responseStatus} ${r.name}`); }).observe({ type: 'resource' });
  } catch { /* vecāks pārlūks */ }
  function check() {
    const now = performance.now(), gap = now - tick; tick = now;
    const s = where();
    if (s !== last) { last = s; section(s); if (on) event('section'); }
    if (!on || document.hidden) return;
    if (gap > 8000 && gap < 120000 && now > quiet) err('freeze', `> ${Math.round(gap / 1000)} s`);
    if (step) for (const [i, c] of step.techDef.entries()) if (!done.has(i) && shown(c.css)) { done.add(i); met(step, i, c); }
  }
  setInterval(check, 400);
  addEventListener('visibilitychange', () => { tick = performance.now(); quiet = tick + 3000; });
  return { set: (v) => { on = v; }, step: (s, before = []) => { step = s; done = new Set(before); }, where };
}
