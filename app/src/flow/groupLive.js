// Ar izvēli „Grafiskais” grupas sērijas laikā katrā logā kameras attēla vietā rāda digitālo mērķi (maketis 17).
import { TARGET_CONFIG } from '../config.js';
import { targetSvg } from './targetSvg.js';
import { el } from '../dom.js';
import { t } from '../i18n.js';

// „Atskaņot šāvienus” grupas rezultātā: tas pats grafiskais mērķis un animācija kā individuāli.
function replay(shooter, view) {
  view.playing = true;
  view.svg.setBanner('');
  view.svg.setShots(shooter.shots, { traces: shooter.showTraces, connect: true });
  view.svg.play(shooter.shots, (i) => {
    shooter._setHighlight(i);
    if (i < 0) shooter.replaying = false;
  });
}

export function watchGroup(getSession) {
  const views = new WeakMap();
  const loop = () => {
    requestAnimationFrame(loop);
    const session = getSession();
    if (!session || session.setup.solo) return;
    for (const shooter of session.shooters) {
      let view = views.get(shooter);
      // Zonu lapas vingrinājumā arī grafiskais mērķis ir tā lapa.
      const sheet = shooter.sheetFor();
      if (!view || view.sheet !== sheet) {
        view?.svg.remove();
        view = { svg: targetSvg(TARGET_CONFIG, '', sheet), sheet, n: -1 };
        view.svg.classList.add('live-target', 'hidden');
        shooter.root.querySelector('.view-target').append(view.svg);
        views.set(shooter, view);
      }
      // Kameras kļūdas laikā jāredz poga „Atjaunot kameru”.
      const live = el('app').dataset.feed === 'graphic' && (shooter.isLive || shooter.isPaused) && !shooter.camera.error;
      const done = shooter.state === 'done' && shooter.shots.length > 0;
      if (!done) shooter.replaying = false;
      shooter.replayBtn.classList.toggle('hidden', !done);
      shooter.armBtn.classList.toggle('replay-slot', done); // tests rezultātā nav pieejams
      view.svg.classList.toggle('hidden', !live && !shooter.replaying);
      if (!live && view.marks?.length) { view.marks = null; view.svg.setMarks([]); }
      if (shooter.replaying) {
        if (!view.playing) replay(shooter, view);
        continue;
      }
      if (view.playing) { view.playing = false; view.svg.setShots([]); shooter._setHighlight(-1); view.n = -1; }
      if (!live) { view.n = -1; continue; }
      view.svg.setBanner(shooter.countLabel === 'fire' ? t('phase.fire') : '');
      view.svg.classList.toggle('tinted', !!shooter.tintSheet);
      if (view.marks !== shooter.marks) { view.marks = shooter.marks; view.svg.setMarks(shooter.marks.filter((m) => !m.target || m.target === shooter.targetIndex + 1)); }
      if (view.n !== shooter.shots.length) { view.n = shooter.shots.length; view.svg.setShots(shooter.shots); }
    }
  };
  requestAnimationFrame(loop);
}
