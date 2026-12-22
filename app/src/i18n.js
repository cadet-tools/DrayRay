// Visi saskarnes teksti vienuviet: katrai atslēgai [latviski, angliski].
// Jauns teksts vienmēr nāk ar abām valodām; to pārbauda tests/audits/valodas.cjs.
//
//   t('status.ready')                  teksts pašreizējā valodā (canvas, title)
//   put(node, 'phase.live', { n, of }) ieraksta tekstu elementā; mainot valodu, tas pārtulkojas pats
//   data-i18n="atslēga"                tas pats HTML failā
//   data-i18n-attr="title:a;aria-label:b"  atribūtiem
//
// Daudzskaitlis: { zero, one, other } pēc parametra n (latviešu „0 šāvienu, 1 šāviens, 2 šāvieni”).

const TEXTS = {
  // --- Kopīgi ---
  'app.title': ['DRY RAY — treniņu simulators', 'DRY RAY — training simulator'],
  'lang.label': ['Valoda', 'Language'],
  'common.set': ['Iestatīt', 'Set'],
  'common.close': ['Aizvērt', 'Close'],
  'common.cancel': ['Atcelt', 'Cancel'],
  'common.auto': ['Automātiski', 'Automatic'],
  'common.manual': ['Manuāli', 'Manual'],
  'common.otherCount': ['Cits skaits', 'Other number'],
  'person.n': ['Dalībnieks {n}', 'Participant {n}'],
  'target.n': ['Mērķis {n}', 'Target {n}'],
  'camera.n': ['Kamera {n}', 'Camera {n}'],
  'camera.default': ['Noklusējuma kamera', 'Default camera'],

  // --- Sākuma ekrāns ---
  'setup.title': ['Treniņa iestatīšana', 'Training setup'],
  'setup.nav': ['Iestatīšanas šūnas', 'Setup cells'],
  'setup.next': ['Tālāk: {name}', 'Next: {name}'],
  'setup.roster': ['Sadalījums', 'Assignment'],
  'setup.go': ['Uz treniņu', 'Go to training'],
  'setup.goHint': ['Ieslēgs kameras', 'Starts cameras'],
  'setup.print': ['Mērķi drukāšanai', 'Print targets'],
  'setup.printHint': ['Atver jaunā cilnē', 'Opens in a new tab'],
  'cell.shooters': ['Dalībnieki', 'Participants'],
  'cell.shots': ['Šāvieni', 'Shots'],
  'cell.mode': ['Mērķa noteikšana', 'Target detection'],
  'cell.cameras': ['Kameras', 'Cameras'],
  'shooters.count': ['Cik dalībnieku?', 'How many participants?'],
  'shooters.names': ['Vārdi (nav obligāti)', 'Names (optional)'],
  'shooters.hint': ['Vari lietot segvārdu. Vārdi saglabājas tikai šajā pārlūkā.', 'A nickname is fine. Names are stored only in this browser.'],
  'shooters.nameLabel': ['{n}. dalībnieka vārds', 'Name of participant {n}'],
  'shots.count': ['Cik šāvienu sērijā?', 'How many shots in a series?'],
  'shots.hint': ['Sērija beidzas, kad dalībnieks izšāvis visus šāvienus.', 'A series ends when the participant has fired all shots.'],
  'shots.invalid': ['Ievadi veselu skaitli no 1 līdz 100.', 'Enter a whole number from 1 to 100.'],
  'mode.question': ['Kā atrast mērķi kamerā?', 'How should the camera find the target?'],
  'mode.hintAuto': ['Programma pati atrod drukātā mērķa četrus stūra kodus.', 'The app finds the four corner codes of the printed target by itself.'],
  'mode.hintManual': ['Treniņa ekrānā noklikšķini stūra kodu ārējos stūrus: augšā pa kreisi, augšā pa labi, apakšā pa labi, apakšā pa kreisi.', 'On the training screen, click the outer corners of the corner codes: top left, top right, bottom right, bottom left.'],
  'cams.type': ['Kameras tips', 'Camera type'],
  'cams.webcam': ['Web kamera', 'Webcam'],
  'cams.ir': ['IR / Global shutter', 'IR / Global shutter'],
  'cams.irShort': ['IR', 'IR'],
  'cams.webShort': ['Web', 'Web'],
  'cams.hintWebcam': ['Krāsu kamera un redzams lāzers.', 'Color camera and a visible laser.'],
  'cams.hintIr': ['Global shutter kamera un 780 nm IR lāzers. Stingrāka aizsardzība pret viltus šāvieniem.', 'Global shutter camera and a 780 nm IR laser. Stricter protection against false shots.'],
  'cams.count': ['Cik kameru?', 'How many cameras?'],
  'cams.hintCount': ['Viena kamera var redzēt vairākus mērķus, ja tie ir blakus.', 'One camera can see several targets if they are side by side.'],
  'cams.unused': [{ zero: 'Tiks lietotas {n} kameras, jo katrai vajag savu dalībnieku.', one: 'Tiks lietota {n} kamera, jo katrai vajag savu dalībnieku.', other: 'Tiks lietotas {n} kameras, jo katrai vajag savu dalībnieku.' }, { one: '{n} camera will be used, because each one needs its own participant.', other: '{n} cameras will be used, because each one needs its own participant.' }],
  'cams.enum': ['Atļaut un atrast kameras', 'Allow and find cameras'],
  'cams.asking': ['Gaida kameras atļauju…', 'Waiting for camera permission…'],
  'cams.found': [{ zero: 'Atrastas {n} kameras', one: 'Atrasta {n} kamera', other: 'Atrastas {n} kameras' }, { one: '{n} camera found', other: '{n} cameras found' }],
  'cams.none': ['Kameras nav atrastas. Pievieno kameru un mēģini vēlreiz.', 'No cameras found. Connect a camera and try again.'],
  'cams.denied': ['Kamera nav pieejama. Pārbaudi savienojumu un pārlūka atļauju.', 'Camera unavailable. Check the connection and the browser permission.'],

  // --- Treniņa ekrāns: augša un kopējās pogas ---
  'bar.targets': ['Mērķi', 'Targets'],
  'bar.settings': ['Iestatījumi', 'Settings'],
  'bar.soundOn': ['Skaņa: ieslēgta', 'Sound: on'],
  'bar.soundOff': ['Skaņa: izslēgta', 'Sound: off'],
  'bar.menu': ['Izvēlne', 'Menu'],
  'bar.training': ['Treniņš', 'Training'],
  'bar.controls': ['Treniņa vadība', 'Training controls'],
  'all.start': ['Sākt visiem', 'Start all'],
  'all.pause': ['Pauze visiem', 'Pause all'],
  'all.resume': ['Turpināt visiem', 'Resume all'],
  'all.stop': ['Pārtraukt visiem', 'Stop all'],
  'all.restart': ['Restartēt visiem', 'Restart all'],
  'one.start': ['Sākt', 'Start'],
  'one.pause': ['Pauze', 'Pause'],
  'one.resume': ['Turpināt', 'Resume'],
  'one.stop': ['Pārtraukt', 'Stop'],
  'one.restart': ['Restartēt', 'Restart'],

  // --- Kopējais statuss ---
  'status.starting': ['Ieslēdz kameras…', 'Starting cameras…'],
  'status.reconnecting': ['Atjauno kameru…', 'Reconnecting camera…'],
  'status.searching': ['Mērķis nav atrasts. Parādi kamerai drukāto mērķi.', 'Target not found. Show the printed target to the camera.'],
  'status.cvLoading': ['Ielādē mērķu atpazīšanu…', 'Loading target recognition…'],
  'status.cvFailed': ['Mērķu atpazīšana neielādējās. Pārbaudi internetu vai loga iestatījumos izvēlies manuālu noteikšanu.', 'Target recognition did not load. Check the internet or choose manual detection in the window settings.'],
  'status.clickCorners': ['Kameras attēlā noklikšķini četru kodu ārējos stūrus. Sāc augšā pa kreisi un ej pulksteņrādītāja virzienā.', 'In the camera image, click the outer corners of the four codes. Start at the top left and go clockwise.'],
  'status.partReady': ['Gatavi {n} no {of}. Pārējiem mērķis vēl nav atrasts.', '{n} of {of} ready. The other targets are not found yet.'],
  'status.ready': ['Gatavs. Spied „Sākt”.', 'Ready. Press “Start”.'],
  'status.allReady': ['Visi gatavi. Spied „Sākt visiem”.', 'Everyone is ready. Press “Start all”.'],
  'status.countdown': ['Atskaite…', 'Countdown…'],
  'status.live': ['Sērija notiek', 'Series in progress'],
  'status.liveDone': ['Sērija notiek. Pabeiguši {n} no {of}.', 'Series in progress. {n} of {of} done.'],
  'status.paused': ['Pauze. Spied „Turpināt”.', 'Paused. Press “Resume”.'],
  'status.test': ['Tests: punkti netiek skaitīti.', 'Test: points do not count.'],
  'status.done': ['Sērija pabeigta. „Sākt” sāk jaunu sēriju.', 'Series finished. “Start” begins a new one.'],
  'status.irExposure': ['Kamera neļauj iestatīt ekspozīciju, tāpēc iespējami viltus šāvieni. Ieslēdz manuālo ekspozīciju kameras programmā.', 'The camera does not allow setting the exposure, so false shots are possible. Turn on manual exposure in the camera utility.'],
  'status.error': ['Kļūda: {msg}', 'Error: {msg}'],

  // --- Kameras kļūdas ---
  'cam.denied': ['Kamerai nav atļaujas. Atļauj to pārlūka adreses joslā un spied „Atjaunot kameru”.', 'Camera access is blocked. Allow it in the browser address bar and press “Reconnect camera”.'],
  'cam.missing': ['Kamera nav atrasta. Pievieno to un spied „Atjaunot kameru”.', 'Camera not found. Connect it and press “Reconnect camera”.'],
  'cam.busy': ['Kamera ir aizņemta. Aizver citas programmas, kas to lieto, un spied „Atjaunot kameru”.', 'The camera is in use. Close other programs that use it and press “Reconnect camera”.'],
  'cam.failed': ['Kameru neizdevās ieslēgt. Pārbaudi savienojumu un spied „Atjaunot kameru”.', 'The camera could not be started. Check the connection and press “Reconnect camera”.'],
  'cam.lost': ['Kamera atvienota. Pievieno to un spied „Atjaunot kameru”.', 'Camera disconnected. Connect it and press “Reconnect camera”.'],
  'cam.insecure': ['Pārlūks šajā adresē neļauj lietot kameru. Atver programmu ar http://localhost:8000 vai HTTPS adresi.', 'The browser does not allow the camera at this address. Open the app at http://localhost:8000 or an HTTPS address.'],
  'cam.retry': ['Atjaunot kameru', 'Reconnect camera'],
  'cam.noImage': ['Nav kameras attēla', 'No camera image'],
  'cam.waiting': ['Gaida kameru…', 'Waiting for camera…'],

  // --- Dalībnieka logs ---
  'phase.notFound': ['Mērķis nav atrasts', 'Target not found'],
  'phase.cvLoading': ['Ielādē mērķu atpazīšanu…', 'Loading target recognition…'],
  'phase.cvFailed': ['Nav mērķu atpazīšanas', 'No target recognition'],
  'phase.partial': ['Meklē mērķi: kodi {n}/4', 'Finding target: codes {n}/4'],
  'phase.found': ['Mērķis atrasts', 'Target found'],
  'phase.click': ['Noklikšķini 4 mērķa stūrus', 'Click the 4 target corners'],
  'phase.corner': ['Stūris {n} / 4', 'Corner {n} / 4'],
  'phase.ready': ['Gatavs', 'Ready'],
  'phase.test': [{ zero: 'Tests · {n} šāvienu', one: 'Tests · {n} šāviens', other: 'Tests · {n} šāvieni' }, { one: 'Test · {n} shot', other: 'Test · {n} shots' }],
  'phase.countdown': ['Atskaite…', 'Countdown…'],
  'phase.live': ['Šauj! {n}/{of}', 'Shoot! {n}/{of}'],
  'phase.paused': ['Pauze {n}/{of}', 'Paused {n}/{of}'],
  'phase.pausedNoCam': ['Pauze {n}/{of} · nav kameras', 'Paused {n}/{of} · no camera'],
  'phase.done': ['Pabeigts', 'Done'],
  'phase.doneGroup': ['Pabeigts · grupa {mm} mm', 'Done · group {mm} mm'],
  'phase.fire': ['UGUNI!', 'FIRE!'],
  'win.start': ['Sākt', 'Start'],
  'win.stop': ['Stop', 'Stop'],
  'win.test': ['Tests', 'Test'],
  'win.testOff': ['Beigt testu', 'End test'],
  'win.testTitle': ['Izmēģini lāzeru bez punktu skaitīšanas', 'Try the laser without counting points'],
  'win.details': ['Mērķis un kamera', 'Target and camera'],
  'win.fullscreen': ['Šis logs pilnekrānā', 'This window full screen'],
  'win.view': ['{name}: kameras attēls un mērķis', '{name}: camera image and target'],
  'win.target': ['Mērķis', 'Target'],
  'win.detection': ['Noteikšana', 'Detection'],
  'win.camera': ['Kamera', 'Camera'],
  'win.codes': ['Stūru kodi', 'Corner codes'],
  'win.motion': ['Kustības līnijas', 'Motion lines'],
  'win.on': ['Ieslēgtas', 'On'],
  'win.off': ['Izslēgtas', 'Off'],
  'win.locked': ['Sērijas laikā mērķi mainīt nevar.', 'The target cannot be changed during a series.'],
  'score.total': ['Punkti kopā', 'Total points'],
  'score.shots': ['Šāvieni', 'Shots'],
  'score.last': ['Pēdējais', 'Last'],
  'score.best': ['Labākais', 'Best'],
  'score.avg': ['Vidēji', 'Average'],
  'score.testShots': ['{n} testā', '{n} in test'],
  'score.shot': ['Šāviens', 'Shot'],
  'score.points': ['Punkti', 'Points'],
  'score.time': ['Laiks', 'Time'],
  'score.timeTotal': ['Kopējais laiks: {s} s', 'Total time: {s} s'],
  'score.chip': ['{n}. šāviens: {p}', 'Shot {n}: {p}'],
  'legend.hits': ['● trāpījums   ○ garām (0)', '● hit   ○ miss (0)'],
  'legend.missed': ['Garām: {n}', 'Missed: {n}'],

  // --- Gaismas rādītājs ---
  'light.title': ['Gaisma mērķa zonā', 'Light in the target area'],
  'light.peak': ['Pīķis {n}', 'Peak {n}'],
  'light.bg': ['Fons {n}', 'Background {n}'],
  'light.bgChannel': ['Fons {n} · kanāls: {ch}', 'Background {n} · channel: {ch}'],
  'light.chGreen': ['zaļš', 'green'],
  'light.chMin': ['min', 'min'],
  'light.chMax': ['pilns', 'full'],
  'light.caught': ['Lāzers noķerts', 'Laser detected'],
  'light.tooBright': ['Pārāk gaišs fons', 'Background too bright'],
  'light.tooLarge': ['Punkts pārāk liels ({n}%)', 'Spot too large ({n}%)'],
  'light.waiting': ['Gaida lāzeru', 'Waiting for laser'],
  'light.glare': ['Atspīdums (vājš kontrasts)', 'Glare (low contrast)'],
  'light.ok': ['Gaisma laba', 'Light is good'],

  // --- Iestatījumu panelis ---
  'set.series': ['Sērija', 'Series'],
  'set.camera': ['Kamera', 'Camera'],
  'set.sound': ['Skaņa', 'Sound'],
  'set.advanced': ['Papildu', 'Advanced'],
  'set.guides': ['Mērķa kodu norādes', 'Target code guides'],
  'set.guidesOn': ['Kodi: ieslēgti', 'Codes: on'],
  'set.guidesOff': ['Kodi: izslēgti', 'Codes: off'],
  'set.guidesHint': ['Sarkanā maska kameras attēlā rāda vietas, kur lāzeru var neredzēt.', 'The red mask in the camera image shows places where the laser may not be seen.'],
  'set.autocalib': ['Pielāgot gaismai', 'Adapt to the light'],
  'set.autocalibBtn': ['Auto kalibrācija', 'Auto calibration'],
  'set.exposure': ['Ekspozīcija', 'Exposure'],
  'set.exposureHint': ['Ja attēls ir pārāk gaišs, samazini.', 'Lower it if the image is too bright.'],
  'set.irChannel': ['IR kanāls', 'IR channel'],
  'set.irChannelHint': ['Ja fons ir rozā, izvēlies „Zaļš” vai „Min”.', 'If the background looks pink, choose “Green” or “Min”.'],
  'set.chAuto': ['Auto', 'Auto'],
  'set.green': ['Zaļš', 'Green'],
  'set.chMin': ['Min', 'Min'],
  'set.chOff': ['Izsl.', 'Off'],
  'set.volume': ['Skaļums', 'Volume'],
  'set.advancedHint': ['Maini tikai tad, ja šāvieni netiek ieskaitīti vai parādās viltus šāvieni.', 'Change these only if shots are missed or false shots appear.'],
  'set.threshold': ['Spilgtuma slieksnis', 'Brightness threshold'],
  'set.thresholdHint': ['Mazāk: uztver vājāku punktu. Vairāk: mazāk viltus šāvienu.', 'Lower: detects a weaker spot. Higher: fewer false shots.'],
  'set.lockout': ['Aizture starp šāvieniem', 'Delay between shots'],
  'set.contrast': ['Mazākais kontrasts', 'Minimum contrast'],
  'set.backup': ['Rezerves detektors', 'Backup detector'],
  'set.backupHint': ['Šīs izvēles pagaidām neietekmē galveno detektoru.', 'These options do not affect the main detector yet.'],
  'set.color': ['Lāzera krāsa', 'Laser color'],
  'set.any': ['Jebkura', 'Any'],
  'set.red': ['Sarkans', 'Red'],
  'set.brightZone': ['Gaišā zona', 'Bright area'],
  'set.maxSpot': ['Lielākais punkts', 'Largest spot'],
  'set.reset': ['Atjaunot kameras noklusējumu', 'Restore camera defaults'],

  // --- Auto kalibrācija un mērķu atpazīšana ---
  'cal.intro': ['Izmēra fonu bez lāzera un pielāgo uztveršanu.', 'Measures the background without the laser and tunes detection.'],
  'cal.needTarget': ['Vispirms parādi kamerai mērķi.', 'Show the target to the camera first.'],
  'cal.lock': ['1/2 Fiksē kameru. Nelieto lāzeru.', '1/2 Locking the camera. Do not use the laser.'],
  'cal.measure': ['2/2 Mēra fonu, ap 2,5 s. Nestāvi priekšā mērķim.', '2/2 Measuring the background, about 2.5 s. Do not stand in front of the target.'],
  'cal.exposure': ['Ekspozīcija {pct}% · fons {bg}', 'Exposure {pct}% · background {bg}'],
  'cal.noFrames': ['Fonu neizdevās izmērīt. Mēģini vēlreiz.', 'The background could not be measured. Try again.'],
  'cal.done': ['Gatavs. Troksnis {noise}, slieksnis {delta}, fons {bg}.', 'Done. Noise {noise}, threshold {delta}, background {bg}.'],
  'cal.doneSoft': ['Gatavs, bet kamera neļauj fiksēt ekspozīciju. Troksnis {noise}, slieksnis {delta}, fons {bg}.', 'Done, but the camera does not allow locking the exposure. Noise {noise}, threshold {delta}, background {bg}.'],
  'aruco.wait': ['Mērķu atpazīšana: gaida…', 'Target recognition: waiting…'],
  'aruco.ready': ['Mērķu atpazīšana: gatava', 'Target recognition: ready'],
  'aruco.loading': ['Mērķu atpazīšana vēl ielādējas. Vajag internetu.', 'Target recognition is still loading. Internet is required.'],
  'aruco.failed': ['Mērķu atpazīšana neielādējās. Vajag internetu.', 'Target recognition did not load. Internet is required.'],
  'aruco.retry': ['Mēģināt vēlreiz', 'Try again'],
  'aruco.error': ['Mērķu atpazīšana nestrādā: {msg}', 'Target recognition does not work: {msg}'],

  // --- Paziņojumi ---
  'toast.noneReady': ['Neviens dalībnieks nav gatavs. Parādi kamerai mērķus.', 'No participant is ready. Show the targets to the camera.'],
  'toast.partStart': ['Sāk {n} no {of}. Pārējiem mērķis nav atrasts.', 'Starting {n} of {of}. The other targets are not found.'],
  'toast.stopped': ['Sērija pārtraukta. Rezultāti saglabāti ekrānā.', 'Series stopped. The results stay on the screen.'],
  'toast.restarted': ['Viss sagatavots jaunai sērijai.', 'Everything is set for a new series.'],
  'toast.notCalibrated': ['{name}: mērķis vēl nav atrasts.', '{name}: the target is not found yet.'],
  'toast.cameraFirst': ['{name}: vispirms atjauno kameru.', '{name}: reconnect the camera first.'],
  'toast.shots': [{ zero: 'Sērijā būs {n} šāvienu.', one: 'Sērijā būs {n} šāviens.', other: 'Sērijā būs {n} šāvieni.' }, { one: 'The series will have {n} shot.', other: 'The series will have {n} shots.' }],
  'toast.shotsNext': [{ zero: 'No nākamās sērijas būs {n} šāvienu.', one: 'No nākamās sērijas būs {n} šāviens.', other: 'No nākamās sērijas būs {n} šāvieni.' }, { one: 'From the next series there will be {n} shot.', other: 'From the next series there will be {n} shots.' }],
  'toast.hidden': ['Sērija apturēta, jo programmas logs nebija redzams.', 'The series was paused because the app window was not visible.'],
  'toast.hiddenCountdown': ['Atskaite atcelta, jo programmas logs nebija redzams.', 'The countdown was cancelled because the app window was not visible.'],
  'toast.noStorage': ['Pārlūks neļauj saglabāt iestatījumus. Tie darbosies tikai līdz lapas aizvēršanai.', 'The browser does not allow saving settings. They will work only until the page is closed.'],
  'toast.unexpected': ['Negaidīta kļūda: {msg}. Ja programma nereaģē, pārlādē lapu.', 'Unexpected error: {msg}. If the app does not respond, reload the page.'],
  'toast.reset': ['Kameras noklusējums atjaunots.', 'Camera defaults restored.'],

  // --- Dialogi ---
  'dlg.leaveTitle': ['Beigt treniņu?', 'End the training?'],
  'dlg.leaveText': ['Sērija vēl notiek. Atgriežoties izvēlnē, tās rezultāti pazudīs.', 'A series is in progress. Its results will be lost if you go back to the menu.'],
  'dlg.leaveOk': ['Beigt un iet uz izvēlni', 'End and go to the menu'],
  'dlg.restartTitle': ['Sākt no jauna?', 'Start over?'],
  'dlg.restartText': ['Sērija vēl notiek. Tās rezultāti pazudīs.', 'A series is in progress. Its results will be lost.'],
  'dlg.restartOk': ['Restartēt', 'Restart'],

  // --- Mērķu druka ---
  'print.title': ['Mērķi drukāšanai', 'Print targets'],
  'print.button': ['Drukāt visus', 'Print all'],
  'print.ready': ['4 lapas. Drukā A4 formātā, 100% mērogā.', '4 pages. Print on A4 at 100% scale.'],
  'print.sheet': ['DRY RAY — MĒRĶIS {n}', 'DRY RAY — TARGET {n}'],
  'print.foot': ['Ārējais rāmis: {w} × {h} mm. Drukāt 100% mērogā (A4, bez mērogošanas).', 'Outer frame: {w} × {h} mm. Print at 100% scale (A4, no scaling).']
};

