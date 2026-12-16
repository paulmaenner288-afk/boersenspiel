// Depot-Statistiken: reine Rechenfunktionen (ohne Netz, ohne Oberfläche) – dadurch testbar.
// Grundlage ist der gespeicherte Verlauf des Gesamtvermögens (die App speichert ihn alle
// 5 Minuten, solange sie geöffnet ist) und die echten aktuellen Kurse.

const EPS_MONEY = 0.005; // unter einem halben Cent gilt als „±0“

// Zeiträume für Verlauf und Veränderungen
export const PERIODS = [
  { key: 'heute', label: 'Heute', text: 'heute' },
  { key: 'woche', label: 'Woche', text: 'in 7 Tagen', days: 7 },
  { key: 'monat', label: 'Monat', text: 'in 30 Tagen', days: 30 },
  { key: 'jahr', label: 'Jahr', text: 'in einem Jahr', days: 365 },
  { key: 'start', label: 'Seit Start', text: 'seit Spielstart' },
];

const berlinFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Berlin', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
function berlinOffset(ms) {
  const o = {};
  for (const p of berlinFmt.formatToParts(new Date(ms))) o[p.type] = p.value;
  return Date.UTC(+o.year, +o.month - 1, +o.day, (+o.hour) % 24, +o.minute, +o.second) - Math.floor(ms / 1000) * 1000;
}
// 0:00 Uhr deutscher Zeit am Tag von ms (sommerzeitsicher)
export function berlinMidnight(ms) {
  const local = ms + berlinOffset(ms);
  const d = new Date(local);
  const guess = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  let t = guess - berlinOffset(guess);
  t = guess - berlinOffset(t);
  return t;
}

export function periodStart(key, now, createdAt) {
  if (key === 'start') return createdAt;
  if (key === 'heute') return Math.max(createdAt, berlinMidnight(now));
  const p = PERIODS.find((x) => x.key === key);
  return Math.max(createdAt, now - (p?.days || 0) * 864e5);
}

// Letzter Punkt bis einschließlich t (oder der erste Punkt, falls t davor liegt)
export function valueAt(points, t) {
  let ref = null;
  for (const p of points) {
    if (p.t <= t) ref = p;
    else break;
  }
  return ref || points[0] || null;
}

// Anteilswert eines Verlaufspunkts (u = Anteile). Aufladungen kaufen neue Anteile zum aktuellen Wert –
// dadurch zählen sie nicht als Gewinn (zeitgewichtete Rendite, wie bei einem Fonds).
export function navOf(p) {
  return p && p.u > 0 ? p.v / p.u : null;
}

// Veränderung seit „from“: Bezug ist der letzte gespeicherte Wert bis zu diesem Zeitpunkt.
// now: aktueller Wert (Zahl) oder Punkt { v, u, d } – mit u/d bleiben Aufladungen außen vor.
export function changeSince(points, now, from) {
  const cur = typeof now === 'number' ? { v: now } : now;
  if (!points?.length || !Number.isFinite(cur?.v)) return null;
  const ref = valueAt(points, from);
  const abs = (cur.v - (cur.d || 0)) - (ref.v - (ref.d || 0));
  const nr = navOf(ref);
  const nc = navOf(cur);
  const pct = nr && nc ? nc / nr - 1 : ref.v ? abs / ref.v : null;
  return { abs, pct, refV: ref.v, refT: ref.t };
}

// Höchststand und größter Rückgang vom jeweiligen Höchststand (Max. Drawdown)
// Rückgänge in % rechnet die Funktion mit dem Anteilswert (Aufladungen sind kein Kursgewinn);
// Höchststand und die Beträge beim Rückgang sind echte Vermögenswerte.
export function drawdown(points) {
  let peak = -Infinity;
  let peakT = null;
  let peakN = -Infinity;
  let peakNV = null;
  let peakNT = null;
  const out = { peak: null, peakT: null, maxDD: 0, ddPeak: null, ddPeakT: null, ddLow: null, ddLowT: null, current: 0 };
  for (const p of points || []) {
    if (!Number.isFinite(p.v)) continue;
    if (p.v > peak) { peak = p.v; peakT = p.t; }
    const n = navOf(p) ?? p.v;
    if (n > peakN) { peakN = n; peakNV = p.v; peakNT = p.t; }
    const dd = peakN > 0 ? (peakN - n) / peakN : 0;
    if (dd > out.maxDD) Object.assign(out, { maxDD: dd, ddPeak: peakNV, ddPeakT: peakNT, ddLow: p.v, ddLowT: p.t });
  }
  if (peakT == null) return out;
  const last = points.at(-1);
  const nLast = navOf(last) ?? last.v;
  return { ...out, peak, peakT, current: peakN > 0 ? Math.max(0, (peakN - nLast) / peakN) : 0 };
}

