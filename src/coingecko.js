'use strict';
/**
 * CoinGecko API client for CoinSnap (markets API — not the onchain API).
 *
 * Modes (key resolution order matters — environment first, .env second):
 *   - COINGECKO_API_KEY set + COINGECKO_API_PLAN=pro  -> https://pro-api.coingecko.com, header x-cg-pro-api-key
 *   - COINGECKO_API_KEY set + COINGECKO_API_PLAN=demo -> https://api.coingecko.com,      header x-cg-demo-api-key
 *   - no key                                          -> https://api.coingecko.com,      no header (free, rate-limited)
 *
 * `process.env.COINGECKO_API_KEY` is read BEFORE the .env file so a key injected
 * by a runner (e.g. the hackathon connector) always wins over a stale local file.
 * The key is never logged and never written anywhere.
 *
 * Endpoints used:
 *   GET /search/trending                                  (what people are looking at today)
 *   GET /coins/markets?vs_currency=usd&sparkline=true     (prices, 24h change, 7d sparkline)
 *   GET /coins/{id}/market_chart/range                    (historical price for the "what if" tool)
 *
 * The client implements an in-memory response cache (TTL), request pacing
 * (min interval between calls) and exponential backoff on HTTP 429. If every
 * live call fails, callers fall back to the bundled sample dataset, which is
 * labelled SAMPLE end-to-end — the app never pretends sample data is live.
 */
const fs = require('fs');
const path = require('path');
const { explainFor, riskFor } = require('./glossary');

