# Sāc šeit: DRYRAY pārņemšana

Šis ir viens sākumpunkts jebkuram īpašnieka autorizētam AI aģentam (Claude jebkurā kontā, Codex vai citam) vai cilvēkam, neatkarīgi no tā, kurš strādājis iepriekš. Tas der arī iepriekšējam izstrādātājam, kas atgriežas pēc pārtraukuma. Pašlaik paredzētais nākamais izstrādātājs ir Outland Claude konts; tas nav vienīgais iespējamais. Sarunu vēsture nav vajadzīga. Sastādīts 29.12.2026., papildināts 30.12.2026. Ja pārņem pēc nodošanas uzdevuma P01–P15, vispirms atver [tā stāvokli](nodosana/STATUSS.md).

**DRYRAY** (CADET.LV) ir pārlūkā darbināms lāzera šaušanas treniņu simulators: kamera atrod drukātu mērķi un lāzera punktu, programma skaita punktus. Autors un īpašnieks: Jānis Eglis. Repozitorijs `cadet-tools/DrayRay` ir **publisks**: tajā neliek atslēgas, frāzes, dalībnieku datus un privātas detaļas.

## Īsās atbildes

| Jautājums | Atbilde (30.12.2026.) |
|---|---|
| 1. Mērķis un uzbūve | lāzera treniņu simulators pārlūkā; `app/` programma, `progress/` un `control/` panelis, `starpnieks/` savienošana, `cloudflare/` izvietošana, `tests/audits/` pārbaudes, `legacy/` vēsture |
| 2. Publiskā versija | 0.49.3 (`main`, commit `dc7840d`) |
| 3. Testa versija | 0.74.0 (zars `r9jpnf`, PR 34) |
| 4. CONTROL versija | 1.4.0 |
| 5. Jaunākais kods | `claude/project-thread-r9jpnf`; `bpo023` satur to pašu programmas kodu |
| 6. Spēkā esošā dokumentācija | `claude/project-thread-bpo023` |
| 7. CONTROL un tā dati | `claude/project-thread-v2vjrk` |
| 8. Nepabeigts darbs zaros | `mwjxn4-03f` (bez interneta); PR 40, 29, 28 atvērti, saturs jau `r9jpnf`; pārējais [zaru kartē](nodosana/ZARI.md) |
| 9. Gaida testa vidi | rinda ir tukša |
| 10. Gaida aprobāciju | visas testa versijas 0.55.0–0.74.0 ([aprobācijas plāns](nodosana/APROBACIJAS_PLANS.md)) |
| 11. Defekti, kas gaida labojumu | B-02 (labojumā), B-04, K1, K2, K3, K5, K6, K17; vēl 19 gaida atkārtotu pārbaudi |
| 12. Gaida īpašnieka lēmumu | cenas un juridiskā persona (L1, atlikts); 3 pretrunas [īpašnieka lēmumos](nodosana/IPASNIEKA_LEMUMI.md) |
| 13. Vajadzīgās piekļuves | 7. sadaļa |
| 14. Testi un izvietošana | 6. sadaļa |
| 15. Iepriekšējas versijas atjaunošana | 8. sadaļa |

## Kurš avots ir noteicošais

| Informācija | Avots |
|---|---|
| Darba noteikumi | [AGENTS.md](../AGENTS.md) |
| Īpašnieka lēmumi | jaunākais Jāņa vārds; tad [DRYRAY_DECISIONS](DRYRAY_DECISIONS.md) un [IPASNIEKA_LEMUMI](nodosana/IPASNIEKA_LEMUMI.md) |
| Prasības un to formulējumi | [prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs) un [uzdevumi/](uzdevumi/) |
| Prasību, darbu, defektu statusi | `progress/data.json` zarā `v2vjrk`; [funkciju reģistrs](nodosana/FUNKCIJU_REGISTRS.md) ir tā izraksts |
| Aprobācijas atzīmes | privātais `cadet-tools/dryray-aprobacija`, `aprobacija/` |
| Kas ir testa vidē | CI izvietošanas darbs un zīme testa vidē, ne commit ziņa |
| Versiju saturs | [CHANGELOG](../CHANGELOG.md) zarā `r9jpnf` |

## 1. Pirmie soļi

