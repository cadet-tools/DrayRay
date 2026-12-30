# Makets: integrētais aprobācijas režīms (P16)

Uzņemts ap īsto testa versiju 0.74.0 (dators 1366×768, telefons 390×844, imitēta kamera). Skaitļi, soļi un moduļi ir no `progress/data.json`; problēmas teksts un „konstatēts” rindas ir paraugs. Nekas netiek saglabāts. Statuss: **gaida īpašnieka vērtējumu**.

| Skats | Dators | Telefons |
|---|---|---|
| Režīms izslēgts, slēdzis | [1](dators-1-izslegts.png) (galvenē) | [1](telefons-1-izvelne.png) (izvēlnē) |
| Pārbaudes solis | [2](dators-2-solis.png), treniņā [4](dators-4-trenins.png) | sakļauts [2](telefons-2-saklauts.png), atvērts [3](telefons-3-solis.png) |
| Ziņot par problēmu | [3](dators-3-zinot.png) | [4](telefons-4-zinot.png) |
| Pārskats | [5](dators-5-parskats.png) | [5](telefons-5-parskats.png) |

## Uzbūves priekšlikums

Aprobācijas lapa ir atsevišķa un programmu rāda sevī (iframe, tā pati adrese). Iemesli: programmas kods un izkārtojums nemainās (P24), panelis paliek lietojams arī tad, kad programmā atvērts modāls logs, un šaurākā vietā programma pārkārtojas pati. Slēdzi un lapu pieliek tikai testa vides būve (`cloudflare/build-test.cjs`); publiskajā būvē to nav.

Zināmās robežas, kas jāpārbauda būvējot: slēdzis programmu ielādē no jauna, tāpēc notiekošas sērijas laikā jābrīdina; kamera un pilnekrāns iframe iekšā ar īstu iPhone un Android; ekrānuzņēmumu telefonā pievieno kā failu, jo pārlūks pats ekrānu nenofotografē.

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

## Atkārtot attēlus

`node cloudflare/build-test.cjs /tmp/site`, serveris `/tmp/site` uz 8123, tad `CHROME=<pārlūks> node docs/makets/aprobacijas-rezims/uznem.cjs /tmp/site 8123`.
