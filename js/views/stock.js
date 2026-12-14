// Detailseite eines Wertes: Kurs, Chart, eigene Position, Kaufen/Verkaufen.

import { el, icon, fmtMoney, fmtPrice, fmtPct, fmtQty, fmtClock, fmtDate, fmtDateTime, fmtCompact, toneOf, fmtStamp, setKids, addKids } from '../util.js';
import { game, prefs, setPrefs, toggleWatch } from '../store.js';
import { positionStats, openOrders, cancelOrder } from '../trade.js';
import { info, typeLabel, typeTopic, isCrypto, displaySym, unitOf, CRYPTO_ABOUT } from '../symbols.js';
import { LineChart } from '../charts.js';
import * as api from '../api.js';
import * as market from '../market.js';
import { qNode, avatar, labelInfo, infoBtn, marketPill, cryptoPill, typeBadge, segmented, toast, confirmDialog, fmtClockStart } from '../ui.js';
import { openOrderSheet } from './order.js';

const SYM_RE = /^[A-Z0-9.\-]{1,12}$/;

export function render(root, { params }) {
  const sym = decodeURIComponent(params[0] || '').toUpperCase();
  if (!SYM_RE.test(sym)) {
    addKids(root, el('p', { text: 'Unbekanntes Symbol.' }));
    return {};
  }
  const g = game;
  const pos = g.positions[sym];
  const meta = info(sym, pos?.name || '', pos?.type || '');
  const profile = api.getProfile(sym);
  const name = pos?.name || (meta.name !== sym ? meta.name : profile?.name) || sym;
  const type = meta.type;
  const crypto = type === 'crypto';
  const shown = displaySym(sym);
  const pro = prefs.pro;
  const disposers = [];

  // Kopf
  const back = el('button', { class: 'back-link', type: 'button', onclick: () => (history.length > 1 ? history.back() : (location.hash = '#/')) }, icon('back', { size: 18 }), 'Zurück');
  const watchBtn = pro
    ? el('button', {
      class: `icon-btn watch-btn ${g.watchlist.includes(sym) ? 'on' : ''}`, type: 'button',
      'aria-pressed': String(g.watchlist.includes(sym)), 'aria-label': 'Zur Watchlist',
      onclick: () => {
        const onNow = toggleWatch(sym);
        toast(onNow ? `${shown} ist jetzt auf deiner Watchlist.` : `${shown} wurde von der Watchlist entfernt.`, 'info', 2500);
      },
    }, icon('star', { size: 22 }))
    : null;

  const priceBig = qNode('div', sym, 'price', { class: 'price-big num' });
  const chgLine = qNode('div', sym, 'chgabs');
  const stamp = qNode('div', sym, 'stamp', { class: 'stamp' });
  const hoverInfo = el('div', { class: 'hover-info', hidden: true });
  const errBox = el('div', { class: 'notice notice-error', hidden: true, role: 'alert' });

  const head = el('section', { class: 'stock-head', dataset: { watch: sym } },
    el('div', { class: 'stock-title' },
      avatar(sym, type),
      el('div', { class: 'stock-name' },
        el('h1', { text: name }),
        el('div', { class: 'row-sub' }, el('span', { class: 'sym', text: shown }), typeBadge(type), infoBtn(typeTopic(type))),
      ),
      watchBtn,
    ),
    priceBig, hoverInfo, chgLine,
    el('div', { class: 'stamp-row' }, stamp, infoBtn('stand')),
    el('div', { class: 'mkt-row' }, crypto ? cryptoPill() : marketPill({ long: true }), infoBtn(crypto ? 'krypto-zeiten' : 'zeiten')),
    errBox,
  );

  // Chart
  const chartCard = el('section', { class: 'card chart-card' });
  const chartHead = el('div', { class: 'chart-head' });
  const chartSummary = el('div', { class: 'chart-summary' });
  const chartHost = el('div', { class: 'chart-host' });
  const chartMsg = el('div', { class: 'chart-msg', hidden: true });
  const chartFoot = el('div', { class: 'chart-foot muted small' });
  let range = api.RANGES[prefs.chartRange] ? prefs.chartRange : pro ? '1T' : '1M';
  // Zeitpunkt eines Chart-Punkts beschreiben (für Hover und Tooltip)
  const whenText = (t) => {
    const h = lastHist;
    if (h?.monthly) return `im ${fmtDate(t, { month: 'long', year: 'numeric' })}`;
    if (range === '5J' || range === 'Gesamt') return `in der Woche ab ${fmtDate(t)}`;
    if (range === '1J') return `am ${fmtDate(t)}`;
    return `am ${fmtDateTime(t)} Uhr`;
  };
  const chart = new LineChart(chartHost, {
    height: pro ? 240 : 200,
    label: `Kursverlauf ${name}`,
    onHover: (p) => {
      if (!p) { hoverInfo.hidden = true; priceBig.classList.remove('is-hover'); return; }
      priceBig.classList.add('is-hover');
      hoverInfo.hidden = false;
      hoverInfo.textContent = `${fmtPrice(p.v)} ${whenText(p.t)}`;
    },
  });
  disposers.push(() => chart.destroy());
  addKids(chartHead,
    segmented(Object.keys(api.RANGES).map((k) => ({ value: k, label: k })), range, (v) => { range = v; setPrefs({ chartRange: v }, { silent: true }); loadChart(); }, { label: 'Zeitraum' }),
    infoBtn('chart'),
  );
  addKids(chartCard, chartHead, chartSummary, chartHost, chartMsg, chartFoot);

  let lastHist = null;
  // Liegt der aktuelle Kurs noch in der letzten Kerze (Tag/Woche/Monat)? Dann ersetzt er deren Schlusskurs.
  function sameBar(t0, t, h) {
    if (h.monthly) {
      const a = new Date(t0);
      const b = new Date(t);
      return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
    }
    return t >= t0 && t < t0 + h.bar;
  }
  function drawHist(h) {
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
    });
    const r = api.RANGES[range];
    const startedLate = r.days && pts[0].t - (Date.now() - r.days * 864e5) > 14 * 864e5;
    const label = range === '1T'
      ? (crypto ? 'in 24 Stunden' : h.sessionKey === market.currentSession().dateKey ? 'heute' : `am ${fmtDate(xDomain[0], { weekday: 'short', day: '2-digit', month: '2-digit' })}`)
      : range === 'Gesamt' || startedLate
        ? `seit ${fmtDate(pts[0].t, { month: 'short', year: 'numeric' })}`
        : { '1W': 'in einer Woche', '1M': 'in einem Monat', '1J': 'in einem Jahr', '5J': 'in 5 Jahren' }[range];
    chartSummary.className = `chart-summary tone-${tone}`;
    chartSummary.textContent = `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtPrice(last - first, { sign: true, ref: last })} (${fmtPct((last - first) / first)}) ${label}`.trim();
    chartMsg.hidden = true;
    chartHost.hidden = false;
    const kind = h.monthly ? 'Monatsschlusskurse' : range === '5J' || range === 'Gesamt' ? 'Wochenschlusskurse' : range === '1J' ? 'Tagesschlusskurse' : 'Verlauf';
    chartFoot.textContent = `${kind}: Twelve Data${crypto ? ' (Börse Coinbase)' : ''} · letzter Punkt: aktueller Kurs ${crypto ? 'von Coinbase über Finnhub' : 'von Finnhub'} · geladen ${fmtStamp(h.fetchedAt)}`;
  }

  function chartError(msg, action) {
    chartMsg.hidden = false;
    setKids(chartMsg, el('p', { text: msg }), action || null);
    if (!lastHist) { chartHost.hidden = true; chartSummary.textContent = ''; }
  }

  let loadSeq = 0;
  async function loadChart() {
    const my = ++loadSeq;
    if (!api.hasTwelve()) {
      chartError('Für Kursverläufe brauchst du einen kostenlosen Twelve-Data-Schlüssel (Finnhub bietet Charts nur im Bezahltarif an).',
        el('a', { class: 'btn btn-secondary btn-small', href: '#/einstellungen' }, icon('key', { size: 16 }), 'Schlüssel hinterlegen'));
      chartFoot.textContent = '';
      return;
    }
    lastHist = null;
    const cached = api.cachedHistory(sym, range);
    if (cached) drawHist(cached);
    chart.setLoading(true);
    try {
      const h = await api.fetchHistory(sym, range);
      if (my === loadSeq) drawHist(h);
    } catch (e) {
      if (my !== loadSeq) return;
      chartError(e.message, e.code === 'limit' || e.code === 'network'
        ? el('button', { class: 'btn btn-secondary btn-small', type: 'button', onclick: () => loadChart() }, icon('refresh', { size: 16 }), 'Erneut versuchen')
        : null);
    } finally {
      if (my === loadSeq) chart.setLoading(false);
    }
  }

  // Eigene Position
  const posCard = el('section', { class: 'card pos-card' });
  function renderPos() {
    const p = g.positions[sym];
    posCard.hidden = !p;
    if (!p) return;
    const s = positionStats(sym, p);
    const tone = toneOf(s.pnl, 0.005);
    setKids(posCard, 
      el('h2', { class: 'card-title', text: 'Deine Position' }),
      el('div', { class: 'stats' },
        stat(crypto ? 'Menge' : 'Stück', crypto ? `${fmtQty(p.qty)} ${unitOf(sym)}` : fmtQty(p.qty)),
        stat(labelInfo('Kaufkurs (Ø)', 'kaufkurs'), fmtPrice(s.avg)),
        stat('Eingesetzt', fmtMoney(p.cost)),
        stat('Aktueller Wert', fmtMoney(s.value)),
        stat(labelInfo('Gewinn/Verlust', 'gv'), el('span', { class: `tone-${tone}`, text: s.pnl == null ? '–' : `${fmtMoney(s.pnl, { sign: true })}` })),
        stat('in %', el('span', { class: `tone-${tone}`, text: fmtPct(s.pnlPct) })),
      ),
    );
  }

  // Tageskennzahlen (Pro)
  const dayCard = pro ? el('section', { class: 'card' }) : null;
  function renderDay() {
    if (!dayCard) return;
    const q = api.getQuote(sym);
    if (crypto) {
      const start = fmtClockStart();
      setKids(dayCard,
        el('h2', { class: 'card-title' }, labelInfo(`Heute (seit ${start} Uhr)`, 'krypto-zeiten')),
        el('div', { class: 'stats' },
          stat(`Kurs um ${start} Uhr`, fmtPrice(q?.prevClose ?? q?.open)),
          stat('Tageshoch', fmtPrice(q?.high)),
          stat('Tagestief', fmtPrice(q?.low)),
        ),
      );
      return;
    }
    setKids(dayCard,
      el('h2', { class: 'card-title', text: 'Handelstag' }),
      el('div', { class: 'stats' },
        stat('Eröffnung', fmtPrice(q?.open)),
        stat('Tageshoch', fmtPrice(q?.high)),
        stat('Tagestief', fmtPrice(q?.low)),
        stat(labelInfo('Vortag', 'vortag'), fmtPrice(q?.prevClose)),
      ),
    );
  }

  // Offene Orders zu diesem Wert
  const ordersCard = el('section', { class: 'card' });
  function renderOrders() {
    const list = openOrders(g, sym);
    ordersCard.hidden = !list.length;
    if (!list.length) return;
    setKids(ordersCard, 
      el('h2', { class: 'card-title', text: 'Offene Orders' }),
      el('div', { class: 'order-list' }, list.map((o) => orderItem(o))),
    );
  }

  // Unternehmensinfo
  const aboutCard = el('section', { class: 'card about' });
  function renderAbout(prof) {
    if (crypto) {
      setKids(aboutCard,
        el('h2', { class: 'card-title' }, labelInfo(`Über ${name}`, 'krypto')),
        el('p', { class: 'muted', text: CRYPTO_ABOUT[sym] || `${name} ist eine Kryptowährung.` }),
        el('p', { class: 'muted small', text: 'Kurs in US-Dollar von der Krypto-Börse Coinbase. Kryptowährungen schwanken meist viel stärker als Aktien – Gewinne und Verluste von 10 % an einem Tag kommen vor.' }),
      );
      return;
    }
    if (type === 'etf') {
      setKids(aboutCard, 
        el('h2', { class: 'card-title' }, labelInfo('Über diesen ETF', 'etf')),
        el('p', { class: 'muted', text: `${name} ist ein börsengehandelter Fonds (ETF). Er bündelt viele einzelne Wertpapiere – mit einem Kauf investierst du breit gestreut.` }),
      );
      return;
    }
    if (!prof || !prof.name) { aboutCard.hidden = true; return; }
    aboutCard.hidden = false;
    setKids(aboutCard, 
      el('h2', { class: 'card-title', text: 'Über das Unternehmen' }),
      el('div', { class: 'stats' },
        stat('Name', prof.name),
        prof.industry ? stat('Branche', prof.industry) : null,
        prof.marketCap ? stat('Börsenwert', `${fmtCompact(prof.marketCap * 1e6)} $`) : null,
        prof.exchange ? stat('Börse', prof.exchange.replace(/,.*$/, '')) : null,
      ),
      prof.weburl ? el('a', { class: 'link', href: prof.weburl, target: '_blank', rel: 'noopener noreferrer' }, 'Website', icon('external', { size: 14 })) : null,
    );
  }

  // Kaufen / Verkaufen
  const buyBtn = el('button', { class: 'btn btn-buy', type: 'button', onclick: () => openOrderSheet({ sym, name, type, side: 'buy' }) }, 'Kaufen');
  const sellBtn = el('button', { class: 'btn btn-sell', type: 'button', onclick: () => openOrderSheet({ sym, name, type, side: 'sell' }) }, 'Verkaufen');
  const actions = el('div', { class: 'action-bar' }, buyBtn, sellBtn);
  function renderActions() {
    sellBtn.disabled = !g.positions[sym];
    sellBtn.title = g.positions[sym] ? '' : 'Du besitzt diesen Wert noch nicht.';
  }

  addKids(root, 
    back,
    el('div', { class: 'stock-grid' },
      el('div', { class: 'col-main' }, head, actions, chartCard),
      el('div', { class: 'col-side' }, posCard, ordersCard, dayCard, aboutCard),
    ),
  );

  renderPos();
  renderDay();
  renderOrders();
  renderActions();
  renderAbout(profile);
  if (type === 'stock' && !profile) {
    api.fetchProfile(sym).then((p) => { renderAbout(p); }).catch(() => { aboutCard.hidden = true; });
  }

  function refreshErr() {
    const err = api.quoteError(sym);
    const q = api.getQuote(sym);
    errBox.hidden = !(err && (!q || err.code === 'nodata'));
    if (!errBox.hidden) errBox.textContent = err.message;
    buyBtn.disabled = !!(err && err.code === 'nodata' && !q);
  }

  // sofort frischen Kurs holen
  api.fetchQuote(sym, { priority: 60 }).catch(() => {}).finally(refreshErr);
  loadChart();

  return {
    onQuotes: (syms) => {
      if (!syms.includes(sym)) return;
      renderPos();
      renderDay();
      refreshErr();
      if (lastHist) drawHist(lastHist);
    },
    destroy: () => disposers.forEach((f) => f()),
  };
}

