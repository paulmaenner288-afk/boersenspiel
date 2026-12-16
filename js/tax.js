// Kapitalertragsteuer im Spiel – deutsches Steuerrecht, vereinfacht. Reine Rechenfunktionen (testbar).
//
// • Abgeltungsteuer 25 % + Solidaritätszuschlag (5,5 % davon) = 26,375 %. Mit Kirchensteuer (8 % oder 9 %)
//   sinkt die Abgeltungsteuer leicht (§ 32d Abs. 1 EStG) → insgesamt 27,82 % bzw. 27,99 %.
// • Sparerpauschbetrag 1.000 € (2.000 € bei Zusammenveranlagung) pro Jahr.
// • Verlustverrechnung wie bei einer deutschen Bank: Verluste aus Aktienverkäufen nur mit Aktiengewinnen
//   (Aktientopf), alle übrigen Verluste mit allen Gewinnen (allgemeiner Topf). Übrige Verluste werden ins
//   nächste Jahr vorgetragen. Spätere Verluste im selben Jahr führen zu einer Erstattung.
// • Aktien-ETFs: Teilfreistellung 30 % (§ 20 InvStG) – nur 70 % des Gewinns (bzw. Verlusts) zählen.
// • Kryptowährungen: privates Veräußerungsgeschäft (§ 23 EStG) – nach mehr als einem Jahr Haltedauer
//   steuerfrei, sonst persönlicher Steuersatz, sobald der Jahresgewinn die Freigrenze von 1.000 € erreicht.
//   Welche Coins zuerst verkauft werden, bestimmt die FIFO-Methode („first in, first out“).
// • Hebel- und Short-Positionen gelten wie Differenzkontrakte (CFDs) als Termingeschäfte → allgemeiner Topf.
// Das Spiel rechnet in US-Dollar; Beträge werden 1:1 wie Euro behandelt (keine Währungsumrechnung).

import { round2 } from './util.js';
import { isCrypto } from './symbols.js';

export const TAX_DEFAULT = { enabled: false, church: 0, allowance: 1000, cryptoRate: 30 };
export const CHURCH_RATES = [0, 8, 9];
export const ALLOWANCES = [1000, 2000];
export const CRYPTO_FREE_LIMIT = 1000; // Freigrenze für private Veräußerungsgeschäfte (seit 2024)

export function normTax(t) {
  const x = { ...TAX_DEFAULT, ...(t && typeof t === 'object' ? t : {}) };
  return {
    enabled: !!x.enabled,
    church: CHURCH_RATES.includes(+x.church) ? +x.church : 0,
    allowance: ALLOWANCES.includes(+x.allowance) ? +x.allowance : 1000,
    cryptoRate: Number.isFinite(+x.cryptoRate) ? Math.min(50, Math.max(0, +x.cryptoRate)) : 30,
  };
}

// Steuersätze auf Kapitalerträge (als Anteil, z. B. 0,26375)
export function taxRates(church = 0) {
  const k = (+church || 0) / 100;
  const kap = 1 / (4 + k); // § 32d Abs. 1 Satz 4 EStG (ohne ausländische Quellensteuer)
  const soli = kap * 0.055;
  const kist = kap * k;
  return { kap, soli, kist, total: kap + soli + kist };
}

// Teilfreistellung (InvStG): Aktien-ETFs 30 %, Anleihen-, Rohstoff- und Krypto-ETFs 0 %
const NO_TFS = new Set([
  'BND', 'AGG', 'TLT', 'SHY', 'TIP', 'LQD', 'HYG', 'IEF', 'GOVT', 'BNDX', 'VGIT', 'VGLT', 'VGSH', 'MUB', 'EMB', 'JNK', 'SGOV', 'BIL',
  'GLD', 'IAU', 'SLV', 'CPER', 'USO', 'DBC', 'UNG', 'PPLT', 'IBIT', 'FBTC', 'ETHA', 'GBTC', 'BITO', 'ARKB', 'BITB',
]);
export function partialExemption(sym, type) {
  if (type !== 'etf') return 0;
  return NO_TFS.has(sym) ? 0 : 0.3;
}

// Topf einer Realisierung: 'stock' (Aktien), 'other' (allgemein), 'crypto' (§ 23 EStG)
export function potOf({ sym, type, lev = false }) {
  if (lev) return 'other';
  if (type === 'crypto' || isCrypto(sym)) return 'crypto';
  return type === 'etf' ? 'other' : 'stock';
}

// Kaufposten (FIFO) verbrauchen. lots: [{ q, c, t }] = Menge, Kosten inkl. Gebühr, Kaufzeit – wird verändert.
export function takeLots(lots, qty) {
  const used = [];
  let need = qty;
  while (need > 1e-12 && lots.length) {
    const l = lots[0];
    const take = Math.min(l.q, need);
    const cost = l.q > 0 ? l.c * (take / l.q) : 0;
    used.push({ q: take, c: cost, t: l.t });
    l.q -= take;
    l.c -= cost;
    need -= take;
    if (l.q <= 1e-10) lots.shift();
  }
  return { used, missing: Math.max(0, need) };
}

