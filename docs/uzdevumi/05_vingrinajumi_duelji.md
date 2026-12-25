# 05. Vingrinājumi un dueļi

## Uzdevums kā dati
| Lauks | Vērtības |
|---|---|
| `id`, `name` (lv, en), `description` | Teksts |
| `shots` | 1–100 vai bez skaita |
| `start` | uzreiz, signals, nejauss (2–5 s) |
| `timeLimit`, `shotTime` | Sekundes vai bez limita |
| `targets` | 1–4; veids aplis, zonas, sensors |
| `rule` | punkti, atrums, jaukts, seciba, izvele, grupesana |
| `sequence`, `pass` | Secība; ieskaites nosacījums |

Nepazīstamu vērtību noraida ar paziņojumu.

## Darbi
1. Visi individuālie veidi un seši dueļi ([produkts](../DRYRAY_PRODUKTS.md) 3. sadaļa) no šīs shēmas.
2. Grupēšana (5 šāvieni, mm), ieskaite (10 šāvieni ar slieksni).
3. Dueļiem kopīgs signāls; šāviens pirms signāla sāk kārtu no jauna, atkārtoti netiek ieskaitīts; uzvarētāja ekrāns.

## Gatavs, kad
Katram veidam tests no starta līdz rezultātam, arī neizšķirti. Precizitātes punkti nav mainījušies.

## 05.b Taktika, precizitāte un spēles (Jānis, 2026-12-25)

Precizitātes sērijas paliek. Uzdevumi der individuālajā profilā; vadītāja nodarbībā tos pievieno vēlāk.

| Grupa | Ar tagadējo apļu mērķi (0.35.0) | Ar jaunajām mērķu lapām (nav sākts, gaida bibliotēku) |
|---|---|---|
| Taktiskie | Nosauktā vieta, atmiņa, laika norma, seši ātri, šāviena pulkstenis, šaut / nešaut, secība | Siluets: punkti pa zonām; 2 krūtīs un 1 galvā uz ātrumu; ķīlnieks (tikai uzbrucējs); galva: precīzs šāviens pēc signāla; figūras: šaut / nešaut un secība pēc formas, krāsas, cipara |
| Precizitāte | Sērijas, grupēšana, ieskaite, bez kļūdas | Punkti 1–10: noteikts šāvienu skaits katrā |
| Spēles un dueļi | 101 un 101 duelis, pulkstenis | Sektoru disks: 301, apkārt diskam; punktu secības duelis |

Vadības lapa (sākt un apturēt ar šāvienu) ir mērķu bibliotēkas darbs.

**Projektors (vēlāk, nebūvēt tagad).** Mērķis ir dati (zonas u/v koordinātēs), tāpēc to pašu aprakstu var zīmēt ekrānā un projicēt ([arhitektūra](../DRYRAY_ARCHITECTURE.md)).
## Jāņa papildinājumi (2026-12-25)

Stāvoklis: [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs). Vingrinājumi ir gan individuālajā profilā, gan (vēlāk) vadītāja nodarbībā.

| Grupa | Saturs |
|---|---|
| Taktiskie (Jāņa galvenā interese) | Dažādi uzdevumi ar laiku un signālu, piemēram, pēc signāla trāpīt norādītajā vietā |
| Precizitāte | Obligāti paliek |
| Spēles | Iekļaut ieteiktās un piedāvāt vēl variantus |

| Mērķis | Vingrinājums |
|---|---|
| Silueti ar zonām | Punkti pa zonām; 2 trāpījumi krūtīs un 1 galvā uz ātrumu |
| Ķīlnieks | Trāpīt tikai uzbrucējam |
| Galva | Precīzs šāviens mazā zonā |
| Figūras ar cipariem | Šaut / nešaut, secība pēc formas, krāsas vai cipara |
| Punkti 1–10 | Noteikts šāvienu skaits katrā punktā pēc kārtas |
| Sektoru disks | Secība; dueļi (piemēram, 301) |
| Vadības lapa | Sākt un apturēt ar šāvienu |

**Mērķu lapas:** bibliotēka ar DRYRAY logo, komplekti pa 4, konkrēta vingrinājuma komplekta drukāšana, arī kontroles lapas. Zīmējumi ir pašu, ne citu ražotāju kopijas. Mērķu un zonu definīcijas glabā kā datus, lai tās var lietot arī projektoram.

**Paplašināmība:** jaunus mērķus un vingrinājumus var pievienot bez pārbūves un konfliktiem ([arhitektūra](../DRYRAY_ARCHITECTURE.md#mērķu-un-vingrinājumu-paplašināmība)).

**Projektors un monitors:** animēti mērķi jaunā logā, rezultātus redz dalībnieki; pirmais veids ir duelējošais koks. Glancēts monitors: lāzera punkts var atstaroties vai nebūt redzams, tāpēc vajag pārbaudi ar īstu lāzeru; stars nedrīkst atlēkt pret cilvēkiem (lieto brilles, ekrānu noliec vai aizklāj ar matētu plēvi).
