const axios = require('axios');

const ADSBLOL_BASE = 'https://api.adsb.lol/v2';
const CACHE_TTL_MS = 60 * 1000;
const DAILY_REQUEST_LIMIT = 400;
const cache = new Map();
const inFlight = new Map();
let requestsToday = 0;
let requestDay = '';

async function getLivePositions(lat, lon, dist = 50) {
  const key = `${lat}:${lon}:${dist}`;
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && now - cached.cachedAt < CACHE_TTL_MS) return cached.data;
  if (inFlight.has(key)) return inFlight.get(key);

  const today = new Date().toISOString().slice(0, 10);
  if (requestDay !== today) {
    requestDay = today;
    requestsToday = 0;
  }
  if (requestsToday >= DAILY_REQUEST_LIMIT) {
    const error = new Error('Daily live flight data limit reached. Try again tomorrow.');
    error.code = 'ADSB_DAILY_LIMIT';
    throw error;
  }
  requestsToday += 1;

  const request = axios.get(`${ADSBLOL_BASE}/point/${lat}/${lon}/${dist}`, { timeout: 15000 })
    .then(({ data }) => {
      const aircraft = (data.ac || []).map((item) => ({
        flight: typeof item.flight === 'string' ? item.flight.trim() || null : null,
        registration: item.r || null,
        type: item.t || null,
        altitude: typeof item.alt_baro === 'number' || item.alt_baro === 'ground' ? item.alt_baro : null,
        speed: typeof item.gs === 'number' ? item.gs : null,
        lat: typeof item.lat === 'number' ? item.lat : null,
        lon: typeof item.lon === 'number' ? item.lon : null,
        seen: typeof item.seen === 'number' ? item.seen : null,
        origin: item.dep_iata || null,
        destination: item.arr_iata || null,
      }));
      const result = { aircraft, checkedAt: new Date().toISOString() };
      cache.set(key, { data: result, cachedAt: Date.now() });
      return result;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, request);
  return request;
}

module.exports = { getLivePositions };
