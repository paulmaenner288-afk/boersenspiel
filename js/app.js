// Einstieg: Navigation, Aktualisierungs-Schleife (Limits!), Statusmeldungen, Service Worker.

import { el, icon, on, setKids } from './util.js';
import * as api from './api.js';
import * as market from './market.js';
import { game, prefs, setPrefs, hasGame } from './store.js';
import * as trade from './trade.js';
import { isCrypto, BENCHMARKS } from './symbols.js';
import { updateQuoteNodes, updateAllMarketPills, toast, marketPill, wantedLogos, refreshLogos } from './ui.js';
import { lockAuthor } from './author.js';
import * as home from './views/home.js';
import * as search from './views/search.js';
import * as stock from './views/stock.js';
import * as depot from './views/depot.js';
import * as settings from './views/settings.js';
import * as onboarding from './views/onboarding.js';
import * as watchlist from './views/watchlist.js';
import * as lexicon from './views/lexicon.js';
import * as sparen from './views/sparen.js';

export const APP_VERSION = '1.3.1';

const ROUTES = [
  { re: /^#?\/?$/, name: 'home', view: home, nav: 'home' },
  { re: /^#\/suche$/, name: 'search', view: search, nav: 'search' },
  { re: /^#\/depot$/, name: 'depot', view: depot, nav: 'depot' },
  { re: /^#\/watchlist(?:\/([^/]+))?$/, name: 'watchlist', view: watchlist, nav: 'watchlist' },
  { re: /^#\/lexikon(?:\/([^/]+))?$/, name: 'lexicon', view: lexicon, nav: 'lexicon' },
  { re: /^#\/sparen$/, name: 'sparen', view: sparen, nav: 'sparen' },
  { re: /^#\/einstellungen$/, name: 'settings', view: settings, nav: 'settings' },
  { re: /^#\/aktie\/([^/]+)$/, name: 'stock', view: stock, nav: null },
];

const viewRoot = document.getElementById('view');
const bannerRoot = document.getElementById('banner');
let current = null; // { name, view, params, inst }

// ---------------- Sichtbare Werte ----------------
const visible = new Map(); // sym -> Anzahl sichtbarer Elemente
const io = new IntersectionObserver((entries) => {
  let added = false;
  for (const e of entries) {
    const sym = e.target.dataset.watch;
    const was = e.target._vis === true;
    if (e.isIntersecting && !was) { visible.set(sym, (visible.get(sym) || 0) + 1); added = true; }
    if (!e.isIntersecting && was) {
      const n = (visible.get(sym) || 1) - 1;
      if (n <= 0) visible.delete(sym);
      else visible.set(sym, n);
    }
    e.target._vis = e.isIntersecting;
  }
  if (added) scheduleTick();
}, { rootMargin: '80px 0px' });

function observeView() {
  io.disconnect();
  visible.clear();
  viewRoot.querySelectorAll('[data-watch]').forEach((n) => { n._vis = false; io.observe(n); });
}

// ---------------- Navigation ----------------
function matchRoute(hash) {
  for (const r of ROUTES) {
    const m = r.re.exec(hash);
    if (m) return { ...r, params: m.slice(1) };
  }
  return { ...ROUTES[0], params: [] };
}

function needsOnboarding() {
  return !api.hasFinnhub() || !hasGame();
}

// Einladungslink …#/einladung/<code>: Code merken, aus der Adresse entfernen, prüfen
function acceptInviteFromUrl() {
  const m = /^#\/einladung\/([A-Za-z0-9_-]{12,64})$/.exec(location.hash);
  if (!m) return false;
  const code = m[1];
  history.replaceState(null, '', location.pathname + location.search + '#/');
  api.testInvite(code)
    .then(() => {
      api.setServer({ url: api.DEFAULT_SERVER, invite: code });
      toast('Einladung angenommen – Kurse kommen jetzt über den Spiel-Server.', 'success');
      route();
    })
    .catch((e) => toast(e.message, 'error'));
  return true;
}

function route({ keepScroll = false } = {}) {
  if (acceptInviteFromUrl()) return route();
  const hash = location.hash || '#/';
  let r = matchRoute(hash);
  if (needsOnboarding()) r = { name: 'onboarding', view: onboarding, nav: null, params: [] };
  mount(r, keepScroll);
}

function mount(r, keepScroll) {
  const y = window.scrollY;
  // Verfasser-Bereich: nach dem Verlassen der Einstellungen wieder gesperrt
  if (current?.name === 'settings' && r.name !== 'settings') lockAuthor();
  try { current?.inst?.destroy?.(); } catch (e) { console.error(e); }
  const frag = el('div', { class: `view view-${r.name}` });
  const ctx = {
    params: r.params,
    observe: () => observeView(),
    version: APP_VERSION,
    done: () => { location.hash = '#/'; route(); },
  };
  let inst = {};
  try {
    inst = r.view.render(frag, ctx) || {};
  } catch (e) {
    console.error(e);
    setKids(frag, el('div', { class: 'card notice notice-error' }, `Beim Anzeigen ist ein Fehler aufgetreten: ${e.message}`));
  }
  setKids(viewRoot, frag);
  current = { ...r, inst };
  document.body.dataset.route = r.name;
  document.body.classList.toggle('is-pro', !!prefs.pro);
  updateNav(r.nav);
  observeView();
  if (keepScroll) window.scrollTo(0, y);
  else window.scrollTo(0, 0);
  const titles = { home: 'Übersicht', search: 'Suchen', depot: 'Depot', watchlist: 'Watchlist', lexicon: 'Lexikon', sparen: 'ETF & Sparplan', settings: 'Einstellungen', onboarding: 'Willkommen' };
  document.title = r.name === 'stock' ? `${decodeURIComponent(r.params[0] || '')} · Börsenspiel` : `${titles[r.name] || ''} · Börsenspiel`;
  scheduleTick();
}

function rerender() {
  if (!current) return route();
  if (needsOnboarding() && current.name !== 'onboarding') return route();
  mount(current, true);
}

function updateNav(active) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === active;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const hide = current?.name === 'onboarding';
  document.body.classList.toggle('no-nav', hide);
}

window.addEventListener('hashchange', () => route());

// ---------------- Kurse aktualisieren (nur Sichtbares, Limit beachten) ----------------
let tickTimer = null;
const logoTried = new Set();
function scheduleTick() {
  clearTimeout(tickTimer);
  tickTimer = setTimeout(tick, 60);
}

function tick() {
  if (document.hidden || !api.hasFinnhub()) return;
  const sess = market.currentSession();
  const regular = sess.state === 'regular';
  const liveOk = api.live.connected;
  const now = Date.now();
  const want = new Map();
  // live = false: nur regelmäßig abfragen, nicht über die Live-Verbindung abonnieren
  const add = (sym, prio, ttl, live = true) => {
    const c = want.get(sym);
    want.set(sym, { prio: Math.max(prio, c?.prio ?? 0), ttl: Math.min(ttl, c?.ttl ?? Infinity), live: live || !!c?.live });
  };
  const closedTTL = sess.state === 'closed' ? 10 * 60e3 : 2 * 60e3;
  // Krypto wird rund um die Uhr gehandelt – dort gilt immer der Takt wie bei offener Börse.
  const open = (sym) => regular || isCrypto(sym);
  // Über den Spiel-Server gibt es keine Live-Verbindung: sichtbare Kurse dafür öfter abfragen (der Server bündelt gleiche Abrufe)
  const pollTTL = api.fhViaServer() ? 8e3 : 15e3;
  for (const sym of visible.keys()) add(sym, 30, open(sym) ? (liveOk ? 45e3 : pollTTL) : closedTTL);
  if (game) {
    for (const sym of Object.keys(game.positions)) add(sym, 20, open(sym) ? (liveOk ? 90e3 : 60e3) : 15 * 60e3);
    for (const o of trade.openOrders(game)) add(o.sym, 25, open(o.sym) ? (liveOk ? 45e3 : 20e3) : 15 * 60e3);
    // Hebel/Short: für Warnung und automatische Schließung regelmäßig frische Kurse
    for (const p of game.lev || []) add(p.sym, 26, open(p.sym) ? (liveOk ? 30e3 : api.fhViaServer() ? 8e3 : 15e3) : 15 * 60e3);
    add('SPY', 10, regular ? 120e3 : 15 * 60e3);
    // Vergleichswerte fürs Depot (S&P 500, Nasdaq-100 …): etwa alle 5 Minuten für den Verlauf
    for (const { sym } of BENCHMARKS) add(sym, 5, open(sym) ? 4.5 * 60e3 : 15 * 60e3, false);
  }
  // Werte, die die aktuelle Seite braucht, auch wenn sie nicht im Bild sind (z. B. Watchlist)
  for (const sym of current?.inst?.wants?.() || []) add(sym, 22, open(sym) ? (liveOk ? 60e3 : 30e3) : closedTTL);
  for (const [sym, { prio, ttl }] of want) {
    if (api.isFetching(sym)) continue;
    const err = api.quoteError(sym);
    // „Kein Kurs“: bei Aktien selten vorübergehend (10 min Pause), bei Krypto oft nur kurz (1 min)
    if (err && now - err.at < (err.code === 'nodata' ? (isCrypto(sym) ? 60e3 : 10 * 60e3) : 20e3)) continue;
    const q = api.getQuote(sym);
    if (!q || q.restored || now - q.fetchedAt > ttl) api.fetchQuote(sym, { priority: prio }).catch(() => {});
  }
  // Live-Verbindung nur, wenn es Abschlüsse gibt: Aktien während der regulären Handelszeit, Krypto immer
  const liveSyms = [...want.entries()].filter(([s, w]) => w.live && open(s)).sort((a, b) => b[1].prio - a[1].prio).map(([s]) => s);
  if (liveSyms.length) {
    api.live.setSymbols(liveSyms);
    api.live.start();
  } else if (api.live.connected || api.getStatus().live.code !== 'off') {
    api.live.stop();
  }
  api.refreshMarketStatus();
  api.refreshHolidays();
  // Firmenlogos: zuerst Depot-Werte, dann sichtbare Aktien – höchstens 2 neue Abrufe pro Takt (niedrige Priorität)
  const logoSyms = new Set();
  if (game) for (const [sym, p] of Object.entries(game.positions)) if (p.type === 'stock' && !isCrypto(sym)) logoSyms.add(sym);
  for (const sym of wantedLogos()) logoSyms.add(sym);
  let logoCount = 0;
  for (const sym of logoSyms) {
    if (logoCount >= 2) break;
    if (api.getProfile(sym) || logoTried.has(sym)) continue;
    logoTried.add(sym);
    logoCount++;
    api.fetchProfile(sym, { priority: 1 }).then(() => refreshLogos(sym)).catch(() => setTimeout(() => logoTried.delete(sym), 5 * 60e3));
  }
  trade.snapshot();
}
setInterval(tick, 4000);

// ---------------- Statusmeldungen ----------------
let bannerTimer = null;
function renderBanner() {
  clearInterval(bannerTimer);
  const st = api.getStatus().finnhub;
  let b = null;
  if (!navigator.onLine || st.code === 'offline') {
    b = { tone: 'warn', ic: 'wifi', text: 'Keine Internetverbindung. Angezeigt werden die zuletzt geladenen Kurse mit ihrer Uhrzeit. Kaufen und Verkaufen geht erst wieder online.' };
  } else if (st.code === 'auth') {
    b = { tone: 'error', ic: 'key', text: st.message, action: { label: 'Schlüssel prüfen', href: '#/einstellungen' } };
  } else if (st.code === 'limit') {
    const left = Math.max(0, Math.ceil(((st.until || 0) - Date.now()) / 1000));
    b = { tone: 'warn', ic: 'clock', text: `Abruf-Limit von Finnhub erreicht (60 pro Minute).${left ? ` Neue Kurse in ${left} s.` : ' Neue Kurse kommen gleich.'}` };
    if (left) bannerTimer = setInterval(renderBanner, 1000);
  } else if (st.code === 'network' || st.code === 'server') {
    b = { tone: 'warn', ic: 'alert', text: st.message };
  }
  if (!b || current?.name === 'onboarding') {
    bannerRoot.hidden = true;
    setKids(bannerRoot);
    return;
  }
  bannerRoot.hidden = false;
  bannerRoot.className = `banner banner-${b.tone}`;
  setKids(bannerRoot, 
    icon(b.ic, { size: 20 }),
    el('span', { class: 'banner-text', text: b.text }),
    b.action ? el('a', { class: 'btn btn-small btn-secondary', href: b.action.href }, b.action.label) : null,
  );
}

// ---------------- Ereignisse ----------------
on('quotes', (syms) => {
  updateQuoteNodes(syms);
  for (const s of syms) { trade.checkOrders(s); trade.checkLev(s); }
  try { current?.inst?.onQuotes?.(syms); } catch (e) { console.error(e); }
});
on('game', (d) => {
  if (current?.name === 'onboarding') return;
  if (d?.reset) return route();
  if (current?.inst?.keepOnGame && hasGame()) return;
  rerender();
});
on('history', () => { try { current?.inst?.onHistory?.(); } catch (e) { console.error(e); } });
on('prefs', () => {
  updateProBtn();
  if (current?.name !== 'onboarding' && current?.name !== 'settings') rerender();
  document.body.classList.toggle('is-pro', !!prefs.pro);
});
on('apistatus', () => renderBanner());
on('toast', (t) => toast(t.text, t.tone, t.ms ?? (t.text.length > 90 ? 8000 : undefined)));
on('keys', () => { if (current?.name !== 'onboarding') rerender(); });

// Fokusrahmen nur zeigen, solange mit der Tab-Taste navigiert wird (nicht nach Enter oder Klick)
window.addEventListener('keydown', (e) => { if (e.key === 'Tab') document.documentElement.classList.add('kbd-nav'); }, true);
window.addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd-nav'), true);
window.addEventListener('online', () => { renderBanner(); scheduleTick(); });
window.addEventListener('pagehide', () => lockAuthor());
window.addEventListener('offline', () => { renderBanner(); api.live.stop(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) api.live.stop();
  else { updateAllMarketPills(); scheduleTick(); }
});
setInterval(() => {
  updateAllMarketPills();
  // "Live"-Markierungen und Zeitangaben auffrischen
  updateQuoteNodes([...new Set([...document.querySelectorAll('[data-q][data-k="stamp"]')].map((n) => n.dataset.q))]);
}, 15000);

// ---------------- Kopfzeile ----------------
const proBtn = document.getElementById('proBtn');
function updateProBtn() {
  proBtn.setAttribute('aria-pressed', String(!!prefs.pro));
  proBtn.title = prefs.pro ? 'Pro-Modus ist an (zum Ausschalten tippen)' : 'Pro-Modus einschalten';
}
proBtn.addEventListener('click', () => {
  setPrefs({ pro: !prefs.pro });
  toast(prefs.pro ? 'Pro-Modus ist an: Charts mit Zeiträumen, Limit/Stop-Loss, Watchlist, Verlauf und mehr.' : 'Einfacher Modus ist an.', 'info', 3000);
});
updateProBtn();
document.getElementById('mktSlot').append(marketPill());

// ---------------- Service Worker (Offline-Start, App-Installation) ----------------
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

route();
renderBanner();
