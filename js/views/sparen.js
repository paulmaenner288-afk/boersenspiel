// Reiter „ETF & Sparplan“: Zinseszins-/Sparplanrechner mit Schiebereglern, Diagramm „eingezahlt vs.
// Zinseszins-Gewinn“, Vergleich mit Geld, das unverzinst herumliegt (inkl. Inflation), ETF-Wissen und
// das Altersvorsorgedepot (Stand Dezember 2026, mit Quellen). Allgemeine Infos – keine Anlageberatung.

import { el, icon, setKids, addKids, fmtPct } from '../util.js';
import { infoBtn } from '../ui.js';

const NS = 'http://www.w3.org/2000/svg';
const eur = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const eurC = new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 1 });
const fmtEur = (v) => eur.format(Math.round(v));
const fmtEurAxis = (v) => (v >= 1e4 ? `${eurC.format(v)} €` : fmtEur(v));
const pctDe = (v, d = 1) => `${v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d })} %`;

// ---------------- Rechnen ----------------
// Sparplan mit monatlicher Einzahlung (am Monatsende) und monatlicher Verzinsung.
// rate, ter, inflation in % pro Jahr; die Rendite nach Kosten ist rate − ter (effektiv pro Jahr).
export function savingsPlan({ monthly = 0, years = 1, rate = 0, start = 0, inflation = 0, ter = 0 } = {}) {
  const net = (rate - ter) / 100;
  const m = (1 + net) ** (1 / 12) - 1;
  const months = Math.max(0, Math.round(years * 12));
  let value = start;
  let paid = start;
  const pts = [{ year: 0, value, paid, real: value, cashReal: paid }];
  for (let i = 1; i <= months; i++) {
    value = value * (1 + m) + monthly;
    paid += monthly;
    if (i % 12 === 0 || i === months) {
      const defl = (1 + inflation / 100) ** (i / 12);
      pts.push({ year: i / 12, value, paid, real: value / defl, cashReal: paid / defl });
    }
  }
  const defl = (1 + inflation / 100) ** (months / 12);
  return { final: value, paid, gain: value - paid, real: value / defl, cashReal: paid / defl, inflationLoss: paid - paid / defl, pts };
}

// Grundzulage im Altersvorsorgedepot (beschlossene Fassung): 50 % auf die ersten 360 € Eigenbeitrag,
// 25 % auf den Teil bis 1.800 € – höchstens 540 € im Jahr. Unter 120 € Jahresbeitrag keine Zulage (laut Finanztip).
export function grundzulage(yearOwn) {
  if (!(yearOwn >= 120)) return 0;
  const b = Math.min(yearOwn, 1800);
  return 0.5 * Math.min(b, 360) + 0.25 * Math.max(0, b - 360);
}

// ---------------- Bilder ----------------
function svgNode(tag, attrs = {}, ...kids) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, String(v));
  for (const k of kids) if (k) n.append(k);
  return n;
}

// Schlafende Goldmünze mit „Zzz“ (für den Werbekasten)
export function sleepyCoin({ size = 96 } = {}) {
  const id = `sl${Math.random().toString(36).slice(2, 7)}`;
  return svgNode('svg', { viewBox: '0 0 120 100', width: size, height: size * (100 / 120), class: 'sleepy-coin', 'aria-hidden': 'true' },
    svgNode('defs', {},
      svgNode('radialGradient', { id, cx: 0.38, cy: 0.32, r: 0.75 },
        svgNode('stop', { offset: 0, 'stop-color': '#fff1b8' }), svgNode('stop', { offset: 0.55, 'stop-color': '#f6c445' }), svgNode('stop', { offset: 1, 'stop-color': '#c98d0c' }))),
    svgNode('ellipse', { cx: 50, cy: 92, rx: 30, ry: 4, fill: '#000', opacity: 0.12 }),
    svgNode('circle', { cx: 50, cy: 54, r: 34, fill: '#c98d0c' }),
    svgNode('circle', { cx: 50, cy: 54, r: 29.5, fill: `url(#${id})` }),
    svgNode('circle', { cx: 50, cy: 54, r: 27, fill: 'none', stroke: '#fff4c9', 'stroke-opacity': 0.7, 'stroke-width': 1.2 }),
    // geschlossene Augen, Lächeln, Wangen
    svgNode('path', { d: 'M36 50q5 5 10 0M54 50q5 5 10 0', fill: 'none', stroke: '#6b4700', 'stroke-width': 2.6, 'stroke-linecap': 'round' }),
    svgNode('path', { d: 'M44 63q6 5 12 0', fill: 'none', stroke: '#6b4700', 'stroke-width': 2.4, 'stroke-linecap': 'round' }),
    svgNode('circle', { cx: 35, cy: 59, r: 3.4, fill: '#f08a6c', opacity: 0.55 }),
    svgNode('circle', { cx: 65, cy: 59, r: 3.4, fill: '#f08a6c', opacity: 0.55 }),
    svgNode('path', { d: 'M30 40a26 26 0 0 1 30-14a30 30 0 0 0-30 14z', fill: '#fff', opacity: 0.45 }),
    svgNode('text', { x: 84, y: 34, class: 'zzz z1' }, document.createTextNode('Z')),
    svgNode('text', { x: 96, y: 22, class: 'zzz z2' }, document.createTextNode('z')),
    svgNode('text', { x: 106, y: 12, class: 'zzz z3' }, document.createTextNode('z')),
  );
}