function loadEnvFile() {
  const envPath = path.join(__dirname, '..', '.env');
  const out = {};
  try {
    for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (m && !line.trim().startsWith('#')) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch (_) { /* no .env file: keyless mode */ }
  return out;
}

const fileEnv = loadEnvFile();
const API_KEY = process.env.COINGECKO_API_KEY || fileEnv.COINGECKO_API_KEY || '';
const API_PLAN = (process.env.COINGECKO_API_PLAN || fileEnv.COINGECKO_API_PLAN || (API_KEY ? 'pro' : '')).toLowerCase();

const BASE = API_PLAN === 'pro' ? 'https://pro-api.coingecko.com' : 'https://api.coingecko.com';
const HEADERS = {};
if (API_KEY && API_PLAN === 'pro') HEADERS['x-cg-pro-api-key'] = API_KEY;
if (API_KEY && API_PLAN === 'demo') HEADERS['x-cg-demo-api-key'] = API_KEY;

// Free tier is ~5-15 calls/min; pace conservatively when keyless, faster with a key.
const MIN_INTERVAL_MS = API_KEY ? 400 : 4500;
const CACHE_TTL_MS = 120_000;

const cache = new Map(); // url -> { at, body }
let lastCallAt = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function apiGet(pathname, { ttl = CACHE_TTL_MS } = {}) {
  const url = `${BASE}/api/v3${pathname}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < ttl) return { body: hit.body, fromCache: true };

  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const wait = Math.max(0, MIN_INTERVAL_MS - (Date.now() - lastCallAt));
    if (wait) await sleep(wait);
    lastCallAt = Date.now();
    try {
      const res = await fetch(url, { headers: { accept: 'application/json', ...HEADERS } });
      if (res.status === 429) {
        const retryAfter = Number(res.headers.get('retry-after') || 0);
        const backoff = retryAfter ? retryAfter * 1000 : 5000 * 2 ** attempt;
        lastErr = new Error(`HTTP 429 rate limited; backing off ${backoff}ms`);
        await sleep(backoff);
        continue;
      }
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = body && body.status && body.status.error_message ? body.status.error_message : `HTTP ${res.status}`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      cache.set(url, { at: Date.now(), body });
      return { body, fromCache: false };
    } catch (e) {
      lastErr = e;
      if (e.status && e.status !== 429) throw e; // 401/403 etc: no point retrying
      await sleep(1500 * 2 ** attempt);
    }
  }
  throw lastErr || new Error('CoinGecko request failed');
}

/** Downsample a sparkline price array to at most `n` points (keeps first/last). */
function downsample(arr, n = 24) {
  if (!Array.isArray(arr) || arr.length <= n) return Array.isArray(arr) ? arr.slice() : [];
  const out = [];
  const step = (arr.length - 1) / (n - 1);
  for (let i = 0; i < n; i++) out.push(arr[Math.round(i * step)]);
  return out;
}

/** Normalise one /coins/markets record into a CoinSnap card. */
function toCard(m, section) {
  const card = {
    id: m.id,
    symbol: String(m.symbol || '').toUpperCase(),
    name: m.name,
    image: m.image || null,
    rank: m.market_cap_rank ?? null,
    price: m.current_price ?? null,
    change24h: m.price_change_percentage_24h ?? null,
    marketCap: m.market_cap ?? null,
    spark: downsample(m.sparkline_in_7d && m.sparkline_in_7d.price),
    category: m.category || null, // markets API normally provides none
    section,
  };
  card.explain = explainFor(card);
  card.risk = riskFor(card);
  return card;
}

function loadSample() {
  const p = path.join(__dirname, '..', 'data', 'sample-coins.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function sampleFeed() {
  const s = loadSample();
  const cards = s.coins.map((c) => {
    const card = toCard({ ...c, category: c.category || null }, c.section);
    return card;
  });
  return { cards, mode: 'sample', fetchedAt: new Date().toISOString(), notes: ['Live CoinGecko API unreachable — showing bundled SAMPLE data (labelled as such).'] };
}

/**
 * Build today's card feed:
 *   1. Trending coins (from /search/trending, in trending order) — the "what's hot" section.
 *   2. Top movers — the top-50-by-market-cap coins with the biggest absolute 24h move.
 * Falls back to sample data on total live failure.
 */
async function getFeed() {
  const notes = [];
  try {
    const { body: markets } = await apiGet('/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h');
    if (!Array.isArray(markets) || markets.length === 0) throw new Error('empty markets response');
    const byId = new Map(markets.map((m) => [m.id, m]));
    const cards = [];
    const used = new Set();

    // Trending section (best effort: endpoint needs no key but can rate-limit).
    let trendingIds = [];
    try {
      const { body: trending } = await apiGet('/search/trending');
      trendingIds = (trending.coins || []).map((c) => c.item && c.item.id).filter(Boolean);
    } catch (e) {
      notes.push(`trending fetch unavailable (${e.message}); feed built from top markets only.`);
    }
    const missing = trendingIds.filter((id) => !byId.has(id));
    if (missing.length) {
      try {
        const { body: extra } = await apiGet(`/coins/markets?vs_currency=usd&ids=${missing.join(',')}&sparkline=true&price_change_percentage=24h`);
        for (const m of extra || []) byId.set(m.id, m);
      } catch (e) {
        notes.push(`some trending coins could not be priced (${e.message}); skipped.`);
      }
    }
    for (const id of trendingIds) {
      const m = byId.get(id);
      if (m && !used.has(id)) { cards.push(toCard(m, 'trending')); used.add(id); }
      if (cards.length >= 8) break;
    }

    // Top movers section.
    const movers = markets
      .filter((m) => !used.has(m.id) && m.price_change_percentage_24h !== null && m.price_change_percentage_24h !== undefined)
      .sort((a, b) => Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h));
    for (const m of movers) {
      cards.push(toCard(m, 'mover'));
      if (cards.length >= 15) break;
    }
    if (cards.length === 0) throw new Error('no cards built from live data');
    return { cards, mode: 'live', fetchedAt: new Date().toISOString(), notes };
  } catch (e) {
    notes.push(`live feed failed: ${e.message}`);
    const s = sampleFeed();
    s.notes = [...notes, ...s.notes];
    return s;
  }
}

/** Current USD price for one coin (from a 1-coin markets call). */
async function currentPrice(id) {
  const { body } = await apiGet(`/coins/markets?vs_currency=usd&ids=${encodeURIComponent(id)}&sparkline=false`);
  if (!Array.isArray(body) || !body[0] || body[0].current_price == null) throw new Error(`no current price for ${id}`);
  return { price: body[0].current_price, name: body[0].name, symbol: String(body[0].symbol || '').toUpperCase() };
}

/**
 * "What if I had put $X into coin Y, N days ago?"
 * Live: historical price from /coins/{id}/market_chart/range (first point at/after
 * the target date), current price from /coins/markets. Sample: nearest stored
 * history bucket (30/180/365 days) from the bundled dataset.
 */
async function whatIf(id, amount, days) {
  // Sample path first if we already know live is down? No — try live, fall back.
  try {
    const now = Math.floor(Date.now() / 1000);
    // Start 1h INSIDE the window: the public API rejects ranges reaching past
    // 365 days (HTTP 401, error 10012 — verified live), so the 365-day preset
    // must not add any slack backwards. First point returned is the target day's.
    const from = now - days * 86400 + 3600;
    const [{ body: chart }, now_] = await Promise.all([
      apiGet(`/coins/${encodeURIComponent(id)}/market_chart/range?vs_currency=usd&from=${from}&to=${now}`, { ttl: 600_000 }),
      currentPrice(id),
    ]);
    const prices = (chart && chart.prices) || [];
    if (!prices.length) throw new Error('no historical prices returned');
    const priceThen = prices[0][1];
    const priceNow = now_.price;
    const coins = amount / priceThen;
    const worthNow = coins * priceNow;
    return {
      mode: 'live', id, name: now_.name, symbol: now_.symbol, amount, days,
      dateThen: new Date(prices[0][0]).toISOString().slice(0, 10),
      priceThen, priceNow, worthNow,
      changePct: (worthNow / amount - 1) * 100,
    };
  } catch (e) {
    const s = loadSample();
    const coin = s.coins.find((c) => c.id === id);
    if (!coin || !coin.history) throw new Error(`what-if unavailable for ${id}: ${e.message}`);
    const buckets = Object.keys(coin.history).map(Number).sort((a, b) => Math.abs(a - days) - Math.abs(b - days));
    const bucket = buckets[0];
    const priceThen = coin.history[bucket];
    const priceNow = coin.current_price;
    const worthNow = (amount / priceThen) * priceNow;
    return {
      mode: 'sample', id, name: coin.name, symbol: String(coin.symbol).toUpperCase(), amount, days: bucket,
      dateThen: `about ${bucket} days ago (sample data)`,
      priceThen, priceNow, worthNow,
      changePct: (worthNow / amount - 1) * 100,
      note: `Live API unreachable — computed from bundled SAMPLE data (nearest stored point: ${bucket} days).`,
    };
  }
}

module.exports = { getFeed, whatIf, config: { hasKey: Boolean(API_KEY), plan: API_PLAN || 'keyless', base: BASE } };
