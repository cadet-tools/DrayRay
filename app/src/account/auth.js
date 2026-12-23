// Vienīgā vieta, kur saskarne uzzina, kas ir pieteicies. Pakalpojums vēl nav izvēlēts, tāpēc
// sniedzēja nav un visi ir viesi. Imitētas pieteikšanās nav un paroles nekur netiek glabātas.
//
// Integrācija (docs/arhivs/DRAYRAY_KONTI.md): izvēlētā pakalpojuma adapteris izsauc setAuthProvider ar objektu
//   { user(): { name, email } | null, signIn(email, password), signUp(name, email, password),
//     resetPassword(email), signOut() }   // darbības atgriež Promise; kļūdu gadījumā tas tiek noraidīts
let provider = null;
const listeners = new Set();

export const authProvider = () => provider;
export const currentUser = () => provider?.user() ?? null;
export const onAuth = (fn) => { listeners.add(fn); };
export const authChanged = () => listeners.forEach((fn) => fn());
export function setAuthProvider(next) { provider = next; authChanged(); }
