// Logik-Tests: Börsenzeiten, Orders, Gebühren, Zahlen-Eingabe, Abruf-Begrenzer,
// Steuer, Hebel & Short, Aufladungen, Sparplan, Verfasser-Code, Lexikon, Depot-Ring, ETF-Porträts.
// Verändert keinen Spielstand (nur reine Funktionen mit Test-Objekten).

import * as market from '../js/market.js';
import { parseNum, fmtClock, round2, fmtMoney, fmtPrice, fmtQty, floorTo, toneOf, setKids } from '../js/util.js';
import { previewOrder, applyFill, feeFor, orderTriggered, maxBuyAmount, availableCash, reservedCash, roundQty, tradesNow, roundLimit, previewLev, applyLevOpen, applyLevClose, applyDeposit } from '../js/trade.js';
import { DEFAULT_RULES, parseImport } from '../js/store.js';
import { localSearch, isCrypto, info, displaySym, unitOf, normType, CRYPTO, ETF_CATEGORIES, MORE_ETFS, POPULAR } from '../js/symbols.js';
import { ETF_ABOUT, etfAbout } from '../js/etfs.js';
import { RateLimiter, normalizeQuote, parseTdTime, toMonthly, fhSymbol, rangeFor, parseInvite, inviteCodeFor } from '../js/api.js';
import * as stats from '../js/stats.js';
import { normalizeGame } from '../js/store.js';
import { BENCHMARKS } from '../js/symbols.js';
import { chartScale, ringLengths } from '../js/charts.js';
import { LEXICON, CATEGORIES, HELP_TO_LEX, HELP_RELATED, LEX_BY_ID, searchLexicon, fold } from '../js/lexicon.js';
import { HELP } from '../js/help.js';
import { taxRates, computeYear, bookTax, saleRealization, heldOverYear, partialExemption, potOf, normTax, taxOverview, CRYPTO_FREE_LIMIT } from '../js/tax.js';
import { levState, liqPrice, closeAmounts, finCost, finPerDay, moveToCloseOut, CLOSE_OUT, WARN_AT, LEVERAGES } from '../js/lev.js';
import { normCode, checkCode, hashCode, waitAfter, AUTHOR_SPEC, MAX_DEPOSIT } from '../js/author.js';
import { savingsPlan, grundzulage } from '../js/views/sparen.js';
import { ringSegments, tint, TINT_COUNT } from '../js/charts.js';
import { tradeMarkers, refLinesFor, isUpTrade, tradeTitle } from '../js/marks.js';
import { typeGroups, CATS } from '../js/views/depot.js';
import * as lexView from '../js/views/lexicon.js';

const out = document.getElementById('out');
let pass = 0;
let fail = 0;
function t(name, cond, detail = '') {
  const li = document.createElement('li');
  li.className = cond ? 'ok' : 'fail';
  li.textContent = `${cond ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`;
  out.append(li);
  if (cond) pass++;
  else fail++;
}
const berlin = (iso) => new Date(iso).getTime(); // ISO mit Offset, z. B. 2026-12-14T19:35:00+01:00

// ---------- Börsenzeiten ----------
t('Mo 14.12.2026 19:35 → regulär', market.currentSession(berlin('2026-12-14T19:35:00+01:00')).state === 'regular');
t('Mo 14.12.2026 15:00 → Vorbörse', market.currentSession(berlin('2026-12-14T15:00:00+01:00')).state === 'pre');
t('Mo 14.12.2026 15:30 → regulär (Öffnung)', market.currentSession(berlin('2026-12-14T15:30:00+01:00')).state === 'regular');
t('Mo 14.12.2026 21:59 → regulär', market.currentSession(berlin('2026-12-14T21:59:00+01:00')).state === 'regular');
t('Mo 14.12.2026 22:00 → Nachbörse', market.currentSession(berlin('2026-12-14T22:00:00+01:00')).state === 'post');
t('Di 15.12.2026 03:00 → geschlossen', market.currentSession(berlin('2026-12-15T03:00:00+01:00')).state === 'closed');
t('So 13.12.2026 → geschlossen (Wochenende)', market.currentSession(berlin('2026-12-13T18:00:00+01:00')).state === 'closed');
const xmas = market.currentSession(berlin('2026-12-25T18:00:00+01:00'));
t('Fr 25.12.2026 → Feiertag Weihnachten', xmas.state === 'closed' && xmas.holiday === 'Weihnachten', xmas.holiday);
const eve = market.currentSession(berlin('2026-12-24T19:30:00+01:00'));
t('Do 24.12.2026 19:30 → nach verkürztem Handel (Schluss 19:00)', eve.state === 'post' && fmtClock(eve.closeMs, false) === '19:00', fmtClock(eve.closeMs, false));
const nov = market.currentSession(berlin('2026-11-27T18:00:00+01:00'));
t('Fr 27.11.2026 18:00 → regulär, Schluss 19:00 (Tag nach Thanksgiving)', nov.state === 'regular' && fmtClock(nov.closeMs, false) === '19:00');
const mar = market.currentSession(berlin('2026-03-09T16:00:00+01:00'));
t('Mo 9.3.2026 (US-Sommerzeit, DE Winterzeit): Öffnung 14:30, Schluss 21:00', fmtClock(mar.openMs, false) === '14:30' && fmtClock(mar.closeMs, false) === '21:00', `${fmtClock(mar.openMs, false)}–${fmtClock(mar.closeMs, false)}`);
const jul = market.currentSession(berlin('2026-07-01T16:00:00+02:00'));
t('Mi 1.7.2026 (beide Sommerzeit): Öffnung 15:30', fmtClock(jul.openMs, false) === '15:30');
const n1 = market.nextOpen(berlin('2026-12-11T23:00:00+01:00'));
t('Nächste Öffnung nach Fr 11.12. abends → Mo 14.12. 15:30', new Date(n1).toISOString() === '2026-12-14T14:30:00.000Z', new Date(n1).toISOString());
const n2 = market.nextOpen(berlin('2026-12-24T20:00:00+01:00'));
t('Nächste Öffnung nach Heiligabend → Mo 28.12. 15:30', new Date(n2).toISOString() === '2026-12-28T14:30:00.000Z', new Date(n2).toISOString());
const n3 = market.nextOpen(berlin('2026-12-31T23:00:00+01:00'));
t('Nächste Öffnung nach Silvester → Mo 4.1.2027 (Neujahr Fr.)', new Date(n3).toISOString() === '2027-01-04T14:30:00.000Z', new Date(n3).toISOString());
t('nyToUtc 2026-12-14 09:30 = 14:30 UTC', new Date(market.nyToUtc(2026, 12, 14, 9, 30)).toISOString() === '2026-12-14T14:30:00.000Z');
t('nyToUtc 2026-07-01 09:30 = 13:30 UTC', new Date(market.nyToUtc(2026, 7, 1, 9, 30)).toISOString() === '2026-07-01T13:30:00.000Z');

// ---------- Zahlen-Eingabe ----------
const pn = [['1.234,56', 1234.56], ['1234,5', 1234.5], ['1234.5', 1234.5], ['1.000', 1000], ['10.000', 10000], ['0,25', 0.25], ['2,998', 2.998], ['100 $', 100], ['abc', NaN], ['', NaN], ['1.5', 1.5]];
for (const [s, v] of pn) {
  const r = parseNum(s);
  t(`parseNum("${s}") = ${v}`, Number.isNaN(v) ? Number.isNaN(r) : r === v, String(r));
}

// ---------- Orders ----------
const rules = structuredClone(DEFAULT_RULES);
const g = { cash: 10000, startCapital: 10000, positions: {}, orders: [], transactions: [], rules };
let pv = previewOrder(g, { side: 'buy', mode: 'amount', value: 1000, price: 333.5, sym: 'AAPL' });
t('Kauf für 1.000 $ zu 333,50 $ → ≈ 2,9985 Stück, kein Fehler', !pv.error && Math.abs(pv.qty - 2.998500) < 1e-6 && pv.total <= 1000, `qty ${pv.qty}, total ${pv.total}`);
pv = previewOrder(g, { side: 'buy', mode: 'qty', value: 40, price: 333.5, sym: 'AAPL' });
t('Kauf 40 Stück (13.340 $) → zu wenig Bargeld', !!pv.error && /Bargeld/.test(pv.error), pv.error);
const tx1 = applyFill(g, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'buy', qty: 3, price: 300, priceTime: Date.now() });
t('Kauf 3 × 300 $ → Bargeld 9.100 $', g.cash === 9100 && g.positions.AAPL.qty === 3 && g.positions.AAPL.cost === 900, `cash ${g.cash}`);
applyFill(g, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'buy', qty: 1, price: 340, priceTime: Date.now() });
t('Nachkauf → Ø-Kaufkurs 310 $', Math.abs(g.positions.AAPL.cost / g.positions.AAPL.qty - 310) < 1e-9);
pv = previewOrder(g, { side: 'sell', mode: 'qty', value: 5, price: 350, sym: 'AAPL' });
t('Verkauf von 5 bei 4 Stück → Fehler', !!pv.error, pv.error);
const tx2 = applyFill(g, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'sell', qty: 2, price: 350, priceTime: Date.now() });
t('Teilverkauf 2 × 350 $ → Gewinn 80 $, Rest 2 Stück', tx2.pnl === 80 && g.positions.AAPL.qty === 2 && g.positions.AAPL.cost === 620, `pnl ${tx2.pnl}`);
applyFill(g, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'sell', qty: 2, price: 290, priceTime: Date.now() });
t('Rest verkauft → Position gelöscht, Bargeld 10.040 $ (+40 $ gesamt)', !g.positions.AAPL && g.cash === 10040, `cash ${g.cash}`);
t('Transaktionen protokolliert (4)', g.transactions.length === 4 && tx1.side === 'buy');

