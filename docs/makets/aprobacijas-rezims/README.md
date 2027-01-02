# Integrētais aprobācijas režīms (P16–P25)

Stāvoklis 31.12.2026.: **testa vidē** (0.74.0, būve no `3a976c2`; pilnais komplekts uz `c578ef9`), automātiski pārbaudīts ar imitāciju, saglabāšana pārbaudīta dzīvajā CONTROL ar versiju 0.0.0, testa vidē tiešsaistē pārbaudīta tikai īpašnieka ieejas gatavība un skati. **Nav** publicēts; īpašnieks nav aprobējis (AP-133); īsts telefons un divi īsti monitori nav pārbaudīti. Skaitīšana un datu glabāšana: [CONTROL un aprobācija](../../nodosana/CONTROL_UN_APROBACIJA.md).

## Kā to lieto īpašnieks

1. Testa vides augšējā joslā ieslēdz **Aprobācija**. Panelis atveras **atsevišķā pārlūka logā**; to var pārvilkt uz otru monitoru. DRYRAY logs nemainās.
2. Pirmajā reizē ierīcē ievada savu īpašnieka frāzi (testa vides frāze neder).
3. **Pēc kārtas** ved cauri visiem soļiem; **Šī sadaļa** seko tam, kas atvērts DRYRAY; **Pārskats** rāda progresu, defektus un vēsturi.
4. Dari soli DRYRAY logā. Panelis pats parāda, ko programma konstatēja, un prasa vērtējumu: **Darbojas** vai **Nedarbojas**. „Cits rezultāts”: atlikt, nav skaidrs, nevar pārbaudīt, neattiecas.
5. **Ziņot par problēmu** var jebkurā brīdī; attēlu pievieno kā failu, ielīmē vai datorā uzņem no DRYRAY loga.
6. **Pārtraukt**, slēdzis vai loga aizvēršana: vieta un iesāktais paliek. Ieslēdzot vēlreiz, turpina no turienes, arī citā ierīcē.
7. Telefonā panelis ir otra cilne: slēdzis augšējā joslā pāriet uz to, poga **Uz DRYRAY** ved atpakaļ.

## Izskats

| Skats | Attēls |
|---|---|
| Dators: DRYRAY ar slēdzi, panelis, treniņš | [1](panelis-dators-dryray.png), [2](panelis-dators-solis.png), [3](panelis-dators-trenins.png) |
| Otrs monitors: pārskats platā logā | [pārskats](panelis-otrs-monitors-parskats.png) |
| Planšete | [solis](panelis-plansete-solis.png) |
| Telefons: DRYRAY, solis, ziņot, pārskats | [1](panelis-telefons-dryray.png), [2](panelis-telefons-solis.png), [3](panelis-telefons-zinot.png), [4](panelis-telefons-parskats.png) |

## Uzbūve

- Programmas logs: `aprobacija/start.js` (tikai testa būvē, to pieliek `cloudflare/build-test.cjs`) un `riks.js` pieliek slēdzi; `watch.js` vēro sadaļu, tehniskos kritērijus un kļūdas. Programmas kods (`app/`) nav mainīts, publiskajā būvē nekā no tā nav. Rāmja vairs nav.
- Paneļa logs: `aprobacija/panelis.html`, `panel.js`, tajā pašā testa vides adresē. Tā nav atsevišķa vide vai atsevišķa uzskaite.
- **Sinhronizācija** (`saite.js`): abi logi lieto pārlūka krātuvi (`aprobacija.*`). Otrā logā maiņa pienāk uzreiz; telefonā, kur fona cilne guļ, notikumi sagaida un tiek nolasīti pēc pārslēgšanās. Katrs notikums ir savs ieraksts, ko panelis nolasa un izdzēš.
- **DRYRAY dizains:** programmas logā ir tikai slēdzis. Pārbaude salīdzina visu elementu vietu un izmēru ar slēdzi un bez tā trijos platumos; augšējā joslā pārējo pogu izmērs nemainās, tikai vieta blakus slēdzim.
- **Notikums nav apstiprinājums:** tehniski konstatēto saglabā atsevišķi (`tech`), procentus tas nemaina; soli apstiprina tikai īpašnieka poga.
- `store.js`: rinda ierīcē (IndexedDB), sūta pa vienam; `texts.js`: LV un EN; aprēķins `progress/soli.js` (tas pats CONTROL).
- Dalībnieka telefons, kas atver pievienošanās saiti, slēdzi nesaņem.
- Soļu apraksti: `progress/data.json` `modules[]` un `steps[]`. Jaunu soli pievieno tur un versijas `approvals[].checks`; `progress/check.cjs` pārbauda, vai nekas netrūkst.

