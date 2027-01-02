// Lietotāja izvēļu saglabāšana pārlūkā (localStorage), tikai šajā datorā.
// Auto kalibrācijas rezultātus un mērķa ģeometriju NESAGLABĀ: tie atkarīgi no telpas
// un kameras novietojuma, tāpēc katrā treniņā jānosaka no jauna.

import { MAX_POSITIONS } from './config.js';
import { MAX_SETS } from './targets/codes.js';
import { cleanZoom } from './zoom.js';
import { cleanLaser } from './laserKind.js';
import { MASKS_MAX } from './engine/zones.js';
import { TASK_IDS } from './edu/tasks.js';
import { OWN_MAX } from './edu/questions.js';
import { DISTANCES, EXERCISES } from './exercises.js';
import { cleanLink } from './scenarios/link.js';
import { cleanPlan } from './plan/model.js';

const EXERCISE_IDS = EXERCISES.filter((x) => !x.wip).map((x) => x.id);

const KEY = 'dryray_settings_v1';

const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : undefined);
const num = (v, lo, hi) => (typeof v === 'number' && v >= lo && v <= hi ? v : undefined);
const one = (v, list) => (list.includes(v) ? v : undefined);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const compact = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

export const NAME_MAX = 60;
export const cleanName = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX) : '');
// Vadītāja nodarbībā obligāts vārds un uzvārds: vismaz divi vārdi.
export const isFullName = (v) => cleanName(v).split(' ').filter((w) => /\p{L}/u.test(w)).length >= 2;

const cleanList = (list, check) => (Array.isArray(list) ? list.slice(0, MAX_POSITIONS).map((v) => check(v) ?? null) : undefined);

// Laukums kadrā: četri stūri kadra daļās.
function cleanShape(v) {
  if (!Array.isArray(v) || v.length !== 4) return undefined;
  const points = v.map((p) => ({ x: num(obj(p).x, 0, 1), y: num(obj(p).y, 0, 1) }));
  return points.some((p) => p.x === undefined || p.y === undefined) ? undefined : points;
}

// Katra mērķa loga tveršana, skats, zonas forma un izslēgtie laukumi.
function cleanAreas(s) {
  const flag = (v) => (typeof v === 'boolean' ? v : undefined);
  return compact({
    windowAround: cleanList(s.windowAround, flag),
    windowRelease: cleanList(s.windowRelease, (v) => (v && typeof v.on === 'boolean' && int(v.sec, 3, 60) !== undefined ? { on: v.on, sec: v.sec } : undefined)),
    windowView: cleanList(s.windowView, flag),
    windowMasksOn: cleanList(s.windowMasksOn, flag),
    windowZones: cleanList(s.windowZones, (v) => cleanShape(v)),
    windowPerTarget: cleanList(s.windowPerTarget, flag),
    windowZoom: cleanList(s.windowZoom, cleanZoom),
    windowControl: cleanList(s.windowControl, (v) => { const x = num(obj(v).x, 0, 1), y = num(obj(v).y, 0, 1); const w = num(obj(v).w, 40, 2000); return x === undefined || y === undefined ? undefined : { x, y, ...(w ? { w } : {}) }; }),
    windowLaser: cleanList(s.windowLaser, cleanLaser),
    windowExtra: cleanList(s.windowExtra, (v) => (Array.isArray(v) ? v.filter((x) => int(x, 0, MAX_SETS - 1) !== undefined).slice(0, 11) : undefined)),
    // Papildu kameras: mērķis, ierīces identifikators un nosaukums (flow/posts.js).
    windowPosts: cleanList(s.windowPosts, (v) => (Array.isArray(v) ? v.slice(0, 11)
      .filter((x) => x && int(x.target, 0, MAX_SETS - 1) !== undefined && typeof x.deviceId === 'string' && x.deviceId.length <= 200)
      .map((x) => ({ target: x.target, deviceId: x.deviceId, label: typeof x.label === 'string' ? x.label.slice(0, 120) : '' })) : undefined)),
    windowMasks: cleanList(s.windowMasks, (v) => (Array.isArray(v) ? v.slice(0, MASKS_MAX).map(cleanShape).filter(Boolean) : undefined))
  });
}

function cleanPanel(p) {
  const s = obj(p);
  return compact({
    colorMode: one(s.colorMode, ['any', 'red', 'green']),
    redBoost: typeof s.redBoost === 'boolean' ? s.redBoost : undefined,
    irChannel: one(s.irChannel, ['auto', 'green', 'min', 'max']),
    threshold: num(s.threshold, 100, 255),
    refractory: num(s.refractory, 80, 800),
    cameraExposure: num(s.cameraExposure, 50, 180),
    glareArea: num(s.glareArea, 5, 30),
    glareContrast: num(s.glareContrast, 8, 60),
    spotSize: num(s.spotSize, 5, 50)
  });
}

