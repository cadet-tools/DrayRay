# DRYRAY CONTROL

Privāts projekta vadības panelis (Jāņa prasība 28.12.2026.). Sākuma ekrāns ar astoņām sadaļām un saitēm uz testa un publisko vidi.

- Adrese: `https://dryray-control.cadet-latvia.workers.dev`, piekļuve ar to pašu frāzi kā testa videi.
- Saskarne un dati ir mapē `progress/` (viens datu avots `progress/data.json`; [kārtība](../progress/README.md)). Otru prasību reģistru neveido.
- Izvietošana: `.github/workflows/control.yml`, atsevišķi no programmas. Palaiž tikai paneļa pārbaudes (`progress/check.cjs`, `progress/test.cjs`, `control/test.mjs`, `control/smoke.cjs`), nevis programmas regresiju. Programmas izmaiņām un publiskās versijas izvietošanai pilno pārbaužu prasība paliek spēkā. Datu maiņai izvietošana nav vajadzīga.
- **Privātums:** frāze aizsargā paneli, bet `data.json` atrodas publiskajā repozitorijā, tāpēc to var izlasīt arī bez paneļa. Aprobācijas materiāli tur nenonāk.
- **Aprobācija:** rezultātus, komentārus un attēlus saglabā `control/aprobacija.mjs` privātajā repozitorijā `cadet-tools/dryray-aprobacija`, mapē `aprobacija/`. Atslēga ir tikai serverī: GitHub secret `APROBACIJA_GITHUB_TOKEN` (fine-grained, tikai šim repozitorijam, Contents: read and write). Pēc secret pievienošanas jāpalaiž `control.yml` vēlreiz.
- Atjaunošanas punkti: pirms paneļa `atjaunosana-progresa-lapa-v2`, pirms versijas 1.1.0 `atjaunosana-control-v1.0.0`.

## Paneļa versija

`control/version.json` (maina, mainot paneļa kodu). Izvietošana ieraksta `progress/build.json` ar versiju, būvi (commit un darbplūsmas numurs) un izvietošanas laiku; panelis to rāda sākuma ekrānā un kājenē. Tas nav ne DRYRAY programmas versija, ne datu atjaunošanas laiks.

- 1.0.0 (28.12.): pirmais panelis.
- 1.6.1 (31.12., izvietota): aprobācijas komentārs saglabājas arī bez vērtējuma.
- 1.6.0 (31.12.): aprobācijas progress pa moduļiem, posmiem un versijām (tas pats aprēķins `progress/soli.js` kā testa vidē), sesijas, nepārbaudītie, komentāri, automātiskie defekti un agrākie apstiprinājumi; saglabāt var tikai ar īpašnieka frāzi (`APROBACIJA_PHRASE`).
- 1.5.0 (30.12.): „Paralēlie darbi” rāda zaru karti un integrācijas secību, „Atjaunošanas punkti” rāda rezerves kopijas stāvokli (A18, A19).
- 1.4.0 (29.12.): aprobācijā sadaļa „Piezīmes no Claude saziņas” (`data.json` `notes[]`), katru var atzīmēt, komentēt un pievienot attēlus; atzīmes `aprobacija/piezimes.json`.
- 1.3.0 (29.12.): kļūdas atzīmēšana uz attēla (bultiņa, rāmis, aplis, teksts; `progress/annotate.js`). Saglabātam attēlam atzīmētā kopija pievienojas klāt, oriģināls paliek.
- 1.2.0 (29.12.): „Skats un lasāmība”: sistēmas, tumšā un gaišā tēma, teksta izmērs, augsts kontrasts, plašākas atstarpes (`progress/view.js`, glabā tikai pārlūkā).
- 1.1.0 (28.12.): C01–C11: atzīmes redzamas visās sadaļās, punktu id, nesaglabātā un paralēlo aģentu datu aizsardzība, testu saraksts, „apvienots main” atdalīts no „publicēts”.

## Aprobācijas dati

Katrai versijai savs fails `aprobacija/<versija>.json`: `checks[<punkta id>]` = `{result, comment, title, images, at, history}`, `done`, `decision`; attēli mapē `aprobacija/<versija>/`. Versija `0.0.0` ir automātiskās pārbaudes testa dati.

- Aģents ar piekļuvi repozitorijam: `gh api repos/cadet-tools/dryray-aprobacija/contents/aprobacija/<versija>.json -H 'accept: application/vnd.github.raw+json'`.
- Izvērtējis ierakstu, aģents `progress/data.json` tajā pašā punktā ieraksta `seen` = ieraksta `at` (un, ja vajag, `result`, `note`, defektu). Versijas apstiprinājumu (`decision`) no atzīmēm automātiski neliek.
- Saglabāšana notiek tikai no redzētā stāvokļa: ja punktu pa to laiku mainījis cits, serveris atbild 409 un iepriekšējais netiek pārrakstīts.