1. Izlasi [AGENTS.md](../AGENTS.md) (vienīgais noteikumu fails). Atgriežoties pēc pārtraukuma, nepaļaujies uz savu atmiņu vai veco sarunu: vispirms skaties, ko pa to laiku izdarījuši citi.
2. Ņem jaunāko kodu no zara `claude/project-thread-r9jpnf` (testa vide), **nevis no `main`** (tur ir vecāka, publicētā versija).
3. Pārbaudi dzīvo stāvokli, jo šis fails noveco: `git fetch --all`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34), [HANDOFF zarā r9jpnf](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-r9jpnf/docs/HANDOFF.md), [data.json zarā v2vjrk](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/data.json) (`versions`, `ask`, `decisions`, `approvals`, `bugs`).
4. Ja atšķiras, pareizs ir repozitorijs un jaunākais Jāņa lēmums.
5. Pirms maini programmu, pajautā Jānim, ar ko turpināt (skat. 5. sadaļu). Neapstiprinātas idejas (NA01–NA27) nebūvē.

## 2. Kur kas ir

| Zars (`claude/project-thread-…`) | Kas tajā ir | Kas notiek, ja tajā raksta |
|---|---|---|
| `main` | publiskā programma 0.49.3 | push vai apvienošana **publicē publisko vidi** |
| `r9jpnf` (PR 34, melnraksts) | apvienotā testa versija 0.74.0; jaunākais kods | push **pārraksta testa vidi** |
| `v2vjrk` | DRYRAY CONTROL un progresa dati | koda push izvieto CONTROL; `data.json` maiņa neko neizvieto |
| `bpo023` | spēkā esošā dokumentācija: `r9jpnf` kods + visu pavedienu dokumenti un [nodošanas mape](nodosana/STATUSS.md) | neko neizvieto, kamēr nav PR |
| `mwjxn4-03f` | darbs bez interneta, nepabeigts | vēlāk |
| `mwjxn4-041`, `codex/v0461-testi` | atcelts un aizstāts darbs | neņem |

Pārējie zari ir jau iekļauti vai vēsture. Zarus un PR nedzēš. PR 28, 29 un 40 ir atvērti, bet to saturs jau ir `r9jpnf`; neapvieno. Atjaunošanas zari sākas ar `atjaunosana-`; neskarta sākuma versija: `audits-sakumstavoklis-2026-12-22`.

| Vide | Adrese | Piekļuve |
|---|---|---|
| Testa | https://dryray-tests.cadet-latvia.workers.dev | frāze, tā ir Jānim |
| Publiskā | https://dryray.cadet-latvia.workers.dev | brīva |
| DRYRAY CONTROL (progress, aprobācija, kļūdas, lēmumi) | https://dryray-control.cadet-latvia.workers.dev | tā pati frāze |
| Aprobācijas atzīmes un attēli | privāts repozitorijs `cadet-tools/dryray-aprobacija`, mape `aprobacija/` | GitHub piekļuve |

## 3. Dokumentu karte

| Jautājums | Fails |
|---|---|
| Kāds ir produkts | [DRYRAY_PRODUKTS.md](DRYRAY_PRODUKTS.md) |
| Plāns, posmi, Jāņa prasību reģistrs, NA01–NA27 | [DRYRAY_PLANS.md](DRYRAY_PLANS.md), uzdevumi mapē [uzdevumi/](uzdevumi/) |
| Kas ir tagad | [HANDOFF.md](HANDOFF.md), [CHANGELOG](../CHANGELOG.md) |
| Pieņemtie lēmumi | [DRYRAY_DECISIONS.md](DRYRAY_DECISIONS.md) |
| Atvērtais, kļūdas K1–K6 | [DRYRAY_NEATRISINATIE.md](DRYRAY_NEATRISINATIE.md) |
| Uzbūve | [DRYRAY_ARCHITECTURE.md](DRYRAY_ARCHITECTURE.md), [dzinējs](../app/src/engine/README.md), [savienojums](../app/src/connect/README.md), [starpnieks](../starpnieks/README.md) |
| Dizains un ekrāni | [DRYRAY_DIZAINS.md](DRYRAY_DIZAINS.md), [DRYRAY_EKRANI.md](DRYRAY_EKRANI.md) |
| Testi, vides | [DRYRAY_TEST_PLAN.md](DRYRAY_TEST_PLAN.md), [DRYRAY_CLOUDFLARE.md](DRYRAY_CLOUDFLARE.md) |
| Lietotājam | [LIETOTAJA_INSTRUKCIJA.md](LIETOTAJA_INSTRUKCIJA.md), [USER_GUIDE.md](USER_GUIDE.md) |
| CONTROL un progresa dati | [control/README.md](../control/README.md), [progress/README.md](../progress/README.md), [nodošana](HANDOFF_CONTROL.md), [analīze](nodosana/CONTROL_UN_APROBACIJA.md) |
| Funkcijas, 1.0 apjoms, aprobācija, zari | [reģistrs](nodosana/FUNKCIJU_REGISTRS.md), [1.0](nodosana/PLANS_1_0.md), [aprobācijas plāns](nodosana/APROBACIJAS_PLANS.md), [zari](nodosana/ZARI.md) |

