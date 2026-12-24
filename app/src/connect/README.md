# Savienojums starp ierīcēm

Posma 03 pirmā daļa: ziņas, rinda un apstiprinājumi. Programma šo slāni vēl nelieto, un saskarnē nekas nav mainījies.

| Fails | Kas tajā ir |
|---|---|
| `message.js` | Ziņu tipi un pārbaude |
| `link.js` | Rinda, atkārtota sūtīšana, apstiprinājumi, dubultu atmešana |
| `transports/` | Maināmi pārsūtīšanas veidi. Pašlaik tikai `broadcast.js` (viena pārlūka logi) |

## Ziņa

```json
{"v":1,"type":"hit","eventId":"tel-3:000127","sessionId":"s-1","deviceId":"tel-3","targetId":"m2","t":1768471200123,"u":0.5,"vPos":0.7}
```

| Tips | Papildu lauki | Piegāde |
|---|---|---|
| `hit` | `targetId`, `u`, `vPos` | Līdz apstiprina |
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

## Pārbaude

`tests/audits/savienojums.cjs`: divas pārlūka lapas, pārrāvums, pazudis apstiprinājums, dubulti, pārlāde, nederīgas ziņas. Tīkls starp divām ierīcēm ar to nav pārbaudīts.
