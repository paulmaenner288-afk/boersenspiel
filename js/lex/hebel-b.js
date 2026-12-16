// Lexikon: Hebel & Derivate (Teil 2) – Produkte
const C = 'hebel';
export default [
  {
    id: 'derivat', cat: C, title: 'Derivat', keys: 'derivate abgeleitet finanzinstrument termingeschaeft',
    text: [
      'Ein Derivat ist ein Finanzprodukt, dessen Wert sich von einem anderen Wert ableitet – dem Basiswert, etwa einer Aktie, einem Index, einem Rohstoff oder einer Währung. Zu den Derivaten zählen Optionen, Futures, Optionsscheine, Knock-out-Zertifikate und CFDs.',
      'Derivate dienen zur Absicherung (z. B. gegen fallende Kurse), zur Spekulation mit Hebel oder zur Arbitrage. Viele sind kompliziert, und bei einigen droht der Totalverlust – oder mehr.',
    ],
    ex: 'Eine Kaufoption auf Apple steigt im Wert, wenn die Apple-Aktie steigt – obwohl der Optionsbesitzer keine einzige Aktie hat.',
    easy: ['Ein Derivat ist eine Wette, die sich auf etwas anderes bezieht, zum Beispiel auf den Preis einer Aktie.'],
    see: ['basiswert', 'option', 'future'],
  },
  {
    id: 'basiswert', cat: C, title: 'Basiswert (Underlying)', keys: 'underlying basis bezugswert zugrunde liegend',
    text: [
      'Der Basiswert ist das, worauf sich ein Derivat bezieht: eine Aktie, ein Index, ein Rohstoff, eine Währung oder eine Kryptowährung. Sein Kurs bestimmt, wie viel das Derivat wert ist.',
      'Bei Hebelgeschäften im Spiel ist der Basiswert immer der echte Kurs der gewählten Aktie, des ETFs oder der Kryptowährung – deine Position bewegt sich mit diesem Kurs, nur verstärkt.',
    ],
    ex: 'Bei einem Knock-out-Zertifikat auf den S&P 500 ist der S&P 500 der Basiswert.',
    easy: ['Der Basiswert ist das „Original“, dessen Preis ein Hebelprodukt nachmacht.'],
    see: ['derivat', 'hebel'],
  },
  {
    id: 'cfd', cat: C, title: 'CFD (Differenzkontrakt)', keys: 'contract for difference differenzkontrakt cfd broker spekulation',
    text: [
      'Ein CFD (Contract for Difference) ist ein Vertrag mit einem Broker über die Kursdifferenz eines Basiswerts. Man besitzt die Aktie nicht, sondern bekommt den Gewinn bzw. zahlt den Verlust aus der Kursbewegung – meist mit Hebel und mit täglichen Finanzierungskosten.',
      'CFDs sind in der EU für Privatanleger streng reguliert (Hebelgrenzen, Zwangsschließung bei 50 % Margin, Negativsaldoschutz). Trotzdem verlieren laut Pflichtangaben der Anbieter meist 74 bis 89 % der Privatkunden Geld damit. Die Hebel-Positionen im Spiel funktionieren ähnlich wie CFDs.',
    ],
    ex: 'CFD auf Nvidia mit Hebel 5: Steigt Nvidia um 3 %, gewinnst du 15 % deines Einsatzes – fällt sie um 3 %, verlierst du 15 %.',
    easy: ['Ein CFD ist eine Wette mit dem Broker auf die Preisänderung einer Aktie. Die meisten Privatleute verlieren damit Geld.'],
    see: ['esma-hebel', 'margin', 'nachschusspflicht'],
  },
  {
    id: 'knock-out', cat: C, title: 'Knock-out-Zertifikat', keys: 'knockout turbo mini future zertifikat barriere ko schwelle',
    text: [
      'Ein Knock-out-Zertifikat (auch Turbo) ist ein Hebelprodukt einer Bank mit einer festen Schwelle. Berührt der Basiswert diese Knock-out-Schwelle, verfällt das Zertifikat sofort – meist wertlos oder mit kleinem Restwert. Mit Long-Knock-outs setzt man auf steigende, mit Short-Knock-outs auf fallende Kurse.',
      'Der Hebel ergibt sich aus dem Abstand zwischen Kurs und Schwelle: je näher, desto größer. Da es Schuldverschreibungen sind, kommt das Emittentenrisiko hinzu.',
    ],
    ex: 'Aktie bei 100 $, Long-Knock-out mit Schwelle 90 $: Fällt die Aktie auch nur kurz auf 90 $, ist das Zertifikat ausgeknockt.',
    easy: ['Ein Knock-out ist ein Hebelprodukt mit einer Stolperlinie. Erreicht der Kurs die Linie, ist das Geld fast immer weg.'],
    see: ['hebel', 'emittentenrisiko', 'liquidationskurs'],
  },
  {
    id: 'option', cat: C, title: 'Option (Call und Put)', keys: 'call put kaufoption verkaufsoption strike praemie ausuebungspreis verfall',
    text: [
      'Eine Option gibt das Recht, aber nicht die Pflicht, einen Basiswert zu einem festen Preis (Ausübungspreis, Strike) bis zu oder an einem bestimmten Tag zu kaufen (Call) oder zu verkaufen (Put). Für dieses Recht zahlt der Käufer eine Prämie.',
      'Der Käufer kann höchstens die Prämie verlieren. Der Verkäufer (Stillhalter) kassiert die Prämie, trägt aber das Risiko – bei verkauften Calls theoretisch unbegrenzt. Optionen werden an Terminbörsen wie der Eurex oder der Cboe gehandelt.',
    ],
    ex: 'Call auf eine Aktie, Strike 100 $, Prämie 5 $. Steht die Aktie am Verfallstag bei 120 $, ist der Call 20 $ wert – Gewinn 15 $. Bei 95 $ verfällt er wertlos.',
    easy: ['Eine Option ist ein Recht zum Kaufen oder Verkaufen zu einem festen Preis. Wird es nicht genutzt, ist die bezahlte Gebühr weg.'],
    see: ['optionsschein', 'derivat', 'hexensabbat'],
  },
  {
    id: 'optionsschein', cat: C, title: 'Optionsschein', keys: 'warrant optionsscheine call put zeitwert bank emittent',
    text: [
      'Ein Optionsschein ist eine von einer Bank ausgegebene, verbriefte Option, die wie eine Aktie über die Börse gehandelt werden kann. Wie bei Optionen gibt es Calls und Puts mit Ausübungspreis und Laufzeit.',
      'Der Preis hängt nicht nur vom Basiswert ab, sondern auch von Restlaufzeit und erwarteter Schwankung (Volatilität). Mit der Zeit verliert ein Optionsschein an Zeitwert – auch wenn sich der Basiswert nicht bewegt. Am Ende kann er wertlos verfallen.',
    ],
    ex: 'Ein Call-Optionsschein auf den DAX kostet 1,20 €. Steigt der DAX deutlich, kann er auf 3 € steigen – bleibt der DAX stehen, schmilzt sein Wert.',
    easy: ['Ein Optionsschein ist eine Option zum Kaufen an der Börse. Er verliert mit der Zeit Wert und kann am Ende nichts mehr wert sein.'],
    see: ['option', 'emittentenrisiko', 'volatilitaet'],
  },
  {
    id: 'future', cat: C, title: 'Future (Terminkontrakt)', keys: 'futures terminkontrakt termingeschaeft lieferung verfall rollen',
    text: [
      'Ein Future ist ein börsengehandelter Vertrag, einen Basiswert zu einem festgelegten Preis an einem künftigen Termin zu kaufen oder zu verkaufen – eine Pflicht für beide Seiten. Futures gibt es auf Indizes, Anleihen, Rohstoffe, Währungen und Bitcoin.',
      'Beim Kauf wird nur eine Sicherheitsleistung hinterlegt; Gewinne und Verluste werden täglich abgerechnet. Daher wirken Futures wie ein Hebel. Viele Rohstoff-ETFs halten Futures und müssen sie vor dem Verfall in spätere Kontrakte „rollen“.',
    ],
    ex: 'Ein Bauer verkauft im Frühjahr Weizen-Futures zum heutigen Preis und sichert sich so gegen fallende Preise bis zur Ernte ab.',
    easy: ['Ein Future ist ein fester Vertrag: Ich kaufe später zu einem Preis, den wir heute ausmachen.'],
    see: ['derivat', 'hedging', 'rohstoffe'],
  },
  {
    id: 'hedging', cat: C, title: 'Absicherung (Hedging)', keys: 'hedge absichern versicherung put schutz gegenposition',
    text: [
      'Hedging heißt, ein Risiko durch ein Gegengeschäft zu verringern. Wer Aktien besitzt, kann sich etwa mit Put-Optionen oder Short-Positionen gegen fallende Kurse absichern. Fallen die Aktien, gleicht der Gewinn der Absicherung einen Teil des Verlusts aus.',
      'Absicherung kostet Geld (Prämien, Gebühren) und begrenzt auch die Gewinne. Für langfristige Anleger mit breit gestreuten ETFs ist sie meist unnötig – Zeit und Streuung sind der einfachere Schutz.',
    ],
    ex: 'Du hast 10 Apple-Aktien und eröffnest zusätzlich Short 1× auf 5 Apple-Aktien: Fällt Apple um 10 %, verlierst du insgesamt nur noch etwa halb so viel.',
    easy: ['Hedging ist wie eine Versicherung für dein Depot. Sie kostet etwas, dafür tut ein Absturz weniger weh.'],
    see: ['option', 'long-short', 'diversifikation'],
  },
  {
    id: 'leveraged-etf', cat: C, title: 'Gehebelter ETF', keys: 'leveraged etf hebel etf 2x 3x tqqq sso taeglich daily',
    text: [
      'Ein gehebelter ETF bildet die tägliche Wertentwicklung eines Index mit einem Faktor ab, etwa 2× oder 3×. Der Hebel wird jeden Tag neu eingestellt. Über einen einzelnen Tag stimmt die Rechnung, über längere Zeiträume weicht das Ergebnis deutlich vom 2- oder 3-fachen ab.',
      'In stetigen Aufwärtstrends kann das mehr als den Hebel bringen, in schwankenden Seitwärtsphasen verliert der ETF dagegen Wert (Volatilitätsverlust). Bekanntes Beispiel ist TQQQ, der das Dreifache der täglichen Bewegung des Nasdaq-100 abbildet.',
    ],
    ex: 'Nasdaq-100 an einem Tag −2 %: Ein 3× gehebelter ETF fällt an diesem Tag um etwa 6 %.',
    easy: ['Ein gehebelter ETF verdoppelt oder verdreifacht die tägliche Bewegung eines Index – nach oben und nach unten.'],
    see: ['volatilitaetsverlust', 'hebel', 'inverse-etf'],
  },
  {
    id: 'inverse-etf', cat: C, title: 'Inverser ETF (Short-ETF)', keys: 'inverse etf short etf sh sqqq gegenlaeufig fallende kurse',
    text: [
      'Ein inverser ETF bewegt sich täglich entgegengesetzt zu seinem Index: Fällt der Index an einem Tag um 1 %, steigt der ETF um etwa 1 %. Es gibt ihn auch mit Hebel, etwa −3×.',
      'Wie bei gehebelten ETFs wird täglich neu eingestellt. Über längere Zeit kann ein inverser ETF deshalb Geld verlieren, selbst wenn der Index insgesamt gefallen ist. Er eignet sich eher für kurzfristige Absicherung als zum Halten.',
    ],
    ex: 'Der S&P 500 fällt an einem Tag um 2 %. Ein einfacher Short-ETF auf den S&P 500 steigt am selben Tag um etwa 2 %.',
    easy: ['Ein inverser ETF steigt, wenn der Markt fällt. Er ist nur für kurze Zeit gedacht.'],
    see: ['leveraged-etf', 'leerverkauf', 'hedging'],
  },
  {
    id: 'volatilitaetsverlust', cat: C, title: 'Volatilitätsverlust', keys: 'volatility decay beta slippage pfadabhaengigkeit seitwaerts hebel etf',
    text: [
      'Der Volatilitätsverlust trifft Produkte, deren Hebel täglich neu eingestellt wird. Schwankt der Basiswert stark hin und her, verliert das gehebelte Produkt Wert, obwohl der Basiswert am Ende unverändert ist. Grund: Verluste wirken auf eine größere, Gewinne auf eine kleinere Basis.',
      'Je höher Hebel und Schwankung, desto stärker der Effekt. Deshalb sind tägliche Hebelprodukte für langes Halten in unruhigen Märkten ungeeignet. Die Hebel-Positionen im Spiel stellen den Hebel nicht täglich neu ein – dort gibt es diesen Effekt nicht, dafür Finanzierungskosten und Liquidation.',
    ],
    ex: 'Index: +10 %, dann −9,09 % → wieder bei 100. Ein 3×-Produkt: +30 %, dann −27,3 % → nur noch rund 94,5.',
    easy: ['Wenn ein Preis ständig hoch und runter springt, verlieren tägliche Hebelprodukte Geld – selbst wenn der Preis am Ende gleich ist.'],
    see: ['leveraged-etf', 'volatilitaet', 'verlustmathematik'],
  },
];
