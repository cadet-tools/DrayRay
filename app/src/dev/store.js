// Izstrādātāja režīma dati: žurnāls un rādīšanas palīgu izvēles. Tikai šī pārlūka krātuvē, nekur netiek sūtīti.
export const ON_KEY = 'dryray_dev_v1';
export const LOG_KEY = 'dryray_devlog_v1';
export const FLAGS_KEY = 'dryray_devflags_v1';
export const LIMIT = 1500;

const read = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (_) { return empty; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };

export const isOn = () => read(ON_KEY, false) === true;
export function setOn(on) {
  if (on) { write(ON_KEY, true); return; }
  // Izslēdzot noņem arī palīgus un žurnālu: parastā lietošanā no izstrādātāja režīma nekas nepaliek.
  for (const key of [ON_KEY, LOG_KEY, FLAGS_KEY]) { try { localStorage.removeItem(key); } catch (_) { /* privātais režīms */ } }
}

export const readLog = () => { const list = read(LOG_KEY, []); return Array.isArray(list) ? list : []; };
export function appendLog(entries) {
  let list = readLog().concat(entries).slice(-LIMIT);
  // Pilnā krātuvē patur jaunāko pusi: žurnāls nedrīkst aizņemt vietu treniņu datiem.
  while (!write(LOG_KEY, list) && list.length > 1) list = list.slice(Math.ceil(list.length / 2));
}
export const clearLog = () => write(LOG_KEY, []);

export const readFlags = () => read(FLAGS_KEY, {});
export const setFlag = (name, on) => write(FLAGS_KEY, { ...readFlags(), [name]: on });

export const openPanel = () => window.open('dev.html', 'dryray-dev', 'popup,width=960,height=800');
