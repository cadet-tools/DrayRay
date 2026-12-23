# DRYRAY arhitektūra

Šis dokuments izvērtē nākotni. No 2.–6. sadaļas izstrādāti tikai izglītības uzdevumi bez lāzera (0.16.0).

## 1. Tagad

Viena tīmekļa lapa dara visu: ieslēdz kameras, atrod mērķi, reģistrē trāpījumus, skaita punktus un zīmē ekrānu. Tas der vienam datoram, un pamatversijai to nevajag mainīt.

Versijā 0.19.0 trāpījumu noteikšana ir atdalīta [uztveršanas dzinējā](../app/src/engine/README.md). `shooter.js` vēl satur gan sērijas stāvokļus, gan zīmēšanu; tos atdala tad, kad to prasa [plāna](DRYRAY_PLANS.md) posms.

**Izvietošana.** `app/` ir statiska programma bez servera. No `main` un PR to saliek divās Cloudflare Workers vidēs un (pagaidām) GitHub Pages; skat. [Cloudflare vides](DRYRAY_CLOUDFLARE.md). Vienīgais servera kods ir testa vides piekļuves pārbaude `cloudflare/worker.mjs`.

## 2. Mērķa uzbūve

| Daļa | Atbildība | Pamats esošajā kodā |
|---|---|---|
| Vision | Kamera, mērķis, trāpījuma notikums | `engine/`, `camera.js`, `laser.js`, `aruco-opencv.js`, `homography.js` |
| Kodols | Sesija, dalībnieki, punkti, laiks | `session.js`, `scoring.js`, daļa no `shooter.js` |
| Control | Vadības saskarne | `app.js`, `menu.js`, `panel.js`, `ui.js`, `i18n.js` |
| Display | Prezentācijas skats, tikai lasīšanai | `digitalTarget.js` |
| Connect | Ierīču savienošana | jauns |

Control un Display saņem vienu un to pašu sesijas stāvokli. Tāpēc projektors vai tāfele var būt otrs logs tajā pašā datorā, bet vēlāk cita ierīce.

## 3. Trāpījuma notikums

Visi avoti (dators, telefons, elektronisks mērķis) sūta vienādu notikumu. Video netiek sūtīts.

```json
{
  "v": 1,
  "type": "hit",
  "eventId": "telefons-3:000127",
  "sessionId": "s-20270115-1",
  "deviceId": "telefons-3",
  "targetId": "merkis-2",
  "t": 1768471200123,
  "u": 0.512,
  "vPos": 0.731,
  "quality": 0.94
}
```

- `u` un `vPos` ir vieta mērķa plaknē, nevis kameras pikseļos.
- Punktus skaita centrālā sistēma, lai noteikumi visām ierīcēm ir vienādi.
- `eventId` ļauj notikumu nosūtīt atkārtoti, to neieskaitot divreiz.

## 4. Savienojums

| Variants | Plusi | Mīnusi |
|---|---|---|
| WebSocket caur vietējo serveri | Vienkāršs, viegli atkļūdot, der arī ESP32 | Vajag serveri un HTTPS vietējā tīklā |
| WebRTC datu kanāls | Tieši starp ierīcēm, šifrēts | Vajag savienošanas starpnieku, sarežģītāka atkļūdošana |
| Mākoņa serveris | HTTPS bez iestatīšanas, der dažādi tīkli | Atkarīgs no interneta, uzturēšanas izmaksas |

**Ieteikums:** sākt ar WebSocket un vienu centrālo serveri, bet notikumu formātu turēt neatkarīgu no savienojuma. Notikumi ir mazi, tāpēc WebRTC ātruma priekšrocība šeit nav izšķiroša. WebRTC atstāt gadījumam, ja vajadzēs rādīt video no telefona.

### Prasības, kas ietekmē izvēli

- Telefona kamera pārlūkā strādā tikai drošā kontekstā, tātad ar HTTPS; `localhost` izņēmums der tikai pašā ierīcē ([MDN](https://developer.mozilla.org/docs/Web/API/MediaDevices/getUserMedia)). Tas ir lielākais šķērslis vietējam Wi-Fi režīmam: vajag derīgu sertifikātu vai instalētu lietotni.
- Chrome ievieš lietotāja atļauju, ja lapa vēršas pie ierīcēm vietējā tīklā, un to attiecina arī uz WebSocket ([Chrome](https://developer.chrome.com/blog/local-network-access), [WebSocket paziņojums](https://groups.google.com/a/chromium.org/g/blink-dev/c/O6GMKt44Ups)). Pirms izvēles tas jāizmēģina ar reālām ierīcēm.
- Manuāla ekspozīcija nav pieejama visos telefonos un pārlūkos. Tas jāpārbauda katram modelim.

## 5. Savienošana, laiks un pārrāvumi

1. **QR kods.** Vadības ekrāns rāda adresi ar īslaicīgu, vienreiz lietojamu kodu. Vadītājs ierīci apstiprina.
2. **Autentifikācija.** Pēc pievienošanas ierīce saņem savu sesijas atslēgu ar ierobežotu termiņu. Display ierīces var tikai lasīt.
3. **Laiks.** Ierīce regulāri izmēra starpību ar serveri un pievieno labotu laiku. Precizitāte jāizmēra; līdz tam nevajag solīt reakcijas laika salīdzināšanu starp ierīcēm.
4. **Pārrāvumi.** Ierīce glabā neapstiprinātos notikumus un pēc savienojuma atjaunošanas tos nosūta. Serveris apstiprina katru `eventId`.

## 6. Izglītības režīms un ārējie mērķi

- **Uzdevumi bez lāzera** (izdarīts, `app/src/edu/`): laukums pārvērš pieskārienu vērtībā, un uzdevuma loģika ekrānu nepazīst. Tāpēc lāzeru vēlāk var pievienot kā vēl vienu ievadi, skat. [aprakstu](DRYRAY_IZGLITIBA.md).
- **Projektors vai tāfele ar HDMI/USB-C:** atsevišķs Display logs otrajā ekrānā. Nav vajadzīgs tīkls, tāpēc šis ir pirmais solis.
- **Tāfeles pārlūks:** tas pats Display skats, pievienots ar QR kodu.
- **Arduino vai ESP32:** mērķis sūta to pašu `hit` notikumu. Ja tas zina tikai zonu, nevis vietu, notikumā ir `zone` lauks `u` un `vPos` vietā.

## 7. Datu drošība

- Video apstrādāt tikai ierīcē un nesaglabāt.
- Skolēniem pēc noklusējuma lietot segvārdu vai numuru, nevis pilnu vārdu.
- Pirms mākoņa režīma noteikt datu glabāšanas termiņu, dzēšanu un pārziņa pienākumus.

## 8. Dizaina koncepcija

Ieviesta versijā 0.14.0 un aprakstīta atsevišķi: [DRYRAY dizaina koncepcija](DRYRAY_DIZAINS.md). Vieta izglītības un prezentācijas režīmam ir tās 7. sadaļā.
