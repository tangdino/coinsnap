# 📸 CoinSnap — One Card a Day to Understand One Coin

**Built for the Superteam × CoinGecko "Long Tail" Hackathon — Consumer Apps track.**

Crypto apps are built for traders. CoinSnap is built for everyone else: the friend who
hears about a coin at dinner and wants to know, in plain words, *what it is, what it costs
right now, and what could go wrong* — without charts full of jargon or anyone telling them
what to buy.

Every day CoinSnap publishes a small feed of cards: today's **trending coins** and the
**biggest movers** among the top 50. Each card shows the coin's name, price, 24h change,
a 7-day sparkline and its size rank — plus two lines written for a complete beginner:

- **“What is it?”** — one honest sentence about what the coin is for.
- **“Keep in mind”** — one plain-language risk note. No hype, no predictions, no advice.

And because the most common beginner question is *“what if I’d bought some earlier?”*,
CoinSnap includes a **“what if” machine**: pick a coin, an amount, and 1 month / 6 months /
1 year ago, and it shows what that amount would be worth today, computed from real
CoinGecko price history — framed as a history lesson, never as a tip.

**Data by CoinGecko API.**

---

## Dashboard

![CoinSnap — card feed with plain-language explanations and the what-if machine](screenshots/dashboard.png)

*The CoinSnap feed — a single mobile-first column of trending and big-mover cards with
sparklines, plain-language explanations and risk notes, plus the “what if” history tool.*

## Quick start

Requirements: Node.js ≥ 20. **Zero npm dependencies** — nothing to install.

```bash
# 1. (optional) configure an API key — the app also runs keyless, see below
cp .env.example .env        # then paste your CoinGecko key into .env

# 2. start the app
npm start                   # -> http://localhost:4321
```

Open it on your phone or shrink your browser: the layout is a single mobile-first column
of cards, designed to be read like a feed.

## How it works

```
CoinGecko API ──> Feed builder ──> Card feed (public/index.html)
 /search/trending      │              trending section + big-mover section
 /coins/markets ───────┘
 /coins/{id}/market_chart/range ──> "What if" machine (historical price -> today's worth)
```

1. **Feed builder** (`src/coingecko.js`) — fetches the top 50 coins by market cap from
   `/coins/markets` (with 7-day sparklines and 24h change) and today's trending coin ids
   from `/search/trending`. Cards are the trending coins first (in trending order, priced
   via the markets data), then the biggest absolute 24h movers from the top 50. Fifteen
   cards maximum — a feed you can finish, not an endless table.
2. **Plain-language layer** (`src/glossary.js`) — a hand-written glossary covers the top
   ~30 coins by market cap with one honest sentence each, plus a coin-specific risk note.
   Coins outside the glossary are **never given an invented description**: the card uses a
   neutral “a token in the *X* category…” template only when the API itself provides a
   category, and otherwise omits the explanation line entirely.
3. **What-if machine** (`src/coingecko.js`) — for the chosen coin and lookback
   (30 / 180 / 365 days) it takes the historical price from
   `/coins/{id}/market_chart/range` and today's price from `/coins/markets`, and computes
   what the entered amount would be worth now. The result always carries the reminder
   that past moves don't predict future ones.
4. **Server** (`src/server.js`, `public/index.html`) — zero-dependency HTTP server on
   port 4321 with a JSON API (`/api/status`, `/api/feed`, `/api/whatif`, `/api/refresh`)
   and a mobile-first single-page UI. "Data by CoinGecko API" is shown in the header and
   the footer of every view.

## How the CoinGecko API is used

- **Endpoints**: `/search/trending` (what people are looking at today),
  `/coins/markets` (prices, 24h change, market-cap rank, 7-day sparkline — the card data),
  and `/coins/{id}/market_chart/range` (historical prices for the what-if machine).
- **Key handling**: the key is resolved **environment first, `.env` second**
  (`process.env.COINGECKO_API_KEY` wins over the file, so a key injected by a runner is
  never shadowed by a stale local file). `COINGECKO_API_PLAN=pro` → base
  `https://pro-api.coingecko.com`, header `x-cg-pro-api-key` (Analyst plan). `demo` →
  public base with `x-cg-demo-api-key`. No key → public base, keyless. The key is never
  logged, never committed (`.env` is git-ignored; only `.env.example` ships).
- **Free-tier etiquette**: in-memory response cache (120 s TTL; 10 min for price
  history), request pacing (≥4.5 s between calls keyless, 0.4 s with a key), and
  exponential backoff honouring `Retry-After` on HTTP 429. All three endpoints work
  keyless, so the full product runs with no key at all.
- **Offline fallback**: if the API is unreachable, the feed falls back to the bundled
  sample dataset (`data/sample-coins.json`) and the mode is labelled `sample` in the API,
  with a visible **SAMPLE DATA** banner in the UI; the what-if machine then computes from
  the nearest stored sample history point (30 / 180 / 365 days) and says so. The app never
  silently pretends sample data is live.

## Demo

See [DEMO.md](DEMO.md) for the 3-minute demo script.

## Project layout

```
src/coingecko.js   API client (env-first key handling, cache, pacing, backoff),
                   feed builder (trending + movers), what-if engine
src/glossary.js    hand-written plain-language explanations + risk notes (top ~30 coins)
src/server.js      zero-dependency HTTP server (port 4321) + JSON API
public/index.html  mobile-first single-page app (shows "Data by CoinGecko API")
data/sample-coins.json  bundled SAMPLE dataset (synthetic, clearly labelled)
screenshots/       dashboard screenshot
logs/              reserved for runtime logs (generated at runtime)
```

*CoinSnap is a learning tool — not financial advice. Data by CoinGecko API.*
