// Aprobācijas režīma sākums. Ir TIKAI testa vides būvē (cloudflare/build-test.cjs); publiskajā vidē šīs mapes nav.
// Tajā pašā adresē izveido plānu apvalku: programma, neko tajā nemainot, darbojas visā logā, bet panelis atveras tai blakus.
// Tāpēc režīmu var ieslēgt un izslēgt bez pārlādes: programma, kamera un iesāktā sērija paliek, mainās tikai laukuma platums.
(() => {
  if (window !== window.top) return;
  let known = false;
  try { known = localStorage.getItem('dryray.aprobacija.ierice') === '1'; } catch { return; }
  // Dalībnieka telefons, kas pievienojas ar QR vai kodu, aprobācijas daļu nesaņem vispār.
  if (!known && /^#\/(savienot\/|kods)/.test(location.hash)) return;
  const base = new URL('./aprobacija/', location.href).href;
  // Atlikušo lapu pārlūks nolasa kā slēptu tekstu, lai programma nestartē divreiz.
  document.head.insertAdjacentHTML('beforeend', '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>DRYRAY</title><link rel="icon" href="./assets/dr-mark.png">');
  document.write('<plaintext hidden id="apRest">');
  addEventListener('DOMContentLoaded', () => {
    document.body.replaceChildren();
    const css = (href) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href }));
    css('./css/app.css'); css(`${base}panel.css`);
    const frame = Object.assign(document.createElement('iframe'), { id: 'apFrame', title: 'DRYRAY', allow: 'autoplay; fullscreen; screen-wake-lock; clipboard-write' });
    frame.src = location.href;
    document.body.append(frame);
    import(`${base}panel.js`).catch((e) => console.error('aprobācija', e));
  });
})();
