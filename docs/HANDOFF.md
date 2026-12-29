# DRYRAY darba nodošana

**Jauns aģents vai izstrādātājs sāk šeit: [SAKT_SEIT.md](SAKT_SEIT.md).** Šis fails rāda tikai pašreizējo stāvokli.

**Viss, kas notiek ar DRYRAY: [PROGRESS.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/PROGRESS.md)** (teksta versija).

**Kas šobrīd notiek ar DRYRAY** (plāns pa posmiem, progress, idejas, gaidāmie lēmumi), mašīnlasāmi: [progress/data.json](https://raw.githubusercontent.com/cadet-tools/DrayRay/claude/project-thread-v2vjrk/progress/data.json). Lasīšanas un atjaunošanas kārtība: [progress/README.md](https://github.com/cadet-tools/DrayRay/blob/claude/project-thread-v2vjrk/progress/README.md). Cilvēkam to rāda testa vides lapa `#/izstrades-progress-un-plans`. Kamēr lapa nav `main`, abi faili ir zarā `claude/project-thread-v2vjrk`.

Lapa ir projekta vadības centrs: paralēlie darbi, rinda uz testa vidi, aprobācija, kļūdu reģistrs, versiju vēsture, atjaunošanas punkti un gaidāmie lēmumi. Pirms darba pārņemšanas tur redzams, kurš aģents ko dara un kurā zarā; apstājoties (arī limita dēļ) pieraksta, no kuras vietas turpināt.

**DRYRAY CONTROL 1.1.0** ([control/README.md](../control/README.md)): izvietots 28.12., aprobācijas glabātuve `cadet-tools/dryray-aprobacija` pieslēgta. Jāņa atzīmes pirms darba nolasa no turienes (`aprobacija/<versija>.json`) un izvērtēto atzīmē ar `seen`.

**Stāvoklis 29.12.2026., ap 08:45 UTC** (vēlāk tajā pašā dienā papildināts):

| Kas | Vērtība |
|---|---|
| `main` un publiskā vide | 0.49.3: 0.49.2 funkcijas ar īstu kameru (Jānis 28.12.) |
| Testa vide | **0.74.0** (interaktīvs ceļvedis; izvietota 29.12. vakarā, pilnās pārbaudes zaļas), zars `claude/project-thread-r9jpnf`, [PR 34](https://github.com/cadet-tools/DrayRay/pull/34) (melnraksts), gaida Jāņa aprobāciju. Kas tajā ir: [CHANGELOG](../CHANGELOG.md) |
| Zarā `pm6k14` | Studio scenāriju bibliotēka (ST 1. solis) |
| Nākamie darbi | F01–F10 ([uzdevums](uzdevumi/14_rezimi_un_8_pozicijas.md)) nodošana un aprobācija; [Studio ST01–ST16](uzdevumi/07_studio.md); ceļveža 2. solis (pārējās tēmas) pēc Jāņa pārbaudes |
| Vēlāk | trāpījumu īsa saglabāšana telefonā; darbs bez interneta (`mwjxn4-03f`) |
| Aprobācija | tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); atsevišķus dokumentus neveido |
| Pārbaudes | viss jaunais pārbaudīts tikai ar imitāciju |
| Atjaunošanas punkti | `atjaunosana-v0.28.0`, `atjaunosana-v0.49.2`, `atjaunosana-v0.69.0` |

Versijas testa vidē nonāk secīgi vienā zarā; pirms push uz PR 34 saskaņo ar tveršanas pavedienu. Visi zari un PR: [plāns](DRYRAY_PLANS.md#zari-un-pr). Noteikumi: [AGENTS.md](../AGENTS.md).

## Vēsture

Agrākā nodošana (Codex audits, 0.45.0–0.49.2) ir [arhīvā](arhivs/HANDOFF_vesture_lidz_0.49.md). Versijas: [CHANGELOG](../CHANGELOG.md).
