// Eigene Käufe und Verkäufe im Kurschart: Markierungen (▲ grün / ▼ rot), Linien für den
// Ø-Kaufkurs und bei Hebel/Short für Einstieg und automatische Schließung, dazu eine Liste.

import { el, fmtMoney, fmtPrice, fmtQty, fmtDateTime, toneOf } from './util.js';
import { unitOf, isCrypto } from './symbols.js';
import { liqPrice } from './lev.js';

// Steigt das Ergebnis mit dem Kurs? (Kauf, Long eröffnen, Short schließen → grün ▲)
export function isUpTrade(t) {
  return t.side === 'buy' || (t.side === 'open' && t.dir !== 'short') || (t.side === 'close' && t.dir === 'short');
}

export function tradeTitle(t) {
  if (t.side === 'buy') return 'Kauf';
  if (t.side === 'sell') return 'Verkauf';
  const what = `${t.dir === 'short' ? 'Short' : 'Long'} ${t.lev}×`;
  if (t.side === 'open') return `${what} eröffnet`;
  return t.reason === 'liquidation' ? `${what} automatisch geschlossen` : `${what} geschlossen`;
}

const qtyText = (t) => `${fmtQty(t.qty)} ${isCrypto(t.sym) ? unitOf(t.sym) : 'Stück'}`;

export function tradeLines(t) {
  return [
    `${qtyText(t)} zu ${fmtPrice(t.price)}`,
    t.side === 'open' ? `Einsatz ${fmtMoney(t.margin)} · Position ${fmtMoney(t.gross)}` : t.side === 'buy' ? `Betrag ${fmtMoney(t.total)}` : `Erlös ${fmtMoney(t.total)}`,
    t.pnl != null ? `Ergebnis ${fmtMoney(t.pnl, { sign: true })}${t.tax ? ` · Steuer ${fmtMoney(t.tax)}` : ''}` : null,
    `${fmtDateTime(t.priceTime || t.t)} Uhr`,
  ].filter(Boolean);
}

export function tradeMarkers(g, sym) {
  return (g?.transactions || []).filter((t) => t.sym === sym && t.price > 0).map((t) => {
    const up = isUpTrade(t);
    return { t: t.priceTime || t.t, v: t.price, shape: up ? 'up' : 'down', color: up ? '--buy' : '--sell', title: tradeTitle(t), lines: tradeLines(t) };
  });
}

// Gestrichelte Linien: Ø-Kaufkurs (lila), bei Hebel/Short Einstieg (grau) und automatische Schließung (rot)
export function refLinesFor(g, sym) {
  const out = [];
  const p = g?.positions?.[sym];
  if (p && p.qty > 0) {
    const avg = p.cost / p.qty;
    out.push({ v: avg, label: `Ø Kaufkurs ${fmtPrice(avg)}`, short: `Ø Kaufkurs ${fmtPrice(avg)}`, color: '--avg' });
  }
  for (const x of (g?.lev || []).filter((q) => q.sym === sym)) {
    const what = `${x.dir === 'short' ? 'Short' : 'Long'} ${x.lev}×`;
    out.push({ v: x.entry, label: `${what} Einstieg ${fmtPrice(x.entry)}`, short: `${what} Einstieg ${fmtPrice(x.entry)}`, color: '--text-2' });
    const liq = liqPrice(x);
    if (liq > 0) out.push({ v: liq, label: `Autom. Schließung ${fmtPrice(liq)}`, short: `Autom. Schließung ${fmtPrice(liq)}`, color: '--sell' });
  }
  return out;
}

// Liste unter dem Chart (neueste zuerst)
export function tradeList(g, sym, { limit = 8 } = {}) {
  const list = (g?.transactions || []).filter((t) => t.sym === sym).slice().reverse();
  if (!list.length) return null;
  const rows = list.slice(0, limit).map((t) => {
    const up = isUpTrade(t);
    return el('li', { class: 'trade-li' },
      el('span', { class: `trade-mark ${up ? 'up' : 'down'}`, 'aria-hidden': 'true', text: up ? '▲' : '▼' }),
      el('div', { class: 'trade-main' },
        el('div', {}, el('strong', { text: tradeTitle(t) }), el('span', { class: 'muted', text: ` · ${qtyText(t)} zu ${fmtPrice(t.price)}` })),
        el('div', { class: 'muted small', text: `${fmtDateTime(t.priceTime || t.t)} Uhr` })),
      el('div', { class: 'trade-end num' },
        el('div', { text: t.side === 'open' ? fmtMoney(t.margin) : fmtMoney(t.total) }),
        t.pnl != null ? el('div', { class: `small tone-${toneOf(t.pnl, 0.005)}`, text: fmtMoney(t.pnl, { sign: true }) }) : null));
  });
  return el('details', { class: 'trades-box' },
    el('summary', { class: 'trades-sum' }, el('span', { class: 'trades-key', 'aria-hidden': 'true' }, el('span', { class: 'k-up', text: '▲' }), el('span', { class: 'k-down', text: '▼' })),
      el('span', { text: `Deine Käufe und Verkäufe (${list.length})` }), el('span', { class: 'muted small', text: ' – im Chart markiert' })),
    el('ul', { class: 'trade-ul' }, rows),
    list.length > limit ? el('p', { class: 'muted small', text: `… und ${list.length - limit} ältere (siehe Depot → Transaktionen)` }) : null);
}
