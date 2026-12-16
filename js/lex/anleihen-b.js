// Lexikon: Anleihen & Zinsen (Teil 2) – Notenbanken und Zinsbegriffe
const C = 'anleihen';
export default [
  {
    id: 'leitzins', cat: C, title: 'Leitzins', keys: 'leitzins zinsentscheid zinserhoehung zinssenkung notenbank einlagesatz fed funds',
    text: [
      'Der Leitzins ist der Zinssatz, zu dem sich Banken bei der Zentralbank Geld leihen oder dort anlegen. Über ihn steuert die Zentralbank das Zinsniveau einer Volkswirtschaft. Im Euroraum ist heute vor allem der Einlagesatz der EZB maßgeblich, in den USA der Zielkorridor für die Fed Funds Rate.',
      'Erhöht die Zentralbank den Leitzins, werden Kredite teurer und Sparen attraktiver – das bremst die Inflation, belastet aber oft die Börsen. Senkt sie ihn, ist es umgekehrt. Zinsentscheide gehören zu den wichtigsten Terminen an den Märkten.',
    ],
    ex: 'Die EZB erhöhte die Zinsen ab Juli 2022 in schnellen Schritten, um die hohe Inflation zu bremsen. Ab Juni 2024 senkte sie sie wieder.',
    easy: ['Der Leitzins ist der wichtigste Zins eines Landes. Steigt er, werden Kredite teurer und Sparen lohnt sich mehr.'],
    see: ['ezb', 'fed', 'geldpolitik'],
  },
  {
    id: 'ezb', cat: C, title: 'Europäische Zentralbank (EZB)', keys: 'ezb ecb europaeische zentralbank frankfurt euro lagarde',
    text: [
      'Die Europäische Zentralbank mit Sitz in Frankfurt am Main ist die Notenbank für alle Länder, die den Euro als Währung haben. Ihr wichtigstes Ziel ist Preisstabilität – eine Inflation von 2 % auf mittlere Sicht.',
      'Der EZB-Rat entscheidet etwa alle sechs Wochen über die Leitzinsen. Daneben kann die EZB Anleihen kaufen, um die Zinsen zu drücken (Anleihekäufe, „Quantitative Easing“).',
    ],
    ex: 'Liegt die Inflation im Euroraum deutlich über 2 %, wird die EZB die Zinsen eher erhöhen oder hoch halten.',
    easy: ['Die EZB ist die Bank der Banken für den Euro. Sie sorgt dafür, dass die Preise stabil bleiben.'],
    see: ['leitzins', 'fed', 'quantitative-easing'],
  },
  {
    id: 'fed', cat: C, title: 'Federal Reserve (Fed)', keys: 'fed federal reserve us notenbank fomc powell zinsentscheid',
    text: [
      'Die Federal Reserve ist die Zentralbank der USA, gegründet 1913. Sie hat zwei Ziele: stabile Preise (rund 2 % Inflation) und maximale Beschäftigung. Der Offenmarktausschuss (FOMC) trifft sich achtmal im Jahr und legt den Zielkorridor für die Fed Funds Rate fest.',
      'Weil der US-Dollar die wichtigste Währung der Welt ist, bewegen Fed-Entscheidungen Börsen weltweit. Schon Andeutungen über künftige Zinsschritte können Kurse stark schwanken lassen.',
    ],
    ex: 'Am Abend eines Fed-Zinsentscheids (20:00 Uhr deutscher Zeit) schwanken US-Aktien und Bitcoin oft besonders stark.',
    easy: ['Die Fed ist die Zentralbank der USA. Ihre Zinsentscheidungen bewegen die Börsen auf der ganzen Welt.'],
    see: ['leitzins', 'ezb', 'treasuries'],
  },
  {
    id: 'zinskurve', cat: C, title: 'Zinskurve', keys: 'zinskurve zinsstrukturkurve invertiert inverse kurve rezession 2 jahre 10 jahre',
    text: [
      'Die Zinskurve zeigt die Renditen von Anleihen eines Schuldners über verschiedene Laufzeiten. Normalerweise steigt sie an: Wer sein Geld länger verleiht, verlangt mehr Zins.',
      'Liegen kurze Zinsen über langen, ist die Kurve invertiert. In den USA ging eine invertierte Kurve vielen Rezessionen voraus – allerdings nicht immer: Von 2022 bis 2024 war sie lange invertiert, ohne dass direkt eine Rezession folgte.',
    ],
    ex: '2-jährige US-Anleihe 4,5 %, 10-jährige 4,0 %: Die Kurve ist invertiert.',
    easy: ['Die Zinskurve zeigt, wie viel Zins es für kurze und lange Kredite gibt. Ist sie „verkehrt herum“, gilt das als Warnzeichen.'],
    see: ['treasuries', 'rezession', 'laufzeit'],
  },
  {
    id: 'inflationsanleihe', cat: C, title: 'Inflationsgeschützte Anleihe', keys: 'inflationsanleihe tips inflation linked inflationsindexiert',
    text: [
      'Bei inflationsgeschützten Anleihen wird der Nennwert regelmäßig an die Inflation angepasst. Steigen die Preise, steigen auch Rückzahlung und Zinszahlungen. In den USA heißen sie TIPS (Treasury Inflation-Protected Securities).',
      'Sie schützen vor überraschend hoher Inflation, bringen aber einen niedrigeren festen Zins. Bei steigenden Realzinsen können auch ihre Kurse fallen.',
    ],
    ex: 'TIPS mit 1.000 $ Nennwert: Bei 3 % Inflation steigt der Nennwert nach einem Jahr auf 1.030 $.',
    easy: ['Bei einer Inflationsanleihe wächst die Rückzahlung mit den Preisen mit. So verlierst du keine Kaufkraft.'],
    see: ['inflation', 'realzins', 'treasuries'],
  },
  {
    id: 'nullkupon', cat: C, title: 'Nullkuponanleihe', keys: 'nullkupon zerobond zero coupon abzinsung',
    text: [
      'Eine Nullkuponanleihe (Zerobond) zahlt keine laufenden Zinsen. Stattdessen kauft man sie deutlich unter dem Nennwert und bekommt bei Fälligkeit 100 % zurück. Die Differenz ist der Zinsertrag.',
      'Weil das ganze Geld erst am Ende fließt, reagieren Nullkuponanleihen besonders stark auf Zinsänderungen – ihre Duration entspricht der Laufzeit.',
    ],
    ex: 'Ein 10-jähriger Zerobond zu 78 % bringt bei Fälligkeit 100 % – das entspricht rund 2,5 % Zins pro Jahr.',
    easy: ['Eine Nullkuponanleihe kaufst du billig und bekommst am Ende mehr zurück. Zwischendurch gibt es keine Zinsen.'],
    see: ['kupon', 'duration'],
  },
  {
    id: 'geldmarkt', cat: C, title: 'Geldmarkt und Geldmarkt-ETF', keys: 'geldmarkt geldmarkt etf estr overnight kurzfristig cash',
    text: [
      'Am Geldmarkt leihen sich Banken und große Unternehmen für sehr kurze Zeit Geld, oft nur über Nacht. Die Zinsen dort folgen eng dem Leitzins. Ein wichtiger Referenzzins im Euroraum ist der €STR.',
      'Geldmarkt-ETFs bilden diese kurzfristigen Zinsen nach und schwanken kaum. Sie sind eine Alternative zum Tagesgeld, unterliegen aber nicht der Einlagensicherung – dafür ist das Geld als Sondervermögen geschützt.',
    ],
    ex: 'Liegt der €STR bei 2 %, bringt ein €STR-Geldmarkt-ETF nach Kosten etwas weniger als 2 % pro Jahr.',
    easy: ['Ein Geldmarkt-ETF ist fast wie ein Tagesgeldkonto an der Börse: wenig Schwankung, kleiner Zins.'],
    see: ['leitzins', 'tagesgeld', 'sondervermoegen'],
  },
  {
    id: 'emittent', cat: C, title: 'Emittent', keys: 'emittent herausgeber aussteller anleihe zertifikat',
    text: [
      'Der Emittent ist der Herausgeber eines Wertpapiers: bei Aktien das Unternehmen, bei Anleihen der Schuldner (Staat oder Firma), bei Zertifikaten und Optionsscheinen eine Bank.',
      'Bei Anleihen und Zertifikaten hängt dein Geld davon ab, dass der Emittent zahlungsfähig bleibt. Geht er pleite, droht ein Verlust bis hin zum Totalverlust (Emittentenrisiko).',
    ],
    ex: 'Bei einer Apple-Anleihe ist Apple der Emittent, bei einem Knock-out-Zertifikat auf Apple die ausgebende Bank.',
    easy: ['Der Emittent ist der, der ein Wertpapier herausgibt – und bei Anleihen das Geld zurückzahlen muss.'],
    see: ['emittentenrisiko', 'anleihe', 'knock-out'],
  },
  {
    id: 'laufzeit', cat: C, title: 'Laufzeit und Fälligkeit', keys: 'laufzeit faelligkeit restlaufzeit tilgung rueckzahlung',
    text: [
      'Die Laufzeit einer Anleihe ist der Zeitraum bis zur Rückzahlung, die Fälligkeit der Tag, an dem der Nennwert zurückgezahlt wird. Die Restlaufzeit ist die Zeit, die noch übrig ist.',
      'Längere Laufzeiten bringen meist höhere Zinsen, schwanken aber stärker bei Zinsänderungen. Anleihe-ETFs haben keine Fälligkeit – sie ersetzen auslaufende Anleihen laufend durch neue.',
    ],
    ex: 'Eine 2016 ausgegebene 10-jährige Anleihe ist 2026 fällig; Ende 2025 hatte sie noch rund ein Jahr Restlaufzeit.',
    easy: ['Die Laufzeit sagt, wie lange du das Geld verleihst. Am Ende bekommst du es zurück.'],
    see: ['duration', 'zinskurve', 'kupon'],
  },
  {
    id: 'stueckzinsen', cat: C, title: 'Stückzinsen', keys: 'stueckzinsen aufgelaufene zinsen anleihe kauf',
    text: [
      'Kauft man eine Anleihe zwischen zwei Zinsterminen, zahlt man dem Verkäufer zusätzlich zum Kurs die seit dem letzten Zinstermin aufgelaufenen Zinsen – die Stückzinsen. Dafür bekommt man am nächsten Termin den vollen Kupon.',
      'So erhält jeder genau die Zinsen für die Zeit, in der er die Anleihe besessen hat.',
    ],
    ex: '4 % Kupon auf 10.000 €, Kauf genau ein halbes Jahr nach dem letzten Zinstermin: 200 € Stückzinsen gehen an den Verkäufer.',
    easy: ['Stückzinsen sind Zinsen, die du beim Anleihekauf an den Vorbesitzer zahlst – für die Zeit, in der er sie hatte.'],
    see: ['kupon', 'anleihe'],
  },
  {
    id: 'realzins', cat: C, title: 'Realzins', keys: 'realzins nominalzins inflation abzueglich realer zins',
    text: [
      'Der Realzins ist der Zins nach Abzug der Inflation – vereinfacht: Nominalzins minus Inflationsrate. Er zeigt, ob dein Geld tatsächlich an Kaufkraft gewinnt.',
      'Ein positiver Nominalzins kann real negativ sein: In den Jahren hoher Inflation 2022 und 2023 verloren viele Sparer trotz Zinsen an Kaufkraft.',
    ],
    ex: 'Tagesgeld mit 3 % Zins, Inflation 2 % → Realzins rund 1 %. Bei 5 % Inflation läge er bei rund −2 %.',
    easy: ['Realzins = Zins minus Inflation. Nur wenn er positiv ist, wird dein Geld wirklich mehr wert.'],
    see: ['inflation', 'realrendite', 'inflationsanleihe'],
  },
];
