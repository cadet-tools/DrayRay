# Centrālais serveris: Cloudflare Workers + D1 (10. posms)

Īpašnieka lēmumi L40 un L42 (01.01.2027.): licences, lietotāju reģistrs un produkta statistika ir Cloudflare D1 esošajā 5 USD plānā. Google tabulu un Supabase nelieto. Lietotāja treniņu un dalībnieku dati paliek viņa Google Drive. Telefona savienojuma starpnieks (Apps Script) nemainās.

**Stāvoklis 02.01.2027.:** testa vides serveris, datubāzes migrācija, klients un DRYRAY ADMIN uzbūvēti (`server/`, `app/src/access/`, tests `licences-serveris.cjs`). Pārbaudīts ar imitētu Google un vietējo `wrangler dev` ar D1. Cloudflare vēl nav izvietots. Publiskajai videi servera nav.

## Uzbūve

| Daļa | Kas |
|---|---|
| Worker | `dryray-api-test` un vēlāk `dryray-api`, mape `server/`; atsevišķs no programmas Worker, lai testa versijas izvietošana neskar publiskās licences |
| D1 | `dryray-test` un vēlāk `dryray`; tabulu izmaiņas ar numurētām migrācijām |
| Identitāte | Google ID marķieris; Worker pats pārbauda parakstu (Google atslēgas), `aud`, `iss`, termiņu |
| ADMIN | programmas lapa `#/panelis`; tiesības nosaka Worker pēc `OWNER_EMAIL`, ne programma |
| Apliecība | RSA-SHA256, līdz 30 dienām un ne ilgāk par licenci; privātā atslēga ir tikai Worker secret |

## Tabulas

Migrācijas: `server/migrations/`. Jaunu izmaiņu pievieno ar nākamo numuru; izpildītu failu nemaina.

| Tabula | Saturs |
|---|---|
| `users` | Google konta numurs, e-pasts, pirmā un pēdējā reize, bloķēts |
| `licences` | aktivizācijas koda jaucējvērtība un pēdējās 4 zīmes, konts (pēc aktivizēšanas), loma, apmaksa, atlaide, dienas, termiņš, apmaksāts, atsaukts, piezīme |
| `trials` | konts, `eventId` (2 uz kontu) |
| `usage_daily` | diena, funkcija, versija, skaits |
| `attempts` | koda mēģinājumi (10 stundā kontam) |
| `audit` | īpašnieka darbības |
| `uses` | lietošanas reizes anketu kārtībai (konts, notikums, laiks); migrācija `0002` |
| `surveys`, `responses` | anketas ar versijām un atbildes; migrācija `0002` |
| `exemptions`, `settings` | individuālie atbrīvojumi; atbilžu glabāšanas termiņš |

Migrācija `0002` pievieno arī `licences.paused` un `users.terms` (beta nosacījumu pieņemšanas laiks). Tā vēl nav izvietota.

Kodu rāda tikai vienreiz, izsniedzot; vēlāk redzamas tā pēdējās 4 zīmes.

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

Lietotāji (meklēšana, licences stāvoklis, bloķēšana), licences (pagarināt, atsaukt, atzīmēt apmaksātu), aktivizācijas kodi (izveidot, sarakstā neizmantotie), statistika pa dienām un funkcijām.

## Testa un publiskā vide

Testa serveris `dryray-api-test` ar datubāzi `dryray-test` (`server/wrangler.test.json`) pieņem pieprasījumus tikai no testa lapas. Tā adresi ieliek tikai testa būve (`cloudflare/build-test.cjs`); publiskajā būvē adrese ir tukša un licenču daļa rāda „Izstrādē”. Publiskajai videi vēlāk vajag savu Worker, datubāzi un atslēgu pāri.

Izvietošana: „Testa vide” darbs `cloudflare.yml` pēc programmas izpilda migrācijas, izvieto serveri un pārbauda to (`server/smoke.cjs`).

## Vēl nav

- Pārbaude pirms sākšanas (`mayStart`) un izmēģinājuma pieraksts pēc sērijas nav pieslēgti; `ENFORCE = false`.
- Apliecību darbam bez interneta neizsniedz, kamēr Worker nav `LICENCE_PRIVATE_KEY`. Testa vides publiskā atslēga ir būvē (`cloudflare/build-test.cjs`, no 0.87.0).

## Kas jāizdara īpašniekam (pēc pirmās izvietošanas)

Jau izdarīts 01.01.: D1 tiesība izvietošanas atslēgai, datubāze `dryray-test`, atļauja mainīt darbplūsmu.

1. Atver [atslega.html](../server/atslega.html) savā datorā (lejupielādē un atver), spied „Izveidot atslēgu”.
2. Cloudflare: **Workers & Pages → dryray-api-test → Settings → Variables and Secrets → Add**, tips **Secret**: `OWNER_EMAIL` (tavs Google e-pasts) un `LICENCE_PRIVATE_KEY` (pirmais lauks).
3. Atsūta aģentam **publisko** atslēgu (otrais lauks).

## Izmaksas

Workers Paid ietver 25 miljardus D1 lasījumu, 50 miljonus rakstījumu un 5 GB mēnesī ([D1 cenas](https://developers.cloudflare.com/d1/platform/pricing/)); Worker pieprasījumi dalās ar pārējiem konta Workers ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)).
