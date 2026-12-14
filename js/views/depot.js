// Depot: Übersicht, Verlauf mit Zeiträumen, Positionen, Kennzahlen, Aufteilung nach Art,
// Vergleich mit Indizes. Pro zusätzlich: Aufteilung nach Werten, Orders, Transaktionen.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtQty, fmtStamp, fmtDate, fmtDateTime, fmtClock, toneOf, setKids, addKids } from '../util.js';
import { game, prefs, setPrefs, setBenchStart } from '../store.js';
import { valuation, positionStats, openOrders } from '../trade.js';
import { LineChart, allocationRing } from '../charts.js';
import * as api from '../api.js';
import * as market from '../market.js';
import { avatar, labelInfo, emptyState, qNode, infoBtn, segmented } from '../ui.js';
import { orderItem } from './stock.js';
import { displaySym, isCrypto, unitOf, BENCHMARKS } from '../symbols.js';
import * as stats from '../stats.js';

const SLOT_COUNT = 6;
const MIN_SPAN = 15 * 60e3; // Charts erst ab 15 Minuten Verlauf – vorher sagen sie nichts aus

// „3,5 Stk.“ bzw. „0,0015 BTC“
const qtyText = (sym, q) => `${fmtQty(q)} ${isCrypto(sym) ? unitOf(sym) : 'Stk.'}`;

// Aufteilung nach Art für das Ring-Diagramm (Farben folgen der Art, nie dem Rang)
export function typeParts(g, v) {
  const a = stats.allocationByType(g.positions, (s) => api.getQuote(s)?.price ?? null, v.cash);
  return [
    { name: 'Aktien', value: a.stock, color: 'var(--series-1)' },
    { name: 'ETFs', value: a.etf, color: 'var(--series-2)' },
    { name: 'Krypto', value: a.crypto, color: 'var(--series-7)' },
    { name: 'Bargeld', value: a.cash, color: 'var(--neutral-fill)' },
  ];
}

// Verlauf des Gesamtvermögens + aktueller Wert als letzter Punkt
function allPoints(g, v) {
  const pts = g.history.map((p) => ({ t: p.t, v: p.v }));
  if (!v.missing.length && Date.now() > (pts.at(-1)?.t || 0)) pts.push({ t: Date.now(), v: v.total });
  return pts;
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
      v.missing.length ? el('p', { class: 'muted small', text: `Für ${v.missing.map(displaySym).join(', ')} fehlt noch ein Kurs – dort zählt bis dahin der Kaufwert.` }) : null,
    );
  }

  // ---------- Verlauf mit Zeiträumen ----------
  let period = stats.PERIODS.some((p) => p.key === prefs.depotPeriod) ? prefs.depotPeriod : 'start';
  const histSum = el('div', { class: 'chart-summary' });
  const histHost = el('div', { class: 'chart-host' });
  const histMsg = el('p', { class: 'muted small' });
  const histCard = el('section', { class: 'card chart-card' },
    el('h2', { class: 'card-title', text: 'Verlauf deines Vermögens' }),
    el('div', { class: 'chart-head' },
      segmented(stats.PERIODS.map((p) => ({ value: p.key, label: p.label })), period, (k) => {
        period = k;
        setPrefs({ depotPeriod: k }, { silent: true });
        renderHist(valuation(g));
      }, { label: 'Zeitraum' }),
      infoBtn('verlauf'),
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
    const ch = stats.changeSince(pts, pts.at(-1).v, from);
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

  // ---------- Kennzahlen ----------
  const kpiCard = el('section', { class: 'card' });
  function renderKpis(v) {
    const pts = allPoints(g, v);
    const now = Date.now();
    const nowV = pts.at(-1).v;
    const chg = (key) => stats.changeSince(pts, nowV, stats.periodStart(key, now, g.createdAt));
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
        kpi(labelInfo('Realisiert', 'realisiert'), changeNode({ abs: rs.realized }, { pct: false }), 'aus Verkäufen'),
        kpi(labelInfo('Offen', 'realisiert'), changeNode({ abs: v.pnl }, { pct: false }), 'Buchgewinn im Depot'),
        kpi(labelInfo('Trefferquote', 'trefferquote'), rs.sells ? fmtPct(rs.hitRate, { sign: false, decimals: 0 }) : '–',
          rs.sells ? `${rs.wins} von ${rs.sells} Verkäufen mit Gewinn` : 'noch keine Verkäufe'),
      ),
      el('p', { class: 'muted small', text: 'Veränderungen, Höchststand und Rückgang berechnet die App aus deinem gespeicherten Verlauf.' }),
    );
  }

  // ---------- Aufteilung nach Art ----------
  const typeRing = allocationRing({ label: 'Aufteilung nach Art', centerTitle: 'Gesamtvermögen' });
  const typeCard = el('section', { class: 'card ring-card' },
    el('h2', { class: 'card-title' }, labelInfo('Aufteilung nach Art', 'aufteilung')),
    typeRing.node);
  function renderTypeAlloc(v) {
    typeRing.update(typeParts(g, v));
  }

  // ---------- Vergleich mit Indizes ----------
  const cmp = comparisonCard(g);
  disposers.push(cmp.destroy);

  const sections = [
    el('h1', { class: 'page-title', text: 'Depot' }),
    summary,
    histCard,
    posList,
    el('div', { class: 'pro-grid' }, kpiCard, el('div', { class: 'stack-col' }, typeCard, cmp.node)),
  ];

  // ---------- Pro-Bereich ----------
  let allocCard = null;
  let allocRing = null;
  const allocEmpty = el('p', { class: 'muted', text: 'Noch alles in Bargeld. Sobald du kaufst, siehst du hier die Aufteilung.' });
  if (pro) {
    allocRing = allocationRing({ label: 'Aufteilung nach Werten', centerTitle: 'Gesamtvermögen' });
    allocCard = el('section', { class: 'card ring-card' },
      el('h2', { class: 'card-title' }, labelInfo('Aufteilung nach Werten', 'aufteilung')),
      allocRing.node, allocEmpty);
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
    sections.push(el('div', { class: 'pro-grid' }, allocCard, ordersCard), transactionsCard(g));
  }

  function renderAlloc(v) {
    if (!allocCard) return;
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
    allocRing.node.hidden = !held.length;
    allocEmpty.hidden = !!held.length;
    allocRing.update(parts);
  }

  addKids(root, ...sections);

  function renderAll() {
    const v = valuation(g);
    renderSummary(v);
    renderHist(v);
    renderKpis(v);
    renderTypeAlloc(v);
    renderAlloc(v);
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

function kpi(k, v, sub = '') {
  return el('div', { class: 'stat' },
    el('div', { class: 'k' }, k),
    el('div', { class: 'v num' }, v ?? '–'),
    sub ? el('div', { class: 'sub muted small', text: sub }) : null,
  );
}
function stat(k, v) {
  return el('div', { class: 'stat' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v));
}
function statBig(k, v) {
  return el('div', { class: 'stat stat-big' }, el('div', { class: 'k' }, k), el('div', { class: 'v num' }, v));
}
