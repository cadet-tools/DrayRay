// Aprobācijas režīma sākums programmas logā. Ir TIKAI testa vides būvē (cloudflare/build-test.cjs); publiskajā vidē šīs mapes nav.
// Programmu nemaina: augšējā joslā pieliek slēdzi (riks.js), un panelis atveras savā logā (panelis.html).
(() => {
  if (window !== window.top) return;
  let known = false;
  try { known = localStorage.getItem('aprobacija.ierice') === '1'; } catch { return; }
  // Dalībnieka telefons, kas pievienojas ar QR vai kodu, aprobācijas daļu nesaņem vispār.
  if (!known && /^#\/(savienot\/|kods)/.test(location.hash)) return;
  const base = document.currentScript.src;
  addEventListener('DOMContentLoaded', () => import(new URL('riks.js', base).href).catch((e) => console.error('aprobācija', e)));
})();
