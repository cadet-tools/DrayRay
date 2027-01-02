// Lielais laukums ar vairākām kamerām: tik daļās, cik kameru, vai viena pa visu laukumu.
// 1. daļa ir dalībnieka logs; pārējās tikai rāda kameru, tās mērķi un trāpījumus. Uztveršanu neaiztiek.
import { TARGET_CONFIG } from '../config.js';
import { el } from '../dom.js';
import { put, t } from '../i18n.js';
import { audio } from '../audio.js';
import { applyHomography } from '../homography.js';
import { gridHandles } from './gridHandles.js';
import { alertOfPost, makeAlert } from './viewAlert.js';

const h = (tag, cls) => Object.assign(document.createElement(tag), cls ? { className: cls } : {});

function dot(ctx, p, text, fill, r) {
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(text, p.x, p.y);
}

// Vienas papildu kameras kadrs, mērķa rāmis, trāpījumi un paraksts. x: { view, post, label, text }.
// Lieto gan individuālā lielais laukums, gan vadītāja dalībnieka logs.
export function drawPost(shooter, x) {
  const { view, post } = x;
  if (!view.clientWidth) return;
  x.alert ??= makeAlert();
  if (!x.alert.root.isConnected) view.after(x.alert.root);
  const info = alertOfPost(shooter, post);
  x.alert.show(info && x.tap && (post.camera || shooter.camera).error ? { ...info, hint: 'cam.tapRetry' } : info);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.round(view.clientWidth * dpr), H = Math.round(view.clientHeight * dpr);
  if (view.width !== W || view.height !== H) { view.width = W; view.height = H; }
  const ctx = view.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const camera = post.camera || shooter.camera, { Hinv } = post;
  // Tās pašas kameras mērķis: pietuvināts, ar to pašu zīmējumu kā galvenajā logā.
  if (!post.camera && camera.ready && Hinv) shooter.drawPane(view, post);
  const vw = camera.video.videoWidth, vh = camera.video.videoHeight;
  // Viss kameras kadrs, bez apgriešanas: redz arī, cik tālu mērķis ir no malas.
  if (post.camera && camera.ready && vw && vh) {
    const k = Math.min(W / vw, H / vh), w = vw * k, hh = vh * k, left = (W - w) / 2, top = (H - hh) / 2;
    ctx.drawImage(camera.video, left, top, w, hh);
    if (Hinv) {
      const at = (u, v) => { const p = applyHomography(Hinv, u, v); return { x: left + p.x * w, y: top + p.y * hh }; };
      const A = TARGET_CONFIG.targetAspect;
      ctx.beginPath();
      [[0, 0], [1, 0], [1, A], [0, A]].forEach(([u, v], i) => {
        const p = at(u, v);
        if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = shooter.color;
      ctx.stroke();
      const r = 9 * dpr;
      ctx.font = `700 ${Math.round(11 * dpr)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      shooter.prepShots.forEach((s, i) => { if (s.target === post.index + 1) dot(ctx, at(s.u, s.v), String(i + 1), 'rgba(255,176,32,.85)', r); });
      shooter.shots.forEach((s, i) => { if (s.target === post.index + 1) dot(ctx, at(s.u, s.v), String(i + 1), s.score ? 'rgba(31,155,255,.92)' : 'rgba(255,107,53,.92)', r); });
    }
  }
  const state = camera.error || (!Hinv ? 'solo.postsSearching' : post.problem === 'moved' ? 'phase.moved' : post.problem ? 'phase.lost' : 'solo.postsFound');
  const text = `${t('target.n', { n: post.index + 1 })} · ${t(state, { n: post.index + 1 })}`;
  if (text !== x.text) { x.text = text; x.label.textContent = text; }
}

// onAdd: poga „Pievienot kameru” uz lielā laukuma.
export function camGrid({ onAdd }) {
  let shooter = null, tiles = [], mainButton = null, actions = null, drawn = 0;
  let focus = null; // null = visas; 'main' vai papildu kameras mērķis (ExtraTarget)
  const handles = gridHandles();

  function toggle(key) {
    audio.click();
    focus = focus === key ? null : key;
    layout();
  }

  function button(key) {
    const b = h('button', 'cam-focus');
    b.type = 'button';
    b.addEventListener('click', () => toggle(key));
    return b;
  }

  function layout() {
    const grid = el('shooterGrid');
    if (focus !== null && focus !== 'main' && !tiles.some((x) => x.post === focus)) focus = null;
    const shown = !tiles.length ? 0 : focus === null ? tiles.length + 1 : 1;
    if (shown) grid.dataset.tiles = String(Math.min(shown, 12)); else delete grid.dataset.tiles;
    shooter?.root.classList.toggle('tile-off', focus !== null && focus !== 'main');
    for (const x of tiles) x.node.classList.toggle('tile-off', focus !== null && focus !== x.post);
    for (const [b, key] of [[mainButton, 'main'], ...tiles.map((x) => [x.button, x.post])]) {
      if (!b) continue;
      put(b, focus === key ? 'solo.camsAll' : 'solo.camsBig');
      b.setAttribute('aria-pressed', String(focus === key));
    }
    handles.update(shown);
  }

  function tile(post) {
    const node = h('section', 'cam-tile');
    node.style.setProperty('--sh', shooter.color);
    const view = h('canvas');
    const label = h('p', 'cam-label');
    const b = button(post);
    const retry = h('button', 'cam-retry hidden');
    retry.type = 'button';
    retry.addEventListener('click', () => { audio.click(); shooter.onRetryCamera?.(post.camera || shooter.camera); });
    node.append(view, label, b);
    const alert = makeAlert();
    alert.root.firstChild.append(retry);
    return { post, node, view, label, button: b, text: '', alert, retry };
  }

  // Sauc pēc katras kameru maiņas; next = null, kad treniņa nav.
  function update(next) {
    if (next) next.split = true;
    const posts = next?.panes || [];
    if (next !== shooter) focus = null;
    shooter = next || null;
    tiles.forEach((x) => x.node.remove());
    actions?.remove();
    actions = mainButton = null;
    tiles = posts.map(tile);
    if (shooter) {
      const add = h('button', 'cam-add');
      add.type = 'button';
      put(add, 'solo.camsAdd');
      add.addEventListener('click', () => { audio.click(); onAdd(); });
      actions = h('div', 'cam-actions');
      actions.append(add);
      shooter.root.append(actions);
    }
    if (tiles.length) {
      mainButton = button('main');
      actions.prepend(mainButton);
      el('shooterGrid').append(...tiles.map((x) => x.node));
      if (!drawn) drawn = requestAnimationFrame(draw);
    }
    layout();
  }

  // Lielais laukums ar šo kameru (poga sānu panelī).
  function show(post) {
    focus = post;
    layout();
    el('shooterGrid').scrollIntoView({ block: 'nearest' });
  }

  function draw() {
    drawn = tiles.length && tiles[0].node.isConnected ? requestAnimationFrame(draw) : 0;
    handles.place();
    for (const x of tiles) {
      drawPost(shooter, x);
      const { error } = x.post.camera || shooter.camera;
      x.retry.classList.toggle('hidden', !error);
      put(x.retry, error === 'cam.lostPhone' ? 'conn.restore' : 'cam.retry');
    }
  }

  // Mērķi atrasti, noņemti vai mainīta tveršana: daļas pārkārto.
  setInterval(() => {
    if (shooter && !shooter.isDone && (shooter.panes.length !== tiles.length || shooter.panes.some((p, i) => p !== tiles[i].post))) update(shooter);
  }, 300);

  return { update, show };
}
