# Divu Claude kontu paralēlais darbs (no 01.01.2027.)

Īpašnieka lēmumi 01.01.2027. (CONTROL L34, L38, L39). Šī ir vienīgā vieta, kur aprakstīts darba dalījums un abu kontu plāns. Prasību un defektu statusi ir tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev) datos; šeit tos nedublē.

„Jāņa konts” un „Outland konts” šeit ir divi Claude konti. „Īpašnieks” ir Jānis Eglis.

## 1. Kurš ko dara

| | Jāņa konts (galvenais) | Outland konts |
|---|---|---|
| Posmi | [04](../uzdevumi/04_google_progress.md) Google pieteikšanās, lietotāju konti, Drive; [10](../uzdevumi/10_licences.md) licences un īpašnieka panelis | [07](../uzdevumi/07_studio.md) DRYRAY Studio |
| Papildus | kopējās izstrādes koordinēšana un integrācija; visi pārējie 1.0 darbi (L38) | Studio konfigurāciju pārvaldība abos režīmos; pēc Studio [trases](../uzdevumi/06_trases.md) (L38) |
| CONTROL prasības | 04-03, 04-04, 04-06, 04-08, 10-01, 10-03, 10-04, 10-05; pārējie: 02-05, T-13, 03-14, 03-15, 09-02, 09-04, 11. un 12. posms, B-14 | 07-01, 07-07, 07-08, 07-09, 07-12, pēc tam 06-03 |
| CONTROL darbi | W29, W30, W34 | W28, W33 |

Abi dokumentē un saglabā savu darbu paši. Citu konta uzdevumu nesāk bez īpašnieka vārda.

Pārējos darbus sadala Jāņa konts: dara pats vai, ierakstot to CONTROL darba laukā `agent`, nodod Outland kontam. Kamēr nav nodots, Outland tos nesāk.

## 2. Jau izdarīts: neuzdot un nebūvēt vēlreiz

Viss zemāk ir zarā `claude/project-thread-r9jpnf` un testa vidē 0.91.0, pārbaudīts tikai ar imitāciju; īpašnieka praktiskā aprobācija vēl notiek. Pilns saraksts: [funkciju reģistrs](FUNKCIJU_REGISTRS.md) un [CHANGELOG](../../CHANGELOG.md).

| Darbs | Versija | Kur kodā |
|---|---|---|
| Konti: Google pieslēgšanās, sesija, profils, privātuma izvēles, datu lejupielāde un dzēšana; sinhronizācija ar Drive | 0.21.0, 0.84.0, 0.88.0, 0.90.0 | `app/src/account/`, `app/src/sync/`, `app/src/data/profile.js` |
| Drive dokumenta formāts un divu ierīču datu apvienošana (bez tīkla) | 0.21.0 | `app/src/data/model.js` |
| Licences, izmēģinājumi, beta anketas un ADMIN (ADMIN savā adresē) | 0.85.0, 0.87.0–0.91.0 | `app/src/access/`, `server/` |
| Lapa un mērķa atrašana bez interneta (03-15) | 0.84.0 | `cloudflare/build-test.cjs` (`sw.js`) |
| Trases, izmēģināšana nodarbībā, zonu punkti, kodi 13–48 | 0.86.0 | `app/src/drills/trase*.js`, `app/src/targets/` |
| Progresa līkne un nedēļas pēc kārtas (04-05) | 0.75.0 | `app/src/flow/progress.js` |
| Izaicinājums un pamatkurss (08. posms) | 0.76.0 | `app/src/course/`, `app/src/challenge/` |
| Rezultātu PDF un CSV (09-03) | 0.77.0, 0.24.1 | `app/src/flow/report.js`, `history.js` |
| Balss komandas ar saviem vārdiem un balsi (K-10) | 0.80.0–0.82.0 | `app/src/listen/` |
| Pilns rezultāts pēc katra vingrinājuma (B-10), katram vingrinājumam savs mērķis un lapas kods (B-12) | 0.81.0, 0.82.0 | `app/src/drills/review.js`, `app/src/targets/` |
| Vadības lapas, brīdinājumu kartītes, pazudis mērķis un mērķa maiņa | 0.69.0–0.82.0 | `app/src/control/`, `app/src/flow/viewAlert.js`, `app/src/targets/` |
| Vingrinājumi un dueļi vadītāja nodarbībā; 1–8 pozīcijas; F01–F10 | 0.70.0–0.72.0 | `app/src/drills/`, `app/src/flow/` |
| Studio: mērķu druka, vadības lapas, scenāriju bibliotēka, imports un eksports, jauktie vingrinājumi individuāli (07-02 līdz 07-06, 07-11, 07-13) | 0.60.0–0.82.0 | `app/src/studio/`, `app/src/scenarios/` |
| Ceļvedis (07-10), „?” skaidrojumi, integrētais aprobācijas režīms (K-19) | 0.58.0–0.74.1 | `app/src/tour/`, `app/src/help/`, `aprobacija/` |

