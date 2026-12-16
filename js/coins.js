// Symbole für Werte: Krypto als Münze (z. B. Bitcoin golden mit geprägtem ₿), ETFs als Abzeichen
// in der Farbe des Anbieters. Alles als SVG gezeichnet – keine fremden Bilder, offline verfügbar.

import { cryptoCode } from './symbols.js';

const NS = 'http://www.w3.org/2000/svg';
let seq = 0;

function node(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, String(v));
  for (const k of kids) if (k) n.append(k);
  return n;
}

// Zeichen der Münzen (Koordinaten 0–64, Mitte 32/32). s = Strich-Pfad, f = Flächen-Pfad, t = Text
const B_PATH = 'M25 18V46M21.4 18H35a6.5 6.5 0 0 1 0 13H25M25 31H36.4a7.5 7.5 0 0 1 0 15H21.4M28.6 13.4V18M33.6 13.4V18M28.6 46V50.6M33.6 46V50.6';
const COINS = {
  BTC: { c: ['#fff1b8', '#f6c445', '#c98d0c', '#8a5d00'], ink: '#fff6d6', shadow: '#7a4f00', s: B_PATH, sw: 4.3, rot: 14 },
  ETH: {
    c: ['#c9d2ff', '#7f93f0', '#5268d6', '#2c3d99'], ink: '#ffffff', shadow: '#1f2c73',
    facets: [
      ['M32 11L32 40L18.6 32.4Z', 1], ['M32 11L45.4 32.4L32 40Z', 0.72],
      ['M32 43.2L18.6 35.4L32 53.4Z', 0.9], ['M32 43.2L45.4 35.4L32 53.4Z', 0.66],
    ],
  },
  SOL: { c: ['#4a4a55', '#24242c', '#111116', '#000000'], grad: ['#9945ff', '#14f195'], f: 'M23.4 18.6H47.6L41.6 25H17.4ZM17.4 28.8H41.6L47.6 35.2H23.4ZM23.4 39H47.6L41.6 45.4H17.4Z' },
  XRP: { c: ['#5b6470', '#2f353d', '#1c2026', '#0b0d10'], ink: '#ffffff', shadow: '#000000', s: 'M18.5 18.5L25.4 25.4a9.3 9.3 0 0 0 13.2 0L45.5 18.5M18.5 45.5L25.4 38.6a9.3 9.3 0 0 1 13.2 0L45.5 45.5', sw: 4.4, cap: 'round' },
  BNB: { c: ['#ffe28a', '#f3ba2f', '#d49a12', '#9b6d00'], ink: '#ffffff', shadow: '#8a5f00', f: 'M32 25.6L38.4 32L32 38.4L25.6 32ZM32 14L39.4 21.4L35.6 25.2L32 21.6L28.4 25.2L24.6 21.4ZM32 50L24.6 42.6L28.4 38.8L32 42.4L35.6 38.8L39.4 42.6ZM14 32L18 28L22 32L18 36ZM50 32L46 36L42 32L46 28Z' },
  DOGE: { c: ['#f4e3a1', '#d8bd5c', '#b3962f', '#7d6416'], ink: '#fffbe8', shadow: '#5f4a0c', s: 'M24.5 18V46M21 18H30.5a14 14 0 0 1 0 28H21M18.5 32H33', sw: 4.2 },
  ADA: { c: ['#5b7cf0', '#1f4fd6', '#0033ad', '#001c66'], ink: '#ffffff', shadow: '#001040', dots: [[32, 32, 0, 0], [9, 3.1, 6, 0], [16.5, 2, 6, 30], [22.5, 1.3, 12, 15]] },
  AVAX: { c: ['#ff8a8b', '#ee4b4c', '#d1292a', '#8f1213'], ink: '#ffffff', shadow: '#6e0b0c', f: 'M32 15L48.6 45H38.4L32 33.4L25.6 45H15.4Z' },
  LINK: { c: ['#7a9cff', '#3f6ce8', '#2a5ada', '#173a9e'], ink: '#ffffff', shadow: '#0f2770', s: 'M32 17.5L44.5 24.7V39.3L32 46.5L19.5 39.3V24.7Z', sw: 4.8, join: 'round' },
  DOT: { c: ['#ff6fb6', '#f0218a', '#e6007a', '#9e0054'], ink: '#ffffff', shadow: '#6b0039', dots: [[32, 32, 0, 0], [13, 4.1, 6, 0]] },
  LTC: { c: ['#d7dde8', '#a9b4c6', '#7d8ba3', '#4e5a70'], ink: '#ffffff', shadow: '#2e3749', s: 'M28 16V46H44.5M20.5 35L36 27.5', sw: 4.6 },
  BCH: { c: ['#c9eca3', '#9fd36a', '#7cb342', '#4a7a1c'], ink: '#ffffff', shadow: '#2f5410', s: B_PATH, sw: 4.3, rot: -24 },
  XLM: { c: ['#5a5f66', '#2e3237', '#1b1e22', '#08090b'], ink: '#ffffff', shadow: '#000000', s: 'M41.6 22.8A12.4 12.4 0 0 0 20 32M22.4 41.2A12.4 12.4 0 0 0 44 32M14.5 37.4L49.5 23M14.5 43L49.5 28.6', sw: 3, cap: 'round' },
  ATOM: { c: ['#6d7299', '#454a6e', '#2e3148', '#171a2c'], ink: '#ffffff', shadow: '#05060d', orbits: true },
  UNI: { c: ['#ff7ab8', '#ff2f92', '#ff007a', '#b00054'], ink: '#ffffff', shadow: '#7a003a', t: 'UNI' },
  NEAR: { c: ['#5c5c5c', '#2c2c2c', '#151515', '#000000'], ink: '#ffffff', shadow: '#000000', s: 'M21 45V19L43 45V19', sw: 4.6, join: 'round', cap: 'round' },
  AAVE: { c: ['#c98bd0', '#9f5bb4', '#6e57b8', '#2e8fa3'], ink: '#ffffff', shadow: '#2a1f4a', s: 'M19 46L32 17L45 46M24.4 35.4H39.6', sw: 4.6, join: 'round', cap: 'round' },
  POL: { c: ['#b48bff', '#9260f0', '#8247e5', '#4d1fa8'], ink: '#ffffff', shadow: '#2d0c6e', s: 'M26.6 23.2L33.6 27.2V35.2L26.6 39.2L19.6 35.2V27.2ZM37.4 24.8L44.4 28.8V36.8L37.4 40.8L30.4 36.8V28.8Z', sw: 3.2, join: 'round' },
};

