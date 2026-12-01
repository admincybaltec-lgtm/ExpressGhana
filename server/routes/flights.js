const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { getLivePositions } = require('../services/liveAircraft');
const { searchFlightOffers } = require('../services/duffelFlights');

const router = express.Router();

const LIVE_REGIONS = {
  accra: { label: 'Accra (ACC)', latitude: 5.6052, longitude: -0.1668 },
  kumasi: { label: 'Kumasi (KMS)', latitude: 6.7146, longitude: -1.5908 },
  tamale: { label: 'Tamale (TML)', latitude: 9.5572, longitude: -0.8632 },
  takoradi: { label: 'Takoradi (TKD)', latitude: 4.8961, longitude: -1.7748 },
};

router.get('/', (_req, res) => {
  res.status(410).json({ error: 'Scheduled flight search is no longer available. Use /live for current aircraft positions.' });
});

router.get('/live', async (req, res) => {
  const regionId = typeof req.query.region === 'string' ? req.query.region : 'accra';
  const region = LIVE_REGIONS[regionId];
  if (!region) return res.status(400).json({ error: 'Choose a supported flight tracking region.' });

  try {
    const liveData = await getLivePositions(region.latitude, region.longitude, 100);
    res.json({
      aircraft: liveData.aircraft,
      region: region.label,
      checkedAt: liveData.checkedAt,
      source: 'adsb.lol',
    });
  } catch (err) {
    console.error('Failed to retrieve live aircraft:', err.message);
    res.status(err.code === 'ADSB_DAILY_LIMIT' || err.response?.status === 429 ? 503 : 502).json({
      error: err.code === 'ADSB_DAILY_LIMIT'
        ? err.message
        : err.response?.status === 429
        ? 'Live flight data has reached its request limit. Try again later.'
        : 'Live flight data is temporarily unavailable. Please try again later.',
    });
  }
});

router.post('/search', async (req, res) => {
  const { origin, destination, departureDate, passengers, cabinClass } = req.body || {};
  const normalizedOrigin = typeof origin === 'string' ? origin.trim().toUpperCase() : '';
  const normalizedDestination = typeof destination === 'string' ? destination.trim().toUpperCase() : '';
  const validCabinClasses = ['economy', 'business', 'first'];
  const date = typeof departureDate === 'string' ? new Date(`${departureDate}T00:00:00Z`) : null;
  const validDate = date && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === departureDate;

  if (!/^[A-Z]{3}$/.test(normalizedOrigin) || !/^[A-Z]{3}$/.test(normalizedDestination) ||
      normalizedOrigin === normalizedDestination || !validDate ||
      !Number.isInteger(passengers) || passengers < 1 || passengers > 9 ||
      !validCabinClasses.includes(cabinClass)) {
    return res.status(400).json({
      error: 'Enter different three-letter airport codes, a valid departure date, 1–9 passengers, and a supported cabin class.',
    });
  }
  if (date < new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`)) {
    return res.status(400).json({ error: 'Departure date must be today or later.' });
  }

  try {
    const result = await searchFlightOffers({
      origin: normalizedOrigin,
      destination: normalizedDestination,
      departureDate,
      passengers,
      cabinClass,
    });
    res.json(result);
  } catch (err) {
    const status = err.code === 'DUFFEL_NOT_CONFIGURED' || err.response?.status === 401 ||
      err.response?.status === 403 || err.response?.status === 429 ? 503 : 502;
    console.error('Duffel flight search failed:', err.response?.status || err.code || 'NETWORK_ERROR');
    res.status(status).json({
      error: err.code === 'DUFFEL_NOT_CONFIGURED'
        ? err.message
        : status === 503
        ? 'Flight search is temporarily unavailable. Please try again later.'
        : 'Flight offers could not be loaded. Check the route and date, then try again.',
    });
  }
});

// Get single flight
router.get('/:id', async (req, res) => {
  try {
    const flight = await get('SELECT * FROM flights WHERE id = ?', [req.params.id]);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });
    res.json({ flight });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create flight (admin)
router.post('/', authenticateToken, requireRole('admin'), [
  body('flight_number').notEmpty(),
  body('airline').notEmpty(),
  body('origin').notEmpty(),
  body('destination').notEmpty(),
  body('departure_date').notEmpty(),
  body('departure_time').notEmpty(),
  body('arrival_time').notEmpty(),
  body('price').isNumeric(),
  body('total_seats').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { flight_number, airline, origin, destination, departure_date, departure_time, arrival_time, price, currency = 'USD', total_seats, aircraft_type } = req.body;

  try {
    const result = await run(
      `INSERT INTO flights (flight_number, airline, origin, destination, departure_date, departure_time, arrival_time, price, currency, total_seats, available_seats, aircraft_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [flight_number, airline, origin, destination, departure_date, departure_time, arrival_time, price, currency, total_seats, total_seats, aircraft_type]
    );
    const flight = await get('SELECT * FROM flights WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Flight created', flight });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update flight (admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const existing = await get('SELECT * FROM flights WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Flight not found' });

    const fields = [];
    const params = [];
    const allowed = ['flight_number', 'airline', 'origin', 'destination', 'departure_date', 'departure_time', 'arrival_time', 'price', 'currency', 'total_seats', 'available_seats', 'aircraft_type', 'status'];

    for (const key of allowed) {
      if (key in req.body) { fields.push(`${key} = ?`); params.push(req.body[key]); }
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

    params.push(req.params.id);
    await run(`UPDATE flights SET ${fields.join(', ')} WHERE id = ?`, params);
    const flight = await get('SELECT * FROM flights WHERE id = ?', [req.params.id]);
    res.json({ message: 'Flight updated', flight });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete flight (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await run('DELETE FROM flights WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Flight not found' });
    res.json({ message: 'Flight deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
