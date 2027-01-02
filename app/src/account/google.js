// Google pieteikšanās (Google Identity Services). Skriptu ielādē tikai tad, kad lietotājs spiež „Pieteikties”.
// ID marķiera parakstu pārlūkā nepārbauda: vārds un `sub` der datu atzīmēšanai, nevis tiesību piešķiršanai.
// Marķierus un profilu neglabā; pēc lapas aizvēršanas jāpiesakās no jauna.
// Drive atļauju prasa atsevišķi un tikai tad, kad lietotājs ieslēdz sinhronizāciju.
import { DRIVE_SCOPE } from '../sync/drive.js';
const GSI = 'https://accounts.google.com/gsi/client';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

export function readIdToken(token, clientId, now = Date.now()) {
  const part = String(token).split('.')[1];
  if (!part) throw new Error('id-token: malformed');
  const bytes = Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const claims = JSON.parse(new TextDecoder().decode(bytes));
  if (claims.aud !== clientId || !ISSUERS.includes(claims.iss) || !(claims.exp * 1000 > now) || !claims.sub) {
    throw new Error('id-token: wrong audience, issuer or expired');
  }
  return { sub: String(claims.sub), name: String(claims.name || ''), email: String(claims.email || '') };
}

let loading = null;
const loadGsi = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GSI;
    s.onload = () => resolve();
    s.onerror = () => { loading = null; s.remove(); reject(new Error('gsi: script did not load')); };
    document.head.append(s);
  });
  return loading;
};

export function googleProvider(clientId, { onChange, onError }) {
  let user = null, idToken = '';
  return {
    user: () => user,
    // Pašu marķieri pārbauda licenču serveris; tikai atmiņā, derīgs ap stundu.
    idToken: () => idToken,
    // Ielādē Google un tā pogu ieliek norādītajā vietā; pašu pieteikšanos veic Google logs.
    async signIn(box) {
      await loadGsi();
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          try { user = readIdToken(credential, clientId); idToken = credential; onChange(); } catch (error) { onError(error); }
        }
      });
      window.google.accounts.id.renderButton(box, { type: 'standard', size: 'medium', theme: 'filled_black', locale: document.documentElement.lang || 'lv' });
    },
    // Īslaicīgs piekļuves marķieris tikai programmas mapei Drive. Jāizsauc no klikšķa.
    async driveToken(email = '') {
      await loadGsi();
      const oauth = window.google.accounts.oauth2;
      return new Promise((resolve, reject) => {
        const denied = (why) => reject(Object.assign(new Error(`drive token: ${why}`), { code: 'denied' }));
        oauth.initTokenClient({
          client_id: clientId,
          scope: DRIVE_SCOPE,
          ...(email ? { login_hint: email } : {}),
          callback: (r) => {
            if (!r.access_token || !oauth.hasGrantedAllScopes(r, DRIVE_SCOPE)) denied(r.error || 'scope');
            else resolve({ value: r.access_token, seconds: Number(r.expires_in) || 3600 });
          },
          error_callback: (e) => denied(e?.type || 'popup')
        }).requestAccessToken();
      });
    },
    async signOut() {
      window.google?.accounts?.id?.disableAutoSelect();
      user = null;
      idToken = '';
    }
  };
}
