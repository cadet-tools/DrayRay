// Informācijas un konta lapas vienā ekrānā (#info).
import { el } from '../dom.js';
import { put } from '../i18n.js';
import { blocks } from './dom.js';
import { ACCOUNT_ROUTES } from '../account/hub.js';
import { VIEWS } from '../account/views.js';
import { getLang } from '../i18n.js';
import GUIDE from '../content/guide.js';
import SUPPORT from '../content/support.js';
import ABOUT from '../content/about.js';
import PRIVACY from '../content/privacy.js';
import TERMS from '../content/terms.js';
import DEMO from '../content/demo.js';
import { challengeView } from '../challenge/view.js';
import { basicCourseView } from '../course/basic.js';
import { courseView } from '../course/course.js';
import { historyView } from '../flow/history.js';
import { connectView } from '../flow/connect.js';
import { studioView } from '../studio/view.js';
import '../studio/dialog.js';
import { targetsView } from '../flow/targets.js';
import { projectorView } from '../projector/control.js';
import { tourView } from '../tour/view.js';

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
// Valodas maiņa lapu pārzīmē; apmācība paliek tajā pašā solī.
let course = null;
const coursePage = () => { course ||= courseView(); queueMicrotask(() => course.resume()); return [course]; };
// Izaicinājumu un kursa vingrinājumu palaiž app.js.
let startTask = () => {};
export const onStartTask = (fn) => { startTask = fn; };
const APP_PAGES = { apmaciba: coursePage, izaicinajums: () => challengeView(startTask), pamatkurss: () => basicCourseView(startTask), progress: () => historyView(false), rezultati: () => historyView(true), savienot: connectView, studio: studioView, merki: targetsView, projektors: projectorView, celvedis: tourView };

export const PAGE_ROUTES = [...Object.keys(TEXT_PAGES), ...Object.keys(VIEWS), ...Object.keys(APP_PAGES)];

export function renderPage(route) {
  put(el('infoHeading'), ACCOUNT_ROUTES.includes(route) ? 'nav.konts' : `nav.${route}`);
  const body = TEXT_PAGES[route] ? blocks(TEXT_PAGES[route]()[getLang()]) : (APP_PAGES[route] || VIEWS[route])().filter(Boolean);
  el('infoBody').replaceChildren(...body);
  el('info').dataset.route = route;
  // Konta sadaļām galvenē ir pilnais logotips (maketā).
  el('info').dataset.account = ACCOUNT_ROUTES.includes(route) && el('infoBody').querySelector('.account-layout') ? '1' : '';
}