Uzmanību, daļēji gatavs (pabeidz, nevis būvē no jauna):

- **07-01** (savi uzdevumi): izveide, saglabāšana, eksports un imports ir; trūkst scenārija atvēršanas sagatavošanā un izmēģināšanas.
- **07-07** (5.–48. kodu komplekts): 1.–8. atpazīst kā pozīciju mērķus un līdz 12. kā personas papildu mērķus; 13.–48. testa vidē ar 0.86.0; ar īstu kameru nav pārbaudīti.
- **07-08** (zonu punkti): zonu lapu vingrinājumos darbojas (`targets/zoneHit.js`); brīvajā treniņā testa vidē ar 0.86.0.
- **07-09** (Studio no loga): loga skats ir, bet tajā ir tikai vadības lapas.
- **Rezultātu sasaiste (ST11):** lauki `scenarioId` un `scenarioRev` ir; tos aizpilda tikai jauktie vingrinājumi.

## 3. Plāns pa soļiem

Secību ieteica aģents pēc atkarībām; īpašnieks var mainīt. **Izdarīts un testa vidē (02.01.):** J1, J2, J3, O1–O3, O5; J4 pamatā (atlikums: [10. posms](../uzdevumi/10_licences.md)). Abi sāk tikai pēc īpašnieka uzdevuma. Vispirms [SAKT_SEIT](../SAKT_SEIT.md) un šis fails.

**Jāņa konts**

