// Spielstand (lokal gespeichert), Geräte-Einstellungen, Export/Import.

import { emit, lsGet, lsSet, lsDel, uid, round2 } from './util.js';
import { normType } from './symbols.js';

const GAME_LS = 'boersenspiel.game';
const PREFS_LS = 'boersenspiel.prefs';
export const APP_ID = 'boersenspiel';
export const SAVE_VERSION = 1;

export const DEFAULT_RULES = {
  fees: { enabled: false, fixed: 1, percent: 0 },
  closedMarket: 'queue', // 'queue' = bis zur Öffnung vormerken, 'instant' = sofort zum letzten Kurs
  fractional: true, // Bruchstücke erlaubt
};

// Vor dem ersten Laden definieren (werden schon von normalizeGame beim Start gebraucht).
const SYM_RE = /^[A-Z0-9.\-]{1,12}$/;
// Farben der Zeichnungen (oben definiert: wird schon beim Laden des Spielstands gebraucht)
export const DRAW_COLORS = ['blau', 'orange', 'lila', 'gelb'];
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);

const DEFAULT_PREFS = { pro: false, tipDismissed: false, chartRange: '1T' };

export let game = normalizeGame(lsGet(GAME_LS, null));
export let prefs = { ...DEFAULT_PREFS, ...(lsGet(PREFS_LS, {}) || {}) };

// Andere Fenster/Tabs derselben App synchron halten
window.addEventListener('storage', (e) => {
  if (e.key === GAME_LS) {
    game = normalizeGame(lsGet(GAME_LS, null));
    emit('game', { external: true });
  } else if (e.key === PREFS_LS) {
    prefs = { ...DEFAULT_PREFS, ...(lsGet(PREFS_LS, {}) || {}) };
    emit('prefs', prefs);
  }
});

export function hasGame() {
  return !!game;
}

export function createGame(capital) {
  const now = Date.now();
  game = {
    app: APP_ID,
    version: SAVE_VERSION,
    id: uid(),
    createdAt: now,
    startCapital: round2(capital),
    cash: round2(capital),
    positions: {},
    orders: [],
    transactions: [],
    watchlist: [],
    history: [{ t: now, v: round2(capital), c: round2(capital), spy: null }],
    spyStart: null,
    bench: {},
    drawings: {},
    colorSlots: {},
    rules: structuredClone(DEFAULT_RULES),
  };
  saveGame();
  return game;
}

export function saveGame({ silent = false } = {}) {
  if (!game) return;
  const ok = lsSet(GAME_LS, game);
  if (!ok) emit('toast', { tone: 'error', text: 'Der Spielstand konnte nicht gespeichert werden (Speicher voll?). Bitte exportiere ihn.' });
  emit(silent ? 'history' : 'game', {});
}

// silent: nur speichern, ohne die Ansicht neu aufzubauen (z. B. gewählter Chart-Zeitraum)
export function setPrefs(patch, { silent = false } = {}) {
  prefs = { ...prefs, ...patch };
  lsSet(PREFS_LS, prefs);
  if (!silent) emit('prefs', prefs);
}

export function setRules(patch) {
  if (!game) return;
  game.rules = { ...game.rules, ...patch, fees: { ...game.rules.fees, ...(patch.fees || {}) } };
  saveGame();
}

// Startkurs eines Vergleichswerts setzen (z. B. nachgeladen zum Spielstart)
export function setBenchStart(sym, start) {
  if (!game || !(start?.price > 0)) return;
  game.bench ||= {};
  game.bench[sym] = { price: +start.price, t: +start.t, src: String(start.src || '') };
  saveGame({ silent: true });
}

export function resetGame() {
  game = null;
  lsDel(GAME_LS);
  emit('game', { reset: true });
}

// ---------- Zeichnungen im Chart (Watchlist), pro Wert ----------
export function getDrawings(sym) {
  return game?.drawings?.[sym] || [];
}
export function setDrawings(sym, list) {
  if (!game) return;
  game.drawings ||= {};
  if (list.length) game.drawings[sym] = list;
  else delete game.drawings[sym];
  saveGame({ silent: true });
}

