// Grupas treniņā sērijas laikā katrā logā kameras attēla vietā rāda digitālo mērķi (maketis 17).
import { TARGET_CONFIG } from '../config.js';
import { targetSvg } from './targetSvg.js';

export function watchGroup(getSession) {
  const views = new WeakMap();
  const loop = () => {
    requestAnimationFrame(loop);
    const session = getSession();
    if (!session || session.setup.solo) return;
    for (const shooter of session.shooters) {
      let view = views.get(shooter);
      if (!view) {
        view = { svg: targetSvg(TARGET_CONFIG, ''), n: -1 };
        view.svg.classList.add('live-target', 'hidden');
        shooter.root.querySelector('.view-target').append(view.svg);
        views.set(shooter, view);
      }
      // Kameras kļūdas laikā jāredz poga „Atjaunot kameru”.
      const live = (shooter.isLive || shooter.isPaused) && !shooter.camera.error;
      view.svg.classList.toggle('hidden', !live);
      if (!live) { view.n = -1; continue; }
      if (view.n !== shooter.shots.length) { view.n = shooter.shots.length; view.svg.setShots(shooter.shots); }
    }
  };
  requestAnimationFrame(loop);
}
