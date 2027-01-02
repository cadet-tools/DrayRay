// Ceļveža saturs: bloki, scenāriji un soļi. Latviski un angliski blakus: [lv, en].
// Solis: s(vieta, mērķis, darbība, ko darīt, ko tas dod, papildu)
//   vieta    adrese ('' ir sākums) vai '*' (logs vai darba ekrāns, kam nav savas adreses)
//   mērķis   CSS; „a || b” ir rezerves mērķi
//   darbība  click = lietotājs nospiež izcelto, fill = lietotājs maina izcelto, see = tikai apskata,
//            all = jāatzīmē visi lauki sarakstā `all`; līdz tam tālāk neved
//   papildu  miss: teksts, ja elementa (vēl) nav
// Ceļvedis pats neko nenospiež un neaizpilda. `id` ir progresa atslēga, to nemaina.
const s = (at, target, act, doLv, doEn, whyLv, whyEn, more) => ({ at, target, act, do: [doLv, doEn], why: [whyLv, whyEn], ...more });
const miss = (lv, en) => ({ miss: [lv, en] });

export const BLOCKS = [
  ['first', ['Pirmā iepazīšanās', 'First look']],
  ['solo', ['Individuālais režīms', 'Individual mode']],
  ['leader', ['Vadītāja režīms', 'Leader mode']],
  ['studio', ['DRYRAY Studio', 'DRYRAY Studio']],
  ['equipment', ['Aprīkojums', 'Equipment']],
  ['results', ['Rezultāti un progress', 'Results and progress']],
  ['problems', ['Iestatījumi un palīdzība', 'Settings and help']]
];

const MENU_TO = (route, doLv, doEn, whyLv, whyEn) => [
  s('*', '#menuBtn', 'click', 'Atver „Izvēlni”.', 'Open the “Menu”.', 'No tās var tikt uz jebkuru sadaļu.', 'From it you can reach every section.',
    miss('Izvēlne ir sākumlapā. Spied „Uz sākumu”.', 'The menu is on the start screen. Press “To start”.')),
  s('*', `#navDlg a[data-route="${route}"]`, 'click', doLv, doEn, whyLv, whyEn, miss('Atver izvēlni vēlreiz.', 'Open the menu again.'))
];

