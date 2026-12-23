// Licencēšanas pamats (posms 10): noteikumi no docs/DRYRAY_PRODUKTS.md 6. sadaļas kā tīras funkcijas.
// Programma tos vēl NEIZMANTO un neko neierobežo. Pārlūkā tos var apiet, tāpēc īstā pārbaude
// (identitāte, izmēģinājumu skaits, licences paraksts) notiks serverī.
export const ENFORCE = false; // vienīgais slēdzis: izstrādē viss atvērts bez maksas
export const FREE_TRIALS = 3;

// license: { until } | null (until: ms vai null bez termiņa); trials: pabeigto sēriju vai nodarbību eventId.
export function access({ user = null, license = null, trials = [] } = {}, { enforce = ENFORCE, now = Date.now() } = {}) {
  const left = Math.max(0, FREE_TRIALS - new Set(trials).size);
  const allow = (canStart, reason) => ({ canStart, canViewResults: true, reason, trialsLeft: left });
  if (!enforce) return allow(true, 'open');
  if (!user) return allow(false, 'signIn');
  if (license && (license.until == null || license.until > now)) return allow(true, 'license');
  return left > 0 ? allow(true, 'trial') : allow(false, 'trialsUsed');
}

// Ar to pašu eventId divreiz neskaita.
export const useTrial = (trials, eventId) => (trials.includes(eventId) ? trials : [...trials, eventId]);
