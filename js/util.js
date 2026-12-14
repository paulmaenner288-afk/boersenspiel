// Kleine Hilfsfunktionen: Formatierung (deutsch), DOM-Bau, Speicher, Ereignisse.

export const TZ_DE = 'Europe/Berlin';
export const TZ_NY = 'America/New_York';

// ---------- Ereignisse (app-weit) ----------
export const bus = new EventTarget();
export function emit(type, detail) {
  bus.dispatchEvent(new CustomEvent(type, { detail }));
}
export function on(type, fn) {
  const h = (e) => fn(e.detail);
  bus.addEventListener(type, h);
  return () => bus.removeEventListener(type, h);
}

// ---------- Zahlen ----------
const nfCache = new Map();
function nf(opts) {
  const k = JSON.stringify(opts);
  let f = nfCache.get(k);
  if (!f) {
    f = new Intl.NumberFormat('de-DE', opts);
    nfCache.set(k, f);
  }
  return f;
}

// Geldbeträge: immer 2 Nachkommastellen (außer ausdrücklich anders gewünscht).
export function fmtMoney(v, { sign = false, decimals, minDecimals } = {}) {
  if (v == null || !Number.isFinite(v)) return '–';
  const d = decimals ?? 2;
  return nf({
    style: 'currency', currency: 'USD',
    minimumFractionDigits: minDecimals ?? d, maximumFractionDigits: d,
    signDisplay: sign ? 'exceptZero' : 'auto',
  }).format(v);
}

// Kurse so genau wie an der Börse: ab 10 $ 2 Nachkommastellen, 1–10 $ bis zu 4 (z. B. 2,3234 $),
// unter 1 $ bis zu 6 (z. B. 0,05957 $ – kleine Kryptowährungen).
// ref: Kurs, nach dem sich die Genauigkeit richtet (für Veränderungen: −5,48 $ bei einer 333-$-Aktie).
export function fmtPrice(v, { sign = false, ref } = {}) {
  if (v == null || !Number.isFinite(v)) return '–';
  const abs = Math.abs(Number.isFinite(ref) ? ref : v);
  if (abs > 0 && abs < 1) return fmtMoney(v, { sign, decimals: 6, minDecimals: 4 });
  if (abs > 0 && abs < 10) return fmtMoney(v, { sign, decimals: 4, minDecimals: 2 });
  return fmtMoney(v, { sign });
}

export function fmtPct(fraction, { sign = true, decimals = 2 } = {}) {
  if (fraction == null || !Number.isFinite(fraction)) return '–';
  return nf({
    style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals,
    signDisplay: sign ? 'exceptZero' : 'auto',
  }).format(fraction);
}

export function fmtNum(v, decimals = 2, { min } = {}) {
  if (v == null || !Number.isFinite(v)) return '–';
  return nf({ minimumFractionDigits: min ?? decimals, maximumFractionDigits: decimals }).format(v);
}

// Stückzahlen/Mengen: ab 1 bis zu 4 Nachkommastellen, darunter 6 gültige Ziffern
// (z. B. 0,0015 BTC oder 0,0000215 BTC – nie „0“ für einen kleinen Bestand).
export function fmtQty(q) {
  if (q == null || !Number.isFinite(q)) return '–';
  if (q !== 0 && Math.abs(q) < 1) return nf({ maximumSignificantDigits: 6 }).format(q);
  return nf({ maximumFractionDigits: 4 }).format(q);
}

export function fmtCompact(v) {
  if (v == null || !Number.isFinite(v)) return '–';
  return nf({ notation: 'compact', maximumFractionDigits: 1 }).format(v);
}

// Deutsche und englische Schreibweise akzeptieren: "1.234,5", "1234,5", "1234.5"
export function parseNum(str) {
  if (typeof str === 'number') return str;
  let s = String(str ?? '').replace(/[\s$€]/g, '').replace(/[’']/g, '');
  if (!s) return NaN;
  if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); // "1.000" = tausend (deutsch)
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\.(?=.*\.)/g, '');
  if (!/^-?\d*\.?\d+$|^-?\d+\.$/.test(s)) return NaN;
  return parseFloat(s);
}