// Gebühren
const rf = { ...structuredClone(DEFAULT_RULES), fees: { enabled: true, fixed: 1, percent: 0.25 } };
t('Gebühr 1 $ + 0,25 % von 1.000 $ = 3,50 $', feeFor(rf, 1000) === 3.5);
t('Gebühr aus → 0', feeFor(DEFAULT_RULES, 1000) === 0);
const gf = { cash: 1000, positions: {}, orders: [], transactions: [], rules: rf };
const max = maxBuyAmount(gf);
t('Maximaler Kaufbetrag mit Gebühr passt genau', round2(max + feeFor(rf, max)) <= 1000 && max > 995, `max ${max}`);

// Reservierungen
const gr = { cash: 5000, positions: { MSFT: { qty: 10, cost: 4000, name: 'Microsoft', type: 'stock' } }, orders: [
  { id: '1', status: 'open', side: 'buy', kind: 'limit', sym: 'NVDA', qty: 10, limit: 100, reserve: 1000 },
  { id: '2', status: 'open', side: 'sell', kind: 'stop', sym: 'MSFT', qty: 4, limit: 380, reserve: 0 },
], transactions: [], rules: structuredClone(DEFAULT_RULES) };
t('Reserviertes Bargeld 1.000 $ → verfügbar 4.000 $', reservedCash(gr) === 1000 && availableCash(gr) === 4000);
pv = previewOrder(gr, { side: 'sell', mode: 'qty', value: 7, price: 400, sym: 'MSFT' });
t('Stop-Loss reserviert 4 Stück → nur 6 verkaufbar', !!pv.error, pv.error);

// Auslöser
t('Kauf-Limit 100: Kurs 99,9 → auslösen', orderTriggered({ kind: 'limit', side: 'buy', limit: 100 }, 99.9));
t('Kauf-Limit 100: Kurs 100,1 → nicht', !orderTriggered({ kind: 'limit', side: 'buy', limit: 100 }, 100.1));
t('Verkauf-Limit 120: Kurs 120 → auslösen', orderTriggered({ kind: 'limit', side: 'sell', limit: 120 }, 120));
t('Stop-Loss 380: Kurs 379,5 → auslösen', orderTriggered({ kind: 'stop', side: 'sell', limit: 380 }, 379.5));
t('Stop-Loss 380: Kurs 381 → nicht', !orderTriggered({ kind: 'stop', side: 'sell', limit: 380 }, 381));
t('Vorgemerkte Order → immer (zur Öffnung)', orderTriggered({ kind: 'market', side: 'buy' }, 1));

// Ganze Stücke
const gw = { cash: 1000, positions: {}, orders: [], transactions: [], rules: { ...structuredClone(DEFAULT_RULES), fractional: false } };
pv = previewOrder(gw, { side: 'buy', mode: 'amount', value: 1000, price: 333.5, sym: 'AAPL' });
t('Ohne Bruchstücke: 1.000 $ / 333,50 $ → 2 Stück', pv.qty === 2 && pv.gross === 667, `qty ${pv.qty}`);

// ---------- Anzeige & Suche ----------
t('Geldbetrag immer 2 Nachkommastellen: -0,06 $', fmtMoney(-0.0602, { sign: true }).includes('0,06') && !fmtMoney(-0.0602).includes('0,0602'), fmtMoney(-0.0602, { sign: true }));
t('Kurs unter 1 $ mit 4 Nachkommastellen: 0,4567 $', fmtPrice(0.4567).includes('0,4567') && !fmtPrice(0.4567).includes('0,45670'), fmtPrice(0.4567));
t('Kleiner Krypto-Kurs exakt: 0,05957 $ und 0,120267 $', fmtPrice(0.05957).includes('0,05957') && fmtPrice(0.120267).includes('0,120267'), `${fmtPrice(0.05957)} / ${fmtPrice(0.120267)}`);
t('Veränderung mit Genauigkeit des Kurses: −5,48 $ bei 333 $', fmtPrice(-5.475, { sign: true, ref: 333.18 }).includes('5,48') && !fmtPrice(-5.475, { sign: true, ref: 333.18 }).includes('5,475'), fmtPrice(-5.475, { sign: true, ref: 333.18 }));
t('Kurs 1–10 $ bis 4 Stellen: 2,3234 $ und 5,67 $', fmtPrice(2.3234).includes('2,3234') && fmtPrice(5.67).includes('5,67') && !fmtPrice(5.67).includes('5,670'), `${fmtPrice(2.3234)} / ${fmtPrice(5.67)}`);
t('Kurs ab 1 $ mit 2 Nachkommastellen: 332,45 $', fmtPrice(332.4512).includes('332,45') && !fmtPrice(332.4512).includes('332,451'), fmtPrice(332.4512));
t('Farbe: -0,004 $ gilt als neutral (zeigt 0,00 $)', toneOf(-0.004, 0.005) === 'flat' && toneOf(-0.02, 0.005) === 'down');
t('Leere Elemente erscheinen nicht als Text „null“', (() => { const d = document.createElement('div'); setKids(d, 'a', null, false, undefined, 'b'); return d.textContent === 'ab'; })());
const top = (q) => localSearch(q).map((r) => r.sym);
t('Suche „coca cola“ → KO', top('coca cola')[0] === 'KO', top('coca cola').join(', '));
t('Suche „Schwellenländer“ → VWO/EEM', ['VWO', 'EEM'].includes(top('Schwellenländer')[0]), top('Schwellenländer').join(', '));
t('Suche „gold“ → Gold-ETF vor Goldman Sachs', ['GLD', 'IAU'].includes(top('gold')[0]) && top('gold').indexOf('GS') > top('gold').indexOf('IAU'), top('gold').join(', '));
t('Suche „s&p 500“ → SPY/VOO/IVV', ['SPY', 'VOO', 'IVV'].includes(top('s&p 500')[0]), top('s&p 500').join(', '));
t('Suche „brk.b“ → BRK.B', top('brk.b')[0] === 'BRK.B', top('brk.b').join(', '));
t('Suche „KO“ → KO zuerst', top('KO')[0] === 'KO');
t('Suche „bitcoin“ → BTC-USD zuerst', top('bitcoin')[0] === 'BTC-USD', top('bitcoin').join(', '));
t('Suche „btc“ → BTC-USD', top('btc')[0] === 'BTC-USD', top('btc').join(', '));
t('Suche „solana“ → SOL-USD', top('solana')[0] === 'SOL-USD', top('solana').join(', '));
t('Suche „nebenwerte“ → Small-Cap-ETFs', top('nebenwerte').includes('IWM') && top('nebenwerte').includes('VB'), top('nebenwerte').join(', '));
t('Suche „cybersecurity“ → CIBR', top('cybersecurity')[0] === 'CIBR', top('cybersecurity').join(', '));
t('Suche „indien“ → INDA', top('indien')[0] === 'INDA', top('indien').join(', '));

