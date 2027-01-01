// Saite no nodarbības vai treniņa uz Studio scenāriju: kurš scenārijs un kura tā versija ielikta sagatavošanā.
// Tā ir momentuzņēmums: vēlākas scenārija izmaiņas to un jau saglabātos rezultātus nemaina.
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

// Gatavajām konfigurācijām saites nav: tās ir pats vingrinājums bez savām izvēlēm.
export const linkOf = (s) => (s && s.origin !== 'ready' ? { id: s.id, rev: s.rev, name: s.name, exercise: s.exercise, shots: s.shots } : null);

export function cleanLink(v) {
  if (!v || typeof v.id !== 'string' || !/^s-[a-z0-9-]{3,60}$/.test(v.id) || !Number.isInteger(v.rev) || typeof v.exercise !== 'string' || !Number.isInteger(v.shots)) return undefined;
  return { id: v.id, rev: v.rev, name: text(v.name, 60), exercise: v.exercise.slice(0, 40), shots: v.shots };
}

// Vai izvēlētais vingrinājums vēl ir tas, ko noteica scenārijs. Attālumu, pozīcijas un noteikšanu drīkst mainīt.
export const linkFits = (link, { exercise, shotCount }) => !!link && link.exercise === exercise && (exercise !== 'custom' || link.shots === shotCount);

// Lauki rezultāta ierakstam (results.js).
export const stamp = (link) => (link ? { scenarioId: link.id, scenarioRev: link.rev, scenarioName: link.name } : {});
