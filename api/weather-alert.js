const { loadWeatherNotice } = require('../lib/weather-alert');

const FRESH_MS = 15 * 60 * 1000;
const SEVERE_FRESH_MS = 3 * 60 * 1000;
const STALE_MS = 2 * 60 * 60 * 1000;

let cache = null;
let nowFn = () => Date.now();

function freshFor(body) {
  return body && body.level === 'severe' ? SEVERE_FRESH_MS : FRESH_MS;
}

function cacheHeader(body) {
  const seconds = Math.round(freshFor(body) / 1000);
  if (body && body.level === 'severe') return `public, max-age=${seconds}, s-maxage=${seconds}`;
  return `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=${seconds}`;
}

function send(res, body, cacheControl) {
  res.setHeader('Cache-Control', cacheControl);
  return res.status(200).json(body);
}

async function handler(req, res) {
  if (!req || (req.method !== 'GET' && req.method !== 'HEAD')) {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).end('Method not allowed');
    return;
  }

  const now = nowFn();
  if (cache && now - cache.at < freshFor(cache.body)) {
    send(res, cache.body, cacheHeader(cache.body));
    return;
  }

  try {
    const body = await loadWeatherNotice({ now: new Date(now) });
    cache = { at: now, body };
    send(res, body, cacheHeader(body));
  } catch (error) {
    if (cache && now - cache.at < STALE_MS) {
      send(res, cache.body, 'public, max-age=60, s-maxage=60');
      return;
    }
    console.error('National Weather Service alert check failed');
    send(res, { show: false }, 'no-store');
  }
}

module.exports = handler;
module.exports._resetForTests = () => {
  cache = null;
  nowFn = () => Date.now();
};
module.exports._setNowForTests = (fn) => {
  nowFn = fn;
};
