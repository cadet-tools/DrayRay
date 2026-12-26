# DRYRAY darba nodošana (2026-12-26)

Nodošana no Claude uz Codex **pilnam saskarnes un dizaina auditam un sakārtošanai**. Noteikumi visiem: [AGENTS.md](../AGENTS.md).

## 1. Precīzais stāvoklis

| Kas | Vērtība |
|---|---|
| Versija | **0.45.0** |
| Programmas zars | `claude/project-thread-pu8wpf`, commit `759bc007f2ce55b1d74749fb71467926da07967a` |
| PR | [#32](https://github.com/cadet-tools/DrayRay/pull/32) → `main`, atvērts, **nav apvienots** |
| Atjaunošanas punkts 0.45.0 | zars `atjaunosana-v0.45.0` (= `759bc00`) |
| Iepriekšējais atjaunošanas punkts | 0.44.0, commit `f67118e` |
| Nodošanas zars (kods + šī dokumentācija) | `claude/project-thread-ti74ua`; no `759bc00` atšķiras tikai dokumenti |
| `main` | `d6b5bc4` (programma 0.28.0) |
| Testa vide | 0.45.0, https://dryray-tests.cadet-latvia.workers.dev (vajag frāzi, kas ir Jānim) |
| Publiskā vide | 0.28.0, https://dryray.cadet-latvia.workers.dev |
| GitHub pārbaudes uz `759bc00` | testi, demonstrācija, testa vide, īstais starpnieks: izturētas |

Vižu stāvoklis noteikts pēc GitHub izvietošanas žurnāliem, lapas neatverot. 0.45.0 **Jānis vēl nav aprobējis**; viss pārbaudīts ar imitētu kameru un starpnieku, ne ar īstiem telefoniem, tīklu un lāzeru.

## 2. Ko dara Codex

1. Sāk no `claude/project-thread-ti74ua` jaunākā commit jaunā zarā, piemēram, `codex/dizaina-audits`.
2. Izlasa [AGENTS.md](../AGENTS.md), [dizaina dokumentu](DRYRAY_DIZAINS.md), [ekrānu sarakstu](DRYRAY_EKRANI.md) un abas aprobācijas: [25.12.](uzdevumi/03_aprobacija_2026-12-25.md), [26.12.](uzdevumi/03_aprobacija_2026-12-26.md).
3. Iziet ekrānu sarakstu, pieraksta atradumus un sakārto **tikai saskarni un dizainu**.
4. Jaunu funkcionalitāti neizstrādā. Nemaina uztveršanu (`app/src/engine`, `laser.js`, `autoCalib.js`, `aruco-opencv.js`), savienojuma protokolu (`app/src/connect`), datu formātus un nodarbības gaitu.
5. Funkcionālu kļūdu pieraksta [neatrisinātajos](DRYRAY_NEATRISINATIE.md), nevis labo.
6. Testus neizdzēš un neatvieglo. Ja dizaina maiņa maina testa atlasītāju, testu pielāgo un to norāda.
7. Beigās atjauno dizaina dokumentu, ekrānu sarakstu, `CHANGELOG.md` un šī faila 7. sadaļu; versiju palielina (nākamā brīvā virs 0.45.0, skat. brīdinājumu 6. sadaļā).
8. Neapvieno PR #32, neko neliek `main`, nemaina publisko vidi. Pirms PR vai testa vides pārrakstīšanas saņem Jāņa piekrišanu.

## 3. Pārbaudes

```bash
cd tests/audits && npm ci          # vajag Node 22 un Chrome/Chromium
CHROME=/ceļš/uz/chrome npm test    # viss komplekts, imitēta kamera, ap 15 min
node visi.cjs saskarne             # viena grupa
node demo.cjs                      # demonstrācijas pārbaude (nav npm test sastāvā; CI darbs „sagatavo”)
cd ../.. && grep -v ' [ *]\?app/' MANIFEST.sha256 | sha256sum -c --quiet   # vēsturiskie faili neskarti
```

Pārbaudes ar ekrānuzņēmumiem raksta `tests/audits/shots/`. Zaļi testi nepierāda, ka dizains ir kārtībā: katrs mainītais ekrāns jāapskata. Vietējā testa vide: [Cloudflare vides](DRYRAY_CLOUDFLARE.md), sadaļa „Lokāli”.

## 4. Testa un publiskā vide

[Cloudflare vides](DRYRAY_CLOUDFLARE.md), sadaļa „Kas un kad publicē”. Īsi: jebkurš PR pārraksta vienīgo testa vidi, ko Jānis testē; jebkas `main` publicē publisko; tehniskas bloķēšanas nav.

## 5. Prasības un to statusi

| Kas | Kur | Kopsavilkums |
|---|---|---|
| 34 punkti (A01–A22, B01–B12), 0.43.0 aprobācija | [25.12. reģistrs](uzdevumi/03_aprobacija_2026-12-25.md), jaunākie statusi [26.12. reģistrā](uzdevumi/03_aprobacija_2026-12-26.md#iepriekšējie-34-punkti-2512) | gaida aprobāciju; **B06 un B09 nav laboti** |
| 29 punkti, 0.44.0 aprobācija (nav izturēta) | [26.12. reģistrs](uzdevumi/03_aprobacija_2026-12-26.md), ar sākotnējiem formulējumiem | visi 29 „gaida aprobāciju” |
| Visas vēlākās un agrākās prasības | [prasību reģistrs](DRYRAY_PLANS.md#jāņa-prasību-reģistrs) | |
| Atliktais un zināmās kļūdas | [neatrisinātie](DRYRAY_NEATRISINATIE.md) | K1–K6, K17 |

## 6. Nepabeigtie darbi

**B06 – kļūdaini reģistrēta trāpījuma pārvaldība.** Nav labots: nav aprakstīts, kā vadītājam jālabo kļūdains trāpījums. Vajag Jāņa aprakstu.

**B09 – dalībnieka atskaņošana atšķiras no vadītāja.** Nav labots: vajag piemēru, kas tieši atšķiras.

**Gaida Jāni:** 0.45.0 aprobācija ar īstām ierīcēm ([8 soļi](uzdevumi/03_aprobacija_2026-12-26.md#kas-jāpārbauda-atkārtotā-aprobācijā-ar-īstām-ierīcēm)); lēmums, vai, apvienojot PR #32, publicēt publisko; fiziskie testi; 25.12. žurnāli un CSV nav saņemti.

**Neapvienotie moduļi** (nav 0.45.0, Codex tos neskar; [zaru tabula](DRYRAY_PLANS.md#zari-un-pr)):

| Darbs | Zars (`claude/project-thread-…`) | PR |
|---|---|---|
| Limita noteikums dokumentos | `2h2h62` | 31 |
| Trāpījumi ap mērķi | `my8vgu` | 28 |
| Vingrinājumi, dueļi, mērķu bibliotēka | `b66q7r-taktiskie` (ietver PR 29 un `daaeic`) | 29 (daļa) |
| Projektora mērķis | `rw393s` | – |
| Darbs bez interneta, nepabeigts | `mwjxn4-03f` | – |

PR 25, 26, 27 saturs jau ir PR 32 zarā. Zarus nedzēš. **Brīdinājums:** šajos zaros atkārtojas versiju numuri, un pēc dizaina maiņām tur būs saskarnes konflikti; dizaina labojumiem konfliktā ir priekšroka.

Vēlāk: 03.f, posmi 04–13 ([plāns](DRYRAY_PLANS.md)).

## 7. Codex rezultāts

_Aizpilda Codex:_ zars, commit, versija, kas mainīts, kas pārbaudīts, kas atlicis. **Jāņa apstiprinātais commit:** _vēl nav_.

## 8. Kur turpina Claude

**Turpināšanas punkts:** jaunākais commit, ko Jānis apstiprinājis pēc Codex darba (7. sadaļa). Ne `759bc00` un ne vecie zari. Visus Codex dizaina labojumus saglabā un ievēro atjaunoto [dizaina dokumentu](DRYRAY_DIZAINS.md). Līdz apstiprinājumam Claude programmu nemaina.

Pēc tam, secībā:

1. Jāņa 0.45.0 un Codex versijas aprobācijas piezīmes; B06, B09.
2. Ar Jāņa atļauju apvieno PR 32 un Codex darbu (publicēšanu izlemj Jānis).
3. 03.f no `mwjxn4-03f`.
4. Neapvienotos moduļus pa vienam, katram nākamo brīvo versiju: trāpījumi ap mērķi, vingrinājumi un mērķi, projektors.
5. 04. posms (Google konts; vajag Jāņa OAuth klientu) un tālāk pēc [plāna](DRYRAY_PLANS.md).

Claude projekta iekšējie dokumenti (tikai Jāņa claude.ai kontā, Codex tos neredz): [0.45.0 atskaite](https://claude.ai/artifact/PDoEAthTVD27smxHN2hbE6), [stāvokļa audits](https://claude.ai/artifact/1XFAWFZ2BCfnqZEgXrBUcL), [inventarizācija](https://claude.ai/artifact/UKGR287Nb3p3vFCK5z5N6g). Būtiskais no tiem ir šajā repozitorijā.
