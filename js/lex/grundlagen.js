// Lexikon: Grundlagen (Ergänzung)
const C = 'grundlagen';
export default [
  {
    id: 'isin', cat: C, title: 'ISIN und WKN', keys: 'isin wkn wertpapierkennnummer kennung identifikation',
    text: [
      'Die ISIN (International Securities Identification Number) ist eine weltweit eindeutige, zwölfstellige Kennung für ein Wertpapier. Sie beginnt mit einem Ländercode, zum Beispiel US für die USA oder DE für Deutschland. Die WKN ist eine sechsstellige deutsche Kennnummer.',
      'Mit der ISIN findest du ein Wertpapier eindeutig, auch wenn es an verschiedenen Börsen unter unterschiedlichen Kürzeln gehandelt wird. In US-Apps wird meist das Börsenkürzel (Ticker) verwendet.',
    ],
    ex: 'Apple: Kürzel AAPL, ISIN US0378331005, WKN 865985.',
    easy: ['Die ISIN ist wie eine Ausweisnummer für ein Wertpapier – weltweit eindeutig.'],
    see: ['boersenkuerzel', 'wertpapier'],
  },
  {
    id: 'wertpapier', cat: C, title: 'Wertpapier', keys: 'wertpapier effekten aktie anleihe fondsanteil urkunde',
    text: [
      'Ein Wertpapier verbrieft ein Recht, zum Beispiel einen Anteil an einem Unternehmen (Aktie), eine Forderung (Anleihe) oder einen Anteil an einem Fonds. Früher waren das Papierurkunden, heute werden Wertpapiere fast nur noch elektronisch im Depot verwaltet.',
      'Börsengehandelte Wertpapiere lassen sich jederzeit zu Marktpreisen kaufen und verkaufen. Kryptowährungen sind rechtlich keine Wertpapiere im klassischen Sinn.',
    ],
    ex: 'Aktien, Anleihen, ETF-Anteile und Optionsscheine sind Wertpapiere.',
    easy: ['Ein Wertpapier ist ein handelbarer Anspruch – zum Beispiel ein Stück einer Firma oder ein Kredit.'],
    see: ['aktie', 'anleihe', 'depot'],
  },
  {
    id: 'portfolio', cat: C, title: 'Portfolio', keys: 'portfolio portfolio gesamt anlagen zusammenstellung',
    text: [
      'Das Portfolio ist die Gesamtheit deiner Geldanlagen – Aktien, ETFs, Anleihen, Kryptowährungen, Bargeld. Wichtig ist nicht jede einzelne Anlage, sondern wie sie zusammenwirken.',
      'Die Portfoliotheorie von Harry Markowitz (Nobelpreis 1990) zeigt: Durch Mischung von Anlagen, die sich nicht genau gleich bewegen, sinkt das Risiko des Ganzen, ohne dass die erwartete Rendite gleich stark sinkt.',
    ],
    ex: 'Ein Portfolio aus 80 % Welt-ETF, 10 % Anleihen und 10 % Bargeld schwankt weniger als 100 % Einzelaktien.',
    easy: ['Dein Portfolio ist alles, worin du Geld angelegt hast – zusammen betrachtet.'],
    see: ['asset-allokation', 'diversifikation', 'korrelation'],
  },
  {
    id: 'anlageklassen', cat: C, title: 'Anlageklassen', keys: 'anlageklassen assetklassen aktien anleihen immobilien rohstoffe cash krypto',
    text: [
      'Anlageklassen sind Gruppen von Geldanlagen mit ähnlichen Eigenschaften: Aktien, Anleihen, Immobilien, Rohstoffe (wie Gold), Bargeld bzw. Tagesgeld und Kryptowährungen. Sie unterscheiden sich in Rendite, Risiko und darin, wie sie auf Krisen reagieren.',
      'Aktien brachten langfristig die höchsten Renditen, schwanken aber stark. Tagesgeld ist sicher, bringt aber wenig. Die Mischung verschiedener Klassen ist die wichtigste Entscheidung beim Anlegen.',
    ],
    ex: 'Im Spiel siehst du im Depot-Ring, wie sich dein Geld auf Aktien, ETFs, Krypto, Hebel-Positionen und Bargeld verteilt.',
    easy: ['Anlageklassen sind Arten von Geldanlagen, zum Beispiel Aktien, Anleihen oder Gold.'],
    see: ['asset-allokation', 'magisches-dreieck', 'rohstoffe'],
  },
  {
    id: 'magisches-dreieck', cat: C, title: 'Magisches Dreieck der Geldanlage', keys: 'magisches dreieck rendite sicherheit liquiditaet zielkonflikt',
    text: [
      'Das magische Dreieck beschreibt drei Ziele der Geldanlage: Rendite, Sicherheit und Verfügbarkeit (Liquidität). Keine Anlage erfüllt alle drei gleichzeitig optimal.',
      'Tagesgeld ist sicher und verfügbar, bringt aber wenig Rendite. Aktien bieten Rendite und sind schnell verkäuflich, aber nicht sicher. Immobilien können Rendite und eine gewisse Sicherheit bieten, sind aber schwer schnell zu verkaufen.',
    ],
    ex: 'Wer eine hohe Rendite möchte, muss Abstriche bei Sicherheit oder Verfügbarkeit machen.',
    easy: ['Bei Geldanlagen kann man nicht alles haben: viel Rendite, viel Sicherheit und jederzeit verfügbar.'],
    see: ['rendite', 'liquiditaet', 'anlageklassen'],
  },
  {
    id: 'kapitalmarkt', cat: C, title: 'Kapitalmarkt', keys: 'kapitalmarkt finanzmarkt aktienmarkt rentenmarkt',
    text: [
      'Am Kapitalmarkt treffen Menschen mit Geld (Anleger) auf Unternehmen und Staaten, die Geld für längere Zeit brauchen. Dazu gehören der Aktienmarkt und der Anleihemarkt. Im Gegensatz dazu geht es am Geldmarkt um sehr kurzfristige Kredite.',
      'Wer in Aktien oder Anleihen investiert, stellt Kapital für Investitionen bereit und wird dafür mit Dividenden, Zinsen und Kursgewinnen entlohnt.',
    ],
    ex: 'Ein Unternehmen gibt neue Aktien aus, um eine Fabrik zu bauen – das Geld kommt über den Kapitalmarkt.',
    easy: ['Am Kapitalmarkt leihen oder geben Anleger Firmen und Staaten Geld für lange Zeit.'],
    see: ['boerse', 'geldmarkt', 'ipo'],
  },
  {
    id: 'anlagehorizont', cat: C, title: 'Anlagehorizont', keys: 'anlagehorizont zeitraum langfristig kurzfristig wann brauche ich das geld',
    text: [
      'Der Anlagehorizont ist der Zeitraum, für den du Geld anlegen kannst, ohne es zu brauchen. Er bestimmt, wie viel Risiko sinnvoll ist: Je länger der Horizont, desto eher lassen sich Schwankungen aussitzen.',
      'Faustregel: Geld, das in den nächsten drei bis fünf Jahren gebraucht wird, gehört eher nicht in Aktien. Für die Altersvorsorge mit 20 oder 30 Jahren Horizont können Aktien den Großteil ausmachen.',
    ],
    ex: 'Das Geld für den Autokauf in einem Jahr liegt auf dem Tagesgeld, das Geld für die Rente in 30 Jahren in einem Welt-ETF.',
    easy: ['Der Anlagehorizont ist die Zeit, bis du dein Geld wieder brauchst. Je länger, desto mehr Aktien sind möglich.'],
    see: ['risikoprofil', 'buy-and-hold', 'notgroschen'],
  },
  {
    id: 'risikoprofil', cat: C, title: 'Risikobereitschaft', keys: 'risikoprofil risikobereitschaft risikotoleranz anlegertyp',
    text: [
      'Die Risikobereitschaft beschreibt, wie viel Schwankung und vorübergehenden Verlust du aushalten kannst – finanziell und emotional. Banken fragen sie vor einer Beratung ab und ordnen Anleger in Risikoklassen ein.',
      'Ein guter Test: Wie würdest du reagieren, wenn dein Depot in einem Crash um 30 % fällt? Wer dann verkaufen würde, sollte von Anfang an weniger in Aktien anlegen.',
    ],
    ex: 'Zwei Anleger mit gleichem Alter: Der eine schläft bei −30 % ruhig, der andere nicht. Für den zweiten passt ein Depot mit mehr Anleihen und Tagesgeld.',
    easy: ['Risikobereitschaft heißt: Wie viel Auf und Ab hältst du aus, ohne nervös zu werden?'],
    see: ['anlagehorizont', 'emotionen', 'asset-allokation'],
  },
  {
    id: 'realrendite', cat: C, title: 'Realrendite', keys: 'realrendite real nominal inflation bereinigt',
    text: [
      'Die Realrendite ist die Rendite nach Abzug der Inflation. Eine nominale Rendite von 7 % bei 2 % Inflation entspricht einer Realrendite von rund 5 % – so viel mehr kannst du dir tatsächlich leisten.',
      'Für langfristige Ziele wie die Rente zählt die Realrendite. Der Sparplan-Rechner zeigt deshalb auch die Kaufkraft in heutigen Euro.',
    ],
    ex: 'Ein Depot wächst in 10 Jahren von 10.000 € auf 19.700 € (7 % pro Jahr). In heutiger Kaufkraft bei 2 % Inflation sind das rund 16.100 €.',
    easy: ['Die Realrendite ist das, was nach der Inflation wirklich übrig bleibt.'],
    see: ['inflation', 'realzins', 'kaufkraft'],
  },
  {
    id: 'performanceindex', cat: C, title: 'Kursindex und Performanceindex', keys: 'performanceindex kursindex total return dividenden reinvestiert',
    text: [
      'Ein Kursindex zeigt nur die Kursentwicklung der enthaltenen Aktien. Ein Performanceindex (Total Return) rechnet zusätzlich Dividenden ein, als würden sie sofort wieder angelegt. Über Jahrzehnte macht das einen großen Unterschied.',
      'Der DAX ist ein Performanceindex, der S&P 500 und der Dow Jones werden meist als Kursindex angegeben. Beim Vergleich von Indizes oder Fonds sollte man darauf achten.',
    ],
    ex: 'Mit wiederangelegten Dividenden lag die Rendite des S&P 500 historisch rund 1,5 bis 2 Prozentpunkte pro Jahr über dem reinen Kursindex.',
    easy: ['Ein Performanceindex zählt die Dividenden mit, ein Kursindex nur den Preis.'],
    see: ['index', 'dax', 'dividende'],
  },
  {
    id: 'investieren-spekulieren', cat: C, title: 'Investieren oder Spekulieren?', keys: 'investieren spekulieren unterschied zocken langfristig',
    text: [
      'Investieren heißt, Geld langfristig in Vermögenswerte zu stecken, die selbst Erträge erwirtschaften – etwa Unternehmen, die Gewinne machen. Spekulieren heißt, auf kurzfristige Preisänderungen zu setzen, oft mit hohem Risiko und manchmal mit Hebel.',
      'Beides kann im Spiel ausprobiert werden. Für den echten Vermögensaufbau setzen die meisten Fachleute auf breit gestreutes, langfristiges Investieren.',
    ],
    ex: 'Ein monatlicher Sparplan auf einen Welt-ETF ist Investieren. Mit Hebel 10× auf den Kurs von Bitcoin in der nächsten Stunde zu setzen, ist Spekulieren.',
    easy: ['Investieren ist langfristig und geduldig. Spekulieren ist eine kurzfristige Wette auf Preise.'],
    see: ['buy-and-hold', 'hebel', 'daytrading'],
  },
  {
    id: 'ex-dividende', cat: C, title: 'Ex-Dividenden-Tag', keys: 'ex dividende ex tag dividendenabschlag stichtag zahltag',
    text: [
      'Am Ex-Dividenden-Tag wird eine Aktie erstmals ohne Anspruch auf die nächste Dividende gehandelt. Wer sie erst an diesem Tag kauft, bekommt die Dividende nicht mehr. Der Kurs fällt an diesem Tag rechnerisch ungefähr um die Höhe der Dividende.',
      'Danach folgen der Stichtag (wer dann Aktionär ist, bekommt die Dividende) und der Zahltag. Ein kurzfristiger Kauf nur für die Dividende lohnt sich deshalb meist nicht.',
    ],
    ex: 'Aktie bei 50 $, Dividende 1 $: Am Ex-Tag eröffnet sie bei rund 49 $, die Dividende kommt einige Tage später.',
    easy: ['Ab dem Ex-Tag gibt es für neue Käufer keine Dividende mehr. Der Kurs fällt dann ungefähr um diesen Betrag.'],
    see: ['dividende', 'settlement', 'dividendenrendite'],
  },
];
