# DRY RAY — Tactical Dry-Fire Training System

Lāzera šaušanas simulators ar ArUco auto-kalibrāciju. Atbalsta **1–4 šāvējus** un
**1–4 kameras**, katram šāvējam savs logs ar dzīvo kameras attēlu, mērķi, punktu
skaitītāju, atsevišķām pogām un skaņas efektiem.

> **Par šo versiju.** Šī ir pilnībā funkcionējošā simulatora **loģika** (100 %
> saglabāta no strādājošā varianta), apvienota ar jauno **DRY RAY taktisko dizainu**:
> sešstūru (hex) sākuma izvēlne pēc parauga, leņķiskas sarkanas rāmju formas,
> kondensēti fonti un tumša tēma. Izvēlnes izkārtojuma nepilnības no dizaina
> varianta ir izlabotas (šāvēju režģis tagad pielāgojas šāvēju skaitam, samazināti
> skatu augstumi, sakārtota atsaucība uz mazākiem ekrāniem). Pievienota **LV / EN**
> valodu pārslēgšana (augšā pa labi). Logotipi integrēti.

> **Aktīvā izstrādes versija.** Šī mape sākās kā D3 kopija (0.12.0) un tagad tiek
> mainīta. Numurs ir redzams izvēlnes apakšējā labajā stūrī; izmaiņas ir failā
> `../CHANGELOG.md`.

## Jaunākais lietošanā

- **Pauze** katram šāvējam vai visiem (poga vai taustiņš **P**). Pauzes laiks netiek
  skaitīts, un punkti pauzē netiek reģistrēti.
- **Atjaunot kameru**: ja kamera atvienojas sērijā, sērija automātiski nonāk pauzē.
- **Iestatījumi saglabājas** šajā pārlūkā. „Atjaunot noklusējumu” atgriež kameras
  slīdņus sākuma vērtībās. Kalibrācija netiek saglabāta.
- **Taustiņi**: Atstarpe vai Enter sāk visus, P ir pauze.

## Galvenās iespējas

- **Iestatīšanas izvēlne**: šāvēju skaits (1–4), kameru skaits (1–4), šāvienu skaits
  (ātrā izvēle 3 / 5 / 10 + brīvi ievadāms skaitlis), mērķa noteikšana auto/manuāli.
- **Vairāki mērķi vienā kamerā**: ja izmanto 1 kameru vairākiem šāvējiem, katrs
  šāvējs izmanto savu ArUco kodu komplektu (skat. zemāk), un sistēma atšķir mērķus.
- **Atsevišķs logs katram šāvējam**: kameras attēls pilnā apmērā (bez melnām malām),
  ap mērķi uzzīmēta robeža un viegli iekrāsota zona, projicēti gredzeni 1–10,
  reāllaikā redzami šāvieni ar kārtas numuriem.
- **Punktu skaitītājs** katrā logā: šāvieni, pēdējais, kopā, labākais + šāvienu josla.
- **Rezultātu skats**: pēc noteiktā šāvienu skaita logā parādās virtuālais mērķis ar
  visiem šāvieniem, to secību (savienojuma līnija) un kopējo punktu skaitu. Katrs
  šāvējs rezultātu saņem uzreiz, negaidot pārējos.
- **Pogas Sākt / Restartēt** katram logam un **Sākt visiem / Restartēt visiem**.
- **Skaņas efekti**: pogu klikšķi, šāviena skaņa, atskaite „3, 2, 1 — Uguni!“,
  paziņojums kad šāvējs pabeidz, un „STOP!“ kad visi pabeiguši. Skaļuma regulators
  un skaņas izslēgšana.
- **Papildu**: pārgaismojuma maska, lāzera krāsas/sliekšņa/aiztures regulēšana,
  grupas izmērs (mm), klaviatūras saīsnes (Atstarpe/Enter = sākt visiem, R = restartēt).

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

1. **Izvēlnē** izvēlies šāvēju skaitu, kameru skaitu un (pēc „Atļaut / atjaunot
   kameras“) katrai kamerai ierīci. Izvēlies šāvienu skaitu un noteikšanas režīmu.
   Sadalījuma sadaļa parāda, kurš šāvējs izmanto kuru kameru un mērķa ID.
2. Spied **Sākt treniņu**.
3. Katrā logā kalibrē mērķi:
   - **Auto**: parādi kamerai attiecīgā šāvēja ArUco mērķi — ap to parādīsies robeža.
   - **Manuāli**: logā noklikšķini 4 mērķa stūrus secībā TL → TR → BR → BL.
4. Spied **Sākt** (vienam) vai **Sākt visiem** — sākas atskaite, tad var šaut.
5. Pēc noteiktā šāvienu skaita logā parādās rezultāti. **Restartēt** sāk no jauna.

## Kameras tips (web kamera vs IR / global shutter)

Izvēlnē 5. punkts **„Kameras tips“** izvēlas detektēšanas profilu:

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
> izdrukā no jauna ar `targets/generator.html` (poga „Mērķi drukāšanai“).

### Kā izveidot mērķus

**Pārlūkā (bez Python):** ar serveri atver `http://localhost:8000/targets/generator.html`,
spied „Drukāt visus“ — tiek izdrukātas 4 lapas (pa vienai katram šāvējam).
Marķieri tiek ģenerēti ar to pašu OpenCV.js vārdnīcu, ko izmanto detektēšana.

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
src/
  app.js                Ieejas punkts, izvēlne, globālo vadību pieslēgšana
  session.js            Orķestrators: kameras, šāvēji, kopējās vadības, galvenais cikls
  shooter.js            Viena šāvēja logs, stāvokļu mašīna, renderēšana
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
  i18n.js, menu.js      LV/EN teksti un izvēlnes šūnas
  config.js             Konfigurācija (mērķu ID, gredzeni, noklusējumi)
  dom.js                Palīgfunkcijas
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
