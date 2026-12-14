// Depot: Positionen mit Kaufkurs, Wert, Gewinn/Verlust. Pro: Aufteilung, S&P-500-Vergleich, Orders, Transaktionen.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtQty, fmtStamp, fmtDate, fmtDateTime, fmtClock, toneOf, berlinDayKey, setKids, addKids } from '../util.js';
import { game, prefs } from '../store.js';
import { valuation, positionStats, openOrders } from '../trade.js';
import { LineChart, allocationBar } from '../charts.js';
import * as api from '../api.js';
import { avatar, labelInfo, emptyState, qNode, infoBtn } from '../ui.js';
import { orderItem } from './stock.js';
import { displaySym, isCrypto, unitOf } from '../symbols.js';

// „3,5 Stk.“ bzw. „0,0015 BTC“
const qtyText = (sym, q) => `${fmtQty(q)} ${isCrypto(sym) ? unitOf(sym) : 'Stk.'}`;

const SLOT_COUNT = 6;

export function render(root) {
  const g = game;
  const pro = prefs.pro;
  const disposers = [];

  const summary = el('section', { class: 'card' });
  function renderSummary() {
    const v = valuation(g);
    const realized = g.transactions.filter((t) => t.side === 'sell').reduce((s, t) => s + (t.pnl || 0), 0);
    const fees = g.transactions.reduce((s, t) => s + (t.fee || 0), 0);
    setKids(summary, 
      el('div', { class: 'stats stats-4' },
        statBig(labelInfo('Gesamtvermögen', 'vermoegen'), fmtMoney(v.total)),
        statBig('Depotwert', fmtMoney(v.value)),
        statBig(labelInfo('Bargeld', 'bargeld'), fmtMoney(v.cash)),
        statBig(labelInfo('Gewinn/Verlust', 'gv'), el('span', { class: `tone-${toneOf(v.pnl, 0.005)}`, text: `${fmtMoney(v.pnl, { sign: true })} (${fmtPct(v.pnlPct)})` })),
      ),
      pro ? el('div', { class: 'stats stats-4 sub-stats' },
        stat('Seit Spielstart', el('span', { class: `tone-${toneOf(v.totalPnl, 0.005)}`, text: `${fmtMoney(v.totalPnl, { sign: true })} (${fmtPct(v.totalPnlPct)})` })),
        stat('Realisiert (Verkäufe)', el('span', { class: `tone-${toneOf(realized, 0.005)}`, text: fmtMoney(realized, { sign: true }) })),
        stat('Bezahlte Gebühren', fmtMoney(fees)),
        stat('Eingesetzt (offen)', fmtMoney(v.cost)),
      ) : null,
      v.missing.length ? el('p', { class: 'muted small', text: `Für ${v.missing.join(', ')} fehlt noch ein Kurs – dort zählt bis dahin der Kaufwert.` }) : null,
    );
  }

  // Positionen
  const entries = Object.entries(g.positions)
    .sort((a, b) => (b[1].qty * (api.getQuote(b[0])?.price ?? 0)) - (a[1].qty * (api.getQuote(a[0])?.price ?? 0)));
  const posList = el('section', {},
    el('div', { class: 'section-head' }, el('h2', { text: 'Deine Positionen' })),
    entries.length
      ? el('div', { class: 'list holdings' },
        el('div', { class: 'h-row h-head', 'aria-hidden': 'true' },
          el('span', {}), el('span', { text: 'Name' }), el('span', { class: 'r', text: 'Menge' }), el('span', { class: 'r', text: 'Kaufkurs (Ø)' }),
          el('span', { class: 'r', text: 'Kurs' }), el('span', { class: 'r', text: 'Aktueller Wert' }), el('span', { class: 'r', text: 'Gewinn/Verlust' })),
        entries.map(([sym, p]) => holdingRow(sym, p)))
      : el('div', { class: 'list' }, emptyState('Dein Depot ist leer', 'Kaufe deinen ersten Wert über die Startseite oder die Suche.',
        el('a', { class: 'btn btn-secondary', href: '#/suche' }, icon('search', { size: 18 }), 'Wert suchen'))),
  );

  const sections = [el('h1', { class: 'page-title', text: 'Depot' }), summary, posList];

  // ---------- Pro-Bereich ----------
  let allocCard = null;
  let cmp = null;
  if (pro) {
    allocCard = el('section', { class: 'card' });
    cmp = comparisonCard(g);
    disposers.push(cmp.destroy);
    const orders = openOrders(g);
    const ordersCard = el('section', { class: 'card' },
      el('h2', { class: 'card-title' }, labelInfo('Offene Orders', 'order')),
      orders.length
        ? el('div', { class: 'order-list' }, orders.map((o) => orderItem(o)))
        : el('p', { class: 'muted', text: 'Keine offenen Orders. Limit-Orders und Stop-Loss legst du auf der Detailseite eines Wertes an.' }),
    );
    const closed = g.orders.filter((o) => o.status === 'failed').slice(-5).reverse();
    if (closed.length) {
      addKids(ordersCard, el('h3', { class: 'small-title', text: 'Nicht ausgeführt' }),
        el('ul', { class: 'plain-list' }, closed.map((o) => el('li', { class: 'muted small', text: `${displaySym(o.sym)}: ${o.error || 'Fehler'} (${fmtStamp(o.closedAt, { seconds: false })})` }))));
    }
    sections.push(el('div', { class: 'pro-grid' }, allocCard, cmp.node), ordersCard, transactionsCard(g));
  }

  function renderAlloc() {
    if (!allocCard) return;
    const v = valuation(g);
    const held = Object.entries(g.positions).map(([sym, p]) => ({ sym, p, value: p.qty * (api.getQuote(sym)?.price ?? p.cost / p.qty) }))
      .sort((a, b) => b.value - a.value);
    const named = held.slice(0, held.length > SLOT_COUNT ? SLOT_COUNT - 1 : SLOT_COUNT);
    const rest = held.slice(named.length);
    // Farben folgen dem Wert (nicht dem Rang): jeder Wert behält seinen Farbplatz
    const used = new Set(named.map((h) => g.colorSlots[h.sym]).filter((s) => s >= 1 && s <= SLOT_COUNT));
    const taken = new Set();
    for (const h of named) {
      let slot = g.colorSlots[h.sym];
      if (!(slot >= 1 && slot <= SLOT_COUNT) || taken.has(slot)) {
        slot = [1, 2, 3, 4, 5, 6].find((s) => !taken.has(s) && !used.has(s)) || [1, 2, 3, 4, 5, 6].find((s) => !taken.has(s));
        g.colorSlots[h.sym] = slot;
      }
      taken.add(slot);
    }
    const parts = named.map((h) => ({ name: displaySym(h.sym), sub: h.p.name, value: h.value, color: `var(--series-${g.colorSlots[h.sym]})` }));
    if (rest.length) parts.push({ name: 'Weitere', sub: `${rest.length} Werte`, value: rest.reduce((s, h) => s + h.value, 0), color: 'var(--series-7)' });
    parts.push({ name: 'Bargeld', sub: '', value: v.cash, color: 'var(--neutral-fill)' });
    setKids(allocCard, 
      el('h2', { class: 'card-title' }, labelInfo('Depot-Aufteilung', 'aufteilung')),
      held.length ? allocationBar(parts) : el('p', { class: 'muted', text: 'Noch alles in Bargeld. Sobald du kaufst, siehst du hier die Aufteilung.' }),
    );
  }

  addKids(root, ...sections);
  renderSummary();
  renderAlloc();

  return {
    onQuotes: () => {
      renderSummary();
      renderAlloc();
      cmp?.update();
    },
    onHistory: () => cmp?.update(),
    destroy: () => disposers.forEach((f) => f()),
  };
}

