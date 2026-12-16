// Orders: Kauf/Verkauf zum echten Kurs, vorgemerkte Orders, Limit und Stop-Loss, Steuer, Aufladungen.
// Die Rechenfunktionen sind "rein" (bekommen den Spielstand übergeben) und dadurch testbar.

import { round2, floorTo, uid, emit, fmtMoney, fmtPrice, fmtQty, fmtPct } from './util.js';
import { game, saveGame, recordSnapshot, depositsTotal } from './store.js';
import * as api from './api.js';
import * as market from './market.js';
import { isCrypto, unitOf, displaySym, BENCHMARKS } from './symbols.js';
import { LEVERAGES, CLOSE_OUT, WARN_AT, levState, closeAmounts, liqPrice, finPerDay, moveToCloseOut } from './lev.js';
import { takeLots, saleRealization, bookTax, estimateTax, taxYear, yearDelta } from './tax.js';

export const QTY_DECIMALS = 6;
export const CRYPTO_DECIMALS = 8; // Krypto bis auf 0,00000001 (bei Bitcoin = 1 Satoshi)

export function qtyDecimals(sym) {
  return isCrypto(sym) ? CRYPTO_DECIMALS : QTY_DECIMALS;
}
const EPS = 1e-9;

export class TradeError extends Error {}

export function feeFor(rules, gross) {
  if (!rules?.fees?.enabled || !(gross > 0)) return 0;
  return round2(Math.max(0, (+rules.fees.fixed || 0) + gross * ((+rules.fees.percent || 0) / 100)));
}

// „Nur ganze Aktien“ gilt nicht für Krypto – dort sind Bruchteile normal (z. B. 0,0015 BTC).
export function roundQty(q, rules, sym = '') {
  if (isCrypto(sym)) return floorTo(q, CRYPTO_DECIMALS);
  return rules?.fractional === false ? Math.floor(q + EPS) : floorTo(q, QTY_DECIMALS);
}

// Krypto wird rund um die Uhr gehandelt, Aktien/ETFs nur während der US-Börsenzeit.
export function tradesNow(sym, sess = market.currentSession()) {
  return isCrypto(sym) || sess.state === 'regular';
}

export function openOrders(g, sym) {
  return (g?.orders || []).filter((o) => o.status === 'open' && (!sym || o.sym === sym));
}

export function reservedCash(g) {
  return round2(openOrders(g).filter((o) => o.side === 'buy').reduce((s, o) => s + (o.reserve || 0), 0));
}

export function reservedQty(g, sym) {
  return openOrders(g, sym).filter((o) => o.side === 'sell').reduce((s, o) => s + (o.qty || 0), 0);
}

export function availableCash(g) {
  return Math.max(0, round2(g.cash - reservedCash(g)));
}

export function availableQty(g, sym) {
  return Math.max(0, floorTo((g.positions[sym]?.qty || 0) - reservedQty(g, sym), qtyDecimals(sym)));
}

// Höchster Kaufbetrag (ohne Gebühr), der mit dem verfügbaren Geld möglich ist
export function maxBuyAmount(g) {
  const cash = availableCash(g);
  const f = g.rules.fees;
  if (!f.enabled) return cash;
  return Math.max(0, floorTo((cash - (+f.fixed || 0)) / (1 + (+f.percent || 0) / 100), 2));
}

