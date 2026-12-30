# Progresa un projekta vadības lapa

Jāņa prasība (28.12.2026.): viens projekta vadības centrs Jānim un aģentiem: plāns pa posmiem, prasības un idejas, Claude un Codex paralēlie darbi, versijas, testa vides rinda, pārbaudes, aprobācija, kļūdas, gaidāmie lēmumi, publiskā versija, atjaunošanas punkti un vēsture.

- Galvenā adrese: DRYRAY CONTROL ([control/README.md](../control/README.md)). Vecās testa vides adreses (`/progress/` un `#/izstrades-progress-un-plans`) no nākamās testa vides izvietošanas ved uz paneli. Publiskajā vidē lapas nav.
- AI aģentiem: lasi [PROGRESS.md](PROGRESS.md) vai `data.json`; testa vides lapu aiz frāzes nevajag atvērt.
- **Datu avots ir tikai `data.json`.** Lapa to lasa no GitHub zara `claude/project-thread-v2vjrk`, tāpēc datu atjaunošanai nevajag ne PR, ne izvietošanu: pietiek ar push uz šo zaru (kešs līdz 5 min). Repozitorijs ir publisks: neko privātu tur neraksta.
- Lapa neko neizvieto un nemaina statusus; pārlūka kodā nav un nedrīkst būt GitHub atslēgu.
- **Aprobācija lapā:** rezultātu, komentāru, attēlus un lēmumu saglabā paneļa serveris (`control/aprobacija.mjs`, aiz piekļuves frāzes) repozitorijā `APROBACIJA_REPO` mapē `aprobacija/`. Vajag GitHub secret `APROBACIJA_GITHUB_TOKEN` (tikai šim repozitorijam, Contents: read and write). Bez tā lapā rakstīts, ka atzīmēšana nav pieslēgta. Pārbaude: `node control/test.mjs`. Kad Jānis raksta „aprobācija pabeigta”, aģents nolasa `aprobacija/<versija>.json` un attēlus un atjauno `data.json`.
- Kas raksta: pavediens „Izveidot izstrādes progresa un plāna lapu”. Citi aģenti par katru notikumu nosūta tam īsu ziņu: ko, kurš posms un versija, statuss, zars, PR.

## Aprobācijas uzskaite

Obligāti katrai jaunai testa versijai (Jāņa prasība 28.12.2026., precizēta 29.12.2026.: pietiek ar CONTROL, atsevišķu dokumentu neveido), dara tas aģents, kas versiju ieliek testa vidē:

1. `data.json` `approvals[]` pievieno versijas ierakstu ar pārbaudes punktiem (`checks[]`: `id`, `t`, `result: none`), un `releases[]` versiju vēsturē.
2. Jānis atzīmē panelī. Agrāko versiju dokumentu saites (`table`) paliek.

### Piezīmes no Claude saziņas

Jāņa pastāvīga prasība (29.12.2026.): punktus, ko viņš pasaka projekta sarunā, ieliek panelī ar parakstu „No Claude saziņas”. Dara progresa lapas pavediens; citi pavedieni ziņo tam.

- `data.json` `notes[]`: `{id: "PZ-204", d: "MM-DD", g: tēma, t: piezīme īsi, st: "done" | "open" | "unknown", e: pierādījums}`. Nākamais brīvais numurs; ierakstus nedzēš un numurus nemaina.
- `done` tikai tad, ja ir testa vai publiskajā vidē; `e` pasaka kur. Tas nenozīmē, ka Jānis apstiprinājis. `open`: nav testa vidē. `unknown`: nav pierādījuma.
- To pašu prasību otrreiz neieraksta; precizējumu papildina esošajā ierakstā.
- Jāņa atzīmes (`aprobacija/piezimes.json` privātajā repozitorijā) lasa, bet nelabo.
- Kad versija nonāk testa vidē, atjauno saistīto piezīmju `st` un `e`.

## Atjaunošana

1. `git pull` (vienmēr no jaunākā, lai nepārrakstītu cita darbu).
2. Labo `data.json`, maini `updated`.
3. `node progress/check.cjs`: pārbauda datus, papildina statusu vēsturi, atvasina vecos laukus (`s`, `p`, `decide`, `queue`; tos ar roku neraksta) un pārraksta `PROGRESS.md`. Ja ir kļūda, neko nesaglabā.
4. `node progress/test.cjs`, ja mainīts lapas kods.
5. `data.json` un `PROGRESS.md` vienā commit.

## Dati

