# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.6.1** ([control/README.md](../control/README.md)): izvietots 31.12. plkst. 02:44, aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`; `checks` un komentāri bez vērtējuma `notes`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 02.01.2027. vakarā.** Testa vidē liek vienoto 0.92.0: Jāņa konta sākuma un „Mans konts” saskarne, Outland kvalitātes labojumi (B-15 līdz B-20) un datu nodalīšana pa kontiem (B-21 līdz B-23). Īpašnieks to atļāvis 02.01.: izvietot tikai pēc sekmīgas pilnas regresijas.

**Divi Claude konti strādā paralēli** (īpašnieka lēmums 01.01.2027.): [kas ko dara, kas jau izdarīts, kopīgie faili un integrācija](nodosana/PARALELA_IZSTRADE.md).

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3 (programma `dc7840d`) |
| Testa vide | **0.91.0**, zars `claude/project-thread-r9jpnf` programma `46ed6c0`, izvietota 02.01., [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts); testa API `dryray-api-test` ar D1 `dryray-test` (migrācija `0006`); ADMIN `dryray-admin-test` |
| Testa videi (atļauts) | 0.92.0 vienotā (`r9jpnf`, abu kontu darbs) |
| CONTROL | 1.6.1, zars `claude/project-thread-v2vjrk` |
| Aprobācija | [īsais saraksts pa grupām](nodosana/APROBACIJAS_PLANS.md#īsais-saraksts-atlikusī-10-aprobācija); atzīmes un jaunākie soļi (līdz AP-207) ir CONTROL. Agrāk „nedarbojas” un izlabots: AP-76 (pārbauda ar AP-134 līdz AP-136) |
| Īpašnieka novērojumi 01.01. | balss komandas strādā „diezgan labi kopumā”, darbojas sarkanais lāzers un netveršanas zona; tie ir novērojumi, ne soļu apstiprinājumi ([STATUSS](nodosana/STATUSS.md)) |
| 1.0 | [apjoms](nodosana/PLANS_1_0.md), pilns; janvāra vidus vairs nav mērķis (L55) |
| Gaida īpašnieku | [atklātie jautājumi](DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027) un aprobācija |
| Atjaunošanas punkti | [SAKT_SEIT 8.](SAKT_SEIT.md#8-iepriekšējas-versijas-atjaunošana) |

## Pārbaužu stāvoklis

- 0.91.0 (`46ed6c0`) pilnais komplekts GitHub izturēts (imitācija).
- 0.88.0 (`b4065ad`) pilnais komplekts GitHub izturēts; testa lapas un API dzīvā pārbaude izturēta (darbplūsmā; no pavediena pārlūkā ar frāzi nav apskatīta). Ar īstu Google kontu nav pārbaudīts.
- 0.87.0 (`8aecb49`) pilnais komplekts GitHub izturēts; testa API un lapas pārbaude tiešsaistē izturēta. Ar īstu Google kontu licences un anketas nav pārbaudītas.
- 0.86.0 (ar 0.85.0) (`a27090c`) pilnais komplekts GitHub un lokāli: 198 no 198 grupām, 3681 pārbaude (imitācija).
- 0.83.0 (`0b0e2ba`) pilnais komplekts GitHub izturēts: 188 no 188 grupām, 3501 pārbaude (imitācija) ([darbs](https://github.com/cadet-tools/DrayRay/actions/runs/53209914035)).
- Viss ir pārbaudīts ar imitāciju. Ar īstu aprīkojumu nav pārbaudīts: global shutter ar IR lāzeru, vairākas īstas kameras, projektors, jaunās drukātās lapas, vadības lapas ar divu trāpījumu pogu.

## Outland konts

### Gatavības audits pirms 1.0 (W36, 02.01.2027. vakarā)

Zars `claude/project-thread-huyjps`, tikai dokumenti; programmas kods, citi zari un vides nav mainītas. Neatkarīgi pārbaudīts: abu kontu zari un kods (0.91.0 un 0.92.0), CONTROL, standarts V1.2, publiskā un testa vide. Darbu saraksts ir [noslēguma plāns P0–P3](nodosana/PLANS_1_0.md#noslēguma-plāns-p0p3), aprobācija: [secība](nodosana/APROBACIJAS_PLANS.md#aprobācijas-secība). Abus ģenerē no CONTROL laukiem `plan`; šeit tos nedublē.

**Izstrādes progress nav publicēšanas gatavība.**

| Rādītājs (1.0 apjoms: 153 prasības) | Skaits |
|---|---|
| Uzbūvēts | 130 no 153 (85 %) |
| Automātiski pārbaudīts (imitācija) | 121 no 143 attiecināmajām |
| Testa vidē | 108 no 134 attiecināmajām |
| Publicēts | 32 no 140 attiecināmajām |
| Īpašnieks praktiski apstiprinājis | 9 no 141 (6 %), visi agrākās versijās |
| Nav pabeigts | 23 |
| Pēc 1.0 | 6 (idejas NA01–NA27 atsevišķi) |
| Aprobācijas soļi | 4 no 200 „strādā” |

**Secinājums: publicēšanai nav gatavs.** Šķēršļi: publiskā servera, D1 un ADMIN nav; nav D1 kopiju; konta datus nevar izdzēst; privātuma teksts ir pretrunīgs; datu pārzinis nav noteikts; galvenie ceļi ar īstu aprīkojumu un Google kontu nav aprobēti.

**Standarts V1.2 pret 0.92.0 kodu** (10. posma tabula apraksta 0.88.0; šī ir audita aina, prasību statusi paliek CONTROL):

| S | Stāvoklis | Trūkst |
|---|---|---|
| S01 | Izpildīts | – |
| S02 | Tikai testa vidē | Publiskais Worker, D1, atslēgas, ADMIN (10-01) |
| S03 | Izpildīts, imitācija | Īsts Google konts |
| S04 | Izpildīts 0.92.0 (B-21), imitācija | Īsts Google konts |
| S05 | Daļēji | Īpašnieku atpazīst pēc verificēta e-pasta, ne pastāvīgā ID (10-12) |
| S06 | Daļēji | Žurnāla skats, nelabojams žurnāls, sesijas, kopiju statuss; mēģinājumu limits tikai kodiem (10-12, 10-13) |
| S07 | Uzbūvēts testa vidē | AP-204 līdz AP-207 nav atzīmēti |
| S08, S09 | Izpildīts, imitācija | Aprobācija (AP-195, AP-196, AP-198) |
| S10 | Daļēji | Stāvokļi „Demonstrācija” un „Nepieciešama licences pārbaude” |
| S11 | Daļēji | Demonstrācija bez konta (10-14) |
| S12 | Daļēji | Testa un publiskās vides beta piekļuve atsevišķi (10-15) |
| S13 | Izpildīts, imitācija | Regresija pēc 0.92.0 |
| S14 | Gandrīz | Beta 14 dienu eksporta periods nav parādīts atsevišķi |
| S15 | Daļēji | Produkta, vides un atslēgas numurs apliecībā, atslēgu maiņa (10-04) |
| S16 | Nav | Dienas kopijas, atjaunošanas pārbaude, statuss (10-13); ir tikai D1 atjaunošanas punkts pirms migrācijām |
| S17 | Tikai imitācija | Īsti Google konti |
| S18 | Fails identisks (SHA-256 sakrīt) | – |

**Integrācija (02.01. 18:55):** Jāņa konts sešus kvalitātes labojumus (B-15 līdz B-20) jau ir ielicis `r9jpnf` kopā ar 0.92.0 un pats novērsis B-21 līdz B-23 (`38d605a`). GitHub pilnais komplekts izturēts, 0.92.0 ir testa vidē (būve `93dae43`), dzīvās lapas pārbaude izturēta; skati aiz Google pieslēgšanās dzīvajā lapā nav apskatīti. `huyjps` ir ieliets `r9jpnf` `38d605a`, tāpēc šos dokumentus var atgriezt bez konfliktiem. 0.93.0 (ADMIN, B-26) ir testa vidē (`17bc2c9`) un ielieta `huyjps`; B-26 dzīvajā lapā pārbaudīts.

**Aprobācija (02.01.):** [secība](nodosana/APROBACIJAS_PLANS.md#aprobācijas-secība): grupa A pārbaudāma tagad, gaida tikai soļi, kas atkarīgi no nepabeigtiem darbiem; katram darbība, rezultāts un aprīkojums. Ja īpašnieks saglabā atzīmi panelī „Aprobācija” un sesija nav pabeigta, izvietošana 30 minūtes apstājas.

**Darbu sadalījums:** [priekšlikums pēc 0.92.0](nodosana/PARALELA_IZSTRADE.md#sadalījums-pēc-0920-priekšlikums-02012027). Uztveršanu nelabo neviens konts bez īpašnieka atsevišķa „jā” (L56): septiņi ieraksti (11-03 līdz 11-08, K19) praktiski nav apstiprināti. 09-02 un 02-05 saturu noteica īpašnieks (L59, L60); izstrādes sākšanu vēl nav apstiprinājis.

**Jāņa kontam:** jauni defekti B-24 un B-25. L43 un L54 dokumentos un CONTROL nozīmē dažādus lēmumus (L43: beta statuss / zonu punkti un kodi; L54: vides žetoni / kvalitātes labojumi).

**L55 (02.01.):** 1.0 apjoms paliek pilns, arī 03-14, T-13, 02-05 un 09-04; pārskata termiņu, ne funkcionalitāti. [Darbu secība](nodosana/PLANS_1_0.md#darbu-secība) ir septiņos soļos; datumu nosaka pēc 3. soļa.

**Gaida īpašnieku:** L1, ADMIN makets, aprobācija.

**Kvalitātes pārbaude pirms 1.0 (W35, 02.01.):** zars `claude/project-thread-n9j6ui` ieliets 0.92.0 (L54). No `r9jpnf` 0.91.0.

Salabots (CONTROL B-15 līdz B-20), pārbaudīts tikai ar imitāciju:

- B-15: grupa ar jau esošu nosaukumu citu grupu vairs neaizstāj bez jautājuma; vārdus sarakstā nedublē.
- B-16: pārdēvējot anketas lauku, dalībnieku ierakstītais paliek; noņemta lauka dati redzami sarakstā, labojot un CSV.
- B-17: vadītāja iesāktais teksts nepazūd, kad tikmēr piesakās cits.
- B-18: „Dzēst vēsturi” dzēš tikai sarakstā redzamās sērijas. Agrāk vadītāja „Rezultātos” tā izdzēsa arī paša individuālos treniņus, un viena dalībnieka rezultātus atsevišķi izdzēst nevarēja.
- B-19: pārlūka „Atpakaļ” aizver atvērtu logu (drošība, apstiprinājums, ceļvedis, QR). Treniņa ekrānā uzvedība nav mainīta.
- B-20: četri teksti vairs nesaka, ka dati ir tikai šajā pārlūkā, ja ir sinhronizācija.

Palīdzība programmā un abas lietotāja instrukcijas salīdzinātas ar saskarni un atjaunotas. Jauna pārbaude `dalibnieku-dati.cjs`; 24 skartās grupas izturētas. **Pilnais komplekts uz šī zara nav laists**: tas jāizpilda pirms testa vides, jo mainīta datu dzēšana. Ekrāni (LV un EN, 320–1366 px, pilni un tukši dati, 488 skati): nekas neiziet ārpus ekrāna, teksts nav nogriezts, kontrasta kļūdu nav.

Liekot testa vidē: CHANGELOG ierakstam var ņemt šo sarakstu; CONTROL jāpievieno aprobācijas soļi B-15 līdz B-19 un atkārtošanai AP-125 un AP-126.

Zināmi ierobežojumi: pārdēvējot dalībnieku, jau saglabāto sēriju vārds nemainās; ja lauku pārdēvē nodarbības laikā, telefons ar veco anketu var atsūtīt vērtību ar veco nosaukumu; ekrāna lasītājam lieks marķējums attēlā „Apmācība” (neliels).

**Pēdējā izvietotā: 0.86.0** (02.01.; īpašnieka „Atļauju pēc sekmīgām pārbaudēm izvietot pabeigtos darbus vienotajā testa vidē”): trases O5 (06-03, [06. posms](uzdevumi/06_trases.md)), izmēģināšana bez saglabāšanas vadītāja nodarbībā, zonu punkti brīvajā treniņā (07-08) un kodi 13.–48. (07-07) ([07. posms](uzdevumi/07_studio.md)). Zari `p5tgyi` un `u4vne5` ir ielieti `r9jpnf`. Pārbaudīts tikai ar imitāciju; lapām 13–48 vajag īstu kameru.

**Jāņa kontam:** telefonu pievienot trases stacijai bez interneta var tikai pēc 03-14 (J5). Studio datu saskarne J2: [kopīgie dati](nodosana/PARALELA_IZSTRADE.md#6-kopīgie-dati). L43 CONTROL datos ir zonu punkti un kodi; beta testētāju lēmumam dokumentos vajag citu numuru.

**B-21 līdz B-23** no kvalitātes pārbaudes novērsti 0.92.0 (Jāņa konts). CONTROL 10-12 statuss jāatjauno kopā ar ADMIN pārbūvi.

**Nākamais:** Studio atlikušais ([saraksts „Nav”](uzdevumi/07_studio.md)).

## Jāņa konts

**01.01.2027.:** J1 (Google un Drive sinhronizācija), J3 (2 izmēģinājumi, ielādes teksts, atvēršana bez interneta) un J2 (vadītāja dati) ar dalībnieku datu šifrēšanu ar atsevišķu paroli (L41) ir testa vidē kā 0.84.0 (pēc Studio 0.83.0). Zars `claude/project-thread-i44km8`. Pārbaudīts tikai ar imitētu Google; ar īstu kontu un īstu ierīci bez interneta nav. [Google klients](GOOGLE_KLIENTS.md); publiskajai videi pirms publicēšanas Google konsolē „Publish app”.

**J4:** testa vidē (0.85.0, 0.87.0) uz [Cloudflare D1](CLOUDFLARE_D1.md) (L40, L42–L44). Īpašnieks 02.01. pievienoja Worker secret `OWNER_EMAIL` un `LICENCE_PRIVATE_KEY`; publiskā atslēga ir testa būvē. Gaida aprobāciju ar īstu Google kontu (AP-170–173, AP-182–186). Publiskajai videi servera nav.

**Nākamais pēc 0.88.0 (L49):** [CADET.LV standarts V1.2](CADET-ACCOUNTS-LICENSING-STANDARD.md) (L51; SHA-256 `82634c1ea8a8915377e8628102191b80d0f05b829202b9d9c10cee2edc4cf85a`, RouteMaster kopijai jābūt tādai pašai), atbilstība pa S01–S18 un trūkumi ir [10. posma uzdevumā](uzdevumi/10_licences.md#cadetlv-standarts-atbilstība). Secība: viena pilna licence un termiņi, piekļuves stāvokļi un apliecības, ADMIN adrese un Access, beta piekļuve, demonstrācija un rezerves kopijas.

**ADMIN pēc Access piesaistes (02.01.):** Jānis Cloudflare Access ar MFA piesaistīja un praktiski pieslēdzās; `ACCESS_AUD` ir viņa Worker iestatījumos, repozitorijā to neraksta (`keep_vars`, lai izvietošana to nenodzēš). Nākamais uzdevums: ADMIN dizaina un drošības pabeigšana (septiņas sadaļas, ADMIN sesijas, audita žurnāls, rezerves kopiju statuss). Dizainu būvē tikai pēc Jāņa apstiprināta maketa (nosūtīts 02.01.). RouteMaster ADMIN kods nebija atrodams. Standarta kopija RouteMaster zarā `claude/project-thread-91jgl6` ir identiska.

**0.93.0, jaunais ADMIN (L57), zars `claude/project-thread-i44km8`, testa vidē kopš 02.01. 20:08 (17bc2c9), gaida aprobāciju AP-221 līdz AP-225:** `app/src/admin/`, sesijas un darbību žurnāls, migrācija `0007`. Tajā pašā versijā B-26 (L58): bez pieslēgšanās viss slēgts (`app/src/app.js` `locked`, `app/src/access/pageGuard.js`). Īpašnieks apstiprināja (kartīte 02.01.); izvieto tikai pēc izturētām pārbaudēm. Vēl nav: rezerves kopijas (S16), publiskās vides beta piekļuve (S12).

**0.92.0 (L53, L54), testa vidē kopš 02.01. 19:12, abu kontu darbs vienā versijā:** bez vides žetoniem pie logotipa, testa zīme augšā; sākuma ekrāns un „Mans konts” pēc [apstiprinātajiem maketiem](dizaina-atsauces/README.md) (`app/src/account/hub.js`); katra konta dati vienā pārlūkā nodalīti (`app/src/data/accounts.js`, pārbaude `konti-dati.cjs`). Vēl nav: demonstrācija bez konta (S11, 10-14), atsevišķa testa un publiskās vides beta piekļuve (S12); [V1.2 pārskats](uzdevumi/10_licences.md#v12-atbilstības-pārskats-0920-02012027).

**0.91.0, testa vidē (L52): ADMIN atsevišķā adresē** https://dryray-admin-test.cadet-latvia.workers.dev aiz Cloudflare Access ([kārtība un īpašnieka soļi](CLOUDFLARE_D1.md#admin-savā-adresē-s06-s07)). Gaida Jāni: piesaistīt politiku CADET ADMIN MFA un pievienot `ACCESS_AUD`. Pēc pirmās ieejas publiskais API īpašnieka darbības noraida. Vēl nav: sesiju saraksts ADMIN lapā, nelabojams žurnāla skats, kopiju statuss (S06, S16).

**0.90.0, testa vidē ar Jāņa atļauju 02.01. (L50, ar vides žetonu):** pieteikšanās pirmā sākuma ekrānā, galvene arī tur, ierīces atzīme izmēģinājumiem (migrācija `0006`), vēsture piesaistīta kontam (`app/src/access/history.js`). Ideja vēlākam (PZ-278): maksājumu kartes nospiedums pret atkārtotiem izmēģinājumiem. Izvietots 02.01. 16:01 (Rīga), būve `1bcf7d5` (`17112e1`), GitHub pilnais komplekts un dzīvā pārbaude izturēti (imitācija); publiskā vide nemainīta. Gaida Jāņa aprobāciju: CONTROL A26, AP-199–AP-203. Atjaunošanas punkts pirms migrācijas: `00000012-00000000-00005154-360713c4232abf1c759f125f528930d1`.

**0.89.0, pārņemšanas punkts:** viena pilna licence, trīs termiņa veidi un regulējami izmēģinājumi ([apraksts](CLOUDFLARE_D1.md#licence-un-termiņi-s08-s09-s11-migrācija-0004)); testa vidē ar Jāņa atļauju 02.01. Izturēts imitēti: `licences`, `valodas`, `konta`, `platforma`, `aprobacijas-rezims`, `saskarne`. Tālāk: apliecības lauki un atslēgu maiņa (S15), ADMIN adrese un Access (S06, S07).

**0.88.0 (L45, L46), pārņemšanas punkts:** zarā `claude/project-thread-i44km8` uzbūvēts iekšējais lietotāja ID (`server/migrations/0003_identity.sql`), ieslēgta piekļuves kontrole testa būvē, konta bloks sākuma ekrānā un DRYRAY ADMIN sadaļas ([apraksts](CLOUDFLARE_D1.md#lietotājs-un-identitātes-l45)). Tests: `node tests/audits/visi.cjs licences-serveris`. 0.88.0 ir testa vidē (CONTROL D19, A24), gaida aprobāciju.

**Beta programma (L44, 1.0):** testa vidē ar 0.87.0 (anketas, veidotājs, sadaļa „Beta testētāji”), pārbaudīta tikai imitēti; gaida īpašnieka aprobāciju. [Stāvoklis](BETA_PROGRAMMA.md).

**Nākamais:** J4 uz D1, tad J5–J8 ([plāns](nodosana/PARALELA_IZSTRADE.md#3-plāns-pa-soļiem)). Pirms darba izlasi [jau izdarīto](nodosana/PARALELA_IZSTRADE.md#2-jau-izdarīts-neuzdot-un-nebūvēt-vēlreiz).

## Nepabeigts un spēkā no agrākajiem pavedieniem

- **B-13:** vadības lapas poga nostrādā ar diviem trāpījumiem (Iestatījumos var izvēlēties vienu). Imitācijā roka, kas māj četras reizes, to vēl nospiež 4 no 144 reizēm. Jāpārbauda ar īstu kameru.
- **T-13:** trāpījumu īsa glabāšana telefonā nav sākta; risinājumu vispirms izskaidro īpašniekam.
- **Darbs bez interneta:** 1.0 obligāts (L36). Lapas atvēršana (03-15) uzbūvēta; pārējais (03-14, zars `mwjxn4-03f`) nav pārnests.
- Ceļveža „Jaunums” atzīme nav uzbūvēta.
- Mērķa atpazīšanas slieksni un paziņojumu „Mērķis nav redzams” nemaina. Kopīgo iestatījumu „Ja blakus mērķi neredz” bez īpašnieka „jā” nebūvē.
- Pirms 0.82.0 mācītie balss vārdi jāiemāca no jauna; vecās mērķu lapas der.
- Nākamie brīvie numuri: skaties CONTROL datos pēc `git fetch` (L41–L44 aizņemti dokumentos).

## Ja izvietošanu aptur aprobācijas aizsardzība

Panelī kaut kas saglabāts pēdējās 30 minūtēs. Neapiet; pēc 30 minūtēm `gh api -X POST repos/cadet-tools/drayray/actions/runs/<id>/rerun-failed-jobs`. Jaunu testa versiju izvieto tikai ar īpašnieka vārdu.

## Vēsture

Sīkāk par 0.50.0–0.82.0 (mērījumi, pavedienu nodošanas, lapu kodi): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.82.md). Agrāk (Codex audits, 0.45.0–0.49.2): [arhīvs](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md). Zari un PR: [karte](nodosana/ZARI.md).
