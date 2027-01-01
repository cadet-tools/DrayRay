# 10. Licences un maksa

**Atbild:** Jāņa Claude konts ([dalījums un sākumpunkts](../nodosana/PARALELA_IZSTRADE.md)). Uzbūvēts zarā `claude/project-thread-i44km8` (01.01.), pārbaudīts tikai ar imitētu serveri un Google. Balstās uz 04. posma Google identitāti.

**Jāņa lēmumi 01.01.2027. (aizstāj zemāk rakstīto, kur atšķiras):**

- divi bezmaksas izmēģinājumi, nevis trīs; to dati saglabājas arī pēc izmēģinājumu beigām;
- licences izsniedz manuāli; īpašnieka panelī var izsniegt licenču kodus, atlaides un bezmaksas licences;
- bezsaistes licences apliecība uz 30 dienām ir 1.0;
- reģistrācija tikai ar Google, tāpēc 4. punkta sešu ciparu kods uz oficiālo e-pastu un 6. punkta koda ekrāns (29) ir pēc 1.0;
- automatizēta licenču pārdošana ir pēc 1.0.

**Panelim no īpašnieka 01.01. uzdevuma:** kods ir vienreizējs un piesaistīts kontam; termiņš; maksas, bezmaksas un atlaides licence; pagarināšana un atsaukšana; maksājumu atzīmē ar roku; pārbauda serverī; nodarbības dalībniekiem licenci nevajag.

**Katram vadītājam sava licence** (L35); organizāciju vietas 1., 4. un 6. punktā ir pēc 1.0 (10-06).

**Vēl jāatbild:** licenču veidi, termiņi un cenas (L1). Servera vieta apstiprinātajā plānā ir Apps Script ar Google tabulu (1. punkts); citu glabāšanu vispirms saskaņo ar īpašnieku.

**Jau ir kodā:** `app/src/access/entitlements.js` (noteikumi, izslēgti ar `ENFORCE = false`), lapa `#/piekluve`. Izmēģinājumu skaits kodā un tekstos ir divi (10-05, 01.01.).

## Stāvoklis 01.01.2027.

- Uzbūvēts: serveris [licences/Code.gs](../../licences/Code.gs) ([izvietošana](../../licences/README.md)), klients `app/src/access/licence.js`, lapas `#/licence` un `#/panelis`, tests `tests/audits/licences-serveris.cjs`.
- Kamēr `app/src/access/config.js` adrese ir tukša, lapas rāda „Izstrādē” un saite kontā neparādās.
- Nav pieslēgts: pārbaude pirms sākšanas (`mayStart`, `app.js`) un izmēģinājuma pieraksts pēc pabeigtas sērijas. Sākšanas ceļu vispirms maina Studio darbs (O1); pēc tā integrēšanas pieslēdz. `ENFORCE = false`.
- Gaida: īpašnieks izvieto Apps Script un atsūta `/exec` adresi un publisko atslēgu.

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
