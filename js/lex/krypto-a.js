// Lexikon: Krypto (Teil 1) – Technik und Regeln
const C = 'krypto';
export default [
  {
    id: 'satoshi', cat: C, title: 'Satoshi', keys: 'satoshi sats kleinste einheit bitcoin nakamoto',
    text: [
      'Ein Satoshi ist die kleinste Einheit von Bitcoin: 1 Bitcoin = 100.000.000 Satoshi. Benannt ist sie nach Satoshi Nakamoto, dem bis heute unbekannten Erfinder von Bitcoin, der das Konzept 2008 veröffentlichte.',
      'Weil Bitcoin so teilbar ist, kann man auch mit kleinen Beträgen einsteigen. Im Spiel kaufst du Bruchteile wie 0,0015 BTC.',
    ],
    ex: 'Kostet 1 Bitcoin 50.000 $, ist 1 Satoshi 0,0005 $ wert – für 10 $ bekommst du 20.000 Satoshi.',
    easy: ['Ein Satoshi ist der kleinste Teil eines Bitcoins – ein Hundertmillionstel.'],
    see: ['bitcoin', 'bruchstuecke'],
  },
  {
    id: 'private-key', cat: C, title: 'Private Key', keys: 'private key privater schluessel public key adresse signatur',
    text: [
      'Der Private Key ist eine lange geheime Zahl, mit der man über Kryptowährungen verfügt und Überweisungen signiert. Aus ihm wird der öffentliche Schlüssel und daraus die Adresse abgeleitet, an die andere Coins senden können.',
      'Wer den Private Key kennt, kann über das Guthaben verfügen – wer ihn verliert, kommt nie wieder heran. „Not your keys, not your coins“: Liegen die Coins bei einer Börse, hält diese die Schlüssel.',
    ],
    ex: 'Ein Betrüger, der deinen Private Key erfährt, kann dein ganzes Guthaben in Sekunden unwiderruflich auf seine Adresse senden.',
    easy: ['Der Private Key ist das geheime Passwort zu deinen Coins. Wer ihn hat, besitzt die Coins.'],
    see: ['seed-phrase', 'wallet', 'cold-wallet'],
  },
  {
    id: 'seed-phrase', cat: C, title: 'Seed Phrase (Wiederherstellungswörter)', keys: 'seed phrase recovery phrase 12 24 woerter mnemonic backup',
    text: [
      'Die Seed Phrase besteht aus 12 oder 24 Wörtern, aus denen eine Wallet alle Private Keys erzeugt. Mit ihr lässt sich eine verlorene oder kaputte Wallet auf einem neuen Gerät komplett wiederherstellen.',
      'Sie sollte offline aufbewahrt werden, etwa auf Papier oder Metall – niemals als Foto, in der Cloud oder in einer Nachricht. Seriöse Anbieter fragen nie nach ihr; wer danach fragt, ist ein Betrüger.',
    ],
    ex: 'Eine Webseite verlangt „zur Verifizierung“ deine 24 Wörter – das ist immer Betrug.',
    easy: ['Die Seed Phrase sind Geheimwörter, mit denen du deine Wallet zurückholen kannst. Zeig sie niemals jemandem.'],
    see: ['private-key', 'cold-wallet', 'anlagebetrug'],
  },
  {
    id: 'cold-wallet', cat: C, title: 'Cold Wallet (Hardware-Wallet)', keys: 'cold wallet hardware wallet ledger offline hot wallet cold storage',
    text: [
      'Eine Cold Wallet bewahrt die Private Keys offline auf, meist auf einem kleinen Gerät (Hardware-Wallet). Überweisungen werden auf dem Gerät bestätigt, sodass die Schlüssel nie mit dem Internet in Berührung kommen. Eine Hot Wallet ist dagegen eine App, die online ist.',
      'Cold Wallets gelten als die sicherste Aufbewahrung für größere Beträge. Dafür ist man selbst verantwortlich: Gerät und Seed Phrase müssen gut geschützt werden.',
    ],
    ex: 'Wer langfristig Bitcoin hält, überträgt sie von der Börse auf eine Hardware-Wallet und verwahrt die Seed Phrase im Safe.',
    easy: ['Eine Cold Wallet ist ein kleines Gerät, auf dem deine Coins sicher offline aufbewahrt werden.'],
    see: ['wallet', 'seed-phrase', 'gegenparteirisiko'],
  },
  {
    id: 'smart-contract', cat: C, title: 'Smart Contract', keys: 'smart contract programm blockchain ethereum automatisch vertrag',
    text: [
      'Ein Smart Contract ist ein Programm, das auf einer Blockchain läuft und automatisch ausgeführt wird, wenn bestimmte Bedingungen erfüllt sind – ohne Bank oder Notar. Ethereum hat Smart Contracts 2015 populär gemacht.',
      'Auf Smart Contracts beruhen dezentrale Börsen, Kreditplattformen, NFTs und Stablecoins. Programmierfehler können aber teuer werden: Gehackte Smart Contracts haben Anleger schon Milliarden gekostet.',
    ],
    ex: 'Ein Smart Contract tauscht automatisch Ether gegen einen anderen Token, sobald du die Überweisung bestätigst.',
    easy: ['Ein Smart Contract ist ein kleines Programm auf der Blockchain, das Abmachungen automatisch erfüllt.'],
    see: ['ethereum', 'defi', 'dex'],
  },
  {
    id: 'defi', cat: C, title: 'DeFi (Dezentrale Finanzen)', keys: 'defi dezentrale finanzen lending yield farming liquiditaetspool',
    text: [
      'DeFi steht für „Decentralized Finance“: Finanzdienste wie Kredite, Handel oder Zinsen, die über Smart Contracts ohne Bank funktionieren. Man verbindet einfach seine Wallet mit einer Anwendung.',
      'Hohe Renditeversprechen gehen oft mit hohen Risiken einher: Programmierfehler, Hacks, Betrug und stark schwankende Token. Eine Einlagensicherung gibt es nicht.',
    ],
    ex: 'Auf der Plattform Aave kann man Kryptowährungen verleihen und Zinsen bekommen oder gegen Sicherheiten Kredite aufnehmen.',
    easy: ['DeFi sind Bankgeschäfte ohne Bank, direkt auf der Blockchain. Das ist spannend, aber riskant.'],
    see: ['smart-contract', 'dex', 'aave'],
  },
  {
    id: 'nft', cat: C, title: 'NFT', keys: 'nft non fungible token digitale kunst sammlerstueck',
    text: [
      'Ein NFT (Non-Fungible Token) ist ein einzigartiger Token auf einer Blockchain, der zum Beispiel den Besitz an einem digitalen Kunstwerk, einem Sammelobjekt oder einem Spielgegenstand nachweist. Anders als bei Bitcoin ist jedes NFT ein Unikat.',
      '2021 gab es einen großen NFT-Boom mit Millionenpreisen. Danach brachen Handelsvolumen und Preise vieler Sammlungen um weit über 90 % ein.',
    ],
    ex: 'Ein digitales Kunstwerk von Beeple wurde 2021 für rund 69 Mio. $ versteigert.',
    easy: ['Ein NFT ist ein digitales Echtheitszertifikat für ein einzigartiges Ding, zum Beispiel ein Bild.'],
    see: ['token', 'ethereum', 'spekulationsblase'],
  },
  {
    id: 'gas-gebuehr', cat: C, title: 'Gas und Netzwerkgebühren', keys: 'gas gebuehr transaktionsgebuehr gwei netzwerk fee',
    text: [
      'Für jede Transaktion auf einer Blockchain zahlt man eine Gebühr an die Validatoren oder Miner. Bei Ethereum heißt sie „Gas“ und wird in Gwei (Milliardstel Ether) angegeben. Je stärker das Netzwerk ausgelastet ist, desto teurer wird es.',
      'Bei hoher Nachfrage können einfache Überweisungen auf Ethereum mehrere Dollar kosten. Layer-2-Netzwerke und andere Blockchains sind meist deutlich günstiger.',
    ],
    ex: 'In ruhigen Zeiten kostet eine Ether-Überweisung Cent-Beträge, bei einem Hype um neue Token kann sie zweistellige Dollarbeträge kosten.',
    easy: ['Gas ist die Gebühr, die du für eine Überweisung auf Ethereum zahlst.'],
    see: ['ethereum', 'layer-2', 'mining-staking'],
  },
  {
    id: 'proof-of-work', cat: C, title: 'Proof of Work', keys: 'proof of work pow mining rechenleistung energie hashrate',
    text: [
      'Bei Proof of Work konkurrieren Miner mit Rechenleistung darum, den nächsten Block zu erzeugen. Wer zuerst ein schwieriges Rätsel löst, bekommt neue Coins und die Gebühren. Das macht Angriffe sehr teuer und sichert das Netzwerk.',
      'Bitcoin nutzt Proof of Work. Der Nachteil ist ein sehr hoher Stromverbrauch.',
    ],
    ex: 'Bitcoin-Miner betreiben riesige Hallen mit Spezialrechnern, oft dort, wo Strom billig ist.',
    easy: ['Bei Proof of Work sichern Computer das Netzwerk, indem sie Rätsel lösen. Das braucht viel Strom.'],
    see: ['proof-of-stake', 'mining-staking', 'bitcoin'],
  },
  {
    id: 'proof-of-stake', cat: C, title: 'Proof of Stake', keys: 'proof of stake pos staking validator the merge energie',
    text: [
      'Bei Proof of Stake hinterlegen Validatoren eigene Coins als Pfand („Stake“) und dürfen dafür Blöcke bestätigen. Wer betrügt, verliert einen Teil des Pfands. Statt Rechenleistung zählt also eingesetztes Kapital.',
      'Ethereum stellte im September 2022 mit „The Merge“ von Proof of Work auf Proof of Stake um und senkte seinen Energieverbrauch um über 99 %. Auch Solana, Cardano und viele andere nutzen Proof of Stake.',
    ],
    ex: 'Wer Ether staked, hilft beim Bestätigen von Blöcken und bekommt dafür einige Prozent Belohnung pro Jahr.',
    easy: ['Bei Proof of Stake sichern Teilnehmer das Netzwerk, indem sie Coins als Pfand hinterlegen. Das spart viel Strom.'],
    see: ['proof-of-work', 'mining-staking', 'ethereum'],
  },
  {
    id: 'layer-2', cat: C, title: 'Layer 2', keys: 'layer 2 l2 skalierung rollup lightning arbitrum optimism base',
    text: [
      'Layer-2-Netzwerke laufen „auf“ einer Blockchain wie Ethereum oder Bitcoin. Sie bündeln viele Transaktionen und schreiben nur das Ergebnis auf die Hauptkette. Das macht Überweisungen schneller und viel billiger.',
      'Bekannte Beispiele sind Arbitrum, Optimism und Base für Ethereum sowie das Lightning-Netzwerk für Bitcoin.',
    ],
    ex: 'Eine Überweisung, die auf Ethereum 2 $ Gas kostet, kostet auf einem Layer 2 oft nur Bruchteile eines Cents.',
    easy: ['Ein Layer 2 ist eine Schnellstraße über einer Blockchain: schneller und billiger.'],
    see: ['gas-gebuehr', 'ethereum', 'polygon'],
  },
  {
    id: 'token', cat: C, title: 'Coin und Token', keys: 'token coin unterschied erc-20 governance',
    text: [
      'Ein Coin ist die eigene Währung einer Blockchain, etwa Bitcoin auf der Bitcoin-Blockchain oder Ether auf Ethereum. Ein Token läuft dagegen auf einer fremden Blockchain, meist per Smart Contract – zum Beispiel Stablecoins oder Governance-Token wie UNI auf Ethereum.',
      'Token können Stimmrechte in einem Projekt, Zugang zu einem Dienst oder einen Anspruch auf etwas darstellen. Viele haben aber wenig echten Nutzen.',
    ],
    ex: 'Der Stablecoin USDC ist ein Token auf Ethereum und anderen Blockchains, Ether ist der Coin von Ethereum.',
    easy: ['Ein Coin hat seine eigene Blockchain. Ein Token wohnt auf der Blockchain eines anderen.'],
    see: ['stablecoin', 'smart-contract', 'altcoin'],
  },
  {
    id: 'bitcoin-dominanz', cat: C, title: 'Bitcoin-Dominanz', keys: 'bitcoin dominanz marktanteil krypto markt altcoins',
    text: [
      'Die Bitcoin-Dominanz ist der Anteil von Bitcoin am gesamten Börsenwert aller Kryptowährungen. Sie lag in den letzten Jahren meist zwischen etwa 40 und 60 %.',
      'Steigt sie, fließt Geld eher in Bitcoin; fällt sie, laufen Altcoins besser („Altcoin-Saison“). In Krisen ziehen sich Anleger oft aus kleineren Coins zurück.',
    ],
    ex: 'Gesamtmarkt 2 Billionen $, Bitcoin 1,1 Billionen $ → Dominanz 55 %.',
    easy: ['Die Bitcoin-Dominanz zeigt, wie viel Prozent des Krypto-Markts Bitcoin ausmacht.'],
    see: ['bitcoin', 'altcoin', 'marktkapitalisierung'],
  },
  {
    id: 'krypto-etp', cat: C, title: 'Krypto-ETP und Bitcoin-ETF', keys: 'krypto etp etn bitcoin etf spot ibit fbtc ether etf',
    text: [
      'Mit Krypto-ETPs lässt sich in Kryptowährungen investieren, ohne eine Wallet zu führen. In den USA sind seit Januar 2024 Spot-Bitcoin-ETFs zugelassen (z. B. IBIT von BlackRock), seit Juli 2024 auch Ether-ETFs.',
      'In der EU sind Krypto-Produkte meist ETNs bzw. ETPs – Schuldverschreibungen, oft mit echten Coins hinterlegt – und keine UCITS-ETFs. Kurse und Gebühren sollte man genau vergleichen.',
    ],
    ex: 'Der US-ETF IBIT hält echte Bitcoin; sein Kurs folgt dem Bitcoin-Preis abzüglich einer kleinen Gebühr.',
    easy: ['Mit einem Krypto-ETP kaufst du Bitcoin wie eine Aktie über dein Depot – ohne eigene Wallet.'],
    see: ['etc-etn', 'bitcoin', 'sec'],
  },
  {
    id: 'mica', cat: C, title: 'MiCA (EU-Kryptoregeln)', keys: 'mica markets in crypto assets eu regulierung lizenz stablecoin',
    text: [
      'MiCA (Markets in Crypto-Assets) ist die EU-Verordnung für Kryptowerte. Seit dem 30. Dezember 2024 gilt sie vollständig: Krypto-Dienstleister wie Börsen und Verwahrer brauchen eine Zulassung, Stablecoin-Herausgeber müssen strenge Reserveregeln erfüllen.',
      'Für bestehende Anbieter gab es Übergangsfristen. MiCA soll Anleger besser schützen, Kurseinbrüche verhindert sie aber nicht.',
    ],
    ex: 'Eine Kryptobörse, die in Deutschland Kunden bedient, braucht eine MiCA-Zulassung – etwa von der BaFin.',
    easy: ['MiCA sind die EU-Regeln für Krypto. Anbieter brauchen jetzt eine Erlaubnis.'],
    see: ['bafin', 'stablecoin', 'krypto-boerse'],
  },
  {
    id: 'fork', cat: C, title: 'Fork (Abspaltung)', keys: 'fork hard fork soft fork abspaltung bitcoin cash',
    text: [
      'Ein Fork ist eine Änderung der Regeln einer Blockchain. Bei einem Soft Fork bleiben alte Versionen kompatibel. Bei einem Hard Fork entsteht – wenn sich nicht alle auf die neuen Regeln einigen – eine zweite Blockchain mit eigener Währung.',
      'Der bekannteste Hard Fork ist Bitcoin Cash, das sich im August 2017 von Bitcoin abspaltete, weil es größere Blöcke wollte. Wer damals Bitcoin besaß, bekam gleich viele Bitcoin Cash dazu.',
    ],
    ex: 'Wer am Tag der Abspaltung 1 BTC hielt, hatte danach zusätzlich 1 BCH.',
    easy: ['Bei einem Fork teilt sich eine Blockchain in zwei – wie eine Weggabelung.'],
    see: ['bitcoin-cash', 'blockchain', 'bitcoin'],
  },
];
