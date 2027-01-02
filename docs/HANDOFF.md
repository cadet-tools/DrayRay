# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12. plkst. 02:44, aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 02.01.2027.** 0.83.0 (Studio) ir testa vidē un pārbaudīta tiešsaistē.

**Divi Claude konti strādā paralēli** (īpašnieka lēmums 01.01.2027.): [kas ko dara, kas jau izdarīts, kopīgie faili un integrācija](nodosana/PARALELA_IZSTRADE.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3 (programma `dc7840d`) |
| Testa vide | **0.83.0**, zars `claude/project-thread-r9jpnf`, programma `0b0e2ba`, izvietota 02.01. ([darbs](https://github.com/cadet-tools/DrayRay/actions/runs/53209914035)), [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts). Iepriekšējā: 0.82.0, `23d1d23` |
| Pēc 0.83.0 | `r9jpnf` ir tikai dokumenti; Jāņa konta zars `i44km8` (Google, Drive, licences, darbs bez interneta) vēl nav ieliets |
| Ceļā uz testa vidi | nekas |
| CONTROL | 1.6.1, zars `claude/project-thread-v2vjrk` |
| Aprobācija | 157 soļi, 4 apstiprināti agrākās versijās; jaunākie AP-160 līdz AP-164 (0.83.0) un AP-150 līdz AP-159 (0.82.0), jāatkārto AP-55, AP-121, AP-128, AP-138, AP-158, AP-143 un AP-145 līdz AP-149 (pilnu sarakstu rāda CONTROL); agrāk „nedarbojas” un izlabots: AP-76 (pārbauda ar AP-134 līdz AP-136) |
| Īpašnieka novērojumi 01.01. | balss komandas strādā „diezgan labi kopumā”, darbojas sarkanais lāzers un netveršanas zona; tie ir novērojumi, ne soļu apstiprinājumi ([STATUSS](nodosana/STATUSS.md)) |
| 1.0 | [apjoms](nodosana/PLANS_1_0.md), mērķis: ap 2027. gada janvāra vidu, neizlaižot pārbaudes |
| Gaida īpašnieku | [atklātie jautājumi](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027) un aprobācija |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

## Pārbaužu stāvoklis

- 0.83.0 (`0b0e2ba`) pilnais komplekts GitHub izturēts: 188 no 188 grupām, 3501 pārbaude (imitācija) ([darbs](https://github.com/cadet-tools/DrayRay/actions/runs/53209914035)).
- Viss ir pārbaudīts ar imitāciju. Ar īstu aprīkojumu nav pārbaudīts: global shutter ar IR lāzeru, vairākas īstas kameras, projektors, jaunās drukātās lapas, vadības lapas ar divu trāpījumu pogu.

## Outland konts

**Pēdējais pabeigtais:** 0.83.0 testa vidē (02.01., īpašnieka vārds „Atļauju izvietot jauno Studio versiju esošajā DRYRAY testa vidē pēc sekmīgām pārbaudēm”): Studio soļi O1–O4. Pārbaudīts tikai ar imitāciju. Kas uzbūvēts, kas nav un aprobācijas soļi: [07. posms](uzdevumi/07_studio.md). Nesaglabāta darba nav.

**Jāņa kontam:** ielej `r9jpnf` savā zarā `i44km8`; izmēģinājuma apvienojumā sadūrās tikai `CHANGELOG.md` un `docs/DRYRAY_PLANS.md`. Studio datu saskarne J2 ir gatava: [kopīgie dati](nodosana/PARALELA_IZSTRADE.md#6-kopīgie-dati). Centrālā datubāze ir Cloudflare D1 (L40), nevis Google tabula.

**Trases O5 (06-03):** uzbūvētas zarā `claude/project-thread-p5tgyi` uz 0.84.0 pamata, pārbaudītas tikai ar imitāciju; testa vidē nav, vajag īpašnieka „jā”. Kas ir, kas nav, lēmumi un aprobācijas soļi: [06. posms](uzdevumi/06_trases.md). Ielejot kopā ar Studio zaru `u4vne5`, saduras tikai `CHANGELOG.md` un `content/guide.js`: patur abu rindkopas.

**Nākamais:** Studio atlikušais ([saraksts „Nav”](uzdevumi/07_studio.md)). Zonu punktus brīvajā treniņā (07-08) un kodus 13.–48. (07-07) nesāk bez īpašnieka „jā”.

## Jāņa konts

**01.01.2027.:** J1 (Google un Drive sinhronizācija), J3 (2 izmēģinājumi, ielādes teksts, atvēršana bez interneta) un J2 (vadītāja dati) ar dalībnieku datu šifrēšanu ar atsevišķu paroli (L41) ir testa vidē kā 0.84.0 (pēc Studio 0.83.0). Zars `claude/project-thread-i44km8`. Pārbaudīts tikai ar imitētu Google; ar īstu kontu un īstu ierīci bez interneta nav. [Google klients](GOOGLE_KLIENTS.md); publiskajai videi pirms publicēšanas Google konsolē „Publish app”.

**J4:** uzbūvēts uz [Cloudflare D1](CLOUDFLARE_D1.md) (L40, L42): `server/`, ADMIN panelis, darbplūsmas soļi. Ar beta testētājiem (L43). Nav izvietots; testa vidē apstiprināts kā nākamā versija pēc 0.84.0, tad īpašnieka secrets.

**Beta programma (L44, 1.0):** anketas, veidotājs un sadaļa „Beta testētāji” uzbūvēti zarā `claude/project-thread-i44km8` un pārbaudīti tikai imitēti; testa vidē vēl nav (vajag īpašnieka „jā”; serveri un programmu izvieto kopā). [Stāvoklis un turpināšanas punkts](BETA_PROGRAMMA.md).

**Nākamais:** J4 uz D1, tad J5–J8 ([plāns](nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)). Pirms darba izlasi [jau izdarīto](nodosana/PARALELA_IZSTRADE.md#2-jau-izdarīts-neuzdot-un-nebūvēt-vēlreiz).

## Nepabeigts un spēkā no agrākajiem pavedieniem

- **B-13:** vadības lapas poga nostrādā ar diviem trāpījumiem (Iestatījumos var izvēlēties vienu). Imitācijā roka, kas māj četras reizes, to vēl nospiež 4 no 144 reizēm. Jāpārbauda ar īstu kameru.
- **T-13:** trāpījumu īsa glabāšana telefonā nav sākta; risinājumu vispirms izskaidro īpašniekam.
- **Darbs bez interneta:** 1.0 obligāts (L36). Lapas atvēršana (03-15) uzbūvēta; pārējais (03-14, zars `mwjxn4-03f`) nav pārnests.
- Ceļveža „Jaunums” atzīme nav uzbūvēta.
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina. Kopīgo iestatījumu „Ja blakus mērķi neredz” bez īpašnieka „jā” nebūvē.
- Pirms 0.82.0 mācītie balss vārdi jāiemāca no jauna; vecās mērķu lapas der.
- Nākamie brīvie numuri CONTROL: AP-165, L41; pārējos skaties datos pēc `git fetch`.

## Ja izvietošanu aptur aprobācijas aizsardzība

Panelī kaut kas saglabāts pēdējās 30 minūtēs. Neapiet; pēc 30 minūtēm `gh api -X POST repos/cadet-tools/drayray/actions/runs/<id>/rerun-failed-jobs`. Jaunu testa versiju izvieto tikai ar īpašnieka vārdu.

## Vēsture

Sīkāk par 0.50.0–0.82.0 (mērījumi, pavedienu nodošanas, lapu kodi): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.82.md). Agrāk (Codex audits, 0.45.0–0.49.2): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md). Zari un PR: [karte](nodosana/ZARI.md).
