require('dotenv').config();
const bcrypt = require('bcryptjs');
const { init, get, run, usePostgres } = require('./config/init');

async function insertCatalogIfMissing(table, registration, sql, values) {
  const existing = await get(`SELECT id FROM ${table} WHERE registration = ? LIMIT 1`, [registration]);
  if (!existing) await run(sql, values);
}

async function seed() {
  const SALT_ROUNDS = 10;

  await init();

  const adminHash = await bcrypt.hash('admin123', SALT_ROUNDS);
  const customerHash = await bcrypt.hash('customer123', SALT_ROUNDS);

  if (usePostgres) {
    await run(`INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
      ['Admin User', 'admin@expressghana.com', adminHash, 'admin']);
    await run(`INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
      ['John Customer', 'customer@expressghana.com', customerHash, 'customer']);
  } else {
    await run(`INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      ['Admin User', 'admin@expressghana.com', adminHash, 'admin']);
    await run(`INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      ['John Customer', 'customer@expressghana.com', customerHash, 'customer']);
  }

  const jets = [
    ['N123XP', 'Gulfstream G650', 'Gulfstream', 18, 12960, 982, 8500, 'USD', 'Teterboro (TEB)', 'Wi-Fi, Full galley, Lie-flat seats, Entertainment system', 'jet1.jpg,jet2.jpg'],
    ['N456YX', 'Bombardier Global 7500', 'Bombardier', 16, 14741, 970, 7800, 'USD', 'Van Nuys (VNY)', 'Wi-Fi, Full galley, Lie-flat seats, Shower, Bedroom', 'jet3.jpg'],
    ['N789ZA', 'Cessna Citation XLS', 'Cessna', 9, 3700, 840, 3200, 'USD', 'London (Luton)', 'Wi-Fi, Refreshments, Reclining seats', 'jet4.jpg,jet5.jpg'],
    ['N101BC', 'Embraer Legacy 650', 'Embraer', 14, 7200, 890, 4500, 'USD', 'Dubai (DWC)', 'Wi-Fi, Full galley, Lie-flat seats, Entertainment', 'jet6.jpg'],
  ];

  for (const j of jets) {
    await insertCatalogIfMissing(
      'jets',
      j[0],
      'INSERT INTO jets (registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      j
    );
  }

  const helicopters = [
    ['9G-HELI1', 'Bell 407', 'Bell', 6, 624, 246, 1450, 'USD', 'Accra (ACC)', 'Air conditioning, panoramic windows', ''],
    ['9G-HELI2', 'Airbus H125', 'Airbus', 5, 630, 252, 1650, 'USD', 'Kumasi (KMS)', 'High-altitude performance, air conditioning', ''],
    ['9G-HELI3', 'Leonardo AW109', 'Leonardo', 6, 932, 285, 2200, 'USD', 'Takoradi (TKD)', 'Twin engine, leather seating', ''],
  ];

  for (const helicopter of helicopters) {
    await insertCatalogIfMissing(
      'helicopters',
      helicopter[0],
      'INSERT INTO helicopters (registration, model, manufacturer, capacity, range_km, speed_kmh, price_per_hour, currency, location, amenities, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      helicopter
    );
  }

  const vehicles = [
    ['car', 'GR-1001-26', 'Camry', 'Toyota', 4, 75, 'USD', 'Accra', 'Air conditioning, automatic', ''],
    ['car', 'GR-2001-26', 'Land Cruiser', 'Toyota', 7, 140, 'USD', 'Accra', '4WD, air conditioning', ''],
    ['bus', 'GR-3001-26', 'Coaster', 'Toyota', 24, 220, 'USD', 'Kumasi', 'Air conditioning, luggage space', ''],
    ['truck', 'GR-4001-26', 'Actros', 'Mercedes-Benz', 3, 280, 'USD', 'Tema', 'Heavy-duty cargo truck', ''],
  ];

  for (const vehicle of vehicles) {
    const existing = await get('SELECT id FROM vehicles WHERE registration = ? LIMIT 1', [vehicle[1]]);
    if (!existing) {
      await run(
        'INSERT INTO vehicles (vehicle_type, registration, model, manufacturer, capacity, price_per_day, currency, location, features, images) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        vehicle
      );
    }
  }

  console.log('Database seeded successfully.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
