// Informācijas un konta lapas vienā ekrānā (#info).
import { el } from '../dom.js';
import { put } from '../i18n.js';
import { blocks } from './dom.js';
import { VIEWS } from '../account/views.js';
import { getLang } from '../i18n.js';
import GUIDE from '../content/guide.js';
import SUPPORT from '../content/support.js';
import ABOUT from '../content/about.js';
import PRIVACY from '../content/privacy.js';
import TERMS from '../content/terms.js';
import DEMO from '../content/demo.js';
import { historyView } from '../flow/history.js';
import { connectView } from '../flow/connect.js';
import { projectorView } from '../projector/control.js';

const TEXT_PAGES = {
  instrukcija: () => GUIDE,
  atbalsts: () => SUPPORT,
  par: () => ABOUT,
  privatums: () => PRIVACY,
  noteikumi: () => TERMS,
  // Publiskajā demonstrācijā demo.js definē DEMO_MARKERS.
  demo: () => ('DEMO_MARKERS' in window ? DEMO.inDemo : DEMO.app)
};

// Lapas, ko veido programma, nevis garais teksts.
const APP_PAGES = { progress: () => historyView(false), rezultati: () => historyView(true), savienot: connectView, projektors: projectorView };

export const PAGE_ROUTES = [...Object.keys(TEXT_PAGES), ...Object.keys(VIEWS), ...Object.keys(APP_PAGES)];

export function renderPage(route) {
  put(el('infoHeading'), `nav.${route === 'konts-privatums' ? 'kontsPrivatums' : route}`);
  const body = TEXT_PAGES[route] ? blocks(TEXT_PAGES[route]()[getLang()]) : (APP_PAGES[route] || VIEWS[route])().filter(Boolean);
  el('infoBody').replaceChildren(...body);
  el('info').dataset.route = route;
}
