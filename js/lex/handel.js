// Lexikon: Handel & Orders (Ergänzung)
const C = 'orders';
export default [
  {
    id: 'orderbuch', cat: C, title: 'Orderbuch', keys: 'orderbuch order book kaufauftraege verkaufsauftraege tiefe',
    text: [
      'Im Orderbuch einer Börse stehen alle offenen Kauf- und Verkaufsaufträge mit Preis und Menge. Auf der einen Seite die Kaufgebote (Geld), auf der anderen die Verkaufsangebote (Brief). Treffen sich Preise, kommt ein Geschäft zustande – das ist der neue Kurs.',
      'Wie viele Aufträge in der Nähe des aktuellen Kurses liegen, nennt man Markttiefe. Bei wenig Tiefe können schon mittlere Orders den Kurs deutlich bewegen.',
    ],
    ex: 'Im Orderbuch steht: Kaufen 200 Stück zu 99,98 $, Verkaufen 150 Stück zu 100,02 $. Eine Market-Order zum Kauf von 100 Stück wird zu 100,02 $ ausgeführt.',
    easy: ['Im Orderbuch stehen alle Wünsche zum Kaufen und Verkaufen. Wo sie sich treffen, entsteht der Preis.'],
    see: ['geld-brief', 'spread', 'liquiditaet'],
  },
  {
    id: 'geld-brief', cat: C, title: 'Geldkurs und Briefkurs', keys: 'geldkurs briefkurs bid ask kaufpreis verkaufspreis',
    text: [
      'Der Geldkurs (Bid) ist der höchste Preis, den ein Käufer gerade bietet – zu diesem Preis kannst du sofort verkaufen. Der Briefkurs (Ask) ist der niedrigste Preis, zu dem jemand verkauft – zu diesem Preis kannst du sofort kaufen.',
      'Der Abstand zwischen beiden ist der Spread. Diese App zeigt den zuletzt gehandelten Kurs; Market-Orders werden im Spiel zum nächsten echten Kurs ausgeführt.',
    ],
    ex: 'Geld 99,98 $, Brief 100,02 $: Sofort kaufen kostet 100,02 $, sofort verkaufen bringt 99,98 $.',
    easy: ['Der Geldkurs ist der Preis beim Verkaufen, der Briefkurs der Preis beim Kaufen.'],
    see: ['spread', 'orderbuch', 'kurs'],
  },
  {
    id: 'stop-limit', cat: C, title: 'Stop-Limit-Order', keys: 'stop limit order stop loss limit mindestpreis',
    text: [
      'Eine Stop-Limit-Order verbindet Stop und Limit: Erreicht der Kurs den Stop, wird eine Limit-Order ausgelöst – verkauft wird also nur zum Limitpreis oder besser. So verhindert man, bei einem plötzlichen Kurssturz zu einem viel zu niedrigen Preis verkauft zu werden.',
      'Der Nachteil: Fällt der Kurs schnell unter das Limit, wird gar nicht verkauft, und die Position bleibt offen.',
    ],
    ex: 'Stop 95 $, Limit 93 $: Fällt die Aktie auf 95 $, wird zu mindestens 93 $ verkauft. Öffnet sie morgens bei 88 $, passiert nichts.',
    easy: ['Eine Stop-Limit-Order verkauft automatisch, aber nur, wenn noch ein Mindestpreis erreicht wird.'],
    see: ['stop-loss', 'limit-order', 'kursluecke'],
  },
  {
    id: 'stop-buy', cat: C, title: 'Stop-Buy-Order', keys: 'stop buy kaufen ausbruch steigt ueber',
    text: [
      'Eine Stop-Buy-Order kauft, sobald der Kurs einen bestimmten Preis über dem aktuellen Kurs erreicht. Sie wird genutzt, um bei einem Ausbruch nach oben automatisch einzusteigen.',
      'Wie beim Stop-Loss wird nach dem Auslösen zum nächsten verfügbaren Kurs gekauft, der bei schnellen Bewegungen höher liegen kann.',
    ],
    ex: 'Eine Aktie steht bei 48 $ unter einem Widerstand von 50 $. Mit Stop-Buy bei 50,50 $ kaufst du erst, wenn sie ausbricht.',
    easy: ['Eine Stop-Buy-Order kauft automatisch, wenn der Preis über eine bestimmte Grenze steigt.'],
    see: ['ausbruch', 'stop-loss', 'unterstuetzung-widerstand'],
  },
  {
    id: 'vorboerse', cat: C, title: 'Vor- und Nachbörse', keys: 'vorboerse nachboerse pre market after hours extended hours',
    text: [
      'An den US-Börsen gibt es neben der regulären Sitzung (9:30 bis 16:00 Uhr New Yorker Zeit) Handel davor (Pre-Market, ab 4:00 Uhr) und danach (After-Hours, bis 20:00 Uhr). Dort reagieren die Kurse zum Beispiel auf Quartalszahlen, die nach Börsenschluss veröffentlicht werden.',
      'Der Handel außerhalb der Kernzeit ist dünner, mit größeren Spannen und stärkeren Schwankungen. Im Spiel werden Aktien und ETFs nur zur regulären Zeit gehandelt; außerhalb werden Orders vorgemerkt.',
    ],
    ex: 'Nvidia meldet um 22:20 Uhr deutscher Zeit Zahlen, die Aktie fällt nachbörslich um 5 % – am nächsten Tag öffnet sie entsprechend tiefer.',
    easy: ['Vor und nach der normalen Börsenzeit kann man in den USA eingeschränkt handeln. Dann schwanken die Preise stärker.'],
    see: ['handelszeiten', 'quartalszahlen', 'kursluecke'],
  },
  {
    id: 'auktion', cat: C, title: 'Eröffnungs- und Schlussauktion', keys: 'auktion eroeffnung schlussauktion closing cross opening',
    text: [
      'Zu Beginn und am Ende eines Handelstags sammeln Börsen Aufträge und ermitteln in einer Auktion einen einzigen Preis, zu dem möglichst viel gehandelt wird. An der Nasdaq heißen sie Opening Cross und Closing Cross.',
      'Der Preis der Schlussauktion ist der offizielle Schlusskurs. Weil viele Fonds zu diesem Preis handeln, laufen in der Schlussauktion oft sehr große Volumen.',
    ],
    ex: 'Ein Indexfonds muss eine Aktie neu aufnehmen und kauft sie in der Schlussauktion, damit er genau zum Schlusskurs bewertet wird.',
    easy: ['Bei einer Auktion am Anfang und Ende des Tages wird ein gemeinsamer Preis für viele Aufträge gefunden.'],
    see: ['schlusskurs', 'orderbuch', 'volumen'],
  },
  {
    id: 'handelsaussetzung', cat: C, title: 'Handelsaussetzung (Circuit Breaker)', keys: 'handelsaussetzung circuit breaker volatilitaetsunterbrechung luld halt',
    text: [
      'Bei extremen Kursbewegungen unterbrechen Börsen den Handel. In den USA stoppen marktweite „Circuit Breaker“ den gesamten Aktienhandel für 15 Minuten, wenn der S&P 500 um 7 % oder 13 % fällt; bei 20 % endet der Handel für den Tag. Einzelne Aktien werden bei zu schnellen Bewegungen kurz pausiert.',
      'Auch vor wichtigen Nachrichten kann der Handel einer Aktie ausgesetzt werden. Im März 2020 lösten die marktweiten Circuit Breaker viermal aus.',
    ],
    ex: 'Am 16. März 2020 fiel der S&P 500 kurz nach Handelsbeginn um 7 % – der Handel stand 15 Minuten still.',
    easy: ['Fallen die Kurse extrem schnell, macht die Börse eine Pause, damit sich alle beruhigen.'],
    see: ['crash', 'volatilitaet'],
  },
  {
    id: 'teilausfuehrung', cat: C, title: 'Teilausführung', keys: 'teilausfuehrung teilweise ausgefuehrt partial fill',
    text: [
      'Bei einer Teilausführung wird nur ein Teil einer Order ausgeführt, weil zum gewünschten Preis nicht genug Gegenaufträge vorhanden sind. Der Rest bleibt im Orderbuch, bis er ausgeführt wird oder die Order abläuft.',
      'Bei manchen Banken kostet jede Teilausführung eine eigene Gebühr. Im Spiel werden Orders immer vollständig ausgeführt.',
    ],
    ex: 'Limit-Order über 500 Aktien zu 20 $: 300 werden sofort gekauft, die übrigen 200 erst am Nachmittag.',
    easy: ['Bei einer Teilausführung wird nur ein Teil deiner Order erledigt – der Rest wartet noch.'],
    see: ['limit-order', 'orderbuch', 'liquiditaet'],
  },
  {
    id: 'oco', cat: C, title: 'OCO-Order', keys: 'oco one cancels other order kombination ziel stop',
    text: [
      'OCO steht für „One Cancels the Other“: Zwei Orders werden verknüpft, und sobald eine ausgeführt wird, wird die andere automatisch gestrichen. Typisch ist die Kombination aus einem Verkaufslimit über dem Kurs (Gewinnmitnahme) und einem Stop-Loss darunter.',
      'So ist eine Position nach oben und unten abgesichert, ohne dass man ständig zuschauen muss.',
    ],
    ex: 'Aktie bei 100 $: Verkaufslimit 120 $ und Stop-Loss 90 $ als OCO. Steigt sie auf 120 $, wird verkauft und der Stop gelöscht.',
    easy: ['Bei einer OCO-Order gibt es zwei Aufträge. Wird einer ausgeführt, verschwindet der andere.'],
    see: ['stop-loss', 'limit-order'],
  },
  {
    id: 'broker', cat: C, title: 'Broker und Neobroker', keys: 'broker neobroker depotbank onlinebroker trade republic scalable',
    text: [
      'Ein Broker leitet deine Kauf- und Verkaufsaufträge an Börsen oder Handelspartner weiter und führt dein Depot. Neobroker sind App-Broker mit sehr niedrigen Gebühren – oft 1 € pro Order oder kostenlose Sparpläne.',
      'Bei der Wahl zählen Gebühren, Handelsplätze, Sparplanangebot, Steuerabwicklung (deutsche Broker führen die Steuer automatisch ab) und eine Zulassung in der EU.',
    ],
    ex: 'Ein ETF-Sparplan über 50 € im Monat kostet bei vielen Neobrokern keine Gebühr.',
    easy: ['Ein Broker ist die Firma, über die du Aktien kaufst und verkaufst.'],
    see: ['ordergebuehren', 'pfof', 'depot'],
  },
  {
    id: 'pfof', cat: C, title: 'Payment for Order Flow', keys: 'pfof payment for order flow rueckverguetung neobroker market maker verbot',
    text: [
      'Bei „Payment for Order Flow“ (PFOF) leitet ein Broker die Aufträge seiner Kunden an einen bestimmten Handelspartner weiter und erhält dafür eine Vergütung. So finanzieren manche Neobroker ihre niedrigen Gebühren.',
      'Kritiker befürchten schlechtere Ausführungspreise für Kunden. In der EU wird PFOF mit der überarbeiteten Finanzmarktverordnung MiFIR verboten; für bestehende Modelle gab es eine Übergangsfrist bis Mitte 2026.',
    ],
    ex: 'Ein Broker leitet alle Orders an einen Market Maker und bekommt pro Order eine kleine Zahlung – der Kunde zahlt dafür vielleicht einen etwas höheren Kurs.',
    easy: ['Bei PFOF bekommt dein Broker Geld vom Handelspartner, an den er deine Order schickt.'],
    see: ['broker', 'market-maker', 'spread'],
  },
  {
    id: 'ausserboerslich', cat: C, title: 'Außerbörslicher Handel', keys: 'ausserboerslich direkthandel otc handelsplatz market maker',
    text: [
      'Außerbörslich (OTC, „over the counter“ oder Direkthandel) handelt man nicht über eine regulierte Börse, sondern direkt mit einem Handelspartner, etwa einer Bank oder einem Market Maker. Das geht oft länger am Tag und ohne Börsengebühren.',
      'Der Preis orientiert sich meist an der Referenzbörse. Bei wenig gehandelten Werten oder in hektischen Phasen können die Spannen aber deutlich größer sein.',
    ],
    ex: 'Ein Neobroker erlaubt den Handel von US-Aktien schon morgens um 8 Uhr deutscher Zeit – lange vor Öffnung der New Yorker Börse.',
    easy: ['Außerbörslich heißt: Du handelst direkt mit einer Bank oder einem Händler statt an der Börse.'],
    see: ['broker', 'spread', 'market-maker'],
  },
  {
    id: 'daytrading', cat: C, title: 'Daytrading', keys: 'daytrading daytrader intraday kurzfristig traden',
    text: [
      'Daytrader kaufen und verkaufen innerhalb eines Tages und versuchen, an kleinen Kursbewegungen zu verdienen. Positionen werden meist vor Handelsschluss geschlossen.',
      'Studien zeigen, dass die große Mehrheit der Daytrader Geld verliert. Eine bekannte Untersuchung aus Brasilien fand, dass 97 % derjenigen, die an mehr als 300 Tagen gehandelt hatten, Verluste machten. Gebühren, Spreads und Steuern kommen hinzu.',
    ],
    ex: 'Ein Daytrader kauft morgens 100 Aktien zu 50,00 $ und verkauft sie mittags zu 50,30 $ – 30 $ Gewinn, von denen Gebühren und Steuern abgehen.',
    easy: ['Daytrader kaufen und verkaufen am selben Tag. Die meisten verlieren dabei Geld.'],
    see: ['swing-trading', 'ordergebuehren', 'emotionen'],
  },
  {
    id: 'swing-trading', cat: C, title: 'Swing-Trading', keys: 'swing trading tage wochen schwankungen trend',
    text: [
      'Swing-Trader halten Positionen einige Tage bis Wochen und versuchen, mittelfristige Kursschwankungen („Swings“) mitzunehmen. Oft nutzen sie dafür Chartanalyse, Unterstützungen und Widerstände.',
      'Es erfordert weniger Bildschirmzeit als Daytrading, aber ebenfalls Disziplin, feste Regeln und ein Risikomanagement mit Stop-Loss. Auch hier schneiden viele Privatanleger schlechter ab als mit einfachem Halten.',
    ],
    ex: 'Eine Aktie prallt an einer Unterstützung bei 80 $ ab. Ein Swing-Trader kauft bei 82 $ und verkauft zwei Wochen später bei 90 $.',
    easy: ['Swing-Trader halten Aktien ein paar Tage oder Wochen und wollen an Schwankungen verdienen.'],
    see: ['daytrading', 'technische-analyse', 'stop-loss'],
  },
  {
    id: 'settlement', cat: C, title: 'Abwicklung (Settlement)', keys: 'settlement abwicklung valuta t+1 t+2 lieferung',
    text: [
      'Nach einem Kauf an der Börse werden Geld und Wertpapiere erst einige Tage später tatsächlich übertragen – das ist die Abwicklung (Settlement). In den USA geschieht das seit Mai 2024 am nächsten Geschäftstag (T+1), in der EU bisher nach zwei Tagen (T+2); die EU will im Oktober 2027 auf T+1 umstellen.',
      'Für Anleger ist das meist unsichtbar: Im Depot erscheint der Kauf sofort. Wichtig wird es etwa beim Ex-Dividenden-Tag.',
    ],
    ex: 'Du kaufst am Montag US-Aktien. Die Übertragung ist am Dienstag abgeschlossen (T+1).',
    easy: ['Nach einem Kauf dauert es kurz, bis Geld und Aktien wirklich den Besitzer wechseln.'],
    see: ['ex-dividende', 'order'],
  },
];
