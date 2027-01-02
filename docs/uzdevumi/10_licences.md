# 10. Licences un maksa

**Atbild:** Jāņa Claude konts ([dalījums un sākumpunkts](../nodosana/PARALELA_IZSTRADE.md)). Testa vidē 0.87.0; 0.88.0 (iekšējais ID, ieslēgta kontrole, konta ceļš, ADMIN sadaļas, L45 un L46) zarā, gaida apstiprinājumu. Balstās uz 04. posma Google identitāti. **Spēkā esošais serveris un plāns: [Cloudflare D1](../CLOUDFLARE_D1.md)** (L40, L42).

**Jāņa lēmumi 01.01.2027. (aizstāj zemāk rakstīto, kur atšķiras):**

- divi bezmaksas izmēģinājumi, nevis trīs; to dati saglabājas arī pēc izmēģinājumu beigām;
- licences izsniedz manuāli; īpašnieka panelī var izsniegt licenču kodus, atlaides un bezmaksas licences;
- bezsaistes licences apliecība uz 30 dienām ir 1.0;
- reģistrācija tikai ar Google, tāpēc 4. punkta sešu ciparu kods uz oficiālo e-pastu un 6. punkta koda ekrāns (29) ir pēc 1.0;
- automatizēta licenču pārdošana ir pēc 1.0.

**Panelim no īpašnieka 01.01. uzdevuma:** kods ir vienreizējs un piesaistīts kontam; termiņš; maksas, bezmaksas un atlaides licence; pagarināšana un atsaukšana; maksājumu atzīmē ar roku; pārbauda serverī; nodarbības dalībniekiem licenci nevajag.

**Beta testētāji (L43, 02.01.):** atsevišķs statuss un terminēta bezmaksas licence; nodalīts no administratora tiesībām un testa vides piekļuves ([apraksts](../CLOUDFLARE_D1.md#beta-testētāji-l43)). Uzbūvēts zarā, nav izvietots.

**Beta programma un anketas (L44, 1.0):** [prasība, stāvoklis un turpināšanas punkts](../BETA_PROGRAMMA.md).

**Katram vadītājam sava licence** (L35); organizāciju vietas 1., 4. un 6. punktā ir pēc 1.0 (10-06).

**Vēl jāatbild:** licenču veidi, termiņi un cenas (L1). **Centrālā datubāze ir Cloudflare D1** (L40, 02.01.2027.; atbild Jāņa konts); 1. un 5. punktā minētais Apps Script ar Google tabulu vairs nav spēkā.

**Jau ir kodā:** noteikumi `app/src/access/entitlements.js`, pārbaude pirms sākšanas `gate.js` ([kārtība](../CLOUDFLARE_D1.md#piekļuves-kontrole-l46)), lapas `#/konts`, `#/piekluve`, `#/panelis`. Izmēģinājumu skaits kodā un tekstos ir divi (10-05, 01.01.).

## Darbi
1. Apps Script licenču serveris ar Google tabulu: licences, vietas, kodi, izmēģinājumi, žurnāls.
2. Serveris pats pārbauda Google identitāti (paraksts, `aud`, `iss`, termiņš).
3. 2 izmēģinājumi (līdz 01.01.2027. plānā 3) kontam vai organizācijai, skaitīti serverī: pabeigts treniņš vai nodarbība. Ar to pašu `eventId` divreiz neskaita.
4. Personīgā licence un vadītāja licence ar kodu; organizācijai vietas uz oficiālajiem e-pastiem (6 ciparu kods, 10 min, 5 mēģinājumi). Domēns vien tiesības nedod.
5. Parakstīta licences apliecība (30 dienas) darbam bez interneta; privātā atslēga tikai Apps Script īpašībās.
6. Ekrāni: pieteikties (28), kods (29), manas licences (30), organizācija (31). Cenas nerāda, kamēr Jānis nav noteicis; pasūtīšana e-pastā.
7. Viens slēdzis: izstrādē maksa izslēgta.

## Gatavs, kad
Testi: divi izmēģinājumi, trešais bloķēts, vecie rezultāti redzami; kods, vietas noņemšana, termiņa beigas, darbs bez interneta.

## Konsolidētais uzdevums (02.01. 13:28): audits pret 0.88.0

Īpašnieka uzdevums „DRYRAY — kontu un licencēšanas sistēmas pabeigšana” pēc CADET.LV Accounts & Licensing Standard V1.0 (S01–S18). **14 dienu pēctermiņa nav** (jaunākais precizējums tajā pašā ziņā aizstāj uzdevuma 5., 13.–15. un 22. punkta tekstu par to). Standarta teksts vēl nav pieejams, tāpēc atbilstība pa S numuriem nav vērtēta; tabula ir pa uzdevuma punktiem.

| Punkts | Ir 0.88.0 | Trūkst |
|---|---|---|
| 6 identitāte | iekšējais ID, migrācija 0003 | atjaunošanas punkts pirms migrācijas (D1 Time Travel) dokumentēts un pārbaudīts |
| 7 sākuma ekrāns | Google, izmēģinājumi, licence, izrakstīšanās, Drive | saite uz demonstrāciju, konta maiņa, noteikumi no servera |
| 8 demonstrācija | nav: publiskā imitētā demonstrācija noņemta, `demo/build.cjs` ir tikai testiem | demonstrācija bez konta ar izdomātiem datiem, nodalīta no lietotāja datiem |
| 9 izmēģinājumi | 2, skaita serverī pēc notikuma ID | skaits un termiņš ADMIN, papildu izmēģinājumi lietotājam |
| 10 viena licence | maksas, bezmaksas, atlaide, beta | personal/leader apvienot vienā pilnā, vēsturi saglabājot |
| 11 izsniegšana | lietotājam un ar kodu | pēc e-pasta pirms reģistrācijas |
| 12 termiņi | dienas no aktivizācijas, beztermiņa | fiksēts sākums un beigas, gaidoša licence nesākas, kamēr der cita, nepārprotams beztermiņš, vēsture |
| 13 stāvokļi | nav, aktīva, apturēta, atsaukta, beigusies | gaida sākumu, vienota terminoloģija, „vajag pārbaudi” |
| 14 beigas | pēctermiņa nav; dati paliek | brīdinājumi 30, 7 un 1 dienu iepriekš |
| 15 bez interneta | paraksts, 30 dienas, ne ilgāk par licenci | produkta un vides ID, atslēgas numurs un nomaiņa |
| 16 beta | statuss atsevišķi no licences | testa vides piekļuve ar Google katram testētājam |
| 17 anketas | pilnas, ar izņēmumiem | regresija pēc izmaiņām |
| 18 dalībnieki | licenci nevajag | regresija pēc izmaiņām |
| 19 ADMIN | pārskats, lietotāji, licences, beta, statistika | izmēģinājumi, darbību žurnāls, sesijas, kopiju statuss, konta josla, īpašnieks pie pastāvīga ID |
| 20 ADMIN drošība | servera pārbaude | atsevišķa adrese, Cloudflare Access ar divpakāpju apstiprinājumu (vajag īpašnieka soļus) |
| 21 rezerves kopijas | nav savu | dienas kopijas atsevišķi, brīdinājumi, atjaunošanas pārbaude; krātuves izmaksas jāpārbauda |

