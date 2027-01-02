// Sākuma un pieteikšanās ekrāna fons: šūnas, sabiezējums pie kursora, „šāviens” klikšķī un „Enemy down”.
// Strādā tikai šajos ekrānos; treniņa laikā cilpa stāv, lai netraucētu kamerai. Neko neglabā.
import { h } from '../shell/dom.js';
import { t } from '../i18n.js';

const REACH = 170, KILL = 7;
// Uz šiem elementiem klikšķis nav šāviens.
const SOLID = 'a,button,input,select,textarea,label,summary,dialog,header,footer,.account-card,.entry-card,.toast';
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let cv, cx, hurt, banner, toggle;
let on = false, loud = true;
let W = 0, H = 0, R = 13, cells = [];
let mx = -999, my = -999, gx = -999, gy = -999, power = 0, target = 0, raf = 0, flash = null, regrow = 0;
let hits = 0, cool = 0, fade = 0;
let ac = null, noise = null, voice = null;

const wake = () => { if (on && !raf) raf = requestAnimationFrame(draw); };

function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  R = Math.max(13, W / 110); // lielā ekrānā lielākas šūnas, lai zīmēšana nav dārga
  cv.width = W * d; cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  cells = [];
  const dx = R * Math.sqrt(3), dy = R * 1.5;
  for (let r = 0, y = 0; y < H + R; r++, y += dy) for (let x = (r % 2) * dx / 2; x < W + R; x += dx) cells.push({ x, y, ox: 0, oy: 0, vx: 0, vy: 0 });
  wake();
}

function hex(x, y, r) {
  cx.moveTo(x, y - r);
  for (let i = 1; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; cx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
  cx.closePath();
}

function draw() {
  raf = 0;
  let busy = false;
  cx.clearRect(0, 0, W, H);
  gx += (mx - gx) * .18; gy += (my - gy) * .18;
  power += (target - power) * (target > power ? .035 : .2);
  if (Math.abs(mx - gx) + Math.abs(my - gy) > .5 || Math.abs(target - power) > .01) busy = true;
  cx.lineWidth = 1; cx.strokeStyle = 'rgba(150,170,172,.09)';
  cx.beginPath();
  const near = [];
  for (const c of cells) {
    c.vx = (c.vx - c.ox * .045) * .86; c.vy = (c.vy - c.oy * .045) * .86; c.ox += c.vx; c.oy += c.vy;
    const moving = Math.abs(c.ox) + Math.abs(c.oy) + Math.abs(c.vx) + Math.abs(c.vy) > .15;
    if (moving) busy = true;
    const x = c.x + c.ox, y = c.y + c.oy, ex = gx - x, ey = gy - y, d = Math.hypot(ex, ey);
    const k = d < REACH ? (1 - d / REACH) ** 2 * power : 0;
    if (k > .01 || moving) near.push([x + ex * k * .55, y + ey * k * .55, k, Math.min(1, Math.hypot(c.ox, c.oy) / 30)]);
    else hex(x, y, R - 1);
  }
  cx.stroke();
  for (const [x, y, k, b] of near) {
    const hot = Math.max(k, b);
    cx.beginPath(); hex(x, y, (R - 1) * (1 - k * .4));
    cx.strokeStyle = `rgba(${150 + 75 * hot | 0},${170 - 130 * hot | 0},${172 - 140 * hot | 0},${.09 + hot * .75})`;
    cx.lineWidth = 1 + hot * 1.4; cx.stroke();
  }
  if (flash) {
    flash.t++;
    const a = 1 - flash.t / 18;
    if (a <= 0) flash = null;
    else {
      busy = true;
      cx.beginPath(); cx.arc(flash.x, flash.y, 6 + flash.t * 7, 0, 7); cx.strokeStyle = `rgba(255,255,255,${a * .5})`; cx.lineWidth = 2; cx.stroke();
      if (flash.t < 6) { cx.beginPath(); cx.arc(flash.x, flash.y, 7 - flash.t, 0, 7); cx.fillStyle = '#e10600'; cx.fill(); }
    }
  }
  if (busy) wake();
}

// Šāviena skaņu sintezē pārlūkā; „Enemy down” ir īss ieraksts (Piper en_US-joe, CC0).
function bang() {
  if (!loud) return;
  try {
    ac ||= new AudioContext(); ac.resume();
    const t = ac.currentTime;
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    }
    const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noise; lp.type = 'lowpass';
    lp.frequency.setValueAtTime(7000, t); lp.frequency.exponentialRampToValueAtTime(500, t + .25);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .38);
    src.connect(lp).connect(g).connect(ac.destination); src.start(t);
    const o = ac.createOscillator(), og = ac.createGain();
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .18);
    og.gain.setValueAtTime(.7, t); og.gain.exponentialRampToValueAtTime(.001, t + .22);
    o.connect(og).connect(ac.destination); o.start(t); o.stop(t + .23);
  } catch (_) { /* bez skaņas */ }
}

