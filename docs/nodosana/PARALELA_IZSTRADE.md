# Divu Claude kontu paralēlais darbs (no 01.01.2027.)

Īpašnieka lēmums 01.01.2027. (CONTROL L34). Šī ir vienīgā vieta, kur aprakstīts darba dalījums. Prasību un defektu statusi ir tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev) datos; šeit tos nedublē.

„Jāņa konts” un „Outland konts” šeit ir divi Claude konti. „Īpašnieks” ir Jānis Eglis.

## 1. Kurš ko dara

| | Jāņa konts (galvenais) | Outland konts |
|---|---|---|
| Posmi | [04](../uzdevumi/04_google_progress.md) Google pieteikšanās, lietotāju konti, Drive; [10](../uzdevumi/10_licences.md) licences un īpašnieka panelis | [07](../uzdevumi/07_studio.md) DRYRAY Studio |
| Papildus | kopējās izstrādes koordinēšana un integrācija | Studio konfigurāciju pārvaldība abos režīmos |
| CONTROL prasības | 04-03, 04-04, 04-06, 10-01, 10-03, 10-04, 10-05 | 07-01, 07-07, 07-08, 07-09, 07-12 |
| CONTROL darbi | W29, W30 | W28 |

Abi dokumentē un saglabā savu darbu paši. Citu konta uzdevumu nesāk bez īpašnieka vārda.

**Vēl nesadalīts (1.0 apjomā):** 02-05 šāviena ceļš, T-13 trāpījumi telefonā (B-02), 03-14 darbs bez interneta, 06-03 trases, 09-02 un 09-04, 11. posms, 12. posms, B-14. Līdz īpašnieka atbildei (CONTROL L38) neviens konts tos nesāk pats.

## 2. Jau izdarīts: neuzdot un nebūvēt vēlreiz

Viss zemāk ir zarā `claude/project-thread-r9jpnf` un testa vidē 0.82.0, pārbaudīts tikai ar imitāciju; īpašnieka praktiskā aprobācija vēl notiek. Pilns saraksts: [funkciju reģistrs](FUNKCIJU_REGISTRS.md) un [CHANGELOG](../../CHANGELOG.md).

| Darbs | Versija | Kur kodā |
|---|---|---|
| Konta pamats: Google poga, sesija, profils, privātuma izvēles, datu lejupielāde un dzēšana. Izslēgts, jo nav klienta ID | 0.21.0 | `app/src/account/`, `app/src/data/profile.js` |
| Drive dokumenta formāts un divu ierīču datu apvienošana (bez tīkla) | 0.21.0 | `app/src/data/model.js` |
| Licences noteikumu pamats (izslēgts) | 0.21.0 | `app/src/access/entitlements.js` |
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
- **07-07** (5.–48. kodu komplekts): 1.–8. atpazīst kā pozīciju mērķus un līdz 12. kā personas papildu mērķus; trūkst 13.–48.
- **07-08** (zonu punkti): zonu lapu vingrinājumos darbojas (`targets/zoneHit.js`); brīvajā treniņā skaita gredzenus. Studio uzraksts, ka zonas vēl neskaita, ir novecojis.
- **07-09** (Studio no loga): loga skats ir, bet tajā ir tikai vadības lapas.
- **Rezultātu sasaiste (ST11):** lauki `scenarioId` un `scenarioRev` ir; tos aizpilda tikai jauktie vingrinājumi.

## 3. Sākumpunkti

**Jāņa konts**

