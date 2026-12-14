// Logik-Tests: Börsenzeiten, Orders, Gebühren, Zahlen-Eingabe, Abruf-Begrenzer.
// Verändert keinen Spielstand (nur reine Funktionen mit Test-Objekten).

import * as market from '../js/market.js';
import { parseNum, fmtClock, round2, fmtMoney, fmtPrice, toneOf, setKids } from '../js/util.js';
import { previewOrder, applyFill, feeFor, orderTriggered, maxBuyAmount, availableCash, reservedCash } from '../js/trade.js';
import { DEFAULT_RULES, parseImport } from '../js/store.js';
import { localSearch } from '../js/symbols.js';
import { RateLimiter } from '../js/api.js';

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
t('Kurs unter 1 $ mit 4 Nachkommastellen: 0,4567 $', fmtPrice(0.4567).includes('0,4567'), fmtPrice(0.4567));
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
(async () => {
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
  document.getElementById('summary').textContent = `${pass} bestanden, ${fail} fehlgeschlagen`;
  document.getElementById('summary').className = fail ? 'fail' : 'ok';
  window.__testResult = { pass, fail };
})();
