const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { all, get, run } = require('../config/db');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { sendMail } = require('../services/email');

const router = express.Router();

const COUNTRIES = ['CN', 'GB', 'CA', 'DE', 'GH', 'US', 'FR', 'NL', 'IN', 'AE', 'NG', 'KE', 'ZA', 'OTHER'];
const SUPPLIER_TYPES = ['factory', 'distributor', 'trading_company', 'wholesaler'];
const INQUIRY_TYPES = ['rfq', 'factory_meeting', 'logistics_quote'];
const MEETING_MODES = ['video_call', 'factory_visit', 'office_meeting'];
const LOGISTICS_MODES = ['sea', 'air', 'courier', 'road'];

// Attach req.user when a valid token is sent, but never reject anonymous buyers.
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return next();
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (!err) req.user = user;
    next();
  });
}

// GET /api/trade/countries — live counts behind the CN / UK / CA / DE country hubs
router.get('/countries', async (req, res) => {
  try {
    const productCounts = await all(
      "SELECT country, COUNT(*) as count FROM products WHERE status = 'active' GROUP BY country"
    );
    const supplierCounts = await all(
      "SELECT country, COUNT(*) as count FROM suppliers WHERE status = 'active' GROUP BY country"
    );
    const factoryCounts = await all(
      "SELECT country, COUNT(*) as count FROM suppliers WHERE status = 'active' AND type = 'factory' GROUP BY country"
    );
    const countries = COUNTRIES.map((code) => ({
      code,
      products: productCounts.find((c) => c.country === code)?.count || 0,
      suppliers: supplierCounts.find((c) => c.country === code)?.count || 0,
      factories: factoryCounts.find((c) => c.country === code)?.count || 0,
    }));
    res.json({ countries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/trade/suppliers — factory & distributor directory (public)
router.get('/suppliers', async (req, res) => {
  try {
    const { country, type, category, search } = req.query;
    let sql = `SELECT * FROM suppliers WHERE status = 'active'`;
    const params = [];

    if (country && COUNTRIES.includes(country)) {
      sql += ' AND country = ?';
      params.push(country);
    }
    if (type && SUPPLIER_TYPES.includes(type)) {
      sql += ' AND type = ?';
      params.push(type);
    }
    if (category) {
      sql += ' AND categories LIKE ?';
      params.push(`%${category}%`);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR city LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY verified DESC, name ASC';
    const suppliers = await all(sql, params);
    res.json({ suppliers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/suppliers/:id', async (req, res) => {
  try {
    const supplier = await get('SELECT * FROM suppliers WHERE id = ?', [req.params.id]);
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ supplier });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create supplier (admin)
router.post('/suppliers', authenticateToken, requireRole('admin'), [
  body('name').notEmpty().trim(),
  body('type').isIn(SUPPLIER_TYPES),
  body('country').isIn(COUNTRIES),
  body('city').optional().trim(),
  body('categories').optional().trim(),
  body('description').optional().trim(),
  body('email').optional().trim(),
  body('phone').optional().trim(),
  body('whatsapp').optional().trim(),
  body('website').optional().trim(),
  body('verified').optional().isInt({ min: 0, max: 1 }),
  body('min_order').optional().trim(),
  body('lead_time_days').optional().isInt({ min: 0 }),
  body('images').optional().trim(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const b = req.body;
  try {
    const result = await run(
      `INSERT INTO suppliers (name, type, country, city, categories, description, email, phone, whatsapp, website, verified, min_order, lead_time_days, images, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active') RETURNING id`,
      [b.name, b.type, b.country, b.city || null, b.categories || null, b.description || null,
       b.email || null, b.phone || null, b.whatsapp || null, b.website || null,
       b.verified ? 1 : 0, b.min_order || null, b.lead_time_days || null, b.images || null]
    );
    const supplier = await get('SELECT * FROM suppliers WHERE id = ?', [result.lastID]);
    res.status(201).json({ message: 'Supplier created', supplier });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/trade/inquiries — one endpoint for the three trade points:
//   type=rfq             "buy goods from China / Chinese suppliers"
//   type=factory_meeting "meet this factory or distributor"
//   type=logistics_quote "ship it: China -> UK / Canada / Germany / Ghana"
router.post('/inquiries', optionalAuth, [
  body('type').optional().isIn(INQUIRY_TYPES),
  body('contact_name').notEmpty().trim(),
  body('email').isEmail(),
  body('phone').optional().trim(),
  body('company_name').optional().trim(),
  body('product_name').optional().trim(),
  body('category').optional().trim(),
  body('quantity').optional().trim(),
  body('unit').optional().trim(),
  body('origin_country').optional().isIn(COUNTRIES),
  body('destination_country').optional().isIn(COUNTRIES),
  body('target_budget').optional().trim(),
  body('preferred_date').optional().trim(),
  body('meeting_mode').optional().isIn(MEETING_MODES),
  body('logistics_mode').optional().isIn(LOGISTICS_MODES),
  body('weight_kg').optional().isNumeric(),
  body('message').optional().trim(),
  body('supplier_id').optional().isInt({ min: 1 }),
  body('product_id').optional().isInt({ min: 1 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const b = req.body;
  const type = b.type || 'rfq';
  if (!b.product_name && !b.message && !b.supplier_id) {
    return res.status(400).json({ error: 'Tell us what you want to buy or ship, or pick a factory/distributor to meet.' });
  }

  const prefix = type === 'factory_meeting' ? 'MEET' : type === 'logistics_quote' ? 'LOG' : 'RFQ';
  const reference = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

  try {
    if (b.supplier_id) {
      const supplier = await get('SELECT id FROM suppliers WHERE id = ?', [b.supplier_id]);
      if (!supplier) return res.status(400).json({ error: 'Selected supplier not found' });
    }
    if (b.product_id) {
      const product = await get('SELECT id FROM products WHERE id = ?', [b.product_id]);
      if (!product) return res.status(400).json({ error: 'Selected product not found' });
    }

    const result = await run(
      `INSERT INTO trade_inquiries (user_id, type, reference, supplier_id, product_id, product_name, category, quantity, unit, origin_country, destination_country, target_budget, company_name, contact_name, email, phone, preferred_date, meeting_mode, logistics_mode, weight_kg, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new') RETURNING id`,
      [req.user?.id || null, type, reference, b.supplier_id || null, b.product_id || null,
       b.product_name || null, b.category || null, b.quantity || null, b.unit || null,
       b.origin_country || 'CN', b.destination_country || null, b.target_budget || null,
       b.company_name || null, b.contact_name, b.email, b.phone || null,
       b.preferred_date || null, b.meeting_mode || null, b.logistics_mode || null,
       b.weight_kg ? Number(b.weight_kg) : null, b.message || null]
    );
    const inquiry = await get('SELECT * FROM trade_inquiries WHERE id = ?', [result.lastID]);

    try {
      await sendMail({
        to: b.email,
        subject: `Your ${type === 'factory_meeting' ? 'factory meeting' : type === 'logistics_quote' ? 'logistics quote' : 'sourcing'} request ${reference} — Express Ghana B2B`,
        text: `Hello ${b.contact_name},\n\nThank you. Your request ${reference} (${type.replace('_', ' ')}) has been received.\n${b.product_name ? `Product: ${b.product_name}\n` : ''}${b.destination_country ? `Destination: ${b.destination_country}\n` : ''}\nOur trade team will reply with supplier quotes / meeting options / a logistics quote shortly.\n\nExpress Ghana B2B Marketplace`,
      });
    } catch (emailErr) {
      console.error('[TRADE INQUIRY EMAIL ERROR]', emailErr.message);
    }

    res.status(201).json({ message: 'Trade inquiry created', inquiry });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// My inquiries (logged-in buyers)
router.get('/inquiries/my', authenticateToken, async (req, res) => {
  try {
    const inquiries = await all('SELECT * FROM trade_inquiries WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json({ inquiries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All inquiries (admin inbox)
router.get('/inquiries', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const inquiries = await all(`
      SELECT ti.*, s.name AS supplier_name, s.country AS supplier_country, p.name AS linked_product_name
      FROM trade_inquiries ti
      LEFT JOIN suppliers s ON s.id = ti.supplier_id
      LEFT JOIN products p ON p.id = ti.product_id
      ORDER BY ti.created_at DESC
    `);
    res.json({ inquiries });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
