const axios = require('axios');

const DUFFEL_URL = 'https://api.duffel.com/air/offer_requests?return_offers=true';
const CACHE_TTL_MS = 60 * 1000;
const cache = new Map();
const inFlight = new Map();

const normalizeOffer = (offer) => ({
  id: offer.id,
  totalAmount: offer.total_amount,
  totalCurrency: offer.total_currency,
  expiresAt: offer.expires_at || null,
  slices: (offer.slices || []).map((slice) => ({
    duration: slice.duration || null,
    segments: (slice.segments || []).map((segment) => ({
      airline: segment.operating_carrier?.name || segment.marketing_carrier?.name || 'Airline',
      flightNumber: segment.operating_carrier_flight_number || segment.marketing_carrier_flight_number || null,
      origin: segment.origin?.iata_code || '',
      destination: segment.destination?.iata_code || '',
      departingAt: segment.departing_at,
      arrivingAt: segment.arriving_at,
      cabinClass: segment.passengers?.[0]?.cabin_class || null,
    })),
  })),
});

async function searchFlightOffers({ origin, destination, departureDate, passengers, cabinClass }) {
  const accessToken = process.env.DUFFEL_ACCESS_TOKEN;
  if (!accessToken) {
    const error = new Error('Flight search is not configured. Set DUFFEL_ACCESS_TOKEN on the server.');
    error.code = 'DUFFEL_NOT_CONFIGURED';
    throw error;
  }

  const cacheKey = JSON.stringify([origin, destination, departureDate, passengers, cabinClass]);
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) return cached.data;
  if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

  const request = axios.post(DUFFEL_URL, {
    data: {
      slices: [{ origin, destination, departure_date: departureDate }],
      passengers: Array.from({ length: passengers }, () => ({ type: 'adult' })),
      cabin_class: cabinClass,
    },
  }, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
      'Duffel-Version': 'v2',
    },
    timeout: 25000,
  }).then(({ data }) => {
    const result = {
      offers: (data.data?.offers || []).map(normalizeOffer),
      checkedAt: new Date().toISOString(),
      source: 'Duffel',
    };
    cache.set(cacheKey, { data: result, cachedAt: Date.now() });
    return result;
  }).finally(() => inFlight.delete(cacheKey));

  inFlight.set(cacheKey, request);
  return request;
}

module.exports = { searchFlightOffers };
