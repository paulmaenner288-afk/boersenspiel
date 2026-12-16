// Lexikon: Unternehmen & Bilanz (Teil 2) – Ereignisse und Aktienarten
const C = 'unternehmen';
export default [
  {
    id: 'delisting', cat: C, title: 'Delisting', keys: 'delisting boersenrueckzug going private abfindung insolvenz',
    text: [
      'Beim Delisting verschwindet eine Aktie vom Kurszettel einer Börse. Gründe: Übernahme durch einen Käufer, Rückzug von der Börse („Going Private“), Insolvenz oder Verstöße gegen Börsenregeln – an der Nasdaq etwa, wenn der Kurs lange unter 1 $ liegt.',
      'Bei Übernahmen bekommen Aktionäre meist eine Abfindung. Bei einer Insolvenz dagegen ist das Geld oft weitgehend verloren.',
    ],
    ex: 'Twitter wurde 2022 von Elon Musk für 54,20 $ je Aktie übernommen und danach von der Börse genommen.',
    easy: ['Delisting heißt: Eine Aktie wird nicht mehr an der Börse gehandelt.'],
    see: ['uebernahme', 'ipo', 'penny-stocks'],
  },
  {
    id: 'uebernahme', cat: C, title: 'Übernahme und Fusion (M&A)', keys: 'uebernahme fusion merger acquisition m&a uebernahmeangebot praemie',
    text: [
      'Bei einer Übernahme kauft ein Unternehmen ein anderes, bei einer Fusion schließen sich zwei zusammen. Der Käufer zahlt meist einen Aufschlag (Übernahmeprämie) auf den bisherigen Börsenkurs – oft 20 bis 50 %.',
      'Die Aktie des übernommenen Unternehmens springt bei Ankündigung meist Richtung Angebotspreis; die des Käufers fällt nicht selten, weil Anleger einen zu hohen Preis fürchten. Große Deals müssen von Kartellbehörden genehmigt werden.',
    ],
    ex: 'Microsoft übernahm Activision Blizzard für rund 69 Mrd. $; der Abschluss gelang 2023 nach langer Prüfung durch Kartellbehörden.',
    easy: ['Bei einer Übernahme kauft eine Firma eine andere. Die Aktionäre der gekauften Firma bekommen meist einen guten Preis.'],
    see: ['delisting', 'spin-off', 'ad-hoc-mitteilung'],
  },
  {
    id: 'spin-off', cat: C, title: 'Abspaltung (Spin-off)', keys: 'spin-off abspaltung aufspaltung neue aktie zuteilung',
    text: [
      'Bei einer Abspaltung gliedert ein Konzern einen Teil als eigenes börsennotiertes Unternehmen aus. Die Aktionäre bekommen die neuen Aktien automatisch ins Depot gebucht, im Verhältnis zu ihrem bisherigen Anteil.',
      'Ziel ist oft, dass beide Teile fokussierter arbeiten und an der Börse höher bewertet werden. Der Kurs der Mutter sinkt am Tag der Abspaltung um ungefähr den Wert der abgespaltenen Aktien.',
    ],
    ex: 'General Electric spaltete 2023 GE HealthCare und 2024 GE Vernova ab; übrig blieb GE Aerospace.',
    easy: ['Bei einer Abspaltung wird ein Teil einer Firma eine eigene Firma. Aktionäre bekommen die neuen Aktien dazu.'],
    see: ['uebernahme', 'aktiensplit'],
  },
  {
    id: 'vorzugsaktie', cat: C, title: 'Stamm- und Vorzugsaktien', keys: 'stammaktie vorzugsaktie stimmrecht klasse a b c googl goog',
    text: [
      'Stammaktien haben ein Stimmrecht auf der Hauptversammlung. Vorzugsaktien haben meist kein Stimmrecht, dafür oft eine etwas höhere Dividende. In Deutschland gibt es beides etwa bei Volkswagen oder Henkel.',
      'In den USA gibt es stattdessen Aktienklassen mit unterschiedlichen Stimmrechten. Bei Alphabet (Google) haben GOOGL-Aktien (Klasse A) eine Stimme, GOOG-Aktien (Klasse C) keine; die Gründer halten Klasse-B-Aktien mit zehn Stimmen.',
    ],
    ex: 'GOOGL und GOOG kosten fast gleich viel – der kleine Unterschied spiegelt das Stimmrecht wider.',
    easy: ['Stammaktien dürfen mitbestimmen. Vorzugsaktien meist nicht, bekommen dafür manchmal mehr Dividende.'],
    see: ['hauptversammlung', 'aktie', 'dividende'],
  },
  {
    id: 'streubesitz', cat: C, title: 'Streubesitz (Free Float)', keys: 'streubesitz free float frei handelbar ankeraktionaer',
    text: [
      'Der Streubesitz ist der Anteil der Aktien, der frei an der Börse gehandelt wird – also nicht von Großaktionären wie Gründern, Familien oder Staaten gehalten wird. Viele Indizes gewichten Unternehmen nur mit ihrem Streubesitz.',
      'Ein kleiner Streubesitz kann die Aktie schwankungsanfälliger machen, weil weniger Stücke gehandelt werden.',
    ],
    ex: 'Hält eine Gründerfamilie 60 % der Aktien, beträgt der Streubesitz höchstens 40 %.',
    easy: ['Streubesitz sind die Aktien, die viele normale Anleger besitzen und die frei gehandelt werden.'],
    see: ['marktkapitalisierung', 'index', 'liquiditaet'],
  },
  {
    id: 'guidance', cat: C, title: 'Prognose (Guidance)', keys: 'guidance prognose ausblick gewinnwarnung anheben senken',
    text: [
      'Die Guidance ist der Ausblick des Managements auf künftige Umsätze und Gewinne, meist für das nächste Quartal oder Jahr. Für den Kurs ist sie oft wichtiger als die gerade gemeldeten Zahlen, weil Börsen nach vorn schauen.',
      'Hebt ein Unternehmen die Prognose an, steigt die Aktie häufig. Senkt es sie deutlich (Gewinnwarnung), fällt sie oft stark.',
    ],
    ex: 'Rekordquartal, aber schwacher Ausblick für das nächste: Die Aktie fällt trotz guter Zahlen.',
    easy: ['Die Guidance ist die Vorhersage der Firma, wie gut die nächsten Monate laufen werden.'],
    see: ['quartalszahlen', 'kursziel', 'ad-hoc-mitteilung'],
  },
  {
    id: 'kursziel', cat: C, title: 'Analysten und Kursziel', keys: 'kursziel analyst rating kaufen halten verkaufen buy hold sell',
    text: [
      'Analysten von Banken und Researchhäusern bewerten Aktien mit Empfehlungen wie „Kaufen“, „Halten“ oder „Verkaufen“ und nennen ein Kursziel, meist für die nächsten 12 Monate.',
      'Kursziele liegen oft daneben und werden dem Kurs häufig hinterhergezogen. Verkaufsempfehlungen sind selten. Analysteneinschätzungen sind eine Meinung unter vielen, keine Vorhersage.',
    ],
    ex: 'Aktie bei 100 $, Kursziel 125 $: Der Analyst traut ihr 25 % Plus in einem Jahr zu.',
    easy: ['Ein Kursziel ist die Schätzung eines Experten, wo der Preis einer Aktie in einem Jahr stehen könnte.'],
    see: ['guidance', 'fundamentalanalyse'],
  },
  {
    id: 'burggraben', cat: C, title: 'Burggraben (Moat)', keys: 'burggraben moat wettbewerbsvorteil buffett marke netzwerkeffekt',
    text: [
      'Den Begriff „Burggraben“ prägte Warren Buffett: Er meint einen dauerhaften Wettbewerbsvorteil, der ein Unternehmen vor Konkurrenten schützt – etwa eine starke Marke, Netzwerkeffekte, hohe Wechselkosten für Kunden, Patente oder Kostenvorteile durch Größe.',
      'Firmen mit breitem Burggraben können über Jahre hohe Margen verdienen. Doch auch Burggräben können austrocknen, etwa durch neue Technologien.',
    ],
    ex: 'Visa und Mastercard profitieren von Netzwerkeffekten: Je mehr Geschäfte sie akzeptieren, desto mehr Menschen nutzen die Karten – und umgekehrt.',
    easy: ['Ein Burggraben ist ein Vorteil, der eine Firma vor der Konkurrenz schützt – zum Beispiel eine sehr bekannte Marke.'],
    see: ['marge', 'blue-chips'],
  },
  {
    id: 'blue-chips', cat: C, title: 'Blue Chips', keys: 'blue chips standardwerte grosse etablierte unternehmen',
    text: [
      'Blue Chips sind große, etablierte und finanzstarke Unternehmen mit bekannten Marken, oft Mitglied in Leitindizes wie dem Dow Jones oder DAX. Der Name stammt vom Poker, wo die blauen Chips den höchsten Wert haben.',
      'Blue Chips gelten als vergleichsweise solide, schwanken aber trotzdem und können auch abstürzen – General Electric verlor zwischen 2016 und 2018 deutlich mehr als die Hälfte seines Börsenwerts.',
    ],
    ex: 'Coca-Cola, Johnson & Johnson und Microsoft gelten als typische Blue Chips.',
    easy: ['Blue Chips sind große, bekannte und solide Firmen.'],
    see: ['dow-jones', 'marktkapitalisierung', 'small-caps'],
  },
  {
    id: 'growth-value', cat: C, title: 'Wachstums- und Substanzwerte', keys: 'growth value wachstumswerte substanzwerte stil faktor',
    text: [
      'Wachstumswerte (Growth) sind Unternehmen, deren Umsatz und Gewinn schnell wachsen – Anleger zahlen dafür ein hohes KGV. Substanzwerte (Value) sind günstig bewertet, oft reifere Firmen mit stabilen Gewinnen und Dividenden.',
      'Je nach Marktphase liegt mal der eine, mal der andere Stil vorn. Wachstumswerte reagieren meist stärker auf steigende Zinsen, weil ihre Gewinne weiter in der Zukunft liegen.',
    ],
    ex: 'Nvidia gilt als typischer Wachstumswert, eine Großbank oder ein Ölkonzern eher als Substanzwert.',
    easy: ['Wachstumswerte wachsen schnell und sind teuer. Substanzwerte sind günstiger und eher ruhig.'],
    see: ['kgv', 'faktor-etf', 'zinsaenderungsrisiko'],
  },
  {
    id: 'dividendenaristokraten', cat: C, title: 'Dividendenaristokraten', keys: 'dividendenaristokraten dividend aristocrats 25 jahre steigerung kings',
    text: [
      'Als Dividendenaristokraten gelten Unternehmen aus dem S&P 500, die ihre Dividende mindestens 25 Jahre in Folge erhöht haben. Wer es auf mindestens 50 Jahre bringt, wird „Dividendenkönig“ genannt.',
      'Eine lange Serie zeigt Stabilität, ist aber keine Garantie: Wer die Dividende einmal nicht erhöht, fliegt aus der Liste.',
    ],
    ex: 'Coca-Cola und Procter & Gamble erhöhen ihre Dividende seit über 60 Jahren jedes Jahr.',
    easy: ['Dividendenaristokraten sind Firmen, die ihre Dividende seit mindestens 25 Jahren jedes Jahr erhöht haben.'],
    see: ['dividende', 'dividenden-etf', 'blue-chips'],
  },
  {
    id: 'magnificent-seven', cat: C, title: 'Magnificent Seven', keys: 'magnificent seven glorreichen sieben big tech apple microsoft nvidia',
    text: [
      'Die „Magnificent Seven“ sind sieben große US-Technologiekonzerne: Apple, Microsoft, Alphabet, Amazon, Meta, Nvidia und Tesla. Der Begriff kam 2023 auf, als diese Aktien einen großen Teil des Anstiegs im S&P 500 lieferten.',
      'Zusammen machen sie inzwischen rund ein Drittel des S&P 500 und einen großen Teil des MSCI World aus. Wer einen breiten ETF kauft, ist deshalb stark auf diese wenigen Firmen konzentriert – ein Klumpenrisiko.',
    ],
    ex: 'Fallen diese sieben Aktien an einem Tag kräftig, kann der ganze S&P 500 im Minus schließen, obwohl die Mehrheit der anderen Aktien steigt.',
    easy: ['Die Magnificent Seven sind sieben riesige US-Techfirmen. Sie bewegen inzwischen den ganzen US-Aktienmarkt.'],
    see: ['klumpenrisiko', 'sp500', 'gleichgewichtung'],
  },
  {
    id: 'penny-stocks', cat: C, title: 'Penny Stocks', keys: 'penny stocks pennystocks billigaktien unter 5 dollar otc',
    text: [
      'Penny Stocks sind Aktien mit sehr niedrigem Kurs – in den USA nach Definition der SEC unter 5 $ – und oft winzigem Börsenwert. Viele werden außerbörslich gehandelt, mit wenig Umsatz und kaum Informationen.',
      'Weil sie leicht zu manipulieren sind, werden sie oft für Betrug („Pump and Dump“) genutzt. Ein niedriger Kurs heißt nicht, dass eine Aktie günstig ist.',
    ],
    ex: 'Eine Aktie für 0,20 $ ist nicht billiger als eine für 200 $ – entscheidend ist, was man für das Unternehmen insgesamt bezahlt.',
    easy: ['Penny Stocks sind sehr billige Aktien kleiner Firmen. Sie sind riskant und oft unseriös.'],
    see: ['pump-and-dump', 'small-caps', 'liquiditaet'],
  },
  {
    id: 'meme-aktien', cat: C, title: 'Meme-Aktien', keys: 'meme aktien gamestop amc reddit wallstreetbets hype',
    text: [
      'Meme-Aktien sind Aktien, die durch Hype in sozialen Netzwerken stark steigen, oft losgelöst vom Geschäft des Unternehmens. Bekannt wurde das Phänomen im Januar 2021 mit GameStop und AMC, angetrieben vom Reddit-Forum „WallStreetBets“.',
      'Die Kurse schwanken extrem. Wer spät einsteigt, verliert häufig viel Geld, wenn die Aufmerksamkeit nachlässt.',
    ],
    ex: 'Die Aktie von AMC stieg 2021 innerhalb weniger Monate um ein Vielfaches – und fiel danach wieder um über 90 %.',
    easy: ['Meme-Aktien steigen, weil im Internet viele darüber reden – nicht, weil die Firma gut läuft.'],
    see: ['short-squeeze', 'herdentrieb', 'spekulationsblase'],
  },
  {
    id: 'adr', cat: C, title: 'ADR (American Depositary Receipt)', keys: 'adr depositary receipt hinterlegungsschein auslaendische aktien usa',
    text: [
      'Ein ADR ist ein Zertifikat, mit dem Aktien ausländischer Unternehmen an US-Börsen in Dollar gehandelt werden. Eine US-Bank verwahrt die Originalaktien und gibt dafür ADRs aus; ein ADR kann auch mehrere oder Bruchteile von Originalaktien verbriefen.',
      'So lassen sich etwa TSMC (Taiwan) oder Novo Nordisk (Dänemark) an der New York Stock Exchange kaufen. Für ADRs fallen manchmal kleine Verwahrgebühren an.',
    ],
    ex: 'Ein ADR von TSMC entspricht fünf in Taiwan gehandelten TSMC-Aktien.',
    easy: ['Ein ADR ist eine Art Stellvertreter-Aktie, mit der man ausländische Firmen an US-Börsen kaufen kann.'],
    see: ['aktie', 'boersenkuerzel', 'waehrungsrisiko'],
  },
  {
    id: 'directors-dealings', cat: C, title: 'Directors’ Dealings', keys: 'directors dealings insiderkaeufe form 4 vorstand kauft aktien',
    text: [
      'Kaufen oder verkaufen Vorstände und Aufsichtsräte Aktien ihres eigenen Unternehmens, müssen sie das melden – in der EU innerhalb von drei Geschäftstagen, in den USA meist innerhalb von zwei Geschäftstagen per „Form 4“.',
      'Käufe des Managements gelten als positives Signal, weil Insider ihr eigenes Geld einsetzen. Verkäufe sagen weniger aus – oft geht es schlicht um Steuern, Hauskauf oder geplante Verkaufsprogramme.',
    ],
    ex: 'Der Finanzvorstand kauft nach einem Kursrutsch Aktien für 2 Mio. $ – viele Anleger werten das als Vertrauensbeweis.',
    easy: ['Wenn Chefs Aktien ihrer eigenen Firma kaufen oder verkaufen, muss das öffentlich gemeldet werden.'],
    see: ['insiderhandel', 'sec'],
  },
];