async function enemyDown() {
  if (!loud || !ac) return;
  try {
    voice ||= await ac.decodeAudioData(await (await fetch('./assets/enemy-down.mp3')).arrayBuffer());
    const src = ac.createBufferSource(), g = ac.createGain();
    g.gain.value = 1.4; src.buffer = voice;
    src.connect(g).connect(ac.destination); src.start(ac.currentTime + .25);
  } catch (_) { /* bez skaņas */ }
}

const paintHurt = () => { hurt.style.opacity = String(hits / KILL * .85); };
const heal = () => { clearTimeout(cool); clearInterval(fade); hits = 0; paintHurt(); banner.classList.remove('on'); };

// Šāvieni pēc kārtas: fons kļūst sarkanāks; septītais ir „Enemy down”.
function damage() {
  clearTimeout(cool); clearInterval(fade);
  if (hits >= KILL) hits = 0;
  hits++; paintHurt();
  if (hits === KILL) {
    enemyDown();
    banner.classList.remove('on'); void banner.offsetWidth; banner.classList.add('on');
    cool = setTimeout(heal, 2400);
  } else cool = setTimeout(() => { fade = setInterval(() => { hits = Math.max(0, hits - 1); paintHurt(); if (!hits) clearInterval(fade); }, 450); }, 1800);
}

function aim(e) {
  if (!on || e.pointerType === 'touch') return;
  mx = e.clientX; my = e.clientY;
  if (power < .02) { gx = mx; gy = my; }
  if (!regrow) target = calm.matches ? .6 : 1;
  wake();
}

function shoot(e) {
  if (!on || e.button > 0 || e.target.closest?.(SOLID) || document.querySelector('dialog[open]')) return;
  bang();
  damage();
  if (calm.matches) return;
  const x = e.clientX, y = e.clientY;
  for (const c of cells) {
    const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy) || 1;
    if (d < REACH * 1.9) { const f = (1 - d / (REACH * 1.9)) ** 1.5 * 17 * (.7 + Math.random() * .6); c.vx += dx / d * f; c.vy += dy / d * f; }
  }
  flash = { x, y, t: 0 };
  target = 0; power = 0;
  clearTimeout(regrow); regrow = setTimeout(() => { regrow = 0; if (mx > -999) target = 1; wake(); }, 550);
  for (const page of document.querySelectorAll('#setup, #info')) { page.classList.remove('shot'); void page.offsetWidth; page.classList.add('shot'); }
  wake();
}

// Skaļruņa ikona augšējā joslā: tur tā neaizsedz pogas arī mazā ekrānā.
const SPEAKER = 'M4 9h4l5-4v14l-5-4H4z';
const label = () => {
  const key = loud ? 'entry.soundOn' : 'entry.soundOff';
  toggle.dataset.i18nAttr = `title:${key};aria-label:${key}`;
  toggle.title = t(key); toggle.setAttribute('aria-label', t(key)); toggle.setAttribute('aria-pressed', String(loud));
  toggle.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${SPEAKER}${loud ? 'M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11' : 'M16 9l6 6M22 9l-6 6'}"/></svg>`;
};

function build() {
  hurt = h('div', { id: 'fxHurt', 'aria-hidden': 'true' });
  cv = h('canvas', { id: 'fxCells', 'aria-hidden': 'true' });
  banner = h('div', { id: 'fxDown', role: 'status' }, 'ENEMY DOWN');
  toggle = h('button', { type: 'button', id: 'fxSound', class: 'icon' });
  toggle.addEventListener('click', () => { loud = !loud; label(); });
  label();
  document.body.prepend(hurt, cv);
  document.body.append(banner);
  document.querySelector('.appbar-end').prepend(toggle);
  cx = cv.getContext('2d');
  addEventListener('resize', () => { if (on) size(); });
  addEventListener('pointermove', aim, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { target = 0; mx = -999; wake(); });
  addEventListener('click', shoot);
}

export function setFx(next) {
  if (next === on) return;
  if (!cv) build();
  on = next;
  document.body.classList.toggle('fx', on);
  if (on) { size(); return; }
  cancelAnimationFrame(raf); raf = 0;
  target = 0; power = 0; flash = null; mx = -999;
  heal();
}
