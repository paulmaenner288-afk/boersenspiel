// Lexikon: über 300 Begriffe rund um Börse, ETFs, Krypto, Hebel, Steuern und Altersvorsorge.
// Jeder Eintrag zuerst ausführlich (Fachbegriffe, Details, Beispiel) – per Knopf „Einfach erklärt“
// in einfacher Sprache. Die „i“-Knöpfe der App öffnen den passenden Eintrag (HELP_TO_LEX).
// Die Grundbegriffe stehen hier, die Ergänzungen je Kategorie in js/lex/*.js.

import { el, setKids } from './util.js';
import hebelA from './lex/hebel-a.js';
import hebelB from './lex/hebel-b.js';
import steuernA from './lex/steuern-a.js';
import steuernB from './lex/steuern-b.js';
import sparenA from './lex/sparen-a.js';
import sparenB from './lex/sparen-b.js';
import anleihenA from './lex/anleihen-a.js';
import anleihenB from './lex/anleihen-b.js';
import wirtschaftA from './lex/wirtschaft-a.js';
import wirtschaftB from './lex/wirtschaft-b.js';
import unternehmenA from './lex/unternehmen-a.js';
import unternehmenB from './lex/unternehmen-b.js';
import kennzahlenX from './lex/kennzahlen.js';
import etfsA from './lex/etfs-a.js';
import etfsB from './lex/etfs-b.js';
import kryptoA from './lex/krypto-a.js';
import kryptoB from './lex/krypto-b.js';
import kryptoC from './lex/krypto-c.js';
import handelX from './lex/handel.js';
import grundlagenX from './lex/grundlagen.js';
import risikoX from './lex/risiko.js';
import chartX from './lex/chart.js';

// Kategorien (Reihenfolge = Kacheln im Lexikon); desc = kurze Beschreibung auf der Kachel
export const CATEGORIES = [
  { id: 'grundlagen', title: 'Grundlagen', desc: 'Aktie, Börse, Kurs, Depot' },
  { id: 'orders', title: 'Handel & Orders', desc: 'Ordertypen, Börsenzeiten, Broker' },
  { id: 'etfs', title: 'ETFs & Fonds', desc: 'Indizes, Kosten, Fondsarten' },
  { id: 'sparen', title: 'Sparen & Vorsorge', desc: 'Sparplan, Rente, Altersvorsorgedepot' },
  { id: 'steuern', title: 'Steuern', desc: 'Abgeltungsteuer, Freibetrag, Verluste' },
  { id: 'krypto', title: 'Krypto', desc: 'Bitcoin, Wallets, Coins, Regeln' },
  { id: 'hebel', title: 'Hebel, Short & Derivate', desc: 'Margin, Liquidation, Optionen' },
  { id: 'risiko', title: 'Risiko & Psychologie', desc: 'Streuung, Verluste, Denkfehler' },
  { id: 'kennzahlen', title: 'Kennzahlen', desc: 'KGV, Rendite, Volatilität' },
  { id: 'unternehmen', title: 'Unternehmen & Bilanz', desc: 'Umsatz, Gewinn, Berichte' },
  { id: 'anleihen', title: 'Anleihen & Zinsen', desc: 'Kupon, Rating, Leitzins' },
  { id: 'wirtschaft', title: 'Wirtschaft & Märkte', desc: 'Konjunktur, Inflation, Crashs' },
  { id: 'chart', title: 'Chartanalyse', desc: 'Trends, Muster, Indikatoren' },
];

