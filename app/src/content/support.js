// Palīdzības lapa.
import { EMAIL } from './info.js';

export default {
  lv: [
    ['p', 'Sāc ar [lietotāja instrukciju](#/instrukcija). Zemāk ir biežākās problēmas.'],
    ['h2', 'Ja kaut kas nestrādā'],
    ['table', [['Ko redzi', 'Ko darīt'],
      ['„Programma neielādējās”', 'Pārbaudi internetu, pārlādē lapu un lieto Chrome vai Edge.'],
      ['„Kamerai nav atļaujas”', 'Atļauj kameru pārlūka adreses joslā, tad spied **Atjaunot kameru**.'],
      ['„Kamera ir aizņemta”', 'Aizver Zoom, Teams vai citu programmu, kas lieto kameru.'],
      ['„Mērķis nav atrasts”', 'Parādi visu lapu, novērs atspīdumus, pievirzi kameru.'],
      ['„Meklē mērķi: kodi 3/4”', 'Viens stūra kods ir aizsegts vai ārpus kadra.'],
      ['„Mērķu atpazīšana neielādējās”', 'Pārbaudi internetu un spied **Mēģināt vēlreiz**, vai lieto manuālo noteikšanu.'],
      ['Šāvieni netiek ieskaitīti', 'Samazini ekspozīciju, palaid auto kalibrāciju, aptumšo telpu.'],
      ['Parādās lieki šāvieni', 'Novērs atspīdumus un kustīgas gaismas, palielini spilgtuma slieksni.']]],
    ['h2', 'Labākam rezultātam'],
    ['ul', ['Kamerai jāredz visa mērķa lapa, un tai jāstāv nekustīgi.', 'Novērs atspīdumus un kustīgas gaismas.', 'Telefonam, ko lieto kā kameru, ekrāns jāatstāj ieslēgts.']],
    ['h2', 'Ziņojot par problēmu'],
    ['p', 'Pieraksti programmas versiju (redzama kājenē), pārlūku, kameras un lāzera modeli un to, ko redzēji ekrānā.'],
    ['note', `Atbalsts un saziņa: ${EMAIL}`]
  ],
  en: [
    ['p', 'Start with the [user guide](#/instrukcija). Common problems are below.'],
    ['h2', 'If something does not work'],
    ['table', [['What you see', 'What to do'],
      ['“The app did not load”', 'Check the internet, reload the page and use Chrome or Edge.'],
      ['“Camera access is blocked”', 'Allow the camera in the browser address bar, then press **Reconnect camera**.'],
      ['“The camera is in use”', 'Close Zoom, Teams or another program that uses the camera.'],
      ['“Target not found”', 'Show the whole sheet, remove glare, move the camera closer.'],
      ['“Looking for target: codes 3/4”', 'One corner code is covered or outside the frame.'],
      ['“Target recognition did not load”', 'Check the internet and press **Try again**, or use manual detection.'],
      ['Shots are not counted', 'Lower the exposure, run auto calibration, darken the room.'],
      ['Extra shots appear', 'Remove glare and moving lights, raise the brightness threshold.']]],
    ['h2', 'For the best result'],
    ['ul', ['The camera must see the whole target sheet and stand still.', 'Remove glare and moving lights.', 'Keep the screen on when a phone is used as a camera.']],
    ['h2', 'When you report a problem'],
    ['p', 'Note the app version (shown in the footer), the browser, the camera and laser models and what you saw on the screen.'],
    ['note', `Support and contact: ${EMAIL}`]
  ]
};
