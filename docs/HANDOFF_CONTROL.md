# DRYRAY CONTROL un progresa uzskaites nodošana (pārskatīts 01.01.2027.)

Šis papildina [HANDOFF.md](HANDOFF.md). Sākumpunkts visam projektam ir `docs/SAKT_SEIT.md` (zarā `claude/project-thread-r9jpnf` un `main`).

## Kur kas ir

| Kas | Kur |
|---|---|
| Panelis | https://dryray-control.cadet-latvia.workers.dev (piekļuves frāze, tā pati, kas testa videi) |
| Panelis un dati | zars `claude/project-thread-v2vjrk`: `control/`, `progress/` |
| Dati | `progress/data.json` (lapa to lasa tieši no šī zara); teksta versija `progress/PROGRESS.md` |
| Kārtība | [progress/README.md](../progress/README.md), [control/README.md](../control/README.md) |
| Izvietošana | `.github/workflows/control.yml`; neaiztiek testa un publisko vidi |
| Aprobācijas atzīmes | privātais repozitorijs `cadet-tools/dryray-aprobacija`, `aprobacija/<versija>.json` un attēli; sarunas piezīmēm `aprobacija/piezimes.json`; `0.0.0` ir automātiskās pārbaudes testa dati |
| GitHub Actions noslēpumi (vērtības nekur neraksta) | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `TEST_PHRASE`, `APROBACIJA_GITHUB_TOKEN`, `APROBACIJA_PHRASE` |

Datu maiņa: `git pull`, labo `data.json` (`updated` vēlāks par iepriekšējo), `node progress/check.cjs && node progress/test.cjs`, commit ar `[skip ci]`, push.

## Stāvoklis

- CONTROL 1.6.1 ir izvietots (31.12. plkst. 02:44). Testa vidē 0.82.0, publiski 0.49.3.
- 01.01.2027.: aprobācijas punkti līdz AP-159, piezīmes līdz PZ-265, kļūdas līdz B-14, lēmumi līdz L39, darbi līdz W31. Jaunu numuru ņem tikai pēc `git fetch`.
- Datus raksta abi Claude konti ([kārtība](nodosana/PARALELA_IZSTRADE.md#8-viena-dokumentācija-un-viens-control)).
- Nesaglabātu izmaiņu šim darbam nav.

## Īpašnieka lēmumi par paneli

- Versiju aprobāciju atzīmē tikai panelī; atsevišķu dokumentu versijai neveido.
- Sarunā pateiktos punktus ieliek panelī kā „Piezīmes no Claude saziņas” tajā pašā dienā (`progress/README.md`).
- Vienmēr atsevišķi rādīt: uzbūvēts, automātiski pārbaudīts, testa vidē, īpašnieka aprobēts, publicēts.
- Skata un lasāmības iestatījumi ir panelī; programmas testa un publiskajā versijā šī darba dēļ neko nemaina.
- Nākotnes priekšlikumi NA01–NA27 ir tikai dokumentēti; izstrāde nav apstiprināta.

## Nepabeigts un zināmi trūkumi

- `06-21` atkārtoja `05-06` un ir atzīmēts „Atcelts”.
- NA priekšlikumiem statusa birkā rakstīts „Atlikts”, pilnais statuss ir tekstā.
- Posmu un paralēlo darbu statusi balstās uz pavedienu ziņojumiem; pirms paļauties, salīdzini ar CHANGELOG un CI.
- Defektu saites (`bugs[].items`, `checks`, `fix`, `missing`) panelis pašlaik rāda tikai vēstures rindā.

## Nav pārbaudīts

- Panelis uz īsta telefona.
- Codex piekļuve privātajam aprobāciju repozitorijam.
- Privātais repozitorijs izlasīts 01.01.2027.: `aprobacija/` ir 0.0.0 (automātiskā pārbaude), 0.74.0, 0.77.0 un 0.81.0; 0.82.0 faila vēl nav. Vienīgais īpašnieka vērtējums ir AP-76 „nedarbojas” (0.74.0), izlabots 0.74.1.

## Nākamais solis

1. Katrai jaunai testa versijai: `approvals[]` punkti, `releases[]`, `versions.test`, saistīto piezīmju un punktu statusi.
2. Pārņemt var jebkurš īpašnieka autorizēts AI aģents, konts vai cilvēks, arī iepriekšējais pēc atgriešanās. Vajag piekļuvi `cadet-tools/DrayRay` un `cadet-tools/dryray-aprobacija`. Vispirms `git fetch`; noteicošais ir repozitorijs, nevis konta atmiņa. Uzskaite ir viena.
