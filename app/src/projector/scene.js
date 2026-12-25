// Projicētā aina. Tajā apzināti NAV sarkanīgu toņu (sarkanais kanāls nepārsniedz zaļo vai zilo):
// kamera sarkano lāzera punktu atrod pēc sarkanuma. Arī balto lielos laukumos nelieto.
import { STAGE, PLATE_R, SWING_MS, TYPES, plateX, plateY, platesLeft } from './game.js';
import { CAL_POINTS, DISC_R } from './calib.js';

// Plāksnes ir vidēji tumšas: uz gaišas krāsas lāzera punkts kamerā vairs neizskatās sarkans.
export const COLORS = ['#1f7896', '#3f8a4a'];
const LABELS = ['#5fd0ee', '#86dc8e'];   // teksts ārpus plāksnēm
// Oriģinālais logotips: kalibrējot blāva ūdenszīme centrā, spēlē augšējā kreisajā stūrī.
// Tajā ir sarkans, tāpēc stūra laukumu punkta meklēšana izlaiž (LOGO_AREA); ūdenszīme ir tik blāva, ka sarkana neizskatās.
export const LOGO = { x: 30, y: 26, w: 320, h: 320 * 344 / 1600 };
export const LOGO_AREA = { x: 0, y: 0, w: LOGO.x + LOGO.w + 20, h: LOGO.y + LOGO.h + 20 };
const logo = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: './assets/dryray-logo.png' });

function drawLogo(ctx, x, y, w, alpha = 1) {
  if (!logo?.complete || !logo.naturalWidth) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(logo, x, y, w, w * 344 / 1600);
  ctx.globalAlpha = 1;
}
const watermark = (ctx) => drawLogo(ctx, STAGE.w / 2 - 450, STAGE.h / 2 - 450 * 344 / 1600, 900, 0.12);

