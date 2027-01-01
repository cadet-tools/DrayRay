# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12. plkst. 02:44, aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 01.01.2027.** Pārbaudīts tiešsaistē 01.01. vakarā: testa vide, CONTROL un publiskā vide atveras, versijas sakrīt ar tabulu.

**Divi Claude konti strādā paralēli** (īpašnieka lēmums 01.01.2027.): [kas ko dara, kas jau izdarīts, kopīgie faili un integrācija](nodosana/PARALELA_IZSTRADE.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3 (programma `dc7840d`) |
| Testa vide | **0.82.0**, zars `claude/project-thread-r9jpnf`, programma `23d1d23`, izvietota 31.12. 17:02, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts) |
| Pēc 0.82.0 | programmas kods nav mainīts; `r9jpnf` jaunākie commit ir tikai dokumenti |
| Ceļā uz testa vidi | nekas |
| CONTROL | 1.6.1, zars `claude/project-thread-v2vjrk` |
| Aprobācija | 152 soļi, 4 apstiprināti agrākās versijās; jaunākie AP-150 līdz AP-159, jāatkārto AP-143 un AP-145 līdz AP-149 (pilnu sarakstu rāda CONTROL); agrāk „nedarbojas” un izlabots: AP-76 (pārbauda ar AP-134 līdz AP-136) |
| Īpašnieka novērojumi 01.01. | balss komandas strādā „diezgan labi kopumā”, darbojas sarkanais lāzers un netveršanas zona; tie ir novērojumi, ne soļu apstiprinājumi ([STATUSS](nodosana/STATUSS.md)) |
| 1.0 | [apjoms](nodosana/PLANS_1_0.md), mērķis: ap 2027. gada janvāra vidu, neizlaižot pārbaudes |
| Gaida īpašnieku | [atklātie jautājumi](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027) un aprobācija |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

## Pārbaužu stāvoklis

- 0.82.0 pilnais komplekts lokāli: 181 no 181 grupām uz `aae8e22`; pēc pēdējā labojuma atkārtotas tikai skartās grupas.
- GitHub uz precīzā 0.82.0 commit (`23d1d23`) laida tikai īso pārbaudi (`[sikums]`, [darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52986566878)). Divas iepriekšējās pilnās GitHub izpildes (`80873aa8`, `d1271b29`) nebija sekmīgas; atrastais viltus trāpījums salabots 0.82.0. **Tātad pilnais komplekts GitHub uz 0.82.0 vēl nav izturēts; pirms publicēšanas tas ir obligāts.**
- Viss ir pārbaudīts ar imitāciju. Ar īstu aprīkojumu nav pārbaudīts: global shutter ar IR lāzeru, vairākas īstas kameras, projektors, jaunās drukātās lapas, vadības lapas ar divu trāpījumu pogu.

## Outland konts

**Pēdējais pabeigtais:** 0.82.0 testa vidē (31.12.) un šī dokumentācijas sakārtošana (01.01., programmas kods nav mainīts). Nesaglabāta darba nav.

**01.01. vakarā:** ierakstītas īpašnieka atbildes L35–L39 un abu kontu plāns; programma nav mainīta.