export const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
export function floorTo(v, decimals) {
  const f = 10 ** decimals;
  // toPrecision entfernt Rechenrauschen (0,3 × 10⁸ = 29999999,999999996 → 30000000)
  return Math.floor(+(v * f).toPrecision(15)) / f;
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- Zeit (immer deutsche Zeit) ----------
const dfCache = new Map();
function df(opts) {
  const k = JSON.stringify(opts);
  let f = dfCache.get(k);
  if (!f) {
    f = new Intl.DateTimeFormat('de-DE', { timeZone: TZ_DE, ...opts });
    dfCache.set(k, f);
  }
  return f;
}

export function berlinDayKey(ms) {
  return df({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
}

export function fmtClock(ms, seconds = true) {
  return df({ hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}) }).format(ms);
}

export function fmtDate(ms, opts = { day: '2-digit', month: '2-digit', year: 'numeric' }) {
  return df(opts).format(ms);
}

export function fmtDateTime(ms) {
  return df({ day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ms);
}

// "19:42:13" (heute), "gestern 22:00", "Fr., 12.12. 22:00"
export function fmtStamp(ms, { seconds = true } = {}) {
  if (!ms) return '–';
  const now = Date.now();
  if (berlinDayKey(ms) === berlinDayKey(now)) return fmtClock(ms, seconds);
  if (berlinDayKey(ms) === berlinDayKey(now - 864e5)) return `gestern ${fmtClock(ms, false)}`;
  return `${df({ weekday: 'short', day: '2-digit', month: '2-digit' }).format(ms)} ${fmtClock(ms, false)}`;
}

// "heute 15:30 Uhr", "morgen 15:30 Uhr", "Mo., 15.12. 15:30 Uhr"
export function fmtWhen(ms) {
  const now = Date.now();
  const time = `${fmtClock(ms, false)} Uhr`;
  if (berlinDayKey(ms) === berlinDayKey(now)) return `heute ${time}`;
  if (berlinDayKey(ms) === berlinDayKey(now + 864e5)) return `morgen ${time}`;
  return `${df({ weekday: 'short', day: '2-digit', month: '2-digit' }).format(ms)} ${time}`;
}

export function fmtAge(ms) {
  if (!ms) return '';
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 5) return 'gerade eben';
  if (s < 60) return `vor ${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.round(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${Math.round(h / 24)} Tagen`;
}

// ---------- DOM ----------
export function el(tag, attrs, ...children) {
  const n = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'value') n.value = v;
      else if (k === 'checked') n.checked = !!v;
      else if (k === 'dataset') Object.assign(n.dataset, v);
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, String(v));
    }
  }
  append(n, children);
  return n;
}

// Sicher befüllen: null/false/true werden übersprungen (statt als Text „null“ zu erscheinen).
export function setKids(n, ...children) {
  n.replaceChildren();
  append(n, children);
  return n;
}
export function addKids(n, ...children) {
  append(n, children);
  return n;
}

function append(n, children) {
  for (const c of children) {
    if (c == null || c === false || c === true) continue;
    if (Array.isArray(c)) append(n, c);
    else n.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

const ICONS = {
  home: 'M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16.2 16.2 21 21',
  depot: 'M4 7.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1zM9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12.5h18',
  settings: 'M4 7h9M17 7h3M15 4.5v5M4 17h3M11 17h9M9 14.5v5',
  back: 'M15 18l-6-6 6-6',
  chevron: 'M9.5 6l6 6-6 6',
  star: 'M12 3.8l2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8z',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7',
  alert: 'M12 4 2.8 19.5h18.4L12 4zM12 10v4.5M12 17.2v.3',
  wifi: 'M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01M3 3l18 18',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13z',
  share: 'M12 3.5v11M8 7.5l4-4 4 4M5 12.5V20h14v-7.5',
  download: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14',
  upload: 'M12 20V9M7.5 13 12 8.5l4.5 4.5M5 4h14',
  trash: 'M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13',
  clock: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  key: 'M14.5 4a5.5 5.5 0 1 1-4.9 8L4 17.6V20h3v-2h2v-2h2l.9-.9A5.5 5.5 0 0 1 14.5 4zM16 8.5h.01',
  refresh: 'M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  book: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  bolt: 'M13 3 5 13.5h6L10 21l8-10.5h-6z',
};

export function icon(name, { size = 22, cls = '' } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `icon ${cls}`.trim());
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', ICONS[name] || '');
  p.setAttribute('fill', name === 'star' ? 'currentColor' : 'none');
  p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  svg.append(p);
  return svg;
}

// ---------- Speicher ----------
export function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
export function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function lsDel(key) {
  try { localStorage.removeItem(key); } catch { /* egal */ }
}

// ---------- Sonstiges ----------
export function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function debounce(fn, ms) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function hexToRgba(hex, a) {
  const h = hex.replace('#', '').trim();
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// eps: alles, was gerundet als 0 angezeigt wird, ist neutral (nicht rot/grün).
export function toneOf(v, eps = 1e-12) {
  if (v == null || !Number.isFinite(v) || Math.abs(v) < eps) return 'flat';
  return v > 0 ? 'up' : 'down';
}
