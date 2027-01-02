# 10. Licences un maksa

**Atbild:** Jāņa Claude konts ([dalījums un sākumpunkts](../nodosana/PARALELA_IZSTRADE.md)). Testa vidē 0.88.0 (iekšējais ID, ieslēgta kontrole, konta ceļš, ADMIN sadaļas, L45 un L46), gaida aprobāciju. Balstās uz 04. posma Google identitāti. **Spēkā esošais serveris un plāns: [Cloudflare D1](../CLOUDFLARE_D1.md)** (L40, L42).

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

## CADET.LV standarts: atbilstība

Spēkā esošais [standarts V1.2](../CADET-ACCOUNTS-LICENSING-STANDARD.md) (L51, 02.01.; aizstāj V1.1). V1.2 maina RouteMaster nosacījumus (pārejas periods atcelts, vadītāja videi vajag kontu un tiesības); DRYRAY prasības nemainās. Tas aizstāj šajā failā agrāk rakstīto par individuālo un vadītāja licenci (DRYRAY ir **viena pilna licence**, S08) un pēctermiņu (**nav**). Atbildīgais: Jāņa konts. Stāvoklis 0.92.0 (02.01.): [V1.2 atbilstības pārskats](#v12-atbilstības-pārskats-0920-02012027); testa vidē, pārbaudīts tikai ar imitāciju; nav aprobēts ar īstiem Google kontiem un nav publicēts. S08, S09 un daļa no S10, S14 (viena licence, termiņi, e-pasta piešķiršana, stāvokļi, brīdinājums) un S11 izmēģinājumu regulēšana ir 0.89.0 (pārbaudīts tikai imitēti); zemāk tabulā aprakstīts 0.88.0 stāvoklis.

| S | CONTROL | Ir | Trūkst vai risks |
|---|---|---|---|
| 01 saglabāt apstiprināto | 10-09 | audits, nekas nav dzēsts | |
| 02 neatkarība | 10-01 | savs Worker, D1, API, ADMIN, atslēga | publiskās vides servera vēl nav |
| 03 identitāte | 10-08 | iekšējais ID, migrācija 0003 | |
| 04 pieslēgšanās un Drive | 04-03, 04-04, 10-09 | Google, izmēģinājumi, licence, izrakstīšanās, Drive atsevišķi | konta maiņas poga, pārbaude |
| 05 īpašnieks | 10-03, 10-09 | `OWNER_EMAIL`, pilna piekļuve | tiesības vēl nav piesaistītas pastāvīgajam ID |
| 06 ADMIN | 10-03, 10-12 | pārskats, lietotāji, licences, beta, anketas, statistika; savā adresē (0.91.0) | žurnāla skats, sesiju saraksts, kopiju statuss |
| 07 Access un MFA | 10-12 | Access paraksta un īpašnieka pārbaude serverī; vecais ceļš aizveras pēc pirmās ieejas | Jāņa soļi: politikas piesaiste un `ACCESS_AUD`; praktiska pārbaude |
| 08 piešķiršana | 10-03, 10-10 | lietotājam un ar kodu, apturēt, atsaukt, apmaksa; koda jaucējvērtība, vienreizēja atomāra izpirkšana, mēģinājumu limits | pēc e-pasta pirms reģistrācijas, atsaukšanas iemesls, viena pilna licence (esošās pārveidot, neko nepārstartējot), izpirkšana auditā, atkārtota pieprasījuma pārbaude |
| 09 termiņi | 10-10 | dienas no aktivizācijas koda; beztermiņa ar 0 dienām | fiksēts periods, gaidoša licence, nepārprotams beztermiņš, vēsture |
| 10 stāvokļi | 10-10 | nav, aktīva, apturēta, atsaukta, beigusies | gaida sākumu, vienoti nosaukumi, „vajag pārbaudi” |
| 11 demo un izmēģinājumi | 10-05, 10-11, 10-14 | 2 izmēģinājumi serverī pēc notikuma ID | demonstrācija bez konta; skaits, ilgums un papildu izmēģinājumi ADMIN ar auditu |
| 12 beta | 10-03, 10-15 | statuss atsevišķi, anketas pilnas | testa un publiskās vides beta piekļuve katra atsevišķi ar savu termiņu, testa vide ar Google, pēc e-pasta, vides ID apliecībās |
| 13 dalībnieki | 10-09 | licenci nevajag | regresija pēc izmaiņām |
| 14 beigas un dati | 10-10 | pēctermiņa nav, dati paliek | brīdinājumi 30, 7, 1; 14 dienu beta datu eksporta periods; pārejas perioda nav (L48, Jānis 02.01.; atbilst V1.2); testa dati dzēsti ar migrāciju 0005 |
| 15 apliecības | 10-04 | paraksts, 30 dienas, ne ilgāk par licenci | produkta un vides ID, atslēgas numurs un nomaiņa; veco apliecību pāreja pirms publiskas ieslēgšanas |
| 16 D1 kopijas | 10-13 | numurētas migrācijas | dienas kopijas atsevišķi, atjaunošanas pārbaude; krātuves izmaksas jāpārbauda |
| 17 pārbaudes | 10-09 | imitēti testi `licences-serveris`, `konta`, `drive` | īsti Google konti |
| 18 dokuments | 10-09 | standarts abos repozitorijos | atsauce RouteMaster `AGENTS.md` jāieliek tā izstrādātājam |

## Vienotā sākuma, konta un licenču saskarne (L53, 0.92.0)

Zars `claude/project-thread-i44km8`, commit `882fa88`, Claude (Jāņa konts). Pārbaudīts tikai imitēti; testa vidē vēl nav; Jāņa aprobācijas nav. [Maketi](../dizaina-atsauces/README.md).

| Defekts | S | Prasība | Stāvoklis |
|---|---|---|---|
| 1 Žetons BOOT ekrānā, 2 ielādes josla ārpus BOOT | S13 | 10-09 | Novērsts |
| 3 Izkārtojums, 4 pievienošanās kā sīka saite, 6, 7 maldinoši teksti | S03, S13 | 10-09 | Novērsts |
| 5 Neskaidra pieslēgšanās, 8 tukša konta lapa, 9 dublēti ceļi | S03–S05 | 10-09 | Novērsts; Google pogu viņu logā joprojām nospiež vēlreiz |
| 10 Izkaisīti iestatījumi, 11 licences iegūšana, 12 termiņš, 13 izmēģinājumu atlikums | S08–S11, S14 | 10-10, 10-11 | Novērsts |
| 14 Beta statuss un anketas | S12 | 10-15 | Daļēji: statuss, anketas un iesniegto datumi ir; atsevišķa testa un publiskās vides piekļuve nav uzbūvēta |
| 15 Bezsaiste, 16 Google Drive | S04, S15 | 10-09 | Novērsts |
| 17–20 Dizaina konsekvence un hierarhija | S13 | 10-09 | Novērsts; gaida Jāņa vērtējumu |

Vēl nav: demonstrācija bez konta (S11, 10-14; poga rādīta izslēgta ar „Izstrādē”); atsevišķa vides beta piekļuve (S12); apliecības vides un produkta lauki un atslēgu maiņa (S15).

## V1.2 atbilstības pārskats (0.92.0, 02.01.2027.)

Šis pārskats aizstāj augstāk esošo 0.88.0 tabulu tur, kur tās atšķiras. Pārbaudīts tikai ar imitāciju; ar īstiem Google kontiem nav aprobēts; publiskajā vidē nav.

| S | Stāvoklis | Vēl trūkst vai risks |
|---|---|---|
| 01, 02 | Izpildīts testa vidē: apstiprinātais saglabāts; savs Worker, D1, API, ADMIN un atslēgas | publiskās vides servera vēl nav |
| 03, 05 | Iekšējais ID; īpašnieka pilna piekļuve pēc `OWNER_EMAIL` | īpašnieka tiesības vēl nav piesaistītas pastāvīgajam ID |
| 04 | Google, izmēģinājumi, licence, izrakstīšanās, konta maiņa, Drive atsevišķi; katra konta dati vienā pārlūkā nodalīti (B-21) | nodalīšana ir programmā, ne šifrēšana |
| 06, 07 | ADMIN savā adresē aiz Cloudflare Access ar MFA; īpašnieks pieslēdzies | darbību žurnāla skats, sesiju saraksts, kopiju statuss; jaunais ADMIN dizains gaida maketa apstiprinājumu |
| 08–10 | Viena pilna licence, e-pasta piešķiršana, termiņi, stāvokļi, vēsture | praktiska pārbaude |
| 11 | Izmēģinājumu skaits no ADMIN, arī ierīcei | demonstrācija bez konta |
| 12 | Beta statuss un anketas atsevišķi | testa un publiskās vides beta piekļuve katra atsevišķi ar savu termiņu |
| 13 | Dalībniekiem licenci nevajag | |
| 14 | Pēctermiņa nav; brīdinājumi 30, 7, 1; dati paliek | 14 dienu beta datu eksporta periods |
| 15 | Paraksts, 30 dienas, ne ilgāk par licenci | produkta un vides ID, atslēgas numurs un nomaiņa |
| 16 | Numurētas migrācijas, D1 atjaunošanas punkts pirms tām | dienas kopijas atsevišķi, atjaunošanas pārbaude |
| 17, 18 | Imitēti testi; standarts abos repozitorijos | īsti Google konti |

