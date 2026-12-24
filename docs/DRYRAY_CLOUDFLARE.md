# Cloudflare vides

Konts: CADET Cloudflare konts, bezmaksas plāns. RouteMaster, Virtual Compass, CADET.LV, Mozello un Outland.lv iestatījumus šis repozitorijs nemaina.

| Vide | Worker | Adrese | Kad atjaunojas | Kas tajā ir |
|---|---|---|---|---|
| Testa, privāta | `dryray-tests` | `https://dryray-tests.cadet-latvia.workers.dev` | katrs PR un `main`, pēc izturētiem testiem | īstā programma no `app/` ar īstu kameru |
| Publiskā | `dryray` | `https://dryray.cadet-latvia.workers.dev` | tikai `main`, pēc izturētiem testiem | demonstrācija ar imitētu kameru |

Testa vide ir viena: tajā ir pēdējais izvietotais PR vai `main`. Stūrī rāda versiju un commit.

- **Piekļuve:** testa vidē vispirms jāievada frāze (`TEST_PHRASE`). Ierīce to atceras 30 dienas. Jauna frāze izraksta visas ierīces. Pēc 10 nepareiziem mēģinājumiem no vienas adreses ieeja apstājas uz 10 minūtēm.
- **Dati:** katrai videi ir sava adrese, tāpēc pārlūka dati ir atsevišķi. Servera datubāzes nav.
- **Limiti:** testa vidē katrs fails ir Worker pieprasījums (bezmaksas plānā 100 000 dienā, kopā ar pārējiem konta Workers). Publiskajā vidē statiskie faili netiek skaitīti.
- **Ja limits sasniegts:** testa vide uz visām adresēm atbild `429`, lapā „Error 1027 … the owner has reached their plan limits”; publiskā vide turpina darboties. Limits atjaunojas 00:00 UTC. Tā notika 2026-12-24 (PR 18 pārbaudes žurnāls, 17:51 UTC). Kurš Worker vai kāda plūsma limitu iztērēja, redzams tikai Cloudflare panelī: Workers & Pages → pārskats → Requests un katra Worker sadaļa Metrics. `cloudflare/smoke.cjs` negaidītu atbildi izraksta žurnālā.

Ja atvērti vairāki PR, testa vide rāda to, kura „Testa vide” darbs beidzies pēdējais. Kura versija tur ir, redzams lapas apakšā („TESTA VIDE · TEST · versija · commit”).

## GitHub Secrets

Repozitorija [Settings → Secrets and variables → Actions](https://github.com/cadet-tools/DrayRay/settings/secrets/actions):

| Secret | Vērtība |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Custom token ar vienu atļauju **Account · Workers Scripts · Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | CADET konta ID |
| `TEST_PHRASE` | testa vides frāze, vismaz 12 zīmes |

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
node cloudflare/build-test.cjs && node demo/build.cjs _site
npx wrangler@4.177.0 dev -c cloudflare/wrangler.test.json --var TEST_PHRASE:vietēja-pārbaude
```
