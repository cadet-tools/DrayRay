# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12., aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 31.12.2026.** Pārņemšanas pārbaude un audits: [STATUSS](nodosana/STATUSS.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3: 0.49.2 funkcijas ar īstu kameru (Jānis 28.12.) |
| Testa vide | **0.77.0**, zars `claude/project-thread-r9jpnf` commit `b6ce0a1`, izvietota 31.12. 04:23 ar Jāņa vārdu „liekam 77” ([darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52882007877), 153 no 153 grupām, 2864 pārbaudes ar imitāciju; dzīvajā adresē pārbaudīta, būve `5badc87`), [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kopš 0.74.0 klāt: aprobācijas režīms (K-19), 0.74.1 ceļveža labojumi (B-07 līdz B-09), 0.75.0 progresa līkne un Studio scenāriji nodarbībai, 0.76.0 dienas izaicinājums un pamatkurss, 0.77.0 PDF pārskats. Viss saturs: [CHANGELOG](../CHANGELOG.md) |
| Aprobācijas soļi par jauno | AP-134 līdz AP-141; jāatkārto AP-125 un AP-128. Pamatkursa teksti ir melnraksts, tos apstiprina Jānis (CONTROL L24, [apraksts](uzdevumi/08_izaicinajumi_kurss.md)) |
| Tiek izvietots testa vidē | **0.81.0** kopīgā versija ar Jāņa vārdu „es gaidu ar visiem labojkumiem versiju” (31.12.): pilns rezultāts pēc katra vingrinājuma (B-10), vadības lapas pogas, lodziņš, uzraksti un atskaite (B-11), katram vingrinājumam savs mērķis (B-12), kameras un mērķa brīdinājumu kartītes, redzami rokturi (06-23), balss komandas un klausīšanās (K-10). Pilnais komplekts iet GitHub pirms izvietošanas |
| Nākamie plāna darbi | zars `claude/project-thread-wquo68`: [secība](DRYRAY_PLANS.md#paralēlā-izstrāde-kopš-31122026) |
| Studio | scenāriju bibliotēka (ST 1. solis) ir testa vidē kopš 0.71.0 |
| Aprobācijas režīms | P16–P25 integrētais aprobācijas režīms (CONTROL K-19), zars `claude/project-thread-fyarxz`; [makets](makets/aprobacijas-rezims/README.md); **testa vidē kopš 31.12.**; gaida īpašnieka praktisko pārbaudi (AP-133). Zaru konsolidācija (K-20) pabeigta 31.12.: [rezultāts](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026) |
| Citi darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar citiem aktīvajiem darbiem (CONTROL „Paralēlie darbi”). Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

## Tveršanas un vadības lapu pavediens: nodošana 30.12.2026.

**Izdarīts** (viss ir `claude/project-thread-r9jpnf` un testa vidē; neiesniegtu izmaiņu nav): tveršana ap mērķi ar slēdzi katrā logā, maināmu lauku un netveramajām zonām; atskaite, kad blakus mērķi neredz, un atpakaļ; poga „Netvert ap”; lāzera krāsa dalībniekam ar savām zonām; loga tālummaiņa; vairāki mērķi vienai personai; vadības lapas (0.69.0): tveršana tās apiet, pārbīdāms lodziņš logā, universālā un atsevišķas lapas.

**Nepabeigts:** dalībnieka telefonā īslaicīgi saglabāt noķertos trāpījumus, līdz dators tos apstiprina (Jānis to prasīja; nav sākts). Iemesls: ja telefons sūta ļoti maz kadru (ap 2,5 kadri sekundē), īsi uzplaiksnījumi līdz datoram nenonāk. Bez video un bez glabāšanas serverī.

**Nākamais solis:** sagaidīt Jāņa aprobāciju DRYRAY CONTROL un labot atrasto. Pirms telefona saglabāšanas vispirms viņam īsi izskaidrot risinājumu, pēc tam mērīt pret aprakstīto gadījumu.

**Nepārbaudīts:** vadības lapas, atskaite un vēlākie labojumi pārbaudīti tikai ar imitētu kameru. Jānis 28.12. praktiski apstiprināja netveramo zonu un trāpījumus ap mērķi agrākā versijā. Vadības lapas, lodziņu un vairākas lapas viņš vēl nav aprobējis.

**Jāņa lēmumi un atvērtie jautājumi no šī pavediena:**
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina; atskaite seko tam pašam nosacījumam (vismaz 2 kodi).
- Sarkanajam lāzeram atsevišķas zonas pēc krāsas praktiski neder, tāpēc paliek kopējās; dažādu viļņu garumu lāzeri un kameru filtri ir nākotnei, kodam jābūt tam paplašināmam.
- Neatbildēts piedāvājums: kopīgajos iestatījumos „Ja blakus mērķi neredz” un atskaites sekundes (logā var mainīt atsevišķi). Bez viņa „jā” nebūvēt.

## Ceļveža pavediena nodošana (30.12.2026.)

Zars `claude/project-thread-9p6pwo`. Nesaglabātu darbu nav.

**Padarīts:** 0.74.0 interaktīvais ceļvedis (`app/src/tour/`, `app/css/tour.css`, tests `tests/audits/celvedis.cjs`): 13 scenāriji (telefonā 10), lauks „Ko gribi izdarīt?”, „?” poga. Testa vidē kopš 29.12. ar īpašnieka atļauju (commit `f9d6d6f`, PR 34). Aprobācijas punkti nosūtīti progresa lapas pavedienam. Paraugs: repozitorija `cadet-tools/routemaster` mape `apps/guide/`, zars `claude/project-thread-ahz3y2` (tikai lasīt).

**Nepadarīts:** „Jaunums” atzīme pēc atjauninājuma. Īpašnieks 0.74.0 ceļvedi pārbaudīja 31.12. (AP-76 „Nedarbojas”, trīs piezīmes); tās izlabotas 0.74.1 un gaida pārbaudi (AP-134, AP-135, AP-136); 0.73.0 slaidu loģiku noraidīja.

**Nākamais solis:** sagaidīt īpašnieka vērtējumu (DRYRAY CONTROL) un salabot piezīmes. Publiskajā vidē neliek bez īpašnieka vārda.

**Nav pārbaudīts:** ar īstu kameru, īstu telefonu un ekrāna lasītāju (pārbaudīts ar imitētu kameru Chrome).

**Jāzina:** pirmajā CI reizē krita `saskarne.cjs` pārbaude „dialogi | apstiprināta iziešana”, atkārtojot izgāja. Tā visticamāk nepagaida ekrāna maiņu pēc apstiprinājuma; ja krīt atkal, testā jāpievieno gaidīšana, pašu pārbaudi neatvieglojot.

## Vēsture

Agrākā nodošana (Codex audits, 0.45.0–0.49.2) ir [arhīvā](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md).

## Aprobācijas solis brīdinājumu kartītēm (0.81.1, zars `zsey8e`)

LV: Treniņā pa vienam: (1) atvieno kameru, (2) aizsedz objektīvu ar roku, (3) pavērs kameru pret tukšu, gaišu sienu, (4) izslēdz gaismu, (5) noliec cita numura lapu, (6) noliec divas lapas ar vienu numuru. Dažu sekunžu laikā kameras attēla vietā vai uz tā parādās tieši šīs situācijas kartīte un pēc novēršanas pazūd. Ar divām kamerām kartīte ir tikai tās kameras attēlā, kurai ir traucējums.
EN: In training, one at a time: (1) unplug the camera, (2) cover the lens with your hand, (3) point the camera at an empty light wall, (4) turn off the light, (5) put up a sheet with another number, (6) put up two sheets with the same number. Within a few seconds the card for exactly that situation appears in or over the camera picture and disappears once fixed. With two cameras, the card is only in the picture of the camera that has the problem.

Automātiski pārbaudīts tikai ar imitētu kameru: `bridinajumi.cjs` grupas kartites, atskirt, kameras.

## Aprobācijas solis vadības lapai (0.81.0)

Ieraksta `steps[]` un versijas `approvals[].checks`, kad versija ir testa vidē (modulis `studio`, prasība 06-19, vajag drukāto lapu un lāzeru: `need` P, L).

- **Ko darīt:** noliec vadības lapu kamerai redzamā vietā. 1) Iespīdini „SĀKT” ar īsu uzplaiksnījumu piecas reizes, starp reizēm gaidot 3 s. 2) Piecas reizes iededz lāzeru blakus lapai, uzved uz tās pašas pogas un brīdi paturi. 3) Pāriet lapai priekšā un pamāj ar roku, lāzeru nespiežot. 4) Vienu reizi nospied „NOTĪRĪT”, kad sērija nenotiek. 5) Atver vingrinājumu „Grupēšana” un sāc to vienreiz ar pogu ekrānā, vienreiz no vadības lapas.
- **Kam jānotiek:** pirmajos divos punktos katrs spiediens nostrādā vienu reizi (sākt un apturēt pamīšus), trešajā nekas netiek nospiests, ceturtajā rezultāts notīrās, piektajā abas reizes ir atskaite 3, 2, 1. Ja kāds spiediens pazūd, komentārā raksti, vai lodziņā tobrīd bija sarkana maska.
- **EN do:** put the control sheet in camera view. 1) Flash the START panel five times, 3 s apart. 2) Five times switch the laser on next to the sheet, move it onto the same panel and hold briefly. 3) Walk past the sheet and wave a hand without the laser. 4) Press CLEAR once while no series is running. 5) Open Grouping and start it once with the on-screen button and once from the control sheet.
- **EN expect:** in 1 and 2 every press works once (start and stop in turn), in 3 nothing is pressed, in 4 the result clears, in 5 both starts count down 3, 2, 1. If a press is lost, note whether the box showed the red mask.

## Aprobācijas solis mērķiem (0.81.0, zars `phb69s`)

Ieraksta CONTROL, kad versija ir testa vidē (vajag drukātas lapas un kameru).

- **Ko darīt:** 1) atver vingrinājumu sarakstu un salīdzini lapu attēlus. 2) „Atmiņa” ar lapu „Figūras un cipari”, skatos „Kamera” un „Grafiskais”. 3) „Ķīlnieks” ar savu lapu. 4) Noliec kamerai priekšā divas dažādas lapas, abas ar numuru 1, tad vienu noņem.
- **Kam jānotiek:** 1) katram vingrinājumam redzama tā lapa. 2) Visa lapa zilgani iekrāsota, trīs figūras dzeltenas līdz signālam. 3) Pēc signāla dzeltens ir tikai uzbrucējs. 4) Paziņojums par vienādo numuru, „Sākt” nav pieejams; pēc noņemšanas ir.
