// Saite starp programmas logu un aprobācijas paneli. Lieto pārlūka krātuvi, nevis tiešas ziņas: divos monitoros maiņa pienāk uzreiz,
// bet telefonā, kur fona cilne guļ, tā sagaida pārslēgšanos un nepazūd. Atslēgas nesākas ar „dryray”, lai programmas dati paliktu atsevišķi.
//   aprobacija.riks     programma → panelis: kura sadaļa, valoda un versija atvērta
//   aprobacija.panelis  panelis → programma: vai režīms ieslēgts, vai panelis redzams, pašreizējais solis un komanda
//   aprobacija.n.*      programma → panelis: viens notikums vienā ierakstā; panelis to nolasa un izdzēš
const RIKS = 'aprobacija.riks', PANELIS = 'aprobacija.panelis', NOTE = 'aprobacija.n.', MAX = 300;
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const write = (k, v) => { try { const s = JSON.stringify(v); if (localStorage.getItem(k) !== s) localStorage.setItem(k, s); } catch { /* krātuve pilna: nākamā maiņa mēģinās vēlreiz */ } };
const noteKeys = () => { try { return Object.keys(localStorage).filter((k) => k.startsWith(NOTE)).sort(); } catch { return []; } };
let n = 0;

export const PANEL_WINDOW = 'dryray-aprobacija', APP_WINDOW = 'dryray-riks';
export const own = (key) => key === null || key.startsWith('aprobacija.');
export const riks = () => read(RIKS), panelis = () => read(PANELIS);
export const setRiks = (v) => write(RIKS, { ...read(RIKS), ...v });
export const setPanelis = (v) => write(PANELIS, { ...read(PANELIS), ...v });
export function send(note) {
  if (noteKeys().length >= MAX) return;
  write(`${NOTE}${Date.now()}.${String(n++).padStart(6, '0')}.${Math.random().toString(36).slice(2, 7)}`, note);
}
export function take() {
  return noteKeys().map((k) => { const v = read(k); localStorage.removeItem(k); return v; }).filter((v) => v.type);
}
