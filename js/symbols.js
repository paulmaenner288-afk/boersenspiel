// Bekannte Werte mit schönen Namen (deutsch) und Typ.

export const POPULAR = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'SPY', 'QQQ'];
export const MORE_STOCKS = ['GOOGL', 'META', 'NFLX', 'AMD', 'JPM', 'KO', 'DIS', 'MCD', 'NKE', 'V', 'COST', 'PEP'];
export const MORE_ETFS = ['VOO', 'VTI', 'DIA', 'IWM', 'VT', 'SCHD', 'GLD', 'ARKK'];

const KNOWN = {
  AAPL: ['Apple', 'stock'],
  MSFT: ['Microsoft', 'stock'],
  NVDA: ['Nvidia', 'stock'],
  TSLA: ['Tesla', 'stock'],
  AMZN: ['Amazon', 'stock'],
  GOOGL: ['Alphabet (Google)', 'stock'],
  GOOG: ['Alphabet (Google) C', 'stock'],
  META: ['Meta (Facebook)', 'stock'],
  NFLX: ['Netflix', 'stock'],
  AMD: ['AMD', 'stock'],
  JPM: ['JPMorgan Chase', 'stock'],
  KO: ['Coca-Cola', 'stock'],
  DIS: ['Disney', 'stock'],
  MCD: ["McDonald's", 'stock'],
  NKE: ['Nike', 'stock'],
  V: ['Visa', 'stock'],
  COST: ['Costco', 'stock'],
  PEP: ['PepsiCo', 'stock'],
  INTC: ['Intel', 'stock'],
  SPY: ['S&P 500 ETF (SPDR)', 'etf'],
  QQQ: ['Nasdaq-100 ETF (Invesco)', 'etf'],
  VOO: ['S&P 500 ETF (Vanguard)', 'etf'],
  VTI: ['US-Gesamtmarkt ETF (Vanguard)', 'etf'],
  DIA: ['Dow Jones ETF (SPDR)', 'etf'],
  IWM: ['Russell 2000 ETF (iShares)', 'etf'],
  VT: ['Welt-Aktien ETF (Vanguard)', 'etf'],
  SCHD: ['Dividenden-ETF (Schwab)', 'etf'],
  GLD: ['Gold ETF (SPDR)', 'etf'],
  ARKK: ['ARK Innovation ETF', 'etf'],
  // Weitere bekannte Werte (für die Suche mit deutschen bzw. gängigen Namen)
  'BRK.B': ['Berkshire Hathaway (B)', 'stock'],
  WMT: ['Walmart', 'stock'],
  BA: ['Boeing', 'stock'],
  IBM: ['IBM', 'stock'],
  ORCL: ['Oracle', 'stock'],
  CRM: ['Salesforce', 'stock'],
  ADBE: ['Adobe', 'stock'],
  PYPL: ['PayPal', 'stock'],
  UBER: ['Uber', 'stock'],
  ABNB: ['Airbnb', 'stock'],
  SPOT: ['Spotify', 'stock'],
  PLTR: ['Palantir', 'stock'],
  AVGO: ['Broadcom', 'stock'],
  TSM: ['TSMC (Taiwan Semiconductor)', 'stock'],
  ASML: ['ASML', 'stock'],
  SAP: ['SAP', 'stock'],
  NVO: ['Novo Nordisk', 'stock'],
  SHOP: ['Shopify', 'stock'],
  SBUX: ['Starbucks', 'stock'],
  MA: ['Mastercard', 'stock'],
  JNJ: ['Johnson & Johnson', 'stock'],
  PG: ['Procter & Gamble', 'stock'],
  XOM: ['ExxonMobil', 'stock'],
  CVX: ['Chevron', 'stock'],
  PFE: ['Pfizer', 'stock'],
  LLY: ['Eli Lilly', 'stock'],
  GS: ['Goldman Sachs', 'stock'],
  BAC: ['Bank of America', 'stock'],
  DB: ['Deutsche Bank', 'stock'],
  GME: ['GameStop', 'stock'],
  COIN: ['Coinbase', 'stock'],
  MU: ['Micron', 'stock'],
  QCOM: ['Qualcomm', 'stock'],
  RACE: ['Ferrari', 'stock'],
  TM: ['Toyota', 'stock'],
  SONY: ['Sony', 'stock'],
  BABA: ['Alibaba', 'stock'],
  IVV: ['S&P 500 ETF (iShares)', 'etf'],
  URTH: ['MSCI World ETF (iShares)', 'etf'],
  VWO: ['Schwellenländer ETF (Vanguard)', 'etf'],
  EEM: ['Schwellenländer ETF (iShares)', 'etf'],
  VGK: ['Europa ETF (Vanguard)', 'etf'],
  EWG: ['Deutschland ETF (iShares MSCI Germany)', 'etf'],
  MCHI: ['China ETF (iShares)', 'etf'],
  BND: ['US-Anleihen ETF (Vanguard)', 'etf'],
  AGG: ['US-Anleihen ETF (iShares)', 'etf'],
  IAU: ['Gold ETF (iShares)', 'etf'],
  SLV: ['Silber ETF (iShares)', 'etf'],
  IBIT: ['Bitcoin ETF (iShares)', 'etf'],
  SMH: ['Halbleiter ETF (VanEck)', 'etf'],
  XLK: ['Technologie ETF (SPDR)', 'etf'],
  XLV: ['Gesundheit ETF (SPDR)', 'etf'],
  XLE: ['Energie ETF (SPDR)', 'etf'],
  XLF: ['Finanzen ETF (SPDR)', 'etf'],
  VNQ: ['Immobilien ETF (Vanguard)', 'etf'],
  VYM: ['Dividenden-ETF (Vanguard)', 'etf'],
};

