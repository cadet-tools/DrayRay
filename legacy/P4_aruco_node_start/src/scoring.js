export function scoreOf(u, v, config) {
  const radius = Math.hypot(u - 0.5, v - 0.5);
  if (radius > config.outerRadius) return 0;
  return Math.max(0, Math.min(10, 10 - Math.floor(radius / config.ringStep)));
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
