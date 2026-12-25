# 03. Dalībnieka vide un nodarbību pārvaldība (Jānis, 2026-12-25)

Papildina [03. uzdevumu](03_savienojums.md). Maketi ([1](../maketi/dalibnieka_vide_1.png), [2](../maketi/dalibnieka_vide_2.png), [3](../maketi/dalibnieka_vide_3.png), [4](../maketi/dalibnieka_vide_4.png), [5](../maketi/dalibnieka_vide_5.png), [6](../maketi/dalibnieka_vide_6.png)) ir izkārtojuma paraugs, ne jauna dizaina sistēma. Maketu „instruktors” produktā ir „vadītājs”.

## Vispārīgi
- Saglabā visu strādājošo, oriģinālos logotipus, fontus, krāsas un pogu formu. Bez nepamatotiem ierobežojumiem.
- Dalībniekam konta nevajag; vārds un uzvārds obligāti; pārējos laukus nosaka vadītājs.

## Dalībnieka telefons sērijas laikā
- Laiks no sērijas sākuma; pirms starta mērķis pelēks (neaktīvs); atskaite un komanda „UGUNI!” kā vadītāja ekrānā.
- Rezultāti kā vadītājam par šo dalībnieku: punkti, statistika, tabula, mērķis ar trāpījumiem un līnijām. Tabulā pirmais šāviens augšā.
- Pilnekrāns un ekrāns neaizmieg (arī telefonam-kamerai).

## Nodarbības gaita
Vadītājs sagatavo tukšu grupu un atver reģistrāciju (QR vai saite). Dalībnieka ekrāni:
1. Reģistrācija. 2. Apstiprinājums. 3. Gaidīšana. 4. Klātbūtnes apstiprināšana. 5. Vadītāja apstiprinājuma gaidīšana. 6. Aktīva sesija (arī piešķirtā vieta: 2 vai 4 pozīcijas ar animāciju). 7. Noslēgums.
- Reģistrējies dalībnieks pats parādās vadītāja grupā. Paliek manuāla pievienošana, labošana, dzēšana, eksports.
- Sesiju telefons atceras: datus otrreiz neraksta; atjaunojas pēc īslaicīga pārtrūkuma.
- Galvenais saturs redzams bez ritināšanas (izņēmumi: mazs ekrāns, palielināts teksts, tastatūra); stāvus un guļus; vienota augšējā josla un kājene; savienojuma statuss.
- Nodarbības kopējais ilgums; skaidri stāvokļi: aktīvs, neaktīvs, gaida, pabeigts.

## Vadītāja iestatījumi (katrs atsevišķi ieslēdzams)
Pašreģistrācija; anketas papildu lauki; klātbūtnes apstiprinājums; vadītāja apstiprinājums; dalībnieka individuālais skats; kopējā ilguma rādīšana; rezultātu pieejamība dalībniekam; pilnekrāna piedāvājums; neaizmigšana administratīvajā skatā. Izslēgts posms nerada ekrānu. Kombinācijas saglabā kā nosauktus nodarbību profilus.

## Gatavs, kad
Pārbaudīta reģistrācija vairākās ierīcēs, saraksta atjaunošanās, obligātie lauki, sesiju nodalīšana, iestatījumi, stāvokļu sinhronizācija, savienojuma atjaunošana, mobilā saskarne, pilnekrāns un esošās funkcijas. Testa vidē publicēta versija un praktiski pārbaudāmo funkciju saraksts.

## Pieņēmumi (var mainīt)
- Vietas piešķir pieteikšanās secībā pa maiņām; vadītājs var mainīt.
- Dalībnieks redz tikai savus datus.
- iPhone pārlūks lapai pilnekrānu nedod.
- Rezultātu vēstures sēriju saraksts paliek ar jaunāko augšā; hronoloģiski (pirmais augšā) kārtotas šāvienu tabulas.

## Soļi un stāvoklis
| Solis | Saturs | Stāvoklis |
|---|---|---|
| 1 | Dalībnieka telefons sērijas laikā | 0.30.0 |
| 2 | Nodarbības gaita un dalībnieka ekrāni | 0.31.0; īsti telefoni nav pārbaudīti |
| 3 | Vadītāja iestatījumi, profili, tukša grupa ar anketu | 0.31.0 |

## Arhitektūra
- Vadītāja dators (`flow/lesson.js`): viens pastāvīgs nodarbības kods; starpnieka istabu pēc 10 minūtēm izveido no jauna. Nodarbība turpinās, kamēr vadītāja lapa ir atvērta, un atsākas pēc pārlādes.
- Telefons (`flow/participant.js`): sūta anketu ar savu savienojuma kodu; vadītāja dators pieslēdzas, un tālāk dati iet tieši (WebRTC). Ja tiešs savienojums neizdodas, pieteikums ir sarakstā, bet telefons stāvokļus nesaņem.
- Ziņas: `lesson` (solis, vieta, iespējas, ilgums), `here` (klātbūtne), `board` (sērija).
- Vieta ir logs, kurā ierakstīts dalībnieka vārds un uzvārds; divi dalībnieki ar vienādu vārdu dabū to pašu vietu.

## Precizējumi 0.31.1

- Noklusējums: lauks „Klase / kurss”, klātbūtnes un vadītāja apstiprinājums ieslēgti (kā maketos).
- Maiņas lielums = izvēlētais šāvēju skaits. Rezultātu un vēstures ieraksti: vecākais augšā.

## Precizējumi 0.31.2 (Jānis, 2026-12-25)

- Ar reģistrāciju vadītājs vārdus neievada un dalībnieku skaitu neizvēlas; izvēlas tikai pozīciju skaitu. Vadītājs pieņem, programma izlozē.
- Vadītājam jābūt paziņojumam par gaidošu dalībnieku arī kameras ekrānā.
- Izloze: nejauša secība, maiņā tik, cik pozīciju; vēlāk pieņemtie nāk rindas galā. Kods: `app/src/flow/rotation.js`.