// Zusätzliche Suchbegriffe (deutsch/umgangssprachlich), die Finnhub nicht kennt.
const ALIASES = {
  GOOGL: 'google youtube', META: 'facebook instagram whatsapp', KO: 'coca cola coke', PEP: 'pepsi',
  MCD: 'mcdonalds', 'BRK.B': 'warren buffett', JPM: 'jp morgan', TSM: 'taiwan', DB: 'deutsche',
  SPY: 'sp500 s&p 500 standard poors usa', VOO: 'sp500 s&p 500', IVV: 'sp500 s&p 500', QQQ: 'nasdaq 100 technologie',
  DIA: 'dow jones', IWM: 'russell nebenwerte small caps', VT: 'welt world all world', URTH: 'msci world welt',
  VWO: 'emerging markets schwellenlaender', EEM: 'emerging markets schwellenlaender', VGK: 'europa europe',
  EWG: 'dax deutschland germany', MCHI: 'china', BND: 'anleihen bonds', AGG: 'anleihen bonds',
  GLD: 'gold', IAU: 'gold', SLV: 'silber silver', IBIT: 'bitcoin krypto crypto', SMH: 'halbleiter chips semiconductor',
  XLK: 'technologie tech', XLV: 'gesundheit pharma health', XLE: 'energie oel energy', XLF: 'finanzen banken',
  VNQ: 'immobilien reit', VYM: 'dividende dividenden', SCHD: 'dividende dividenden', VTI: 'gesamtmarkt usa',
};

// Text für die Suche vereinheitlichen: klein, ohne Akzente/Umlaute-Punkte, nur Buchstaben/Ziffern.
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' ').replace(/[^a-z0-9.]+/g, ' ').trim();
}

// Sucht in den bekannten Werten (ohne Internet). Bestes Ergebnis zuerst.
export function localSearch(query) {
  const q = norm(query);
  if (!q) return [];
  const qTokens = q.split(' ');
  const qJoined = q.replace(/ /g, '');
  const hits = [];
  for (const [sym, [name, type]] of Object.entries(KNOWN)) {
    const hay = norm(`${sym} ${name} ${ALIASES[sym] || ''}`);
    const hTokens = hay.split(' ');
    const symL = sym.toLowerCase();
    let score = 0;
    if (qJoined === symL) score = 100;
    else if (qTokens.every((t) => hTokens.some((h) => h.startsWith(t)))) {
      score = norm(name).startsWith(q) ? 60 : 40;
      if (qTokens.every((t) => hTokens.includes(t))) score += 10; // ganzes Wort („Gold“ vor „Goldman“)
    }
    else if (qJoined.length >= 4 && hay.replace(/ /g, '').includes(qJoined)) score = 20;
    if (score) hits.push({ sym, name, type, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 8);
}

const KEEP_UPPER = new Set(['ETF', 'ETP', 'S&P', 'SPDR', 'QQQ', 'ADR', 'II', 'III', 'IV', 'NV', 'SA', 'AG', 'PLC', 'LP', 'USA', 'US', 'AI', 'AMD', 'IBM', 'ARK', 'REIT', 'ESG', 'MSCI', 'NYSE', 'UBS', 'ASML', 'JPMORGAN']);

export function prettyName(raw) {
  if (!raw) return '';
  if (raw !== raw.toUpperCase()) return raw;
  return raw
    .split(/(\s+|-|\/)/)
    .map((w) => {
      if (KEEP_UPPER.has(w) || /\d/.test(w) || w.length <= 1) return w;
      if (/^\W+$/.test(w)) return w;
      return w.charAt(0) + w.slice(1).toLowerCase();
    })
    .join('')
    .replace(/\bInc\b/g, 'Inc.')
    .replace(/\bCorp\b/g, 'Corp.')
    .replace(/\.\./g, '.');
}

// Namen/Typen aus der Suche merken (damit die Detailseite sie kennt)
const META_LS = 'boersenspiel.meta';
let meta = {};
try { meta = JSON.parse(localStorage.getItem(META_LS) || '{}') || {}; } catch { meta = {}; }

export function rememberMeta(sym, name, type) {
  if (KNOWN[sym]) return;
  meta[sym] = { name: prettyName(name) || sym, type: type === 'etf' ? 'etf' : 'stock' };
  const keys = Object.keys(meta);
  if (keys.length > 200) delete meta[keys[0]];
  try { localStorage.setItem(META_LS, JSON.stringify(meta)); } catch { /* egal */ }
}

export function info(sym, fallbackName = '', fallbackType = '') {
  const k = KNOWN[sym];
  if (k) return { sym, name: k[0], type: k[1] };
  const m = meta[sym];
  return {
    sym,
    name: prettyName(fallbackName) || m?.name || sym,
    type: fallbackType || m?.type || 'stock',
  };
}

export function typeLabel(type) {
  return type === 'etf' ? 'ETF' : 'Aktie';
}
