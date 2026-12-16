// Lexikon: Wirtschaft & Märkte (Teil 1) – Konjunktur, Geldpolitik, Krisen
const C = 'wirtschaft';
export default [
  {
    id: 'bip', cat: C, title: 'Bruttoinlandsprodukt (BIP)', keys: 'bip gdp wirtschaftsleistung wachstum konjunktur quartal',
    text: [
      'Das Bruttoinlandsprodukt misst den Wert aller Waren und Dienstleistungen, die in einem Land in einem Zeitraum hergestellt werden. Seine Veränderung – das Wirtschaftswachstum – ist die wichtigste Kennzahl für die Konjunktur.',
      'Die Zahlen erscheinen quartalsweise, in den USA als hochgerechnete Jahresrate. Unternehmensgewinne und damit Aktienkurse hängen langfristig eng mit dem Wirtschaftswachstum zusammen, kurzfristig aber oft nicht.',
    ],
    ex: 'Wächst das US-BIP im Quartal mit einer Jahresrate von 2 %, ist die Wirtschaft in diesem Quartal um rund 0,5 % gewachsen.',
    easy: ['Das BIP zeigt, wie viel ein Land in einem Jahr herstellt und leistet. Steigt es, wächst die Wirtschaft.'],
    see: ['rezession', 'konjunktur'],
  },
  {
    id: 'rezession', cat: C, title: 'Rezession', keys: 'rezession abschwung schrumpfung zwei quartale nber wirtschaftskrise',
    text: [
      'Eine Rezession ist ein deutlicher Rückgang der Wirtschaftsleistung. Als Faustregel gilt: zwei Quartale in Folge mit schrumpfendem BIP. In den USA entscheidet ein Gremium von Ökonomen (NBER) offiziell über Beginn und Ende einer Rezession.',
      'In Rezessionen sinken oft Unternehmensgewinne und Aktienkurse. Börsen schauen aber nach vorn: Häufig fallen die Kurse schon vorher und erholen sich, bevor die Rezession offiziell vorbei ist.',
    ],
    ex: 'Im Frühjahr 2020 brach die Wirtschaft wegen der Corona-Pandemie ein – der S&P 500 erreichte seinen Tiefpunkt aber schon am 23. März 2020.',
    easy: ['Eine Rezession ist eine Phase, in der die Wirtschaft schrumpft. Oft fallen dann auch die Aktienkurse.'],
    see: ['bip', 'konjunktur', 'zinskurve'],
  },
  {
    id: 'konjunktur', cat: C, title: 'Konjunkturzyklus', keys: 'konjunktur zyklus aufschwung boom abschwung tief',
    text: [
      'Die Wirtschaft entwickelt sich in Wellen: Aufschwung, Hochkonjunktur (Boom), Abschwung und Tiefphase (Rezession). Ein ganzer Zyklus dauert meist mehrere Jahre.',
      'Verschiedene Branchen reagieren unterschiedlich: Zyklische Aktien wie Autohersteller oder Chiphersteller laufen im Aufschwung besonders gut, defensive wie Lebensmittel- oder Versorgerwerte sind in Abschwüngen stabiler.',
    ],
    ex: 'Im Aufschwung kaufen Firmen neue Maschinen und Menschen neue Autos – Industrie- und Autoaktien profitieren.',
    easy: ['Die Wirtschaft läuft mal gut, mal schlecht – wie Wellen. Das nennt man Konjunktur.'],
    see: ['zyklisch-defensiv', 'rezession', 'bip'],
  },
  {
    id: 'zentralbank', cat: C, title: 'Zentralbank (Notenbank)', keys: 'zentralbank notenbank geld drucken waehrung bank der banken',
    text: [
      'Eine Zentralbank gibt die Währung eines Landes oder Währungsraums heraus und steuert die Geldpolitik – vor allem über die Leitzinsen. Sie ist meist unabhängig von der Regierung, damit sie Preisstabilität über politische Wünsche stellen kann.',
      'Die wichtigsten Zentralbanken für die Börsen sind die US-Notenbank Fed und die Europäische Zentralbank (EZB). Ihre Entscheidungen beeinflussen Zinsen, Wechselkurse und Aktienbewertungen.',
    ],
    ex: 'Die Bank of Japan, die Bank of England und die Schweizerische Nationalbank sind weitere große Zentralbanken.',
    easy: ['Die Zentralbank ist die Bank für das ganze Land: Sie gibt das Geld heraus und bestimmt die wichtigsten Zinsen.'],
    see: ['ezb', 'fed', 'geldpolitik'],
  },
  {
    id: 'geldpolitik', cat: C, title: 'Geldpolitik', keys: 'geldpolitik expansiv restriktiv lockern straffen zinswende',
    text: [
      'Geldpolitik ist alles, womit eine Zentralbank Geldmenge und Zinsen steuert. Expansive (lockere) Geldpolitik – niedrige Zinsen, Anleihekäufe – soll die Wirtschaft ankurbeln. Restriktive (straffe) Geldpolitik – höhere Zinsen – soll Inflation bremsen.',
      'Lockere Geldpolitik stützt meist die Börsen, weil Kredite billig sind und sichere Anlagen wenig Zins bringen. Eine Straffung kann Kurse belasten, besonders bei hoch bewerteten Wachstumsaktien.',
    ],
    ex: 'Nach der Finanzkrise 2008 senkten Fed und EZB die Zinsen auf nahe null und kauften Anleihen – die Börsen stiegen über Jahre.',
    easy: ['Mit Geldpolitik macht die Zentralbank Geld billiger oder teurer – das beeinflusst die ganze Wirtschaft.'],
    see: ['leitzins', 'quantitative-easing', 'zentralbank'],
  },
  {
    id: 'quantitative-easing', cat: C, title: 'Quantitative Easing (Anleihekäufe)', keys: 'qe quantitative easing anleihekaeufe bilanz zentralbank tapering qt',
    text: [
      'Beim Quantitative Easing (QE) kauft eine Zentralbank in großem Stil Anleihen, meist Staatsanleihen. Das drückt die langfristigen Zinsen und bringt zusätzliches Geld in den Markt. Die Fed setzte QE nach 2008 und in der Pandemie 2020 ein, die EZB ab 2015.',
      'Das Gegenteil ist Quantitative Tightening (QT): Die Zentralbank lässt Anleihen auslaufen oder verkauft sie und verringert so ihre Bilanz. Das kann Zinsen erhöhen und Märkte belasten.',
    ],
    ex: 'Die EZB kaufte im Rahmen ihres Pandemie-Programms PEPP ab 2020 Anleihen für über eine Billion Euro.',
    easy: ['Beim QE kauft die Zentralbank viele Anleihen. Dadurch fließt mehr Geld in die Wirtschaft und die Zinsen sinken.'],
    see: ['geldpolitik', 'zentralbank', 'staatsanleihe'],
  },
  {
    id: 'deflation', cat: C, title: 'Deflation', keys: 'deflation sinkende preise abwaertsspirale japan',
    text: [
      'Deflation ist ein anhaltender Rückgang des allgemeinen Preisniveaus. Was zunächst gut klingt, ist für eine Volkswirtschaft gefährlich: Menschen schieben Käufe auf, Firmen investieren weniger, Schulden werden real schwerer – eine Abwärtsspirale kann entstehen.',
      'Zentralbanken zielen deshalb auf eine leicht positive Inflation von rund 2 %. Japan erlebte über viele Jahre Phasen mit leichter Deflation und schwachem Wachstum.',
    ],
    ex: 'Fallen die Preise jedes Jahr um 1 %, wartet man mit dem Kauf eines Fernsehers lieber – er wird ja billiger.',
    easy: ['Deflation heißt: Die Preise fallen dauerhaft. Das bremst die Wirtschaft, weil alle mit dem Kaufen warten.'],
    see: ['inflation', 'zentralbank'],
  },
  {
    id: 'stagflation', cat: C, title: 'Stagflation', keys: 'stagflation inflation stagnation 1970er oelkrise',
    text: [
      'Stagflation ist eine Mischung aus stagnierender Wirtschaft und hoher Inflation. Sie ist für Zentralbanken besonders schwierig: Zinserhöhungen gegen die Inflation schwächen die ohnehin schwache Wirtschaft weiter.',
      'Bekanntestes Beispiel sind die 1970er-Jahre mit den Ölpreisschocks. Für Aktien und Anleihen sind solche Phasen meist schlecht; Rohstoffe schnitten damals besser ab.',
    ],
    ex: 'Nach dem Ölpreisschock 1973 stiegen die Preise stark, während die Wirtschaft in vielen Ländern schrumpfte.',
    easy: ['Stagflation heißt: Die Wirtschaft wächst nicht, aber die Preise steigen trotzdem. Das ist eine schwierige Lage.'],
    see: ['inflation', 'rezession', 'rohstoffe'],
  },
  {
    id: 'verbraucherpreisindex', cat: C, title: 'Verbraucherpreisindex (VPI/CPI)', keys: 'vpi cpi verbraucherpreise inflationsrate warenkorb kerninflation',
    text: [
      'Der Verbraucherpreisindex misst, wie sich die Preise eines typischen Warenkorbs (Lebensmittel, Miete, Energie, Kleidung …) verändern. Seine Veränderung zum Vorjahr ist die Inflationsrate. In Deutschland veröffentlicht ihn das Statistische Bundesamt, in den USA das Bureau of Labor Statistics als CPI.',
      'Die Kerninflation lässt schwankende Preise für Energie und Lebensmittel weg und zeigt den Grundtrend. Inflationsdaten bewegen die Börsen, weil sie die Zinsentscheidungen der Notenbanken beeinflussen.',
    ],
    ex: 'Fällt die US-Inflation niedriger aus als erwartet, steigen die Kurse oft – die Anleger hoffen auf Zinssenkungen.',
    easy: ['Der Verbraucherpreisindex zeigt, wie stark die Preise im Alltag steigen. Daraus wird die Inflation berechnet.'],
    see: ['inflation', 'leitzins', 'kaufkraft'],
  },
  {
    id: 'arbeitsmarktbericht', cat: C, title: 'US-Arbeitsmarktbericht', keys: 'arbeitsmarktbericht non farm payrolls nfp arbeitslosenquote jobs report',
    text: [
      'Der US-Arbeitsmarktbericht erscheint meist am ersten Freitag eines Monats um 14:30 Uhr deutscher Zeit. Er enthält die Zahl der neu geschaffenen Stellen außerhalb der Landwirtschaft („Non-Farm Payrolls“), die Arbeitslosenquote und die Lohnentwicklung.',
      'Weil Beschäftigung zu den Zielen der Fed gehört, kann der Bericht Zinserwartungen und damit Aktien, Anleihen und den Dollar stark bewegen.',
    ],
    ex: 'Entstehen deutlich mehr Jobs als erwartet, rechnen Anleger mit länger hohen Zinsen – Anleihekurse fallen.',
    easy: ['Der Arbeitsmarktbericht zeigt jeden Monat, wie viele neue Jobs es in den USA gibt. Die Börse schaut genau hin.'],
    see: ['fed', 'leitzins'],
  },
  {
    id: 'wechselkurs', cat: C, title: 'Wechselkurs', keys: 'wechselkurs eur usd devisen dollar euro kurs fx',
    text: [
      'Der Wechselkurs gibt an, wie viel eine Währung in einer anderen kostet. Der Kurs EUR/USD von 1,10 bedeutet: 1 € kostet 1,10 $. Steigt der Euro, werden US-Aktien für Euro-Anleger umgerechnet weniger wert.',
      'Wechselkurse hängen unter anderem von Zinsunterschieden, Wirtschaftsdaten und Vertrauen ab. Im Spiel rechnest du in Dollar – Wechselkursrisiken entfallen dadurch.',
    ],
    ex: 'Eine Aktie steigt in Dollar um 10 %, der Euro steigt gleichzeitig um 10 % – für einen Euro-Anleger bleibt fast nichts übrig.',
    easy: ['Der Wechselkurs sagt, wie viele Dollar du für einen Euro bekommst. Er verändert sich ständig.'],
    see: ['waehrungsrisiko', 'leitwaehrung'],
  },
  {
    id: 'leitwaehrung', cat: C, title: 'Leitwährung (US-Dollar)', keys: 'leitwaehrung reservewaehrung dollar weltwaehrung devisenreserven',
    text: [
      'Eine Leitwährung ist eine Währung, die weltweit im Handel und als Reserve genutzt wird. Der US-Dollar ist seit dem Zweiten Weltkrieg die wichtigste: Mehr als die Hälfte der Devisenreserven der Zentralbanken liegt in Dollar, Rohöl und viele Rohstoffe werden in Dollar gehandelt.',
      'In Krisen fließt oft Geld in den Dollar als „sicheren Hafen“ – er steigt dann sogar, wenn die Krise aus den USA kommt.',
    ],
    ex: 'Ein Ölpreis von 70 $ je Barrel bedeutet: Auch eine europäische Raffinerie zahlt in Dollar.',
    easy: ['Der US-Dollar ist die wichtigste Währung der Welt. Viele Länder und Firmen rechnen in Dollar.'],
    see: ['wechselkurs', 'fed'],
  },
  {
    id: 'spekulationsblase', cat: C, title: 'Spekulationsblase', keys: 'blase bubble ueberbewertung hype tulpenmanie dotcom',
    text: [
      'Eine Spekulationsblase entsteht, wenn Preise weit über den inneren Wert steigen, weil viele nur noch kaufen, um später teurer zu verkaufen. Typisch sind Euphorie, neue „Diesmal ist alles anders“-Geschichten und viele Einsteiger ohne Erfahrung.',
      'Platzt die Blase, fallen die Preise oft dramatisch. Beispiele: die Tulpenmanie in den Niederlanden 1637, die Dotcom-Blase um 2000 und die US-Immobilienblase vor 2008. Ob gerade eine Blase vorliegt, weiß man meist erst hinterher.',
    ],
    ex: 'Der Nasdaq Composite verlor nach dem Platzen der Dotcom-Blase von 2000 bis 2002 fast 78 % seines Werts.',
    easy: ['Eine Blase ist, wenn Preise wegen eines Hypes viel zu hoch steigen. Irgendwann platzt sie und die Preise stürzen ab.'],
    see: ['crash', 'herdentrieb', 'kgv'],
  },
  {
    id: 'crash', cat: C, title: 'Börsencrash', keys: 'crash kurssturz schwarzer montag 1929 1987 2008 2020 corona',
    text: [
      'Ein Börsencrash ist ein plötzlicher, starker Kurseinbruch innerhalb von Tagen oder Wochen. Berühmte Beispiele: 1929, der „Schwarze Montag“ am 19. Oktober 1987 (Dow Jones −22,6 % an einem Tag), die Finanzkrise 2008 und der Corona-Crash im Februar und März 2020 (S&P 500 rund −34 % in fünf Wochen).',
      'Auf Crashs folgten in der Vergangenheit immer Erholungen – manchmal schnell (2020), manchmal erst nach vielen Jahren. Wer in Panik verkauft, macht Buchverluste endgültig.',
    ],
    ex: 'Der S&P 500 fiel vom 19. Februar bis 23. März 2020 um rund 34 % – und erreichte schon im August 2020 ein neues Hoch.',
    easy: ['Ein Crash ist ein plötzlicher, großer Absturz an der Börse. Bisher haben sich die Kurse danach immer wieder erholt.'],
    see: ['korrektur', 'drawdown', 'emotionen'],
  },
];
