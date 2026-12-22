export function detectLaser({ canvas, ctx, threshold, colorMode, overlayWidth, overlayHeight }) {
  const width = canvas.width;
  const height = canvas.height;
  const data = ctx.getImageData(0, 0, width, height).data;
  const margin = 35;

  let sx = 0, sy = 0, n = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const bright = Math.max(r, g, b);
      if (bright < threshold) continue;

      let hit = colorMode === 'any';
      if (colorMode === 'red') hit = (r - g > margin && r - b > margin);
      if (colorMode === 'green') hit = (g - r > margin && g - b > margin);

      if (hit) {
        sx += x;
        sy += y;
        n++;
      }
    }
  }

  if (n < 2) return { detected: false, x: 0, y: 0, count: 0 };

  return {
    detected: true,
    x: sx / n / width * overlayWidth,
    y: sy / n / height * overlayHeight,
    count: n
  };
}
