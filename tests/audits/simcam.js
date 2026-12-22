// Imitēta kamera: canvas ar mērķa lapām un vadāmu gaismas punktu.
// UZMANĪBU: šī ir programmatūras pārbaude, nevis fiziska lāzera uztveršanas pārbaude.
(() => {
  const W = 1280, H = 720;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const S = window.__sim = {
    imgs: [], pos: [], bg: '#6a6a6a', dot: null, lamp: null, dim: 1,
    opened: [], devs: ['A', 'B', 'C', 'D'], deny: false, streams: []
  };
  S.load = async (urls, pos) => {
    S.imgs = await Promise.all(urls.map((u) => new Promise((r) => {
      const i = new Image(); i.onload = () => r(i); i.src = u;
    })));
    S.pos = pos;
  };
  function draw() {
    x.globalAlpha = 1; x.fillStyle = S.bg; x.fillRect(0, 0, W, H);
    S.imgs.forEach((im, k) => { const p = S.pos[k]; x.drawImage(im, p.x, p.y, p.w, p.w * 297 / 210); });
    if (S.dim < 1) { x.globalAlpha = 1 - S.dim; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    if (S.lamp) { x.fillStyle = '#fff'; x.fillRect(S.lamp.x, S.lamp.y, S.lamp.w, S.lamp.h); }
    if (S.dot) { x.fillStyle = S.dot.c || '#fff'; x.beginPath(); x.arc(S.dot.x, S.dot.y, S.dot.r, 0, 7); x.fill(); }
    requestAnimationFrame(draw);
  }
  draw();
  // Mērķa lapas koordinātes (mm) -> kadra pikseļi.
  S.mm = (k, mx, my) => { const p = S.pos[k]; return { x: p.x + mx * p.w / 210, y: p.y + my * p.w / 210 }; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  S.shot = async (k, mx, my, ms = 130, r = 5, col) => {
    S.dot = { ...S.mm(k, mx, my), r, c: col };
    await wait(ms); S.dot = null; await wait(350);
  };
  const md = navigator.mediaDevices;
  md.getUserMedia = async (k) => {
    S.opened.push(JSON.stringify(k));
    if (S.deny) throw new DOMException('Permission denied', 'NotAllowedError');
    const st = c.captureStream(60); S.streams.push(st); return st;
  };
  md.enumerateDevices = async () => S.devs.map((d) => ({
    kind: 'videoinput', deviceId: 'cam' + d, label: 'Imitēta kamera ' + d
  }));
})();