| Solis | Darbs | Vajag pirms tam |
|---|---|---|
| J1 | [04](../uzdevumi/04_google_progress.md): pieteikšanās un sinhronizācija ar Drive (04-04, 04-06) uz esošā `data/model.js` un `account/`. Kodu un testus ar imitētu Google var rakstīt uzreiz | īstai pārbaudei īpašnieka [OAuth klients](../DRYRAY_ARCHITECTURE.md#google-cloud-projekts-jāņa-soļi) (04-03) |
| J2 | Vadītāja nodarbību dati ar dalībnieku vārdiem Drive (04-08, L37), kopā ar privātuma politiku; tad Studio scenāriji no O2 | J1; O2 |
| J3 | Mazie darbi, kamēr gaida klientu: „2 izmēģinājumi” kodā un tekstos (10-05: `access/entitlements.js`, `content/access.js`, tests `konta.cjs`), ielādes teksts (B-14), lapas atvēršana bez interneta (03-15) | – |
| J4 | [10](../uzdevumi/10_licences.md) uz [Cloudflare D1](../CLOUDFLARE_D1.md): licenču serveris un kodi (10-01), īpašnieka panelis (10-03), 30 dienu apliecība (10-04). Katram vadītājam sava licence (L35) | J1; licenču veidi un termiņi (L1) pirms paneļa pabeigšanas |
| J5 | Savienojums bez interneta ar QR abos virzienos (03-14), no zara `mwjxn4-03f` pārnests uz jauno kodu | tiešsaistes daļa pabeigta (L18) |
| J6 | Trāpījumi telefonā (T-13, risinājumu vispirms izskaidro īpašniekam), šāviena ceļš (02-05), uztveršanas kļūdas un [11. posms](../uzdevumi/11_testesana.md) | īpašnieka „jā” uztveršanas izmaiņām un pārbaudes ar īstu aprīkojumu |
| J7 | Nodarbība ar visiem uzdevumu veidiem (09-02), dalībnieka „Saglabāt sev” (09-04) | O5 trases; J1 |
| J8 | [12](../uzdevumi/12_publicesana.md): pilnais komplekts, publicēšana | viss iepriekšējais, īpašnieka aprobācija un vārds |

**Outland konts**

| Solis | Darbs | Vajag pirms tam |
|---|---|---|
| O1 | Scenārija atvēršana sagatavošanā abos režīmos (ST10), režīma un loga konteksts (ST02, ST08), scenārija norāde rezultātos (ST11). Sagatavošanas skatu drīkst mainīt (L39); skartos aprobācijas soļus atzīmē atkārtošanai | – |
| O2 | Dzēšanas atzīmes scenārijiem un profilu datu formāts (ST13, ST01) | –. Dara agri, jo to gaida J2 |
| O3 | Izmēģināšana bez saglabāšanas (07-01), jauktie vingrinājumi vadītāja nodarbībā, Studio no loga (07-09), zonu punkti brīvajā treniņā (07-08), kodi 13.–48. (07-07) | 07-07 un 07-08 skar uztveršanu vai punktus: īpašnieka „jā” un pilnais komplekts |
| O4 | Aprīkojuma pārskats, ST16 kritēriji 6, 7, 11, 13, 14; Studio versija testa vidē | O1–O3; īpašnieka „jā” versijai |
| O5 | [Trases](../uzdevumi/06_trases.md) (06-03) un trašu veidošana Studio. **Testa vidē ar 0.86.0** | kameru darba 06-02 aprobācija; trasei bez interneta J5 |

### Sadalījums pēc 0.92.0 (priekšlikums 02.01.2027.)

1.0 apjoms ir pilns (L55); secība un nosacījumi: [darbu secība](PLANS_1_0.md#darbu-secība). Sadalīts pa failiem, lai konti nemainītu vienu un to pašu. Kamēr priekšlikums nav apstiprināts, spēkā ir 1. sadaļa.

| | Jāņa konts | Outland konts |
|---|---|---|
| Vispirms | ADMIN pabeigšana (10-12), apliecības atslēgas (10-04), D1 kopijas (10-13), konta dzēšana (B-24), privātuma teksts (B-25) | aprobācijā atrastie defekti; **gaida Jāņa konta piekrišanu:** nodarbība ar visiem uzdevumu veidiem (09-02) |
| Pēc tam | demonstrācija (10-14), beta piekļuve (10-15), savienojums bez interneta (03-14), „Saglabāt sev” (09-04, 04-06) | **gaida Jāņa konta piekrišanu:** šāviena animācija (02-05; „ceļš līdz šāvienam” skar uztveršanu un nav piešķirts, L56) |
| Visu laiku | defekti, ko aprobācijā atrod kontā, licencēs, ADMIN, savienojumā | defekti, ko aprobācijā atrod treniņā, vingrinājumos, Studio, trasēs, drukā |
| Beigās | publiskais serveris (10-01), teksti (12-03), publicēšana | pilnās aprobācijas uzturēšana CONTROL |
| Tikai šī konta faili | `server/`, `cloudflare/`, `app/src/account/`, `access/`, `sync/`, `data/`, `content/`, `connect/` | `app/src/studio/`, `scenarios/`, `drills/`, `targets/`, `control/`, apmācība |
| Pirms maiņas saskaņo CONTROL | `flow/lesson.js`, `app.js`, `index.html`, `results.js` | `flow/lesson.js`, `app.js`, `index.html`, `results.js` |

Uztveršana (`engine/`, `shooter.js`, `camera.js`, `laser*.js`, `autoCalib.js`; 11-03 līdz 11-08, K19, T-13, B-02) nav piešķirta nevienam: bez īpašnieka atsevišķa „jā” to nemaina (L56).

`flow/lesson.js` vajag abiem (09-02 un 09-04, 03-14): vispirms Outland 09-02, tad Jāņa konts. Testa vidē liek pa vienam [7. sadaļas](#7-zari-integrācija-un-testa-vide) kārtībā; katrai versijai īpašnieka „jā”.

## 4. Atkarības

| Kas | No kā atkarīgs | Kā rīkoties |
|---|---|---|
| Scenāriji un profili Google Drive (ST13) | 04-04 | Outland uztur datu formātu un vietējo glabāšanu; Jāņa konts to ieliek sinhronizācijā |
| Licences pārbaude pirms treniņa (10) | 04 identitāte; visas vietas, kas sāk treniņu, arī Studio „Sākt” | Jāņa konts pievieno vienu kopīgu pārbaudi `app.js` starta ceļā; Studio to tikai izsauc |
| Īpašnieka panelis (10-03) | 10-01 serveris | pēc servera |
| 30 dienu apliecība (10-04) | 10-01 | kopā ar licencēm |
| Dalībnieka „Saglabāt sev” (09-04, 04-06) | 04-04 | pēc 04 |
| Nodarbība ar trasēm (09-02) | 06-03 | pēc Outland trasēm |
| Trase bez interneta (06-03) | 03-14, 03-15 | tiešsaistes trase pirms tam |
| Sagatavošanas skats | Studio ST10 un licences pārbaude maina vienu starta ceļu | Outland pirmais (O1); Jāņa konts licences pārbaudi pieliek pēc tam |
| Trases Studio (07-01) | 06-03 | pēc 06-03 |
| Privātuma politika un noteikumi | 04, 10 | maina tas, kura darbs maina datus, tajā pašā darbā |

## 5. Kopīgie faili

| Fails | Atbild | Otrs konts |
|---|---|---|
| `app/src/studio/`, `app/src/scenarios/`, `app/src/drills/mix*.js`, `trase*.js`, `stationPicks.js`, `app/css/studio.css`, `tests/audits/studio.cjs` | Outland | nemaina; raksta prasību CONTROL |
| `app/src/account/`, `app/src/access/`, `app/src/data/model.js`, `app/src/data/profile.js`, `content/access.js`, testi `konta.cjs`, licenču serveris un panelis | Jāņa konts | nemaina; raksta prasību CONTROL |
| `app/src/results.js`, `storage.js`, `config.js`, `session.js` | Jāņa konts | drīkst pievienot lauku; esošu nozīmi nemaina bez saskaņošanas. 02.01. pievienots `deleteResults(ids)` failā `results.js` (B-18, zars `n9j6ui`) |
| `app/src/app.js`, `app/index.html`, `app/src/shell/` | kopīgs | mazas, atsevišķas izmaiņas; loģiku liek savā modulī |
| `app/src/i18n.js` | kopīgs | jaunas atslēgas tikai savā grupā: Outland `sc.`, `mix.`, `studio.`, `trase.`; Jāņa konts `acc.`, `lic.`, `drive.` |
| `app/src/content/` (`privacy.js`, `terms.js`, `guide.js`) | kopīgs | tikai savas funkcijas rindkopas |
| `version.js`, `package.json`, `package-lock.json`, `README.md` versija, `CHANGELOG.md` numurs | tas konts, kurš liek versiju testa vidē | savā zarā numuru nemaina; to dod tikai 7. sadaļas 5. solī |
| Uztveršana: `engine/`, `shooter.js`, `camera.js`, `laser*.js`, `autoCalib.js` | neviens | tikai ar atsevišķu īpašnieka uzdevumu |

Visbiežāk konfliktē `CHANGELOG.md`, `i18n.js`, `app.js`, `index.html` un `content/guide.js`.

## 6. Kopīgie dati

- **Drive dokuments** (`dryray-data` v1, `data/model.js`): profils, iestatījumi, rezultāti pēc `eventId`, dzēšanas atzīmes. Grupu rezultāti (`group: true`, `syncable()`) kodā tajā vēl nenonāk; pēc L37 Jāņa konts tos pievieno ar 04-08: tikai paša vadītāja Google kontā, starp viņa ierīcēm, ar dzēšanas atzīmēm, lai izdzēsts dalībnieks neatgriežas no citas ierīces.
- **Scenārijs** (`dryray-scenario` v1, `scenarios/store.js`): `id`, `rev`, `updated`; krātuvē kopš O2 arī `deleted: [{ id, time }]` (tāda pati uzbūve un `DELETED_MAX` kā `data/model.js`). Vecos datus bez `deleted` lasa kā līdz šim; eksporta failā atzīmju nav.
- **Iestatījumu profils** (`dryray-profile` v1, atslēga `dryray_profiles_v1`, `scenarios/profiles.js`): `id` (`p-…`), `rev`, `created`, `updated`, `name`, `values: { ui, cameraProfile, detectionMode, panel }`, un `deleted`. Ierīču identifikatoru, kalibrācijas, vietu, laukumu un vārdu tajā nav.
- **Drive savienošanai (J2)** abām bibliotēkām ir viena saskarne (`scenarios/collection.js`), tīkla tajā nav: `library` no `store.js` un `profiles` no `profiles.js`. `snapshot()` dod visu šīs ierīces saturu, `absorb(otrs)` pievieno otras ierīces saturu un atgriež apvienoto (`null`: svešs vai jaunāks formāts, vai nav vietas). Rezultāts nav atkarīgs no secības; dzēstais neatgriežas, ja vien pēc dzēšanas nav labots; no diviem labojumiem paliek vēlākais ar lielāku `rev`. Pārbaude: `scenariji.cjs datori`.
- **Nodarbības saite uz scenāriju** (`setup.scenario`, `scenarios/link.js`): `{ id, rev, name, exercise, shots, mix? }`, momentuzņēmums. Jauktajam sastāvs ir saitē, tāpēc `setup.exercise: 'mix'` der tikai kopā ar to.
- **Rezultāts** (`dryray-results`, `results.js`): `scenarioId`, `scenarioRev` un `scenarioName` ir saite uz scenāriju (kopš O1 visiem vingrinājumiem; pirms tam tikai jauktajiem). Vecu ierakstu nepārrēķina.
- **Pārlūka krātuve:** esošās atslēgas `dryray_…` nepārdēvē. Jaunai atslēgai prefikss `dryray_` un versija beigās, lai „Mani dati” to atrod, lejupielādē un izdzēš. Pieteikšanās žetonus krātuvē neglabā, kā līdz šim.
- **Trase** (kopš 0.86.0): scenārija `mix` ar `order: 'course'`, `penalty` (0–60 s) un 2–8 daļām `parts`. Vecāka versija šādu kārtību nepazīst. Rezultātā `mix.course`: `{ time, penalty, errors, final, stations: [{ move, shoot, errors }] }`, laiki sekundēs. Staciju kameras `solo.stationCameras` ir tikai šīs ierīces iestatījums; Drive to neliek.
- **Izmēģinājumi:** skaita serverī pēc `eventId`; vienu sēriju divreiz neskaita.

Formāta maiņu vispirms pieraksta šeit un CONTROL, tad maina kodu. Vecos datus lasa arī jaunā versija.

## 7. Zari, integrācija un testa vide

1. Katrs darbs sākas no jaunākā `claude/project-thread-r9jpnf` (`git fetch`) savā zarā ar skaidru mērķi; zaru ieraksta CONTROL.
2. Bieži saglabā savā zarā un vismaz reizi dienā ielej tajā jaunāko `r9jpnf`.
3. Pabeigts darbs: skartie testi izturēti, ekrāni apskatīti, HANDOFF sadaļa uzrakstīta.
4. **Programmas kodu `r9jpnf` un testa vidē drīkst ielikt abi konti** (īpašnieks 01.01.2027.: „tu arī vari likt testa vidē kā līdz šim”). Katrai jaunai versijai vajag īpašnieka „jā”. Jāņa konts pārzina kopējo secību un risina konfliktus.
5. Lai viens otru nepārraksta, katrs liek šādi:
   1. `git fetch`; CONTROL `deploy[]` pārbauda, vai otrs konts neko neliek (`checks`, `merge` vai `deploying` bez `done`). Ja liek, gaida, līdz tas pabeidz.
   2. Ieraksta savu rindu `deploy[]` ar stāvokli `checks` un saglabā CONTROL datus ar push. Tad vēlreiz `git fetch`: ja rindu ielikuši abi, pirmais ir tas, kura commit ir agrāk, otrs gaida.
   3. Ielej savā zarā jaunāko `r9jpnf`, pārbauda apvienoto kodu: nopietnai izmaiņai pilnais komplekts.
   4. Dod nākamo brīvo versijas numuru (skatās `r9jpnf`, ne savu zaru) un papildina `CHANGELOG.md`.
   5. Vēlreiz `git fetch`. Ja `r9jpnf` kods mainījies, atkārto no 3. Tad push uz `r9jpnf` bez force un [pārbaude tiešsaistē](../SAKT_SEIT.md#pārbaude-tiešsaistē).
   6. CONTROL: versija, aprobācijas soļi, `done: true`. Tikai tad rinda ir brīva.

   Kamēr GitHub izvieto, otrs `r9jpnf` raksta tikai ar `[skip ci]`: cits push pārtrauc iesākto izvietošanu. Ja īpašnieks pēdējās 30 minūtēs saglabājis aprobāciju, izvietošana apstājas pati; to neapiet. Force push nelieto, zarus nedzēš.
6. PR uz jebkuru zaru šajā repozitorijā arī izvieto testa vidi, tāpēc jaunu PR neatver bez īpašnieka vārda.
7. Dokumentus un CONTROL datus drīkst atjaunot abi, vienmēr ar `[skip ci]` pēdējā commit ziņā.

Ja push noraidīts, jo otrs konts bijis ātrāks: `git fetch`, apvieno, pārbaudi, mēģini vēlreiz.

## 8. Viena dokumentācija un viens CONTROL

- Dokumenti: zars `claude/project-thread-r9jpnf`. `bpo023` ir tikai kopija.
- Stāvoklis: [HANDOFF](../HANDOFF.md), katram kontam sava sadaļa; otra konta sadaļu nelabo.
- CONTROL dati: `progress/data.json` zarā `claude/project-thread-v2vjrk`, saglabā tikai ar `node progress/check.cjs`. Tas pats apvieno abu kontu izmaiņas un pasaka, ja tās saduras.
- Pirms darba un pēc katra pabeigta soļa: `git fetch`, izlasi otra konta ierakstus `work[]`, atjauno savējos (`resume`: no kurienes turpināt).
- Jaunu ID (L, W, B, PZ, AP) ņem tikai pēc `git fetch`; aizņemtu numuru neatkārto.
- Jautājums otram kontam: CONTROL darba laukā `blockers` ar konta vārdu. Ja tas bloķē darbu, pasaka arī īpašniekam.
