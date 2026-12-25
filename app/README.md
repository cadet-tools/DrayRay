# DRYRAY

Pārlūkā darbināms lāzera šaušanas treniņu simulators ar kameru. Kopējā navigācija, kontu saskarne un lapas: [platformas apraksts](../docs/DRYRAY_PLATFORMA.md). Izglītības sadaļa ir arhīvā (`#/izglitiba`).

© 2025–2026 Jānis Eglis. Visas tiesības aizsargātas.

Treniņā kamera atrod drukātu mērķi pēc stūru kodiem, uztver
lāzera punktu un skaita punktus **1–4 dalībniekiem** ar **1–4 kamerām**.

Šī ir aktīvā izstrādes versija. Numurs redzams kājenē,
izmaiņas ir failā `../CHANGELOG.md`, dizaina principi `../docs/DRYRAY_DIZAINS.md`.

## Galvenās iespējas (treniņš)

- **Sākuma ekrāns** ar četriem soļiem: dalībnieki un vārdi, šāvieni, mērķa noteikšana, kameras.
- **Logs katram dalībniekam**: kameras attēls, statuss, punkti, vidējais un katra šāviena vieta.
- **Pauze, tests un restarts** katram dalībniekam vai visiem. Testā punkti netiek skaitīti.
- **Rezultāti** uzreiz pēc sērijas: mērķis ar šāvieniem, saraksts ar laikiem un grupas izmērs.
- **LV / EN** visā programmā, arī sērijas laikā.
- **Izvēles saglabājas** šajā pārlūkā. Kalibrācija netiek saglabāta.
- **Taustiņi**: Atstarpe vai Enter sāk visus, P ir pauze, R restartē.

## Palaišana (Windows)

Neatver `index.html` ar dubultklikšķi — pārlūks bloķē moduļus no `file://`.

Palaid lokālo serveri:

```text
START_WINDOWS.bat
```

vai

```bash
npm start
```

Tad atver `http://localhost:8000`. Kamera pārlūkā strādā tikai uz `localhost` vai `https`.

## Lietošana

1. **Sākuma ekrānā** izej soļus 1–4. Solī „Kameras” spied „Atļaut un atrast kameras”.
   Apakšā redzams, kuram dalībniekam ir kura kamera un mērķis.
2. Spied **Uz treniņu**. Ieslēdzas kameras.
3. Parādi kamerai mērķus. Kad mērķis atrasts, logā ir „Gatavs”. Manuālajā režīmā noklikšķini
   četru kodu ārējos stūrus: augšā pa kreisi, augšā pa labi, apakšā pa labi, apakšā pa kreisi.
4. Spied **Sākt** vai **Sākt visiem**. Pēc atskaites var šaut.
5. Pēc pēdējā šāviena logā ir rezultāti. **Sākt** sāk jaunu sēriju.

Mērķi, noteikšanas veidu un kustības līnijas maina ar pogu loga galvenē. Ekspozīcija un
auto kalibrācija ir **Iestatījumi → Kamera**, sliekšņi ir **Iestatījumi → Papildu**.

## Kameras tips (web kamera vs IR / global shutter)

Sākuma ekrāna solis **„Kameras”** izvēlas detektēšanas profilu:

- **Web kamera** — vecā, nemainītā uzvedība. Krāsu kamera + redzamais (sarkans/zaļš)
  lāzers. Viens spožs kadrs = šāviens. Ja tev tas jau strādā, neko nemaini.
- **IR / Global shutter (780 nm)** — jaunais režīms monohromai global-shutter kamerai
  (piem. ELP OV9281) ar 780 nm IR lāzeru. Atšķirības:
  - **Krāsa vienmēr „Jebkura“** — monohroms sensors nevar atšķirt krāsu, tāpēc
    sarkans/zaļš filtrs ir atspējots.
  - **Laika apstiprinājums** — lāzera punktam jāparādās vairākos kadros pēc kārtas
    aptuveni vienā vietā, pirms to ieskaita. Tas likvidē viltus šāvienus no mirkļa
    IR atspīdumiem un trokšņa. (Konfigurē `irConfirmFrames` failā `src/config.js`.)
  - **Augsts pīķa slieksnis** — īsts 780 nm punkts piesātinās; apkārtējais IR (saule,
    kvēlspuldze) pie zemas ekspozīcijas parasti nē. Pīķa slieksnis seko paneļa
    „Spilgtuma slieksnis“ regulatoram, tāpēc to var noskaņot bez atsevišķa regulatora.
  - **Stingrāki kontrasta / delta / punkta-izmēra vārti** un **cieta ekspozīcijas
    fiksācija** zemā līmenī (aptur kameras auto-AGC „medīšanu“, kas radīja viltus
    šāvienus). Programmatūras pastiprinājums IR režīmā nekad nepārsniedz 1, lai
    nepavairotu sensora troksni.

