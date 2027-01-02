// Digitālais mērķis ar numurētiem trāpījumiem (maketi 11, 12, 17). Tikai zīmē datus; punktus neskaita.
import { put } from '../i18n.js';
import { isFar } from '../scoring.js';
import { artMarkup, outline } from '../targets/picture.js';

const FLASH = 0.45; // cik sekundes laika joslā mirdz trāpījuma brīdis
const NS = 'http://www.w3.org/2000/svg';
const node = (tag, attrs, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
};

// Pele iezīmē uzbraucot; pirksts — ar vienu pieskārienu, otrs pieskāriens noņem.
let tapped = null;
export function hoverOrTap(node, i, highlight) {
  node.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') highlight(i); });
  node.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') highlight(-1); });
  node.addEventListener('click', (e) => {
    const off = e.pointerType !== 'mouse' && tapped === i;
    tapped = off ? null : i;
    highlight(off ? -1 : i);
  });
}

// Koordinātes mērķa platuma daļās, kā dzinējā: centrs (0.5, aspect/2).
// sheet: zonu lapa (targets/catalog.js) — tad gredzenu vietā rāda tās zīmējumu.
export function targetSvg(config, label, sheet = null) {
  const { rings, ringStep, targetAspect } = config;
  const cx = 500, cy = 500, unit = 1000; // 1 = mērķa platums
  const R = (s) => ringStep * (rings - s + 1) * unit;
  const svg = node('svg', { viewBox: sheet ? '-30 -30 1060 1060' : '0 0 1000 1000', class: 'dtarget' });
  // Bez nosaukuma attēls atkārto punktus, kas ir tekstā blakus.
  if (label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); } else svg.setAttribute('aria-hidden', 'true');
  const zones = node('g', {});
  if (sheet) {
    // Lapas zīmējums ir milimetros; mērķa platums 186 mm = 1000 vienības, centrs (105; 148,5).
    const k = unit / config.markerSpanXmm;
    const art = node('g', { transform: `translate(${cx - 105 * k} ${cy - 148.5 * k}) scale(${k})` });
    art.innerHTML = artMarkup(sheet);
    svg.append(node('rect', { x: 0, y: -30, width: 1000, height: 1060, fill: '#c0c0c0' }), art, node('rect', { x: 0, y: -30, width: 1000, height: 1060, class: 'dt-tint' }), zones);
  } else {
    svg.append(node('rect', { x: 0, y: 0, width: 1000, height: 1000, class: 'dt-paper' }),
      node('circle', { cx, cy, r: R(7), class: 'dt-black' }));
    for (let s = 1; s <= rings; s++) svg.append(node('circle', { cx, cy, r: R(s), class: s >= 7 ? 'dt-ring in' : 'dt-ring' }));
    for (let s = 1; s < rings; s++) {
      const r = (R(s) + R(s + 1)) / 2;
      svg.append(node('text', { x: cx, y: cy - r, class: s + 1 > 7 ? 'dt-no in' : 'dt-no' }, s));
    }
    // Trāpītie gredzeni: zem ciparu un punktu zīmējuma.
    svg.querySelector('.dt-no').before(zones);
  }
  const marks = node('g', {});
  const lines = node('g', {});
  const dots = node('g', {});
  const banner = node('text', { x: cx, y: cy, class: 'dt-banner' });
  svg.append(marks, lines, dots, banner);
  const raw = (p) => [cx + (p.u - 0.5) * unit, cy + (p.v - targetAspect / 2) * unit];
  // Redzamā laukuma puse; 500 ir tieši lapa. Tālus trāpījumus parāda, attālinot visu mērķi.
  // Zonu lapas zīmējums ir nedaudz augstāks par mērķa kvadrātu.
  const base = sheet ? 530 : 500;
  let half = base;
  const clamp = (v) => Math.max(520 - half, Math.min(480 + half, v));
  const at = (p) => raw(p).map(clamp);
  const fit = (shots) => {
    half = Math.max(base, ...shots.filter((s) => isFar(s, targetAspect)).flatMap(raw).map((v) => Math.abs(v - 500) + 60));
    svg.setAttribute('viewBox', `${500 - half} ${500 - half} ${2 * half} ${2 * half}`);
    svg.style.setProperty('--zoom', half / 500);
  };
  // Vingrinājuma iekrāsotās vietas (drills/marks.js).
  svg.setMarks = (list) => marks.replaceChildren(...list.map((z) => node('polygon', { points: outline(z).map(([u, v]) => raw({ u, v }).join(',')).join(' '), class: z.done ? 'dt-mark done' : 'dt-mark' })));
  const path = (list) => list.map((p) => at(p).join(',')).join(' ');
  // Rezultātā papildus: kustības līnijas, līnija starp trāpījumiem un izcelšana, uzvedot.
  let scores = [];
  let run = 0; // atskaņošanas kārtas numurs; jauns zīmējums to pārtrauc
  const stop = () => {
    run += 1;
    svg.querySelector('.dt-laser')?.remove();
    svg.querySelector('.dt-flash')?.remove();
    lines.querySelector('.dt-seen')?.remove();
    [...dots.children, ...lines.children, ...zones.children].forEach((n) => { n.style.display = ''; n.classList.remove('dt-old'); });
    svg.classList.remove('playing', 'focus');
  };
  svg.stop = () => { stop(); svg.highlight(-1); };
  let shown = { shots: [], options: {} };
  svg.setShots = (shots, { traces = false, connect = false, onHover } = {}) => {
    stop();
    shown = { shots, options: { traces, connect } };
    fit(shots);
    lines.replaceChildren();
    // Rezultātā (connect) iekrāso visus gredzenus, kuros trāpīts.
    zones.replaceChildren(...(connect && !sheet ? [...new Set(shots.map((s) => s.score).filter(Boolean))] : []).map((score) => (score === rings
      ? node('circle', { cx, cy, r: R(rings), class: 'dt-zone full', 'data-score': score })
      : node('circle', { cx, cy, r: (R(score) + R(score + 1)) / 2, 'stroke-width': R(score) - R(score + 1), class: 'dt-zone', 'data-score': score }))));
    scores = shots.map((s) => s.score);
    if (connect && shots.length > 1) lines.append(node('polyline', { points: path(shots), class: 'dt-connect' }));
    if (traces) shots.forEach((shot, i) => {
      if (shot.trace?.length > 1) lines.append(node('polyline', { points: path(shot.trace), class: 'dt-trace', 'data-i': i }));
    });
    dots.replaceChildren(...shots.map((shot, i) => {
      const [x, y] = at(shot);
      const g = node('g', { class: shot.score ? 'dt-shot' : 'dt-shot miss', 'data-i': i });
      g.append(node('circle', { cx: x, cy: y, r: 22 * half / 500 }), node('text', { x, y }, i + 1));
      if (onHover) {
        hoverOrTap(g, i, onHover);
      }
      return g;
    }));
  };
  // Atskaņo šāvienus pa vienam: punkts parādās un iet pa ierakstīto kustību (līdz 1,2 s pēc trāpījuma).
  svg.play = (shots, onStep) => {
    stop();
    const me = run;
    const marks = [...dots.children];
    const paths = [...lines.children];
    const rings = [...zones.children];
    [...marks, ...paths, ...rings].forEach((n) => { n.style.display = 'none'; });
    svg.classList.add('playing');
    const laser = node('circle', { r: 30, class: 'dt-laser' });
    const trail = node('polyline', { class: 'dt-trace hi' });
    lines.append(trail);
    svg.append(laser);
    const finish = () => {
      trail.remove();
      laser.remove();
      [...marks, ...paths, ...rings].forEach((n) => { n.style.display = ''; });
      svg.classList.remove('playing');
      svg.highlight(-1);
      onStep(-1);
    };
    const step = (i) => {
      if (me !== run) return;
      if (i >= shots.length) { finish(); return; }
      const shot = shots[i];
      const pts = shot.trace?.length ? shot.trace : [{ u: shot.u, v: shot.v, t: 0 }];
      const length = pts[pts.length - 1].t || 0;
      const duration = Math.max(700, Math.min(1500, length * 1000));
      const from = performance.now();
      trail.setAttribute('points', '');
      svg.highlight(i);
      onStep(i);
      const frame = () => {
        if (me !== run) return;
        const k = Math.min(1, (performance.now() - from) / duration);
        const seen = pts.filter((p) => p.t <= k * length);
        const [x, y] = at(seen[seen.length - 1] || pts[0]);
        laser.setAttribute('cx', x);
        laser.setAttribute('cy', y);
        trail.setAttribute('points', path(seen));
        if (k < 1) { requestAnimationFrame(frame); return; }
        marks[i].style.display = '';
        rings.filter((n) => Number(n.dataset.score) === shot.score).forEach((n) => { n.style.display = ''; });
        setTimeout(() => step(i + 1), 450);
      };
      requestAnimationFrame(frame);
    };
    step(0);
  };
  // Viens laika joslas brīdis (flow/replay.js): iepriekšējie šāvieni blāvi, pēdējam kustība līdz `since` sekundei.
  // last: jau izšautā šāviena kārta vai -1; following: vai vēl rāda kustību pēc tā.
  svg.showMoment = (shots, last, since, following) => {
    svg.classList.add('playing');
    const hide = (n, off) => { n.style.display = off ? 'none' : ''; };
    const index = (n) => Number(n.dataset.i);
    [...dots.children].forEach((n) => { const i = index(n); hide(n, i > last); n.classList.toggle('dt-old', i < last || !following); n.classList.toggle('hi', following && i === last); });
    [...lines.children].filter((n) => !n.classList.contains('dt-seen')).forEach((n) => { const i = index(n); hide(n, !(i < last || (i === last && !following))); n.classList.add('dt-old'); n.classList.remove('hi'); });
    [...zones.children].forEach((n) => { hide(n, !following || Number(n.dataset.score) !== shots[last].score); n.classList.remove('hi'); });
    const put1 = (cls, make, on, attrs) => {
      let n = svg.querySelector(`.${cls}`);
      if (!on) { n?.remove(); return; }
      if (!n) n = make();
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    };
    const shot = shots[last], seen = following ? (shot.trace?.length ? shot.trace : [shot]).filter((p, i) => !i || p.t <= since) : [];
    const end = seen.length ? at(seen[seen.length - 1]) : [0, 0], hitAt = following ? at(shot) : [0, 0];
    put1('dt-seen', () => lines.appendChild(node('polyline', { class: 'dt-trace hi dt-seen' })), seen.length > 1, { points: path(seen) });
    put1('dt-laser', () => svg.appendChild(node('circle', { class: 'dt-laser' })), seen.length > 1, { r: 26 * half / 500, cx: end[0], cy: end[1] });
    put1('dt-flash', () => svg.appendChild(node('circle', { class: 'dt-flash' })), following && since < FLASH, { r: (24 + since * 150) * half / 500, cx: hitAt[0], cy: hitAt[1], opacity: Math.max(0, 1 - since / FLASH) });
  };
  svg.highlight = (i) => {
    svg.classList.toggle('focus', i >= 0);
    svg.querySelectorAll('[data-i]').forEach((n) => n.classList.toggle('hi', Number(n.dataset.i) === i));
    svg.querySelectorAll('[data-score]').forEach((n) => n.classList.toggle('hi', Number(n.dataset.score) === scores[i]));
  };
  svg.setBanner = (text) => { if (banner.textContent !== text) banner.textContent = text; };
  // Pieskāriens mērķim to atver pa visu ekrānu; tur vēl var pietuvināt un pārbīdīt.
  svg.zoomable = () => {
    svg.classList.add('zoomable');
    svg.addEventListener('click', (e) => { if (!(e.target.closest?.('.dt-shot'))) openZoom(config, shown, sheet); });
    return svg;
  };
  return svg;
}

