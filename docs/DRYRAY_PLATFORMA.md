# Produkta platforma: saskarnes uzbūve

No versijas 0.18.0.

## Uzbūve

```text
┌ Augšējā josla: logotips (uz sākumu) ─────────── LV EN · profils · Pieteikties · izvēlne ┐
│ Ekrāns: šūnu sākums / iestatījumi / treniņš / lapa                                       │
└ Kājene: DRYRAY, versija, © Jānis Eglis, privātums, noteikumi, par rīku, atbalsts ───────┘
```

- Sākumā redzams tikai sešstūru gredzens ap DR zīmi. Panelis atveras, izvēloties šūnu vai „Iestatījumi”.
- Kājene ir sākuma, iestatījumu, informācijas un bibliotēkas ekrānā. Treniņā un uzdevumā tās nav, lai viss augstums paliek darbam.
- BOOT (ap 3 s) rāda, atverot sākuma adresi vai `#/kas`. To izlaiž poga, klikšķis, Esc, Enter vai atstarpe; samazinātas kustības režīmā tas ir nekustīgs, bet ilgst tikpat. Repozitorijā nebija iepriekšējas BOOT animācijas, tāpēc tā veidota no jauna ar oriģinālo logotipu.

| Adrese | Sadaļa |
|---|---|
| `#/` | Sākums |
| `#/iestatijumi` | Treniņa iestatījumi |
| `#/demo`, `#/instrukcija`, `#/par`, `#/atbalsts`, `#/privatums`, `#/noteikumi` | Sānu izvēlnes lapas |
| `#/pieteikties`, `#/konts`, `#/konts-privatums`, `#/piekluve` | [Konts un dati](DRYRAY_ARCHITECTURE.md) (9. sadaļa); vēsturiskā koncepcija: [konti](arhivs/DRYRAY_KONTI.md), [piekļuve](arhivs/DRYRAY_PIEKLUVE.md) |
| `#/izglitiba` | Izglītības sadaļa. Tai nav saites izvēlnē |

## Faili

| Daļa | Faili |
|---|---|
| Navigācija, BOOT, profila izvēlne | `app/src/shell/shell.js` |
| Lapas un atkārtoti lietojami elementi | `app/src/shell/pages.js`, `app/src/shell/dom.js` |
| Konts | `app/src/account/auth.js`, `views.js` |
| Īsie tulkojumi | `app/src/i18n.js` |
| Garie teksti LV un EN | `app/src/content/` |
| Lietotāja iestatījumi | `app/src/storage.js` |
| Apvalka stils | `app/css/shell.css` (krāsas un formas no `app.css`) |

## Izglītības sadaļa

Vispārīgās matemātikas, atmiņas un jautājumu spēles nav centrālā produkta daļa. Tās izņemtas no navigācijas. Kods paliek un ir pieejams tikai ar tiešo adresi `#/izglitiba`; 0.17.0 stāvoklis ir Git vēsturē (`main` ieraksts `240e7fb`). Apraksts: [izglītības režīms](DRYRAY_IZGLITIBA.md).

## Skārienekrāni un interaktīvās tāfeles

- Visas darbības ir ar pieskārienu, peli vai tastatūru; nekas neprasa uzbraukšanu ar peli.
- Pogas vismaz 40 px, skārienekrānā 44 px; teksts vismaz 13 px.
- Tāfele kā datora ekrāns: parastā palaišana. Tāfeles vai planšetes pārlūks: kamera strādā tikai `localhost` vai HTTPS adresē.
- No 2200×1200 px josla, izvēlne, šūnas un teksts ir lielāki.
- **Pārbaudīts tikai emulācijā.** Ar īstu tāfeli, planšeti vai telefonu nav.

## Nozares izpēte

Salīdzinošās izpētes materiāli (Mantis X, Mantis Laser Academy, SCATT, Laser Ammo, iTarget Pro, ShootOFF) nav repozitorijā vai projekta failos, tāpēc šajā versijā tie nav izmantoti. Konkurentu dizaini, kods un grafika nav kopēti.
