// Google pieteikšanās (Google Identity Services). Skriptu ielādē tikai tad, kad lietotājs spiež „Pieteikties”.
// ID marķiera parakstu pārlūkā nepārbauda: vārds un `sub` der datu atzīmēšanai, nevis tiesību piešķiršanai.
// Marķieri un profilu neglabā; pēc lapas aizvēršanas jāpiesakās no jauna.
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
  let user = null;
  return {
    user: () => user,
    // Ielādē Google un tā pogu ieliek norādītajā vietā; pašu pieteikšanos veic Google logs.
    async signIn(box) {
      await loadGsi();
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          try { user = readIdToken(credential, clientId); onChange(); } catch (error) { onError(error); }
        }
      });
      window.google.accounts.id.renderButton(box, { type: 'standard', size: 'large', theme: 'outline' });
    },
    async signOut() {
      window.google?.accounts?.id?.disableAutoSelect();
      user = null;
    }
  };
}
