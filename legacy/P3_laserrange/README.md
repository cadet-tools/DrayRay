# Lāzera šautuve — treniņu sistēma

Pārlūkā darbināma lāzermunīcijas treniņu sistēma. Bez instalācijas, bez admin tiesībām,
viss kods ir tavs. Atbalsta 1–4 šāvējus, 1–4 kameras, automātisku vai manuālu mērķa
noteikšanu, vērtēšanu pa gredzeniem, skaņas komandas un katram šāvējam savu logu ar
tūlītēju rezultātu pēc sērijas.

## Faili

    index.html          galvenā lietotne (atver šo)
    styles.css          noformējums
    src/app.js          loģika, šāvēju logi, stāvokļu mašīna
    src/vision.js       homogrāfija, vērtēšana, lāzera detektēšana
    src/audio.js        skaņas efekti un balss komandas
    targets/merkis.html izdrukājamais mērķis

## Palaišana

Kamerai vajadzīga droša vide (HTTPS vai localhost), tāpēc fails ar dubultklikšķi nederēs.
Divi varianti:

**A) GitHub Pages (ieteicams — bezmaksas, HTTPS, nekas nav jāinstalē)**
1. Izveido repozitoriju, augšupielādē visus failus (saglabājot mapju struktūru).
2. Settings → Pages → Branch: main → Save.
3. Atver `https://tavs-lietotajs.github.io/repo/`.

**B) Lokāli (bez interneta)**
Mapē, kur ir `index.html`:

    python3 -m http.server 8000

Tad atver `http://localhost:8000`.

## Lietošana

1. Izdrukā `targets/merkis.html` (mērogs 100%) un pielīmē sienā. Vienam šāvējam — viens mērķis.
2. Atver `index.html`. Iestati šāvēju skaitu, kameru skaitu, šāvienu skaitu, noteikšanas veidu
   un mērķa platumu cm. Spied **Izveidot** un atļauj kameras pieeju.
3. Katrā šāvēja logā izvēlies kameru un lāzera krāsu.
4. **Kalibrē:**
   - *Manuāli:* spied „Kalibrēt" un noklikšķini mērķa 4 stūru kvadrātus secībā 1→2→3→4.
   - *Automātiski:* spied „Kalibrēt" — programma atrod stūru kvadrātus pati.
   Pēc kalibrēšanas logā parādās zaļas mērķa robežas un gredzeni virsū papīram — ja sakrīt,
   viss kārtībā.
5. Spied **Sākt** (vienam šāvējam) vai **Sākt visiem**. Pēc atskaites 3-2-1-Uguni var šaut.
6. Katrs trāpījums tiek novērtēts un parādīts logā. Pēc noteiktā šāvienu skaita logs uzreiz
   parāda virtuālo mērķi ar šāvienu secību un kopējiem punktiem — neatkarīgi no pārējiem.
7. **Restart** (viens vai visiem) sāk jaunu sēriju, saglabājot kalibrēšanu.

## Vērtēšana

10 gredzeni (10 centrā … 1 malā), garām = 0. Grupas izmērs tiek rēķināts no ievadītā mērķa
platuma cm un rādīts milimetros.

## Piezīmes un regulēšana

- **Lāzera krāsa.** Sarkans un zaļš ir droši detektējami. Infrasarkanos vairums webkameru
  neredz (IS filtra dēļ). Izvēlies krāsu logā atbilstoši savai munīcijai.
- **Pulsējošs lāzers.** Sistēma skaita katru jaunu uzliesmojumu kā šāvienu. Nepārtraukts
  (vienmēr ieslēgts) lāzers tiks ieskaitīts tikai vienreiz, līdz pazūd — treniņam izmanto
  pulsa režīmu (uzliesmojums pie sprūda).
- **Viltus trāpījumi.** Ja lampas vai logs tiek skaitīti, izmanto krāsu filtru (nevis „jebkura")
  un tumšāku telpu. Slieksnis kodā ir 235 (skat. `app.js`, mainīgais `thr`).
- **Automātiskā noteikšana** ir eksperimentāla: tā pieņem, ka mērķis aizņem lielāko kadra daļu
  un stūru kvadrāti ir tumšākie objekti. Sarežģītā fonā izmanto manuālo — tā ir nelokāmi uzticama.
- **Vairāki šāvēji vienā kamerā:** kalibrē katram savu mērķi atsevišķi; katrs logs detektē
  tikai savā zonā, tāpēc tie nejaucas.

## Idejas nākamajām versijām

- Sesijas vēsture un CSV/PDF protokols audzēkņiem (rezultāti, datums, grupa).
- Bestātais/sliktākais šāviens, vidējā trāpījuma punkta (MPI) nobīde no centra.
- Treniņa režīmi: uz laiku, „duelis" starp diviem šāvējiem, krītošie mērķi.
- Reālā ArUco automātiskā kalibrēšana (noturīgāka par krāsu/tumšo stūru metodi).
- Mērķa siluetu izvēle (precīzais, silueta, reakcijas).
- Līderu tabula un atzīmju sistēma.
- Tālvadība: instruktora skats telefonā, šāvēju logi uz lielā ekrāna.
