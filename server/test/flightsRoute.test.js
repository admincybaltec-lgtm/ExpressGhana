const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const express = require('express');
const flightsRoute = require('../routes/flights');
const database = require('../config/db');

const app = express();
app.use(express.json());
app.use('/api/flights', flightsRoute);

let server;
let baseUrl;

before(async () => {
  delete process.env.DUFFEL_ACCESS_TOKEN;
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api/flights/search`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await database.close();
});

test('rejects invalid flight-search criteria without calling the provider', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      origin: 'ACC',
      destination: 'ACC',
      departureDate: '2030-01-01',
      passengers: 1,
      cabinClass: 'economy',
    }),
  });

  assert.equal(response.status, 400);
});

test('reports missing provider configuration instead of returning demo offers', async () => {
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const departureDate = tomorrow.toISOString().slice(0, 10);
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      origin: 'ACC',
      destination: 'LHR',
      departureDate,
      passengers: 1,
      cabinClass: 'economy',
    }),
  });

  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /DUFFEL_ACCESS_TOKEN/);
});
