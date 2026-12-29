// Dalībnieka papildu kameras individuālajā treniņā: katrai savs mērķis, priekšskats un stāvoklis.
// Uztveršanu un šāvienus dara Session/Shooter; šeit tikai izvēle un attēls.
import { TARGET_CONFIG } from '../config.js';
import { PERSON_TARGETS } from '../engine/extraTarget.js';
import { el } from '../dom.js';
import { put, t } from '../i18n.js';
import { audio } from '../audio.js';
import { listVideoInputs } from '../camera.js';
import { applyHomography } from '../homography.js';
import { camGrid } from './camGrid.js';
import { toast } from '../ui.js';
import { typeSelect } from '../cameraTypes.js';

const h = (tag, cls) => Object.assign(document.createElement(tag), cls ? { className: cls } : {});

export function postPicks({ getSession, onChange }) {
  let rows = [], devices = [], drawn = 0, queue = Promise.resolve();
  const grid = camGrid({ onAdd: () => add() });
  const shooterOf = (session) => (session?.setup.solo ? session.shooters[0] : null);
  // Saglabā tikai to, ko var atjaunot: mērķi, ierīci un tās nosaukumu (identifikators telefonā mainās).
  const save = (shooter) => onChange(shooter.posts.map((x) => ({ target: x.index, deviceId: x.camera.requestedDeviceId, label: x.camera.label || '' })));
  const freeDevices = (session) => devices.filter((d) => !session.cameras.some((c) => c.requestedDeviceId === d.deviceId || c.deviceId === d.deviceId));
  const freeTargets = (shooter) => Array.from({ length: PERSON_TARGETS }, (_, i) => i).filter((i) => !shooter.holds(i) && !shooter.targetOwner?.(i));

  // Darbības pa vienai: divi ātri spiedieni nedrīkst atvērt vienu kameru divreiz.
  const act = (fn) => {
    queue = queue.then(async () => {
      const session = getSession(), shooter = shooterOf(session);
      if (!shooter || shooter.isActive) return;
      await fn(session, shooter);
      if (session !== getSession()) return;
      save(shooter);
      await render();
    }).catch((e) => console.error(e));
  };

  function row(session, shooter, post) {
    const item = h('li', 'post');
    const camera = h('select');
    camera.setAttribute('aria-label', t('win.camera'));
    devices.filter((d) => d.deviceId === post.camera.requestedDeviceId || freeDevices(session).includes(d))
      .forEach((d) => camera.add(new Option(d.label, d.deviceId)));
    camera.value = post.camera.requestedDeviceId;
    const id = camera.value;
    const type = typeSelect(id, session.cameraProfile, (value) => { audio.click(); act((s) => s.changeCameraType(id, value)); });
    camera.addEventListener('change', () => {
      audio.click();
      const index = post.index, id = camera.value;
      act(async (s, sh) => { if (s.removePost(sh, index)) await s.addPost(sh, index, id); });
    });
    const target = h('select');
    target.setAttribute('aria-label', t('solo.postsTarget'));
    [post.index, ...freeTargets(shooter)].sort((a, b) => a - b).forEach((i) => target.add(new Option(t('target.n', { n: i + 1 }), i)));
    target.value = String(post.index);
    target.addEventListener('change', () => { audio.click(); const from = post.index, to = Number(target.value); act((s, sh) => s.retargetPost(sh, from, to)); });
    const remove = h('button');
    remove.type = 'button';
    put(remove, 'solo.postsRemove');
    remove.addEventListener('click', () => { audio.click(); const index = post.index; act((s, sh) => s.removePost(sh, index)); });
    const big = h('button', 'post-big');
    big.type = 'button';
    put(big, 'solo.camsBig');
    big.addEventListener('click', () => { audio.click(); grid.show(post); });
    const view = h('canvas', 'post-view');
    view.width = 320; view.height = 180;
    const state = h('p', 'status');
    item.append(camera, target, type, view, state, remove, big);
    // Tā pati kamera var skatīties uz vairākiem mērķiem.
    if (shooter.posts.find((x) => x.camera === post.camera) === post && freeTargets(shooter).length) {
      const more = h('button', 'post-more');
      more.type = 'button';
      put(more, 'solo.postsMore');
      more.addEventListener('click', () => { audio.click(); const id = post.camera.requestedDeviceId; act((s, sh) => s.addPost(sh, freeTargets(sh)[0], id)); });
      item.append(more);
    }
    return { item, view, state, post, found: null };
  }

  async function render() {
    const session = getSession();
    devices = session ? (await listVideoInputs()).filter((d) => d.deviceId) : [];
    if (session !== getSession()) return;
    const shooter = shooterOf(session);
    rows = shooter ? shooter.posts.map((post) => row(session, shooter, post)) : [];
    el('postList').replaceChildren(...rows.map((r) => r.item));
    grid.update(shooter);
    if (!shooter) return;
    const auto = shooter.mode === 'auto';
    el('postAdd').disabled = !auto || !freeDevices(session).length || !freeTargets(shooter).length;
    put(el('postHint'), !auto ? 'solo.postsNeedAuto' : !freeDevices(session).length && !rows.length ? 'solo.postsNeedCamera' : 'solo.postsHint');
    if (rows.length && !drawn) drawn = requestAnimationFrame(draw);
  }

  // Priekšskats: kameras attēls un atrastā mērķa rāmis, lai kameru var notēmēt.
  function draw() {
    const shooter = shooterOf(getSession());
    drawn = shooter && rows.length ? requestAnimationFrame(draw) : 0;
    // Kameru var noņemt arī sesija (piemēram, to izvēlas par loga kameru): tad saraksts jāzīmē no jauna.
    if (shooter && (shooter.posts.length !== rows.length || rows.some((r) => !shooter.extras.includes(r.post) || !r.post.camera))) {
      rows = [];
      cancelAnimationFrame(drawn);
      drawn = 0;
      save(shooter);
      render();
      return;
    }
    if (!shooter || el('soloSide').offsetParent === null) return;
    for (const r of rows) {
      const { video } = r.post.camera;
      const ctx = r.view.getContext('2d');
      const W = r.view.width;
      const H = Math.round(W * ((video.videoHeight || 9) / (video.videoWidth || 16)));
      if (r.view.height !== H) r.view.height = H;
      if (r.post.camera.ready) ctx.drawImage(video, 0, 0, W, H); else ctx.clearRect(0, 0, W, H);
      const { Hinv } = r.post;
      if (Hinv) {
        const A = TARGET_CONFIG.targetAspect;
        ctx.beginPath();
        [[0, 0], [1, 0], [1, A], [0, A]].forEach(([u, v], i) => {
          const p = applyHomography(Hinv, u, v);
          if (i) ctx.lineTo(p.x * W, p.y * H); else ctx.moveTo(p.x * W, p.y * H);
        });
        ctx.closePath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = shooter.color;
        ctx.stroke();
      }
      const found = r.post.camera.error || (Hinv ? 'solo.postsFound' : 'solo.postsSearching');
      if (found !== r.found) {
        r.found = found;
        put(r.state, found, { n: r.post.index + 1 });
        r.state.className = `status ${r.post.camera.error ? 'bad' : Hinv ? 'ok' : 'warn'}`;
      }
    }
  }

  // Brīva kamera un mērķis: pievieno. Brīvas kameras nav: piedāvā savienot telefonu.
  function add() {
    act(async (session, shooter) => {
      const [device] = freeDevices(session), [index] = freeTargets(shooter);
      if (shooter.mode !== 'auto') toast('solo.postsNeedAuto', 'warn');
      else if (device && index !== undefined) await session.addPost(shooter, index, device.deviceId);
      else if (!device && session.setup.openPhone) session.setup.openPhone();
      else toast('solo.postsNeedCamera', 'warn');
    });
  }
  el('postAdd').addEventListener('click', () => { audio.click(); add(); });
  navigator.mediaDevices?.addEventListener?.('devicechange', () => render());

  // Iepriekšējā treniņa kameras, ja tās joprojām ir pievienotas.
  render.restore = async (list) => {
    const session = getSession(), shooter = shooterOf(session);
    if (!shooter || !list?.length) return;
    const found = (await listVideoInputs()).filter((d) => d.deviceId);
    for (const { target, deviceId, label } of list) {
      const device = found.find((d) => d.deviceId === deviceId) || found.find((d) => label && d.label === label);
      if (device && session === getSession()) await session.addPost(shooter, target, device.deviceId);
    }
  };
  return render;
}
