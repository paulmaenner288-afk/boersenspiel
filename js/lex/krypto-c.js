// Lexikon: Krypto (Teil 3) – weitere Coins aus dem Spiel
const C = 'krypto';
export default [
  {
    id: 'bitcoin-cash', cat: C, title: 'Bitcoin Cash (BCH)', keys: 'bitcoin cash bch fork groessere bloecke',
    text: [
      'Bitcoin Cash entstand im August 2017 durch einen Hard Fork von Bitcoin. Die Befürworter wollten größere Blöcke, damit mehr und günstigere Zahlungen möglich sind; die Mehrheit der Bitcoin-Entwickler lehnte das ab.',
      'Wie Bitcoin ist die Menge auf 21 Millionen begrenzt, und es gibt Halvings. Bitcoin Cash ist aber deutlich weniger verbreitet und viel weniger wert als Bitcoin.',
    ],
    ex: 'Wer im August 2017 Bitcoin besaß, bekam für jeden Bitcoin einen Bitcoin Cash gutgeschrieben.',
    easy: ['Bitcoin Cash ist eine Abspaltung von Bitcoin mit größeren Blöcken.'],
    see: ['fork', 'bitcoin', 'halving'],
  },
  {
    id: 'stellar', cat: C, title: 'Stellar (XLM)', keys: 'stellar xlm lumens zahlungen jed mccaleb',
    text: [
      'Stellar ist ein 2014 gestartetes Zahlungsnetzwerk, mitgegründet von Ripple-Mitgründer Jed McCaleb. Es soll schnelle, günstige Überweisungen über Ländergrenzen und zwischen Währungen ermöglichen. Der Coin heißt Lumen (XLM).',
      'Hinter Stellar steht eine gemeinnützige Stiftung. Unternehmen nutzen das Netzwerk etwa für Überweisungen und die Ausgabe von Stablecoins.',
    ],
    ex: 'Eine Überweisung auf Stellar kostet nur einen winzigen Bruchteil eines Cents und ist nach wenigen Sekunden da.',
    easy: ['Stellar ist ein Netzwerk für schnelle und billige Überweisungen. Sein Coin heißt XLM.'],
    see: ['xrp', 'stablecoin'],
  },
  {
    id: 'cosmos', cat: C, title: 'Cosmos (ATOM)', keys: 'cosmos atom ibc internet der blockchains',
    text: [
      'Cosmos will ein „Internet der Blockchains“ sein: Mit einem gemeinsamen Baukasten können Projekte eigene Blockchains bauen, die über das IBC-Protokoll miteinander kommunizieren. ATOM ist der Coin des Cosmos Hub.',
      'Viele bekannte Blockchains wurden mit dem Cosmos-Baukasten entwickelt. Ob ATOM davon profitiert, ist unter Anlegern umstritten.',
    ],
    ex: 'Über IBC lassen sich Token von einer Cosmos-Blockchain auf eine andere übertragen.',
    easy: ['Cosmos verbindet viele Blockchains miteinander. Sein Coin heißt ATOM.'],
    see: ['polkadot', 'blockchain', 'proof-of-stake'],
  },
  {
    id: 'uniswap', cat: C, title: 'Uniswap (UNI)', keys: 'uniswap uni dex ethereum amm',
    text: [
      'Uniswap ist die bekannteste dezentrale Börse auf Ethereum, gestartet 2018. Sie nutzt Liquiditätspools: Nutzer hinterlegen Token-Paare und verdienen an den Handelsgebühren, ein Smart Contract bestimmt den Preis.',
      'Der Token UNI kam 2020 und berechtigt zu Abstimmungen über das Protokoll (Governance).',
    ],
    ex: 'Wer auf Uniswap Ether und USDC in einen Pool legt, bekommt einen Anteil an den Gebühren jedes Tauschs.',
    easy: ['Uniswap ist eine Krypto-Börse ohne Firma auf Ethereum. Mit UNI kann man über Regeln abstimmen.'],
    see: ['dex', 'defi', 'airdrop'],
  },
  {
    id: 'near', cat: C, title: 'NEAR Protocol (NEAR)', keys: 'near protocol sharding nightshade',
    text: [
      'NEAR ist eine Proof-of-Stake-Blockchain für Smart Contracts, die mit Sharding arbeitet: Das Netzwerk wird in Teile aufgeteilt, die parallel Transaktionen verarbeiten. Mitgründer Illia Polosukhin ist Mitautor eines einflussreichen Forschungsartikels zur KI-Technik „Transformer“.',
      'NEAR wirbt mit einfacher Nutzung, etwa lesbaren Kontonamen statt langer Adressen.',
    ],
    ex: 'Auf NEAR kann ein Konto „anna.near“ heißen statt einer langen Zeichenfolge.',
    easy: ['NEAR ist eine Blockchain, die durch Aufteilung in Teile schnell sein will.'],
    see: ['proof-of-stake', 'smart-contract', 'altcoin'],
  },
  {
    id: 'aave', cat: C, title: 'Aave (AAVE)', keys: 'aave lending kredit defi flash loan',
    text: [
      'Aave ist eine der größten DeFi-Plattformen für Kredite: Nutzer verleihen Kryptowährungen gegen Zinsen oder leihen sich Coins gegen Sicherheiten. Fällt der Wert der Sicherheit zu stark, wird sie automatisch verkauft (liquidiert) – ähnlich wie bei Hebelgeschäften.',
      'Bekannt wurde Aave auch durch „Flash Loans“: Kredite ohne Sicherheit, die innerhalb derselben Transaktion zurückgezahlt werden müssen. Der Token AAVE dient der Abstimmung über das Protokoll.',
    ],
    ex: 'Du hinterlegst Ether im Wert von 1.000 $ und leihst dir 500 $ USDC. Fällt Ether stark, wird dein Ether teilweise liquidiert.',
    easy: ['Aave ist eine Plattform zum Verleihen und Leihen von Kryptowährungen, ganz ohne Bank.'],
    see: ['defi', 'liquidation', 'stablecoin'],
  },
];
