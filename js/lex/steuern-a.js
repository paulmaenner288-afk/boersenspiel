// Lexikon: Steuern (Teil 1) – Abgeltungsteuer, Freibeträge, Verluste, Fonds, Krypto
const C = 'steuern';
export default [
  {
    id: 'abgeltungsteuer', cat: C, title: 'Abgeltungsteuer', keys: 'kapitalertragsteuer kapest 25 prozent 26,375 steuer gewinne aktien zinsen dividenden',
    text: [
      'Auf Kapitalerträge – Zinsen, Dividenden und Gewinne aus dem Verkauf von Aktien, Fonds oder Anleihen – zahlen Privatanleger in Deutschland pauschal 25 % Abgeltungsteuer (Kapitalertragsteuer) plus 5,5 % Solidaritätszuschlag darauf, zusammen 26,375 %. Mit Kirchensteuer sind es etwa 27,8 bis 28 %. Deutsche Banken ziehen die Steuer automatisch ab und führen sie ans Finanzamt ab.',
      'Besteuert wird nur der realisierte Gewinn, also erst beim Verkauf – nicht der Buchgewinn. Steuerfrei bleiben Erträge bis zum Sparerpauschbetrag. Im Spiel kannst du die Steuer unter Einstellungen → Spielregeln einschalten; sie wird dann bei jedem Verkauf abgezogen, Verluste werden verrechnet.',
    ],
    ex: 'Du verkaufst Aktien mit 2.000 € Gewinn, dein Freibetrag von 1.000 € ist schon verbraucht: 2.000 € × 26,375 % = 527,50 € Steuer.',
    easy: ['Wenn du mit Aktien Gewinn machst und verkaufst, bekommt der Staat etwa ein Viertel davon. Die Bank zieht das automatisch ab.'],
    see: ['sparerpauschbetrag', 'solidaritaetszuschlag', 'verlusttopf'],
  },
  {
    id: 'solidaritaetszuschlag', cat: C, title: 'Solidaritätszuschlag (Soli)', keys: 'soli zuschlag 5,5 prozent',
    text: [
      'Der Solidaritätszuschlag beträgt 5,5 % der Steuer – bei der Abgeltungsteuer also 5,5 % von 25 %, das sind 1,375 % des Gewinns. Für die meisten Lohnsteuerzahler ist der Soli seit 2021 weggefallen, auf Kapitalerträge wird er aber weiter erhoben.',
      'Wer so wenig verdient, dass er bei der Einkommensteuer keinen Soli zahlen müsste, kann ihn über die Steuererklärung (Günstigerprüfung) zurückbekommen.',
    ],
    ex: 'Bei 400 € Abgeltungsteuer kommen 22 € Soli dazu (5,5 % von 400 €).',
    easy: ['Der Soli ist ein kleiner Aufschlag auf die Steuer: 5,5 % der Steuer, nicht des Gewinns.'],
    see: ['abgeltungsteuer', 'guenstigerpruefung'],
  },
  {
    id: 'kirchensteuer', cat: C, title: 'Kirchensteuer auf Kapitalerträge', keys: 'kirchensteuer kist 8 9 prozent bayern baden wuerttemberg kistam',
    text: [
      'Kirchenmitglieder zahlen auf Kapitalerträge zusätzlich Kirchensteuer: 8 % der Abgeltungsteuer in Bayern und Baden-Württemberg, 9 % in den anderen Bundesländern. Weil sie als Sonderausgabe gilt, sinkt die Abgeltungsteuer dafür leicht. Insgesamt ergeben sich etwa 27,82 % (8 %) bzw. 27,99 % (9 %).',
      'Die Bank fragt die Religionszugehörigkeit automatisch beim Bundeszentralamt für Steuern ab und führt die Kirchensteuer gleich mit ab. Im Spiel kannst du die Kirchensteuer in den Spielregeln auswählen.',
    ],
    ex: '1.000 € steuerpflichtiger Gewinn in Hessen (9 %): rund 244,50 € Abgeltungsteuer, 13,45 € Soli und 22,00 € Kirchensteuer – zusammen 279,95 €.',
    easy: ['Wer in der Kirche ist, zahlt auf Gewinne etwas mehr Steuer – zusammen etwa 28 % statt 26,4 %.'],
    see: ['abgeltungsteuer', 'solidaritaetszuschlag'],
  },
  {
    id: 'sparerpauschbetrag', cat: C, title: 'Sparerpauschbetrag', keys: 'freibetrag 1000 2000 euro steuerfrei pauschbetrag sparerfreibetrag',
    text: [
      'Der Sparerpauschbetrag ist der jährliche Steuerfreibetrag für Kapitalerträge: 1.000 € für Alleinstehende, 2.000 € für Ehepaare und eingetragene Lebenspartner (seit 2023). Bis zu dieser Höhe bleiben Zinsen, Dividenden und Kursgewinne steuerfrei.',
      'Damit die Bank ihn berücksichtigt, brauchst du einen Freistellungsauftrag. Nicht genutzter Freibetrag verfällt am Jahresende – er lässt sich nicht ins nächste Jahr übertragen. Im Spiel wählst du 1.000 € oder 2.000 €.',
    ],
    ex: '1.300 € Gewinn im Jahr, 1.000 € Freibetrag: Nur 300 € werden besteuert – rund 79 € Steuer.',
    easy: ['Bis 1.000 € Gewinn im Jahr zahlst du keine Steuer. Für Ehepaare sind es 2.000 €.'],
    see: ['freistellungsauftrag', 'abgeltungsteuer', 'nv-bescheinigung'],
  },
  {
    id: 'freistellungsauftrag', cat: C, title: 'Freistellungsauftrag', keys: 'freistellung auftrag bank sparerpauschbetrag aufteilen',
    text: [
      'Mit einem Freistellungsauftrag sagst du deiner Bank, wie viel deines Sparerpauschbetrags sie berücksichtigen soll. Bis zu diesem Betrag zieht sie keine Abgeltungsteuer ab. Du kannst den Freibetrag auf mehrere Banken verteilen – insgesamt aber höchstens 1.000 € (Ehepaare 2.000 €).',
      'Ohne Freistellungsauftrag behält die Bank sofort Steuer ein; das Geld bekommst du dann nur über die Steuererklärung zurück. Den Auftrag kannst du meist online im Depot einrichten oder ändern.',
    ],
    ex: 'Du hast ein Tagesgeldkonto und ein Depot: 300 € Freistellung für die Tagesgeld-Bank, 700 € für den Broker.',
    easy: ['Ein Freistellungsauftrag sagt der Bank: „Bis zu diesem Betrag bitte keine Steuer abziehen.“'],
    see: ['sparerpauschbetrag', 'jahressteuerbescheinigung'],
  },
  {
    id: 'verlusttopf', cat: C, title: 'Verlustverrechnungstopf', keys: 'verlusttopf aktientopf sonstiger topf verlustverrechnung verluste verrechnen',
    text: [
      'Banken führen für jeden Kunden Verlustverrechnungstöpfe. Verluste aus Aktienverkäufen kommen in den Aktientopf und dürfen nur mit Gewinnen aus Aktienverkäufen verrechnet werden. Alle anderen Verluste (z. B. aus Fonds, ETFs, Anleihen oder Derivaten) kommen in den allgemeinen Topf und können mit allen Kapitalerträgen verrechnet werden.',
      'Die Bank verrechnet automatisch: Hast du schon Steuer gezahlt und machst danach Verlust, bekommst du Steuer zurück. Was am Jahresende übrig bleibt, wird ins nächste Jahr vorgetragen. Das Spiel rechnet genauso – mit Aktien-, Sonstigem und Krypto-Topf.',
    ],
    ex: 'Gewinn mit einem ETF: 800 €, Verlust mit einer Aktie: 500 €. Die Aktienverluste dürfen den ETF-Gewinn nicht mindern – sie bleiben im Aktientopf für spätere Aktiengewinne.',
    easy: ['Verluste werden mit Gewinnen verrechnet, damit du nur auf das Plus Steuern zahlst. Aktienverluste zählen aber nur gegen Aktiengewinne.'],
    see: ['verlustvortrag', 'abgeltungsteuer', 'realisierter-gewinn'],
  },
  {
    id: 'verlustvortrag', cat: C, title: 'Verlustvortrag', keys: 'vortrag verluste naechstes jahr verlustbescheinigung',
    text: [
      'Bleiben am Jahresende Verluste übrig, die nicht mit Gewinnen verrechnet werden konnten, trägt die Bank sie automatisch ins nächste Jahr vor. Dort mindern sie künftige Gewinne – zeitlich unbegrenzt.',
      'Wer Verluste mit Gewinnen bei einer anderen Bank verrechnen möchte, kann bis zum 15. Dezember eine Verlustbescheinigung beantragen und sie in der Steuererklärung angeben. Im Spiel wird der Verlustvortrag in der Steuerübersicht im Depot angezeigt.',
    ],
    ex: '2026 machst du 1.500 € Aktienverlust und keinen Gewinn. 2027 verdienst du 2.000 € mit Aktien – versteuert werden nur 500 € (minus Freibetrag).',
    easy: ['Verluste, die übrig bleiben, nimmst du ins nächste Jahr mit. Dann zahlst du später weniger Steuer.'],
    see: ['verlusttopf', 'sparerpauschbetrag'],
  },
  {
    id: 'teilfreistellung', cat: C, title: 'Teilfreistellung', keys: 'teilfreistellung 30 prozent aktienfonds etf steuerfrei mischfonds 15',
    text: [
      'Bei Fonds und ETFs ist ein Teil der Erträge steuerfrei, weil der Fonds selbst schon Steuern gezahlt hat: Bei Aktienfonds (mindestens 51 % Aktien) sind 30 % steuerfrei, bei Mischfonds (mindestens 25 % Aktien) 15 %. Für Anleihe-, Rohstoff- und Geldmarkt-ETFs gibt es keine Teilfreistellung.',
      'Im Spiel gilt die Teilfreistellung von 30 % für Aktien-ETFs; für Anleihe-, Rohstoff- und Krypto-ETFs nicht. Deshalb ist die Steuer auf ETF-Gewinne etwas niedriger als auf Aktiengewinne.',
    ],
    ex: '1.000 € Gewinn mit einem MSCI-World-ETF: Nur 700 € sind steuerpflichtig – das sind 184,63 € Steuer statt 263,75 €.',
    easy: ['Bei Aktien-ETFs ist ein knappes Drittel des Gewinns steuerfrei.'],
    see: ['abgeltungsteuer', 'etf', 'vorabpauschale'],
  },
  {
    id: 'vorabpauschale', cat: C, title: 'Vorabpauschale', keys: 'vorabpauschale thesaurierend basiszins jahresanfang steuer vorab',
    text: [
      'Thesaurierende Fonds schütten nichts aus. Damit trotzdem jedes Jahr ein Teil versteuert wird, gibt es die Vorabpauschale: Der Fondswert am Jahresanfang × Basiszins × 0,7 gilt als fiktiver Ertrag – höchstens so viel, wie der Fonds im Jahr tatsächlich gestiegen ist. Ausschüttungen werden abgezogen.',
      'Die Steuer darauf wird Anfang des Folgejahres fällig und beim späteren Verkauf angerechnet, man zahlt also nicht doppelt. Oft deckt der Freibetrag sie ab. Das Spiel simuliert die Vorabpauschale nicht.',
    ],
    ex: 'ETF-Wert am 1. Januar 10.000 €, Basiszins 2,53 % (Wert für 2025): 10.000 × 2,53 % × 0,7 = 177,10 € Vorabpauschale – davon sind bei Aktien-ETFs noch 30 % steuerfrei.',
    easy: ['Die Vorabpauschale ist eine kleine Steuer-Vorauszahlung auf ETFs, die nichts ausschütten. Beim Verkauf wird sie angerechnet.'],
    see: ['basiszins', 'ausschuettend-thesaurierend', 'teilfreistellung'],
  },
  {
    id: 'basiszins', cat: C, title: 'Basiszins', keys: 'basiszins bundesbank bmf vorabpauschale zins',
    text: [
      'Der Basiszins ist ein Zinssatz, den das Bundesfinanzministerium jedes Jahr Anfang Januar aus den Renditen langlaufender Bundesanleihen ableitet. Er ist die Grundlage für die Berechnung der Vorabpauschale bei Fonds.',
      'In den Jahren mit negativen Zinsen war der Basiszins null oder negativ – dann fiel keine Vorabpauschale an. Für 2024 lag er bei 2,29 %, für 2025 bei 2,53 %.',
    ],
    ex: 'Basiszins 2,53 %: Ein ETF mit 20.000 € Wert zu Jahresbeginn hat eine Vorabpauschale von bis zu 354,20 €.',
    easy: ['Der Basiszins ist eine Zahl vom Staat, mit der die Vorabpauschale auf ETFs berechnet wird.'],
    see: ['vorabpauschale', 'bundesanleihe'],
  },
  {
    id: 'krypto-steuer', cat: C, title: 'Krypto und Steuern', keys: 'krypto steuer bitcoin privates veraeusserungsgeschaeft paragraph 23 einkommensteuer persoenlicher steuersatz',
    text: [
      'Gewinne aus Kryptowährungen sind in Deutschland keine Kapitalerträge, sondern private Veräußerungsgeschäfte (§ 23 EStG). Verkaufst du innerhalb eines Jahres nach dem Kauf, zahlst du deinen persönlichen Einkommensteuersatz (14 bis 45 % plus Soli). Nach mehr als einem Jahr Haltedauer ist der Gewinn komplett steuerfrei.',
      'Es gilt eine Freigrenze von 1.000 € pro Jahr (seit 2024): Liegt der Gesamtgewinn darunter, ist er steuerfrei – erreicht er 1.000 €, ist alles steuerpflichtig. Verluste sind nur mit solchen Gewinnen verrechenbar. Das Spiel rechnet mit FIFO, einjähriger Haltefrist, Freigrenze und einem einstellbaren persönlichen Satz.',
    ],
    ex: 'Bitcoin im März gekauft, im Oktober mit 3.000 € Gewinn verkauft: Bei 30 % Steuersatz sind rund 900 € fällig. Erst im April des Folgejahres verkauft: steuerfrei.',
    easy: ['Bei Krypto gilt: Länger als ein Jahr behalten, dann ist der Gewinn steuerfrei. Vorher zahlst du deinen normalen Steuersatz.'],
    see: ['spekulationsfrist', 'freigrenze', 'fifo'],
  },
  {
    id: 'spekulationsfrist', cat: C, title: 'Spekulationsfrist (Haltefrist)', keys: 'haltefrist ein jahr spekulationsfrist steuerfrei krypto gold',
    text: [
      'Die Spekulationsfrist ist die Haltedauer, nach der Gewinne aus privaten Veräußerungsgeschäften steuerfrei sind: ein Jahr bei Kryptowährungen, physischem Gold und anderen Wertgegenständen, zehn Jahre bei Immobilien. Die Frist beginnt am Tag nach dem Kauf.',
      'Für Aktien, ETFs und Anleihen gibt es seit 2009 keine Spekulationsfrist mehr – dort gilt die Abgeltungsteuer unabhängig von der Haltedauer. Für Aktien, die vor 2009 gekauft wurden, gilt Bestandsschutz.',
    ],
    ex: 'Ether am 10. Mai 2025 gekauft: Ein Verkauf ab dem 11. Mai 2026 ist steuerfrei.',
    easy: ['Bei Krypto und Gold musst du ein Jahr warten, dann ist der Gewinn steuerfrei. Bei Aktien gibt es diese Regel nicht.'],
    see: ['krypto-steuer', 'abgeltungsteuer'],
  },
];
