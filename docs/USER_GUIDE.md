# DRYRAY user guide

## V0.46.3 verification

M11. Open the trigger image. Tap to zoom, pinch out and pan. Close with ×. Both edges of the header and the slider must be visible and the navigation must stay in place. Repeat after rotating the phone.

M12. Browse all ten examples, especially 1, 3, 5 and 6. Check that the image area stays the same size and the caption remains readable below the outer ring. Repeat in both languages.

## V0.46.2 verification

Open [the test site](https://dryray-tests.cadet-latvia.workers.dev), check version 0.46.3 and select Training. Repeat in English and Latvian on desktop and phone, including landscape. Check image edges, DR marks and control visibility. Tap an image for full screen, tap again for 2× zoom, pan and close with ×. Select answers using the letter or label. On portrait phones, C is centred below A and B.

- [ ] M01. Compare all four safety rules with their numbers, headings and images.
- [ ] M02. Try all seven markers and matching list buttons in each of the three positions. Rotate the phone and check alignment.
- [ ] M03. Check the principles heading and select A, C and B. A and C give distinct explanations. Only B is correct. No answer is shown initially.
- [ ] M04. Browse both ways through both eyes, right eye and left eye. The caption and lower diagram must match each card.
- [ ] M05. After breathing, select each of the three finger cards and check the image, label and feedback. On portrait phones the answer button must match the image height.
- [ ] M06. Check the new heading and text. Move the slider and verify that blue 1 and orange 2 light up in sequence without distorting the image.
- [ ] M07. Browse all 14 commands. Check the top-left counter and centred command.
- [ ] M08. Browse all ten examples, check captions 3 and 6 in full and go back one card. There are no quiz answers here.
- [ ] M09. Check the large animated tick and its static reduced-motion state. Complete the participant course after viewing all cards.
- [ ] M10. From Home and after participation ends, open the QR preview. Verify the full logo, close button and absence of a heading. Scanning is pending.

Repeat the previous checks. D03 notifications must clear settings, D04 the menu close icon stays visible, D05 rule numbers sit beside titles, D06 see M01/M05, D07 see M07, D10 each step starts at the top, D11 see M06, D12 phone camera settings are reachable, D13 check full print previews and A4 at 100%, D14 check chart markers, D15 join below language selection, D16 preview animation and M10, D18 layouts for 1–4 positions, D24 QR after completion and M10, D25 manual entry with keyboard open. Report the ID, device, language and screenshot.

For version 0.23.1. [Latviski](LIETOTAJA_INSTRUKCIJA.md)

**0.46.1 preview.** On a phone, choose “Join a lesson” below the language buttons and enter the code. “Scan QR code” is marked “In development” and opens a preview only. It does not activate the camera. Use the close button to dismiss the camera settings dialog.

**0.46.0 design preview.** In a short window, scroll the content above the bottom action bar. In a narrow window, the Leader’s registration form settings stack vertically.

> On the first start the app asks who is training. A short guide is also in the app: **Menu → Help**.

The main part of DRYRAY is training. The education section is kept, but it is not in the menu:

- **Training:** a camera finds a printed target and the laser spot on it, and the app counts the points. One to four participants can train at the same time.
- **Education:** six learning tasks for a whiteboard, tablet or computer. You only need the app and a browser. See [Education mode](#education-mode).

> Training mode has been tested with a simulated camera, but not yet with real equipment. Do not use the points for competitions yet.

## Guide

**Guide** is first in the menu, and **?** in the top bar opens it in any section. Type what you want to do or pick a scenario and press **Guide me**. A ring appears around the real button, with a small card next to it. You press the button yourself; the guide notices and shows the next one. The card has **Back**, **Skip** or **Next**, **Hide** and a close cross. Completed scenarios and the current step are kept in this browser, and any scenario can be repeated. The guide presses nothing itself; what you press while following it really happens. Leader scenarios are not available on a phone.

## Safety

- Use only a training laser of a known, eye-safe class.
- Never point the laser at people, animals, mirrors or other shiny surfaces.
- An IR laser beam is invisible, so handle it with extra care.
- Make sure the weapon uses no live ammunition.
- On a phone only the individual mode is available. When training with a friend, turn the phone sideways: the targets are side by side and one button starts both.
- **Red on a light background** (Advanced settings; webcam with a red laser) also catches the dot by its redness, so it works on grey and white. Turn it off if false shots appear.
- As soon as the camera sees the target, the app offers to calibrate for the light. Keep the camera and target still (put the phone down) and do not shoot, or choose **Skip calibration**. While the target is moving, shots are not counted.

## What you need for training

- A computer with Chrome or Edge and [Node.js](https://nodejs.org/).
- A webcam and a visible laser, or an IR camera and an IR laser.
- A printer and A4 paper.
- Internet for automatic target detection. Without it, [manual detection](#without-internet) works.

## 1. Start the app

1. On Windows, open the `app` folder and double-click `START_WINDOWS.bat`. Elsewhere, run `npm start` in that folder.
2. Open `http://localhost:8000` in the browser.
3. Change the language **LV / EN** on the first question, at the bottom of the menu or under **Settings**.

## 2. Print the targets

1. Open **Menu → Target library**. Choose how many sheets a set has (1–4) and press **Print** under the target you need. **Set for an exercise** suggests a target for the chosen exercise.
2. Choose A4 and **100% scale**, without fitting to the page.
3. Each participant needs their own sheet: “Target 1” for participant 1, “Target 2” for participant 2.
4. Attach the sheet so that it is flat. All four corner codes must be visible.

The app currently scores by the 10 rings around the centre of the sheet, so results are exact for the ring target and the silhouette with rings. The zones of the other targets are not scored yet.

**Control sheet.** Print it and put it in camera view, away from the targets. Hit a panel **twice** within 3 seconds; after the first hit the box shows “1 MORE” and a signal sounds. Change the number under **Settings → Control sheet panel**: 2 (default) or 1; with 1 a hand can press a panel by accident more easily. **START / STOP** starts or stops a series; **CLEAR** clears the result (only while no series is running). The training window shows the sheet in a small box: the green panel starts, the red one stops, the yellow one clears. Above the box you see which sheet it is and what it controls: “Sheet 2 · Participant 2” or “Universal · All”. Red areas in the box show where the laser may not be detected right now. Drag the box to any edge of the window, drag a corner to resize it, double click to reset it. The sheet works in every exercise; during an exercise, or when one person shoots, a control sheet with any number works. A grey panel means that you cannot start yet. Both two short flashes and a laser that stays lit while held work: switch it on twice, or move it off the panel and back. If the laser is switched on next to a panel, move it onto the panel and hold it there briefly. After the action the next hit counts after 2.5 seconds. Sheets you have already printed still work. It needs automatic target detection. In individual training, safety has to be confirmed first.

## 3. Choose who is training

![Who is training](ekranuznemumi/0.20_kas.jpg)

**On your own** is training for one person. **Leader** is a group lesson for one to four participants. You can change it later with **Menu → Change mode**. In the test site you start with **Sign in with Google**; you can join a lesson without an account. **Menu → My account** holds your licence, trials, the beta programme, Google Drive and profile; under **Privacy** you can stop keeping results, delete them and download your data. The public version needs no account yet.

Sections marked **In development** do not work yet; the app says so when you open them.

## 4. Individual training

![Individual home screen](ekranuznemumi/0.20_sakums_individuali.jpg)

1. Press **Train** to repeat the last task, or **Exercises** to choose another: Precision 3, 5 or 10, your own number (1–100) or free training without points.
2. Watch the short safety animation and press **I understand and confirm**.
3. Allow the camera and point it so that the whole sheet is visible. When **The camera sees the target** appears, press **Start**. If you like, press **Check the laser** first. If the computer has several cameras, pick the right one in the **Camera** list. If the picture is black, check the lens cover and that no other program is using the camera.
4. After the countdown 3, 2, 1 there is a longer signal, and you can shoot. The screen shows the camera picture with the target and the points; **Graphic** shows a drawn target instead. **Pause** holds the series, **Stop** ends it, **Restart** starts over.
5. After the last shot you see the points, hits, motion lines, group size and times. **Replay shots** shows the laser path after each shot. **Again** repeats the same task, **Another exercise** opens the list, **To start** closes the training.

If the app says the target is lost or has moved, show all four codes to the camera; if you need to move the target during a series, press **Pause**, move it, hold it still until the app says the calibration is updated, then continue. Without pausing, the movement itself may be counted as a shot. To train with a friend, choose **Train together with friends** on the start screen and the number of people; everyone needs their own target in the camera view.

![Training](ekranuznemumi/0.21.1_trenins.jpg)

![Result](ekranuznemumi/0.20_rezultats.jpg)

### Exercises and duels

Under **Exercises** in the individual environment there are also grouping, test series, timed series, speed, precision and speed, on signal, shoot / no-shoot and sequence. Under **Duel** there are six duels for 2–4 players.

1. Choose a type and, if asked, the number of players or targets. Each target needs its own printed sheet, all in view of one camera.
2. Confirm safety and press **Start**. After the 3, 2, 1 countdown a longer beep sounds; with a random signal there is no countdown, so wait for the beep. Starting from the control sheet works the same way.
3. A shot before the signal restarts the round; a second early shot does not count and that player loses the round.
There are also called spot (after the signal, hit the part that is named), memory (after **Start** three shapes are highlighted and disappear at the signal; hit exactly those, in any order), par time, six fast, shot clock, no mistakes, around the clock and 101 (take points off to exactly zero).

**Each exercise has its own target.** The bar names the sheet it needs. If the camera sees a different sheet, the window shows the card “Wrong target”, a small box with the found and the needed sheet and the button “Print the needed sheet”, and you cannot start. Before a series the camera must see at least three of the four corner codes. If the camera also sees the right sheet with another number, the app selects it (in a lesson the leader assigns targets). The exercise list also shows a picture of the sheet. If one camera view has two sheets with the same number, the app takes the one that fits the exercise; if both fit, it says so and will not start. When you print, the app offers the next number (1–8), and you can also choose it. Sheets printed from this version have a fifth code at the bottom centre that tells the kind of sheet; sheets printed earlier still work and are recognised by their drawing. After the signal, the place to hit is highlighted on the target on the screen.

| Sheet | Exercises |
|---|---|
| Ring target or Silhouette with rings | all others, including the precision series |
| Silhouette with A, C, D zones | Silhouette zones, Head on signal |
| Silhouette with circles | Silhouette circles; 2 chest, 1 head; Silhouette duel |
| Qualification silhouette | Qualification |
| Hostage | Hostage, Hostage: head, Hostage duel |
| Ten dots | Ten dots, Random dots |
| Sector board | Around the board, 301, 301 duel |
| Shapes and numbers | Memory, Find and hit, Shape order |
| Any | Free training |

4. The result or the winner is shown at the end, with each player’s target and hits, **Replay shots**, the analysis and a table of shots. **Again** repeats the task, **Stop** discards the round.

## 5. Group lesson

On the leader home screen press **Start a lesson**. There are six short steps:

1. **Exercise:** the task and the number of shots.
2. **Participants:** number of positions, series, rounds and queue order.
3. **Equipment:** automatic or manual target detection, camera type and number, assignment of targets and cameras.
4. **Form:** group, extra named fields, sign-up on phones and data retention.
5. **Safety:** after the animation confirm all four points.
6. **Summary:** your choices in one place, QR sign-up, the queue and names for positions without phones.

Leader and individual training settings are kept separately. A lesson can be started without participants; add them later (QR code or by hand).

![Lesson preparation](ekranuznemumi/0.20_nodarbiba_en.jpg)

Press **Go to training**. A series can be started when the position has a confirmed participant; use **Test** to check the camera and the target. During a series each window shows the camera picture or, with **Graphic**, a drawn target. **Stop all** stops the series, then you can **Resume** or **Finish**. If a participant disconnects or leaves, the series stops and the leader sees it in the target window. A repeated exercise needs the leader’s permission. End the lesson with **End the lesson** on the participant preparation page, next to registration. Series and attempts can still be changed after the draw.

**QR scanner and connection:** on a phone **Scan QR code** switches the camera on only while the scanner window is open. If the connection drops, press **Restore the connection**.

**Targets:** every shooter has a target number of their own, also with several cameras.

**Phones as cameras:** the **+ Phone** button shows a QR code. You can add several phones, name each one and pick the camera in a target window’s settings. Many phones at once have not been tested yet.

| Button | Key | What it does |
|---|---|---|
| Start | Space or Enter | Starts a series |
| Pause / Resume | P | Pauses and resumes; the pause is not counted in the time |
| Stop | – | Ends the series and shows the result |
| Restart | R | Clears the result for a new series |
| To start | Browser “Back” | Returns to the home screen |

If a series is still running, the app asks before it deletes the results.

**Good to know**

- The app window must stay visible during a series. If you hide it, the series pauses by itself.
- The individual home screen shows the sessions and shots of this week. All scored series are under **My progress** (for leaders **Results**): open a series to see the target and the points and time of each shot. **Export CSV** saves the selected series to a file (opens in Excel). **Save as PDF** opens the print window: choose “Save as PDF” or a printer. The report has a summary, the best targets and a table of the selected series; leaders also get the participants compared. History is never deleted automatically. It is kept only on this device and can be deleted there. At the top are the series and shots of this week and the weeks in a row, then the **progress curve** of the chosen exercise with its record; with no choice it shows the latest exercise with at least two series. Duels and shared practice are not counted in the curve.
- **Daily challenge** (top cell of the home screen) gives one task every day. The first full series of the day counts and is compared with your own earlier attempts at the same task; after that you can train as much as you like.
- **Basic course** has eight lessons. In each one read the explanation (or see it with pictures), tick the self-check and shoot the exercise. Progress is kept in this browser. The lesson texts are still a draft and scoring against a pass mark is not switched on.
- History has charts (score over time, group size, series per day and time of day, points spread), filters and shot replay.
- Leaders can save groups under **Participants** (one name per line) and rotate shooters with “Fill windows with next”; **Results** compares them.
- The **Distance** choice on the start screen only records the distance with the result.
- When several people train, a **Results table** (on a phone the “Table” button) shows after the series with the winner and the fastest hit.

In the group result each shooter’s window has a **Replay** button. On a participant phone **Replay shots** shows the same movement after a series.

When a participant is leaving the position, the leader can allow more series or turns with **Continue**. The analysis shows distances in rings and millimetres.

If a shot was registered by mistake, the leader presses **Correct shots** at the top of the target window and **Do not count** next to the shot; **Restore** brings it back. During a series a shot left out can be fired again.

## 6. Settings during training

The **Settings** button at the top of the training screen:

- **Series:** number of shots, code guides, **Capture around the target** and the training view (**Camera / Graphic**).
- **Capture around the target (Capture / Do not capture):** when on, misses around the sheet are recorded too (0 points) and you see everything the camera sees. The same switch is on the training start screen. Movement or flickering light in the room can cause false shots. With several targets in one camera, each shows its name and tint, a warning names the target that is lost or moving, and the area between them is split in the middle; a "?" next to a shot means it landed near that border.
- **If the target is lost:** the view zooms out and the app searches the whole picture. It takes the previous target, or a sheet that is new to the camera, by itself; for another free sheet it asks “Use” or “Do not use”. It never takes another participant’s sheet. **Change target during a series** (in the training settings, off at first): in free training and precision series you may turn the camera to another target. Earlier hits are kept, new hits count for the second target, and the result has a table by target. Hits are not counted while the camera is moving. If a camera has several targets and **Do not capture** is selected, each target is shown enlarged in its own part of the window.
- **Camera:** camera choice, auto calibration and exposure. Run auto calibration after placing the camera; do not use the laser or stand in front of the target while it runs.
- **Sound:** volume and **voice commands** (off at first; also on the **Settings** page). The app says “Stand by”, “Stop”, “Pause”, “Fire” (when starting and continuing) and “Shooting finished”; the start is always given by the beep. It uses a voice installed on the device. If there is none in your language, only the beeps are heard; you can choose another voice, including an online one, and hear it with **Listen**. To hear the commands in your own voice and language, press **Record** next to a command under **Your voice for the app’s commands** and say it; recording ends by itself.
- **Listening:** the app hears your word for start (starts, or continues a stopped series) and your word for stop. The words can be in any language, for example “Fire!” and “Stop!”; choose words that sound different. The buttons and their conditions work as before. In the same place press **Teach your words**: say each three times at the microphone, then you have 10 seconds to go to the training place and say each twice more. A high tone means accepted, a low tone means say it again. The bar shows the sound level; speech should go past the line. **Try it** from the training place shows whether a word is recognised; if not, add that sample with **That was “start”** or **That was “stop”**. If there are several microphones, you can choose another one there. The microphone is on only while a training is open or while you teach, test or record. In very loud surroundings the app may miss a word, so the button always remains for stopping.
- **Advanced:** detection thresholds. Change them only if shots are missed or false shots appear.

Choices are saved in this browser. **Restore camera defaults** undoes the camera and advanced changes.

The sliders button in a camera window changes the target and detection method for that participant only. Manual detection can be turned on there in individual training too.

## Without internet

1. In the window settings, **Target and camera**, switch **Detection** to **Manual**.
2. In the camera image, click the **outer corners** of the four corner codes, exactly at the edge of the black square: top left, top right, bottom right, bottom left. The more precise, the more accurate the points.
3. After that, do not move the camera or the target. If they have moved, mark the corners again.

## Education mode

![Education menu](ekranuznemumi/0.17_izglitiba_izvelne_en.jpg)

1. Open `http://localhost:8000/#/izglitiba`.
2. In the cells, choose the task, the number of groups (1–4) and tasks, the level and the time.
3. Press **Start**. On a whiteboard, turn on **Full screen**.
4. The top line shows which group answers. Touch the board, then press **Check**. **Undo** removes the last touch; **Hint** helps but gives fewer points.
5. After the explanation press **Next**. At the end there is a summary with what to review.

![Task](ekranuznemumi/0.16_izrekini_un_trapi_en.jpg)

| Task | What to do |
|---|---|
| Add it up | Collect the given sum with the rings of the target |
| Coordinates | Find a point on the coordinate grid |
| Mean and spread | Mark the mean or compare two groups of points |
| Reaction time | Touch as soon as the green circle appears |
| Answer fields | Choose the correct answer |
| Sequence | Repeat the sequence of symbols you saw |

### Your own activities

![Editor](ekranuznemumi/0.17_redaktors_en.jpg)

1. Open the grey **Library** cell and press **New activity**. You can also duplicate a demo activity.
2. Enter a title, then choose the category, difficulty and time.
3. Write the questions with 2–4 answers each and mark the correct one. For many at once, use **Add several at once** with `question; correct answer; wrong; wrong` in each line.
4. Press **Save**, then **Use** on the card and **Start** on the start screen.

Activities are stored only in this browser. **Export** saves a file that **Import** opens on another computer. You can also import a `.csv` or `.txt` file with question lines.


**Keyboard:** arrow keys move the crosshair, Enter marks, Backspace undoes, Tab moves to the buttons.

Results are not saved. If you need them, take a screenshot of the summary. Review the ready-made questions before the lesson.

## Phone and tablet

Education mode can be opened on another device in the same Wi-Fi network:

1. On the computer, run `npm run tikls` in the `app` folder. If Windows asks, allow access on private networks.
2. On the tablet, phone or whiteboard browser, open the address shown in the window, for example `http://192.168.1.20:8000`.
3. Use it only on a network you trust. Close the server window when you finish.

A whiteboard connected to the computer as a screen does not need this: the normal start is enough.

The training interface fits a small screen too, but browsers allow the camera only at `localhost` or over HTTPS, so the computer's IP address is not enough on a phone. For now, use a computer for training.

## Phone as the computer camera

A connected phone becomes camera 1 for both individual and leader use; the computer counts hits from its picture. Put the phone somewhere steady (ideally a tripod) so it sees all four target codes, and keep the page open. “Save battery” (or one idle minute) turns the screen black; a tap brings it back. Do not lock the phone: the browser stops the camera when the phone is locked.

1. On the computer: menu → “Connect a phone” → “Show the QR code”.
2. On the phone, scan the code with the camera, press “Turn on the camera and connect” and allow the camera.
3. On the computer, press “Connect”, then “To training”. Either device can disconnect; the computer then returns to its own camera.

## Participant phone

In group training a participant can follow their own target on their phone instead of walking to the computer.

1. On the computer, press the phone button in the participant's window. A QR code appears.
2. The participant scans it with the phone camera and presses “See my target”.
3. Press “Connect” on the computer. The phone shows only this participant's data: time, the “FIRE!” command, target, points and the shot table. The button at the top turns on full screen (not available in the iPhone browser).

A code works for one device. The connection ends when the training is closed or “Disconnect” is pressed; a new code is needed to connect again.

## Results screen

A second monitor or projector for participants: places, scores, who is shooting, who is next and which position to go to.

1. In the leader setup (step “Participants”) or during group training press “Screen”, then “Open the screen in a new window”.
2. Drag the window to the second screen and click it to go full screen.
3. Keep the main window open: the screen shows what happens there.

Places are decided by total points, then by the number of tens. Signed-up and manually added participants have a number; on their phone it is under the name. Names are visible on the screen, so make sure participants are fine with that; names, scores and the call can be switched off. A new lesson starts a new table; without a lesson it stays until “Clear the screen results”.

## Training and error analysis

The "Training" section reviews the safety laws, accurate shooting fundamentals, range commands and error recognition step by step. On a participant phone it opens after the safety rules; on the last step the participant confirms they are ready for the position. The leader can switch it off in the lesson settings ("Training on the phone before the position").

With at least 3 hits in a series, there is an "Analyse" button below the result. It shows what is most likely wrong, why and how to fix it. Under 5 hits it is an early indication. Hits only show likely causes. Left-handed shooters choose "Left-handed".

## Developer mode (testing)

**Settings → Open the developer window** (or Ctrl+Shift+D) opens a new window. Its **Log** lists what was pressed, what opened, notices, statuses, the camera and errors; **Download the log** or **Copy text** to attach it to a bug report. **Device**, **Storage** and **Display** help check a computer or phone: element bounds, taps, screen size. Data stays in this browser; typed text is not recorded and participant names are masked. Turn the mode off in the **App** tab.

## Projector target (in development)

Plates on a wall or monitor that swing when hit. You need a red laser and a colour camera.

1. Open “Projector target” in the menu and press “Open the projector window”. Drag it to the projector or monitor and double-click for full screen.
2. Point the camera so that it sees the whole picture and press “Calibrate”: the rest is automatic (a light screen, five discs on black, then the game) and the app sets exposure and dot sensitivity. Then shoot at five crosses: the ring must appear where you see the red dot. The app shows the offset, and you can “Continue” or “Calibrate again”. If that fails, use “Mark the corners by hand”. Calibrate again if the camera or projector is moved.
3. Choose 1 or 2 shooters and press “Start”. With two, A shoots the left plates and B the right ones; a hit plate moves to the opponent. The winner is whoever empties their side, or has fewer plates after 60 seconds.

Keep the program window visible. **A glossy screen reflects the beam like a mirror:** place it so the beam cannot bounce towards people.

## If something does not work

| What you see | What to do |
|---|---|
| “The app did not load” | Run `START_WINDOWS.bat` and open `http://localhost:8000`; do not open the file by double-clicking |
| “Camera access is blocked” | Allow the camera in the browser address bar, then press **Reconnect camera** |
| “The camera is in use” | Close Zoom, Teams or any other program that uses it |
| “Target not found” | Show the whole sheet, remove reflections, move the camera closer |
| “Camera is covered” | Take the hand or cap off the lens, turn on the light |
| “Camera sends no picture” | Unplug the camera and connect it again |
| “Targets are the same” | Print one of the sheets with a different number (button on the card) |
| “Finding target: codes 3/4” | One corner code is covered or outside the image |
| “Target recognition did not load” | Check the internet and press **Try again**, or use manual detection |
| Shots are not counted | Lower the exposure, run auto calibration, darken the room |
| Extra shots appear | Remove reflections and moving lights, raise the brightness threshold |

Known problems are in the [open issues list](DRYRAY_NEATRISINATIE.md) (in Latvian).

## Privacy

The camera image is processed only in the browser. It is not recorded or sent anywhere. Names, settings and the teacher’s questions are stored only in this browser; clear the site data to delete them. Education results are not saved.

## Contact

cadet.latvia@gmail.com

## Copyright

Author: Jānis Eglis. © 2025–2026 Jānis Eglis. All rights reserved. Third-party libraries and assets keep their own licences.

## Leaving a lesson and connection states

- “Leave the lesson” at the bottom of the phone removes the participant from the queue. Sign-up details are deleted from the phone, result history stays; the leader’s list shows “Left the lesson”.
- “The lesson is not active now”: the leader’s computer is not answering. “No connection”: check the network. The phone keeps trying.
- In a new lesson, earlier participants are listed under “Entries from earlier lessons”.

## A lesson with participant phones

1. In the “Participants” step press “Open sign-up” and show the QR code.
2. Participants scan it, enter first and last name and press “Sign up”. The list shows who is connected.
3. “Fill windows with next” assigns positions; each phone shows its position, and the target and results during a series.
4. “End the lesson” closes the lesson on all phones.

**Lesson flow:** pick the exercise (shots per series) in step 1; in step 2 pick positions, series and turns and show the QR code. Admit participants from the list or the bell. They read the safety rules on their phones. Press **Draw and call**: phones show the place in line, “You are next” and the position to go to. If “allow in position” is switched on in the settings, press **Allow** after “I am in position”. Start with **Start all** or each window separately. After the last series the phone says “Leave the position” and the next person is called. **Skip** or **Remove** a no-show; reorder the queue with the arrows. For a participant without a phone use **Add a participant**, then **Free the position**.

Keep the leader's page open during the lesson. Under “Lesson settings” presence and leader approval are on and can be switched off, as can other features; you can change the form fields (“Class / course” by default), set a storage period and save a profile. You can also add participants by hand, edit, delete and download the list. Data is stored only in the leader's browser.

- **Camera does not work:** under the QR code there is the address `…/#/kods` and a 6-character code. The participant opens the address and types the code (it lasts about 10 minutes; the screen always shows the valid one).
- **Second screen:** “Open in a new window” opens the QR code in its own window that can be moved to a monitor or projector.
- **Another group:** changing the group name starts a new lesson with a new code. Someone who has finished can press “Take part again”.
- **Results on the phone:** with “sees hits only after the series” on, only the shot count shows during a series. Tap a series in the history to open it.
- Phone sounds start after the first tap; iPhone silent mode may mute them.
