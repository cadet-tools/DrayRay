// Trases sagatavošana: kura kamera skatās uz katru staciju. Dators, USB kamera vai savienots telefons ir vienāda stacija.
// Uztveršanu dara Session/Shooter; šeit tikai izsauc to esošās kameru maiņas darbības.
import { put, t } from '../i18n.js';
import { audio } from '../audio.js';
import { listVideoInputs } from '../camera.js';
import { toast } from '../ui.js';
import { h } from '../shell/dom.js';
import { ownTargets } from './mix.js';

const SCAN_MS = 1500;

export function stationPicks({ session, drill, lesson }) {
  const node = h('div', { class: 'trase-picks' });
  const title = h('strong'), list = h('div', { class: 'trase-cams' }), phone = h('button', { type: 'button', 'data-key': 'trase-phone' });
  put(title, 'trase.cameras');
  put(phone, 'trase.phone');
  phone.addEventListener('click', () => { audio.click(); session.setup.openPhone?.(); });
  node.append(title, list, ...(session.setup.openPhone ? [phone] : []));
  let devices = [], scanned = 0, key = '', working = false;

  // Stacijas: individuāli katra savā logā, nodarbībā katram dalībniekam viņa logā.
  const slots = () => (lesson ? session.shooters.filter((s) => !s.blockedBy()).flatMap((s) => ownTargets(s).slice(0, drill.sheets.length).map((index, w) => ({ s, w, index })))
    : session.shooters.map((s, w) => ({ s, w, index: s.targetIndex })));
  const cameraOf = ({ s, index }) => s.extras.find((x) => x.index === index)?.camera || s.camera;
  const idOf = (c) => (c.running ? c.deviceId : c.requestedDeviceId) || '';

  async function pick(slot, id) {
    const { s, index } = slot, i = s.index - 1;
    if (index === s.targetIndex) {
      if (await session.setShooterCamera(s, id)) session.setup.onCameraPick?.(i, id); else toast('trase.cameraFailed', 'warn');
      return;
    }
    const back = s.extras.filter((x) => !x.camera).map((x) => x.index);
    session.removePost(s, index);
    // Tā pati kamera, kas logam: mērķis ir tajā pašā attēlā.
    if (id === idOf(s.camera)) s.setExtras([...back, index]);
    else if (!(await session.addPost(s, index, id))) { s.setExtras([...back, index]); toast('trase.cameraFailed', 'warn'); }
    session.setup.onPosts?.(i, s.posts.map((x) => ({ target: x.index, deviceId: x.camera.requestedDeviceId, label: x.camera.label || '' })));
  }

  function draw() {
    const all = slots();
    list.replaceChildren(...all.map((slot) => {
      const select = h('select', { 'data-station': slot.w + 1, disabled: working }, ...devices.map((d) => h('option', { value: d.deviceId }, d.label || t('win.camera'))));
      select.value = idOf(cameraOf(slot));
      select.addEventListener('change', async () => {
        audio.click();
        working = true; draw();
        try { await pick(slot, select.value); } finally { working = false; key = ''; scanned = 0; }
      });
      const name = [lesson && all.some((x) => x.s !== slot.s) ? slot.s.name || t('person.n', { n: slot.s.index }) : '', t('trase.station', { n: slot.w + 1 }), t('target.n', { n: slot.index + 1 })].filter(Boolean).join(' · ');
      return h('label', { class: 'trase-cam' }, h('span', {}, name), select);
    }));
  }

  return {
    node,
    // Izsauc katrā kadrā; pārzīmē tikai, ja kaut kas mainījies. open: trase nenotiek.
    update(open) {
      node.classList.toggle('hidden', !open);
      if (!open || working) return;
      if (performance.now() - scanned > SCAN_MS) {
        scanned = performance.now();
        listVideoInputs().then((x) => { devices = x.filter((d) => d.deviceId); }).catch(() => {});
      }
      const now = [document.documentElement.lang, devices.map((d) => d.deviceId + d.label).join(), slots().map((x) => `${x.s.index}:${x.index}:${x.s.name}:${idOf(cameraOf(x))}`).join()].join('|');
      if (now !== key && !list.contains(document.activeElement)) { key = now; draw(); }
    }
  };
}
