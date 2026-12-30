# Integrētais aprobācijas režīms (P16–P25)

Stāvoklis 30.12.2026.: **uzbūvēts un automātiski pārbaudīts ar imitāciju** (zars `claude/project-thread-fyarxz`). **Nav** testa vidē, nav publicēts, īpašnieks nav aprobējis, uz īsta telefona nav pārbaudīts. Skaitīšana un datu glabāšana: [CONTROL un aprobācija](../../nodosana/CONTROL_UN_APROBACIJA.md).

## Kā to lieto īpašnieks

1. Testa vides augšējā joslā ieslēdz **Aprobācija**. Pirmajā reizē ierīcē ievada savu īpašnieka frāzi (testa vides frāze neder).
2. **Pēc kārtas** ved cauri visiem soļiem; **Šī sadaļa** rāda tikai atvērtās sadaļas pārbaudes; moduli var izvēlēties sarakstā.
3. Izdara, kas rakstīts, un spiež **Darbojas** vai **Nedarbojas**. „Cits rezultāts”: atlikt, nav skaidrs, nevar pārbaudīt, neattiecas.
4. **Ziņot par problēmu** var jebkurā brīdī; attēlu pievieno kā failu, ielīmē vai datorā uzņem ar pogu.
5. Izslēdzot slēdzi, vieta un iesāktais teksts paliek. Turpināt var arī citā ierīcē.

## Izskats

| Skats | Attēls |
|---|---|
| Dators: solis, pārskats, treniņš | [1](panelis-dators-solis.png), [2](panelis-dators-parskats.png), [3](panelis-dators-trenins.png) |
| Planšete | [solis](panelis-plansete-solis.png) |
| Telefons: sakļauts, solis, ziņot, pārskats | [1](panelis-telefons-saklauts.png), [2](panelis-telefons-solis.png), [3](panelis-telefons-zinot.png), [4](panelis-telefons-parskats.png) |

## Uzbūve

- `aprobacija/start.js` (tikai testa būvē, to pieliek `cloudflare/build-test.cjs`) tajā pašā adresē izveido apvalku: programma visā logā, blakus vieta panelim. Slēdzi augšējā joslā ieliek `panel.js`. Programmas kods (`app/`) nav mainīts, publiskajā būvē nekā no tā nav.
- **Bez pārlādes (A17).** Apvalks ir jau no lapas atvēršanas, tāpēc ieslēgšana un izslēgšana tikai maina laukuma platumu; kamera, sērija un ievadītais paliek.
- **Kāpēc programma ir rāmī tajā pašā adresē.** Salīdzināts ar paneļa ielikšanu pašā programmas lapā: programmai ir 34 modālie logi, un katrs no tiem paneli padarītu nelietojamu; ap 80 izkārtojuma noteikumi skatās uz visa loga platumu, tāpēc blakus panelim programma nesakārtotos. Rāmis abus atrisina, programmu nemainot. Lietotājam tas nav redzams.
- Dalībnieka telefons, kas atver pievienošanās saiti, apvalku un slēdzi nesaņem.
- `store.js`: rinda ierīcē (IndexedDB), sūta pa vienam; `watch.js`: sadaļa, tehniskie kritēriji, kļūdas; `texts.js`: LV un EN; aprēķins `progress/soli.js` (tas pats CONTROL).
- Soļu apraksti: `progress/data.json` `modules[]` un `steps[]`. Jaunu soli pievieno tur un versijas `approvals[].checks`; `progress/check.cjs` pārbauda, vai nekas netrūkst.

## Ko programma pieraksta un ko ne

Pieraksta: atvērtās sadaļas maiņu, tehniskā kritērija izpildi, savienojuma zudumu, pārlādēšanos, saglabāšanas reižu skaitu (tikai skaitu), programmas kļūdu, neielādētu failu un apstāšanos ilgāk par 8 s. Kļūdas tekstam izņem adrešu parametrus, savienojuma kodus, e-pastus, pēdiņās likto un garas virknes. Neieraksta ievades laukus, attēlu, skaņu vai ekrānu; izslēgtā režīmā nepieraksta neko.

## Pēc jaunas versijas (P23)