// ---------- Krypto ----------
t('Krypto-Symbol erkannt (BTC-USD ja, BRK.B/AAPL nein)', isCrypto('BTC-USD') && !isCrypto('BRK.B') && !isCrypto('AAPL'));
t('Krypto: Name, Typ, Anzeige-Kürzel, Einheit', info('BTC-USD').name === 'Bitcoin' && info('BTC-USD').type === 'crypto' && displaySym('ETH-USD') === 'ETH' && unitOf('SOL-USD') === 'SOL' && unitOf('AAPL') === 'Stück');
t('Krypto: Finnhub-Symbol COINBASE:BTC-USD', fhSymbol('BTC-USD') === 'COINBASE:BTC-USD' && fhSymbol('AAPL') === 'AAPL');
t('Krypto: Typ bleibt beim Laden erhalten', normType('crypto', 'BTC-USD') === 'crypto' && normType('stock', 'ETH-USD') === 'crypto' && normType('etf', 'SPY') === 'etf');
t('Krypto-Liste: alle mit Namen', CRYPTO.every((c) => info(c).type === 'crypto' && info(c).name !== c));
t('ETF-Kategorien: nur bekannte ETFs', ETF_CATEGORIES.every((c) => c.syms.every((x) => info(x).type === 'etf')), ETF_CATEGORIES.flatMap((c) => c.syms.filter((x) => info(x).type !== 'etf')).join(', '));
{
  // ETF-Porträts (Kauf-Fenster und „Über diesen ETF“)
  const etfSyms = [...new Set([...ETF_CATEGORIES.flatMap((c) => c.syms), ...MORE_ETFS, ...POPULAR])].filter((x) => info(x).type === 'etf');
  const missing = etfSyms.filter((x) => !ETF_ABOUT[x]);
  t(`ETF-Porträt: alle ${etfSyms.length} ETFs der App haben eins`, etfSyms.length >= 70 && !missing.length, missing.join(', '));
  const extra = Object.keys(ETF_ABOUT).filter((x) => info(x).type !== 'etf');
  t('ETF-Porträt: nur für bekannte ETFs', !extra.length, extra.join(', '));
  const bad = Object.entries(ETF_ABOUT).filter(([, a]) => !a.what || !a.special || a.what.length > 160 || a.special.length > 300
    || !(a.risk >= 1 && a.risk <= 4) || !(a.cost >= 1 && a.cost <= 4) || !a.see.length || a.see.some((id) => !LEX_BY_ID[id])).map(([k]) => k);
  t('ETF-Porträt: Texte, Stufen und Lexikon-Verweise gültig', !bad.length, bad.join(', '));
  t('ETF-Porträt: Kürzel ohne Rücksicht auf Groß-/Kleinschreibung', etfAbout('qqq').known === true && etfAbout('QQQ').idx === 'Nasdaq-100');
  t('ETF-Porträt: Hebel- und Short-ETFs aus der Suche erkannt', etfAbout('TQQQ', 'ProShares UltraPro QQQ').leveraged && etfAbout('SQQQ', 'ProShares UltraPro Short QQQ').leveraged
    && etfAbout('SOXL', 'Direxion Daily Semiconductor Bull 3X Shares').leveraged && etfAbout('SH', 'ProShares Short S&P500').leveraged);
  t('ETF-Porträt: kurz laufende Anleihen („Short-Term“) sind kein Short-ETF', !etfAbout('VCSH', 'Vanguard Short-Term Corporate Bond ETF').leveraged
    && !etfAbout('SCHO', 'Schwab Short-Term US Treasury ETF').leveraged && etfAbout('VCSH', 'x').known === false);
}
const nq = normalizeQuote('BTC-USD', { c: 46505.41, pc: 46000, o: 46000, h: 47000, l: 45900, t: 1797206400 }, 1797250000000);
t('Krypto-Kurs: Zeit = Abrufzeit (Coinbase liefert nur den Tagesbeginn)', nq.t === 1797250000000 && nq.dayStart === 1797206400000 && nq.price === 46505.41);
const sq = normalizeQuote('AAPL', { c: 300, pc: 290, t: 1797206400 }, 1797250000000);
t('Aktien-Kurs: Zeit = Börsenzeit', sq.t === 1797206400000);
t('Krypto: 0,0015 BTC bleiben 0,0015 (auch ohne Bruchstücke für Aktien)', roundQty(0.0015, { fractional: false }, 'BTC-USD') === 0.0015 && roundQty(1.5, { fractional: false }, 'AAPL') === 1);
t('Krypto: bis 8 Nachkommastellen (1 Satoshi)', roundQty(0.123456789, {}, 'BTC-USD') === 0.12345678 && roundQty(0.123456789, {}, 'AAPL') === 0.123456);
t('Abrunden ohne Rechenrauschen: 0,3 → 0,3', floorTo(0.3, 8) === 0.3 && floorTo(0.29, 2) === 0.29 && floorTo(1.005, 2) === 1);
t('Krypto handelbar rund um die Uhr, Aktie nicht bei geschlossener Börse', tradesNow('BTC-USD', { state: 'closed' }) && !tradesNow('AAPL', { state: 'closed' }) && tradesNow('AAPL', { state: 'regular' }));
t('Limit unter 1 $ behält 6 Stellen', roundLimit(0.0595712) === 0.059571 && roundLimit(123.456) === 123.46);
t('Kleine Menge nie als „0“: 0,0000215', fmtQty(0.0000215) === '0,0000215' && fmtQty(0.0015) === '0,0015' && fmtQty(3.007971) === '3,008', `${fmtQty(0.0000215)} / ${fmtQty(3.007971)}`);
const gc = { cash: 10000, positions: {}, orders: [], transactions: [], rules: { ...structuredClone(DEFAULT_RULES), fractional: false } };
pv = previewOrder(gc, { side: 'buy', mode: 'amount', value: 100, price: 46505.41, sym: 'BTC-USD' });
t('Krypto-Kauf 100 $ bei 46.505,41 $ → 0,00215028 BTC', pv.qty === 0.00215028 && pv.gross === 100 && !pv.error, `qty ${pv.qty} gross ${pv.gross}`);
const tx = applyFill(gc, { sym: 'BTC-USD', name: 'Bitcoin', type: 'crypto', side: 'buy', qty: pv.qty, price: 46505.41 });
t('Krypto-Kauf gebucht: Typ crypto, Bargeld 9.900 $', gc.positions['BTC-USD'].type === 'crypto' && gc.cash === 9900 && tx.total === 100, `cash ${gc.cash}`);
pv = previewOrder(gc, { side: 'sell', mode: 'qty', value: 0.00215028, price: 47000, sym: 'BTC-USD' });
applyFill(gc, { sym: 'BTC-USD', side: 'sell', qty: pv.qty, price: 47000 });
t('Krypto komplett verkauft → Position weg, Gewinn gebucht', !gc.positions['BTC-USD'] && gc.transactions.at(-1).pnl === round2(0.00215028 * 47000 - 100), `pnl ${gc.transactions.at(-1).pnl}`);

// ---------- Charts: Zeiten ----------
t('Tageskurs Aktie = 9:30 New York', parseTdTime('2026-12-14') === market.nyToUtc(2026, 12, 14, 9, 30));
t('Tageskurs Krypto = 0:00 UTC', parseTdTime('2026-12-14', 0, true) === Date.UTC(2026, 11, 14));
t('5-Minuten-Kerze: Zeit = Kerzen-Ende', parseTdTime('2026-12-14 15:30:00', 300000) === Date.UTC(2026, 11, 14, 15, 35));
const wk = [Date.UTC(1980, 11, 8), Date.UTC(1980, 11, 15), Date.UTC(1980, 11, 29), Date.UTC(1981, 0, 5)].map((x, i) => ({ t: x, v: i + 1 }));
const mo = toMonthly(wk);
t('Wochen → Monate: Schluss = letzte Woche des Monats', mo.length === 2 && mo[0].v === 3 && mo[1].v === 4, JSON.stringify(mo));
t('Krypto-Chart 1 Woche: Stundenwerte', rangeFor('BTC-USD', '1W').interval === '1h' && rangeFor('AAPL', '1W').interval === '30min');

// ---------- Spielstand ----------
const sample = { app: 'boersenspiel', version: 1, startCapital: 10000, cash: 9000, positions: { AAPL: { qty: 3, cost: 1000, name: 'Apple', type: 'stock' }, 'BAD SYM': { qty: 1, cost: 1 } }, orders: [], transactions: [{ sym: 'AAPL', side: 'buy', qty: 3, price: 333.33, total: 1000, t: 1 }], history: [{ t: 1, v: 10000 }] };
let imported = null;
try { imported = parseImport(JSON.stringify({ app: 'boersenspiel', kind: 'spielstand', version: 1, game: sample })); } catch (e) { imported = e; }
t('Import: gültiger Spielstand wird gelesen, ungültige Symbole entfernt', imported?.cash === 9000 && imported.positions.AAPL && !imported.positions['BAD SYM'], imported instanceof Error ? imported.message : '');
let future = '';
try { parseImport(JSON.stringify({ app: 'boersenspiel', kind: 'spielstand', version: 99, game: sample })); } catch (e) { future = e.message; }
t('Import: Datei aus neuerer App-Version wird abgelehnt', !!future, future);
let junk = '';
try { parseImport('kein json'); } catch (e) { junk = e.message; }
t('Import: kaputte Datei wird abgelehnt', !!junk, junk);