// Vorschau/Berechnung einer Order. mode: 'amount' (Betrag in $) oder 'qty' (Stückzahl)
export function previewOrder(g, { side, mode, value, price, sym, ignoreReserve = false }) {
  const res = { qty: 0, gross: 0, fee: 0, total: 0, error: null };
  if (!(price > 0)) return { ...res, error: 'Kein aktueller Kurs verfügbar.' };
  if (!(value > 0)) return { ...res, error: mode === 'amount' ? 'Bitte gib einen Betrag ein.' : 'Bitte gib eine Stückzahl ein.' };
  let qty = mode === 'amount' ? value / price : value;
  qty = roundQty(qty, g.rules, sym);
  if (!(qty > 0)) {
    return { ...res, error: g.rules.fractional === false && !isCrypto(sym) ? 'Der Betrag reicht nicht für eine ganze Aktie.' : 'Die Menge ist zu klein.' };
  }
  if (side === 'sell') {
    const avail = ignoreReserve ? g.positions[sym]?.qty || 0 : availableQty(g, sym);
    // Rundung beim Betrag (z. B. „Alles“): minimal mehr als vorhanden → genau den Bestand verkaufen
    if (mode === 'amount' && qty > avail && qty - avail < (isCrypto(sym) ? 0.01 / price : 0.0001) + EPS) qty = avail;
    if (qty > avail + EPS) {
      return { ...res, qty, error: avail > 0 ? `Du kannst höchstens ${fmtQty(avail)} ${unitOf(sym)} verkaufen.` : 'Davon besitzt du keine Anteile.' };
    }
  }
  const gross = round2(qty * price);
  const fee = feeFor(g.rules, gross);
  const total = side === 'buy' ? round2(gross + fee) : round2(gross - fee);
  const out = { qty, gross, fee, total, error: null };
  if (side === 'buy') {
    const cash = ignoreReserve ? g.cash : availableCash(g);
    if (total > cash + EPS) out.error = `Nicht genug Bargeld. Verfügbar: ${fmtMoney(cash)}.`;
  } else if (total < 0) {
    out.error = 'Der Erlös würde die Gebühr nicht decken.';
  }
  return out;
}

// ---------- Steuer ----------
// Realisierung verbuchen (nur wenn die Steuer eingeschaltet ist). Liefert die gebuchte Steuer
// (positiv = abgezogen, negativ = erstattet) und verändert das Bargeld.
export function applyTax(g, { t, pot, taxable, free = 0 }) {
  if (!g.rules?.tax?.enabled) return 0;
  g.taxYears ||= {};
  const delta = bookTax(g.taxYears, { t, pot, taxable, free }, g.rules.tax);
  if (delta) g.cash = round2(g.cash - delta);
  return delta;
}

// Bucht einen Kauf/Verkauf in den Spielstand.
export function applyFill(g, { sym, name, type, side, qty, price, priceTime, kind = 'market', orderId = null }) {
  if (!(qty > 0) || !(price > 0)) throw new TradeError('Ungültige Order.');
  const gross = round2(qty * price);
  const fee = feeFor(g.rules, gross);
  const tx = {
    id: uid(), t: Date.now(), sym, name: name || sym, type: type || 'stock', side, qty, price,
    priceTime: priceTime || null, fee, gross, kind, orderId,
  };
  if (side === 'buy') {
    const total = round2(gross + fee);
    if (total > g.cash + EPS) throw new TradeError(`Nicht genug Bargeld (benötigt ${fmtMoney(total)}, vorhanden ${fmtMoney(g.cash)}).`);
    g.cash = round2(g.cash - total);
    const p = g.positions[sym] || (g.positions[sym] = { qty: 0, cost: 0, name: tx.name, type: tx.type, firstBuy: tx.t, lots: [] });
    p.qty = floorTo(p.qty + qty, qtyDecimals(sym) + 2);
    p.cost = round2(p.cost + total);
    p.name = tx.name;
    (p.lots ||= []).push({ q: qty, c: total, t: tx.t }); // Kaufposten für die Steuer (FIFO)
    tx.total = total;
  } else {
    const p = g.positions[sym];
    if (!p || p.qty + EPS < qty) throw new TradeError('So viele Anteile besitzt du nicht.');
    const all = qty >= p.qty - (isCrypto(sym) ? 2e-8 : 1e-7); // Rest-Krümel mitverkaufen
    const costPart = all ? p.cost : round2((p.cost / p.qty) * qty);
    const proceeds = round2(gross - fee);
    g.cash = round2(g.cash + proceeds);
    tx.total = proceeds;
    tx.costBasis = costPart;
    tx.pnl = round2(proceeds - costPart);
    // Kaufposten nach FIFO verbrauchen (für die Steuer)
    const lots = p.lots?.length ? p.lots : [{ q: p.qty, c: p.cost, t: p.firstBuy || tx.t }];
    const take = all ? lots.reduce((s, l) => s + l.q, 0) : qty;
    const { used, missing } = takeLots(lots, take);
    if (missing > 1e-9 && p.qty > 0) used.push({ q: missing, c: (p.cost / p.qty) * missing, t: p.firstBuy || tx.t });
    p.lots = lots;
    if (g.rules?.tax?.enabled) {
      const r = saleRealization({ sym, type: p.type || tx.type, proceeds, used, t: tx.t });
      tx.tax = applyTax(g, { t: tx.t, pot: r.pot, taxable: r.taxable, free: r.free });
      tx.taxGain = r.gain;
    }
    if (all) {
      delete g.positions[sym];
    } else {
      p.qty = floorTo(p.qty - qty, qtyDecimals(sym) + 2);
      p.cost = round2(p.cost - costPart);
    }
  }
  g.transactions.push(tx);
  return tx;
}