`docs/arhivs/` un vecāko versiju sadaļas dokumentu apakšā ir vēsture.

## 4. Stāvoklis 30.12.2026.

| Kas | Uzbūvēts | Automātiski pārbaudīts | Testa vidē | Publicēts | Jāņa praktiski apstiprināts |
|---|---|---|---|---|---|
| 0.49.3 (pamats ar īstu kameru) | jā | jā | jā | **jā** | daļēji (telefons, QR, savienojumi) |
| 0.50.0–0.74.0 (tveršana ap mērķi, vairākas kameras, 1–8 pozīcijas, vingrinājumi, Studio, projektors, „?”, ceļvedis) | jā | jā (tikai imitācija) | jā, 0.74.0 | nē | nē, gaida aprobāciju (atsevišķas daļas Jānis pamēģinājis) |

Ar īstu aprīkojumu nav pārbaudīts: global shutter kamera ar IR lāzeru, vairākas īstas kameras, projektors, drukātās un vadības lapas. Ar Logi C270 un sarkanu lāzeru pārbaudīts agrīnā versijā (0.21.x).

## 5. Atvērtie darbi

- **Gaida Jāni:** testa versiju aprobācija CONTROL panelī (arī ceļvedis 0.74.0); praktiskie testi ar IR aprīkojumu; Google OAuth klients (04. posmam); cenas, licences veids, juridiskā persona (atlikts).
- **Apstiprināts, nepabeigts:** [F01–F10](uzdevumi/14_rezimi_un_8_pozicijas.md) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md) (nākamais: scenārija atvēršana sagatavošanas skatā, ST02/ST08/ST10); ceļveža „Jaunums” atzīme; šāvienu īsa glabāšana telefonā, līdz dators apstiprina; balss komandas; vingrinājumi pār vairākām kamerām.
- **Vēlāk:** darbs bez interneta (03.f), plāna posmi 04, 06, 08–13. Trāpījumu reģistrācijas kļūdas K1, K2, K3, K5, K6 (11. posms).
- Publicēšana: tikai pēc Jāņa vārda; vispirms atjaunošanas zars no `main`. `main` commit ziņā `[tikai publiska]` publicē, neaiztiekot testa vidi.

## 6. Palaišana un pārbaude

```bash
cd app && npm start                 # http://localhost:8000
cd tests/audits && npm ci           # Node 22 un Chrome vai Chromium
CHROME=/ceļš/uz/chrome npm test     # viss komplekts, imitēta kamera; ilgi (CI limits 40 min)
node visi.cjs saskarne              # viena grupa
```

Kad pārbaudes un izvietošana notiek GitHub: [DRYRAY_CLOUDFLARE.md](DRYRAY_CLOUDFLARE.md). Zināmi slazdi:

- Ja PR 34 konfliktē ar `main`, GitHub pārbaudes uz push nepalaiž un testa vide neatjaunojas.
- Dažas pārbaudes reizēm krīt nejauši (`telefons.cjs` šāvienu skaits, `saskarne` „dialogi”); pirms labo, atkārto tikai kritušo.
- Jauna augšējās joslas poga 1280 un 768 px platumā lauž rindu (`saskarne` „ekrani”).
- Pirms push uz testa vides zaru apvieno visus citus darbus, kas jau ir testa vidē, citādi tie pazūd.

## 7. Piekļuves un privātie dati

Īpašniekam jāpiešķir katram jaunam autorizētam izstrādātājam (aģents tās nepiešķir un neprasa ierakstīt sarunā):

