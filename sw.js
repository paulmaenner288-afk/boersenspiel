// Service Worker: speichert nur die App selbst (für den Start ohne Netz).
// Kurse und andere API-Antworten werden NIE zwischengespeichert.

const VERSION = '1.3.2';
const CACHE = `boersenspiel-${VERSION}`;
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/api.js',
  'js/charts.js',
  'js/help.js',
  'js/market.js',
  'js/stats.js',
  'js/pricechart.js',
  'js/drawings.js',
  'js/views/watchlist.js',
  'js/lexicon.js',
  'js/views/lexicon.js',
  'js/store.js',
  'js/symbols.js',
  'js/trade.js',
  'js/ui.js',
  'js/util.js',
  'js/views/depot.js',
  'js/views/home.js',
  'js/views/onboarding.js',
  'js/views/order.js',
  'js/views/search.js',
  'js/views/settings.js',
  'js/views/stock.js',
  'js/views/levsheet.js',
  'js/views/sparen.js',
  'js/author.js',
  'js/tax.js',
  'js/lev.js',
  'js/coins.js',
  'js/marks.js',
  'js/etfs.js',
  'js/lex/anleihen-a.js',
  'js/lex/anleihen-b.js',
  'js/lex/chart.js',
  'js/lex/etfs-a.js',
  'js/lex/etfs-b.js',
  'js/lex/grundlagen.js',
  'js/lex/handel.js',
  'js/lex/hebel-a.js',
  'js/lex/hebel-b.js',
  'js/lex/kennzahlen.js',
  'js/lex/krypto-a.js',
  'js/lex/krypto-b.js',
  'js/lex/krypto-c.js',
  'js/lex/risiko.js',
  'js/lex/sparen-a.js',
  'js/lex/sparen-b.js',
  'js/lex/steuern-a.js',
  'js/lex/steuern-b.js',
  'js/lex/unternehmen-a.js',
  'js/lex/unternehmen-b.js',
  'js/lex/wirtschaft-a.js',
  'js/lex/wirtschaft-b.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('boersenspiel-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Finnhub, Twelve Data, Logos: immer direkt aus dem Netz
  // Netz zuerst (immer aktuelle App, am Browser-Zwischenspeicher vorbei), ohne Verbindung aus dem Speicher
  const fresh = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(req, { cache: 'no-cache' });
  event.respondWith(
    fresh
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('index.html');
        return Response.error();
      }),
  );
});