// ---------- Abruf-Begrenzer ----------
// ---------- Depot-Statistiken ----------
{
  const H = 36e5;
  const T0 = Date.UTC(2026, 11, 1, 12);
  const pts = [
    { t: T0, v: 10000 }, { t: T0 + H, v: 11000 }, { t: T0 + 2 * H, v: 9900 },
    { t: T0 + 3 * H, v: 10500 }, { t: T0 + 4 * H, v: 12000 }, { t: T0 + 5 * H, v: 11400 },
  ];
  const dd = stats.drawdown(pts);
  t('Höchststand 12.000', dd.peak === 12000 && dd.peakT === T0 + 4 * H);
  t('Max. Rückgang 10 % (11.000 → 9.900)', Math.abs(dd.maxDD - 0.1) < 1e-12 && dd.ddPeak === 11000 && dd.ddLow === 9900);
  t('Abstand zum Hoch 5 %', Math.abs(dd.current - 0.05) < 1e-12);
  t('Ohne Rückgang: 0', stats.drawdown([{ t: 1, v: 1 }, { t: 2, v: 2 }]).maxDD === 0);
  const c = stats.changeSince(pts, 11400, T0 + 2.5 * H);
  t('Veränderung seit Zeitpunkt nutzt letzten Wert davor', c.refV === 9900 && Math.abs(c.abs - 1500) < 1e-9 && Math.abs(c.pct - 1500 / 9900) < 1e-12);
  t('Veränderung vor Spielbeginn → erster Wert', stats.changeSince(pts, 11400, T0 - H).refV === 10000);
  t('valueAt exakt auf Punkt', stats.valueAt(pts, T0 + H).v === 11000);
  // 0:00 Uhr deutscher Zeit (Winter UTC+1, Sommer UTC+2)
  t('Mitternacht Berlin im Winter (23:30 Uhr)', stats.berlinMidnight(Date.parse('2026-12-14T22:30:00Z')) === Date.parse('2026-12-13T23:00:00Z'));
  t('Mitternacht Berlin kurz nach 0 Uhr (00:30 Uhr)', stats.berlinMidnight(Date.parse('2026-12-14T23:30:00Z')) === Date.parse('2026-12-14T23:00:00Z'));
  t('Mitternacht Berlin im Sommer', stats.berlinMidnight(Date.parse('2026-07-01T10:00:00Z')) === Date.parse('2026-06-30T22:00:00Z'));
  t('Mitternacht Berlin am Umstellungstag', stats.berlinMidnight(Date.parse('2026-03-29T12:00:00Z')) === Date.parse('2026-03-28T23:00:00Z'));
  t('Zeitraum nie vor Spielstart', stats.periodStart('jahr', T0 + 5 * H, T0) === T0 && stats.periodStart('start', T0 + 5 * H, T0) === T0);
  t('Zeitraum Woche = 7 Tage', stats.periodStart('woche', T0 + 30 * 864e5, T0) === T0 + 23 * 864e5);

  const ps = stats.positionsSummary([
    { sym: 'AAPL', cost: 1000, value: 1100 }, { sym: 'TSLA', cost: 500, value: 400 },
    { sym: 'KO', cost: 300, value: 300 }, { sym: 'X', cost: 100, value: null },
  ]);
  t('Bester Wert AAPL, schwächster TSLA', ps.best.sym === 'AAPL' && ps.worst.sym === 'TSLA' && Math.abs(ps.worst.pnlPct + 0.2) < 1e-12);
  t('Im Plus 1 von 3 (ohne Kurs zählt nicht), 1 im Minus', ps.count === 3 && ps.winners === 1 && ps.losers === 1);
  t('Nur eine Position → kein „schwächster Wert“', stats.positionsSummary([{ sym: 'A', cost: 1, value: 2 }]).worst === null);

  const rs = stats.realizedStats([
    { side: 'buy', pnl: null }, { side: 'sell', pnl: 50 }, { side: 'sell', pnl: -20 }, { side: 'sell', pnl: 0.001 }, { side: 'sell', pnl: 10 },
  ]);
  t('Realisiert 40,00 aus 4 Verkäufen', Math.abs(rs.realized - 40.001) < 1e-9 && rs.sells === 4);
  t('Trefferquote 2 von 4 (±0 zählt nicht als Gewinn)', rs.wins === 2 && rs.losses === 1 && rs.hitRate === 0.5);
  t('Keine Verkäufe → Trefferquote leer', stats.realizedStats([]).hitRate === null);

  const al = stats.allocationByType({
    AAPL: { qty: 2, cost: 300, type: 'stock' }, SPY: { qty: 1, cost: 500, type: 'etf' },
    'BTC-USD': { qty: 0.01, cost: 400, type: 'crypto' }, NEU: { qty: 3, cost: 90, type: 'stock' },
  }, (s) => ({ AAPL: 200, SPY: 600, 'BTC-USD': 50000 })[s] ?? null, 1234.5);
  t('Aufteilung nach Art (ohne Kurs: Kaufwert)', al.stock === 490 && al.etf === 600 && Math.abs(al.crypto - 500) < 1e-9 && al.cash === 1234.5);

  // Vergleich: Depot 10.000 → 10.500 (+5 %), Index 600 → 618 (+3 %) → 2 Prozentpunkte vorn
  const cmpPts = [{ t: T0, v: 10000 }, { t: T0 + H, v: 10200 }, { t: T0 + 2 * H, v: 10500 }];
  const cmp = stats.compareToBenchmark(cmpPts, { price: 600, t: T0 }, 618);
  t('Vergleich: Du +5 %, Index +3 % → 2 Punkte vorn', Math.abs(cmp.myPct - 0.05) < 1e-12 && Math.abs(cmp.benchPct - 0.03) < 1e-12 && Math.abs(cmp.diffPts - 2) < 1e-9);
  const late = stats.compareToBenchmark(cmpPts, { price: 600, t: T0 + H }, 594);
  t('Vergleich ab späterem Start rechnet beide ab demselben Zeitpunkt', Math.abs(late.myPct - (10500 / 10200 - 1)) < 1e-12 && Math.abs(late.benchPct + 0.01) < 1e-12 && late.diffPts > 0);
  t('Prozentpunkte deutsch', stats.fmtPts(-2.345) === '2,35' || stats.fmtPts(-2.345) === '2,34');
  const ser = stats.benchmarkSeries(cmpPts, { price: 600, t: T0 }, [{ t: T0 + H, price: 606 }, { t: T0 + 2 * H, price: null }], 618, T0 + 3 * H);
  t('Vergleichskurven starten beide bei 0 %', ser.me[0].v === 0 && ser.bench[0].v === 0 && ser.me.length === 3 && ser.bench.length === 3 && Math.abs(ser.bench[1].v - 0.01) < 1e-12);

  // Spielstand: Vergleichskurse bleiben beim Speichern/Laden erhalten, Unsinn wird entfernt
  const g = normalizeGame({
    app: 'boersenspiel', version: 1, startCapital: 10000, cash: 10000, createdAt: T0, positions: {}, orders: [], transactions: [],
    history: [{ t: T0, v: 10000, c: 10000, spy: 600, b: { SPY: 600, QQQ: 500, 'BTC-USD': 46000, bad: 'x', ZZZ: -1 } }, { t: T0 + H, v: 10010, c: 10000 }],
    bench: { QQQ: { price: 500, t: T0, src: 'minute' }, DIA: { price: 0, t: T0 }, '<x>': { price: 1, t: 1 } },
  });
  t('Spielstand: Kurse der Vergleichswerte im Verlauf bleiben', g && g.history[0].b?.QQQ === 500 && g.history[0].b?.['BTC-USD'] === 46000 && !('bad' in g.history[0].b) && !('ZZZ' in g.history[0].b) && !('b' in g.history[1]));
  t('Spielstand: Startkurse bleiben, ungültige fliegen raus', g && g.bench.QQQ?.price === 500 && !g.bench.DIA && Object.keys(g.bench).length === 1);
  t('Älterer Spielstand ohne Vergleichsdaten lädt', !!normalizeGame({ app: 'boersenspiel', version: 1, startCapital: 10000, cash: 10000, createdAt: T0, positions: {}, orders: [], transactions: [], history: [{ t: T0, v: 10000 }] })?.bench);
  t('6 Vergleichswerte inkl. MSCI World und Bitcoin', BENCHMARKS.length === 6 && BENCHMARKS.some((b) => b.sym === 'URTH') && BENCHMARKS.some((b) => b.sym === 'BTC-USD'));
}

// ---------- Zeichnungen (Watchlist) ----------
{
  const T0 = Date.UTC(2026, 0, 5, 21);
  const g = normalizeGame({
    app: 'boersenspiel', version: 1, startCapital: 10000, cash: 10000, createdAt: T0, positions: {}, orders: [], transactions: [], history: [{ t: T0, v: 10000 }],
    drawings: {
      AAPL: [
        { id: 'a', kind: 'h', p: 245.5, note: 'Unterstützung', color: 'orange' },
        { id: 'b', kind: 'trend', a: { t: T0, p: 230 }, b: { t: T0 + 864e5, p: 250 }, color: 'pink' },
        { id: 'c', kind: 'mark', t: T0, p: 240, note: 'x'.repeat(300) },
        { kind: 'h', p: -5 }, { kind: 'trend', a: { t: 'x', p: 1 }, b: { t: 1, p: 1 } }, { kind: 'kreis', p: 1 }, null,
      ],
      'bad sym': [{ kind: 'h', p: 1 }],
      MSFT: [],
    },
  });
  const d = g?.drawings;
  t('Zeichnungen: gültige bleiben, ungültige fliegen raus', d && d.AAPL.length === 3 && !d['bad sym'] && !d.MSFT);
  t('Zeichnungen: unbekannte Farbe → Blau, Notiz gekürzt', d && d.AAPL[1].color === 'blau' && d.AAPL[0].color === 'orange' && d.AAPL[2].note.length === 120);
  t('Älterer Spielstand ohne Zeichnungen lädt', !!normalizeGame({ app: 'boersenspiel', version: 1, startCapital: 1, cash: 1, history: [] })?.drawings);

  // Umrechnung Zeit/Kurs ↔ Pixel (Index-Modus mit Lücke, z. B. Wochenende)
  const pts = [{ t: 0, v: 10 }, { t: 100, v: 20 }, { t: 1000, v: 15 }];
  const sc = chartScale({ pl: 0, pw: 200, pt: 0, ph: 100, x0: 0, x1: 1000, n: 3, pts, min: 10, max: 20, xMode: 'index' });
  t('Chart-Skala: Zeit → x im Index-Modus (Lücke ausgeblendet)', sc.xOfT(100) === 100 && sc.xOfT(550) === 150 && sc.xOfT(1000) === 200);
  t('Chart-Skala: x → Zeit und zurück', Math.abs(sc.tOfX(sc.xOfT(730)) - 730) < 1e-9 && Math.abs(sc.tOfX(50) - 50) < 1e-9);
  t('Chart-Skala: außerhalb der Daten wird weitergerechnet', sc.xOfT(-500) < 0 && sc.xOfT(1500) > 200);
  t('Chart-Skala: Kurs ↔ y', sc.yOfV(20) === 0 && sc.yOfV(10) === 100 && Math.abs(sc.vOfY(25) - 17.5) < 1e-12);
  const scT = chartScale({ pl: 10, pw: 100, pt: 0, ph: 100, x0: 0, x1: 1000, n: 2, pts, min: 0, max: 1, xMode: 'time' });
  t('Chart-Skala: Zeit-Modus linear', scT.xOfT(500) === 60 && scT.tOfX(60) === 500);
}