| Lauks | Saturs |
|---|---|
| `phases[].items[]` | prasības un idejas: `id` (nemainās), `t`, `st`, `facts`, `na`, `agent`, `ver`, `d`, `n` |
| `deploy[]` | rinda uz testa vidi: `state` = `ready`, `checks`, `permission`, `merge`, `deploying`, `failed`; pēc izvietošanas `done: true` (neizdzēš) |
| `work[]` | paralēlie darbi; `status` kā prasībām, `items` = saistīto prasību id; ja apstājies limita dēļ, `resume` |
| `approvals[]` | pa testa versijai: `checks[].id` (nemainīgs: tas pats punkts citā versijā patur to pašu id, jaunam nākamais `AP-nn`), `result` = `none`, `ok`, `fail`, `unclear`, `again`, `na`, `seen`; `tableNote`, ja dokuments kopīgs ar citu versiju |
| `bugs[]` | `orig` ir Jāņa sākotnējais formulējums (nemaina); skaidrojumu liek `interpretation`; atkārtošanos pievieno `history` |
| `releases[].tests[]` | `type`, `status` = `passed`, `failed`, `running`, `unknown`, `date`, `url`, `passed`, `failed`; tikai dokumentēti rezultāti |
| `lineage` | raksta `check.cjs`; ar roku nemaina |
| `decisions[]` | `answer` tukšs = gaida; atbildētos neizdzēš; `later` = apzināti atlikts |
| `branches[]`, `integration`, `backup` | zaru karte pēc veida (`kind`: `active`, `waiting`, `unfinished`, `integrated`, `history`, `restore`); nākamās vienotās testa versijas statuss, secība, šķēršļi un atvērtie PR; rezerves kopijas stāvoklis (īpašnieka kopiju neatzīmē, kamēr Jānis to nav apstiprinājis) |
| `releases[]`, `restore[]`, `log[]` | versiju vēsture, atjaunošanas punkti, notikumi |

## Paralēli aģenti

`check.cjs` pats paņem GitHub jaunāko `data.json`. Ja tava kopija ir vecāka, abu izmaiņas apvieno pa ierakstiem un laukiem (`progress/merge.js`); ja abi mainījuši vienu lauku, tas ir konflikts un nekas netiek saglabāts. Git konflikta gadījumā `data.json` ar roku nelabo: palaid `node progress/check.cjs`.

## Noteikumi

- Ideju liek sākotnējā plāna posmā (01–13); ja neder nekur, sadaļā „K”. Neko nedzēš: atceltam `cancelled`, atliktam `later` ar piezīmi.
- Statusi (`st`) ir `calc.js`. Pieci fakti (`built`, `auto`, `test`, `ok`, `pub`) ir neatkarīgi: katru liek tikai, ja ir konkrēts pierādījums. Nezināms nav izpildīts. `na` = neattiecas (piemēram, dokumentācijai nav programmas testa).
- `pub` un statuss `pub` tikai tad, ja programma izvietota publiskajā vidē. Dokumentācija vai pirmkods, kas tikai apvienots `main`, ir statuss `merged` ar `main: true`.
- Precizējot prasības tekstu, sākotnējo `check.cjs` saglabā laukā `orig`.
- `ok` fakts tikai pēc Jāņa praktiska apstiprinājuma, ne par plāna apstiprinājumu.
- Versiju, kas vēl nav izvietota, nerāda kā pieejamu (`versions.test`, `versions.public`).
- Progress ir prasību skaits (bez atliktām, atceltām un neattiecināmām), ne darba stundas.
- Būve: `cloudflare/build-test.cjs` kopē mapi `progress/`. Zaram, ko liek testa vidē, šīm rindām jābūt, citādi lapa pazūd.

Pārņemšanai (jebkurš autorizēts AI, konts vai cilvēks): [docs/HANDOFF_CONTROL.md](../docs/HANDOFF_CONTROL.md).

## Aprobācijas soļi un moduļi (30.12.2026.)

- `steps[]`: viens ieraksts katram aktīvam `AP-nn` (`mod`, `req`, `do`, `ok`, vajadzības gadījumā `go`, `auto`, `wait`), LV un EN. `modules[]`: 12 moduļi secībā, kādā tos rāda testa vides panelis.
- Jauns solis: ieraksti to `steps[]` **un** versijas `approvals[].checks`. Atkārtojamam solim pietiek ar `checks` rindu jaunajā versijā; vecās rindas nedzēs.
- Kurus soļus izmaiņas skar: `node progress/atkartot.cjs <iepriekšējās testa versijas commit>`.
- Skaitīšana: [definīcijas](../docs/nodosana/CONTROL_UN_APROBACIJA.md#kā-skaita-progresu-a15), kods `soli.js`.