// Steuer des laufenden Jahres mit neuen Einstellungen (Kirchensteuer, Freibetrag …) neu berechnen.
// Liefert die Differenz: positiv = nachgezahlt, negativ = erstattet.
export function retaxCurrentYear(g = game, t = Date.now()) {
  if (!g?.rules?.tax?.enabled) return 0;
  const y = taxYear(t);
  if (!g.taxYears?.[y]) return 0;
  const delta = yearDelta(g.taxYears, y, g.rules.tax);
  if (Math.abs(delta) < 0.005) return 0;
  g.taxYears[y].paid = round2((g.taxYears[y].paid || 0) + delta);
  g.cash = round2(g.cash - delta);
  if (g === game) saveGame({ silent: true });
  return delta;
}

// ---------- Aufladung durch den Verfasser ----------
// Neue Anteile zum aktuellen Anteilswert: Die Aufladung erhöht das Vermögen, zählt aber nicht als Gewinn.
export function applyDeposit(g, amount, total, t = Date.now()) {
  if (!(amount > 0)) throw new TradeError('Bitte gib einen Betrag ein.');
  if (g.units > 0 && total > 0) g.units += amount / (total / g.units);
  else g.units = amount; // alles verloren: neu beginnen
  g.cash = round2(g.cash + amount);
  const d = { id: uid(), t, amount: round2(amount) };
  (g.deposits ||= []).push(d);
  return d;
}

export function deposit(amount) {
  const g = game;
  if (!g) throw new TradeError('Kein Spiel aktiv.');
  const v = valuation(g);
  // Punkt direkt vor der Aufladung (mit den alten Anteilen) – so bleibt der Verlauf in % stetig
  recordSnapshot({ total: v.total, cash: v.cash, spy: null }, { force: true });
  const d = applyDeposit(g, amount, v.total);
  saveGame();
  snapshotNow(true);
  return d;
}

// ---------- Bewertung ----------
export function valuation(g) {
  let value = 0;
  let cost = 0;
  let pricedCost = 0;
  const missing = [];
  for (const [sym, p] of Object.entries(g?.positions || {})) {
    cost += p.cost;
    const q = api.getQuote(sym);
    if (!q) {
      missing.push(sym);
      continue;
    }
    value += p.qty * q.price;
    pricedCost += p.cost;
  }
  // Hebel-/Short-Positionen: zählen mit ihrem Kapital (Einsatz + Gewinn/Verlust − Finanzierung)
  let levEquity = 0;
  let levPnl = 0;
  let levMargin = 0;
  const now = Date.now();
  for (const p of g?.lev || []) {
    levMargin += p.margin;
    const q = api.getQuote(p.sym);
    if (!q) { levEquity += p.margin; continue; }
    const s = levState(p, q.price, now);
    levEquity += s.equity;
    levPnl += s.pnl - s.fin;
  }
  const cash = g?.cash || 0;
  // Negativsaldoschutz: Hebel-Verluste können das Bargeld höchstens auf 0 bringen
  const levPart = Math.max(levEquity, -cash);
  const total = cash + value + (missing.length ? missing.reduce((s, sym) => s + g.positions[sym].cost, 0) : 0) + levPart;
  const pnl = value - pricedCost;
  const deposits = depositsTotal(g);
  const invested = (g?.startCapital || 0) + deposits;
  return {
    cash, value, cost, total, missing,
    pnl, pnlPct: pricedCost > 0 ? pnl / pricedCost : null,
    lev: { equity: levEquity, pnl: levPnl, margin: levMargin, count: (g?.lev || []).length },
    deposits,
    invested,
    totalPnl: total - invested,
    // zeitgewichtet über die Anteile (ohne Aufladungen: Gesamtvermögen / Startkapital − 1)
    totalPnlPct: g?.units > 0 ? total / g.units - 1 : g?.startCapital ? total / g.startCapital - 1 : null,
  };
}