// id, cat, title, keys (Suchbegriffe), text (ausführlich), ex (Beispiel), easy (einfach), see (verwandte Einträge)
const BASE = [
  // ---------------- Grundlagen ----------------
  {
    id: 'aktie', cat: 'grundlagen', title: 'Aktie', keys: 'anteil unternehmen share stock aktionär',
    text: [
      'Eine Aktie ist ein verbriefter Anteil am Eigenkapital einer Aktiengesellschaft. Als Aktionär bist du Miteigentümer: Du hast in der Regel ein Stimmrecht auf der Hauptversammlung und Anspruch auf einen Teil des ausgeschütteten Gewinns (Dividende).',
      'Der Kurs entsteht an der Börse aus Angebot und Nachfrage. Langfristig hängt er vor allem davon ab, wie viel Gewinn das Unternehmen in Zukunft erwirtschaften kann – kurzfristig auch von Nachrichten, Zinsen und Stimmung.',
    ],
    ex: 'Apple hat rund 15 Milliarden Aktien ausgegeben. Wer 10 Apple-Aktien besitzt, ist mit einem winzigen Bruchteil an Apple beteiligt – und an jedem Kursgewinn oder -verlust.',
    easy: ['Eine Aktie ist ein kleines Stück von einer Firma. Wenn es der Firma gut geht, steigt meist der Preis deines Stücks – wenn nicht, fällt er.'],
    see: ['dividende', 'marktkapitalisierung', 'kurs'],
  },
  {
    id: 'boerse', cat: 'grundlagen', title: 'Börse', keys: 'nyse nasdaq handelsplatz exchange markt',
    text: [
      'Eine Börse ist ein organisierter, staatlich beaufsichtigter Marktplatz, auf dem Wertpapiere nach festen Regeln gehandelt werden. Käufer und Verkäufer werden über ein Orderbuch zusammengebracht; der Preis, zu dem ein Geschäft zustande kommt, ist der Kurs.',
      'Die wichtigsten US-Börsen sind die New York Stock Exchange (NYSE) und die Nasdaq. Für Kryptowährungen gibt es eigene Handelsplätze wie Coinbase, die rund um die Uhr geöffnet sind.',
    ],
    ex: 'Apple-Aktien werden an der Nasdaq gehandelt, Coca-Cola an der NYSE. Beide handeln regulär von 9:30 bis 16:00 Uhr New Yorker Zeit.',
    easy: ['Die Börse ist ein Marktplatz für Aktien und andere Wertpapiere. Dort treffen sich Käufer und Verkäufer, und daraus entsteht der Preis.'],
    see: ['handelszeiten', 'kurs', 'krypto-boerse'],
  },
  {
    id: 'kurs', cat: 'grundlagen', title: 'Kurs', keys: 'preis notierung letzter preis quote',
    text: [
      'Der Kurs ist der Preis, zu dem ein Wertpapier zuletzt gehandelt wurde. Er bildet sich laufend aus Angebot und Nachfrage im Orderbuch: Wollen mehr Anleger kaufen als verkaufen, steigt er – und umgekehrt.',
      'Neben dem letzten Kurs gibt es den Geldkurs (bester Kaufpreis im Orderbuch) und den Briefkurs (bester Verkaufspreis). Diese App zeigt immer den echten zuletzt gehandelten Kurs mit Uhrzeit („Stand“) – bei offener Börse in Echtzeit.',
    ],
    ex: 'Steht bei Apple „332,67 $ · Stand 22:00:00“, wurde die Aktie zuletzt um 22:00 Uhr deutscher Zeit zu 332,67 $ gehandelt.',
    easy: ['Der Kurs ist der aktuelle Preis einer Aktie. Er ändert sich ständig – je nachdem, wie viele Leute kaufen oder verkaufen wollen.'],
    see: ['spread', 'schlusskurs', 'boerse'],
  },
  {
    id: 'schlusskurs', cat: 'grundlagen', title: 'Schlusskurs und Vortag', keys: 'vortag vortagesschluss closing close schluss eröffnung',
    text: [
      'Der Schlusskurs ist der offizielle letzte Kurs eines Handelstages. An den US-Börsen wird er in einer Schlussauktion um 16:00 Uhr New Yorker Zeit ermittelt (22:00 Uhr deutscher Zeit).',
      'Die Tagesveränderung einer Aktie wird gegen den Schlusskurs des Vortags gerechnet. Bei Kryptowährungen gibt es keinen Börsenschluss – die App rechnet dort die Veränderung seit 0:00 Uhr Weltzeit (1:00 Uhr deutscher Winterzeit).',
    ],
    ex: 'Schloss eine Aktie gestern bei 100 $ und steht heute bei 103 $, liegt sie heute 3 $ bzw. 3 % im Plus.',
    easy: ['Der Schlusskurs ist der letzte Preis am Ende eines Börsentages. „Heute +3 %“ heißt: Die Aktie ist 3 % teurer als beim Schluss gestern.'],
    see: ['kurs', 'handelszeiten'],
  },
  {
    id: 'depot', cat: 'grundlagen', title: 'Depot', keys: 'wertpapierdepot konto portfolio',
    text: [
      'Ein Depot ist ein Konto bei einer Bank oder einem Broker, auf dem deine Wertpapiere verwahrt werden. Es zeigt für jede Position Menge, Einstandskurs, aktuellen Wert und Gewinn oder Verlust.',
      'Zusammen mit dem Bargeld (Verrechnungskonto) ergibt sich dein Gesamtvermögen. Im Spiel startest du mit Spielgeld in Dollar; alle Kurse sind echt.',
    ],
    ex: 'Dein Depot enthält 3 Apple-Aktien und 0,01 Bitcoin, dazu 9.000 $ Bargeld – das ist dein gesamtes Spielvermögen.',
    easy: ['Das Depot ist dein Aufbewahrungsort für Aktien, ETFs und Krypto – wie eine Schublade für alles, was du gekauft hast.'],
    see: ['einstandskurs', 'gewinn-verlust', 'asset-allokation'],
  },
  {
    id: 'dividende', cat: 'grundlagen', title: 'Dividende', keys: 'ausschüttung gewinnbeteiligung ex-tag',
    text: [
      'Die Dividende ist der Teil des Unternehmensgewinns, der an die Aktionäre ausgeschüttet wird. US-Unternehmen zahlen meist vierteljährlich. Am Ex-Dividenden-Tag sinkt der Kurs ungefähr um den Betrag der Dividende, weil dieser Wert das Unternehmen verlässt.',
      'Nicht jedes Unternehmen zahlt Dividenden: Wachstumsfirmen investieren ihre Gewinne oft lieber oder kaufen eigene Aktien zurück. Hinweis: Im Spiel werden keine Dividenden gutgeschrieben – es zählt nur die Kursentwicklung.',
    ],
    ex: 'Zahlt ein Unternehmen 0,50 $ pro Quartal und du hast 100 Aktien, bekommst du 50 $ pro Quartal (vor Steuern).',
    easy: ['Eine Dividende ist ein Teil vom Gewinn, den eine Firma an ihre Aktionäre auszahlt – eine Art Belohnung fürs Mitbesitzen.'],
    see: ['dividendenrendite', 'ausschuettend-thesaurierend'],
  },
  {
    id: 'marktkapitalisierung', cat: 'grundlagen', title: 'Marktkapitalisierung', keys: 'börsenwert market cap large cap größe',
    text: [
      'Die Marktkapitalisierung ist der Börsenwert eines Unternehmens: Aktienkurs mal Anzahl der ausstehenden Aktien. Sie zeigt, wie viel der Markt das ganze Unternehmen gerade wert findet.',
      'Nach der Größe teilt man Aktien grob ein in Large Caps (sehr groß), Mid Caps (mittel) und Small Caps (klein). Viele Indizes gewichten ihre Mitglieder nach Marktkapitalisierung – große Firmen haben dort mehr Einfluss.',
    ],
    ex: 'Kurs 100 $ × 1 Milliarde Aktien = 100 Milliarden $ Marktkapitalisierung.',
    easy: ['Die Marktkapitalisierung sagt, wie viel eine ganze Firma an der Börse wert ist – also der Preis aller ihrer Aktien zusammen.'],
    see: ['small-caps', 'index'],
  },
  {
    id: 'index', cat: 'grundlagen', title: 'Index', keys: 'aktienindex dow jones dax russell indizes',
    text: [
      'Ein Aktienindex fasst die Kurse vieler Aktien nach festen Regeln zu einer Kennzahl zusammen und misst so die Entwicklung eines Marktes. Die meisten großen Indizes gewichten nach Marktkapitalisierung; der Dow Jones (30 Werte) ist dagegen preisgewichtet.',
      'Einen Index selbst kann man nicht kaufen – wohl aber einen ETF, der ihn nachbildet. Die App misst Indizes deshalb über ETFs: S&P 500 (SPY), Nasdaq-100 (QQQ), Dow Jones (DIA), Russell 2000 (IWM, rund 2.000 kleinere US-Firmen) und MSCI World (URTH).',
    ],
    ex: 'Steigt der S&P 500 an einem Tag um 1 %, sind die 500 enthaltenen Aktien im gewichteten Durchschnitt um 1 % gestiegen.',
    easy: ['Ein Index ist wie ein Fieberthermometer für die Börse: Er zeigt mit einer Zahl, wie es vielen Aktien zusammen geht.'],
    see: ['sp500', 'nasdaq100', 'msci-world', 'benchmark'],
  },
  {
    id: 'boersenkuerzel', cat: 'grundlagen', title: 'Börsenkürzel (Ticker)', keys: 'symbol ticker kürzel aapl',
    text: [
      'Das Börsenkürzel (Ticker) ist die kurze Buchstabenkennung eines Wertpapiers an einer Börse. US-Aktien haben meist 1 bis 5 Buchstaben; verschiedene Aktiengattungen werden mit Punkt unterschieden (z. B. BRK.B).',
      'Kryptowährungen haben eigene Kürzel wie BTC (Bitcoin) oder ETH (Ether). In Deutschland nutzt man zur eindeutigen Kennung zusätzlich ISIN oder WKN.',
    ],
    ex: 'AAPL = Apple, MSFT = Microsoft, KO = Coca-Cola, SPY = S&P-500-ETF, BTC = Bitcoin.',
    easy: ['Das Kürzel ist der Spitzname einer Aktie an der Börse, z. B. „AAPL“ für Apple. Damit findest du sie schnell.'],
    see: ['aktie', 'boerse'],
  },
  {
    id: 'handelszeiten', cat: 'grundlagen', title: 'Handelszeiten (US-Börse)', keys: 'börsenzeiten öffnungszeiten vorbörse nachbörse feiertag zeiten',
    text: [
      'NYSE und Nasdaq handeln regulär montags bis freitags von 9:30 bis 16:00 Uhr New Yorker Zeit – meist 15:30 bis 22:00 Uhr deutscher Zeit. Weil die USA und Europa die Uhren an verschiedenen Tagen umstellen, sind es einige Wochen im März und Oktober/November 14:30 bis 21:00 Uhr. Die App rechnet das automatisch um.',
      'Davor und danach gibt es den vor- und nachbörslichen Handel (Pre-Market ab 4:00 Uhr, After-Hours bis 20:00 Uhr New Yorker Zeit) mit weniger Umsatz und größeren Spreads. Im Spiel wird bei Aktien und ETFs nur zur regulären Zeit gehandelt; an US-Feiertagen bleibt die Börse geschlossen. Krypto wird rund um die Uhr gehandelt.',
    ],
    ex: 'Eine Kauforder am Samstag für Apple wird – je nach Einstellung – vorgemerkt und am Montag um 15:30 Uhr zum ersten echten Kurs ausgeführt.',
    easy: ['Die US-Börse ist an Werktagen von 15:30 bis 22:00 Uhr deutscher Zeit geöffnet. Krypto kann man immer handeln, auch nachts und am Wochenende.'],
    see: ['boerse', 'market-order', 'kryptowaehrung'],
  },
  {
    id: 'bulle-baer', cat: 'grundlagen', title: 'Bullen- und Bärenmarkt', keys: 'bull bear hausse baisse korrektur crash',
    text: [
      'Ein Bullenmarkt (Hausse) ist eine längere Phase steigender Kurse, ein Bärenmarkt (Baisse) eine Phase fallender Kurse. Als Faustregel spricht man von einem Bärenmarkt, wenn ein Index mindestens 20 % unter seinem Hoch liegt; ein Rückgang von 10 % heißt Korrektur.',
      'Die Bilder stammen aus der Kampfweise der Tiere: Der Bulle stößt mit den Hörnern nach oben, der Bär schlägt mit den Tatzen nach unten.',
    ],
    ex: 'Fällt der S&P 500 von 6.000 auf 4.800 Punkte (–20 %), sprechen viele von einem Bärenmarkt.',
    easy: ['Bulle = die Kurse steigen lange. Bär = die Kurse fallen lange. Ein kleiner Rücksetzer von 10 % heißt Korrektur.'],
    see: ['drawdown', 'trend'],
  },
  {
    id: 'rendite', cat: 'grundlagen', title: 'Rendite', keys: 'ertrag performance gewinn prozent',
    text: [
      'Die Rendite ist der Ertrag einer Anlage im Verhältnis zum eingesetzten Kapital, meist in Prozent. Bei Aktien setzt sie sich aus Kursveränderung und Dividenden zusammen (Gesamtrendite).',
      'Um Anlagen mit unterschiedlicher Laufzeit zu vergleichen, rechnet man die Rendite pro Jahr um (annualisiert). Wichtig ist auch die reale Rendite: Rendite minus Inflation.',
    ],
    ex: 'Du kaufst für 1.000 $ und verkaufst für 1.150 $: Die Rendite beträgt 15 %.',
    easy: ['Die Rendite sagt, wie viel Prozent du mit deinem Geld gewonnen oder verloren hast.'],
    see: ['cagr', 'zinseszins', 'inflation'],
  },
  {
    id: 'zinseszins', cat: 'grundlagen', title: 'Zinseszins', keys: 'compound zinsen exponentiell 72er regel verdopplung',
    text: [
      'Beim Zinseszinseffekt werden Erträge wieder angelegt und bringen selbst wieder Erträge. Dadurch wächst ein Vermögen nicht gleichmäßig (linear), sondern immer schneller (exponentiell).',
      'Die 72er-Regel schätzt, wie lange es bis zur Verdopplung dauert: 72 geteilt durch die jährliche Rendite in Prozent.',
    ],
    ex: 'Bei 7 % pro Jahr verdoppelt sich Geld in etwa 10 Jahren (72 ÷ 7 ≈ 10). Aus 10.000 $ werden nach 30 Jahren rund 76.000 $.',
    easy: ['Zinseszins heißt: Auch dein Gewinn macht wieder Gewinn. Je länger du wartest, desto schneller wächst dein Geld.'],
    see: ['rendite', 'sparplan'],
  },
  {
    id: 'inflation', cat: 'grundlagen', title: 'Inflation', keys: 'teuerung kaufkraft preise geldentwertung zinsen',
    text: [
      'Inflation ist der allgemeine Anstieg der Preise – dein Geld verliert dadurch an Kaufkraft. Notenbanken wie die US-Notenbank Fed und die Europäische Zentralbank streben etwa 2 % pro Jahr an.',
      'Für Anleger zählt die reale Rendite: Bringt eine Anlage 5 % bei 3 % Inflation, bleiben real etwa 2 %. Hohe Inflation führt oft zu steigenden Zinsen, was Aktien- und Anleihekurse belasten kann.',
    ],
    ex: 'Bei 3 % Inflation kostet ein Einkauf für 100 $ nach einem Jahr 103 $. Bargeld ohne Zinsen ist dann real 3 % weniger wert.',
    easy: ['Inflation heißt: Alles wird teurer. Geld, das nur herumliegt, kann man dadurch mit der Zeit für weniger Dinge ausgeben.'],
    see: ['rendite', 'anleihe'],
  },
  {
    id: 'bruchstuecke', cat: 'grundlagen', title: 'Bruchstücke (Fractional Shares)', keys: 'teilaktien bruchteile fraktional bruch',
    text: [
      'Viele Broker erlauben heute den Kauf von Bruchteilen einer Aktie, z. B. 0,25 Stück. So lassen sich auch teure Aktien mit kleinen Beträgen kaufen und Sparpläne in festen Eurobeträgen umsetzen.',
      'Im Spiel sind Bruchstücke bei Aktien und ETFs auf 6 Nachkommastellen möglich und lassen sich in den Einstellungen abschalten. Kryptowährungen sind ohnehin teilbar – bis auf 8 Nachkommastellen (0,00000001 BTC = 1 Satoshi).',
    ],
    ex: 'Für 100 $ bekommst du bei einem Kurs von 400 $ genau 0,25 Aktien.',
    easy: ['Du musst keine ganze Aktie kaufen – auch ein Stückchen davon geht. So reicht schon wenig Geld für teure Aktien.'],
    see: ['aktie', 'sparplan'],
  },
  {
    id: 'aktiensplit', cat: 'grundlagen', title: 'Aktiensplit', keys: 'split teilung stock split',
    text: [
      'Bei einem Aktiensplit teilt ein Unternehmen jede Aktie in mehrere neue auf. Der Kurs sinkt im gleichen Verhältnis – am Wert deiner Beteiligung ändert sich nichts. Ziel ist meist ein „handlicherer“ Aktienkurs.',
      'Kursverläufe werden splitbereinigt dargestellt, sonst sähe ein Split wie ein Absturz aus. Deshalb zeigen Langzeitcharts sehr alte Kurse oft mit wenigen Cent.',
    ],
    ex: 'Nvidia teilte im Juni 2024 jede Aktie 10 zu 1: Aus 1 Aktie zu 1.200 $ wurden 10 Aktien zu je 120 $.',
    easy: ['Bei einem Split wird eine Aktie in mehrere kleinere geteilt – wie eine Pizza in mehr Stücke. Du hast danach gleich viel Pizza.'],
    see: ['aktie', 'log-skala'],
  },

  // ---------------- Orders ----------------
  {
    id: 'order', cat: 'orders', title: 'Order', keys: 'auftrag kaufauftrag verkaufsauftrag ordertyp',
    text: [
      'Eine Order ist ein Auftrag an den Broker, ein Wertpapier zu kaufen oder zu verkaufen. Sie enthält mindestens Wertpapier, Richtung (Kauf/Verkauf), Menge oder Betrag und den Ordertyp.',
      'Die wichtigsten Ordertypen sind die Market-Order (sofort zum aktuellen Kurs), die Limit-Order (nur zu einem bestimmten Preis oder besser) und die Stop-Order (wird erst ab einem bestimmten Kurs ausgelöst, z. B. als Stop-Loss).',
    ],
    ex: '„Kaufe 2 Apple-Aktien, höchstens zu 320 $“ ist eine Limit-Kauforder.',
    easy: ['Eine Order ist dein Auftrag: „Kauf mir das“ oder „Verkauf das“. Du kannst sofort handeln oder Bedingungen festlegen.'],
    see: ['market-order', 'limit-order', 'stop-loss'],
  },
  {
    id: 'market-order', cat: 'orders', title: 'Market-Order (Sofort-Order)', keys: 'bestens billigst sofort marktorder market',
    text: [
      'Eine Market-Order wird sofort zum nächsten verfügbaren Preis ausgeführt („billigst“ beim Kauf, „bestens“ beim Verkauf). Die Ausführung ist so gut wie sicher, der genaue Preis aber nicht – besonders bei schnellen Märkten oder wenig gehandelten Werten.',
      'In der App holt das Spiel direkt vor der Ausführung den neuesten echten Kurs. Ist die US-Börse zu, wird eine Aktien- oder ETF-Order je nach Einstellung vorgemerkt und zum ersten Kurs nach der Öffnung ausgeführt. Krypto wird jederzeit sofort ausgeführt.',
    ],
    ex: 'Du kaufst Microsoft per Sofort-Order für 1.000 $. Die App holt den aktuellen Kurs (z. B. 412,35 $) und bucht rund 2,425 Aktien.',
    easy: ['Sofort-Order heißt: „Kauf jetzt, zum aktuellen Preis.“ Das geht schnell, der Preis kann aber minimal vom angezeigten abweichen.'],
    see: ['limit-order', 'slippage', 'spread'],
  },
  {
    id: 'limit-order', cat: 'orders', title: 'Limit-Order', keys: 'limit preisgrenze kauflimit verkaufslimit',
    text: [
      'Mit einer Limit-Order legst du einen Höchstpreis (Kauf) oder Mindestpreis (Verkauf) fest. Ein Kauf-Limit wird nur ausgeführt, wenn der Kurs das Limit erreicht oder unterschreitet; ein Verkauf-Limit erst, wenn der Kurs das Limit erreicht oder übersteigt. Ob sie ausgeführt wird, ist nicht sicher.',
      'Im Spiel wird eine Limit-Order zum dann aktuellen echten Kurs ausgeführt, solange die App geöffnet ist – bei Aktien und ETFs nur während der Börsenzeit, bei Krypto rund um die Uhr. Das Geld für Kauf-Limits wird reserviert; die Order gilt, bis du sie löschst.',
    ],
    ex: 'Apple steht bei 335 $. Dein Kauf-Limit bei 320 $ greift erst, wenn Apple auf 320 $ oder darunter fällt.',
    easy: ['Mit einem Limit sagst du: „Kauf nur, wenn es höchstens so viel kostet“ – oder „Verkauf nur, wenn ich mindestens so viel bekomme.“'],
    see: ['market-order', 'stop-loss', 'gueltigkeit'],
  },
  {
    id: 'stop-loss', cat: 'orders', title: 'Stop-Loss', keys: 'stop verlustbegrenzung stop-limit stopp absicherung',
    text: [
      'Ein Stop-Loss ist eine Verkaufsorder, die erst ausgelöst wird, wenn der Kurs auf einen festgelegten Stop-Kurs oder darunter fällt. Dann wird sie zur Market-Order und zum nächsten verfügbaren Kurs ausgeführt – bei einem Kurssturz oder einer Kurslücke kann das deutlich unter dem Stop sein.',
      'Eine Stop-Limit-Order wird nach dem Auslösen zur Limit-Order: Sie schützt vor schlechten Preisen, wird bei einem Absturz aber eventuell gar nicht ausgeführt. Im Spiel wird der Stop-Loss geprüft, solange die App geöffnet ist (Aktien während der Börsenzeit, Krypto rund um die Uhr).',
    ],
    ex: 'Du hast Tesla zu 250 $ gekauft und setzt einen Stop-Loss bei 225 $. Fällt der Kurs auf 225 $, wird automatisch verkauft – dein Verlust ist auf etwa 10 % begrenzt.',
    easy: ['Ein Stop-Loss ist eine Notbremse: Fällt der Kurs zu tief, wird automatisch verkauft, damit der Verlust nicht noch größer wird.'],
    see: ['trailing-stop', 'positionsgroesse', 'slippage'],
  },
  {
    id: 'trailing-stop', cat: 'orders', title: 'Trailing Stop', keys: 'nachziehender stop trailing',
    text: [
      'Ein Trailing Stop ist ein Stop-Loss, der dem Kurs nach oben automatisch folgt – mit festem Abstand in Prozent oder Dollar. Fällt der Kurs, bleibt der Stop stehen. So werden Gewinne teilweise gesichert, ohne den Anstieg zu begrenzen.',
      'Diese App bietet keinen automatischen Trailing Stop – du kannst ihn aber nachbilden, indem du deinen Stop-Loss bei steigenden Kursen von Hand höher setzt.',
    ],
    ex: 'Trailing Stop 10 %: Steigt die Aktie von 100 $ auf 150 $, wandert der Stop von 90 $ auf 135 $. Fällt sie dann auf 135 $, wird verkauft – mit 35 % Gewinn.',
    easy: ['Ein Trailing Stop ist eine Notbremse, die mitwandert: Steigt der Kurs, rückt sie nach oben. So sicherst du einen Teil deines Gewinns.'],
    see: ['stop-loss'],
  },
  {
    id: 'spread', cat: 'orders', title: 'Spread (Geld- und Briefkurs)', keys: 'geldkurs briefkurs bid ask spanne',
    text: [
      'Der Spread ist die Differenz zwischen Briefkurs (Ask, bester Verkaufspreis) und Geldkurs (Bid, bester Kaufpreis) im Orderbuch. Wer sofort kauft, zahlt den höheren Briefkurs; wer sofort verkauft, erhält den niedrigeren Geldkurs.',
      'Bei großen, viel gehandelten Aktien beträgt der Spread oft nur einen Cent. Bei kleinen Werten, außerhalb der Börsenzeit oder in hektischen Phasen kann er deutlich größer sein – das sind versteckte Handelskosten.',
    ],
    ex: 'Geld 99,95 $ / Brief 100,05 $: Der Spread beträgt 0,10 $ (0,1 %). Kaufst und verkaufst du sofort, verlierst du diese 0,10 $ pro Aktie.',
    easy: ['Der Spread ist der kleine Unterschied zwischen Kauf- und Verkaufspreis – wie beim Geldwechseln am Flughafen.'],
    see: ['liquiditaet', 'slippage', 'kurs'],
  },
  {
    id: 'slippage', cat: 'orders', title: 'Slippage', keys: 'schlupf ausführungspreis abweichung',
    text: [
      'Slippage ist der Unterschied zwischen dem erwarteten Preis einer Order und dem tatsächlichen Ausführungspreis. Sie entsteht, wenn sich der Kurs zwischen Auftrag und Ausführung bewegt oder nicht genug Angebot zum erwarteten Preis vorhanden ist.',
      'Slippage betrifft vor allem Market- und Stop-Orders in schnellen Märkten, bei Nachrichten oder bei wenig gehandelten Werten. Limit-Orders verhindern negative Slippage, werden dafür aber eventuell nicht ausgeführt.',
    ],
    ex: 'Dein Stop-Loss liegt bei 50 $. Nach schlechten Zahlen eröffnet die Aktie bei 44 $ – verkauft wird zu 44 $, also mit 6 $ Slippage.',
    easy: ['Slippage heißt: Der Preis beim Kauf oder Verkauf ist ein bisschen anders als gedacht, weil sich der Kurs in der Zwischenzeit bewegt hat.'],
    see: ['spread', 'stop-loss', 'market-order'],
  },
  {
    id: 'gueltigkeit', cat: 'orders', title: 'Gültigkeit einer Order', keys: 'gtc tagesorder good till cancelled ablauf',
    text: [
      'Bei echten Brokern hat jede Limit- oder Stop-Order eine Gültigkeit: Eine Tagesorder verfällt am Ende des Handelstages, eine „Good Till Cancelled“-Order (GTC) gilt bis zur Ausführung oder Löschung – bei vielen Brokern mit einem maximalen Datum.',
      'Im Spiel gelten offene Orders, bis sie ausgeführt werden oder du sie löschst. Du findest sie auf der Detailseite des Wertes und im Pro-Modus im Depot.',
    ],
    ex: 'Eine Tagesorder mit Kauf-Limit 95 $ verfällt um 22:00 Uhr, wenn der Kurs bis dahin nicht auf 95 $ gefallen ist.',
    easy: ['Eine Order mit Bedingung wartet, bis die Bedingung eintritt. Im Spiel wartet sie so lange, bis du sie selbst löschst.'],
    see: ['limit-order', 'stop-loss'],
  },
  {
    id: 'ordergebuehren', cat: 'orders', title: 'Ordergebühren', keys: 'gebühr kosten provision handelskosten gebuehr',
    text: [
      'Ordergebühren sind die Kosten, die ein Broker pro Kauf oder Verkauf verlangt – als Festbetrag, als Prozentsatz oder kombiniert. Dazu kommen indirekte Kosten wie der Spread und bei Fonds laufende Kosten (TER).',
      'Gerade bei kleinen Beträgen und häufigem Handeln fressen Gebühren einen großen Teil der Rendite. Im Spiel kannst du Ordergebühren in den Einstellungen einschalten; sie werden zum Kaufpreis gerechnet bzw. vom Verkaufserlös abgezogen.',
    ],
    ex: '1 $ Gebühr bei einer Order über 50 $ sind 2 % – die Aktie muss erst 2 % steigen, bevor du im Plus bist. Bei 5.000 $ sind es nur 0,02 %.',
    easy: ['Gebühren sind der Preis für das Kaufen und Verkaufen. Wer oft mit kleinen Beträgen handelt, zahlt dadurch viel drauf.'],
    see: ['spread', 'ter', 'einstandskurs'],
  },
  {
    id: 'einstandskurs', cat: 'orders', title: 'Einstandskurs (Ø-Kaufkurs)', keys: 'kaufkurs durchschnitt einstand durchschnittspreis',
    text: [
      'Der Einstandskurs ist der durchschnittliche Preis, den du pro Anteil bezahlt hast – inklusive Gebühren. Kaufst du mehrmals zu unterschiedlichen Kursen nach, wird der Durchschnitt gewichtet nach Menge berechnet.',
      'Gewinn oder Verlust einer Position ergibt sich aus aktuellem Kurs minus Einstandskurs. Beim Teilverkauf bleibt der Einstandskurs der restlichen Anteile gleich.',
    ],
    ex: 'Du kaufst 2 Aktien zu 100 $ und 2 zu 120 $. Dein Einstandskurs: (200 $ + 240 $) ÷ 4 = 110 $.',
    easy: ['Der Einstandskurs ist dein Durchschnittspreis pro Aktie. Liegt der aktuelle Kurs darüber, bist du im Plus.'],
    see: ['gewinn-verlust', 'sparplan'],
  },
  {
    id: 'leerverkauf', cat: 'hebel', title: 'Leerverkauf (Short)', keys: 'short shorten short selling wetten auf fallende kurse eindecken leerverkaufen',
    text: [
      'Beim Leerverkauf verkauft man Aktien, die man nicht besitzt – sie werden gegen Gebühr geliehen –, in der Hoffnung, sie später billiger zurückzukaufen und zurückzugeben. Man gewinnt also bei fallenden und verliert bei steigenden Kursen. Weil ein Kurs beliebig steigen kann, ist der mögliche Verlust theoretisch unbegrenzt.',
      'Im Spiel kannst du Aktien, ETFs und Kryptowährungen über „Hebel/Short“ leerverkaufen, auch ohne Hebel (1×). Dein Einsatz wird als Sicherheitsleistung (Margin) vom Bargeld geblockt, täglich fallen Leihkosten an. Bei 25 % Verlust auf die Margin gibt es eine Warnung, bei 50 % wird die Position automatisch geschlossen. Shorts auf Aktien und ETFs gehen nur zur Handelszeit, Krypto rund um die Uhr.',
    ],
    ex: 'Short bei 100 $, Rückkauf bei 80 $: 20 $ Gewinn je Aktie. Steigt die Aktie auf 150 $, beträgt der Verlust 50 $ je Aktie – bei 250 $ wären es schon 150 $, mehr als der ursprüngliche Verkaufserlös.',
    easy: ['Leerverkauf ist eine Wette auf fallende Kurse. Steigt der Kurs, verlierst du – im Extremfall mehr, als du eingesetzt hast. Im Spiel schützt dich eine automatische Schließung.'],
    see: ['long-short', 'margin', 'short-squeeze'],
  },

  // ---------------- ETFs ----------------
  {
    id: 'etf', cat: 'etfs', title: 'ETF', keys: 'exchange traded fund indexfonds fonds passiv',
    text: [
      'Ein ETF (Exchange Traded Fund) ist ein börsengehandelter Fonds, der meist einen Index passiv nachbildet. Mit einem Kauf erwirbst du Anteile an einem Korb aus vielen Wertpapieren – breite Streuung zu geringen Kosten. Als Sondervermögen ist das Fondsvermögen bei einer Pleite des Anbieters geschützt.',
      'In der EU dürfen Privatanleger US-ETFs wie SPY meist nicht kaufen (es fehlt das vorgeschriebene Basisinformationsblatt); dort gibt es gleichwertige UCITS-ETFs auf dieselben Indizes. Im Spiel kannst du die US-ETFs mit echten Kursen nutzen.',
    ],
    ex: 'Mit einem Anteil des SPY für rund 700 $ bist du an allen 500 Unternehmen des S&P 500 beteiligt – entsprechend ihrem Gewicht im Index.',
    easy: ['Ein ETF ist ein Paket aus vielen Aktien. Mit einem Kauf hast du gleich ganz viele Firmen – das verteilt das Risiko.'],
    see: ['ter', 'index', 'diversifikation', 'sparplan'],
  },
  {
    id: 'ter', cat: 'etfs', title: 'TER und Tracking Difference', keys: 'kosten gesamtkostenquote expense ratio laufende kosten tracking',
    text: [
      'Die TER (Total Expense Ratio, Gesamtkostenquote) gibt die jährlichen laufenden Kosten eines Fonds in Prozent an. Sie wird nicht extra abgebucht, sondern täglich anteilig dem Fondsvermögen entnommen und mindert so die Wertentwicklung.',
      'Aussagekräftiger ist die Tracking Difference: die tatsächliche Abweichung der ETF-Rendite von seinem Index über ein Jahr. Sie enthält alle Kosten, aber auch Erträge, etwa aus Wertpapierleihe.',
    ],
    ex: 'Eine TER von 0,07 % kostet bei 10.000 $ Anlage etwa 7 $ pro Jahr; ein aktiver Fonds mit 1,5 % kostet 150 $.',
    easy: ['Die TER ist die jährliche Gebühr eines ETFs. Je kleiner, desto mehr von der Rendite bleibt bei dir.'],
    see: ['etf', 'ordergebuehren'],
  },
  {
    id: 'ausschuettend-thesaurierend', cat: 'etfs', title: 'Ausschüttend oder thesaurierend', keys: 'thesaurierend ausschüttend acc dist wiederanlage',
    text: [
      'Ausschüttende ETFs zahlen die Dividenden der enthaltenen Firmen regelmäßig an die Anleger aus. Thesaurierende ETFs legen sie automatisch wieder an – das nutzt den Zinseszinseffekt ohne eigenes Zutun.',
      'Die meisten US-ETFs (z. B. SPY) schütten aus. Bei europäischen ETFs gibt es oft beide Varianten, gekennzeichnet mit „Dist“ (ausschüttend) und „Acc“ (thesaurierend). Steuerlich werden die Varianten unterschiedlich behandelt.',
    ],
    ex: 'Ein ETF mit 1,5 % Dividendenrendite zahlt bei 10.000 $ Anlage etwa 150 $ im Jahr aus – oder legt sie (thesaurierend) direkt wieder an.',
    easy: ['Ausschüttend: Du bekommst die Gewinne aufs Konto. Thesaurierend: Sie werden automatisch wieder angelegt.'],
    see: ['dividende', 'zinseszins'],
  },
  {
    id: 'replikation', cat: 'etfs', title: 'Replikation (physisch oder synthetisch)', keys: 'nachbildung swap sampling physisch synthetisch',
    text: [
      'Physisch replizierende ETFs kaufen die Wertpapiere des Index tatsächlich – vollständig oder als repräsentative Auswahl (Sampling). Synthetische ETFs halten einen anderen Wertpapierkorb und tauschen dessen Rendite per Swap-Vertrag mit einer Bank gegen die Indexrendite.',
      'Synthetische ETFs haben ein kleines Kontrahentenrisiko (die Swap-Bank), das gesetzlich begrenzt ist. Sie können Märkte abbilden, die physisch schwer zugänglich sind.',
    ],
    ex: 'Ein physischer S&P-500-ETF besitzt tatsächlich Aktien von Apple, Microsoft, Nvidia & Co. in den Indexgewichten.',
    easy: ['Physisch: Der ETF kauft die Aktien wirklich. Synthetisch: Er bekommt die Rendite über einen Vertrag mit einer Bank.'],
    see: ['etf', 'ter'],
  },
  {
    id: 'sparplan', cat: 'etfs', title: 'Sparplan und Cost-Average-Effekt', keys: 'sparen monatlich durchschnittskosteneffekt dca regelmäßig',
    text: [
      'Bei einem Sparplan investierst du regelmäßig einen festen Betrag, z. B. monatlich. Weil du bei niedrigen Kursen automatisch mehr Anteile bekommst und bei hohen weniger, glättet sich dein Einstandskurs (Cost-Average-Effekt).',
      'Ein Sparplan nimmt die Frage nach dem „richtigen Zeitpunkt“ heraus und hilft gegen emotionale Entscheidungen. Rechnerisch ist eine Einmalanlage bei langfristig steigenden Märkten zwar oft etwas besser, das Risiko eines ungünstigen Einstiegs ist aber höher.',
    ],
    ex: '3 Monate je 100 $ bei Kursen von 50 $, 40 $ und 50 $: Du bekommst 2 + 2,5 + 2 = 6,5 Anteile; Ø-Preis 46,15 $ statt 46,67 $.',
    easy: ['Mit einem Sparplan legst du jeden Monat den gleichen Betrag an. Ist der Kurs niedrig, bekommst du mehr Anteile – das gleicht sich aus.'],
    see: ['einstandskurs', 'zinseszins', 'emotionen'],
  },
  {
    id: 'msci-world', cat: 'etfs', title: 'MSCI World', keys: 'welt weltweit industrieländer urth msci',
    text: [
      'Der MSCI World enthält rund 1.400 große und mittelgroße Unternehmen aus 23 Industrieländern und deckt dort etwa 85 % des Börsenwerts ab. Er ist nach Marktkapitalisierung gewichtet – US-Firmen machen rund 70 % aus.',
      'Schwellenländer wie China oder Indien sind nicht enthalten; dafür gibt es den MSCI Emerging Markets bzw. den MSCI ACWI (Welt inklusive Schwellenländer). Die App misst den MSCI World über den ETF URTH.',
    ],
    ex: 'Wer einen MSCI-World-ETF kauft, besitzt mit einem Kauf Anteile an Apple, Nestlé, Toyota, SAP und über 1.000 weiteren Firmen.',
    easy: ['Der MSCI World ist ein Index mit rund 1.400 großen Firmen aus vielen reichen Ländern – fast die ganze Welt der Aktien in einem Paket.'],
    see: ['index', 'diversifikation', 'waehrungsrisiko'],
  },
  {
    id: 'sp500', cat: 'etfs', title: 'S&P 500', keys: 'spy s&p standard poors usa 500',
    text: [
      'Der S&P 500 umfasst 500 große US-Unternehmen und deckt rund 80 % des US-Börsenwerts ab. Er ist nach Marktkapitalisierung (Streubesitz) gewichtet; ein Komitee entscheidet über die Aufnahme, unter anderem muss das Unternehmen profitabel sein.',
      'Der S&P 500 gilt als wichtigster Maßstab für „den Aktienmarkt“. Der ETF SPY ist einer der meistgehandelten Wertpapiere der Welt – die App nutzt ihn als Vergleichswert.',
    ],
    ex: 'Die größten Gewichte haben Tech-Konzerne wie Nvidia, Microsoft und Apple – zusammen machen die 10 größten Werte über ein Drittel des Index aus.',
    easy: ['Der S&P 500 ist ein Index der 500 größten US-Firmen. Wenn Leute sagen „der Markt ist gestiegen“, meinen sie oft ihn.'],
    see: ['index', 'benchmark', 'klumpenrisiko'],
  },
  {
    id: 'nasdaq100', cat: 'etfs', title: 'Nasdaq-100', keys: 'qqq nasdaq technologie tech',
    text: [
      'Der Nasdaq-100 enthält die 100 größten an der Nasdaq notierten Unternehmen ohne Finanzwerte. Er ist stark von Technologie und Wachstumsfirmen geprägt und schwankt daher meist stärker als der S&P 500.',
      'Der bekannteste ETF darauf ist QQQ. In starken Tech-Phasen lief der Nasdaq-100 dem breiten Markt oft davon, in Zinsanstiegsphasen fiel er dafür deutlich stärker (2022: rund –33 %).',
    ],
    ex: 'Microsoft, Apple, Nvidia, Amazon und Alphabet bilden zusammen einen großen Teil des Nasdaq-100.',
    easy: ['Der Nasdaq-100 ist ein Index der 100 größten Firmen an der Technologie-Börse Nasdaq. Er steigt und fällt oft stärker als andere.'],
    see: ['sp500', 'volatilitaet', 'branchen-etf'],
  },
  {
    id: 'small-caps', cat: 'etfs', title: 'Small Caps und Mid Caps', keys: 'nebenwerte kleine firmen russell 2000 iwm mid caps smallcaps',
    text: [
      'Small Caps sind Aktien kleinerer börsennotierter Unternehmen (in den USA grob unter 2 bis 3 Mrd. $ Börsenwert), Mid Caps liegen zwischen Small und Large Caps. Bekannte Indizes sind der Russell 2000 und der S&P 600 (Small Caps) sowie der S&P 400 (Mid Caps).',
      'Kleine Firmen können stärker wachsen, sind aber anfälliger für Konjunktur und Zinsen, werden weniger gehandelt (größere Spreads) und schwanken stärker. Historisch gab es lange Phasen, in denen Small Caps besser – und andere, in denen sie schlechter liefen als große Werte.',
    ],
    ex: 'Ein Russell-2000-ETF (IWM) enthält rund 2.000 kleinere US-Firmen – viele davon kennt man kaum.',
    easy: ['Small Caps sind kleinere Firmen an der Börse. Sie können schneller wachsen, ihre Kurse schwanken aber auch stärker.'],
    see: ['marktkapitalisierung', 'liquiditaet', 'volatilitaet'],
  },
  {
    id: 'branchen-etf', cat: 'etfs', title: 'Branchen- und Themen-ETFs', keys: 'sektor thema halbleiter cybersecurity clean energy sektoren',
    text: [
      'Branchen-ETFs bilden einen Wirtschaftssektor ab (z. B. Technologie, Gesundheit, Banken), Themen-ETFs einen Trend (z. B. Halbleiter, künstliche Intelligenz, saubere Energie, Cybersicherheit).',
      'Sie sind weniger breit gestreut als Welt- oder Gesamtmarkt-ETFs: Läuft die Branche schlecht, trifft es alle enthaltenen Firmen gleichzeitig. Viele Themen-ETFs werden aufgelegt, wenn ein Thema bereits stark gestiegen ist.',
    ],
    ex: 'Der Halbleiter-ETF SOXX enthält Chip-Firmen wie Nvidia, Broadcom und AMD – er kann in einem Jahr +60 % und im nächsten –35 % machen.',
    easy: ['Branchen-ETFs kaufen viele Firmen aus einem Bereich, z. B. nur Chip-Hersteller. Das ist spannender, aber riskanter als ein ETF auf die ganze Welt.'],
    see: ['klumpenrisiko', 'diversifikation', 'etf'],
  },
  {
    id: 'anleihe', cat: 'etfs', title: 'Anleihe und Anleihen-ETF', keys: 'bond rente staatsanleihe zinsen kupon rendite laufzeit tlt',
    text: [
      'Eine Anleihe ist ein verzinstes Wertpapier: Du leihst einem Staat oder Unternehmen Geld, bekommst regelmäßig Zinsen (Kupon) und am Ende der Laufzeit den Nennwert zurück. Das Risiko hängt von der Bonität des Schuldners ab.',
      'Anleihekurse bewegen sich entgegengesetzt zu den Marktzinsen: Steigen die Zinsen, fallen die Kurse bestehender Anleihen – umso stärker, je länger die Restlaufzeit (Duration). Anleihen-ETFs bündeln viele Anleihen, haben aber keine feste Endfälligkeit.',
    ],
    ex: 'Langlaufende US-Staatsanleihen (ETF TLT) verloren 2022 rund 30 %, weil die Zinsen stark stiegen; kurzlaufende (SHY) nur wenige Prozent.',
    easy: ['Mit einer Anleihe verleihst du Geld und bekommst Zinsen dafür. Anleihen schwanken meist weniger als Aktien, bringen aber auch weniger.'],
    see: ['inflation', 'asset-allokation'],
  },
  {
    id: 'rohstoffe', cat: 'etfs', title: 'Rohstoffe und Gold', keys: 'gold silber öl rohstoff etc gld commodity',
    text: [
      'Rohstoffe wie Gold, Silber, Öl oder Kupfer lassen sich über börsengehandelte Produkte handeln. Gold-ETFs wie GLD sind mit physischem Gold hinterlegt; Öl-Produkte (z. B. USO) investieren dagegen in Terminkontrakte, bei denen durch das regelmäßige „Rollen“ Verluste entstehen können.',
      'Rohstoffe werfen keine laufenden Erträge ab. Gold gilt als Krisenwährung und Inflationsschutz, schwankt aber ebenfalls deutlich. Minenaktien (z. B. GDX) reagieren meist noch stärker als der Rohstoff selbst.',
    ],
    ex: 'Steigt der Goldpreis um 10 %, steigen Goldminen-Aktien oft um 20 % oder mehr – fallen aber auch entsprechend stärker.',
    easy: ['Mit Rohstoff-ETFs kannst du auf Gold, Öl und Co. setzen, ohne Barren im Keller. Gold gilt als „sicherer Hafen“ in Krisen.'],
    see: ['asset-allokation', 'inflation'],
  },

  // ---------------- Krypto ----------------
  {
    id: 'kryptowaehrung', cat: 'krypto', title: 'Kryptowährung', keys: 'krypto coin token digitalwährung crypto',
    text: [
      'Kryptowährungen sind digitale Werte, deren Besitz und Übertragung auf einer Blockchain kryptografisch gesichert werden – ohne zentrale Bank. Ihr Preis entsteht rein aus Angebot und Nachfrage; einen inneren Wert wie Unternehmensgewinne gibt es nicht.',
      'Krypto wird rund um die Uhr an vielen Börsen gehandelt und schwankt deutlich stärker als Aktien; Rückgänge von 50 bis 80 % kamen mehrfach vor. Im Spiel kommen die Kurse live von der Börse Coinbase, und du kannst auch kleine Bruchteile wie 0,0015 BTC kaufen.',
    ],
    ex: 'Bitcoin fiel von rund 69.000 $ (November 2021) auf unter 16.000 $ (November 2022) – ein Rückgang von über 75 %.',
    easy: ['Kryptowährungen sind digitales Geld ohne Bank. Man kann sie Tag und Nacht handeln – ihre Preise springen aber oft stark rauf und runter.'],
    see: ['bitcoin', 'blockchain', 'volatilitaet', 'krypto-boerse'],
  },
  {
    id: 'bitcoin', cat: 'krypto', title: 'Bitcoin', keys: 'btc satoshi digitales gold',
    text: [
      'Bitcoin ist die erste und größte Kryptowährung, 2009 von einer Person oder Gruppe unter dem Namen Satoshi Nakamoto gestartet. Die Menge ist auf 21 Millionen BTC begrenzt; neue Bitcoin entstehen durch Mining (Proof of Work).',
      'Wegen der festen Obergrenze wird Bitcoin oft „digitales Gold“ genannt. Die kleinste Einheit ist 1 Satoshi = 0,00000001 BTC. Seit 2024 gibt es in den USA Bitcoin-ETFs (z. B. IBIT, FBTC).',
    ],
    ex: 'Bei einem Kurs von 46.000 $ kosten 0,001 BTC genau 46 $.',
    easy: ['Bitcoin ist die bekannteste Kryptowährung. Es wird nie mehr als 21 Millionen davon geben – deshalb nennen manche es „digitales Gold“.'],
    see: ['halving', 'mining-staking', 'kryptowaehrung'],
  },
  {
    id: 'ethereum', cat: 'krypto', title: 'Ethereum (Ether)', keys: 'eth smart contract ether',
    text: [
      'Ethereum ist eine Blockchain-Plattform, auf der Programme (Smart Contracts) laufen – etwa für dezentrale Finanzanwendungen, Stablecoins oder NFTs. Die zugehörige Währung heißt Ether (ETH) und wird für Transaktionsgebühren („Gas“) gebraucht.',
      'Seit September 2022 („The Merge“) nutzt Ethereum Proof of Stake statt Mining und verbraucht dadurch rund 99,9 % weniger Energie. Eine feste Obergrenze der Menge gibt es nicht.',
    ],
    ex: 'Wer einen Stablecoin wie USDC verschickt, zahlt die Gebühr dafür oft in Ether.',
    easy: ['Ethereum ist eine Art Weltcomputer für Krypto-Programme. Seine Währung heißt Ether und ist die zweitgrößte Kryptowährung.'],
    see: ['blockchain', 'stablecoin', 'mining-staking'],
  },
  {
    id: 'blockchain', cat: 'krypto', title: 'Blockchain', keys: 'kette blöcke dezentral ledger',
    text: [
      'Eine Blockchain ist ein dezentral geführtes Kassenbuch: Transaktionen werden in Blöcken gebündelt, die kryptografisch miteinander verkettet sind. Tausende Rechner (Knoten) halten eine Kopie und einigen sich über ein Konsensverfahren auf den gültigen Stand.',
      'Einmal bestätigte Einträge lassen sich praktisch nicht mehr ändern. Dadurch braucht es keine zentrale Stelle wie eine Bank, um Überweisungen zu bestätigen.',
    ],
    ex: 'Bei Bitcoin entsteht etwa alle 10 Minuten ein neuer Block mit den Transaktionen der letzten Minuten.',
    easy: ['Eine Blockchain ist ein Notizbuch, das viele Computer gleichzeitig führen. Was einmal drinsteht, kann keiner heimlich ändern.'],
    see: ['bitcoin', 'mining-staking'],
  },
  {
    id: 'wallet', cat: 'krypto', title: 'Wallet und Private Key', keys: 'geldbörse schlüssel seed phrase hardware wallet',
    text: [
      'Eine Wallet verwaltet die Schlüssel zu deinen Kryptowerten. Wer den privaten Schlüssel (Private Key) bzw. die Wiederherstellungsphrase (Seed) kennt, hat die volle Kontrolle – ohne Bank, die einen Fehler rückgängig machen könnte.',
      'Liegen Coins bei einer Börse, verwahrt diese die Schlüssel für dich („Not your keys, not your coins“). Eigene Hardware-Wallets schützen vor Börsenpleiten, aber verlorene Schlüssel bedeuten verlorene Coins.',
    ],
    ex: 'Die Pleite der Börse FTX (2022) zeigte: Kunden, deren Coins dort lagen, kamen lange nicht an ihr Geld.',
    easy: ['Eine Wallet ist dein digitaler Geldbeutel für Krypto. Wer das Passwort (den Schlüssel) verliert, verliert auch das Geld.'],
    see: ['krypto-boerse', 'kryptowaehrung'],
  },
  {
    id: 'stablecoin', cat: 'krypto', title: 'Stablecoin', keys: 'usdt usdc tether dollar gekoppelt',
    text: [
      'Stablecoins sind Kryptowährungen, deren Wert an eine Referenz gekoppelt ist, meist 1:1 an den US-Dollar. Die großen (USDT, USDC) sind durch Reserven wie Bargeld und kurzlaufende US-Staatsanleihen gedeckt.',
      'Sie dienen im Kryptohandel als „Parkplatz“ und Zahlungsmittel. Risiken sind die Qualität der Reserven und die Vertrauenswürdigkeit des Herausgebers; algorithmische Stablecoins ohne Deckung sind bereits gescheitert (TerraUSD 2022).',
    ],
    ex: '1 USDC soll immer etwa 1 $ wert sein – egal, wie stark Bitcoin gerade schwankt.',
    easy: ['Ein Stablecoin ist Krypto-Geld, das immer ungefähr 1 Dollar wert sein soll. Er schwankt kaum.'],
    see: ['kryptowaehrung', 'ethereum'],
  },
  {
    id: 'halving', cat: 'krypto', title: 'Halving', keys: 'halbierung belohnung miner block reward',
    text: [
      'Beim Bitcoin-Halving halbiert sich die Belohnung für neu geschürfte Blöcke – alle 210.000 Blöcke, also etwa alle vier Jahre. So wird das Angebot neuer Bitcoin planbar knapper, bis um das Jahr 2140 die 21 Millionen erreicht sind.',
      'Das letzte Halving fand im April 2024 statt (von 6,25 auf 3,125 BTC pro Block). Viele Anleger verbinden Halvings mit Kursanstiegen; ob der Zusammenhang auch künftig gilt, ist offen.',
    ],
    ex: '2009 gab es 50 BTC pro Block, 2012 25, 2016 12,5, 2020 6,25 und 2024 3,125.',
    easy: ['Beim Halving bekommen die Bitcoin-Schürfer nur noch halb so viele neue Bitcoin. Dadurch kommen weniger neue Bitcoin auf den Markt.'],
    see: ['bitcoin', 'mining-staking'],
  },
  {
    id: 'altcoin', cat: 'krypto', title: 'Altcoins', keys: 'alternative coins solana xrp cardano dogecoin memecoin',
    text: [
      'Altcoins sind alle Kryptowährungen außer Bitcoin – von großen Plattformen wie Ethereum und Solana bis zu Spaß-Coins wie Dogecoin. Viele verfolgen eigene technische Ansätze, etwa schnellere oder günstigere Transaktionen.',
      'Altcoins schwanken meist noch stärker als Bitcoin und hängen in Krisen oft an dessen Kursentwicklung. Tausende Projekte sind bereits wieder verschwunden.',
    ],
    ex: 'Fällt Bitcoin an einem Tag um 5 %, verlieren kleinere Altcoins nicht selten 10 % oder mehr.',
    easy: ['Altcoins sind alle Kryptowährungen außer Bitcoin. Sie sind oft noch wilder und riskanter.'],
    see: ['kryptowaehrung', 'volatilitaet', 'totalverlust'],
  },
  {
    id: 'krypto-boerse', cat: 'krypto', title: 'Krypto-Börse (Coinbase)', keys: 'coinbase binance kraken handelsplatz exchange',
    text: [
      'Krypto-Börsen sind Handelsplätze für Kryptowährungen, z. B. Coinbase, Kraken oder Binance. Anders als Aktienbörsen sind sie rund um die Uhr geöffnet, und die Preise können sich zwischen den Börsen leicht unterscheiden.',
      'Die App nutzt die Kurse der großen US-Börse Coinbase (über Finnhub, live) – auch die Kursverläufe kommen von Coinbase. Die Tagesveränderung zählt ab 0:00 Uhr Weltzeit, weil es keinen Börsenschluss gibt.',
    ],
    ex: 'BTC-USD auf Coinbase heißt: Preis von 1 Bitcoin in US-Dollar auf der Börse Coinbase.',
    easy: ['Eine Krypto-Börse ist der Marktplatz für Krypto. Sie macht nie zu. Die App nimmt die echten Preise von Coinbase.'],
    see: ['kryptowaehrung', 'wallet', 'handelszeiten'],
  },
  {
    id: 'mining-staking', cat: 'krypto', title: 'Mining und Staking', keys: 'proof of work proof of stake schürfen validator',
    text: [
      'Mining (Proof of Work) heißt: Rechner lösen aufwendige Rechenaufgaben, um neue Blöcke zu erstellen, und erhalten dafür neue Coins. Das sichert z. B. Bitcoin, verbraucht aber viel Strom.',
      'Beim Staking (Proof of Stake) hinterlegen Teilnehmer ihre Coins als Sicherheit und werden dafür ausgewählt, Blöcke zu bestätigen. Sie erhalten eine Belohnung, riskieren bei Fehlverhalten aber einen Teil ihres Einsatzes. Ethereum, Solana und Cardano nutzen Proof of Stake.',
    ],
    ex: 'Wer Ether staked, erhält derzeit eine jährliche Belohnung von einigen Prozent in ETH.',
    easy: ['Mining: Computer arbeiten, um neue Coins zu bekommen. Staking: Man legt Coins als Pfand hin und bekommt dafür eine Belohnung.'],
    see: ['bitcoin', 'ethereum', 'blockchain'],
  },

  // ---------------- Kennzahlen ----------------
  {
    id: 'kgv', cat: 'kennzahlen', title: 'KGV (Kurs-Gewinn-Verhältnis)', keys: 'kgv pe p/e gewinn je aktie eps bewertung',
    text: [
      'Das KGV teilt den Aktienkurs durch den Gewinn je Aktie (EPS = Nettogewinn ÷ Anzahl Aktien). Es zeigt, wie viele Jahresgewinne Anleger für die Aktie bezahlen. Man unterscheidet das KGV auf Basis vergangener (trailing) und erwarteter Gewinne (forward).',
      'Ein hohes KGV bedeutet hohe Erwartungen an künftiges Wachstum, ein niedriges kann auf eine günstige Bewertung oder auf Probleme hindeuten. Sinnvoll vergleichbar ist das KGV nur innerhalb einer Branche.',
    ],
    ex: 'Kurs 150 $, Gewinn je Aktie 6 $ → KGV 25. Du zahlst also das 25-Fache des jährlichen Gewinns.',
    easy: ['Das KGV sagt, wie teuer eine Aktie im Vergleich zu ihrem Gewinn ist. Hohes KGV = Anleger erwarten viel.'],
    see: ['kbv', 'dividendenrendite', 'marktkapitalisierung'],
  },
  {
    id: 'kbv', cat: 'kennzahlen', title: 'KBV (Kurs-Buchwert-Verhältnis)', keys: 'kbv buchwert price to book substanz',
    text: [
      'Das KBV teilt den Aktienkurs durch den Buchwert je Aktie, also das bilanzielle Eigenkapital pro Aktie. Ein KBV unter 1 bedeutet, dass die Börse das Unternehmen niedriger bewertet als sein Eigenkapital in der Bilanz.',
      'Das KBV eignet sich vor allem für kapitalintensive Branchen wie Banken und Versicherungen. Bei Software- oder Markenfirmen, deren Wert in Patenten, Daten und Marken steckt, ist es wenig aussagekräftig.',
    ],
    ex: 'Kurs 40 $, Buchwert je Aktie 50 $ → KBV 0,8.',
    easy: ['Das KBV vergleicht den Aktienpreis mit dem, was die Firma laut Bilanz besitzt. Unter 1 heißt: Die Börse bewertet sie unter diesem Wert.'],
    see: ['kgv'],
  },
  {
    id: 'dividendenrendite', cat: 'kennzahlen', title: 'Dividendenrendite', keys: 'dividende rendite ausschüttungsquote',
    text: [
      'Die Dividendenrendite ist die jährliche Dividende je Aktie geteilt durch den aktuellen Kurs. Sie zeigt, welchen laufenden Ertrag eine Aktie beim heutigen Preis bringt.',
      'Eine sehr hohe Dividendenrendite kann ein Warnsignal sein: Oft ist sie hoch, weil der Kurs stark gefallen ist – und die Dividende könnte gekürzt werden. Wichtig ist auch die Ausschüttungsquote (Anteil des Gewinns, der ausgezahlt wird).',
    ],
    ex: 'Dividende 2 $ pro Jahr, Kurs 50 $ → Dividendenrendite 4 %.',
    easy: ['Die Dividendenrendite sagt, wie viel Prozent vom Aktienpreis du pro Jahr als Dividende bekommst.'],
    see: ['dividende', 'kgv'],
  },
  {
    id: 'gewinn-verlust', cat: 'kennzahlen', title: 'Gewinn/Verlust (Buchgewinn)', keys: 'g/v gv performance plus minus buchgewinn',
    text: [
      'Der Gewinn oder Verlust einer Position ist der aktuelle Wert minus dem Kaufpreis inklusive Gebühren – in Dollar und in Prozent des Einsatzes. Solange du nicht verkaufst, ist es ein Buchgewinn bzw. Buchverlust („nicht realisiert“).',
      'In der App ist Gewinn grün und Verlust rot. „Heute“ zeigt die Veränderung seit dem Vortagesschluss (Krypto: seit 0:00 Uhr Weltzeit), der Gesamt-G/V die Entwicklung seit deinem Kauf.',
    ],
    ex: '1.000 $ eingesetzt, jetzt 1.100 $ wert → +100 $ bzw. +10 %. Fällt der Wert danach auf 900 $, sind es –100 $ bzw. –10 %.',
    easy: ['Gewinn/Verlust zeigt, wie viel du mit einem Wert gerade im Plus oder Minus bist. Erst beim Verkauf steht er fest.'],
    see: ['realisierter-gewinn', 'einstandskurs', 'prozentpunkte'],
  },
  {
    id: 'realisierter-gewinn', cat: 'kennzahlen', title: 'Realisierte und offene Gewinne', keys: 'realisiert unrealisiert buchgewinn verkauf offen',
    text: [
      'Realisierte Gewinne und Verluste entstehen beim Verkauf: Der Unterschied zwischen Verkaufserlös und Einstandswert steht dann fest. Offene (unrealisierte) Gewinne sind Buchgewinne von Positionen, die du noch hältst – sie ändern sich mit jedem Kurs.',
      'Steuerlich zählen in der Regel nur realisierte Gewinne. Ein typischer Anfängerfehler ist, Gewinner früh zu verkaufen und Verlierer zu lange zu halten, nur um keinen Verlust „realisieren“ zu müssen.',
    ],
    ex: 'Du verkaufst die Hälfte deiner Aktien mit 50 $ Gewinn (realisiert); die andere Hälfte liegt 40 $ im Plus (offen).',
    easy: ['Realisiert = beim Verkauf wirklich verdient oder verloren. Offen = steht nur auf dem Papier, solange du die Aktie noch hast.'],
    see: ['gewinn-verlust', 'trefferquote', 'emotionen'],
  },
  {
    id: 'trefferquote', cat: 'kennzahlen', title: 'Trefferquote', keys: 'hit rate gewinnquote win rate',
    text: [
      'Die Trefferquote ist der Anteil der abgeschlossenen Trades bzw. Verkäufe, die mit Gewinn endeten. Allein sagt sie wenig: Entscheidend ist das Zusammenspiel mit dem Chance-Risiko-Verhältnis, also wie groß die Gewinne im Vergleich zu den Verlusten sind.',
      'Viele erfolgreiche Strategien haben eine Trefferquote unter 50 %, weil einzelne große Gewinne viele kleine Verluste ausgleichen. Umgekehrt kann eine hohe Trefferquote mit wenigen großen Verlusten unterm Strich Geld kosten.',
    ],
    ex: '4 Verkäufe: +50 $, +30 $, –10 $, –120 $. Trefferquote 50 %, aber insgesamt –50 $.',
    easy: ['Die Trefferquote zeigt, wie oft du mit Gewinn verkauft hast. Wichtig ist aber auch, wie groß die Gewinne und Verluste waren.'],
    see: ['realisierter-gewinn', 'positionsgroesse'],
  },
  {
    id: 'prozentpunkte', cat: 'kennzahlen', title: 'Prozent und Prozentpunkte', keys: 'prozentpunkt pp differenz vergleich',
    text: [
      'Prozentpunkte beschreiben den Abstand zwischen zwei Prozentwerten, Prozent dagegen eine relative Veränderung. Steigt ein Zinssatz von 2 % auf 3 %, ist das ein Anstieg um 1 Prozentpunkt – aber um 50 Prozent.',
      'Beim Vergleich mit einem Index rechnet die App in Prozentpunkten: Deine Rendite minus Index-Rendite über denselben Zeitraum.',
    ],
    ex: 'Dein Depot +8 %, S&P 500 +5 % → Du liegst 3 Prozentpunkte vor dem S&P 500.',
    easy: ['Prozentpunkte sind einfach der Abstand zwischen zwei Prozentzahlen: 8 % und 5 % liegen 3 Prozentpunkte auseinander.'],
    see: ['benchmark', 'rendite'],
  },
  {
    id: 'benchmark', cat: 'kennzahlen', title: 'Benchmark', keys: 'vergleichsindex vergleich messlatte outperformance underperformance',
    text: [
      'Eine Benchmark ist ein Vergleichsmaßstab, meist ein Index, an dem man die eigene Anlage misst. Liegt die eigene Rendite darüber, spricht man von Outperformance, darunter von Underperformance.',
      'Ein fairer Vergleich braucht denselben Zeitraum und eine passende Benchmark: Ein Depot aus US-Tech-Aktien misst man eher am Nasdaq-100 als am MSCI World. Die meisten aktiven Fonds schaffen es über lange Zeiträume nicht, ihre Benchmark nach Kosten zu schlagen.',
    ],
    ex: 'Die App zeigt z. B.: „Du liegst 1,20 Prozentpunkte hinter dem Nasdaq-100 – gemessen seit Spielstart.“',
    easy: ['Eine Benchmark ist die Messlatte: Hättest du mit einem einfachen Index-ETF mehr oder weniger verdient als mit deiner eigenen Auswahl?'],
    see: ['index', 'prozentpunkte', 'sp500', 'msci-world'],
  },
  {
    id: 'cagr', cat: 'kennzahlen', title: 'Jährliche Rendite (CAGR)', keys: 'cagr annualisiert pro jahr p.a. durchschnittsrendite',
    text: [
      'Die durchschnittliche jährliche Wachstumsrate (CAGR, Compound Annual Growth Rate) gibt an, um wie viel Prozent eine Anlage pro Jahr gewachsen ist, wenn man den Zinseszins berücksichtigt: (Endwert ÷ Anfangswert)^(1 ÷ Jahre) – 1.',
      'Der einfache Durchschnitt der Jahresrenditen ist irreführend: +50 % und dann –50 % ergeben im Schnitt 0 %, tatsächlich aber einen Verlust von 25 %.',
    ],
    ex: 'Aus 10.000 $ werden in 7 Jahren 20.000 $ → CAGR ≈ 10,4 % pro Jahr.',
    easy: ['Die CAGR sagt, wie viel Prozent eine Anlage im Schnitt pro Jahr gebracht hat – mit dem Zinseszins gerechnet.'],
    see: ['rendite', 'zinseszins'],
  },
  {
    id: 'beta', cat: 'kennzahlen', title: 'Beta', keys: 'beta marktrisiko schwankung korrelation',
    text: [
      'Beta misst, wie stark eine Aktie im Verhältnis zum Gesamtmarkt schwankt. Ein Beta von 1 bedeutet: im Schnitt gleich stark wie der Markt; über 1 stärker, unter 1 schwächer. Ein negatives Beta (selten) heißt: tendenziell gegenläufig.',
      'Beta wird aus vergangenen Kursen berechnet und kann sich ändern. Es erfasst nur das Marktrisiko, nicht firmenspezifische Risiken wie einen Skandal.',
    ],
    ex: 'Beta 1,5: Steigt der S&P 500 um 10 %, stieg die Aktie in der Vergangenheit im Schnitt um etwa 15 % – und fiel entsprechend stärker.',
    easy: ['Beta zeigt, ob eine Aktie stärker oder schwächer schwankt als der Markt. Über 1 heißt: wilder als der Durchschnitt.'],
    see: ['volatilitaet', 'diversifikation'],
  },

  // ---------------- Risiko ----------------
  {
    id: 'diversifikation', cat: 'risiko', title: 'Diversifikation', keys: 'streuung risikostreuung nicht alle eier in einen korb',
    text: [
      'Diversifikation heißt, das Geld auf viele unterschiedliche Anlagen zu verteilen – über Unternehmen, Branchen, Länder und Anlageklassen. Weil sich diese nicht alle gleich entwickeln (geringe Korrelation), sinkt das Gesamtrisiko, ohne dass die erwartete Rendite im gleichen Maß sinkt.',
      'Das firmenspezifische Risiko lässt sich durch Streuung fast vollständig beseitigen, das allgemeine Marktrisiko nicht. Ein breiter Welt-ETF ist die einfachste Form der Diversifikation.',
    ],
    ex: 'Hast du nur eine Aktie und die Firma geht pleite, ist alles weg. Bei 500 Aktien zu je 0,2 % wäre der Schaden kaum spürbar.',
    easy: ['Diversifikation heißt: Leg nicht alle Eier in einen Korb. Verteilst du dein Geld, ist ein einzelner Absturz nicht so schlimm.'],
    see: ['klumpenrisiko', 'asset-allokation', 'etf'],
  },
  {
    id: 'asset-allokation', cat: 'risiko', title: 'Asset-Allokation (Aufteilung)', keys: 'aufteilung vermögensaufteilung anlageklassen gewichtung rebalancing',
    text: [
      'Die Asset-Allokation ist die Aufteilung des Vermögens auf Anlageklassen wie Aktien, Anleihen, Rohstoffe, Krypto und Bargeld. Sie bestimmt den größten Teil von Risiko und Rendite eines Depots – oft mehr als die Auswahl einzelner Werte.',
      'Weil sich Anteile durch Kursbewegungen verschieben, stellt man die Zielaufteilung von Zeit zu Zeit wieder her (Rebalancing). Die App zeigt im Depot die Aufteilung nach Art (Aktien, ETFs, Krypto, Bargeld) und im Pro-Modus nach einzelnen Werten.',
    ],
    ex: 'Ziel 70 % Aktien-ETF, 20 % Anleihen, 10 % Bargeld. Steigen die Aktien stark und machen 80 % aus, verkauft man beim Rebalancing einen Teil.',
    easy: ['Die Aufteilung zeigt, wie viel von deinem Geld in Aktien, ETFs, Krypto oder Bargeld steckt. Sie entscheidet, wie stark dein Depot schwankt.'],
    see: ['diversifikation', 'klumpenrisiko', 'anleihe'],
  },
  {
    id: 'volatilitaet', cat: 'risiko', title: 'Volatilität', keys: 'schwankung schwankungsbreite standardabweichung vix',
    text: [
      'Die Volatilität misst, wie stark der Kurs eines Wertes schwankt – statistisch als Standardabweichung der Renditen, meist aufs Jahr hochgerechnet. Hohe Volatilität bedeutet große Ausschläge in beide Richtungen.',
      'Breite Aktienindizes haben langfristig etwa 15 bis 20 % Jahresvolatilität, einzelne Aktien oft 25 bis 50 %, Bitcoin je nach Phase etwa 40 bis 80 %. Der „Angstindex“ VIX misst die erwartete Volatilität des S&P 500.',
    ],
    ex: 'Bei 20 % Volatilität und 8 % erwarteter Rendite liegen etwa zwei von drei Jahresergebnissen zwischen –12 % und +28 %.',
    easy: ['Volatilität heißt Schwankung. Je höher sie ist, desto mehr springt der Kurs rauf und runter.'],
    see: ['drawdown', 'beta', 'kryptowaehrung'],
  },
  {
    id: 'drawdown', cat: 'risiko', title: 'Maximaler Drawdown', keys: 'rückgang verlust vom hoch max drawdown erholung',
    text: [
      'Der Drawdown ist der Rückgang vom höchsten Stand bis zum anschließenden Tiefpunkt, in Prozent. Der maximale Drawdown ist der größte solche Rückgang in einem Zeitraum – eine wichtige Kennzahl für das Verlustrisiko einer Strategie.',
      'Verluste wiegen schwerer, als sie aussehen: Nach –50 % braucht es +100 %, um wieder auf den alten Stand zu kommen. Die App berechnet deinen größten Rückgang aus dem gespeicherten Verlauf deines Gesamtvermögens.',
    ],
    ex: 'Dein Depot steigt auf 11.000 $ und fällt danach auf 9.900 $: Das ist ein Drawdown von 10 %. Bis zum alten Hoch fehlen dann 11,1 %.',
    easy: ['Der Drawdown zeigt, wie tief es vom höchsten Stand aus bergab ging. Er sagt dir, wie viel Verlust du aushalten musstest.'],
    see: ['volatilitaet', 'allzeithoch', 'bulle-baer'],
  },
  {
    id: 'klumpenrisiko', cat: 'risiko', title: 'Klumpenrisiko', keys: 'konzentration einzelwert übergewicht klumpen',
    text: [
      'Ein Klumpenrisiko entsteht, wenn ein großer Teil des Vermögens von einem einzelnen Wert, einer Branche, einem Land oder einem gemeinsamen Faktor abhängt. Gerät dieser in Schwierigkeiten, trifft es das ganze Depot.',
      'Auch scheinbar breite Indizes können Klumpen haben: Im S&P 500 machen wenige Tech-Konzerne einen großen Anteil aus, im MSCI World die USA rund 70 %. Mehrere Tech-ETFs zusammen sind ebenfalls ein Klumpen.',
    ],
    ex: 'Arbeitest du bei einer Firma, hast dort deine Ersparnisse in Aktien angelegt und die Firma gerät in die Krise, verlierst du womöglich Job und Ersparnis zugleich.',
    easy: ['Klumpenrisiko heißt: Zu viel Geld hängt an einer einzigen Sache. Geht die schief, tut es richtig weh.'],
    see: ['diversifikation', 'asset-allokation', 'sp500'],
  },
  {
    id: 'waehrungsrisiko', cat: 'risiko', title: 'Währungsrisiko', keys: 'dollar euro wechselkurs währung fx',
    text: [
      'Wer in Euro lebt und in US-Dollar anlegt, trägt ein Währungsrisiko: Fällt der Dollar gegenüber dem Euro, sinkt der Wert der Anlage in Euro – auch wenn die Aktie in Dollar unverändert bleibt. Steigt der Dollar, gibt es zusätzlichen Gewinn.',
      'Das Spiel rechnet alles in US-Dollar, damit die Kurse exakt den Börsenkursen entsprechen; Wechselkurse spielen hier keine Rolle. Langfristig gleichen sich Währungsschwankungen bei breit gestreuten Aktienanlagen oft teilweise aus.',
    ],
    ex: 'Eine Aktie steigt in einem Jahr um 10 % in Dollar, der Dollar fällt aber um 10 % gegenüber dem Euro: In Euro hast du ungefähr nichts gewonnen.',
    easy: ['Wenn du in Dollar anlegst, kann auch der Wechselkurs deinen Gewinn vergrößern oder verkleinern. Im Spiel wird alles in Dollar gerechnet.'],
    see: ['msci-world', 'asset-allokation'],
  },
  {
    id: 'hebel', cat: 'hebel', title: 'Hebel (Leverage)', keys: 'hebelprodukte leverage kredit 2x 5x 10x hebeltrading margin trading hebel-etf optionsschein',
    text: [
      'Ein Hebel verstärkt Kursbewegungen: Mit geliehenem Geld steuerst du eine größere Position, als dein Einsatz eigentlich erlaubt. Mit Hebel 5× bewegt sich dein Ergebnis fünfmal so stark wie der Kurs – in beide Richtungen. Schon ein Rückgang von 10 % kostet bei 5× die Hälfte des Einsatzes.',
      'Im Spiel kannst du Long (2×, 5×, 10×) und Short (1× bis 10×) handeln. Vor dem Eröffnen siehst du Einsatz, Positionsgröße, Gebühr und Liquidationskurs. Ist die Hälfte des Einsatzes verloren, wird automatisch geschlossen; dazu kommen Finanzierungskosten. Echte Anbieter dürfen Privatanlegern in der EU bei Aktien höchstens 5× und bei Krypto 2× bieten – und die meisten Kunden verlieren damit Geld.',
    ],
    ex: 'Long 10× mit 1.000 $ Einsatz: Die Position ist 10.000 $ groß. Steigt der Kurs um 3 %, gewinnst du 300 $ (+30 %). Fällt er um rund 5 %, wird die Position mit etwa 500 $ Verlust geschlossen.',
    easy: ['Ein Hebel macht Gewinne größer – aber Verluste genauso. Schon kleine Kursbewegungen können einen großen Teil deines Einsatzes kosten.'],
    see: ['margin', 'liquidation', 'leveraged-etf'],
  },
  {
    id: 'liquiditaet', cat: 'risiko', title: 'Liquidität', keys: 'handelbarkeit umsatz marktenge liquide',
    text: [
      'Liquidität beschreibt, wie leicht sich ein Wert schnell und zu einem fairen Preis kaufen oder verkaufen lässt. Hohe Liquidität bedeutet viele Käufer und Verkäufer, große Handelsvolumina und kleine Spreads.',
      'Bei illiquiden Werten – kleine Firmen, exotische ETFs, Handel außerhalb der Hauptzeit – können schon kleine Orders den Kurs bewegen, und in Krisen findet sich manchmal kaum ein Käufer.',
    ],
    ex: 'Von Apple werden täglich Aktien für mehrere Milliarden Dollar gehandelt; bei einer Mini-Firma vielleicht für wenige tausend Dollar.',
    easy: ['Liquide heißt: Du kannst jederzeit leicht kaufen und verkaufen, weil viele mitmachen. Bei wenig gehandelten Werten ist das schwieriger.'],
    see: ['spread', 'volumen', 'small-caps'],
  },
  {
    id: 'positionsgroesse', cat: 'risiko', title: 'Positionsgröße und Risikomanagement', keys: 'risikomanagement 1 prozent regel chance risiko verhältnis crv',
    text: [
      'Risikomanagement heißt, vorab festzulegen, wie viel man pro Position riskieren will. Eine verbreitete Regel für aktive Trader: höchstens 1 bis 2 % des Depots pro Trade verlieren. Daraus ergibt sich zusammen mit dem Stop-Loss die Positionsgröße.',
      'Ebenso wichtig ist das Chance-Risiko-Verhältnis (CRV): möglicher Gewinn bis zum Kursziel im Verhältnis zum Verlust bis zum Stop. Bei einem CRV von 2 reicht schon eine Trefferquote von gut einem Drittel für Gewinn.',
    ],
    ex: 'Depot 10.000 $, Risiko 1 % = 100 $. Kauf bei 50 $, Stop bei 45 $ (5 $ Risiko je Aktie) → höchstens 20 Aktien.',
    easy: ['Setz nie zu viel auf eine Karte. Überleg vorher, wie viel du höchstens verlieren willst, und kauf nur so viel, dass das passt.'],
    see: ['stop-loss', 'trefferquote', 'klumpenrisiko'],
  },
  {
    id: 'emotionen', cat: 'risiko', title: 'Emotionen: FOMO und Panik', keys: 'fomo panik gier angst psychologie verlustaversion behavioral',
    text: [
      'Anleger handeln oft nicht rational: Aus Angst, etwas zu verpassen (FOMO), kaufen viele nach starken Anstiegen; aus Panik verkaufen sie nach Kursstürzen – also teuer kaufen und billig verkaufen. Die Verlustaversion sorgt dafür, dass Verluste etwa doppelt so schwer wiegen wie gleich große Gewinne.',
      'Hilfreich sind feste Regeln: ein Plan, wann man kauft und verkauft, Sparpläne, breite Streuung und nicht ständig auf die Kurse schauen.',
    ],
    ex: 'Wer im März 2020 nach dem Corona-Absturz verkaufte, verpasste die Erholung: Der S&P 500 stand im August 2020 schon wieder auf Rekordhoch.',
    easy: ['Gier und Angst sind schlechte Berater. Wer in Panik verkauft oder aus Angst, etwas zu verpassen, kauft, verliert oft Geld.'],
    see: ['sparplan', 'positionsgroesse', 'realisierter-gewinn'],
  },
  {
    id: 'totalverlust', cat: 'risiko', title: 'Totalverlust', keys: 'insolvenz pleite alles verloren',
    text: [
      'Ein Totalverlust bedeutet, dass das eingesetzte Kapital vollständig verloren ist – etwa wenn ein Unternehmen insolvent wird und die Aktionäre leer ausgehen, wenn ein Hebelprodukt ausgeknockt wird oder ein Krypto-Projekt scheitert.',
      'Bei breit gestreuten ETFs ist ein Totalverlust praktisch ausgeschlossen, weil dafür alle enthaltenen Unternehmen gleichzeitig wertlos werden müssten. Bei Einzelaktien, Kryptowährungen und Hebelprodukten ist er real.',
    ],
    ex: 'Die Aktien der Bank Lehman Brothers waren nach deren Pleite im September 2008 praktisch wertlos.',
    easy: ['Totalverlust heißt: Das ganze Geld ist weg. Bei einzelnen Aktien oder Krypto kann das passieren, bei breiten ETFs kaum.'],
    see: ['diversifikation', 'hebel', 'altcoin'],
  },

  // ---------------- Chartanalyse ----------------
  {
    id: 'linienchart', cat: 'chart', title: 'Kurschart (Linienchart)', keys: 'chart diagramm verlauf zeitraum linie',
    text: [
      'Ein Linienchart verbindet die Kurse in festen Abständen (z. B. Schlusskurse je Tag) zu einer Linie. Er zeigt die Entwicklung übersichtlich, verbirgt aber die Schwankungen innerhalb eines Abschnitts.',
      'Die App zeigt für 1T Kurse im 5-Minuten-Takt, für 1W alle 30 Minuten, für 1M stündlich, für 1J Tagesschlusskurse, für 5J Wochenkurse und für „Gesamt“ den Verlauf seit dem Börsengang (bei über 10 Jahren monatlich; bei Krypto teils gröber). Der letzte Punkt ist immer der aktuelle echte Kurs.',
    ],
    ex: 'Fährst du im 1J-Chart mit Maus oder Finger über die Linie, siehst du den Schlusskurs jedes einzelnen Tages.',
    easy: ['Ein Chart ist ein Bild vom Kursverlauf. Geht die Linie nach oben, ist der Preis gestiegen.'],
    see: ['kerzenchart', 'log-skala', 'trend'],
  },
  {
    id: 'kerzenchart', cat: 'chart', title: 'Kerzenchart (Candlestick)', keys: 'candlestick kerzen ohlc docht',
    text: [
      'Ein Kerzenchart zeigt für jeden Zeitabschnitt vier Werte: Eröffnung, Hoch, Tief und Schluss (OHLC). Der Körper reicht von Eröffnung bis Schluss – meist grün bei steigendem und rot bei fallendem Kurs; die dünnen Dochte zeigen Hoch und Tief.',
      'Chartanalysten lesen aus Kerzenformationen Hinweise auf die Stimmung, etwa lange Dochte als Zeichen von Gegenwehr. Diese App zeigt bewusst Liniencharts, weil sie für Einsteiger leichter zu lesen sind.',
    ],
    ex: 'Eröffnung 100 $, Hoch 105 $, Tief 98 $, Schluss 104 $ → grüne Kerze mit Körper von 100 bis 104 $, Dochten bis 105 $ und 98 $.',
    easy: ['Ein Kerzenchart zeigt pro Tag eine kleine „Kerze“: Daran siehst du Start-, End-, Höchst- und Tiefstpreis.'],
    see: ['linienchart', 'volumen'],
  },
  {
    id: 'trend', cat: 'chart', title: 'Trend', keys: 'aufwärtstrend abwärtstrend seitwärts hochs tiefs',
    text: [
      'Ein Aufwärtstrend besteht aus steigenden Hochs und steigenden Tiefs, ein Abwärtstrend aus fallenden Hochs und Tiefs. Bewegt sich der Kurs ohne klare Richtung zwischen zwei Grenzen, spricht man von einer Seitwärtsphase.',
      'Trends gibt es auf allen Zeitebenen: Eine Aktie kann im 5J-Chart steigen und gleichzeitig im 1M-Chart fallen. Eine Grundregel der Chartanalyse lautet: „The trend is your friend“ – bis er bricht.',
    ],
    ex: 'Tiefs bei 90 $, 95 $ und 100 $ und Hochs bei 110 $, 115 $ und 120 $ ergeben einen Aufwärtstrend.',
    easy: ['Ein Trend ist die grobe Richtung: Geht es im Zickzack insgesamt nach oben, ist es ein Aufwärtstrend.'],
    see: ['trendlinie', 'gleitender-durchschnitt', 'unterstuetzung-widerstand'],
  },
  {
    id: 'trendlinie', cat: 'chart', title: 'Trendlinie', keys: 'linie zeichnen trend verbindung tiefpunkte',
    text: [
      'Eine Trendlinie verbindet mindestens zwei, besser drei markante Tiefs (im Aufwärtstrend) oder Hochs (im Abwärtstrend). Sie macht die Richtung und Steilheit eines Trends sichtbar; je öfter sie getestet wurde, desto mehr Beachtung findet sie.',
      'Bricht der Kurs deutlich durch die Trendlinie, gilt das als Warnsignal für ein Trendende. In der Watchlist kannst du mit dem Werkzeug „Trend“ eigene Trendlinien einzeichnen – sie bleiben in allen Zeiträumen an der richtigen Stelle.',
    ],
    ex: 'Verbinde im 1J-Chart die Tiefs von Februar und Juni. Prallt der Kurs im September erneut daran ab, bestätigt das die Linie.',
    easy: ['Eine Trendlinie ist eine schräge Linie entlang der Tiefpunkte (oder Hochpunkte). Sie zeigt, wohin die Reise geht.'],
    see: ['trend', 'unterstuetzung-widerstand'],
  },
  {
    id: 'unterstuetzung-widerstand', cat: 'chart', title: 'Unterstützung und Widerstand', keys: 'support resistance ausbruch breakout marke linie',
    text: [
      'Eine Unterstützung ist ein Kursbereich, in dem der Kurs schon mehrfach nach unten gestoppt und wieder gestiegen ist – dort kaufen offenbar viele. Ein Widerstand ist ein Bereich, an dem der Kurs mehrfach nach oben abprallte. Oft liegen solche Marken bei runden Zahlen oder alten Hochs und Tiefs.',
      'Durchbricht der Kurs einen Widerstand deutlich (Ausbruch), wird dieser oft zur neuen Unterstützung. Viele Ausbrüche scheitern aber („Fehlausbruch“). In der Watchlist kannst du solche Marken mit dem Werkzeug „Linie“ einzeichnen; die App zeigt dir, wie weit der Kurs davon entfernt ist.',
    ],
    ex: 'Eine Aktie drehte dreimal bei 100 $ nach unten. Steigt sie mit hohem Volumen auf 106 $, spricht man von einem Ausbruch – die 100 $ könnten nun als Unterstützung dienen.',
    easy: ['Unterstützung ist wie ein Boden, von dem der Kurs oft wieder hochspringt. Widerstand ist wie eine Decke, an die er immer wieder stößt.'],
    see: ['trendlinie', 'volumen', 'allzeithoch'],
  },
  {
    id: 'gleitender-durchschnitt', cat: 'chart', title: 'Gleitender Durchschnitt', keys: 'gd200 sma ema moving average 200 tage linie',
    text: [
      'Ein gleitender Durchschnitt (GD) ist der Mittelwert der letzten n Schlusskurse, der jeden Tag neu berechnet wird. Er glättet Schwankungen und macht den Trend sichtbar. Am bekanntesten ist die 200-Tage-Linie (GD200); der exponentielle Durchschnitt (EMA) gewichtet jüngere Kurse stärker.',
      'Liegt der Kurs über dem GD200, gilt der langfristige Trend als intakt. Kreuzt der GD50 den GD200 von unten, spricht man vom „Golden Cross“, umgekehrt vom „Death Cross“ – beides sind nachlaufende Signale.',
    ],
    ex: 'GD5 aus den Kursen 10, 11, 12, 13, 14 $ = 12 $. Am nächsten Tag (Kurs 15 $) fällt die 10 heraus: GD5 = 13 $.',
    easy: ['Ein gleitender Durchschnitt ist eine geglättete Kurslinie. Liegt der Kurs darüber, läuft es meistens gut.'],
    see: ['trend', 'rsi'],
  },
  {
    id: 'rsi', cat: 'chart', title: 'RSI (Relative-Stärke-Index)', keys: 'rsi überkauft überverkauft oszillator momentum',
    text: [
      'Der RSI ist ein Oszillator zwischen 0 und 100, der das Verhältnis der durchschnittlichen Aufwärts- zu Abwärtsbewegungen der letzten 14 Perioden misst. Werte über 70 gelten als „überkauft“, unter 30 als „überverkauft“.',
      'In starken Trends kann der RSI lange in diesen Zonen bleiben – ein überkaufter Markt kann weiter steigen. Viele nutzen ihn deshalb nur zusammen mit anderen Signalen, z. B. Unterstützungen.',
    ],
    ex: 'Nach zehn Tagen mit fast nur steigenden Kursen liegt der RSI bei 80 – die Aktie gilt als kurzfristig heiß gelaufen.',
    easy: ['Der RSI zeigt, ob eine Aktie zuletzt sehr stark gestiegen (über 70) oder gefallen (unter 30) ist. Er ist nur ein Hinweis, kein sicheres Signal.'],
    see: ['gleitender-durchschnitt', 'trend'],
  },
  {
    id: 'volumen', cat: 'chart', title: 'Handelsvolumen', keys: 'umsatz volume stückzahl gehandelt',
    text: [
      'Das Handelsvolumen ist die Anzahl der in einem Zeitraum gehandelten Aktien (oder ihr Wert in Dollar). Es zeigt, wie viel Interesse hinter einer Kursbewegung steckt.',
      'Bewegungen mit hohem Volumen gelten als aussagekräftiger: Ein Ausbruch über einen Widerstand bei stark steigendem Volumen ist überzeugender als einer bei geringem Umsatz.',
    ],
    ex: 'Normalerweise werden 50 Mio. Aktien pro Tag gehandelt. Nach überraschenden Quartalszahlen sind es 150 Mio. – das Dreifache.',
    easy: ['Das Volumen zeigt, wie viele Aktien gehandelt wurden. Viel Volumen heißt: Viele Leute machen mit.'],
    see: ['liquiditaet', 'unterstuetzung-widerstand'],
  },
  {
    id: 'log-skala', cat: 'chart', title: 'Logarithmische Skala', keys: 'log logarithmisch lineare skala langfristchart',
    text: [
      'Bei einer linearen Skala ist jeder Abstand auf der y-Achse gleich viele Dollar wert, bei einer logarithmischen Skala gleich viele Prozent. So sieht ein Anstieg von 10 auf 20 $ genauso groß aus wie einer von 100 auf 200 $ – beides sind +100 %.',
      'Für sehr lange Zeiträume ist die logarithmische Darstellung oft fairer, weil frühe Bewegungen sonst kaum zu sehen sind. Diese App zeigt lineare Achsen; bei „Gesamt“ wirken alte Kursbewegungen deshalb sehr flach.',
    ],
    ex: 'Im linearen Gesamtchart von Apple ist der Absturz um rund 80 % im Jahr 2000 kaum zu erkennen, weil der Kurs damals (splitbereinigt) nur bei rund 1 $ lag.',
    easy: ['Bei der Log-Skala zählen Prozente statt Dollar. Dann sieht man auch alte, kleine Kursbewegungen gut.'],
    see: ['linienchart', 'aktiensplit'],
  },
  {
    id: 'allzeithoch', cat: 'chart', title: 'Allzeithoch', keys: 'rekordhoch ath all time high höchststand',
    text: [
      'Ein Allzeithoch (All-Time-High, ATH) ist der höchste Kurs, den ein Wert je erreicht hat. Über einem Allzeithoch gibt es keine Verkäufer, die „endlich ohne Verlust“ aussteigen wollen – Analysten sprechen deshalb von freier Bahn nach oben.',
      'Neue Allzeithochs sind bei steigenden Märkten normal; Indizes wie der S&P 500 erreichen in guten Jahren Dutzende davon. Die App zeigt im Depot auch den Höchststand deines Vermögens und den Abstand dazu.',
    ],
    ex: 'Liegt das alte Rekordhoch bei 200 $ und die Aktie steigt auf 205 $, notiert sie auf einem neuen Allzeithoch.',
    easy: ['Ein Allzeithoch ist der höchste Preis, den eine Aktie jemals hatte – ihr Rekord.'],
    see: ['drawdown', 'unterstuetzung-widerstand'],
  },
];

