// Startseite: Gesamtvermögen groß, Verlauf, mein Depot, (Pro: Watchlist), beliebte Werte.

import { el, icon, fmtMoney, fmtPct, fmtDate, fmtClock, fmtDateTime, toneOf, berlinDayKey, setKids, addKids } from '../util.js';
import { game, prefs, setPrefs } from '../store.js';
import { valuation } from '../trade.js';
import { POPULAR, POPULAR_CRYPTO, info } from '../symbols.js';
import { showTab } from './search.js';
import { LEXICON } from '../lexicon.js';
import { LineChart, sunburst } from '../charts.js';
import { typeGroups, allPoints, depositMarkers } from './depot.js';
import { quoteRow, positionRow, levRow, labelInfo, emptyState, marketPill, infoBtn } from '../ui.js';
import { sleepyCoin } from './sparen.js';
import * as api from '../api.js';
import * as market from '../market.js';

export function render(root) {
  const g = game;
  const heroValue = el('div', { class: 'hero-value num' });
  const heroChange = el('div', { class: 'hero-change' });
  const heroSplit = el('div', { class: 'hero-split' });
  const heroNote = el('div', { class: 'hero-note' });

  const hero = el('section', { class: 'card hero' },
    el('div', { class: 'hero-top' }, labelInfo('Gesamtvermögen', 'vermoegen', 'div', 'hero-label'), marketPill({ long: true })),
    heroValue, heroChange, heroSplit, heroNote,
  );

  // Verlauf des Gesamtvermögens
  const histHost = el('div', { class: 'hist-host' });
  const histEmpty = el('p', { class: 'muted small hist-empty', text: 'Dein Verlauf entsteht, während du spielst: Die App speichert regelmäßig dein Gesamtvermögen, solange sie geöffnet ist.' });
  addKids(hero, histHost, histEmpty);
  const chart = new LineChart(histHost, { height: 150, axes: true, label: 'Verlauf des Gesamtvermögens' });

  function update() {
    const v = valuation(g);
    heroValue.textContent = fmtMoney(v.total);
    const tone = toneOf(v.totalPnl, 0.005);
    heroChange.className = `hero-change tone-${tone}`;
    setKids(heroChange, 
      el('span', { text: `${tone === 'up' ? '▲' : tone === 'down' ? '▼' : ''} ${fmtMoney(v.totalPnl, { sign: true })} (${fmtPct(v.totalPnlPct)})`.trim() }),
      el('span', { class: 'muted', text: ' seit Spielstart' }),
    );
    setKids(heroSplit, 
      el('div', {}, labelInfo('Bargeld', 'bargeld', 'div', 'k'), el('div', { class: 'v num', text: fmtMoney(v.cash) })),
      el('div', {}, labelInfo('Im Depot', 'depot', 'div', 'k'), el('div', { class: 'v num', text: fmtMoney(v.total - v.cash) })),
      v.deposits
        ? el('div', {}, labelInfo('Eingezahlt', 'aufladung', 'div', 'k'), el('div', { class: 'v num', text: fmtMoney(v.invested, { decimals: 0 }) }))
        : el('div', {}, el('div', { class: 'k', text: 'Startkapital' }), el('div', { class: 'v num', text: fmtMoney(g.startCapital, { decimals: 0 }) })),
    );
    heroNote.textContent = v.missing.length
      ? `Für ${v.missing.join(', ')} gibt es noch keinen Kurs – bis dahin zählt der Kaufwert.`
      : '';
    drawHistory(v);
    if (ringCard) ring.update(typeGroups(g, v));
  }

  function drawHistory(v) {
    const allLive = !v.missing.length && Object.keys(g.positions).every((s) => !api.getQuote(s)?.restored);
    const pts = allPoints(g, allLive ? v : { ...v, missing: ['–'] });
    const enough = pts.length >= 2 && pts.at(-1).t - pts[0].t > 60e3;
    histHost.hidden = !enough;
    histEmpty.hidden = enough;
    if (!enough) return;
    const span = pts.at(-1).t - pts[0].t;
    const sameDay = berlinDayKey(pts[0].t) === berlinDayKey(pts.at(-1).t);
    chart.setData({
      series: [{ name: 'Gesamtvermögen', color: v.totalPnl >= 0 ? '--up' : '--down', points: pts }],
      markers: depositMarkers(g, pts),
      xMode: 'time',
      baseline: { v: g.startCapital, label: 'Start' },
      fmtValue: (x) => fmtMoney(x),
      fmtAxis: (x) => fmtMoney(x, { decimals: 0 }),
      fmtTick: (t) => (sameDay || span < 2 * 864e5 ? fmtClock(t, false) : fmtDate(t, { day: '2-digit', month: '2-digit' })),
      fmtTime: (t) => `${fmtDateTime(t)} Uhr`,
    });
  }

  // Tipp für Einsteiger
  const tip = !prefs.tipDismissed && !Object.keys(g.positions).length
    ? el('section', { class: 'card tip' },
      el('div', { class: 'tip-head' }, el('strong', { text: 'So funktioniert’s' }),
        el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Tipp ausblenden', onclick: () => { setPrefs({ tipDismissed: true }); tip.remove(); } }, icon('close', { size: 18 }))),
      el('ol', {},
        el('li', { text: 'Tippe unten auf einen Wert, z. B. Apple oder den ETF SPY.' }),
        el('li', { text: 'Drücke auf „Kaufen“ und gib einen Betrag ein.' }),
        el('li', { text: 'Verfolge hier, ob du im Plus (grün) oder Minus (rot) bist.' }),
      ),
      el('p', { class: 'muted small' }, 'Die US-Börse ist von 15:30 bis 22:00 Uhr deutscher Zeit geöffnet. Kryptowährungen kannst du rund um die Uhr handeln. ', infoBtn('zeiten')),
    )
    : null;

  // Depot
  const positions = Object.entries(g.positions)
    .sort((a, b) => (b[1].qty * (api.getQuote(b[0])?.price ?? 0)) - (a[1].qty * (api.getQuote(a[0])?.price ?? 0)));
  const levs = g.lev || [];
  const depot = el('section', {},
    el('div', { class: 'section-head' }, el('h2', { text: 'Mein Depot' }), positions.length || levs.length ? el('a', { class: 'link', href: '#/depot' }, 'Details', icon('chevron', { size: 16 })) : null),
    positions.length || levs.length
      ? el('div', { class: 'list' }, positions.map(([sym, p]) => positionRow(sym, p)), levs.map((p) => levRow(p)))
      : el('div', { class: 'list' }, emptyState('Noch nichts im Depot', 'Such dir einen Wert aus den beliebten Werten aus oder nutze die Suche.',
        el('a', { class: 'btn btn-secondary', href: '#/suche' }, icon('search', { size: 18 }), 'Wert suchen'))),
  );

  // Aufteilung als Ring (sobald etwas gekauft ist)
  const ring = sunburst({ label: 'Aufteilung deines Vermögens', centerTitle: 'Gesamtvermögen', size: 188, inner: 22, outer: 14, legendChildren: false });
  const ringCard = positions.length || levs.length
    ? el('section', {},
      el('div', { class: 'section-head' }, labelInfo('Aufteilung', 'aufteilung', 'h2'), el('a', { class: 'link', href: '#/depot' }, 'Details', icon('chevron', { size: 16 }))),
      el('div', { class: 'card ring-card' }, ring.node))
    : null;

  // Watchlist (Pro immer, sonst sobald etwas darauf steht)
  const watch = prefs.pro || g.watchlist.length
    ? el('section', {},
      el('div', { class: 'section-head' }, labelInfo('Watchlist', 'watchlist', 'h2'),
        el('a', { class: 'link', href: '#/watchlist' }, g.watchlist.length ? 'Charts' : 'Öffnen', icon('chevron', { size: 16 }))),
      g.watchlist.length
        ? el('div', { class: 'list' }, g.watchlist.slice(0, 8).map((s) => quoteRow(info(s))))
        : el('div', { class: 'list' }, emptyState('Noch leer', 'Füge auf der Watchlist-Seite Werte hinzu oder tippe auf einer Detailseite auf den Stern.')),
    )
    : null;

  // Beliebte Werte
  const popular = el('section', {},
    el('div', { class: 'section-head' }, el('h2', { text: 'Beliebte Werte' }), el('a', { class: 'link', href: '#/suche' }, 'Mehr', icon('chevron', { size: 16 }))),
    el('div', { class: 'list' }, POPULAR.map((s) => quoteRow(info(s)))),
  );

  // Krypto (rund um die Uhr)
  const crypto = el('section', {},
    el('div', { class: 'section-head' }, labelInfo('Krypto', 'krypto', 'h2'),
      el('a', { class: 'link', href: '#/suche', onclick: () => showTab('crypto') }, 'Alle', icon('chevron', { size: 16 }))),
    el('div', { class: 'list' }, POPULAR_CRYPTO.map((s) => quoteRow(info(s)))),
  );

  // Werbekasten für den Reiter „ETF & Sparplan“ (lustig, aber mit ehrlichem Hinweis)
  const promo = el('a', { class: 'card etf-promo', href: '#/sparen' },
    el('div', { class: 'promo-art', 'aria-hidden': 'true' }, sleepyCoin()),
    el('div', { class: 'promo-text' },
      el('strong', { class: 'promo-title', text: 'Dein Geld schläft? Weck es mit einem ETF!' }),
      el('span', { class: 'promo-sub', text: 'Rechne aus, was aus 100 € im Monat werden kann – und lerne, wie Sparpläne, Zinseszins und das neue Altersvorsorgedepot funktionieren.' }),
      el('span', { class: 'promo-cta' }, 'Zum Sparplan-Rechner', icon('chevron', { size: 16 }))),
  );

  addKids(root, el('div', { class: 'home-grid' },
    el('div', { class: 'col-main' }, hero, tip, depot, ringCard, promo),
    el('div', { class: 'col-side' }, watch, popular, crypto,
      el('a', { class: 'card lex-teaser', href: '#/lexikon' },
        el('span', { class: 'lex-teaser-icon', 'aria-hidden': 'true' }, icon('book', { size: 22 })),
        el('span', { class: 'lex-teaser-text' }, el('strong', { text: 'Börsen-Lexikon' }),
          el('span', { class: 'muted small', text: `${LEXICON.length} Begriffe – ausführlich oder einfach erklärt` })),
        icon('chevron', { size: 18 })),
      el('p', { class: 'muted small source-note' }, 'Kurse: Finnhub (US-Börse in Echtzeit, Krypto von Coinbase). Alle Zeiten in deutscher Zeit. ', infoBtn('daten'))),
  ));

  update();

  return {
    onQuotes: () => update(),
    onHistory: () => update(),
    destroy: () => chart.destroy(),
  };
}
