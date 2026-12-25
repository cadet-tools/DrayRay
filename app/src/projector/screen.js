// Projektora (vai monitora) logs: tikai rāda. Spēli un kameru vada programmas logs.
import { createRound, tick } from './game.js';
import { drawScene, fitStage, loadMarks } from './scene.js';
import { CHANNEL } from './channel.js';

const canvas = document.getElementById('stage');
const hint = document.getElementById('hint');
const marks = loadMarks();
let state = createRound();
let labels = null;

const channel = new BroadcastChannel(CHANNEL);
channel.onmessage = ({ data }) => {
  if (data.type !== 'state') return;
  state = data.state;
  labels = data.labels;
  document.documentElement.lang = labels.lang;
  document.title = `DRYRAY · ${labels.title}`;
  hint.textContent = labels.fullscreen;
};
const hello = () => channel.postMessage({ type: 'screen' });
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
    drawScene(ctx, state, labels, marks, now);
  }
  requestAnimationFrame(frame);
}());
