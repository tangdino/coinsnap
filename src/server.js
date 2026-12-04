'use strict';
/**
 * CoinSnap server (Node stdlib http only — zero dependencies).
 *
 *   npm start            -> http://localhost:4321
 *
 * On boot it fetches the card feed once so the page has data immediately, then serves:
 *   GET  /                       mobile-first single-page app
 *   GET  /api/status             mode (live/sample), plan, last fetch time
 *   GET  /api/feed               today's cards (trending + top movers), cached
 *   GET  /api/whatif?id=&amount=&days=   "what if I had put $X in Y, N days ago?"
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { getFeed, whatIf, config } = require('./coingecko');

const PORT = Number(process.env.PORT || 4321);
const INDEX = path.join(__dirname, '..', 'public', 'index.html');

let latest = { cards: [], mode: 'sample', fetchedAt: null, notes: [] };
let fetching = false;

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'content-type': type });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

async function refresh() {
  if (fetching) return latest;
  fetching = true;
  try {
    latest = await getFeed();
    return latest;
  } finally {
    fetching = false;
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/') return send(res, 200, fs.readFileSync(INDEX), 'text/html; charset=utf-8');
    if (url.pathname === '/api/status') {
      return send(res, 200, {
        mode: latest.mode, plan: config.plan, hasKey: config.hasKey,
        fetchedAt: latest.fetchedAt, cards: latest.cards.length, fetching,
      });
    }
    if (url.pathname === '/api/feed') {
      if (!latest.cards.length && !fetching) await refresh();
      return send(res, 200, latest);
    }
    if (url.pathname === '/api/refresh' && req.method === 'POST') {
      const r = await refresh();
      return send(res, 200, { mode: r.mode, fetchedAt: r.fetchedAt, cards: r.cards.length });
    }
    if (url.pathname === '/api/whatif') {
      const id = url.searchParams.get('id') || '';
      const amount = Number(url.searchParams.get('amount') || 0);
      const days = Number(url.searchParams.get('days') || 0);
      if (!id || !(amount > 0) || ![30, 180, 365].includes(days)) {
        return send(res, 400, { error: 'need id, amount > 0, and days in {30, 180, 365}' });
      }
      const result = await whatIf(id, amount, days);
      return send(res, 200, result);
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) {
    return send(res, 500, { error: String((e && e.message) || e) });
  }
});

server.listen(PORT, async () => {
  console.log(`CoinSnap: http://localhost:${PORT}  (Data by CoinGecko API)`);
  try {
    const r = await refresh();
    console.log(`Initial feed: mode=${r.mode} cards=${r.cards.length}${r.notes.length ? ' — ' + r.notes.join(' ') : ''}`);
  } catch (e) {
    console.error('Initial feed failed:', e.message);
  }
});