// Gefüllter Teil der Schieberegler-Spur (CSS-Variable --fill)
function rangeFill(input) {
  const min = +input.min || 0;
  const max = +input.max || 100;
  input.style.setProperty('--fill', `${(((+input.value - min) / (max - min || 1)) * 100).toFixed(2)}%`);
}

// Gestapelte Säulen pro Jahr: unten eingezahlt, oben Zinseszins-Gewinn. Hover/Antippen zeigt die Werte.
function stackChart() {
  const wrap = el('div', { class: 'stack-chart' });
  const svg = svgNode('svg', { class: 'stack-svg', role: 'img' });
  const tip = el('div', { class: 'chart-tip', hidden: true });
  addKids(wrap, svg, tip);
  let pts = [];
  let active = -1;
  const H = 240;
  function draw() {
    const W = Math.max(280, wrap.clientWidth || 600);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.replaceChildren();
    const data = pts.slice(1);
    if (!data.length) return;
    const max = Math.max(...data.map((p) => p.value), ...data.map((p) => p.paid)) || 1;
    const step = niceStep(max, 4);
    const top = Math.ceil(max / step) * step;
    const pl = 4;
    const pr = 62;
    const pt = 10;
    const pb = 24;
    const pw = W - pl - pr;
    const ph = H - pt - pb;
    const y = (v) => pt + ph - (v / top) * ph;
    const grid = svgNode('g', { class: 'st-grid' });
    for (let v = 0; v <= top + 1e-9; v += step) {
      const yy = Math.round(y(v)) + 0.5;
      grid.append(svgNode('line', { x1: pl, x2: pl + pw, y1: yy, y2: yy }));
      grid.append(svgNode('text', { x: pl + pw + 8, y: yy + 4, class: 'st-axis' }, document.createTextNode(fmtEurAxis(v))));
    }
    svg.append(grid);
    const n = data.length;
    const colW = pw / n;
    const gap = n > 30 ? 1 : 2;
    const bw = Math.max(1.5, colW - gap);
    const cols = svgNode('g');
    data.forEach((p, i) => {
      const x = pl + i * colW + gap / 2;
      const gain = Math.max(0, p.value - p.paid);
      const loss = Math.max(0, p.paid - p.value);
      const paidTop = y(p.paid - loss);
      const g = svgNode('g', { class: `st-col ${i === active ? 'is-active' : ''}` });
      const hPaid = y(0) - paidTop;
      if (gain > 0.5) {
        g.append(svgNode('rect', { x, y: paidTop, width: bw, height: Math.max(0, hPaid), class: 'st-paid' }));
        const gTop = y(p.value);
        const hGain = Math.max(0, paidTop - gTop - (hPaid > 2 ? 2 : 0));
        if (hGain > 0.3) g.append(svgNode('path', { d: roundTop(x, gTop, bw, hGain, Math.min(4, bw / 2)), class: 'st-gain' }));
      } else {
        g.append(svgNode('path', { d: roundTop(x, paidTop, bw, Math.max(0, hPaid), Math.min(4, bw / 2)), class: 'st-paid' }));
      }
      cols.append(g);
    });
    svg.append(cols);
    // Jahresbeschriftung
    const every = n <= 10 ? 1 : n <= 20 ? 5 : 10;
    const labels = svgNode('g', { class: 'st-axis' });
    data.forEach((p, i) => {
      const yr = Math.round(p.year * 10) / 10;
      if (yr % every !== 0 && i !== n - 1) return;
      if (i === n - 1 && yr % every !== 0 && n > 10 && (n - 1) % every > every - 3) return;
      labels.append(svgNode('text', { x: pl + i * colW + colW / 2, y: H - 6, 'text-anchor': 'middle' }, document.createTextNode(String(yr))));
    });
    svg.append(labels);
    // Trefferflächen (größer als die Säulen)
    const hit = svgNode('g');
    data.forEach((p, i) => {
      const r = svgNode('rect', { x: pl + i * colW, y: pt, width: colW, height: ph, fill: 'transparent', class: 'st-hit' });
      r.addEventListener('pointerenter', () => show(i));
      r.addEventListener('pointerdown', () => show(i));
      hit.append(r);
    });
    hit.addEventListener('pointerleave', () => show(-1));
    svg.append(hit);
    svg.setAttribute('aria-label', `Eingezahlt und Zinseszins-Gewinn pro Jahr. Nach ${data.at(-1).year} Jahren: eingezahlt ${fmtEur(data.at(-1).paid)}, Gewinn ${fmtEur(data.at(-1).value - data.at(-1).paid)}, zusammen ${fmtEur(data.at(-1).value)}.`);
    renderTip(W, colW, pl);
  }
  let tipSide = null;
  function renderTip(W, colW, pl) {
    const p = pts[active + 1];
    if (active < 0 || !p) { tip.hidden = true; tipSide = null; return; }
    setKids(tip,
      el('div', { class: 'tip-time', text: `nach ${String(p.year).replace('.', ',')} ${p.year === 1 ? 'Jahr' : 'Jahren'}` }),
      el('div', { class: 'tip-row' }, el('span', { class: 'tip-key st-key-paid' }), el('span', { class: 'tip-name', text: 'eingezahlt' }), el('strong', { text: fmtEur(p.paid) })),
      el('div', { class: 'tip-row' }, el('span', { class: 'tip-key st-key-gain' }), el('span', { class: 'tip-name', text: p.value >= p.paid ? 'Zinseszins-Gewinn' : 'Verlust' }), el('strong', { text: fmtEur(p.value - p.paid) })),
      el('div', { class: 'tip-row' }, el('span', { class: 'tip-name', text: 'zusammen' }), el('strong', { text: fmtEur(p.value) })),
      el('div', { class: 'tip-extra', text: `Kaufkraft heute: ${fmtEur(p.real)}` }));
    tip.hidden = false;
    const x = pl + active * colW + colW / 2;
    const tw = tip.offsetWidth;
    // Seite nur wechseln, wenn es rechts nicht mehr passt (mit Puffer zurück) – kein Hin- und Herspringen
    if (tipSide !== 'left' && x + 12 + tw > W - 4) tipSide = 'left';
    else if (tipSide === 'left' && x + 12 + tw <= W - 52) tipSide = 'right';
    const left = tipSide === 'left' ? x - tw - 12 : x + 12;
    tip.style.left = `${Math.max(4, Math.min(W - tw - 4, left))}px`;
  }
  function show(i) {
    if (i === active) return;
    active = i;
    draw();
  }
  const ro = new ResizeObserver(() => draw());
  ro.observe(wrap);
  return { node: wrap, update(p) { pts = p; if (active >= pts.length - 1) active = -1; draw(); }, destroy: () => ro.disconnect() };
}
function roundTop(x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h));
  return `M${x} ${y + h}V${y + rr}Q${x} ${y} ${x + rr} ${y}H${x + w - rr}Q${x + w} ${y} ${x + w} ${y + rr}V${y + h}Z`;
}
function niceStep(span, count) {
  const raw = span / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const nn = raw / mag;
  return (nn <= 1 ? 1 : nn <= 2 ? 2 : nn <= 2.5 ? 2.5 : nn <= 5 ? 5 : 10) * mag;
}

