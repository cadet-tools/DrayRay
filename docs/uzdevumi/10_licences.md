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
