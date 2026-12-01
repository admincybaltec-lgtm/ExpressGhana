const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all helicopters
router.get('/', async (req, res) => {
  try {
    const { location, minPrice, maxPrice, capacity } = req.query;
    let sql = `SELECT * FROM helicopters WHERE status = 'available'`;
    const params = [];
    if (location) { sql += ` AND location LIKE ?`; params.push(`%${location}%`); }
    if (minPrice) { sql += ` AND price_per_hour >= ?`; params.push(minPrice); }
    if (maxPrice) { sql += ` AND price_per_hour <= ?`; params.push(maxPrice); }
    if (capacity) { sql += ` AND capacity >= ?`; params.push(capacity); }
    sql += ` ORDER BY price_per_hour ASC`;
    const helicopters = await all(sql, params);
    res.json({ helicopters });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single helicopter
router.get('/:id', async (req, res) => {
  try {
    const helicopter = await get('SELECT * FROM helicopters WHERE id = ?', [req.params.id]);
    if (!helicopter) return res.status(404).json({ error: 'Helicopter not found' });
    res.json({ helicopter });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create helicopter (admin)
router.post('/', authenticateToken, requireRole('admin'), [
  body('registration').notEmpty(),
  body('model').notEmpty(),
  body('manufacturer').notEmpty(),
  body('capacity').isInt({ min: 1 }),
  body('price_per_hour').isNumeric(),
  body('location').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency = 'USD', location, amenities, images } = req.body;

  try {
    const result = await run(
      `INSERT INTO helicopters (registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images]
    );
    const helicopter = await get('SELECT * FROM helicopters WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Helicopter created', helicopter });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update helicopter (admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const existing = await get('SELECT * FROM helicopters WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Helicopter not found' });

    const fields = [];
    const params = [];
    const allowed = ['registration', 'model', 'manufacturer', 'capacity', 'range_km', 'speed_kmh', 'price_per_hour', 'currency', 'location', 'amenities', 'images', 'status'];
    for (const key of allowed) {
      if (key in req.body) { fields.push(`${key} = ?`); params.push(req.body[key]); }
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run(`UPDATE helicopters SET ${fields.join(', ')} WHERE id = ?`, params);
    const helicopter = await get('SELECT * FROM helicopters WHERE id = ?', [req.params.id]);
    res.json({ message: 'Helicopter updated', helicopter });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete helicopter (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await run('DELETE FROM helicopters WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Helicopter not found' });
    res.json({ message: 'Helicopter deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
