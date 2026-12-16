// Lexikon: Anleihen & Zinsen (Teil 1)
const C = 'anleihen';
export default [
  {
    id: 'kupon', cat: C, title: 'Kupon (Nominalzins)', keys: 'kupon coupon nominalzins zinszahlung festverzinslich nennwert',
    text: [
      'Der Kupon ist der feste Zins, den der Herausgeber einer Anleihe jedes Jahr auf den Nennwert zahlt. Bei einer Anleihe mit 3 % Kupon und 1.000 € Nennwert sind das 30 € pro Jahr – egal, wie hoch der Kurs gerade steht.',
      'Anleihekurse werden in Prozent des Nennwerts angegeben. Am Ende der Laufzeit bekommt man den Nennwert (100 %) zurück, sofern der Herausgeber zahlen kann.',
    ],
    ex: 'Bundesanleihe mit 2,5 % Kupon: Für 10.000 € Nennwert gibt es jedes Jahr 250 € Zinsen.',
    easy: ['Der Kupon ist der feste Zins einer Anleihe – so viel bekommst du jedes Jahr.'],
    see: ['anleihe', 'effektivzins', 'stueckzinsen'],
  },
  {
    id: 'effektivzins', cat: C, title: 'Rendite einer Anleihe', keys: 'effektivzins rendite bis faelligkeit yield to maturity ytm umlaufrendite',
    text: [
      'Die Rendite einer Anleihe (Rendite bis Fälligkeit) berücksichtigt nicht nur den Kupon, sondern auch den Kaufkurs: Kauft man unter 100 %, bekommt man bei Fälligkeit mehr zurück, als man bezahlt hat – die Rendite liegt dann über dem Kupon. Über 100 % ist es umgekehrt.',
      'Steigen die Marktzinsen, fallen die Kurse bestehender Anleihen so weit, bis ihre Rendite wieder zum neuen Zinsniveau passt.',
    ],
    ex: 'Anleihe mit 2 % Kupon, Restlaufzeit 5 Jahre, Kurs 95 %: Die Rendite bis Fälligkeit liegt bei rund 3,1 % pro Jahr.',
    easy: ['Die Rendite einer Anleihe hängt vom Zins und vom Kaufpreis ab. Billig gekauft heißt: mehr Rendite.'],
    see: ['kupon', 'duration', 'zinsaenderungsrisiko'],
  },
  {
    id: 'duration', cat: C, title: 'Duration', keys: 'duration zinssensitivitaet modified duration laufzeit zins kurs',
    text: [
      'Die Duration misst, wie stark der Kurs einer Anleihe auf Zinsänderungen reagiert. Faustregel: Steigt das Zinsniveau um einen Prozentpunkt, fällt der Kurs um ungefähr so viele Prozent, wie die (modifizierte) Duration beträgt.',
      'Je länger die Laufzeit und je niedriger der Kupon, desto höher die Duration. Anleihe-ETFs geben ihre durchschnittliche Duration an – ein wichtiger Wert für das Risiko.',
    ],
    ex: 'Anleihe-ETF mit Duration 7: Steigen die Zinsen um 1 Prozentpunkt, fällt er um rund 7 %.',
    easy: ['Die Duration zeigt, wie empfindlich eine Anleihe auf Zinsänderungen ist. Höhere Zahl = stärkere Schwankung.'],
    see: ['zinsaenderungsrisiko', 'anleihe-etf', 'laufzeit'],
  },
  {
    id: 'zinsaenderungsrisiko', cat: C, title: 'Zinsänderungsrisiko', keys: 'zinsrisiko zinsanstieg anleihen fallen 2022 kursverlust',
    text: [
      'Steigen die Marktzinsen, werden bestehende Anleihen mit niedrigerem Kupon weniger attraktiv – ihr Kurs fällt. Das ist das Zinsänderungsrisiko. Es trifft lange Laufzeiten besonders stark.',
      '2022 stiegen die Zinsen weltweit so schnell wie seit Jahrzehnten nicht. Lange Staatsanleihen verloren dadurch teils über 20 %, der ETF TLT auf lange US-Staatsanleihen rund 30 %. Wer bis zur Fälligkeit hält, bekommt trotzdem den Nennwert zurück.',
    ],
    ex: 'Du hast eine 10-jährige Anleihe mit 1 % Kupon. Neue Anleihen bieten 3 % – niemand zahlt mehr 100 % für deine, ihr Kurs sinkt.',
    easy: ['Wenn die Zinsen steigen, fallen die Preise alter Anleihen. Bei langen Laufzeiten besonders stark.'],
    see: ['duration', 'leitzins', 'anleihe'],
  },
  {
    id: 'bonitaet', cat: C, title: 'Bonität und Rating', keys: 'bonitaet rating kreditwuerdigkeit aaa investment grade bbb ausfall',
    text: [
      'Die Bonität beschreibt, wie zuverlässig ein Schuldner seine Zinsen und die Rückzahlung leisten kann. Ratingagenturen fassen sie in Noten zusammen – von AAA (beste Qualität) bis D (Zahlungsausfall). Alles ab BBB− gilt als „Investment Grade“, darunter als spekulativ.',
      'Je schlechter das Rating, desto höher der Zins, den Anleger verlangen. Deutschland hat bei allen großen Agenturen die Bestnote AAA. Die USA haben sie seit 2025 bei keiner der drei großen Agenturen mehr.',
    ],
    ex: 'Ein Unternehmen mit Rating BB muss für eine Anleihe deutlich mehr Zinsen bieten als eines mit AA.',
    easy: ['Das Rating ist eine Schulnote für Schuldner. AAA heißt: sehr sicher. Je schlechter die Note, desto höher der Zins.'],
    see: ['ratingagentur', 'hochzinsanleihe', 'ausfallrisiko'],
  },
  {
    id: 'ratingagentur', cat: C, title: 'Ratingagenturen', keys: 'ratingagentur s&p moodys fitch bewertung herabstufung',
    text: [
      'Ratingagenturen bewerten die Kreditwürdigkeit von Staaten, Unternehmen und Anleihen. Die drei größten – S&P Global, Moody’s und Fitch – stammen aus den USA und teilen sich den Großteil des Marktes.',
      'Herabstufungen können Anleihekurse fallen lassen und Kredite verteuern. In der Finanzkrise 2008 standen die Agenturen in der Kritik, weil sie riskante Hypothekenpapiere mit Bestnoten versehen hatten.',
    ],
    ex: 'Moody’s stufte die USA im Mai 2025 von Aaa auf Aa1 herab – zuvor hatten S&P (2011) und Fitch (2023) das schon getan.',
    easy: ['Ratingagenturen sind Firmen, die bewerten, wie sicher ein Kredit ist.'],
    see: ['bonitaet', 'staatsanleihe'],
  },
  {
    id: 'staatsanleihe', cat: C, title: 'Staatsanleihe', keys: 'staatsanleihe government bond staat schulden bund treasury',
    text: [
      'Mit einer Staatsanleihe leiht man einem Staat Geld. Anleihen solider Staaten wie Deutschland oder der USA gelten als sehr sicher, weil diese Staaten Steuern erheben und sich in eigener Währung verschulden. Sie bringen dafür meist niedrigere Zinsen.',
      'Auch Staaten können ausfallen: Griechenland musste 2012 private Gläubiger auf einen großen Teil ihrer Forderungen verzichten lassen. Bei Anleihen in fremder Währung kommt das Währungsrisiko hinzu.',
    ],
    ex: 'Eine 10-jährige Bundesanleihe mit 2,5 % Rendite: Der Bund zahlt jedes Jahr Zinsen und nach 10 Jahren den Nennwert zurück.',
    easy: ['Eine Staatsanleihe ist ein Kredit an ein Land. Bei stabilen Ländern ist das sehr sicher.'],
    see: ['bundesanleihe', 'treasuries', 'bonitaet'],
  },
  {
    id: 'unternehmensanleihe', cat: C, title: 'Unternehmensanleihe', keys: 'unternehmensanleihe corporate bond firmenanleihe kredit',
    text: [
      'Unternehmen leihen sich über Anleihen Geld von Anlegern. Weil Firmen eher pleitegehen können als solide Staaten, zahlen sie höhere Zinsen – je nach Bonität etwas oder deutlich mehr.',
      'Geht ein Unternehmen insolvent, werden Anleihegläubiger vor den Aktionären bedient, bekommen aber oft nur einen Teil zurück. Breit gestreute Anleihe-ETFs verteilen dieses Risiko auf Hunderte Emittenten.',
    ],
    ex: 'Ein Autokonzern gibt eine 5-jährige Anleihe mit 4 % Kupon aus – mehr als eine Bundesanleihe gleicher Laufzeit.',
    easy: ['Mit einer Unternehmensanleihe leihst du einer Firma Geld und bekommst dafür Zinsen.'],
    see: ['bonitaet', 'hochzinsanleihe', 'emittent'],
  },
  {
    id: 'bundesanleihe', cat: C, title: 'Bundesanleihe', keys: 'bundesanleihe bund bunds deutschland finanzagentur 10 jahre',
    text: [
      'Bundesanleihen („Bunds“) sind Anleihen der Bundesrepublik Deutschland, meist mit 10 oder 30 Jahren Laufzeit; für kürzere Laufzeiten gibt es Bundesschatzanweisungen und Bundesobligationen. Herausgegeben werden sie von der Finanzagentur des Bundes.',
      'Die Rendite der 10-jährigen Bundesanleihe gilt als Richtwert für das Zinsniveau in Europa. Von 2019 bis 2021 war sie zeitweise negativ.',
    ],
    ex: 'Liegt die Rendite der 10-jährigen Bundesanleihe bei 2,5 %, gilt das als „risikoloser“ Zins für Euro-Anleger.',
    easy: ['Bundesanleihen sind Kredite an Deutschland. Sie gelten als besonders sicher.'],
    see: ['staatsanleihe', 'basiszins', 'zinskurve'],
  },
  {
    id: 'treasuries', cat: C, title: 'US-Staatsanleihen (Treasuries)', keys: 'treasuries t bills t notes t bonds us staatsanleihen 10 jahre rendite',
    text: [
      'Treasuries sind Anleihen der USA: T-Bills (bis 1 Jahr), T-Notes (2 bis 10 Jahre) und T-Bonds (20 und 30 Jahre). Der Markt für Treasuries ist der größte und liquideste Anleihemarkt der Welt.',
      'Die Rendite der 10-jährigen T-Note ist eine der wichtigsten Zahlen der Finanzwelt: Steigt sie, geraten oft Aktien – besonders teure Wachstumsaktien – unter Druck, weil sichere Zinsen attraktiver werden.',
    ],
    ex: 'Der ETF SHY hält kurzlaufende, der ETF TLT langlaufende US-Staatsanleihen – TLT schwankt deshalb viel stärker.',
    easy: ['Treasuries sind Kredite an die USA. Ihre Zinsen beeinflussen die Börsen auf der ganzen Welt.'],
    see: ['staatsanleihe', 'zinskurve', 'fed'],
  },
  {
    id: 'hochzinsanleihe', cat: C, title: 'Hochzinsanleihe (High Yield)', keys: 'high yield hochzins junk bonds ramsch spekulativ',
    text: [
      'Hochzinsanleihen („High Yield“, abwertend „Junk Bonds“) stammen von Schuldnern mit Rating unter BBB−. Sie zahlen hohe Zinsen, weil das Ausfallrisiko höher ist.',
      'In Krisen verhalten sie sich eher wie Aktien: Ihre Kurse fallen, wenn Anleger Pleiten befürchten. Wer sie kauft, sollte breit streuen, etwa über einen ETF.',
    ],
    ex: 'Ein hoch verschuldetes Unternehmen mit Rating B bietet 8 % Zinsen – deutlich mehr als eine Bundesanleihe, aber mit echtem Ausfallrisiko.',
    easy: ['Hochzinsanleihen bringen viel Zins, weil der Schuldner unsicher ist. Es kann passieren, dass er nicht zurückzahlt.'],
    see: ['bonitaet', 'ausfallrisiko', 'unternehmensanleihe'],
  },
];
