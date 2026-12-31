// Vairākas kameras vienam dalībniekam vadītāja nodarbībā. Sarakstu maina loga iestatījumos („Mērķis un kamera”);
// papildu kameru attēli ir tajā pašā dalībnieka logā zem galvenās kameras. Uztveršanu dara Session/Shooter.
import { PERSON_TARGETS } from '../engine/extraTarget.js';
import { put, t } from '../i18n.js';
import { audio } from '../audio.js';
import { listVideoInputs } from '../camera.js';
import { toast } from '../ui.js';
import { drawPost } from './camGrid.js';
import { typeSelect } from '../cameraTypes.js';

const h = (tag, cls) => Object.assign(document.createElement(tag), cls ? { className: cls } : {});
const button = (cls, key, onClick) => {
  const b = h('button', cls);
  b.type = 'button';
  put(b, key);
  b.addEventListener('click', () => { audio.click(); onClick(); });
  return b;
};

export function windowCams({ getSession, onChange }) {
  const windows = new Map(); // Shooter → { key, box, list, add, hint, strip, over, tiles, big }
  let devices = [], queue = Promise.resolve(), drawn = 0, scanned = 0;
  // Tikai vadītāja treniņš: individuālajam ir savs sānu panelis, dueļiem un vingrinājumiem papildu kameru nav.
  const current = () => { const s = getSession(); return s && !s.setup.solo && s.setup.blockedBy ? s : null; };
  const freeDevices = (session) => devices.filter((d) => !session.cameras.some((c) => c.requestedDeviceId === d.deviceId || c.deviceId === d.deviceId));
  const freeTargets = (shooter) => Array.from({ length: PERSON_TARGETS }, (_, i) => i).filter((i) => !shooter.holds(i) && !shooter.targetOwner?.(i));
  const save = (shooter) => onChange(shooter.index - 1, shooter.posts.map((x) => ({ target: x.index, deviceId: x.camera.requestedDeviceId, label: x.camera.label || '' })));

  async function scan() {
    scanned = performance.now();
    devices = (await listVideoInputs()).filter((d) => d.deviceId);
  }

  // Darbības pa vienai: divi ātri spiedieni nedrīkst atvērt vienu kameru divreiz.
  const act = (shooter, fn) => {
    queue = queue.then(async () => {
      const session = current();
      if (!session || !session.shooters.includes(shooter) || shooter.isActive) return;
      await scan();
      await fn(session);
      if (session !== current()) return;
      session._markTargets();
      save(shooter);
      refresh();
    }).catch((e) => console.error(e));
  };

  function add(shooter) {
    act(shooter, async (session) => {
      const [device] = freeDevices(session), [index] = freeTargets(shooter);
      if (shooter.mode !== 'auto') toast('solo.postsNeedAuto', 'warn');
      else if (device && index !== undefined) await session.addPost(shooter, index, device.deviceId);
      else if (!device && session.setup.openPhone) session.setup.openPhone();
      else toast('solo.postsNeedCamera', 'warn');
    });
  }

  function mount(shooter) {
    const box = h('div', 'win-posts');
    const title = h('strong'), list = h('ul'), hint = h('p', 'hint');
    put(title, 'solo.postsTitle');
    const addRow = button('win-post-add', 'solo.postsAdd', () => add(shooter));
    box.append(title, list, addRow, hint);
    shooter.root.querySelector('.multi-box').after(box);
    const view = shooter.root.querySelector('.view-target');
    const strip = h('div', 'win-tiles');
    const over = button('win-cam-add', 'solo.camsAdd', () => add(shooter));
    view.append(strip, over);
    const w = { key: '', box, list, add: addRow, hint, strip, over, view, tiles: [], big: null };
    windows.set(shooter, w);
    return w;
  }

  function row(session, shooter, post) {
    const item = h('li', 'post');
    const camera = h('select');
    camera.setAttribute('aria-label', t('win.camera'));
    devices.filter((d) => d.deviceId === post.camera.requestedDeviceId || freeDevices(session).includes(d))
      .forEach((d) => camera.add(new Option(d.label, d.deviceId)));
    camera.value = post.camera.requestedDeviceId;
    const id = camera.value;
    const type = typeSelect(id, session.cameraProfile, (value) => { audio.click(); act(shooter, (s) => s.changeCameraType(id, value)); });
    camera.addEventListener('change', () => {
      audio.click();
      const index = post.index, id = camera.value;
      act(shooter, async (s) => { if (s.removePost(shooter, index)) await s.addPost(shooter, index, id); });
    });
    const target = h('select');
    target.setAttribute('aria-label', t('solo.postsTarget'));
    [post.index, ...freeTargets(shooter)].sort((a, b) => a - b).forEach((i) => target.add(new Option(t('target.n', { n: i + 1 }), i)));
    target.value = String(post.index);
    target.addEventListener('change', () => { audio.click(); const from = post.index, to = Number(target.value); act(shooter, (s) => s.retargetPost(shooter, from, to)); });
    const remove = button('', 'solo.postsRemove', () => { const index = post.index; act(shooter, (s) => s.removePost(shooter, index)); });
    camera.disabled = type.disabled = target.disabled = remove.disabled = shooter.isActive;
    item.append(camera, target, type, remove);
    // Tā pati kamera var skatīties uz vairākiem mērķiem.
    if (shooter.posts.find((x) => x.camera === post.camera) === post && freeTargets(shooter).length) {
      const more = button('post-more', 'solo.postsMore', () => { const id = post.camera.requestedDeviceId; act(shooter, (s) => s.addPost(shooter, freeTargets(shooter)[0], id)); });
      more.disabled = shooter.isActive;
      item.append(more);
    }
    return item;
  }

  // Pieskaroties kameras attēlam, to parāda visā logā; vēlreiz — atpakaļ.
  function tile(w, post, shooter) {
    const node = h('button', 'win-tile');
    node.type = 'button';
    const view = h('canvas'), label = h('span', 'cam-label');
    node.append(view, label);
    const x = { post, node, view, label, text: '', tap: true };
    node.addEventListener('click', () => {
      audio.click();
      // Flīze pati ir poga: kad kameras nav, spiediens to atjauno.
      const camera = post.camera || shooter.camera;
      if (camera.error) { shooter.onRetryCamera?.(camera); return; }
      w.big = w.big === post ? null : post;
      layout(w);
    });
    return x;
  }

  function layout(w) {
    if (!w.tiles.some((x) => x.post === w.big)) w.big = null;
    w.view.classList.toggle('has-cams', w.tiles.length > 0);
    w.strip.classList.toggle('big', !!w.big);
    for (const x of w.tiles) {
      x.node.classList.toggle('hidden', !!w.big && x.post !== w.big);
      x.node.setAttribute('aria-pressed', String(w.big === x.post));
      x.node.title = t(w.big === x.post ? 'solo.camsAll' : 'solo.camsBig');
    }
  }

  function render(session, shooter, w) {
    const posts = shooter.posts;
    w.list.replaceChildren(...posts.map((post) => row(session, shooter, post)));
    w.tiles = shooter.panes.map((post) => w.tiles.find((x) => x.post === post) || tile(w, post, shooter));
    w.strip.replaceChildren(...w.tiles.map((x) => x.node));
    const auto = shooter.mode === 'auto';
    w.add.disabled = shooter.isActive || !auto;
    put(w.hint, !auto ? 'solo.postsNeedAuto' : !freeDevices(session).length && !posts.length ? 'solo.postsNeedCamera' : 'solo.postsHint');
    w.over.classList.toggle('hidden', shooter.isActive || !auto || !freeDevices(session).length || !freeTargets(shooter).length);
    layout(w);
  }

  function refresh() {
    const session = current();
    for (const [shooter] of windows) if (!session?.shooters.includes(shooter)) windows.delete(shooter);
    if (!session) return;
    for (const shooter of session.shooters) {
      const w = windows.get(shooter) || mount(shooter);
      shooter.split = true;
      const key = [shooter.isActive, shooter.mode, document.documentElement.lang,
        shooter.panes.map((x) => `${x.index}:${x.camera?.requestedDeviceId || ''}`).join(),
        freeTargets(shooter).join(), freeDevices(session).map((d) => d.deviceId + d.label).join()].join('|');
      if (key !== w.key) { w.key = key; render(session, shooter, w); }
    }
    if (!drawn) drawn = requestAnimationFrame(draw);
  }

  function draw() {
    let any = false;
    for (const [shooter, w] of windows) for (const x of w.tiles) if (shooter.extras.includes(x.post)) { any = true; drawPost(shooter, x); }
    drawn = any ? requestAnimationFrame(draw) : 0;
  }

  setInterval(() => {
    if (!current()) { windows.clear(); return; }
    if (performance.now() - scanned > 2000) scan().then(refresh).catch((e) => console.error(e));
    else refresh();
  }, 300);
  navigator.mediaDevices?.addEventListener?.('devicechange', () => { scanned = 0; });

  // Iepriekšējās nodarbības kameras, ja tās joprojām ir pievienotas.
  return {
    async restore(lists) {
      const session = current();
      if (!session || !lists?.length) return;
      await scan();
      for (const [i, list] of lists.entries()) {
        const shooter = session.shooters[i];
        for (const { target, deviceId, label } of (shooter && list) || []) {
          const device = devices.find((d) => d.deviceId === deviceId) || devices.find((d) => label && d.label === label);
          if (device && session === current()) await session.addPost(shooter, target, device.deviceId);
        }
      }
      session._markTargets();
    }
  };
}
