// Profils un privātuma izvēles šajā pārlūkā. Profilā ir tikai segvārds: vairāk programmai nevajag.
import { cleanProfileName } from './model.js';

const PROFILE_KEY = 'dryray_profile_v1';
const PRIVACY_KEY = 'dryray_privacy_v1';

const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || {}; } catch (_) { return {}; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; }
};

export const loadProfile = () => ({ name: cleanProfileName(read(PROFILE_KEY).name), updatedAt: read(PROFILE_KEY).updatedAt || 0 });
export const saveProfile = (name, now = Date.now()) => {
  const saved = write(PROFILE_KEY, { name: cleanProfileName(name), updatedAt: now });
  if (saved) globalThis.dispatchEvent?.(new Event('dryray:data')); // sync/sync.js
  return saved;
};

// keepResults: vai pabeigtās sērijas saglabāt (noklusējums: jā, kā līdz šim).
export const loadPrivacy = () => ({ keepResults: read(PRIVACY_KEY).keepResults !== false });
export const savePrivacy = (privacy) => write(PRIVACY_KEY, { keepResults: privacy.keepResults !== false });