- Agrākie rezultāti paliek pie savas versijas. `node progress/atkartot.cjs <vecais commit>` parāda, kuru moduļu soļus izmaiņas skar; izstrādātājs vajadzīgos ieraksta jaunās versijas `approvals[].checks`, un tie kļūst „Jāpārbauda atkārtoti”. Pārējie paliek apstiprināti.
- Atvērta lapa pati nepārlādējas: panelis paziņo par jauno versiju, brīdi izvēlas īpašnieks.
- Izvietošana (`cloudflare/sesija.cjs`) apstājas, ja pēdējās 30 minūtēs ir nepabeigta sesija; apzināti turpina ar `[sesija-ok]`.

## Kas vēl jāizdara

1. **Īpašnieks** GitHub pievieno secret `APROBACIJA_PHRASE`: sava frāze, vismaz 12 zīmes, ne tā pati, kas testa videi. Sarunā to neraksta.
2. **Īpašnieks** atļauj izvietot testa vidē un CONTROL.
3. Pēc izvietošanas: īsta saglabāšana privātajā repozitorijā, iPhone un Android (kamera, pilnekrāns, apakšējā josla).

Zināmas robežas: telefona pārlūks pats ekrānu neuzņem, tāpēc attēlu pievieno kā failu; pilnekrāna režīmā panelis nav redzams; ja ierīces krātuve ir liegta, nenosūtītais paliek tikai līdz lapas aizvēršanai.

## Inventārs: ko izmanto atkārtoti

| Vajadzība | Esošais | Kas jāpieliek |
|---|---|---|
| Rezultāti, komentāri, attēli, vēsture, 409 aizsardzība | `control/aprobacija.mjs`, `cadet-tools/dryray-aprobacija` | tas pats ceļš testa vides serverī; atslēga `APROBACIJA_GITHUB_TOKEN` testa izvietošanā (secret jau ir) |
| Rezultātu veidi | `none ok fail unclear again na` | `later` (atlikts), `blocked`; tehniskais rezultāts atsevišķi no īpašnieka vērtējuma |
| Soļi, prasības, defekti, versijas | `progress/data.json` | modulis ([priekšlikums](moduli.json)), sadaļa, `todo` un `expect` visiem soļiem, angļu teksts |
| Melnraksti bez savienojuma, attēlu samazināšana | `progress/page.js` | kopīgs modulis abām lapām |
| Atzīmēšana uz attēla | `progress/annotate.js` | – |
| Piekļuve | testa vides frāze (`cloudflare/worker.mjs`), tā pati, kas CONTROL | – |
| Jauni defekti | `data.json` `bugs[]` ir publiskā repozitorijā | īpašnieka un automātiskos ierakstus glabā privāti un CONTROL rāda kopā ar esošajiem |
| Izskats | `app/css/app.css` | `makets.css` ir sākums |

## Pārbaudes un attēli

`cd tests/audits && CHROME=<pārlūks> node visi.cjs aprobacijas-rezims` (gaita, bezsaiste, kļūdas, skati, publiskā būve). Attēli: `ATTELI=<mape> node aprobacijas-rezims.cjs 8111 skati`.

## Pirmais makets (vēsturisks, 30.12.)

Īpašnieks lūdza precizēt: slēdzis augšējā joslā arī telefonā, bez pārlādes, darbs pa sadaļām. Tāpēc zemāk redzamais vairs nav spēkā.

| Skats | Dators | Telefons |
|---|---|---|
| Režīms izslēgts, slēdzis | [1](dators-1-izslegts.png) (galvenē) | [1](telefons-1-izvelne.png) (izvēlnē) |
| Pārbaudes solis | [2](dators-2-solis.png), treniņā [4](dators-4-trenins.png) | sakļauts [2](telefons-2-saklauts.png), atvērts [3](telefons-3-solis.png) |
| Ziņot par problēmu | [3](dators-3-zinot.png) | [4](telefons-4-zinot.png) |
| Pārskats | [5](dators-5-parskats.png) | [5](telefons-5-parskats.png) |

Atkārtot: `node docs/makets/aprobacijas-rezims/uznem.cjs /tmp/site 8123`.
