# Savienojums starp ierīcēm

Posma 03 pirmās daļas: ziņas, rinda, apstiprinājumi (03.a) un savienošana ar vienreizēju kodu (03.b). Saskarnē to lieto [`flow/connect.js`](../flow/connect.js) (03.c): QR kods, telefona kameras tiešraide datorā un (0.27.0) telefons kā treniņa kamera (`setPhoneCamera` failā [`camera.js`](../camera.js)). [`flow/boards.js`](../flow/boards.js) (0.28.0) ir dalībnieka telefons: adrese `#/savienot/d/<noslēpums>`, katram dalībniekam savs savienojums.

| Fails | Kas tajā ir |
|---|---|
| `message.js` | Ziņu tipi un pārbaude |
| `link.js` | Rinda, atkārtota sūtīšana, apstiprinājumi, dubultu atmešana |
| `register.js` | Pieteikšanās ar QR: šifrēta anketa caur starpnieku, apstiprinājums telefonam |
| `pairing.js` | Savienošana: noslēpums QR kodā, istaba starpniekā, šifrēšana, vadītāja apstiprinājums |
| `relay.js`, `config.js` | Starpnieka klients un adrese; starpnieks: [`starpnieks/`](../../../starpnieks/README.md) |
| `transports/` | Maināmi pārsūtīšanas veidi: `broadcast.js` (viena pārlūka logi), `webrtc.js` (tieši starp ierīcēm) |

## Ziņa

```json
{"v":1,"type":"hit","eventId":"tel-3:000127","sessionId":"s-1","deviceId":"tel-3","targetId":"m2","t":1768471200123,"u":0.5,"vPos":0.7}
```

| Tips | Papildu lauki | Piegāde |
|---|---|---|
| `hit` | `targetId`, `u`, `vPos` | Līdz apstiprina |
| `board` | `targetId`, `state`, `ex`, `n`, `name`, `scored`, `count`, `total`, `best`, `of`, `call`, `elapsed`, `shots` (līdz 60: `[u, v, punkti, laiks]`), `traces` | Vienreiz; dalībnieka telefonam |
| `lesson` | `targetId`, `step`, `position`, `positions`, `ahead`, `series`, `of`, `pass`, `passes`, `moved`, `elapsed`, `duration`, `fullscreen`, `awake` | Vienreiz; nodarbības dalībniekam |
| `here` | `targetId`, `what`: `presence`, `safety`, `position`, `left` | Līdz apstiprina |
| `command` | `targetId`, `action`: `start`, `pause`, `resume`, `stop` | Līdz apstiprina |
| `status` | `targetId`, `state` | Vienreiz; svarīgs tikai jaunākais |
| `ack` | `ack` (apstiprinātais `eventId`) | Vienreiz |

`t` ir sūtītāja pulkstenis; ierīču laika starpību vēl nemēra, tāpēc to nevar lietot reakcijas laiku salīdzināšanai.

## Lietošana

```js
const link = createLink({ sessionId, deviceId, peer, transport, onMessage, onChange });
link.send('hit', { targetId: 'm2', u: 0.5, vPos: 0.7 }); // eventId vai null (nederīga ziņa, pilna rinda)
```

- Rinda un jau saņemto numuri ir `localStorage`, tāpēc lapas pārlāde neko nepazaudē un neieskaita divreiz. Ja glabāt nevar, `persisted()` ir `false`.
- `peer` ierobežo saiti līdz vienai ierīcei. Tas nav drošības mehānisms pats par sevi: to, kas drīkst pieslēgties, nosaka savienošana ar vienreizēju kodu (nākamais solis).

## Savienošana

1. Dators: `newSecret()`, parāda to QR kodā un izsauc `hostPair`.
2. Telefons: noskenē un izsauc `guestPair`. Kods der vienai ierīcei un 10 minūtes.
3. Vadītājs ierīci apstiprina (`approve`). Tad abas puses saņem `{ transport, sessionId, peer }`, ko dod `createLink`.

Vēl nav: sūtīšanas caur starpnieku, ja tiešs savienojums neizdodas (`direct-failed`), un atkārtotas savienošanas pēc pārrāvuma bez jauna koda.

## Pārbaude

`tests/audits/savienojums.cjs`: divas pārlūka lapas, pārrāvums, pazudis apstiprinājums, dubulti, pārlāde, nederīgas ziņas. `tests/audits/starpnieks.cjs`: starpnieka kods ar imitētām Google klasēm un savienošana starp divām pārlūka sesijām. Īsts Apps Script un tīkls starp divām ierīcēm ar to nav pārbaudīti.