export function positionStats(sym, p) {
  const q = api.getQuote(sym);
  const avg = p.qty > 0 ? p.cost / p.qty : 0;
  if (!q) return { avg, value: null, pnl: null, pnlPct: null, q: null };
  const value = p.qty * q.price;
  const pnl = value - p.cost;
  return { avg, value, pnl, pnlPct: p.cost > 0 ? pnl / p.cost : null, q };
}

// Geschätzte Steuer für einen Verkauf (Menge zu einem Kurs) – mit FIFO, Teilfreistellung, Krypto-Haltedauer
export function taxForSale(g, sym, qty, price, t = Date.now()) {
  if (!g?.rules?.tax?.enabled) return null;
  const p = g.positions?.[sym];
  if (!p || !(qty > 0) || !(price > 0)) return null;
  const gross = round2(qty * price);
  const proceeds = round2(gross - feeFor(g.rules, gross));
  const lots = structuredClone(p.lots?.length ? p.lots : [{ q: p.qty, c: p.cost, t: p.firstBuy || t }]);
  const all = qty >= p.qty - 1e-7;
  const { used } = takeLots(lots, all ? lots.reduce((s, l) => s + l.q, 0) : qty);
  const r = saleRealization({ sym, type: p.type, proceeds, used, t });
  return { tax: estimateTax(g.taxYears, [{ pot: r.pot, taxable: r.taxable, free: r.free }], g.rules.tax, t), gain: r.gain, free: r.free, pot: r.pot, proceeds };
}

// Geschätzte Steuer, wenn jetzt alles verkauft bzw. geschlossen würde (nur mit Kursen)
export function taxIfSoldNow(g, syms = null) {
  if (!g?.rules?.tax?.enabled) return null;
  const items = [];
  const now = Date.now();
  for (const [sym, p] of Object.entries(g.positions)) {
    if (syms && !syms.includes(sym)) continue;
    const q = api.getQuote(sym);
    if (!q) continue;
    const gross = round2(p.qty * q.price);
    const proceeds = round2(gross - feeFor(g.rules, gross));
    const lots = structuredClone(p.lots?.length ? p.lots : [{ q: p.qty, c: p.cost, t: p.firstBuy || now }]);
    const { used } = takeLots(lots, lots.reduce((s, l) => s + l.q, 0));
    const r = saleRealization({ sym, type: p.type, proceeds, used, t: now });
    items.push({ pot: r.pot, taxable: r.taxable, free: r.free });
  }
  for (const p of g.lev || []) {
    if (syms && !syms.includes(p.sym)) continue;
    const q = api.getQuote(p.sym);
    if (!q) continue;
    const c = closeAmounts(p, q.price, feeFor(g.rules, p.qty * q.price), Infinity, now);
    items.push({ pot: 'other', taxable: c.result });
  }
  return estimateTax(g.taxYears, items, g.rules.tax, now);
}

