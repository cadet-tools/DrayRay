// Punktu sistēma: 10 gredzeni, 10 punktu centrā, 0 ārpus mērķa.
// Mērķa centrs plaknē ir (0.5, targetAspect/2), jo Y ass tiek mērogota ar proporciju.

function targetCenter(config) {
  return { cx: 0.5, cy: (config.targetAspect || 1) / 2 };
}

export function scoreOf(u, v, config) {
  const { cx, cy } = targetCenter(config);
  const radius = Math.hypot(u - cx, v - cy);
  if (radius > config.outerRadius) return 0;
  return Math.max(0, Math.min(config.rings, config.rings - Math.floor(radius / config.ringStep)));
}

// Vai trāpījums ir "desmitnieka" centrā (iekšējais X).
export function isCenterX(u, v, config) {
  const { cx, cy } = targetCenter(config);
  const radius = Math.hypot(u - cx, v - cy);
  return radius <= config.ringStep * 0.5;
}

// Tālu ārpus lapas: tā notiek tikai ar „tvert ap mērķi”, un tad digitālo mērķi attālina.
export function isFar({ u, v }, aspect) {
  return u < -0.08 || u > 1.08 || v < -0.08 || v > aspect + 0.08;
}

export function groupStats(shots, calibrationWidthCm) {
  let maxDistance = 0;
  for (let i = 0; i < shots.length; i++) {
    for (let j = i + 1; j < shots.length; j++) {
      const d = Math.hypot(shots[i].u - shots[j].u, shots[i].v - shots[j].v);
      if (d > maxDistance) maxDistance = d;
    }
  }
  return {
    percent: maxDistance * 100,
    mm: maxDistance * calibrationWidthCm * 10
  };
}

export function seriesSummary(shots) {
  const n = shots.length;
  const total = shots.reduce((s, x) => s + x.score, 0);
  const best = shots.reduce((m, x) => Math.max(m, x.score), 0);
  return {
    count: n,
    total,
    average: n ? total / n : 0,
    best
  };
}
