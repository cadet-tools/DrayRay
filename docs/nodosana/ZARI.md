# Zaru karte (01.01.2027.)

GitHub `cadet-tools/DrayRay` ir **69 zari** (61 līdz 31.12. rītam, septiņi 31.12. labojumu zari un `…7r5tql`), tagu nav. **Visa gatavā funkcionalitāte ir vienā versijā `…r9jpnf`; [rezultāts](#konsolidācija-k-20-rezultāts-31122026)**. `…` nozīmē `claude/project-thread-`. Tabula ir momentuzņēmums; pirms rīkojies, pārbaudi ar `git fetch --all`.

- „Commit ir zara vēsturē” **nepierāda**, ka iespēja pašreizējā versijā darbojas; to rāda [aprobācijas plāns](APROBACIJAS_PLANS.md) un testi.
- Zarus nedzēš un neapvieno skaita mazināšanai.
- PR 31 ir apvienots (28.12.). Atvērtie PR: [zemāk](#atvērtie-pr-pārskatīti-01012027).
- **Pēc veida:** 4 aktīvi, 0 gaida integrāciju, 1 nepabeigts, 51 jau integrēts, 2 vēsturiski vai aizstāti, 11 atjaunošanas punkti. To pašu dalījumu, integrācijas secību un šķēršļus rāda CONTROL „Paralēlie darbi” (`branches[]`, `integration`).
- **Unikāls darbs ārpus testa zara:** `…mwjxn4-03f` (bezsaiste); atcelti vai aizstāti: `…mwjxn4-041`, `codex/v0461-testi`. `…mwjxn4-030` un `…03e` ir gan `main`, gan testa zara vēsturē (iepriekš kļūdaini rakstīts, ka nav: pārbaude bija nepilnā klonā).
- **Pirms skaiti commit vai meklē „vēsturē”, izpildi `git fetch --unshallow`.** Mākoņa sesijas klons var būt nepilns, un tad atbildes ir nepareizas.
- Iepriekšējā auditā (57 zari: 45 testa zara vēsturē, 2 identiski, 1 jaunāks, 9 atšķirīgi) skaitļi kopš tā mainījušies ar nodošanas commit.

| Zars | Pēdējais commit | Uzdevums | PR | Vēsturē | Stāvoklis un kāpēc saglabāt |
|---|---|---|---|---|---|
| `…7r5tql` | `git log -1` 01-01 | dokumentācija diviem Claude kontiem (CONTROL W31) | – | tas pats, kas `r9jpnf` | tikai dokumenti |
| `…y45ebm` | `f574e1b` 12-31 | pilns rezultāts pēc katra vingrinājuma (B-10) | – | testa zarā | kods iekļauts testa zarā (0.81.0) |
| `…phb69s` | `fdfb006` 12-31 | katram vingrinājumam savs mērķis un lapas kods (B-12) | – | testa zarā | kods iekļauts testa zarā (0.81.0, 0.82.0) |
| `…zsey8e` | `0d23329` 12-31 | kameras un mērķa brīdinājumu kartītes | – | nē (1 commit) | kods iekļauts testa zarā (0.81.0, 0.82.0); ārpusē tikai nodošanas piezīme |
| `…tdnnrq` | `5b441fa` 12-31 | pazudis mērķis un mērķa maiņa | – | testa zarā | kods iekļauts testa zarā (0.82.0) |
| `…umzq6v` | `a0abbf8` 12-31 | vadības lapa un divi trāpījumi pogai (B-11, B-13) | – | testa zarā | kods iekļauts testa zarā (0.81.0, 0.82.0) |
| `…avn2w8` | `adeff2e` 12-31 | balss apmācība un sava balss | – | testa zarā | kods iekļauts testa zarā (0.82.0) |
| `…heaw0a` | `705cd1a` 12-31 | jauktie vingrinājumi Studio | – | testa zarā | kods iekļauts testa zarā (0.82.0) |
| `…wquo68` | `02782fb` 12-31 | 13 posmu plāna turpināšana paralēli aprobācijai: 0.75.0 progresa līkne (04-05), 0.76.0 izaicinājums un pamatkurss (08-01, 08-02), 0.77.0 PDF pārskats (09-03) | – | testa zarā | viss līdz 0.82.0 atgriezts `r9jpnf`; jaunu darbu te nesāk |
| `…q7vp8g` | `git log -1` 12-30 | aprobācijas paneļa pārbaude tiešsaistē | – | nē | tikai dokumenti, tie ir `r9jpnf` |
| `…fyarxz` | `3a976c2` 12-30 | integrētais aprobācijas režīms P16–P25 | 34 | testa zarā | kods iekļauts testa zarā un izvietots testa vidē (K-19) |
| `…2y0p9r` | darba zars; `git log -1` | P14 pārbaude un audits A01–A09 | – | testa zarā | darba zars; saturs iekļauts `bpo023` |
| `…bpo023` | `git log -1` 12-30 | pārņemšanas dokumentācija (P01–P15) | – | testa zarā | `r9jpnf` dokumentu kopija; atjauno tikai ar fast-forward |
| `…r9jpnf` | `git log -1` 01-01 (programma `23d1d23`) | apvienotā testa versija | 34 atvērts (melnraksts) | testa zarā | **aktīvs**: jaunākais programmas kods (0.82.0) un spēkā esošie dokumenti; no tā sāk katru jaunu darbu; push to pārraksta |
| `…b66q7r-taktiskie` | `a549e22` 12-30 | vingrinājumi, dueļi, mērķu bibliotēka | – | nē (1 commit) | kods iekļauts testa zarā; tikai nodošanas piezīme virs tā |
| `…pm6k14` | `4253f9b` 12-30 | Studio | – | nē (1 commit) | kods iekļauts testa zarā; tikai nodošanas piezīme |
| `…v2vjrk` | `git log -1` 12-30 | DRYRAY CONTROL un progresa dati | – | nē | **aktīvs**: vienīgā CONTROL koda un `data.json` vieta; neapvienots, nedzēst |
| `…7yngji` | `b9b0ee3` 12-30 | vairākas kameras (individuāli) | 39 apvienots r9jpnf; 40 mērķē šeit | nē (1 commit) | kods iekļauts; tikai nodošanas piezīme; PR 40 bāze |
| `…9p6pwo` | `ab9d354` 12-30 | ceļvedis | – | nē (1 commit) | kods iekļauts testa zarā; tikai nodošanas piezīme |
| `main` | `bb6330f` 12-30 | publiskā versija un sākumpunkts | – | main | **aktīvs**: publiskā programma 0.49.3; push publicē (izņemot `[skip ci]`) |
| `…km70vw` | `def0038` 12-29 | vairākas kameras vadītājam, F01–F10, 8 pozīcijas | 40 atvērts | nē (2 commit) | kods iekļauts testa zarā; atšķiras tikai 2 dokumentu commit |
| `…2h2h62` | `91dd159` 12-29 | dokumentācija, prasību reģistrs, NA01–NA27 | 30, 31, 35–37 apvienoti | nē (4 commit) | dokumenti pārņemti `bpo023`; vēsture |
| `atjaunosana-v0.69.0` | `86d4435` 12-29 | **atjaunošanas punkts**: testa versija ar vadības lapām | – | testa zarā | nedzēst |
| `atjaunosana-control-v1.0.0` | `1cdba6f` 12-28 | **atjaunošanas punkts**: pirms CONTROL 1.1.0 | – | nē (11 commit) | nedzēst |
| `atjaunosana-progresa-lapa-v2` | `0bc0d00` 12-28 | **atjaunošanas punkts**: pirms CONTROL | – | nē (8 commit) | nedzēst |
| `…rw393s` | `65233e7` 12-28 | projektora mērķis | – | testa zarā | iekļauts testa zarā; vēsture |
| `atjaunosana-progresa-lapa-v1` | `45b9f28` 12-28 | **atjaunošanas punkts**: pirms projekta vadības centra | – | testa zarā | nedzēst |
| `…x3bogc` | `5d1485d` 12-28 | „?” skaidrojumi | – | testa zarā | iekļauts testa zarā; vēsture |
| `…fc50hr` | `3a262e4` 12-28 | publiskā vide ar īstu kameru | 38 apvienots | main | publicēts |
| `atjaunosana-v0.49.2` | `200630f` 12-28 | **atjaunošanas punkts**: publiskā 0.49.2 (pirms īstās kameras 0.49.3) | – | main | nedzēst |
| `codex/dizaina-audits` | `a96acd1` 12-28 | Codex dizaina audits un apmācība | 33 apvienots | main | publicēts (0.49.2) |
| `atjaunosana-v0.46.3` | `ae790f5` 12-27 | **atjaunošanas punkts**: Codex apstiprinātais dizains | – | main | nedzēst |
| `codex/v0461-testi` | `c6a1d46` 12-26 | Codex izolēta pārbaužu darbplūsma 0.46.1 | – | nē (1 commit) | **unikāls, aizstāts**; neņem |
| `atjaunosana-v0.46.0` | `27f38f2` 12-26 | **atjaunošanas punkts**: Codex audita versija | – | main | nedzēst |
| `…ti74ua` | `8366762` 12-26 | nodošana Codex | – | main | vēsture |
| `atjaunosana-v0.45.0` | `759bc00` 12-26 | **atjaunošanas punkts**: pirms Codex audita | – | main | nedzēst |
| `…pu8wpf` | `759bc00` 12-26 | 03. posma aprobācijas labojumi | 32 apvienots | main | publicēts |
| `…cjo14q` | `0c768f7` 12-25 | stāvokļa audits un inventarizācija | – | main | dokumenti publicēti |
| `…b34ioo` | `39dbb67` 12-25 | apmācība un kļūdu analīze | – | main | publicēts |
| `…mwjxn4-042` | `1ec8937` 12-25 | rezultātu ekrāna apvienošana 0.41.2 | – | main | publicēts |
| `…t0q3hg` | `a2ae525` 12-25 | izstrādātāja režīms | – | main | publicēts |
| `…vyezub` | `eb817fd` 12-25 | rezultātu un rindas ekrāns | – | main | publicēts |
| `…mwjxn4-041` | `8515efa` 12-25 | savs nodarbības laika skaitītājs | – | nē (1 commit) | **unikāls, atcelts** (Jānis lika noņemt); tests nav izturēts; neņem |
| `…mwjxn4-031` | `67b6323` 12-25 | nodarbības gaita 0.33.0–0.40.0 | 27 aizvērts | main | publicēts |
| `…tgba6a` | `79af516` 12-25 | kājene un informācijas lapas | – | main | publicēts |
| `…daaeic` | `124cfcc` 12-25 | drukājamu mērķu bibliotēka | – | testa zarā | iekļauts testa zarā; vēsture |
| `…b66q7r` | `ebb13b5` 12-25 | vingrinājumi (pirmā versija) | 29 atvērts (konflikti) | testa zarā | saturs testa zarā; PR 29 neapvienot |
| `…my8vgu` | `0560511` 12-25 | trāpījumi ap mērķi (pirmā versija) | 28 atvērts | testa zarā | saturs testa zarā; PR 28 neapvienot |
| `atjaunosana-v0.28.0` | `d6b5bc4` 12-25 | **atjaunošanas punkts**: publiskā pirms 0.49.2 | – | main | nedzēst |
| `…mwjxn4-03f` | `f7d3bbb` 12-25 | darbs bez interneta, QR abos virzienos | – | nē (2 commit) | **unikāls nepabeigts darbs** (WIP 0.32.0); konflikti ar testa zaru 14 failos, tāpēc jāpārnes uz jauno kodu |
| `…mwjxn4-030` | `7933a86` 12-25 | dalībnieka telefona pārskats 0.30.0 | 26 aizvērts | main | publicēts (caur PR 32) |
| `…mwjxn4-03e` | `76edb9f` 12-25 | dalībnieku QR pieteikšanās 0.29.0 | 25 apvienots | main | publicēts (caur PR 32) |
| `…mwjxn4-03d` | `e39d459` 12-25 | dalībnieka telefons 0.28.0 | 24 apvienots | main | publicēts |
| `…mwjxn4-03c2` | `9a07382` 12-24 | telefons kā kamera 0.27.0 | 23 apvienots | main | publicēts |
| `…mwjxn4-03c` | `0e675ea` 12-24 | telefona pievienošana ar QR 0.26.0 | 22 apvienots | main | publicēts |
| `…mwjxn4-03b` | `204aa92` 12-24 | starpnieks 0.25.0 | 20 apvienots | main | publicēts |
| `…l6wdwf-vesture` | `b2e7521` 12-24 | vēsture un CSV 0.24.1 | 21 apvienots | main | publicēts |
| `…mwjxn4` | `8e87b83` 12-24 | savienojuma slānis 0.24.0 | 19 apvienots | main | publicēts |
| `…l6wdwf` | `e52cb99` 12-24 | kameras skats, „vadītājs” | 15, 18 apvienoti | main | publicēts |
| `…l6wdwf-uztversana` | `80f2ca5` 12-24 | uztveršana un telefons 0.23.1 | 16 apvienots | main | publicēts |
| `…sdfj12` | `40a1797` 12-23 | Cloudflare vides | 13, 17 apvienoti | main | publicēts |
| `…pcblhb` | `ce00593` 12-23 | konta un datu pamati 0.21.0 | 14 apvienots | main | publicēts |
| `…nlpv1m` | `b5ef5fa` 12-23 | saskarnes atšķirības | 12 apvienots | main | vēsture |
| `…ojz0ql` | `499aa55` 12-23 | jaunā saskarne 0.20.x | 10, 11 apvienoti | main | publicēts |
| `…s3op4h` | `795c7ae` 12-23 | uztveršanas dzinējs atsevišķi 0.19.0 | 9 apvienots | main | publicēts |
| `…3ri9vs` | `2bdded8` 12-23 | produkta platforma 0.18.0 | 7, 8 apvienoti | main | publicēts |
| `…55awcy` | `240e7fb` 12-23 | 0.14.0–0.17.0 | 1–6 apvienoti | main | publicēts |
| `atjaunosana-v0.13.0` | `8679b2c` 12-22 | **atjaunošanas punkts**: pirms saskarnes maiņas | – | main | nedzēst |
| `audits-sakumstavoklis-2026-12-22` | `06afeb9` 12-22 | **atjaunošanas punkts**: neskarta sākotnējā versija D3 | – | main | nedzēst |

## Atvērtie PR (pārskatīti 01.01.2027.)

| PR | Zars → mērķis | Faktiskais saturs | Rīcība |
|---|---|---|---|
| [28](https://github.com/cadet-tools/DrayRay/pull/28) | `my8vgu` → `main`, konflikti | viss zars ir testa zara vēsturē | neapvienot |
| [29](https://github.com/cadet-tools/DrayRay/pull/29) | `b66q7r` → `main`, konflikti | viss zars ir testa zara vēsturē; vēlāk pārveidots jaunajā dizainā | neapvienot |
| [34](https://github.com/cadet-tools/DrayRay/pull/34) | `r9jpnf` → `main`, bez konfliktiem, melnraksts | vienotā testa versija 0.82.0 | aktuāls; apvieno tikai pēc aprobācijas un Jāņa vārda |
| [40](https://github.com/cadet-tools/DrayRay/pull/40) | `km70vw` → `7yngji`, bez konfliktiem | kods ir testa zarā; atšķiras tikai dokumenti, un tie ir `bpo023` | neapvienot |

28, 29 un 40 paliek atvērti, līdz Jānis izlemj tos aizvērt; aizvēršana neko nedzēstu.

## Konsolidācija (K-20): rezultāts 31.12.2026.

**Visa gatavā programmas funkcionalitāte jau ir vienā versijā:** zars `claude/project-thread-r9jpnf`, 0.74.0 ar aprobācijas režīmu, pilnās pārbaudes uz `c578ef9`. Testa vidē ir tas pats kods; 31.12. ap 01:57 aprobācijas pavediens to izvieto atkārtoti (`3a976c2`: jaunā īpašnieka frāze un platāks slēdža laukums telefonā). Pēdējie trīs zari (`bpo023`, `v2vjrk`, `fyarxz`) tajā iekļauti, izvietojot aprobācijas režīmu; šajā darbā programmas kods nav mainīts un nekas nav izvietots.

| Ārpus vienotās versijas | Kas tas ir | Rīcība |
|---|---|---|
| `…mwjxn4-03f` (2 commit) | darbs bez interneta, WIP 0.32.0; **nepabeigts** | neapvieno: konflikti 14 failos, un Jānis to lika pēc tiešsaistes funkcijām (L18). Pārnes uz jauno kodu atsevišķā darbā (03-14) |
| `…mwjxn4-041` (1 commit) | savs nodarbības laika skaitītājs | neņem: Jānis lika noņemt |
| `codex/v0461-testi` (1 commit) | Codex 0.46.1 pārbaužu kopija; ārpus 0.46.3 ir tikai vecie pamācības zīmējumi un darbplūsma | neņem: aizstāj apstiprinātais 0.46.3 |
| `…bpo023`, `…v2vjrk`, `…q7vp8g` | jaunākie dokumenti un CONTROL dati, bez programmas koda | `bpo023` iekļauj testa zarā kopā ar nākamo darbu, lai lieki nepārrakstītu testa vidi |

**Kā pārbaudīts** (tas, ka commit ir vēsturē, vien nepierāda, ka kods nav pazudis):

- Pilnā klonā visi zari pret testa zaru: ārpus tā ir tikai tabulā minētais.
- Visas 136 apvienošanas: abu pušu pievienotās koda rindas pret apvienojumu un pašreizējo kodu. Pazudušie nosaukumi ir tikai pārfrāzēti teksti, pārveidota kļūdu analīze un `optDuration` (nodarbības laika skaitītājs, izņemts ar Jāņa lēmumu 0.41.0).
- `CHANGELOG`: neviena zara versiju ieraksts testa zarā netrūkst. Neviens programmas fails netrūkst, izņemot `…03f` failus.
- Privātā arhīva trīs `.bundle` faili ir testa zara vēsturē; ielāps `help-skaidrojumi.patch` nav, bet tā 17 skaidrojumu tēmas aptver 0.58.0 „?” risinājums (`app/src/help/help.js`).
- Pilnais komplekts kodam `c578ef9`: 2660 pārbaudes, 145 no 145 grupām ([GitHub darbs](https://github.com/cadet-tools/DrayRay/actions/runs/52861114603)). Tas ir ar imitētu kameru; atkārtoti nav laists, jo šajā darbā programmas kods nav mainīts.
- Testa vide tiešsaistē 31.12.: `cloudflare/smoke.cjs` 15 no 15 (pirms `3a976c2`).

**Nav pārbaudīts:** īsta kamera, telefons, projektors; tas ir praktiskajā aprobācijā.

**Kārtība turpmāk** (Jānis 31.12.): katru jaunu darbu sāk no `r9jpnf` jaunākā stāvokļa un pabeigtu uzreiz atgriež `r9jpnf` (izvietošana ar Jāņa piekrišanu). Bez vajadzības jaunu zaru neveido. Secību un šķēršļus uztur CONTROL `integration`.

## 0.82.0 integrācija (31.12.2026.)

`…wquo68` apvienoja `…tdnnrq`, `…zsey8e` (0.81.1), `…umzq6v`, `…avn2w8`, `…heaw0a` un atgriezts `…r9jpnf` kā `23d1d23`. Pārbaudes: [HANDOFF](../HANDOFF.md#pārbaužu-stāvoklis).

## 0.81.0 integrācija (31.12.2026.)

`…wquo68` apvienoja `…y45ebm` (B-10), `…phb69s` (B-12), `…umzq6v` (B-11, rokturi) un `…zsey8e` (brīdinājumu kartītes) un atgriezts `…r9jpnf` kā `ca97540`; 167 no 167 grupām ar imitētu kameru. `…zsey8e` turpinās ar 0.81.1. Zari nav dzēsti.

## 0.77.0 integrācija (31.12.2026.)

`…wquo68` apvienots `…r9jpnf` kā `b6ce0a1`. Pārbaudīts pret iepriekšējo testa versiju `920ee4c` (0.74.1):

- Visi `920ee4c` un `3a976c2` commit ir `b6ce0a1` vēsturē; neviens fails nav dzēsts; CHANGELOG nav zudusi neviena rinda, klāt trīs versijas.
- Izņemtās programmas rindas caurskatītas: tās ir „Izstrādē” lapas un teksti, ko aizstāja 08. posms, kā arī pārveidotās funkcijas (vingrinājuma palaišana, vēsture, Studio režīmi).
- 0.74.1 ceļveža labojumi, paneļa komentāri bez vērtējuma un CONTROL 1.6.1 ir vietā; `celvedis.cjs` un `aprobacijas-rezims.cjs` izturēti.
- Aprobācijas ieraksti: `approvals[]`, `steps[]` un `bugs[]` nekas nav zudis (`node progress/check.cjs`); īpašnieka atzīmes ir privātajā repozitorijā, un izvietošana tās neskar.
- GitHub ir 61 zars; visi 11 atjaunošanas punkti ir vietā.

Tas ir pārbaudīts ar imitētu kameru, ne ar īstu aprīkojumu.

## Privātais repozitorijs `cadet-tools/dryray-aprobacija`

| Zars | Pēdējais commit | Saturs |
|---|---|---|
| `main` | `git log -1` | CONTROL atzīmes (`552eca4` 31.12.): 0.0.0, 0.74.0, 0.77.0, 0.81.0; 0.82.0 vēl nav |
| `…bpo023` | `999745b` 12-30 | `main` + `claude-nodosana-2026-12-30/` (nodošanas arhīvs) |
| `…2y0p9r` | `6d07ee3` 12-30 | `bpo023` + `aprobacija/agrakie-apstiprinajumi.json` (A04) |
