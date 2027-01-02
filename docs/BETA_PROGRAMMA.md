# Beta testētāju programma un atgriezeniskā saite (10. posms, J4/W30, DRYRAY 1.0)

Īpašnieka prasība 02.01.2027. (L43, L44). Daļa no vienas licenču sistēmas ([Cloudflare D1](CLOUDFLARE_D1.md)): tā pati Google pieteikšanās, D1, API un DRYRAY ADMIN. Otru lietotāju vai licenču sistēmu neveido. Datubāzes papildinājumi tikai ar numurētām migrācijām, saglabājot datus. Publisko vidi nemaina bez īpašnieka atļaujas.

## Prasības un stāvoklis

Stāvoklis: ✅ uzbūvēts (pārbaudīts tikai imitēti), ⬜ nav sākts.

### 1. Beta licences

| Prasība | |
|---|---|
| Atsevišķs beta testētāja statuss; nedod administratora tiesības vai testa vides piekļuvi | ✅ |
| Pilna funkcionalitāte bez maksas uz īpašnieka noteiktu termiņu, piesaistīta Google kontam | ✅ |
| ADMIN: izsniegt, pagarināt, atsaukt | ✅ |
| ADMIN: apturēt (uz laiku, atjaunojams) | ⬜ atsevišķi no atsaukšanas |
| Pārveidot par maksas, bezmaksas vai atlaides licenci, nezaudējot datus | ⬜ |

### 2. Obligātās anketas

⬜ Beta testētājiem anketas ir programmas nosacījums; maksas lietotājiem pēc noklusējuma brīvprātīgas. ADMIN īpašnieks nosaka: pēc cik lietošanas reizēm pirmā; pēc cik dienām vai reizēm nākamā; konkrētu termiņu; vai obligāta; vai neaizpildīta ierobežo lietošanu; individuālus izņēmumus.

⬜ Neaizpildīta obligātā anketa liedz sākt **jaunu** sesiju; iesāktu nodarbību nepārtrauc; saglabātie dati paliek pieejami.

⬜ Bez interneta atbildes saglabā ierīcē un nosūta pēc savienojuma atjaunošanas. Servera nepieejamība nedrīkst nepamatoti bloķēt.

### 3. Anketu veidotājs ADMIN panelī

⬜ Vairākas anketas bez pirmkoda izmaiņām: jautājumus pievienot, labot, dzēst, pārkārtot; veidi: brīvs teksts, viena atbilde, vairākas atbildes, vērtējuma skala, jā/nē; obligātie jautājumi; mērķauditorija; aktivizēt un deaktivizēt; kopēt; versijas un iepriekš iesniegtās atbildes saglabājas.

⬜ Sākotnējais paraugs: lietošanas ērtums, stabilitāte, funkciju saprotamība, lietderība, konstatētās problēmas, uzlabojumu priekšlikumi.

### 4. ADMIN sadaļa „Beta testētāji” un statistika

Daļēji (✅ skaits, filtrs, aktivitāte, licenču stāvokļu skaiti). ⬜ Saraksts ar licences stāvokli un termiņu vienuviet; aizpildītās un neaizpildītās anketas; vērtējumu kopsavilkumi un dinamika; komentāri un priekšlikumi; aizpildīšanas statistika; filtri pēc perioda, anketas, licences stāvokļa; CSV eksports. Dati D1. Nodarbību dalībnieku personas datus un privātos rezultātus neievāc.

### 5. Drošība un privātums

| Prasība | |
|---|---|
| Programmas nosacījumi un anketu obligātums redzami **pirms** licences aktivizēšanas | ⬜ |
| Licenču, anketu un piekļuves nosacījumus pārbauda serveris | ✅ licences; ⬜ anketas |
| Lietotājs neredz citu atbildes | ⬜ |
| ADMIN darbības audita žurnālā | ✅ esošās; ⬜ anketu darbības |
| Anketu datu glabāšanas termiņš un dzēšana | ⬜ |
| Privātuma politika un lietošanas noteikumi | ⬜ anketām (licencēm un statusam ✅ politikā) |

## Serveris (uzbūvēts, nav izvietots)

Migrācija `server/migrations/0002_beta_surveys.sql`, loģika `server/surveys.mjs`, testi `licences-serveris.cjs`. Gatavs serverī: reižu skaitīšana (`use`), obligātas un brīvprātīgas anketas, termiņš, atkārtošana, izņēmumi, versijas, kopija, atbildes ar filtriem, dzēšana, glabāšanas termiņš, licences apturēšana un pārveidošana, beta kodu aktivizē tikai ar `accept`. **Programmā un ADMIN vēl nekas no tā nav**, tāpēc 0.85.0 klients beta kodu aktivizēt nevarēs, ja serverī būs šī versija: klientu un serveri izvieto kopā.

## Pārbaudes (pirms nodošanas)

Beta licences aktivizēšana un termiņa beigas; obligātas un brīvprātīgas anketas; aizpildīšana un piekļuves atjaunošana; iesāktas sesijas nepārtraukšana; bezsaiste; administratora tiesības; anketu versiju un iepriekšējo atbilžu saglabāšana; pāreja no beta uz maksas licenci. Saglabā apstiprināto dizainu, esošo funkcionalitāti un aprobācijas vēsturi; saskaņo ar Studio darbu.

## Turpināšanas punkts

Zars `claude/project-thread-i44km8`. Kārtība: (1) 0.84.0 testa vidē; (2) 0.85.0 = J4 licences un beta statuss (`server/`, migrācija `0001`); (3) migrācija `0002`: anketas, versijas, atbildes, izņēmumi, licences apturēšana; serveris un testi `licences-serveris.cjs`; (4) programma: nosacījumi pirms aktivizēšanas, anketa, ierobežojums jaunai sesijai (`mayStart`, sākšanas ceļš kopā ar Studio), bezsaistes rinda; (5) ADMIN veidotājs, sadaļa „Beta testētāji”, CSV; (6) privātums, noteikumi, CONTROL aprobācijas soļi.
