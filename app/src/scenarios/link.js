// Saite no nodarbības vai treniņa uz Studio scenāriju: kurš scenārijs un kura tā versija ielikta sagatavošanā.
// Tā ir momentuzņēmums: vēlākas scenārija izmaiņas to un jau saglabātos rezultātus nemaina.
import { MIX_ID, PARTS, cleanMix } from '../drills/mix.js';

const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Gatavajām konfigurācijām saites nav: tās ir pats vingrinājums bez savām izvēlēm.
export const linkOf = (s) => (s && s.origin !== 'ready' ? { id: s.id, rev: s.rev, name: s.name, exercise: s.exercise, shots: s.shots, ...(s.mix ? { mix: cleanMix(s.mix) } : {}) } : null);

export function cleanLink(v) {
  if (!v || typeof v.id !== 'string' || !/^s-[a-z0-9-]{3,60}$/.test(v.id) || !Number.isInteger(v.rev) || typeof v.exercise !== 'string' || !Number.isInteger(v.shots)) return undefined;
  // Jauktajam sastāvs ir saitē: nodarbība notiek ar to, kas tika sagatavots, arī ja scenāriju pa to laiku labo vai izdzēš.
  const mix = v.exercise === MIX_ID ? cleanMix(v.mix) : null;
  if (mix && mix.parts.length < PARTS.min) return undefined;
  return { id: v.id, rev: v.rev, name: text(v.name, 60), exercise: v.exercise.slice(0, 40), shots: v.shots, ...(mix ? { mix } : {}) };
}

// Vai izvēlētais vingrinājums vēl ir tas, ko noteica scenārijs. Attālumu, pozīcijas un noteikšanu drīkst mainīt.
export const linkFits = (link, { exercise, shotCount }) => !!link && link.exercise === exercise && (exercise !== 'custom' || link.shots === shotCount);

// Lauki rezultāta ierakstam (results.js).
export const stamp = (link) => (link ? { scenarioId: link.id, scenarioRev: link.rev, scenarioName: link.name } : {});
