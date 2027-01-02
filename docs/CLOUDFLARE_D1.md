# Centrālais serveris: Cloudflare Workers + D1 (10. posms)

Īpašnieka lēmumi L40 un L42 (01.01.2027.): licences, lietotāju reģistrs un produkta statistika ir Cloudflare D1 esošajā 5 USD plānā. Google tabulu un Supabase nelieto. Lietotāja treniņu un dalībnieku dati paliek viņa Google Drive. Telefona savienojuma starpnieks (Apps Script) nemainās.

**Stāvoklis 02.01.2027.:** testa vidē 0.93.0 (migrācijas `0001`–`0007`): iekšējais lietotāja ID (migrācija `0003`), ieslēgta piekļuves kontrole testa būvē, konta ceļš sākuma ekrānā un DRYRAY ADMIN septiņās sadaļās savā adresē. Pārbaudīts tikai ar imitētu Google un imitētu serveri. Publiskajai videi servera nav.

## Uzbūve

| Daļa | Kas |
|---|---|
| Worker | `dryray-api-test` un vēlāk `dryray-api`, mape `server/`; atsevišķs no programmas Worker, lai testa versijas izvietošana neskar publiskās licences |
| D1 | `dryray-test` un vēlāk `dryray`; tabulu izmaiņas ar numurētām migrācijām |
| Identitāte | iekšējais DRYRAY lietotāja ID; Google ir viens identitātes devējs (skat. „Lietotājs un identitātes”). Worker pats pārbauda Google ID marķiera parakstu, `aud`, `iss`, termiņu |
| ADMIN | programmas lapa `#/panelis`; tiesības nosaka Worker pēc `OWNER_EMAIL`, ne programma |
| Apliecība | RSA-SHA256, līdz 30 dienām un ne ilgāk par licenci; privātā atslēga ir tikai Worker secret |

## Tabulas

Migrācijas: `server/migrations/`. Jaunu izmaiņu pievieno ar nākamo numuru; izpildītu failu nemaina.

| Tabula | Saturs |
|---|---|
| `users` | iekšējais ID (`u_…`), e-pasts, pirmā un pēdējā reize, bloķēts, beta statuss |
| `identities` | identitātes devējs (`google`), tā konta numurs, iekšējais ID, e-pasts; migrācija `0003` |
| `licences` | aktivizācijas koda jaucējvērtība un pēdējās 4 zīmes, konts (pēc aktivizēšanas), loma, apmaksa, atlaide, dienas, termiņš, apmaksāts, atsaukts, piezīme |
| `trials` | konts, `eventId` (2 uz kontu) |
| `usage_daily` | diena, funkcija, versija, skaits |
| `attempts` | koda mēģinājumi (10 stundā kontam) |
| `audit` | īpašnieka darbības |
| `uses` | lietošanas reizes anketu kārtībai (konts, notikums, laiks); migrācija `0002` |
| `surveys`, `responses` | anketas ar versijām un atbildes; migrācija `0002` |
| `exemptions`, `settings` | individuālie atbrīvojumi; atbilžu glabāšanas termiņš |

Migrācija `0002` pievieno arī `licences.paused` un `users.terms` (beta nosacījumu pieņemšanas laiks).

Kodu rāda tikai vienreiz, izsniedzot; vēlāk redzamas tā pēdējās 4 zīmes.

## Lietotājs un identitātes (L45)

