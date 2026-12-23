// Atbalsta un palīdzības centrs. Kontaktadrese vēl nav noteikta, tāpēc tāda nav izdomāta.
export default {
  lv: [
    ['p', 'Sāc ar [lietotāja instrukciju](#/instrukcija). Zemāk ir biežākās problēmas.'],
    ['h2', 'Ja kaut kas nestrādā'],
    ['table', [['Ko redzi', 'Ko darīt'],
      ['„Programma neielādējās”', 'Palaid START_WINDOWS.bat un atver http://localhost:8000. Failu neatver ar dubultklikšķi.'],
      ['„Kamerai nav atļaujas”', 'Atļauj kameru pārlūka adreses joslā, tad spied **Atjaunot kameru**.'],
      ['„Kamera ir aizņemta”', 'Aizver Zoom, Teams vai citu programmu, kas lieto kameru.'],
      ['„Mērķis nav atrasts”', 'Parādi visu lapu, novērs atspīdumus, pievirzi kameru.'],
      ['„Meklē mērķi: kodi 3/4”', 'Viens stūra kods ir aizsegts vai ārpus kadra.'],
      ['„Mērķu atpazīšana neielādējās”', 'Pārbaudi internetu un spied **Mēģināt vēlreiz**, vai lieto manuālo noteikšanu.'],
      ['Šāvieni netiek ieskaitīti', 'Samazini ekspozīciju, palaid auto kalibrāciju, aptumšo telpu.'],
      ['Parādās lieki šāvieni', 'Novērs atspīdumus un kustīgas gaismas, palielini spilgtuma slieksni.']]],
    ['h2', 'Zināmie ierobežojumi'],
    ['ul', ['Fiziskā simulatora gatavība nav apstiprināta.', 'Ir zināmas, vēl nelabotas trāpījumu reģistrācijas kļūdas: nekustīgs gaišs laukums var bloķēt šāvienus, punkta vieta var nobīdīties līdz 6 mm, liels gaišs laukums var tikt ieskaitīts kā šāviens, krāsu filtrs neietekmē galveno detektoru.', 'Rezultātu vēsture netiek saglabāta.']],
    ['h2', 'Ziņojot par problēmu'],
    ['p', 'Pieraksti programmas versiju (redzama kājenē), pārlūku, kameras un lāzera modeli un to, ko redzēji ekrānā.'],
    ['note', 'Atbalsta saziņas kanāls vēl nav noteikts. Tas tiks pievienots pirms produkta piedāvāšanas lietotājiem.']
  ],
  en: [
    ['p', 'Start with the [user guide](#/instrukcija). Common problems are below.'],
    ['h2', 'If something does not work'],
    ['table', [['What you see', 'What to do'],
      ['“The app did not load”', 'Run START_WINDOWS.bat and open http://localhost:8000. Do not double-click the file.'],
      ['“Camera access is blocked”', 'Allow the camera in the browser address bar, then press **Reconnect camera**.'],
      ['“The camera is in use”', 'Close Zoom, Teams or another program that uses the camera.'],
      ['“Target not found”', 'Show the whole sheet, remove glare, move the camera closer.'],
      ['“Looking for target: codes 3/4”', 'One corner code is covered or outside the frame.'],
      ['“Target recognition did not load”', 'Check the internet and press **Try again**, or use manual detection.'],
      ['Shots are not counted', 'Lower the exposure, run auto calibration, darken the room.'],
      ['Extra shots appear', 'Remove glare and moving lights, raise the brightness threshold.']]],
    ['h2', 'Known limitations'],
    ['ul', ['Readiness of the physical simulator is not confirmed.', 'There are known hit detection errors that are not fixed yet: a still bright area can block shots, the dot position can be off by up to 6 mm, a large bright area can be counted as a shot, and the colour filter does not affect the main detector.', 'No history of results is kept.']],
    ['h2', 'When you report a problem'],
    ['p', 'Note the app version (shown in the footer), the browser, the camera and laser models and what you saw on the screen.'],
    ['note', 'A support contact channel has not been chosen yet. It will be added before the product is offered to users.']
  ]
};
