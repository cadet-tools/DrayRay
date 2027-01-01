# 04. Google konts un progress

**Atbild:** Jāņa Claude konts ([dalījums un sākumpunkts](../nodosana/PARALELA_IZSTRADE.md)). 04-03 klients izveidots 01.01. ([instrukcija](../GOOGLE_KLIENTS.md)).

**J1, 01.01.2027. (zarā, nav testa vidē):** 04-04 un 04-06 sinhronizācija uzbūvēta (`app/src/sync/`) un pārbaudīta ar imitētu Google (`tests/audits/drive.cjs`); ar īstu Google kontu nav pārbaudīta. Tāpat uzbūvēts 04-08 (vadītāja dati). Dalībnieku dati Drive ir šifrēti ar atsevišķu paroli (L41). RouteMaster salīdzinājums: [arhitektūras 9. sadaļa](../DRYRAY_ARCHITECTURE.md#9-konts-dati-un-licences-posma-04-pamati-0210).

**Jāņa lēmumi 01.01.2027.:** reģistrācija un autentifikācija tikai ar Google kontu; lietotāja dati glabājas viņa Google Drive; arī izmēģinājumos iegūtie dati saglabājas. Cita veida reģistrācija ir pēc 1.0. Arī vadītāja nodarbību dati ar dalībnieku vārdiem sinhronizējas starp viņa ierīcēm caur Google Drive, kā RouteMaster (L37). Tā ir 1.0 kārtība; pēc tam Jānis veidu pārskatīs, tāpēc sinhronizāciju liek atsevišķā modulī, ko var nomainīt.

**04-08, nodarbību dati (precizē aģents pēc L37):**
- grupas, dalībnieki un nodarbību rezultāti nonāk tikai tā vadītāja Drive, kurš pieteicies; DRYRAY serverī tos neglabā un citiem kontiem nerāda;
- bez pieteikšanās viss paliek ierīcē, kā līdz šim; bez interneta treniņš strādā un sinhronizējas vēlāk;
- izdzēsts dalībnieks vai grupa pazūd visās ierīcēs (dzēšanas atzīmes); eksports un labošana paliek;
- tajā pašā darbā maina privātuma politiku un lietošanas noteikumus (LV un EN); jautājums par bērnu datiem paliek juridiskajai pārbaudei pirms pārdošanas;
- RouteMaster koda šajā repozitorijā nav. Jāņa kontam, kam tas pieejams, pirms būves jāsalīdzina, vai tur lieto to pašu slēpto programmas mapi (`drive.appdata`); šeit spēkā ir apstiprinātais `drive.appdata`.

**Jau ir kodā, nebūvēt no jauna (0.21.0):** `app/src/account/` (Google poga, sesija, konta lapas; izslēgts, kamēr `GOOGLE_CLIENT_ID` ir tukšs), `app/src/data/model.js` (Drive dokumenta formāts un apvienošana), `app/src/data/profile.js`. Trūkst: klienta ID, atļaujas prasīšana, lasīšana un rakstīšana Drive, stāvokļa rādīšana.

## Darbi
1. Pieslēgšanās ar Google; lietotāju identificē ar `sub`, nevis e-pastu. Izstrādē pieslēgšanās nav obligāta.
2. Sinhronizācija Drive `drive.appdata`; atļauju prasa, ieslēdzot sinhronizāciju.
3. Dati vispirms ierīcē; katra sērija nemainīgs ieraksts ar ID; iestatījumiem uzvar jaunākais; kameru un kalibrācijas iestatījumi paliek ierīcē; dzēšanai atzīme.
4. Redzams stāvoklis: „Sinhronizēts”, „Gaida internetu”, „Jāpieslēdzas”.
5. Progress un rekordi (makets 13) no īstiem datiem, ar atzīmi, ka uztveršana vēl nav pārbaudīta ar aprīkojumu.
6. Profils, datu lejupielāde un dzēšana; privātuma politika papildināta.

## Gatavs, kad
Divas pārlūka vides rāda vienādu progresu; bez interneta treniņš strādā. Ar imitētu Google pārbaudīto nosauc PR. Jānim: Google Cloud projekta instrukcija.

**Izdarīts agrāk (0.22.0, Jāņa lēmums 2026-12-24):** 3. punkta vietējā glabāšana un 5. punkta vēsture un labākie rezultāti no īstiem datiem šajā ierīcē. Atlikusi pieslēgšanās, sinhronizācija, progresa līkne (makets 13) un datu lejupielāde.

**0.75.0 (31.12.2026., testa vidē ar 0.77.0):** progresa līkne un nedēļas pēc kārtas (`app/src/flow/progress.js`, tests `progress.cjs`). Datu lejupielāde un dzēšana jau bija (`#/konts-privatums`, CSV sadaļā „Mans progress”). Maketa lodziņš „Kursā pabeigts” ir kopš 0.76.0. Līknes nav vingrinājumiem, kuru iznākums atkarīgs no kļūdām vai secības: sērijas ieraksts to neglabā. Atlikusi tikai pieslēgšanās un sinhronizācija; tām vajag Jāņa Google OAuth klientu.