- Licences, izmēģinājumi, beta statuss, anketas, žurnāls un statistika ir piesaistīti iekšējam ID (`users.id`, kolonnas `user_id`), ne Google numuram un ne e-pastam.
- `identities(provider, subject)` saista pieteikšanās veidu ar lietotāju. 1.0 ir tikai `google`.
- Vēlāk cits veids (piemēram, e-pasts ar apstiprinājumu) pievieno jaunu `identities` rindu **esošam** lietotājam, un to drīkst darīt tikai pats lietotājs, būdams pieteicies ar jau piesaistītu veidu un pierādījis jauno. Kontus pēc e-pasta sakritības automātiski neapvieno: jauna identitāte bez piesaistes ir jauns lietotājs. Šī piesaistīšana vēl nav būvēta.
- Īpašnieka tiesības dod tikai pārbaudīts Google e-pasts, kas sakrīt ar Worker secret `OWNER_EMAIL`.
- Google Drive sinhronizācija ir atsevišķs pakalpojums ar savu piekrišanu un nav atkarīga no šīm tabulām.
- Migrācija `0003` pārceļ esošos ierakstus uz iekšējo ID, neko nedzēšot. Izvietojot serveri un datubāzi, vecais Worker dažas sekundes starp migrāciju un izvietošanu atbild ar kļūdu.

## Licence un termiņi (S08, S09, S11; migrācija `0004`)

- Licence ir viena un pilna; kolonna `role` paliek tikai kā vēsture. API 3.
- `term`: `activation` (`days` no pirmās saņemšanas; `activated` ieraksta vienreiz; nesāk, kamēr ir cita spēkā esoša), `fixed` (`starts`–`until`), `forever`. Tukšs vai kļūdains termiņš licenci nerada.
- `email`: gaidoša licence pirms reģistrācijas; piesaista tikai ar Google pārbaudītu adresi un tikai nevienam nepiesaistītu. Arī beta licenci šādi piešķirtu aktivizē bez atsevišķas nosacījumu pieņemšanas (tāpat kā izsniedzot no lietotāju saraksta).
- `revoke_reason`: atsaukšanai iemesls ir obligāts. Apturēšana termiņu nepagarina.
- Izmēģinājumi: noteikumi `settings` (`trials`, `trialDays`); pirmajā reizē limitu un beigas ieraksta pie lietotāja (`trial_limit`, `trial_ends`), papildinājumus `trial_extra`. Publiska darbība `offer` atdod noteikumus.
- Atbildē `state`: `active`, `pending`, `paused`, `revoked`, `expired`, `none`.

## Sākums no nulles un atjaunošana (L48)

Migrācija `0005` vienreiz izdzēš testa datubāzes kontus, identitātes, licences, kodus, izmēģinājumus, anketu atbildes un lietojuma skaitītājus; anketas, iestatījumi un žurnāls paliek. Publiskajai videi datubāzes nav. Darbplūsma pirms migrācijām izdrukā D1 Time Travel grāmatzīmi; atjaunošana (dati un migrāciju uzskaite atgriežas, tāpēc nākamā izvietošana `0005` palaistu vēlreiz): `npx wrangler d1 time-travel restore DB --bookmark=<grāmatzīme> --config server/wrangler.test.json`.

## Izmēģinājumi pa ierīcēm un konta vēsture (L50)

- Pārlūks glabā nejaušu atzīmi `dr_device` (datu dzēšanas poga to neaiztiek) un sūta ar pieprasījumiem; `trials.device` (migrācija `0006`). Atlikums: lielākais no konta un ierīces izmantotā.
- Rezultātu ierakstā `owner` (Google konta numurs); rāda, eksportē un sinhronizē tikai savus. Bez licences (un bez derīgas apliecības) jaunu vēsturi neglabā; dalībnieka telefona ieraksti paliek.

## Piekļuves kontrole (L46)

- Ieslēgta tikai testa būvē (`LICENCE_ENFORCE`, ieliek `cloudflare/build-test.cjs`); publiskajā būvē izslēgta.
- Aptur tikai **jauna** treniņa vai nodarbības sākšanu (`app/src/access/gate.js`). Iesāktu neaptur; rezultātus var apskatīt un eksportēt vienmēr; dalībniekam licenci nevajag.
- Bez licences ir 2 izmēģinājumi kontam. Izmēģinājums ir izmantots, kad pabeigta pirmā sērija; visa nodarbība ir viens. Skaita serveris pēc notikuma ID, tāpēc atkārtota nosūtīšana neskaita divreiz, un cita ierīce vai pārlūks skaitu neatjauno. Bez interneta pabeigtais gaida rindā un tiek atskaitīts no atlikuma.
- Izmēģinājumam vajag pieslēgšanos un serveri. Pēc lapas pārlādes jāpieslēdzas vēlreiz, jo Google marķieri neglabā.
- Licencētam bez interneta pietiek ar parakstītu apliecību (līdz 30 dienām, ne ilgāk par licenci). Izrakstoties to izdzēš.
- Īpašniekam ierobežojumu nav. Testa vidē īpašnieks aprobācijas režīmā (testa vides ieeja) var sākt arī bez Google pieteikšanās, lai pieteikšanās kļūda neapturētu aprobāciju.

