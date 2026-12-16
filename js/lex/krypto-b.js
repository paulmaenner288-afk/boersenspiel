// Lexikon: Krypto (Teil 2) – Begriffe aus dem Alltag
const C = 'krypto';
export default [
  {
    id: 'airdrop', cat: C, title: 'Airdrop', keys: 'airdrop gratis token verteilung',
    text: [
      'Bei einem Airdrop verteilt ein Projekt kostenlos Token an Wallet-Adressen – etwa an frühe Nutzer oder Besitzer eines anderen Coins. Ziel ist meist, Aufmerksamkeit und eine breite Verteilung zu erreichen.',
      'Vorsicht: Viele angebliche Airdrops sind Betrug. Sie locken auf Webseiten, die dazu auffordern, die Wallet zu verbinden und eine Transaktion zu bestätigen – danach ist das Guthaben weg.',
    ],
    ex: 'Uniswap verteilte im September 2020 je 400 UNI-Token an alle Adressen, die die Plattform zuvor genutzt hatten.',
    easy: ['Ein Airdrop ist ein Geschenk von Token. Aber Achtung: Viele „Geschenke“ sind in Wahrheit Betrug.'],
    see: ['token', 'rug-pull', 'uniswap'],
  },
  {
    id: 'rug-pull', cat: C, title: 'Rug Pull', keys: 'rug pull betrug scam entwickler verschwinden exit scam',
    text: [
      'Bei einem Rug Pull („den Teppich wegziehen“) bewerben Entwickler einen neuen Token, sammeln Geld von Anlegern ein und verschwinden dann mit dem Geld. Der Token ist danach praktisch wertlos.',
      'Warnzeichen sind anonyme Entwickler, unrealistische Renditeversprechen, aggressive Werbung in sozialen Netzwerken und Token, die man kaufen, aber kaum verkaufen kann.',
    ],
    ex: 'Ein Token steigt in einer Woche um 5.000 %, dann ziehen die Entwickler die Liquidität ab – der Kurs fällt auf nahezu null.',
    easy: ['Ein Rug Pull ist Betrug: Die Macher eines Coins hauen mit dem Geld der Käufer ab.'],
    see: ['anlagebetrug', 'memecoin', 'pump-and-dump'],
  },
  {
    id: 'hodl', cat: C, title: 'HODL', keys: 'hodl halten hold on for dear life langfristig',
    text: [
      'HODL ist Krypto-Slang für „halten“. Es entstand 2013 durch einen Tippfehler in einem Bitcoin-Forum („I AM HODLING“) und wurde später als „Hold On for Dear Life“ gedeutet.',
      'Gemeint ist, Coins trotz heftiger Schwankungen langfristig zu behalten, statt nervös zu handeln. Bei Krypto sind Rückgänge von 70 % und mehr in der Vergangenheit mehrfach vorgekommen – HODLn erfordert also starke Nerven.',
    ],
    ex: 'Bitcoin fiel 2022 von rund 69.000 $ (Hoch November 2021) auf unter 16.000 $ – wer hielt, brauchte viel Geduld.',
    easy: ['HODL heißt: Coins behalten und nicht bei jedem Absturz verkaufen.'],
    see: ['buy-and-hold', 'volatilitaet', 'fomo-fud'],
  },
  {
    id: 'fomo-fud', cat: C, title: 'FOMO und FUD', keys: 'fomo fud angst etwas zu verpassen fear uncertainty doubt',
    text: [
      'FOMO („Fear of Missing Out“) ist die Angst, einen Kursanstieg zu verpassen. Sie verleitet dazu, zu spät und zu teuer einzusteigen. FUD („Fear, Uncertainty and Doubt“) bezeichnet Angst, Unsicherheit und Zweifel – oft durch Gerüchte oder schlechte Nachrichten gestreut.',
      'Beide Gefühle führen zu teuren Fehlentscheidungen: kaufen, wenn alle euphorisch sind, und verkaufen, wenn alle Angst haben. Ein fester Plan hilft dagegen.',
    ],
    ex: 'Ein Coin steigt in drei Tagen um 80 %, alle reden darüber – FOMO lässt viele genau am Hoch kaufen.',
    easy: ['FOMO ist die Angst, etwas zu verpassen. FUD ist gestreute Angst. Beide verleiten zu Fehlern.'],
    see: ['emotionen', 'herdentrieb', 'hodl'],
  },
  {
    id: 'memecoin', cat: C, title: 'Memecoin', keys: 'memecoin meme coin doge shib pepe witz',
    text: [
      'Memecoins sind Kryptowährungen, die aus Internet-Witzen entstanden sind und meist keinen besonderen Nutzen haben. Ihr Preis hängt fast nur von Aufmerksamkeit und Stimmung ab. Bekannteste Beispiele sind Dogecoin und Shiba Inu.',
      'Täglich entstehen neue Memecoins. Die allermeisten verlieren innerhalb kurzer Zeit fast ihren gesamten Wert; viele sind von Anfang an Betrug.',
    ],
    ex: 'Ein Prominenter twittert über einen Memecoin – der Kurs verdoppelt sich in Stunden und fällt danach wieder.',
    easy: ['Ein Memecoin ist eine Witz-Kryptowährung. Sein Preis hängt nur am Hype – sehr riskant.'],
    see: ['dogecoin', 'rug-pull', 'meme-aktien'],
  },
  {
    id: 'dex', cat: C, title: 'Dezentrale Börse (DEX)', keys: 'dex dezentrale boerse uniswap amm liquiditaetspool swap',
    text: [
      'Auf einer dezentralen Börse (DEX) tauschen Nutzer Kryptowährungen direkt aus ihrer eigenen Wallet, ohne Konto bei einem Anbieter. Statt eines Orderbuchs nutzen viele DEXs Liquiditätspools, deren Preise ein Smart Contract berechnet („Automated Market Maker“).',
      'Vorteil: Man behält die Kontrolle über seine Coins. Nachteile: Gebühren, Kursrutsche bei großen Orders und viele betrügerische Token, die dort jeder anbieten kann.',
    ],
    ex: 'Auf Uniswap tauschst du direkt aus deiner Wallet Ether gegen USDC – ohne Registrierung.',
    easy: ['Eine DEX ist eine Krypto-Börse ohne Firma dahinter. Du handelst direkt aus deiner Wallet.'],
    see: ['uniswap', 'krypto-boerse', 'smart-contract'],
  },
  {
    id: 'solana', cat: C, title: 'Solana (SOL)', keys: 'solana sol proof of history schnell',
    text: [
      'Solana ist eine 2020 gestartete Blockchain für Smart Contracts, die auf sehr viele Transaktionen pro Sekunde und niedrige Gebühren ausgelegt ist. Sie nutzt Proof of Stake, ergänzt um eine eigene Zeitstempel-Technik („Proof of History“). SOL ist ihr Coin.',
      'Solana ist bei DeFi-Anwendungen und Memecoins beliebt. In der Vergangenheit hatte das Netzwerk mehrere Ausfälle, und der Kurs fiel nach der FTX-Pleite 2022 um über 90 % vom Hoch.',
    ],
    ex: 'Eine Überweisung auf Solana kostet meist nur Bruchteile eines Cents.',
    easy: ['Solana ist eine schnelle, günstige Blockchain. Ihr Coin heißt SOL.'],
    see: ['ethereum', 'proof-of-stake', 'altcoin'],
  },
  {
    id: 'xrp', cat: C, title: 'XRP', keys: 'xrp ripple xrp ledger zahlungen banken',
    text: [
      'XRP ist der Coin des XRP Ledgers, einer 2012 gestarteten Blockchain für schnelle und günstige Zahlungen, besonders zwischen Banken und über Ländergrenzen. Eng verbunden ist das US-Unternehmen Ripple, das große Mengen XRP hält.',
      'Ein jahrelanger Rechtsstreit mit der US-Börsenaufsicht SEC ab Ende 2020 belastete den Kurs zeitweise stark.',
    ],
    ex: 'Eine XRP-Überweisung ist nach wenigen Sekunden bestätigt.',
    easy: ['XRP ist eine Kryptowährung für schnelle Überweisungen, vor allem zwischen Banken.'],
    see: ['altcoin', 'sec', 'stellar'],
  },
  {
    id: 'dogecoin', cat: C, title: 'Dogecoin (DOGE)', keys: 'dogecoin doge shiba inu memecoin elon musk',
    text: [
      'Dogecoin entstand 2013 als Scherz auf Basis des „Doge“-Memes mit einem Shiba-Inu-Hund. Technisch ist es eine Abwandlung von Litecoin mit Proof of Work. Anders als Bitcoin hat Dogecoin keine Obergrenze: Jedes Jahr kommen rund 5 Milliarden neue DOGE hinzu.',
      'Durch Tweets von Elon Musk und den Krypto-Boom 2021 stieg der Kurs um ein Vielfaches. Dogecoin ist der bekannteste Memecoin und extrem schwankungsanfällig.',
    ],
    ex: 'Ein einziger Tweet eines Prominenten hat den Dogecoin-Kurs schon um zweistellige Prozentsätze bewegt.',
    easy: ['Dogecoin ist eine Witz-Kryptowährung mit Hund als Maskottchen. Der Preis schwankt enorm.'],
    see: ['memecoin', 'litecoin', 'proof-of-work'],
  },
  {
    id: 'cardano', cat: C, title: 'Cardano (ADA)', keys: 'cardano ada ouroboros hoskinson',
    text: [
      'Cardano ist eine 2017 gestartete Blockchain mit Smart Contracts, gegründet unter anderem von Ethereum-Mitgründer Charles Hoskinson. Sie nutzt ein wissenschaftlich begutachtetes Proof-of-Stake-Verfahren namens Ouroboros. Der Coin ADA ist nach der Mathematikerin Ada Lovelace benannt.',
      'Cardano entwickelt sich bewusst langsam und forschungsgetrieben. Kritiker bemängeln, dass vergleichsweise wenige Anwendungen darauf laufen.',
    ],
    ex: 'ADA-Besitzer können ihre Coins an einen „Stake Pool“ delegieren und erhalten dafür eine Belohnung.',
    easy: ['Cardano ist eine Blockchain mit Smart Contracts. Ihr Coin heißt ADA.'],
    see: ['proof-of-stake', 'ethereum', 'altcoin'],
  },
  {
    id: 'chainlink', cat: C, title: 'Chainlink (LINK)', keys: 'chainlink link oracle orakel daten preise',
    text: [
      'Chainlink ist ein sogenanntes Oracle-Netzwerk: Es bringt Daten von außerhalb – etwa Börsenkurse, Wetterdaten oder Sportergebnisse – zuverlässig auf Blockchains. Smart Contracts brauchen solche Daten, können sie aber nicht selbst abrufen.',
      'Viele DeFi-Anwendungen nutzen die Preisdaten von Chainlink. Mit dem Token LINK werden die Betreiber der Datenknoten bezahlt.',
    ],
    ex: 'Eine Kreditplattform fragt über Chainlink den aktuellen Ether-Preis ab, um zu entscheiden, ob ein Kredit noch gedeckt ist.',
    easy: ['Chainlink liefert Daten aus der echten Welt an Blockchains – zum Beispiel aktuelle Preise.'],
    see: ['smart-contract', 'defi', 'token'],
  },
  {
    id: 'litecoin', cat: C, title: 'Litecoin (LTC)', keys: 'litecoin ltc charlie lee silber',
    text: [
      'Litecoin wurde 2011 von Charlie Lee als Abwandlung von Bitcoin gestartet. Blöcke entstehen alle 2,5 Minuten statt alle 10 Minuten, die Höchstmenge liegt bei 84 Millionen LTC – viermal so viel wie bei Bitcoin.',
      'Litecoin galt lange als „Silber zum Gold von Bitcoin“. Technisch ist es Bitcoin sehr ähnlich und nutzt ebenfalls Proof of Work.',
    ],
    ex: 'Eine Litecoin-Zahlung ist meist schneller bestätigt als eine Bitcoin-Zahlung.',
    easy: ['Litecoin ist ein schnellerer kleiner Bruder von Bitcoin.'],
    see: ['bitcoin', 'proof-of-work', 'halving'],
  },
  {
    id: 'polygon', cat: C, title: 'Polygon (POL)', keys: 'polygon pol matic ethereum skalierung sidechain',
    text: [
      'Polygon ist ein Netzwerk, das Ethereum schneller und günstiger nutzbar macht – zunächst als Sidechain, heute mit mehreren Skalierungslösungen. Der frühere Token MATIC wurde im September 2024 auf den neuen Token POL umgestellt.',
      'Viele Spiele, NFT- und Zahlungsprojekte nutzen Polygon wegen der niedrigen Gebühren.',
    ],
    ex: 'Ein NFT auf Polygon zu übertragen kostet meist nur Bruchteile eines Cents, auf Ethereum oft mehr.',
    easy: ['Polygon macht Ethereum schneller und billiger. Sein Coin heißt POL.'],
    see: ['layer-2', 'ethereum', 'gas-gebuehr'],
  },
  {
    id: 'bnb', cat: C, title: 'BNB', keys: 'bnb binance coin bnb chain boerse token',
    text: [
      'BNB ist der Coin des Krypto-Konzerns Binance, der größten Kryptobörse der Welt. Er wird auf der BNB Chain für Gebühren genutzt und gibt Rabatte beim Handel auf Binance. Binance vernichtet regelmäßig einen Teil der BNB („Burn“), um die Menge zu verringern.',
      'Der Wert von BNB hängt stark vom Erfolg und vom Ruf von Binance ab. 2023 einigte sich Binance mit US-Behörden auf eine Strafe von über 4 Milliarden Dollar.',
    ],
    ex: 'Wer auf Binance Handelsgebühren mit BNB bezahlt, bekommt einen Rabatt.',
    easy: ['BNB ist die Kryptowährung der großen Börse Binance.'],
    see: ['krypto-boerse', 'token', 'gegenparteirisiko'],
  },
  {
    id: 'avalanche', cat: C, title: 'Avalanche (AVAX)', keys: 'avalanche avax subnet schnell',
    text: [
      'Avalanche ist eine 2020 gestartete Blockchain für Smart Contracts mit sehr schneller Bestätigung von Transaktionen. Besonders ist, dass Projekte eigene, angepasste Blockchains („Subnets“ bzw. Layer 1s) innerhalb des Netzwerks betreiben können. AVAX ist der Coin.',
      'Avalanche nutzt Proof of Stake und wird von DeFi-Projekten sowie Unternehmen für Tokenisierung genutzt.',
    ],
    ex: 'Eine Transaktion auf Avalanche ist meist in rund einer Sekunde endgültig bestätigt.',
    easy: ['Avalanche ist eine sehr schnelle Blockchain. Ihr Coin heißt AVAX.'],
    see: ['ethereum', 'solana', 'proof-of-stake'],
  },
  {
    id: 'polkadot', cat: C, title: 'Polkadot (DOT)', keys: 'polkadot dot gavin wood parachain relay chain',
    text: [
      'Polkadot verbindet viele spezialisierte Blockchains („Parachains“) über eine zentrale Relay Chain, damit sie Daten und Werte austauschen können. Gegründet wurde es von Gavin Wood, einem Mitgründer von Ethereum. DOT ist der Coin.',
      'Mit DOT werden das Netzwerk per Proof of Stake gesichert und Abstimmungen über Änderungen durchgeführt.',
    ],
    ex: 'Eine Parachain für Spiele und eine für DeFi können über Polkadot direkt miteinander kommunizieren.',
    easy: ['Polkadot verbindet verschiedene Blockchains miteinander. Sein Coin heißt DOT.'],
    see: ['cosmos', 'blockchain', 'proof-of-stake'],
  },
];
