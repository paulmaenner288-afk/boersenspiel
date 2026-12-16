// Lexikon: Hebel & Derivate (Teil 1) – Margin, Liquidation, Short
const C = 'hebel';
export default [
  {
    id: 'margin', cat: C, title: 'Margin (Sicherheitsleistung)', keys: 'sicherheitsleistung einsatz sicherheit marge initial margin blockiert',
    text: [
      'Die Margin ist das eigene Geld, das du bei einem Hebel- oder Short-Geschäft als Sicherheit hinterlegst. Der Broker leiht dir den Rest der Position – mit Hebel 5× steuerst du mit 1.000 $ Margin eine Position von 5.000 $.',
      'Die Margin ist blockiert, solange die Position offen ist. Laufende Verluste werden davon abgezogen, Gewinne kommen dazu. Sinkt sie zu stark, schließt der Broker die Position automatisch. Im Spiel wird die Margin vom Bargeld geblockt und beim Schließen mit Gewinn oder Verlust zurückgebucht.',
    ],
    ex: 'Short 2× auf Apple mit 500 $ Margin: Die Position ist 1.000 $ groß. Fällt Apple um 10 %, verdienst du 100 $ – das sind 20 % auf deine Margin.',
    easy: ['Die Margin ist dein Pfand: Geld, das während eines Hebel- oder Short-Geschäfts festgehalten wird. Verluste werden davon abgezogen.'],
    see: ['hebel', 'liquidation', 'leerverkauf'],
  },
  {
    id: 'liquidation', cat: C, title: 'Liquidation (Zwangsschließung)', keys: 'zwangsschliessung glattstellung stop out close out automatische schliessung liquidiert',
    text: [
      'Bei einer Liquidation schließt der Broker eine Hebel- oder Short-Position automatisch, weil die Verluste einen Großteil der Margin aufgezehrt haben. So soll verhindert werden, dass dein Konto ins Minus rutscht. Bei CFDs schreibt die europäische Aufsicht ESMA vor, spätestens bei 50 % der Mindest-Margin zu schließen.',
      'Im Spiel gilt dieselbe Regel: Fällt der Wert deiner Position (Margin plus Gewinn minus Verlust und Finanzierung) auf die Hälfte der Margin, wird sie zum nächsten echten Kurs geschlossen. Ab 75 % kommt vorher eine Warnung. In schnellen Märkten kann der tatsächliche Schlusskurs schlechter sein als der berechnete Liquidationskurs.',
    ],
    ex: 'Long 10× mit 1.000 $ Margin: Fällt der Kurs um rund 5 %, sind 500 $ verloren – die Position wird automatisch geschlossen, 500 $ kommen zurück.',
    easy: ['Liquidation heißt: Die App schließt deine Hebel-Position von selbst, bevor du noch mehr verlierst. Dann ist ein großer Teil deines Einsatzes weg.'],
    see: ['liquidationskurs', 'margin', 'margin-call'],
  },
  {
    id: 'liquidationskurs', cat: C, title: 'Liquidationskurs', keys: 'liquidation preis schwelle autom schliessung knock out kurs grenze',
    text: [
      'Der Liquidationskurs ist der Kurs, bei dem eine Hebel- oder Short-Position automatisch geschlossen wird. Je höher der Hebel, desto näher liegt er am Einstiegskurs: Bei Long 10× reicht schon ein Rückgang von rund 5 %, bei Long 2× sind es rund 25 % (bei einer Schließung bei 50 % der Margin).',
      'Mit der Zeit rückt der Liquidationskurs etwas näher, weil Finanzierungskosten den Puffer verkleinern. Die App zeigt ihn schon vor dem Eröffnen an und danach bei jeder Position als gestrichelte Linie im Chart.',
    ],
    ex: 'Long 5× bei 200 $: Die Position wird bei 50 % Margin-Verlust geschlossen, also nach −10 % – der Liquidationskurs liegt bei rund 180 $.',
    easy: ['Der Liquidationskurs ist die Grenze: Erreicht der Preis ihn, wird deine Hebel-Position automatisch beendet.'],
    see: ['liquidation', 'hebel', 'margin'],
  },
  {
    id: 'margin-call', cat: C, title: 'Margin Call', keys: 'nachschussaufforderung margin call nachschiessen maintenance margin',
    text: [
      'Ein Margin Call ist die Aufforderung des Brokers, Geld nachzuschießen, weil die hinterlegte Sicherheit wegen Verlusten nicht mehr reicht. Zahlt der Kunde nicht rechtzeitig nach, werden Positionen zwangsweise geschlossen.',
      'Im Spiel gibt es keinen Nachschuss: Statt eines Margin Calls bekommst du eine Warnung, wenn nur noch 75 % deiner Margin übrig sind. Bei 50 % wird automatisch geschlossen. Mehr Geld als die Margin verlierst du nur in seltenen Fällen, etwa bei großen Kurslücken – und auch dann nie mehr als dein Bargeld.',
    ],
    ex: 'Ein Broker verlangt 25 % Sicherheit. Fällt dein Depot auf Kredit so stark, dass nur noch 20 % gedeckt sind, kommt der Margin Call.',
    easy: ['Ein Margin Call ist ein Anruf vom Broker: „Leg Geld nach, sonst verkaufen wir.“ Im Spiel gibt es stattdessen eine Warnung.'],
    see: ['margin', 'liquidation', 'nachschusspflicht'],
  },
  {
    id: 'finanzierung', cat: C, title: 'Finanzierungskosten (Overnight)', keys: 'overnight gebuehr swap zinsen haltekosten finanzierung leihgebuehr',
    text: [
      'Wer mit Hebel handelt, nutzt geliehenes Geld – dafür fallen Zinsen an, meist täglich berechnet („Overnight-Finanzierung“). Bei Short-Positionen zahlt man stattdessen eine Leihgebühr für die geliehenen Aktien. Die Kosten wachsen mit der Haltedauer; Hebelgeschäfte sind deshalb eher für kurze Zeiträume gedacht.',
      'Das Spiel rechnet vereinfacht: Long-Positionen kosten 6 % pro Jahr auf den geliehenen Teil, Short-Positionen 3 % pro Jahr auf den Positionswert. Die Kosten laufen täglich auf und werden beim Schließen abgezogen.',
    ],
    ex: 'Long 5× mit 1.000 $ Margin: Geliehen sind 4.000 $. Bei 6 % pro Jahr kostet das rund 0,66 $ pro Tag – in drei Monaten etwa 60 $.',
    easy: ['Geliehenes Geld kostet Zinsen. Je länger du eine Hebel-Position offen hältst, desto mehr zahlst du dafür.'],
    see: ['hebel', 'wertpapierleihe', 'margin'],
  },
  {
    id: 'long-short', cat: C, title: 'Long und Short', keys: 'long short kaufen verkaufen richtung steigende fallende kurse position',
    text: [
      'Long heißt, auf steigende Kurse zu setzen – du kaufst und profitierst, wenn der Preis steigt. Short heißt, auf fallende Kurse zu setzen – du verkaufst etwas, das du nicht besitzt, und kaufst später hoffentlich billiger zurück.',
      'Bei Long ist der Verlust höchstens dein Einsatz, weil ein Kurs nicht unter null fallen kann. Bei Short ist der mögliche Verlust theoretisch unbegrenzt, weil ein Kurs beliebig steigen kann. Im Spiel kannst du beides – Short auch ohne Hebel (1×).',
    ],
    ex: 'Long bei 100 $, Kurs steigt auf 110 $: +10 $. Short bei 100 $, Kurs steigt auf 110 $: −10 $.',
    easy: ['Long: Du hoffst, dass der Preis steigt. Short: Du hoffst, dass er fällt.'],
    see: ['leerverkauf', 'hebel', 'glattstellen'],
  },
  {
    id: 'short-squeeze', cat: C, title: 'Short Squeeze', keys: 'squeeze gamestop gme leerverkaeufer eindeckung vw 2008',
    text: [
      'Bei einem Short Squeeze steigt eine stark leerverkaufte Aktie so schnell, dass viele Leerverkäufer ihre Positionen zurückkaufen müssen – freiwillig oder per Zwangsschließung. Diese Käufe treiben den Kurs weiter nach oben, was wiederum weitere Leerverkäufer zum Aufgeben zwingt.',
      'Berühmte Fälle sind Volkswagen im Oktober 2008 (kurzzeitig das wertvollste Unternehmen der Welt) und GameStop im Januar 2021: Privatanleger trieben die Aktie von unter 20 $ auf zeitweise über 480 $ (vor dem späteren Aktiensplit).',
    ],
    ex: 'Short auf eine Aktie bei 20 $. Ein Squeeze treibt sie auf 60 $ – der Verlust beträgt 200 % des ursprünglichen Positionswerts.',
    easy: ['Ein Short Squeeze ist eine Kettenreaktion: Wer auf fallende Kurse gewettet hat, muss schnell zurückkaufen – und das treibt den Preis noch höher.'],
    see: ['leerverkauf', 'meme-aktien', 'liquidation'],
  },
  {
    id: 'wertpapierleihe', cat: C, title: 'Wertpapierleihe', keys: 'aktien leihen leihgebuehr securities lending verleihen',
    text: [
      'Für einen echten Leerverkauf leiht sich der Verkäufer die Aktien gegen eine Gebühr von einem Besitzer, etwa einer Fondsgesellschaft. Er verkauft sie sofort und muss später gleich viele Aktien zurückgeben. Bei gefragten Aktien mit wenigen verfügbaren Stücken kann die Leihgebühr sehr hoch werden.',
      'Auch ETFs verleihen oft Wertpapiere und verdienen damit etwas dazu – gegen Sicherheiten. Der Verleiher kann die Aktien in der Regel jederzeit zurückfordern; dann muss der Leerverkäufer eindecken.',
    ],
    ex: 'Ein Hedgefonds leiht 1.000 Aktien für 2 % Gebühr pro Jahr, verkauft sie bei 50 $ und kauft sie ein halbes Jahr später bei 40 $ zurück.',
    easy: ['Bei der Wertpapierleihe borgt man sich Aktien gegen Gebühr – so wie man sich ein Auto leiht und später zurückgibt.'],
    see: ['leerverkauf', 'finanzierung', 'replikation'],
  },
  {
    id: 'glattstellen', cat: C, title: 'Glattstellen (Position schließen)', keys: 'schliessen glattstellung eindecken rueckkauf close position beenden',
    text: [
      'Glattstellen heißt, eine offene Position durch ein Gegengeschäft zu beenden: Eine Long-Position wird verkauft, eine Short-Position zurückgekauft („eingedeckt“). Erst dann ist der Gewinn oder Verlust realisiert.',
      'Im Spiel schließt du Hebel- und Short-Positionen auf der Seite des Wertes. Bei Aktien und ETFs geht das nur zur regulären Handelszeit; außerhalb kannst du das Schließen vormerken – es wird dann zum ersten echten Kurs nach Börsenöffnung ausgeführt. Krypto geht rund um die Uhr.',
    ],
    ex: 'Du bist Short in Tesla zu 250 $ und kaufst bei 230 $ zurück: Die Position ist glattgestellt, der Gewinn von 20 $ je Aktie realisiert.',
    easy: ['Glattstellen bedeutet: Du beendest dein Geschäft und nimmst den Gewinn oder Verlust mit.'],
    see: ['long-short', 'realisierter-gewinn', 'leerverkauf'],
  },
  {
    id: 'nachschusspflicht', cat: C, title: 'Nachschusspflicht und Negativsaldoschutz', keys: 'nachschuss negativsaldo schutz minus konto schulden cfd bafin',
    text: [
      'Eine Nachschusspflicht bedeutet, dass ein Anleger Verluste über seinen Einsatz hinaus aus eigener Tasche ausgleichen muss – etwa bei Kursstürzen über Nacht. Bei CFDs ist das für Privatanleger in der EU verboten: Broker müssen einen Negativsaldoschutz bieten, das Konto kann nicht ins Minus fallen.',
      'Bei anderen Geschäften, etwa Leerverkäufen auf Kredit oder Futures, kann eine Nachschusspflicht bestehen. Im Spiel gilt immer Negativsaldoschutz: Dein Bargeld kann nicht unter null fallen.',
    ],
    ex: 'Eine Aktie öffnet nach schlechten Nachrichten 40 % tiefer. Ein Short-Verkäufer ohne Schutz müsste den Verlust jenseits seiner Margin nachzahlen.',
    easy: ['Nachschusspflicht heißt: Du musst Geld nachzahlen, wenn der Verlust größer ist als dein Einsatz. Im Spiel kann dir das nicht passieren.'],
    see: ['margin-call', 'cfd', 'kursluecke'],
  },
  {
    id: 'esma-hebel', cat: C, title: 'ESMA-Hebelgrenzen', keys: 'esma bafin regulierung hebelgrenze 30 1 5 1 2 1 privatanleger risikowarnung cfd',
    text: [
      'Seit 2018 begrenzt die europäische Wertpapieraufsicht ESMA den Hebel bei CFDs für Privatanleger: höchstens 30:1 bei großen Währungspaaren, 20:1 bei wichtigen Indizes und Gold, 10:1 bei anderen Rohstoffen, 5:1 bei Einzelaktien und 2:1 bei Kryptowährungen. Dazu kommen Zwangsschließung bei 50 % Margin und Negativsaldoschutz.',
      'Anbieter müssen offenlegen, wie viele ihrer Privatkunden Geld verlieren – meist sind es zwischen 74 und 89 %. Das Spiel erlaubt bis zu 10× auch bei Aktien und Krypto, damit du die Wirkung kennenlernst; bei einem echten Broker wäre das für Privatanleger nicht zulässig.',
    ],
    ex: 'Mit 1.000 $ darfst du als Privatanleger per CFD höchstens Aktien im Wert von 5.000 $ oder Bitcoin im Wert von 2.000 $ steuern.',
    easy: ['Die EU-Aufsicht erlaubt Privatleuten nur kleine Hebel, weil die meisten damit Geld verlieren.'],
    see: ['cfd', 'hebel', 'nachschusspflicht'],
  },
];