export const LEXICON = [
  ...BASE, ...hebelA, ...hebelB, ...steuernA, ...steuernB, ...sparenA, ...sparenB, ...anleihenA, ...anleihenB,
  ...wirtschaftA, ...wirtschaftB, ...unternehmenA, ...unternehmenB, ...kennzahlenX, ...etfsA, ...etfsB,
  ...kryptoA, ...kryptoB, ...kryptoC, ...handelX, ...grundlagenX, ...risikoX, ...chartX,
];

// „i“-Knöpfe der App → Lexikon-Eintrag
export const HELP_TO_LEX = {
  aktie: 'aktie', etf: 'etf', order: 'order', market: 'market-order', limit: 'limit-order', stop: 'stop-loss',
  gv: 'gewinn-verlust', kaufkurs: 'einstandskurs', depot: 'depot', bruch: 'bruchstuecke', vortag: 'schlusskurs',
  aufteilung: 'asset-allokation', drawdown: 'drawdown', realisiert: 'realisierter-gewinn', trefferquote: 'trefferquote',
  smallcaps: 'small-caps', anleihe: 'anleihe', krypto: 'kryptowaehrung', sp500: 'sp500', gebuehr: 'ordergebuehren', zeiten: 'handelszeiten',
};

// App-eigene Erklärungen (ohne eigenen Lexikon-Eintrag) → passende Lexikon-Begriffe
export const HELP_RELATED = {
  vermoegen: ['depot', 'gewinn-verlust'], bargeld: ['asset-allokation', 'limit-order'], stand: ['kurs', 'handelszeiten'],
  vormerken: ['handelszeiten', 'market-order'], verlauf: ['drawdown', 'allzeithoch'], kennzahlen: ['gewinn-verlust', 'drawdown', 'realisierter-gewinn'],
  hoechststand: ['allzeithoch', 'drawdown'], vergleich: ['benchmark', 'prozentpunkte', 'index'], watchlist: ['unterstuetzung-widerstand', 'trendlinie'],
  zeichnen: ['unterstuetzung-widerstand', 'trendlinie', 'trend'], chart: ['linienchart', 'kerzenchart', 'log-skala'],
  'krypto-zeiten': ['krypto-boerse', 'kryptowaehrung'], daten: ['kurs', 'krypto-boerse'],
  aufladung: ['zeitgewichtete-rendite', 'gewinn-verlust', 'rendite'],
};
export const LEX_BY_ID = Object.fromEntries(LEXICON.map((e) => [e.id, e]));
export const catTitle = (id) => CATEGORIES.find((c) => c.id === id)?.title || '';

