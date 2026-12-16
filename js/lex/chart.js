// Lexikon: Chartanalyse (Ergänzung)
const C = 'chart';
export default [
  {
    id: 'technische-analyse', cat: C, title: 'Technische Analyse', keys: 'technische analyse chartanalyse charttechnik indikatoren muster',
    text: [
      'Die technische Analyse (Chartanalyse) versucht, aus vergangenen Kursen und Umsätzen künftige Bewegungen abzuleiten – mit Trendlinien, Unterstützungen, Mustern und Indikatoren wie RSI oder MACD.',
      'Ob sie dauerhaft funktioniert, ist umstritten. Viele Signale wirken, weil viele Händler darauf achten, versagen aber häufig. Sie eignet sich eher für kurzfristiges Handeln als für langfristiges Anlegen.',
    ],
    ex: 'Ein Chartanalyst kauft, weil der Kurs über die 200-Tage-Linie gestiegen ist – nicht wegen der Geschäftszahlen.',
    easy: ['Bei der technischen Analyse schaut man auf den Chart und versucht, Muster für die Zukunft zu finden.'],
    see: ['fundamentalanalyse', 'trend', 'gleitender-durchschnitt'],
  },
  {
    id: 'fundamentalanalyse', cat: C, title: 'Fundamentalanalyse', keys: 'fundamentalanalyse bewertung innerer wert zahlen bilanz',
    text: [
      'Die Fundamentalanalyse bewertet ein Unternehmen anhand seiner Geschäftszahlen und Aussichten: Umsatz, Gewinn, Cashflow, Schulden, Wettbewerbsposition, Management. Ziel ist, den „inneren Wert“ zu schätzen und mit dem Börsenkurs zu vergleichen.',
      'Kennzahlen wie KGV, KBV oder Dividendenrendite helfen beim Vergleich. Auch gute Analysen können falsch liegen, weil die Zukunft unsicher ist.',
    ],
    ex: 'Eine Analystin hält eine Aktie bei einem KGV von 12 für günstig, weil sie mit 15 % Gewinnwachstum pro Jahr rechnet.',
    easy: ['Bei der Fundamentalanalyse schaut man auf die Firma selbst: Wie viel verdient sie, wie gut ist sie aufgestellt?'],
    see: ['technische-analyse', 'kgv', 'bilanz'],
  },
  {
    id: 'macd', cat: C, title: 'MACD', keys: 'macd moving average convergence divergence signallinie indikator',
    text: [
      'Der MACD (Moving Average Convergence Divergence) ist die Differenz zweier exponentieller gleitender Durchschnitte, meist über 12 und 26 Tage. Dazu kommt eine Signallinie, der 9-Tage-Durchschnitt des MACD.',
      'Kreuzt der MACD die Signallinie von unten, werten Chartanalysten das als Kaufsignal, von oben als Verkaufssignal. In Seitwärtsphasen liefert er viele Fehlsignale.',
    ],
    ex: 'Nach einem Kursrückgang steigt der MACD über seine Signallinie – für Trendfolger ein Zeichen, dass der Abwärtstrend nachlässt.',
    easy: ['Der MACD ist ein Hilfsmittel im Chart, das zeigen soll, ob ein Trend stärker oder schwächer wird.'],
    see: ['gleitender-durchschnitt', 'momentum', 'rsi'],
  },
  {
    id: 'bollinger-baender', cat: C, title: 'Bollinger-Bänder', keys: 'bollinger baender band standardabweichung volatilitaet',
    text: [
      'Bollinger-Bänder bestehen aus einem gleitenden Durchschnitt (meist 20 Tage) und zwei Bändern darüber und darunter im Abstand von zwei Standardabweichungen. Sie werden breiter, wenn der Kurs stark schwankt, und enger, wenn er ruhig ist.',
      'Ein Kurs am oberen Band gilt manchen als überdehnt, am unteren als überverkauft. Sehr enge Bänder gehen oft einer größeren Bewegung voraus.',
    ],
    ex: 'Nach Wochen mit engen Bändern bricht eine Aktie mit hohem Volumen über das obere Band aus.',
    easy: ['Bollinger-Bänder sind zwei Linien um den Kurs. Sie zeigen, wie stark er gerade schwankt.'],
    see: ['standardabweichung', 'gleitender-durchschnitt', 'volatilitaet'],
  },
  {
    id: 'fibonacci', cat: C, title: 'Fibonacci-Retracements', keys: 'fibonacci retracement 38,2 61,8 goldener schnitt korrektur',
    text: [
      'Fibonacci-Retracements sind waagerechte Linien bei 23,6 %, 38,2 %, 50 % und 61,8 % einer vorangegangenen Bewegung. Chartanalysten erwarten dort mögliche Wendepunkte bei Korrekturen. Die Werte stammen aus der Fibonacci-Zahlenfolge.',
      'Eine wissenschaftliche Begründung gibt es kaum; die Linien wirken vor allem, weil viele Händler auf sie achten.',
    ],
    ex: 'Eine Aktie steigt von 100 $ auf 200 $ und korrigiert dann. Das 61,8-%-Retracement liegt bei 138,20 $.',
    easy: ['Fibonacci-Linien sind Hilfslinien, an denen Rücksetzer nach Ansicht mancher Händler oft enden.'],
    see: ['unterstuetzung-widerstand', 'korrektur', 'technische-analyse'],
  },
  {
    id: 'kerzenmuster', cat: C, title: 'Kerzenmuster', keys: 'kerzenmuster candlestick doji hammer engulfing',
    text: [
      'Kerzenmuster sind typische Formen aus einer oder mehreren Kerzen im Kerzenchart. Ein Doji (Eröffnung fast gleich Schluss) zeigt Unentschlossenheit, ein Hammer (kleiner Körper, langer unterer Docht) nach Verlusten eine mögliche Gegenbewegung.',
      'Einzelne Kerzenmuster sind wenig zuverlässig. Aussagekräftiger werden sie im Zusammenhang mit Trend, Unterstützungen und Umsatz.',
    ],
    ex: 'Nach fünf Tagen mit Verlusten bildet sich ein Hammer an einer Unterstützung – manche Händler sehen darin ein Kaufsignal.',
    easy: ['Kerzenmuster sind bestimmte Formen im Kerzenchart, aus denen Händler Signale lesen.'],
    see: ['kerzenchart', 'unterstuetzung-widerstand', 'trend'],
  },
  {
    id: 'schulter-kopf-schulter', cat: C, title: 'Schulter-Kopf-Schulter', keys: 'schulter kopf schulter sks nackenlinie umkehrformation',
    text: [
      'Die Schulter-Kopf-Schulter-Formation ist ein bekanntes Umkehrmuster: drei Hochs, das mittlere (Kopf) höher als die beiden äußeren (Schultern). Die Linie durch die Tiefs dazwischen heißt Nackenlinie.',
      'Fällt der Kurs unter die Nackenlinie, werten Chartanalysten das als Signal für einen Trendwechsel nach unten. Umgekehrt gibt es die inverse Formation am Ende eines Abwärtstrends.',
    ],
    ex: 'Hochs bei 90 $, 100 $ und 91 $, Nackenlinie bei 80 $: Ein Bruch unter 80 $ gilt als Verkaufssignal.',
    easy: ['Schulter-Kopf-Schulter ist ein Muster aus drei Spitzen. Es soll anzeigen, dass ein Anstieg zu Ende geht.'],
    see: ['doppeltop', 'trend', 'technische-analyse'],
  },
  {
    id: 'doppeltop', cat: C, title: 'Doppel-Top und Doppel-Boden', keys: 'doppeltop doppelboden double top bottom w formation m formation',
    text: [
      'Bei einem Doppel-Top scheitert der Kurs zweimal an etwa demselben Hoch (M-Form) – ein mögliches Zeichen, dass der Aufwärtstrend endet. Ein Doppel-Boden (W-Form) entsteht, wenn der Kurs zweimal an einem Tief dreht – ein mögliches Zeichen für eine Erholung.',
      'Bestätigt gilt das Muster erst, wenn der Kurs das Zwischentief bzw. Zwischenhoch durchbricht.',
    ],
    ex: 'Bitcoin dreht zweimal bei rund 70.000 $ nach unten – Chartanalysten sprechen von einem Doppel-Top.',
    easy: ['Ein Doppel-Top sieht aus wie ein M, ein Doppel-Boden wie ein W. Beide können eine Wende anzeigen.'],
    see: ['schulter-kopf-schulter', 'unterstuetzung-widerstand'],
  },
  {
    id: 'seitwaertsphase', cat: C, title: 'Seitwärtsphase', keys: 'seitwaerts range konsolidierung trading range',
    text: [
      'In einer Seitwärtsphase pendelt der Kurs zwischen einer Unter- und einer Obergrenze, ohne klaren Trend. Man spricht auch von Konsolidierung oder Handelsspanne (Range).',
      'Trendfolgende Indikatoren liefern hier viele Fehlsignale, und tägliche Hebelprodukte verlieren durch den Volatilitätsverlust an Wert. Oft endet eine Seitwärtsphase mit einem Ausbruch.',
    ],
    ex: 'Eine Aktie bewegt sich drei Monate zwischen 45 $ und 52 $ hin und her.',
    easy: ['In einer Seitwärtsphase geht der Kurs hin und her, aber weder klar nach oben noch nach unten.'],
    see: ['ausbruch', 'trend', 'volatilitaetsverlust'],
  },
  {
    id: 'ausbruch', cat: C, title: 'Ausbruch (Breakout)', keys: 'ausbruch breakout fehlausbruch widerstand ueberwinden',
    text: [
      'Ein Ausbruch liegt vor, wenn der Kurs eine wichtige Marke – einen Widerstand, eine Unterstützung oder die Grenze einer Seitwärtsphase – deutlich überwindet. Begleitet hohes Volumen den Ausbruch, gilt er als glaubwürdiger.',
      'Häufig gibt es Fehlausbrüche: Der Kurs springt kurz über die Marke und fällt danach zurück. Viele Händler warten deshalb auf eine Bestätigung.',
    ],
    ex: 'Eine Aktie scheitert monatelang an 50 $ und steigt dann mit doppeltem Volumen auf 53 $ – ein Ausbruch.',
    easy: ['Ein Ausbruch ist, wenn der Kurs eine wichtige Grenze überspringt.'],
    see: ['unterstuetzung-widerstand', 'stop-buy', 'volumen'],
  },
  {
    id: 'kursluecke', cat: C, title: 'Kurslücke (Gap)', keys: 'gap kursluecke eroeffnung luecke sprung',
    text: [
      'Eine Kurslücke entsteht, wenn ein Kurs deutlich über dem letzten Höchst- oder unter dem letzten Tiefstkurs eröffnet – meist nach Nachrichten außerhalb der Handelszeit, etwa Quartalszahlen. Im Chart bleibt dazwischen eine Lücke.',
      'Kurslücken sind für Stop-Orders und Hebel-Positionen wichtig: Eine Stop-Loss-Order wird erst zum nächsten verfügbaren Kurs ausgeführt, der deutlich schlechter sein kann. Auch eine automatische Schließung im Spiel erfolgt zum ersten echten Kurs nach der Lücke.',
    ],
    ex: 'Eine Aktie schließt bei 100 $ und eröffnet nach schwachen Zahlen bei 85 $. Ein Stop-Loss bei 95 $ wird zu etwa 85 $ ausgeführt.',
    easy: ['Eine Kurslücke ist ein Sprung im Kurs, zum Beispiel über Nacht. Dazwischen wurde nicht gehandelt.'],
    see: ['stop-loss', 'quartalszahlen', 'liquidation'],
  },
  {
    id: 'golden-cross', cat: C, title: 'Golden Cross und Death Cross', keys: 'golden cross death cross 50 tage 200 tage linie kreuz',
    text: [
      'Ein Golden Cross entsteht, wenn der 50-Tage-Durchschnitt den 200-Tage-Durchschnitt von unten nach oben kreuzt – für Trendfolger ein Kaufsignal. Beim Death Cross kreuzt er ihn von oben nach unten.',
      'Weil Durchschnitte der Vergangenheit folgen, kommen diese Signale oft spät. Sie sind eher ein Stimmungsbild als eine verlässliche Vorhersage.',
    ],
    ex: 'Nach einer Erholung steigt die 50-Tage-Linie des S&P 500 über die 200-Tage-Linie – Medien melden ein Golden Cross.',
    easy: ['Kreuzen sich zwei Durchschnittslinien im Chart nach oben, nennt man das Golden Cross – nach unten Death Cross.'],
    see: ['gleitender-durchschnitt', 'trend', 'macd'],
  },
  {
    id: 'ueberkauft', cat: C, title: 'Überkauft und überverkauft', keys: 'ueberkauft ueberverkauft overbought oversold rsi 70 30',
    text: [
      'Als überkauft gilt ein Wert, der in kurzer Zeit sehr stark gestiegen ist – nach dem RSI etwa bei Werten über 70. Überverkauft heißt das Gegenteil, etwa RSI unter 30. Viele erwarten dann eine Gegenbewegung.',
      'In starken Trends kann ein Wert aber lange überkauft oder überverkauft bleiben. Das Signal allein ist kein Grund zu kaufen oder zu verkaufen.',
    ],
    ex: 'Eine Aktie steigt in zehn Tagen um 40 %, der RSI liegt bei 85 – sie gilt als überkauft, kann aber trotzdem weiter steigen.',
    easy: ['Überkauft heißt: zu schnell zu stark gestiegen. Überverkauft: zu schnell zu stark gefallen.'],
    see: ['rsi', 'momentum', 'bollinger-baender'],
  },
  {
    id: 'momentum', cat: C, title: 'Momentum', keys: 'momentum schwung trendstaerke relative staerke',
    text: [
      'Momentum beschreibt den Schwung einer Kursbewegung: Werte, die zuletzt stark gestiegen sind, steigen statistisch oft noch eine Weile weiter. Dieser Effekt ist in vielen Märkten über Jahrzehnte belegt und wird von Momentum-ETFs genutzt.',
      'Momentum kann aber abrupt drehen, besonders nach Übertreibungen. Dann fallen die vorherigen Gewinner oft besonders stark.',
    ],
    ex: 'Ein Momentum-ETF kauft die Aktien, die in den letzten 12 Monaten am stärksten gestiegen sind, und tauscht sie regelmäßig aus.',
    easy: ['Momentum heißt Schwung: Was gerade steigt, steigt oft noch eine Weile weiter – aber nicht für immer.'],
    see: ['faktor-etf', 'trend', 'macd'],
  },
  {
    id: 'zeiteinheit', cat: C, title: 'Zeitraum und Kerzen-Intervall', keys: 'zeiteinheit intervall zeitraum 1 tag 5 minuten wochenchart',
    text: [
      'Ein Chart kann denselben Kursverlauf in verschiedenen Zeiträumen zeigen – einen Tag, eine Woche, ein Jahr oder mehr – und mit unterschiedlichen Intervallen: Jede Kerze kann 5 Minuten, eine Stunde, einen Tag oder eine Woche darstellen.',
      'Kurze Zeiträume zeigen viel Rauschen, lange Zeiträume den großen Trend. Für langfristige Anleger sind Jahres- und Mehrjahrescharts aussagekräftiger als der Tageschart.',
    ],
    ex: 'Im Tageschart sieht ein Minus von 3 % dramatisch aus, im 5-Jahres-Chart ist es kaum zu sehen.',
    easy: ['Du kannst im Chart wählen, wie viel Zeit du siehst. Kurze Zeiträume wirken oft hektischer, als sie sind.'],
    see: ['kerzenchart', 'linienchart', 'log-skala'],
  },
];
