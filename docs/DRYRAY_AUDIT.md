# DRYRAY audits

Datums: 2026-12-22. Avots: arhīvs „uzlabota kameru darbība IR.7z”.

## 1. Kā lasīt šo dokumentu

Visi testi veikti programmatūrā, pārlūkā Chrome, ar **imitētu kameru un imitētu gaismas punktu**. Neviens rezultāts šeit nav fiziska lāzera vai īstas kameras pārbaude. Fiziskās pārbaudes aprakstītas [testu plānā](DRYRAY_TEST_PLAN.md).

Oriģinālā mape `C:\Users\…\Desktop\simulators` audita laikā nebija sasniedzama, jo dators bija bezsaistē. Audits balstās tikai uz augšupielādēto arhīvu.

OpenCV.js oficiālā adrese testa vidē nebija sasniedzama, tāpēc testos lietota npm pakotne `@techstark/opencv-js` 4.12.0.

## 2. Atrastās versijas

Arhīvā ir 12 atšķirīgas versijas. Pilna attīstības secība un vienotie numuri ir [versiju vēsturē](DRYRAY_VERSIJAS.md). Mapju un ZIP/7z dublikāti salīdzināti pēc SHA-256. Versija D1 bija tikai failā `DRYRAY_SIMULATOR.zip`.

| ID | Datums | Vieta repozitorijā | Apraksts |
|---|---|---|---|
| P0 | 2025-11-02 | `legacy/P0_cadet_ekrana_spele` | „CADET.LV” spēle ar kustīgiem digitāliem mērķiem uz ekrāna vai projektora |
| P1 | 2026-06-07 | `legacy/P1_lazertesteris` | Vienkāršs punkta detekcijas testeris ar žurnālu |
| P2 | 2026-06-07 | `legacy/P2_treninsapp` | Viens šāvējs, manuāla kalibrācija, digitālais mērķis |
| P3 | 2026-06-07 | `legacy/P3_laserrange` | 1–4 šāvēji, balss komandas, vidējais rezultāts |
| P4 | 2026-06-07 | `legacy/P4_aruco_node_start` | Pirmā ArUco versija un lokālais Node serveris |
| V2 | 2026-06-10 | `legacy/V2_multi_savejs` | 1–4 šāvēji un kameras, ArUco, jauns detektors |
| V3 | 2026-06-10 | `legacy/V3_IR` | Pievienots IR kameras profils |
| V4 | 2026-06-10 | `legacy/V4_IR` | IR ekspozīcijas slīdnis vada sensoru |
| V5 | 2026-06-10 | `legacy/V5_IR` | IR kanāla izvēle; pēdējā versija ar zaļo dizainu |
| D1 | 2026-06-14 | `legacy/D1_dryray_pirmais_dizains` | Pirmais sarkanais DRY RAY dizains, LV/EN |
| D2 | 2026-06-14 | `legacy/D2_dryray_sunu_izvelne` | Šūnu izvēlne ar atveramiem lodziņiem |
| D3 | 2026-06-14 | `app` | Izvēlnes labojums; **jaunākā versija** |

Datumi tabulā ir pēc UTC. Pēc Latvijas laika D3 faili saglabāti 2026-06-15 plkst. 00:01. Papildus saglabāti dizaina maketi (`design/DIZAINS.pptx`, `IZVELNE.pptx`, `4SAVEJU.pptx`) un logotipi.

Git vēsture: arhīvā bija viens repozitorijs ar vienu ierakstu (`ff1cb1a`, 2025-11-02, „hello”), kurā bija tikai P0 fails. Saturs saglabāts, vēsture nav apvienota.

- **Funkcionāli pilnīgākā:** D3. Tās detekcijas, kalibrācijas un punktu kods ir identisks V5.
- **Vizuāli modernākā:** D3.
- **Labāk salasāmie šāvēju logi:** V5.

## 3. Tehnoloģijas un uzbūve

- HTML, CSS un JavaScript moduļi bez būvēšanas soļa un bez npm atkarībām.
- OpenCV.js tiek ielādēts no `docs.opencv.org/4.x`. Versija nav fiksēta, tāpēc bez interneta auto kalibrācija nestrādā.
- Lokālais serveris: `app/scripts/local-server.cjs`, tikai `127.0.0.1`.
- Mērķu ģeneratori: `app/targets/generator.html` un `app/tools/generate_target.py`.

| Fails | Uzdevums |
|---|---|
| `src/app.js` | Izvēlne un vadīklas |
| `src/session.js` | Kameras, šāvēji, galvenais cikls |
| `src/shooter.js` | Šāvēja logs, stāvokļi, trāpījumu reģistrācija |
| `src/camera.js` | Kameras straume, ekspozīcija, IR kanāls |
| `src/laser.js` | Gaismas punkta detekcija |
| `src/aruco-opencv.js`, `src/homography.js` | Mērķa atrašana un ģeometrija |
| `src/autoCalib.js` | Sliekšņu iestatīšana pēc fona |
| `src/scoring.js`, `src/digitalTarget.js` | Punkti un rezultātu mērķis |
| `src/i18n.js`, `src/menu.js`, `src/audio.js` | Valodas, izvēlnes šūnas, skaņas |