// ---------- Index-Vergleich: Zeitraum & Ring-Diagramm ----------
{
  const now = berlin('2026-12-14T23:00:00+01:00');
  const h = 3600e3;
  const d = 864e5;
  t('Vergleich: Aktie am selben Handelstag → 1T', stats.compareRange(now - 3 * h, now, { sameSession: true }) === '1T');
  t('Vergleich: Aktie vom Vortag → 1W (1T zeigt nur die letzte Sitzung)', stats.compareRange(now - 10 * h, now, { sameSession: false }) === '1W');
  t('Vergleich: Krypto 10 Std. → 1T', stats.compareRange(now - 10 * h, now, { crypto: true }) === '1T');
  t('Vergleich: Krypto 2 Tage → 1W', stats.compareRange(now - 2 * d, now, { crypto: true }) === '1W');
  t('Vergleich: 20 Tage → 1M', stats.compareRange(now - 20 * d, now) === '1M');
  t('Vergleich: 200 Tage → 1J', stats.compareRange(now - 200 * d, now) === '1J');
  t('Vergleich: 3 Jahre → 5J', stats.compareRange(now - 3 * 365 * d, now) === '5J');
  t('Vergleich: 8 Jahre → Gesamt', stats.compareRange(now - 8 * 365 * d, now) === 'Gesamt');

  const C = 100;
  const plain = ringLengths([1, 3], C, 4);
  t('Ring: Anteile ohne Mindestlänge unverändert', Math.abs(plain[0] - 25) < 1e-9 && Math.abs(plain[1] - 75) < 1e-9);
  const tiny = ringLengths([0.1, 9.9, 90], C, 4);
  t('Ring: winziger Anteil bekommt Mindestlänge', Math.abs(tiny[0] - 4) < 1e-9, tiny.map((x) => x.toFixed(2)).join(' / '));
  t('Ring: Summe bleibt der ganze Kreis', Math.abs(tiny.reduce((s, x) => s + x, 0) - C) < 1e-9);
  t('Ring: Reihenfolge der großen Anteile bleibt', tiny[1] < tiny[2] && tiny[1] > 4);
  t('Ring: leere Aufteilung → keine Bögen', ringLengths([0, 0], C, 4).every((x) => x === 0));
}

// ---------- Einladung ----------
{
  const c = 'Ab3_dE-fGh1JkLmN';
  t('Einladung: reiner Code wird erkannt', parseInvite(c) === c);
  t('Einladung: Code aus ganzem Link', parseInvite(`https://paulmaenner288-afk.github.io/boersenspiel/#/einladung/${c}`) === c);
  t('Einladung: Link mitten im Nachrichtentext', parseInvite(`Spiel mit! https://x.y/#/einladung/${c} bis später`) === c);
  t('Einladung: Unsinn wird abgelehnt', parseInvite('hallo') === '' && parseInvite('') === '' && parseInvite('https://x.y/#/depot') === '');
  const a1 = await inviteCodeFor('test-schluessel-1');
  const a2 = await inviteCodeFor('test-schluessel-1');
  const b1 = await inviteCodeFor('test-schluessel-2');
  t('Einladung: Code ist 16 Zeichen, nur URL-sichere Zeichen', /^[A-Za-z0-9_-]{16}$/.test(a1), a1);
  t('Einladung: gleicher Schlüssel → gleicher Code', a1 === a2);
  t('Einladung: anderer Schlüssel → anderer Code', a1 !== b1);
  t('Einladung: Code verrät den Schlüssel nicht', !a1.includes('test') && !a1.includes('schluessel'));
}

// ---------- Lexikon ----------
{
  const ids = LEXICON.map((e) => e.id);
  t(`Lexikon: mindestens 300 Begriffe (${LEXICON.length})`, LEXICON.length >= 300);
  t('Lexikon: IDs eindeutig', new Set(ids).size === ids.length);
  const catIds = CATEGORIES.map((c) => c.id);
  t('Lexikon: 13 Kategorien mit Beschreibung, jede mit mindestens 15 Begriffen', CATEGORIES.length === 13 && CATEGORIES.every((c) => c.desc) && catIds.every((c) => LEXICON.filter((e) => e.cat === c).length >= 15),
    catIds.map((c) => `${c} ${LEXICON.filter((e) => e.cat === c).length}`).join(', '));
  const need = ['leerverkauf', 'hebel', 'margin', 'liquidation', 'abgeltungsteuer', 'sparerpauschbetrag', 'verlusttopf', 'etf', 'sparplan', 'altersvorsorgedepot', 'grundzulage', 'zinseszins', 'krypto-steuer', 'teilfreistellung'];
  const missingTopics = need.filter((id) => !LEX_BY_ID[id]);
  t('Lexikon: alle neuen Themen (Short, Hebel, Margin, Liquidation, Steuer, ETF, Sparplan, Altersvorsorgedepot)', !missingTopics.length, missingTopics.join(', '));
  t('Lexikon: Leerverkauf und Hebel beschreiben die Spielfunktion', /Im Spiel kannst du/.test(LEX_BY_ID.leerverkauf.text.join(' ')) && /Im Spiel kannst du/.test(LEX_BY_ID.hebel.text.join(' ')) && !/nicht möglich/.test(LEX_BY_ID.leerverkauf.text.join(' ')));
  const bad = LEXICON.filter((e) => !catIds.includes(e.cat) || !e.title || !e.text?.length || !e.ex || !e.easy?.length
    || e.text.some((p) => p.length < 40) || e.easy.some((p) => p.length < 20));
  t('Lexikon: jeder Eintrag hat Kategorie, ausführlichen Text, Beispiel und einfache Erklärung', !bad.length, bad.map((e) => e.id).join(', '));
  const longEasy = LEXICON.filter((e) => e.easy.join(' ').length >= e.text.join(' ').length);
  t('Lexikon: „Einfach erklärt“ ist kürzer als die ausführliche Fassung', !longEasy.length, longEasy.map((e) => e.id).join(', '));
  const badSee = LEXICON.flatMap((e) => (e.see || []).filter((s) => !LEX_BY_ID[s] || s === e.id).map((s) => `${e.id}→${s}`));
  t('Lexikon: alle „Siehe auch“-Verweise gibt es', !badSee.length, badSee.join(', '));
  const badMap = Object.entries(HELP_TO_LEX).filter(([k, v]) => !HELP[k] || !LEX_BY_ID[v]).map(([k]) => k);
  t('Lexikon: jeder „i“-Knopf mit Lexikon-Bezug zeigt auf einen Eintrag', !badMap.length, badMap.join(', '));
  const badRel = Object.entries(HELP_RELATED).filter(([k, v]) => !HELP[k] || HELP_TO_LEX[k] || v.some((id) => !LEX_BY_ID[id])).map(([k]) => k);
  t('Lexikon: Verweise aus der App-Hilfe gültig', !badRel.length, badRel.join(', '));
  const top = (q) => searchLexicon(q)[0]?.id;
  t('Lexikon-Suche: „Volatilität“ → Volatilität', top('Volatilität') === 'volatilitaet', top('Volatilität'));
  t('Lexikon-Suche: ohne Umlaut („volatilitat“) und mit ae', top('volatilitat') === 'volatilitaet' && top('Volatilitaet') === 'volatilitaet');
  t('Lexikon-Suche: „KGV“ → KGV', top('KGV') === 'kgv', top('KGV'));
  t('Lexikon-Suche: „etf“ → ETF zuerst', top('etf') === 'etf', top('etf'));
  t('Lexikon-Suche: „stop“ → Stop-Loss zuerst', top('stop') === 'stop-loss', top('stop'));
  t('Lexikon-Suche: Synonym „Hausse“ → Bullen- und Bärenmarkt', top('Hausse') === 'bulle-baer', top('Hausse'));
  t('Lexikon-Suche: „S&P 500“ und „sp500“', top('S&P 500') === 'sp500' && top('sp500') === 'sp500', `${top('S&P 500')} / ${top('sp500')}`);
  t('Lexikon-Suche: zwei Wörter („gleitender durchschnitt“)', top('gleitender durchschnitt') === 'gleitender-durchschnitt');
  t('Lexikon-Suche: leer → alle, Unsinn → keine', searchLexicon('  ').length === LEXICON.length && searchLexicon('xyzqq').length === 0);
  t('Lexikon: fold() vereinheitlicht Schreibweisen', fold('Größe & Ärger') === 'groesse & aerger');
  t('Lexikon-Suche: Begriff in Klammern („Short“) → Leerverkauf', top('Short') === 'leerverkauf' && top('Leerverkauf') === 'leerverkauf', `${top('Short')} / ${top('Leerverkauf')}`);
  t('Lexikon-Suche: „Margin“, „Sparerpauschbetrag“, „Altersvorsorgedepot“', top('Margin') === 'margin' && top('sparerpauschbetrag') === 'sparerpauschbetrag' && top('altersvorsorgedepot') === 'altersvorsorgedepot', `${top('Margin')} / ${top('sparerpauschbetrag')} / ${top('altersvorsorgedepot')}`);
  t('Lexikon-Suche: „Liquidation“ → Liquidation zuerst', top('Liquidation') === 'liquidation', top('Liquidation'));
  // A–Z und Begriff des Tages
  t('Lexikon A–Z: alphabetisch sortiert, alle Einträge dabei', lexView.SORTED.length === LEXICON.length && lexView.SORTED.every((e, i, a) => !i || fold(a[i - 1].title).localeCompare(fold(e.title), 'de') <= 0));
  t('Lexikon A–Z: Umlaute unter dem Grundbuchstaben („Überkauft …“ → U)', lexView.letterOf({ title: 'Überkauft und überverkauft' }) === 'U' && lexView.letterOf({ title: '4-Prozent-Regel' }) === '#');
  const d1 = lexView.termOfDay(new Date(2026, 11, 15));
  const d2 = lexView.termOfDay(new Date(2026, 11, 16));
  t('Lexikon: Begriff des Tages fest je Tag und wechselnd', d1 === lexView.termOfDay(new Date(2026, 11, 15)) && d1 !== d2 && !!LEX_BY_ID[d1.id]);
  // Ansicht ohne Netz aufbauen: Kacheln, Kategorie, Buchstabe, Suche
  const root = document.createElement('div');
  const inst = lexView.render(root, { params: [] });
  const tiles = root.querySelectorAll('.lex-tile');
  t('Lexikon-Ansicht: eine Kachel pro Kategorie, Übersicht ohne Liste', tiles.length === CATEGORIES.length && root.querySelector('.lex-cards').hidden);
  tiles[4].click();
  const nSt = LEXICON.filter((e) => e.cat === CATEGORIES[4].id).length;
  t(`Lexikon-Ansicht: Kategorie „${CATEGORIES[4].title}“ zeigt ${nSt} Karten`, root.querySelectorAll('.lex-card').length === nSt, String(root.querySelectorAll('.lex-card').length));
  [...root.querySelectorAll('.lex-az-btn')].find((b) => b.textContent === 'Q' && !b.disabled)?.click();
  const qn = LEXICON.filter((e) => e.cat === CATEGORIES[4].id && lexView.letterOf(e) === 'Q').length;
  const azDisabled = [...root.querySelectorAll('.lex-az-btn')].filter((b) => b.disabled).length;
  t('Lexikon-Ansicht: A–Z-Leiste sperrt Buchstaben ohne Begriff', azDisabled > 0 && (qn === 0 || root.querySelectorAll('.lex-card').length === qn));
  inst.destroy?.();
}

