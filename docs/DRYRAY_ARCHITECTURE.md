# DRYRAY arhitektūra

## V0.46.3 aprobācija

Attēla dialogs apstrādā divu pirkstu žestu lokāli. Pēc aizvēršanas atjauno ritinājumu un pārrēķina kursa izmēru. Paraksti aizņem kopīgu režģa šūnu.

## V0.46.2 · Apmācība

courseView izmanto lokālos app/assets/course PNG. Attēli ielādējas attiecīgajā solī. Acu un kļūdu galerijām kopīgs pārslēgšanas komponents. Dalībniekam jāapskata pēdējā kartīte. Iepriekšējo 19 soļu vietā 17. Trāpījumu analīzes modulis nav mainīts.

## Saskarnes uzturēšana

0.46.1 kameras iestatījumu dialogs paliek konkrētā `Shooter` logā. Atvēršanas laikā pārvieto esošo `.lane-note` mezglu, saglabājot tā notikumus. `flow/scanner.js` veido tikai QR priekšskatījumu, un `flow/participant.js` to izmanto kopā ar esošo īsā koda ievadi. Nav jaunu atļauju, pieprasījumu vai saglabātu datu. `flow/charts.js` izvēles līniju zīmē no tās pašas SVG zonas, kura maina paskaidrojumu.

