/* DRY RAY — viegls LV/EN slānis virsrakstiem un pogām.
   Neskar šaušanas/detektēšanas loģiku — tikai statiskie UI uzraksti. */
(function () {
  "use strict";

  var DICT = {
    en: {
      shooters: "Shooters", cameras: "Cameras", shots: "Shots",
      shooters_hint: "Each shooter gets its own window with a target and score counter.",
      cameras_hint: "One camera can use several identical targets — place them side by side.",
      enum: "Allow / refresh cameras",
      detect: "Target detection", detect_hint: "Auto: ArUco codes are recognized. Manual: click the 4 corners.",
      auto: "Automatic", manual: "Manual",
      camtype_hint_ir: "Monochrome global-shutter camera (ELP OV9281 etc.) with a 780 nm IR laser. Strict false-shot suppression.",
      ir_channel: "IR channel", reset_panel: "Restore defaults",
      camtype: "Camera type", camtype_hint: "Standard color webcam + visible laser. Proven behavior.",
      webcam: "Webcam", ir: "IR / Global",
      user: "USER", setup_sub: "Setup",
      assign: "Assignment", set: "Set", other_count: "Other",
      open_cue: "Open \u25B8",
      launch: "Start training", print_targets: "Printable targets",
      status: "Status", targets: "Targets", settings: "Settings",
      sound_on: "Sound: on", sound_off: "Sound: off", menu: "Menu",
      laser: "Laser", any: "Any", red: "Red", green: "Green", off: "Off",
      ir_only: "(IR mode only)",
      bright_thr: "Brightness threshold", delay: "Lockout (ms)",
      cam_flash: "Camera & flash", exposure: "Exposure", bright_zone: "Bright zone",
      min_contrast: "Min. contrast", max_spot: "Max. spot size",
      autocalib: "Auto calibration",
      autocalib_status: "Measures the background without the laser and tunes detection.",
      guides: "Guides", codes_on: "Codes: on", codes_off: "Codes: off",
      guides_hint: "The red mask in a shooter window shows zones where laser detection may fail.",
      sound: "Sound", volume: "Volume",
      start_all: "Start all", stop_all: "Stop all", restart_all: "Restart all"
    }
  };

  // Dinamiskās frāzes, ko app.js pārraksta — LV<->EN abos virzienos.
  var DYNAMIC = [
    ["Skaņa: ieslēgta", "Sound: on"],
    ["Skaņa: izslēgta", "Sound: off"],
    ["Kodi: ieslēgti", "Codes: on"],
    ["Kodi: izslēgti", "Codes: off"]
  ];

  // Statusa joslas / fāžu teksti (loģika raksta LV; te pārtulko uz EN).
  var STATUS_RULES = [
    [/^Startē kameras…$/, "Starting cameras…"],
    [/^Gatavs\. Kalibrē mērķus un spied „Sākt”\.$/, "Ready. Calibrate targets and press \u201CStart\u201D."],
    [/^Neviens šāvējs nav kalibrēts \/ gatavs$/, "No shooter is calibrated / ready"],
    [/^Treniņš pārtraukts$/, "Training stopped"],
    [/^Visi šāvēji restartēti$/, "All shooters restarted"],
    [/^Pieprasa kameras atļauju…$/, "Requesting camera permission…"],
    [/^Kameras nav atrastas$/, "No cameras found"],
    [/^IR režīms: kamera neatļauj manuālo ekspozīciju.*$/, "IR mode: the camera does not allow manual exposure — enable it in the camera driver/utility, otherwise false shots are possible."],
    [/^Kļūda: (.*)$/, "Error: $1"],
    [/^Kameras kļūda: (.*)$/, "Camera error: $1"],
    [/^Atrastas (\d+) kameras$/, "Found $1 cameras"],
    [/^Kopējā atskaite — (\d+) šāvēji$/, "Group countdown — $1 shooters"],
    [/^Kamerai nav atļaujas\..*$/, "Camera access is blocked. Allow it in the browser address bar and press \u201CReconnect camera\u201D."],
    [/^Kamera nav atrasta\..*$/, "Camera not found. Connect it and press \u201CReconnect camera\u201D."],
    [/^Kamera ir aizņemta\..*$/, "The camera is in use. Close other programs that use it and press \u201CReconnect camera\u201D."],
    [/^Kameru neizdevās ieslēgt\..*$/, "The camera could not be started. Check the connection and press \u201CReconnect camera\u201D."],
    [/^Kamera atvienota\..*$/, "Camera disconnected. Connect it and press \u201CReconnect camera\u201D."],
    [/^Kamera nav pieejama\..*$/, "Camera unavailable. Check the connection and the browser permission."],
    [/^Atjaunot kameru$/, "Reconnect camera"],
    [/^Atjauno kameru…$/, "Reconnecting camera…"],
    [/^Vispirms atjauno kameru$/, "Reconnect the camera first"],
    [/^Nav kameras attēla$/, "No camera image"],
    [/^Gaida kameru…$/, "Waiting for camera…"],
    [/^Noklusējuma kamera$/, "Default camera"],
    [/^Pauze$/, "Pause"],
    [/^Turpināt$/, "Resume"],
    [/^Pauze visiem$/, "Pause all"],
    [/^Turpināt visiem$/, "Resume all"],
    [/^Pauze\. Spied „Turpināt”\.$/, "Paused. Press \u201CResume\u201D."],
    [/^Pauze (\d+)\/(\d+) · nav kameras$/, "Paused $1/$2 \u00B7 no camera"],
    [/^Pauze (\d+)\/(\d+)$/, "Paused $1/$2"],
    [/^Treniņš notiek$/, "Training in progress"],
    [/^Treniņš pabeigts\..*$/, "Training finished. Press \u201CRestart all\u201D to start again."],
    [/^Atskaite: gatavi (\d+) no (\d+)$/, "Countdown: $1 of $2 ready"],
    [/^Atskaite…$/, "Countdown…"],
    [/^Neviens šāvējs nav gatavs\..*$/, "No shooter is ready. Show the targets to the camera."],
    [/^Šāvienu skaitam jābūt no 1 līdz 100$/, "The number of shots must be from 1 to 100"],
    [/^Atjaunoti noklusējuma iestatījumi\.$/, "Default settings restored."],
    [/^Nav kalibrēts$/, "Not calibrated"],
    [/^Pabeigts$/, "Done"],
    [/^Grupa: (.*)$/, "Group: $1"],
    [/^Klikšķini 4 mērķa stūrus$/, "Click the 4 target corners"],
    [/^Stūris (\d) \/ 4$/, "Corner $1 / 4"],
    [/^Meklē (.*): kodi (\d)\/4 (.*)$/, "Searching $1: codes $2/4 $3"],
    [/^Atrasts (.*): kodi 4\/4$/, "Found $1: codes 4/4"],
    [/^Lāzers noķerts$/, "Laser detected"],
    [/^Gaida lāzeri$/, "Waiting for laser"],
    [/^⚠ Pārāk gaišs fons$/, "\u26A0 Background too bright"],
    [/^⚠ Punkts pārāk liels (.*)$/, "\u26A0 Spot too large $1"],
    [/^⚠ Atspīdums \(vājš kontrasts\)$/, "\u26A0 Glare (low contrast)"],
    [/^Sagatavošanās — šauj!$/, "Prep — shoot!"],
    [/^● trāpījums   ○ garām \(0\)$/, "\u25CF hit   \u25CB miss (0)"],
    [/^Vispirms jākalibrē mērķi.*$/, "Calibrate the targets first (ArUco codes visible)"],
    [/^1\/2 — Fiksē kameru.*$/, "1/2 — Locking the camera. Do not use the laser."],
    [/^2\/2 — Mēra fonu.*$/, "2/2 — Measuring the background, about 2.5 s. Do not step in front."],
    [/^Izmēra fonu bez lāzera.*$/, "Measures the background without the laser and tunes detection."],
    [/^Neizdevās nolasīt fona kadrus$/, "Could not read background frames"],
    [/^Ekspozīcija (\d+)% · fons p95 (\d+)$/, "Exposure $1% \u00B7 background p95 $2"],
    [/^Gatavs \(tikai fons\): troksnis (\d+) · delta-slieksnis (\d+) · fons p95 (\d+).*$/, "Ready (background only): noise $1 \u00B7 delta threshold $2 \u00B7 background p95 $3"],
    [/^ArUco: OpenCV\.js vēl nav ielādējies$/, "ArUco: OpenCV.js not loaded yet"],
    [/^ArUco: gatavs$/, "ArUco: ready"],
    [/^ArUco: gaida…$/, "ArUco: waiting…"],
    [/^ArUco: (.*)$/, "ArUco: $1"],
    [/^Šauj! (\d+)\/(\d+)$/, "Shoot! $1/$2"],
    [/^Šauj!$/, "Shoot!"],
    [/^Gatavs$/, "Ready"],
    [/^PABEIGTS$/, "DONE"],
    [/^Sākt$/, "Start"],
    [/^Stop$/, "Stop"],
    [/^Ieroči$/, "Armed"],
    [/^⚠ Mērķis nav atrasts · (.*)$/, "\u26A0 Target not found \u00B7 $1"],
    [/^Gatavs · (\d+) sagatavošanās šāv\. — spied „Sākt” vai „Restartēt”$/, "Ready \u00B7 $1 prep shots — press \u201CStart\u201D or \u201CRestart\u201D"],
    [/^Gatavs · (.+) — spied „Sākt”$/, "Ready \u00B7 $1 — press \u201CStart\u201D"],
    [/^Sagatavošanās · (\d+) šāv\. — var šaut bez Sākt$/, "Prep \u00B7 $1 shots — fire without Start"],
    [/^Pīķis (.*)$/, "Peak $1"],
    [/^Fons (.*)$/, "Bg $1"],
    [/^(\d+) sag\.$/, "$1 prep"],
    [/^Restartēt$/, "Restart"],
    [/^Novirzes$/, "Traces"],
    [/^Manuāls$/, "Manual"],
    [/^Šāvieni$/, "Shots"],
    [/^Pēdējais$/, "Last"],
    [/^Kopā$/, "Total"],
    [/^Labākais$/, "Best"],
    [/^Šāviens$/, "Shot"],
    [/^Punkti$/, "Points"],
    [/^Laiks$/, "Time"]
  ];

  // Elementi, kuru tekstu raksta programma (tikai bez apakšelementiem).
  var SHOOTER_SEL = ".phase,.result-badge,.start,.pause-toggle,.cam-retry,.arm-toggle,.trace-toggle,.restart,.lh-peak,.lh-bg,.lh-state,.s-shots,.shooter .name,.target-select option,.mode-toggle,.scoreboard .stat>span,.catalog-stat>span,.catalog-cols>span";
  var SETUP_SEL = "#assignPreview b,#assignPreview .ai-sub,#assignPreview .ai-name,#deviceSelects span,#deviceSelects option";
  var STATUS_IDS = ["appStatus", "setupStatus", "autoCalibStatus", "ocvStatus", "pauseAllBtn"];

  // Nosaukumi, kas var būt jebkura teksta vidū.
  function trNames(s) {
    return s.replace(/Mērķis (\d)/g, "Target $1").replace(/Šāvējs (\d)/g, "Shooter $1").replace(/^Kamera (\d)$/, "Camera $1");
  }

  function trStatus(s) {
    for (var i = 0; i < STATUS_RULES.length; i++) {
      if (STATUS_RULES[i][0].test(s)) return trNames(s.replace(STATUS_RULES[i][0], STATUS_RULES[i][1]));
    }
    return trNames(s);
  }

  function statusTargets() {
    var out = [];
    STATUS_IDS.forEach(function (id) {
      var e = document.getElementById(id); if (e) out.push(e);
    });
    document.querySelectorAll(SHOOTER_SEL + "," + SETUP_SEL)
      .forEach(function (e) { out.push(e); });
    return out;
  }

  // Pārtulko vienu elementu, saglabājot LV avotu, lai varētu pārslēgties atpakaļ.
  function localizeStatusEl(el) {
    if (!el) return;
    var t = el.textContent;
    if (el.__en !== undefined && t === el.__en) return; // mūsu pašu ieraksts
    el.__lv = t;
    if (current === "en") {
      var en = trStatus(t);
      if (en !== t) { el.__en = en; el.textContent = en; }
      else { el.__en = undefined; }
    } else {
      el.__en = undefined;
    }
  }

  function relocalizeStatus() {
    statusTargets().forEach(function (el) {
      if (current === "en") {
        var src = (el.__lv !== undefined) ? el.__lv : el.textContent;
        el.__lv = src;
        var en = trStatus(src);
        el.__en = (en !== src) ? en : undefined;
        if (el.textContent !== en) el.textContent = en;
      } else {
        if (el.__lv !== undefined && el.textContent !== el.__lv) el.textContent = el.__lv;
        el.__en = undefined;
      }
    });
  }

  function watchStatus() {
    STATUS_IDS.forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      new MutationObserver(function () { localizeStatusEl(el); })
        .observe(el, { childList: true, characterData: true, subtree: true });
      localizeStatusEl(el);
    });
    observeArea("shooterGrid", SHOOTER_SEL);
    observeArea("assignPreview", SETUP_SEL);
    observeArea("deviceSelects", SETUP_SEL);
  }

  function observeArea(id, areaSel) {
    var grid = document.getElementById(id);
    if (grid) {
      var sel = areaSel;
      new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          var node = (m.target.nodeType === 3) ? m.target.parentElement : m.target;
          var el = (node && node.closest) ? node.closest(sel) : null;
          if (el) localizeStatusEl(el);
          if (m.addedNodes) m.addedNodes.forEach(function (n) {
            if (n.querySelectorAll) n.querySelectorAll(sel).forEach(localizeStatusEl);
            if (n.matches && n.matches(sel)) localizeStatusEl(n);
          });
        });
      }).observe(grid, { childList: true, characterData: true, subtree: true });
      grid.querySelectorAll(sel).forEach(localizeStatusEl);
    }
  }

  var current = "lv";
  try { var saved = localStorage.getItem("dryray_lang"); if (saved) current = saved; } catch (e) {}

  function txt(el) {
    // saglabā oriģinālo LV tekstu pirmajā piegājienā
    if (el.dataset.lvText === undefined) el.dataset.lvText = el.textContent;
  }

  function apply(lang) {
    current = lang;
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang);
    var d = DICT[lang] || null;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      txt(el);
      var key = el.getAttribute("data-i18n");
      el.textContent = d && d[key] ? d[key] : el.dataset.lvText;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      if (el.dataset.lvPh === undefined) el.dataset.lvPh = el.getAttribute("placeholder") || "";
      var key = el.getAttribute("data-i18n-ph");
      el.setAttribute("placeholder", d && d[key] ? d[key] : el.dataset.lvPh);
    });

    // dinamiskās pogas (mute/guides), ja app.js tās jau pārrakstījis
    translateDynamic(lang);
    // dinamiskā statusa josla / fāzes
    relocalizeStatus();

    document.querySelectorAll(".lang[data-lang-set]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-lang-set") === lang);
    });
    try { localStorage.setItem("dryray_lang", lang); } catch (e) {}
  }

  function translateDynamic(lang) {
    ["muteBtn", "guidesBtn"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var t = el.textContent.trim();
      DYNAMIC.forEach(function (pair) {
        if (lang === "en" && t === pair[0]) el.textContent = pair[1];
        else if (lang === "lv" && t === pair[1]) el.textContent = pair[0];
      });
    });
  }

  // Novēro mute/guides izmaiņas, ko veic app.js, un pārtulko, ja EN aktīvs.
  function watchDynamic() {
    ["muteBtn", "guidesBtn"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      new MutationObserver(function () {
        if (current === "en") translateDynamic("en");
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function init() {
    document.querySelectorAll(".lang[data-lang-set]").forEach(function (b) {
      b.addEventListener("click", function () { apply(b.getAttribute("data-lang-set")); });
    });
    watchDynamic();
    watchStatus();
    apply(current);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.DRYRAY_I18N = {
    apply: apply,
    get: function () { return current; },
    // Programmas teksts pašreizējā valodā (canvas uzrakstiem).
    tr: function (s) { return current === "en" ? trStatus(s) : s; },
    // Vārdnīcas teksts pēc atslēgas ar LV rezerves tekstu.
    text: function (key, lv) { return current === "en" && DICT.en[key] ? DICT.en[key] : lv; }
  };
})();
