const { all, get, run, usePostgres } = require('./db');

const createTable = (name, sql) => {
  const adjustedSql = usePostgres
    ? sql
      .replace(/INTEGER PRIMARY KEY AUTOINCREMENT/g, 'SERIAL PRIMARY KEY')
      .replace(/DATETIME DEFAULT CURRENT_TIMESTAMP/g, 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP')
    : sql;
  return run(`CREATE TABLE IF NOT EXISTS ${name} (${adjustedSql})`);
};

async function init() {
  await createTable('users', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    phone TEXT,
    avatar TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('flights', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flight_number TEXT NOT NULL,
    airline TEXT NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    departure_date TEXT NOT NULL,
    departure_time TEXT NOT NULL,
    arrival_time TEXT NOT NULL,
    price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    total_seats INTEGER NOT NULL DEFAULT 180,
    available_seats INTEGER NOT NULL DEFAULT 180,
    aircraft_type TEXT,
    status TEXT DEFAULT 'scheduled',
    source TEXT DEFAULT 'demo',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('bookings', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    flight_id INTEGER NOT NULL,
    passenger_name TEXT NOT NULL,
    passenger_email TEXT NOT NULL,
    seat_number TEXT,
    status TEXT DEFAULT 'confirmed',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (flight_id) REFERENCES flights(id)
  `);

  await createTable('jets', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration TEXT NOT NULL,
    model TEXT NOT NULL,
    manufacturer TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    range_km INTEGER NOT NULL,
    speed_kmh INTEGER NOT NULL,
    price_per_hour REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    location TEXT NOT NULL,
    amenities TEXT,
    images TEXT,
    status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('jet_bookings', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    jet_id INTEGER NOT NULL,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    departure_date TEXT NOT NULL,
    departure_time TEXT NOT NULL,
    return_date TEXT,
    return_time TEXT,
    passenger_count INTEGER NOT NULL,
    cabin_preference TEXT,
    status TEXT DEFAULT 'confirmed',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (jet_id) REFERENCES jets(id)
  `);

  const jetBookingColumns = usePostgres
    ? await all("SELECT column_name FROM information_schema.columns WHERE table_name = 'jet_bookings'")
    : await all('PRAGMA table_info(jet_bookings)');
  const hasCabinPreference = jetBookingColumns.some((column) =>
    (usePostgres ? column.column_name : column.name) === 'cabin_preference'
  );
  if (!hasCabinPreference) {
    await run('ALTER TABLE jet_bookings ADD COLUMN cabin_preference TEXT');
  }

  await createTable('pickups', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    pickup_date TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    vehicle_type TEXT NOT NULL,
    passenger_count INTEGER NOT NULL DEFAULT 1,
    status TEXT DEFAULT 'confirmed',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  `);

  await createTable('freights', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    service_type TEXT NOT NULL,
    cargo_type TEXT NOT NULL,
    description TEXT,
    weight_kg REAL,
    dimensions TEXT,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    pickup_date TEXT NOT NULL,
    delivery_date TEXT,
    status TEXT DEFAULT 'pending',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  `);

  await createTable('helicopters', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration TEXT NOT NULL,
    model TEXT NOT NULL,
    manufacturer TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    range_km INTEGER NOT NULL,
    speed_kmh INTEGER NOT NULL,
    price_per_hour REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    location TEXT NOT NULL,
    amenities TEXT,
    images TEXT,
    status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('helicopter_bookings', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    helicopter_id INTEGER NOT NULL,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    departure_date TEXT NOT NULL,
    departure_time TEXT NOT NULL,
    return_date TEXT,
    return_time TEXT,
    passenger_count INTEGER NOT NULL,
    status TEXT DEFAULT 'confirmed',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (helicopter_id) REFERENCES helicopters(id)
  `);

  await createTable('vehicles', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_type TEXT NOT NULL,
    registration TEXT NOT NULL,
    model TEXT NOT NULL,
    manufacturer TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    price_per_day REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    location TEXT NOT NULL,
    features TEXT,
    images TEXT,
    status TEXT DEFAULT 'available',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('vehicle_bookings', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    vehicle_id INTEGER NOT NULL,
    vehicle_type TEXT NOT NULL,
    pickup_location TEXT NOT NULL,
    dropoff_location TEXT NOT NULL,
    pickup_date TEXT NOT NULL,
    pickup_time TEXT NOT NULL,
    return_date TEXT,
    return_time TEXT,
    passenger_count INTEGER NOT NULL DEFAULT 1,
    status TEXT DEFAULT 'confirmed',
    total_price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    booking_reference TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
  `);

  await createTable('products', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    unit TEXT DEFAULT 'piece',
    stock_quantity INTEGER DEFAULT 0,
    min_order_quantity INTEGER DEFAULT 1,
    images TEXT,
    specifications TEXT,
    status TEXT DEFAULT 'active',
    supplier_name TEXT,
    supplier_type TEXT DEFAULT 'factory',
    country TEXT DEFAULT 'CN',
    city TEXT,
    verified INTEGER DEFAULT 0,
    lead_time_days INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  // Marketplace (B2B) columns on pre-existing products tables.
  // Imported catalogue goods are China-sourced, so backfill defaults to CN / factory.
  const ensureProductColumn = async (column, definition) => {
    const cols = usePostgres
      ? await all("SELECT column_name FROM information_schema.columns WHERE table_name = 'products'")
      : await all('PRAGMA table_info(products)');
    const exists = cols.some((c) => (usePostgres ? c.column_name : c.name) === column);
    if (!exists) await run(`ALTER TABLE products ADD COLUMN ${column} ${definition}`);
  };
  await ensureProductColumn('supplier_name', 'TEXT');
  await ensureProductColumn('supplier_type', "TEXT DEFAULT 'factory'");
  await ensureProductColumn('country', "TEXT DEFAULT 'CN'");
  await ensureProductColumn('city', 'TEXT');
  await ensureProductColumn('verified', 'INTEGER DEFAULT 0');
  await ensureProductColumn('lead_time_days', 'INTEGER');
  await run(`UPDATE products SET country = 'CN' WHERE country IS NULL OR country = ''`);
  await run(`UPDATE products SET supplier_type = 'factory' WHERE supplier_type IS NULL OR supplier_type = ''`);

  await createTable('suppliers', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'factory',
    country TEXT NOT NULL DEFAULT 'CN',
    city TEXT,
    categories TEXT,
    description TEXT,
    email TEXT,
    phone TEXT,
    whatsapp TEXT,
    website TEXT,
    verified INTEGER DEFAULT 0,
    min_order TEXT,
    lead_time_days INTEGER,
    images TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  `);

  await createTable('trade_inquiries', `
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    type TEXT NOT NULL DEFAULT 'rfq',
    reference TEXT UNIQUE NOT NULL,
    supplier_id INTEGER,
    product_id INTEGER,
    product_name TEXT,
    category TEXT,
    quantity TEXT,
    unit TEXT,
    origin_country TEXT DEFAULT 'CN',
    destination_country TEXT,
    target_budget TEXT,
    company_name TEXT,
    contact_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    preferred_date TEXT,
    meeting_mode TEXT,
    logistics_mode TEXT,
    weight_kg REAL,
    message TEXT,
    status TEXT DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  `);

  const idxSql = [
    'idx_flights_route ON flights(origin, destination, departure_date)',
    'idx_bookings_user ON bookings(user_id)',
    'idx_jet_bookings_user ON jet_bookings(user_id)',
    'idx_pickups_user ON pickups(user_id)',
    'idx_freights_user ON freights(user_id)',
    'idx_helicopter_bookings_user ON helicopter_bookings(user_id)',
    'idx_vehicle_bookings_user ON vehicle_bookings(user_id)',
    'idx_products_category ON products(category)',
    'idx_products_status ON products(status)',
    'idx_products_country ON products(country)',
    'idx_suppliers_country ON suppliers(country)',
    'idx_suppliers_type ON suppliers(type)',
    'idx_trade_inquiries_user ON trade_inquiries(user_id)',
    'idx_trade_inquiries_type ON trade_inquiries(type)',
    'idx_trade_inquiries_status ON trade_inquiries(status)',
  ];

  for (const idx of idxSql) {
    await run(`CREATE INDEX IF NOT EXISTS ${idx}`);
  }

  // Unique index to prevent duplicate flight entries
  await run('CREATE UNIQUE INDEX IF NOT EXISTS uniq_flights_number_date ON flights(flight_number, departure_date)');

  console.log('Database tables initialized.');
}

module.exports = { init, run, get, all, usePostgres };