Ieteikums: ja IR režīmā kāds reāls šāviens netiek uztverts (vājš/tāls punkts), nedaudz
pazemini „Spilgtuma slieksni“. Ja parādās viltus šāvieni — paaugstini to vai palielini
`irConfirmFrames`. Ja statusa joslā parādās brīdinājums, ka kamera neatļauj manuālo
ekspozīciju, ieslēdz to kameras draiverī/utilītā (vai ELP utilītā), citādi auto-AGC var
radīt viltus šāvienus.

### Sarkanā maska klāj visu / lāzers tikai tumšajā zonā (piesātinājums)

Ja IR logā gaišais (mērķa) laukums izskatās gandrīz balts/rozā un to **pilnībā noklāj
sarkanā brīdinājuma maska**, bet lāzers reģistrējas tikai tumšajās malās — tas nozīmē, ka
**fons ir piesātināts** (≈255). Lāzers šāvienu reģistrē tikai tur, kur tam ir „vieta“
virs fona; piesātinātā laukumā tās nav, un maska to pareizi parāda.

Risinājums — **samazini ekspozīciju**: IR režīmā „Ekspozīcija“ slīdnis tagad vada ĪSTO
sensora ekspozīcijas laiku. Velc to uz LEJU, līdz rozā laukums kļūst pelēks (ne balts) un
sarkanā maska pazūd. Tad palaid **Auto kalibrāciju** vēlreiz, lai delta-slieksnis
pielāgojas tumšākajam attēlam. Pieturas punkts: gaišajam laukumam jāpaliek pietiekami
gaišam, lai ArUco kodi joprojām nolasās, bet ne tik gaišam, ka piesātinās.

Ja pat pie minimālās ekspozīcijas (slīdnis ~50%) fons joprojām piesātinās, telpas gaisma
ir pārāk IR-bagāta (kvēlspuldze/halogēns/saule). Tad:
- nomaini apgaismojumu pret **LED** (izstaro maz IR), aizsedz tiešu sauli, vai
- uzliec **780 nm bandpass filtru** uz objektīva un apgaismo mērķi ar 780 nm LED —
  tas pilnībā atsaista detektēšanu no telpas redzamās/IR gaismas.

### Rozā fons (krāsu-IR kamera) — adaptīvā kanāla detektēšana

Daudzas „IR“ USB kameras patiesībā ir KRĀSU sensori bez IR-cut filtra. To Bayer krāsu
maska 780 nm diapazonā caurlaiž sarkano un zilo vairāk nekā zaļo, tāpēc IR-bagātā gaismā
viss attēls kļūst **rozā/fuksīns** — tā ir kameras dabiskā reakcija, ne programmatūra.

IR režīmā iestatījumos ir **„IR kanāls“**:
- **Auto** (noklusējums) — katrā kadrā izmēra fona „rozā“ pakāpi (R−G) un pats pārslēdzas
  starp pilnu, zaļo un min kanālu. Strādā dažādos apstākļos bez regulēšanas.
- **Zaļš** — detektē tikai pa zaļo kanālu (zaļā Bayer krāsviela mazāk laiž IR, tāpēc rozā
  fons nokrīt, bet lāzera kodols paliek spožs). Labs noklusējums spēcīgam rozā fonam.
- **Min** — izmanto min(R,G,B): rozā fons (kur zaļais zems) nokrīt vēl vairāk; piemērots
  ekstrēmam rozā piesātinājumam. Lāzera neitrāli baltais kodols paliek.
- **Izsl.** — vecā uzvedība (max(R,G,B)); lieto monohromai kamerai bez rozā tonusa.

Šī apstrāde skar TIKAI lāzera detektēšanu — redzamais video un ArUco kodu nolasīšana
paliek neskarti. IR loga apakšā redzams, kuru kanālu „Auto“ pašlaik izmanto („Fons … ·
kanāls: …“). Pēc kanāla maiņas vēlams vēlreiz palaist Auto kalibrāciju.

## Drukājamie mērķi

Visas drukas lapas ir **Mērķu bibliotēkā** (`#/merki`); zīmējumi un zonas: `src/targets/`. Vadības lapas kodi: 170, 180, 190, 200.

Katram šāvējam vajag savu mērķi ar atšķirīgiem ArUco ID:

