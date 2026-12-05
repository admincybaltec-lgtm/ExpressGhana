const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

const PRODUCT_CATEGORIES = [
  'agriculture_food',
  'food_beverages',
  'drinks',
  'apparel_accessories',
  'clothing',
  'shoes',
  'arts_crafts',
  'auto_parts_accessories',
  'bags_cases_boxes',
  'chemicals',
  'computer_products',
  'construction_decoration',
  'consumer_electronics',
  'electrical_electronics',
  'furniture',
  'health_medicine',
  'cosmetics',
  'jewelry',
  'industrial_equipment',
  'instruments_meters',
  'light_industry',
  'lights_lighting',
  'machinery',
  'metallurgy_mineral_energy',
  'office_supplies',
  'packaging_printing',
  'security_protection',
  'service',
  'sporting_goods',
  'textile',
  'tools_hardware',
  'toys',
  'transportation',
  'aviation_parts',
  'ground_equipment',
  'safety_gear',
  'consumables',
  'fuel_oil',
  'other'
];

// Get all products (public)
router.get('/', async (req, res) => {
  try {
    const { category, status = 'active', search, minPrice, maxPrice, page = 1, limit = 20 } = req.query;
    let sql = `SELECT * FROM products WHERE 1=1`;
    const params = [];

    if (category && PRODUCT_CATEGORIES.includes(category)) {
      sql += ` AND category = ?`;
      params.push(category);
    }

    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }

    if (search) {
      sql += ` AND (name LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (minPrice) {
      sql += ` AND price >= ?`;
      params.push(minPrice);
    }

    if (maxPrice) {
      sql += ` AND price <= ?`;
      params.push(maxPrice);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const products = await all(sql, params);

    let countSql = `SELECT COUNT(*) as total FROM products WHERE 1=1`;
    const countParams = [];
    if (category && PRODUCT_CATEGORIES.includes(category)) {
      countSql += ` AND category = ?`;
      countParams.push(category);
    }
    if (status) {
      countSql += ` AND status = ?`;
      countParams.push(status);
    }
    if (search) {
      countSql += ` AND (name LIKE ? OR description LIKE ?)`;
      countParams.push(`%${search}%`, `%${search}%`);
    }
    if (minPrice) {
      countSql += ` AND price >= ?`;
      countParams.push(minPrice);
    }
    if (maxPrice) {
      countSql += ` AND price <= ?`;
      countParams.push(maxPrice);
    }
    const countResult = await get(countSql, countParams);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        totalPages: Math.ceil(countResult.total / parseInt(limit))
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get product categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await all('SELECT category, COUNT(*) as count FROM products WHERE status = ? GROUP BY category', ['active']);
    res.json({ categories: PRODUCT_CATEGORIES.map(cat => ({
      value: cat,
      label: cat.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      count: categories.find(c => c.category === cat)?.count || 0
    })) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json({ product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create product (admin)
router.post('/', authenticateToken, requireRole('admin'), [
  body('name').notEmpty().trim(),
  body('description').optional().trim(),
  body('category').isIn(PRODUCT_CATEGORIES),
  body('price').isNumeric(),
  body('currency').optional().isLength({ min: 3, max: 3 }),
  body('unit').optional().trim(),
  body('stock_quantity').optional().isInt({ min: 0 }),
  body('min_order_quantity').optional().isInt({ min: 1 }),
  body('images').optional().trim(),
  body('specifications').optional().trim(),
  body('status').optional().isIn(['active', 'inactive', 'discontinued']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const {
    name, description, category, price, currency = 'USD', unit = 'piece',
    stock_quantity = 0, min_order_quantity = 1, images, specifications, status = 'active'
  } = req.body;

  try {
    const result = await run(
      `INSERT INTO products (name, description, category, price, currency, unit, stock_quantity, min_order_quantity, images, specifications, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      [name, description, category, price, currency, unit, stock_quantity, min_order_quantity, images, specifications, status]
    );
    const product = await get('SELECT * FROM products WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Product created', product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update product (admin)
router.put('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const existing = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Product not found' });

    const fields = [];
    const params = [];
    const allowed = ['name', 'description', 'category', 'price', 'currency', 'unit', 'stock_quantity', 'min_order_quantity', 'images', 'specifications', 'status'];
    for (const key of allowed) {
      if (key in req.body) {
        if (key === 'category' && !PRODUCT_CATEGORIES.includes(req.body[key])) {
          return res.status(400).json({ error: 'Invalid category' });
        }
        if (key === 'status' && !['active', 'inactive', 'discontinued'].includes(req.body[key])) {
          return res.status(400).json({ error: 'Invalid status' });
        }
        fields.push(`${key} = ?`);
        params.push(req.body[key]);
      }
    }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

    fields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(req.params.id);
    await run(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, params);
    const product = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product updated', product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete product (admin)
router.delete('/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await run('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;