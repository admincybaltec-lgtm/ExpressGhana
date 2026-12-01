const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { sendMail } = require('../services/email');

const router = express.Router();

// Create vehicle booking
router.post('/', authenticateToken, [
  body('vehicle_id').isInt(),
  body('vehicle_type').isIn(['car', 'truck', 'trailer', 'bus']),
  body('pickup_location').notEmpty(),
  body('dropoff_location').notEmpty(),
  body('pickup_date').notEmpty(),
  body('pickup_time').notEmpty(),
  body('passenger_count').isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { vehicle_id, vehicle_type, pickup_location, dropoff_location, pickup_date, pickup_time, return_date, return_time, passenger_count } = req.body;
  const user_id = req.user.id;

  try {
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [vehicle_id]);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    if (vehicle.vehicle_type !== vehicle_type) return res.status(400).json({ error: 'Vehicle type mismatch' });
    if (passenger_count > vehicle.capacity) return res.status(400).json({ error: 'Passenger count exceeds vehicle capacity' });

    const days = 1;
    const total_price = vehicle.price_per_day * days;
    const bookingRef = 'VB' + Math.floor(100000 + Math.random() * 900000);

    const result = await run(
      `INSERT INTO vehicle_bookings (user_id, vehicle_id, vehicle_type, pickup_location, dropoff_location, pickup_date, pickup_time, return_date, return_time, passenger_count, total_price, currency, booking_reference)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [user_id, vehicle_id, vehicle_type, pickup_location, dropoff_location, pickup_date, pickup_time, return_date || null, return_time || null, passenger_count, total_price, vehicle.currency, bookingRef]
    );

    const booking = await get('SELECT * FROM vehicle_bookings WHERE id = ?', [result.lastID]);

    try {
      const userName = req.user.name || 'Valued Customer';
      const userEmail = req.user.email || '';
      const email = {
        subject: `Vehicle Rental Confirmed - ${booking.booking_reference}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head><meta charset="utf-8"><style>
            body{font-family:sans-serif;line-height:1.6;color:#333;}
            .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
            .header{background:linear-gradient(135deg,#0ea5e9,#0284c7);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
            .header h1{margin:0;font-size:24px;}
            .body{padding:24px;}
            .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
            .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
            .detail-row:last-child{border-bottom:none;}
            .label{color:#64748b;font-size:14px;}
            .value{font-weight:600;color:#1e293b;}
            .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
          </style></head>
          <body>
            <div class="container">
              <div class="header"><h1>Express Ghana</h1></div>
              <div class="body">
                <h2>Vehicle Rental Confirmed</h2>
                <p>Hi ${userName},</p>
                <p>Your ${vehicle.vehicle_type} rental has been confirmed:</p>
                <div class="details">
                  <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
                  <div class="detail-row"><span class="label">Vehicle</span><span class="value">${vehicle.model} (${vehicle.vehicle_type})</span></div>
                  <div class="detail-row"><span class="label">Route</span><span class="value">${booking.pickup_location} &rarr; ${booking.dropoff_location}</span></div>
                  <div class="detail-row"><span class="label">Date/Time</span><span class="value">${booking.pickup_date} ${booking.pickup_time}</span></div>
                  <div class="detail-row"><span class="label">Passengers</span><span class="value">${booking.passenger_count}</span></div>
                  <div class="detail-row"><span class="label">Total</span><span class="value">$${booking.total_price} ${booking.currency}</span></div>
                </div>
                <div class="footer">Thank you for choosing Express Ghana.</div>
              </div>
            </div>
          </body>
          </html>
        `,
        text: `Vehicle Rental Confirmed. Reference: ${booking.booking_reference}. Vehicle: ${vehicle.model}. Route: ${booking.pickup_location} -> ${booking.dropoff_location}. Total: $${booking.total_price} ${booking.currency}.`
      };
      await sendMail({ to: userEmail, ...email });
    } catch (emailErr) {
      console.error('[VEHICLE BOOKING EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Vehicle rental created', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's vehicle bookings
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const bookings = await all(
      `SELECT vb.*, v.model, v.manufacturer, v.registration, v.vehicle_type, v.price_per_day, v.location
       FROM vehicle_bookings vb JOIN vehicles v ON vb.vehicle_id = v.id
       WHERE vb.user_id = ? ORDER BY vb.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel vehicle booking
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const booking = await get('SELECT * FROM vehicle_bookings WHERE id = ?', [req.params.id]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    await run('UPDATE vehicle_bookings SET status = ? WHERE id = ?', ['cancelled', req.params.id]);
    res.json({ message: 'Vehicle rental cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