// ---------------- Inhalte ----------------
const SOURCES = [
  { name: 'Deutscher Bundestag: „Bundestag beschließt das Altersvorsorgedepot“ (Beschluss vom 27.03.2026)', url: 'https://www.bundestag.de/dokumente/textarchiv/2026/kw13-de-altersvorsorge-1156798' },
  { name: 'Bundesgesetzblatt Teil I 2026 Nr. 156 – Altersvorsorgereformgesetz', url: 'https://www.recht.bund.de/bgbl/1/2026/156/regelungstext.pdf?__blob=publicationFile&v=1' },
  { name: 'Deutsche Rentenversicherung: Meldung zum Bundesrat (08.05.2026)', url: 'https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/260508-bundesrat-reform-private-altersvorsorge?nn=6a097debca84ce5471c1aa2d' },
  { name: 'Deutsche Rentenversicherung: Altersvorsorgereformgesetz (Themenseite)', url: 'https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Moeglichkeiten-der-Altersvorsorge/Altervorsorgereformgesetz' },
  { name: 'Bundestags-Drucksache 21/4088 – Gesetzentwurf der Bundesregierung', url: 'https://dserver.bundestag.de/btd/21/040/2104088.pdf' },
  { name: 'Finanztip: Altersvorsorgedepot (Stand der Seite: 14.10.2026)', url: 'https://www.finanztip.de/altersvorsorge/altersvorsorgedepot/' },
];

