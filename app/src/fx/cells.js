// Mierīgais šūnu fons (saraksts, sagatavošana, rezultāts): sabiezējums pie kursora, bez kratīšanās un sarkanuma.
// Tā pati zīmēšana kā sākumlapā (entry/fx.js). Norises laikā to nelieto, lai netraucētu šāvējam un kamerai.
// Vēl nekur nav pieslēgts: docs/uzdevumi/efekti_pieslegsana.md.
const REACH = 170;

export function createCells(canvas) {
  const cx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let on = false, W = 0, H = 0, R = 13, cells = [], raf = 0;
  let mx = -999, my = -999, gx = -999, gy = -999, power = 0, target = 0;

  const wake = () => { if (on && !raf) raf = requestAnimationFrame(draw); };
  function hex(x, y, r) {
    cx.moveTo(x, y - r);
    for (let i = 1; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; cx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
    cx.closePath();
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; R = Math.max(13, W / 110);
    canvas.width = W * d; canvas.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    cells = [];
    const dx = R * Math.sqrt(3), dy = R * 1.5;
    for (let r = 0, y = 0; y < H + R; r++, y += dy) for (let x = (r % 2) * dx / 2; x < W + R; x += dx) cells.push([x, y]);
    wake();
  }
  function draw() {
    raf = 0;
    cx.clearRect(0, 0, W, H);
    gx += (mx - gx) * .18; gy += (my - gy) * .18;
    power += (target - power) * (target > power ? .035 : .2);
    cx.lineWidth = 1; cx.strokeStyle = 'rgba(150,170,172,.09)';
    cx.beginPath();
    const near = [];
    for (const [x, y] of cells) {
      const ex = gx - x, ey = gy - y, d = Math.hypot(ex, ey);
      const k = d < REACH ? (1 - d / REACH) ** 2 * power : 0;
      if (k > .01) near.push([x + ex * k * .55, y + ey * k * .55, k]); else hex(x, y, R - 1);
    }
    cx.stroke();
    for (const [x, y, k] of near) {
      cx.beginPath(); hex(x, y, (R - 1) * (1 - k * .4));
      cx.strokeStyle = `rgba(${150 + 75 * k | 0},${170 - 130 * k | 0},${172 - 140 * k | 0},${.09 + k * .75})`;
      cx.lineWidth = 1 + k * 1.4; cx.stroke();
    }
    if (Math.abs(mx - gx) + Math.abs(my - gy) > .5 || Math.abs(target - power) > .01) wake();
  }
  const aim = (e) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX; my = e.clientY;
    if (power < .02) { gx = mx; gy = my; }
    target = calm.matches ? .6 : 1;
    wake();
  };
  const leave = () => { target = 0; wake(); };

  return {
    start() {
      if (on) return;
      on = true;
      addEventListener('resize', size);
      addEventListener('pointermove', aim, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      size();
    },
    stop() {
      on = false;
      cancelAnimationFrame(raf); raf = 0; power = 0; target = 0;
      removeEventListener('resize', size);
      removeEventListener('pointermove', aim);
      document.documentElement.removeEventListener('pointerleave', leave);
      cx.clearRect(0, 0, W, H);
    }
  };
}