export const COIN_CODES = Object.keys(COINS);
export const hasCoin = (sym) => !!COINS[cryptoCode(sym)];

// Zeichen der Münze aufbauen (einmal für die Prägung als Schatten/Licht, einmal in der Farbe)
function glyph(def, color, extra = {}) {
  const tf = [extra.transform, def.rot ? `rotate(${def.rot} 32 32)` : null].filter(Boolean).join(' ');
  const g = node('g', { ...extra, transform: tf || null });
  if (def.s) g.append(node('path', { d: def.s, fill: 'none', stroke: color, 'stroke-width': def.sw || 4, 'stroke-linecap': def.cap || 'butt', 'stroke-linejoin': def.join || 'miter' }));
  if (def.f) g.append(node('path', { d: def.f, fill: color }));
  if (def.t) g.append(node('text', { x: 32, y: 37.6, 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, 'font-family': '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', 'letter-spacing': '-0.5', fill: color }, document.createTextNode(def.t)));
  if (def.dots) {
    for (const [r, size, count, offset] of def.dots) {
      if (!count) { g.append(node('circle', { cx: 32, cy: 32, r: def === COINS.DOT ? 5.2 : 4.4, fill: color })); continue; }
      for (let i = 0; i < count; i++) {
        const a = ((i * 360) / count + offset) * (Math.PI / 180);
        if (def === COINS.DOT) g.append(node('ellipse', { cx: 32 + r * Math.sin(a), cy: 32 - r * Math.cos(a), rx: 4.6, ry: 3.4, fill: color, transform: `rotate(${(i * 360) / count + 90} ${32 + r * Math.sin(a)} ${32 - r * Math.cos(a)})` }));
        else g.append(node('circle', { cx: 32 + r * Math.sin(a), cy: 32 - r * Math.cos(a), r: size, fill: color }));
      }
    }
  }
  if (def.orbits) {
    for (const rot of [0, 60, 120]) g.append(node('ellipse', { cx: 32, cy: 32, rx: 15.5, ry: 5.6, fill: 'none', stroke: color, 'stroke-width': 2.4, transform: `rotate(${rot} 32 32)` }));
    g.append(node('circle', { cx: 32, cy: 32, r: 3.4, fill: color }));
  }
  return g;
}

