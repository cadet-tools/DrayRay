// Atsevišķas lapas (mērķu druka, projektora logs, izstrādātāja panelis) bez pieteikšanās neatveras arī ar tiešu adresi.
// Kur licences kontroles nav, neko nemaina.
import { certificateClaims, enforced } from './licence.js';
import { signedInElsewhere } from '../data/accounts.js';

// Testa vidē īpašnieks, kas ienācis aprobācijas režīmā (to pārbauda testa vides serveris), drīkst pārbaudīt programmu
// arī bez Google pieteikšanās. Publiskajā vidē šādas adreses nav.
export const approver = (base = './') => fetch(`${base}aprobacija/es`, { cache: 'no-store' }).then((r) => r.json()).then((r) => r.owner === true, () => false);

export async function guardPage(base = './') {
  if (!enforced()) return;
  const page = document.documentElement;
  page.style.visibility = 'hidden';
  if (await signedInElsewhere() || await certificateClaims() || await approver(base)) { page.style.visibility = ''; return; }
  location.replace(`${base}index.html`);
  await new Promise(() => {}); // lapu tālāk neveido
}
