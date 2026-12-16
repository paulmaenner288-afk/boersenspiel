// Depot: Übersicht, Verlauf mit Zeiträumen, Positionen, Kennzahlen, Aufteilung nach Art,
// Vergleich mit Indizes. Pro zusätzlich: Aufteilung nach Werten, Orders, Transaktionen.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtQty, fmtStamp, fmtDate, fmtDateTime, fmtClock, toneOf, setKids, addKids } from '../util.js';
import { game, prefs, setPrefs, setBenchStart } from '../store.js';
import { valuation, positionStats, openOrders, reservedCash, taxIfSoldNow } from '../trade.js';
import { LineChart, allocationRing, tint, TINT_COUNT } from '../charts.js';
import * as api from '../api.js';
import * as market from '../market.js';
import { avatar, labelInfo, emptyState, qNode, segmented, levRow } from '../ui.js';
import { orderItem } from './stock.js';
import { displaySym, isCrypto, unitOf, BENCHMARKS } from '../symbols.js';
import * as stats from '../stats.js';
import { levState } from '../lev.js';
import { taxOverview, taxYear, taxRates } from '../tax.js';
import { tradeTitle } from '../marks.js';

const MIN_SPAN = 15 * 60e3; // Charts erst ab 15 Minuten Verlauf – vorher sagen sie nichts aus
const MAX_KIDS = 8; // Positionen pro Art im Ring (der Rest als „Weitere“)

// „3,5 Stk.“ bzw. „0,0015 BTC“
const qtyText = (sym, q) => `${fmtQty(q)} ${isCrypto(sym) ? unitOf(sym) : 'Stk.'}`;

// Kategorien mit kräftigen, gut unterscheidbaren Farben (auch Bargeld farbig)
export const CATS = [
  { id: 'stock', name: 'Aktien', color: 'var(--cat-stock)' },
  { id: 'etf', name: 'ETFs', color: 'var(--cat-etf)' },
  { id: 'crypto', name: 'Krypto', color: 'var(--cat-crypto)' },
  { id: 'lev', name: 'Hebel & Short', color: 'var(--cat-lev)' },
  { id: 'cash', name: 'Bargeld', color: 'var(--cat-cash)' },
];

// Aufteilung für den Ring: jede Art ist ein Abschnitt, unterteilt in ihre Positionen. Die Farbabstufung
// folgt dem Wert (fester Platz pro Wert), nicht dem Rang – sie bleibt gleich, wenn sich die Reihenfolge ändert.
export function typeGroups(g, v) {
  const kids = { stock: [], etf: [], crypto: [], lev: [], cash: [] };
  for (const [sym, p] of Object.entries(g.positions)) {
    const q = api.getQuote(sym);
    const k = p.type === 'etf' ? 'etf' : p.type === 'crypto' ? 'crypto' : 'stock';
    kids[k].push({ id: `${k}:${sym}`, key: sym, name: displaySym(sym), sub: p.name, value: q ? p.qty * q.price : p.cost });
  }
  for (const p of g.lev || []) {
    const q = api.getQuote(p.sym);
    const eq = q ? levState(p, q.price).equity : p.margin;
    kids.lev.push({ id: `lev:${p.id}`, key: p.id, name: `${p.dir === 'short' ? 'Short' : 'Long'} ${p.lev}× ${displaySym(p.sym)}`, sub: p.name, value: Math.max(0, eq) });
  }
  const reserved = Math.min(reservedCash(g), Math.max(0, v.cash));
  const free = Math.max(0, v.cash - reserved);
  kids.cash.push({ id: 'cash:free', key: 'cash', name: reserved > 0 ? 'Frei verfügbar' : 'Bargeld', value: free });
  if (reserved > 0) kids.cash.push({ id: 'cash:res', key: 'cash-res', name: 'Für Orders reserviert', value: reserved });
  g.colorSlots ||= {};
  return CATS.map((c) => {
    let list = kids[c.id].filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
    const n = list.length;
    const sub = c.id === 'cash' ? (reserved > 0 ? `${fmtMoney(reserved)} reserviert` : '') : c.id === 'lev' ? (n === 1 ? '1 Position' : `${n} Positionen`) : n === 1 ? '1 Wert' : `${n} Werte`;
    if (list.length > MAX_KIDS) {
      const rest = list.slice(MAX_KIDS - 1);
      list = [...list.slice(0, MAX_KIDS - 1), { id: `${c.id}:rest`, key: `${c.id}-rest`, name: 'Weitere', sub: `${rest.length} Positionen`, value: rest.reduce((s, x) => s + x.value, 0) }];
    }
    // feste Farbstufe je Wert innerhalb der Kategorie
    const taken = new Set();
    for (const x of list) {
      const k = `t:${x.key}`;
      let slot = g.colorSlots[k];
      if (!(slot >= 0 && slot < TINT_COUNT) || taken.has(slot)) {
        slot = [...Array(TINT_COUNT).keys()].find((i) => !taken.has(i)) ?? 0;
        g.colorSlots[k] = slot;
      }
      taken.add(slot);
      x.color = tint(c.color, slot);
    }
    return { ...c, sub, children: list };
  });
}

