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
  'app.title': ['DrayRay — lāzera šaušanas treniņi', 'DrayRay — laser shooting training'],
  'lang.label': ['Valoda', 'Language'],
  'common.education': ['Izglītība', 'Education'],
  'common.rights': ['Visas tiesības aizsargātas.', 'All rights reserved.'],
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

  // --- Augšējā josla, sānu izvēlne, kājene un BOOT ---
  'boot.skip': ['Izlaist', 'Skip'],
  'nav.menu': ['Izvēlne', 'Menu'],
  'nav.homeLogo': ['DrayRay: uz sākumu', 'DrayRay: go to start'],
  'nav.profile': ['Lietotāja profils', 'User profile'],
  'nav.home': ['Sākums', 'Start'],
  'nav.demo': ['Demonstrācija', 'Demo'],
  'nav.iestatijumi': ['Iestatījumi', 'Settings'],
  'nav.instrukcija': ['Lietotāja instrukcija', 'User guide'],
  'nav.par': ['Par DrayRay', 'About DrayRay'],
  'nav.atbalsts': ['Atbalsts', 'Support'],
  'nav.privatums': ['Privātuma politika', 'Privacy policy'],
  'nav.noteikumi': ['Lietošanas noteikumi', 'Terms of use'],
  'nav.pieteikties': ['Pieteikties', 'Sign in'],
  'nav.registreties': ['Reģistrēties', 'Register'],
  'nav.parole': ['Paroles atjaunošana', 'Password reset'],
  'nav.konts': ['Konta iestatījumi', 'Account settings'],
  'nav.kontsPrivatums': ['Privātuma iestatījumi', 'Privacy settings'],
  'nav.piekluve': ['Piekļuves statuss', 'Access status'],
  'nav.signOut': ['Iziet no konta', 'Sign out'],
  'foot.nav': ['Kājenes saites', 'Footer links'],
  'foot.about': ['Par rīku', 'About the tool'],

  // --- Konts ---
  'acc.guest': ['Viesis (bez konta)', 'Guest (no account)'],
  'acc.notReady': ['Kontu pakalpojums vēl nav pieslēgts. Ierakstītais netiek nosūtīts un netiek saglabāts. Neievadi īstu paroli.', 'No account service is connected yet. What you type is neither sent nor saved. Do not enter a real password.'],
  'acc.noService': ['Ievade ir derīga, bet kontu pakalpojums vēl nav pieslēgts. Nekas netika nosūtīts.', 'The input is valid, but no account service is connected yet. Nothing was sent.'],
  'acc.failed': ['Neizdevās. Pārbaudi ievadīto un mēģini vēlreiz.', 'It did not work. Check what you entered and try again.'],
  'acc.name': ['Vārds vai segvārds', 'Name or nickname'],
  'acc.email': ['E-pasts', 'Email'],
  'acc.password': ['Parole', 'Password'],
  'acc.newPassword': ['Jaunā parole', 'New password'],
  'acc.repeat': ['Parole vēlreiz', 'Repeat the password'],
  'acc.accept': ['Piekrītu lietošanas noteikumiem un privātuma politikai', 'I accept the terms of use and the privacy policy'],
  'acc.errName': ['Ieraksti vārdu vai segvārdu.', 'Enter a name or nickname.'],
  'acc.errEmail': ['Ieraksti e-pasta adresi, piemēram, vards@piemers.lv.', 'Enter an email address, for example name@example.com.'],
  'acc.errPassword': ['Ieraksti paroli.', 'Enter the password.'],
  'acc.errShort': ['Parolei jābūt vismaz {n} rakstzīmes garai.', 'The password must be at least {n} characters long.'],
  'acc.errRepeat': ['Paroles nesakrīt.', 'The passwords do not match.'],
  'acc.errAccept': ['Lai reģistrētos, jāpiekrīt noteikumiem.', 'To register, you must accept the terms.'],
  'acc.forgot': ['Aizmirsi paroli?', 'Forgot your password?'],
  'acc.noAccount': ['Izveidot kontu', 'Create an account'],
  'acc.haveAccount': ['Man jau ir konts', 'I already have an account'],
  'acc.resetHint': ['Ieraksti konta e-pastu. Uz to nosūtīs saiti jaunas paroles iestatīšanai.', 'Enter the account email. A link to set a new password will be sent to it.'],
  'acc.sendLink': ['Nosūtīt saiti', 'Send the link'],
  'acc.linkSent': ['Ja šāds konts ir, saite ir nosūtīta.', 'If such an account exists, the link has been sent.'],
  'acc.backToSignIn': ['Atpakaļ uz pieteikšanos', 'Back to sign in'],
  'acc.signedIn': ['Pieteikšanās izdevās.', 'You are signed in.'],
  'acc.registered': ['Konts izveidots.', 'The account has been created.'],
  'acc.signedInAlready': ['Tu jau esi pieteicies.', 'You are already signed in.'],
  'acc.needSignIn': ['Konta iestatījumi ir pieejami pēc pieteikšanās. Visas programmas funkcijas strādā arī bez konta.', 'Account settings are available after signing in. All app features also work without an account.'],
  'acc.localData': ['Dati šajā pārlūkā', 'Data in this browser'],
  'acc.localDataHint': ['Vārdi, iestatījumi, valoda un aktivitātes glabājas tikai šajā pārlūkā.', 'Names, settings, language and activities are stored only in this browser.'],
  'acc.dataCount': [{ zero: 'Saglabāti {n} datu ieraksti.', one: 'Saglabāts {n} datu ieraksts.', other: 'Saglabāti {n} datu ieraksti.' }, { one: '{n} data entry is stored.', other: '{n} data entries are stored.' }],
  'acc.dataExport': ['Lejupielādēt manus datus', 'Download my data'],
  'acc.dataDelete': ['Izdzēst datus šajā pārlūkā', 'Delete the data in this browser'],
  'acc.accountData': ['Konta dati', 'Account data'],
  'acc.accountDataHint': ['Konta datu eksports un konta dzēšana būs pieejama līdz ar izvēlēto kontu pakalpojumu.', 'Account data export and account deletion will come with the chosen account service.'],
  'acc.guestNoData': ['Tu lieto programmu kā viesis, tāpēc serverī par tevi nekas netiek glabāts.', 'You use the app as a guest, so nothing about you is stored on a server.'],
  'acc.statusGuest': ['Pašreizējā piekļuve: viesis', 'Current access: guest'],
  'acc.statusUser': ['Pašreizējā piekļuve: reģistrēts konts', 'Current access: registered account'],

  'dlg.wipeTitle': ['Izdzēst datus?', 'Delete the data?'],
  'dlg.wipeText': ['Vārdi, iestatījumi un aktivitātes šajā pārlūkā tiks izdzēstas. To nevar atsaukt.', 'Names, settings and activities in this browser will be deleted. This cannot be undone.'],
  'dlg.wipeOk': ['Izdzēst', 'Delete'],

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
  'print.sheet': ['DrayRay — MĒRĶIS {n}', 'DrayRay — TARGET {n}'],
  'print.foot': ['Ārējais rāmis: {w} × {h} mm. Drukāt 100% mērogā (A4, bez mērogošanas).', 'Outer frame: {w} × {h} mm. Print at 100% scale (A4, no scaling).'],

  // --- Izglītības režīms ---
  'edu.setupTitle': ['Izglītības uzdevuma iestatīšana', 'Education task setup'],
  'edu.cell.task': ['Uzdevums', 'Task'],
  'edu.cell.groups': ['Grupas', 'Groups'],
  'edu.cell.level': ['Līmenis', 'Level'],
  'edu.cell.time': ['Laiks', 'Time'],
  'edu.go': ['Sākt', 'Start'],
  'edu.goHint': ['Bez kameras', 'No camera'],
  'edu.foot': ['Darbojas ar pieskārienu, peli vai tastatūru. Kamera, lāzers un internets nav vajadzīgi. Rezultāti netiek saglabāti.', 'Works with touch, mouse or keyboard. No camera, laser or internet needed. Results are not saved.'],
  'edu.groupCount': ['Cik grupu?', 'How many groups?'],
  'edu.groupHint': ['Grupas atbild pēc kārtas vienā ekrānā. Vienam skolēnam izvēlies 1.', 'Groups take turns on one screen. Choose 1 for a single student.'],
  'edu.roundCount': ['Cik uzdevumu katrai grupai?', 'How many tasks for each group?'],
  'edu.levelAsk': ['Cik grūti?', 'How difficult?'],
  'edu.levelOwn': ['Grūtības pakāpi nosaka izvēlētā aktivitāte.', 'The selected activity sets the difficulty.'],
  'edu.chosen': ['Izvēlētā aktivitāte', 'Selected activity'],
  'edu.chosenClear': ['Noņemt izvēli', 'Clear selection'],
  'edu.timeAsk': ['Laiks vienai atbildei', 'Time for one answer'],
  'edu.timeHint': ['Precizitāte ir svarīgāka par ātrumu, tāpēc laiku var izslēgt.', 'Accuracy matters more than speed, so the time can be turned off.'],
  'edu.timeNone': ['Šim uzdevumam laika ierobežojuma nav.', 'This task has no time limit.'],
  'edu.off': ['Izslēgts', 'Off'],
  'edu.sec': ['{n} s', '{n} s'],

  // --- Aktivitāšu bibliotēka ---
  'lib.title': ['Bibliotēka', 'Library'],
  'lib.count': [{ zero: '{n} aktivitāšu', one: '{n} aktivitāte', other: '{n} aktivitātes' }, { one: '{n} activity', other: '{n} activities' }],
  'lib.own': ['Manas aktivitātes', 'My activities'],
  'lib.demos': ['Demonstrācijas aktivitātes', 'Demo activities'],
  'lib.import': ['Importēt', 'Import'],
  'lib.exportAll': ['Eksportēt visas', 'Export all'],
  'lib.search': ['Meklēt', 'Search'],
  'lib.searchHint': ['Nosaukums, kategorija vai jautājums', 'Title, category or question'],
  'lib.allCategories': ['Visas kategorijas', 'All categories'],
  'lib.allLevels': ['Visas pakāpes', 'All levels'],
  'lib.found': [{ zero: 'Redzamas {n} aktivitāšu', one: 'Redzama {n} aktivitāte', other: 'Redzamas {n} aktivitātes' }, { one: 'Showing {n} activity', other: 'Showing {n} activities' }],
  'lib.clear': ['Notīrīt meklēšanu', 'Clear search'],
  'lib.empty': ['Te būs tavas aktivitātes. Izveido jaunu, importē failu vai dublē kādu demonstrācijas aktivitāti.', 'Your activities will appear here. Create a new one, import a file or duplicate a demo activity.'],
  'lib.nothing': ['Tavās aktivitātēs nekas neatbilst meklēšanai.', 'None of your activities match the search.'],
  'lib.stored': ['Aktivitātes glabājas tikai šajā pārlūkā. Lai tās pārnestu uz citu datoru vai saglabātu kopiju, eksportē failu. Neraksti skolēnu vārdus.', 'Activities are stored only in this browser. Export a file to move them to another computer or keep a copy. Do not write student names.'],
  'lib.use': ['Izmantot', 'Use'],
  'lib.edit': ['Rediģēt', 'Edit'],
  'lib.duplicate': ['Dublēt', 'Duplicate'],
  'lib.exportOne': ['Eksportēt', 'Export'],
  'lib.remove': ['Dzēst', 'Delete'],
  'lib.removeTitle': ['Dzēst aktivitāti?', 'Delete the activity?'],
  'lib.removeText': ['„{title}” tiks izdzēsta no šī pārlūka. To nevar atsaukt.', '“{title}” will be deleted from this browser. This cannot be undone.'],
  'lib.removed': ['„{title}” izdzēsta.', '“{title}” deleted.'],
  'lib.questions': [{ zero: '{n} jautājumu', one: '{n} jautājums', other: '{n} jautājumi' }, { one: '{n} question', other: '{n} questions' }],
  'lib.threeLevels': ['3 grūtības pakāpes', '3 difficulty levels'],
  'lib.noTime': ['bez laika ierobežojuma', 'no time limit'],
  'lib.copyOf': ['{title} (kopija)', '{title} (copy)'],
  'lib.myQuestions': ['Mani jautājumi', 'My questions'],
  'lib.exported': [{ zero: 'Failā saglabātas {n} aktivitāšu.', one: 'Failā saglabāta {n} aktivitāte.', other: 'Failā saglabātas {n} aktivitātes.' }, { one: '{n} activity saved to a file.', other: '{n} activities saved to a file.' }],
  'lib.imported': ['Pievienotas aktivitātes: {added}. Jau bija: {same}. Izlaisti nederīgi ieraksti: {bad}.', 'Activities added: {added}. Already here: {same}. Invalid entries skipped: {bad}.'],
  'lib.importBroken': ['Failu nevar nolasīt. Tas ir bojāts vai nav pabeigts.', 'The file cannot be read. It is damaged or incomplete.'],
  'lib.importForeign': ['Šis nav DrayRay aktivitāšu fails.', 'This is not a DrayRay activity file.'],
  'lib.importNewer': ['Fails veidots jaunākā DrayRay versijā. Atjaunini programmu.', 'The file was made in a newer DrayRay version. Update the app.'],
  'lib.importNoQuestions': ['Nav neviena derīga jautājuma. Katrā rindā: jautājums; pareizā atbilde; nepareizās atbildes (1–3).', 'There are no valid questions. In each line: question; correct answer; wrong answers (1–3).'],
  'lib.importBig': ['Fails ir pārāk liels (vairāk nekā 4 MB).', 'The file is too large (more than 4 MB).'],
  'lib.full': ['Bibliotēkā jau ir {n} aktivitātes. Eksportē un izdzēs nevajadzīgās.', 'The library already has {n} activities. Export and delete the ones you do not need.'],
  'lib.saveFailed': ['Pārlūks neļauj saglabāt: krātuve ir pilna vai izslēgta. Nekas nav mainīts.', 'The browser cannot save: storage is full or turned off. Nothing was changed.'],
  'cat.math': ['Matemātika', 'Mathematics'],
  'cat.science': ['Dabaszinības', 'Science'],
  'cat.language': ['Valodas', 'Languages'],
  'cat.social': ['Vēsture un sabiedrība', 'History and society'],
  'cat.tech': ['Tehnoloģijas', 'Technology'],
  'cat.attention': ['Uzmanība un atmiņa', 'Attention and memory'],
  'cat.general': ['Dažādi', 'General'],

  // --- Aktivitātes redaktors ---
  'ed.new': ['Jauna aktivitāte', 'New activity'],
  'ed.edit': ['Rediģēt aktivitāti', 'Edit activity'],
  'ed.title': ['Nosaukums', 'Title'],
  'ed.about': ['Apraksts (nav obligāts)', 'Description (optional)'],
  'ed.task': ['Uzdevuma veids', 'Task type'],
  'ed.category': ['Kategorija', 'Category'],
  'ed.newCategory': ['Jauna kategorija…', 'New category…'],
  'ed.categoryName': ['Jaunās kategorijas nosaukums', 'Name of the new category'],
  'ed.level': ['Grūtības pakāpe', 'Difficulty'],
  'ed.levelQuiz': ['Pakāpe palīdz atrast aktivitāti bibliotēkā. Jautājumu grūtību nosaki pats.', 'The level helps to find the activity in the library. You decide how hard the questions are.'],
  'ed.time': ['Sekundes vienai atbildei', 'Seconds for one answer'],
  'ed.timeHint': ['No 5 līdz 600 sekundēm. Tukšs lauks: bez laika ierobežojuma.', 'From 5 to 600 seconds. Empty field: no time limit.'],
  'ed.rounds': ['Uzdevumi katrai grupai', 'Tasks for each group'],
  'ed.questions': ['Jautājumi', 'Questions'],
  'ed.questionsHint': ['Atzīmē pareizo atbildi. Stundā programma jautājumus un atbildes sajauc.', 'Mark the correct answer. In the lesson the app shuffles the questions and answers.'],
  'ed.noAsk': ['Jauns jautājums', 'New question'],
  'ed.ask': ['Jautājums', 'Question'],
  'ed.answers': ['Atbildes: 2–4, atzīmē pareizo', 'Answers: 2–4, mark the correct one'],
  'ed.isRight': ['Pareizā atbilde ir {a}', 'The correct answer is {a}'],
  'ed.answerNo': ['Atbilde {a}', 'Answer {a}'],
  'ed.answer': ['Atbilde', 'Answer'],
  'ed.answerMaybe': ['Atbilde (nav obligāta)', 'Answer (optional)'],
  'ed.why': ['Paskaidrojums pēc atbildes (nav obligāts)', 'Explanation after the answer (optional)'],
  'ed.up': ['Augstāk', 'Move up'],
  'ed.down': ['Zemāk', 'Move down'],
  'ed.add': ['Pievienot jautājumu', 'Add a question'],
  'ed.removeTitle': ['Dzēst {n}. jautājumu?', 'Delete question {n}?'],
  'ed.removeText': ['Jautājums un tā atbildes pazudīs no šīs aktivitātes.', 'The question and its answers will be removed from this activity.'],
  'ed.pasteTitle': ['Pievienot vairākus uzreiz', 'Add several at once'],
  'ed.pasteHow': ['Katrā rindā: jautājums; pareizā atbilde; nepareizās atbildes (1–3). Var iekopēt arī no Excel.', 'In each line: question; correct answer; wrong answers (1–3). You can also paste from Excel.'],
  'ed.pasteExample': ['Kurā gadā dibināta Latvijas valsts?; 1918; 1920; 1991; 1905', 'What is the capital of Estonia?; Tallinn; Tartu; Vilnius; Helsinki'],
  'ed.pasteBtn': ['Pievienot rindas', 'Add the lines'],
  'ed.pasted': [{ zero: 'Pievienoti {n} jautājumu.', one: 'Pievienots {n} jautājums.', other: 'Pievienoti {n} jautājumi.' }, { one: '{n} question added.', other: '{n} questions added.' }],
  'ed.pastedBad': ['Pievienoti jautājumi: {n}. Laukā palika nesaprastās rindas: {bad}.', 'Questions added: {n}. Lines not understood and left in the box: {bad}.'],
  'ed.save': ['Saglabāt', 'Save'],
  'ed.saved': ['„{title}” saglabāta.', '“{title}” saved.'],
  'ed.leaveTitle': ['Aizvērt bez saglabāšanas?', 'Close without saving?'],
  'ed.leaveText': ['Izmaiņas šajā aktivitātē nav saglabātas un pazudīs.', 'The changes to this activity are not saved and will be lost.'],
  'ed.leaveOk': ['Nesaglabāt', 'Do not save'],
  'ed.needTitle': ['Ieraksti nosaukumu.', 'Enter a title.'],
  'ed.badTime': ['Laikam jābūt no {lo} līdz {hi} sekundēm vai tukšam.', 'The time must be from {lo} to {hi} seconds, or empty.'],
  'ed.badRounds': ['Uzdevumu skaitam jābūt no 1 līdz {hi}.', 'The number of tasks must be from 1 to {hi}.'],
  'ed.needQuestion': ['Pievieno vismaz vienu jautājumu.', 'Add at least one question.'],
  'ed.badQuestion': ['Izlabo {n}. jautājumu.', 'Fix question {n}.'],
  'ed.needAsk': ['Ieraksti jautājumu.', 'Enter the question.'],
  'ed.needAnswers': ['Vajag vismaz divas atbildes.', 'At least two answers are needed.'],
  'ed.needRight': ['Pareizā atbilde ir tukša. Ieraksti to vai atzīmē citu.', 'The correct answer is empty. Enter it or mark another one.'],
  'ed.sameAnswers': ['Divas atbildes ir vienādas.', 'Two answers are the same.'],

  'task.add': ['Izrēķini un trāpi', 'Add it up'],
  'task.coord': ['Koordinātas', 'Coordinates'],
  'task.mean': ['Vidējais un izkliede', 'Mean and spread'],
  'task.react': ['Reakcijas laiks', 'Reaction time'],
  'task.quiz': ['Atbilžu lauki', 'Answer fields'],
  'task.memory': ['Secība', 'Sequence'],
  'about.add': ['Izvēlies gredzenus, kuru summa ir uzdotais skaitlis. Trenē galvas rēķinus.', 'Choose rings that add up to the given number. Trains mental arithmetic.'],
  'about.coord': ['Atrodi punktu koordinātu tīklā. Trenē koordinātu plakni un pārvietojumus.', 'Find a point on the coordinate grid. Trains the coordinate plane and moves.'],
  'about.mean': ['Atzīmē punktu vidējo vai salīdzini divas grupas. Trenē vidējo un mērījumu izkliedi.', 'Mark the mean of the points or compare two groups. Trains the mean and the spread of measurements.'],
  'about.react': ['Pieskaries, tiklīdz parādās zaļais aplis. Trenē mērījumu sēriju un vidējo.', 'Touch as soon as the green circle appears. Trains a series of measurements and the mean.'],
  'about.quiz': ['Izvēlies pareizo atbildi. Der gataviem vai skolotāja jautājumiem.', 'Choose the correct answer. Works with ready-made or the teacher’s own questions.'],
  'about.memory': ['Noskaties un atkārto simbolu secību. Trenē atmiņu un uzmanību.', 'Watch and repeat a sequence of symbols. Trains memory and attention.'],
  'level.add1': ['Summa līdz 20.', 'Sum up to 20.'],
  'level.add2': ['Summa līdz 30, un viens gredzens ir aizliegts.', 'Sum up to 30, and one ring is not allowed.'],
  'level.add3': ['Četri pieskārieni, un gredzeni 7–10 ir dubultā vērtībā.', 'Four touches, and rings 7–10 count double.'],
  'level.coord1': ['Punkti ar pozitīvām koordinātām no 0 līdz 10.', 'Points with positive coordinates from 0 to 10.'],
  'level.coord2': ['Arī negatīvas koordinātas, no −5 līdz 5.', 'Negative coordinates too, from −5 to 5.'],
  'level.coord3': ['Pārvietojums: no dotā punkta jānonāk jaunā.', 'A move: get from the given point to a new one.'],
  'level.mean1': ['Trīs skaitļu vidējais uz skaitļu ass.', 'The mean of three numbers on a number line.'],
  'level.mean2': ['Četru punktu vidējais plaknē.', 'The mean of four points on a plane.'],
  'level.mean3': ['Divu grupu salīdzinājums: mazāka izkliede vai mazāka nobīde no centra.', 'Comparing two groups: smaller spread or smaller offset from the centre.'],
  'level.react1': ['Viena zīme.', 'One signal.'],
  'level.react2': ['Pirms zaļā apļa var parādīties dzeltens trijstūris. Tam nepieskaries.', 'A yellow triangle may appear before the green circle. Do not touch it.'],
  'level.react3': ['Aplis parādās vienā no deviņiem laukiem. Ar tastatūru spied lauka ciparu.', 'The circle appears in one of nine fields. On a keyboard, press the number of the field.'],
  'level.quiz1': ['Pamata jautājumi matemātikā, dabaszinībās un par Latviju.', 'Basic questions in mathematics, science and about Latvia.'],
  'level.quiz2': ['Daļas, procenti, laukums, ātrums un dabaszinības.', 'Fractions, percentages, area, speed and science.'],
  'level.quiz3': ['Vienādojumi, ģeometrija, fizika, ķīmija un bioloģija.', 'Equations, geometry, physics, chemistry and biology.'],
  'level.memory1': ['Četri simboli, sāk ar 3 soļiem.', 'Four symbols, starting with 3 steps.'],
  'level.memory2': ['Seši simboli, sāk ar 4 soļiem.', 'Six symbols, starting with 4 steps.'],
  'level.memory3': ['Deviņi simboli, sāk ar 5 soļiem, ātrāk.', 'Nine symbols, starting with 5 steps, faster.'],

  'edu.info': ['Atbilde un grupas', 'Answer and groups'],
  'edu.controls': ['Uzdevuma vadība', 'Task controls'],
  'edu.boardPoint': ['Uzdevuma laukums. Bultiņas pārvieto krustiņu, Enter atzīmē, Backspace atsauc.', 'Task board. Arrow keys move the crosshair, Enter marks, Backspace undoes.'],
  'edu.boardButtons': ['Atbildes', 'Answers'],
  'edu.fullOn': ['Pilnekrāns', 'Full screen'],
  'edu.fullOff': ['Beigt pilnekrānu', 'Exit full screen'],
  'edu.turn': ['Atbild {g}. grupa · {n}. uzdevums no {of}', 'Group {g} answers · task {n} of {of}'],
  'edu.finished': ['Uzdevums pabeigts', 'Task finished'],
  'edu.levelNo': ['{n}. līmenis', 'level {n}'],
  'edu.group': ['{n}. grupa', 'Group {n}'],
  'edu.undo': ['Atsaukt', 'Undo'],
  'edu.hint': ['Padoms', 'Hint'],
  'edu.start': ['Sākam', 'Begin'],
  'edu.check': ['Pārbaudīt', 'Check'],
  'edu.next': ['Tālāk', 'Next'],
  'edu.toSummary': ['Kopsavilkums', 'Summary'],
  'edu.again': ['Vēlreiz', 'Again'],
  'edu.right2': ['Pareizi! +2 punkti', 'Correct! +2 points'],
  'edu.right1': ['Pareizi! +1 punkts', 'Correct! +1 point'],
  'edu.wrong': ['Nav pareizi.', 'Not correct.'],
  'edu.late': ['Laiks beidzies.', 'Time is up.'],
  'edu.tryAgain': ['Mēģini vēlreiz.', 'Try again.'],
  'edu.leaveTitle': ['Beigt uzdevumu?', 'End the task?'],
  'edu.leaveText': ['Uzdevums vēl nav pabeigts. Atgriežoties izvēlnē, rezultāti pazudīs.', 'The task is not finished. The results will be lost if you go back to the menu.'],
  'edu.leaveOk': ['Beigt un iet uz izvēlni', 'End and go to the menu'],
  'edu.summary': ['Kopsavilkums', 'Summary'],
  'edu.colGroup': ['Grupa', 'Group'],
  'edu.colRight': ['Pareizi', 'Correct'],
  'edu.colPoints': ['Punkti', 'Points'],
  'edu.colMean': ['Vidējais laiks', 'Mean time'],
  'edu.colBest': ['Ātrākais', 'Fastest'],
  'edu.colAll': ['Visi mērījumi, ms', 'All measurements, ms'],
  'edu.colLongest': ['Garākā secība', 'Longest sequence'],
  'edu.share': ['Pareizo atbilžu daļa: {p}%.', 'Share of correct answers: {p}%.'],
  'edu.repeat': ['Ko atkārtot', 'What to review'],
  'edu.allRight': ['Viss izdevās. Vari izvēlēties grūtāku līmeni.', 'Everything was correct. You can choose a harder level.'],

  'edu.ringNo': ['{ring}. gredzens', 'Ring {ring}'],
  'edu.right': ['pa labi', 'right'],
  'edu.left': ['pa kreisi', 'left'],
  'edu.up': ['uz augšu', 'up'],
  'edu.down': ['uz leju', 'down'],
  'edu.add.ask': ['Savāc {goal} ar {n} pieskārieniem.', 'Collect {goal} with {n} touches.'],
  'edu.add.banned': ['{ring}.\u00a0gredzens ir aizliegts.', 'Ring {ring} is not allowed.'],
  'edu.add.double': ['Gredzeni 7–10 ir dubultā vērtībā.', 'Rings 7–10 count double.'],
  'edu.add.progress': ['Kopā {got}. Atlicis {d}, pieskārieni: {n}.', 'Total {got}. Left {d}, touches: {n}.'],
  'edu.add.over': ['Kopā {got}. Tas ir par {d} vairāk. Atsauc kādu pieskārienu.', 'Total {got}. That is {d} too many. Undo a touch.'],
  'edu.add.less': ['Summa ir {got}, pietrūkst {d}.', 'The sum is {got}, {d} missing.'],
  'edu.add.more': ['Summa ir {got}, tas ir par {d} vairāk.', 'The sum is {got}, {d} too many.'],
  'edu.add.outside': ['Pieskaries mērķa gredzenam.', 'Touch a ring of the target.'],
  'edu.add.isBanned': ['{ring}. gredzens šoreiz ir aizliegts. Izvēlies citu.', 'Ring {ring} is not allowed this time. Choose another.'],
  'edu.add.enough': ['Visi pieskārieni izmantoti. Pārbaudi vai atsauc.', 'All touches are used. Check or undo.'],
  'edu.add.hint': ['Var izmantot {ring}. gredzenu.', 'You can use ring {ring}.'],
  'edu.add.hintUndo': ['Ar šiem gredzeniem summa vairs nesanāks. Atsauc pēdējo.', 'These rings can no longer give the sum. Undo the last one.'],
  'edu.add.others': ['Der arī: {list}.', 'Also correct: {list}.'],
  'edu.add.solutions': ['Pareizi būtu, piemēram: {list}.', 'Correct would be, for example: {list}.'],
  'edu.add.only': ['Tas ir vienīgais risinājums.', 'This is the only solution.'],
  'edu.coord.ask': ['Atrodi punktu {p}.', 'Find the point {p}.'],
  'edu.coord.move': ['Sāc punktā {p}. Ej {dx} {h} un {dy} {v}. Kur nonāksi?', 'Start at {p}. Go {dx} {h} and {dy} {v}. Where do you arrive?'],
  'edu.coord.wrong': ['Tu atzīmēji {p}.', 'You marked {p}.'],
  'edu.coord.swapped': ['Tu atzīmēji {p}: koordinātas ir samainītas vietām. Vispirms x, tad y.', 'You marked {p}: the coordinates are swapped. First x, then y.'],
  'edu.coord.hint': ['Vispirms uz x ass atrodi {x}. Punkts ir uz iezīmētās līnijas.', 'First find {x} on the x-axis. The point is on the marked line.'],
  'edu.coord.hintMove': ['Sākuma punkts ir atzīmēts. Pa labi x palielinās, uz augšu palielinās y.', 'The starting point is marked. To the right x grows, upwards y grows.'],
  'edu.coord.explain': ['Punkts {p}: pa x asi līdz {x}, tad pa y asi līdz {y}.', 'Point {p}: along the x-axis to {x}, then along the y-axis to {y}.'],
  'edu.mean.askLine': ['Atzīmē skaitļu vidējo.', 'Mark the mean of the numbers.'],
  'edu.mean.ask': ['Atzīmē punktu vidējo.', 'Mark the mean of the points.'],
  'edu.mean.askSpread': ['Kurai grupai ir mazāka izkliede?', 'Which group has the smaller spread?'],
  'edu.mean.askOffset': ['Kuras grupas vidējais ir tuvāk centram?', 'Which group’s mean is closer to the centre?'],
  'edu.mean.wrong': ['Tu atzīmēji {p}.', 'You marked {p}.'],
  'edu.mean.hintLine': ['Punktu summa ir {x}, to skaits ir {n}. Dali summu ar skaitu.', 'The sum of the points is {x}, their number is {n}. Divide the sum by the number.'],
  'edu.mean.hint': ['Katrai asij atsevišķi: x summa ir {x}, y summa ir {y}. Dali ar {n}.', 'Each axis separately: the sum of x is {x}, the sum of y is {y}. Divide by {n}.'],
  'edu.mean.hintSpread': ['Izkliede rāda, cik tālu punkti ir no savas grupas vidējā. Tas ir atzīmēts ar krustiņu.', 'Spread shows how far the points are from the mean of their group. It is marked with a cross.'],
  'edu.mean.hintOffset': ['Skaties uz krustiņu: tas ir grupas vidējais. Punktu izkliede te nav svarīga.', 'Look at the cross: it is the mean of the group. The spread of the points does not matter here.'],
  'edu.mean.explainSpread': ['Grupas {g} punkti ir tuvāk cits citam, tāpēc tās izkliede ir mazāka. Tas nenozīmē, ka tā ir tuvāk centram.', 'The points of group {g} are closer together, so its spread is smaller. That does not mean it is closer to the centre.'],
  'edu.mean.explainOffset': ['Grupas {g} vidējais ir tuvāk centram, kaut arī tās punkti ir vairāk izkliedēti.', 'The mean of group {g} is closer to the centre, although its points are more spread out.'],
  'edu.react.ask1': ['Pieskaries, tiklīdz parādās zaļais aplis.', 'Touch as soon as the green circle appears.'],
  'edu.react.ask2': ['Pieskaries tikai zaļajam aplim, nevis dzeltenajam trijstūrim.', 'Touch only for the green circle, not for the yellow triangle.'],
  'edu.react.ask3': ['Pieskaries laukam, kurā parādās zaļais aplis.', 'Touch the field where the green circle appears.'],
  'edu.react.idle': ['Kad esi gatavs, spied „Sākam”.', 'When you are ready, press “Begin”.'],
  'edu.react.wait': ['Gaidi…', 'Wait…'],
  'edu.react.go': ['Pieskaries!', 'Touch!'],
  'edu.react.early': ['Par agru. Tas neskaitās, mēģini vēlreiz.', 'Too early. It does not count, try again.'],
  'edu.react.hidden': ['Logs nebija redzams, tāpēc mērījums atcelts.', 'The window was not visible, so the measurement was cancelled.'],
  'edu.react.done': ['Izmērīts.', 'Measured.'],
  'edu.react.explain': ['Laiks: {ms} ms.', 'Time: {ms} ms.'],
  'edu.react.note': ['Laikā ietilpst arī ekrāna un skārienjutīgā paneļa aizkave, tāpēc salīdzini tikai rezultātus, kas iegūti vienā ierīcē.', 'The time includes the delay of the screen and the touch panel, so compare only results from the same device.'],
  'edu.quiz.wrong': ['„{a}” nav pareizi.', '“{a}” is not correct.'],
  'edu.quiz.hint': ['Palikušas divas atbildes.', 'Two answers are left.'],
  'edu.quiz.right': ['Pareizā atbilde: {a}.', 'Correct answer: {a}.'],
  'edu.memory.ask': ['Noskaties {n} simbolus un atkārto tos tādā pašā secībā.', 'Watch {n} symbols and repeat them in the same order.'],
  'edu.memory.watch': ['Skaties…', 'Watch…'],
  'edu.memory.progress': ['Tava kārta: {n} no {of}', 'Your turn: {n} of {of}'],
  'edu.memory.explain': ['Secība bija: {list}.', 'The sequence was: {list}.'],
  'shape.circle': ['aplis', 'circle'],
  'shape.triangle': ['trijstūris', 'triangle'],
  'shape.square': ['kvadrāts', 'square'],
  'shape.diamond': ['rombs', 'diamond'],
  'shape.star': ['zvaigzne', 'star'],
  'shape.plus': ['pluss', 'plus'],
  'shape.hexagon': ['sešstūris', 'hexagon'],
  'shape.ring': ['gredzens', 'ring'],
  'shape.arrow': ['bultiņa', 'arrow'],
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
