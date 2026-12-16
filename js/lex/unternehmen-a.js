// Lexikon: Unternehmen & Bilanz (Teil 1) – Zahlen und Berichte
const C = 'unternehmen';
export default [
  {
    id: 'umsatz', cat: C, title: 'Umsatz', keys: 'umsatz erloese revenue sales top line',
    text: [
      'Der Umsatz ist die Summe aller Einnahmen aus dem Verkauf von Produkten und Dienstleistungen in einem Zeitraum – noch bevor Kosten abgezogen werden. Im Englischen heißt er „Revenue“ oder „Sales“.',
      'Ein wachsender Umsatz zeigt, dass ein Unternehmen mehr verkauft. Für Anleger zählt aber vor allem, wie viel davon als Gewinn übrig bleibt.',
    ],
    ex: 'Ein Café verkauft im Jahr Kaffee und Kuchen für 300.000 € – das ist sein Umsatz, egal wie hoch Miete und Löhne sind.',
    easy: ['Umsatz ist alles Geld, das eine Firma mit ihren Verkäufen einnimmt – bevor die Kosten abgezogen sind.'],
    see: ['nettogewinn', 'marge', 'kuv'],
  },
  {
    id: 'nettogewinn', cat: C, title: 'Gewinn (Jahresüberschuss)', keys: 'gewinn nettogewinn jahresueberschuss net income bottom line',
    text: [
      'Der Nettogewinn (Jahresüberschuss) ist, was nach Abzug aller Kosten, Zinsen und Steuern vom Umsatz übrig bleibt. Er gehört den Aktionären – das Unternehmen kann ihn ausschütten (Dividende), Aktien zurückkaufen oder investieren.',
      'Der Gewinn je Aktie (EPS) und das Kurs-Gewinn-Verhältnis bauen auf dem Nettogewinn auf. Einmaleffekte wie Abschreibungen können ihn stark verzerren.',
    ],
    ex: 'Umsatz 300.000 €, Kosten 250.000 €, Steuern 15.000 € → Nettogewinn 35.000 €.',
    easy: ['Der Gewinn ist das, was einer Firma nach allen Kosten und Steuern übrig bleibt.'],
    see: ['umsatz', 'eps', 'kgv'],
  },
  {
    id: 'ebit', cat: C, title: 'EBIT (operatives Ergebnis)', keys: 'ebit operatives ergebnis betriebsergebnis vor zinsen steuern',
    text: [
      'EBIT steht für „Earnings Before Interest and Taxes“ – den Gewinn vor Zinsen und Steuern. Er zeigt, wie viel das eigentliche Geschäft abwirft, unabhängig von der Finanzierung und dem Steuersitz.',
      'Damit lassen sich Unternehmen mit unterschiedlicher Verschuldung besser vergleichen. Das Verhältnis von EBIT zu Umsatz ist die operative Marge.',
    ],
    ex: 'Umsatz 1 Mrd. $, EBIT 150 Mio. $ → operative Marge 15 %.',
    easy: ['Das EBIT zeigt, was das Kerngeschäft einer Firma verdient – bevor Zinsen und Steuern abgehen.'],
    see: ['ebitda', 'marge', 'nettogewinn'],
  },
  {
    id: 'ebitda', cat: C, title: 'EBITDA', keys: 'ebitda abschreibungen vor zinsen steuern abschreibungen',
    text: [
      'EBITDA ist der Gewinn vor Zinsen, Steuern und Abschreibungen. Abschreibungen verteilen die Kosten früherer Investitionen (Maschinen, Gebäude, übernommene Firmen) über die Jahre; ohne sie kommt man näher an den Geldzufluss aus dem laufenden Geschäft heran.',
      'EBITDA wird gern bei kapitalintensiven Firmen und Übernahmen genutzt. Kritiker spotten, es sei „Gewinn vor allem Schlechten“ – denn Maschinen müssen irgendwann wirklich ersetzt werden.',
    ],
    ex: 'EBIT 150 Mio. $ plus Abschreibungen 50 Mio. $ = EBITDA 200 Mio. $.',
    easy: ['Das EBITDA ist ein Gewinn, bei dem man einige Kosten wie Abschreibungen noch nicht abgezogen hat.'],
    see: ['ebit', 'ev-ebitda', 'cashflow'],
  },
  {
    id: 'marge', cat: C, title: 'Gewinnmarge', keys: 'marge gewinnmarge bruttomarge operative marge nettomarge',
    text: [
      'Die Marge gibt an, wie viel Prozent vom Umsatz als Gewinn übrig bleibt. Die Bruttomarge zieht nur die direkten Herstellungskosten ab, die operative Marge alle betrieblichen Kosten, die Nettomarge zusätzlich Zinsen und Steuern.',
      'Hohe und stabile Margen deuten oft auf Preissetzungsmacht und einen Wettbewerbsvorteil hin. Software-Firmen haben typischerweise hohe, Supermärkte niedrige Margen.',
    ],
    ex: 'Umsatz 100 $, Nettogewinn 25 $ → Nettomarge 25 %. Bei einer Supermarktkette sind 2 bis 4 % üblich.',
    easy: ['Die Marge sagt, wie viele Cent von jedem verkauften Dollar als Gewinn übrig bleiben.'],
    see: ['umsatz', 'burggraben', 'ebit'],
  },
  {
    id: 'eps', cat: C, title: 'Gewinn je Aktie (EPS)', keys: 'eps earnings per share gewinn pro aktie verwaessert',
    text: [
      'Der Gewinn je Aktie (Earnings per Share, EPS) ist der Nettogewinn geteilt durch die Zahl der Aktien. Er ist die wichtigste Zahl bei Quartalsberichten: Analysten schätzen das EPS vorab, und der Kurs reagiert darauf, ob die Firma die Erwartung schlägt oder verfehlt.',
      'Aktienrückkäufe senken die Aktienzahl und erhöhen so das EPS, auch wenn der Gewinn gleich bleibt. „Verwässert“ (diluted) berücksichtigt auch Aktien aus Mitarbeiteroptionen.',
    ],
    ex: 'Nettogewinn 10 Mrd. $, 2 Mrd. Aktien → EPS 5 $. Bei einem Kurs von 100 $ ergibt das ein KGV von 20.',
    easy: ['Der Gewinn je Aktie sagt, wie viel Gewinn auf eine einzelne Aktie entfällt.'],
    see: ['kgv', 'quartalszahlen', 'aktienrueckkauf'],
  },
  {
    id: 'bilanz', cat: C, title: 'Bilanz', keys: 'bilanz aktiva passiva vermoegen schulden stichtag',
    text: [
      'Die Bilanz zeigt zu einem Stichtag, was ein Unternehmen besitzt (Aktiva: Gebäude, Maschinen, Vorräte, Bargeld) und wie es finanziert ist (Passiva: Eigenkapital und Schulden). Beide Seiten sind immer gleich groß.',
      'Zusammen mit Gewinn-und-Verlust-Rechnung und Kapitalflussrechnung bildet sie den Kern eines Geschäftsberichts. Viel Bargeld und wenig Schulden machen ein Unternehmen krisenfester.',
    ],
    ex: 'Aktiva 500 Mio. $ = Eigenkapital 200 Mio. $ + Schulden 300 Mio. $.',
    easy: ['Die Bilanz ist eine Übersicht: Was gehört der Firma, und wem schuldet sie Geld?'],
    see: ['eigenkapital', 'verschuldung', 'geschaeftsbericht'],
  },
  {
    id: 'eigenkapital', cat: C, title: 'Eigenkapital', keys: 'eigenkapital equity eigenkapitalquote buchwert',
    text: [
      'Eigenkapital ist das Geld, das den Eigentümern gehört: eingezahltes Kapital plus einbehaltene Gewinne. Rechnerisch ist es Vermögen minus Schulden. Die Eigenkapitalquote (Eigenkapital ÷ Bilanzsumme) zeigt, wie solide ein Unternehmen finanziert ist.',
      'Eigenkapital ist ein Puffer für Verluste. Bei Banken ist es besonders streng reguliert. Teilt man es durch die Zahl der Aktien, erhält man den Buchwert je Aktie.',
    ],
    ex: 'Bilanzsumme 500 Mio. $, Eigenkapital 200 Mio. $ → Eigenkapitalquote 40 %.',
    easy: ['Eigenkapital ist das Geld, das wirklich der Firma und ihren Aktionären gehört – nicht geliehen.'],
    see: ['bilanz', 'buchwert', 'eigenkapitalrendite'],
  },
  {
    id: 'verschuldung', cat: C, title: 'Verschuldung', keys: 'verschuldung fremdkapital schulden nettoverschuldung leverage verschuldungsgrad',
    text: [
      'Fremdkapital sind die Schulden eines Unternehmens: Kredite, Anleihen, Lieferantenverbindlichkeiten. Die Nettoverschuldung zieht das Bargeld von den Finanzschulden ab. Eine gängige Kennzahl ist Nettoverschuldung ÷ EBITDA – Werte über 3 gelten oft als hoch.',
      'Schulden können die Eigenkapitalrendite erhöhen, machen aber anfälliger für Krisen und steigende Zinsen. Hoch verschuldete Firmen trifft eine Rezession besonders hart.',
    ],
    ex: 'Schulden 900 Mio. $, Bargeld 300 Mio. $, EBITDA 200 Mio. $ → Nettoverschuldung 600 Mio. $, das Dreifache des EBITDA.',
    easy: ['Verschuldung zeigt, wie viel Geld sich eine Firma geliehen hat. Zu viel davon ist in schlechten Zeiten gefährlich.'],
    see: ['bilanz', 'ebitda', 'bonitaet'],
  },
  {
    id: 'cashflow', cat: C, title: 'Cashflow und Free Cashflow', keys: 'cashflow free cash flow fcf geldfluss kapitalflussrechnung',
    text: [
      'Der Cashflow zeigt, wie viel Geld tatsächlich in ein Unternehmen hinein- und hinausfließt. Der operative Cashflow stammt aus dem laufenden Geschäft. Zieht man die Investitionen ab, bleibt der Free Cashflow – Geld, das für Dividenden, Aktienrückkäufe oder Schuldenabbau frei ist.',
      'Anders als der Gewinn lässt sich der Cashflow schwerer durch Buchhaltungsentscheidungen schönrechnen. Viele Anleger halten ihn deshalb für die ehrlichere Zahl.',
    ],
    ex: 'Operativer Cashflow 120 Mio. $, Investitionen 40 Mio. $ → Free Cashflow 80 Mio. $.',
    easy: ['Der Cashflow ist das echte Geld, das eine Firma einnimmt. Free Cashflow ist, was danach frei übrig bleibt.'],
    see: ['kcv', 'aktienrueckkauf', 'dividende'],
  },
  {
    id: 'quartalszahlen', cat: C, title: 'Quartalszahlen (Earnings)', keys: 'quartalszahlen earnings berichtssaison 10-q erwartungen uebertroffen',
    text: [
      'Börsennotierte US-Unternehmen veröffentlichen alle drei Monate ihre Zahlen (Bericht 10-Q). Die Berichtssaison beginnt jeweils einige Wochen nach Quartalsende, oft mit den großen Banken. Entscheidend ist nicht, ob die Zahlen gut sind, sondern ob sie besser oder schlechter als erwartet ausfallen.',
      'Meist werden die Zahlen vor Börsenbeginn oder nach Handelsschluss veröffentlicht. Die Aktie reagiert dann im nachbörslichen Handel und öffnet am nächsten Tag oft mit einer Kurslücke.',
    ],
    ex: 'Analysten erwarten 1,50 $ Gewinn je Aktie, die Firma meldet 1,62 $ und hebt die Prognose an – die Aktie steigt am nächsten Tag um 8 %.',
    easy: ['Alle drei Monate zeigen Firmen ihre Zahlen. Sind sie besser als erwartet, steigt die Aktie oft.'],
    see: ['eps', 'guidance', 'kursluecke'],
  },
  {
    id: 'geschaeftsbericht', cat: C, title: 'Geschäftsbericht (10-K)', keys: 'geschaeftsbericht jahresbericht annual report 10-k edgar',
    text: [
      'Im Geschäftsbericht legt ein Unternehmen einmal im Jahr ausführlich Rechenschaft ab: Bilanz, Gewinn-und-Verlust-Rechnung, Kapitalflussrechnung, Risiken, Strategie und Vergütung des Managements. In den USA heißt der Pflichtbericht 10-K und ist bei der SEC frei abrufbar.',
      'Besonders aufschlussreich sind die Abschnitte zu Risiken („Risk Factors“) und die Einschätzung des Managements. Auch Warren Buffetts jährliche Briefe an die Aktionäre von Berkshire Hathaway gelten als Lesetipp.',
    ],
    ex: 'Apple veröffentlicht seinen 10-K jedes Jahr im Herbst, weil sein Geschäftsjahr Ende September endet.',
    easy: ['Im Geschäftsbericht erklärt eine Firma einmal im Jahr genau, wie es ihr geht.'],
    see: ['bilanz', 'quartalszahlen', 'sec'],
  },
  {
    id: 'hauptversammlung', cat: C, title: 'Hauptversammlung', keys: 'hauptversammlung hv annual meeting stimmrecht aktionaere abstimmung',
    text: [
      'Die Hauptversammlung ist das jährliche Treffen der Aktionäre. Dort wird zum Beispiel über die Dividende, die Entlastung von Vorstand und Aufsichtsrat und wichtige Satzungsänderungen abgestimmt. Jede Stammaktie hat in der Regel eine Stimme.',
      'Privatanleger können meist online oder per Vollmacht abstimmen. Bei großen Konzernen entscheiden in der Praxis vor allem große Fondsgesellschaften.',
    ],
    ex: 'Die Aktionäre beschließen auf der Hauptversammlung, 2 € Dividende je Aktie auszuschütten.',
    easy: ['Auf der Hauptversammlung treffen sich die Aktionäre und stimmen über wichtige Dinge ab.'],
    see: ['aktie', 'dividende', 'vorzugsaktie'],
  },
  {
    id: 'aktienrueckkauf', cat: C, title: 'Aktienrückkauf', keys: 'aktienrueckkauf buyback rueckkaufprogramm eigene aktien',
    text: [
      'Beim Aktienrückkauf kauft ein Unternehmen eigene Aktien an der Börse zurück und zieht sie meist ein. Dadurch sinkt die Zahl der Aktien, jeder verbleibende Aktionär besitzt einen etwas größeren Anteil, und der Gewinn je Aktie steigt.',
      'Rückkäufe sind eine Alternative zur Dividende, um Gewinne an die Aktionäre zurückzugeben. Sinnvoll sind sie vor allem, wenn die Aktie nicht zu teuer ist. Apple hat seit 2012 eigene Aktien für mehrere Hundert Milliarden Dollar zurückgekauft.',
    ],
    ex: '100 Mio. Aktien, Rückkauf von 5 Mio.: Bei gleichem Gewinn steigt der Gewinn je Aktie um gut 5 %.',
    easy: ['Beim Aktienrückkauf kauft eine Firma eigene Aktien zurück. Dadurch gehört jedem Aktionär ein etwas größeres Stück.'],
    see: ['eps', 'dividende', 'cashflow'],
  },
  {
    id: 'kapitalerhoehung', cat: C, title: 'Kapitalerhöhung', keys: 'kapitalerhoehung neue aktien verwaesserung bezugsrecht',
    text: [
      'Bei einer Kapitalerhöhung gibt ein Unternehmen neue Aktien aus, um frisches Geld einzusammeln – etwa für Wachstum, eine Übernahme oder in einer Krise. Bestehende Aktionäre erhalten oft Bezugsrechte, um ihren Anteil zu halten.',
      'Neue Aktien „verwässern“ den Anteil der bisherigen Aktionäre und den Gewinn je Aktie. Der Kurs fällt bei Ankündigung deshalb häufig.',
    ],
    ex: 'Eine Firma mit 100 Mio. Aktien gibt 20 Mio. neue aus. Wer vorher 1 % besaß und nicht mitzieht, besitzt danach nur noch rund 0,83 %.',
    easy: ['Bei einer Kapitalerhöhung verkauft eine Firma neue Aktien, um Geld zu bekommen. Dein Anteil wird dadurch kleiner.'],
    see: ['ipo', 'eps', 'aktienrueckkauf'],
  },
  {
    id: 'ipo', cat: C, title: 'Börsengang (IPO)', keys: 'ipo boersengang initial public offering neuemission zeichnen erstnotiz',
    text: [
      'Beim Börsengang (Initial Public Offering, IPO) bietet ein Unternehmen erstmals Aktien öffentlich an. Banken legen einen Ausgabepreis fest, Anleger können die Aktien vorab zeichnen, danach werden sie an der Börse gehandelt.',
      'Der erste Handelstag ist oft sehr schwankungsreich. Studien zeigen, dass viele Neuemissionen sich in den folgenden Jahren schwächer entwickeln als der Gesamtmarkt – Hype allein ist kein Kaufgrund.',
    ],
    ex: 'Facebook ging im Mai 2012 zu 38 $ je Aktie an die Börse und notierte wenige Monate später unter 20 $ – bevor die Aktie langfristig stark stieg.',
    easy: ['Beim Börsengang kann man zum ersten Mal Aktien einer Firma kaufen. Am Anfang schwankt der Preis oft stark.'],
    see: ['kapitalerhoehung', 'delisting', 'streubesitz'],
  },
];
