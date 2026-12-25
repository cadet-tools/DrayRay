# Plāns

Viens posms ir viens PR. Katrs beidzas ar versiju, ko Jānis var izmēģināt. Versijas numuru aģents palielina pēc kārtas, sākot ar 0.19.0.

## Secība un statuss

Rindas ir izpildes secībā, ne numuru secībā; posmu numurus un uzdevumu failus nepārdēvē.

| Kārta | Darbs | Statuss |
|---|---|---|
| 1 | 01 [Dzinēja atdalīšana](uzdevumi/01_dzinejs.md) | 0.19.0, apvienots |
| 2 | 02 [Lietotāja ceļš, DRYRAY nosaukums, drošības animācijas](uzdevumi/02_lietotaja_cels.md) | 0.20.0 un 0.20.1, apvienots |
| 3 | Cloudflare testa un publiskā vide ([apraksts](DRYRAY_CLOUDFLARE.md)) | 0.20.2, apvienots |
| 4 | 04 pamati: konts, dati, privātums | 0.21.0, apvienots |
| 5 | 02 posma labojumi: kameras skats, saskarne, BOOT, kameras izvēle | 0.21.1–0.21.3, apvienots; posma saskarnes labojumi noslēgti (Jānis, 2026-12-24) |
| 6 | Uztveršana un telefons: auto kalibrācija, mērķa kustība, sarkanais lāzers uz gaiša fona, telefona skati | 0.21.4–0.21.7, apvienots; fiziskās pārbaudes nav pabeigtas |
| 7 | 04.a Sēriju vēsture ierīcē un šāvienu tabula (dalībnieku uzvarētājs, distance, „Pielāgojas…”) | 0.22.0–0.23.1, apvienots (arī grafiki, analīze, atskaņošana, vadītāja grupas, obligāts vārds un uzvārds) |
| 8 | Trāpījumi ap mērķi (skat. zemāk) | Nav sākts; kārtu nosaka Jānis |
| 9 | 03 [Savienojums starp ierīcēm](uzdevumi/03_savienojums.md), arī „Savienot ar datoru”, dalībnieka telefons un QR dalībnieku anketa | **Sākts**: 03.a–03.c apvienoti (0.24.0–0.27.0), telefonu kā kameru Jānis pārbaudīja praksē 2026-12-25; 03.d dalībnieka telefons (0.28.0) gaida apvienošanu un pārbaudi; 03.e un 03.f nav sākti; L1–L5 apstiprināti 2026-12-24 ([koncepcija](uzdevumi/03_savienojums.md)) |
| 10 | 04 [Google konts un sinhronizācija](uzdevumi/04_google_progress.md) | Nav sākts (vajag Jāņa Google OAuth klientu) |
| 11 | 05 [Vingrinājumi un dueļi](uzdevumi/05_vingrinajumi_duelji.md) | **0.32.0 gaida apvienošanu un pārbaudi**: vingrinājumi un dueļi individuālajā vidē pie vienas kameras; vadītāja nodarbībā un ar vairākām kamerām vēl nav |
| — | Mērķu bibliotēka un vadības lapa (Jāņa prasība 2026-12-25) | **0.36.0 gaida apvienošanu un pārbaudi ar izdrukātām lapām**; zonu punkti vēl netiek skaitīti |
| 12 | 06 [Trases un taktiskie uzdevumi](uzdevumi/06_trases.md) | Nav sākts |
| 13 | 07 [DRYRAY Studio](uzdevumi/07_studio.md) | Nav sākts |
| 14 | 08 [Izaicinājumi un pamatkurss](uzdevumi/08_izaicinajumi_kurss.md) | Nav sākts |
| 15 | 09 [Vadītāja vide](uzdevumi/09_vaditajs.md) | Nav sākts |
| 16 | 10 [Licences un maksa](uzdevumi/10_licences.md) | Nav sākts |
| 17 | 11 [Testēšana un dzinēja uzlabojumi](uzdevumi/11_testesana.md) | Nav sākts |
| 18 | 12 [Publicēšana un pārdošana](uzdevumi/12_publicesana.md) | Nav sākts |
| 19 | 13 [Sensoru mērķi](uzdevumi/13_sensori.md) | Nav sākts |

