// Kursverlauf eines Wertes mit Zeitraum-Auswahl (1T … Gesamt) – genutzt auf der Detailseite
// und in der Watchlist. Historie: Twelve Data; letzter Punkt: aktueller Kurs von Finnhub.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtClock, fmtDate, fmtDateTime, toneOf, fmtStamp, setKids, addKids } from './util.js';
import { prefs, setPrefs } from './store.js';
import { LineChart } from './charts.js';
import * as api from './api.js';
import * as market from './market.js';
import { infoBtn, segmented } from './ui.js';

// Liegt der aktuelle Kurs noch in der letzten Kerze (Tag/Woche/Monat)? Dann ersetzt er deren Schlusskurs.
function sameBar(t0, t, h) {
  if (h.monthly) {
    const a = new Date(t0);
    const b = new Date(t);
    return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
  }
  return t >= t0 && t < t0 + h.bar;
}

// opts: name, crypto, height, onHover(p, whenText), toolbar (Knoten über dem Chart), below (Knoten unter dem Chart),
// onDraw(geom) – nach jedem Zeichnen (für die Zeichenebene der Watchlist),
// markers() / refLines() – eigene Käufe/Verkäufe und Linien (Ø-Kaufkurs …), bei jedem Zeichnen neu abgefragt
export function priceChart(sym, { name = sym, crypto = false, height = 220, onHover = null, toolbar = null, below = null, onDraw = null, defaultRange = '1M', markers = null, refLines = null } = {}) {
  const card = el('section', { class: 'card chart-card' });
  const head = el('div', { class: 'chart-head' });
  const summary = el('div', { class: 'chart-summary' });
  const host = el('div', { class: 'chart-host' });
  const msg = el('div', { class: 'chart-msg', hidden: true });
  const foot = el('div', { class: 'chart-foot muted small' });
  let range = api.RANGES[prefs.chartRange] ? prefs.chartRange : defaultRange;
  let lastHist = null;

  // Zeitpunkt eines Chart-Punkts beschreiben (für Hover und Tooltip)
  const whenText = (t) => {
    if (lastHist?.monthly) return `im ${fmtDate(t, { month: 'long', year: 'numeric' })}`;
    if (range === '5J' || range === 'Gesamt') return `in der Woche ab ${fmtDate(t)}`;
    if (range === '1J') return `am ${fmtDate(t)}`;
    return `am ${fmtDateTime(t)} Uhr`;
  };
  const chart = new LineChart(host, {
    height,
    label: `Kursverlauf ${name}`,
    onHover: onHover ? (p) => onHover(p, whenText) : null,
    onDraw,
  });
  addKids(head,
    segmented(Object.keys(api.RANGES).map((k) => ({ value: k, label: k })), range, (v) => { range = v; setPrefs({ chartRange: v }, { silent: true }); load(); }, { label: 'Zeitraum' }),
    infoBtn('chart'),
  );
  addKids(card, head, summary, toolbar, host, msg, below, foot);

  function draw(h) {
    lastHist = h;
    const q = api.getQuote(sym);
    let pts = h.points.slice();
    let baseline = null;
    let xDomain = null;
    const live = q && !q.restored ? q : null;
    if (range === '1T' && crypto) {
      const now = Date.now();
      xDomain = [now - 24 * 3600e3, now];
      if (live && live.t > pts.at(-1).t) pts.push({ t: Math.min(live.t, now), v: live.price });
      pts = pts.filter((p) => p.t >= xDomain[0]);
      if (!pts.length) pts = h.points.slice(-1);
      if (h.prevClose) baseline = { v: h.prevClose, label: `vor 24 Std. ${fmtPrice(h.prevClose)}` };
    } else if (range === '1T') {
      const [y, m, d] = h.sessionKey.split('-').map(Number);
      const di = market.dayInfo(y, m, d);
      xDomain = [market.nyToUtc(y, m, d, 9, 30), market.nyToUtc(y, m, d, Math.floor(di.closeMin / 60), di.closeMin % 60)];
      const qSameDay = q && !q.restored && market.nyParts(q.t).key === h.sessionKey;
      if (qSameDay && q.t > pts.at(-1).t) pts.push({ t: Math.min(q.t, xDomain[1]), v: q.price });
      const pc = qSameDay ? q.prevClose : h.prevClose;
      if (pc) baseline = { v: pc, label: `Vortag ${fmtPrice(pc)}` };
    } else if (live) {
      const last = pts.at(-1);
      if (h.bar && sameBar(last.t, live.t, h)) pts[pts.length - 1] = { t: last.t, v: live.price };
      else if (live.t > last.t) pts.push({ t: live.t, v: live.price });
    }
    const first = baseline ? baseline.v : pts[0].v;
    const last = pts.at(-1).v;
    const tone = toneOf(last - first);
    chart.setData({
      series: [{ name, color: tone === 'down' ? '--down' : '--up', points: pts }],
      xMode: range === '1T' ? 'time' : 'index',
      xDomain,
      baseline,
      fmtValue: (v) => fmtPrice(v),
      fmtAxis: (v) => (v >= 1000 ? fmtMoney(v, { decimals: 0 }) : fmtPrice(v)),
      fmtTick: (t) => (range === '1T' ? fmtClock(t, false)
        : range === '1W' ? fmtDate(t, { weekday: 'short' })
          : range === '1M' ? fmtDate(t, { day: '2-digit', month: '2-digit' })
            : range === '1J' ? fmtDate(t, { month: 'short', year: '2-digit' })
              : fmtDate(t, { year: 'numeric' })),
      fmtTime: (t) => whenText(t).replace(/^(am|im|in der) /, ''),
      markers: markers ? markers() : [],
      refLines: refLines ? refLines() : [],
    });
    const r = api.RANGES[range];
    const startedLate = r.days && pts[0].t - (Date.now() - r.days * 864e5) > 14 * 864e5;
    const label = range === '1T'
      ? (crypto ? 'in 24 Stunden' : h.sessionKey === market.currentSession().dateKey ? 'heute' : `am ${fmtDate(xDomain[0], { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
      : range === 'Gesamt' || startedLate
        ? `seit ${fmtDate(pts[0].t, { month: 'short', year: 'numeric' })}`
        : { '1W': 'in einer Woche', '1M': 'in einem Monat', '1J': 'in einem Jahr', '5J': 'in 5 Jahren' }[range];
    summary.className = `chart-summary tone-${tone}`;
    summary.textContent = `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPrice(last - first, { sign: true, ref: last })} (${fmtPct((last - first) / first)}) ${label}`.trim();
    msg.hidden = true;
    host.hidden = false;
    const kind = h.monthly ? 'Monatsschlusskurse' : range === '5J' || range === 'Gesamt' ? 'Wochenschlusskurse' : range === '1J' ? 'Tagesschlusskurse' : 'Verlauf';
    foot.textContent = `${kind}: Twelve Data${crypto ? ' (Börse Coinbase)' : ''} · letzter Punkt: aktueller Kurs ${crypto ? 'von Coinbase über Finnhub' : 'von Finnhub'} · geladen ${fmtStamp(h.fetchedAt)}`;
  }

  function showError(text, action) {
    msg.hidden = false;
    setKids(msg, el('p', { text }), action || null);
    if (!lastHist) { host.hidden = true; summary.textContent = ''; }
  }

  let loadSeq = 0;
  async function load() {
    const my = ++loadSeq;
    if (!api.hasTwelve()) {
      showError('Für Kursverläufe brauchst du einen kostenlosen Twelve-Data-Schlüssel (Finnhub bietet Charts nur im Bezahltarif an).',
        el('a', { class: 'btn btn-secondary btn-small', href: '#/einstellungen' }, icon('key', { size: 16 }), 'Schlüssel hinterlegen'));
      foot.textContent = '';
      return;
    }
    lastHist = null;
    const cached = api.cachedHistory(sym, range);
    if (cached) draw(cached);
    chart.setLoading(true);
    try {
      const h = await api.fetchHistory(sym, range);
      if (my === loadSeq) draw(h);
    } catch (e) {
      if (my !== loadSeq) return;
      showError(e.message, e.code === 'limit' || e.code === 'network'
        ? el('button', { class: 'btn btn-secondary btn-small', type: 'button', onclick: () => load() }, icon('refresh', { size: 16 }), 'Erneut versuchen')
        : null);
    } finally {
      if (my === loadSeq) chart.setLoading(false);
    }
  }

  return {
    card,
    chart,
    load,
    // neuer Kurs → letzten Punkt aktualisieren
    redraw: () => { if (lastHist) draw(lastHist); },
    get range() { return range; },
    get hist() { return lastHist; },
    whenText,
    destroy: () => { loadSeq++; chart.destroy(); },
  };
}