// ---------- Kapitalertragsteuer ----------
{
  const near = (a, b, eps = 0.006) => Math.abs(a - b) <= eps;
  t('Steuer: 25 % + Soli = 26,375 %', near(taxRates(0).total, 0.26375, 1e-9), String(taxRates(0).total));
  t('Steuer: mit 8 % Kirchensteuer 27,82 %, mit 9 % 27,99 %', near(taxRates(8).total, 0.278186, 1e-6) && near(taxRates(9).total, 0.279951, 1e-6), `${taxRates(8).total} / ${taxRates(9).total}`);
  const y1 = computeYear({ stock: 3000, other: 0, crypto: 0 }, {}, { allowance: 1000 });
  t('Steuer: 3.000 $ Gewinn − 1.000 Pauschbetrag → 527,50 $', near(y1.taxable, 2000) && near(y1.total, 527.5) && near(y1.kap, 500) && near(y1.soli, 27.5), `${y1.total}`);
  t('Steuer: Gewinn unter dem Sparerpauschbetrag → 0 $', computeYear({ stock: 800 }, {}, { allowance: 1000 }).total === 0);
  t('Steuer: 2.000 € Pauschbetrag (verheiratet)', near(computeYear({ stock: 3000 }, {}, { allowance: 2000 }).total, 263.75));
  const y2 = computeYear({ stock: -500, other: 2000 }, {}, { allowance: 1000 });
  t('Steuer: Aktienverluste nur mit Aktiengewinnen (Vortrag 500 $)', near(y2.total, 263.75) && near(y2.carryOut.stock, 500), `${y2.total} / ${y2.carryOut.stock}`);
  const y3 = computeYear({ stock: 2000, other: -500 }, {}, { allowance: 1000 });
  t('Steuer: sonstige Verluste mindern auch Aktiengewinne', near(y3.taxable, 500) && near(y3.total, 131.88), `${y3.total}`);
  const ty = {};
  const tA = Date.UTC(2026, 3, 1);
  const b1 = bookTax(ty, { t: tA, pot: 'stock', taxable: 3000 }, { allowance: 1000 });
  const b2 = bookTax(ty, { t: tA + 864e5, pot: 'other', taxable: -1000 }, { allowance: 1000 });
  t('Steuer: späterer Verlust im selben Jahr → Erstattung', near(b1, 527.5) && near(b2, -263.75) && near(ty['2026'].paid, 263.75), `${b1} / ${b2}`);
  const ty2 = {};
  bookTax(ty2, { t: Date.UTC(2025, 5, 1), pot: 'other', taxable: -800 }, {});
  const b3 = bookTax(ty2, { t: Date.UTC(2026, 5, 1), pot: 'stock', taxable: 2000 }, {});
  t('Steuer: Verlustvortrag ins nächste Jahr', near(b3, 52.75) && near(taxOverview(ty2, {}).years['2026'].carryIn.other, 800), String(b3));
  const etf = saleRealization({ sym: 'VOO', type: 'etf', proceeds: 1100, used: [{ q: 1, c: 100, t: tA }], t: tA });
  t('Steuer: Aktien-ETF mit 30 % Teilfreistellung (allgemeiner Topf)', etf.pot === 'other' && near(etf.taxable, 700) && near(etf.free, 300));
  t('Steuer: Anleihen-ETF ohne Teilfreistellung, Aktie im Aktientopf', partialExemption('BND', 'etf') === 0 && potOf({ sym: 'AAPL', type: 'stock' }) === 'stock' && potOf({ sym: 'AAPL', type: 'stock', lev: true }) === 'other');
  const tBuyOld = Date.UTC(2025, 0, 10);
  const tBuyNew = Date.UTC(2026, 5, 1);
  const cr = saleRealization({ sym: 'BTC-USD', type: 'crypto', proceeds: 3000, used: [{ q: 1, c: 1000, t: tBuyOld }, { q: 1, c: 1000, t: tBuyNew }], t: Date.UTC(2026, 6, 1) });
  t('Steuer Krypto: über 1 Jahr gehalten steuerfrei, darunter steuerpflichtig (FIFO)', cr.pot === 'crypto' && near(cr.free, 500) && near(cr.taxable, 500), JSON.stringify(cr));
  const berlinT = (s) => new Date(s).getTime();
  t('Steuer Krypto: Jahresfrist endet erst mit Ablauf des Jahrestags', !heldOverYear(berlinT('2025-03-01T10:00:00+01:00'), berlinT('2026-03-01T23:30:00+01:00')) && heldOverYear(berlinT('2025-03-01T10:00:00+01:00'), berlinT('2026-03-02T00:30:00+01:00')));
  t('Steuer Krypto: Kauf am 29.2. → steuerfrei ab 1.3. des Folgejahres', heldOverYear(berlinT('2024-02-29T12:00:00+01:00'), berlinT('2025-03-01T09:00:00+01:00')) && !heldOverYear(berlinT('2024-02-29T12:00:00+01:00'), berlinT('2025-02-28T20:00:00+01:00')));
  t('Steuer Krypto: Freigrenze 1.000 € – darunter frei, ab 1.000 € alles steuerpflichtig', computeYear({ crypto: 999 }, {}, { cryptoRate: 30 }).cryptoTax === 0 && near(computeYear({ crypto: CRYPTO_FREE_LIMIT }, {}, { cryptoRate: 30 }).cryptoTax, 300));
  t('Steuer: Einstellungen werden begrenzt (Kirchensteuer 8/9 %, Pauschbetrag 1.000/2.000)', normTax({ church: 7, allowance: 1500, cryptoRate: 99 }).church === 0 && normTax({ allowance: 1500 }).allowance === 1000 && normTax({ cryptoRate: 99 }).cryptoRate === 50);
  // Durchgespielt: Kauf/Verkauf mit Steuer, danach Verlust → Erstattung
  const gt = { cash: 10000, startCapital: 10000, positions: {}, orders: [], transactions: [], rules: { ...structuredClone(DEFAULT_RULES), tax: { enabled: true, church: 0, allowance: 1000, cryptoRate: 30 } } };
  applyFill(gt, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'buy', qty: 10, price: 100 });
  const s1 = applyFill(gt, { sym: 'AAPL', name: 'Apple', type: 'stock', side: 'sell', qty: 10, price: 300 });
  t('Steuer im Spiel: 2.000 $ Gewinn → 263,75 $ Steuer, Bargeld nach Steuer', near(s1.tax, 263.75) && near(gt.cash, 11736.25), `${s1.tax} / ${gt.cash}`);
  applyFill(gt, { sym: 'MSFT', name: 'Microsoft', type: 'stock', side: 'buy', qty: 10, price: 100 });
  const s2 = applyFill(gt, { sym: 'MSFT', name: 'Microsoft', type: 'stock', side: 'sell', qty: 10, price: 50 });
  t('Steuer im Spiel: späterer Verlust wird verrechnet (Erstattung 131,87 $)', near(s2.tax, -131.87) && near(gt.cash, 11736.25 - 1000 + 500 + 131.87), `${s2.tax} / ${gt.cash}`);
  const gOff = { cash: 1000, positions: {}, orders: [], transactions: [], rules: structuredClone(DEFAULT_RULES) };
  applyFill(gOff, { sym: 'AAPL', type: 'stock', side: 'buy', qty: 1, price: 100 });
  const s3 = applyFill(gOff, { sym: 'AAPL', type: 'stock', side: 'sell', qty: 1, price: 2000 });
  t('Steuer aus: kein Abzug', s3.tax === undefined && near(gOff.cash, 2900));
}

