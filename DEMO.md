# CoinSnap — 3-minute demo script

**Setup:** `npm start`, open http://localhost:4321 on a phone (or a narrow browser window).

1. **The problem (0:00–0:30).** "Every crypto app assumes you already trade. If a friend
   asks you 'what actually *is* Solana?', no app answers in one plain sentence. CoinSnap
   does — one card a day to understand one coin."
2. **The card feed (0:30–1:30).** Scroll the feed. Point at a trending card: price, 24h
   change, 7-day sparkline, size rank — then the two beginner lines: *What is it?* and
   *Keep in mind*. Show a big-mover card whose price fell: the risk note stays honest, and
   nothing anywhere on the card tells you to buy or sell.
3. **The what-if machine (1:30–2:30).** Pick a well-known coin, enter $100, choose
   "1 year". Show the result: the historical price then, the price now, and what the $100
   would be worth — with the built-in reminder that this is history, not a prediction.
   Try a coin that went *down* too: the machine is just as happy to show a loss.
4. **Trust & data (2:30–3:00).** Point at the header: live/sample mode badge and
   "Data by CoinGecko API". Mention the engineering: zero dependencies, keyless-first
   CoinGecko access with caching and rate-limit pacing, and a clearly labelled SAMPLE
   fallback — it never fakes live data.