// status: 'ok' = beschlossen/amtlich belegt, 'src' = nur eine Quelle (nicht amtlich bestätigt), 'open' = noch offen
const AVD = [
  { t: 'Gesetz und Start', s: 'ok', p: 'Der Bundestag hat das Altersvorsorgereformgesetz am 27. März 2026 beschlossen, der Bundesrat hat am 8. Mai 2026 zugestimmt. Es steht im Bundesgesetzblatt (BGBl. 2026 I Nr. 156, Gesetz vom 26. Mai 2026). Die neuen Regeln gelten ab dem 1. Januar 2027.' },
  { t: 'Grundzulage: bis zu 540 € im Jahr', s: 'ok', p: 'Auf die ersten 360 € Eigenbeitrag im Jahr legt der Staat 50 % drauf (180 €), auf den Teil von 360,01 € bis 1.800 € noch 25 % (bis zu 360 €). Höchstens 1.800 € Eigenbeitrag im Jahr werden gefördert. Der ursprüngliche Regierungsentwurf sah weniger vor (30 % bis 1.200 €) – das ist überholt.' },
  { t: 'Kinderzulage: bis zu 300 € je Kind', s: 'ok', p: 'Für jedes Kind mit Kindergeldanspruch gibt es 100 % der eigenen Beiträge dazu – höchstens 300 € pro Kind und Jahr.' },
  { t: 'Mindestbeitrag 120 € im Jahr', s: 'src', p: 'Damit Zulagen fließen, musst du mindestens 120 € im Jahr (10 € im Monat) selbst einzahlen.', src: 'laut Finanztip' },
  { t: 'Berufseinsteiger-Bonus 200 €', s: 'src', p: 'Einmalig 200 €, wenn der Vertrag vor dem 25. Geburtstag abgeschlossen wird.', src: 'nur bei Finanztip genannt – bitte vor einer Entscheidung prüfen' },
  { t: 'Wer gefördert wird', s: 'ok', p: 'Wie bisher bei Riester vor allem rentenversicherte Beschäftigte, Beamte, Azubis und weitere Gruppen. Neu: auch Selbstständige ohne Rentenversicherungspflicht und Mitglieder berufsständischer Versorgungswerke (z. B. Ärzte, Anwälte).' },
  { t: 'Steuern', s: 'ok', p: 'Beiträge kannst du als Sonderausgaben absetzen; das Finanzamt prüft automatisch, ob das günstiger ist als die Zulage (Günstigerprüfung). Während der Sparphase fällt keine Steuer auf Erträge an – auch keine Vorabpauschale. Versteuert werden die Auszahlungen im Alter (nachgelagerte Besteuerung).', src: 'keine Vorabpauschale: laut Finanztip' },
  { t: 'Drei Produktarten', s: 'ok', p: 'Altersvorsorgedepot ohne Garantie (ETFs und Fonds) · Produkte mit Garantie: 80 % oder 100 % der Beiträge sind zu Beginn der Auszahlung gesichert (kostet Rendite) · Standardprodukt: einfaches, digitales Depot mit zwei vorausgewählten Fonds und Kosten von höchstens 1 % pro Jahr (im Entwurf noch 1,5 %). Jeder Anbieter muss es anbieten oder an einen Partner verweisen.' },
  { t: 'Staatliches Angebot', s: 'open', p: 'Ein staatlich organisiertes Angebot ist vorgesehen – wie und wann es kommt, ist noch offen.' },
  { t: 'Was im Depot erlaubt ist', s: 'src', p: 'Fonds und ETFs der Risikoklassen 1 bis 5 (SRI) sowie Anleihen der EU, von Staaten, Ländern und Kommunen. Nicht erlaubt: Einzelaktien, Zertifikate und Kryptowährungen.', src: 'laut Finanztip' },
  { t: 'Anbieter wechseln', s: 'src', p: 'In den ersten fünf Jahren dürfen der alte und der neue Anbieter je bis zu 150 € verlangen, danach ist der Wechsel gebührenfrei.', src: 'laut Finanztip' },
  { t: 'Auszahlung im Alter', s: 'src', p: 'Statt einer lebenslangen Rente ist ein Auszahlplan vorgesehen, zum Beispiel über 20 Jahre vom 65. bis zum 85. Lebensjahr oder bis mindestens 85. Eine Pflicht zur lebenslangen Rente wie bei Riester entfällt für die neuen Produkte.', src: 'laut Deutscher Rentenversicherung (teils Entwurfsstand)' },
  { t: 'Bestehende Riester-Verträge', s: 'open', p: 'Bestehende Verträge haben Bestandsschutz und können weiterlaufen; ein Wechsel in die neue Förderung soll per Erklärung möglich sein. Kündige einen Riester-Vertrag nicht vorschnell – sonst können Zulagen zurückgefordert werden. Ob nach 2026 noch neue Riester-Verträge möglich sind, geben die Quellen unterschiedlich an.', src: 'DRV (Entwurfsstand), Finanztip' },
  { t: 'Frühstart-Rente', s: 'open', p: 'Ein eigenes Vorhaben, bei dem der Staat schon für Kinder in ein Vorsorgedepot einzahlen soll. Stand Dezember 2026 meldet eine Ratgeberseite einen Bundestagsbeschluss im Oktober 2026, verkündet ist es aber noch nicht – amtlich nicht bestätigt.' },
];

