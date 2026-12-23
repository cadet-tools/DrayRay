# 02. Lietotāja ceļš, nosaukums, drošība

## Mērķis
Cilvēks atver programmu, ar dažiem klikšķiem un drošības apstiprinājumu nonāk treniņā un saprot savu rezultātu.

## Darbi
1. **DRYRAY visur** (saskarne, dokumenti, failu nosaukumi, komentāri, testi). Izņēmumi: `legacy/`, `design/`, `MANIFEST.sha256`, Git vēsture, pašreizējās adreses, veco eksporta failu imports. Arī `docs/DRAYRAY_*` failus pārdēvē un izlabo visas saites. Jaunie aktivitāšu faili: `dryray-activities`, `.dryray.json`. Saglabātie dati pēc atjaunināšanas nepazūd.
2. **„Kas trenējas?”**: Individuāli vai Instruktors, bez pieslēgšanās (žetons pie konta). Viesa nav.
3. **Sākumlapas** pēc maketiem 08 un 15. Iestatījumu sākumlapā nav. Nestrādājošās šūnas ar žetonu atver lapu pēc maketa 32.
4. **Vingrinājumi** `#/vingrinajumi`: precizitāte 3, 5, 10, savs skaits (1–100), brīvais. Apraksti tos kā datus vienā failā (skat. posmu 05).
5. **Drošības animācija** pirms uzdevuma ([produkts](../DRYRAY_PRODUKTS.md) 4. sadaļa), ar samazinātas kustības variantu.
6. **Starts** (makets 10): dzīvs attēls ar atrasto mērķi, kameras statusi un kļūdas. „Sākt” strādā tikai, kad mērķis atrasts un drošība apstiprināta. Manuālajā režīmā stūrus klikšķina šeit.
7. **Treniņš** (11): liels mērķis un punkti (pie 1366×768 vismaz 120 px), „Pauze”, „Pārtraukt”.
8. **Rezultāts** (12): punkti, trāpījumi, laiki, „Vēlreiz”, „Uz sākumu”. Rekordus vēl nerāda.
9. **Grupas treniņš 4 soļos** (16a–16d) no esošajiem paneļiem; „Pārtraukt visiem” lielākā poga.
10. **Izvēlne, palīdzība, iestatījumi, par DRYRAY** (14, 19); atbalsta adrese visur cadet.latvia@gmail.com. Vecās adreses joprojām strādā.

## Sagatavots sinhronizācijai
Treniņa stāvoklis un rezultāti ir datos, nevis ekrāna elementos. Katram rezultātam `eventId`, `deviceId`, laiks.

## Gatavs, kad
Neviena poga neved uz tukšu ekrānu; ceļš no sākuma līdz rezultātam iziets testā; kameras kļūda, drošības bloķēšana un „Atpakaļ” pārbaudīti; notiekošu sēriju nevar pazaudēt bez dialoga. Dzinējs nav mainīts.
