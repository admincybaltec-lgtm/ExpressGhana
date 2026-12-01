const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail, freightEmail } = require('../services/email');

const router = express.Router();

const SERVICE_TYPES = ['freight', 'cargo', 'clearing_forwarding'];
const CARGO_TYPES = ['general', 'perishable', 'hazardous', 'oversized', 'vehicles', 'machinery'];

// Create freight booking
router.post('/', authenticateToken, [
  body('service_type').isIn(SERVICE_TYPES),
  body('cargo_type').isIn(CARGO_TYPES),
  body('origin').notEmpty(),
  body('destination').notEmpty(),
  body('pickup_date').notEmpty(),
  body('weight_kg').isNumeric(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { service_type, cargo_type, description, weight_kg, dimensions, origin, destination, pickup_date, delivery_date } = req.body;
  const user_id = req.user.id;

  const basePrice = weight_kg > 1000 ? 250 : weight_kg > 500 ? 150 : 75;
  const total_price = basePrice;
  const bookingRef = 'EG' + Math.floor(100000 + Math.random() * 900000);

  try {
    const result = await run(
      `INSERT INTO freights (user_id, service_type, cargo_type, description, weight_kg, dimensions, origin, destination, pickup_date, delivery_date, total_price, currency, booking_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [user_id, service_type, cargo_type, description, weight_kg, dimensions, origin, destination, pickup_date, delivery_date || null, total_price, 'USD', bookingRef]
    );

    const booking = await get('SELECT * FROM freights WHERE id = ?', [result.lastID]);

    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email;
      const email = freightEmail({ userName, booking, bookingUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/bookings` });
      await sendMail({ to: userEmail, ...email });
    } catch (emailErr) {
      console.error('[FREIGHT EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Freight booking created', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's freights
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const freights = await all(`SELECT * FROM freights WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id]);
    res.json({ freights });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel freight
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const freight = await get('SELECT * FROM freights WHERE id = ?', [req.params.id]);
    if (!freight) return res.status(404).json({ error: 'Freight not found' });
    if (freight.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('UPDATE freights SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ message: 'Freight cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