// ---------- Hebel & Short ----------
// Vorschau: Einsatz (Sicherheitsleistung) → Positionsgröße, Menge, Gebühr, Liquidationskurs
export function previewLev(g, { sym, dir, lev, amount, price }) {
  const res = { qty: 0, margin: 0, notional: 0, fee: 0, total: 0, liq: null, move: null, finDay: 0, error: null };
  if (!(price > 0)) return { ...res, error: 'Kein aktueller Kurs verfügbar.' };
  if (!LEVERAGES[dir]?.includes(lev)) return { ...res, error: 'Bitte wähle einen Hebel.' };
  if (!(amount > 0)) return { ...res, error: 'Bitte gib deinen Einsatz ein.' };
  const qty = roundQty((amount * lev) / price, g.rules, sym);
  if (!(qty > 0)) return { ...res, error: g.rules.fractional === false && !isCrypto(sym) ? 'Der Einsatz reicht nicht für eine ganze Aktie.' : 'Der Einsatz ist zu klein.' };
  const notional = round2(qty * price);
  const margin = round2(notional / lev);
  if (!(margin >= 1)) return { ...res, qty, error: 'Der Einsatz muss mindestens 1 $ betragen.' };
  const fee = feeFor(g.rules, notional);
  const total = round2(margin + fee);
  const p = { dir, lev, qty, entry: price, margin, openedAt: Date.now() };
  const out = { qty, margin, notional, fee, total, liq: liqPrice(p), move: moveToCloseOut(lev), finDay: finPerDay(p), error: null };
  const cash = availableCash(g);
  if (total > cash + EPS) out.error = `Nicht genug Bargeld. Verfügbar: ${fmtMoney(cash)}.`;
  return out;
}

export function applyLevOpen(g, { sym, name, type, dir, lev, qty, price, priceTime = null, t = Date.now() }) {
  if (!LEVERAGES[dir]?.includes(lev) || !(qty > 0) || !(price > 0)) throw new TradeError('Ungültige Position.');
  const notional = round2(qty * price);
  const margin = round2(notional / lev);
  const fee = feeFor(g.rules, notional);
  const total = round2(margin + fee);
  if (total > availableCash(g) + EPS) throw new TradeError(`Nicht genug Bargeld (benötigt ${fmtMoney(total)}, verfügbar ${fmtMoney(availableCash(g))}).`);
  g.cash = round2(g.cash - total);
  const p = { id: uid(), sym, name: name || sym, type: type || 'stock', dir, lev, qty, entry: price, margin, fee, openedAt: t, entryTime: priceTime, warned: false, pendingClose: false };
  (g.lev ||= []).push(p);
  g.transactions.push({
    id: uid(), t, sym, name: p.name, type: p.type, side: 'open', dir, lev, qty, price, priceTime, fee,
    gross: notional, margin, total, posId: p.id, kind: 'market',
  });
  return p;
}

// reason: 'manual' | 'queued' (vorgemerkt) | 'liquidation' (automatisch geschlossen)
export function applyLevClose(g, id, { price, priceTime = null, reason = 'manual', t = Date.now() }) {
  const i = (g.lev || []).findIndex((p) => p.id === id);
  if (i < 0) throw new TradeError('Diese Position gibt es nicht mehr.');
  if (!(price > 0)) throw new TradeError('Kein gültiger Kurs.');
  const p = g.lev[i];
  const gross = round2(p.qty * price);
  const fee = feeFor(g.rules, gross);
  const c = closeAmounts(p, price, fee, g.cash, t);
  g.cash = round2(g.cash + c.back);
  g.lev.splice(i, 1);
  const tx = {
    id: uid(), t, sym: p.sym, name: p.name, type: p.type, side: 'close', dir: p.dir, lev: p.lev, qty: p.qty, price, priceTime, fee, gross,
    margin: p.margin, entry: p.entry, total: round2(c.back), pnl: round2(c.result), fin: round2(c.fin), absorbed: round2(c.absorbed),
    reason, posId: p.id, kind: reason === 'liquidation' ? 'liquidation' : 'market',
  };
  if (g.rules?.tax?.enabled) tx.tax = applyTax(g, { t, pot: 'other', taxable: c.result });
  g.transactions.push(tx);
  return tx;
}

const LEV_CLOSED_MSG = 'Hebel- und Short-Positionen auf Aktien und ETFs gibt es nur während der US-Börsenzeit (15:30–22:00 Uhr deutscher Zeit). Krypto geht rund um die Uhr.';