const ETF_TOPICS = [
  { t: 'Was ist ein ETF?', p: ['Ein ETF (Exchange Traded Fund) ist ein börsengehandelter Indexfonds. Er bildet einen Index nach, zum Beispiel den MSCI World mit über 1.000 großen Unternehmen aus 23 Industrieländern. Mit einem einzigen Kauf bist du an allen beteiligt.', 'Weil niemand einzelne Aktien auswählt, sind ETFs meist sehr günstig. Das Geld im Fonds ist Sondervermögen: Geht die Fondsgesellschaft pleite, bleibt es den Anlegern erhalten.'], lex: 'etf' },
  { t: 'Thesaurierend oder ausschüttend?', p: ['Ausschüttende ETFs zahlen Dividenden und Zinsen regelmäßig auf dein Konto. Thesaurierende ETFs legen sie sofort wieder an – das verstärkt den Zinseszins, ohne dass du etwas tun musst.', 'Steuerlich wird bei thesaurierenden ETFs jedes Jahr eine kleine Vorabpauschale fällig; sie wird beim späteren Verkauf angerechnet. Für den Vermögensaufbau sind beide Varianten gleich gut – wichtig ist, dass das Geld investiert bleibt.'], lex: 'ausschuettend-thesaurierend' },
  { t: 'Breit streuen: MSCI World, FTSE All-World, S&P 500', p: ['MSCI World: über 1.000 Unternehmen aus 23 Industrieländern, die USA machen rund 70 % aus. FTSE All-World: rund 4.000 Unternehmen aus Industrie- und Schwellenländern – noch breiter. S&P 500: die 500 größten US-Unternehmen – nur ein Land.', 'Je breiter, desto weniger hängt dein Geld an einzelnen Firmen oder Ländern. In allen drei sind große US-Technologiekonzerne stark gewichtet.'], lex: 'msci-world' },
  { t: 'Kosten (TER) – klein, aber mächtig', p: ['Die laufenden Kosten (TER, Total Expense Ratio) werden automatisch aus dem Fonds entnommen. Breite ETFs kosten oft nur 0,1 bis 0,3 % im Jahr, aktiv gemanagte Fonds häufig 1,5 % und mehr.'], dyn: 'ter', lex: 'ter' },
  { t: 'Sparplan', p: ['Mit einem Sparplan kaufst du automatisch jeden Monat für einen festen Betrag ETF-Anteile – bei vielen Banken und Brokern schon ab wenigen Euro und oft ohne Gebühr. Du kannst die Rate jederzeit ändern, pausieren oder Anteile verkaufen.'], lex: 'sparplan' },
  { t: 'Cost-Average-Effekt', p: ['Mit einer festen Rate kaufst du bei niedrigen Kursen automatisch mehr Anteile und bei hohen weniger. Beispiel: 100 € bei 50 € je Anteil = 2 Anteile, 100 € bei 25 € = 4 Anteile. Du hast 6 Anteile für 200 €, also im Schnitt 33,33 € gezahlt – nicht 37,50 €.', 'Ein Wundermittel ist das nicht: Steigen die Kurse stetig, wäre eine Einmalanlage am Anfang besser gewesen. Der Sparplan schützt vor allem vor schlechtem Timing und vor Bauchentscheidungen.'], lex: 'cost-average' },
  { t: 'Risiken', p: ['Aktien-ETFs schwanken. In der Finanzkrise 2008/09 fiel der MSCI World zeitweise um rund die Hälfte, im Corona-Crash 2020 innerhalb weniger Wochen um etwa ein Drittel. Dazu kommen Währungsschwankungen (viele Firmen rechnen in US-Dollar) und Klumpenrisiken (hoher US- und Tech-Anteil).', 'Geld, das du in den nächsten Jahren brauchst, gehört deshalb nicht in Aktien-ETFs.'], lex: 'volatilitaet' },
  { t: 'Der lange Atem', p: ['Je länger du dabeibleibst, desto eher gleichen sich Crashs und Erholungen aus. Wer in der Vergangenheit 15 Jahre oder länger breit gestreut investiert war, lag fast immer im Plus – eine Garantie für die Zukunft ist das nicht.', 'Das Wichtigste: in Krisen nicht in Panik verkaufen. Verluste werden erst beim Verkauf echt.'], lex: 'buy-and-hold' },
  { t: 'Freistellungsauftrag und Steuern', p: ['Gewinne und Ausschüttungen bis 1.000 € im Jahr (2.000 € für Ehepaare) bleiben steuerfrei – dafür erteilst du deiner Bank einen Freistellungsauftrag. Darüber fallen 25 % Abgeltungsteuer plus Solidaritätszuschlag an (zusammen 26,375 %, mit Kirchensteuer etwas mehr).', 'Bei Aktien-ETFs sind 30 % der Erträge steuerfrei (Teilfreistellung). Im Spiel kannst du die Steuer unter Einstellungen → Spielregeln einschalten.'], lex: 'freistellungsauftrag' },
  { t: 'Erst der Notgroschen', p: ['Bevor du investierst: Leg drei bis sechs Monatsausgaben als Notgroschen auf ein Tagesgeldkonto. Dann musst du nie in einem Crash verkaufen, nur weil die Waschmaschine kaputtgeht.'], lex: 'notgroschen' },
  { t: 'Wenn Geld nur herumliegt', p: ['Auf dem Girokonto gibt es meist keine Zinsen. Bei 2 % Inflation verliert Geld jedes Jahr rund 2 % Kaufkraft: Nach 10 Jahren sind 10.000 € nur noch so viel wert wie heute etwa 8.200 €.'], lex: 'inflation' },
  { t: 'ETFs im Spiel und im echten Leben', p: ['Die ETFs im Börsenspiel sind US-ETFs (z. B. SPY, VOO, VT, URTH). Privatanleger in der EU können diese meist nicht kaufen, weil das vorgeschriebene Basisinformationsblatt fehlt. Auf dieselben Indizes gibt es europäische ETFs (UCITS), die du bei deutschen Banken und Brokern bekommst.'], lex: 'ucits' },
];

