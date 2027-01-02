// Lietojuma skaitītāji (posms 10): tikai funkcijas nosaukums un versija, bez konta, vārdiem un ierīces pazīmēm.
// Strādā tikai, ja būvē ielikta servera adrese; kļūdas neko neaptur.
import { LICENCE_URL } from './config.js';
import { APP_VERSION } from '../version.js';

export function count(feature, url = LICENCE_URL) {
  if (!url || !navigator.onLine) return;
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a: 'stat', feature, version: APP_VERSION }), keepalive: true }).catch(() => {});
}

export function initStats() {
  count('app');
  addEventListener('dryray:series', () => count('series'));
  addEventListener('dryray:lesson', () => count('lesson'));
}