export async function openLev({ sym, name, type, dir, lev, amount }) {
  const g = game;
  if (!g) throw new TradeError('Kein Spiel aktiv.');
  if (!tradesNow(sym)) throw new TradeError(LEV_CLOSED_MSG);
  const q = await api.freshQuote(sym); // wirft bei Fehler – dann wird nichts eröffnet
  if (game !== g) throw new TradeError('Der Spielstand hat sich geändert. Bitte erneut versuchen.');
  const pv = previewLev(g, { sym, dir, lev, amount, price: q.price });
  if (pv.error) throw new TradeError(pv.error);
  const p = applyLevOpen(g, { sym, name, type, dir, lev, qty: pv.qty, price: q.price, priceTime: q.t });
  saveGame();
  snapshotNow(true);
  return { pos: p, quote: q };
}

// Schließen: sofort zum frischen Kurs – bei geschlossener US-Börse wird vorgemerkt (Ausführung zur Öffnung).
export async function closeLev(id) {
  const g = game;
  const p = g?.lev?.find((x) => x.id === id);
  if (!p) throw new TradeError('Diese Position gibt es nicht mehr.');
  if (!tradesNow(p.sym)) {
    p.pendingClose = true;
    saveGame();
    return { queued: true, pos: p };
  }
  const q = await api.freshQuote(p.sym);
  if (game !== g || !g.lev.some((x) => x.id === id)) throw new TradeError('Die Position wurde inzwischen geschlossen.');
  const tx = applyLevClose(g, id, { price: q.price, priceTime: q.t, reason: 'manual' });
  saveGame();
  snapshotNow(true);
  return { tx, quote: q };
}

export function cancelLevClose(id) {
  const p = game?.lev?.find((x) => x.id === id);
  if (!p) return;
  p.pendingClose = false;
  saveGame();
}

// Bei jedem neuen Kurs: vorgemerkte Schließungen ausführen, Warnung, automatische Schließung (nur mit frischem Kurs).
export function checkLev(sym) {
  const g = game;
  const list = (g?.lev || []).filter((p) => p.sym === sym);
  if (!list.length) return;
  const q = freshTradable(sym);
  if (!q) return;
  let changed = false;
  const what = (p) => `${p.dir === 'short' ? 'Short' : 'Long'} ${p.lev}× ${displaySym(p.sym)}`;
  for (const p of list) {
    const st = levState(p, q.price);
    if (st.ratio <= CLOSE_OUT + 1e-9) {
      const tx = applyLevClose(g, p.id, { price: q.price, priceTime: q.t, reason: 'liquidation' });
      emit('toast', { tone: 'error', text: `Automatisch geschlossen: ${what(p)} zu ${fmtPrice(q.price)} – die Hälfte deines Einsatzes war aufgebraucht. Ergebnis ${fmtMoney(tx.pnl, { sign: true })}.` });
      changed = true;
    } else if (p.pendingClose) {
      const tx = applyLevClose(g, p.id, { price: q.price, priceTime: q.t, reason: 'queued' });
      emit('toast', { tone: 'success', text: `Vorgemerkt und ausgeführt: ${what(p)} geschlossen zu ${fmtPrice(q.price)} (${fmtMoney(tx.pnl, { sign: true })}).` });
      changed = true;
    } else if (st.ratio <= WARN_AT && !p.warned) {
      p.warned = true;
      emit('toast', { tone: 'error', text: `Achtung: ${what(p)} hat schon ${fmtPct(1 - st.ratio, { sign: false, decimals: 0 })} deines Einsatzes verloren. Bei ${fmtPrice(st.liq)} wird sie automatisch geschlossen.` });
      changed = true;
    } else if (st.ratio > WARN_AT + 0.05 && p.warned) {
      p.warned = false;
      changed = true;
    }
  }
  if (changed) {
    saveGame();
    snapshotNow(true);
  }
}

export function levStats(p) {
  const q = api.getQuote(p.sym);
  if (!q) return { q: null, ...levState(p, p.entry), pnl: null };
  return { q, ...levState(p, q.price) };
}

