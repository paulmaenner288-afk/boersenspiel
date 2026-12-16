// Lexikon: Steuern (Teil 2) – Regeln, Formulare, Altersvorsorge
const C = 'steuern';
export default [
  {
    id: 'freigrenze', cat: C, title: 'Freigrenze und Freibetrag', keys: 'freigrenze freibetrag unterschied 1000 krypto grenze',
    text: [
      'Ein Freibetrag wird immer abgezogen: Bei 1.000 € Sparerpauschbetrag und 1.200 € Gewinn werden nur 200 € besteuert. Eine Freigrenze funktioniert anders: Bleibt der Gewinn darunter, ist er steuerfrei – wird sie erreicht oder überschritten, ist der gesamte Gewinn steuerpflichtig.',
      'Für private Veräußerungsgeschäfte wie Krypto gilt seit 2024 eine Freigrenze von 1.000 € pro Jahr. Schon ein Euro mehr kann deshalb viel Steuer auslösen.',
    ],
    ex: 'Krypto-Gewinn 990 €: steuerfrei. Krypto-Gewinn 1.010 €: Die vollen 1.010 € werden mit dem persönlichen Steuersatz versteuert.',
    easy: ['Ein Freibetrag ist immer steuerfrei. Eine Freigrenze nur, solange du darunter bleibst – sonst zählt alles.'],
    see: ['krypto-steuer', 'sparerpauschbetrag'],
  },
  {
    id: 'fifo', cat: C, title: 'FIFO-Methode', keys: 'fifo first in first out reihenfolge kaeufe zuerst gekauft zuerst verkauft',
    text: [
      'FIFO steht für „First In, First Out“: Was zuerst gekauft wurde, gilt beim Verkauf als zuerst verkauft. Für Wertpapiere im Depot schreibt das Steuergesetz FIFO vor; auch bei Kryptowährungen wird es üblicherweise angewendet.',
      'FIFO bestimmt, welcher Kaufpreis für den Gewinn zählt und – bei Krypto – ob die Haltefrist von einem Jahr schon erfüllt ist. Das Spiel merkt sich jeden Kauf einzeln und rechnet beim Verkauf nach FIFO.',
    ],
    ex: 'Du kaufst 1 ETH für 2.000 $ und später 1 ETH für 3.000 $. Verkaufst du 1 ETH für 3.500 $, beträgt der Gewinn nach FIFO 1.500 $ (nicht 500 $).',
    easy: ['FIFO heißt: Was du zuerst gekauft hast, verkaufst du auch zuerst.'],
    see: ['krypto-steuer', 'einstandskurs'],
  },
  {
    id: 'quellensteuer', cat: C, title: 'Quellensteuer', keys: 'quellensteuer usa dividenden 15 30 prozent doppelbesteuerung dba anrechnung',
    text: [
      'Viele Länder behalten auf Dividenden direkt eine Steuer ein, bevor das Geld bei dir ankommt – die Quellensteuer. Die USA erheben grundsätzlich 30 %; mit dem Formular W-8BEN sinkt der Satz für Anleger aus Deutschland dank Doppelbesteuerungsabkommen auf 15 %.',
      'Diese 15 % werden auf die deutsche Abgeltungsteuer angerechnet, sodass in Deutschland nur noch etwa 10 % plus Soli anfallen. Mehr als 15 % kann man nur mühsam im Ausland zurückfordern.',
    ],
    ex: '100 $ Dividende von Coca-Cola: 15 $ US-Quellensteuer, in Deutschland noch rund 10,55 $ Steuer – es bleiben etwa 74,45 $.',
    easy: ['Quellensteuer ist Steuer, die das Land der Firma direkt von der Dividende abzieht. In Deutschland wird sie angerechnet.'],
    see: ['w-8ben', 'dividende', 'fondsdomizil'],
  },
  {
    id: 'w-8ben', cat: C, title: 'Formular W-8BEN', keys: 'w8ben w 8ben formular usa quellensteuer 15 prozent',
    text: [
      'Das W-8BEN ist ein Formular der US-Steuerbehörde. Damit bestätigst du, dass du nicht in den USA steuerpflichtig bist. Dein Broker leitet es weiter, und auf US-Dividenden werden statt 30 % nur 15 % Quellensteuer einbehalten.',
      'Bei den meisten deutschen Banken und Brokern wird es bei der Depoteröffnung digital ausgefüllt und gilt einige Jahre. Wer US-Aktien hält, sollte prüfen, ob es vorliegt.',
    ],
    ex: 'Ohne W-8BEN: 30 $ Quellensteuer auf 100 $ Dividende. Mit W-8BEN: 15 $.',
    easy: ['Mit dem W-8BEN zahlst du auf US-Dividenden nur halb so viel Quellensteuer.'],
    see: ['quellensteuer', 'dividende'],
  },
  {
    id: 'nv-bescheinigung', cat: C, title: 'Nichtveranlagungsbescheinigung', keys: 'nv bescheinigung nichtveranlagung geringes einkommen schueler studenten kinder',
    text: [
      'Wer insgesamt so wenig verdient, dass keine Einkommensteuer anfällt – etwa Kinder, Schüler, Studierende oder Rentner mit kleiner Rente –, kann beim Finanzamt eine Nichtveranlagungsbescheinigung (NV-Bescheinigung) beantragen. Legt man sie der Bank vor, zieht sie gar keine Abgeltungsteuer ab, auch über den Sparerpauschbetrag hinaus.',
      'Die Bescheinigung gilt höchstens drei Jahre. Ändert sich das Einkommen, muss man das dem Finanzamt melden.',
    ],
    ex: 'Ein Kind hat 3.000 € Kapitalerträge im Jahr aus seinem Kinderdepot. Mit NV-Bescheinigung bleiben sie steuerfrei, weil sein Einkommen unter dem Grundfreibetrag liegt.',
    easy: ['Mit einer NV-Bescheinigung zahlst du keine Steuer auf Zinsen und Gewinne, wenn du insgesamt wenig verdienst.'],
    see: ['sparerpauschbetrag', 'kinderdepot'],
  },
  {
    id: 'guenstigerpruefung', cat: C, title: 'Günstigerprüfung', keys: 'guenstigerpruefung persoenlicher steuersatz unter 25 prozent steuererklaerung zulage sonderausgaben',
    text: [
      'Bei der Günstigerprüfung rechnet das Finanzamt aus, welche Variante für dich besser ist. Bei Kapitalerträgen: Liegt dein persönlicher Steuersatz unter 25 %, kannst du in der Steuererklärung beantragen, dass deine Kapitalerträge mit diesem niedrigeren Satz besteuert werden.',
      'Auch bei der Altersvorsorge gibt es eine Günstigerprüfung: Das Finanzamt prüft, ob der Sonderausgabenabzug der Beiträge mehr bringt als die staatlichen Zulagen – und gewährt dann die Differenz.',
    ],
    ex: 'Eine Studentin mit 15 % persönlichem Steuersatz zahlt auf Kapitalerträge über die Steuererklärung 15 % statt 25 %.',
    easy: ['Bei der Günstigerprüfung sucht das Finanzamt für dich die günstigere Rechnung aus.'],
    see: ['abgeltungsteuer', 'sonderausgaben', 'anlage-kap'],
  },
  {
    id: 'jahressteuerbescheinigung', cat: C, title: 'Jahressteuerbescheinigung', keys: 'steuerbescheinigung bank jahresende erträge abgeführte steuer',
    text: [
      'Nach Ende eines Jahres stellt jede Bank eine Jahressteuerbescheinigung aus. Darin stehen alle Kapitalerträge, verrechnete Verluste, der genutzte Freistellungsauftrag und die abgeführten Steuern.',
      'Die Bescheinigung brauchst du, wenn du Kapitalerträge in der Steuererklärung angibst – etwa für die Günstigerprüfung oder um Verluste zwischen Banken zu verrechnen. Die Steuerübersicht im Depot des Spiels zeigt dir ähnliche Werte für jedes Spieljahr.',
    ],
    ex: 'In der Bescheinigung steht: Kapitalerträge 1.800 €, Freistellungsauftrag 1.000 €, Abgeltungsteuer 200 €, Soli 11 €.',
    easy: ['Die Jahressteuerbescheinigung ist eine Übersicht von der Bank: Wie viel hast du verdient, wie viel Steuer wurde bezahlt.'],
    see: ['anlage-kap', 'freistellungsauftrag'],
  },
  {
    id: 'anlage-kap', cat: C, title: 'Anlage KAP', keys: 'anlage kap steuererklaerung kapitalertraege formular elster',
    text: [
      'Die Anlage KAP ist das Formular in der Steuererklärung für Kapitalerträge. Bei deutschen Banken ist die Steuer meist schon abgegolten, die Anlage ist dann freiwillig. Sie lohnt sich etwa, um Freibeträge nachträglich zu nutzen, Verluste zwischen Banken zu verrechnen oder die Günstigerprüfung zu beantragen.',
      'Pflicht ist sie, wenn Erträge ohne Steuerabzug anfallen, zum Beispiel bei ausländischen Brokern.',
    ],
    ex: 'Du hast den Freistellungsauftrag vergessen und 150 € Steuer bezahlt. Über die Anlage KAP holst du sie zurück.',
    easy: ['In der Anlage KAP trägst du in der Steuererklärung Zinsen und Gewinne ein – oft, um Geld zurückzubekommen.'],
    see: ['jahressteuerbescheinigung', 'guenstigerpruefung'],
  },
  {
    id: 'kapitalertraege', cat: C, title: 'Kapitalerträge', keys: 'kapitalertraege einkuenfte aus kapitalvermoegen zinsen dividenden kursgewinne',
    text: [
      'Kapitalerträge sind Einkünfte aus Geldanlagen: Zinsen, Dividenden, Ausschüttungen von Fonds, die Vorabpauschale sowie Gewinne aus dem Verkauf von Aktien, Fonds, Anleihen und Derivaten. Sie unterliegen der Abgeltungsteuer.',
      'Keine Kapitalerträge im steuerlichen Sinn sind Gewinne aus Kryptowährungen, Gold oder Immobilien – sie gelten als private Veräußerungsgeschäfte mit eigenen Regeln.',
    ],
    ex: 'Dividende von Apple, Zinsen vom Tagesgeld und der Gewinn aus einem ETF-Verkauf sind Kapitalerträge. Der Gewinn mit Bitcoin nicht.',
    easy: ['Kapitalerträge ist alles, was dein Geld dir einbringt: Zinsen, Dividenden und Gewinne aus Aktien oder Fonds.'],
    see: ['abgeltungsteuer', 'krypto-steuer'],
  },
  {
    id: 'steuerstundung', cat: C, title: 'Steuerstundungseffekt', keys: 'steuerstundung aufschub zinseszins thesaurierend halten nicht verkaufen',
    text: [
      'Weil Kursgewinne erst beim Verkauf versteuert werden, arbeitet das Geld, das sonst an das Finanzamt ginge, bis dahin weiter – inklusive Zinseszins. Das nennt man Steuerstundungseffekt.',
      'Wer häufig verkauft und neu kauft, verliert diesen Vorteil, weil er jedes Mal Steuer zahlt. Langfristiges Halten ist deshalb auch steuerlich günstig.',
    ],
    ex: 'Zwei Anleger mit 7 % Rendite pro Jahr: Der eine verkauft jedes Jahr und versteuert den Gewinn, der andere hält 30 Jahre. Am Ende hat der Halter nach Steuern deutlich mehr.',
    easy: ['Wenn du nicht verkaufst, zahlst du noch keine Steuer – und das Geld wächst so lange weiter.'],
    see: ['buy-and-hold', 'zinseszins', 'abgeltungsteuer'],
  },
  {
    id: 'sonderausgaben', cat: C, title: 'Sonderausgabenabzug', keys: 'sonderausgaben absetzen altersvorsorge steuer sparen beitraege',
    text: [
      'Sonderausgaben sind bestimmte private Ausgaben, die man von der Steuer absetzen kann – etwa Beiträge zur Altersvorsorge, Kirchensteuer oder Spenden. Sie mindern das zu versteuernde Einkommen.',
      'Beiträge zur geförderten privaten Altersvorsorge (Riester, ab 2027 das Altersvorsorgedepot) können bis zu einer Höchstgrenze als Sonderausgaben abgezogen werden. Das Finanzamt prüft, ob das mehr bringt als die Zulagen.',
    ],
    ex: 'Wer 1.800 € im Jahr ins Altersvorsorgedepot zahlt und einen hohen Steuersatz hat, spart über den Sonderausgabenabzug unter Umständen mehr als die Grundzulage.',
    easy: ['Sonderausgaben sind Kosten, die du von der Steuer abziehen darfst – zum Beispiel Beiträge zur Altersvorsorge.'],
    see: ['guenstigerpruefung', 'altersvorsorgedepot', 'nachgelagerte-besteuerung'],
  },
  {
    id: 'nachgelagerte-besteuerung', cat: C, title: 'Nachgelagerte Besteuerung', keys: 'nachgelagert besteuerung rente alter auszahlung steuer spaeter',
    text: [
      'Bei der nachgelagerten Besteuerung bleiben Beiträge in der Ansparphase steuerlich begünstigt, dafür werden die Auszahlungen im Alter versteuert. So funktionieren die gesetzliche Rente, Rürup, Riester und das neue Altersvorsorgedepot.',
      'Der Vorteil: Im Ruhestand ist das Einkommen meist niedriger, also auch der Steuersatz. Zudem wachsen die Erträge während der Sparphase ohne laufenden Steuerabzug.',
    ],
    ex: 'Heute wirken Beiträge zur Altersvorsorge bei 35 % Grenzsteuersatz steuersenkend – im Alter wird die Auszahlung vielleicht nur mit 20 % besteuert.',
    easy: ['Jetzt sparen und weniger Steuer zahlen – später im Alter wird die Auszahlung versteuert.'],
    see: ['sonderausgaben', 'altersvorsorgedepot', 'gesetzliche-rente'],
  },
  {
    id: 'termingeschaeft', cat: C, title: 'Termingeschäfte und Steuer', keys: 'termingeschaefte steuer derivate cfd optionen verluste 20000 jahressteuergesetz 2024',
    text: [
      'Gewinne aus Termingeschäften wie Optionen, Futures und CFDs sind Kapitalerträge und unterliegen der Abgeltungsteuer. Verluste daraus kommen in den allgemeinen Verlusttopf.',
      'Von 2021 bis 2024 durften Verluste aus Termingeschäften nur bis 20.000 € pro Jahr verrechnet werden. Diese Grenze wurde mit dem Jahressteuergesetz 2024 abgeschafft – auch rückwirkend für offene Fälle. Im Spiel werden Hebel- und Short-Positionen ebenso im allgemeinen Topf versteuert.',
    ],
    ex: 'Gewinn mit einem CFD auf Gold: 3.000 €, Verlust mit einer Anleihe: 1.000 €. Versteuert werden 2.000 € (vor Freibetrag).',
    easy: ['Gewinne mit Hebelprodukten werden wie andere Börsengewinne versteuert. Verluste darfst du gegenrechnen.'],
    see: ['verlusttopf', 'cfd', 'derivat'],
  },
];
