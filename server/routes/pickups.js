const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail, pickupEmail } = require('../services/email');

const router = express.Router();

const VEHICLE_PRICES = { sedan: 45, suv: 65, van: 90, limo: 150 };

// Create pickup
router.post('/', authenticateToken, [
  body('pickup_location').notEmpty(),
  body('dropoff_location').notEmpty(),
  body('pickup_date').notEmpty(),
  body('pickup_time').notEmpty(),
  body('vehicle_type').isIn(['sedan', 'suv', 'van', 'limo']),
  body('passenger_count').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { pickup_location, dropoff_location, pickup_date, pickup_time, vehicle_type, passenger_count } = req.body;
  const user_id = req.user.id;

  const basePrice = VEHICLE_PRICES[vehicle_type] || 45;
  const total_price = basePrice;
  const bookingRef = 'AP' + Math.floor(100000 + Math.random() * 900000);

  try {
    const result = await run(
      `INSERT INTO pickups (user_id, pickup_location, dropoff_location, pickup_date, pickup_time, vehicle_type, passenger_count, total_price, currency, booking_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [user_id, pickup_location, dropoff_location, pickup_date, pickup_time, vehicle_type, passenger_count, total_price, 'USD', bookingRef]
    );

    const booking = await get('SELECT * FROM pickups WHERE id = ?', [result.lastID]);

    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email;
      const email = pickupEmail({ userName, booking, bookingUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/pickups` });
      await sendMail({ to: userEmail, ...email });
    } catch (emailErr) {
      console.error('[PICKUP EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Airport pickup booked', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's pickups
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const pickups = await all(`SELECT * FROM pickups WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id]);
    res.json({ pickups });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel pickup
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const pickup = await get('SELECT * FROM pickups WHERE id = ?', [req.params.id]);
    if (!pickup) return res.status(404).json({ error: 'Pickup not found' });
    if (pickup.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('UPDATE pickups SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ message: 'Pickup cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
