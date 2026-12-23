// Treniņa attēla izvēle „Kamera / Grafiskais” (produkta 3. sadaļa). Maina tikai to, ko rāda,
// ne uztveršanu. Noklusējums ir kameras skats.
import { el, markChoice, onChoice } from '../dom.js';
import { audio } from '../audio.js';

export function initFeed({ saved, store }) {
  const ids = ['feedSolo', 'feedHead', 'feedTrain', 'feedSet'];
  const show = (feed) => {
    el('app').dataset.feed = feed;
    ids.forEach((id) => markChoice(el(id), 'feed', feed));
  };
  ids.forEach((id) => onChoice(id, 'feed', (feed) => {
    audio.click();
    saved.ui.feed = feed;
    show(feed);
    store();
  }));
  show(saved.ui.feed || 'camera');
}