// Münze als SVG: Rand mit Verlauf, geriffelte Kante, Prägung mit Licht und Schatten, Glanz
export function coinSvg(sym, { size = 40, title = '' } = {}) {
  const code = cryptoCode(sym);
  const def = COINS[code];
  const id = `cn${++seq}`;
  const svg = node('svg', { viewBox: '0 0 64 64', width: size, height: size, class: 'coin', 'aria-hidden': title ? null : 'true', role: title ? 'img' : null });
  if (title) svg.append(node('title', {}, document.createTextNode(title)));
  if (!def) {
    // unbekannte Kryptowährung: neutrale Münze mit Kürzel
    return coinSvgFallback(svg, id, code);
  }
  const [hi, mid, lo, deep] = def.c;
  const defs = node('defs', {},
    node('linearGradient', { id: `${id}r`, x1: 0.15, y1: 0.05, x2: 0.85, y2: 0.95 },
      node('stop', { offset: 0, 'stop-color': hi }), node('stop', { offset: 0.45, 'stop-color': mid }), node('stop', { offset: 1, 'stop-color': deep })),
    node('radialGradient', { id: `${id}f`, cx: 0.36, cy: 0.3, r: 0.78 },
      node('stop', { offset: 0, 'stop-color': hi }), node('stop', { offset: 0.5, 'stop-color': mid }), node('stop', { offset: 1, 'stop-color': lo })),
    def.grad ? node('linearGradient', { id: `${id}g`, x1: 0, y1: 1, x2: 1, y2: 0 },
      node('stop', { offset: 0, 'stop-color': def.grad[0] }), node('stop', { offset: 1, 'stop-color': def.grad[1] })) : null,
  );
  svg.append(defs,
    node('circle', { cx: 32, cy: 32, r: 31.2, fill: `url(#${id}r)` }),
    // geriffelte Kante
    node('circle', { cx: 32, cy: 32, r: 29.4, fill: 'none', stroke: deep, 'stroke-opacity': 0.35, 'stroke-width': 1.6, 'stroke-dasharray': '1.1 1.2' }),
    node('circle', { cx: 32, cy: 32, r: 27, fill: `url(#${id}f)`, stroke: deep, 'stroke-opacity': 0.45, 'stroke-width': 0.9 }),
    node('circle', { cx: 32, cy: 32, r: 25.4, fill: 'none', stroke: hi, 'stroke-opacity': 0.55, 'stroke-width': 0.8 }),
  );
  if (def.facets) {
    const g = node('g');
    for (const [d, o] of def.facets) g.append(node('path', { d, fill: def.shadow, 'fill-opacity': 0.35, transform: 'translate(0.9 1.1)' }));
    for (const [d, o] of def.facets) g.append(node('path', { d, fill: def.ink, 'fill-opacity': o }));
    svg.append(g);
  } else {
    const ink = def.grad ? `url(#${id}g)` : def.ink;
    svg.append(
      glyph(def, def.shadow || '#000', { opacity: 0.45, transform: 'translate(0.9 1.2)' }),
      glyph(def, '#ffffff', { opacity: def.grad ? 0 : 0.5, transform: 'translate(-0.5 -0.6)' }),
      glyph(def, ink),
    );
  }
  // Glanzlicht oben links
  svg.append(node('path', { d: 'M12.5 26A20.5 20.5 0 0 1 38.5 11.8A23 23 0 0 0 12.5 26Z', fill: '#ffffff', opacity: 0.35 }));
  return svg;
}