// ---------- Hebel & Short ----------
{
  const near = (a, b, eps = 0.006) => Math.abs(a - b) <= eps;
  const rules0 = structuredClone(DEFAULT_RULES);
  const gl = { cash: 10000, startCapital: 10000, positions: {}, orders: [], transactions: [], rules: rules0 };
  const pv = previewLev(gl, { sym: 'AAPL', dir: 'long', lev: 5, amount: 1000, price: 100 });
  t('Hebel-Vorschau: Long 5× mit 1.000 $ → Position 5.000 $, 50 Stück', !pv.error && pv.qty === 50 && near(pv.notional, 5000) && near(pv.margin, 1000), JSON.stringify(pv));
  t('Hebel-Vorschau: Liquidationskurs schon vor dem Kauf (90 $ = −10 %)', near(pv.liq, 90, 0.01) && near(pv.move, 0.1, 1e-9), String(pv.liq));
  const ps = previewLev(gl, { sym: 'AAPL', dir: 'short', lev: 2, amount: 1000, price: 100 });
  t('Short-Vorschau: 2× mit 1.000 $ → automatische Schließung bei 125 $', !ps.error && ps.qty === 20 && near(ps.liq, 125, 0.01), String(ps.liq));
  t('Hebel-Vorschau: zu wenig Bargeld / falscher Hebel / ohne Kurs', !!previewLev(gl, { sym: 'AAPL', dir: 'long', lev: 5, amount: 20000, price: 100 }).error && !!previewLev(gl, { sym: 'AAPL', dir: 'long', lev: 3, amount: 100, price: 100 }).error && !!previewLev(gl, { sym: 'AAPL', dir: 'long', lev: 2, amount: 100, price: 0 }).error);
  t('Hebel: wählbar Long 2/5/10×, Short 1/2/5/10×', LEVERAGES.long.join() === '2,5,10' && LEVERAGES.short.join() === '1,2,5,10' && CLOSE_OUT === 0.5 && WARN_AT === 0.75);
  const t0 = Date.UTC(2026, 11, 14, 15);
  const L = applyLevOpen(gl, { sym: 'AAPL', name: 'Apple', type: 'stock', dir: 'long', lev: 5, qty: 50, price: 100, t: t0 });
  t('Hebel eröffnen: Einsatz wird vom Bargeld geblockt', near(gl.cash, 9000) && gl.lev.length === 1 && gl.transactions.at(-1).side === 'open');
  const up = levState(L, 110, t0);
  const dn = levState(L, 92, t0);
  t('Long: +10 % Kurs → +50 % auf den Einsatz; −8 % → Warnzone', near(up.pnl, 500) && near(up.ratio, 1.5) && near(dn.ratio, 0.6) && dn.ratio <= WARN_AT && dn.ratio > CLOSE_OUT);
  t('Long: Finanzierung 6 % p. a. auf das geliehene Geld (4.000 $ → 240 $/Jahr)', near(finCost(L, t0 + 365 * 864e5), 240, 0.01) && near(finPerDay(L), 240 / 365, 1e-6));
  t('Long: Liquidationskurs steigt mit den Finanzierungskosten', liqPrice(L, t0 + 365 * 864e5) > liqPrice(L, t0) && near(liqPrice(L, t0), 90, 1e-9));
  const c1 = applyLevClose(gl, L.id, { price: 120, t: t0 });
  t('Long schließen: +20 % Kurs → +1.000 $ Gewinn', near(c1.pnl, 1000) && near(gl.cash, 11000) && !gl.lev.length, `${c1.pnl} / ${gl.cash}`);
  const S = applyLevOpen(gl, { sym: 'TSLA', name: 'Tesla', type: 'stock', dir: 'short', lev: 1, qty: 10, price: 100, t: t0 });
  t('Short: fallender Kurs = Gewinn, steigender = Verlust', near(levState(S, 80, t0).pnl, 200) && near(levState(S, 130, t0).pnl, -300));
  t('Short: Leihgebühr 3 % p. a. auf den Positionswert', near(finCost(S, t0 + 365 * 864e5), 30, 0.01));
  const cS = applyLevClose(gl, S.id, { price: 150, reason: 'liquidation', t: t0 });
  t('Short-Zwangsschließung bei +50 %: Hälfte des Einsatzes verloren', near(cS.pnl, -500) && cS.reason === 'liquidation' && cS.kind === 'liquidation', String(cS.pnl));
  // Kurslücke über die Liquidationsgrenze hinaus + Negativsaldoschutz
  const G = { dir: 'long', lev: 10, qty: 100, entry: 100, margin: 1000, fee: 0, openedAt: t0 };
  const gap = closeAmounts(G, 85, 0, 9000, t0);
  t('Kurslücke: Verlust über den Einsatz hinaus wird vom Bargeld bezahlt', near(gap.back, -500) && near(gap.result, -1500) && gap.absorbed === 0);
  const neg = closeAmounts(G, 85, 0, 200, t0);
  t('Negativsaldoschutz: Bargeld fällt nie unter 0', near(neg.back, -200) && near(neg.absorbed, 300) && near(neg.result, -1200));
  t('Short-Risiko: Verlust wächst unbegrenzt mit dem Kurs', levState({ dir: 'short', lev: 1, qty: 10, entry: 100, margin: 1000, openedAt: t0 }, 400, t0).pnl === -3000);
  // Hebel-Ergebnis mit Steuer (allgemeiner Topf)
  const gx = { cash: 10000, positions: {}, orders: [], transactions: [], rules: { ...structuredClone(DEFAULT_RULES), tax: { enabled: true, church: 0, allowance: 1000, cryptoRate: 30 } } };
  const X1 = applyLevOpen(gx, { sym: 'BTC-USD', name: 'Bitcoin', type: 'crypto', dir: 'long', lev: 2, qty: 0.1, price: 50000, t: t0 });
  const x1 = applyLevClose(gx, X1.id, { price: 60000, t: t0 });
  const X2 = applyLevOpen(gx, { sym: 'BTC-USD', name: 'Bitcoin', type: 'crypto', dir: 'short', lev: 2, qty: 0.1, price: 60000, t: t0 });
  const x2 = applyLevClose(gx, X2.id, { price: 50000, t: t0 });
  t('Hebel & Steuer: Gewinne im allgemeinen Topf, Pauschbetrag zuerst', near(x1.pnl, 1000) && (x1.tax || 0) === 0 && near(x2.tax, 263.75) && near(gx.taxYears['2026'].other, 2000), `${x1.tax} / ${x2.tax}`);
}

// ---------- Aufladungen (Verfasser) ----------
{
  const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
  const gd = { cash: 5000, startCapital: 10000, units: 10000, positions: {}, orders: [], transactions: [], deposits: [] };
  applyDeposit(gd, 6000, 12000, Date.UTC(2026, 11, 14));
  t('Aufladung: neue Anteile zum aktuellen Anteilswert (1,20)', near(gd.units, 15000) && near(gd.cash, 11000) && gd.deposits.length === 1);
  const pts = [{ t: 1, v: 10000, u: 10000, d: 0 }, { t: 2, v: 12000, u: 10000, d: 0 }, { t: 3, v: 18000, u: 15000, d: 6000 }];
  const ch = stats.changeSince(pts, { v: 18000, u: 15000, d: 6000 }, 0);
  t('Aufladung zählt nicht als Gewinn: +2.000 $ bzw. +20 % seit Start', near(ch.abs, 2000) && near(ch.pct, 0.2), JSON.stringify(ch));
  const ch2 = stats.changeSince(pts, { v: 18000, u: 15000, d: 6000 }, 2);
  t('Aufladung: seit dem Punkt davor ±0 %', near(ch2.abs, 0) && near(ch2.pct, 0));
  let err = '';
  try { applyDeposit(gd, 0, 18000); } catch (e) { err = e.message; }
  t('Aufladung: 0 $ wird abgelehnt, Obergrenze gesetzt', !!err && MAX_DEPOSIT === 10_000_000);
}

// ---------- Sparplan & Zinseszins ----------
{
  const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
  const z0 = savingsPlan({ monthly: 100, years: 10, rate: 0 });
  t('Sparplan: ohne Rendite = Summe der Einzahlungen', near(z0.final, 12000) && near(z0.gain, 0) && z0.pts.length === 11);
  const z1 = savingsPlan({ monthly: 0, years: 10, rate: 7, start: 10000 });
  t('Zinseszins: 10.000 € bei 7 % über 10 Jahre → 19.671,51 €', near(z1.final, 10000 * 1.07 ** 10), String(z1.final));
  const r = 1.06 ** (1 / 12) - 1;
  const fv = (100 * ((1 + r) ** 360 - 1)) / r;
  const z2 = savingsPlan({ monthly: 100, years: 30, rate: 6 });
  t('Sparplan: 100 €/Monat, 30 Jahre, 6 % → rund 97.451 €', near(z2.final, fv) && near(z2.paid, 36000) && Math.round(z2.final) === 97451, String(z2.final));
  const z3 = savingsPlan({ monthly: 100, years: 30, rate: 6, ter: 0.2 });
  t('Sparplan: Kosten (TER) mindern das Ergebnis wie eine geringere Rendite', near(z3.final, savingsPlan({ monthly: 100, years: 30, rate: 5.8 }).final) && z3.final < z2.final);
  const z4 = savingsPlan({ monthly: 100, years: 20, rate: 6, inflation: 2 });
  t('Inflation: Kaufkraft heute = Endwert ÷ 1,02^Jahre; Bargeld verliert Kaufkraft', near(z4.real, z4.final / 1.02 ** 20) && near(z4.cashReal, 24000 / 1.02 ** 20) && z4.inflationLoss > 0);
  t('Grundzulage: unter 120 €/Jahr keine, 50 % bis 360 €, 25 % bis 1.800 €, höchstens 540 €', grundzulage(119) === 0 && grundzulage(120) === 60 && grundzulage(360) === 180 && grundzulage(1800) === 540 && grundzulage(5000) === 540);
}

