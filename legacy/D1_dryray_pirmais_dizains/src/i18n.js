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
      camtype: "Camera type", camtype_hint: "Standard color webcam + visible laser. Proven behavior.",
      webcam: "Webcam", ir: "IR / Global",
      user: "USER", setup_sub: "Setup",
      assign: "Assignment", set: "Set", other_count: "Other",
      launch: "Start training", print_targets: "Printable targets",
      status: "Status", targets: "Targets", settings: "Settings",
      sound_on: "Sound: on", sound_off: "Sound: off", menu: "Menu",
      laser: "Laser", any: "Any", red: "Red", green: "Green", off: "Off",
      ir_only: "(IR mode only)",
      bright_thr: "Brightness threshold", delay: "Lockout (ms)",
      cam_flash: "Camera & flash", exposure: "Exposure", bright_zone: "Bright zone",
      min_contrast: "Min. contrast", max_spot: "Max. spot size",
      autocalib: "Auto calibration",
      autocalib_status: "Compares background with the laser flash and tunes detection.",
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
    apply(current);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.DRYRAY_I18N = { apply: apply, get: function () { return current; } };
})();