// Verlauf des Gesamtvermögens + aktueller Wert als letzter Punkt (mit Anteilen u und Aufladungen d)
export function allPoints(g, v) {
  const pts = g.history.map((p) => ({ t: p.t, v: p.v, u: p.u, d: p.d || 0 }));
  if (!v.missing.length && Date.now() > (pts.at(-1)?.t || 0)) pts.push({ t: Date.now(), v: v.total, u: g.units, d: v.deposits });
  return pts;
}

// Aufladungen als Markierung im Vermögensverlauf
export function depositMarkers(g, pts) {
  return (g.deposits || []).map((d) => ({
    t: d.t, v: stats.valueAt(pts, d.t + 1).v, shape: 'plus', color: '--accent-fill',
    title: 'Aufladung durch Verfasser', lines: [`+${fmtMoney(d.amount)} aufs Bargeld`, 'zählt nicht als Gewinn', `${fmtDateTime(d.t)} Uhr`],
  }));
}

// Achsenbeschriftung passend zur Spanne
function tickFmt(span) {
  return (t) => (span < 2 * 864e5 ? fmtClock(t, false) : span < 400 * 864e5 ? fmtDate(t, { day: '2-digit', month: '2-digit' }) : fmtDate(t, { month: 'short', year: '2-digit' }));
}

function changeNode(c, { pct = true } = {}) {
  if (!c) return el('span', { text: '–' });
  const tone = toneOf(c.abs, 0.005);
  return el('span', { class: `tone-${tone}`, text: `${fmtMoney(c.abs, { sign: true })}${pct ? ` (${fmtPct(c.pct)})` : ''}` });
}

