// Kameras veids (web kamera vai global shutter / IR) pieder kamerai, tāpēc vienā treniņā veidus var kombinēt.
// Bez izvēles kamerai ir sagatavošanā izvēlētais veids. Telefona kamerai izvēles nav.
import { CAMERA_PROFILES, TARGET_CONFIG } from './config.js';
import { isPhoneCamera } from './camera.js';
import { put, t } from './i18n.js';

const KEY = 'dryray_camera_types';
export const CAMERA_TYPES = ['webcam', 'ir'];

const read = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; }
};

export function cameraType(deviceId, fallback) {
  if (isPhoneCamera(deviceId)) return 'webcam';
  const own = read()[deviceId];
  return CAMERA_TYPES.includes(own) ? own : fallback;
}

// Drošības brīdinājumam: vai kāda kamera (vai noklusējums) ir IR.
export const anyIrCamera = (fallback) => fallback === 'ir' || Object.values(read()).includes('ir');

export function setCameraType(deviceId, type) {
  if (!deviceId || isPhoneCamera(deviceId) || !CAMERA_TYPES.includes(type)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...read(), [deviceId]: type })); } catch (_) { /* privātais režīms */ }
}

// Uztveršanas noklusējumi vienam kameras veidam: tie paši, ar kuriem sāktos treniņš tikai ar šādām kamerām.
export function typeDefaults(type) {
  const p = CAMERA_PROFILES[type] || CAMERA_PROFILES.webcam;
  return {
    cameraProfile: type,
    colorMode: 'any',
    redBoost: true,
    threshold: TARGET_CONFIG.laserThreshold,
    refractory: TARGET_CONFIG.refractoryMs,
    glareAreaLimit: TARGET_CONFIG.glareAreaLimit,
    glareContrastMin: TARGET_CONFIG.glareContrastMin,
    spotSizeMax: TARGET_CONFIG.spotSizeMax,
    deltaMargin: TARGET_CONFIG.deltaMargin ?? 0,
    cameraExposure: TARGET_CONFIG.cameraExposure,
    irMinPeak: p.irMinPeak ?? 225,
    irConfirmFrames: p.irConfirmFrames ?? 2,
    irConfirmRadius: p.irConfirmRadius ?? 0.06,
    irConfirmGapMs: p.irConfirmGapMs ?? 130,
    forceExposureLock: p.forceExposureLock ?? false,
    exposureLevel: p.exposureLevel ?? 0.25,
    irChannel: p.irChannel ?? 'auto',
    ...p.overrides
  };
}

// Kopīgie iestatījumi, kā tos redz viena kamera: galvenā veida kamerai tie paši (arī slīdņu maiņas),
// otra veida kamerai tā veida noklusējumi.
export function typedSettings(base, type) {
  const own = {};
  const props = {};
  for (const key of Object.keys(typeDefaults('ir'))) {
    props[key] = { get: () => {
      const now = type() || base.cameraProfile;
      if (now === base.cameraProfile) return base[key];
      own[now] ||= typeDefaults(now);
      return own[now][key];
    } };
  }
  return Object.create(base, props);
}

// Izvēle blakus katram kameras sarakstam. Telefona kamerai to nerāda (atdod paslēptu). onPick(type): pēc izvēles.
export function typeSelect(deviceId, fallback, onPick) {
  const select = document.createElement('select');
  select.className = 'camera-type';
  select.setAttribute('aria-label', t('cams.type'));
  fillType(select, deviceId, fallback);
  select.addEventListener('change', () => onPick(select.value));
  return select;
}

export function fillType(select, deviceId, fallback) {
  select.hidden = !deviceId || isPhoneCamera(deviceId);
  if (!select.options.length) {
    for (const type of CAMERA_TYPES) {
      const option = new Option('', type);
      put(option, type === 'ir' ? 'cams.irType' : 'cams.webType');
      select.add(option);
    }
  }
  select.value = cameraType(deviceId, fallback);
}
