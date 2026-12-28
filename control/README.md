# DRYRAY CONTROL

Privāts projekta vadības panelis (Jāņa prasība 28.12.2026.). Sākuma ekrāns ar astoņām sadaļām un saitēm uz testa un publisko vidi.

- Adrese: `https://dryray-control.cadet-latvia.workers.dev`, piekļuve ar to pašu frāzi kā testa videi.
- Saskarne un dati ir mapē `progress/` (viens datu avots `progress/data.json`; [kārtība](../progress/README.md)). Otru prasību reģistru neveido.
- Izvietošana: `.github/workflows/control.yml`, atsevišķi no programmas. Palaiž tikai paneļa pārbaudes (`progress/check.cjs`, `progress/test.cjs`, `control/test.mjs`, `control/smoke.cjs`), nevis programmas regresiju. Programmas izmaiņām un publiskās versijas izvietošanai pilno pārbaužu prasība paliek spēkā. Datu maiņai izvietošana nav vajadzīga.
- **Privātums:** frāze aizsargā paneli, bet `data.json` atrodas publiskajā repozitorijā, tāpēc to var izlasīt arī bez paneļa. Aprobācijas materiāli tur nenonāk.
- **Aprobācija:** rezultātus, komentārus un attēlus saglabā `control/aprobacija.mjs` privātajā repozitorijā `cadet-tools/dryray-aprobacija`, mapē `aprobacija/`. Atslēga ir tikai serverī: GitHub secret `APROBACIJA_GITHUB_TOKEN` (fine-grained, tikai šim repozitorijam, Contents: read and write). Pēc secret pievienošanas jāpalaiž `control.yml` vēlreiz.
- Atjaunošanas punkts pirms paneļa: zars `atjaunosana-progresa-lapa-v2`.
