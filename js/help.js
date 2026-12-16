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
      'Ausgeführt wird zum dann aktuellen echten Kurs, solange die App geöffnet ist – bei Aktien und ETFs nur während der Börsenzeit, bei Krypto rund um die Uhr. Die Order gilt, bis du sie löschst.',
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
      'Bei Krypto gibt es keinen Börsenschluss: Die Uhrzeit zeigt, wann der Kurs zuletzt live gehandelt oder frisch abgerufen wurde.',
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
    body: [
      'Eine Merkliste für Werte, die du beobachten möchtest, ohne sie zu kaufen. Hinzufügen kannst du Werte oben auf der Watchlist-Seite oder mit dem Stern auf der Detailseite eines Wertes.',
      'Links (bzw. oben) siehst du alle Werte mit Live-Kursen, rechts den großen Chart des gewählten Wertes. Darin kannst du mit den Zeichenwerkzeugen Linien, Trendlinien und Markierungen mit Notizen setzen.',
    ],
  },
  zeichnen: {
    title: 'Zeichenwerkzeuge',
    body: [
      'Linie: eine waagerechte Linie bei einem Kurs – z. B. eine Unterstützung (dort ist der Kurs schon öfter nach oben gedreht) oder ein Widerstand (dort ist er öfter nach unten gedreht). Unter dem Chart steht, wie weit der aktuelle Kurs entfernt ist.',
      'Trend: eine schräge Linie zwischen zwei Punkten, z. B. entlang mehrerer Tiefpunkte in einem Aufwärtstrend. Tippe auf Start- und Endpunkt oder ziehe die Linie mit Maus oder Finger.',
      'Markierung: ein Punkt mit Notiz, z. B. „Quartalszahlen“ oder „hier gekauft“.',
      'Mit „Auswählen“ tippst du eine Zeichnung an: Dann kannst du sie verschieben, ihre Endpunkte ziehen, eine Notiz schreiben, die Farbe ändern oder sie löschen. Am Mac geht Löschen auch mit der Entf-Taste.',
      'Die Zeichnungen gelten für alle Zeiträume (1T bis Gesamt) und werden pro Wert nur auf diesem Gerät gespeichert. Im Export des Spielstands sind sie enthalten.',
    ],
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
      '„5J“ zeigt Wochenschlusskurse, „Gesamt“ den ganzen Verlauf seit dem Börsengang (bei mehr als 10 Jahren als Monatsschlusskurse – bei Apple z. B. zurück bis 1980).',
      'Lange Zeiträume ändern sich langsam und werden bis zu einen Tag lang auf dem Gerät gespeichert. So reicht das kostenlose Tageslimit von Twelve Data (800 Abrufe) locker aus.',
    ],
  },
  verlauf: {
    title: 'Verlauf deines Vermögens',
    body: [
      'Zeigt, wie sich dein Gesamtvermögen (Bargeld + Wert aller Positionen) im gewählten Zeitraum entwickelt hat.',
      'Die App speichert den Wert alle 5 Minuten, solange sie geöffnet ist. Ältere Tage werden zusammengefasst (stündlich, nach 60 Tagen täglich), damit der Speicher reicht.',
      'Die gestrichelte Linie zeigt den Wert zu Beginn des Zeitraums.',
    ],
  },
  kennzahlen: {
    title: 'Kennzahlen deines Depots',
    body: [
      'Heute, 7 Tage, 30 Tage: Wie viel dein Gesamtvermögen in diesem Zeitraum gewonnen oder verloren hat – in Dollar und Prozent.',
      'Bester und schwächster Wert: die Positionen mit dem höchsten bzw. niedrigsten Gewinn in Prozent seit dem Kauf.',
      '„Im Plus“: Wie viele deiner Positionen gerade Gewinn machen.',
    ],
  },
  hoechststand: {
    title: 'Höchststand',
    body: ['Der höchste Wert, den dein Gesamtvermögen bisher erreicht hat (laut gespeichertem Verlauf).'],
  },
  drawdown: {
    title: 'Größter Rückgang (Max. Drawdown)',
    body: [
      'Der größte Verlust vom jeweils höchsten Stand bis zum tiefsten Punkt danach – in Prozent.',
      'Beispiel: Dein Depot steigt auf 11.000 $ und fällt danach auf 9.900 $. Das ist ein Rückgang von 10 %.',
      'Profis nutzen diese Zahl, um das Risiko einer Strategie einzuschätzen: Wie tief ging es schlimmstenfalls bergab?',
    ],
  },
  realisiert: {
    title: 'Realisiert und offen',
    body: [
      'Realisiert: Gewinne und Verluste aus Verkäufen. Sie stehen fest, weil das Geld wieder auf deinem Bargeldkonto ist.',
      'Offen (Buchgewinn): Gewinn oder Verlust der Werte, die du noch besitzt. Er ändert sich mit jedem Kurs und steht erst beim Verkauf fest.',
    ],
  },
  trefferquote: {
    title: 'Trefferquote',
    body: [
      'Der Anteil deiner Verkäufe, bei denen du mit Gewinn verkauft hast.',
      'Eine hohe Trefferquote allein reicht nicht: Viele kleine Gewinne können von einem großen Verlust aufgefressen werden. Schau deshalb auch auf „Realisiert“.',
    ],
  },
  vergleich: {
    title: 'Vergleich mit einem Index',
    body: [
      'Zeigt, ob du mit deiner Auswahl besser oder schlechter warst, als wenn du dein Geld zum gleichen Zeitpunkt komplett in den Index gesteckt hättest.',
      'Die Indizes werden über ETFs mit echten Kursen gemessen: S&P 500 (SPY), Nasdaq-100 (QQQ), Dow Jones (DIA), Russell 2000 (IWM, kleinere US-Firmen), MSCI World (URTH, Industrieländer weltweit). Bitcoin direkt über die Börse Coinbase.',
      '„Prozentpunkte“ ist der Abstand zwischen zwei Prozentwerten: Du +5 %, Index +3 % → du liegst 2 Prozentpunkte vorn.',
      'Gemessen wird ab Spielstart. Fehlt der Startkurs (z. B. bei älteren Spielständen ohne Twelve-Data-Schlüssel), startet der Vergleich, sobald die App den Wert zum ersten Mal aufzeichnet.',
    ],
  },
  smallcaps: {
    title: 'Nebenwerte (Small Caps) und Mid Caps',
    body: [
      'Small Caps sind kleinere börsennotierte Firmen, Mid Caps mittelgroße. Gemessen wird am Börsenwert – also daran, was alle Aktien einer Firma zusammen kosten.',
      'Beispiele: Der Russell 2000 (ETF „IWM“) enthält 2.000 kleinere US-Firmen, der S&P SmallCap 600 („IJR“) 600 davon, der S&P MidCap 400 („IJH“, „MDY“) die mittelgroßen.',
      'Kleinere Firmen können schneller wachsen, ihre Kurse schwanken aber meist stärker als die der großen Konzerne im S&P 500.',
    ],
  },
  anleihe: {
    title: 'Was ist eine Anleihe?',
    body: [
      'Mit einer Anleihe leihst du einem Staat oder einer Firma Geld. Dafür bekommst du regelmäßig Zinsen und am Ende der Laufzeit dein Geld zurück.',
      'Anleihen-ETFs bündeln viele Anleihen. Ihr Kurs schwankt meist weniger als bei Aktien. Steigen die Zinsen, fällt aber ihr Kurs – bei langen Laufzeiten (z. B. „TLT“) besonders stark.',
    ],
  },
  krypto: {
    title: 'Was ist eine Kryptowährung?',
    body: [
      'Eine Kryptowährung ist digitales Geld ohne Bank oder Staat dahinter. Wem wie viel gehört, steht in einer öffentlichen, fälschungssicheren Datenbank – der Blockchain.',
      'Der Kurs entsteht nur durch Angebot und Nachfrage. Anders als bei einer Aktie steht keine Firma mit Umsatz und Gewinn dahinter – deshalb schwanken Kryptowährungen oft sehr stark.',
      'Im Spiel handelst du zu echten Kursen in US-Dollar von der Krypto-Börse Coinbase, auch in kleinen Bruchteilen (z. B. 0,0015 BTC).',
    ],
  },
  'krypto-zeiten': {
    title: 'Krypto: Handel rund um die Uhr',
    body: [
      'Kryptowährungen werden an 7 Tagen pro Woche rund um die Uhr gehandelt – auch nachts, am Wochenende und an Feiertagen. Deine Orders werden deshalb immer sofort ausgeführt und nie vorgemerkt.',
      'Einen Schlusskurs gibt es nicht. Als Tagesbeginn gilt 0:00 Uhr Weltzeit (UTC), in Deutschland also 1:00 Uhr (Sommerzeit: 2:00 Uhr). Die Veränderung „seit 1:00 Uhr“ bezieht sich auf den Kurs zu diesem Zeitpunkt.',
      'Limit-Orders und Stop-Loss für Krypto prüft die App rund um die Uhr – solange sie geöffnet ist.',
    ],
  },
  daten: {
    title: 'Woher kommen die Kurse?',
    body: [
      'Echtzeitkurse kommen von Finnhub: über eine Live-Verbindung (jeder Börsenhandel sofort) und zusätzlich regelmäßige Abfragen.',
      'Krypto-Kurse kommen in US-Dollar von der Börse Coinbase – ebenfalls über Finnhub, live und rund um die Uhr.',
      'Der kostenlose Tarif erlaubt 60 Abfragen pro Minute. Die App aktualisiert deshalb nur, was du gerade siehst, und pausiert im Hintergrund.',
      'Gekauft und verkauft wird immer zu einem unmittelbar vorher frisch abgerufenen Kurs. Fehlt ein Kurs, wird nichts ausgeführt – die App erfindet keine Kurse.',
    ],
  },
  aufladung: {
    title: 'Aufladungen durch den Verfasser',
    body: [
      'Der Verfasser der App kann nach Anmeldung mit einem geheimen Code Spielgeld auf das Bargeld eines Spielstands aufladen. Jede Aufladung steht im Verlauf als „Aufladung durch Verfasser“.',
      'Aufladungen zählen nicht als Gewinn: „Seit Spielstart“, Performance und Rendite rechnen sie heraus. Technisch kauft jede Aufladung „Anteile“ zum aktuellen Wert deines Vermögens – so wie bei einem Fonds, in den jemand neues Geld einzahlt.',
      'Im Vermögensverlauf markiert ein Plus-Zeichen den Zeitpunkt einer Aufladung. Der Sprung im Gesamtvermögen ist dort also kein Kursgewinn.',
    ],
  },
};