// Mehr als ein Jahr gehalten? (§ 23 Abs. 1 Nr. 2 EStG: Verkauf „innerhalb eines Jahres“ ist steuerpflichtig).
// Die Frist endet mit Ablauf des Jahrestags (§ 188 Abs. 2 BGB, deutsche Zeit) – steuerfrei erst ab dem Tag danach.
// Gab es den Tag im Folgejahr nicht (Kauf am 29. Februar), endet sie am letzten Tag des Monats (§ 188 Abs. 3 BGB).
const ymdFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' });
export function heldOverYear(buyT, sellT) {
  const [y, m, d] = ymdFmt.format(buyT).split('-');
  const anniversary = `${+y + 1}-${m}-${d}`; // als Text vergleichbar; „2025-02-29“ liegt vor „2025-03-01“
  return ymdFmt.format(sellT) > anniversary;
}

// Steuerliche Wirkung eines Verkaufs: { pot, gain, taxable, free }.
// used: verbrauchte Kaufposten (FIFO), proceeds: Erlös nach Gebühr.
export function saleRealization({ sym, type, proceeds, used, t }) {
  const pot = potOf({ sym, type });
  const cost = used.reduce((s, u) => s + u.c, 0);
  const gain = proceeds - cost;
  if (pot !== 'crypto') {
    const taxable = gain * (1 - partialExemption(sym, type));
    return { pot, gain: round2(gain), taxable: round2(taxable), free: round2(gain - taxable) };
  }
  const totalQ = used.reduce((s, u) => s + u.q, 0) || 1;
  let taxable = 0;
  let free = 0;
  for (const u of used) {
    const part = proceeds * (u.q / totalQ) - u.c;
    if (heldOverYear(u.t, t)) free += part;
    else taxable += part;
  }
  return { pot, gain: round2(gain), taxable: round2(taxable), free: round2(free) };
}

const yearFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', year: 'numeric' });
export function taxYear(t) {
  return yearFmt.format(t);
}

export function emptyYear() {
  return { stock: 0, other: 0, crypto: 0, free: 0, paid: 0 };
}

// Ein Steuerjahr berechnen. led: { stock, other, crypto }, carry: vorgetragene Verluste (positiv).
export function computeYear(led, carry = {}, settings = TAX_DEFAULT) {
  const s = normTax(settings);
  let stock = (led?.stock || 0) - (carry.stock || 0);
  const other = (led?.other || 0) - (carry.other || 0);
  let stockCarry = 0;
  let otherCarry = 0;
  if (stock < 0) { stockCarry = -stock; stock = 0; }
  let base = stock + other;
  if (base < 0) { otherCarry = -base; base = 0; }
  const allowanceUsed = Math.min(s.allowance, base);
  const taxable = base - allowanceUsed;
  const r = taxRates(s.church);
  const kap = round2(taxable * r.kap);
  const soli = round2(taxable * r.soli);
  const kist = round2(taxable * r.kist);
  // Krypto (§ 23 EStG): Freigrenze gilt für den Gewinn des Jahres; Vorträge erst, wenn er sie erreicht
  const cGain = led?.crypto || 0;
  let cTaxable = 0;
  let cCarry = carry.crypto || 0;
  if (cGain < 0) cCarry += -cGain;
  else if (cGain >= CRYPTO_FREE_LIMIT) {
    cTaxable = Math.max(0, cGain - cCarry);
    cCarry = Math.max(0, cCarry - cGain);
  }
  const cryptoTax = round2(cTaxable * (s.cryptoRate / 100));
  return {
    base: round2(base), allowanceUsed: round2(allowanceUsed), taxable: round2(taxable),
    kap, soli, kist, abgeltung: round2(kap + soli + kist),
    cryptoGain: round2(cGain), cryptoTaxable: round2(cTaxable), cryptoTax,
    total: round2(kap + soli + kist + cryptoTax),
    carryOut: { stock: round2(stockCarry), other: round2(otherCarry), crypto: round2(cCarry) },
  };
}

// Alle Jahre der Reihe nach (mit Verlustvortrag)
export function taxOverview(taxYears, settings) {
  const years = Object.keys(taxYears || {}).sort();
  let carry = { stock: 0, other: 0, crypto: 0 };
  const out = {};
  for (const y of years) {
    const r = computeYear(taxYears[y], carry, settings);
    out[y] = { ...r, carryIn: carry, paid: round2(taxYears[y].paid || 0) };
    carry = r.carryOut;
  }
  return { years: out, carry };
}

// Steuer des Jahres neu berechnen: Differenz zur schon gebuchten Steuer (positiv = zahlen, negativ = Erstattung)
export function yearDelta(taxYears, year, settings) {
  const ov = taxOverview(taxYears, settings);
  return round2((ov.years[year]?.total || 0) - (taxYears?.[year]?.paid || 0));
}

// Realisierung buchen und Steuer ausgleichen. Verändert taxYears; liefert die gebuchte Steuer (± Erstattung).
export function bookTax(taxYears, { t, pot, taxable, free = 0 }, settings) {
  const y = taxYear(t);
  const led = (taxYears[y] ||= emptyYear());
  led[pot] = round2((led[pot] || 0) + taxable);
  if (free) led.free = round2((led.free || 0) + free);
  const delta = yearDelta(taxYears, y, settings);
  led.paid = round2((led.paid || 0) + delta);
  return delta;
}

// Geschätzte Steuer, wenn zusätzlich diese Realisierungen jetzt stattfänden (z. B. „alles verkaufen“)
export function estimateTax(taxYears, items, settings, t = Date.now()) {
  const copy = structuredClone(taxYears || {});
  let sum = 0;
  for (const it of items) sum += bookTax(copy, { t, ...it }, settings);
  return round2(sum);
}
