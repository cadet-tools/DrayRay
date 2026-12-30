# Sāc šeit: DRYRAY pārņemšana

> **Lasot `main`:** šeit ir tikai šis sākumpunkts. Programma `main` ir publicētā 0.49.3, un pārējie `docs/` faili šajā zarā ir novecojuši. Jaunākie dokumenti ir zarā [`claude/project-thread-bpo023`](https://github.com/cadet-tools/DrayRay/tree/claude/project-thread-bpo023/docs); jaunākais kods un dzīvais stāvoklis zarā [`claude/project-thread-r9jpnf`](https://github.com/cadet-tools/DrayRay/tree/claude/project-thread-r9jpnf). Saites zemāk ved turp.
>
> **30.12.2026.:** šī ir vecāka kopija. Sāc ar [jaunāko SAKT_SEIT](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/SAKT_SEIT.md) un [nodošanas stāvokli](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/nodosana/STATUSS.md).

Šis ir viens sākumpunkts jebkuram AI aģentam vai izstrādātājam, ja iepriekšējais darbu vairs neturpina. Sarunu vēsture nav vajadzīga. Sastādīts 29.12.2026.

**DRYRAY** (CADET.LV) ir pārlūkā darbināms lāzera šaušanas treniņu simulators: kamera atrod drukātu mērķi un lāzera punktu, programma skaita punktus. Autors un īpašnieks: Jānis Eglis. Repozitorijs `cadet-tools/DrayRay` ir **publisks**: tajā neliek atslēgas, frāzes, dalībnieku datus un privātas detaļas.

## 1. Pirmie soļi

1. Izlasi [AGENTS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/AGENTS.md) (vienīgais noteikumu fails).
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
| `bpo023` | pilns dokumentācijas apkopojums: `r9jpnf` kods + dokumenti no `2h2h62`, `km70vw`, `v2vjrk` | neko neizvieto, kamēr nav PR |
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
| Kāds ir produkts | [DRYRAY_PRODUKTS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_PRODUKTS.md) |
| Plāns, posmi, Jāņa prasību reģistrs, NA01–NA27 | [DRYRAY_PLANS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_PLANS.md), uzdevumi mapē [uzdevumi/](https://github.com/cadet-tools/DrayRay/tree/claude/project-thread-bpo023/docs/uzdevumi) |
| Kas ir tagad | [HANDOFF.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/HANDOFF.md), [CHANGELOG](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/CHANGELOG.md) |
| Pieņemtie lēmumi | [DRYRAY_DECISIONS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_DECISIONS.md) |
| Atvērtais, kļūdas K1–K6 | [DRYRAY_NEATRISINATIE.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_NEATRISINATIE.md) |
| Uzbūve | [DRYRAY_ARCHITECTURE.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_ARCHITECTURE.md), [dzinējs](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/app/src/engine/README.md), [savienojums](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/app/src/connect/README.md), [starpnieks](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/starpnieks/README.md) |
| Dizains un ekrāni | [DRYRAY_DIZAINS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_DIZAINS.md), [DRYRAY_EKRANI.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_EKRANI.md) |
| Testi, vides | [DRYRAY_TEST_PLAN.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_TEST_PLAN.md), [DRYRAY_CLOUDFLARE.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_CLOUDFLARE.md) |
| Lietotājam | [LIETOTAJA_INSTRUKCIJA.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/LIETOTAJA_INSTRUKCIJA.md), [USER_GUIDE.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/USER_GUIDE.md) |
| CONTROL un progresa dati | [control/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/control/README.md), [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/progress/README.md) |

`docs/arhivs/` un vecāko versiju sadaļas dokumentu apakšā ir vēsture.

## 4. Stāvoklis 29.12.2026. vakarā

| Kas | Uzbūvēts | Automātiski pārbaudīts | Testa vidē | Publicēts | Jāņa praktiski apstiprināts |
|---|---|---|---|---|---|
| 0.49.3 (pamats ar īstu kameru) | jā | jā | jā | **jā** | daļēji (telefons, QR, savienojumi) |
| 0.50.0–0.74.0 (tveršana ap mērķi, vairākas kameras, 1–8 pozīcijas, vingrinājumi, Studio, projektors, „?”, ceļvedis) | jā | jā (tikai imitācija) | jā, 0.74.0 | nē | nē, gaida aprobāciju (atsevišķas daļas Jānis pamēģinājis) |

Ar īstu aprīkojumu nav pārbaudīts: global shutter kamera ar IR lāzeru, vairākas īstas kameras, projektors, drukātās un vadības lapas. Ar Logi C270 un sarkanu lāzeru pārbaudīts agrīnā versijā (0.21.x).

## 5. Atvērtie darbi

- **Gaida Jāni:** testa versiju aprobācija CONTROL panelī (arī ceļvedis 0.74.0); praktiskie testi ar IR aprīkojumu; Google OAuth klients (04. posmam); cenas, licences veids, juridiskā persona (atlikts).
- **Apstiprināts, nepabeigts:** [F01–F10](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/uzdevumi/14_rezimi_un_8_pozicijas.md) nodošana un aprobācija; [Studio ST01–ST16](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/uzdevumi/07_studio.md) (nākamais: scenārija atvēršana sagatavošanas skatā, ST02/ST08/ST10); ceļveža „Jaunums” atzīme; šāvienu īsa glabāšana telefonā, līdz dators apstiprina; balss komandas; vingrinājumi pār vairākām kamerām.
- **Vēlāk:** darbs bez interneta (03.f), plāna posmi 04, 06, 08–13. Trāpījumu reģistrācijas kļūdas K1, K2, K3, K5, K6 (11. posms).
- Publicēšana: tikai pēc Jāņa vārda; vispirms atjaunošanas zars no `main`. `main` commit ziņā `[tikai publiska]` publicē, neaiztiekot testa vidi.

## 6. Palaišana un pārbaude

```bash
cd app && npm start                 # http://localhost:8000
cd tests/audits && npm ci           # Node 22 un Chrome vai Chromium
CHROME=/ceļš/uz/chrome npm test     # viss komplekts, imitēta kamera; ilgi (CI limits 40 min)
node visi.cjs saskarne              # viena grupa
```

Kad pārbaudes un izvietošana notiek GitHub: [DRYRAY_CLOUDFLARE.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/docs/DRYRAY_CLOUDFLARE.md). Zināmi slazdi:

- Ja PR 34 konfliktē ar `main`, GitHub pārbaudes uz push nepalaiž un testa vide neatjaunojas.
- Dažas pārbaudes reizēm krīt nejauši (`telefons.cjs` šāvienu skaits, `saskarne` „dialogi”); pirms labo, atkārto tikai kritušo.
- Jauna augšējās joslas poga 1280 un 768 px platumā lauž rindu (`saskarne` „ekrani”).
- Pirms push uz testa vides zaru apvieno visus citus darbus, kas jau ir testa vidē, citādi tie pazūd.

## 7. Kas nav repozitorijā

- Cloudflare atslēgas ir GitHub Secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TEST_PHRASE`, `APROBACIJA_GITHUB_TOKEN`). Vērtības ir tikai tur un pie Jāņa.
- Google Apps Script starpnieks pieder Jāņa izvēlētam Google kontam; jaunu versiju izvieto viņš ([kā](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-bpo023/starpnieks/README.md)).
- Daži vecāki pārskati dokumentos saistīti kā `claude.ai/artifact/…`. Tie ir Jāņa kontā un citam AI var nebūt pieejami; spēkā esošais no tiem ir repozitorijā (reģistrs un uzdevumi).
- Sākotnējie programmas oriģināli ir arī Jāņa datorā; repozitorijā to kopija ir `legacy/` un atjaunošanas zarā.
