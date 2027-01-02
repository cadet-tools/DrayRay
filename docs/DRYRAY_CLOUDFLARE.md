# Cloudflare vides

Konts: CADET Cloudflare konts, maksas plāns Workers Paid (Jānis, 2026-12-24). RouteMaster, Virtual Compass, CADET.LV, Mozello un Outland.lv iestatījumus šis repozitorijs nemaina.

| Vide | Worker | Adrese | Kad atjaunojas | Kas tajā ir |
|---|---|---|---|---|
| Testa, privāta | `dryray-tests` | `https://dryray-tests.cadet-latvia.workers.dev` | katrs PR un `main`, pēc izturētiem testiem (PR ar `[sikums]`: pēc īsās pārbaudes, [AGENTS.md](../AGENTS.md)) | īstā programma no `app/` ar īstu kameru |
| Publiskā | `dryray` | `https://dryray.cadet-latvia.workers.dev` | tikai `main`, pēc izturētiem testiem | īstā programma no `app/` ar īstu kameru, bez frāzes un testa zīmes |

Testa vide ir viena: tajā ir pēdējais izvietotais PR vai `main`. Augšā centrā maza zīme „TESTA VIDE · versija” (commit ir zīmes atribūtā).

- **Piekļuve:** testa vidē vispirms jāievada frāze (`TEST_PHRASE`). Ierīce to atceras 30 dienas. Jauna frāze izraksta visas ierīces. Pēc 10 nepareiziem mēģinājumiem no vienas adreses ieeja apstājas uz 10 minūtēm.
- **Dati:** katrai videi ir sava adrese, tāpēc pārlūka dati ir atsevišķi. Servera datubāzes nav.
- **Limiti:** [Workers Paid](https://developers.cloudflare.com/workers/platform/pricing/) dienas limita nav; mēnesī iekļauti 10 milj. Worker pieprasījumu (kopā visiem konta Workers), virs tā 0,30 USD par miljonu. Testa vidē katrs fails ir Worker pieprasījums; publiskās vides statiskie faili ir bez maksas.
- **Ja testa vide atbild `429`:** `cloudflare/smoke.cjs` atbildi izraksta žurnālā. 2026-12-24, vēl bezmaksas plānā, tā bija „Error 1027” (sasniegts dienas limits); patēriņa avots redzams panelī: Workers & Pages → Requests.

Ja atvērti vairāki PR, testa vide rāda to, kura „Testa vide” darbs beidzies pēdējais. Kura versija tur ir, rāda zīme augšā centrā.

Testa videi ir atsevišķs servera Worker `dryray-api-test` ar D1 datubāzi `dryray-test` (licences, lietotāji, statistika): [CLOUDFLARE_D1.md](CLOUDFLARE_D1.md). Izvietošanas atslēgai vajag arī **Account · D1 · Edit**.

## Kas un kad publicē

| Darbība | Testa vide | Publiskā vide |
|---|---|---|
| Push zarā bez PR | – | – |
| PR atvēršana vai papildināšana | **pārraksta** (pēc testiem) | – |
| „Saskarnes testi” palaisti ar roku (workflow_dispatch) citā zarā | **pārraksta** | – |
| PR apvienošana vai push uz `main` | pārraksta | **publicē** |
| `main` commit ziņā `[tikai publiska]` | – | **publicē** |
| Ieraksts ar `[skip ci]` | – | – |

**Publiskās vides aizsardzība ir tikai darba kārtība, nevis tehniska bloķēšana** (pārbaudīts 2026-12-26: `main` nav aizsargāts, GitHub rulesets nav). Tāpēc:

- uz `main` nekas nenonāk un PR neapvieno bez Jāņa vārdiem tieši par to;
- ja apvieno bez publicēšanas, apvienošanas ziņā liek `[skip ci]`;
- `.github/workflows/` nemaina bez Jāņa atļaujas.

Ja Jānis grib tehnisku aizsardzību, viņš var GitHub iestatījumos ieslēgt `main` zara aizsardzību (publiskam repozitorijam bez maksas).

## GitHub Secrets

Repozitorija [Settings → Secrets and variables → Actions](https://github.com/cadet-tools/DrayRay/settings/secrets/actions):

| Secret | Vērtība |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Custom token ar vienu atļauju **Account · Workers Scripts · Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | CADET konta ID |
| `TEST_PHRASE` | testa vides frāze, vismaz 12 zīmes |
| `APROBACIJA_GITHUB_TOKEN` | fine-grained atslēga tikai `cadet-tools/dryray-aprobacija`, Contents: read and write; testa videi un CONTROL |
| `APROBACIJA_PHRASE` | īpašnieka frāze aprobācijas saglabāšanai, vismaz 12 zīmes, **ne** tā pati, kas `TEST_PHRASE`. Bez tās aprobācija ir tikai lasāma CONTROL. GitHub vērtību nolasa, kad darbplūsmu ieliek rindā: pēc nomaiņas jāizvieto vēlreiz gan testa vide, gan CONTROL (`control.yml` ar roku) |

Bez tiem darbplūsma neko neizvieto un beidzas bez kļūdas. Atslēgas pirmkodā un dokumentos neliek.

## Repozitorija redzamība

2026-12-24 Jānis nolēma: repozitorijs pagaidām paliek publisks, testu apjomu un biežumu minūšu dēļ nesamazina. Privatizēšana un pirmkoda aizsardzība ir vēlākā posmā.

Kad to darīs:

- Cloudflare vides un Secrets paliek; GitHub Pages lapa izslēdzas pati.
- Bezmaksas plānā ir 2000 Actions minūtes mēnesī, kopā visiem konta privātajiem repozitorijiem. Viena PR atjaunināšana ar visām pārbaudēm aizņem ap 19 minūtēm, apvienošana ap 24; 2026-12-23 kopā izlietoja ap 590.
- Bezmaksas plānā nav zara aizsardzības un vides Secrets.
- Publiskās vietnes kodu var lejupielādēt jebkurš arī tad, ja repozitorijs ir privāts.

## Lokāli

```
cd tests/audits && npm ci && cd ../..
node cloudflare/build-test.cjs && node cloudflare/build-test.cjs _site --publiska
npx wrangler@4.177.0 dev -c cloudflare/wrangler.test.json --var TEST_PHRASE:vietēja-pārbaude
```
