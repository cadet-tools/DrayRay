// Grupas izkliede milimetros: mazāka ir labāka.
export function groupSize(shots, widthCm) {
  let max = 0;
  for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) max = Math.max(max, Math.hypot(shots[i].u - shots[j].u, shots[i].v - shots[j].v));
  return max * widthCm * 10;
}

export const grupesana = {
  evaluate(out, list, drill, ctx) {
    out.done = drill.shots !== null && list.length >= drill.shots;
    out.time = out.lastTime;
    out.mm = list.length > 1 ? groupSize(list, ctx.widthCm) : null;
  },
  key: (r) => [r.mm ?? Number.MAX_SAFE_INTEGER],
  headline: (r) => ({ head: 'drill.groupSize', big: r.mm === null ? '—' : `${Math.round(r.mm)} mm` })
};
