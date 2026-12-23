// Lietotāja instrukcija programmā. Pilnā versija ar attēliem: docs/LIETOTAJA_INSTRUKCIJA.md un docs/USER_GUIDE.md.
// Bloki: ['h2', teksts] ['p', teksts] ['note', teksts] ['ul'|'ol', [..]] ['table', [[galvene..], [rinda..]]]
// Saite tekstā: [nosaukums](#/lapa) vai [nosaukums](https://adrese).
export default {
  lv: [
    ['note', 'Treniņa režīms ir pārbaudīts ar imitētu kameru. Ar īstu kameru, mērķi un lāzeru šī versija vēl nav pārbaudīta, tāpēc punktus neizmanto sacensībās.'],
    ['h2', 'Drošība'],
    ['ul', ['Lieto tikai treniņa lāzeru ar zināmu, acīm drošu klasi.', 'Nekad nevērs lāzeru pret cilvēkiem, dzīvniekiem, spoguļiem vai spīdīgām virsmām.', 'IR lāzera stars nav redzams, tāpēc rīkojies īpaši uzmanīgi.', 'Telpā nedrīkst būt īsta munīcija.']],
    ['h2', 'Kas vajadzīgs'],
    ['ul', ['Dators ar Chrome vai Edge.', 'Web kamera un redzams lāzers vai IR kamera un IR lāzers.', 'Printeris un A4 papīrs.', 'Internets automātiskajai mērķa noteikšanai. Bez tā strādā manuālā.']],
    ['h2', 'Treniņa soļi'],
    ['ol', ['Sākuma ekrānā atver **Mērķi drukāšanai** un izdrukā lapas 100% mērogā. Katram dalībniekam savu.', 'Izvēlies dalībnieku skaitu, šāvienu skaitu, mērķa noteikšanu un kameras.', 'Spied **Uz treniņu** un atļauj kameru.', 'Pavērs kameru tā, lai redzama visa lapa. Pie vārda jāparādās **Gatavs**.', 'Spied **Sākt** vai **Sākt visiem**. Pēc atskaites var šaut.', 'Sērija beidzas, kad izšauti visi šāvieni.']],
    ['table', [['Poga', 'Taustiņš', 'Ko dara'], ['Sākt', 'Atstarpe vai Enter', 'Sāk sēriju'], ['Pauze / Turpināt', 'P', 'Aptur un turpina'], ['Restartēt', 'R', 'Notīra rezultātu jaunai sērijai']]],
    ['h2', 'Iestatījumi treniņa laikā'],
    ['ul', ['**Sērija:** šāvienu skaits un kodu norādes attēlā.', '**Kamera:** auto kalibrācija un ekspozīcija.', '**Skaņa:** skaļums.', '**Papildu:** uztveršanas sliekšņi. Maini tikai tad, ja šāvieni netiek ieskaitīti vai parādās viltus šāvieni.']],
    ['h2', 'Skārienekrāni un interaktīvās tāfeles'],
    ['p', 'Visu saskarni var vadīt ar pieskārienu, peli vai tastatūru. Uzbraukšana ar peli nekur nav vajadzīga, un skārienekrānā pogas ir vismaz 44 px augstas.'],
    ['ul', ['Tāfelei, kas pieslēgta datoram kā ekrāns, pietiek ar parasto palaišanu.', 'Planšete vai telefons var atvērt programmu, bet kameru pārlūks atļauj tikai adresē localhost vai ar HTTPS.', 'Mērķa stūrus manuālajā režīmā var atzīmēt ar pieskārienu, bet precīzāk ar peli.']],
    ['note', 'Skārienvadība ir pārbaudīta tikai pārlūka emulācijā. Ar īstu tāfeli, planšeti un telefonu tā vēl jāizmēģina.'],
    ['h2', 'Ja kaut kas nestrādā'],
    ['p', 'Biežākās problēmas un risinājumi ir sadaļā [Atbalsts](#/atbalsts).']
  ],
  en: [
    ['note', 'Training mode has been tested with a simulated camera. This version has not been tested with a real camera, target and laser, so do not use the points for competitions.'],
    ['h2', 'Safety'],
    ['ul', ['Use only a training laser of a known, eye-safe class.', 'Never point the laser at people, animals, mirrors or shiny surfaces.', 'An IR laser beam is invisible, so take extra care.', 'There must be no live ammunition in the room.']],
    ['h2', 'What you need'],
    ['ul', ['A computer with Chrome or Edge.', 'A webcam and a visible laser, or an IR camera and an IR laser.', 'A printer and A4 paper.', 'Internet for automatic target detection. Without it, manual detection works.']],
    ['h2', 'Training steps'],
    ['ol', ['On the start screen open **Print targets** and print the sheets at 100% scale, one per participant.', 'Choose the number of participants and shots, target detection and cameras.', 'Press **Go to training** and allow the camera.', 'Point the camera so that the whole sheet is visible. **Ready** should appear next to the name.', 'Press **Start** or **Start all**. You can shoot after the countdown.', 'A series ends when all shots have been fired.']],
    ['table', [['Button', 'Key', 'What it does'], ['Start', 'Space or Enter', 'Starts a series'], ['Pause / Resume', 'P', 'Pauses and continues'], ['Restart', 'R', 'Clears the result for a new series']]],
    ['h2', 'Settings during training'],
    ['ul', ['**Series:** number of shots and code guides in the picture.', '**Camera:** auto calibration and exposure.', '**Sound:** volume.', '**Advanced:** detection thresholds. Change them only if shots are missed or false shots appear.']],
    ['h2', 'Touch screens and interactive whiteboards'],
    ['p', 'The whole interface works with touch, mouse or keyboard. Nothing needs mouse hover, and on touch screens buttons are at least 44 px high.'],
    ['ul', ['A whiteboard connected to a computer as a screen needs only the normal start.', 'A tablet or phone can open the app, but the browser allows the camera only at localhost or over HTTPS.', 'In manual mode the target corners can be marked by touch, but a mouse is more precise.']],
    ['note', 'Touch control has been tested only in browser emulation. It still needs a trial on a real whiteboard, tablet and phone.'],
    ['h2', 'If something does not work'],
    ['p', 'Common problems and solutions are in [Support](#/atbalsts).']
  ]
};