Stilu pamatā ir [dizaina sistēma](DRYRAY_DIZAINS.md). Mainīgie un vadīklas ir
`app/css/app.css`, navigācija un dokumentu lapas ir `shell.css`, nodarbības un
dalībnieka skati ir `flow.css`. Atsevišķie logi papildina kopīgo pamatu ar
`scoreboard.css` un `dev.css`. Audits nemaina moduļu saskarnes, aprēķinus,
glabāšanu, ierīču vadību vai starpnieku. [Pārbaudes](DRYRAY_TEST_PLAN.md#vizuālā-regresija)
darbojas lokāli, ārpus programmas komplekta.

Šis dokuments izvērtē nākotni. No 2.–6. sadaļas izstrādāti tikai izglītības uzdevumi bez lāzera (0.16.0).

## 1. Tagad

Viena tīmekļa lapa dara visu: ieslēdz kameras, atrod mērķi, reģistrē trāpījumus, skaita punktus un zīmē ekrānu. Tas der vienam datoram, un pamatversijai to nevajag mainīt.

Versijā 0.19.0 trāpījumu noteikšana ir atdalīta [uztveršanas dzinējā](../app/src/engine/README.md). Sērijas laikā redzamo (kamera vai zīmēts mērķis) izvēlas `flow/feed.js`; uztveršana no tā nav atkarīga. Kameru maina `Session.switchCamera`, un melnu attēlu pārbauda `CameraController.checkDark`. Pazudušu vai pakustinātu mērķi `Shooter._watchTarget` parāda; sērijā pakustinātam un nostāvējušam mērķim tas kalibrāciju pārrēķina (`_applyMove`) un fona atsauci ņem no jauna. `shooter.js` vēl satur gan sērijas stāvokļus, gan zīmēšanu; tos atdala tad, kad to prasa [plāna](DRYRAY_PLANS.md) posms.

**Izvietošana.** `app/` ir statiska programma bez servera. PR to saliek testa vidē, `main` publiskajā (Cloudflare Workers); skat. [Cloudflare vides](DRYRAY_CLOUDFLARE.md). Vienīgais servera kods ir testa vides piekļuves pārbaude `cloudflare/worker.mjs`.

## 2. Mērķa uzbūve

| Daļa | Atbildība | Pamats esošajā kodā |
|---|---|---|
| Vision | Kamera, mērķis, trāpījuma notikums | `engine/`, `camera.js`, `laser.js`, `aruco-opencv.js`, `homography.js` |
| Kodols | Sesija, dalībnieki, punkti, laiks | `session.js`, `scoring.js`, daļa no `shooter.js` |
| Control | Vadības saskarne | `app.js`, `menu.js`, `panel.js`, `ui.js`, `i18n.js` |
| Display | Prezentācijas skats, tikai lasīšanai | `digitalTarget.js` |
| Connect | Ierīču savienošana | jauns |

Control un Display saņem vienu un to pašu sesijas stāvokli. Tāpēc projektors vai tāfele var būt otrs logs tajā pašā datorā, bet vēlāk cita ierīce.

## 3. Trāpījuma notikums

Visi avoti (dators, telefons, elektronisks mērķis) sūta vienādu notikumu. Video nav daļa no notikuma; telefona kameras tiešraide ir atsevišķa WebRTC plūsma starp ierīcēm, to neieraksta.

```json
{
  "v": 1,
  "type": "hit",
  "eventId": "telefons-3:000127",
  "sessionId": "s-20270115-1",
  "deviceId": "telefons-3",
  "targetId": "merkis-2",
  "t": 1768471200123,
  "u": 0.512,
  "vPos": 0.731,
  "quality": 0.94
}
```

- `u` un `vPos` ir vieta mērķa plaknē, nevis kameras pikseļos.
- Punktus skaita centrālā sistēma, lai noteikumi visām ierīcēm ir vienādi.
- `eventId` ļauj notikumu nosūtīt atkārtoti, to neieskaitot divreiz.

## 4. Savienojums

Saskaņā ar [produktu](DRYRAY_PRODUKTS.md) 5. sadaļu ([03. posma koncepcija](uzdevumi/03_savienojums.md)). Ziņu un piegādes slānis [`app/src/connect/`](../app/src/connect/README.md) (0.24.0) ir pieslēgts saskarnē: telefons kā kamera (0.27.0) un dalībnieka telefons (0.28.0). Sūtīšana caur starpnieku, ja tiešs savienojums neizdodas, nav būvēta:

| Situācija | Ceļš |
|---|---|
| Ir internets | QR, WebRTC datu kanāls; savienošanas ziņas caur starpnieku (Apps Script) |
| Tiešs savienojums neizdodas | Šifrētas ziņas caur starpnieku |
| Wi-Fi bez interneta | WebRTC, savienošanas dati QR abos virzienos |
| Savienojuma nav | Rinda ierīcē, vēlāk nosūta vai pārnes ar QR |

Agrākais ieteikums (WebSocket ar vietējo serveri) atmests: tam vajag servera programmu un sertifikātu vietējā tīklā. Ziņu formāts nav atkarīgs no transporta.

### Prasības, kas ietekmē izvēli

- Telefona kamera pārlūkā strādā tikai drošā kontekstā, tātad ar HTTPS; `localhost` izņēmums der tikai pašā ierīcē ([MDN](https://developer.mozilla.org/docs/Web/API/MediaDevices/getUserMedia)). Tas ir lielākais šķērslis vietējam Wi-Fi režīmam: vajag derīgu sertifikātu vai instalētu lietotni.
- Chrome ievieš lietotāja atļauju, ja lapa vēršas pie ierīcēm vietējā tīklā, un to attiecina arī uz WebSocket ([Chrome](https://developer.chrome.com/blog/local-network-access), [WebSocket paziņojums](https://groups.google.com/a/chromium.org/g/blink-dev/c/O6GMKt44Ups)). Pirms izvēles tas jāizmēģina ar reālām ierīcēm.
- Manuāla ekspozīcija nav pieejama visos telefonos un pārlūkos. Tas jāpārbauda katram modelim.

## 5. Savienošana, laiks un pārrāvumi

1. **QR kods.** Vadības ekrāns rāda adresi ar īslaicīgu, vienreiz lietojamu kodu. Vadītājs ierīci apstiprina.
2. **Autentifikācija.** Pēc pievienošanas ierīce saņem savu sesijas atslēgu ar ierobežotu termiņu. Display ierīces var tikai lasīt.
3. **Laiks.** Ierīce regulāri izmēra starpību ar serveri un pievieno labotu laiku. Precizitāte jāizmēra; līdz tam nevajag solīt reakcijas laika salīdzināšanu starp ierīcēm.
4. **Pārrāvumi.** Ierīce glabā neapstiprinātos notikumus un pēc savienojuma atjaunošanas tos nosūta. Serveris apstiprina katru `eventId`.

## 6. Izglītības režīms un ārējie mērķi

- **Uzdevumi bez lāzera** (izdarīts, `app/src/edu/`): laukums pārvērš pieskārienu vērtībā, un uzdevuma loģika ekrānu nepazīst. Tāpēc lāzeru vēlāk var pievienot kā vēl vienu ievadi, skat. [aprakstu](DRYRAY_IZGLITIBA.md).
- **Projektors vai tāfele ar HDMI/USB-C:** atsevišķs Display logs otrajā ekrānā. Nav vajadzīgs tīkls, tāpēc šis ir pirmais solis.
- **Tāfeles pārlūks:** tas pats Display skats, pievienots ar QR kodu.
- **Arduino vai ESP32:** mērķis sūta to pašu `hit` notikumu. Ja tas zina tikai zonu, nevis vietu, notikumā ir `zone` lauks `u` un `vPos` vietā.

### Projektora mērķis (0.34.0)

`app/src/projector/`: `game.js` (noteikumi; mērķu veidi ir dati `TYPES`), `scene.js` (zīmējums), `screen.js` (`projector.html`, tikai rāda), `control.js` (sadaļa `#/projektors`: kamera, kalibrēšana, spēle), `spot.js` (punkta meklēšana), `calib.js` (kalibrēšana: melns ekrāns, pieci apļi pa vienam; vidējais pārbauda rezultātu). Pirms tam gaišā ekrānā pieskaņo ekspozīciju (ja kamera ļauj), pēc tam spēles ainā izmēra troksni un iestata punkta jutību. Kodus un OpenCV.js šī sadaļa nelieto. Kameras vai projektora pakustināšanu pēc kalibrēšanas tā nepamana; loga izmēra maiņu pamana. Logi sazinās ar `BroadcastChannel`, tāpēc abiem jābūt vienā pārlūkā. Kameru apstrādā programmas logs.

`HitEngine` šeit netiek lietots: tas mācās nekustīgu papīra mērķi, bet projicētā aina kustas. `spot.js` skatās tikai sarkanā pārsvaru pret fonu, tāpēc ainā nedrīkst būt sarkanīgu toņu (to pārbauda `tests/audits/projektors.cjs`). Zaļš lāzers un IR kamera šeit neder. Stūra logotipā ir sarkans, tāpēc to laukumu punkta meklēšana izlaiž.

## 7. Datu drošība

- Video neierakstīt un serverī neglabāt; atpazīšana notiek kameras ierīcē, tiešraide iet tikai starp lietotāja ierīcēm.
- Individuālajā vidē var lietot segvārdu. Vadītāja organizētā nodarbībā dalībnieka vārds un uzvārds ir obligāti ([produkts](DRYRAY_PRODUKTS.md), „Dalībnieku personas dati”; Jāņa lēmums 2026-12-24).
- Dalībnieku datus nepublicē; piekļuve tikai nodarbības vadītājam, ar labošanu un dzēšanu. Glabāšanas termiņš konfigurējams; vajag arī pārskatīšanu un eksportu; automātiskas dzēšanas bez vadītāja iestatījuma nav.
- Pašlaik (0.23.0): vārdi un grupas ir tikai vadītāja pārlūkā (`dryray_groups_v1`, `dryray_results_v1`), bez šifrēšanas; kas lieto šo pārlūku, tos redz. Kopš 0.23.1 nodarbību nevar sākt un grupu saglabāt bez vārda un uzvārda (vismaz divi vārdi, līdz 60 zīmēm).
- Lietošanas noteikumos pateikt atbildības sadalījumu (vadītājs vai organizācija atbild par ievadītajiem dalībnieku datiem).

## 8. Dizaina koncepcija

Ieviesta versijā 0.14.0 un aprakstīta atsevišķi: [DRYRAY dizaina koncepcija](DRYRAY_DIZAINS.md). Vieta izglītības un prezentācijas režīmam ir tās 7. sadaļā.

## 9. Konts, dati un licences (posma 04 pamati, 0.21.0)

```text
account/google.js → account/auth.js → saskarne („Mans konts”: account/views.js, account/hub.js)
results.js, data/profile.js, course/progress.js → sync/local.js → data/model.js (merge) → sync/sync.js → sync/drive.js (Google Drive)
access/entitlements.js (noteikumi; programma vēl neizmanto) → vēlāk: Cloudflare Workers + D1 (posms 10, CLOUDFLARE_D1.md)
```

- **Identitāte.** Google Identity Services, lietotāju atpazīst pēc `sub`. Pārlūks ID marķiera parakstu nepārbauda, tāpēc pieslēgšanās nedod nekādas tiesības un nav drošības mehānisms. Tiesības dos serveris, kas pats pārbauda parakstu, `aud`, `iss` un termiņu.
- **Glabāšana.** Viss ir ierīcē (`localStorage`): rezultāti `dryray_results_v1` (nemainīgi ieraksti un dzēšanas atzīmes; skaita ierobežojuma nav, pilnā krātuvē nesaglabātais paliek atmiņā un lietotāju brīdina; CSV eksports vēsturē), profils `dryray_profile_v1`, privātuma izvēles `dryray_privacy_v1`, iestatījumi `dryray_settings_v1`. Marķieri un e-pastu neglabā.
- **Sinhronizējamais dokuments** (`data/model.js`): profils, daļa iestatījumu (vingrinājums, šāvienu skaits), individuālās sērijas, dzēšanas atzīmes un pamatkursa progress. Sērijas apvieno pēc `eventId`, profilam un iestatījumiem uzvar jaunākais. Kameras un kalibrācija paliek ierīcē. Grupas rezultātus un dalībnieku vārdus sinhronizē vadītāja paša Drive (L37, 04-08). Ieraksti no versijām pirms 0.21.0 nav atzīmēti kā individuāli, tāpēc tos nesinhronizē.
- **Sinhronizācija** (`sync/`, atsevišķs, nomaināms modulis, L37): katra ierīce raksta tikai savu failu `dryray-data-v1-<ierīce>.json` programmas slēptajā mapē un apvieno visus (kā RouteMaster „katra ierīce savu datni”). Vadītāja grupas, dalībnieki un nodarbību rezultāti ar vārdiem (04-08, L41) ir faila laukā `leader`, šifrēti ar AES-256-GCM (`sync/lock.js`; atslēga no atsevišķas paroles ar PBKDF2-SHA-256, 600 000 iterācijas). Bez paroles tie paliek ierīcē; ar nepareizu paroli tos ne lasa, ne pārraksta. Paroli atjaunot nevar: „Aizmirsu paroli” izdzēš šifrētos blokus, un ierīces tos augšupielādē ar jaunu paroli. Pārējie dati paliek nešifrēti, lai individuālam lietotājam parole nav vajadzīga. Grupām un dalībniekiem maiņas laiku un dzēšanas atzīmes atvasina `sync/local.js`, salīdzinot ar pēdējo zināmo stāvokli; uzvar jaunākais. Notiekošas nodarbības dalībnieku sarakstu no citas ierīces nemaina. RouteMaster atšķiras: šifrē visu ar paroli, glabā visu darba vidi kā momentuzņēmumu un abpusēju labojumu gadījumā jautā. Piekļuves marķieris ir atmiņā; pēc pārlādes pietiek ar vienu klikšķi. Pirmo reizi ieslēdzot, ierīce tiek piesaistīta Drive kontam (glabā tikai tā jaucējsummu); citu kontu noraida. Dzēšanas atzīmes: līdz 10 000. „Izdzēst datus šajā pārlūkā” Drive kopiju neaiztiek; tās dzēšana ir atsevišķa poga, un citas ieslēgtas ierīces to augšupielādēs no jauna.
- **Vēl nav:** īsta Google pārbaude (vajag klienta ID), Studio scenāriji (gaida O2), ceļveža, aktivitāšu bibliotēkas un balss ierakstu sinhronizācija.

### Lapa bez interneta (03-15)

Būvētajā vidē (`cloudflare/build-test.cjs`) `sw.js` saglabā pārlūkā visus programmas failus. Pieprasījumi vispirms iet tīklā, tāpēc jauna versija redzama uzreiz; saglabāto lieto tikai, ja tīkls neatbild. Palaižot `app/` lokāli, `sw.js` nav.

### Google Cloud projekts (Jāņa soļi)

Soli pa solim: [GOOGLE_KLIENTS.md](GOOGLE_KLIENTS.md). Vajag tikai **Client ID**; client secret nevajag, to nesūta un repozitorijā neliek.

## Vingrinājumi un dueļi (0.32.0)

`app/src/drills/`: `catalog/` (vingrinājumi kā dati, fails uz grupu; `catalog.js` tos savāc), `schema.js` (lauki un vērtības; nepazīstamu noraida), `rules/` (fails uz noteikumu, reģistrs `rules/index.js`), `rules.js` (kopīgie limiti un uzvarētājs, bez DOM), `zones.js` (mērķa vietas), `run.js` (signāls, kārtas, priekšlaicīgs šāviens), `view.js` (dialogs, josla, rezultāts).

Shēmai papildus uzdevuma laukiem ir `duel` (duelis), `rounds` (kārtu skaits) un `knockout` (izslēgšana). 

### Kā pievienot jaunu, neko citu nesabojājot (Jānis, 2026-12-25)

| Ko pievieno | Kur | Ko vairs nevajag mainīt |
|---|---|---|
| Vingrinājumu ar esošu noteikumu | viens ieraksts `drills/catalog/<grupa>.js` | ekrānu, tekstu vārdnīcu, sarakstu |
| Jaunu noteikumu | fails `drills/rules/<nosaukums>.js`, rinda `rules/index.js`, jauni teksti `i18n.js` | norisi, rezultāta ekrānu, shēmu |
| Mērķa lapu | ieraksts `app/src/targets/catalog.js` ar zīmējumu un zonām u/v koordinātēs; vingrinājums to nosauc ar `sheet` | dzinēju, noteikumus |

Rezultātu pēc vingrinājuma katram dalībniekam zīmē `drills/review.js` (0.78.0), tāpēc jaunam vingrinājumam mērķis, atskaņošana un analīze ir uzreiz. No kuras vietas mērīt kļūdu, nosaka `analysis/aim.js`.

Vingrinājuma nosaukums un apraksts abās valodās ir pašā ierakstā. Dublētu `id` un nepazīstamu lauku programma noraida ielādes brīdī, un to pārbauda `drilli-logika.mjs`. `id` pēc publicēšanas nemaina, jo tas ir vēsturē. Vingrinājums uz zonu lapas norāda `sheet` un `targets.kind: 'lapa'`; `pool` un `picks` apraksta nejaušu uzdevumu. Tad logam ir `shooter.sheet`: punktus dod zona (`targets/zoneHit.js`), un kameras skats, grafiskais mērķis, rezultāts un vēsture zīmē to pašu lapu (`targets/picture.js`). Bez `shooter.sheet` viss strādā kā līdz šim, pēc gredzeniem. Programma neatpazīst, kura lapa izdrukāta: stūra kodi visām lapām ir vienādi, tāpēc dialogs pasaka, kura jāizdrukā.

`run.js` dzinēju un `shooter.js` uztveršanu nemaina: tas sāk un beidz dalībnieku logu sērijas un nolasa to šāvienus. Ar nejaušu signālu logs uztver jau pirms signāla, tāpēc viss, kas reģistrēts līdz signālam, ir priekšlaicīgs šāviens. Vairāku mērķu uzdevumā katram mērķim ir savs logs pie tās pašas kameras.

Noteikumi `vieta`, `serija` un `atpakal` (0.34.0) un lauki `group`, `goal`, `minRing` paplašina to pašu shēmu.

**Vingrinājuma lapa (0.79.0).** `targets/fits.js` ir vienīgais saraksts, kuras drukas lapas der kuram vingrinājumam. `targets/sheetCheck.js` iztaisno kameras attēlu ar `Hinv`, lokāli izlīdzina gaismu un salīdzina (normalizēta korelācija) ar visu lapu zīmējumiem; `targets/sheetWatch.js` to dara ik 0,6 s, tikai kamēr sērija nenotiek, un pēc trim vienādiem iznākumiem liek `shooter.wrongSheet`. Vērtība `SAME` (fits.js) nozīmē divas lapas ar vienu numuru: `camera.doubled` ir kodi, kas nenogludinātā kadrā redzami divās vietās. Ar to `targetsFound` ir nepatiess un sēriju sākt nevar. Bloķē tikai tad, ja cita lapa ir pārliecinoši līdzīgāka (`MIN_MATCH`, `MIN_LEAD`). Spriež tikai, kad redzami visi četri kodi; reiz atzīta nepareiza lapa paliek nepareiza, līdz vesela derīga lapa trīs reizes ir līdzīgākā (vai desmit reizes rezultāts ir neskaidrs). `wrongIndex` pasaka, kuram loga mērķim lapa neder: tam `shooter.js` figūras nezīmē un `flow/viewAlert.js` rāda kartīti. Uztveršanas dzinējus tas neskar. Jaunu lapu pievieno `targets/catalog.js` un tai piešķir brīvu veida kodu `KIND_IDS` (`targets/codes.js`).

**Lapas veida kods un vienādi numuri (0.81.1).** Jaunām lapām 35 mm kods apakšā pa vidu (`KIND_AT`, `sheet.js`) pasaka veidu; stūru kodi joprojām pasaka tikai numuru. Reiz nodrukātu `KIND_IDS` vērtību mainīt nedrīkst. `camera.js` veida kodus tur atsevišķi (`camera.kinds`), mērķa vietu tie nenosaka. `sheetAt` (`sheetCheck.js`) vispirms meklē kodu paredzētajā vietā un tikai bez tā salīdzina zīmējumu. `targets/twins.js` divas lapas ar vienu numuru sadala pēc ģeometrijas un atstāj derīgās kodus, arī sērijas laikā; ja derīgo aizsedz, otru tās vietā neņem 10 s. `camera.doubled` paliek tikai neatrisināmie. Nākamo drukas numuru glabā ierīcē (`dryray_print_next`, `order.js`).

**Iekrāsotās vietas (0.79.0).** `drills/marks.js` no uzdevuma (`plan`) nosaka zonas, `drills/view.js` tās ieliek `shooter.marks`, un tās zīmē gan kameras skats, gan grafiskais mērķis. Noteikums `atmina` (plāns `zones`) aizstāj lauku `memory`.

### Projicēti un kustīgi mērķi (iecere, nav būvēts)

Lai vēlāk mērķus rādītu ar projektoru: mērķa zīmējumu veido no tiem pašiem datiem, kas punktus; projicētajā attēlā ir tie paši četri ArUco kodi, tāpēc dzinējs un u/v koordinātes nemainās. Kustīgai animācijai zonas vieta būs funkcija no laika kopš signāla, un noteikumi to vērtēs šāviena brīdī `t`, kas šāvienam jau ir. Jāpārbauda atsevišķi: projektora gaisma var traucēt lāzera uztveršanu.

## Kalibrēšanas piedāvājums un mērķa kustība (0.21.5)

- `flow/calibPrompt.js` rāda logu, kad katra kamera redz mērķi; izvēli atceras lapas atmiņā.
- `autoCalib.js` mērījumu nepielieto, ja mērījuma laikā mērķis pārvietojās vai fona troksnis pārsniedz 70.
- `shooter.js` `_watchTarget` salīdzina kodu vietu ar šablonu visos stāvokļos; `_movedNow` to vēlreiz pārbauda trāpījuma brīdī ar nenogludinātiem kodiem. Dzinējs (`engine/`) nav mainīts.

## Vēsture un tabula (0.22.0)

- `results.js` glabā sērijas pārlūka `localStorage` (`dryray_results_v1`) bez vārdiem; jauns neobligāts lauks `distance` (metri).
- `flow/lanes.js` nosaka, vai pozīcijā drīkst sākt sēriju (brīva, izsaukts, gaida, atvienojies), un rāda to mērķa logā; sēriju aptur, ja dalībnieks pazūd. Vairāki telefoni kā kameras: `flow/connect.js` (savienojumi un nosaukumi) un `camera.js` (kameru saraksts).
- `flow/progress.js` (0.75.0) no saglabātajām sērijām aprēķina progresa līkni un nedēļas pēc kārtas; zīmē `progressChart` failā `flow/charts.js`.
- `voice.js` (0.80.0) ar pārlūka `speechSynthesis` izsauc komandas; tās sūta `audio.say()`, un pie starta signāla `countBeep(true)` runu aptur. Izvēle glabājas `ui.voice` un `ui.voiceName`.
- `listen/` (0.82.0): `tap.js` (AudioWorklet) nodod mikrofona skaņu; `match.js` atrod vārda robežas un ar DTW salīdzina ar paša lietotāja paraugiem; `mic.js` ieslēdz mikrofonu tikai atvērtā treniņā, mācot, izmēģinot vai ierakstot; `clips.js` un `own.js` ir savas balss ieraksti programmas komandām (`dryray_voice_clips_v1`, 16 kHz), ko atskaņo `voice.js`. Komandu izpilda `voiceCommand` failā `app.js` caur `startAll`, `togglePauseAll`, `stopAll` un `drillView.start`. Kamēr runā pati programma, vārdu sākšanai neskaita; vārdu apturēšanai skaita vienmēr. Paraugi: `dryray_voice_v2`, 3–8 katram vārdam.
  - Attālums: paraugā glabā joslu skaļumu pret vārda virsotni un fonu; salīdzinot abiem uzliek vienu fona grīdu, tāpēc klusāka runa nav „cits vārds”. Slieksnis ir kosinusa attālums (`LIMIT`).
  - Mērījums `tests/merijumi/balss.mjs` (Google Speech Commands, vārdi „go”/„forward” un „stop”; attālumu un telpu imitē). Agrāk tuvu 55 % un 75 %, trīsreiz klusāk 24 % un 32 %. Tagad tuvu 84–94 % un 83–100 %, ap 7 reizes klusāk ar atbalsi 60–81 % un 67–96 %. Cita paša runātāja vārda kļūdaina pieņemšana: 2–4 % tuvu, līdz 6–10 % troksnī.
- `flow/report.js` (0.77.0) no vēsturē atlasītajām sērijām izveido A4 pārskatu, kas redzams tikai drukā, un atver pārlūka drukas logu; pēc `afterprint` to noņem. Neko neglabā un nesūta.
- `plan/run.js` (09-02) katram logam dod `shooter.lead` (`Lane`): kurš uzdevuma vingrinājums tajā ir un ko dara loga poga. Sēriju sāk `shooter.js`, vingrinājumu ar signālu vada `DrillRun` vienam logam, dueli kopīgā josla `drills/view.js` (`open({ step })`). `session.setup.sheetsFor` un `laneNumbers` dod katram logam savas lapas un mērķu numurus. Ieraksts rezultātu ekrānam (`dryray_scoreboard_v1`) papildināts ar `step`, `run`, `time`, `out`.
- `challenge/daily.js` (0.76.0) no datuma nosaka izaicinājumu un no vēstures atrod ieskaitītos mēģinājumus: tie ir parastas sērijas ar lauku `task` (`day:GGGG-MM-DD`). `course/lessons.js`, `course/progress.js` un `course/basic.js` ir pamatkurss; tā progress ir `dryray_course_v1`, sērijām `task` ir `course:<nodarbība>`. Vingrinājumus abiem palaiž `startTask` failā `app.js`, lietotāja izvēlēto vingrinājumu nemainot.
- `flow/history.js` rāda vēsturi adresēs `#/progress` un `#/rezultati`; `flow/rounds.js` rāda vairāku dalībnieku tabulu. Abi tikai lasa datus, punktus neskaita.
- „Pielāgojas…” rāda, kamēr notiek auto kalibrācija vai mērķis tiek pārrēķināts.

## Analīze un grupas (0.23.0)

- Sērijai var būt `set` (kopā sāktās), `name` un `groupName` (tikai nodarbībā).
- `flow/charts.js` zīmē grafikus; `flow/groups.js` glabā grupas (`dryray_groups_v1`). Nekas netiek sūtīts.
- `shooter.js` `_falseHit`: šāvienu neieskaita uz koda, bez vismaz diviem redzamiem kodiem vai ja tie nobīdījušies.


## Trāpījumi ap mērķi (0.32.0)

`settings.captureAround` (slēdzis „Tvert ap mērķi”, saglabā `ui.around`; pēc noklusējuma izslēgts).

- Mērķa zonā strādā nemainītais `HitEngine`. Ārpus tās `engine/aroundEngine.js`: viss kadrs 6 px šūnās, tikai izmaiņa pret fonu, ne lielāka par 9 šūnām; web kamerai ar sarkano lāzeru tikai sarkanuma pieaugums; absolūtā spilgtuma meklētāja nav, fona trokšņa vērtība ierobežota.
- Abiem ir kopīgs „punkts vēl redzams” un aizsardzības laiks, tāpēc punkts, kas pāriet pār zonas robežu, ir viens šāviens (`shooter.js`).
- Vairāki mērķi vienā kamerā: `zoneFor` dala kadru pa vidu starp blakus mērķiem; `nearSplit` atzīmē `shot.unsure`.
- Trāpījumi tālāk par 0,08 no mērķa malas (`isFar`) iespējami tikai šajā režīmā; `targetSvg` un `drawDigitalTarget` tad attālina zīmējumu.

## Mērķu un vingrinājumu paplašināmība

Jāņa prasība, 2026-12-25: jaunus mērķus un vingrinājumus var pievienot vēlāk, un jauna ideja nedrīkst prasīt pārbūvi vai radīt konfliktus.

- Mērķis (lapa, zonas, punkti) un vingrinājums (noteikumi, laiks, signāli) ir dati, nevis atsevišķs kods ekrānos.
- Jaunu mērķi vai vingrinājumu pievieno ar ierakstu katalogā; esošos ierakstus un uztveršanu nemaina.
- Tos pašus mērķu datus lieto drukai, punktu skaitīšanai un projektoram.
- Ja idejai pietrūkst noteikuma vai zonas veida, to pievieno kā jaunu veidu; esošie paliek, kā bija.
- Nepazīstamu vērtību noraida ar paziņojumu ([05. uzdevums](uzdevumi/05_vingrinajumi_duelji.md)).

## Rezultātu ekrāns (0.38.0)

`app/results.html` ir tukša lapa ar stiliem (`css/scoreboard.css`); to zīmē galvenais logs (`src/flow/scoreboard.js`), programmu otrreiz neielādējot. Rindu un dalībniekus tikai lasa (`queue.js`, `data/people.js`). Pabeigtās sērijas un dalībnieku numurus glabā pats (`dryray_scoreboard_v1`, `dryray_numbers_v1`); ja rezultātu glabāšana privātumā izslēgta, sērijas ir tikai atmiņā, un „Dzēst rezultātus” dzēš arī tās. Numuru telefonam sūta nodarbības ziņas laukā `no`.

## Apmācība un grupas analīze (0.39.0)

`app/src/analysis/group.js` ir tīra funkcija: no trāpījumu koordinātēm (un laikiem, ja ir) nosaka grupas formu, virzienu un iespējamos iemeslus. `view.js` to rāda rezultātā. Punktu skaitīšanu un uztveršanu tā neietekmē. `app/src/course/` ir apmācības soļi (`course.js`) un pašu zīmējumi (`art.js`). Dalībnieka telefonā apmācības beigās sūta to pašu drošības apstiprinājumu kā agrāk; protokols nav mainīts.

## Izstrādātāja režīms (0.42.0)

`src/dev/log.js` ielādējas pirms `app.js` un, tikai ieslēgtā režīmā, vēro lapu (klikšķi, dialogi, ekrāni, paziņojumi, jauni logi, kamera, kļūdas); programmas un uztveršanas uzvedību nemaina. `dev.html` + `src/dev/panel.js` lasa žurnālu no pārlūka krātuves (`dryray_devlog_v1`, līdz 1500 ierakstiem). Nekas netiek sūtīts.

## Neieskaitīts šāviens un atskaņošana (0.48.0)

`shooter.excludeShot()` un `restoreShot()` maina sēriju un caur `onCorrect` atjauno vēsturi (`results.replaceResult`) un kopvērtējumu (`scoreboard.replaceSeries`). Telefons to uzzina ar parasto `board` ziņu; kustības punkti tajā ir `[u, v, t]`, lauks `lines` nosaka, vai rādīt līnijas. Uztveršanas kods nav mainīts.

## QR skeneris un mērķu piešķiršana (0.47.0)

`flow/scanner.js` atver kameru tikai skenera logā, dekodē ar `connect/vendor/jsqr.js` un pieņem tikai šīs adreses maršrutus `#/savienot…`. `assign.js` un `session.js` piešķir mērķa numuru, kas unikāls visām kamerām; automātiskajā režīmā nekalibrēts logs paņem redzamu brīvu mērķi.
## Mērķu bibliotēka un vadības lapa (0.36.0)

- `app/src/targets/catalog.js`: katras lapas zīmējums un zonas vienuviet. Zonas ir dzinēja `u`, `v` koordinātēs; pirmā zona, kurā ir punkts, uzvar. `scoring`: `rings`, `zones` (skaita vingrinājumos ar `sheet`, 0.37.0) vai `control`. To pašu datu formu vēlāk var zīmēt arī projektorā.
- `sheet.js`: lapa drukai un priekšskatījumam. Marķieri ir atsevišķs HTML slānis virs SVG.
- `app/src/control/controlSheet.js`: ja kamera redz vadības lapu (kodi 170–200), tai strādā atsevišķs `HitEngine`; dalībnieku logu uztveršana nemainās. Pēc darbības 2,5 s pauze; kustības laikā neko neizpilda. Kopš 0.77.1 seko punktam: jauns punkts pogā der uzreiz, no malas ieslīdējis pēc 250 ms; viens punkts nospiež vienu reizi. Ja kāds kods nav nolasīts, līdz 3 s turpina zināmajā vietā, kamēr vismaz divi kodi ir savās vietās. 3 s nepazudušu punktu iemācās par fonu. Pogu nosaka pēc izmaiņas pret fonu (`HitEngine.changeAt`), ne pēc spožākā pikseļa. Lodziņu ar zonām zīmē `shooter.js` (`_drawControlOverlay`); pogas stāvokli dod `controlState` (`app.js`), vietu un platumu glabā `controlPos` `{ x, y, w }`.
- Uz drukas lapām nedrīkst būt sarkanu laukumu: `detectLaserInRegion` režīmā `red` tos pieņem par punktu, un pēc tam īstos šāvienus neieskaita.

## Centrālais serveris (posms 10)

Licences, lietotāju reģistrs un statistika: Cloudflare Workers + D1, [apraksts](CLOUDFLARE_D1.md) (L40, L42). Testa videi uzbūvēts, publiskajai nav.