// Positionen auswerten. items: [{ sym, name, type, value, cost }] (value = null ohne Kurs)
export function positionsSummary(items) {
  const priced = (items || []).filter((x) => Number.isFinite(x.value) && x.cost > 0)
    .map((x) => ({ ...x, pnl: x.value - x.cost, pnlPct: (x.value - x.cost) / x.cost }));
  const sorted = priced.slice().sort((a, b) => b.pnlPct - a.pnlPct);
  return {
    count: priced.length,
    best: sorted[0] || null,
    worst: sorted.length > 1 ? sorted.at(-1) : null,
    winners: priced.filter((x) => x.pnl > EPS_MONEY).length,
    losers: priced.filter((x) => x.pnl < -EPS_MONEY).length,
  };
}

// Verkäufe und geschlossene Hebel-/Short-Positionen: realisierter Gewinn/Verlust, Trefferquote, Steuer
export function realizedStats(transactions) {
  const sells = (transactions || []).filter((t) => (t.side === 'sell' || t.side === 'close') && Number.isFinite(t.pnl));
  const wins = sells.filter((t) => t.pnl > EPS_MONEY).length;
  const losses = sells.filter((t) => t.pnl < -EPS_MONEY).length;
  return {
    realized: sells.reduce((s, t) => s + t.pnl, 0),
    tax: (transactions || []).reduce((s, t) => s + (Number.isFinite(t.tax) ? t.tax : 0), 0),
    sells: sells.length,
    wins,
    losses,
    hitRate: sells.length ? wins / sells.length : null,
  };
}

// Aufteilung nach Art. positions: { sym: { qty, cost, type } }, priceOf(sym) → Kurs oder null
export function allocationByType(positions, priceOf, cash) {
  const out = { stock: 0, etf: 0, crypto: 0, lev: 0, cash: Math.max(0, cash || 0) };
  for (const [sym, p] of Object.entries(positions || {})) {
    const price = priceOf(sym);
    const v = Number.isFinite(price) ? p.qty * price : p.cost; // ohne Kurs zählt der Kaufwert
    const k = p.type === 'etf' ? 'etf' : p.type === 'crypto' ? 'crypto' : 'stock';
    out[k] += v;
  }
  return out;
}

// Vergleich mit einem Index/Wert. points: Vermögen [{t, v}] (inkl. aktuellem Wert am Ende),
// start: { price, t } Kurs des Vergleichswerts zu Beginn, benchNow: aktueller Kurs.
// Gerechnet wird ab demselben Zeitpunkt (start.t) für beide – nur so ist der Vergleich fair.
export function compareToBenchmark(points, start, benchNow) {
  if (!points?.length || !(start?.price > 0) || !(benchNow > 0)) return null;
  const ref = valueAt(points, start.t);
  const last = points.at(-1);
  const nr = navOf(ref);
  const nl = navOf(last);
  const myPct = nr && nl ? nl / nr - 1 : ref.v ? last.v / ref.v - 1 : 0;
  const benchPct = benchNow / start.price - 1;
  return { myPct, benchPct, diffPts: (myPct - benchPct) * 100, since: Math.max(start.t, ref.t), refV: ref.v };
}

// Kurven für den Vergleichs-Chart (jeweils in % seit start.t).
// benchPoints: [{ t, price }] aus dem gespeicherten Verlauf.
export function benchmarkSeries(points, start, benchPoints, benchNow, now) {
  const ref = valueAt(points, start.t);
  const t0 = Math.max(start.t, ref.t);
  const nr = navOf(ref);
  const rel = (p) => (nr && navOf(p) ? navOf(p) / nr - 1 : p.v / ref.v - 1);
  const me = [{ t: t0, v: 0 }, ...points.filter((p) => p.t > t0).map((p) => ({ t: p.t, v: rel(p) }))];
  const bench = [{ t: t0, v: 0 }, ...(benchPoints || []).filter((p) => p.t > t0 && p.price > 0).map((p) => ({ t: p.t, v: p.price / start.price - 1 }))];
  if (benchNow > 0 && now > (bench.at(-1)?.t || 0)) bench.push({ t: now, v: benchNow / start.price - 1 });
  return { me, bench };
}

// Welcher Chart-Zeitraum von Twelve Data deckt die Zeit seit `fromT` ab (möglichst fein)?
// 1T bei Aktien nur, wenn der Start am selben New Yorker Handelstag liegt (1T = letzte Sitzung).
export function compareRange(fromT, now, { crypto = false, sameSession = false } = {}) {
  const span = now - fromT;
  if (span <= 20 * 3600e3 && (crypto || sameSession)) return '1T';
  if (span <= 6.5 * 864e5) return '1W';
  if (span <= 30 * 864e5) return '1M';
  if (span <= 365 * 864e5) return '1J';
  if (span <= 5 * 365 * 864e5) return '5J';
  return 'Gesamt';
}

// Prozentpunkte deutsch: 0,59
export function fmtPts(x) {
  return Math.abs(x).toFixed(2).replace('.', ',');
}