const LANGS = ['lv', 'en'];
const KEY = 'dryray_lang';
const plural = { lv: new Intl.PluralRules('lv'), en: new Intl.PluralRules('en') };

let current = 'lv';
try {
  const saved = localStorage.getItem(KEY);
  if (LANGS.includes(saved)) current = saved;
} catch (_) { /* privātais režīms */ }

const listeners = new Set();

export const getLang = () => current;
export const onLang = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const textTable = () => TEXTS;

// Skaitlis ar valodai pareizu decimālzīmi: 9,0 vai 9.0.
export const num = (value, digits) => value.toLocaleString(current, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function t(key, params = {}) {
  const pair = TEXTS[key];
  if (!pair) { console.error('Nav teksta:', key); return key; }
  let s = pair[LANGS.indexOf(current)];
  if (typeof s === 'object') s = s[plural[current].select(Number(params.n))] ?? s.other;
  return s.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
}

// Raksta DOM tikai tad, ja teksts mainījies (logus pārzīmē katrā kadrā).
export function put(node, key, params) {
  if (!node) return;
  node._i18nParams = params;
  if (node.dataset.i18n !== key) node.dataset.i18n = key;
  const s = t(key, params);
  if (node.textContent !== s) node.textContent = s;
}

// Teksts, kas nav jātulko (dalībnieka vārds, kameras nosaukums).
export function putRaw(node, text) {
  delete node.dataset.i18n;
  node._i18nParams = undefined;
  if (node.textContent !== text) node.textContent = text;
}

export function putAttr(node, attr, key, params) {
  const spec = `${attr}:${key}`;
  const rest = (node.dataset.i18nAttr || '').split(';').filter((x) => x && !x.startsWith(`${attr}:`));
  const next = [...rest, spec].join(';');
  if (node.dataset.i18nAttr !== next) node.dataset.i18nAttr = next;
  (node._i18nAttrParams ||= {})[attr] = params;
  const s = t(key, params);
  if (node.getAttribute(attr) !== s) node.setAttribute(attr, s);
}

export function translate(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((n) => put(n, n.dataset.i18n, n._i18nParams));
  root.querySelectorAll('[data-i18n-attr]').forEach((n) => {
    n.dataset.i18nAttr.split(';').forEach((spec) => {
      const [attr, key] = spec.split(':');
      if (key) putAttr(n, attr, key, (n._i18nAttrParams || {})[attr]);
    });
  });
}

export function setLang(lang) {
  if (!LANGS.includes(lang)) return;
  current = lang;
  try { localStorage.setItem(KEY, lang); } catch (_) { /* privātais režīms */ }
  applyLang();
}

function applyLang() {
  document.documentElement.lang = current;
  translate();
  document.querySelectorAll('[data-lang-set]').forEach((b) => {
    const on = b.dataset.langSet === current;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
  listeners.forEach((fn) => fn(current));
}

// Vienu reizi katrā lapā: pārtulko HTML un pieslēdz LV/EN pogas.
export function initLang() {
  document.querySelectorAll('[data-lang-set]').forEach((b) => {
    b.addEventListener('click', () => setLang(b.dataset.langSet));
  });
  applyLang();
}
