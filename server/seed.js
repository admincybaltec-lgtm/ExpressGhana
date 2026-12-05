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

  const products = [
    [
      'Aircraft Engine Oil - Mobil Jet Oil 254',
      'High-performance synthetic turbine engine oil for commercial and military aircraft. Meets MIL-PRF-23699G specification.',
      'fuel_oil',
      89.99,
      'USD',
      'quart',
      500,
      6,
      'https://placehold.co/600x400/1e3a8a/ffffff?text=Mobil+Jet+Oil+254',
      'Viscosity: 5 cSt at 100°C\nFlash Point: 260°C\nPour Point: -54°C\nSpecification: MIL-PRF-23699G',
      'active'
    ],
    [
      'Aviation Hydraulic Fluid - Skydrol LD-4',
      'Fire-resistant phosphate ester hydraulic fluid for aircraft systems. Approved by major airframe manufacturers.',
      'fuel_oil',
      145.00,
      'USD',
      'gallon',
      200,
      5,
      'https://placehold.co/600x400/1e3a8a/ffffff?text=Skydrol+LD-4+Hydraulic',
      'Type: Phosphate Ester\nColor: Purple\nFlash Point: >160°C\nApprovals: Boeing, Airbus, Lockheed Martin',
      'active'
    ],
    [
      'Aircraft Tire - Michelin Air X 22x5.5-10',
      'Main landing gear tire for regional jets and business aircraft. Radial construction for longer life.',
      'aviation_parts',
      1250.00,
      'USD',
      'piece',
      45,
      2,
      'https://placehold.co/600x400/0f766e/ffffff?text=Michelin+Air+X+Tire',
      'Size: 22x5.5-10\nPly Rating: 12\nSpeed Rating: 225 mph\nLoad Rating: 5,500 lbs\nTube Type: Tubeless',
      'active'
    ],
    [
      'Aircraft Brake Assembly - Cleveland 30-182',
      'Cleveland brake assembly for light aircraft. Includes caliper, pistons, and mounting hardware.',
      'aviation_parts',
      3200.00,
      'USD',
      'set',
      30,
      1,
      'https://placehold.co/600x400/0f766e/ffffff?text=Cleveland+Brake+30-182',
      'Compatible: Cessna 172/182, Piper Cherokee\nMaterial: Aluminum alloy caliper\nPistons: 4 x 1.875"\nWeight: 4.2 lbs per side',
      'active'
    ],
    [
      'Ground Power Unit - Hobart 400Hz GPU',
      'Portable 90 kVA ground power unit for aircraft servicing. Diesel-driven, 400Hz output.',
      'ground_equipment',
      45000.00,
      'USD',
      'unit',
      8,
      1,
      'https://placehold.co/600x400/4338ca/ffffff?text=Hobart+GPU+90kVA',
      'Output: 115/200V AC, 400Hz\nPower: 90 kVA\nEngine: Diesel, 4-cylinder\nDimensions: 120"L x 48"W x 60"H\nWeight: 4,500 lbs',
      'active'
    ],
    [
      'Aircraft Jack - Hydraulic Tripod 12 Ton',
      'Three-legged hydraulic jack for lifting aircraft during maintenance. Includes safety lock.',
      'ground_equipment',
      2800.00,
      'USD',
      'piece',
      25,
      1,
      'https://placehold.co/600x400/4338ca/ffffff?text=Hydraulic+Tripod+Jack+12T',
      'Capacity: 12 tons (24,000 lbs)\nStroke: 18 inches\nBase: 24" triangle\nMaterial: Steel with chrome-plated ram',
      'active'
    ],
    [
      'Fire Extinguisher - Halon 1211 2.5 lb',
      'Aviation-grade Halon 1211 fire extinguisher for cockpit and cabin use. UL rated.',
      'safety_gear',
      185.00,
      'USD',
      'piece',
      150,
      4,
      'https://placehold.co/600x400/dc2626/ffffff?text=Halon+1211+Fire+Extinguisher',
      'Agent: Halon 1211\nWeight: 2.5 lbs\nRating: 5-B:C\nDischarge Time: 10 sec\nTemperature Range: -65°F to 120°F',
      'active'
    ],
    [
      'Life Vest - Inflatable Aviation LPU-32',
      'Constant-wear inflatable life vest for flight crew. Manual/automatic inflation.',
      'safety_gear',
      320.00,
      'USD',
      'piece',
      80,
      2,
      'https://placehold.co/600x400/dc2626/ffffff?text=LPU-32+Life+Vest',
      'Buoyancy: 35 lbs\nInflation: CO2 cylinder (auto/manual)\nColor: International orange\nApprovals: TSO-C13f, FAA\nSizes: Universal adult',
      'active'
    ],
    [
      'Torque Wrench - Snap-on 3/8" Drive 10-100 ft-lb',
      'Precision click-type torque wrench for aircraft maintenance. Certificate of calibration included.',
      'tools',
      425.00,
      'USD',
      'piece',
      60,
      1,
      'https://placehold.co/600x400/7c2d12/ffffff?text=Snap-on+Torque+Wrench',
      'Drive: 3/8"\nRange: 10-100 ft-lb\nAccuracy: ±3%\nLength: 17.5"\nWeight: 3.2 lbs\nCalibration: NIST traceable',
      'active'
    ],
    [
      'Multimeter - Fluke 87V Industrial True-RMS',
      'True-RMS digital multimeter for avionics and electrical troubleshooting. Includes temperature probe.',
      'tools',
      480.00,
      'USD',
      'piece',
      40,
      1,
      'https://placehold.co/600x400/7c2d12/ffffff?text=Fluke+87V+Multimeter',
      'Accuracy: 0.05% DCV\nTrue-RMS AC voltage/current\nTemperature: -40°F to 1999°F\nBattery: 9V (400 hrs)\nRating: CAT IV 600V / CAT III 1000V',
      'active'
    ],
    [
      'Avionics Cooling Fan - 120mm DC Brushless',
      'High-reliability brushless DC fan for avionics rack cooling. 48V, 50,000 hour MTBF.',
      'electronics',
      95.00,
      'USD',
      'piece',
      120,
      5,
      'https://placehold.co/600x400/022c22/ffffff?text=Avionics+Cooling+Fan+120mm',
      'Size: 120x120x38mm\nVoltage: 48V DC\nAirflow: 120 CFM\nNoise: 42 dBA\nBearing: Dual ball\nMTBF: 50,000 hrs @ 40°C',
      'active'
    ],
    [
      'GPS Antenna - Garmin GA 35',
      'Active GPS/WAAS antenna for panel-mount avionics. Low profile, TSO-C190 approved.',
      'electronics',
      280.00,
      'USD',
      'piece',
      35,
      2,
      'https://placehold.co/600x400/022c22/ffffff?text=Garmin+GA35+GPS+Antenna',
      'Frequency: 1575.42 MHz\nGain: 28 dB\nVoltage: 3.3-5V DC\nConnector: SMA\nMount: 3-hole flange\nTSO: C190 / C144c',
      'active'
    ],
    [
      'Safety Wire - Stainless Steel 0.032"',
      'MS20995C safety wire for securing aircraft fasteners. 1 lb canister.',
      'consumables',
      42.00,
      'USD',
      'canister',
      200,
      10,
      'https://placehold.co/600x400/374151/ffffff?text=Safety+Wire+0.032%22',
      'Material: 304 Stainless Steel\nDiameter: 0.032"\nLength: ~590 ft/lb\nSpecification: MS20995C\nTensile: 90,000 psi min',
      'active'
    ],
    [
      'O-Ring Kit - AS568 Standard Sizes',
      'Assorted fluorocarbon (Viton) O-rings for aircraft hydraulic and fuel systems. 382 pieces.',
      'consumables',
      85.00,
      'USD',
      'kit',
      100,
      5,
      'https://placehold.co/600x400/374151/ffffff?text=O-Ring+Kit+AS568+Viton',
      'Material: Viton (FKM)\nTemperature: -15°F to 400°F\nSizes: 30 AS568 standard sizes\nQuantity: 382 pieces\nChemical Resistance: Jet fuel, hydraulic fluid',
      'active'
    ],
  ];

  for (const product of products) {
    const existing = await get('SELECT id FROM products WHERE name = ? LIMIT 1', [product[0]]);
    if (!existing) {
      await run(
        'INSERT INTO products (name, description, category, price, currency, unit, stock_quantity, min_order_quantity, images, specifications, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        product
      );
    }
  }

  console.log('Database seeded successfully.');
  process.exit(0);
}

if (require.main === module) {
  seed().then(() => { console.log('Database seeded successfully.'); process.exit(0); }).catch((err) => { console.error('Seed error:', err); process.exit(1); });
} else {
  module.exports = { seed };
}
