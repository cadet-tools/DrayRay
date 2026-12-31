# 09. Vadītāja vide

## Darbi
1. Saglabātas grupas un dalībnieki ar vārdu un uzvārdu (obligāti; [produkts](../DRYRAY_PRODUKTS.md), „Dalībnieku personas dati”), bez dalībnieku kontiem; datu labošana, dzēšana un kontrolēta piekļuve. Grupas un rezultātu salīdzinājums daļēji ir kopš 0.23.0.
2. Nodarbība: uzdevums → dalībnieki → aprīkojums → drošība → izpilde. Visi veidi, dueļi, trases un Studio saturs.
3. Vairākas ierīces un dalībnieku rinda; dalībnieki pa vienam vai vienlaikus stacijās.
4. Rezultātu tabula, PDF un CSV (maketi 17, 18).
5. Dalībnieka QR: atver viņa pārskatu; tajā tikai viņa dati, serverī neglabā. Ar kontu „Saglabāt sev”, bez dubultiem. Bērna kontam: [produkts](../DRYRAY_PRODUKTS.md) 6. sadaļa.
6. Grupu datus neglabā vadītāja privātajā Drive; tie paliek ierīcē ar eksportu.

## Izdarīts: 0.77.0 (31.12.2026., zarā, nav testa vidē)
4. darbs: poga „Saglabāt PDF” sadaļās „Rezultāti” un „Mans progress” (`app/src/flow/report.js`, tests `parskats.cjs`). PDF veido pārlūka drukas logs, bez bibliotēkas. Maketa 18 kolonna „Vieta” nav pārņemta: dalībnieki var būt šāvuši dažādus vingrinājumus, tāpēc tabulu kārto pēc vidējā rezultāta procentos un vietas nepiešķir. Īsts drukas logs telefonā un printeris nav pārbaudīts.

## Gatavs, kad
Nodarbība ar trim ierīcēm iziet līdz tabulai; dalībnieks atver pārskatu un saglabā kontā.