## 4. Funkcionalitātes matrica

Apzīmējumi: **OK** darbojas un pārbaudīta ar imitāciju; **D** darbojas daļēji; **K** konstatēta kļūda; **V** ir tikai vecākā versijā; **A** nevar pārbaudīt bez aprīkojuma; **–** nav.

| Funkcija | P0 | P1–P2 | P3 | P4 | V2 | V3–V5 | D1–D2 | D3 |
|---|---|---|---|---|---|---|---|---|
| Sākuma ekrāns | OK | OK | OK | OK | OK | OK | OK | OK |
| 1–4 šāvēji | – | – | OK | – | OK | OK | OK | OK |
| Kameras izvēle | D | OK | OK | OK | OK | OK | OK | OK |
| Vairākas kameras | – | – | A | – | D, A | D, A | D, A | D, A |
| Manuāla kalibrācija | A | OK | OK | A | A | A | A | OK |
| Automātiska kalibrācija | K | – | A | K | OK | OK | OK | OK |
| Punkti pa gredzeniem | – | OK | OK | A | OK | OK | OK | OK |
| Garām = 0 | OK | – | – | – | OK | OK | OK | OK |
| Atkārtotu detekciju kontrole | A | OK | OK | – | OK | OK | OK | OK |
| IR profils | – | – | – | – | – | K, A | K, A | K, A |
| Pauze | V | – | – | – | – | – | – | – |
| Spoguļošana | V | V (P1) | – | – | – | – | – | – |
| Attēla pagriešana | – | – | – | – | – | – | – | – |
| Iestatījumu un kalibrācijas saglabāšana | V | – | – | – | – | – | – | – |
| Kustīgi digitālie mērķi | V | – | – | – | – | – | – | – |
| Balss komandas | – | – | V | – | – | – | – | – |
| Rezultātu katalogs un trases | – | D | D | – | OK | OK | OK | OK |
| Pārtraukt visiem | – | – | – | – | – | – | OK | OK |
| Šāvēja loga pilnekrāns | – | – | D | – | – | – | OK | OK |
| LV/EN valoda | – | – | – | – | – | – | D | D |
| Dalībnieku vārdi | – | – | – | – | – | – | – | – |
| Sesiju vēsture, eksports | – | – | – | – | – | – | – | – |

## 5. Kas pārbaudīts un darbojas (D3)

- ArUco kalibrācija atrod mērķi un pāriet stāvoklī „Gatavs”. Visu 16 drukājamo marķieru raksti sakrīt ar OpenCV vārdnīcu.
- Imitēti punkti 10, 9, 8 un 5 gredzenā deva tieši 10, 9, 8 un 5. Tāds pats rezultāts ir V2–V5, D1 un D2.
- Punkts ārpus gredzeniem deva 0. Punkts, kas redzams 0,9 s, tika ieskaitīts vienu reizi.
- Sērija beidzas pēc iestatītā skaita; rezultātu skats rāda punktus, laikus un grupas izmēru.
- Manuāla kalibrācija ar četriem klikšķiem deva 10, 9, 8.
- „Sākt visiem”, „Pārtraukt visiem”, „Restartēt visiem” un pilnekrāns strādā.
- Atgriežoties izvēlnē, kamera tiek izslēgta. JavaScript kļūdu testos nebija.

## 6. Konstatētās kļūdas

> Šī sadaļa apraksta D3 pirms izmaiņām. K7–K16 un R1–R4, R6, R8 labotas versijā 0.13.0, skat. [izmaiņu žurnālu](../CHANGELOG.md).

### Kritiskas

**K1. Nekustīgs gaišs laukums var bloķēt visus trāpījumus.** Skar V2–D3. Rezerves detektors (`detectLaserInRegion`) dažās ainās uzskata marķiera balto malu par punktu. Logs rāda „Lāzers noķerts”, un īstie punkti vairs netiek ieskaitīti (`present` paliek patiess). Imitācijā tas notika vairākos mērķa novietojumos un gaišumos. Vai un cik bieži tas notiek ar īstu kameru, vēl jāpārbauda.

**K2. IR profils ar noklusējuma iestatījumiem neieskaita nevienu punktu, ja kamera neļauj manuālu ekspozīciju.** Skar V3–D3. Attēls tiek reizināts ar 0,8, tāpēc maksimums ir 204, bet prasīts vismaz 225. Ar ekspozīciju 100 % vai kameru ar manuālu ekspozīciju tas pats tests deva 10, 9, 8.

### Būtiskas

