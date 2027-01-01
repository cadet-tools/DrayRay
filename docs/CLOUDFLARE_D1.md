# Centrālais serveris: Cloudflare Workers + D1 (10. posms)

Īpašnieka lēmumi L40 un L42 (01.01.2027.): licences, lietotāju reģistrs un produkta statistika ir Cloudflare D1 esošajā 5 USD plānā. Google tabulu un Supabase nelieto. Lietotāja treniņu un dalībnieku dati paliek viņa Google Drive. Telefona savienojuma starpnieks (Apps Script) nemainās.

**Stāvoklis:** plāns, nav būvēts. Apps Script licenču servera pirmā versija (commit `68dc6fb`, atcelta) dod pārnesamu klientu: 30 dienu apliecības pārbaudi, lapas `#/licence` un `#/panelis` un testa gadījumus.

## Uzbūve

| Daļa | Kas |
|---|---|
| Worker | `dryray-api-test` un vēlāk `dryray-api`, mape `server/`; atsevišķs no programmas Worker, lai testa versijas izvietošana neskar publiskās licences |
| D1 | `dryray-test` un vēlāk `dryray`; tabulu izmaiņas ar numurētām migrācijām |
| Identitāte | Google ID marķieris; Worker pats pārbauda parakstu (Google atslēgas), `aud`, `iss`, termiņu |
| ADMIN | programmas lapa `#/panelis`; tiesības nosaka Worker pēc `OWNER_EMAIL`, ne programma |
| Apliecība | RSA-SHA256, līdz 30 dienām un ne ilgāk par licenci; privātā atslēga ir tikai Worker secret |

## Tabulas

| Tabula | Saturs |
|---|---|
| `users` | Google konta numurs, e-pasts, pirmā un pēdējā reize, bloķēts |
| `licences` | konts, loma (personīgā, vadītāja), apmaksa (maksas, bezmaksas, atlaide), sākums, termiņš, apmaksāts, atsaukts, piezīme |
| `codes` | aktivizācijas koda jaucējvērtība, licences nosacījumi, izmantots (kad, kas) |
| `trials` | konts, `eventId` (2 uz kontu, to pašu divreiz neskaita) |
| `usage_daily` | diena, funkcija, versija, skaits |
| `audit` | īpašnieka darbības |

## Statistika

- Glabā dienas skaitītājus: kura funkcija, cik reižu, kurā versijā. Saraksts ir slēgts (piemēram, individuāla sērija, vadītāja nodarbība, Studio, balss komandas); brīvu tekstu nepieņem.
- Lietotāju skaitu un aktivitāti rāda no `users`. Statistiku nesaista ar dalībniekiem, rezultātiem, vārdiem, IP adresēm vai ierīces pazīmēm.
- Pirms ieslēgšanas atjauno privātuma politiku un noteikumus. Publiskajā vidē ieslēdz tikai ar īpašnieka vārdu.

## ADMIN panelis

Lietotāji (meklēšana, licences stāvoklis, bloķēšana), licences (pagarināt, atsaukt, atzīmēt apmaksātu), aktivizācijas kodi (izveidot, sarakstā neizmantotie), statistika pa dienām un funkcijām.

## Soļi

1. Worker, D1 tabulas, identitātes pārbaude, testi (`wrangler dev` ar vietējo D1).
2. Licences, kodi, izmēģinājumi, apliecība; klients un panelis no `68dc6fb`.
3. Lietotāju reģistrs un statistika.
4. Pārbaude sākšanas ceļā (`mayStart`) pēc Studio integrēšanas; `ENFORCE` paliek izslēgts līdz īpašnieka vārdam.

## Kas jāizdara īpašniekam

1. [API atslēgas](https://dash.cloudflare.com/profile/api-tokens): DRYRAY izvietošanas atslēgai (GitHub secret `CLOUDFLARE_API_TOKEN`) **Edit** un pieliek **Account · D1 · Edit**. Vērtība nemainās. Tiesība der visām konta D1 datubāzēm.
2. Cloudflare panelī **Storage & databases → D1 SQL database → Create**: `dryray-test`, Eiropa. Atsūta **Database ID** (nav noslēpums).
3. Atļauja mainīt `.github/workflows/cloudflare.yml` (servera un migrāciju izvietošana).
4. Pēc pirmās izvietošanas: **Workers & Pages → dryray-api-test → Settings → Variables and Secrets**, tips **Secret**: `OWNER_EMAIL` un `LICENCE_PRIVATE_KEY`. Atslēgas izveidi un precīzos soļus aģents iedod tad.

Jaunu domēnu, maksas pakalpojumu vai Google konsoles soļu nevajag.

## Izmaksas

Workers Paid ietver 25 miljardus D1 lasījumu, 50 miljonus rakstījumu un 5 GB mēnesī ([D1 cenas](https://developers.cloudflare.com/d1/platform/pricing/)); Worker pieprasījumi dalās ar pārējiem konta Workers ([Cloudflare vides](DRYRAY_CLOUDFLARE.md)).