// role: 'solo' | 'instructor' – scenārijs notiek tikai šajā vidē; words: vārdi, pēc kuriem to atrod meklējot.
export const SCENARIOS = [
  { id: 'tour', block: 'first', title: ['Iepazīsti DRYRAY', 'Get to know DRYRAY'], goal: ['Zināsi, kur ko atrast.', 'You will know where to find things.'],
    words: 'iepazīt sākums kur atrast izvēlne pirmo reizi jauns', wordsEn: 'overview start menu find new first',
    steps: [
      s('', '#homeSolo || #homeInstr', 'see', 'Šis ir sākuma ekrāns.', 'This is the start screen.', 'No šīm šūnām atver galvenās sadaļas.', 'The main sections open from these cells.'),
      s('', '#homeSolo .hex--ul || #homeInstr .hex--ul', 'click', 'Nospied „Vingrinājumi”.', 'Press “Exercises”.', 'Tur izvēlas, ko trenēt.', 'That is where you choose what to train.'),
      s('vingrinajumi', '#exFilter', 'fill', 'Izmēģini kādu filtru.', 'Try one of the filters.', 'Saraksts kļūst īsāks: precizitāte, ātrums, spēles un citi.', 'The list gets shorter: precision, speed, games and so on.'),
      s('*', '#backHome', 'click', 'Nospied „Uz sākumu”.', 'Press “To start”.', 'Tā atgriežas no jebkuras sadaļas; to pašu dara logotips.', 'This brings you back from any section; so does the logo.'),
      s('*', '#menuBtn', 'click', 'Atver „Izvēlni”.', 'Open the “Menu”.', 'Tur ir viss pārējais.', 'Everything else is there.'),
      s('*', '#navList', 'see', 'Apskati izvēlni.', 'Look through the menu.', 'Mērķi, Studio, telefona pieslēgšana, iestatījumi un palīdzība.', 'Targets, Studio, phone connection, settings and help.'),
      s('*', '#navClose', 'click', 'Aizver izvēlni.', 'Close the menu.', 'Pamatus jau zini.', 'Now you know the basics.')
    ] },
  { id: 'solo-train', block: 'solo', role: 'solo', title: ['Pirmais treniņš', 'Your first training'], goal: ['Būsi izgājis ceļu no vingrinājuma līdz rezultātam.', 'You will have gone from an exercise to a result.'],
    words: 'treniņš trenēties šaut sākt sērija vingrinājums pats individuāli kamera', wordsEn: 'train shoot start series exercise alone camera',
    steps: [
      s('', '#homeSolo .hex--ul', 'click', 'Nospied „Vingrinājumi”.', 'Press “Exercises”.', 'Sāksim ar uzdevuma izvēli.', 'First choose the task.'),
      s('vingrinajumi', '#exList [data-ex="p5"]', 'click', 'Izvēlies „Precizitāte 5”.', 'Choose “Precision 5”.', 'Pieci šāvieni un punkti; labs pirmais uzdevums.', 'Five shots with points; a good first task.'),
      s('*', '#safetyOk', 'click', 'Izlasi drošības noteikumus un apstiprini.', 'Read the safety rules and confirm.', 'Bez apstiprinājuma treniņš nesākas.', 'Training does not start without it.'),
      s('*', '#soloStart', 'see', 'Parādi kamerai izdrukātu mērķi.', 'Show the printed target to the camera.', 'Kad mērķis atrasts, šī poga ļauj sākt. Ja mērķa vēl nav, spied „Tālāk”.', 'Once the target is found, this button lets you start. No target yet? Press “Next”.',
        miss('Treniņa skats vēl nav atvērts.', 'The training view is not open yet.')),
      s('*', '#soloTest', 'see', 'Ar „Pārbaudīt lāzeru” izmēģini, vai šāvienu redz.', 'Use “Test the laser” to check that a shot is seen.', 'Pārbaudes šāvieni rezultātā neskaitās.', 'Test shots do not count in the result.',
        miss('Šī poga ir treniņa skatā pirms sērijas.', 'This button is in the training view before a series.')),
      s('*', '#settingsToggle', 'see', '„Iestatījumi” treniņa laikā.', '“Settings” during training.', 'Šāvienu skaits, kamera, skaņa un uztveršana.', 'Number of shots, camera, sound and detection.',
        miss('Iestatījumi ir treniņa skatā.', 'Settings are in the training view.'))
    ] },
  { id: 'duel', block: 'solo', title: ['Spēles un dueļi', 'Games and duels'], goal: ['Atradīsi uzdevumus diviem un vairāk šāvējiem.', 'You will find tasks for two or more shooters.'],
    words: 'duelis divatā spēle draugs sacensība pret', wordsEn: 'duel two game friend competition versus',
    steps: [
      s('', '#homeSolo .hex--ul || #homeInstr .hex--ul', 'click', 'Nospied „Vingrinājumi”.', 'Press “Exercises”.', 'Dueļi ir tajā pašā sarakstā.', 'Duels are in the same list.'),
      s('vingrinajumi', '#exFilter [data-f="duo"]', 'click', 'Nospied filtru „Divatā”.', 'Press the “Two players” filter.', 'Paliek tikai uzdevumi vairākiem šāvējiem.', 'Only tasks for several shooters remain.'),
      s('vingrinajumi', '#exList', 'see', 'Izvēlies dueli, kad esat gatavi.', 'Pick a duel when you are ready.', 'Katrā kartītē ir īsi noteikumi.', 'Each card has its short rules.')
    ] },
  { id: 'lesson', block: 'leader', role: 'instructor', title: ['Novadi nodarbību', 'Run a lesson'], goal: ['Sagatavosi nodarbību visos sešos soļos.', 'You will prepare a lesson in all six steps.'],
    words: 'nodarbība vadītājs grupa skolēni dalībnieki klase sagatavot', wordsEn: 'lesson leader group students participants class prepare',
    steps: [
      s('', '#homeInstr .hex--bottom', 'click', 'Nospied „Sākt nodarbību”.', 'Press “Start a lesson”.', 'Atveras sagatavošana pa soļiem.', 'Preparation opens step by step.'),
      s('nodarbiba', '#prepExList [data-ex="p5"]', 'click', 'Izvēlies vingrinājumu.', 'Choose an exercise.', 'Piemēram, „Precizitāte 5”.', 'For example “Precision 5”.'),
      s('nodarbiba', '#setupShotPresets', 'see', 'Cik šāvienu ir vienā sērijā.', 'How many shots are in one series.', 'Izvēlies 3, 5, 10 vai ieraksti savu skaitu. Virs tā var norādīt attālumu.', 'Choose 3, 5, 10 or type your own number. The distance can be set above it.'),
      s('nodarbiba', '#prepSteps [data-step="shooters"]', 'click', 'Atver soli „Pozīcijas”.', 'Open the “Positions” step.', 'Cik šāvēju šauj vienlaikus.', 'How many shoot at once.'),
      s('nodarbiba', '#shooterChooser', 'fill', 'Izvēlies pozīciju skaitu.', 'Choose the number of positions.', 'Katrai pozīcijai būs savs mērķa logs.', 'Each position gets its own target window.'),
      s('nodarbiba', '#prepSteps [data-step="equip"]', 'click', 'Atver soli „Aprīkojums”.', 'Open the “Equipment” step.', 'Kameras un mērķi.', 'Cameras and targets.'),
      s('nodarbiba', '#setupModeSeg', 'see', 'Kā programma atrod mērķi.', 'How the app finds the target.', 'Automātiski, vai arī manuāli stūrus atzīmē pats.', 'Automatically, or you mark the corners yourself.'),
      s('nodarbiba', '#cameraChooser', 'see', 'Norādi, cik kameru lietosi.', 'Say how many cameras you use.', 'Viena kamera var redzēt vairākus mērķus. Virs tā ir kameras veids: parastā vai IR.', 'One camera can see several targets. The camera type, ordinary or IR, is above.'),
      s('nodarbiba', '#enumBtn', 'see', 'Ar šo pogu atrod pieslēgtās kameras.', 'This button finds the connected cameras.', 'Pārlūks prasīs atļauju; tad katrai vietai izvēlies kameru.', 'The browser asks for permission; then pick a camera for each place.'),
      s('nodarbiba', '#prepSteps [data-step="form"]', 'click', 'Atver soli „Anketa”.', 'Open the “Sign-up form” step.', 'Kā dalībnieki piesakās un ko prasīt.', 'How participants sign up and what to ask.'),
      s('nodarbiba', '#regForm', 'see', 'Apskati anketas izvēles.', 'Look at the form options.', 'Tās saglabājas nākamajai reizei.', 'They are kept for next time.'),
      s('nodarbiba', '#prepSteps [data-step="safety"]', 'click', 'Atver soli „Drošība”.', 'Open the “Safety” step.', 'Obligāts pirms šaušanas.', 'Required before shooting.'),
      s('*', '#safetyOk', 'click', 'Izlasi drošības noteikumus un apstiprini.', 'Read the safety rules and confirm.', 'Pēc tam vēl jāatzīmē drošības lauki.', 'After that the safety boxes still have to be ticked.',
        miss('Noteikumi jau apstiprināti. Spied „Tālāk”.', 'The rules are already confirmed. Press “Next”.')),
      s('nodarbiba', '#safetyChecks || #prepSteps [data-step="safety"]', 'all', 'Pārbaudi un atzīmē visus drošības laukus.', 'Check and tick every safety box.', 'Treniņu var sākt tikai tad, kad atzīmēti visi.', 'Training can start only when all are ticked.', { all: '#safetyChecks' }),
      s('nodarbiba', '#prepSteps [data-step="list"]', 'click', 'Atver soli „Dalībnieki”.', 'Open the “Participants” step.', 'Pēdējais solis.', 'The last step.'),
      s('nodarbiba', '#regBox', 'see', 'Pieteikšanās ar QR kodu.', 'Sign-up with a QR code.', 'Dalībnieki noskenē kodu un paši ieraksta vārdu savā telefonā. Ko viņiem prasīt, izvēlas solī „Anketa”.', 'Participants scan the code and enter their name on their own phone. What they are asked is set in the “Sign-up form” step.'),
      s('nodarbiba', '#nameInputs', 'see', 'Bez telefona vārdus ieraksti šeit.', 'Without phones, type the names here.', 'Viens lauks katrai pozīcijai. Var atstāt tukšus un pievienot vēlāk.', 'One field per position. You can leave them empty and add names later.'),
      s('nodarbiba', '#groupBox', 'see', 'Saglabā grupu nākamajai reizei.', 'Save a group for next time.', 'Klasi vai komandu ieraksti vienreiz, un nākamreiz to tikai izvēlies.', 'Enter a class or team once and just select it next time.'),
      s('nodarbiba', '#resBtnSetup', 'see', 'Rezultātu ekrāns otram monitoram.', 'A results screen for a second display.', 'Telpā rāda vietas un izsauc nākamos. Nav obligāts.', 'Shows places and calls the next shooters in the room. Optional.'),
      s('nodarbiba', '#launchBtn', 'see', 'Viss gatavs: spied „Uz treniņu”.', 'All set: press “Go to training”.', 'Atveras kameru skats, kur katrai pozīcijai atrod mērķi un sāk sēriju.', 'The camera view opens, where each position finds its target and starts a series.')
    ] },
  { id: 'signup', block: 'leader', role: 'instructor', title: ['Dalībnieku reģistrācija ar QR', 'Sign participants up with a QR code'], goal: ['Dalībnieki paši pieteiksies no telefoniem.', 'Participants sign up from their own phones.'],
    words: 'qr kods reģistrācija pieteikšanās telefons dalībnieki pievienot ekrāns projektors', wordsEn: 'qr code registration sign up phone participants add screen',
    steps: [
      s('dalibnieki', '#regOpen', 'click', 'Nospied „Atvērt reģistrāciju”.', 'Press “Open registration”.', 'Parādās QR kods, ko dalībnieki noskenē.', 'A QR code appears for participants to scan.'),
      s('*', '#regDlg', 'see', 'Parādi QR kodu dalībniekiem.', 'Show the QR code to participants.', 'Pieteikušies parādās sarakstā.', 'Those who sign up appear in the list.', miss('Logs ir aizvērts.', 'The window is closed.')),
      s('*', '#regClose', 'click', 'Aizver logu.', 'Close the window.', 'Reģistrācija ir lapā „Dalībnieki”.', 'Registration lives on the “Participants” page.', miss('Logs jau ir aizvērts.', 'The window is already closed.')),
      s('dalibnieki', '#resBtnSetup', 'see', 'Rezultātu ekrāns otram monitoram.', 'A results screen for a second display.', 'Telpā var rādīt vietas un izsaukt nākamos.', 'Show places and call the next shooters in the room.')
    ] },
  { id: 'studio', block: 'studio', title: ['Scenāriji, mērķi un vadības lapas', 'Scenarios, targets and control sheets'], goal: ['Zināsi, ko var sagatavot Studio.', 'You will know what Studio can prepare.'],
    words: 'studio scenārijs sagatavot saglabāt vadības lapa mērķi izdrukāt bibliotēka', wordsEn: 'studio scenario prepare save control sheet targets print library',
    steps: [
      s('', '#studioLink', 'click', 'Nospied „Studio”.', 'Press “Studio”.', 'Tur sagatavo un saglabā nodarbību iestatījumus.', 'Lesson setups are prepared and saved there.'),
      s('studio', '[data-key="sc-blank"]', 'see', 'Šeit veido jaunu scenāriju.', 'Create a new scenario here.', 'Var sākt arī no sava treniņa iestatījumiem vai gatava parauga zemāk.', 'You can also start from your own settings or a ready one below.'),
      s('studio', '[data-key="tab-targets"]', 'click', 'Atver cilni „Mērķi”.', 'Open the “Targets” tab.', 'Izvēlies mērķus un daudzumu drukai.', 'Pick targets and how many to print.'),
      s('studio', '[data-key="tab-control"]', 'click', 'Atver cilni „Vadības lapas”.', 'Open the “Control sheets” tab.', 'Lapas, ar kurām vada treniņu, šaujot tajās.', 'Sheets that control training when you shoot at them.')
    ] },
  { id: 'print', block: 'equipment', title: ['Izdrukā mērķus', 'Print targets'], goal: ['Būs izdrukātas lapas, ko kamera atpazīst.', 'You will have printed sheets the camera recognises.'],
    words: 'mērķi drukāt izdrukāt lapas printeris silueti', wordsEn: 'targets print sheets printer silhouette',
    steps: [
      ...MENU_TO('merki', 'Izvēlies „Mērķu bibliotēka”.', 'Choose “Target library”.', 'Tur ir visas drukas lapas.', 'All printable sheets are there.'),
      s('merki', '#libSheet || #libExercise', 'fill', 'Izvēlies lapu vai vingrinājumu.', 'Choose a sheet or an exercise.', 'Saraksts parāda vajadzīgās lapas.', 'The list shows the sheets you need.'),
      s('merki', '#infoBody a[data-sheet]', 'see', 'Ar „Drukāt” atver drukas lapu.', '“Print” opens the printable sheet.', 'Drukā 100% mērogā, bez pielāgošanas lapai.', 'Print at 100% scale, without fitting to the page.')
    ] },
  { id: 'camera', block: 'equipment', title: ['Sagatavo kameru', 'Set up the camera'], goal: ['Programma lietos pareizo kameru.', 'The app will use the right camera.'],
    words: 'kamera web ir lāzers aprīkojums iestatīt atrast nestrādā', wordsEn: 'camera webcam ir laser equipment set up find not working',
    steps: [
      s('aprikojums', '#setupCamProfileSeg', 'fill', 'Izvēlies kameras veidu.', 'Choose the camera type.', 'Web kamera redzamam lāzeram, IR kamera IR lāzeram.', 'A webcam for a visible laser, an IR camera for an IR laser.',
        miss('Kameras veids ir pie katras kameras.', 'The camera type is set for each camera.')),
      s('aprikojums', '#cameraChooser', 'fill', 'Izvēlies kameru skaitu.', 'Choose the number of cameras.', 'Parasti pietiek ar vienu.', 'One is usually enough.'),
      s('aprikojums', '#enumBtn', 'click', 'Atļauj un atrodi kameras.', 'Allow and find the cameras.', 'Pārlūks prasīs atļauju; attēls paliek tavā ierīcē.', 'The browser asks for permission; the picture stays on your device.'),
      s('aprikojums', '#deviceSelects', 'see', 'Izvēlies, kuru kameru lietot.', 'Choose which camera to use.', 'Ja datoram ir vairākas kameras, te izvēlas īsto.', 'If the computer has several cameras, pick the right one here.',
        miss('Saraksts parādās, kad kameras ir atrastas.', 'The list appears once cameras are found.')),
      s('aprikojums', '#setupModeSeg', 'see', 'Mērķa noteikšana: automātiski vai manuāli.', 'Target detection: automatic or manual.', 'Manuāli atzīmē stūrus pats, ja automātiski neatrod.', 'In manual mode you mark the corners if automatic fails.')
    ] },
  { id: 'phone', block: 'equipment', title: ['Telefons kā kamera', 'Phone as a camera'], goal: ['Telefona kamera rādīs datorā.', 'The phone camera will show on the computer.'],
    words: 'telefons kamera savienot qr pieslēgt mobilais', wordsEn: 'phone camera connect qr pair mobile',
    steps: [
      ...MENU_TO('savienot', 'Izvēlies telefona savienošanu.', 'Choose phone connection.', 'Telefons kļūst par datora kameru.', 'The phone becomes the computer camera.'),
      s('savienot', '#infoBody button.go', 'click', 'Nospied, lai parādītu QR kodu.', 'Press to show the QR code.', 'Noskenē to ar telefonu.', 'Scan it with the phone.', miss('Šajā skatā pogas nav.', 'There is no button in this view.')),
      s('savienot', '#infoBody', 'see', 'Seko norādēm uz ekrāna.', 'Follow the instructions on screen.', 'Kad savienots, telefona kameru var izvēlēties mērķa logā.', 'Once connected, pick the phone camera in a target window.')
    ] },
  { id: 'progress', block: 'results', role: 'solo', title: ['Mans progress', 'My progress'], goal: ['Zināsi, kur ir tavas sērijas.', 'You will know where your series are.'],
    words: 'rezultāti vēsture progress punkti eksportēt csv', wordsEn: 'results history progress points export csv',
    steps: [
      s('', '#homeSolo .hex--ll', 'click', 'Nospied „Mans progress”.', 'Press “My progress”.', 'Tur ir pabeigtās sērijas.', 'Your finished series are there.'),
      s('progress', '#infoBody', 'see', 'Šeit ir tavas sērijas.', 'Here are your series.', 'Kad tās ir, var apskatīt analīzi un eksportēt CSV. Vēsture glabājas šajā pārlūkā.', 'Once you have some, you can open the analysis and export CSV. History is kept in this browser.')
    ] },
  { id: 'results', block: 'results', role: 'instructor', title: ['Nodarbības rezultāti', 'Lesson results'], goal: ['Zināsi, kur ir dalībnieku rezultāti.', 'You will know where participant results are.'],
    words: 'rezultāti dalībnieku atskaite eksportēt csv vēsture', wordsEn: 'results participants report export csv history',
    steps: [
      s('', '#homeInstr .hex--ll', 'click', 'Nospied „Rezultāti”.', 'Press “Results”.', 'Tur ir nodarbību sērijas.', 'Lesson series are there.'),
      s('rezultati', '#infoBody', 'see', 'Šeit ir dalībnieku sērijas.', 'Here are the participants’ series.', 'Kad tās ir, var filtrēt, analizēt un eksportēt CSV.', 'Once there are some, you can filter, analyse and export CSV.')
    ] },
  { id: 'settings', block: 'problems', title: ['Valoda, skaņa un ekrāns', 'Language, sound and screen'], goal: ['Programma būs, kā tev ērti.', 'The app will suit you.'],
    words: 'iestatījumi valoda angliski skaņa izslēgt pilnekrāns dati dzēst', wordsEn: 'settings language english sound mute full screen data delete',
    steps: [
      ...MENU_TO('iestatijumi', 'Izvēlies „Iestatījumi”.', 'Choose “Settings”.', 'Valoda, skaņa, ekrāns un dati.', 'Language, sound, screen and data.'),
      s('iestatijumi', '[data-view="settings"] .lang', 'see', 'Šeit izvēlas valodu.', 'Choose the language here.', 'Visa programma uzreiz pārslēdzas.', 'The whole app switches at once.'),
      s('iestatijumi', '[data-view="settings"] [data-mute]', 'see', 'Šeit ieslēdz un izslēdz skaņu.', 'Turn sound on or off here.', 'Signāli vingrinājumos arī ir skaņa.', 'Exercise signals are sounds too.'),
      s('iestatijumi', '#pageFullBtn', 'see', '„Pilnekrāns” tāfelei vai projektoram.', '“Full screen” for a whiteboard or projector.', 'Vairāk vietas mērķim.', 'More room for the target.', miss('Šajā ierīcē pilnekrāna nav.', 'Full screen is not available on this device.'))
    ] },
  { id: 'help', block: 'problems', title: ['Kad kaut kas nestrādā', 'When something does not work'], goal: ['Atradīsi palīdzību un instrukciju.', 'You will find help and the user guide.'],
    words: 'palīdzība nestrādā kļūda problēma instrukcija neatrod šāvienu mērķi', wordsEn: 'help not working error problem manual missing shot target',
    steps: [
      ...MENU_TO('atbalsts', 'Izvēlies „Palīdzība”.', 'Choose “Help”.', 'Biežākās problēmas un risinājumi.', 'Common problems and solutions.'),
      s('atbalsts', '#infoBody a[data-route="instrukcija"]', 'click', 'Atver lietotāja instrukciju.', 'Open the user guide.', 'Pilns apraksts, ja vajag detaļas.', 'The full description when you need details.')
    ] }
];
