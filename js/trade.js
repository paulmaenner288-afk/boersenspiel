// Orders: Kauf/Verkauf zum echten Kurs, vorgemerkte Orders, Limit und Stop-Loss.
// Die Rechenfunktionen sind "rein" (bekommen den Spielstand übergeben) und dadurch testbar.

import { round2, floorTo, uid, emit, fmtMoney, fmtPrice, fmtQty } from './util.js';
import { game, saveGame, recordSnapshot } from './store.js';
import * as api from './api.js';
import * as market from './market.js';
import { isCrypto, unitOf, displaySym, BENCHMARKS } from './symbols.js';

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
    const p = g.positions[sym] || (g.positions[sym] = { qty: 0, cost: 0, name: tx.name, type: tx.type, firstBuy: Date.now() });
    p.qty = floorTo(p.qty + qty, qtyDecimals(sym) + 2);
    p.cost = round2(p.cost + total);
    p.name = tx.name;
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
  const cash = g?.cash || 0;
  const total = cash + value + (missing.length ? missing.reduce((s, sym) => s + g.positions[sym].cost, 0) : 0);
  const pnl = value - pricedCost;
  return {
    cash, value, cost, total, missing,
    pnl, pnlPct: pricedCost > 0 ? pnl / pricedCost : null,
    totalPnl: total - (g?.startCapital || 0),
    totalPnlPct: g?.startCapital ? total / g.startCapital - 1 : null,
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

function snapshotNow(force = true) {
  if (!game) return;
  const v = valuation(game);
  if (v.missing.length) return;
  // Nur mit echten, in dieser Sitzung abgerufenen Kursen (keine gespeicherten Altkurse)
  if (Object.keys(game.positions).some((s) => api.getQuote(s)?.restored)) return;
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

// Wird bei jedem neuen Kurs aufgerufen. Führt fällige Orders aus – nur mit einem frischen Kurs:
// Aktien/ETFs während der regulären Handelszeit (Kurs von heute), Krypto rund um die Uhr.
export function checkOrders(sym) {
  const g = game;
  if (!g) return;
  const open = openOrders(g, sym);
  if (!open.length) return;
  const sess = market.currentSession();
  if (!tradesNow(sym, sess)) return;
  const q = api.getQuote(sym);
  if (!q || q.restored || !q.t) return;
  if (!isCrypto(sym) && q.t < sess.openMs) return;
  if (Date.now() - Math.max(q.liveAt || 0, q.fetchedAt || 0) > 90e3) return;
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