1. [SAKT_SEIT](../SAKT_SEIT.md), tad šis fails, [04. uzdevums](../uzdevumi/04_google_progress.md) un [arhitektūras 9. sadaļa](../DRYRAY_ARCHITECTURE.md).
2. Pirmais darbs: 04-04, sinhronizācija ar Drive, uz esošā `data/model.js` un `account/`. Kodu un testus ar imitētu Google var rakstīt uzreiz; īstai pārbaudei vajag īpašnieka izveidotu OAuth klientu (04-03, [soļi](../DRYRAY_ARCHITECTURE.md#google-cloud-projekts-jāņa-soļi)).
3. Kopā ar 04 vienreiz salabo programmas tekstus un skaitli „3 izmēģinājumi” uz 2: `app/src/access/entitlements.js`, `app/src/content/access.js` (LV un EN), tests `konta.cjs`.
4. Pēc 04-04: 10. posms. Serveris pārbauda Google identitāti, tāpēc 10 balstās uz 04.

**Outland konts**

1. [SAKT_SEIT](../SAKT_SEIT.md), tad šis fails un [07. uzdevums](../uzdevumi/07_studio.md).
2. Pirmais darbs: scenārija atvēršana sagatavošanā abos režīmos (ST10) ar režīma un loga kontekstu (ST02, ST08). Tas maina sagatavošanas skatu, ko īpašnieks tagad aprobē: vajag atbildi CONTROL L39. Kamēr tās nav, sāk ar 2. sadaļas daļēji gatavajiem 07-07 līdz 07-09 un ST11.
3. Tad jauktie vingrinājumi vadītāja nodarbībā, profili un aprīkojuma pārskats (ST01), ST16 kritēriji 6, 7, 11, 13, 14.

Abi sāk tikai pēc īpašnieka nākamā uzdevuma.

## 4. Atkarības

| Kas | No kā atkarīgs | Kā rīkoties |
|---|---|---|
| Scenāriji un profili Google Drive (ST13) | 04-04 | Outland uztur datu formātu un vietējo glabāšanu; Jāņa konts to ieliek sinhronizācijā |
| Licences pārbaude pirms treniņa (10) | 04 identitāte; visas vietas, kas sāk treniņu, arī Studio „Sākt” | Jāņa konts pievieno vienu kopīgu pārbaudi `app.js` starta ceļā; Studio to tikai izsauc |
| Īpašnieka panelis (10-03) | 10-01 serveris | pēc servera |
| 30 dienu apliecība (10-04) | 10-01 | kopā ar licencēm |
| Dalībnieka „Saglabāt sev” (09-04, 04-06) | 04-04 | pēc 04 |
| Trases Studio (07-01) | 06-03 | pēc 06-03 |
| Privātuma politika un noteikumi | 04, 10 | maina tas, kura darbs maina datus, tajā pašā darbā |

## 5. Kopīgie faili

| Fails | Atbild | Otrs konts |
|---|---|---|
| `app/src/studio/`, `app/src/scenarios/`, `app/src/drills/mix*.js`, `app/css/studio.css`, `tests/audits/studio.cjs` | Outland | nemaina; raksta prasību CONTROL |
| `app/src/account/`, `app/src/access/`, `app/src/data/model.js`, `app/src/data/profile.js`, `content/access.js`, testi `konta.cjs`, licenču serveris un panelis | Jāņa konts | nemaina; raksta prasību CONTROL |
| `app/src/results.js`, `storage.js`, `config.js`, `session.js` | Jāņa konts | drīkst pievienot lauku; esošu nozīmi nemaina bez saskaņošanas |
| `app/src/app.js`, `app/index.html`, `app/src/shell/` | kopīgs | mazas, atsevišķas izmaiņas; loģiku liek savā modulī |
| `app/src/i18n.js` | kopīgs | jaunas atslēgas tikai savā grupā: Outland `sc.`, `mix.`, `studio.`; Jāņa konts `acc.`, `lic.`, `drive.` |
| `app/src/content/` (`privacy.js`, `terms.js`, `guide.js`) | kopīgs | tikai savas funkcijas rindkopas |
| `version.js`, `package.json`, `package-lock.json`, `README.md` versija, `CHANGELOG.md` numurs | Jāņa konts integrācijā | savā zarā numuru nemaina; aprakstu raksta HANDOFF sava darba sadaļā |
| Uztveršana: `engine/`, `shooter.js`, `camera.js`, `laser*.js`, `autoCalib.js` | neviens | tikai ar atsevišķu īpašnieka uzdevumu |

Visbiežāk konfliktē `CHANGELOG.md`, `i18n.js`, `app.js`, `index.html` un `content/guide.js`.

## 6. Kopīgie dati

- **Drive dokuments** (`dryray-data` v1, `data/model.js`): profils, iestatījumi, rezultāti pēc `eventId`, dzēšanas atzīmes. Grupu rezultāti (`group: true`) tajā nenonāk.
- **Scenārijs** (`dryray-scenario` v1, `scenarios/store.js`): `id`, `rev`, `updated`. Sinhronizācijai vēl vajag dzēšanas atzīmes: tās pievieno Outland, pirms Jāņa konts iekļauj scenārijus Drive dokumentā. Līdz tam scenāriji paliek ierīcē.
- **Rezultāts** (`dryray-results`, `results.js`): `scenarioId` un `scenarioRev` ir saite uz scenāriju. Vecu ierakstu nepārrēķina.
- **Pārlūka krātuve:** esošās atslēgas `dryray_…` nepārdēvē. Jaunai atslēgai prefikss `dryray_` un versija beigās, lai „Mani dati” to atrod, lejupielādē un izdzēš. Pieteikšanās žetonus krātuvē neglabā, kā līdz šim.
- **Izmēģinājumi:** skaita serverī pēc `eventId`; vienu sēriju divreiz neskaita.

Formāta maiņu vispirms pieraksta šeit un CONTROL, tad maina kodu. Vecos datus lasa arī jaunā versija.

## 7. Zari, integrācija un testa vide

1. Katrs darbs sākas no jaunākā `claude/project-thread-r9jpnf` (`git fetch`) savā zarā ar skaidru mērķi; zaru ieraksta CONTROL.
2. Bieži saglabā savā zarā un vismaz reizi dienā ielej tajā jaunāko `r9jpnf`.
3. Pabeigts darbs: skartie testi izturēti, ekrāni apskatīti, HANDOFF sadaļa uzrakstīta. Darba konts atzīmē CONTROL, ka zars gatavs.
4. **Programmas kodu `r9jpnf` ieliek Jāņa konts:** pa vienam zaram, ar pilno pārbaužu komplektu kopīgajai versijai, tad dod versijas numuru. Force push nelieto, zarus nedzēš.
5. Testa vide ir viena. To izvieto integrators ar īpašnieka vārdu par konkrēto versiju. Ja īpašnieks pēdējās 30 minūtēs saglabājis aprobāciju, izvietošana apstājas pati; to neapiet.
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
