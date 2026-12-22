# Šaušanas treniņš — ArUco auto kalibrācija

Šī ir sākuma faila pārkārtota versija: HTML, CSS un JavaScript ir sadalīts pa moduļiem, lai vēlāk varētu pievienot vairāk funkciju.

## Mērķa ArUco kodi

Izmantotā vārdnīca: `DICT_4X4_50`

| Stūris | ID |
|---|---:|
| Augšējais kreisais (TL) | 10 |
| Augšējais labais (TR) | 20 |
| Apakšējais labais (BR) | 30 |
| Apakšējais kreisais (BL) | 40 |

Svarīgi: kodā un uz mērķa jābūt tieši tai pašai vārdnīcai un tiem pašiem ID.

## Drukājamais mērķis

Faili ir mapē `targets/`:

- `target_A4_aruco_4x4_50_ids_10_20_30_40.svg` — labākais drukai.
- `target_A4_aruco_4x4_50_ids_10_20_30_40.png` — rezerves variants.
- Atsevišķie PNG marķieri: `aruco_dict_4x4_50_id...png`.

Drukāt 100% mērogā. Sagatavotajā A4 mērķī kalibrācijas platums starp kreisā un labā marķiera centru ir `151.0 mm` jeb `15.1 cm`.
Tāpēc lietotnē lauks "Kalibrācijas platums" pēc noklusējuma ir `15.1` cm.

## Palaišana


### Windows vienkāršā palaišana

Neatver `index.html` ar dubultklikšķi. Tas dos CORS kļūdu, jo pārlūks bloķē moduļus no `file://` adreses.

Windows datorā atver mapi un palaid:

```text
START_WINDOWS.bat
```

Tas palaidīs lokālo serveri un programma jāatver šeit:

```text
http://localhost:8000
```

Vienkāršākais:

```bash
cd shooting-simulator-aruco
python -m http.server 8000
```

Tad atver:

```text
http://localhost:8000
```

Kamera pārlūkā parasti strādā tikai uz `localhost` vai `https`.

## Auto kalibrācija

Lietotne mēģina ielādēt OpenCV.js no oficiālā OpenCV CDN. Auto kalibrācija strādā tad, ja ielādētais OpenCV.js build satur ArUco/objdetect moduli.
Ja ArUco modulis nav pieejams, programma saglabā manuālo kalibrāciju.

## Failu struktūra

```text
index.html
css/app.css
src/
  app.js
  aruco-opencv.js
  camera.js
  config.js
  digitalTarget.js
  dom.js
  homography.js
  laser.js
  scoring.js
targets/
tools/
```

## Kur mainīt marķieru ID

`src/config.js`

```js
markerIds: {
  topLeft: 10,
  topRight: 20,
  bottomRight: 30,
  bottomLeft: 40
}
```

Ja maini ID, jāpārģenerē vai jānomaina arī drukājamais mērķis.
