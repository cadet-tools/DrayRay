# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12., aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 30.12.2026.** Pārņemšanas pārbaude un audits: [STATUSS](nodosana/STATUSS.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3: 0.49.2 funkcijas ar īstu kameru (Jānis 28.12.) |
| Testa vide | **0.74.0** (interaktīvs ceļvedis; izvietota 29.12. vakarā, pilnās pārbaudes zaļas; 31.12. pielikts aprobācijas režīms, būve no `c578ef9`, 145 no 145 grupām, [darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52861114603); pēdējoreiz izvietots no `3a976c2`, īpašnieka ieeja tiešsaistē aktīva, [darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52866239844)), zars `claude/project-thread-r9jpnf`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kas tajā ir: [CHANGELOG](../CHANGELOG.md) |
| Gaida atļauju testa videi | **0.77.0** rezultātu pārskats PDF (09-03), tajā pašā zarā aiz 0.76.0; tajā jau ir `r9jpnf` `920ee4c` (0.74.1). Pilnais komplekts 31.12.: 153 no 153 grupām, 2864 pārbaudes (imitācija), commit `43cb7c9`. Jānis 31.12. apstiprināja izvietošanu testa vidē („liekam 77”); secība: pēc 0.74.1 |
| Gaida atļauju testa videi | **0.76.0** dienas izaicinājums un pamatkurss (08. posms), tajā pašā zarā aiz 0.75.0; pilnais komplekts 152 no 152 grupām (imitācija), commit `53d3577`, jau ar `r9jpnf` `b1a8a7c`; nodarbību teksti jāapstiprina Jānim ([apraksts](uzdevumi/08_izaicinajumi_kurss.md)). 0.75.0 var izvietot arī atsevišķi: commit `6701818` (146 no 146 grupām), pirms tam tajā jāapvieno `r9jpnf` `b1a8a7c` |
| Gaida atļauju testa videi | **0.75.0** progresa līkne (04-05) un Studio scenāriju savietojamība ar nodarbību, zars `claude/project-thread-wquo68` (no `r9jpnf` `3a976c2` un `bpo023` `ac5577b`). Integrācija: ar Jāņa atļauju apvieno `r9jpnf`; tad CONTROL datos `approvals[]` un `steps[]` pievieno soļus par līkni un Studio un pārbauda tiešsaistē. Kas tālāk: [secība](DRYRAY_PLANS.md#paralēlā-izstrāde-kopš-31122026) |
| Studio | scenāriju bibliotēka (ST 1. solis) ir testa vidē kopš 0.71.0 |
| Nākamais lielais darbs | P16–P25 integrētais aprobācijas režīms (CONTROL K-19), zars `claude/project-thread-fyarxz`; [makets](makets/aprobacijas-rezims/README.md); **testa vidē kopš 31.12.**; gaida īpašnieka praktisko pārbaudi (AP-133). Zaru konsolidācija (K-20) pabeigta 31.12.: [rezultāts](nodosana/ZARI.md#konsolidācija-k-20-rezultāts-31122026) |
| Citi darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar tveršanas pavedienu. Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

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

**Nepadarīts:** „Jaunums” atzīme pēc atjauninājuma. Īpašnieks 0.74.0 vēl nav aprobējis un par to neko nav teicis; 0.73.0 slaidu loģiku noraidīja.

**Nākamais solis:** sagaidīt īpašnieka vērtējumu (DRYRAY CONTROL) un salabot piezīmes. Publiskajā vidē neliek bez īpašnieka vārda.

**Nav pārbaudīts:** ar īstu kameru, īstu telefonu un ekrāna lasītāju (pārbaudīts ar imitētu kameru Chrome).

**Jāzina:** pirmajā CI reizē krita `saskarne.cjs` pārbaude „dialogi | apstiprināta iziešana”, atkārtojot izgāja. Tā visticamāk nepagaida ekrāna maiņu pēc apstiprinājuma; ja krīt atkal, testā jāpievieno gaidīšana, pašu pārbaudi neatvieglojot.

## Vēsture

Agrākā nodošana (Codex audits, 0.45.0–0.49.2) ir [arhīvā](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md).