export function snapshotNow(force = true) {
  if (!game) return;
  const v = valuation(game);
  if (v.missing.length) return;
  // Nur mit echten, in dieser Sitzung abgerufenen Kursen (keine gespeicherten Altkurse)
  const held = [...Object.keys(game.positions), ...(game.lev || []).map((p) => p.sym)];
  if (held.some((s) => !api.getQuote(s) || api.getQuote(s).restored)) return;
  const spy = api.getQuote('SPY');
  // Kurse der Vergleichswerte mitschreiben (nur frische, echte Kurse)
  const b = {};
  for (const { sym } of BENCHMARKS) {
    const q = api.getQuote(sym);
    if (q && !q.restored && Date.now() - Math.max(q.fetchedAt || 0, q.liveAt || 0) < 20 * 60e3) b[sym] = q.price;
  }
  // Startkurs „jetzt“ nur bei frischem Spiel oder ohne Twelve Data – sonst wird er exakt zum Spielstart nachgeladen.
  const startOk = (sym) => Date.now() - game.createdAt < 15 * 60e3 || !api.hasTwelve() || api.priceAtFailed(sym);
  recordSnapshot({ total: v.total, cash: v.cash, spy: spy && !spy.restored ? spy.price : null, b }, { force, startOk });
}

// ---------- Sofort-Order (Market) ----------
// Liefert { tx } bei Ausführung oder { order, queued: true } bei geschlossener Börse (nur Aktien/ETFs).
export async function submitMarket({ sym, name, type, side, mode, value }) {
  const g = game;
  if (!g) throw new TradeError('Kein Spiel aktiv.');
  if (!tradesNow(sym) && g.rules.closedMarket === 'queue') {
    const ref = api.getQuote(sym) || (await api.freshQuote(sym));
    const pv = previewOrder(g, { side, mode, value, price: ref.price, sym });
    if (pv.error) throw new TradeError(pv.error);
    const order = {
      id: uid(), createdAt: Date.now(), sym, name, type, side, kind: 'market', mode,
      value, qty: mode === 'qty' ? pv.qty : side === 'sell' ? pv.qty : null,
      // Bei Betrag: Betrag + Gebühr reservieren; bei Stückzahl: 10 % Puffer für Kurssprünge zur Eröffnung
      reserve: side === 'buy' ? (mode === 'amount' ? round2(value + feeFor(g.rules, value)) : Math.min(availableCash(g), round2(pv.total * 1.1))) : 0,
      status: 'open',
    };
    g.orders.push(order);
    saveGame();
    return { order, queued: true };
  }
  const q = await api.freshQuote(sym); // wirft bei Fehler – dann wird nichts ausgeführt
  if (game !== g) throw new TradeError('Der Spielstand hat sich geändert. Bitte erneut versuchen.');
  const pv = previewOrder(g, { side, mode, value, price: q.price, sym });
  if (pv.error) throw new TradeError(pv.error);
  const tx = applyFill(g, { sym, name, type, side, qty: pv.qty, price: q.price, priceTime: q.t, kind: 'market' });
  saveGame();
  snapshotNow(true);
  return { tx, quote: q };
}

// ---------- Limit / Stop-Loss ----------
export function submitConditional({ sym, name, type, side, kind, qty, limit }) {
  const g = game;
  if (!g) throw new TradeError('Kein Spiel aktiv.');
  qty = roundQty(qty, g.rules, sym);
  if (!(qty > 0)) throw new TradeError(isCrypto(sym) ? 'Bitte gib eine Menge ein.' : 'Bitte gib eine Stückzahl ein.');
  if (!(limit > 0)) throw new TradeError(kind === 'stop' ? 'Bitte gib einen Stop-Kurs ein.' : 'Bitte gib einen Limit-Kurs ein.');
  if (kind === 'stop' && side !== 'sell') throw new TradeError('Stop-Loss gibt es nur zum Verkaufen.');
  let reserve = 0;
  if (side === 'buy') {
    const gross = round2(qty * limit);
    reserve = round2(gross + feeFor(g.rules, gross));
    if (reserve > availableCash(g) + EPS) throw new TradeError(`Nicht genug Bargeld. Verfügbar: ${fmtMoney(availableCash(g))}.`);
  } else if (qty > availableQty(g, sym) + EPS) {
    throw new TradeError(`Du kannst höchstens ${fmtQty(availableQty(g, sym))} ${unitOf(sym)} verkaufen.`);
  }
  const order = { id: uid(), createdAt: Date.now(), sym, name, type, side, kind, qty, limit: roundLimit(limit), reserve, status: 'open' };
  g.orders.push(order);
  saveGame();
  checkOrders(sym); // evtl. sofort ausführbar
  return order;
}

