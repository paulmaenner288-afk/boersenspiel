// Lexikon: ETFs & Fonds (Teil 1) – Indizes und Fondstechnik
const C = 'etfs';
export default [
  {
    id: 'ftse-all-world', cat: C, title: 'FTSE All-World', keys: 'ftse all world vt vwrl weltindex schwellenlaender',
    text: [
      'Der FTSE All-World umfasst rund 4.000 große und mittelgroße Unternehmen aus Industrie- und Schwellenländern und deckt damit etwa 90 % des weltweiten Börsenwerts ab. Er ist breiter als der MSCI World, weil auch Schwellenländer wie China, Indien und Taiwan enthalten sind.',
      'Beliebte ETFs darauf sind in Europa der Vanguard FTSE All-World; in den USA bildet der ETF VT einen ähnlichen, noch breiteren Index ab. Ein einziger solcher ETF reicht vielen Anlegern als komplette Aktienanlage.',
    ],
    ex: 'Mit einem FTSE-All-World-ETF besitzt du Anteile an Apple, Nestlé, Toyota und TSMC gleichzeitig.',
    easy: ['Der FTSE All-World enthält Tausende Firmen aus der ganzen Welt – auch aus Schwellenländern.'],
    see: ['msci-world', 'msci-acwi', 'weltportfolio'],
  },
  {
    id: 'msci-acwi', cat: C, title: 'MSCI ACWI', keys: 'msci acwi all country world index weltweit',
    text: [
      'Der MSCI ACWI (All Country World Index) kombiniert den MSCI World (23 Industrieländer) mit dem MSCI Emerging Markets (24 Schwellenländer) und enthält rund 2.500 Unternehmen. Er ist eine Alternative zum FTSE All-World.',
      'Gewichtet wird nach Börsenwert (Streubesitz). Deshalb machen US-Aktien auch hier rund zwei Drittel aus, Schwellenländer etwa ein Zehntel.',
    ],
    ex: 'Ein ACWI-ETF entspricht ungefähr einer Mischung aus rund 90 % MSCI World und 10 % MSCI Emerging Markets.',
    easy: ['Der MSCI ACWI ist ein Index mit Firmen aus fast allen Ländern der Welt.'],
    see: ['ftse-all-world', 'msci-world', 'msci-em'],
  },
  {
    id: 'msci-em', cat: C, title: 'MSCI Emerging Markets', keys: 'msci emerging markets em schwellenlaender eem china indien taiwan',
    text: [
      'Der MSCI Emerging Markets enthält große und mittelgroße Unternehmen aus 24 Schwellenländern. Die größten Länder sind China, Indien, Taiwan und Südkorea.',
      'Schwellenländer bieten Wachstumschancen, schwanken aber stärker und tragen politische und Währungsrisiken. Viele Anleger beimischen sie zu einem MSCI-World-ETF, etwa im Verhältnis 90/10 oder 70/30.',
    ],
    ex: 'Der US-ETF EEM bildet den MSCI Emerging Markets ab; TSMC, Tencent und Samsung gehören zu den größten Positionen.',
    easy: ['Der MSCI Emerging Markets enthält Firmen aus Schwellenländern wie China, Indien oder Taiwan.'],
    see: ['schwellenlaender', 'weltportfolio', 'msci-acwi'],
  },
  {
    id: 'dax', cat: C, title: 'DAX', keys: 'dax deutscher aktienindex 40 performanceindex frankfurt',
    text: [
      'Der DAX ist der wichtigste deutsche Aktienindex und enthält seit 2021 die 40 größten börsennotierten Unternehmen Deutschlands, etwa SAP, Siemens und Allianz. Er wird während der Xetra-Handelszeit laufend berechnet.',
      'Der DAX ist ein Performanceindex: Dividenden werden rechnerisch wieder angelegt. Deshalb ist er mit Kursindizes wie dem Dow Jones nicht direkt vergleichbar. Viele DAX-Konzerne machen einen Großteil ihres Umsatzes im Ausland.',
    ],
    ex: 'Ein DAX-ETF investiert in alle 40 DAX-Werte, gewichtet nach Börsenwert – mit Obergrenzen für einzelne Firmen.',
    easy: ['Der DAX ist der Index der 40 größten deutschen Firmen.'],
    see: ['index', 'performanceindex', 'euro-stoxx-50'],
  },
  {
    id: 'euro-stoxx-50', cat: C, title: 'Euro Stoxx 50', keys: 'euro stoxx 50 eurozone europa index blue chips',
    text: [
      'Der Euro Stoxx 50 enthält 50 große Unternehmen aus Ländern der Eurozone, darunter ASML, LVMH, SAP und Siemens. Er ist der wichtigste Index für Aktien aus dem Euroraum.',
      'Für eine breitere Europa-Anlage gibt es Indizes wie den Stoxx Europe 600, der auch Länder außerhalb der Eurozone wie Großbritannien und die Schweiz umfasst.',
    ],
    ex: 'Wer nur einen Euro-Stoxx-50-ETF hält, ist auf 50 Firmen aus wenigen Ländern konzentriert – viel weniger breit als mit einem Welt-ETF.',
    easy: ['Der Euro Stoxx 50 ist ein Index mit 50 großen Firmen aus Ländern mit dem Euro.'],
    see: ['dax', 'index', 'diversifikation'],
  },
  {
    id: 'dow-jones', cat: C, title: 'Dow Jones', keys: 'dow jones industrial average djia dia 30 preisgewichtet',
    text: [
      'Der Dow Jones Industrial Average ist der älteste bekannte US-Aktienindex (seit 1896) und enthält 30 große US-Unternehmen. Anders als die meisten Indizes ist er preisgewichtet: Aktien mit hohem Kurs haben mehr Gewicht, unabhängig von der Größe des Unternehmens.',
      'Wegen der nur 30 Werte und der Preisgewichtung gilt der S&P 500 als besserer Maßstab für den US-Markt. Der Dow ist ein Kursindex, Dividenden fließen nicht ein.',
    ],
    ex: 'Eine Aktie für 500 $ bewegt den Dow zehnmal stärker als eine für 50 $ – auch wenn das zweite Unternehmen größer ist.',
    easy: ['Der Dow Jones ist ein alter US-Index mit 30 großen Firmen.'],
    see: ['sp500', 'index', 'performanceindex'],
  },
  {
    id: 'ucits', cat: C, title: 'UCITS (OGAW)', keys: 'ucits ogaw eu fonds richtlinie us etfs kaufen basisinformationsblatt kid priips',
    text: [
      'UCITS (deutsch: OGAW) ist eine EU-Richtlinie für Investmentfonds mit strengen Regeln zu Streuung, Verwahrung und Information. ETFs mit „UCITS“ im Namen dürfen in der ganzen EU an Privatanleger vertrieben werden.',
      'US-ETFs wie SPY oder VOO können Privatanleger in der EU meist nicht kaufen, weil für sie kein vorgeschriebenes Basisinformationsblatt (KID) vorliegt. Auf dieselben Indizes gibt es aber europäische UCITS-ETFs.',
    ],
    ex: 'Statt des US-ETFs VOO kaufen deutsche Anleger zum Beispiel einen S&P-500-UCITS-ETF mit Sitz in Irland.',
    easy: ['UCITS ist ein EU-Gütesiegel für Fonds. Nur solche ETFs kannst du als Privatanleger in Europa kaufen.'],
    see: ['etf', 'fondsdomizil', 'sondervermoegen'],
  },
  {
    id: 'tracking-difference', cat: C, title: 'Tracking Difference', keys: 'tracking difference abweichung index etf kosten real',
    text: [
      'Die Tracking Difference ist der Unterschied zwischen der Wertentwicklung eines ETFs und seines Index über einen Zeitraum, meist ein Jahr. Sie zeigt die tatsächlichen Gesamtkosten besser als die TER.',
      'Durch Wertpapierleihe oder steuerliche Vorteile kann ein ETF sogar besser abschneiden als sein Index – die Tracking Difference ist dann positiv. Beim Vergleich ähnlicher ETFs lohnt ein Blick auf mehrere Jahre.',
    ],
    ex: 'Index +10,00 %, ETF +9,85 % → Tracking Difference −0,15 Prozentpunkte, obwohl die TER 0,20 % beträgt.',
    easy: ['Die Tracking Difference zeigt, wie nah ein ETF wirklich an seinem Index liegt.'],
    see: ['ter', 'tracking-error', 'replikation'],
  },
  {
    id: 'tracking-error', cat: C, title: 'Tracking Error', keys: 'tracking error schwankung abweichung genauigkeit',
    text: [
      'Der Tracking Error misst, wie stark die Abweichung zwischen ETF und Index schwankt – also wie gleichmäßig der ETF seinem Index folgt. Er wird als Standardabweichung der Renditedifferenzen angegeben.',
      'Ein kleiner Tracking Error zeigt eine präzise Nachbildung. Für Privatanleger ist die Tracking Difference meist wichtiger, weil sie direkt die Rendite betrifft.',
    ],
    ex: 'Ein ETF liegt jeden Monat ziemlich genau 0,02 % hinter dem Index: kleiner Tracking Error. Schwankt die Abweichung zwischen −0,5 % und +0,5 %, ist er groß.',
    easy: ['Der Tracking Error sagt, wie gleichmäßig ein ETF seinem Index folgt.'],
    see: ['tracking-difference', 'replikation'],
  },
  {
    id: 'fondsvolumen', cat: C, title: 'Fondsvolumen', keys: 'fondsvolumen fondsgroesse aum verwaltetes vermoegen schliessung',
    text: [
      'Das Fondsvolumen ist das gesamte Vermögen, das ein Fonds oder ETF verwaltet. Große ETFs sind meist günstiger handelbar und haben ein geringeres Risiko, geschlossen zu werden.',
      'Als Faustregel gelten ETFs ab etwa 100 Mio. € als groß genug. Wird ein kleiner ETF geschlossen, verliert man zwar kein Geld, bekommt aber den Wert ausgezahlt – das kann Steuern und Kosten für die Neuanlage auslösen.',
    ],
    ex: 'Der SPDR S&P 500 ETF (SPY) verwaltet mehrere Hundert Milliarden Dollar und ist eines der meistgehandelten Wertpapiere der Welt.',
    easy: ['Das Fondsvolumen zeigt, wie viel Geld in einem ETF steckt. Größere ETFs sind meist günstiger und sicherer vor Schließung.'],
    see: ['etf', 'liquiditaet', 'spread'],
  },
  {
    id: 'nav', cat: C, title: 'Nettoinventarwert (NAV)', keys: 'nav nettoinventarwert inav anteilswert fondspreis',
    text: [
      'Der Nettoinventarwert (Net Asset Value, NAV) ist der Wert aller Wertpapiere in einem Fonds abzüglich Verbindlichkeiten, geteilt durch die Zahl der Anteile – also der „faire“ Wert eines Anteils. Bei ETFs wird zusätzlich während des Handels ein indikativer NAV (iNAV) berechnet.',
      'Der Börsenkurs eines ETFs liegt normalerweise sehr nah am NAV, weil Marktteilnehmer Abweichungen sofort ausnutzen. In Stressphasen kann es kurz größere Abweichungen geben.',
    ],
    ex: 'Ein ETF hält Aktien im Wert von 1 Mrd. $ und hat 10 Mio. Anteile: NAV 100 $ je Anteil.',
    easy: ['Der NAV ist der echte Wert eines Fondsanteils – berechnet aus allen Wertpapieren, die der Fonds hält.'],
    see: ['market-maker', 'etf'],
  },
  {
    id: 'market-maker', cat: C, title: 'Market Maker', keys: 'market maker liquiditaet spread designated sponsor creation redemption',
    text: [
      'Market Maker stellen fortlaufend Kauf- und Verkaufskurse und sorgen so dafür, dass man jederzeit handeln kann. Sie verdienen an der Spanne zwischen beiden Kursen (Spread).',
      'Bei ETFs können spezielle Market Maker neue ETF-Anteile beim Anbieter erzeugen oder zurückgeben. Dadurch bleibt der Börsenkurs eng am Wert der enthaltenen Wertpapiere.',
    ],
    ex: 'Ein Market Maker bietet einen ETF zu 100,02 $ an und kauft ihn zu 99,98 $ – die Spanne von 0,04 $ ist sein Ertrag.',
    easy: ['Ein Market Maker ist ein Händler, der immer bereit ist zu kaufen und zu verkaufen. So kannst du jederzeit handeln.'],
    see: ['spread', 'nav', 'orderbuch'],
  },
  {
    id: 'sondervermoegen', cat: C, title: 'Sondervermögen', keys: 'sondervermoegen fonds pleite sicher insolvenz kvg',
    text: [
      'Das Geld in Investmentfonds und ETFs ist Sondervermögen: Es wird getrennt vom Vermögen der Fondsgesellschaft verwahrt, bei einer Verwahrstelle. Geht die Fondsgesellschaft pleite, gehört das Fondsvermögen weiterhin den Anlegern.',
      'Das schützt vor dem Ausfall des Anbieters, nicht aber vor Kursverlusten der enthaltenen Wertpapiere.',
    ],
    ex: 'Selbst wenn ein ETF-Anbieter insolvent würde, blieben die Aktien im ETF den Anlegern erhalten; der Fonds würde abgewickelt oder übertragen.',
    easy: ['Das Geld in einem ETF ist geschützt, wenn die Fondsfirma pleitegeht. Es gehört weiter den Anlegern.'],
    see: ['etf', 'einlagensicherung', 'emittentenrisiko'],
  },
];