| Mērķis | TL | TR | BR | BL |
|---|---:|---:|---:|---:|
| Mērķis 1 | 10 | 20 | 30 | 40 |
| Mērķis 2 | 50 | 60 | 70 | 80 |
| Mērķis 3 | 90 | 100 | 110 | 120 |
| Mērķis 4 | 130 | 140 | 150 | 160 |

Vārdnīca: `DICT_4X4_250` (ID līdz 160 neietilpst `DICT_4X4_50`). Katram šāvējam savs
**unikāls** mērķis — Šāvējs 1→Mērķis 1, Šāvējs 2→Mērķis 2 utt. Kalibrācijas platums
starp kreisā un labā marķiera centru sagatavotajā A4 mērķī ir `15.1 cm`.

> Svarīgi: tā kā vārdnīca nomainīta uz `DICT_4X4_250`, **vecie izdrukātie mērķi vairs neder** —
> izdrukā no jauna ar `targets/generator.html` (šūna „Mērķi drukāšanai”).

### Kā izveidot mērķus

**Pārlūkā (bez Python):** ar serveri atver `http://localhost:8000/targets/generator.html`,
izvēlies mērķi un lapu skaitu, spied „Drukāt visus“.
Marķieru raksti (`src/targets/markers.js`) atbilst tai pašai OpenCV vārdnīcai, ko izmanto detektēšana.

**Ar Python (augstas kvalitātes SVG):**

```bash
pip install opencv-python pillow
python tools/generate_target.py
```

Faili tiek saglabāti mapē `targets/`. Drukā **100% mērogā, bez mērogošanas**.

## Failu struktūra

```text
index.html              Iestatīšanas + treniņa ekrāns
css/app.css
css/shell.css           Augšējā josla, izvēlne, BOOT, kājene, lapas
src/
  shell/                Adreses, navigācija, BOOT, lapu veidošana
  account/              Konta saskarne un Google pieteikšanās (izslēgta bez klienta ID)
  content/              Garie teksti LV un EN
  app.js                Ieejas punkts: ekrānu maiņa, kopējās pogas, taustiņi
  menu.js               Sākuma ekrāna šūnas un soļu paneļi
  panel.js              Iestatījumu panelis treniņā
  ui.js                 Statuss, paziņojumi, apstiprinājuma dialogs
  session.js            Orķestrators: kameras, dalībnieki, kopējās vadības, galvenais cikls
  shooter.js            Viena dalībnieka logs, stāvokļu mašīna, renderēšana
  engine/               Uztveršanas dzinējs: kadrs → trāpījums (skat. engine/README.md)
  camera.js             Vienas kameras kontrolieris (koplietojams)
  audio.js              Skaņas dzinējs (sintezēts) + balss komandas
  aruco-opencv.js       ArUco detektēšana + kalibrācija katram mērķim
  laser.js              Lāzera detektēšana reģionā + pārgaismojuma maska
  scoring.js            Punkti 1–10, grupas statistika
  digitalTarget.js      Detalizēts mērķis ar gredzeniem, šāvieniem, secību, kopsummu
  homography.js         Homogrāfijas matemātika
  assign.js             Šāvēju, kameru un mērķu sadalījums
  storage.js            Iestatījumu saglabāšana pārlūkā
  version.js            Programmas versijas numurs
  i18n.js               Visi LV/EN teksti
  config.js             Konfigurācija (mērķu ID, gredzeni, noklusējumi)
  dom.js                Palīgfunkcijas
  edu/
    education.js        Izglītības režīms: izvēlne, gaita grupām pēc kārtas, kopsavilkums
    tasks.js            Sešu uzdevumu loģika: sagatavo, pārbauda, dod padomu, paskaidro (bez ekrāna)
    boards.js           Uzdevumu laukumi: pieskāriens, pele, tastatūra
    questions.js        Gatavie jautājumi LV/EN un jautājumu rindu nolasīšana
    library.js          Skolotāja aktivitātes: pārbaude, glabāšana, meklēšana, imports, eksports
    libraryView.js      Bibliotēkas ekrāns
    editor.js           Aktivitātes redaktors
targets/
  generator.html        Mērķu ģenerators drukāšanai (OpenCV.js)
tools/
  generate_target.py    Mērķu ģenerators (Python/OpenCV)
```

## Mērķu ID maiņa

`src/config.js` → `TARGET_CONFIG.targets`. Ja maini ID, atjauno arī
`tools/generate_target.py` un `targets/generator.html` un pārģenerē mērķus.

## Auto kalibrācija

Lietotne ielādē OpenCV.js no oficiālā CDN. Auto kalibrācija strādā, ja ielādētais
build satur ArUco/objdetect moduli (oficiālais `4.x` build to satur). Ja ArUco nav
pieejams, izmanto manuālo režīmu.
