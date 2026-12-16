// Hebel- und Short-Positionen: reine Rechenfunktionen (ohne Netz, ohne Oberfläche) – dadurch testbar.
//
// Funktionsweise wie Differenzkontrakte (CFDs) bei Online-Brokern, vereinfacht:
// • Der Einsatz (Sicherheitsleistung, „Margin“) wird vom Bargeld geblockt; die Position ist Einsatz × Hebel groß.
// • Gewinn/Verlust = Menge × Kursänderung. Long gewinnt bei steigenden, Short bei fallenden Kursen.
// • Finanzierungskosten laufen jeden Tag: bei Long auf das geliehene Geld, bei Short als Leihgebühr.
// • Fällt das Kapital der Position auf 50 % des Einsatzes, wird sie automatisch geschlossen
//   (Glattstellung wie nach den ESMA-Regeln für Privatanleger). Ab 75 % gibt es eine Warnung.
// • Keine Nachschusspflicht: Ein Verlust über den Einsatz hinaus (z. B. bei einer Kurslücke über Nacht)
//   wird vom Bargeld bezahlt – aber nie unter 0 $ (Negativsaldoschutz).

export const LEVERAGES = { long: [2, 5, 10], short: [1, 2, 5, 10] };
export const CLOSE_OUT = 0.5; // automatische Schließung bei 50 % des Einsatzes
export const WARN_AT = 0.75; // Warnung ab 75 %
export const FIN_RATES = { long: 0.06, short: 0.03 }; // pro Jahr
const YEAR_MS = 365 * 864e5;

export const dirSign = (dir) => (dir === 'short' ? -1 : 1);
export const isLevDir = (dir) => dir === 'long' || dir === 'short';

// Bemessungsgrundlage der Finanzierung: Long = geliehenes Geld, Short = Positionswert beim Einstieg
export function finBase(p) {
  return p.dir === 'short' ? p.qty * p.entry : Math.max(0, p.qty * p.entry - p.margin);
}
export function finPerDay(p) {
  return (finBase(p) * FIN_RATES[p.dir]) / 365;
}
export function finCost(p, now = Date.now()) {
  return (finBase(p) * FIN_RATES[p.dir] * Math.max(0, now - p.openedAt)) / YEAR_MS;
}

// Kurs, bei dem die Position automatisch geschlossen wird (inkl. bisheriger Finanzierungskosten)
export function liqPrice(p, now = Date.now()) {
  const s = dirSign(p.dir);
  const room = (1 - CLOSE_OUT) * p.margin - finCost(p, now);
  return Math.max(0, p.entry - (s * room) / p.qty);
}

// Zustand bei einem Kurs: Gewinn/Verlust, Finanzierung, Kapital der Position, Anteil am Einsatz
export function levState(p, price, now = Date.now()) {
  const pnl = p.qty * (price - p.entry) * dirSign(p.dir);
  const fin = finCost(p, now);
  const equity = p.margin + pnl - fin;
  return {
    pnl, fin, equity,
    ratio: p.margin > 0 ? equity / p.margin : 0,
    liq: liqPrice(p, now),
    notional: p.qty * price,
    pct: p.margin > 0 ? (pnl - fin) / p.margin : 0,
  };
}

// Wie weit darf sich der Kurs gegen die Position bewegen, bis sie geschlossen wird? (ohne Finanzierung)
export function moveToCloseOut(lev) {
  return (1 - CLOSE_OUT) / lev;
}

// Schließen: was kommt aufs Konto? Negativsaldoschutz: das Bargeld fällt nie unter 0.
// Liefert { back, result, absorbed } – back: Gutschrift (kann negativ sein), result: tatsächliches Ergebnis
// des Trades nach allen Kosten (inkl. Eröffnungsgebühr), absorbed: vom Negativsaldoschutz übernommener Verlust.
export function closeAmounts(p, price, closeFee, cash, now = Date.now()) {
  const st = levState(p, price, now);
  let back = p.margin + st.pnl - st.fin - closeFee;
  let absorbed = 0;
  if (cash + back < 0) {
    absorbed = -(cash + back);
    back = -cash;
  }
  const result = back - p.margin - (p.fee || 0);
  return { back, result, absorbed, pnl: st.pnl, fin: st.fin };
}
