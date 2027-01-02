// „Par DRYRAY”: produkts blokos pēc docs/DRYRAY_PRODUKTS.md. Kājenē ir tikai CADET.LV, DRYRAY, versija un privātuma politika.
import { OWNER, EMAIL, COPYRIGHT } from './info.js';

export default {
  lv: [
    ['p', 'DRYRAY (DR) ir lāzera šaušanas treniņu sistēma pārlūkā. Šauj ar treniņu lāzeru pa mērķi: kamera atrod trāpījumu, programma skaita punktus un parāda rezultātu.'],
    ['cards', [
      ['Individuālais treniņš', [['p', 'Vingrinājumi precizitātei, ātrumam un reakcijai. Var trenēties vienatnē vai ar draugiem un sacensties dueļos.']]],
      ['Grupu nodarbības', [['p', 'Dalībnieki piesakās ar QR kodu. Vadītājs sagatavo nodarbību, seko dalībnieku trāpījumiem un saglabā rezultātus. Telefonā dalībnieks redz savu mērķi.']]],
      ['Aprīkojums', [['p', 'Dators, web kamera, sarkanais treniņu lāzers un drukāts mērķis. Ieteicama global shutter kamera ar IR lāzeru. Telefonu var lietot kā kameru.']]],
      ['Drošība', [['ul', ['Tikai acīm drošs treniņu lāzers.', 'Netēmē uz cilvēkiem, dzīvniekiem vai spīdīgām virsmām.', 'Ierocī nav īstas munīcijas.', 'Bērni trenējas pieaugušā uzraudzībā.']]]],
      ['Privātums', [['p', 'Video neieraksta un serverī neglabā. Rezultāti paliek tavā ierīcē. [Privātuma politika](#/privatums)']]],
      ['Palīdzība un saziņa', [['p', '[Lietotāja instrukcija](#/instrukcija) · [Palīdzība](#/atbalsts) · [Lietošanas noteikumi](#/noteikumi)'], ['p', `${OWNER} · ${EMAIL}`]]]
    ]],
    ['h2', 'Autortiesības un licences'],
    ['p', `${COPYRIGHT}. Visas tiesības aizsargātas.`],
    ['table', [['Ārējais resurss', 'Licence', 'Kur lieto'],
      ['OpenCV.js (OpenCV)', 'Apache-2.0', 'Mērķa stūru kodu atpazīšana'],
      ['Inter (The Inter Project Authors)', 'SIL OFL 1.1', 'Teksta fonts'],
      ['Oswald (The Oswald Project Authors)', 'SIL OFL 1.1', 'Virsrakstu fonts'],
      ['Piper balss en_US-joe (Open Home Foundation)', 'CC0', 'Ieraksts „Enemy down”']]]
  ],
  en: [
    ['p', 'DRYRAY (DR) is a laser shooting training system in the browser. Shoot a training laser at a target: the camera finds the hit, the app counts the points and shows the result.'],
    ['cards', [
      ['Individual training', [['p', 'Exercises for precision, speed and reaction. Train alone or with friends and compete in duels.']]],
      ['Group lessons', [['p', 'Participants sign up with a QR code. The leader prepares a lesson, follows the hits of the participants and saves the results. On a phone a participant sees their own target.']]],
      ['Equipment', [['p', 'A computer, a webcam, a red training laser and a printed target. A global shutter camera with an IR laser is recommended. A phone can be used as a camera.']]],
      ['Safety', [['ul', ['Only an eye-safe training laser.', 'Never aim at people, animals or shiny surfaces.', 'No live ammunition in the weapon.', 'Children train under adult supervision.']]]],
      ['Privacy', [['p', 'Video is not recorded or stored on a server. Results stay on your device. [Privacy policy](#/privatums)']]],
      ['Help and contact', [['p', '[User guide](#/instrukcija) · [Help](#/atbalsts) · [Terms of use](#/noteikumi)'], ['p', `${OWNER} · ${EMAIL}`]]]
    ]],
    ['h2', 'Copyright and licences'],
    ['p', `${COPYRIGHT}. All rights reserved.`],
    ['table', [['Third-party asset', 'Licence', 'Used for'],
      ['OpenCV.js (OpenCV)', 'Apache-2.0', 'Recognising the target corner codes'],
      ['Inter (The Inter Project Authors)', 'SIL OFL 1.1', 'Text font'],
      ['Oswald (The Oswald Project Authors)', 'SIL OFL 1.1', 'Heading font'],
      ['Piper voice en_US-joe (Open Home Foundation)', 'CC0', 'The “Enemy down” recording']]]
  ]
};