| Piekļuve | Kam | Piezīme |
|---|---|---|
| Rakstīšana repozitorijā `cadet-tools/DrayRay` | zari, PR, CI | publisku repozitoriju lasīt var arī bez tās |
| Lasīšana un rakstīšana privātajā `cadet-tools/dryray-aprobacija` | aprobācijas atzīmes, nodošanas materiāli | bez tās nav redzami ne attēli, ne Jāņa augšupielādētie faili |
| AI rīka GitHub lietotne abiem repozitorijiem | ja strādā mākoņa sesijā | [kā pieslēgt](https://claude.ai/connect-github) |
| Testa vides frāze | testa vide un CONTROL | saņem tikai no Jāņa; neraksta repozitorijā vai sarunā |
| Cloudflare konts | tikai secret maiņai vai atritināšanai panelī | ikdienas izvietošana notiek caur GitHub Actions |
| Google konts ar Apps Script starpnieku | tikai, ja maina `starpnieks/Code.gs` | izvieto Jānis ([kā](../starpnieks/README.md)) |
| Google OAuth klients | 04. posms | vēl nav izveidots |

Iepriekš konstatēts, ka pašlaik paredzētā izstrādātāja (Outland) GitHub kontam nebija ne rakstīšanas tiesību, ne piekļuves privātajam repozitorijam. 30.12. no šīs sesijas to atkārtoti pārbaudīt nevarēja (sadarbinieku saraksts nav pieejams).

**Privātais repozitorijs.** `main`: `aprobacija/<versija>.json` un attēli (raksta CONTROL serveris). Zars `claude/project-thread-bpo023`: `claude-nodosana-2026-12-30/` ar uzdevuma tekstu un projekta kopīgās mapes kopiju. Rezerves kopija: `git clone --mirror` uz īpašnieka datoru vai disku pēc katras lielākas aprobācijas kārtas; atjaunošana: `git push --mirror` uz jaunu **privātu** repozitoriju un tad jauns `APROBACIJA_GITHUB_TOKEN` (tikai šim repozitorijam, Contents read/write). Automātiska kopēšana nav ierīkota.

**GitHub Secrets** (vērtības tikai tur un pie Jāņa): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TEST_PHRASE`, `APROBACIJA_GITHUB_TOKEN`. Darbplūsmas: `testi.yml` (pārbaudes un izvietošana), `cloudflare.yml`, `control.yml` (panelis), `starpnieks.yml`, `demonstracija.yml`.

Infrastruktūru nebūvē no jauna: ja kaut kas nav pieejams, pajautā Jānim konkrēto piekļuvi no tabulas.

Vecākie pārskati `claude.ai/artifact/…` ir Jāņa kontā un citam AI var nebūt pieejami; [F01 plāna saite](uzdevumi/14_rezimi_un_8_pozicijas.md) no šīs sesijas neatvērās, tās saturs nav pārbaudīts. Sākotnējie oriģināli ir arī Jāņa datorā; to kopija ir `legacy/` un atjaunošanas zarā.

## 8. Iepriekšējas versijas atjaunošana

| Punkts | Zars |
|---|---|
| Sākotnējais neskartais | `audits-sakumstavoklis-2026-12-22` |
| 0.13.0, 0.28.0, 0.45.0, 0.46.0, 0.46.3, 0.49.2, 0.69.0 | `atjaunosana-v<versija>` |
| CONTROL un progresa lapa | `atjaunosana-control-v1.0.0`, `atjaunosana-progresa-lapa-v1`, `-v2` |
| 0.49.3 (publiskā) | commit `dc7840d` zarā `main`; atsevišķa zara nav |
| 0.74.0 (testa) | zars `r9jpnf`; atsevišķa zara nav |

Kārtība: izveido jaunu zaru no punkta, pārbaudi lokāli, parādi Jānim; publisko vidi maina tikai ar viņa vārdu, ar PR uz `main`, bez force push. Tūlītējai atritināšanai Cloudflare panelī var atgriezt iepriekšējo Worker izvietojumu (dara konta īpašnieks; šajā projektā nav izmēģināts).

## 9. Pārbaudīts un nepārbaudīts

- Dokumentācija apkopota no repozitorija un pavedienu nodošanām; programmas testi nodošanas laikā nav laisti, jo mainīti tikai dokumenti.
- **Neatkarīga pārņemšanas pārbaude bez sarunu vēstures nav veikta.** To var veikt jebkurš autorizēts jauns izstrādātājs: izpildi 1. soļus, atbildi uz tabulu „Īsās atbildes” tikai no repozitorija un pieraksti trūkumus [STATUSS](nodosana/STATUSS.md).

## 10. Nākamais lielais darbs (nav sākts)

**P16–P25: integrētais aprobācijas režīms DRYRAY testa vidē** (ieslēdzams režīms, secīgs interaktīvs saraksts, darbību un kļūdu automātiska pierakstīšana, īpašnieka komentāri un defekti, progress pa moduļiem, pauze un turpināšana, sinhronizācija ar CONTROL, vēsture). Pilno uzdevumu Jānis iedos atsevišķi; līdz tam neizstrādā. Pamats: [aprobācijas plāns](nodosana/APROBACIJAS_PLANS.md), [CONTROL analīze](nodosana/CONTROL_UN_APROBACIJA.md).
