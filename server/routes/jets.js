const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all jets
router.get('/', async (req, res) => {
  try {
    const { location, minPrice, maxPrice, capacity } = req.query;
    let sql = `SELECT * FROM jets WHERE status = 'available'`;
    const params = [];
    if (location) { sql += ` AND location LIKE ?`; params.push(`%${location}%`); }
    if (minPrice) { sql += ` AND price_per_hour >= ?`; params.push(minPrice); }
    if (maxPrice) { sql += ` AND price_per_hour <= ?`; params.push(maxPrice); }
    if (capacity) { sql += ` AND capacity >= ?`; params.push(capacity); }
    sql += ` ORDER BY price_per_hour ASC`;
    const jets = await all(sql, params);
    res.json({ jets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single jet
router.get('/:id', async (req, res) => {
  try {
    const jet = await get('SELECT * FROM jets WHERE id = ?', [req.params.id]);
    if (!jet) return res.status(404).json({ error: 'Jet not found' });
    res.json({ jet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create jet (admin)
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
      `INSERT INTO jets (registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images]
    );
    const jet = await get('SELECT * FROM jets WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Jet created', jet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update jet (admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const existing = await get('SELECT * FROM jets WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Jet not found' });

    const fields = [];
    const params = [];
    const allowed = ['registration', 'model', 'manufacturer', 'capacity', 'range_km', 'speed_kmh', 'price_per_hour', 'currency', 'location', 'amenities', 'images', 'status'];
    for (const key of allowed) {
      if (key in req.body) { fields.push(`${key} = ?`); params.push(req.body[key]); }
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run(`UPDATE jets SET ${fields.join(', ')} WHERE id = ?`, params);
    const jet = await get('SELECT * FROM jets WHERE id = ?', [req.params.id]);
    res.json({ message: 'Jet updated', jet });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete jet (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await run('DELETE FROM jets WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Jet not found' });
    res.json({ message: 'Jet deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