export function toggleWatch(sym) {
  if (!game) return false;
  const i = game.watchlist.indexOf(sym);
  if (i >= 0) game.watchlist.splice(i, 1);
  else game.watchlist.unshift(sym);
  saveGame();
  return i < 0;
}

// ---------- Verlauf des Gesamtvermögens ----------
// b: aktuelle Kurse der Vergleichswerte (S&P 500, Nasdaq-100 …), startOk(sym): darf ihr Startkurs
// jetzt gesetzt werden (sonst wird er später exakt zum Spielstart nachgeladen).
export function recordSnapshot({ total, cash, spy, b = {} }, { force = false, startOk = () => true } = {}) {
  if (!game || !Number.isFinite(total)) return;
  const h = game.history;
  const now = Date.now();
  const last = h.at(-1);
  let changed = false;
  if (spy && !game.spyStart) {
    game.spyStart = { price: spy, t: now };
    if (h.length === 1 && !h[0].spy) h[0].spy = spy; // Startpunkt für den S&P-500-Vergleich
    changed = true;
  }
  game.bench ||= {};
  for (const [sym, price] of Object.entries(b)) {
    if (game.bench[sym] || !(price > 0)) continue;
    if (sym === 'SPY' && game.spyStart) game.bench.SPY = { ...game.spyStart, src: 'start' };
    else if (startOk(sym)) game.bench[sym] = { price, t: now, src: 'live' };
    else continue;
    changed = true;
  }
  if (!force && last && now - last.t < 5 * 60e3) {
    if (changed) saveGame({ silent: true });
    return;
  }
  const bClean = Object.keys(b).length ? { ...b } : null;
  h.push({ t: now, v: round2(total), c: round2(cash), spy: spy ?? null, ...(bClean ? { b: bClean } : {}) });
  compactHistory(h, now);
  saveGame({ silent: true });
}

// Ältere Punkte ausdünnen: letzte 3 Tage alles, bis 60 Tage stündlich, danach täglich.
function compactHistory(h, now) {
  if (h.length < 400) return;
  const out = [h[0]];
  let lastBucket = 'start';
  for (let i = 1; i < h.length; i++) {
    const p = h[i];
    const age = now - p.t;
    const bucket = age < 3 * 864e5 ? `p${i}` : age < 60 * 864e5 ? `h${Math.floor(p.t / 36e5)}` : `d${Math.floor(p.t / 864e5)}`;
    if (bucket === lastBucket && out.length > 1) out[out.length - 1] = p;
    else out.push(p);
    lastBucket = bucket;
  }
  h.splice(0, h.length, ...out);
}

// ---------- Export / Import ----------
export function exportData() {
  return {
    app: APP_ID,
    kind: 'spielstand',
    version: SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    note: 'Börsenspiel-Spielstand. Enthält keine API-Schlüssel.',
    game,
  };
}

export function parseImport(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Die Datei ist keine gültige Spielstand-Datei (kein JSON).');
  }
  const g = data?.game ?? data;
  if (!g || g.app !== APP_ID) throw new Error('Das ist keine Spielstand-Datei vom Börsenspiel.');
  if ((g.version || 0) > SAVE_VERSION || (data?.game && (data.version || 0) > SAVE_VERSION)) throw new Error('Dieser Spielstand stammt aus einer neueren App-Version. Bitte lade die App neu.');
  const n = normalizeGame(g);
  if (!n) throw new Error('Der Spielstand ist unvollständig oder beschädigt.');
  return n;
}

export function replaceGame(g) {
  game = g;
  saveGame();
}

