// Lexikon: Kennzahlen (Ergänzung)
const C = 'kennzahlen';
export default [
  {
    id: 'kuv', cat: C, title: 'KUV (Kurs-Umsatz-Verhältnis)', keys: 'kuv kurs umsatz verhaeltnis price sales ps',
    text: [
      'Das KUV teilt den Börsenwert durch den Jahresumsatz. Es eignet sich für Unternehmen, die noch keinen oder kaum Gewinn machen, etwa junge Wachstumsfirmen.',
      'Ein niedriges KUV ist nur aussagekräftig im Vergleich mit ähnlichen Firmen: Software-Unternehmen mit hohen Margen haben typischerweise viel höhere KUVs als Händler mit dünnen Margen.',
    ],
    ex: 'Börsenwert 50 Mrd. $, Umsatz 10 Mrd. $ → KUV 5.',
    easy: ['Das KUV zeigt, wie viel Geld Anleger für jeden Dollar Umsatz einer Firma bezahlen.'],
    see: ['kgv', 'umsatz', 'marge'],
  },
  {
    id: 'kcv', cat: C, title: 'KCV (Kurs-Cashflow-Verhältnis)', keys: 'kcv kurs cashflow verhaeltnis price cash flow',
    text: [
      'Das KCV setzt den Aktienkurs ins Verhältnis zum Cashflow je Aktie (oder den Börsenwert zum gesamten Cashflow). Weil der Cashflow schwerer zu beschönigen ist als der Gewinn, gilt das KCV als robuster als das KGV.',
      'Häufig wird der Free Cashflow verwendet: Börsenwert geteilt durch Free Cashflow. Je niedriger der Wert, desto günstiger ist die Aktie im Verhältnis zum erwirtschafteten Geld.',
    ],
    ex: 'Börsenwert 40 Mrd. $, Free Cashflow 2 Mrd. $ → KCV 20 (Free-Cashflow-Rendite 5 %).',
    easy: ['Das KCV vergleicht den Preis der Aktie mit dem Geld, das die Firma wirklich einnimmt.'],
    see: ['cashflow', 'kgv'],
  },
  {
    id: 'peg', cat: C, title: 'PEG-Ratio', keys: 'peg ratio kgv wachstum peter lynch',
    text: [
      'Die PEG-Ratio teilt das KGV durch das erwartete jährliche Gewinnwachstum in Prozent. So wird ein hohes KGV ins Verhältnis zum Wachstum gesetzt. Werte um 1 gelten als fair, darunter als günstig – eine Faustregel, die der Fondsmanager Peter Lynch bekannt machte.',
      'Schwachpunkt: Das Wachstum ist eine Schätzung, und Schätzungen liegen oft daneben.',
    ],
    ex: 'KGV 30 und erwartetes Gewinnwachstum 30 % pro Jahr → PEG 1. KGV 30 bei 10 % Wachstum → PEG 3, deutlich teurer.',
    easy: ['Die PEG-Ratio prüft, ob ein hohes KGV durch schnelles Wachstum gerechtfertigt ist.'],
    see: ['kgv', 'growth-value', 'eps'],
  },
  {
    id: 'eigenkapitalrendite', cat: C, title: 'Eigenkapitalrendite (ROE)', keys: 'eigenkapitalrendite roe return on equity rentabilitaet',
    text: [
      'Die Eigenkapitalrendite (Return on Equity, ROE) ist der Nettogewinn geteilt durch das Eigenkapital. Sie zeigt, wie viel Gewinn ein Unternehmen mit dem Geld seiner Eigentümer erwirtschaftet. Dauerhaft über 15 % gilt oft als stark.',
      'Vorsicht: Hohe Schulden oder Aktienrückkäufe verkleinern das Eigenkapital und können die Eigenkapitalrendite künstlich in die Höhe treiben.',
    ],
    ex: 'Nettogewinn 20 Mio. $, Eigenkapital 100 Mio. $ → ROE 20 %.',
    easy: ['Die Eigenkapitalrendite zeigt, wie gut eine Firma mit dem Geld ihrer Aktionäre wirtschaftet.'],
    see: ['eigenkapital', 'nettogewinn', 'verschuldung'],
  },
  {
    id: 'ausschuettungsquote', cat: C, title: 'Ausschüttungsquote', keys: 'ausschuettungsquote payout ratio dividende anteil gewinn',
    text: [
      'Die Ausschüttungsquote gibt an, welcher Anteil des Gewinns als Dividende gezahlt wird. Eine Quote von 40 % bedeutet: 40 Cent je Dollar Gewinn gehen an die Aktionäre, der Rest bleibt im Unternehmen.',
      'Sehr hohe Quoten – über 80 bis 100 % – können ein Warnsignal sein: Dann ist wenig Puffer da, und eine Kürzung der Dividende wird wahrscheinlicher.',
    ],
    ex: 'Gewinn je Aktie 5 $, Dividende 2 $ → Ausschüttungsquote 40 %.',
    easy: ['Die Ausschüttungsquote zeigt, wie viel vom Gewinn als Dividende ausgezahlt wird.'],
    see: ['dividende', 'dividendenrendite', 'eps'],
  },
  {
    id: 'ev-ebitda', cat: C, title: 'EV/EBITDA', keys: 'ev ebitda enterprise value unternehmenswert multiple',
    text: [
      'Der Unternehmenswert (Enterprise Value, EV) ist der Börsenwert plus Nettoschulden – also das, was ein Käufer für das ganze Unternehmen samt Schulden zahlen müsste. Geteilt durch das EBITDA ergibt sich ein Bewertungsmaß, das unabhängig von der Finanzierung ist.',
      'EV/EBITDA wird oft bei Übernahmen und zum Vergleich von Unternehmen derselben Branche genutzt.',
    ],
    ex: 'Börsenwert 8 Mrd. $ + Nettoschulden 2 Mrd. $ = EV 10 Mrd. $. Bei 1 Mrd. $ EBITDA ergibt sich EV/EBITDA = 10.',
    easy: ['EV/EBITDA zeigt, wie teuer eine ganze Firma samt Schulden im Vergleich zu ihrem Gewinn ist.'],
    see: ['ebitda', 'verschuldung', 'kgv'],
  },
  {
    id: 'sharpe-ratio', cat: C, title: 'Sharpe-Ratio', keys: 'sharpe ratio risikobereinigt rendite pro risiko',
    text: [
      'Die Sharpe-Ratio misst die Rendite pro eingegangenem Risiko: (Rendite minus risikoloser Zins) geteilt durch die Volatilität. Je höher, desto mehr Rendite gab es für jede Einheit Schwankung.',
      'Damit lassen sich Anlagen mit unterschiedlichem Risiko vergleichen. Werte über 1 gelten über längere Zeiträume als gut.',
    ],
    ex: 'Rendite 9 %, risikoloser Zins 3 %, Volatilität 15 % → Sharpe-Ratio (9 − 3) ÷ 15 = 0,4.',
    easy: ['Die Sharpe-Ratio sagt, wie viel Rendite du für das Auf und Ab bekommen hast.'],
    see: ['volatilitaet', 'standardabweichung', 'rendite'],
  },
  {
    id: 'standardabweichung', cat: C, title: 'Standardabweichung', keys: 'standardabweichung streuung sigma volatilitaet statistik',
    text: [
      'Die Standardabweichung misst, wie stark Werte um ihren Durchschnitt streuen. Bei Geldanlagen ist sie das übliche Maß für die Volatilität, meist auf ein Jahr hochgerechnet.',
      'Faustregel bei normalverteilten Werten: In etwa zwei von drei Jahren liegt die Rendite innerhalb von ±1 Standardabweichung um den Durchschnitt. Extreme Ausreißer kommen an der Börse aber öfter vor, als diese Rechnung vermuten lässt.',
    ],
    ex: 'Durchschnitt 8 %, Standardabweichung 16 %: In rund zwei von drei Jahren liegt die Rendite zwischen −8 % und +24 %.',
    easy: ['Die Standardabweichung zeigt, wie stark etwas um den Durchschnitt schwankt.'],
    see: ['volatilitaet', 'sharpe-ratio', 'schwarzer-schwan'],
  },
  {
    id: 'korrelation', cat: C, title: 'Korrelation', keys: 'korrelation zusammenhang gleichlauf streuung diversifikation',
    text: [
      'Die Korrelation misst, wie ähnlich sich zwei Anlagen bewegen – von +1 (immer gleich) über 0 (unabhängig) bis −1 (immer entgegengesetzt). Für die Streuung sind Anlagen mit niedriger Korrelation wertvoll, weil sie sich gegenseitig ausgleichen.',
      'In Krisen steigen die Korrelationen zwischen Aktien oft stark an – dann fallen fast alle gemeinsam. Staatsanleihen und Gold verhielten sich in vielen, aber nicht allen Krisen anders.',
    ],
    ex: 'Zwei US-Tech-Aktien haben oft eine Korrelation von 0,7 oder mehr, Aktien und Staatsanleihen lagen in vielen Jahren nahe 0.',
    easy: ['Korrelation sagt, ob zwei Anlagen gleichzeitig steigen und fallen. Für die Streuung ist wenig Gleichlauf gut.'],
    see: ['diversifikation', 'asset-allokation', 'beta'],
  },
  {
    id: 'alpha', cat: C, title: 'Alpha', keys: 'alpha ueberrendite outperformance markt schlagen',
    text: [
      'Alpha ist die Rendite, die eine Anlage über das hinaus erzielt, was ihr Risiko (Beta) im Vergleich zum Markt erwarten lässt. Ein Fondsmanager mit positivem Alpha hat den Markt risikobereinigt geschlagen.',
      'Dauerhaft positives Alpha ist selten. Nach Kosten liegt das Alpha der meisten aktiven Fonds langfristig im negativen Bereich.',
    ],
    ex: 'Markt +10 %, Fonds mit Beta 1 erzielt +12 % → Alpha von rund 2 Prozentpunkten.',
    easy: ['Alpha ist das Extra an Rendite, das jemand mehr als der Markt geschafft hat.'],
    see: ['beta', 'benchmark', 'aktiver-fonds'],
  },
  {
    id: 'zeitgewichtete-rendite', cat: C, title: 'Zeitgewichtete Rendite', keys: 'zeitgewichtete rendite twr ttwror anteilswert einzahlungen herausrechnen',
    text: [
      'Die zeitgewichtete Rendite misst die Wertentwicklung einer Anlage unabhängig davon, wann und wie viel Geld ein- oder ausgezahlt wurde. So rechnen Fonds: Neue Einzahlungen kaufen Anteile zum aktuellen Anteilswert und zählen nicht als Gewinn.',
      'Das Spiel nutzt genau diese Methode: Aufladungen durch den Verfasser kaufen „Anteile“ zum aktuellen Wert deines Vermögens. Deine Rendite in Prozent bleibt dadurch unverändert, und Gewinn/Verlust rechnet die Aufladung heraus.',
    ],
    ex: 'Depot 10.000 $ (+10 % seit Start), dann 5.000 $ Aufladung: Das Depot steht bei 15.000 $, die Rendite bleibt bei +10 %.',
    easy: ['Bei der zeitgewichteten Rendite zählt nur, wie gut deine Anlagen gelaufen sind – nicht, wie viel Geld du dazugelegt hast.'],
    see: ['geldgewichtete-rendite', 'rendite', 'gewinn-verlust'],
  },
  {
    id: 'geldgewichtete-rendite', cat: C, title: 'Geldgewichtete Rendite', keys: 'geldgewichtete rendite irr interner zinsfuss izf mwr',
    text: [
      'Die geldgewichtete Rendite (interner Zinsfuß) berücksichtigt, wann wie viel Geld investiert war. Sie zeigt, wie gut sich dein persönliches Geld verzinst hat – inklusive des Zeitpunkts deiner Einzahlungen.',
      'Wer kurz vor einem Anstieg viel einzahlt, hat eine höhere geldgewichtete als zeitgewichtete Rendite; wer vor einem Absturz einzahlt, eine niedrigere.',
    ],
    ex: 'Fonds +20 % im ersten Jahr, −10 % im zweiten. Wer erst im zweiten Jahr viel einzahlt, hat persönlich deutlich schlechter abgeschnitten als der Fonds.',
    easy: ['Die geldgewichtete Rendite zeigt, wie gut dein eigenes Geld gearbeitet hat – je nachdem, wann du es eingezahlt hast.'],
    see: ['zeitgewichtete-rendite', 'rendite', 'cagr'],
  },
  {
    id: 'buchwert', cat: C, title: 'Buchwert je Aktie', keys: 'buchwert book value je aktie bilanzwert',
    text: [
      'Der Buchwert je Aktie ist das Eigenkapital laut Bilanz geteilt durch die Zahl der Aktien. Er zeigt grob, was rechnerisch auf jede Aktie entfiele, wenn das Unternehmen alles zu Bilanzwerten verkaufen und die Schulden begleichen würde.',
      'Bei Banken und Industriefirmen ist er aussagekräftiger als bei Software- oder Markenunternehmen, deren wichtigste Werte (Know-how, Marken) oft gar nicht in der Bilanz stehen.',
    ],
    ex: 'Eigenkapital 50 Mrd. $, 1 Mrd. Aktien → Buchwert 50 $ je Aktie. Notiert die Aktie bei 75 $, ist das KBV 1,5.',
    easy: ['Der Buchwert ist der Wert, der laut Bilanz auf eine Aktie entfällt.'],
    see: ['kbv', 'eigenkapital', 'bilanz'],
  },
];
