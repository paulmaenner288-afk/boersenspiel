// Lexikon: Sparen & Vorsorge (Teil 2) – Strategien und Konten
const C = 'sparen';
export default [
  {
    id: 'notgroschen', cat: C, title: 'Notgroschen', keys: 'notgroschen notreserve ruecklage puffer tagesgeld monatsausgaben',
    text: [
      'Der Notgroschen ist eine Geldreserve für unerwartete Ausgaben – kaputtes Auto, Waschmaschine, Jobverlust. Üblich sind drei bis sechs Monatsausgaben, sicher und jederzeit verfügbar, etwa auf einem Tagesgeldkonto.',
      'Erst wenn der Notgroschen steht, sollte man in Aktien oder ETFs investieren. So muss man nie in einem Crash zu schlechten Kursen verkaufen, nur weil plötzlich Geld gebraucht wird.',
    ],
    ex: 'Monatliche Ausgaben von 1.500 € → Notgroschen von 4.500 bis 9.000 € auf dem Tagesgeldkonto.',
    easy: ['Der Notgroschen ist Geld für Notfälle, das du sofort holen kannst. Erst danach investierst du.'],
    see: ['tagesgeld', 'liquiditaet', 'asset-allokation'],
  },
  {
    id: 'tagesgeld', cat: C, title: 'Tagesgeld', keys: 'tagesgeldkonto zinsen taeglich verfuegbar einlagensicherung',
    text: [
      'Ein Tagesgeldkonto ist ein verzinstes Konto, über dessen Guthaben du jeden Tag verfügen kannst. Der Zinssatz ist variabel und folgt meist grob den Leitzinsen der Zentralbank.',
      'Guthaben sind in der EU bis 100.000 € pro Kunde und Bank durch die gesetzliche Einlagensicherung geschützt. Tagesgeld eignet sich für den Notgroschen und für Geld, das bald gebraucht wird – langfristig liegt die Rendite nach Inflation oft nahe null.',
    ],
    ex: '10.000 € zu 2 % Zinsen bringen in einem Jahr 200 € – bei 2 % Inflation bleibt die Kaufkraft gerade so erhalten.',
    easy: ['Tagesgeld ist ein Sparkonto mit Zinsen, an das du jeden Tag herankommst.'],
    see: ['festgeld', 'einlagensicherung', 'notgroschen'],
  },
  {
    id: 'festgeld', cat: C, title: 'Festgeld', keys: 'festgeld laufzeit fester zins termingeld',
    text: [
      'Beim Festgeld legst du Geld für eine feste Laufzeit (z. B. 6 Monate bis 5 Jahre) zu einem festen Zinssatz an. Vor Ablauf kommst du in der Regel nicht an das Geld.',
      'Der Zins ist meist etwas höher als beim Tagesgeld und für die Laufzeit garantiert. Wie beim Tagesgeld gilt die Einlagensicherung bis 100.000 €.',
    ],
    ex: '5.000 € für 2 Jahre zu 2,5 %: Nach zwei Jahren hast du rund 5.253 € (mit Zinseszins).',
    easy: ['Festgeld ist Geld, das du für eine feste Zeit anlegst. Dafür gibt es einen festen Zins.'],
    see: ['tagesgeld', 'zinseszins', 'leitzins'],
  },
  {
    id: 'cost-average', cat: C, title: 'Cost-Average-Effekt', keys: 'cost average durchschnittskosteneffekt sparplan gleiche rate mehr anteile',
    text: [
      'Beim Cost-Average-Effekt kauft man regelmäßig für denselben Betrag. Bei niedrigen Kursen bekommt man mehr Anteile, bei hohen weniger. Dadurch liegt der durchschnittliche Kaufpreis pro Anteil unter dem Durchschnitt der Kurse an den Kaufterminen.',
      'Ein Wundermittel ist das nicht: Steigen die Kurse stetig, wäre eine Einmalanlage am Anfang besser gewesen. Der eigentliche Vorteil ist psychologisch – man investiert diszipliniert und muss keinen „richtigen“ Zeitpunkt finden.',
    ],
    ex: '100 € bei 50 € je Anteil = 2 Anteile, 100 € bei 25 € = 4 Anteile. 6 Anteile für 200 €: im Schnitt 33,33 € statt 37,50 €.',
    easy: ['Mit einem festen Monatsbetrag kaufst du automatisch mehr, wenn es billig ist, und weniger, wenn es teuer ist.'],
    see: ['sparplan', 'einmalanlage', 'market-timing'],
  },
  {
    id: 'einmalanlage', cat: C, title: 'Einmalanlage oder Sparplan?', keys: 'einmalanlage lump sum alles auf einmal sparplan vergleich',
    text: [
      'Hat man eine größere Summe, stellt sich die Frage: alles sofort anlegen oder schrittweise per Sparplan? Weil Aktienmärkte langfristig meist steigen, schneidet die sofortige Einmalanlage in historischen Auswertungen in rund zwei von drei Fällen besser ab.',
      'Das schrittweise Investieren über einige Monate kann sich dafür psychologisch leichter anfühlen und schützt vor dem Pech, direkt vor einem Crash alles anzulegen. Beides ist vernünftig – wichtiger ist, überhaupt investiert zu sein.',
    ],
    ex: '12.000 € Erbe: entweder sofort in einen breiten ETF oder 12 Monate lang je 1.000 €.',
    easy: ['Alles auf einmal anlegen bringt im Schnitt etwas mehr. Stückweise anlegen fühlt sich sicherer an. Beides ist okay.'],
    see: ['cost-average', 'sparplan', 'market-timing'],
  },
  {
    id: 'entnahmeplan', cat: C, title: 'Entnahmeplan (Auszahlplan)', keys: 'entnahmeplan auszahlplan rente aus depot verkaufen monatlich',
    text: [
      'Bei einem Entnahmeplan verkauft man im Ruhestand regelmäßig Teile seines Depots und zahlt sich so eine monatliche „Rente“ aus. Der Rest bleibt investiert und kann weiter wachsen.',
      'Auch das Altersvorsorgedepot sieht für die Auszahlung einen Auszahlplan vor, zum Beispiel bis zum 85. Lebensjahr. Die Höhe der Entnahme entscheidet, wie lange das Geld reicht.',
    ],
    ex: 'Depot 300.000 €, Entnahme 1.000 € im Monat (12.000 € im Jahr): Bringt das Depot im Schnitt 5 % (15.000 €), bleibt das Vermögen sogar erhalten – in schlechten Börsenjahren schrumpft es aber.',
    easy: ['Mit einem Entnahmeplan holst du dir im Alter jeden Monat etwas Geld aus deinem Depot – wie eine selbstgemachte Rente.'],
    see: ['vier-prozent-regel', 'rentenluecke', 'altersvorsorgedepot'],
  },
  {
    id: 'vier-prozent-regel', cat: C, title: '4-%-Regel', keys: '4 prozent regel trinity studie bengen entnahme rate ruhestand',
    text: [
      'Die 4-%-Regel stammt aus US-Studien (Bengen 1994, Trinity-Studie 1998): Wer im ersten Ruhestandsjahr 4 % seines Depots entnimmt und den Betrag danach jedes Jahr an die Inflation anpasst, wäre mit einer Mischung aus US-Aktien und Anleihen in der Vergangenheit fast immer 30 Jahre ausgekommen.',
      'Es ist eine Faustregel, keine Garantie. Für längere Ruhestände, andere Länder oder höhere Kosten gelten eher niedrigere Sätze, etwa 3 bis 3,5 %.',
    ],
    ex: 'Depot 500.000 € → im ersten Jahr 20.000 € Entnahme (rund 1.667 € im Monat), danach jährlich um die Inflation erhöht.',
    easy: ['Faustregel: Wer pro Jahr 4 % seines Depots ausgibt, kommt damit wahrscheinlich 30 Jahre hin.'],
    see: ['entnahmeplan', 'inflation'],
  },
  {
    id: 'buy-and-hold', cat: C, title: 'Buy and Hold', keys: 'buy and hold kaufen und halten langfristig liegen lassen',
    text: [
      'Buy and Hold heißt: breit gestreut kaufen und über viele Jahre halten – auch in Krisen. Man versucht nicht, den richtigen Zeitpunkt für Ein- und Ausstieg zu erwischen.',
      'Die Strategie spart Gebühren und Steuern (Steuerstundung) und schützt vor emotionalen Fehlern. Historisch lagen breit gestreute Aktienanleger nach 15 Jahren oder mehr fast immer im Plus – eine Garantie für die Zukunft ist das nicht.',
    ],
    ex: 'Wer 2007 kurz vor der Finanzkrise in den MSCI World investierte und durchhielt, lag einige Jahre später wieder im Plus – wer im Tief verkaufte, realisierte die Verluste.',
    easy: ['Buy and Hold: kaufen und lange liegen lassen, auch wenn es mal runtergeht.'],
    see: ['market-timing', 'steuerstundung', 'emotionen'],
  },
  {
    id: 'rebalancing', cat: C, title: 'Rebalancing', keys: 'rebalancing umschichten gewichtung wiederherstellen aufteilung',
    text: [
      'Durch unterschiedliche Kursentwicklungen verschiebt sich die Aufteilung eines Depots mit der Zeit. Beim Rebalancing stellt man die gewünschte Gewichtung wieder her – zum Beispiel einmal im Jahr oder wenn eine Grenze überschritten wird.',
      'Am einfachsten geht das, indem man neue Sparraten in den untergewichteten Teil lenkt. Verkäufe können Steuern und Gebühren auslösen.',
    ],
    ex: 'Ziel 70 % Aktien, 30 % Anleihen. Nach einem guten Aktienjahr sind es 80/20 – beim Rebalancing schichtet man zurück auf 70/30.',
    easy: ['Rebalancing heißt: Ab und zu die Aufteilung im Depot wieder geraderücken.'],
    see: ['asset-allokation', 'weltportfolio', 'diversifikation'],
  },
  {
    id: 'kaufkraft', cat: C, title: 'Kaufkraft', keys: 'kaufkraft geldwert inflation real was kann ich kaufen',
    text: [
      'Die Kaufkraft gibt an, wie viele Waren und Dienstleistungen man sich für einen Geldbetrag leisten kann. Steigen die Preise (Inflation), sinkt die Kaufkraft des Geldes – auch wenn die Zahl auf dem Konto gleich bleibt.',
      'Der Sparplan-Rechner im Reiter „ETF & Sparplan“ zeigt deshalb zusätzlich die Kaufkraft in heutigen Euro: So siehst du, was dein Endwert nach Inflation wirklich bedeutet.',
    ],
    ex: 'Bei 2 % Inflation pro Jahr sind 10.000 € nach 10 Jahren nur noch so viel wert wie heute rund 8.200 €.',
    easy: ['Kaufkraft heißt: Wie viel kannst du dir für dein Geld kaufen? Durch Inflation wird es mit der Zeit weniger.'],
    see: ['inflation', 'realrendite', 'verbraucherpreisindex'],
  },
  {
    id: 'regel-72', cat: C, title: '72er-Regel', keys: '72er regel verdopplung jahre faustformel zinseszins',
    text: [
      'Die 72er-Regel ist eine Faustformel: Teilt man 72 durch den Zinssatz pro Jahr, erhält man ungefähr die Jahre, bis sich ein Betrag verdoppelt. Sie funktioniert gut für Zinssätze zwischen etwa 2 und 12 %.',
      'Umgekehrt zeigt sie, wie schnell Inflation Geld entwertet: Bei 3 % Inflation halbiert sich die Kaufkraft in etwa 24 Jahren.',
    ],
    ex: '6 % Rendite pro Jahr: 72 ÷ 6 = 12 – nach rund 12 Jahren hat sich das Geld verdoppelt.',
    easy: ['72 geteilt durch den Zins = so viele Jahre dauert es ungefähr, bis sich dein Geld verdoppelt.'],
    see: ['zinseszins', 'rendite', 'inflation'],
  },
  {
    id: 'sparquote', cat: C, title: 'Sparquote', keys: 'sparquote sparen prozent einkommen budget',
    text: [
      'Die Sparquote ist der Anteil des Einkommens, den man spart statt ausgibt. Die Sparquote der privaten Haushalte in Deutschland liegt meist bei gut 10 % des verfügbaren Einkommens.',
      'Für den Vermögensaufbau ist die Sparquote anfangs wichtiger als die Rendite: Wer mehr spart, hat mehr Geld, das für ihn arbeiten kann. Viele überweisen den Sparbetrag deshalb direkt nach dem Gehaltseingang („zuerst dich selbst bezahlen“).',
    ],
    ex: '2.000 € netto, davon 300 € in den ETF-Sparplan: Sparquote 15 %.',
    easy: ['Die Sparquote sagt, wie viel Prozent deines Geldes du jeden Monat zur Seite legst.'],
    see: ['sparplan', 'notgroschen'],
  },
  {
    id: 'kinderdepot', cat: C, title: 'Kinderdepot', keys: 'kinderdepot juniordepot kinder sparen eltern eigentum',
    text: [
      'Ein Kinderdepot läuft auf den Namen des Kindes; die Eltern verwalten es bis zur Volljährigkeit. Das Geld gehört rechtlich dem Kind – Eltern dürfen es nicht einfach für sich verwenden, und mit 18 bekommt das Kind vollen Zugriff.',
      'Steuerlich hat das Kind eigene Freibeträge: Sparerpauschbetrag plus Grundfreibetrag. Mit einer NV-Bescheinigung bleiben die Erträge oft komplett steuerfrei. Ein früher Start nutzt den Zinseszins über Jahrzehnte.',
    ],
    ex: '25 € im Monat ab Geburt in einen breiten ETF: Bei 6 % Rendite pro Jahr können bis zum 18. Geburtstag rund 9.500 € daraus werden – eingezahlt sind 5.400 €.',
    easy: ['Ein Kinderdepot ist ein Depot für dein Kind. Das Geld gehört dem Kind, und es kann über viele Jahre wachsen.'],
    see: ['nv-bescheinigung', 'zinseszins', 'fruehstart-rente'],
  },
  {
    id: 'bausparvertrag', cat: C, title: 'Bausparvertrag', keys: 'bausparen bausparkasse darlehen wohnungsbaupraemie',
    text: [
      'Ein Bausparvertrag hat zwei Phasen: Erst spart man zu einem niedrigen Zins an, danach bekommt man ein Darlehen mit einem vorher festgelegten Zins – gedacht für den Kauf oder die Modernisierung einer Immobilie.',
      'Bausparverträge kosten eine Abschlussgebühr. Als reine Geldanlage sind sie meist unattraktiv; sinnvoll können sie sein, wenn man sich einen Darlehenszins für später sichern will. Unter Einkommensgrenzen gibt es die Wohnungsbauprämie vom Staat.',
    ],
    ex: 'Bausparsumme 50.000 €: Man spart 20.000 € an und bekommt später 30.000 € Darlehen zu einem festen Zins.',
    easy: ['Mit einem Bausparvertrag sparst du erst und bekommst später einen günstigen Kredit für ein Haus oder eine Wohnung.'],
    see: ['festgeld', 'vwl'],
  },
];
