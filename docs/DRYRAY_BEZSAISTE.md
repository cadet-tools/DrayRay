# Darbība bez interneta

Izvērtēts 2026-12-22 versijai 0.15.0, papildināts versijai 0.17.0. Tabulas rindas pārbauda `tests/audits/stabilitate.cjs … bezsaiste` ar atslēgtu internetu un imitētu kameru.

> Izvērtējums ir no 0.17.0. Kopš tā: sēriju vēsture ierīcē ir (0.22.0), izglītības sadaļa ir arhīvā. 01.01.2027.: licences apliecība bez interneta uz 30 dienām ir 1.0; Jāņa atbilde uz L36: „jā un principā visam jāstrādā bez interneta”.

## Stāvoklis 01.01.2027. (pārbaudīts kodā; noteicošais, zemāk ir vēsture)

- **Testa un publiskajā vidē OpenCV.js jau ir vietnes pašas fails** ar fiksētu versiju 4.12.0 (`cloudflare/build-test.cjs`, kopš 23.12.2026.). Tāpēc jau atvērtā treniņa lapā mērķa atrašana un lāzera uztveršana internetu neprasa. Jāņa mēģinājumi ar īstu kameru šajās vidēs notika ar šo kopiju.
- **Trūkst (03-15):** lapu nevar atvērt vai pārlādēt bez interneta, jo nav service worker. Gatavs sākums ir zarā `claude/project-thread-mwjxn4-03f`, commit `34b9fab` (`cloudflare/offline.cjs`); jāpārnes uz jauno kodu.
- **Trūkst (03-15):** datorā palaistā versija (`npm start`) OpenCV.js vēl ņem no `docs.opencv.org`; jālieto tā pati 4.12.0 kopija.
- **Trūkst (03-14):** datora un telefona savienojums bez interneta (QR abos virzienos).
- Internetu vajag tikai: pirmajai atvēršanai, pieteikšanās un Drive sinhronizācijai, licences saņemšanai (pēc tam apliecība 30 dienas).

## Īsā atbilde

**Izglītības režīms** bez interneta strādā pilnībā: tas neko neielādē no ārpuses.

**Treniņš** bez interneta strādā **ar manuālu mērķa noteikšanu**. Automātiskajai noteikšanai vajag vienu failu no interneta, OpenCV.js. Viss pārējais ir projektā.

## Kas strādā

| Funkcija | Bez interneta |
|---|---|
| Programmas atvēršana, izskats, fonti, LV/EN | Jā |
| Izglītības režīms: visi uzdevumi, bibliotēka, redaktors, imports un eksports | Jā |
| Mērķu lapu sagatavošana un druka | Jā |
| Manuāla noteikšana, sērijas, punkti, rezultāti | Jā |
| Iestatījumu un vārdu saglabāšana | Jā |
| **Automātiska mērķa noteikšana** | **Nē.** Programma to pasaka un piedāvā „Mēģināt vēlreiz” |

Ja lapa ir atvērta un internets pazūd vēlāk, treniņš turpinās: OpenCV.js jau ir atmiņā. Pārlādējot lapu, to var vajadzēt lejupielādēt no jauna; vai pārlūks izmantos savu kopiju, nav garantēts.

## Ierobežojumi

1. **Vajag vietējo serveri.** `index.html` ar dubultklikšķi neatveras, tāpēc uz datora jābūt Node.js. Tas jāinstalē iepriekš.
2. **Kamera strādā tikai adresē `http://localhost` vai ar HTTPS.** Tāpēc telefonā vai planšetē nepietiek ar datora IP adresi. Programma šo iemeslu tagad nosauc.
3. **OpenCV.js versija nav fiksēta.** Adrese `4.x` rāda jaunāko 4. laidienu. Tas var mainīt mērķu atpazīšanu bez izmaiņām projektā.
4. **Fails ir liels**, ap 10 MB. Lēnā tīklā automātiskā noteikšana sāk strādāt vēlāk; līdz tam statuss ir „Ielādē mērķu atpazīšanu…”.
5. **Logam jābūt redzamam.** Neredzamā cilnē pārlūks aptur kadru apstrādi, tāpēc sērija tiek nopauzēta.
6. **Rezultātu vēstures nav.** Sērijas rezultāti pazūd, kad sāk nākamo sēriju vai aizver lapu.

## Varianti pilnai bezsaistei

| Variants | Ieguvums | Cena |
|---|---|---|
| **A. OpenCV.js projektā** (ieteikts) | Viss strādā bez interneta, versija ir fiksēta | Repozitorijs par ap 10 MB lielāks, jāpievieno licence |
| B. Service worker kešatmiņa | Pēc pirmās atvēršanas strādā bez interneta | Pirmajā reizē vajag internetu; sarežģītāki atjauninājumi |
| C. Mazāks OpenCV.js, tikai ar ArUco | Ātrāka ielāde | Jābūvē un jāuztur pašiem |

Ieteikums ir A. Tas **nav ieviests**, jo maina mērķu atpazīšanas bibliotēku: Jāņa fiziskie mēģinājumi notika ar versiju no `docs.opencv.org`. Vispirms jāsalīdzina ar īstu kameru (testu plānā F3), tāpēc jautājums ir sarakstā kā L5. Automātiskie testi jau lieto fiksētu 4.12.0 kopiju, un ar imitētu kameru tā strādā.
