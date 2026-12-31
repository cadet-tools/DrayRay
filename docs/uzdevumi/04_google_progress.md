# 04. Google konts un progress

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

**0.75.0 (31.12.2026., zarā, nav testa vidē):** progresa līkne un nedēļas pēc kārtas (`app/src/flow/progress.js`, tests `progress.cjs`). Datu lejupielāde un dzēšana jau bija (`#/konts-privatums`, CSV sadaļā „Mans progress”). Maketa lodziņš „Kursā pabeigts” nāks ar 08. posmu. Līknes nav vingrinājumiem, kuru iznākums atkarīgs no kļūdām vai secības: sērijas ieraksts to neglabā. Atlikusi tikai pieslēgšanās un sinhronizācija; tām vajag Jāņa Google OAuth klientu.