// Kurse der Vergleichswerte in einem Verlaufspunkt: { SPY: 698.8, … }
function cleanPrices(b) {
  if (!b || typeof b !== 'object') return null;
  const out = {};
  for (const [k, v] of Object.entries(b).slice(0, 12)) if (SYM_RE.test(k) && +v > 0) out[k] = +v;
  return Object.keys(out).length ? out : null;
}
function cleanDrawing(x) {
  if (!x || typeof x !== 'object') return null;
  const pos = (v) => Number.isFinite(+v) && +v > 0;
  const pt = (q) => (q && Number.isFinite(+q.t) && pos(q.p) ? { t: +q.t, p: +q.p } : null);
  const base = { id: String(x.id || uid()).slice(0, 40), note: String(x.note || '').slice(0, 120), color: DRAW_COLORS.includes(x.color) ? x.color : 'blau' };
  if (x.kind === 'h' && pos(x.p)) return { ...base, kind: 'h', p: +x.p };
  if (x.kind === 'mark' && Number.isFinite(+x.t) && pos(x.p)) return { ...base, kind: 'mark', t: +x.t, p: +x.p };
  if (x.kind === 'trend') {
    const a = pt(x.a);
    const b = pt(x.b);
    if (a && b) return { ...base, kind: 'trend', a, b };
  }
  return null;
}
function cleanDrawings(d) {
  const out = {};
  for (const [sym, list] of Object.entries(d && typeof d === 'object' ? d : {}).slice(0, 100)) {
    if (!SYM_RE.test(sym) || !Array.isArray(list)) continue;
    const ok = list.slice(0, 60).map(cleanDrawing).filter(Boolean);
    if (ok.length) out[sym] = ok;
  }
  return out;
}
function cleanBench(b) {
  const out = {};
  for (const [k, v] of Object.entries(b && typeof b === 'object' ? b : {}).slice(0, 12)) {
    if (SYM_RE.test(k) && +v?.price > 0 && Number.isFinite(+v.t)) out[k] = { price: +v.price, t: +v.t, src: String(v.src || '').slice(0, 20) };
  }
  return out;
}

// Prüft und bereinigt einen Spielstand (auch beim Laden).
export function normalizeGame(g) {
  if (!g || g.app !== APP_ID || !Number.isFinite(+g.cash) || !Number.isFinite(+g.startCapital)) return null;
  const positions = {};
  for (const [sym, p] of Object.entries(g.positions || {})) {
    if (!SYM_RE.test(sym) || !(num(p?.qty) > 0)) continue;
    positions[sym] = {
      qty: num(p.qty), cost: num(p.cost), name: String(p.name || sym).slice(0, 120),
      type: normType(p.type, sym), firstBuy: num(p.firstBuy, Date.now()),
    };
  }
  const orders = (Array.isArray(g.orders) ? g.orders : [])
    .filter((o) => o && SYM_RE.test(o.sym) && ['buy', 'sell'].includes(o.side) && ['market', 'limit', 'stop'].includes(o.kind))
    .map((o) => ({ ...o, name: String(o.name || o.sym).slice(0, 120) }));
  const transactions = (Array.isArray(g.transactions) ? g.transactions : [])
    .filter((t) => t && SYM_RE.test(t.sym) && ['buy', 'sell'].includes(t.side) && num(t.qty) > 0 && num(t.price) > 0)
    .map((t) => ({ ...t, name: String(t.name || t.sym).slice(0, 120) }));
  const history = (Array.isArray(g.history) ? g.history : [])
    .filter((p) => p && num(p.t) > 0 && Number.isFinite(+p.v))
    .map((p) => {
      const b = cleanPrices(p.b);
      return { t: +p.t, v: +p.v, c: num(p.c, null), spy: p.spy > 0 ? +p.spy : null, ...(b ? { b } : {}) };
    });
  return {
    app: APP_ID,
    version: SAVE_VERSION,
    id: String(g.id || uid()),
    createdAt: num(g.createdAt, Date.now()),
    startCapital: +g.startCapital,
    cash: +g.cash,
    positions,
    orders,
    transactions,
    watchlist: (Array.isArray(g.watchlist) ? g.watchlist : []).filter((s) => SYM_RE.test(s)).slice(0, 50),
    history: history.length ? history : [{ t: num(g.createdAt, Date.now()), v: +g.startCapital, c: +g.startCapital, spy: null }],
    spyStart: g.spyStart?.price > 0 ? { price: +g.spyStart.price, t: num(g.spyStart.t, Date.now()) } : null,
    bench: cleanBench(g.bench),
    drawings: cleanDrawings(g.drawings),
    colorSlots: g.colorSlots && typeof g.colorSlots === 'object' ? { ...g.colorSlots } : {},
    rules: {
      ...structuredClone(DEFAULT_RULES),
      ...(g.rules || {}),
      fees: { ...DEFAULT_RULES.fees, ...(g.rules?.fees || {}) },
    },
  };
}
