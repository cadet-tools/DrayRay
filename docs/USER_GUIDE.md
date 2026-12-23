# DrayRay user guide

For version 0.18.0. [Latviski](LIETOTAJA_INSTRUKCIJA.md)

> The start screen shows only the cells, with a common top bar and menu above. A short guide is also in the app: **Menu → User guide**.

The main part of DrayRay is training. The education section is kept, but it is not in the menu:

- **Training:** a camera finds a printed target and the laser spot on it, and the app counts the points. One to four participants can train at the same time.
- **Education:** six learning tasks for a whiteboard, tablet or computer. You only need the app and a browser. See [Education mode](#education-mode).

> Training mode has been tested with a simulated camera, but not yet with real equipment. Do not use the points for competitions yet.

## Safety

- Use only a training laser of a known, eye-safe class.
- Never point the laser at people, animals, mirrors or other shiny surfaces.
- An IR laser beam is invisible, so handle it with extra care.
- There must be no live ammunition in the room.

## What you need for training

- A computer with Chrome or Edge and [Node.js](https://nodejs.org/).
- A webcam and a visible laser, or an IR camera and an IR laser.
- A printer and A4 paper.
- Internet for automatic target detection. Without it, [manual detection](#without-internet) works.

## 1. Start the app

1. On Windows, open the `app` folder and double-click `START_WINDOWS.bat`. Elsewhere, run `npm start` in that folder.
2. Open `http://localhost:8000` in the browser.
3. Change the language with **LV / EN** in the top right corner.

## 2. Print the targets

1. Press the **Print targets** cell, then **Print all**.
2. Choose A4 and **100% scale**, without fitting to the page.
3. Each participant needs their own sheet: “Target 1” for participant 1, “Target 2” for participant 2.
4. Attach the sheet so that it is flat. All four corner codes must be visible.

## 3. Set up the training

On the start screen press any cell, or **Settings** in the menu.

![Start screen](ekranuznemumi/0.15_sakums_en.jpg)

| Cell | What you choose |
|---|---|
| 1 Participants | How many, and names if you like. Names stay only in this browser |
| 2 Shots | How many shots a series has, from 1 to 100 |
| 3 Target detection | **Automatic** by the corner codes, or **Manual** by clicking |
| 4 Cameras | Camera type and number. **Allow and find cameras** shows the list |

The bottom row shows which target and camera each participant has. When everything is right, press **Go to training** and allow the camera.

## 4. Train

![Training screen](ekranuznemumi/0.15_trenins_en.jpg)

1. Point the camera so that the whole sheet is visible. When **Ready** appears next to the name, the target has been found.
2. If you like, press **Test** and try the laser. These shots do not count.
3. Press **Start** or **Start all**. After the countdown 3, 2, 1 there is a longer signal, and you can shoot.
4. Each hit fills one place in the series. The series ends by itself when all shots are fired.
5. After the series you see the points, times and shot spread.

| Button | Key | What it does |
|---|---|---|
| Start | Space or Enter | Starts a series |
| Pause / Resume | P | Pauses and resumes; the pause is not counted in the time |
| Stop | – | Ends the series and shows the result |
| Restart | R | Clears the result for a new series |
| Menu | Browser “Back” | Returns to the start screen |

If a series is still running, the app asks before it deletes the results.

**Good to know**

- The app window must stay visible during a series. If you hide it, the series pauses by itself.
- There is no result history yet. To keep a result, take a screenshot before the next series.

## 5. Settings during training

![Settings](ekranuznemumi/0.15_iestatijumi_en.jpg)

- **Series:** number of shots and code guides in the image.
- **Camera:** auto calibration and exposure. Run auto calibration after placing the camera; do not use the laser or stand in front of the target while it runs.
- **Sound:** volume.
- **Advanced:** detection thresholds. Change these only if shots are missed or false shots appear.

Your choices are saved in this browser. **Restore camera defaults** undoes the camera and advanced changes.

The slider button in a participant's window changes the target and detection method for that participant only.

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

## If something does not work

| What you see | What to do |
|---|---|
| “The app did not load” | Run `START_WINDOWS.bat` and open `http://localhost:8000`; do not open the file by double-clicking |
| “Camera access is blocked” | Allow the camera in the browser address bar, then press **Reconnect camera** |
| “The camera is in use” | Close Zoom, Teams or any other program that uses it |
| “Target not found” | Show the whole sheet, remove reflections, move the camera closer |
| “Finding target: codes 3/4” | One corner code is covered or outside the image |
| “Target recognition did not load” | Check the internet and press **Try again**, or use manual detection |
| Shots are not counted | Lower the exposure, run auto calibration, darken the room |
| Extra shots appear | Remove reflections and moving lights, raise the brightness threshold |

Known problems are in the [open issues list](DRAYRAY_NEATRISINATIE.md) (in Latvian).

## Privacy

The camera image is processed only in the browser. It is not recorded or sent anywhere. Names, settings and the teacher’s questions are stored only in this browser; clear the site data to delete them. Education results are not saved.

## Copyright

Author: Jānis Eglis. © 2025–2026 Jānis Eglis. All rights reserved. Third-party libraries and assets keep their own licences.
