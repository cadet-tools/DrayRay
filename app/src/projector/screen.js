// Projektora (vai monitora) logs: tikai rāda. Spēli un kameru vada programmas logs.
import { createRound, tick } from './game.js';
import { drawScene, drawCalibration, drawVerify, fitStage } from './scene.js';
import { CHANNEL } from './channel.js';

const canvas = document.getElementById('stage');
const hint = document.getElementById('hint');
let state = createRound();
let labels = null;
let cal = null;

const channel = new BroadcastChannel(CHANNEL);
channel.onmessage = ({ data }) => {
  if (data.type !== 'state') return;
  state = data.state;
  labels = data.labels;
  cal = data.cal;
  // Kalibrēšanas laikā uz ekrāna nedrīkst būt nekā lieka.
  hint.style.visibility = cal ? 'hidden' : '';
  document.documentElement.lang = labels.lang;
  document.title = `DRYRAY · ${labels.title}`;
  hint.textContent = labels.fullscreen;
};
// Loga izmērs: ja tas mainās, kalibrācija vairs neder.
const hello = () => channel.postMessage({ type: 'screen', size: `${innerWidth}x${innerHeight}` });
hello();
setInterval(hello, 1000);
addEventListener('pagehide', () => channel.postMessage({ type: 'closed' }));

const full = () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else document.documentElement.requestFullscreen().catch(() => {});
};
canvas.addEventListener('dblclick', full);
hint.addEventListener('click', full);
addEventListener('keydown', (e) => { if (e.key === 'f' || e.key === 'F') full(); });
document.addEventListener('fullscreenchange', () => { hint.hidden = !!document.fullscreenElement; });

(function frame() {
  const ctx = fitStage(canvas);
  if (labels) {
    const now = Date.now();
    tick(state, now);
    // Trokšņa mērīšanā rāda pašu spēles ainu.
    if (cal?.step === 'verify' || cal?.step === 'review') drawVerify(ctx, cal, labels);
    else if (cal && cal.step !== 'noise') drawCalibration(ctx, cal, labels); else drawScene(ctx, state, labels, now);
  }
  requestAnimationFrame(frame);
}());
