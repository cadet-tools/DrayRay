// Viena drukas lapa: SVG zīmējums (mm) un četri marķieri virs tā. To pašu zīmējumu lieto drukas lapa un bibliotēkas priekšskatījums.
// Marķieru vietas un izmēri nāk no TARGET_CONFIG, lai kalibrācija sakristu.
import { TARGET_CONFIG } from '../config.js';
import { controlHits } from '../control/scope.js';
import { t } from '../i18n.js';
import { MARKER_BITS } from './markers.js';
import { controlSet, KIND_IDS, targetSet } from './codes.js';

const W = 210, H = 297, QUIET = 3;
const M = TARGET_CONFIG.pageMarginMm, S = TARGET_CONFIG.markerSizeMm;
const PLACE = { topLeft: [M, M], topRight: [W - M - S, M], bottomRight: [W - M - S, H - M - S], bottomLeft: [M, H - M - S] };

// Veida kods: apakšā pa vidu, tikpat liels kā stūru kodi, lai to redz no tā paša attāluma.
export const KIND_AT = [(W - S) / 2, H - M - S];

// Marķieris: 6x6 šūnas (melna apmale un 4x4 dati) uz balta lauka. Tas ir atsevišķs HTML slānis virs zīmējuma.
// Drukas lapā izmēri ir milimetros, tieši kā līdzšinējā lapā, tāpēc atpazīšana nemainās; priekšskatījumā procentos.
const pc = (n, of) => `${Math.round((n / of) * 1e6) / 1e4}%`;
function marker(id, [x, y], preview) {
  let cells = '<rect width="6" height="6" fill="#000"/>';
  MARKER_BITS[id].forEach((row, r) => row.forEach((on, c) => { if (on) cells += `<rect x="${c + 1}" y="${r + 1}" width="1" height="1" fill="#fff"/>`; }));
  const box = S + QUIET * 2;
  const [wrap, inner] = preview
    ? [`left:${pc(x - QUIET, W)};top:${pc(y - QUIET, H)};width:${pc(box, W)};height:${pc(box, H)}`, `position:absolute;left:${pc(QUIET, box)};top:${pc(QUIET, box)};width:${pc(S, box)};height:${pc(S, box)}`]
    : [`left:${x - QUIET}mm;top:${y - QUIET}mm;width:${box}mm;height:${box}mm;padding:${QUIET}mm`, `width:${S}mm;height:${S}mm`];
  return `<div class="mwrap" style="position:absolute;${wrap};background:#fff"><svg viewBox="0 0 6 6" shape-rendering="crispEdges" style="display:block;${inner}">${cells}</svg></div>`;
}

const label = (cls, y, size, value, fill = '#111') => `<text class="${cls}" x="${W / 2}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}"${cls === 'sh-ids' || cls === 'sh-foot' ? '' : ' font-weight="700"'}>${value}</text>`;

// n: mērķa numurs 1–48 (marķieru komplekts, skat. codes.js); vadības lapai 0 (universālā) vai 1–8. lang: 'lv' | 'en'. assets: ceļš līdz mapei assets.
export function sheetHtml(sheet, n, lang, assets, preview = false) {
  const pick = (v) => v[lang === 'en' ? 'en' : 'lv'];
  const ctl = sheet.scoring === 'control';
  const ids = ctl ? controlSet(n) : targetSet(n);
  const idText = `TL ${ids.topLeft} · TR ${ids.topRight} · BR ${ids.bottomRight} · BL ${ids.bottomLeft}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%">`
    + `<rect width="${W}" height="${H}" fill="#c0c0c0"/>`
    + `<rect x="${M}" y="${M}" width="${W - 2 * M}" height="${H - 2 * M}" fill="none" stroke="#777" stroke-width="0.3" stroke-dasharray="2 2"/>`
    + sheet.art(pick, ctl ? controlHits() : undefined)
    + `<image href="${assets}/dryray-logo-print.svg" x="58" y="17" width="94" height="19.8"/>`
    + label('sh-title', ctl ? 45 : 42.5, 4.4, ctl ? `DRYRAY — ${pick(sheet.name).toUpperCase()}${n ? ` ${n}` : ''}` : t('print.sheet', { n }))
    // Liels uzraksts, ko redz no attāluma. Dalībnieku neraksta: to Studio var nomainīt.
    + (ctl ? label('sh-big', 64, 17, n ? pick({ lv: `LAPA ${n}`, en: `SHEET ${n}` }) : pick({ lv: 'VISI', en: 'ALL' })) : '')
    + (ctl ? label('sh-name', 259, 8, pick(sheet.name).toUpperCase()) : label('sh-name', 49.5, 6, pick(sheet.name).toUpperCase()))
    + (ctl ? label('sh-ids', 268, 3, t(controlHits() === 1 ? 'print.controlHint1' : 'print.controlHint'), '#222') : '')
    + label('sh-ids', ctl ? 278 : 290.8, 2.6, idText, '#444')
    + label('sh-foot', ctl ? 292.5 : 294.3, 2.6, t('print.foot', { w: W - 2 * M, h: H - 2 * M }), '#444')
    + '</svg>'
    + Object.entries(PLACE).map(([k, at]) => marker(ids[k], at, preview)).join('')
    + (ctl ? '' : marker(KIND_IDS[sheet.id], KIND_AT, preview));
}