**Sākts 01.01. 21:57 (īpašnieka vārds „sāc”):** soļi O1–O4 uzbūvēti zarā `claude/project-thread-u4vne5`, pārbaudīti tikai ar imitāciju (pilnais komplekts 187 no 188 grupām, atlikusī izlabota un atkārtota), **testa vidē nav**. Kas uzbūvēts, kas nav un aprobācijas soļi: [07. posms](uzdevumi/07_studio.md). Datu saskarne Jāņa kontam (J2) ir gatava: [kopīgie dati](nodosana/PARALELA_IZSTRADE.md#6-kopīgie-dati).

**Nākamais:** īpašnieka „jā” jaunai testa versijai; tad ieliet jaunāko `r9jpnf`, dot numuru un izvietot ([kārtība](nodosana/PARALELA_IZSTRADE.md#7-zari-integrācija-un-testa-vide)). Zonu punktus brīvajā treniņā (07-08) un kodus 13.–48. (07-07) nesāk bez īpašnieka „jā”. Pēc Studio aprobācijas trases O5.

## Jāņa konts

**Pēdējais pabeigtais:** J1 (01.01.2027.), zars `claude/project-thread-i44km8`, **nav testa vidē**: Drive sinhronizācija (`app/src/sync/`, tests `drive.cjs`), [Google klienta instrukcija](GOOGLE_KLIENTS.md). Pārbaudīts tikai ar imitētu Google. Īpašnieka Client ID ir `app/src/account/config.js` (01.01.). Ar īstu Google kontu vēl nav pārbaudīts; vajag testa versiju ar īpašnieka „jā”. Īpašnieks grib, lai Google strādā arī publiskajā versijā: tas pats klients, pirms publicēšanas Google konsolē „Publish app”.

**J3 (01.01.):** 2 izmēģinājumi (10-05), ielādes teksts (B-14), atvēršana bez interneta (03-15: `cloudflare/sw.js`, ko būvē `build-test.cjs`; tests `bezinterneta.cjs`). Nav testa vidē; bez interneta ar īstu ierīci nav pārbaudīts.

**J2 (01.01.):** vadītāja grupas, dalībnieki un nodarbību rezultāti sinhronizējas (`sync/local.js`, tests `drive.cjs`). Nav testa vidē. Gaida īpašnieka atbildi par paroli (uzbūvēts bez tās). Studio scenāriji gaida O2.

**Nākamais:** J4–J8: 04. un 10. posms, darbs bez interneta un pārējais ([plāns](nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)). Pirms darba izlasi [jau izdarīto](nodosana/PARALELA_IZSTRADE.md#2-jau-izdarīts-neuzdot-un-nebūvēt-vēlreiz).

## Nepabeigts un spēkā no agrākajiem pavedieniem

- **B-14:** kamēr lapa ielādējas, tiešsaistē redzams teksts par START_WINDOWS.bat (`app/index.html`, `#boot`). Reģistrēts, nav labots.
- **B-13:** vadības lapas poga nostrādā ar diviem trāpījumiem (Iestatījumos var izvēlēties vienu). Imitācijā roka, kas māj četras reizes, to vēl nospiež 4 no 144 reizēm. Jāpārbauda ar īstu kameru.
- **T-13:** trāpījumu īsa glabāšana telefonā nav sākta; risinājumu vispirms izskaidro īpašniekam.
- **Darbs bez interneta (03-14, 03-15):** 1.0 obligāts (L36); nepabeigts zarā `mwjxn4-03f`; jāpārnes uz jauno kodu.
- Ceļveža „Jaunums” atzīme nav uzbūvēta.
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina. Kopīgo iestatījumu „Ja blakus mērķi neredz” bez īpašnieka „jā” nebūvē.
- Pirms 0.82.0 mācītie balss vārdi jāiemāca no jauna; vecās mērķu lapas der.
- Nākamie brīvie numuri CONTROL: AP-160; pārējos skaties datos pēc `git fetch`.

## Ja izvietošanu aptur aprobācijas aizsardzība

Panelī kaut kas saglabāts pēdējās 30 minūtēs. Neapiet; pēc 30 minūtēm `gh api -X POST repos/cadet-tools/drayray/actions/runs/<id>/rerun-failed-jobs`. Jaunu testa versiju izvieto tikai ar īpašnieka vārdu.

## Vēsture

Sīkāk par 0.50.0–0.82.0 (mērījumi, pavedienu nodošanas, lapu kodi): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.82.md). Agrāk (Codex audits, 0.45.0–0.49.2): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md). Zari un PR: [karte](nodosana/ZARI.md).