## Piezīmes par paveikto

**02. posma labojumi (versija 0.21.1; arī [Jāņa praktiskās pārbaudes atradumi](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 7. sadaļa):** atjauno [salīdzinājuma](DRYRAY_SASKARNE_SALIDZINAJUMS.md) B kategorijas funkcijas (S1–S8, S10, S13, T5, I5) un izvēli «Kamera / Grafiskais» ([produkts](DRYRAY_PRODUKTS.md) 3. sadaļa). Ieteikums: pirms 03. un 04. posma, lai fiziskos izmēģinājumus var sākt ar kameras skatu. Nevienu atšķirību neizņem no plāna bez Jāņa apstiprinājuma.

Versijā 0.21.2 tajā pašā PR salaboti saskarnes atradumi no pārbaudes ar web kameru. Uztveršanas atradumus P4, P5 (K4) un P10 pēc Jāņa lēmuma dara jau pirms 03. posma, atsevišķā PR (0.21.4). Pārējais 11. posma saturs nemainās ([neatrisinātie](DRYRAY_NEATRISINATIE.md)).

**Telefona loma (Jāņa 2026-12-23 ierosinājums):** vadītāja vadība notiek datorā, telefons ir kamera vai stacija, kas sinhronizēta ar datoru. To dara [03. posmā](uzdevumi/03_savienojums.md); tagad atsevišķu telefona vidi nebūvē. Ieteikums: telefonā atstāt individuālo treniņu un pēc 03. posma stacijas ekrānu, bet vadītāja vidi ar vairākiem šāvējiem telefonā nepiedāvāt.

**0.21.5 (2026-12-24):** Jāņa telefona pārbaudes labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 10. sadaļa). Jāņa lēmums: vadītāja vidi telefonā nerāda. 03. posma sarakstā iekļauta **„Savienot ar datoru”** (telefons kā kamera). Gaida pārbaudi ar īstu telefonu un datoru.

**0.21.6 (2026-12-24):** sarkanā lāzera uztveršana uz pelēkā un baltā; gaida Jāņa pārbaudi.

**0.21.7 un 0.22.0 (2026-12-24):** telefonā vairāki dalībnieki vienā skatā, ekrāni guļus, iekrāsoti trāpītie gredzeni; dalībnieku šāvienu tabula ar uzvarētāju un ātrāko trāpījumu, numurēti garāmšāvieni, „Pielāgojas…”, distances izvēle, sēriju vēsture ierīcē („Mans progress” un „Rezultāti”). Gaida Jāņa pārbaudi ar īstu aprīkojumu.

**0.23.0 (2026-12-24):** Jāņa izmēģinājuma labojumi ([saraksts](DRYRAY_SASKARNE_SALIDZINAJUMS.md), 12. sadaļa). No 09. posma agrāk izdarītas dalībnieku grupas un rezultātu analīze vadītājam.

**Trāpījumi ap mērķi (Jāņa prasība, 2026-12-24; nav sākts):** jāredz, kur dalībnieks šauj, arī ārpus lapas. Šobrīd uztver tikai šauru joslu ap kalibrēto taisnstūri (dzinēja zona: apraksta taisnstūris ×1,12, t. i., ap 6 % katrā pusē); tālāks šāviens netiek ieskaitīts vispār. Priekšlikums: vietu rēķināt no lapas marķieriem plašākā zonā; blakus mērķiem zonu dalīt pa vidu un robežas gadījumu atzīmēt „neskaidrs”; darīt atsevišķā solī ar pārbaudi ar īstu aprīkojumu (vairāk fona nozīmē vairāk viltus šāvienu risku).

**Obligāts nosacījums:** pirms produktu nodod reālai lietošanai, jābūt veiktām fiziskās darbības un drošības pārbaudēm ar īstu aprīkojumu.

Posmi 01–09 ir pirmās pārdodamās versijas saturs; 10–12 to padara pārdodamu; 13 ir vēlāk.

**Pieņemtais risks:** īstā aprīkojuma pārbaude ir posmā 11. Ja telefons vai kamera uztvers slikti, trasēm un ātruma dueļiem var vajadzēt papildu darbu.