## Ko programma pieraksta un ko ne

Pieraksta: atvērtās sadaļas maiņu, tehniskā kritērija izpildi, savienojuma zudumu, pārlādēšanos, saglabāšanas reižu skaitu (tikai skaitu), programmas kļūdu, neielādētu failu un apstāšanos ilgāk par 8 s. Kļūdas tekstam izņem adrešu parametrus, savienojuma kodus, e-pastus, pēdiņās likto un garas virknes. Neieraksta ievades laukus, attēlu, skaņu vai ekrānu; izslēgtā režīmā nepieraksta neko.

## Pēc jaunas versijas (P23)

- Agrākie rezultāti paliek pie savas versijas. `node progress/atkartot.cjs <vecais commit>` parāda, kuru moduļu soļus izmaiņas skar; izstrādātājs vajadzīgos ieraksta jaunās versijas `approvals[].checks`, un tie kļūst „Jāpārbauda atkārtoti”. Pārējie paliek apstiprināti.
- Atvērta lapa pati nepārlādējas: panelis paziņo par jauno versiju, brīdi izvēlas īpašnieks.
- Izvietošana (`cloudflare/sesija.cjs`) apstājas, ja pēdējās 30 minūtēs ir nepabeigta sesija; apzināti turpina ar `[sesija-ok]`.

## Kas vēl jāizdara

1. Izdarīts 30.12.: īpašnieks pievienoja `APROBACIJA_PHRASE` un atļāva izvietot testa vidē un CONTROL.
2. Izdarīts 31.12.: izvietots abās vietās, saglabāšanas cikls izturēts.
3. **Īpašnieks:** divi monitori, iPhone vai Android (AP-133).

Zināmas robežas: telefonā, pārejot uz paneļa cilni, pārlūks var apturēt DRYRAY kameru, tāpēc sēriju vispirms pabeidz un tad vērtē (datorā abi logi strādā vienlaikus); telefona pārlūks pats ekrānu neuzņem, attēlu pievieno kā failu; pārlūks jaunu logu var atvērt tikai tajā pašā monitorā, uz otru to pārvelk ar roku; ja ierīces krātuve ir liegta, slēdža nav.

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

`cd tests/audits && CHROME=<pārlūks> node visi.cjs aprobacijas-rezims` (gaita, divi logi, bezsaiste, kļūdas, skati un DRYRAY izkārtojums, publiskā būve). Attēli: `ATTELI=<mape> node aprobacijas-rezims.cjs 8111 skati`.

## Pirmais makets (vēsturisks, 30.12.)

Īpašnieks lūdza precizēt: slēdzis augšējā joslā arī telefonā, bez pārlādes, darbs pa sadaļām. Vēlāk (22:10 un 22:11 UTC): panelis atsevišķā logā un darbs ar diviem monitoriem. Tāpēc zemāk redzamais vairs nav spēkā.

| Skats | Dators | Telefons |
|---|---|---|
| Režīms izslēgts, slēdzis | [1](dators-1-izslegts.png) (galvenē) | [1](telefons-1-izvelne.png) (izvēlnē) |
| Pārbaudes solis | [2](dators-2-solis.png), treniņā [4](dators-4-trenins.png) | sakļauts [2](telefons-2-saklauts.png), atvērts [3](telefons-3-solis.png) |
| Ziņot par problēmu | [3](dators-3-zinot.png) | [4](telefons-4-zinot.png) |
| Pārskats | [5](dators-5-parskats.png) | [5](telefons-5-parskats.png) |

Atkārtot: `node docs/makets/aprobacijas-rezims/uznem.cjs /tmp/site 8123`.
