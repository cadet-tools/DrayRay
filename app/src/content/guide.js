// Lietotāja instrukcija programmā. Pilnā versija ar attēliem: docs/LIETOTAJA_INSTRUKCIJA.md un docs/USER_GUIDE.md.
// Bloki: ['h2', teksts] ['p', teksts] ['note', teksts] ['ul'|'ol', [..]] ['table', [[galvene..], [rinda..]]]
// Saite tekstā: [nosaukums](#/lapa) vai [nosaukums](https://adrese).
export default {
  lv: [
    ['h2', 'Drošība'],
    ['ul', ['Lieto tikai treniņa lāzeru ar zināmu, acīm drošu klasi.', 'Nekad nevērs lāzeru pret cilvēkiem, dzīvniekiem, spoguļiem vai spīdīgām virsmām.', 'IR lāzera stars nav redzams, tāpēc rīkojies īpaši uzmanīgi.', 'Pārliecinies, ka ierocis neizmanto īstu munīciju.']],
    ['h2', 'Kas vajadzīgs'],
    ['ul', ['Dators ar Chrome vai Edge.', 'Web kamera un redzams lāzers vai IR kamera un IR lāzers.', 'Printeris un A4 papīrs.', 'Internets automātiskajai mērķa noteikšanai. Bez tā strādā manuālā.']],
    ['h2', 'Individuāls treniņš'],
    ['ol', ['Sadaļā **Aprīkojums** atver mērķu drukāšanu un izdrukā lapu 100% mērogā.', 'Izvēlnē vai sākuma jautājumā **Kas trenējas?** izvēlies **Individuāli**.', 'Spied **Trenēties** vai izvēlies uzdevumu sadaļā **Vingrinājumi**.', 'Noskaties īso drošības animāciju, apstiprini un atļauj kameru.', 'Pavērs kameru tā, lai redzama visa lapa. Kad mērķis atrasts, spied **Sākt**.', 'Pēc pēdējā šāviena redzi rezultātu. **Vēlreiz** atkārto to pašu uzdevumu.']],
    ['h2', 'Grupas nodarbība (vadītājam)'],
    ['ol', ['Izvēlies **Vadītājs** un spied **Sākt nodarbību**.', 'Izej sešus soļus: vingrinājums, dalībnieki, aprīkojums, anketa, drošība un kopsavilkums. Iestatījumi saglabājas nākamajai reizei.', 'Dalībniekus var pievienot ar QR kodu, ierakstīt ar roku vai sākt nodarbību bez tiem un pievienot vēlāk.', 'Spied **Uz treniņu** un pavērs kameras. Kamēr pozīcijā nav apstiprināta dalībnieka, sēriju sākt nevar; kamerai un mērķim der poga **Tests**.', 'Spied **Sākt visiem**. **Pārtraukt visiem** aptur sēriju; pēc tam var **Turpināt** vai **Pabeigt**.', 'Ja šāviens reģistrēts kļūdaini, mērķa loga augšā spied **Labot šāvienus** un pie šāviena **Neieskaitīt**; **Atjaunot** to atgriež. Sērijas laikā neieskaitītā vietā var šaut vēlreiz.', 'Kad dalībnieks atstāj pozīciju, ar pogu **Turpināt** vari atļaut vēl sērijas vai piegājienus.', 'Nodarbību beidz ar pogu **Beigt nodarbību** dalībnieku sagatavošanas lapā pie reģistrācijas.', 'Telefonā programmas QR skeneris atveras ar pogu **Skenēt QR kodu**; pārtrūkušu savienojumu atjauno poga **Atjaunot savienojumu**.']],
    ['table', [['Poga', 'Taustiņš', 'Ko dara'], ['Sākt', 'Atstarpe vai Enter', 'Sāk sēriju'], ['Pauze / Turpināt', 'P', 'Aptur un turpina'], ['Restartēt', 'R', 'Notīra rezultātu jaunai sērijai']]],
    ['h2', 'Telefoni kā kameras'],
    ['p', 'Treniņa skatā spied **+ Telefons** un noskenē QR kodu. Var pievienot vairākus telefonus, katru nosaukt un mērķa loga iestatījumos izvēlēties, kuru kameru tas lieto. Ar daudziem telefoniem vienlaikus tas vēl nav pārbaudīts.'],
    ['h2', 'Projektora mērķis (izstrādē)'],
    ['ol', ['Datorā izvēlnē atver [Projektora mērķis](#/projektors), atver projektora logu, ievelc to projektora vai monitora ekrānā un ieslēdz pilnu ekrānu.', 'Pavērs kameru tā, lai redz visu attēlu, un spied **Kalibrēt**. Tad šauj piecos krustos un pārbaudi nobīdi.', 'Izvēlies 1 vai 2 šāvējus un spied **Sākt**. Divatā kreisās puses plāksnes ir A, labās B; trāpītā pārlec pretiniekam.']],
    ['p', 'Vajag sarkanu lāzeru un krāsu kameru. Uz glancēta ekrāna stars atstarojas kā no spoguļa: tas nedrīkst atlēkt pret cilvēkiem. Ar īstu projektoru vēl nav pārbaudīts.'],
    ['h2', 'Iestatījumi treniņa laikā'],
    ['ul', ['**Sērija:** šāvienu skaits, kodu norādes attēlā, „Tvert ap mērķi” (garāmšāvieni ap lapu) un izslēgtie laukumi. Mērķa loga iestatījumos tos var mainīt vienam dalībniekam: zonas stūrus velk attēlā, ar **+ Izslēgt laukumu** pievieno vietu, kur trāpījumus neskaita. Loga augšā poga pietuvina mērķi vai rāda pilnu kameras skatu. Ķeksis **Vienai personai vairāki mērķi** ļauj atlasīt vairākas lapas vienas kameras attēlā; izvēlies, vai sērija ir viena visiem mērķiem vai katrā mērķī sava.', '**Kamera:** auto kalibrācija un ekspozīcija.', '**Skaņa:** skaļums.', '**Papildu:** uztveršanas sliekšņi. Maini tikai tad, ja šāvieni netiek ieskaitīti vai parādās viltus šāvieni.']],
    ['h2', 'Skārienekrāni un interaktīvās tāfeles'],
    ['p', 'Visu saskarni var vadīt ar pieskārienu, peli vai tastatūru. Uzbraukšana ar peli nekur nav vajadzīga, un skārienekrānā pogas ir vismaz 44 px augstas.'],
    ['ul', ['Tāfelei, kas pieslēgta datoram kā ekrāns, pietiek ar parasto palaišanu.', 'Planšete vai telefons var atvērt programmu, bet kameru pārlūks atļauj tikai adresē localhost vai ar HTTPS.', 'Mērķa stūrus manuālajā režīmā var atzīmēt ar pieskārienu, bet precīzāk ar peli.']],
    ['h2', 'Ja kaut kas nestrādā'],
    ['p', 'Biežākās problēmas un risinājumi ir sadaļā [Atbalsts](#/atbalsts).']
  ],
  en: [
    ['h2', 'Safety'],
    ['ul', ['Use only a training laser of a known, eye-safe class.', 'Never point the laser at people, animals, mirrors or shiny surfaces.', 'An IR laser beam is invisible, so take extra care.', 'Make sure the weapon uses no live ammunition.']],
    ['h2', 'What you need'],
    ['ul', ['A computer with Chrome or Edge.', 'A webcam and a visible laser, or an IR camera and an IR laser.', 'A printer and A4 paper.', 'Internet for automatic target detection. Without it, manual detection works.']],
    ['h2', 'Individual training'],
    ['ol', ['Under **Equipment** open the target printing page and print a sheet at 100% scale.', 'In the menu or at the question **Who is training?** choose **Individual**.', 'Press **Train** or pick a task under **Exercises**.', 'Watch the short safety animation, confirm and allow the camera.', 'Point the camera so that the whole sheet is visible. When the target is found, press **Start**.', 'After the last shot you see the result. **Again** repeats the same task.']],
    ['h2', 'Group lesson (for leaders)'],
    ['ol', ['Choose **Leader** and press **Start a lesson**.', 'Go through six steps: exercise, participants, equipment, form, safety and summary. The settings are kept for next time.', 'Add participants with the QR code, type them in by hand, or start the lesson without them and add them later.', 'Press **Go to training** and point the cameras. A series cannot be started until the position has a confirmed participant; use **Test** to check the camera and the target.', 'Press **Start all**. **Stop all** stops the series; then you can **Resume** or **Finish**.', 'If a shot was registered by mistake, press **Correct shots** at the top of the target window and **Do not count** next to the shot; **Restore** brings it back. During a series a shot left out can be fired again.', 'When a participant is leaving the position, **Continue** allows more series or turns.', 'End the lesson with **End the lesson** on the participant preparation page, next to registration.', 'On a phone the built-in QR scanner opens with **Scan QR code**; a dropped connection is restored with **Restore the connection**.']],
    ['table', [['Button', 'Key', 'What it does'], ['Start', 'Space or Enter', 'Starts a series'], ['Pause / Resume', 'P', 'Pauses and continues'], ['Restart', 'R', 'Clears the result for a new series']]],
    ['h2', 'Phones as cameras'],
    ['p', 'In the training view press **+ Phone** and scan the QR code. You can add several phones, name each one and pick in a target window’s settings which camera it uses. Many phones at once have not been tested yet.'],
    ['h2', 'Projector target (in development)'],
    ['ol', ['On a computer open [Projector target](#/projektors) from the menu, open the projector window, drag it to the projector or monitor and go full screen.', 'Point the camera so that it sees the whole picture and press **Calibrate**. Then shoot at the five crosses and check the offset.', 'Choose 1 or 2 shooters and press **Start**. With two, the left plates belong to A and the right ones to B; a hit plate moves to the opponent.']],
    ['p', 'You need a red laser and a colour camera. A glossy screen reflects the beam like a mirror: it must not bounce towards people. Not yet tested with a real projector.'],
    ['h2', 'Settings during training'],
    ['ul', ['**Series:** number of shots, code guides in the picture, “Capture around the target” (misses around the sheet) and excluded areas. A target window’s settings change these for one participant: drag the area corners in the picture, and use **+ Exclude an area** for a spot where no hits are counted. The button at the top of the window zooms to the target or shows the full camera view. **Several targets for one person** lets you pick several sheets in one camera’s picture; choose one series for all of them or a series on each.', '**Camera:** auto calibration and exposure.', '**Sound:** volume.', '**Advanced:** detection thresholds. Change them only if shots are missed or false shots appear.']],
    ['h2', 'Touch screens and interactive whiteboards'],
    ['p', 'The whole interface works with touch, mouse or keyboard. Nothing needs mouse hover, and on touch screens buttons are at least 44 px high.'],
    ['ul', ['A whiteboard connected to a computer as a screen needs only the normal start.', 'A tablet or phone can open the app, but the browser allows the camera only at localhost or over HTTPS.', 'In manual mode the target corners can be marked by touch, but a mouse is more precise.']],
    ['h2', 'If something does not work'],
    ['p', 'Common problems and solutions are in [Support](#/atbalsts).']
  ]
};
