// Vienīgā vieta, kur saskarne uzzina, kas ir pieteicies. Bez sniedzēja visi lieto programmu bez konta.
// Imitētas pieteikšanās nav, un paroles programmai nav vispār.
//
// Sniedzējs (account/google.js) ir objekts
//   { user(): { sub, name, email } | null, signIn(vieta): Promise, signOut(): Promise }
// Lietotāju atpazīst pēc `sub`, nevis e-pasta. Pārlūkā zināmā identitāte NAV piekļuves pārbaude:
// tiesības drīkst dot tikai serveris, kas pats pārbauda Google parakstu (posms 10).
let provider = null;
const listeners = new Set();

// Sākuma ekrāna Google kartīte: pieteikšanās lapa pati turpina, lai poga nav jāspiež otrreiz.
let wished = false;
export const wishSignIn = () => { wished = true; };
export const takeSignInWish = () => { const was = wished; wished = false; return was; };

export const authProvider = () => provider;
export const currentUser = () => provider?.user() ?? null;
export const onAuth = (fn) => { listeners.add(fn); };
export const authChanged = () => listeners.forEach((fn) => fn());
export function setAuthProvider(next) { provider = next; authChanged(); }
