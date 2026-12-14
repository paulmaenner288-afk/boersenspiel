// Bekannte Werte mit schönen Namen (deutsch) und Typ: 'stock', 'etf' oder 'crypto'.

export const POPULAR = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'SPY', 'QQQ'];
export const MORE_STOCKS = ['GOOGL', 'META', 'NFLX', 'AMD', 'JPM', 'KO', 'DIS', 'MCD', 'NKE', 'V', 'COST', 'PEP'];
export const MORE_ETFS = ['VOO', 'VTI', 'DIA', 'IWM', 'VT', 'SCHD', 'GLD', 'ARKK'];

// Krypto: intern „BTC-USD“ (Kurs in US-Dollar, Börse Coinbase). Rund um die Uhr handelbar.
export const CRYPTO = [
  'BTC-USD', 'ETH-USD', 'SOL-USD', 'XRP-USD', 'BNB-USD', 'DOGE-USD', 'ADA-USD', 'AVAX-USD', 'LINK-USD',
  'DOT-USD', 'LTC-USD', 'BCH-USD', 'XLM-USD', 'ATOM-USD', 'UNI-USD', 'NEAR-USD', 'AAVE-USD', 'POL-USD',
];
export const POPULAR_CRYPTO = ['BTC-USD', 'ETH-USD', 'SOL-USD', 'XRP-USD'];

// Vergleichswerte fürs Depot: Indizes über den ETF, der sie abbildet (echte Kurse)
export const BENCHMARKS = [
  { sym: 'SPY', name: 'S&P 500', via: 'ETF SPY', dat: 'dem S&P 500' },
  { sym: 'QQQ', name: 'Nasdaq-100', via: 'ETF QQQ', dat: 'dem Nasdaq-100' },
  { sym: 'DIA', name: 'Dow Jones', via: 'ETF DIA', dat: 'dem Dow Jones' },
  { sym: 'IWM', name: 'Russell 2000', via: 'ETF IWM', dat: 'dem Russell 2000' },
  { sym: 'URTH', name: 'MSCI World', via: 'ETF URTH', dat: 'dem MSCI World' },
  { sym: 'BTC-USD', name: 'Bitcoin', via: 'Coinbase', dat: 'Bitcoin' },
];

export function isCrypto(sym) {
  return /^[A-Z0-9]{2,10}-USD$/.test(String(sym || ''));
}
// „BTC-USD“ → „BTC“ (Kürzel der Kryptowährung)
export function cryptoCode(sym) {
  return String(sym).replace(/-USD$/, '');
}
// Anzeige-Kürzel: „BTC“ statt „BTC-USD“
export function displaySym(sym) {
  return isCrypto(sym) ? cryptoCode(sym) : String(sym || '');
}
// Einheit für Mengenangaben: „Stück“ bei Aktien/ETFs, das Kürzel bei Krypto (z. B. „BTC“)
export function unitOf(sym) {
  return isCrypto(sym) ? cryptoCode(sym) : 'Stück';
}

