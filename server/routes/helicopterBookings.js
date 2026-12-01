const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail, helicopterBookingEmail } = require('../services/email');

const router = express.Router();

// Create helicopter booking
router.post('/', authenticateToken, [
  body('helicopter_id').isInt(),
  body('pickup_location').notEmpty(),
  body('dropoff_location').notEmpty(),
  body('departure_date').notEmpty(),
  body('departure_time').notEmpty(),
  body('passenger_count').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { helicopter_id, pickup_location, dropoff_location, departure_date, departure_time, return_date, return_time, passenger_count } = req.body;
  const user_id = req.user.id;

  try {
    const helicopter = await get('SELECT * FROM helicopters WHERE id = ?', [helicopter_id]);
    if (!helicopter) return res.status(404).json({ error: 'Helicopter not found' });
    if (passenger_count > helicopter.capacity) return res.status(400).json({ error: 'Passenger count exceeds helicopter capacity' });

    const hours = 2;
    const total_price = helicopter.price_per_hour * hours;
    const bookingRef = 'HB' + Math.floor(100000 + Math.random() * 900000);

    const result = await run(
      `INSERT INTO helicopter_bookings (user_id, helicopter_id, pickup_location, dropoff_location, departure_date, departure_time, return_date, return_time, passenger_count, total_price, currency, booking_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [user_id, helicopter_id, pickup_location, dropoff_location, departure_date, departure_time, return_date || null, return_time || null, passenger_count, total_price, helicopter.currency, bookingRef]
    );

    const booking = await get('SELECT * FROM helicopter_bookings WHERE id = ?', [result.lastID]);

    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email;
      const email = helicopterBookingEmail({ userName, booking, helicopter, bookingUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/bookings` });
      await sendMail({ to: userEmail, ...email });
    } catch (emailErr) {
      console.error('[HELICOPTER BOOKING EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Helicopter booking created', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's helicopter bookings
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const bookings = await all(
      `SELECT hb.*, h.model, h.manufacturer, h.registration, h.price_per_hour, h.location
       FROM helicopter_bookings hb JOIN helicopters h ON hb.helicopter_id = h.id
       WHERE hb.user_id = ? ORDER BY hb.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel helicopter booking
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const booking = await get('SELECT * FROM helicopter_bookings WHERE id = ?', [req.params.id]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('UPDATE helicopter_bookings SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ message: 'Helicopter booking cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
