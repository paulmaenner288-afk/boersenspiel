// Lexikon: Wirtschaft & Märkte (Teil 2) – Marktphasen, Aufsicht, Regeln
const C = 'wirtschaft';
export default [
  {
    id: 'korrektur', cat: C, title: 'Korrektur', keys: 'korrektur ruecksetzer 10 prozent minus baerenmarkt 20 prozent',
    text: [
      'Als Korrektur bezeichnet man einen Rückgang um mindestens 10 % vom letzten Hoch. Ab 20 % spricht man von einem Bärenmarkt. Korrekturen sind normal: Der S&P 500 erlebt im Schnitt etwa alle ein bis zwei Jahre eine.',
      'Nach starken Anstiegen „korrigiert“ der Markt oft Übertreibungen. Für langfristige Sparplan-Anleger sind Korrekturen Gelegenheiten, günstiger nachzukaufen.',
    ],
    ex: 'Ein Index steigt auf 5.000 Punkte und fällt danach auf 4.400 – das sind −12 %, also eine Korrektur.',
    easy: ['Eine Korrektur ist ein Rücksetzer von mindestens 10 %. Das kommt an der Börse regelmäßig vor.'],
    see: ['crash', 'bulle-baer', 'drawdown'],
  },
  {
    id: 'rally', cat: C, title: 'Rally und Erholung', keys: 'rally erholung aufwaertsbewegung jahresendrally baerenmarktrally',
    text: [
      'Eine Rally ist ein schneller, kräftiger Kursanstieg über Tage oder Wochen. Nach Kursrückgängen spricht man von einer Erholung. Auch in Bärenmärkten gibt es heftige Zwischenrallys, die sich später als Strohfeuer herausstellen können.',
      'Viele der besten Börsentage liegen zeitlich nah an den schlechtesten – wer nach einem Crash aussteigt, verpasst oft den Beginn der Erholung.',
    ],
    ex: 'Am 24. März 2020, mitten in der Corona-Krise, stieg der Dow Jones um über 11 % – einer der stärksten Tage seiner Geschichte.',
    easy: ['Eine Rally ist ein schneller Anstieg der Kurse, zum Beispiel nach einem Absturz.'],
    see: ['market-timing', 'crash', 'korrektur'],
  },
  {
    id: 'vix', cat: C, title: 'VIX (Angstbarometer)', keys: 'vix volatilitaetsindex angst fear index cboe',
    text: [
      'Der VIX misst die Schwankung, die Anleger für den S&P 500 in den nächsten 30 Tagen erwarten. Er wird aus Optionspreisen berechnet. Niedrige Werte (unter etwa 15) zeigen Ruhe, Werte über 30 große Nervosität.',
      'Der VIX steigt typischerweise, wenn Aktien fallen – daher der Spitzname „Angstbarometer“. Im März 2020 schloss er über 80.',
    ],
    ex: 'VIX 20 bedeutet grob: Der Markt erwartet für das kommende Jahr Schwankungen von etwa ±20 %.',
    easy: ['Der VIX zeigt, wie nervös die Anleger sind. Je höher die Zahl, desto mehr Angst.'],
    see: ['volatilitaet', 'option', 'crash'],
  },
  {
    id: 'sektoren', cat: C, title: 'Sektoren (Branchen)', keys: 'sektor branche gics technologie gesundheit finanzen energie versorger',
    text: [
      'Börsennotierte Unternehmen werden in Sektoren eingeteilt. Das verbreitete GICS-System kennt 11 Sektoren, darunter Informationstechnologie, Gesundheit, Finanzen, Industrie, Energie, Versorger, Immobilien sowie Basiskonsumgüter und zyklische Konsumgüter.',
      'Sektoren entwickeln sich je nach Wirtschaftslage unterschiedlich. Wer nur in einem Sektor investiert, trägt ein Klumpenrisiko – breite Indexfonds verteilen das Geld über alle.',
    ],
    ex: 'Apple und Microsoft gehören zur Informationstechnologie, Johnson & Johnson zur Gesundheit, JPMorgan zu den Finanzen.',
    easy: ['Sektoren sind Branchen wie Technik, Gesundheit oder Energie. Jede Firma gehört zu einer.'],
    see: ['branchen-etf', 'klumpenrisiko', 'zyklisch-defensiv'],
  },
  {
    id: 'zyklisch-defensiv', cat: C, title: 'Zyklische und defensive Aktien', keys: 'zyklisch defensiv konjunkturabhaengig basiskonsum versorger',
    text: [
      'Zyklische Aktien hängen stark von der Konjunktur ab: Autobauer, Chiphersteller, Banken, Reiseanbieter. Im Aufschwung steigen ihre Gewinne stark, im Abschwung brechen sie ein.',
      'Defensive Aktien verkaufen Dinge, die man immer braucht – Lebensmittel, Medikamente, Strom. Ihre Gewinne schwanken weniger, die Kurse in Krisen meist auch.',
    ],
    ex: 'In der Rezession 2008/09 fielen Autoaktien viel stärker als Procter & Gamble – Zahnpasta wird auch in der Krise gekauft.',
    easy: ['Zyklische Firmen laufen gut, wenn es der Wirtschaft gut geht. Defensive Firmen verkaufen Dinge, die man immer braucht.'],
    see: ['konjunktur', 'sektoren', 'beta'],
  },
  {
    id: 'schwellenlaender', cat: C, title: 'Schwellenländer (Emerging Markets)', keys: 'schwellenlaender emerging markets china indien brasilien taiwan em',
    text: [
      'Schwellenländer sind Volkswirtschaften auf dem Weg zum Industrieland, etwa China, Indien, Taiwan, Brasilien oder Südkorea (nach MSCI-Einteilung). Sie wachsen oft schneller, haben eine junge Bevölkerung, aber auch höhere politische und Währungsrisiken.',
      'Am weltweiten Aktienmarkt machen sie nach Börsenwert nur rund ein Zehntel aus. Viele Anleger ergänzen einen MSCI-World-ETF deshalb um einen Schwellenländer-ETF.',
    ],
    ex: 'Der Chiphersteller TSMC aus Taiwan ist eines der größten Unternehmen im MSCI Emerging Markets.',
    easy: ['Schwellenländer sind Länder, deren Wirtschaft schnell wächst – zum Beispiel China oder Indien.'],
    see: ['msci-em', 'weltportfolio', 'waehrungsrisiko'],
  },
  {
    id: 'sec', cat: C, title: 'SEC (US-Börsenaufsicht)', keys: 'sec securities and exchange commission aufsicht usa 10-k',
    text: [
      'Die Securities and Exchange Commission (SEC) ist die Börsenaufsicht der USA, gegründet 1934 nach dem Crash von 1929. Sie überwacht Börsen, Broker und Fonds, verfolgt Betrug und Insiderhandel und schreibt vor, welche Informationen Unternehmen veröffentlichen müssen.',
      'Alle Pflichtmeldungen börsennotierter US-Firmen – Quartalsberichte (10-Q), Jahresberichte (10-K) und wichtige Ereignisse (8-K) – sind in der öffentlichen Datenbank EDGAR frei einsehbar.',
    ],
    ex: 'Im Januar 2024 genehmigte die SEC die ersten Spot-Bitcoin-ETFs in den USA.',
    easy: ['Die SEC ist die Polizei für die Börse in den USA. Sie passt auf, dass alle sich an die Regeln halten.'],
    see: ['bafin', 'geschaeftsbericht', 'insiderhandel'],
  },
  {
    id: 'bafin', cat: C, title: 'BaFin', keys: 'bafin bundesanstalt finanzdienstleistungsaufsicht aufsicht deutschland warnung',
    text: [
      'Die Bundesanstalt für Finanzdienstleistungsaufsicht (BaFin) beaufsichtigt in Deutschland Banken, Versicherungen, Broker und den Wertpapierhandel. Sie soll Anleger schützen und Missstände verhindern.',
      'Auf ihrer Webseite warnt die BaFin regelmäßig vor unseriösen Plattformen und Betrugsmaschen. Vor einer Geldanlage bei einem unbekannten Anbieter lohnt sich ein Blick in ihre Unternehmensdatenbank.',
    ],
    ex: 'Ein Online-Broker ohne BaFin-Erlaubnis und ohne Zulassung in einem anderen EU-Land ist ein Warnsignal.',
    easy: ['Die BaFin passt in Deutschland auf Banken und Börsen auf und warnt vor Betrügern.'],
    see: ['sec', 'anlagebetrug', 'einlagensicherung'],
  },
  {
    id: 'einlagensicherung', cat: C, title: 'Einlagensicherung', keys: 'einlagensicherung 100000 euro bankpleite schutz konto',
    text: [
      'Die gesetzliche Einlagensicherung schützt in der EU Guthaben auf Giro-, Tagesgeld- und Festgeldkonten bis 100.000 € pro Kunde und Bank, falls die Bank pleitegeht. Viele deutsche Banken sind zusätzlich in freiwilligen Sicherungssystemen.',
      'Wertpapiere im Depot fallen nicht darunter – sie brauchen das auch nicht: Aktien und ETF-Anteile gehören dir und werden bei einer Pleite der Depotbank auf eine andere Bank übertragen.',
    ],
    ex: '80.000 € auf dem Tagesgeld bei einer EU-Bank sind komplett gesetzlich abgesichert, 150.000 € nur bis 100.000 €.',
    easy: ['Geht eine Bank pleite, bekommst du dein Erspartes bis 100.000 € zurück. Deine Aktien gehören sowieso dir.'],
    see: ['tagesgeld', 'sondervermoegen', 'gegenparteirisiko'],
  },
  {
    id: 'insiderhandel', cat: C, title: 'Insiderhandel', keys: 'insiderhandel insider verbot strafbar insiderinformation',
    text: [
      'Insiderhandel bedeutet, Wertpapiere aufgrund von nicht öffentlichen, kursrelevanten Informationen zu kaufen oder zu verkaufen – etwa vor einer noch geheimen Übernahme. Das ist in der EU und den USA verboten und wird mit hohen Strafen bis hin zu Gefängnis geahndet.',
      'Legal ist dagegen, wenn Vorstände eigene Aktien unter Beachtung der Meldepflichten handeln („Directors’ Dealings“).',
    ],
    ex: 'Eine Mitarbeiterin erfährt von einer geplanten Übernahme und kauft vorher Aktien des Übernahmeziels – das ist strafbarer Insiderhandel.',
    easy: ['Insiderhandel ist verboten: Man darf nicht mit geheimem Wissen über eine Firma Aktien kaufen oder verkaufen.'],
    see: ['directors-dealings', 'ad-hoc-mitteilung', 'sec'],
  },
  {
    id: 'ad-hoc-mitteilung', cat: C, title: 'Ad-hoc-Mitteilung', keys: 'ad hoc mitteilung pflichtmitteilung insiderinformation 8-k veroeffentlichung',
    text: [
      'Börsennotierte Unternehmen in der EU müssen Informationen, die den Kurs erheblich beeinflussen können, unverzüglich veröffentlichen – per Ad-hoc-Mitteilung. Beispiele: Gewinnwarnung, Übernahmeangebot, Rücktritt des Vorstandschefs. In den USA erfüllt das Formular 8-K einen ähnlichen Zweck.',
      'So sollen alle Anleger gleichzeitig informiert sein. Nach Ad-hoc-Mitteilungen springen Kurse oft stark.',
    ],
    ex: 'Ein Konzern meldet abends per Ad-hoc-Mitteilung eine Gewinnwarnung – am nächsten Morgen öffnet die Aktie 15 % tiefer.',
    easy: ['Mit einer Ad-hoc-Mitteilung muss eine Firma wichtige Neuigkeiten sofort für alle veröffentlichen.'],
    see: ['insiderhandel', 'kursluecke', 'quartalszahlen'],
  },
  {
    id: 'markteffizienz', cat: C, title: 'Markteffizienz', keys: 'effizienzmarkthypothese fama effiziente maerkte informationen eingepreist',
    text: [
      'Die Markteffizienzhypothese (Eugene Fama, Nobelpreis 2013) besagt, dass alle öffentlich bekannten Informationen schon in den Kursen enthalten („eingepreist“) sind. Dauerhaft besser als der Markt abzuschneiden, wäre dann nur mit Glück oder höherem Risiko möglich.',
      'Ganz effizient sind Märkte nicht – es gibt Blasen und Übertreibungen. Trotzdem schlagen die meisten aktiven Fonds ihren Vergleichsindex langfristig nicht, was für einfache, günstige Indexfonds spricht.',
    ],
    ex: 'Eine gute Nachricht über Apple wird veröffentlicht – Sekunden später ist der Kurs schon gestiegen. Wer erst danach kauft, ist zu spät.',
    easy: ['Märkte sind ziemlich schlau: Was alle wissen, steckt schon im Preis. Den Markt dauerhaft zu schlagen, ist sehr schwer.'],
    see: ['aktiver-fonds', 'etf', 'benchmark'],
  },
  {
    id: 'saisonalitaet', cat: C, title: 'Saisonale Effekte', keys: 'sell in may jahresendrally januareffekt saisonalitaet september',
    text: [
      'Manche Börsenweisheiten beschreiben Muster im Jahresverlauf: „Sell in May and go away“ (der Sommer sei schwach), die Jahresendrally oder der statistisch oft schwache September.',
      'Solche Effekte sind in Studien klein, schwanken stark und verschwinden oft, sobald viele davon wissen. Nach Kosten und Steuern lohnt sich das Handeln danach für Privatanleger meist nicht.',
    ],
    ex: 'Wer jedes Jahr im Mai verkaufte und im Oktober zurückkaufte, verpasste in manchen Jahren starke Sommeranstiege.',
    easy: ['Es gibt Sprüche wie „Sell in May“. Verlassen sollte man sich darauf nicht.'],
    see: ['market-timing', 'markteffizienz'],
  },
  {
    id: 'hexensabbat', cat: C, title: 'Hexensabbat (großer Verfallstag)', keys: 'hexensabbat triple witching verfall verfallstag dritter freitag optionen futures',
    text: [
      'Am dritten Freitag im März, Juni, September und Dezember laufen gleichzeitig viele Optionen und Futures auf Indizes und Aktien aus. Weil große Positionen geschlossen oder verlängert werden, ist der Handel an diesen Tagen oft besonders lebhaft – in den USA spricht man von „Triple Witching“.',
      'Kurzfristig kann es zu ungewöhnlichen Schwankungen und sehr hohen Umsätzen kommen, besonders zum Handelsschluss. Langfristig spielt der Verfallstag keine Rolle.',
    ],
    ex: 'Am Hexensabbat ist das Handelsvolumen an den US-Börsen oft deutlich höher als an einem normalen Tag.',
    easy: ['Viermal im Jahr enden viele Wetten an der Börse am selben Tag. Dann geht es oft hektisch zu.'],
    see: ['option', 'future', 'volumen'],
  },
];