// ETFs nach Kategorien (für die Suche zum Stöbern)
export const ETF_CATEGORIES = [
  { title: 'Große US-Indizes', syms: ['SPY', 'VOO', 'IVV', 'QQQ', 'DIA', 'VTI', 'RSP'] },
  { title: 'Nebenwerte & mittelgroße Firmen', topic: 'smallcaps', syms: ['IWM', 'IJR', 'VB', 'VBR', 'SCHA', 'QQQS', 'QQQJ', 'IJH', 'MDY', 'VO'] },
  { title: 'Welt & Regionen', syms: ['VT', 'ACWI', 'URTH', 'VEA', 'VGK', 'EWG', 'EWU', 'EWJ', 'INDA', 'MCHI', 'EWZ', 'VWO', 'EEM'] },
  { title: 'Branchen & Themen', syms: ['XLK', 'SMH', 'SOXX', 'AIQ', 'BOTZ', 'CIBR', 'ICLN', 'TAN', 'IBB', 'XBI', 'XLV', 'XLF', 'KRE', 'XLE', 'XLI', 'ITA', 'XLY', 'XLP', 'XLU', 'VNQ', 'ARKK'] },
  { title: 'Dividenden', syms: ['SCHD', 'VYM', 'NOBL', 'JEPI'] },
  { title: 'Anleihen', topic: 'anleihe', syms: ['BND', 'AGG', 'TLT', 'SHY', 'TIP', 'LQD', 'HYG'] },
  { title: 'Rohstoffe & Edelmetalle', syms: ['GLD', 'IAU', 'SLV', 'GDX', 'CPER', 'USO', 'DBC'] },
  { title: 'Krypto-ETFs', syms: ['IBIT', 'FBTC', 'ETHA'] },
];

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
  // Weitere ETFs: Indizes, Nebenwerte, Regionen, Themen, Anleihen, Rohstoffe
  RSP: ['S&P 500 gleichgewichtet (Invesco)', 'etf'],
  IJR: ['S&P SmallCap 600 ETF (iShares)', 'etf'],
  VB: ['Nebenwerte ETF (Vanguard Small-Cap)', 'etf'],
  VBR: ['Nebenwerte Value ETF (Vanguard)', 'etf'],
  SCHA: ['Nebenwerte ETF (Schwab Small-Cap)', 'etf'],
  QQQS: ['Nasdaq Nebenwerte ETF (Invesco Future Gen 200)', 'etf'],
  QQQJ: ['Nasdaq Next Gen 100 ETF (Invesco)', 'etf'],
  IJH: ['S&P MidCap 400 ETF (iShares)', 'etf'],
  MDY: ['S&P MidCap 400 ETF (SPDR)', 'etf'],
  VO: ['Mittelgroße Firmen ETF (Vanguard Mid-Cap)', 'etf'],
  ACWI: ['Welt inkl. Schwellenländer ETF (iShares MSCI ACWI)', 'etf'],
  VEA: ['Industrieländer ohne USA ETF (Vanguard)', 'etf'],
  EWU: ['Großbritannien ETF (iShares MSCI UK)', 'etf'],
  EWJ: ['Japan ETF (iShares MSCI Japan)', 'etf'],
  INDA: ['Indien ETF (iShares MSCI India)', 'etf'],
  EWZ: ['Brasilien ETF (iShares MSCI Brazil)', 'etf'],
  SOXX: ['Halbleiter ETF (iShares)', 'etf'],
  AIQ: ['Künstliche Intelligenz ETF (Global X)', 'etf'],
  BOTZ: ['Robotik & KI ETF (Global X)', 'etf'],
  CIBR: ['Cybersecurity ETF (First Trust)', 'etf'],
  ICLN: ['Saubere Energie ETF (iShares)', 'etf'],
  TAN: ['Solarenergie ETF (Invesco)', 'etf'],
  IBB: ['Biotechnologie ETF (iShares)', 'etf'],
  XBI: ['Biotech kleinere Firmen ETF (SPDR)', 'etf'],
  KRE: ['US-Regionalbanken ETF (SPDR)', 'etf'],
  XLI: ['Industrie ETF (SPDR)', 'etf'],
  ITA: ['Luftfahrt & Verteidigung ETF (iShares)', 'etf'],
  XLY: ['Zyklischer Konsum ETF (SPDR)', 'etf'],
  XLP: ['Basiskonsum ETF (SPDR)', 'etf'],
  XLU: ['Versorger ETF (SPDR)', 'etf'],
  NOBL: ['Dividenden-Aristokraten ETF (ProShares)', 'etf'],
  JEPI: ['Prämien-Einkommen ETF (JPMorgan)', 'etf'],
  TLT: ['Lange US-Staatsanleihen ETF (iShares 20+ J.)', 'etf'],
  SHY: ['Kurze US-Staatsanleihen ETF (iShares 1–3 J.)', 'etf'],
  TIP: ['Inflationsgeschützte Anleihen ETF (iShares)', 'etf'],
  LQD: ['Unternehmensanleihen ETF (iShares)', 'etf'],
  HYG: ['Hochzinsanleihen ETF (iShares)', 'etf'],
  GDX: ['Goldminen ETF (VanEck)', 'etf'],
  CPER: ['Kupfer ETF (United States Copper)', 'etf'],
  USO: ['Öl ETF (United States Oil)', 'etf'],
  DBC: ['Rohstoffkorb ETF (Invesco)', 'etf'],
  FBTC: ['Bitcoin ETF (Fidelity)', 'etf'],
  ETHA: ['Ethereum ETF (iShares)', 'etf'],
  // Krypto
  'BTC-USD': ['Bitcoin', 'crypto'],
  'ETH-USD': ['Ethereum', 'crypto'],
  'SOL-USD': ['Solana', 'crypto'],
  'XRP-USD': ['XRP', 'crypto'],
  'BNB-USD': ['BNB', 'crypto'],
  'DOGE-USD': ['Dogecoin', 'crypto'],
  'ADA-USD': ['Cardano', 'crypto'],
  'AVAX-USD': ['Avalanche', 'crypto'],
  'LINK-USD': ['Chainlink', 'crypto'],
  'DOT-USD': ['Polkadot', 'crypto'],
  'LTC-USD': ['Litecoin', 'crypto'],
  'BCH-USD': ['Bitcoin Cash', 'crypto'],
  'XLM-USD': ['Stellar', 'crypto'],
  'ATOM-USD': ['Cosmos', 'crypto'],
  'UNI-USD': ['Uniswap', 'crypto'],
  'NEAR-USD': ['NEAR Protocol', 'crypto'],
  'AAVE-USD': ['Aave', 'crypto'],
  'POL-USD': ['Polygon (POL)', 'crypto'],
};