**K3. Punkta vieta nobīdās uz augšu un pa kreisi.** Kods ņem pirmo spilgtāko pikseli, nevis punkta centru. Precīzi centrēts punkts ar rādiusu 3, 6, 10 un 14 px deva 0,4, 1,8, 3,2 un 6,0 mm vertikālu nobīdi.

**K4. Auto kalibrācija lieto nepareizu fona vērtību.** (Labots 0.21.4.) `analyzeRegionStats` lauks `p95` faktiski ir 5. procentile: pārbaudes gradientam tas deva 12, nevis 242. Tāpēc slieksnis testā nokritās līdz 90, un ekspozīcijas meklēšana tiecas uz pārāk gaišu attēlu.

**K5. Liels gaišs laukums tiek ieskaitīts kā trāpījums.** 47 × 47 mm laukums deva 8 punktus. „Gaišā zona” un „Max. punkta izmērs” ietekmē tikai rezerves detektoru.

**K6. Krāsu filtrs neietekmē galveno detektoru.** Ar izvēli „Sarkans” zaļš punkts tika ieskaitīts.

**K7. Kameras kļūdas netiek parādītas.** Ja atļauja liegta, statuss tik un tā ir „Gatavs. Kalibrē mērķus…”. Ja kamera atvienojas darba laikā, logs paliek „Gatavs” ar sastingušu attēlu.

### Mazākas

- **K8.** Ar 4 šāvējiem un 3 kamerām trešā kamera tiek ieslēgta, bet netiek lietota.
- **K9.** Ja nav nospiests „Atļaut / atjaunot kameras”, visas kameru vietas atver noklusējuma kameru.
- **K10.** Pēc atskaites atcelšanas vēl atskan divi signāli.
- **K11.** Atstarpe uz fokusētas pogas sāk treniņu, nevis nospiež pogu.
- **K12.** Ātri nospiežot „Izvēlne” kameras ieslēgšanās laikā, kamera paliek ieslēgta.
- **K13.** Šāvienu skaitītājs pirms sērijas rāda „0 / 0”.
- **K14.** Rezultātu tabula tiek pārbūvēta ap 50 reižu sekundē.
- **K15.** Lokālais serveris apstājas, ja saņem nederīgu adresi (`/%`).
- **K16.** EN režīmā paliek latviski „Šāvējs” un „Mērķis”.
- **K17.** P0 automātiskā kalibrācija nepabeidzas: kods salīdzina `w` un `h`, bet OpenCV dod `width` un `height`.
- **K18.** P4 automātiskā kalibrācija ar OpenCV 4.12 nestrādā detektora parametru skaita dēļ. V2 tas ir labots.

## 7. Regresijas

| Nr. | Kas bija | Kas ir tagad |
|---|---|---|
| R1 | V5: 1366 × 768 ekrānā ar 4 šāvējiem punkti redzami | D2 un D3: kameras attēls aizklāj punktu paneli visiem; D1 diviem no četriem |
| R2 | V5: planšetē 820 × 1180 punkti redzami | D2 un D3: tāpat aizklāti |
| R3 | V5: paneļa uzraksti ar garumzīmēm | D1–D3: mazākos ekrānos garumzīmes nogrieztas (rindas augstums 9 px) |
| R4 | V5: „Pabeigts” brīvi redzams | D3: daļēji zem pilnekrāna pogas |
| R5 | V5: katram šāvējam sava loga krāsa | D3: visi logi sarkani, krāsa paliek tikai mērķa līnijām |
| R6 | P0: iestatījumi un kalibrācija saglabājas | V2–D3: saglabājas tikai valoda |
| R7 | P0, P1: spoguļošana | V2–D3: nav |
| R8 | P0: pauze | V2–D3: nav |
| R9 | P3: balss komandas un vidējais rezultāts | V2–D3: nav |

Īpašnieka atmiņas par „jaunāku dizainu, kurā dažas funkcijas nedarbojās” atbilst R1–R4. Detekcijas kods jaunajā dizainā nav mainīts.

## 8. Drošība un personas dati

- Paroles, API atslēgas un e-pasta adreses failos netika atrastas.
- PowerPoint un Word failiem no metadatiem noņemts autora vārds.
- Nav iekļauts: `node_modules` (tukšas mapes), `__pycache__`, Word pagaidu fails, arhīvu dublikāti un `4SAVEJU.html.zip` (no `4SAVEJU.pptx` ģenerēta lapa ar iegultiem fontiem, kuru licence nav zināma).
- Video paliek pārlūkā; kods to nekur nesūta. Uz ārpusi tiek pieprasīts tikai OpenCV.js un Google fonti.

## 9. Secinājums

Ieteicamā pamatversija ir **D3 (`app/`)**. Tai ir pilnīgākais funkciju kopums, un tās detekcija ir tāda pati kā V5. Šāvēju logu izkārtojumam par paraugu jāņem V5.
