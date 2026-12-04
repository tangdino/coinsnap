'use strict';
/**
 * CoinSnap plain-language glossary.
 *
 * One honest sentence per coin, written for a complete beginner: what the coin
 * is for, in everyday words. No hype, no price predictions, no trading advice.
 * Keyed by CoinGecko coin id. Coins outside this glossary get NO invented
 * description — the card either uses the neutral category template (only when
 * the API itself provides a category) or omits the explanation line entirely.
 *
 * `risk` is a one-line, plain-English caution specific to the kind of coin.
 */
const GLOSSARY = {
  'bitcoin': {
    what: 'The first and largest cryptocurrency. People mostly hold it as a long-term store of value — a bit like digital gold.',
    risk: 'Its price has had very large ups and downs over the years.',
  },
  'ethereum': {
    what: 'The currency of the Ethereum network, where most crypto apps, tokens and NFTs run. It is used to pay the network’s transaction fees.',
    risk: 'Its price swings with the popularity of the apps built on it.',
  },
  'tether': {
    what: 'A “stablecoin” designed to stay worth exactly 1 US dollar. People park money in it between trades.',
    risk: 'It aims to stay at $1, but it is issued by one company and relies on the reserves behind it.',
  },
  'binancecoin': {
    what: 'The token of the Binance exchange and its BNB Chain network. Holding it gives fee discounts on Binance and pays for transactions on the chain.',
    risk: 'Its value is closely tied to one company, Binance.',
  },
  'solana': {
    what: 'The currency of Solana, a fast, low-fee blockchain used for apps, games, payments and NFTs — including the products in this hackathon.',
    risk: 'It has risen and crashed sharply in past cycles, and the network has had outages.',
  },
  'ripple': {
    what: 'XRP is used on Ripple’s network, which aims to move money between banks and countries quickly and cheaply.',
    risk: 'Its history includes long legal battles with regulators, which moved the price a lot.',
  },
  'usd-coin': {
    what: 'A “stablecoin” designed to stay worth exactly 1 US dollar, issued by Circle and backed by cash and US Treasury bills.',
    risk: 'It aims to stay at $1, but briefly lost that peg once before, in March 2023.',
  },
  'tron': {
    what: 'The token of the TRON network, a blockchain popular for cheap transfers — a lot of the world’s stablecoin payments move on it.',
    risk: 'It is strongly associated with its founder, which adds personality risk.',
  },
  'dogecoin': {
    what: 'Started in 2013 as a joke based on a Shiba Inu meme. It became a real, widely held coin used for tips and small payments.',
    risk: 'Its price is driven mostly by social-media attention and can move wildly in a day.',
  },
  'cardano': {
    what: 'The token of Cardano, a blockchain built around peer-reviewed research, used to run apps and pay network fees.',
    risk: 'Development has historically been slow, and the price often moves on promises.',
  },
  'chainlink': {
    what: 'LINK pays for Chainlink, a service that feeds real-world data — like prices — into blockchains so apps can use it.',
    risk: 'Its value depends on other crypto apps choosing to use its data feeds.',
  },
  'stellar': {
    what: 'XLM powers the Stellar network, built for fast, very cheap international payments, especially small ones.',
    risk: 'It competes with many other payment networks, including free traditional ones.',
  },
  'bitcoin-cash': {
    what: 'A 2017 spin-off of Bitcoin that changed the rules to make everyday payments cheaper and faster.',
    risk: 'It is much smaller and less widely accepted than Bitcoin itself.',
  },
  'avalanche-2': {
    what: 'AVAX is the token of Avalanche, a fast blockchain for apps that lets projects launch their own mini-networks.',
    risk: 'One of many competing “fast blockchains”; its price follows that race.',
  },
  'sui': {
    what: 'The token of Sui, a newer fast blockchain from former Meta engineers, aimed at games and everyday apps.',
    risk: 'It is young, and large amounts of tokens unlock to early backers over time.',
  },
  'litecoin': {
    what: 'One of the oldest cryptocurrencies (2011) — a lighter, faster cousin of Bitcoin used for payments.',
    risk: 'It has slowly lost attention to newer networks over the years.',
  },
  'hedera-hashgraph': {
    what: 'HBAR pays for the Hedera network, a fast ledger governed by a council of large companies, used for records and payments.',
    risk: 'Its company-council model is less decentralised than most crypto networks.',
  },
  'shiba-inu': {
    what: 'A meme coin named after the same dog breed as Dogecoin. It has an ecosystem of tokens and its own small blockchain.',
    risk: 'A meme coin: the price is driven by hype and can fall very fast.',
  },
  'the-open-network': {
    what: 'Toncoin is the token of TON, a blockchain closely linked to the Telegram messaging app and its mini-apps.',
    risk: 'Its fortunes are tied to Telegram and to regulatory pressure on it.',
  },
  'polkadot': {
    what: 'DOT is the token of Polkadot, a network designed to connect many different blockchains together.',
    risk: 'The “connect everything” idea faces strong competition and slow adoption.',
  },
  'near': {
    what: 'NEAR is the token of the NEAR blockchain, built to be simple enough for everyday apps and, lately, AI-related tools.',
    risk: 'A mid-sized network still fighting for lasting usage.',
  },
  'uniswap': {
    what: 'UNI is the governance token of Uniswap, the best-known decentralised exchange, where people swap tokens without a middleman.',
    risk: 'It mostly gives voting rights; it does not pay its holders a share of fees.',
  },
  'aave': {
    what: 'AAVE is the token of Aave, a lending app where people borrow and lend crypto and earn interest, run by code instead of a bank.',
    risk: 'Lending apps carry smart-contract risk — bugs have cost users money in this category.',
  },
  'pepe': {
    what: 'A meme coin based on the Pepe the Frog cartoon. It has no product behind it — its value is pure community attention.',
    risk: 'Pure speculation: meme coins like this can lose most of their value in days.',
  },
  'wrapped-bitcoin': {
    what: 'WBTC is a token on Ethereum that represents Bitcoin held in custody, so Bitcoin can be used inside Ethereum apps.',
    risk: 'You rely on the custodian actually holding the Bitcoin it represents.',
  },
  'okb': {
    what: 'The token of the OKX exchange, giving holders fee discounts and access to platform perks.',
    risk: 'Its value is tied to one exchange company, OKX.',
  },
  'mantle': {
    what: 'MNT is the token of Mantle, a cheaper, faster layer built on top of Ethereum for apps and transactions.',
    risk: 'One of many Ethereum “layer 2” networks competing for the same users.',
  },
  'bittensor': {
    what: 'TAO pays for Bittensor, a network where people contribute AI models and computing power and earn tokens for useful work.',
    risk: 'AI-token prices are highly speculative and move with AI hype.',
  },
  'ethereum-classic': {
    what: 'The original Ethereum chain, kept running after a 2016 split created today’s Ethereum. ETC pays its network fees.',
    risk: 'It has suffered “51% attacks” in the past because its security budget is small.',
  },
  'polygon-ecosystem-token': {
    what: 'POL is the token of Polygon, a family of cheaper networks that sit alongside Ethereum to make transactions faster and cheaper.',
    risk: 'It recently renamed its token (from MATIC), which still causes confusion.',
  },
};

/**
 * Neutral fallback template. Used ONLY when the API record itself carries a
 * category for the coin; otherwise the explanation is omitted, never invented.
 */
function templateFor(category) {
  if (!category) return null;
  return `A token in the ${category} category. CoinSnap doesn’t have a plain-language write-up for it yet — be extra careful with coins you don’t understand.`;
}

const GENERIC_RISK = 'Crypto prices can fall as fast as they rise. Only ever spend money you can afford to lose.';

function riskFor(card) {
  const entry = GLOSSARY[card.id];
  if (entry && entry.risk) return entry.risk;
  if (card.change24h !== null && card.change24h !== undefined && Math.abs(card.change24h) >= 10) {
    return `It moved ${card.change24h > 0 ? 'up' : 'down'} more than 10% in the last day — swings like this often reverse just as fast.`;
  }
  return GENERIC_RISK;
}

function explainFor(card) {
  const entry = GLOSSARY[card.id];
  if (entry) return entry.what;
  return templateFor(card.category);
}

module.exports = { GLOSSARY, explainFor, riskFor };