function coinSvgFallback(svg, id, code) {
  svg.append(
    node('defs', {}, node('radialGradient', { id: `${id}f`, cx: 0.36, cy: 0.3, r: 0.8 },
      node('stop', { offset: 0, 'stop-color': '#e9e3f7' }), node('stop', { offset: 1, 'stop-color': '#8d7bb8' }))),
    node('circle', { cx: 32, cy: 32, r: 31, fill: '#6f5c9e' }),
    node('circle', { cx: 32, cy: 32, r: 27, fill: `url(#${id}f)` }),
    node('text', { x: 32, y: 37.5, 'text-anchor': 'middle', 'font-size': code.length > 3 ? 13 : 16, 'font-weight': 800, 'font-family': '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', fill: '#2b1f4a' }, document.createTextNode(code.slice(0, 4))),
  );
  return svg;
}

// ---------- ETF-Anbieter ----------
export const ETF_ISSUERS = {
  spdr: { name: 'SPDR (State Street)', color: '#c8102e', syms: ['SPY', 'DIA', 'GLD', 'XLK', 'XLV', 'XLF', 'XLE', 'XLI', 'XLY', 'XLP', 'XLU', 'XLB', 'XLRE', 'XLC', 'KRE', 'MDY', 'XBI', 'RSP_'] },
  vanguard: { name: 'Vanguard', color: '#96151d', syms: ['VOO', 'VTI', 'VT', 'VEA', 'VGK', 'VWO', 'VB', 'VBR', 'VO', 'VNQ', 'VYM', 'BND', 'VGT', 'VIG', 'VXUS', 'BNDX'] },
  ishares: { name: 'iShares (BlackRock)', color: '#1f1f1f', syms: ['IVV', 'IWM', 'IJR', 'IJH', 'ACWI', 'URTH', 'EWG', 'EWU', 'EWJ', 'INDA', 'MCHI', 'EWZ', 'EEM', 'SOXX', 'ICLN', 'IBB', 'ITA', 'AGG', 'TLT', 'SHY', 'TIP', 'LQD', 'HYG', 'IAU', 'SLV', 'IBIT', 'ETHA', 'IEFA', 'IEMG', 'ITOT', 'EFA'] },
  invesco: { name: 'Invesco', color: '#1d4fb8', syms: ['QQQ', 'QQQM', 'RSP', 'QQQS', 'QQQJ', 'DBC', 'TAN', 'SPLV'] },
  schwab: { name: 'Schwab', color: '#009bd9', syms: ['SCHD', 'SCHA', 'SCHX', 'SCHB', 'SCHF'] },
  vaneck: { name: 'VanEck', color: '#0b3c7d', syms: ['SMH', 'GDX', 'GDXJ'] },
  ark: { name: 'ARK Invest', color: '#111111', syms: ['ARKK', 'ARKW', 'ARKG', 'ARKB'] },
  globalx: { name: 'Global X', color: '#0097a7', syms: ['AIQ', 'BOTZ', 'LIT'] },
  firsttrust: { name: 'First Trust', color: '#00467f', syms: ['CIBR', 'FDN'] },
  proshares: { name: 'ProShares', color: '#5a2d82', syms: ['NOBL', 'BITO'] },
  jpm: { name: 'J.P. Morgan', color: '#5b4636', syms: ['JEPI', 'JEPQ'] },
  uscf: { name: 'USCF', color: '#2f5d8a', syms: ['USO', 'CPER', 'UNG'] },
  fidelity: { name: 'Fidelity', color: '#2f7d32', syms: ['FBTC', 'FETH'] },
};
const ISSUER_OF = {};
for (const [id, x] of Object.entries(ETF_ISSUERS)) for (const s of x.syms) ISSUER_OF[s] = id;
export function etfIssuer(sym) {
  const id = ISSUER_OF[sym];
  return id ? { id, ...ETF_ISSUERS[id] } : null;
}

// Gleichbleibender Farbton für Ersatz-Symbole (aus dem Kürzel berechnet)
export function hueOf(sym) {
  let h = 0;
  for (const ch of String(sym)) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}