function holdingRow(sym, p) {
  const s = positionStats(sym, p);
  return el('a', { class: 'h-row', href: `#/aktie/${encodeURIComponent(sym)}`, dataset: { watch: sym } },
    avatar(sym, p.type),
    el('div', { class: 'h-name' }, el('div', { class: 'row-title', text: p.name }), el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: displaySym(sym) }), qNode('span', sym, 'stamp', { class: 'stamp' }))),
    el('div', { class: 'h-meta num' }, `${qtyText(sym, p.qty)} · Ø ${fmtPrice(s.avg)} → `, qNode('span', sym, 'price')),
    el('div', { class: 'h-qty r num' }, isCrypto(sym) ? qtyText(sym, p.qty) : fmtQty(p.qty)),
    el('div', { class: 'h-avg r num' }, fmtPrice(s.avg)),
    el('div', { class: 'h-price r num' }, qNode('span', sym, 'price')),
    qNode('div', sym, 'posval', { class: 'h-val r num strong', dataset: { qty: p.qty } }),
    el('div', { class: 'h-pnl r' },
      qNode('div', sym, 'pospnlabs', { dataset: { qty: p.qty, cost: p.cost } }),
      qNode('div', sym, 'pospnl', { dataset: { qty: p.qty, cost: p.cost } })),
  );
}