// ---------- Depot-Ring & Markierungen ----------
{
  const lay = ringSegments([
    { id: 'a', children: [{ id: 'x', value: 30 }, { id: 'y', value: 10 }] },
    { id: 'b', children: [{ id: 'z', value: 60 }] },
    { id: 'c', children: [{ id: 'leer', value: 0 }] },
    { id: 'd', value: 0 },
  ], 100);
  const end = lay.segs.at(-1);
  t('Ring: ein Ring, jede Art ein Abschnitt – lückenlos um den Kreis', lay.groups.length === 2 && lay.segs.length === 3 && Math.abs(end.start + end.len - 100) < 1e-9 && lay.total === 100);
  t('Ring: Art ist in ihre Positionen unterteilt (anteilig, innerhalb ihres Abschnitts)', lay.segs[0].g.id === 'a' && lay.segs[1].g.id === 'a' && lay.segs[2].g.id === 'b' && Math.abs(lay.segs[0].len - 30) < 1e-9 && Math.abs(lay.segs[1].start - 30) < 1e-9 && Math.abs(lay.segs[2].start - 40) < 1e-9);
  const lone = ringSegments([{ id: 'cash', value: 500 }], 100);
  t('Ring: Art ohne Positionen ist ein ganzer Abschnitt', lone.segs.length === 1 && lone.segs[0].len === 100 && lone.total === 500);
  const tinyKids = ringSegments([{ id: 'a', children: [{ id: 'p', value: 0.01 }, { id: 'q', value: 99.99 }] }, { id: 'b', value: 100 }], 100, { minGroup: 6, minChild: 4 });
  t('Ring: winzige Position bleibt sichtbar, ohne den Abschnitt der Art zu verlassen', tinyKids.segs[0].len >= 4 - 1e-9 && Math.abs(tinyKids.segs[0].len + tinyKids.segs[1].len - 50) < 1e-9);
  t('Ring: kräftige Kategoriefarben inkl. Bargeld, abgestufte Positionsfarben', CATS.length === 5 && CATS.some((c) => c.id === 'cash' && c.color.includes('--cat-cash')) && tint('red', 0) === 'red' && tint('red', 1).startsWith('color-mix') && TINT_COUNT === 8);
  // viele Positionen: höchstens 8 je Kategorie, Rest als „Weitere“
  const many = {};
  for (let i = 0; i < 14; i++) many[`T${i}`] = { qty: 1, cost: 100 + i, name: `Test ${i}`, type: 'stock' };
  many['BTC-USD'] = { qty: 0.01, cost: 500, name: 'Bitcoin', type: 'crypto' };
  const gg = { positions: many, orders: [], lev: [], cash: 1000 };
  const groups = typeGroups(gg, { cash: 1000 });
  const st = groups.find((x) => x.id === 'stock');
  t('Ring mit vielen Positionen: 14 Aktien → 7 einzeln + „Weitere“', st.children.length === 8 && st.children.at(-1).name === 'Weitere' && /7 Positionen/.test(st.children.at(-1).sub), `${st.children.length} / ${st.children.at(-1).sub}`);
  const slotsBefore = JSON.stringify(gg.colorSlots);
  typeGroups(gg, { cash: 1000 });
  t('Ring: Legende nennt die Anzahl der Werte je Art', st.sub === '14 Werte' && groups.find((x) => x.id === 'crypto').sub === '1 Wert' && groups.find((x) => x.id === 'cash').sub === '', `${st.sub}`);
  t('Ring: Farbe je Position bleibt beim Neuzeichnen gleich', JSON.stringify(gg.colorSlots) === slotsBefore && groups.find((x) => x.id === 'cash').children[0].value === 1000);
  // Käufe im Chart
  const gm = { positions: { AAPL: { qty: 3, cost: 900 } }, lev: [{ id: 'p', sym: 'AAPL', dir: 'short', lev: 2, qty: 1, entry: 300, margin: 150, openedAt: Date.now() }], transactions: [
    { sym: 'AAPL', side: 'buy', qty: 3, price: 300, total: 900, t: 1 },
    { sym: 'AAPL', side: 'sell', qty: 1, price: 320, total: 320, pnl: 20, t: 2 },
    { sym: 'AAPL', side: 'open', dir: 'short', lev: 2, qty: 1, price: 300, margin: 150, gross: 300, t: 3 },
    { sym: 'MSFT', side: 'buy', qty: 1, price: 400, total: 400, t: 4 },
  ] };
  const mk = tradeMarkers(gm, 'AAPL');
  t('Chart: jeder Kauf/Verkauf als Markierung (▲ grün / ▼ rot) mit Kurs und Zeit', mk.length === 3 && mk[0].shape === 'up' && mk[0].color === '--buy' && mk[1].shape === 'down' && mk[2].shape === 'down' && mk[0].v === 300 && mk[0].lines.some((l) => l.includes('Betrag')));
  t('Chart: Titel der Markierungen', tradeTitle(gm.transactions[0]) === 'Kauf' && tradeTitle(gm.transactions[2]) === 'Short 2× eröffnet' && !isUpTrade(gm.transactions[2]));
  const rl = refLinesFor(gm, 'AAPL');
  t('Chart: gestrichelte Linie für den Ø-Kaufkurs (300 $) + Short-Linien', rl[0].v === 300 && rl[0].color === '--avg' && rl.some((x) => x.color === '--sell' && Math.abs(x.v - 375) < 0.01), rl.map((x) => `${x.v}`).join(', '));
}

(async () => {
  // Spielstand mit Zeichnungen muss beim Start fehlerfrei laden (Modul frisch importieren)
  {
    const KEY = 'boersenspiel.game';
    const before = localStorage.getItem(KEY);
    let err = null;
    try {
      localStorage.setItem(KEY, JSON.stringify({ app: 'boersenspiel', version: 1, startCapital: 10000, cash: 10000, createdAt: Date.now(), positions: {}, orders: [], transactions: [], history: [{ t: Date.now(), v: 10000 }], drawings: { AAPL: [{ id: 'z', kind: 'h', p: 100, color: 'lila' }] }, bench: { SPY: { price: 600, t: Date.now() } } }));
      const fresh = await import(`../js/store.js?frisch=${Date.now()}`);
      if (fresh.game?.drawings?.AAPL?.[0]?.color !== 'lila') err = 'nicht geladen';
    } catch (e) {
      err = e.message;
    } finally {
      if (before == null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, before);
    }
    t('Start mit gespeicherten Zeichnungen und Vergleichswerten ohne Fehler', !err, err || '');
  }
  const lim = new RateLimiter(100, 3);
  const started = [];
  const t0 = performance.now();
  await Promise.all([...Array(7)].map((_, i) => lim.run(async () => { started.push(performance.now() - t0); }, 0)));
  t('Begrenzer: max. 3 pro Sekunde (7 Abrufe brauchen ≥ 2 s)', started[6] >= 1950 && started[2] < 200, started.map((x) => Math.round(x)).join(', '));
  const lim2 = new RateLimiter(2, 10);
  const order = [];
  const jobs = [lim2.run(async () => order.push('a')), lim2.run(async () => order.push('b'))];
  const low = lim2.run(async () => order.push('low'), 0);
  const high = lim2.run(async () => order.push('high'), 100);
  lim2.pause(0);
  await Promise.all(jobs);
  t('Begrenzer: 2 pro Minute → 3. Abruf wartet', order.length === 2);
  t('Begrenzer: höhere Priorität steht vorne in der Warteschlange', lim2.queue[0]?.priority === 100);
  lim2.dropBelow(1000, new Error('Test-Ende'));
  low.catch(() => {});
  high.catch(() => {});
  // ---------- Verfasser-Code (eigener Test-Code, nicht der echte) ----------
  {
    const TEST_SPEC = { salt: '00112233445566778899aabbccddeeff', iter: 1000, hash: '9bc4bd249309394b9cfaa9b542aa28acc6d7a44416156a22cf2be442f229ae93' };
    t('Verfasser: Code ohne Groß-/Kleinschreibung und Leerzeichen', normCode(' TestCode-123 ') === 'testcode-123');
    t('Verfasser: PBKDF2-Hash des Test-Codes stimmt', (await hashCode('testcode-123', TEST_SPEC)) === TEST_SPEC.hash);
    t('Verfasser: richtiger Code (auch groß geschrieben) öffnet', (await checkCode('testcode-123', TEST_SPEC)) && (await checkCode('TESTCODE-123 ', TEST_SPEC)));
    t('Verfasser: falscher oder leerer Code öffnet nicht', !(await checkCode('testcode-124', TEST_SPEC)) && !(await checkCode('', TEST_SPEC)) && !(await checkCode('   ', TEST_SPEC)));
    t('Verfasser: Wartezeit nach Fehlversuchen (ab 3: 30 s, dann doppelt, max. 15 min)', waitAfter(2) === 0 && waitAfter(3) === 30e3 && waitAfter(4) === 60e3 && waitAfter(20) === 15 * 60e3);
    t('Verfasser: im Code steht nur ein starker Hash (600.000 Runden, Salz)', AUTHOR_SPEC.iter >= 600000 && /^[0-9a-f]{32}$/.test(AUTHOR_SPEC.salt) && /^[0-9a-f]{64}$/.test(AUTHOR_SPEC.hash));
  }
  // ---------- Alle „i“-Knöpfe der App führen zu einer Erklärung ----------
  {
    const files = ['ui.js', 'views/home.js', 'views/depot.js', 'views/stock.js', 'views/order.js', 'views/levsheet.js', 'views/settings.js', 'views/sparen.js', 'views/watchlist.js', 'views/search.js', 'views/onboarding.js'];
    const topics = new Set();
    for (const f of files) {
      const src = await fetch(`../js/${f}`).then((r) => r.text());
      for (const m of src.matchAll(/infoBtn\('([a-z0-9-]+)'\)/g)) topics.add(m[1]);
      for (const m of src.matchAll(/labelInfo\([^;]*?,\s*'([a-z0-9-]+)'\s*[,)]/g)) topics.add(m[1]);
      for (const m of src.matchAll(/showHelp\('([a-z0-9-]+)'\)/g)) topics.add(m[1]);
    }
    for (const tag of ['div', 'span', 'h1', 'h2', 'h3', 'p', 'strong', 'label']) topics.delete(tag); // labelInfo(text, variable, 'h2')
    const bad = [...topics].filter((x) => !HELP[x] && !HELP_TO_LEX[x] && !LEX_BY_ID[x]);
    t(`Alle ${topics.size} „i“-Erklärungen der App gibt es`, topics.size > 30 && !bad.length, bad.join(', '));
  }
  document.getElementById('summary').textContent = `${pass} bestanden, ${fail} fehlgeschlagen`;
  document.getElementById('summary').className = fail ? 'fail' : 'ok';
  window.__testResult = { pass, fail };
})();
