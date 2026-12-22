export function drawDigitalTarget(ctx, canvas, shots, config) {
  const W = canvas.width;
  const center = W / 2;
  const R = W * 0.46;
  ctx.clearRect(0, 0, W, W);

  for (let k = 10; k >= 1; k--) {
    ctx.beginPath();
    ctx.arc(center, center, R * (config.ringStep * k / config.outerRadius), 0, Math.PI * 2);
    ctx.strokeStyle = k === 10 ? '#36d399' : '#2c3a36';
    ctx.lineWidth = k === 10 ? 1.5 : 1;
    ctx.stroke();
  }

  ctx.strokeStyle = '#3a4a45';
  ctx.beginPath();
  ctx.moveTo(center - 6, center);
  ctx.lineTo(center + 6, center);
  ctx.moveTo(center, center - 6);
  ctx.lineTo(center, center + 6);
  ctx.stroke();

  shots.forEach((shot, index) => {
    const x = center + (shot.u - 0.5) / config.outerRadius * R;
    const y = center + (shot.v - 0.5) / config.outerRadius * R;
    const isLast = index === shots.length - 1;

    ctx.beginPath();
    ctx.arc(x, y, isLast ? 6 : 4, 0, Math.PI * 2);
    ctx.fillStyle = isLast ? '#ff3b30' : '#e6efe9';
    ctx.fill();

    ctx.fillStyle = '#0c1011';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(index + 1, x, y);
  });
}