const FONT = 'Oswald, "Arial Narrow", sans-serif';
function text(ctx, s, x, y, size, color = '#dfe9e6', align = 'center') {
  ctx.font = `600 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function plate(ctx, x, y, color, squeeze = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.max(0.08, squeeze), 1);
  for (const [r, fill] of [[1, color], [0.72, '#16242b'], [0.48, color], [0.24, '#16242b']]) {
    ctx.beginPath();
    ctx.arc(0, 0, PLATE_R * r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.restore();
}

const seconds = (ms, lang) => (Math.max(0, ms) / 1000).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// labels: { names: [..], go, left, ready, winner, draw, time, hits, title, lang }
export function drawScene(ctx, state, labels, now) {
  const { w, h } = STAGE;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0d1d33');
  sky.addColorStop(0.75, '#1d4256');
  sky.addColorStop(1, '#1d4256');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#17332a';
  ctx.fillRect(0, h - 70, w, 70);

  // Stabs
  ctx.fillStyle = '#3d4a52';
  ctx.fillRect(w / 2 - 17, 110, 34, h - 160);

  const pairs = state.players === 2;
  for (const p of state.plates) {
    const k = Math.min(1, (now - p.swingAt) / SWING_MS);
    const side = k < 0.5 ? p.from : p.side;
    let x = plateX(side), squeeze = 1;
    if (k < 1) {
      if (pairs) x = plateX(p.from) + (plateX(p.side) - plateX(p.from)) * k;
      squeeze = Math.abs(Math.cos(k * Math.PI));
    }
    const down = p.down && k >= 1;
    const color = down ? '#3d4a52' : pairs ? COLORS[side] : COLORS[0];
    ctx.fillStyle = '#3d4a52';
    ctx.fillRect(Math.min(x, w / 2), plateY(p.row) - 6, Math.abs(x - w / 2), 12);
    plate(ctx, x, plateY(p.row), color, down ? 0.18 : squeeze);
  }

  const sides = pairs ? [0, 1] : [0];
  for (const i of sides) {
    const x = i ? w - 250 : 250;
    text(ctx, labels.names[i], x, 320, 52, LABELS[i]);
    text(ctx, String(platesLeft(state, i)), x, 440, 150, '#dfe9e6');
    text(ctx, labels.left, x, 535, 32, '#9fb6b2');
    text(ctx, `${labels.hits}: ${state.stats[i].hits}/${state.stats[i].shots}`, x, 600, 32, '#9fb6b2');
  }

  const running = state.phase === 'live' || state.phase === 'done';
  const elapsed = running ? (state.phase === 'done' ? state.endAt : now) - state.startAt : 0;
  const limit = TYPES[state.type].limitMs;
  text(ctx, `${seconds(Math.min(elapsed, limit), labels.lang)} s`, w / 2, 62, 66);

  const banner = (main, sub, color) => {
    ctx.fillStyle = 'rgba(6,14,20,.92)';
    ctx.fillRect(w / 2 - 430, h / 2 - 120, 860, 240);
    text(ctx, main, w / 2, h / 2 - (sub ? 34 : 0), 92, color);
    if (sub) text(ctx, sub, w / 2, h / 2 + 62, 38, '#9fb6b2');
  };
  if (state.phase === 'countdown') banner(String(Math.max(1, Math.ceil((state.startAt - now) / 1000))), '', '#dfe9e6');
  if (state.phase === 'live' && now - state.startAt < 700) text(ctx, labels.go, w / 2 + 320, 62, 66, '#5ee0a0');
  if (state.phase === 'done') {
    const main = !pairs ? (platesLeft(state, 0) ? labels.timeUp : labels.cleared)
      : state.winner < 0 ? labels.draw : `${labels.winner}: ${labels.names[state.winner]}`;
    const sub = sides.map((i) => `${labels.names[i]}: ${state.stats[i].hits}/${state.stats[i].shots}`).join('   ·   ');
    banner(main, `${seconds(elapsed, labels.lang)} s   ·   ${sub}`, pairs && state.winner >= 0 ? LABELS[state.winner] : '#dfe9e6');
  }

  drawLogo(ctx, LOGO.x, LOGO.y, LOGO.w);

  // Pēdējā punkta atzīme (gaiša, lai kamera to nenoturētu par lāzeru).
  if (state.lastHit && now - state.lastHit.at < 900) {
    ctx.strokeStyle = '#dfe9e6';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(state.lastHit.x, state.lastHit.y, 22, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Kalibrēšanas ekrāns. cal.step: 'light' (ekspozīcijai), 'disc' (cal.point; -1 = melns), 'manual' (numurēti krusti).
export function drawCalibration(ctx, cal, labels) {
  ctx.fillStyle = cal.step === 'light' ? '#b4dcd2' : '#000';
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  watermark(ctx);
  if (cal.step === 'manual') {
    ctx.strokeStyle = '#9fffe0';
    ctx.lineWidth = 6;
    CAL_POINTS.slice(0, 4).forEach((p, i) => {
      ctx.beginPath();
      ctx.moveTo(p.x - 60, p.y); ctx.lineTo(p.x + 60, p.y);
      ctx.moveTo(p.x, p.y - 60); ctx.lineTo(p.x, p.y + 60);
      ctx.stroke();
      text(ctx, String(i + 1), p.x + 44, p.y - 44, 56, '#9fffe0');
    });
    text(ctx, labels.calibManual, STAGE.w / 2, STAGE.h / 2, 46);
  } else if (cal.step === 'disc' && cal.point >= 0) {
    const p = CAL_POINTS[cal.point];
    ctx.fillStyle = '#9fffe0';
    ctx.beginPath();
    ctx.arc(p.x, p.y, DISC_R, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Lāzera pārbaude: šauj krustos 1–5; aplītis rāda, kur programma šāvienu redzēja.
export function drawVerify(ctx, cal, labels) {
  ctx.fillStyle = '#0d1d33';
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  watermark(ctx);
  CAL_POINTS.forEach((p, i) => {
    const current = cal.step === 'verify' && i === cal.shots.length;
    // Vidēji tumšs un ar tukšu vidu: uz gaišas līnijas sarkanais punkts kamerā pazustu.
    const color = current ? '#2f9c86' : '#3d5662';
    ctx.strokeStyle = color;
    ctx.lineWidth = current ? 8 : 4;
    ctx.beginPath();
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { ctx.moveTo(p.x + 26 * dx, p.y + 26 * dy); ctx.lineTo(p.x + 62 * dx, p.y + 62 * dy); }
    ctx.stroke();
    if (current) { ctx.beginPath(); ctx.arc(p.x, p.y, 70, 0, Math.PI * 2); ctx.stroke(); }
    text(ctx, String(i + 1), p.x + 62, p.y - 58, 44, color);
    const s = cal.shots[i];
    if (!s) return;
    ctx.strokeStyle = '#dfe9e6';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(s.x, s.y, 18, 0, Math.PI * 2); ctx.stroke();
  });
  const [main, sub] = cal.step === 'verify' ? labels.verify : labels.review;
  text(ctx, main, STAGE.w / 2, 250, 56);
  text(ctx, sub, STAGE.w / 2, 320, 34, '#9fb6b2');
}

// Skatuve ievietota logā ar saglabātām proporcijām.
export function fitStage(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  const ctx = canvas.getContext('2d');
  const scale = Math.min(canvas.width / STAGE.w, canvas.height / STAGE.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - STAGE.w * scale) / 2, (canvas.height - STAGE.h * scale) / 2);
  return ctx;
}
