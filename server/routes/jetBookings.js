const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail, jetBookingEmail } = require('../services/email');

const router = express.Router();

// Create a pending private jet charter request
router.post('/', authenticateToken, [
  body('jet_id').isInt(),
  body('pickup_location').notEmpty(),
  body('dropoff_location').notEmpty(),
  body('departure_date').notEmpty(),
  body('departure_time').notEmpty(),
  body('passenger_count').isInt({ min: 1 }),
  body('cabin_preference').optional().isIn(['economy', 'business', 'first']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const {
    jet_id,
    pickup_location,
    dropoff_location,
    departure_date,
    departure_time,
    return_date,
    return_time,
    passenger_count,
  } = req.body;
  const cabinPreference = req.body.cabin_preference || 'economy';
  const user_id = req.user.id;

  try {
    const jet = await get('SELECT * FROM jets WHERE id = ?', [jet_id]);
    if (!jet) return res.status(404).json({ error: 'Jet not found' });
    if (passenger_count > jet.capacity) return res.status(400).json({ error: 'Passenger count exceeds jet capacity' });

    const hours = 2;
    const total_price = jet.price_per_hour * hours;
    const bookingRef = 'PJ' + Math.floor(100000 + Math.random() * 900000);

    const result = await run(
      `INSERT INTO jet_bookings (user_id, jet_id, pickup_location, dropoff_location, departure_date, departure_time, return_date, return_time, passenger_count, cabin_preference, status, total_price, currency, booking_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [user_id, jet_id, pickup_location, dropoff_location, departure_date, departure_time, return_date || null, return_time || null, passenger_count, cabinPreference, 'pending', total_price, jet.currency, bookingRef]
    );

    const booking = await get('SELECT * FROM jet_bookings WHERE id = ?', [result.lastID]);

    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email;
      const email = jetBookingEmail({ userName, booking, jet, bookingUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard` });
      await sendMail({ to: userEmail, ...email });
    } catch (emailErr) {
      console.error('[JET BOOKING EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Private jet charter request submitted', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's jet bookings
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const bookings = await all(
      `SELECT jb.*, j.model, j.manufacturer, j.registration, j.price_per_hour, j.location
       FROM jet_bookings jb JOIN jets j ON jb.jet_id = j.id
       WHERE jb.user_id = ? ORDER BY jb.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel jet booking
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const booking = await get('SELECT * FROM jet_bookings WHERE id = ?', [req.params.id]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('UPDATE jet_bookings SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ message: 'Jet booking cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
