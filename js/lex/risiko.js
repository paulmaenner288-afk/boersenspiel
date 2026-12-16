// Lexikon: Risiko (Ergänzung) – Risikoarten und Denkfehler
const C = 'risiko';
export default [
  {
    id: 'emittentenrisiko', cat: C, title: 'Emittentenrisiko', keys: 'emittentenrisiko zertifikat pleite bank lehman',
    text: [
      'Zertifikate, Optionsscheine, ETNs und Anleihen sind Schuldverschreibungen: Ihr Wert hängt auch davon ab, dass der Herausgeber zahlungsfähig bleibt. Geht er pleite, droht ein Totalverlust – selbst wenn der Basiswert gut läuft.',
      'Bekanntestes Beispiel ist die Pleite der US-Bank Lehman Brothers 2008: Tausende deutsche Anleger verloren Geld mit Lehman-Zertifikaten. Aktien und ETF-Anteile haben dieses Risiko nicht, weil sie dir direkt gehören bzw. Sondervermögen sind.',
    ],
    ex: 'Ein Zertifikat auf den DAX ist wertlos, wenn die ausgebende Bank insolvent ist – egal, wo der DAX steht.',
    easy: ['Bei manchen Produkten verlierst du dein Geld, wenn die Bank, die sie ausgegeben hat, pleitegeht.'],
    see: ['emittent', 'knock-out', 'sondervermoegen'],
  },
  {
    id: 'ausfallrisiko', cat: C, title: 'Ausfallrisiko', keys: 'ausfallrisiko kreditrisiko default zahlungsunfaehig',
    text: [
      'Das Ausfallrisiko ist die Gefahr, dass ein Schuldner Zinsen oder die Rückzahlung nicht leisten kann. Es betrifft Anleihen, Kredite und alle Forderungen. Je schlechter die Bonität, desto höher das Risiko – und desto höher die Zinsen, die Anleger verlangen.',
      'Breite Streuung über viele Schuldner verringert das Risiko, dass ein einzelner Ausfall viel Schaden anrichtet.',
    ],
    ex: 'Eine Firmenanleihe mit 9 % Zins wirkt verlockend – der hohe Zins ist aber der Preis für ein spürbares Ausfallrisiko.',
    easy: ['Ausfallrisiko heißt: Der Schuldner kann dein Geld vielleicht nicht zurückzahlen.'],
    see: ['bonitaet', 'hochzinsanleihe', 'diversifikation'],
  },
  {
    id: 'systematisches-risiko', cat: C, title: 'Systematisches und unsystematisches Risiko', keys: 'systematisches risiko marktrisiko unsystematisches einzelrisiko streuung',
    text: [
      'Das unsystematische Risiko betrifft einzelne Unternehmen: ein Skandal, ein gescheitertes Produkt, eine Pleite. Es lässt sich durch Streuung über viele Aktien fast vollständig beseitigen.',
      'Das systematische Risiko (Marktrisiko) betrifft den ganzen Markt – Rezessionen, Zinsschocks, Pandemien. Es lässt sich durch Streuung innerhalb von Aktien nicht vermeiden, nur durch die Mischung mit anderen Anlageklassen verringern.',
    ],
    ex: 'Mit einem MSCI-World-ETF ist dir die Pleite einer einzelnen Firma fast egal – ein weltweiter Crash trifft dich aber trotzdem.',
    easy: ['Das Risiko einzelner Firmen lässt sich wegstreuen. Das Risiko des ganzen Marktes nicht.'],
    see: ['diversifikation', 'beta', 'klumpenrisiko'],
  },
  {
    id: 'herdentrieb', cat: C, title: 'Herdentrieb', keys: 'herdentrieb herdenverhalten mitlaufen masse hype',
    text: [
      'Herdentrieb heißt, sich am Verhalten der anderen zu orientieren: Man kauft, weil alle kaufen, und verkauft, weil alle verkaufen. Das verstärkt Übertreibungen nach oben (Blasen) und nach unten (Panikverkäufe).',
      'Warren Buffett empfiehlt das Gegenteil: „ängstlich sein, wenn andere gierig sind, und gierig, wenn andere ängstlich sind“. Ein fester Plan hilft, sich nicht von der Stimmung mitreißen zu lassen.',
    ],
    ex: 'Ein Kollege erzählt vom schnellen Gewinn mit einer Aktie, in den sozialen Netzwerken reden alle darüber – viele kaufen genau am Hoch.',
    easy: ['Herdentrieb heißt: einfach das machen, was alle machen. An der Börse geht das oft schief.'],
    see: ['fomo-fud', 'spekulationsblase', 'emotionen'],
  },
  {
    id: 'verlustaversion', cat: C, title: 'Verlustaversion', keys: 'verlustaversion prospect theory kahneman tversky verluste schmerzen',
    text: [
      'Menschen empfinden Verluste etwa doppelt so stark wie gleich große Gewinne. Das haben die Psychologen Daniel Kahneman und Amos Tversky gezeigt (Neue Erwartungstheorie, 1979).',
      'An der Börse führt das zu Fehlern: Man hält Verlustpositionen zu lange in der Hoffnung, wieder auf null zu kommen, und verkauft aus Angst zu früh. Wer das weiß, kann bewusster entscheiden.',
    ],
    ex: '100 $ zu verlieren schmerzt die meisten mehr, als 100 $ zu gewinnen sie freut.',
    easy: ['Verluste tun uns mehr weh, als Gewinne uns freuen. Deshalb handeln wir an der Börse oft unvernünftig.'],
    see: ['dispositionseffekt', 'emotionen', 'sunk-cost'],
  },
  {
    id: 'bestaetigungsfehler', cat: C, title: 'Bestätigungsfehler', keys: 'bestaetigungsfehler confirmation bias filterblase meinung',
    text: [
      'Beim Bestätigungsfehler suchen und glauben wir vor allem Informationen, die unsere Meinung bestätigen, und übersehen Gegenargumente. Wer eine Aktie besitzt, liest am liebsten positive Artikel darüber.',
      'Hilfreich ist, bewusst nach Gegenargumenten zu suchen: Warum könnte meine Annahme falsch sein? Was müsste passieren, damit ich verkaufe?',
    ],
    ex: 'Du bist von einer Aktie überzeugt und klickst nur auf Schlagzeilen mit „Kursziel erhöht“ – Warnungen überliest du.',
    easy: ['Wir glauben am liebsten, was wir sowieso denken. Das kann teuer werden.'],
    see: ['selbstueberschaetzung', 'emotionen', 'ankereffekt'],
  },
  {
    id: 'ankereffekt', cat: C, title: 'Ankereffekt', keys: 'ankereffekt anker kaufkurs referenz denkfehler',
    text: [
      'Beim Ankereffekt klammern wir uns an eine Zahl, die eigentlich keine Rolle mehr spielen sollte – etwa den eigenen Kaufkurs oder ein früheres Hoch. Die Aktie „muss“ wieder auf 100 $ steigen, weil sie dort schon einmal stand.',
      'Für die Entscheidung, eine Aktie zu halten, zählt aber nur, was du heute von ihren Aussichten hältst – nicht, was du einmal bezahlt hast.',
    ],
    ex: 'Eine Aktie fiel von 200 $ auf 80 $. Viele halten sie für „billig“, nur weil sie früher 200 $ gekostet hat.',
    easy: ['Beim Ankereffekt hängen wir an einer alten Zahl fest, zum Beispiel an unserem Kaufpreis.'],
    see: ['einstandskurs', 'sunk-cost', 'bestaetigungsfehler'],
  },
  {
    id: 'selbstueberschaetzung', cat: C, title: 'Selbstüberschätzung', keys: 'selbstueberschaetzung overconfidence zu viel handeln',
    text: [
      'Viele Anleger überschätzen ihr Wissen und ihre Fähigkeit, Kurse vorherzusagen. Sie handeln zu oft, streuen zu wenig und gehen zu hohe Risiken ein. Gewinne schreiben sie dem eigenen Können zu, Verluste dem Pech.',
      'Studien mit Daten echter Brokerkunden zeigen: Wer am häufigsten handelt, erzielt im Schnitt die schlechteste Rendite – vor allem wegen Kosten und schlechtem Timing.',
    ],
    ex: 'Nach drei Glückstreffern in Folge erhöht ein Anleger den Hebel auf 10× – und verliert beim nächsten Rücksetzer alles.',
    easy: ['Viele glauben, sie wissen genau, wohin die Kurse gehen. Meistens stimmt das nicht.'],
    see: ['market-timing', 'daytrading', 'hebel'],
  },
  {
    id: 'market-timing', cat: C, title: 'Market Timing', keys: 'market timing einstieg ausstieg zeitpunkt beste tage verpassen',
    text: [
      'Market Timing ist der Versuch, vor Kursrückgängen zu verkaufen und vor Anstiegen zu kaufen. Das klingt einfach, gelingt aber kaum jemandem dauerhaft – man muss zweimal richtig liegen: beim Aus- und beim Wiedereinstieg.',
      'Die besten Börsentage liegen oft mitten in Krisen, direkt nach den schlechtesten. Auswertungen zeigen: Wer über 20 Jahre nur die zehn besten Tage verpasste, hatte grob nur die Hälfte der Rendite.',
    ],
    ex: 'Wer im März 2020 aus Angst verkaufte, verpasste die schnelle Erholung – der S&P 500 stand im August schon wieder auf Rekordhoch.',
    easy: ['Den perfekten Zeitpunkt zum Kaufen und Verkaufen findet fast niemand. Dabeibleiben ist meist besser.'],
    see: ['buy-and-hold', 'rally', 'cost-average'],
  },
  {
    id: 'verlustmathematik', cat: C, title: 'Verluste aufholen', keys: 'verlust aufholen minus 50 plus 100 asymmetrie mathematik',
    text: [
      'Verluste und Gewinne sind nicht symmetrisch: Nach −10 % braucht man +11,1 %, um wieder auf dem alten Stand zu sein, nach −50 % schon +100 % und nach −90 % sogar +900 %.',
      'Deshalb sind große Verluste so gefährlich – und deshalb sind Hebelprodukte, die schnell tief ins Minus fallen können, so riskant. Streuung und angemessene Positionsgrößen begrenzen die Tiefe von Verlusten.',
    ],
    ex: '10.000 $ fallen um 50 % auf 5.000 $. Ein anschließendes Plus von 50 % bringt nur 7.500 $ – es fehlen noch 2.500 $.',
    easy: ['Nach einem Minus von 50 % brauchst du ein Plus von 100 %, um wieder auf null zu kommen.'],
    see: ['drawdown', 'volatilitaetsverlust', 'positionsgroesse'],
  },
  {
    id: 'gegenparteirisiko', cat: C, title: 'Gegenparteirisiko', keys: 'gegenparteirisiko kontrahentenrisiko ftx boerse pleite verwahrung',
    text: [
      'Das Gegenparteirisiko ist die Gefahr, dass der Partner eines Geschäfts – Broker, Börse, Bank – seine Pflichten nicht erfüllt, etwa weil er pleitegeht. Bei regulierten Brokern in der EU sind Wertpapiere im Depot davor weitgehend geschützt.',
      'Bei Kryptobörsen war das Risiko in der Vergangenheit real: Als die Börse FTX im November 2022 zusammenbrach, kamen Kunden lange nicht an ihr Geld.',
    ],
    ex: 'Wer seine Coins bei einer unregulierten Börse lässt, trägt das Risiko, dass diese Börse pleitegeht oder gehackt wird.',
    easy: ['Gegenparteirisiko heißt: Die Firma, bei der dein Geld liegt, könnte pleitegehen.'],
    see: ['cold-wallet', 'emittentenrisiko', 'einlagensicherung'],
  },
  {
    id: 'schwarzer-schwan', cat: C, title: 'Schwarzer Schwan', keys: 'schwarzer schwan black swan taleb extremereignis tail risk',
    text: [
      'Ein Schwarzer Schwan ist ein sehr seltenes, unvorhersehbares Ereignis mit gewaltigen Folgen, das im Nachhinein oft erklärbar wirkt. Den Begriff prägte Nassim Nicholas Taleb (2007).',
      'Beispiele sind die Terroranschläge vom 11. September 2001 oder die Finanzkrise 2008. Weil solche Ereignisse häufiger vorkommen, als statistische Modelle vermuten, sollte man nie so viel Risiko eingehen, dass ein einzelnes Ereignis alles zerstören kann.',
    ],
    ex: 'Wer mit hohem Hebel auf einen ruhigen Markt setzt, kann durch ein einziges unerwartetes Ereignis alles verlieren.',
    easy: ['Ein Schwarzer Schwan ist ein völlig überraschendes Ereignis, das die Börsen stark erschüttert.'],
    see: ['crash', 'standardabweichung', 'totalverlust'],
  },
  {
    id: 'anlagebetrug', cat: C, title: 'Anlagebetrug', keys: 'anlagebetrug betrug scam fake plattform finfluencer schneeballsystem',
    text: [
      'Typische Maschen sind gefälschte Trading-Plattformen, angebliche Berater in Messengern, Romance Scams, Schneeballsysteme und Werbung mit gefälschten Promi-Empfehlungen. Oft werden anfangs kleine Gewinne angezeigt, damit Opfer mehr einzahlen – auszahlen lässt sich dann nichts.',
      'Warnzeichen: garantierte hohe Renditen, Zeitdruck, Kontakt über soziale Netzwerke, Bitte um Fernzugriff auf den Computer oder um die Seed Phrase. Die BaFin veröffentlicht Warnungen vor unseriösen Anbietern.',
    ],
    ex: 'Eine Plattform verspricht 3 % Rendite pro Woche – das wären über 360 % im Jahr. Solche Versprechen sind immer unseriös.',
    easy: ['Bei Anlagebetrug werden hohe Gewinne versprochen – am Ende ist das Geld weg. Zu gut, um wahr zu sein, ist meistens falsch.'],
    see: ['bafin', 'pump-and-dump', 'seed-phrase'],
  },
  {
    id: 'pump-and-dump', cat: C, title: 'Pump and Dump', keys: 'pump and dump kursmanipulation hype betrug penny stocks',
    text: [
      'Bei „Pump and Dump“ kaufen Betrüger billig eine wenig gehandelte Aktie oder einen kleinen Coin, treiben den Kurs mit Werbung und Gerüchten nach oben („Pump“) und verkaufen dann an die angelockten Käufer („Dump“). Danach bricht der Kurs zusammen.',
      'Das ist Marktmanipulation und strafbar. Betroffen sind vor allem Penny Stocks und kleine Kryptowährungen, beworben über Chatgruppen, Newsletter oder soziale Netzwerke.',
    ],
    ex: 'In einer Chatgruppe heißt es: „Diese Aktie wird sich verzehnfachen!“ – die Initiatoren verkaufen, während die Mitglieder kaufen.',
    easy: ['Bei Pump and Dump treiben Betrüger einen Preis künstlich hoch und verkaufen dann. Die Käufer bleiben auf Verlusten sitzen.'],
    see: ['penny-stocks', 'anlagebetrug', 'rug-pull'],
  },
  {
    id: 'sunk-cost', cat: C, title: 'Sunk-Cost-Effekt', keys: 'sunk cost versunkene kosten festhalten verlust',
    text: [
      'Versunkene Kosten sind Ausgaben, die man nicht mehr zurückbekommt. Der Sunk-Cost-Effekt beschreibt, dass wir trotzdem an einer Entscheidung festhalten, weil wir schon so viel investiert haben – etwa an einer Aktie, die immer weiter fällt.',
      'Rational zählt nur die Zukunft: Würdest du die Aktie heute zu diesem Preis kaufen? Wenn nicht, spricht wenig dafür, sie nur wegen des früheren Einsatzes zu behalten.',
    ],
    ex: 'Du hast 5.000 $ in eine Aktie gesteckt, sie ist nur noch 1.500 $ wert. „Jetzt verkaufe ich auch nicht mehr“ ist der Sunk-Cost-Effekt.',
    easy: ['Man hält an etwas fest, nur weil man schon viel hineingesteckt hat – obwohl das nicht mehr zählt.'],
    see: ['ankereffekt', 'verlustaversion', 'dispositionseffekt'],
  },
  {
    id: 'dispositionseffekt', cat: C, title: 'Dispositionseffekt', keys: 'dispositionseffekt gewinne zu frueh verkaufen verluste laufen lassen',
    text: [
      'Der Dispositionseffekt beschreibt die Neigung, Gewinner zu früh zu verkaufen und Verlierer zu lange zu halten. Der Gewinn soll „gesichert“ werden, der Verlust soll nicht wahr werden.',
      'Auf Dauer bleibt so oft ein Depot voller Verlierer übrig. Eine alte Börsenregel sagt deshalb: „Gewinne laufen lassen, Verluste begrenzen“ – etwa mit einem Stop-Loss.',
    ],
    ex: 'Ein Anleger verkauft Apple nach +15 %, behält aber eine Aktie mit −40 %, „bis sie wieder steigt“.',
    easy: ['Viele verkaufen gute Aktien zu früh und behalten schlechte zu lange.'],
    see: ['verlustaversion', 'stop-loss', 'sunk-cost'],
  },
];