export function openZoom(config, { shots, options = {} }, sheet = null) {
  document.querySelectorAll('.zoom-dlg').forEach((d) => d.close());
  const big = targetSvg(config, '', sheet);
  big.setShots(shots, options);
  const area = document.createElement('div');
  area.className = 'zoom-area';
  area.append(big);
  const make = (key, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    put(b, key);
    b.addEventListener('click', fn);
    return b;
  };
  const dlg = document.createElement('dialog');
  dlg.className = 'zoom-dlg';
  // Pietuvina ap pieskārienu; vēl viens pieskāriens atgriež visu mērķi.
  const zoom = (at = null) => {
    const on = !area.classList.contains('in');
    const box = area.getBoundingClientRect();
    const fx = at ? (at.clientX - box.left) / box.width : 0.5, fy = at ? (at.clientY - box.top) / box.height : 0.5;
    area.classList.toggle('in', on);
    put(toggle, on ? 'zoom.out' : 'zoom.in');
    if (on) { area.scrollLeft = fx * area.scrollWidth - box.width / 2; area.scrollTop = fy * area.scrollHeight - box.height / 2; }
  };
  const toggle = make('zoom.in', () => zoom());
  big.addEventListener('click', zoom);
  const bar = document.createElement('div');
  bar.className = 'zoom-bar';
  bar.append(toggle, make('common.close', () => dlg.close()));
  dlg.append(area, bar);
  dlg.addEventListener('close', () => dlg.remove());
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
}
