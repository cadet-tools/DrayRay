// Mērķa vietas. Šobrīd apļu mērķa četras puses un centrs; jauno mērķu lapu zonas pievieno šeit.
export const ZONES = ['top', 'right', 'bottom', 'left'];
// „center” ir 9 vai 10 punkti; nejaušā secībā to neliek, lai duelis paliek četrās zonās.
export const CENTER = 'center';

export const hit = (s) => s.score > 0;

export function zoneOf(s, aspect) {
  const dx = s.u - 0.5, dy = s.v - aspect / 2;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'bottom' : 'top');
}

export const inZone = (s, want, aspect) => (want === CENTER ? s.score >= 9 : zoneOf(s, aspect) === want);

export const shuffle = (list, random) => {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
