const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run, transaction } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail, flightBookingEmail } = require('../services/email');

const router = express.Router();

// Create booking
router.post('/', authenticateToken, [
  body('flight_id').isInt({ min: 1 }),
  body('passenger_name').notEmpty(),
  body('passenger_email').isEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { flight_id, passenger_name, passenger_email, flight_details } = req.body;
  const user_id = req.user.id;

  try {
    const { booking, flight } = await transaction(async (db) => {
      const selectedFlight = await db.get('SELECT * FROM flights WHERE id = ?', [flight_id]);
      if (!selectedFlight) {
        const error = new Error('Flight not found');
        error.statusCode = 404;
        throw error;
      }
      if (selectedFlight.departure_date < new Date().toISOString().slice(0, 10)) {
        const error = new Error('This flight has already departed');
        error.statusCode = 400;
        throw error;
      }

      const seatUpdate = await db.run(
        'UPDATE flights SET available_seats = available_seats - 1 WHERE id = ? AND available_seats > 0',
        [selectedFlight.id]
      );
      if (seatUpdate.changes === 0) {
        const error = new Error('No seats available');
        error.statusCode = 400;
        throw error;
      }

      const bookingRef = 'AF' + Math.floor(100000 + Math.random() * 900000);
      const result = await db.run(
        `INSERT INTO bookings (user_id, flight_id, passenger_name, passenger_email, total_price, currency, booking_reference)
         VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`,
        [user_id, selectedFlight.id, passenger_name, passenger_email, selectedFlight.price, selectedFlight.currency, bookingRef]
      );
      return {
        flight: selectedFlight,
        booking: await db.get('SELECT * FROM bookings WHERE id = ?', [result.lastID]),
      };
    });

    let emailSent = false;
    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email || passenger_email;
      const email = flightBookingEmail({ userName, booking, flight, bookingUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/bookings` });
      await sendMail({ to: userEmail, ...email });
      emailSent = true;
    } catch (emailErr) {
      console.error('[BOOKING EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Booking created', booking, emailSent });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's bookings
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const bookings = await all(
      `SELECT b.*, f.flight_number, f.airline, f.origin, f.destination, f.departure_date, f.departure_time, f.arrival_time
       FROM bookings b JOIN flights f ON b.flight_id = f.id
       WHERE b.user_id = ? ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel booking
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const result = await transaction(async (db) => {
      const booking = await db.get('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
      if (!booking) {
        const error = new Error('Booking not found');
        error.statusCode = 404;
        throw error;
      }
      if (booking.user_id !== req.user.id) {
        const error = new Error('Not authorized');
        error.statusCode = 403;
        throw error;
      }
      if (booking.status === 'cancelled') return { alreadyCancelled: true };

      const updated = await db.run(
        'UPDATE bookings SET status = ? WHERE id = ? AND status <> ?',
        ['cancelled', req.params.id, 'cancelled']
      );
      if (updated.changes === 0) return { alreadyCancelled: true };

      await db.run(
        'UPDATE flights SET available_seats = available_seats + 1 WHERE id = ? AND available_seats < total_seats',
        [booking.flight_id]
      );
      return { alreadyCancelled: false };
    });
    res.json({ message: result.alreadyCancelled ? 'Booking was already cancelled' : 'Booking cancelled' });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
