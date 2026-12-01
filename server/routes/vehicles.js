const express = require('express');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

const VEHICLE_TYPES = ['car', 'truck', 'trailer', 'bus'];

// Get all vehicles
router.get('/', async (req, res) => {
  try {
    const { vehicle_type, location, minPrice, maxPrice, capacity } = req.query;
    let sql = `SELECT * FROM vehicles WHERE status = 'available'`;
    const params = [];
    if (vehicle_type) { sql += ` AND vehicle_type = ?`; params.push(vehicle_type); }
    if (location) { sql += ` AND location LIKE ?`; params.push(`%${location}%`); }
    if (minPrice) { sql += ` AND price_per_day >= ?`; params.push(minPrice); }
    if (maxPrice) { sql += ` AND price_per_day <= ?`; params.push(maxPrice); }
    if (capacity) { sql += ` AND capacity >= ?`; params.push(capacity); }
    sql += ` ORDER BY price_per_day ASC`;
    const vehicles = await all(sql, params);
    res.json({ vehicles });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single vehicle
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ vehicle });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create vehicle (admin)
router.post('/', authenticateToken, requireRole('admin'), [
  body('vehicle_type').isIn(VEHICLE_TYPES),
  body('registration').notEmpty(),
  body('model').notEmpty(),
  body('manufacturer').notEmpty(),
  body('capacity').isInt({ min: 1 }),
  body('price_per_day').isNumeric(),
  body('location').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { vehicle_type, registration, model, manufacturer, capacity, price_per_day, currency = 'USD', location, features, images } = req.body;

  try {
    const result = await run(
      `INSERT INTO vehicles (vehicle_type, registration, model, manufacturer, capacity, price_per_day, currency, location, features, images)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [vehicle_type, registration, model, manufacturer, capacity, price_per_day, currency, location, features, images]
    );
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Vehicle created', vehicle });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update vehicle (admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const existing = await get('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Vehicle not found' });

    const fields = [];
    const params = [];
    const allowed = ['vehicle_type', 'registration', 'model', 'manufacturer', 'capacity', 'price_per_day', 'currency', 'location', 'features', 'images', 'status'];
    for (const key of allowed) {
      if (key in req.body) { fields.push(`${key} = ?`); params.push(req.body[key]); }
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    await run(`UPDATE vehicles SET ${fields.join(', ')} WHERE id = ?`, params);
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [req.params.id]);
    res.json({ message: 'Vehicle updated', vehicle });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete vehicle (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await run('DELETE FROM vehicles WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ message: 'Vehicle deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