export function render(root) {
  const g = game;
  const pro = prefs.pro;
  const disposers = [];

  // ---------- Übersicht ----------
  const summary = el('section', { class: 'card' });
  function renderSummary(v) {
    const rs = stats.realizedStats(g.transactions);
    const fees = g.transactions.reduce((s, t) => s + (t.fee || 0), 0);
    const taxOn = !!g.rules.tax?.enabled;
    const taxNow = taxOn ? taxIfSoldNow(g) : null;
    setKids(summary,
      el('div', { class: 'stats stats-4' },
        statBig(labelInfo('Gesamtvermögen', 'vermoegen'), fmtMoney(v.total)),
        statBig('Depotwert', fmtMoney(v.value)),
        statBig(labelInfo('Bargeld', 'bargeld'), fmtMoney(v.cash)),
        statBig(labelInfo('Gewinn/Verlust', 'gv'), el('span', { class: `tone-${toneOf(v.pnl, 0.005)}`, text: `${fmtMoney(v.pnl, { sign: true })} (${fmtPct(v.pnlPct)})` })),
      ),
      el('div', { class: 'stats stats-4 sub-stats' },
        stat(labelInfo('Seit Spielstart', v.deposits ? 'aufladung' : 'gv'), el('span', { class: `tone-${toneOf(v.totalPnl, 0.005)}`, text: `${fmtMoney(v.totalPnl, { sign: true })} (${fmtPct(v.totalPnlPct)})` })),
        v.lev.count ? stat(labelInfo('Hebel & Short', 'hebel'), el('span', {}, fmtMoney(Math.max(0, v.lev.equity)), ' ', el('span', { class: `small tone-${toneOf(v.lev.pnl, 0.005)}`, text: fmtMoney(v.lev.pnl, { sign: true }) }))) : null,
        v.deposits ? stat(labelInfo('Aufladungen', 'aufladung'), `+${fmtMoney(v.deposits)}`) : null,
        stat(labelInfo('Realisiert', 'realisiert'), el('span', { class: `tone-${toneOf(rs.realized, 0.005)}`, text: fmtMoney(rs.realized, { sign: true }) })),
        taxOn ? stat(labelInfo('Realisiert nach Steuer', 'abgeltungsteuer'), el('span', { class: `tone-${toneOf(rs.realized - rs.tax, 0.005)}`, text: fmtMoney(rs.realized - rs.tax, { sign: true }) })) : null,
        taxOn && taxNow != null && !v.missing.length ? stat(labelInfo('Nach Steuern (wenn du jetzt alles verkaufst)', 'abgeltungsteuer'), fmtMoney(v.total - taxNow)) : null,
        pro ? stat('Bezahlte Gebühren', fmtMoney(fees)) : null,
        pro ? stat('Eingesetzt (offen)', fmtMoney(v.cost)) : null,
      ),
      v.missing.length ? el('p', { class: 'muted small', text: `Für ${v.missing.map(displaySym).join(', ')} fehlt noch ein Kurs – dort zählt bis dahin der Kaufwert.` }) : null,
    );
  }

  // ---------- Verlauf mit Zeiträumen ----------
  let period = stats.PERIODS.some((p) => p.key === prefs.depotPeriod) ? prefs.depotPeriod : 'start';
  const histSum = el('div', { class: 'chart-summary' });
  const histHost = el('div', { class: 'chart-host' });
  const histMsg = el('p', { class: 'muted small' });
  const histCard = el('section', { class: 'card chart-card' },
    el('h2', { class: 'card-title' }, labelInfo('Verlauf deines Vermögens', 'verlauf')),
    el('div', { class: 'chart-head' },
      segmented(stats.PERIODS.map((p) => ({ value: p.key, label: p.label })), period, (k) => {
        period = k;
        setPrefs({ depotPeriod: k }, { silent: true });
        renderHist(valuation(g));
      }, { label: 'Zeitraum' }),
    ),
    histSum, histHost, histMsg,
  );
  const histChart = new LineChart(histHost, { height: 200, label: 'Verlauf deines Gesamtvermögens' });
  disposers.push(() => histChart.destroy());

  function renderHist(v) {
    const pts = allPoints(g, v);
    const now = Date.now();
    const per = stats.PERIODS.find((p) => p.key === period);
    const from = stats.periodStart(period, now, g.createdAt);
    const ch = stats.changeSince(pts, pts.at(-1), from);
    const ref = stats.valueAt(pts, from);
    const series = [{ t: from, v: ref.v }, ...pts.filter((p) => p.t > from)];
    const younger = period !== 'start' && from === g.createdAt;
    const label = younger ? 'seit Spielstart' : period === 'heute' ? 'heute (seit 0:00 Uhr)' : per.text;
    const tone = toneOf(ch.abs, 0.005);
    histSum.className = `chart-summary tone-${tone}`;
    histSum.textContent = `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtMoney(ch.abs, { sign: true })} (${fmtPct(ch.pct)}) ${label}`.trim();
    const enough = series.length >= 2 && series.at(-1).t - series[0].t >= MIN_SPAN;
    histHost.hidden = !enough;
    histMsg.textContent = enough
      ? 'Gespeichert wird alle 5 Minuten, solange die App geöffnet ist (ältere Tage stündlich bzw. täglich).'
      : 'Dein Verlauf entsteht, während du spielst: Die App speichert dein Gesamtvermögen alle 5 Minuten, solange sie geöffnet ist.';
    if (!enough) return;
    const span = series.at(-1).t - series[0].t;
    histChart.setData({
      series: [{ name: 'Gesamtvermögen', color: tone === 'down' ? '--down' : '--up', points: series }],
      xMode: 'time',
      baseline: { v: ref.v, label: 'Beginn' },
      fmtValue: (x) => fmtMoney(x),
      fmtAxis: (x) => fmtMoney(x, { decimals: 0 }),
      fmtTick: tickFmt(span),
      fmtTime: (t) => `${fmtDateTime(t)} Uhr`,
      markers: depositMarkers(g, pts),
    });
  }

  // ---------- Positionen ----------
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
  // ---------- Hebel & Short ----------
  const levList = (g.lev || []).length
    ? el('section', {},
      el('div', { class: 'section-head' }, labelInfo('Hebel & Short', 'hebel', 'h2')),
      el('div', { class: 'list' }, g.lev.map((p) => levRow(p))),
      el('p', { class: 'muted small source-note', text: 'Wert = dein Einsatz plus Gewinn bzw. minus Verlust und Finanzierungskosten. Prozent beziehen sich auf den Einsatz.' }))
    : null;

  // ---------- Kennzahlen ----------
  const kpiCard = el('section', { class: 'card' });
  function renderKpis(v) {
    const pts = allPoints(g, v);
    const now = Date.now();
    const nowP = pts.at(-1);
    const chg = (key) => stats.changeSince(pts, nowP, stats.periodStart(key, now, g.createdAt));
    const dd = stats.drawdown(pts);
    const ps = stats.positionsSummary(Object.entries(g.positions).map(([sym, p]) => {
      const q = api.getQuote(sym);
      return { sym, name: p.name, type: p.type, cost: p.cost, value: q ? p.qty * q.price : null };
    }));
    const rs = stats.realizedStats(g.transactions);
    const posText = (x) => (x
      ? el('span', {}, el('strong', { text: displaySym(x.sym) }), ' ', el('span', { class: `tone-${toneOf(x.pnl, 0.005)}`, text: fmtPct(x.pnlPct) }))
      : '–');
    setKids(kpiCard,
      el('h2', { class: 'card-title' }, labelInfo('Kennzahlen', 'kennzahlen')),
      el('div', { class: 'stats kpi-grid' },
        kpi('Heute', changeNode(chg('heute'))),
        kpi('7 Tage', changeNode(chg('woche'))),
        kpi('30 Tage', changeNode(chg('monat'))),
        kpi(labelInfo('Höchststand', 'hoechststand'), dd.peak != null ? fmtMoney(dd.peak) : '–', dd.peakT ? `am ${fmtDate(dd.peakT)}` : ''),
        kpi(labelInfo('Größter Rückgang', 'drawdown'), dd.maxDD > 0.00005 ? el('span', { class: 'tone-down', text: `−${fmtPct(dd.maxDD, { sign: false })}` }) : 'bisher keiner',
          dd.maxDD > 0.00005 ? `${fmtMoney(dd.ddPeak, { decimals: 0 })} → ${fmtMoney(dd.ddLow, { decimals: 0 })}` : ''),
        kpi('Abstand zum Hoch', dd.current > 0.00005 ? `−${fmtPct(dd.current, { sign: false })}` : 'auf dem Höchststand'),
        kpi('Bester Wert', posText(ps.best), ps.best ? fmtMoney(ps.best.pnl, { sign: true }) : ''),
        kpi('Schwächster Wert', posText(ps.worst), ps.worst ? fmtMoney(ps.worst.pnl, { sign: true }) : ''),
        kpi('Im Plus', ps.count ? `${ps.winners} von ${ps.count}` : '–', ps.count ? `${fmtPct(ps.winners / ps.count, { sign: false, decimals: 0 })}${ps.losers ? ` · ${ps.losers} im Minus` : ''}` : 'noch keine Werte'),
        kpi(labelInfo('Realisiert', 'realisiert'), changeNode({ abs: rs.realized }, { pct: false }), g.rules.tax?.enabled ? `vor Steuer · Steuer ${fmtMoney(rs.tax)}` : 'aus Verkäufen'),
        kpi(labelInfo('Offen', 'realisiert'), changeNode({ abs: v.pnl }, { pct: false }), 'Buchgewinn im Depot'),
        kpi(labelInfo('Trefferquote', 'trefferquote'), rs.sells ? fmtPct(rs.hitRate, { sign: false, decimals: 0 }) : '–',
          rs.sells ? `${rs.wins} von ${rs.sells} Verkäufen mit Gewinn` : 'noch keine Verkäufe'),
      ),
      el('p', { class: 'muted small', text: `Veränderungen, Höchststand und Rückgang berechnet die App aus deinem gespeicherten Verlauf.${g.deposits?.length ? ' Aufladungen durch den Verfasser rechnet sie heraus – sie zählen nicht als Gewinn.' : ''}` }),
    );
  }

  // ---------- Aufteilung (Ring) ----------
  const typeRing = allocationRing({ label: 'Aufteilung deines Vermögens', centerTitle: 'Gesamtvermögen' });
  const typeCard = el('section', { class: 'card ring-card' },
    el('h2', { class: 'card-title' }, labelInfo('Aufteilung', 'aufteilung')),
    typeRing.node);
  function renderTypeAlloc(v) {
    typeRing.update(typeGroups(g, v));
  }

  // ---------- Kapitalertragsteuer ----------
  const taxCard = el('section', { class: 'card tax-card' });
  function renderTax(v) {
    const on = !!g.rules.tax?.enabled;
    const years = Object.keys(g.taxYears || {}).sort();
    taxCard.hidden = !on && !years.length;
    if (taxCard.hidden) return;
    const ov = taxOverview(g.taxYears, g.rules.tax);
    const y = taxYear(Date.now());
    const cur = ov.years[y] || null;
    const led = g.taxYears?.[y] || { stock: 0, other: 0, crypto: 0, free: 0 };
    const r = taxRates(g.rules.tax.church);
    const taxNow = on ? taxIfSoldNow(g) : null;
    setKids(taxCard,
      el('h2', { class: 'card-title' }, labelInfo(`Steuer ${y}`, 'abgeltungsteuer')),
      on ? null : el('p', { class: 'notice notice-info', text: 'Die Kapitalertragsteuer ist gerade ausgeschaltet (Einstellungen → Spielregeln). Hier siehst du, was bisher gebucht wurde.' }),
      el('div', { class: 'stats tax-grid' },
        stat(labelInfo('Gewinne Aktien', 'verlusttopf'), money(led.stock)),
        stat(labelInfo('Gewinne Sonstige', 'verlusttopf'), money(led.other), 'ETFs (nach Teilfreistellung), Hebel & Short'),
        stat(labelInfo('Krypto (unter 1 Jahr)', 'krypto-steuer'), money(led.crypto)),
        stat(labelInfo('Sparerpauschbetrag', 'sparerpauschbetrag'), `${fmtMoney(cur?.allowanceUsed || 0)} von ${fmtMoney(g.rules.tax.allowance, { decimals: 0 })}`, 'genutzt'),
        stat('Abgeltungsteuer', fmtMoney(cur?.kap || 0), `${fmtPct(r.kap, { sign: false, decimals: 2 })}`),
        stat(labelInfo('Solidaritätszuschlag', 'solidaritaetszuschlag'), fmtMoney(cur?.soli || 0)),
        g.rules.tax.church ? stat(labelInfo('Kirchensteuer', 'kirchensteuer'), fmtMoney(cur?.kist || 0), `${g.rules.tax.church} %`) : null,
        stat('Krypto-Steuer', fmtMoney(cur?.cryptoTax || 0), cur?.cryptoGain > 0 && cur.cryptoGain < 1000 ? 'Gewinn unter 1.000 € – steuerfrei (Freigrenze)' : `persönlicher Satz ${g.rules.tax.cryptoRate} %`),
        stat('Gezahlt', el('strong', { text: fmtMoney(g.taxYears?.[y]?.paid || 0) })),
        led.free > 0.004 ? stat('Steuerfrei (Krypto über 1 Jahr)', fmtMoney(led.free)) : null,
      ),
      cur && (cur.carryOut.stock || cur.carryOut.other || cur.carryOut.crypto)
        ? el('p', { class: 'muted small', text: `Verlustvortrag ins nächste Jahr: ${[cur.carryOut.stock ? `Aktien ${fmtMoney(cur.carryOut.stock)}` : '', cur.carryOut.other ? `Sonstige ${fmtMoney(cur.carryOut.other)}` : '', cur.carryOut.crypto ? `Krypto ${fmtMoney(cur.carryOut.crypto)}` : ''].filter(Boolean).join(' · ')}` })
        : null,
      on && taxNow != null && !v.missing.length
        ? el('p', { class: 'tax-now' }, el('span', { text: taxNow > 0.004 ? `Verkaufst du jetzt alles, fielen etwa ${fmtMoney(taxNow)} Steuer an.` : taxNow < -0.004 ? `Verkaufst du jetzt alles, bekämst du etwa ${fmtMoney(-taxNow)} Steuer zurück.` : 'Verkaufst du jetzt alles, fiele keine weitere Steuer an.' }),
          el('span', { class: 'muted', text: ` Vermögen nach Steuern: ${fmtMoney(v.total - taxNow)}` }))
        : null,
      years.filter((x) => x !== y).length
        ? el('details', { class: 'tax-years' }, el('summary', { text: 'Frühere Jahre' }),
          el('ul', { class: 'plain-list' }, years.filter((x) => x !== y).reverse().map((x) => el('li', { class: 'small', text: `${x}: gezahlt ${fmtMoney(g.taxYears[x].paid || 0)} · Gewinne Aktien ${fmtMoney(g.taxYears[x].stock)}, Sonstige ${fmtMoney(g.taxYears[x].other)}, Krypto ${fmtMoney(g.taxYears[x].crypto)}` }))))
        : null,
      el('p', { class: 'muted small', text: 'Vereinfacht nach deutschem Recht: Dollar-Beträge zählen 1:1 wie Euro, keine Vorabpauschale und keine Dividenden. Die Steuer wird bei jedem Verkauf sofort abgezogen bzw. erstattet – wie bei einer deutschen Bank.' }),
    );
  }

  // ---------- Vergleich mit Indizes ----------
  const cmp = comparisonCard(g);
  disposers.push(cmp.destroy);

  const sections = [
    el('h1', { class: 'page-title', text: 'Depot' }),
    summary,
    histCard,
    posList,
    levList,
    el('div', { class: 'pro-grid' }, el('div', { class: 'stack-col' }, typeCard, taxCard), el('div', { class: 'stack-col' }, kpiCard, cmp.node)),
  ];

  // ---------- Pro-Bereich ----------
  if (pro) {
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
    sections.push(ordersCard);
  }
  sections.push(transactionsCard(g, { limit: pro ? 20 : 10 }));

  addKids(root, ...sections);

  function renderAll() {
    const v = valuation(g);
    renderSummary(v);
    renderHist(v);
    renderKpis(v);
    renderTypeAlloc(v);
    renderTax(v);
    cmp.update();
  }
  renderAll();

  // Neue Kurse kommen (bei Krypto) mehrmals pro Sekunde – höchstens einmal pro Sekunde neu zeichnen
  let pending = null;
  const refresh = () => {
    if (pending) return;
    pending = setTimeout(() => { pending = null; renderAll(); }, 1000);
  };
  disposers.push(() => clearTimeout(pending));

  return {
    onQuotes: refresh,
    onHistory: refresh,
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

// Vergleich mit einem wählbaren Index (über den ETF, der ihn abbildet) oder Bitcoin.
function comparisonCard(g) {
  let sel = BENCHMARKS.some((b) => b.sym === prefs.bench) ? prefs.bench : 'SPY';
  const title = el('h2', { class: 'card-title' });
  const chips = el('div', { class: 'chips chips-small bench-chips', role: 'group', 'aria-label': 'Vergleichen mit' });
  for (const b of BENCHMARKS) {
    const c = el('button', {
      class: 'chip', type: 'button', 'aria-pressed': String(b.sym === sel), title: `${b.name} (${b.via})`,
      onclick: () => {
        sel = b.sym;
        setPrefs({ bench: sel }, { silent: true });
        chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
        update();
      },
    }, b.name);
    addKids(chips, c);
  }
  const head = el('div', { class: 'cmp-head' });
  const host = el('div', { class: 'chart-host' });
  const msg = el('p', { class: 'cmp-msg' });
  const note = el('p', { class: 'muted small cmp-note' });
  const node = el('section', { class: 'card' }, title, chips, msg, head, host, note);
  const chart = new LineChart(host, { height: 220, label: 'Deine Entwicklung im Vergleich zum Index' });

  const startOf = (sym) => g.bench?.[sym] || (sym === 'SPY' && g.spyStart ? { ...g.spyStart, src: 'start' } : null);
  const loading = new Set();
  const errors = new Map();

  // Kursverlauf des Index seit Spielstart von Twelve Data (gleicher Zwischenspeicher wie die Kurscharts).
  // Ohne Twelve-Data-Schlüssel: nur die selbst aufgezeichneten Kurse.
  const histLoading = new Set();
  const histTried = new Map();
  const histFailed = new Set();
  function benchBars(sym, from) {
    if (!api.hasTwelve() || histFailed.has(sym)) return null;
    const now = Date.now();
    const range = stats.compareRange(from, now, { crypto: isCrypto(sym), sameSession: market.nyParts(from).key === market.nyParts(now).key });
    const key = `${sym}|${range}`;
    if (!histLoading.has(key) && !(now - (histTried.get(key) || 0) < 10 * 60e3)) {
      histTried.set(key, now);
      histLoading.add(key);
      api.fetchHistory(sym, range)
        .catch((e) => { if (e.code === 'nodata' || e.code === 'forbidden') histFailed.add(sym); })
        .finally(() => { histLoading.delete(key); if (sel === sym) update(); });
    }
    return api.cachedHistory(sym, range)?.points || null;
  }

  // Startkurs zum Spielstart nachladen (1 Abruf bei Twelve Data), falls er fehlt oder erst später
  // aufgezeichnet wurde (z. B. weil damals noch kein Twelve-Data-Schlüssel hinterlegt war)
  async function ensureStart(sym) {
    const s = startOf(sym);
    if ((s && s.t - g.createdAt < 15 * 60e3) || loading.has(sym) || errors.has(sym)) return;
    if (Date.now() - g.createdAt < 15 * 60e3 || !api.hasTwelve() || api.priceAtFailed(sym)) return; // kommt mit dem nächsten Kurs
    loading.add(sym);
    try {
      setBenchStart(sym, await api.fetchPriceAt(sym, g.createdAt));
    } catch (e) {
      errors.set(sym, e);
      if (e.code === 'limit' || e.code === 'network' || e.code === 'offline') setTimeout(() => errors.delete(sym), 60e3);
    } finally {
      loading.delete(sym);
      if (sel === sym) update();
    }
  }

  function update() {
    const b = BENCHMARKS.find((x) => x.sym === sel);
    setKids(title, labelInfo(`Du gegen ${b.name}`, 'vergleich'));
    ensureStart(sel);
    const start = startOf(sel);
    const q = api.getQuote(sel);
    if ((!q || q.restored) && !api.isFetching(sel)) api.fetchQuote(sel, { priority: 15 }).catch(() => {});
    const benchNow = q && !q.restored ? q.price : null;
    const v = valuation(g);
    const pts = allPoints(g, v);
    if (!start || !benchNow || v.missing.length) {
      host.hidden = true;
      setKids(head);
      setKids(note);
      msg.textContent = loading.has(sel)
        ? `Lade den Kurs von ${b.name} zum Spielstart …`
        : !start
          ? `Der Vergleich mit ${b.dat} startet, sobald ein aktueller Kurs geladen ist${errors.has(sel) ? ` (${errors.get(sel).message})` : ''}.`
          : `Aktueller Kurs von ${b.name} wird geladen …`;
      return;
    }
    const c = stats.compareToBenchmark(pts, start, benchNow);
    const fromGameStart = start.t - g.createdAt < 15 * 60e3;
    const sinceText = fromGameStart ? `seit Spielstart (${fmtDate(g.createdAt)})` : `seit ${fmtDateTime(c.since)} Uhr – ab da zeichnet die App diesen Vergleich auf`;
    setKids(head,
      el('div', { class: 'legend' },
        el('span', { class: 'lg' }, el('span', { class: 'line-key', style: { background: 'var(--series-1)' } }), 'Du ', el('strong', { class: `tone-${toneOf(c.myPct, 0.00005)}`, text: fmtPct(c.myPct) })),
        el('span', { class: 'lg' }, el('span', { class: 'line-key', style: { background: 'var(--series-2)' } }), `${b.name} (${b.via}) `, el('strong', { class: `tone-${toneOf(c.benchPct, 0.00005)}`, text: fmtPct(c.benchPct) })),
      ),
    );
    msg.textContent = Math.abs(c.diffPts) < 0.005
      ? `Du liegst gleichauf mit ${b.dat} – gemessen ${sinceText}.`
      : `Du liegst ${stats.fmtPts(c.diffPts)} Prozentpunkte ${c.diffPts > 0 ? 'vor' : 'hinter'} ${b.dat} – gemessen ${sinceText}.`;
    const bars = benchBars(sel, start.t);
    const benchPts = bars
      ? bars.map((p) => ({ t: p.t, price: p.v }))
      : g.history.map((p) => ({ t: p.t, price: p.b?.[sel] ?? (sel === 'SPY' ? p.spy : null) }));
    const s = stats.benchmarkSeries(pts, start, benchPts, benchNow, Date.now());
    const enough = s.me.length >= 2 && s.me.at(-1).t - s.me[0].t >= MIN_SPAN;
    host.hidden = !enough;
    setKids(note, enough ? `${b.name}: ${bars ? `Kursverlauf von Twelve Data${isCrypto(sel) ? ' (Coinbase)' : ` über ${b.via}`}` : 'von der App aufgezeichnete Kurse'} · Du: dein Gesamtvermögen, aufgezeichnet alle 5 Minuten, solange die App geöffnet ist.` : '');
    if (!enough) {
      msg.textContent += ' Das Diagramm erscheint, sobald dein Spiel 15 Minuten alt ist.';
      return;
    }
    const span = s.me.at(-1).t - s.me[0].t;
    chart.setData({
      series: [
        { name: 'Du', color: '--series-1', points: s.me },
        ...(s.bench.length >= 2 ? [{ name: b.name, color: '--series-2', points: s.bench }] : []),
      ],
      xMode: 'time',
      baseline: { v: 0, label: 'Start' },
      fmtValue: (x) => fmtPct(x),
      fmtAxis: (x) => fmtPct(x, { decimals: 1 }),
      fmtTick: tickFmt(span),
      fmtTime: (t) => `${fmtDateTime(t)} Uhr`,
      area: false,
    });
  }
  return { node, update, destroy: () => chart.destroy() };
}

// Verlauf aller Buchungen: Käufe, Verkäufe, Hebel/Short, Aufladungen durch den Verfasser – mit Steuer
function transactionsCard(g, { limit = 20 } = {}) {
  const list = [
    ...g.transactions.map((t) => ({ ...t, kindOf: 'tx' })),
    ...(g.deposits || []).map((d) => ({ ...d, kindOf: 'deposit' })),
  ].sort((a, b) => b.t - a.t);
  let shown = limit;
  const box = el('div', { class: 'tx-list' });
  const more = el('button', { class: 'btn btn-secondary btn-small', type: 'button' }, 'Mehr anzeigen');
  const kindText = (t) => (t.kind === 'limit' ? ' · Limit' : t.kind === 'stop' ? ' · Stop-Loss' : t.kind === 'liquidation' ? ' · automatisch geschlossen' : t.reason === 'queued' ? ' · vorgemerkt' : '');
  function row(t) {
    if (t.kindOf === 'deposit') {
      return el('div', { class: 'tx tx-deposit' },
        el('span', { class: 'badge badge-deposit', text: 'Aufladung' }),
        el('div', { class: 'tx-main' }, el('div', {}, el('strong', { text: 'Aufladung durch Verfasser' })), el('div', { class: 'muted small', text: `${fmtDateTime(t.t)} Uhr · zählt nicht als Gewinn` })),
        el('div', { class: 'tx-end r' }, el('div', { class: 'num tone-up', text: `+${fmtMoney(t.amount)}` })));
    }
    const lev = t.side === 'open' || t.side === 'close';
    const badge = lev
      ? el('span', { class: `badge badge-${t.dir}`, text: `${t.side === 'open' ? '' : '✕ '}${t.dir === 'short' ? 'Short' : 'Long'} ${t.lev}×` })
      : el('span', { class: `badge badge-${t.side}`, text: t.side === 'buy' ? 'Kauf' : 'Verkauf' });
    const cash = t.side === 'buy' ? -t.total : t.side === 'open' ? -t.total : t.total;
    return el('div', { class: 'tx' },
      badge,
      el('div', { class: 'tx-main' },
        el('div', {}, el('strong', { text: displaySym(t.sym) }), el('span', { class: 'muted', text: ` · ${lev ? `${tradeTitle(t).replace(/^(Short|Long) \d+× /, '')} · ` : ''}${qtyText(t.sym, t.qty)} zu ${fmtPrice(t.price)}` })),
        el('div', { class: 'muted small', text: `${fmtDateTime(t.t)} Uhr${kindText(t)}${t.fee ? ` · Gebühr ${fmtMoney(t.fee)}` : ''}${t.fin ? ` · Finanzierung ${fmtMoney(t.fin)}` : ''}${t.side === 'open' ? ` · Einsatz ${fmtMoney(t.margin)}` : ''}` }),
      ),
      el('div', { class: 'tx-end r' },
        el('div', { class: 'num', text: `${cash < 0 ? '−' : '+'}${fmtMoney(Math.abs(cash))}` }),
        t.pnl != null ? el('div', { class: `small num tone-${toneOf(t.pnl, 0.005)}`, text: `G/V ${fmtMoney(t.pnl, { sign: true })}` }) : null,
        t.tax ? el('div', { class: 'small num muted', text: t.tax > 0 ? `Steuer −${fmtMoney(t.tax)}` : `Steuer-Erstattung +${fmtMoney(-t.tax)}` }) : null,
      ),
    );
  }
  function render() {
    setKids(box, ...list.slice(0, shown).map(row));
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
function money(x) {
  return el('span', { class: `tone-${toneOf(x, 0.005)}`, text: fmtMoney(x || 0, { sign: true }) });
}

function kpi(k, v, sub = '') {
  return el('div', { class: 'stat' },
    el('div', { class: 'k' }, k),
    el('div', { class: 'v num' }, v ?? '–'),
    sub ? el('div', { class: 'sub muted small', text: sub }) : null,
  );
}
function stat(k, v, sub = '') {
  return el('div', { class: 'stat' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v), sub ? el('div', { class: 'sub muted small', text: sub }) : null);
}
function statBig(k, v) {
  return el('div', { class: 'stat stat-big' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v));
}
