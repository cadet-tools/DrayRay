# 01. Dzinēja atdalīšana

## Mērķis
Trāpījumu uztveršanu var labot atsevišķi no treniņa loģikas un ekrāna. Lietotājs nekādu atšķirību neredz.

## Kur tā ir tagad
`app/src/shooter.js` satur uztveršanu (`_processLaserFrame`, `_handleStrictWebcam`, `_handleStrictIr`, `_detectLaser`, `_detectLaserDelta`, `_captureBackground`, `_regionGrid`, `_laserOpts`, `_effectiveThreshold`, `_effectiveDeltaMin`) kopā ar stāvokļiem un zīmēšanu. `autoCalib.js` tieši raksta `s._bgGrid` un `s._bgNoise`.

## Darbi
1. **Vispirms tests:** ieraksti fiksētu imitētu kadru secību (abi profili, delta un absolūtais detektors, atkārtots punkts, IR apstiprinājums) un iegūto notikumu sarakstu ar pašreizējo kodu. Atsevišķs commit.
2. Pārvieto uztveršanu uz `app/src/engine/hitEngine.js`. Dzinējs saņem kadru, mērķa ģeometriju un iestatījumus un atdod `hit`, `trace` vai neko, kā arī diagnostiku maskai un rādītājiem.
3. `shooter.js` patērē notikumus; `_registerShot`, punkti, skaņa un zīmēšana paliek tajā.
4. `autoCalib.js` izmanto dzinēja metodi fona atiestatīšanai.
5. Apraksti dzinēja saskarni failā `app/src/engine/README.md`.

Atrodi ar `grep` visus, kas lieto `_bgGrid`, `_bgNoise`, `_pendingHit`, `present`, `lastShotTime`, `_light`, `_lastLaser`, `_laserMark`. `camera.js`, `laser.js`, `homography.js`, `scoring.js` nepārvieto un nemaina.

## Gatavs, kad
- 1. darba tests dod tieši to pašu notikumu sarakstu.
- `npm test`, `block.cjs` un `ir.cjs` rezultāti ir tādi paši kā pirms izmaiņām, arī zināmās kļūdas.
- Sliekšņi un laiki nav mainīti.

Šajā posmā arī pārvieto uz `docs/arhivs/` vecos `DRAYRAY_NAKAMAIS_UZDEVUMS`, `DRAYRAY_ROADMAP`, `DRAYRAY_KONTI`, `DRAYRAY_PIEKLUVE` un izlabo saites.
