const assert = require('node:assert/strict');
const { test } = require('node:test');
const axios = require('axios');
const { searchFlightOffers } = require('../services/duffelFlights');

test('requires a server-side Duffel access token', async () => {
  const previousToken = process.env.DUFFEL_ACCESS_TOKEN;
  delete process.env.DUFFEL_ACCESS_TOKEN;

  try {
    await assert.rejects(
      searchFlightOffers({
        origin: 'ACC',
        destination: 'LHR',
        departureDate: '2030-01-01',
        passengers: 1,
        cabinClass: 'economy',
      }),
      { code: 'DUFFEL_NOT_CONFIGURED' }
    );
  } finally {
    if (previousToken === undefined) delete process.env.DUFFEL_ACCESS_TOKEN;
    else process.env.DUFFEL_ACCESS_TOKEN = previousToken;
  }
});

test('sends search criteria to Duffel and normalizes returned flight offers', async () => {
  const previousToken = process.env.DUFFEL_ACCESS_TOKEN;
  const originalPost = axios.post;
  process.env.DUFFEL_ACCESS_TOKEN = 'test-token';

  axios.post = async (url, body, options) => {
    assert.equal(url, 'https://api.duffel.com/air/offer_requests?return_offers=true');
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.deepEqual(body.data, {
      slices: [{ origin: 'ACC', destination: 'LHR', departure_date: '2030-01-02' }],
      passengers: [{ type: 'adult' }, { type: 'adult' }],
      cabin_class: 'business',
    });

    return {
      data: {
        data: {
          offers: [{
            id: 'off_test',
            total_amount: '520.00',
            total_currency: 'USD',
            expires_at: '2030-01-01T12:00:00Z',
            slices: [{
              duration: 'PT7H',
              segments: [{
                operating_carrier: { name: 'Example Air' },
                operating_carrier_flight_number: 'EA100',
                origin: { iata_code: 'ACC' },
                destination: { iata_code: 'LHR' },
                departing_at: '2030-01-02T10:00:00Z',
                arriving_at: '2030-01-02T17:00:00Z',
                passengers: [{ cabin_class: 'business' }],
              }],
            }],
          }],
        },
      },
    };
  };

  try {
    const result = await searchFlightOffers({
      origin: 'ACC',
      destination: 'LHR',
      departureDate: '2030-01-02',
      passengers: 2,
      cabinClass: 'business',
    });

    assert.equal(result.source, 'Duffel');
    assert.equal(result.offers.length, 1);
    assert.equal(result.offers[0].slices[0].segments[0].airline, 'Example Air');
    assert.equal(result.offers[0].slices[0].segments[0].cabinClass, 'business');
  } finally {
    axios.post = originalPost;
    if (previousToken === undefined) delete process.env.DUFFEL_ACCESS_TOKEN;
    else process.env.DUFFEL_ACCESS_TOKEN = previousToken;
  }
});
