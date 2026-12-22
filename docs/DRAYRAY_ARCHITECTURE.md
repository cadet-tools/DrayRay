# DrayRay arhitektūra

Šis dokuments izvērtē nākotni. Nekas no 2.–6. sadaļas vēl nav izstrādāts.

## 1. Tagad

Viena tīmekļa lapa dara visu: ieslēdz kameras, atrod mērķi, reģistrē trāpījumus, skaita punktus un zīmē ekrānu. Tas der vienam datoram, un pamatversijai to nevajag mainīt.

Galvenā robeža nākotnei: `shooter.js` (ap 1390 rindu) vienlaikus satur detekciju, sesijas stāvokļus un zīmēšanu. Pirms vairāku ierīču režīma šīs trīs daļas pakāpeniski jāatdala, pa vienai un ar testiem.

## 2. Mērķa uzbūve

| Daļa | Atbildība | Pamats esošajā kodā |
|---|---|---|
| Vision | Kamera, mērķis, trāpījuma notikums | `camera.js`, `laser.js`, `aruco-opencv.js`, `homography.js` |
| Kodols | Sesija, dalībnieki, punkti, laiks | `session.js`, `scoring.js`, daļa no `shooter.js` |
| Control | Vadības saskarne | `app.js`, `menu.js` |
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

- **Projektors vai tāfele ar HDMI/USB-C:** atsevišķs Display logs otrajā ekrānā. Nav vajadzīgs tīkls, tāpēc šis ir pirmais solis.
- **Tāfeles pārlūks:** tas pats Display skats, pievienots ar QR kodu.
- **Arduino vai ESP32:** mērķis sūta to pašu `hit` notikumu. Ja tas zina tikai zonu, nevis vietu, notikumā ir `zone` lauks `u` un `vPos` vietā.

## 7. Datu drošība

- Video apstrādāt tikai ierīcē un nesaglabāt.
- Skolēniem pēc noklusējuma lietot segvārdu vai numuru, nevis pilnu vārdu.
- Pirms mākoņa režīma noteikt datu glabāšanas termiņu, dzēšanu un pārziņa pienākumus.

## 8. Dizaina koncepcija

Pamatā ir Jāņa paša makets [`DIZAINS.pptx`](../design/DIZAINS.pptx): sešas šūnas ap DR zīmi un paneļi sānos.

![Izvēlnes makets](ekranuznemumi/makets_izvelne.jpg)

| Skats tagad | Problēma | Ieteikums |
|---|---|---|
| [Izvēlne](ekranuznemumi/D3_izvelne.jpg) | Šūnas stiepjas dažādos augstumos, divas ir tukšas | Sešas vienādas šūnas, katrai viens uzdevums un redzama vērtība |
| [4 šāvēji](ekranuznemumi/D3_4_saveji_1366.jpg) | Punkti aizklāti | Punktu panelim rezervēta vieta; kamera saraujas pirmā |
| [Rezultāti](ekranuznemumi/D3_rezultati.jpg) | Statuss zem pogas | Statuss vienmēr loga galvenē |
| [Iestatījumi](ekranuznemumi/D3_iestatijumi.jpg) | Tehniskie slīdņi redzami visiem | Vienkāršais skats un atsevišķs „Papildu” |

Vienotie principi:

- **Krāsas:** melni pelēks fons, balts teksts. Sarkanais paliek zīmolam un bīstamām darbībām; „Sākt” ir zaļš. Tagad „Sākt”, „Pārtraukt” un brīdinājumi ir vienādi sarkani.
- **Dalībnieks:** vārds vai numurs, sava krāsa un lieli punkti. Marķieru ID un kameras nosaukums paliek detaļās.
- **Statuss:** viens teikums un nākamais solis, piemēram, „Kamera atvienota. Pievieno to un spied Atjaunot”.
- **Lasāmība:** teksts vismaz 14 px, pogas vismaz 44 px augstas, garumzīmes nedrīkst tikt nogrieztas.
- **Izmēri:** dators 1366 × 768, 1920 × 1080 un planšete abos virzienos.