## Beta testētāji (L43)

Trīs neatkarīgas lietas: **beta statuss** (`users.beta`) ir tikai atzīme; **administratora tiesības** dod tikai `OWNER_EMAIL`; **testa vides piekļuvi** dod tikai frāze. Neviena nedod otru.

- Beta licence ir tās pašas `licences` rinda ar apmaksas veidu `beta`: bezmaksas un vienmēr ar termiņu (noklusējums 90 dienas). Izsniedz ar kodu, pagarina un atsauc kā citas.
- Aktivizējot beta kodu, lietotājs saņem statusu. Statusu var arī ielikt vai noņemt ar roku; tas licenci neatsauc.
- ADMIN: filtrs „Tikai beta testētāji” un skaitļi: testētāji, aktīvi 7 un 30 dienās (pēc pēdējās saziņas ar serveri), spēkā esošas, 30 dienās beidzamas, beigušās un atsauktās licences, neaktivizēti kodi. Anonīmos lietojuma skaitītājus ar testētājiem nesaista.

Anketas un pārējā beta programma: [BETA_PROGRAMMA.md](BETA_PROGRAMMA.md).

## Statistika

- Glabā dienas skaitītājus: kura funkcija, cik reižu, kurā versijā. Saraksts ir slēgts (piemēram, individuāla sērija, vadītāja nodarbība, Studio, balss komandas); brīvu tekstu nepieņem.
- Lietotāju skaitu un aktivitāti rāda no `users`. Statistiku nesaista ar dalībniekiem, rezultātiem, vārdiem, IP adresēm vai ierīces pazīmēm.
- Pirms ieslēgšanas atjauno privātuma politiku un noteikumus. Publiskajā vidē ieslēdz tikai ar īpašnieka vārdu.

## ADMIN panelis

`#/panelis`, redzams tikai īpašniekam (sākuma ekrānā un izvēlnē). Sadaļas:

- **Pārskats:** lietotāji (kopā, aktīvi 7 un 30 dienās, bloķēti), licences (spēkā, beigušās, apturētas, neaktivizēti kodi), izmēģinājumi, beta testētāji.
- **Lietotāji:** meklēšana un filtri (statuss, beta), atlikušie izmēģinājumi, pirmā un pēdējā reize, bloķēšana, licences izsniegšana tieši lietotājam.
- **Licences:** kodu izveide (maksas, bezmaksas, atlaide, beta), termiņš, apmaksas atzīme, pagarināšana, apturēšana, atjaunošana, atsaukšana, piezīme.
- **Statistika un sistēma:** programmas un API versija, datubāzes stāvoklis, funkciju lietojums.

Automātisku maksājumu 1.0 nav.

## ADMIN savā adresē (S06, S07)