// Limit-/Stop-Kurse: 2 Nachkommastellen, unter 1 $ (z. B. Dogecoin) bis zu 6
export function roundLimit(v) {
  return Math.abs(v) < 1 ? Math.round(v * 1e6) / 1e6 : round2(v);
}

export function cancelOrder(id) {
  const o = game?.orders.find((x) => x.id === id);
  if (!o || o.status !== 'open') return;
  o.status = 'cancelled';
  o.closedAt = Date.now();
  saveGame();
}

// Auslöse-Logik (rein, testbar)
export function orderTriggered(o, price) {
  if (o.kind === 'market') return true;
  if (o.kind === 'limit') return o.side === 'buy' ? price <= o.limit + EPS : price >= o.limit - EPS;
  if (o.kind === 'stop') return price <= o.limit + EPS;
  return false;
}

// Ist ein Kurs frisch genug zum Handeln? Aktien/ETFs während der regulären Handelszeit (Kurs von heute),
// Krypto rund um die Uhr – jeweils höchstens 90 Sekunden alt.
export function freshTradable(sym, sess = market.currentSession()) {
  if (!tradesNow(sym, sess)) return null;
  const q = api.getQuote(sym);
  if (!q || q.restored || !q.t) return null;
  if (!isCrypto(sym) && q.t < sess.openMs) return null;
  if (Date.now() - Math.max(q.liveAt || 0, q.fetchedAt || 0) > 90e3) return null;
  return q;
}

// Wird bei jedem neuen Kurs aufgerufen. Führt fällige Orders aus – nur mit einem frischen Kurs.
export function checkOrders(sym) {
  const g = game;
  if (!g) return;
  const open = openOrders(g, sym);
  if (!open.length) return;
  const q = freshTradable(sym);
  if (!q) return;
  let changed = false;
  for (const o of open) {
    if (!orderTriggered(o, q.price)) continue;
    changed = true;
    try {
      let qty = o.qty;
      if (o.kind === 'market' && o.mode === 'amount') {
        if (o.side === 'buy') qty = roundQty(o.value / q.price, g.rules, o.sym);
        else qty = Math.min(roundQty(o.value / q.price, g.rules, o.sym), g.positions[o.sym]?.qty || 0);
      }
      if (o.side === 'sell') qty = Math.min(qty, g.positions[o.sym]?.qty || 0);
      if (!(qty > 0)) throw new TradeError(o.side === 'sell' ? 'Keine Anteile mehr vorhanden.' : 'Betrag reicht nicht für einen Anteil.');
      o.status = 'filling';
      const tx = applyFill(g, { sym: o.sym, name: o.name, type: o.type, side: o.side, qty, price: q.price, priceTime: q.t, kind: o.kind, orderId: o.id });
      o.status = 'filled';
      o.closedAt = Date.now();
      o.fillPrice = q.price;
      o.txId = tx.id;
      const what = o.kind === 'limit' ? 'Limit-Order' : o.kind === 'stop' ? 'Stop-Loss' : 'Vorgemerkte Order';
      emit('toast', {
        tone: 'success',
        text: `${what} ausgeführt: ${o.side === 'buy' ? 'Kauf' : 'Verkauf'} von ${fmtQty(qty)} ${displaySym(o.sym)} zu ${fmtPrice(q.price)}`,
      });
    } catch (e) {
      o.status = 'failed';
      o.closedAt = Date.now();
      o.error = e.message;
      emit('toast', { tone: 'error', text: `Order für ${displaySym(o.sym)} nicht ausgeführt: ${e.message}` });
    }
  }
  if (changed) {
    saveGame();
    snapshotNow(true);
  }
}

export function snapshot() {
  snapshotNow(false);
}
