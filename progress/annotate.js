// Attēlu samazina un pārveido par JPEG, lai nesūtītu lielus failus un failā nepaliktu slēpti dati.
async function shrink(file) {
  const image = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * k), height: Math.round(image.height * k) });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
}

// Kļūdas atzīmēšana uz attēla: bultiņa, rāmis, aplis, teksts. Atdod jaunu JPEG (base64) vai null, ja atceļ.
// Sākotnējo attēlu nemaina: saglabātam attēlam atzīmētā kopija pievienojas klāt.
function annotate(src, say = (lv) => lv) {
  return new Promise((done) => {
    const box = document.createElement('dialog');
    box.id = 'zimet';
    box.setAttribute('aria-label', say('Atzīmēt kļūdu attēlā', 'Mark the error on the picture'));
    const tools = [['arrow', say('Bultiņa', 'Arrow')], ['rect', say('Rāmis', 'Frame')], ['oval', say('Aplis', 'Ellipse')], ['text', say('Teksts', 'Text')]];
    box.innerHTML = `<div class="bar2">${tools.map(([k, name], n) => `<button type="button" data-tool="${k}" aria-pressed="${!n}">${name}</button>`).join('')}
      <input type="text" maxlength="80" placeholder="${say('Teksts, ko ielikt', 'Text to add')}" aria-label="${say('Teksts, ko ielikt attēlā', 'Text to add to the picture')}" hidden>
      <button type="button" data-do="undo">${say('Atsaukt', 'Undo')}</button><button type="button" data-do="save">${say('Gatavs', 'Done')}</button><button type="button" data-do="cancel">${say('Atcelt', 'Cancel')}</button></div>
      <p class="mut">${say('Velc ar peli vai pirkstu pār vietu, kur ir kļūda.', 'Drag with the mouse or finger over the place with the error.')}</p><canvas></canvas>`;
    document.body.append(box);
    const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d'), input = box.querySelector('input');
    const image = new Image(), marks = [];
    let tool = 'arrow', now = null, result = null;
    const paint = () => {
      ctx.drawImage(image, 0, 0);
      const w = Math.max(3, Math.round(Math.max(canvas.width, canvas.height) / 220));
      for (const m of now ? [...marks, now] : marks) {
        const [x, y] = m.from, [X, Y] = m.to;
        // Balta apmale, lai sarkanā atzīme redzama arī uz tumša vai sarkana fona.
        for (const [color, width] of [['#fff', w * 2], ['#e10600', w]]) {
          ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = 'round';
          ctx.beginPath();
          if (m.tool === 'rect') ctx.rect(x, y, X - x, Y - y);
          else if (m.tool === 'oval') ctx.ellipse((x + X) / 2, (y + Y) / 2, Math.abs(X - x) / 2, Math.abs(Y - y) / 2, 0, 0, Math.PI * 2);
          else if (m.tool === 'arrow') {
            const a = Math.atan2(Y - y, X - x), head = w * 5;
            ctx.moveTo(x, y); ctx.lineTo(X, Y);
            for (const side of [-0.5, 0.5]) { ctx.moveTo(X, Y); ctx.lineTo(X - head * Math.cos(a + side), Y - head * Math.sin(a + side)); }
          } else {
            ctx.font = `700 ${w * 8}px Inter, Arial, sans-serif`; ctx.lineWidth = color === '#fff' ? w * 1.5 : 1;
            if (color === '#fff') ctx.strokeText(m.text, X, Y); else ctx.fillText(m.text, X, Y);
            continue;
          }
          ctx.stroke();
        }
      }
    };
    const point = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
    canvas.onpointerdown = (e) => {
      if (tool === 'text' && !input.value.trim()) { input.focus(); return; }
      canvas.setPointerCapture(e.pointerId);
      now = { tool, from: point(e), to: point(e), text: input.value.trim() };
      paint();
    };
    canvas.onpointermove = (e) => { if (now) { now.to = point(e); paint(); } };
    canvas.onpointerup = () => {
      // Nejaušs pieskāriens neatstāj neredzamu figūru.
      if (now && (now.tool === 'text' || Math.hypot(now.to[0] - now.from[0], now.to[1] - now.from[1]) > 8)) marks.push(now);
      now = null; paint();
    };
    canvas.onpointercancel = () => { now = null; paint(); };
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.tool) {
        tool = b.dataset.tool;
        for (const x of box.querySelectorAll('[data-tool]')) x.setAttribute('aria-pressed', x === b);
        input.hidden = tool !== 'text';
        if (!input.hidden) input.focus();
      } else if (b.dataset.do === 'undo') { marks.pop(); paint(); }
      else {
        if (b.dataset.do === 'save' && marks.length) result = canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
        box.close();
      }
    };
    box.onclose = () => { box.remove(); done(result); };
    image.onload = () => { canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; paint(); box.showModal(); };
    image.onerror = () => { box.remove(); done(null); };
    image.src = src;
  });
}