function comparisonCard(g) {
  const host = el('div', { class: 'chart-host' });
  const head = el('div', { class: 'cmp-head' });
  const msg = el('p', { class: 'muted small' });
  const node = el('section', { class: 'card' },
    el('h2', { class: 'card-title' }, labelInfo('Du gegen den S&P 500', 'sp500')),
    head, host, msg,
  );
  const chart = new LineChart(host, { height: 200, label: 'Performance im Vergleich zum S&P 500' });
  function update() {
    const start = g.spyStart?.price;
    const pts = g.history.filter((p) => p.spy > 0 || p === g.history[0]);
    const v = valuation(g);
    const spyQ = api.getQuote('SPY');
    const me = g.history.map((p) => ({ t: p.t, v: p.v / g.startCapital - 1 }));
    const spy = start ? g.history.filter((p) => p.spy > 0).map((p) => ({ t: p.t, v: p.spy / start - 1 })) : [];
    if (start) spy.unshift({ t: g.history[0].t, v: 0 });
    const live = !v.missing.length && Object.keys(g.positions).every((s) => !api.getQuote(s)?.restored);
    if (live) me.push({ t: Date.now(), v: v.total / g.startCapital - 1 });
    if (start && spyQ && !spyQ.restored) spy.push({ t: Date.now(), v: spyQ.price / start - 1 });
    const myPct = me.at(-1)?.v ?? 0;
    const spyPct = spy.at(-1)?.v;
    setKids(head, 
      el('div', { class: 'legend' },
        el('span', { class: 'lg' }, el('span', { class: 'line-key', style: { background: 'var(--series-1)' } }), 'Du ', el('strong', { class: `tone-${toneOf(myPct, 0.00005)}`, text: fmtPct(myPct) })),
        el('span', { class: 'lg' }, el('span', { class: 'line-key', style: { background: 'var(--series-2)' } }), 'S&P 500 (SPY) ', el('strong', { class: `tone-${toneOf(spyPct, 0.00005)}`, text: spyPct == null ? '–' : fmtPct(spyPct) })),
      ),
    );
    if (spyPct != null) {
      const diff = (myPct - spyPct) * 100;
      msg.textContent = Math.abs(diff) < 0.005
        ? 'Du liegst gleichauf mit dem Markt.'
        : `Du liegst ${Math.abs(diff).toFixed(2).replace('.', ',')} Prozentpunkte ${diff > 0 ? 'vor' : 'hinter'} dem S&P 500 – gemessen seit Spielstart (${fmtDate(g.createdAt)}).`;
    } else {
      msg.textContent = 'Der Vergleich startet, sobald ein SPY-Kurs geladen ist.';
    }
    const enough = me.length >= 2 && me.at(-1).t - me[0].t > 60e3;
    host.hidden = !enough;
    if (!enough) {
      msg.textContent += ' Der Verlauf entsteht, während du spielst.';
      return;
    }
    const span = me.at(-1).t - me[0].t;
    const sameDay = berlinDayKey(me[0].t) === berlinDayKey(me.at(-1).t);
    chart.setData({
      series: [
        { name: 'Du', color: '--series-1', points: me },
        ...(spy.length >= 2 ? [{ name: 'S&P 500', color: '--series-2', points: spy }] : []),
      ],
      xMode: 'time',
      baseline: { v: 0, label: 'Start' },
      fmtValue: (x) => fmtPct(x),
      fmtAxis: (x) => fmtPct(x, { decimals: 1 }),
      fmtTick: (t) => (sameDay || span < 2 * 864e5 ? fmtClock(t, false) : fmtDate(t, { day: '2-digit', month: '2-digit' })),
      fmtTime: (t) => `${fmtDateTime(t)} Uhr`,
      area: false,
    });
    void pts;
  }
  update();
  return { node, update, destroy: () => chart.destroy() };
}

function transactionsCard(g) {
  const list = g.transactions.slice().reverse();
  let shown = 20;
  const box = el('div', { class: 'tx-list' });
  const more = el('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Mehr anzeigen');
  function render() {
    setKids(box, ...list.slice(0, shown).map((t) => el('div', { class: 'tx' },
      el('span', { class: `badge badge-${t.side}`, text: t.side === 'buy' ? 'Kauf' : 'Verkauf' }),
      el('div', { class: 'tx-main' },
        el('div', {}, el('strong', { text: displaySym(t.sym) }), el('span', { class: 'muted', text: ` · ${qtyText(t.sym, t.qty)} zu ${fmtPrice(t.price)}` })),
        el('div', { class: 'muted small', text: `${fmtDateTime(t.t)} Uhr${t.kind !== 'market' ? ` · ${t.kind === 'limit' ? 'Limit' : 'Stop-Loss'}` : ''}${t.fee ? ` · Gebühr ${fmtMoney(t.fee)}` : ''}` }),
      ),
      el('div', { class: 'tx-end r' },
        el('div', { class: 'num', text: `${t.side === 'buy' ? '−' : '+'}${fmtMoney(t.total)}` }),
        t.pnl != null ? el('div', { class: `small num tone-${toneOf(t.pnl, 0.005)}`, text: `G/V ${fmtMoney(t.pnl, { sign: true })}` }) : null,
      ),
    )));
    more.hidden = list.length <= shown;
  }
  more.addEventListener('click', () => { shown += 30; render(); });
  render();
  return el('section', { class: 'card' },
    el('h2', { class: 'card-title', text: 'Transaktionen' }),
    list.length ? box : el('p', { class: 'muted', text: 'Noch keine Käufe oder Verkäufe.' }),
    list.length ? more : null,
  );
}

function stat(k, v) {
  return el('div', { class: 'stat' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v));
}
function statBig(k, v) {
  return el('div', { class: 'stat stat-big' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v));
}
