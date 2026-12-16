// Lexikon: ETFs & Fonds (Teil 2) – Fondsarten und Strategien
const C = 'etfs';
export default [
  {
    id: 'aktiver-fonds', cat: C, title: 'Aktiver Fonds', keys: 'aktiver fonds fondsmanager aktiv gemanagt spiva underperformance',
    text: [
      'Bei einem aktiven Fonds wählt ein Fondsmanager die Wertpapiere aus, um besser abzuschneiden als der Vergleichsindex. Dafür fallen höhere Kosten an – oft 1,5 % pro Jahr und mehr, dazu häufig ein Ausgabeaufschlag.',
      'Langzeitstudien wie die SPIVA-Berichte zeigen: Über 10 bis 15 Jahre schneidet die große Mehrheit aktiver Aktienfonds (oft über 80 %) schlechter ab als ihr Index. Gute Fonds der Vergangenheit sind selten auch die guten der Zukunft.',
    ],
    ex: 'Fonds mit 1,8 % Kosten gegen ETF mit 0,2 %: Der Manager muss jedes Jahr 1,6 Prozentpunkte besser sein, nur um gleichzuziehen.',
    easy: ['Bei einem aktiven Fonds sucht ein Manager die Aktien aus. Das kostet mehr und klappt langfristig selten besser als ein ETF.'],
    see: ['etf', 'ausgabeaufschlag', 'markteffizienz'],
  },
  {
    id: 'ausgabeaufschlag', cat: C, title: 'Ausgabeaufschlag', keys: 'ausgabeaufschlag agio fondskauf gebuehr bank',
    text: [
      'Der Ausgabeaufschlag ist eine einmalige Gebühr beim Kauf von Fondsanteilen über die Fondsgesellschaft oder Bank – bei aktiven Aktienfonds oft bis zu 5 %. Er fließt meist an den Vertrieb.',
      'ETFs und viele Fonds lassen sich über die Börse ohne Ausgabeaufschlag kaufen; dort fallen nur Ordergebühren und der Spread an.',
    ],
    ex: '10.000 € in einen Fonds mit 5 % Ausgabeaufschlag: Nur rund 9.524 € werden tatsächlich angelegt.',
    easy: ['Der Ausgabeaufschlag ist eine Gebühr beim Kauf eines Fonds. Bei ETFs über die Börse fällt er nicht an.'],
    see: ['aktiver-fonds', 'ter', 'ordergebuehren'],
  },
  {
    id: 'faktor-etf', cat: C, title: 'Faktor-ETF (Smart Beta)', keys: 'faktor etf smart beta value momentum quality size min vol',
    text: [
      'Faktor-ETFs gewichten Aktien nicht nur nach Börsenwert, sondern nach Merkmalen („Faktoren“), die in Studien langfristig mit Mehrrendite verbunden waren: Value (günstig bewertet), Momentum (zuletzt stark), Quality (solide Bilanzen), Size (kleine Firmen) oder Minimum Volatility (schwankungsarm).',
      'Faktoren können über viele Jahre schlechter laufen als der Gesamtmarkt. Die Kosten sind meist etwas höher als bei einfachen Index-ETFs.',
    ],
    ex: 'Ein MSCI-World-Value-ETF kauft vor allem günstig bewertete Aktien wie Banken und Energiekonzerne.',
    easy: ['Ein Faktor-ETF kauft Aktien nach bestimmten Eigenschaften, zum Beispiel nur günstige oder nur schwankungsarme.'],
    see: ['growth-value', 'momentum', 'small-caps'],
  },
  {
    id: 'dividenden-etf', cat: C, title: 'Dividenden-ETF', keys: 'dividenden etf high dividend ausschuettung vym schd',
    text: [
      'Dividenden-ETFs wählen Aktien mit hoher oder stetig steigender Dividende aus, zum Beispiel aus dem S&P 500 oder weltweit. Sie schütten regelmäßig aus und sind bei Anlegern beliebt, die laufende Einnahmen möchten.',
      'Sie sind weniger breit gestreut als ein Welt-ETF und oft stark in Branchen wie Banken, Versicherungen, Energie und Konsum gewichtet. Eine höhere Ausschüttung bedeutet nicht automatisch eine höhere Gesamtrendite.',
    ],
    ex: 'Ein Dividenden-ETF mit 3,5 % Ausschüttungsrendite zahlt auf 10.000 € etwa 350 € im Jahr aus – vor Steuern.',
    easy: ['Ein Dividenden-ETF kauft Firmen, die viel Dividende zahlen. Du bekommst regelmäßig Geld ausgezahlt.'],
    see: ['dividendenrendite', 'dividendenaristokraten', 'ausschuettend-thesaurierend'],
  },
  {
    id: 'esg-etf', cat: C, title: 'Nachhaltige ETFs (ESG)', keys: 'esg nachhaltig sri umwelt sozial unternehmensfuehrung artikel 8 9 sfdr',
    text: [
      'ESG steht für Environment (Umwelt), Social (Soziales) und Governance (Unternehmensführung). Nachhaltige ETFs schließen bestimmte Branchen aus – etwa Waffen, Kohle oder Tabak – oder bevorzugen Firmen mit besseren ESG-Bewertungen. SRI-Varianten sind meist strenger.',
      'Die Kriterien unterscheiden sich stark zwischen Anbietern. Ein Blick in die Liste der größten Positionen zeigt, was wirklich enthalten ist. Durch die Ausschlüsse weicht die Rendite vom Standardindex ab – nach oben oder unten.',
    ],
    ex: 'Ein MSCI World SRI enthält nur einige Hundert statt rund 1.300 Unternehmen.',
    easy: ['Nachhaltige ETFs lassen Firmen weg, die der Umwelt oder Menschen schaden – zum Beispiel Kohle oder Waffen.'],
    see: ['msci-world', 'etf', 'diversifikation'],
  },
  {
    id: 'anleihe-etf', cat: C, title: 'Anleihe-ETF', keys: 'anleihe etf rentenetf bond etf staatsanleihen etf agg',
    text: [
      'Anleihe-ETFs bündeln viele Anleihen in einem Fonds, etwa Staatsanleihen der Eurozone, US-Staatsanleihen oder Unternehmensanleihen. Sie haben keine feste Fälligkeit, sondern ersetzen auslaufende Anleihen laufend.',
      'Ihr Risiko hängt vor allem von der Duration (Zinsempfindlichkeit), der Bonität der Schuldner und der Währung ab. Sie dienen oft als ruhigerer Teil eines Depots neben Aktien-ETFs.',
    ],
    ex: 'Ein ETF auf kurzlaufende Euro-Staatsanleihen schwankt kaum, einer auf 20-jährige US-Anleihen kann in einem Jahr 30 % verlieren.',
    easy: ['Ein Anleihe-ETF ist ein Korb aus vielen Anleihen. Er schwankt meist weniger als Aktien.'],
    see: ['duration', 'anleihe', 'asset-allokation'],
  },
  {
    id: 'themen-etf', cat: C, title: 'Themen-ETF', keys: 'themen etf thematisch kuenstliche intelligenz wasserstoff cannabis robotik trend',
    text: [
      'Themen-ETFs investieren gezielt in einen Trend, etwa künstliche Intelligenz, Roboter, Wasserstoff oder Cybersicherheit. Sie werden oft auf dem Höhepunkt eines Hypes aufgelegt.',
      'Untersuchungen zeigen, dass viele Themen-ETFs nach ihrem Start schlechter abschneiden als breite Welt-ETFs. Sie sind teurer, weniger gestreut und stark schwankend – höchstens als kleine Beimischung geeignet.',
    ],
    ex: 'Viele Wasserstoff- und Cannabis-ETFs verloren nach dem Hype 2021 in den Folgejahren über 70 % ihres Werts.',
    easy: ['Themen-ETFs setzen auf einen Trend. Oft sind sie teuer und schwanken stark.'],
    see: ['branchen-etf', 'klumpenrisiko', 'spekulationsblase'],
  },
  {
    id: 'gleichgewichtung', cat: C, title: 'Gleichgewichtung (Equal Weight)', keys: 'gleichgewichtung equal weight marktgewichtung kapitalgewichtet rsp',
    text: [
      'Die meisten Indizes sind nach Börsenwert gewichtet: Große Firmen haben großes Gewicht. Bei gleichgewichteten Indizes bekommt jede Aktie denselben Anteil – im S&P 500 Equal Weight also jede rund 0,2 %.',
      'Gleichgewichtung verringert die Abhängigkeit von wenigen Riesen, erfordert aber regelmäßiges Umschichten und bevorzugt kleinere Firmen. Je nach Marktphase schneidet sie besser oder schlechter ab.',
    ],
    ex: 'Im normalen S&P 500 hat Apple ein Gewicht von mehreren Prozent, im S&P 500 Equal Weight nur rund 0,2 % – wie jede andere Aktie.',
    easy: ['Bei Gleichgewichtung bekommt jede Firma gleich viel Geld – egal wie groß sie ist.'],
    see: ['magnificent-seven', 'klumpenrisiko', 'index'],
  },
  {
    id: 'weltportfolio', cat: C, title: 'Weltportfolio (70/30)', keys: 'weltportfolio 70 30 msci world emerging markets zwei etfs',
    text: [
      'Das „Weltportfolio“ kombiniert einen MSCI-World-ETF (Industrieländer) mit einem Schwellenländer-ETF, häufig im Verhältnis 70/30. Nach Börsenwert wären es eher 90/10 – die 70/30-Variante gewichtet Schwellenländer also bewusst höher.',
      'Alternativ deckt ein einziger FTSE-All-World- oder MSCI-ACWI-ETF dasselbe nach Börsenwert ab. Wer zwei ETFs hält, sollte gelegentlich rebalancieren.',
    ],
    ex: '100 € Sparrate: 70 € in einen MSCI-World-ETF, 30 € in einen Emerging-Markets-ETF.',
    easy: ['Das Weltportfolio ist eine einfache Mischung aus zwei ETFs, mit denen du in die ganze Welt investierst.'],
    see: ['msci-world', 'msci-em', 'rebalancing'],
  },
  {
    id: 'fondsdomizil', cat: C, title: 'Fondsdomizil', keys: 'fondsdomizil irland luxemburg sitz quellensteuer us dividenden',
    text: [
      'Das Fondsdomizil ist das Land, in dem ein Fonds rechtlich sitzt – bei europäischen ETFs meist Irland oder Luxemburg. Für die Steuer der Anleger ändert das kaum etwas, für die Rendite aber schon.',
      'Irische ETFs zahlen dank Doppelbesteuerungsabkommen auf US-Dividenden nur 15 % Quellensteuer statt 30 %. Bei ETFs mit vielen US-Aktien ist ein irisches Domizil deshalb meist etwas günstiger.',
    ],
    ex: 'Zwei S&P-500-ETFs mit gleicher TER: Der irische schneidet wegen der niedrigeren Quellensteuer oft rund 0,2 Prozentpunkte pro Jahr besser ab.',
    easy: ['Das Fondsdomizil ist das Land, in dem ein ETF zu Hause ist. Irland ist bei US-Aktien steuerlich günstig.'],
    see: ['quellensteuer', 'ucits', 'tracking-difference'],
  },
  {
    id: 'etc-etn', cat: C, title: 'ETC und ETN', keys: 'etc etn exchange traded commodity note gold xetra gold schuldverschreibung',
    text: [
      'ETCs (Exchange Traded Commodities) und ETNs (Exchange Traded Notes) sehen aus wie ETFs, sind aber Schuldverschreibungen eines Emittenten. ETCs bilden meist Rohstoffe wie Gold ab, ETNs andere Werte, etwa Kryptowährungen.',
      'Anders als bei ETFs gibt es kein Sondervermögen – es besteht Emittentenrisiko, das bei physisch besicherten ETCs durch hinterlegtes Gold verringert wird. Physische Gold-ETCs mit Lieferanspruch sind laut Bundesfinanzhof nach einem Jahr Haltedauer steuerfrei.',
    ],
    ex: 'Ein Gold-ETC wird durch echte Goldbarren in einem Tresor gedeckt; ein Anteil entspricht zum Beispiel einem Gramm Gold.',
    easy: ['ETCs und ETNs sind wie ETFs an der Börse handelbar, aber eigentlich Schuldscheine. Bei Gold sind sie oft mit echtem Gold gedeckt.'],
    see: ['rohstoffe', 'emittentenrisiko', 'krypto-etp'],
  },
  {
    id: 'reit', cat: C, title: 'REIT (Immobilien-Aktie)', keys: 'reit real estate investment trust immobilien aktie vnq',
    text: [
      'Ein REIT (Real Estate Investment Trust) ist ein börsennotiertes Unternehmen, das Immobilien besitzt und vermietet – Büros, Wohnungen, Lagerhallen, Rechenzentren. In den USA müssen REITs mindestens 90 % ihres steuerpflichtigen Gewinns ausschütten und zahlen dafür kaum Unternehmenssteuern.',
      'REITs bieten oft hohe Dividenden, reagieren aber empfindlich auf steigende Zinsen. Über REIT-ETFs lässt sich breit in Immobilien investieren.',
    ],
    ex: 'Ein REIT für Mobilfunkmasten verdient an Mieten von Telefongesellschaften und schüttet den Großteil aus.',
    easy: ['Ein REIT ist eine Firma, die Häuser und Gebäude vermietet. Du kannst sie wie eine Aktie kaufen.'],
    see: ['dividende', 'zinsaenderungsrisiko', 'anlageklassen'],
  },
  {
    id: 'mischfonds', cat: C, title: 'Mischfonds', keys: 'mischfonds multi asset aktien anleihen kombiniert portfolio etf',
    text: [
      'Mischfonds investieren in mehrere Anlageklassen, meist Aktien und Anleihen, manchmal auch Rohstoffe oder Immobilien. Es gibt aktiv gemanagte Mischfonds und günstige Multi-Asset-ETFs mit festen Quoten, etwa 60 % Aktien und 40 % Anleihen.',
      'Sie bieten eine fertige Aufteilung in einem Produkt. Aktive Mischfonds sind oft teuer; bei ETF-Varianten sollte man auf die Quoten und Kosten achten.',
    ],
    ex: 'Ein 60/40-Multi-Asset-ETF fiel 2022 deutlich, weil Aktien und Anleihen gleichzeitig verloren – sonst gleichen sie sich oft teilweise aus.',
    easy: ['Ein Mischfonds steckt dein Geld in Aktien und Anleihen gleichzeitig – fertig gemischt.'],
    see: ['asset-allokation', 'anleihe-etf', 'teilfreistellung'],
  },
];