// Bojātas vai vecas vērtības izlaiž, lai tās nevar sabojāt palaišanu.
export function cleanSaved(raw) {
  const scenario = cleanLink(obj(obj(raw).setup).scenario);
  const r = obj(raw), s = obj(r.setup), u = obj(r.ui), p = obj(r.panel), e = obj(r.edu);
  return {
    ...compact({ role: one(r.role, ['solo', 'instructor']) }),
    setup: compact({
      // Jauktā vingrinājuma sastāvs ir tikai scenārijā, tāpēc bez tā šādas izvēles nav.
      exercise: one(s.exercise, scenario?.mix ? [...EXERCISE_IDS, scenario.exercise] : EXERCISE_IDS),
      distance: one(s.distance, DISTANCES),
      groupName: cleanName(s.groupName) || undefined,
      shooterCount: int(s.shooterCount, 1, MAX_POSITIONS),
      cameraCount: int(s.cameraCount, 1, 4),
      shotCount: int(s.shotCount, 1, 100),
      detectionMode: one(s.detectionMode, ['auto', 'manual']),
      cameraProfile: one(s.cameraProfile, ['webcam', 'ir']),
      deviceIds: Array.isArray(s.deviceIds)
        ? s.deviceIds.slice(0, 4).map((d) => (typeof d === 'string' ? d : null))
        : undefined,
      cameraLabels: Array.isArray(s.cameraLabels)
        ? s.cameraLabels.slice(0, 4).map((d) => (typeof d === 'string' ? d.slice(0, 120) : ''))
        : undefined,
      plan: cleanPlan(s.plan), // nodarbības uzdevums: vairāki vingrinājumi pēc kārtas
      scenario, // Studio scenārijs, no kura sagatavota nodarbība
      names: Array.isArray(s.names) ? s.names.slice(0, MAX_POSITIONS).map(cleanName) : undefined,
      // Katra loga kamera, mērķis un noteikšana.
      windowCameras: Array.isArray(s.windowCameras) ? s.windowCameras.slice(0, MAX_POSITIONS).map((d) => (typeof d === 'string' ? d : null)) : undefined,
      windowTargets: cleanList(s.windowTargets, (v) => int(v, 0, MAX_SETS - 1)),
      windowModes: cleanList(s.windowModes, (v) => one(v, ['auto', 'manual'])),
      ...cleanAreas(s)
    }),
    // Individuālā treniņa izvēles glabā atsevišķi no vadītāja nodarbības.
    solo: compact({
      exercise: one(obj(r.solo).exercise, EXERCISE_IDS),
      shotCount: int(obj(r.solo).shotCount, 1, 100),
      distance: one(obj(r.solo).distance, DISTANCES),
      target: int(obj(r.solo).target, 0, MAX_SETS - 1),
      mode: one(obj(r.solo).mode, ['auto', 'manual']),
      stationCameras: cleanList(obj(r.solo).stationCameras, (v) => (typeof v === 'string' ? v.slice(0, 300) : undefined)), // trases stacijām
      ...cleanAreas(obj(r.solo))
    }),
    ui: compact({
      volume: num(u.volume, 0, 100),
      muted: typeof u.muted === 'boolean' ? u.muted : undefined,
      voice: typeof u.voice === 'boolean' ? u.voice : undefined,
      listen: typeof u.listen === 'boolean' ? u.listen : undefined,
      listenMic: typeof u.listenMic === 'string' ? u.listenMic.slice(0, 200) : undefined,
      voiceName: typeof u.voiceName === 'string' ? u.voiceName.slice(0, 200) : undefined,
      guides: typeof u.guides === 'boolean' ? u.guides : undefined,
      around: typeof u.around === 'boolean' ? u.around : undefined,
      turning: typeof u.turning === 'boolean' ? u.turning : undefined,
      controlHits: one(u.controlHits, [1, 2]),
      masks: typeof u.masks === 'boolean' ? u.masks : undefined,
      feed: one(u.feed, ['camera', 'graphic']),
      appMode: one(u.appMode, ['training', 'edu'])
    }),
    // Izglītība: tikai izvēles, nekad skolēnu rezultāti. Aktivitātes glabā edu/library.js.
    edu: compact({
      task: one(e.task, TASK_IDS),
      groups: int(e.groups, 1, 4),
      rounds: int(e.rounds, 1, 20),
      level: int(e.level, 1, 3),
      time: e.time === 0 ? 0 : int(e.time, 5, 600),
      activity: typeof e.activity === 'string' ? e.activity.slice(0, 64) : undefined,
      // 0.16.0 jautājumu teksts; bibliotēkā to pārnes vienu reizi, bet pašu tekstu nedzēš.
      own: typeof e.own === 'string' ? e.own.slice(0, OWN_MAX) : undefined,
      ownMoved: e.ownMoved === true ? true : undefined
    }),
    // Katram kameras tipam savi sliekšņi.
    panel: { webcam: cleanPanel(p.webcam), ir: cleanPanel(p.ir) }
  };
}

export function loadSaved() {
  try {
    return cleanSaved(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (_) {
    return cleanSaved({});
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (_) {
    return false; // privātais režīms vai pilna krātuve — darbs turpinās bez saglabāšanas
  }
}