// Kurzbeschreibungen der Kryptowährungen (für die Detailseite)
export const CRYPTO_ABOUT = {
  'BTC-USD': 'Die erste und größte Kryptowährung (seit 2009). Es wird nie mehr als 21 Millionen Bitcoin geben – deshalb gilt sie vielen als „digitales Gold“.',
  'ETH-USD': 'Die zweitgrößte Kryptowährung. Auf der Ethereum-Blockchain laufen Programme („Smart Contracts“), auf denen viele andere Krypto-Anwendungen aufbauen.',
  'SOL-USD': 'Eine schnelle Blockchain mit sehr niedrigen Gebühren, beliebt für Apps, Spiele und den Handel mit Tokens.',
  'XRP-USD': 'Kryptowährung für schnelle, günstige Zahlungen zwischen Banken und Ländern, entwickelt von der Firma Ripple.',
  'BNB-USD': 'Die Kryptowährung der Börse Binance. Sie wird u. a. für günstigere Handelsgebühren und auf der BNB-Chain genutzt.',
  'DOGE-USD': 'Entstand 2013 als Spaß-Währung mit dem Shiba-Hund als Logo und wurde durch Fans (u. a. Elon Musk) sehr bekannt. Schwankt besonders stark.',
  'ADA-USD': 'Blockchain-Plattform mit wissenschaftlichem Ansatz, gegründet von einem Ethereum-Mitgründer.',
  'AVAX-USD': 'Schnelle Blockchain-Plattform für Apps und eigene Teil-Netzwerke („Subnets“).',
  'LINK-USD': 'Liefert Blockchains Daten aus der echten Welt, z. B. Kurse oder Wetterdaten („Orakel“).',
  'DOT-USD': 'Verbindet verschiedene Blockchains miteinander, damit sie Daten und Werte austauschen können.',
  'LTC-USD': 'Eine der ältesten Kryptowährungen (2011), technisch eng mit Bitcoin verwandt, aber mit schnelleren Blöcken.',
  'BCH-USD': 'Abspaltung von Bitcoin aus dem Jahr 2017 mit größeren Blöcken für mehr und günstigere Zahlungen.',
  'XLM-USD': 'Netzwerk für schnelle, günstige Überweisungen über Ländergrenzen hinweg.',
  'ATOM-USD': 'Das „Internet der Blockchains“: ein Netzwerk vieler verbundener Blockchains.',
  'UNI-USD': 'Token der Krypto-Tauschbörse Uniswap, die ohne Bank oder Firma in der Mitte funktioniert.',
  'NEAR-USD': 'Blockchain-Plattform, die besonders einfach für Entwickler und Nutzer sein will.',
  'AAVE-USD': 'Token einer Plattform, auf der man Kryptowährungen verleihen und leihen kann – ohne Bank.',
  'POL-USD': 'Token des Polygon-Netzwerks, das Ethereum schneller und günstiger machen soll.',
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
  RSP: 'sp500 s&p 500 equal weight', IJR: 'small caps nebenwerte sp600', VB: 'small caps nebenwerte',
  VBR: 'small caps nebenwerte value', SCHA: 'small caps nebenwerte', QQQS: 'nasdaq small caps nebenwerte',
  QQQJ: 'nasdaq mid caps', IJH: 'mid caps midcap 400', MDY: 'mid caps midcap 400', VO: 'mid caps',
  ACWI: 'welt world all country', VEA: 'industrielaender developed', EWU: 'uk england britannien', EWJ: 'japan',
  INDA: 'indien india', EWZ: 'brasilien brazil', SOXX: 'halbleiter chips semiconductor', AIQ: 'ki ai kuenstliche intelligenz',
  BOTZ: 'robotik roboter ki ai', CIBR: 'cybersecurity cyber sicherheit', ICLN: 'saubere energie erneuerbare clean energy',
  TAN: 'solar erneuerbare', IBB: 'biotech biotechnologie', XBI: 'biotech biotechnologie', KRE: 'banken regionalbanken',
  ITA: 'ruestung verteidigung luftfahrt', NOBL: 'dividende aristokraten', JEPI: 'einkommen dividende praemie',
  TLT: 'anleihen staatsanleihen bonds treasury', SHY: 'anleihen staatsanleihen bonds', TIP: 'anleihen inflation',
  LQD: 'anleihen unternehmensanleihen', HYG: 'anleihen hochzins high yield', GDX: 'gold minen',
  CPER: 'kupfer rohstoffe', USO: 'oel rohoel rohstoffe', DBC: 'rohstoffe commodities', FBTC: 'bitcoin krypto crypto',
  ETHA: 'ethereum ether krypto crypto',
  'BTC-USD': 'btc krypto crypto coin', 'ETH-USD': 'eth ether krypto crypto coin', 'SOL-USD': 'sol krypto crypto coin',
  'XRP-USD': 'xrp ripple krypto crypto coin', 'BNB-USD': 'bnb binance krypto crypto coin', 'DOGE-USD': 'doge krypto crypto coin',
  'ADA-USD': 'ada krypto crypto coin', 'AVAX-USD': 'avax krypto crypto coin', 'LINK-USD': 'link krypto crypto coin',
  'DOT-USD': 'dot krypto crypto coin', 'LTC-USD': 'ltc krypto crypto coin', 'BCH-USD': 'bch krypto crypto coin',
  'XLM-USD': 'xlm krypto crypto coin', 'ATOM-USD': 'atom krypto crypto coin', 'UNI-USD': 'uni krypto crypto coin',
  'NEAR-USD': 'near krypto crypto coin', 'AAVE-USD': 'aave krypto crypto coin',
  'POL-USD': 'pol matic polygon krypto crypto coin',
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
    if (qJoined === symL || (type === 'crypto' && qJoined === cryptoCode(sym).toLowerCase())) score = 100;
    else if (qTokens.every((t) => hTokens.some((h) => h.startsWith(t)))) {
      score = norm(name).startsWith(q) ? 60 : 40;
      if (qTokens.every((t) => hTokens.includes(t))) score += 10; // ganzes Wort („Gold“ vor „Goldman“)
      if (norm(name) === q) score += 20; // genau der Name („Bitcoin“ vor „Bitcoin ETF“)
    }
    else if (qJoined.length >= 4 && hay.replace(/ /g, '').includes(qJoined)) score = 20;
    if (score) hits.push({ sym, name, type, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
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
  meta[sym] = { name: prettyName(name) || sym, type: normType(type, sym) };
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
    name: prettyName(fallbackName) || m?.name || (isCrypto(sym) ? cryptoCode(sym) : sym),
    type: isCrypto(sym) ? 'crypto' : fallbackType || m?.type || 'stock',
  };
}

// Wertart vereinheitlichen (Krypto erkennt man auch am Kürzel)
export function normType(type, sym) {
  if (isCrypto(sym) || type === 'crypto') return 'crypto';
  return type === 'etf' ? 'etf' : 'stock';
}

export function typeLabel(type) {
  return type === 'etf' ? 'ETF' : type === 'crypto' ? 'Krypto' : 'Aktie';
}

// Passendes Lexikon-Thema zur Wertart
export function typeTopic(type) {
  return type === 'etf' ? 'etf' : type === 'crypto' ? 'krypto' : 'aktie';
}
