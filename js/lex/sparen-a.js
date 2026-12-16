// Lexikon: Sparen & Vorsorge (Teil 1) – Altersvorsorge. Stand: Dezember 2026
const C = 'sparen';
export default [
  {
    id: 'altersvorsorgedepot', cat: C, title: 'Altersvorsorgedepot', keys: 'altersvorsorgedepot reform 2027 riester nachfolger gefoerdert zulage etf depot altersvorsorgereformgesetz',
    text: [
      'Das Altersvorsorgedepot ist eine neue, staatlich geförderte private Altersvorsorge. Grundlage ist das Altersvorsorgereformgesetz: vom Bundestag am 27. März 2026 beschlossen, vom Bundesrat am 8. Mai 2026 gebilligt, verkündet im Bundesgesetzblatt (2026 I Nr. 156). Die neuen Regeln gelten ab dem 1. Januar 2027. Man spart in Fonds und ETFs, ohne teure Beitragsgarantie, und bekommt Zulagen vom Staat.',
      'Gefördert werden Eigenbeiträge bis 1.800 € im Jahr: 50 % Grundzulage auf die ersten 360 €, 25 % auf den Rest – höchstens 540 €. Dazu kommen bis zu 300 € Kinderzulage je Kind. Erträge bleiben in der Sparphase steuerfrei, besteuert wird die Auszahlung im Alter. Einige Details (z. B. Mindestbeitrag, Anlageregeln) nennen bisher nur einzelne Quellen – den Stand mit Quellen findest du im Reiter „ETF & Sparplan“.',
    ],
    ex: '150 € im Monat (1.800 € im Jahr) bringen 540 € Grundzulage. Mit einem Kind kommen bis zu 300 € dazu – zusammen 840 € pro Jahr vom Staat.',
    easy: ['Das Altersvorsorgedepot ist ab 2027 ein Sparplan für die Rente, bei dem der Staat Geld dazulegt – bis zu 540 € im Jahr, mit Kindern mehr.'],
    see: ['grundzulage', 'standardprodukt', 'riester'],
  },
  {
    id: 'grundzulage', cat: C, title: 'Grundzulage', keys: 'grundzulage 540 euro zulage staat 50 prozent 25 prozent altersvorsorgedepot',
    text: [
      'Die Grundzulage ist der staatliche Zuschuss zum Altersvorsorgedepot (ab 2027): 50 Cent je eingezahltem Euro auf die ersten 360 € Eigenbeitrag im Jahr und 25 Cent je Euro auf den Teil von 360,01 € bis 1.800 €. Das ergibt höchstens 540 € im Jahr.',
      'Laut Finanztip gibt es Zulagen nur bei mindestens 120 € Eigenbeitrag im Jahr. Der ursprüngliche Regierungsentwurf sah noch eine niedrigere Förderung vor (30 % bis 1.200 €) – maßgeblich ist die beschlossene Fassung.',
    ],
    ex: '50 € im Monat = 600 € im Jahr: 180 € (50 % von 360 €) + 60 € (25 % von 240 €) = 240 € Grundzulage.',
    easy: ['Die Grundzulage ist Geld vom Staat für deine Altersvorsorge: Für die ersten 360 € im Jahr gibt es die Hälfte dazu, danach ein Viertel.'],
    see: ['altersvorsorgedepot', 'kinderzulage', 'berufseinsteigerbonus'],
  },
  {
    id: 'kinderzulage', cat: C, title: 'Kinderzulage', keys: 'kinderzulage kind 300 euro altersvorsorge riester',
    text: [
      'Beim Altersvorsorgedepot (ab 2027) gibt es für jedes Kind mit Kindergeldanspruch eine Kinderzulage: 1 € je eingezahltem Euro, höchstens 300 € pro Kind und Jahr. Sie geht an den Elternteil, dem das Kindergeld zugeordnet ist.',
      'Bei Riester gab es schon eine Kinderzulage (300 € für ab 2008 geborene Kinder) – allerdings nur bei Zahlung des vollen Mindesteigenbeitrags.',
    ],
    ex: 'Eine Mutter mit zwei Kindern zahlt 1.800 € im Jahr ein: 540 € Grundzulage + 600 € Kinderzulage = 1.140 € vom Staat.',
    easy: ['Für jedes Kind legt der Staat bis zu 300 € im Jahr in deine Altersvorsorge dazu.'],
    see: ['grundzulage', 'altersvorsorgedepot'],
  },
  {
    id: 'standardprodukt', cat: C, title: 'Standardprodukt (Altersvorsorge)', keys: 'standardprodukt standarddepot kostendeckel 1 prozent zwei fonds digital',
    text: [
      'Das Standardprodukt ist eine einfache Variante des Altersvorsorgedepots: ein digitales Depot mit zwei vorausgewählten Fonds und gedeckelten Kosten von höchstens 1 % pro Jahr (im Regierungsentwurf noch 1,5 %). Jeder Anbieter muss es anbieten oder an einen Partner verweisen.',
      'Es richtet sich an Menschen, die sich nicht selbst um die Auswahl kümmern wollen. Ein zusätzliches staatlich organisiertes Angebot ist vorgesehen; wie und wann es umgesetzt wird, ist noch offen (Stand Dezember 2026).',
    ],
    ex: 'Statt selbst ETFs auszusuchen, wählst du beim Anbieter das Standardprodukt – die Kosten dürfen 1 % pro Jahr nicht übersteigen.',
    easy: ['Das Standardprodukt ist die bequeme Version: fertig zusammengestellt und mit begrenzten Kosten.'],
    see: ['altersvorsorgedepot', 'ter', 'garantieprodukt'],
  },
  {
    id: 'garantieprodukt', cat: C, title: 'Beitragsgarantie', keys: 'garantie beitragsgarantie 80 100 prozent garantieprodukt riester sicherheit',
    text: [
      'Bei Produkten mit Beitragsgarantie sind zu Rentenbeginn mindestens die eingezahlten Beiträge (oder ein Teil davon) sicher. Riester-Verträge mussten 100 % garantieren. Weil das Geld dafür überwiegend sicher und zinsarm angelegt werden muss, bleibt wenig Platz für Aktien – die Rendite sinkt.',
      'Beim neuen Altersvorsorgedepot ist die Garantie freiwillig: Neben dem Depot ohne Garantie gibt es Produkte mit 80 % oder 100 % Garantie. Für lange Laufzeiten ist eine Garantie meist teuer bezahlte Sicherheit.',
    ],
    ex: 'Wer 30 Jahre 100 € im Monat einzahlt, hat mit 100 % Garantie zu Rentenbeginn mindestens 36.000 € – auch nach einem Crash. Ohne Garantie kann es viel mehr sein, aber auch weniger.',
    easy: ['Eine Garantie verspricht, dass du mindestens deine Einzahlungen zurückbekommst. Dafür wächst das Geld meist langsamer.'],
    see: ['altersvorsorgedepot', 'riester'],
  },
  {
    id: 'riester', cat: C, title: 'Riester-Rente', keys: 'riester rente zulage 175 vertrag kuendigen ruhen lassen bestandsschutz',
    text: [
      'Die Riester-Rente gibt es seit 2002. Wer den Mindesteigenbeitrag (4 % des Vorjahreseinkommens minus Zulagen) zahlt, bekommt 175 € Grundzulage und Kinderzulagen. Wegen der Pflicht zur 100-%-Beitragsgarantie und hoher Kosten waren viele Verträge wenig rentabel.',
      'Mit dem Altersvorsorgedepot ab 2027 wird die Förderung neu geordnet. Bestehende Riester-Verträge haben Bestandsschutz; ein Wechsel in die neue Förderung soll möglich sein. Kündigen ist meist ungünstig, weil Zulagen und Steuervorteile zurückgezahlt werden müssen. Ob nach 2026 noch neue Riester-Verträge abgeschlossen werden können, geben die Quellen unterschiedlich an.',
    ],
    ex: 'Statt zu kündigen kann man einen teuren Riester-Vertrag beitragsfrei ruhen lassen – das Geld bleibt gefördert.',
    easy: ['Riester ist eine ältere staatlich geförderte Rente. Bestehende Verträge laufen weiter; vorschnell kündigen kostet oft Geld.'],
    see: ['altersvorsorgedepot', 'garantieprodukt', 'ruerup'],
  },
  {
    id: 'ruerup', cat: C, title: 'Rürup-Rente (Basisrente)', keys: 'ruerup basisrente selbststaendige steuer absetzen sonderausgaben',
    text: [
      'Die Rürup- oder Basisrente gibt es seit 2005, gedacht vor allem für Selbstständige und Gutverdiener. Beiträge können bis zu einem hohen Höchstbetrag als Sonderausgaben abgesetzt werden – seit 2023 zu 100 %.',
      'Dafür ist sie unflexibel: Auszahlung nur als lebenslange Rente, keine Kapitalauszahlung, nicht vererbbar (außer mit vereinbartem Hinterbliebenenschutz), nicht kündbar. Die Rente wird im Alter versteuert.',
    ],
    ex: 'Eine Selbstständige mit 42 % Grenzsteuersatz zahlt 10.000 € ein und spart dadurch in diesem Jahr rund 4.200 € Steuern.',
    easy: ['Die Rürup-Rente spart jetzt viel Steuer, ist aber starr: Das Geld kommt nur als monatliche Rente zurück.'],
    see: ['nachgelagerte-besteuerung', 'sonderausgaben', 'riester'],
  },
  {
    id: 'fruehstart-rente', cat: C, title: 'Frühstart-Rente', keys: 'fruehstart rente kinder 10 euro monat 6 bis 18 jahre staat depot',
    text: [
      'Die Frühstart-Rente ist ein geplantes Vorhaben der Bundesregierung: Laut Koalitionsvertrag 2025 soll der Staat für jedes Kind von 6 bis 18 Jahren, das in Deutschland eine Bildungseinrichtung besucht, 10 € im Monat in ein kapitalgedecktes Altersvorsorgedepot einzahlen. Das Geld soll bis zum Rentenalter angelegt bleiben.',
      'Sie ist ein eigenes Gesetz, getrennt vom Altersvorsorgereformgesetz. Stand Dezember 2026 meldet eine Ratgeberseite einen Bundestagsbeschluss im Oktober 2026; verkündet und in Kraft war sie noch nicht. Details können sich ändern.',
    ],
    ex: '12 Jahre × 120 € = 1.440 € Einzahlung. Bei 6 % Rendite pro Jahr könnten daraus bis zum 67. Lebensjahr rund 36.000 € werden – reines Rechenbeispiel ohne Garantie.',
    easy: ['Mit der Frühstart-Rente will der Staat für Kinder jeden Monat 10 € fürs Alter anlegen. Sie ist geplant, aber noch nicht in Kraft.'],
    see: ['altersvorsorgedepot', 'zinseszins', 'kinderdepot'],
  },
  {
    id: 'gesetzliche-rente', cat: C, title: 'Gesetzliche Rente', keys: 'gesetzliche rente drv rentenversicherung umlageverfahren rentenniveau',
    text: [
      'Die gesetzliche Rentenversicherung funktioniert im Umlageverfahren: Die Beiträge der Arbeitnehmer und Arbeitgeber von heute zahlen die Renten von heute. Arbeitnehmer und Arbeitgeber teilen sich den Beitrag, zusammen knapp ein Fünftel des Bruttolohns.',
      'Weil es künftig mehr Rentner und weniger Beitragszahler gibt, reicht die gesetzliche Rente oft nicht für den gewohnten Lebensstandard. Das Rentenniveau – eine Standardrente im Verhältnis zum Durchschnittslohn – liegt bei rund 48 %. Private Vorsorge wird deshalb wichtiger.',
    ],
    ex: 'Wer im Berufsleben 3.000 € brutto verdient, kann mit einer gesetzlichen Rente von deutlich unter 1.500 € brutto rechnen – je nach Versicherungsjahren.',
    easy: ['Die gesetzliche Rente bezahlen die Arbeitenden von heute. Sie reicht oft nicht ganz – deshalb lohnt es sich, zusätzlich zu sparen.'],
    see: ['rentenluecke', 'bav', 'altersvorsorgedepot'],
  },
  {
    id: 'rentenluecke', cat: C, title: 'Rentenlücke', keys: 'rentenluecke versorgungsluecke ruhestand alter geld fehlt',
    text: [
      'Die Rentenlücke ist der Unterschied zwischen dem Geld, das du im Ruhestand brauchst, und dem, was du aus der gesetzlichen Rente bekommst. Faustregel: Man braucht etwa 70 bis 80 % des letzten Nettoeinkommens.',
      'Die Rentenlücke lässt sich mit privater Vorsorge schließen: ETF-Sparplan, betriebliche Altersvorsorge oder das Altersvorsorgedepot. Je früher man anfängt, desto kleiner die nötige Monatsrate – dank Zinseszins.',
    ],
    ex: 'Du brauchst im Alter 2.000 € netto, die Rente bringt 1.400 €: Die Lücke beträgt 600 € im Monat.',
    easy: ['Die Rentenlücke ist das Geld, das dir im Alter fehlt, wenn du nur die gesetzliche Rente hast.'],
    see: ['gesetzliche-rente', 'entnahmeplan', 'sparplan'],
  },
  {
    id: 'bav', cat: C, title: 'Betriebliche Altersvorsorge', keys: 'bav betriebsrente entgeltumwandlung arbeitgeber zuschuss 15 prozent',
    text: [
      'Bei der betrieblichen Altersvorsorge (bAV) zahlst du einen Teil deines Bruttolohns in eine Betriebsrente ein (Entgeltumwandlung). Der Betrag ist bis zu einer Grenze steuer- und sozialabgabenfrei, und der Arbeitgeber muss in der Regel 15 % dazulegen, wenn er dadurch Sozialabgaben spart.',
      'Im Alter wird die Betriebsrente versteuert und meist auch mit Kranken- und Pflegeversicherung belegt. Ob sie sich lohnt, hängt stark vom Arbeitgeberzuschuss und den Kosten des Vertrags ab.',
    ],
    ex: '100 € brutto Entgeltumwandlung kosten netto oft nur etwa 50 bis 60 €. Mit 15 € Arbeitgeberzuschuss fließen 115 € in die Vorsorge.',
    easy: ['Bei der Betriebsrente sparst du über deinen Arbeitgeber fürs Alter – oft legt er etwas dazu.'],
    see: ['gesetzliche-rente', 'vwl', 'nachgelagerte-besteuerung'],
  },
  {
    id: 'vwl', cat: C, title: 'Vermögenswirksame Leistungen', keys: 'vwl vermoegenswirksame leistungen arbeitgeber 40 euro arbeitnehmersparzulage',
    text: [
      'Vermögenswirksame Leistungen (VL oder VWL) sind ein Zuschuss des Arbeitgebers zum Sparen, meist bis zu 40 € im Monat – je nach Arbeits- oder Tarifvertrag. Das Geld muss in bestimmte Verträge fließen, etwa einen Fonds- oder ETF-Sparplan oder einen Bausparvertrag.',
      'Unter bestimmten Einkommensgrenzen gibt der Staat zusätzlich die Arbeitnehmer-Sparzulage. Wer VL vom Arbeitgeber bekommen kann, sollte sie nutzen – sonst verschenkt man Geld.',
    ],
    ex: 'Dein Arbeitgeber zahlt 40 € VL im Monat in einen ETF-Sparplan: Das sind 480 € im Jahr geschenkt.',
    easy: ['VL ist Geld vom Arbeitgeber, das du ansparen musst – zum Beispiel in einen ETF-Sparplan.'],
    see: ['sparplan', 'bav', 'bausparvertrag'],
  },
  {
    id: 'berufseinsteigerbonus', cat: C, title: 'Berufseinsteiger-Bonus', keys: 'berufseinsteigerbonus 200 euro unter 25 altersvorsorgedepot bonus',
    text: [
      'Laut Finanztip gibt es beim Altersvorsorgedepot einen einmaligen Bonus von 200 €, wenn der Vertrag vor dem 25. Geburtstag abgeschlossen wird. Riester kannte einen ähnlichen Bonus.',
      'Diese Angabe stammt bisher nur aus einer Ratgeberquelle (Stand Dezember 2026) und wird von den amtlichen Seiten, die wir ausgewertet haben, nicht genannt. Vor einer Entscheidung bitte beim Anbieter oder der Deutschen Rentenversicherung prüfen.',
    ],
    ex: 'Eine 22-Jährige eröffnet 2027 ein Altersvorsorgedepot und bekommt – sofern die Regel so gilt – einmalig 200 € zusätzlich zur Grundzulage.',
    easy: ['Junge Leute unter 25 sollen beim Start einmal 200 € extra bekommen. Das ist aber noch nicht sicher bestätigt.'],
    see: ['grundzulage', 'altersvorsorgedepot'],
  },
];