// ---------------- Seite ----------------
export function render(root) {
  const disposers = [];
  const state = { monthly: 100, years: 30, rate: 6, start: 0, inflation: 2, ter: 0.2 };
  const SLIDERS = [
    { k: 'monthly', label: 'Monatliche Sparrate', min: 0, max: 2000, step: 10, fmt: (v) => fmtEur(v) },
    { k: 'years', label: 'Laufzeit', min: 1, max: 50, step: 1, fmt: (v) => `${v} ${v === 1 ? 'Jahr' : 'Jahre'}` },
    { k: 'rate', label: 'Erwartete Rendite pro Jahr', min: 0, max: 12, step: 0.5, fmt: (v) => pctDe(v) },
    { k: 'start', label: 'Startbetrag', min: 0, max: 50000, step: 500, fmt: (v) => fmtEur(v) },
    { k: 'inflation', label: 'Inflation pro Jahr', min: 0, max: 6, step: 0.5, fmt: (v) => pctDe(v) },
    { k: 'ter', label: 'Kosten des ETFs (TER)', min: 0, max: 2, step: 0.05, fmt: (v) => pctDe(v, 2) },
  ];
  const sliderBox = el('div', { class: 'calc-sliders' });
  for (const s of SLIDERS) {
    const out = el('output', { class: 'calc-val num', text: s.fmt(state[s.k]) });
    const input = el('input', { type: 'range', class: 'range', min: s.min, max: s.max, step: s.step, value: state[s.k], 'aria-label': s.label, 'aria-valuetext': s.fmt(state[s.k]) });
    rangeFill(input);
    input.addEventListener('input', () => {
      rangeFill(input);
      state[s.k] = +input.value;
      out.textContent = s.fmt(state[s.k]);
      input.setAttribute('aria-valuetext', s.fmt(state[s.k]));
      update();
    });
    addKids(sliderBox, el('label', { class: 'calc-slider' }, el('span', { class: 'calc-label' }, s.label), out, input));
  }
  const results = el('div', { class: 'calc-results' });
  const chart = stackChart();
  disposers.push(chart.destroy);
  const pillow = el('div', { class: 'pillow' });
  const assume = el('p', { class: 'muted small' });

  function tile(label, value, sub, cls = '') {
    return el('div', { class: `calc-tile ${cls}` }, el('div', { class: 'k', text: label }), el('div', { class: 'v num', text: value }), sub ? el('div', { class: 'sub muted small', text: sub }) : null);
  }
  function update() {
    const r = savingsPlan(state);
    const share = r.final > 0 ? Math.max(0, r.gain) / r.final : 0;
    setKids(results,
      tile('Eingezahlt', fmtEur(r.paid), state.start ? `davon Start ${fmtEur(state.start)}` : `${state.years * 12} Raten`),
      tile('Endwert', fmtEur(r.final), `nach ${state.years} ${state.years === 1 ? 'Jahr' : 'Jahren'}`, 'is-main'),
      tile(r.gain >= 0 ? 'Zinseszins-Gewinn' : 'Verlust', fmtEur(r.gain), r.gain > 0 ? `${fmtPct(share, { sign: false, decimals: 0 })} vom Endwert` : ''),
      tile('Kaufkraft heute', fmtEur(r.real), `bei ${pctDe(state.inflation)} Inflation`),
    );
    chart.update(r.pts);
    const maxV = Math.max(r.real, r.cashReal, r.paid) || 1;
    setKids(pillow,
      el('h3', { class: 'calc-h', text: 'Und wenn das Geld nur herumliegt?' }),
      el('p', { class: 'muted small', text: `Gleiche Einzahlungen, aber ohne Zinsen – z. B. auf dem Girokonto oder im Sparschwein. Alles in heutiger Kaufkraft bei ${pctDe(state.inflation)} Inflation:` }),
      bar('Mit ETF-Sparplan', r.real, maxV, 'b-etf'),
      bar('Eingezahlt (ohne Inflation)', r.paid, maxV, 'b-paid'),
      bar('Unverzinst – Kaufkraft', r.cashReal, maxV, 'b-cash'),
      el('p', { class: 'pillow-note' }, r.inflationLoss > 0.5
        ? `Ohne Zinsen verlieren deine ${fmtEur(r.paid)} durch die Inflation rund ${fmtEur(r.inflationLoss)} an Kaufkraft. Mit dem Sparplan hättest du in heutiger Kaufkraft ${fmtEur(r.real - r.cashReal)} mehr.`
        : `Mit dem Sparplan hättest du ${fmtEur(r.real - r.cashReal)} mehr als ohne Zinsen.`),
    );
    assume.textContent = `Annahmen: Einzahlung am Monatsende, Rendite nach Kosten ${pctDe(state.rate - state.ter, 2)} pro Jahr, gleichmäßig verzinst. Echte Kurse schwanken stark – in manchen Jahren gibt es Verluste. Steuern sind nicht berücksichtigt.`;
  }
  function bar(label, v, max, cls) {
    return el('div', { class: 'pbar' },
      el('div', { class: 'pbar-label' }, el('span', { text: label }), el('strong', { class: 'num', text: fmtEur(v) })),
      el('div', { class: 'pbar-track' }, el('div', { class: `pbar-fill ${cls}`, style: { width: `${Math.max(1, (v / max) * 100).toFixed(1)}%` } })));
  }

  // Grundzulage zum Ausprobieren
  const zMonthly = el('input', { type: 'range', class: 'range', min: 0, max: 200, step: 5, value: 50, 'aria-label': 'Eigenbeitrag pro Monat' });
  const zOut = el('output', { class: 'calc-val num' });
  const zRes = el('div', { class: 'zulage-res' });
  function updZ() {
    const m = +zMonthly.value;
    const year = m * 12;
    const z = grundzulage(year);
    zOut.textContent = fmtEur(m);
    rangeFill(zMonthly);
    zMonthly.setAttribute('aria-valuetext', `${fmtEur(m)} pro Monat`);
    setKids(zRes,
      el('div', {}, el('span', { class: 'muted', text: 'Eigenbeitrag im Jahr ' }), el('strong', { class: 'num', text: fmtEur(year) })),
      el('div', {}, el('span', { class: 'muted', text: 'Grundzulage vom Staat ' }), el('strong', { class: 'num tone-up', text: `+${fmtEur(z)}` })),
      el('div', {}, el('span', { class: 'muted', text: 'Förderquote ' }), el('strong', { class: 'num', text: year >= 120 ? fmtPct(z / year, { sign: false, decimals: 0 }) : '–' })),
      year > 1800 ? el('p', { class: 'muted small', text: 'Über 1.800 € im Jahr gibt es keine zusätzliche Zulage.' }) : year < 120 ? el('p', { class: 'muted small', text: 'Unter 120 € im Jahr gibt es keine Zulage (laut Finanztip).' }) : null,
    );
  }
  zMonthly.addEventListener('input', updZ);
  updZ();

  const terText = (() => {
    const a = savingsPlan({ monthly: 100, years: 30, rate: 6, ter: 0.2 }).final;
    const b = savingsPlan({ monthly: 100, years: 30, rate: 6, ter: 1.5 }).final;
    return `Beispiel: 100 € im Monat, 30 Jahre, 6 % Rendite vor Kosten – mit 0,2 % Kosten werden daraus ${fmtEur(a)}, mit 1,5 % nur ${fmtEur(b)}. Das sind ${fmtEur(a - b)} weniger.`;
  })();

  setKids(root,
    el('h1', { class: 'page-title', text: 'ETF & Sparplan' }),
    el('section', { class: 'card sparen-hero' },
      el('div', { class: 'promo-art', 'aria-hidden': 'true' }, sleepyCoin({ size: 120 })),
      el('div', {},
        el('h2', { class: 'sparen-hero-title', text: 'Dein Geld schläft? Weck es mit einem ETF!' }),
        el('p', { class: 'muted', text: 'Mit einem ETF-Sparplan investierst du jeden Monat automatisch in Hunderte Unternehmen auf einmal. Spiel mit den Reglern und sieh, was der Zinseszins über die Jahre daraus machen kann – und was Geld verliert, das nur herumliegt.' }))),
    el('section', { class: 'card calc-card' },
      el('h2', { class: 'card-title' }, 'Sparplan-Rechner', infoBtn('zinseszins')),
      el('div', { class: 'calc-grid' }, sliderBox, el('div', { class: 'calc-side' }, results, assume)),
      el('h3', { class: 'calc-h' }, 'Eingezahlt vs. Zinseszins-Gewinn'),
      el('div', { class: 'legend st-legend' },
        el('span', { class: 'lg' }, el('span', { class: 'swatch st-key-paid' }), 'eingezahlt'),
        el('span', { class: 'lg' }, el('span', { class: 'swatch st-key-gain' }), 'Zinseszins-Gewinn')),
      chart.node,
      el('p', { class: 'muted small', text: 'Jede Säule zeigt dein Vermögen am Ende eines Jahres. Zeige auf eine Säule oder tippe sie an.' }),
      pillow),
    el('section', { class: 'sparen-know' },
      el('div', { class: 'section-head' }, el('h2', { text: 'ETF-Wissen kompakt' })),
      el('div', { class: 'know-grid' }, ETF_TOPICS.map((x) => el('details', { class: 'card know' },
        el('summary', { class: 'know-sum' }, el('span', { text: x.t }), icon('chevron', { size: 18, cls: 'lex-chev' })),
        el('div', { class: 'know-body' }, ...x.p.map((p) => el('p', { text: p })), x.dyn === 'ter' ? el('p', { text: terText }) : null,
          x.lex ? el('a', { class: 'link small', href: `#/lexikon/${x.lex}` }, 'Mehr im Lexikon', icon('chevron', { size: 14 })) : null))))),
    el('section', { class: 'card avd-card', id: 'altersvorsorgedepot' },
      el('div', { class: 'avd-head' },
        el('h2', { class: 'card-title', text: 'Altersvorsorgedepot – neu ab 2027' }),
        el('span', { class: 'badge avd-stand', text: 'Stand: Dezember 2026' })),
      el('p', { text: 'Mit dem Altersvorsorgereformgesetz fördert der Staat ab 2027 eine neue private Altersvorsorge: Du kannst mit Zulagen in ETFs und Fonds sparen – ohne die teure Beitragsgarantie, die Riester-Verträge oft unattraktiv gemacht hat.' }),
      el('div', { class: 'avd-legend muted small' },
        el('span', {}, el('span', { class: 'avd-dot ok' }), 'beschlossen bzw. amtlich belegt'),
        el('span', {}, el('span', { class: 'avd-dot src' }), 'nur aus einer Quelle – bitte prüfen'),
        el('span', {}, el('span', { class: 'avd-dot open' }), 'noch offen')),
      el('div', { class: 'avd-grid' }, AVD.map((x) => el('div', { class: `avd-item s-${x.s}` },
        el('div', { class: 'avd-t' }, el('span', { class: `avd-dot ${x.s}`, 'aria-hidden': 'true' }), el('strong', { text: x.t }),
          el('span', { class: 'sr-only', text: x.s === 'ok' ? ' (beschlossen)' : x.s === 'src' ? ' (nur eine Quelle)' : ' (noch offen)' })),
        el('p', { text: x.p }),
        x.src ? el('p', { class: 'muted small', text: `Quelle: ${x.src}` }) : null))),
      el('div', { class: 'zulage-box' },
        el('h3', { class: 'calc-h', text: 'Wie viel Grundzulage gäbe es für dich?' }),
        el('label', { class: 'calc-slider' }, el('span', { class: 'calc-label', text: 'Dein Eigenbeitrag pro Monat' }), zOut, zMonthly),
        zRes,
        el('p', { class: 'muted small', text: 'Beispiel mit Kind: 150 € im Monat (1.800 € im Jahr) bringen 540 € Grundzulage plus bis zu 300 € Kinderzulage – zusammen 840 € im Jahr.' })),
      el('h3', { class: 'calc-h', text: 'Was du jetzt tun kannst' }),
      el('ul', { class: 'avd-todo' },
        el('li', { text: 'Kostenlos beraten lassen: Die Deutsche Rentenversicherung bietet kostenlose Gespräche zur Altersvorsorge an, die Verbraucherzentralen unabhängige Beratung.' }),
        el('li', { text: 'Einen bestehenden Riester-Vertrag nicht vorschnell kündigen – erst prüfen, ob Weiterführen, Ruhenlassen oder ein Wechsel besser ist.' }),
        el('li', { text: 'Angebote vergleichen: Achte vor allem auf die Kosten und darauf, wie viel vom Geld wirklich in breit gestreute Fonds fließt.' })),
      el('details', { class: 'avd-sources' },
        el('summary', { text: 'Quellen (abgerufen am 15.12.2026)' }),
        el('ul', {}, SOURCES.map((s) => el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: s.name }))))),
      el('p', { class: 'muted small', text: 'Das Bundesfinanzministerium hat eigene Fragen und Antworten zur Reform; die Seite war beim Abruf nicht erreichbar. Maßgeblich ist der Gesetzestext im Bundesgesetzblatt.' })),
    el('p', { class: 'notice notice-info sparen-disclaimer' }, icon('alert', { size: 18 }), el('span', { text: 'Allgemeine Informationen, keine Anlage- oder Steuerberatung. Alle Angaben ohne Gewähr. Der Rechner zeigt nur Beispiele mit gleichmäßiger Rendite – echte Kurse schwanken, Verluste sind möglich. Für deine persönliche Situation hilft eine unabhängige Beratung.' })),
  );
  update();
  return { keepOnGame: true, destroy: () => disposers.forEach((f) => f()) };
}
