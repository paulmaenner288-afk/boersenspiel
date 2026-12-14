// Kurze Erklärungen für Einsteiger (Info-Symbol „i“).

export const HELP = {
  aktie: {
    title: 'Was ist eine Aktie?',
    body: [
      'Eine Aktie ist ein kleiner Anteil an einem Unternehmen. Wenn du eine Apple-Aktie kaufst, gehört dir ein winziges Stück von Apple.',
      'Der Preis (Kurs) entsteht an der Börse durch Angebot und Nachfrage – er ändert sich ständig.',
    ],
  },
  etf: {
    title: 'Was ist ein ETF?',
    body: [
      'Ein ETF ist ein Fonds, der an der Börse gehandelt wird. Er bündelt viele Aktien in einem einzigen Wertpapier.',
      'Beispiel: Der ETF „SPY“ bildet den S&P 500 nach – also die 500 größten US-Unternehmen. Mit einem Kauf bist du an allen beteiligt.',
      'Vorteil: Das Risiko ist breit verteilt. Fällt eine einzelne Firma, wirkt sich das kaum aus.',
    ],
  },
  order: {
    title: 'Was ist eine Order?',
    body: [
      'Eine Order ist dein Auftrag, ein Wertpapier zu kaufen oder zu verkaufen.',
      'Bei einer Sofort-Order wird zum aktuellen echten Kurs gehandelt. Profis können auch Bedingungen setzen, z. B. „kaufe erst, wenn der Kurs unter 100 $ fällt“ (Limit-Order).',
    ],
  },
  market: {
    title: 'Sofort-Order',
    body: [
      'Die Order wird sofort zum aktuellen echten Börsenkurs ausgeführt. Die App holt dafür direkt vor der Ausführung den neuesten Kurs.',
      'Ist die US-Börse geschlossen, wird die Order – je nach Einstellung – vorgemerkt und zum ersten Kurs nach der Öffnung ausgeführt.',
    ],
  },
  limit: {
    title: 'Limit-Order',
    body: [
      'Kauf-Limit: Gekauft wird erst, wenn der Kurs auf dein Limit oder darunter fällt.',
      'Verkauf-Limit: Verkauft wird erst, wenn der Kurs dein Limit erreicht oder übersteigt.',
      'Ausgeführt wird zum dann aktuellen echten Kurs – nur während der Börsenzeit und solange die App geöffnet ist. Die Order gilt, bis du sie löschst.',
    ],
  },
  stop: {
    title: 'Stop-Loss',
    body: [
      'Ein Stop-Loss schützt vor größeren Verlusten: Fällt der Kurs auf deinen Stop-Kurs oder darunter, wird automatisch verkauft.',
      'Wichtig: Verkauft wird zum dann aktuellen Kurs. Bei einem plötzlichen Kurssturz kann der etwas unter deinem Stop liegen.',
      'Wird nur während der Börsenzeit geprüft und solange die App geöffnet ist.',
    ],
  },
  gv: {
    title: 'Gewinn/Verlust in $ und %',
    body: [
      'Gewinn/Verlust in $ = heutiger Wert deiner Anteile minus dem, was du dafür bezahlt hast (inkl. Gebühren).',
      'In % zeigt, wie stark sich dein Einsatz verändert hat. Beispiel: 1.000 $ eingesetzt, jetzt 1.100 $ wert → +100 $ bzw. +10 %.',
      'Grün bedeutet Gewinn, Rot Verlust.',
    ],
  },
  kaufkurs: {
    title: 'Kaufkurs (Ø)',
    body: [
      'Der durchschnittliche Preis, den du pro Anteil bezahlt hast – inklusive Ordergebühren.',
      'Hast du mehrmals zu verschiedenen Kursen gekauft, wird daraus der Durchschnitt berechnet.',
    ],
  },
  vermoegen: {
    title: 'Gesamtvermögen',
    body: [
      'Dein Bargeld plus der aktuelle Wert aller Aktien und ETFs in deinem Depot.',
      'Die Veränderung zeigt, wie viel du seit Spielbeginn gewonnen oder verloren hast.',
    ],
  },
  depot: {
    title: 'Was ist ein Depot?',
    body: ['Dein Depot ist wie ein Konto für Wertpapiere. Darin liegen alle Aktien und ETFs, die du gekauft hast.'],
  },
  bargeld: {
    title: 'Bargeld',
    body: [
      'Spielgeld, das gerade nicht angelegt ist. Damit kannst du kaufen.',
      'Für offene Kauf-Orders wird Geld reserviert – das ist dann nicht mehr „verfügbar“.',
    ],
  },
  zeiten: {
    title: 'Börsenzeiten (deutsche Zeit)',
    body: [
      'Die US-Börse handelt regulär 15:30 bis 22:00 Uhr deutscher Zeit (montags bis freitags).',
      'Wenn in den USA und in Deutschland die Uhren zu unterschiedlichen Zeitpunkten umgestellt werden (einige Wochen im März und Oktober/November), sind es 14:30 bis 21:00 Uhr. Die App rechnet das automatisch um.',
      'An US-Feiertagen bleibt die Börse geschlossen. Vor- und Nachbörse gibt es auch, im Spiel wird aber nur zur regulären Zeit gehandelt.',
    ],
  },
  stand: {
    title: 'Was bedeutet „Stand“?',
    body: [
      'Die Uhrzeit (deutsche Zeit), zu der dieser Kurs an der Börse zuletzt gehandelt wurde.',
      '„Live“ heißt: Der Kurs kommt in Echtzeit über eine Direktverbindung zur Börse. Ist die Börse zu, siehst du den letzten Kurs mit Datum.',
    ],
  },
  vormerken: {
    title: 'Vorgemerkte Order',
    body: [
      'Die US-Börse ist gerade geschlossen. Deine Order wird gespeichert und zum ersten echten Kurs nach der Öffnung ausgeführt.',
      'Dafür muss die App nach der Öffnung einmal geöffnet sein. Bis dahin kannst du die Order jederzeit löschen.',
      'Den Betrag hält die App für dich zurück. In den Einstellungen kannst du auf „Sofort zum letzten Kurs“ umstellen.',
    ],
  },
  gebuehr: {
    title: 'Ordergebühr',
    body: [
      'Echte Broker verlangen pro Order oft eine kleine Gebühr (z. B. 1 $). Die kannst du in den Einstellungen einschalten, damit das Spiel realistischer wird.',
      'Die Gebühr zählt zum Kaufpreis bzw. wird vom Verkaufserlös abgezogen.',
    ],
  },
  sp500: {
    title: 'S&P 500 und SPY',
    body: [
      'Der S&P 500 ist ein Index der 500 größten US-Unternehmen – ein Maßstab für „den Markt“.',
      'Der Vergleich zeigt, ob du mit deiner Auswahl besser oder schlechter warst, als wenn du am Spielstart alles in den SPY-ETF gesteckt hättest.',
    ],
  },
  aufteilung: {
    title: 'Depot-Aufteilung',
    body: [
      'Zeigt, wie sich dein Vermögen auf Bargeld und einzelne Werte verteilt.',
      'Faustregel: Wer sein Geld auf viele Werte verteilt (Diversifikation), hat weniger Risiko, wenn ein einzelner Wert stark fällt.',
    ],
  },
  watchlist: {
    title: 'Watchlist',
    body: ['Eine Merkliste für Werte, die du beobachten möchtest, ohne sie zu kaufen. Tippe auf den Stern bei einem Wert.'],
  },
  bruch: {
    title: 'Bruchstücke',
    body: [
      'Viele Broker erlauben heute auch Teile einer Aktie, z. B. 0,5 Stück. So kannst du auch mit kleinen Beträgen teure Aktien kaufen.',
      'Wenn du lieber nur ganze Stücke handeln willst, schalte das in den Einstellungen aus.',
    ],
  },
  vortag: {
    title: 'Vortag',
    body: [
      'Der Schlusskurs des letzten Handelstages. Die Tagesveränderung (z. B. +1,2 %) bezieht sich darauf.',
    ],
  },
  chart: {
    title: 'Kursverlauf',
    body: [
      'Der Chart zeigt, wie sich der Kurs im gewählten Zeitraum entwickelt hat. Ziehe mit dem Finger oder der Maus darüber, um einzelne Werte zu sehen.',
      'Die Verlaufsdaten kommen von Twelve Data. Der letzte Punkt ist immer der aktuelle echte Kurs von Finnhub.',
    ],
  },
  daten: {
    title: 'Woher kommen die Kurse?',
    body: [
      'Echtzeitkurse kommen von Finnhub: über eine Live-Verbindung (jeder Börsenhandel sofort) und zusätzlich regelmäßige Abfragen.',
      'Der kostenlose Tarif erlaubt 60 Abfragen pro Minute. Die App aktualisiert deshalb nur, was du gerade siehst, und pausiert im Hintergrund.',
      'Gekauft und verkauft wird immer zu einem unmittelbar vorher frisch abgerufenen Kurs. Fehlt ein Kurs, wird nichts ausgeführt – die App erfindet keine Kurse.',
    ],
  },
};
