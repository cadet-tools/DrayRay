// Kameras izvēle treniņa ekrānā: starta lapā un „Iestatījumi” → „Kamera”.
import { el } from '../dom.js';
import { put } from '../i18n.js';
import { audio } from '../audio.js';
import { listVideoInputs } from '../camera.js';

export function cameraPicks({ getSession, onPick }) {
  async function render() {
    const session = getSession();
    const devices = session ? (await listVideoInputs()).filter((d) => d.deviceId) : [];
    if (session !== getSession()) return;
    // Dalībnieka papildu kameras izvēlas pie to mērķiem (flow/posts.js).
    const main = session ? session.cameras.filter((c) => !session.shooters.length || session.shooters.some((s) => s.camera === c)) : [];
    for (const id of ['soloCameras', 'setCameras']) {
      el(id).replaceChildren(...(session && devices.length ? main : []).map((cam, i) => {
        const row = document.createElement('label');
        row.className = 'camera-pick';
        const name = document.createElement('span');
        if (main.length > 1) put(name, 'camera.n', { n: i + 1 }); else put(name, 'win.camera');
        const select = document.createElement('select');
        devices.forEach((d) => select.add(new Option(d.label, d.deviceId)));
        // Kamera, kas neieslēdzās, sarakstā nav iezīmēta, lai jebkuru var izvēlēties.
        select.value = cam.running ? cam.deviceId : '';
        select.addEventListener('change', async () => {
          audio.click();
          if (session.isBusy) { select.value = cam.deviceId; return; }
          const deviceId = select.value;
          await session.switchCamera(cam, deviceId);
          onPick(session.cameraBySlot.flatMap((c, slot) => (c === cam ? [slot] : [])), deviceId, cam.label);
          render();
        });
        row.append(name, select);
        return row;
      }));
    }
  }
  navigator.mediaDevices?.addEventListener?.('devicechange', render);
  return render;
}