function stat(k, v) {
  return el('div', { class: 'stat' },
    el('div', { class: 'k' }, k),
    el('div', { class: 'v num' }, v ?? '–'),
  );
}

export function orderItem(o) {
  const kind = o.kind === 'limit' ? 'Limit' : o.kind === 'stop' ? 'Stop-Loss' : 'Vorgemerkt';
  const side = o.side === 'buy' ? 'Kauf' : 'Verkauf';
  const unit = unitOf(o.sym);
  const what = o.kind === 'market'
    ? (o.mode === 'amount' ? `für ${fmtMoney(o.value)}` : `${fmtQty(o.qty)} ${unit}`)
    : `${fmtQty(o.qty)} ${unit} ${o.kind === 'stop' ? 'bei ≤' : o.side === 'buy' ? 'bei ≤' : 'bei ≥'} ${fmtPrice(o.limit)}`;
  return el('div', { class: 'order-item' },
    el('div', {},
      el('div', { class: 'order-title' }, el('span', { class: `badge badge-${o.side}`, text: side }), el('strong', { text: ` ${displaySym(o.sym)} ` }), el('span', { class: 'muted', text: kind })),
      el('div', { class: 'muted small', text: `${what} · seit ${fmtStamp(o.createdAt, { seconds: false })}` }),
    ),
    el('button', {
      class: 'btn btn-secondary btn-small', type: 'button',
      onclick: async () => {
        if (await confirmDialog({ title: 'Order löschen?', text: `${side} ${displaySym(o.sym)} (${kind}) wird gelöscht.`, confirm: 'Löschen', danger: true })) {
          cancelOrder(o.id);
          toast('Order gelöscht.', 'info', 2500);
        }
      },
    }, 'Löschen'),
  );
}
