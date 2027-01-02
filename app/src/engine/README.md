# Uztveršanas dzinējs

Kadrs → „trāpījums: kur un kad”. Viens `HitEngine` katram dalībniekam un mērķim. Dzinējs nezina par treniņa stāvokļiem, punktiem, skaņu un ekrānu; to dara `shooter.js`.

| Fails | Kas tajā ir |
|---|---|
| `hitEngine.js` | Trāpījumu noteikšana, sliekšņi, fona atsauce |
| `geometry.js` | Mērķa zona kamerā, kameras punkts mērķa koordinātēs, kadra dalīšana starp mērķiem |
| `aroundEngine.js` | Trāpījumi ārpus mērķa zonas, kad ieslēgts „Tvert ap mērķi” |

Pikseļu funkcijas paliek `../laser.js`, homogrāfija `../homography.js`.

## Ieejas

| Kas | Saturs |
|---|---|
| `settings` (konstruktorā) | Sesijas iestatījumu objekts. Dzinējs to tikai lasa katrā kadrā, tāpēc slīdņi iedarbojas uzreiz |
| `frame` | `{ image, width, height, gain }`: `ImageData`, izmēri un programmatūras pastiprinājums |
| `geometry` | `{ H, Hinv, aspect }`: homogrāfija kamera → mērķis, tās inversā un mērķa augstums pret platumu |
| `now` | Laiks milisekundēs (`performance.now()`) |

Lietotie iestatījumi: `cameraProfile` (`webcam` vai `ir`), `threshold`, `refractory`, `colorMode`, `deltaMargin`, `glareAreaLimit`, `glareContrastMin`, `spotSizeMax`, `irMinPeak`, `irConfirmFrames`, `irConfirmRadius`, `irConfirmGapMs`, `noiseCap` (tikai vadības lapai: iemācītā trokšņa griesti; dalībniekiem nav uzstādīts, uzvedība nemainās).

## Metodes

| Metode | Ko dara |
|---|---|
| `process(frame, geometry, now, tracing)` | Šaušanas kadrs. Atdod notikumu vai `null`. `tracing`: vai jāseko punktam pēc trāpījuma |
| `observe(frame, geometry)` | Kadrs ārpus šaušanas: mācās fonu un mēra gaismu. `frame` var būt `null` |
| `captureBackground(frame, geometry, force)` | Atjauno fona atsauci; ar `force` ņem šo kadru par jaunu atsauci |
| `still()` | Nemainīga kopija ar šī brīža fonu: ar `changeAt` nolasa pēdējā šāviena kustību pēc sērijas; dzinēja stāvokli nemaina |
| `changeAt(frame, geometry)` | Lielākās izmaiņas vieta kadrā (vadības lapas pogām); stāvokli nemaina |
| `resetBackground(noise)` | Aizmirst fonu; lieto auto kalibrācija |

Web kamerai ar sarkano lāzeru (`settings.redBoost`, noklusējumā ieslēgts) pēc spilgtuma starpības un pirms absolūtā detektora meklē arī sarkanuma pieaugumu (`R − (G+B)/2`): vismaz 28 virs fona, ne vairāk kā 9 šūnās no 1600 un bez aptumšošanās. Atcelšanai: `redBoost: false`.
| `release()` | Atļauj nākamajam punktam būt jaunam trāpījumam |
| `reset()` | `release()` un aizmirst neapstiprināto IR punktu |
| `holdFrom(time)` | No šī brīža skaita aizsardzības laiku `refractory` |
| `threshold(gain)`, `deltaMin()` | Pašlaik spēkā esošie sliekšņi: rādītājiem un riska maskai |

## Notikums

`{ type: 'hit' | 'trace', u, v }`. Laiks ir `now`, ko izsaucējs iedeva.

- `u`, `v` ir mērķa koordinātēs: `u` no 0 līdz 1 pa platumu, `v` no 0 līdz `aspect` pa augstumu; centrs ir `0.5`, `aspect / 2`. Punkts drīkst būt līdz 0,08 ārpus robežas; ar `geometry.margin` (režīms „Tvert ap mērķi”) arī daudz tālāk.
- `hit`: jauns šāviens. `trace`: tas pats punkts kustas.

## Diagnostika

| Lauks | Saturs |
|---|---|
| `light` | Pīķis, fons, delta un citi mērījumi rādītājiem; `null`, ja kadra nav |
| `lastLaser` | Tas pats pēdējam šaušanas kadram; ārpus šaušanas `null` |
| `laserMark` | `{ x, y, t }` pēdējā punkta vieta kadrā (0..1) sarkanajam aplim |
| `present` | Punkts vēl ir redzams, tāpēc jaunu šāvienu neskaita |

## Uzvedība

Web kamera: viens kadrs ar punktu ir šāviens. IR: punktam jābūt gandrīz piesātinātam un jāparādās `irConfirmFrames` kadros gandrīz vienā vietā. Zināmās kļūdas K1–K6 ir saglabātas ([saraksts](../../../docs/DRYRAY_NEATRISINATIE.md)); tās labo posmā 11.

## Pārbaude

`tests/audits/dzinejs.cjs` salīdzina notikumus ar etalonu `tests/audits/etalons/dzinejs.json`, kas ierakstīts ar 0.18.0 kodu. Etalonu pārraksta (`--ieraksti`) tikai tad, ja uzdevums uztveršanu maina apzināti. Kadri ir imitēti; tas nav fiziska lāzera tests.