- Worker `dryray-admin-test` (`cloudflare/admin.mjs`, `cloudflare/wrangler.admin.json`): https://dryray-admin-test.cadet-latvia.workers.dev. Lapu, failus un `/api` dod tikai pēc `Cf-Access-Jwt-Assertion` pārbaudes (paraksts, izdevējs, AUD, termiņš); bez `ACCESS_AUD` viss slēgts. Priekšskatījuma adrešu nav.
- API sasniedz caur servisa saiti uz `dryray-api-test` ieejas punktu `AdminEntry` (`server/index.mjs`), kas no interneta nav sasniedzams. Tur vēlreiz pārbauda, ka Access identitāte ir `OWNER_EMAIL`.
- Pirmā sekmīgā ieeja ieraksta `settings.adminSeparate = 1`: kopš tā brīža publiskais API īpašnieka darbības noraida (`adminMoved`). Līdz tam ADMIN programmā darbojas kā līdz šim.
- Sesiju ilgums un MFA: Access politika CADET ADMIN MFA (8 h). Katru Access apliecību serveris pieraksta kā sesiju (tabula `admin_sessions`, glabā tikai jaucējvērtību; migrācija `0007`). Sesiju var anulēt sadaļā „Sistēma un audits”; „Iziet” vispirms anulē savu sesiju, tad `/cdn-cgi/access/logout`. Anulētu vai beigušos apliecību serveris noraida.
- Sadaļas (0.93.0, L57): Pārskats, Lietotāji, Licences, Izmēģinājumi, Beta testētāji, Statistika, Sistēma un audits (`app/src/admin/`). Rezerves kopiju un atjaunošanas pārbaudes vēl nav (S16).
- Publiskajai ADMIN videi vajag atsevišķu Worker, Access lietotni ar savu AUD, D1 datubāzi un atslēgu pāri; neko no testa vides nepārnes. Ieviest tikai ar īpašnieka vārdu.

**Īpašnieka soļi (vienreiz):**

1. Cloudflare panelis → Workers & Pages → `dryray-admin-test` → cilne **Access** → **Protect this Worker behind Access** → **All traffic** → esošā politika **CADET ADMIN MFA** → **Apply Access**.
2. Zero Trust → Access controls → Applications → šī lietotne → Edit → Additional settings → nokopē **Application Audience (AUD) Tag**.
3. Workers & Pages → `dryray-admin-test` → Settings → Variables and Secrets → Add → tips **Secret**, nosaukums `ACCESS_AUD`, vērtība no 2. soļa → Deploy.
4. Atver adresi un pieslēdzies ar administratora kontu un autentifikatoru.

**Ja jaunajā adresē vairs nevar tikt** (pazaudēts autentifikators vai kļūda iestatījumos): vispirms labo Access politiku Cloudflare panelī. Galējā gadījumā veco ceļu atjauno D1 konsolē: `DELETE FROM settings WHERE key = 'adminSeparate';`.

## Testa un publiskā vide

Testa serveris `dryray-api-test` ar datubāzi `dryray-test` (`server/wrangler.test.json`) pieņem pieprasījumus tikai no testa lapas. Tā adresi ieliek tikai testa būve (`cloudflare/build-test.cjs`); publiskajā būvē adrese ir tukša un licenču daļa rāda „Izstrādē”. Publiskajai videi vēlāk vajag savu Worker, datubāzi un atslēgu pāri.

Izvietošana: „Testa vide” darbs `cloudflare.yml` pēc programmas izpilda migrācijas, izvieto serveri un pārbauda to (`server/smoke.cjs`).

## Vēl nav

- Pārbaude ar īstiem Google kontiem un īstām ierīcēm.
- Citi pieteikšanās veidi un to piesaistīšana (pēc 1.0).
- Publiskās vides Worker, datubāze un atslēgas.

## Īpašnieka soļi

Izdarīts 02.01.: D1 tiesība, datubāze `dryray-test`, Worker secrets `OWNER_EMAIL` un `LICENCE_PRIVATE_KEY`, publiskā atslēga. Jaunai atslēgai: [atslega.html](../server/atslega.html), privāto ieliek Worker secret, publisko `cloudflare/build-test.cjs`. Atlicis: aprobācija ar īstu Google kontu; ja pieteikšanos atsaka, Google Cloud OAuth piekrišanas ekrānā pievieno kontu pie „Test users”.

## Izmaksas

Workers Paid ietver 25 miljardus D1 lasījumu, 50 miljonus rakstījumu un 5 GB mēnesī ([D1 cenas](https://developers.cloudflare.com/d1/platform/pricing/)); Worker pieprasījumi dalās ar pārējiem konta Workers ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)).