// Suche: ohne Groß-/Kleinschreibung; Umlaute in beiden Schreibweisen (ä = ae = a)
export function fold(s) {
  return String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9&]+/g, ' ').trim();
}
function plain(s) {
  return String(s || '').toLowerCase().replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9&]+/g, ' ').trim();
}
const both = (s) => `${fold(s)} | ${plain(s)}`;
const aliases = (title) => (String(title).match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1))
  .concat(String(title).includes('(') ? [String(title).replace(/\s*\([^)]*\)\s*/g, ' ').trim()] : []);
const INDEX = LEXICON.map((e) => ({
  e,
  titles: [fold(e.title), plain(e.title), ...aliases(e.title).flatMap((a) => [fold(a), plain(a)])],
  keys: both(`${e.id} ${e.title} ${e.keys}`),
  body: both([...e.text, e.ex, ...e.easy].join(' ')),
}));
export function searchLexicon(query) {
  const q = fold(query);
  if (!q) return LEXICON.slice();
  const words = q.split(' ');
  const hits = [];
  for (const x of INDEX) {
    let score = 0;
    if (x.titles.includes(q)) score = 100;
    else if (x.titles.some((t) => t.startsWith(q))) score = 80;
    else if (x.titles.some((t) => words.every((w) => t.includes(w)))) score = 60;
    else if (words.every((w) => x.keys.includes(w))) score = 40;
    else if (words.every((w) => x.keys.includes(w) || x.body.includes(w))) score = 10;
    if (score) hits.push({ e: x.e, score });
  }
  return hits.sort((a, b) => b.score - a.score).map((h) => h.e);
}

