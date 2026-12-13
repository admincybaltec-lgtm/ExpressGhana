require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { run, get } = require('./config/db');

const CATEGORIES_DIR = path.join(__dirname, '..', 'categories');

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function mapCategory(folder) {
  const f = folder.toLowerCase();
  const map = {
    'transportation': 'transportation',
    'electronics': 'consumer_electronics',
    'computer product': 'computer_products',
    'chemicals': 'chemicals',
    'bags,cases and boxes': 'bags_cases_boxes',
  };
  return map[f] || slugify(f);
}

function titleFromFilename(name) {
  return name.replace(/\.[^.]+$/, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
}

async function importAll() {
  const folders = fs.readdirSync(CATEGORIES_DIR, { withFileTypes: true }).filter(d => d.isDirectory());
  for (const folder of folders) {
    const dir = path.join(CATEGORIES_DIR, folder.name);
    const files = fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));
    const category = mapCategory(folder.name);
    for (const file of files) {
      const productName = titleFromFilename(file);
      const existing = await get('SELECT id FROM products WHERE name = ? LIMIT 1', [productName]);
      if (existing) { console.log('Skip (exists):', productName); continue; }
      const imagePath = `/categories/${folder.name}/${file}`;
      await run(
        'INSERT INTO products (name, description, category, price, currency, unit, stock_quantity, min_order_quantity, images, specifications, status, country, supplier_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [productName, productName, category, 99.00, 'USD', 'piece', 100, 1, imagePath, '', 'active', 'CN', 'factory']
      );
      console.log('Added:', productName);
    }
  }
  console.log('Import complete');
}

if (require.main === module) {
  importAll().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
} else {
  module.exports = { importAll };
}
