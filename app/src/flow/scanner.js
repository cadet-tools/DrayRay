// Vienots QR skeneris visai programmai: kamera, sarkanā līnija un DRYRAY logotips. Nolasīto adresi neatver
// patvaļīgi: pieņem tikai šīs DRYRAY adreses savienošanas kodus un nodod tos programmas maršrutētājam.
// Attēlu apstrādā tikai šajā ierīcē; to nesaglabā un nesūta.
import { h } from '../shell/dom.js';
import { put } from '../i18n.js';
import { button, text } from './connectUi.js';

const SECRET = '[A-Za-z0-9_-]{43}';
// Nodarbības anketa, telefona kamera un dalībnieka tāfele (skat. participant.js, connect.js, boards.js).
const ROUTES = new RegExp(`^#/savienot/(p/${SECRET}/[A-Za-z0-9_-]{0,400}|d/${SECRET}|${SECRET})$`);
const SCAN_MS = 120;     // cik bieži meklē kodu
const SIDE = 800;        // kadra garākā mala meklēšanai
const AGAIN_MS = 2500;   // cik ilgi rāda paziņojumu par nederīgu kodu

// Nolasītais teksts → { hash } vai { error }.
export function readCode(value, here = location.href) {
  let url, own;
  try { url = new URL(String(value).trim()); own = new URL(here); } catch (_) { return { error: 'scan.foreign' }; }
  if (!ROUTES.test(url.hash)) return { error: 'scan.foreign' };
  if (url.origin !== own.origin || url.pathname.replace(/index\.html$/, '') !== own.pathname.replace(/index\.html$/, '')) return { error: 'scan.otherSite' };
  return { hash: url.hash };
}

const CAMERA_ERRORS = { NotAllowedError: 'scan.denied', SecurityError: 'scan.denied', NotFoundError: 'scan.missing', OverconstrainedError: 'scan.missing', NotReadableError: 'scan.busy', AbortError: 'scan.busy' };

function openScanner() {
  if (document.querySelector('dialog.qr-preview')) return;
  const video = h('video', { class: 'qr-video', playsinline: true, muted: true, autoplay: true });
  video.muted = true;
  const note = h('p', { class: 'qr-note', role: 'status' });
  const stage = h('div', { class: 'qr-stage' }, video, h('div', { class: 'qr-frame', 'aria-hidden': 'true' }, h('i', { class: 'qr-beam' })));
  const retry = button('scan.retry', () => start(), 'go qr-retry');
  const dlg = h('dialog', { class: 'qr-preview', 'aria-labelledby': 'scanTitle' },
    h('header', {}, h('img', { src: './assets/dryray-logo.png', alt: 'DRYRAY', id: 'scanTitle' }), h('span', { class: 'env-badge' }), button('common.close', () => dlg.close())),
    stage, h('div', { class: 'qr-foot' }, note, retry, text('scan.private', 'small')));
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let stream = null, timer = null, run = 0, shownAt = 0;

  const say = (key, bad = false) => {
    stage.dataset.state = key;
    dlg.classList.toggle('bad', bad);
    put(note, key);
  };
  const stop = () => {
    run += 1;
    clearTimeout(timer);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
  };
  const look = (mine, decode) => {
    if (mine !== run) return;
    const w = video.videoWidth, ht = video.videoHeight;
    if (w && ht) {
      const k = Math.min(1, SIDE / Math.max(w, ht));
      canvas.width = Math.round(w * k); canvas.height = Math.round(ht * k);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const found = decode(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' });
      if (found?.data) {
        const { hash, error } = readCode(found.data);
        if (hash) {
          dlg.close();
          location.hash = hash;
          return;
        }
        shownAt = performance.now();
        say(error, true);
      } else if (shownAt && performance.now() - shownAt > AGAIN_MS) { shownAt = 0; say('scan.aim'); }
    }
    timer = setTimeout(() => look(mine, decode), SCAN_MS);
  };
  async function start() {
    stop();
    const mine = run;
    shownAt = 0;
    retry.hidden = true;
    say('scan.starting');
    const fail = (key) => { stop(); say(key, true); retry.hidden = false; };
    if (!navigator.mediaDevices?.getUserMedia) return fail('scan.unsupported');
    let camera, decode;
    try {
      camera = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    } catch (e) { if (mine === run) fail(CAMERA_ERRORS[e.name] || 'scan.failed'); return; }
    // Kamēr gaidīja atļauju, skeneri varēja aizvērt: kameru uzreiz atbrīvo.
    if (mine !== run) { camera.getTracks().forEach((t) => t.stop()); return; }
    stream = camera;
    camera.getVideoTracks()[0].addEventListener('ended', () => { if (mine === run) fail('scan.failed'); });
    try {
      decode = (await import('../connect/vendor/jsqr.js')).default;
      video.srcObject = camera;
      await video.play();
    } catch (_) { if (mine === run) fail('scan.failed'); return; }
    if (mine !== run) return;
    say('scan.aim');
    look(mine, decode);
  }

  // Paslēptā lapā kameru atbrīvo, atgriežoties ieslēdz no jauna.
  const hidden = () => { if (document.hidden) stop(); else start(); };
  document.addEventListener('visibilitychange', hidden);
  dlg.addEventListener('close', () => { document.removeEventListener('visibilitychange', hidden); stop(); dlg.remove(); }, { once: true });
  (document.fullscreenElement || document.body).append(dlg);
  dlg.showModal();
  start();
}

export function scannerButton(key = 'me.scanQr') {
  const b = h('button', { type: 'button', class: 'qr-preview-button', 'aria-haspopup': 'dialog' }, text(key, 'span'));
  b.addEventListener('click', openScanner);
  return b;
}