// Inhalt eines Eintrags: ausführlich (Standard) ↔ „Einfach erklärt“, mit Beispiel und „Siehe auch“.
// onSee(id): Klick auf einen verwandten Begriff.
export function entryBody(e, { onSee = null, easy = false } = {}) {
  let simple = easy;
  const box = el('div', { class: 'lex-text' });
  const toggle = el('button', { class: 'btn btn-secondary btn-small lex-toggle', type: 'button', 'aria-pressed': 'false' });
  function render() {
    toggle.textContent = simple ? 'Ausführlich erklärt' : 'Einfach erklärt';
    toggle.setAttribute('aria-pressed', String(simple));
    setKids(box,
      ...(simple ? e.easy : e.text).map((p) => el('p', { text: p })),
      simple ? null : el('div', { class: 'lex-example' }, el('strong', { text: 'Beispiel: ' }), e.ex));
  }
  toggle.addEventListener('click', () => { simple = !simple; render(); });
  render();
  const see = (e.see || []).map((id) => LEX_BY_ID[id]).filter(Boolean);
  const node = el('div', { class: 'lex-entry-body' }, box,
    el('div', { class: 'lex-actions' }, toggle),
    see.length && onSee
      ? el('div', { class: 'lex-see' }, el('span', { class: 'muted small', text: 'Siehe auch: ' }),
        ...see.map((s) => el('button', { class: 'chip chip-link', type: 'button', onclick: () => onSee(s.id) }, s.title)))
      : null);
  return node;
}

