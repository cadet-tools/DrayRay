# DRYRAY versiju vēsture un numerācija

## Aktīvā versija

Testa vidē: **0.90.0**. Publiskajā vidē un `main`: **0.49.3** (02.01.2027.). Šis fails ar 0.52.0 vairs netiek papildināts; visas versijas ir [CHANGELOG](../CHANGELOG.md).

## 0.52.0

**0.52.0** Vairāki mērķi vienai personai; individuālā treniņa izslēgtie laukumi un izvēļu saglabāšana.

## 0.51.0

**0.51.0** Tveršanas zona ar brīvi velkamiem stūriem, izslēgtie laukumi, loga slēdži un skata poga.

## 0.50.0

**0.50.0** Zars „trāpījumi ap mērķi” (slēdzis „Tvert ap mērķi”) uz 0.49.2 pamata.

## 0.49.2

**0.49.2** Brīdinājuma poga pie neaktīvas „Uz treniņu”. Publicēta 28.12.2026.

## 0.49.1

**0.49.1** Zem neaktīvas pogas „Uz treniņu” redzams iemesls. Testa vidē (PR #33).

## 0.49.0

**0.49.0** Jāņa piezīmes pēc 0.48.0: „Turpināt” pozīcijā, pogas telefonā, milimetri analīzē. Testa vidē (PR #33) kopš 28.12.

## 0.48.0

**0.48.0** Jāņa piezīmes pēc 0.47.0: telefonu logs, B06, B09. Zarā `claude/project-thread-r9jpnf`, testa vidē vēl nav.

## 0.47.0

**0.47.0** QR skeneris, apmācības interaktivitāte un Claude funkcionālie punkti testa vidē (PR #33) no zara `codex/dizaina-audits`. Publiskā vide nemainīta.

## 0.46.2

**0.46.2** apmācības pārstrāde un QR galvene. Tikai PR #33 testa vide.

## Iepriekšējā versija

**0.46.1** praktiskās aprobācijas labojumi darba zarā `codex/dizaina-audits`. PR #33 paredzēts tikai 0.46.1 testa izvietošanai. Iepriekšējā testa būve `c580cb9` atjaunojama no `atjaunosana-v0.46.0` (`27f38f2`). PR #32 un #33 nav apvienoti. Atjaunošanas zars `atjaunosana-v0.45.0` saglabāts (`759bc00`). Zarā `main` un publiskajā vidē ir **0.28.0**. Izstrāde notiek mapē `app/`; numuru rāda kājene. Versijas pēc 0.24.1 aprakstītas [izmaiņu žurnālā](../CHANGELOG.md), atsevišķu zaru numuri un to konflikti [plāna sadaļā „Zari un PR”](DRYRAY_PLANS.md#zari-un-pr).

Atjaunošanas punkti: `main` ieraksts `52cf93d` (0.19.0), `4e19616` (0.18.0), `240e7fb` (0.17.0, Jāņa apstiprināta), `fd45780` (0.16.0, Jāņa apstiprināta), `e71e888` (0.15.0, Jāņa apstiprināta), `6a39011` (0.14.0, apstiprinātais dizains), zars `atjaunosana-v0.13.0` (pirms saskarnes maiņas) un `audits-sakumstavoklis-2026-12-22` (neskarta D3).

## Attīstības secība

Laiki ir pēc Latvijas laika, no failu saglabāšanas datumiem. Vēsturisko mapju saturs un nosaukumi nav mainīti; vienotais numurs ir tikai apzīmējums šajā tabulā.

| Numurs | ID | Saglabāts | Sākotnējā mape vai fails | Jāņa secībā | Kas mainījās |
|---|---|---|---|---|---|
| 0.1.0 | P0 | 2025-11-02 | `index.html` | nav minēta | CADET.LV ekrāna spēle |
| 0.2.0 | P1 | 2026-06-07 17:33 | `jaunais/lazertesteris.html` | nav minēta | Punkta detekcijas testeris |
| 0.3.0 | P2 | 2026-06-07 17:34 | `jaunais/treninsapp.html` | „sākuma fails” | Viens šāvējs, manuāla kalibrācija |
| 0.4.0 | P3 | 2026-06-07 18:20 | `jaunais/clode gala versija/laserrange` | LaserRange | 1–4 šāvēji, balss komandas |
| 0.5.0 | P4 | 2026-06-07 18:30 | `jaunais/darbinams uz cursor/…_node_start` | Node Start | P2 sadalīts moduļos, ArUco, Node serveris |
| 0.6.0 | V2 | 2026-06-10 12:58 | `jaunais/cursor v2/…/shooting-simulator-aruco_v2` | Cursor V2/V3 | 1–4 šāvēji un kameras, katalogs, maska, jauns detektors |
| 0.7.0 | V3 | 2026-06-10 21:56 | `uzlabota kameru darbība IR/…_v3_IR` | IR V3 | IR kameras profils |
| 0.8.0 | V4 | 2026-06-10 22:18 | `…_v4_IR` | IR V4 | IR ekspozīcijas slīdnis vada sensoru |
| 0.9.0 | V5 | 2026-06-10 22:35 | `…_v5_IR` | IR V5 | IR kanāla izvēle |
| 0.10.0 | D1 | 2026-06-14 | `DRYRAY_SIMULATOR.zip` | nav minēta atsevišķi | Pirmais DRY RAY dizains, LV/EN |
| 0.11.0 | D2 | 2026-06-14 23:15 | `DRYRAY_SIMULATOR (1)` | DRYRAY_SIMULATOR | Šūnu izvēlne |
| 0.12.0 | D3 | 2026-06-15 00:01 | `DRYRAY_SIMULATOR_izvelne_fix_20260614` | izvelne_fix_20260614 | Izvēlnes izkārtojuma labojums |
| 0.13.0 | – | 2026-12-22 | `app/` | – | Pirmā versija ar Git vēsturi |
| 0.14.0 | – | 2026-12-22 | `app/` | – | Jauna saskarne; Jāņa apstiprināts dizains |
| 0.15.0 | – | 2026-12-22 | `app/` | – | Stabilitāte, pieejamība, automātiski testi |
| 0.16.0 | – | 2026-12-22 | `app/` | – | Izglītības režīms, režīmu izvēle, autortiesības |
| 0.17.0 | – | 2026-12-23 | `app/` | – | Aktivitāšu bibliotēka un redaktors |
| 0.18.0 | – | 2026-12-23 | `app/` | – | Produkta platforma |
| 0.19.0 | – | 2026-12-23 | `app/` | – | Uztveršanas dzinējs atsevišķi |
| 0.20.0 | – | 2026-12-23 | `app/` | – | Jauna saskarne un nosaukums DRYRAY, skat. [izmaiņu žurnālu](../CHANGELOG.md) |
| 0.20.1 | – | 2026-12-23 | `app/` | – | Saskarnes labojumi pēc manuālās pārbaudes, skat. [izmaiņu žurnālu](../CHANGELOG.md) |
| 0.20.2 | – | 2026-12-23 | `app/` | – | Cloudflare testa un publiskā vide, skat. [izmaiņu žurnālu](../CHANGELOG.md) |
| 0.21.0 | – | 2026-12-23 | `app/` | – | Konta, datu, privātuma un licencēšanas pamati (04. posma daļa) |
| 0.21.1 | – | 2026-12-23 | `app/` | – | 02. posma labojumi: kameras skats, kameras izvēle, melns attēls, BOOT |
| 0.21.2 | – | 2026-12-23 | `app/` | – | Jāņa praktiskās pārbaudes (web kamera) saskarnes labojumi |
| 0.21.3 | – | 2026-12-23 | `app/` | – | Telefona skati, grupas rezultāta animācija, sākuma šūnas krāsa |
| **0.24.1** | – | 2026-12-24 | `app/` | – | Vēsture bez 200 ierakstu limita, CSV eksports |
| 0.24.0 | – | 2026-12-24 | `app/` | – | Posma 03.a savienojuma slānis |
| 0.23.2 | – | 2026-12-24 | `app/` | – | „Instruktors” pārsaukts par „vadītāju” |
| 0.23.1 | – | 2026-12-24 | `app/` | – | Nodarbībā obligāts vārds un uzvārds, vienota galvene, rezultāta atskaņošanas labojums |
| 0.23.0 | – | 2026-12-24 | `app/` | – | Vēstures grafiki un atskaņošana, instruktora grupas, viltus šāvienu aizsargs |
| 0.22.0 | – | 2026-12-24 | `app/` | – | Sēriju vēsture ierīcē, dalībnieku tabula, distance, „Pielāgojas…” |
| 0.21.7 | – | 2026-12-24 | `app/` | – | Telefons: vairāki dalībnieki vienā skatā, ekrāni guļus, iekrāsoti trāpītie gredzeni |
| 0.21.6 | – | 2026-12-24 | `app/` | – | Sarkanā lāzera uztveršana uz gaiša fona (izmēģinājums, izslēdzams) |
| 0.21.5 | – | 2026-12-24 | `app/` | – | Telefona pārbaudes labojumi: kalibrēšanas piedāvājums, kustības paziņojums, sarkanais lāzers pēc noklusējuma, telefona rezultāts un vide |
| 0.21.4 | – | 2026-12-23 | `app/` | – | Uztveršana: auto kalibrācijas fons (K4), ekspozīcijas slīdnis, pārkalibrēšana pēc kustības |

P3 un P4 ir divi atsevišķi virzieni no vienas dienas: P4 mapē ir P2 fails (`original_treninsapp.html`, saturs identisks), nevis P3 kods. Tālākā līnija turpinās no P4.

## Cursor sarunas

Pēc Jāņa sniegtās informācijas saglabātas četras sarunas, visas par V2 mapi. Pārējām versijām sarunu un Git vēstures nav.

| Kad (2026) | Tēma | Ko mainīja |
|---|---|---|
| 7. jūn. 19:04 – 8. jūn. | Kameras un mērķi | 1–4 šāvēji un kameras, ArUco ID 10–160, drukas ģenerators, maska |
| līdz 10. jūn. 01:09 | Katalogs un lāzers | Rezultātu katalogs, Stop, signāli, trases, piešaušana, ekspozīcija, stabila detektēšana |
| 10. jūn. ap 01:32 | Dizaina salabošana | Fonti, šāvienu skaita lauks, maska tikai uz mērķa |
| 10. jūn. ap 16:33 | Kataloga atjaunošana | Kataloga CSS, trases pēc reģistrēšanas, sarkana Stop poga; 850 nm IR tikai apspriests |

## Salīdzinājums ar auditu

Secība **sakrīt**. Mapes salīdzinātas ar `legacy/` pēc SHA-256, un katra atbilst savam ID.

Apstiprināts failos:

- `laser.js` ir baits baitā vienāds no V2 līdz D3 (17 487 baiti). Tāpēc detekcijas kļūdas ir kopīgas visām šīm versijām.
- D3 `shooter.js` ir par 58 baitiem lielāks nekā D2.
- V2–V5 README visur sauc sevi par „v3”, tāpēc README numurs versiju neidentificē.

Precizējumi:

- **Papildu versijas auditā:** P0, P1, P2 un D1. D1 bija tikai ZIP failā.
- **IR profils (780 nm, ELP OV9281) parādās jau V3**, nevis V5. V5 pievieno IR kanāla izvēli.
- **D2 un D3 atšķiras ne tikai ar `shooter.js`**, bet arī ar `app.css` un `index.html`; tur ir pats izvēlnes labojums.
- **V2 pabeigšanas laiks nav pilnīgi skaidrs.** CSS un HTML pēdējoreiz saglabāti 10. jūnijā 12:58, lai gan ceturtā saruna minēta ap 16:33. `laser.js` datums 11. jūnijā 00:01 ir vēlāks par V5, bet saturs ir tas pats.

**0.32.0 (2026-12-25):** trāpījumi ap mērķi (slēdzis „Tvert ap mērķi”). Atsevišķā zarā paralēli 03. posma 0.29.0–0.31.1.

## Numerācijas kārtība

Formāts ir `GALVENAIS.VIDĒJAIS.LABOJUMS`:

- **0.x.0**: jauna funkcija vai pabeigts posms pirms fiziskās apstiprināšanas.
- **0.x.y**: tikai kļūdu labojumi.
- **1.0.0**: pirmā pamatversija, kas izturējusi fiziskās pārbaudes ar Jāņa līdzdalību.

Mainot versiju:

1. Maina numuru `app/src/version.js`, `app/package.json`, `app/package-lock.json` un `README.md`.
2. Pievieno ierakstu `CHANGELOG.md` augšā.
3. Palaiž `node tests/audits/versija.cjs`; tas pārbauda, vai numuri sakrīt.
4. Jaunas mapju kopijas ar versiju nosaukumos vairs neveido. Vēsturi glabā Git.
