require('dotenv').config();
const { run, get } = require('./config/db');

const additionalProducts = [
  // More Aviation Parts
  [
    'Aircraft Propeller - Hartzell HC-C3YR-1RF',
    'Constant-speed aluminum propeller for single-engine aircraft. Overhauled to zero-time condition.',
    'aviation_parts',
    8500.00,
    'USD',
    'piece',
    12,
    1,
    'https://placehold.co/600x400/0f766e/ffffff?text=Hartzell+Propeller+HC-C3YR',
    'Blades: 3\nDiameter: 76 inches\nRotation: Right-hand\nHub Model: HC-C3YR-1RF\nMaterial: Aluminum alloy\nCertification: FAA PMA',
    'active'
  ],
  [
    'Landing Gear Strut - Cessna 172 Main',
    'Main landing gear strut assembly for Cessna 172 series. Includes oleo cylinder, piston, and seals.',
    'aviation_parts',
    1850.00,
    'USD',
    'set',
    25,
    1,
    'https://placehold.co/600x400/0f766e/ffffff?text=Cessna+172+Landing+Gear',
    'Model: Cessna 172 (1977-1986)\nStroke: 6.5 inches\nMaterial: 4130 Chrome-moly steel\nFinish: Cadmium plated\nIncludes: Seals, rings, hardware',
    'active'
  ],
  [
    'Aircraft Windshield - Piper PA-28 Front',
    'Laminated acrylic windshield for Piper Cherokee/Warrior/Archer. UV coated, FAA approved.',
    'aviation_parts',
    2200.00,
    'USD',
    'piece',
    15,
    1,
    'https://placehold.co/600x400/0f766e/ffffff?text=Piper+PA-28+Windshield',
    'Material: Stretched acrylic\nThickness: 0.250 inches\nTint: Light green\nCompatibility: PA-28-140/150/160/180\nApproval: FAA TSO-C24',
    'active'
  ],
  [
    'Fuel Pump - Dukes 4140-00-17',
    'Electric fuel boost pump for light aircraft. 12V, 35 GPH, positive displacement.',
    'aviation_parts',
    680.00,
    'USD',
    'piece',
    40,
    1,
    'https://placehold.co/600x400/0f766e/ffffff?text=Dukes+Fuel+Pump+4140',
    'Voltage: 12V DC\nFlow: 35 GPH @ 4 PSI\nInlet/Outlet: 3/8" AN\nWeight: 1.8 lbs\nCertification: FAA PMA\nCompatible: Lycoming O-320/360',
    'active'
  ],

  // More Ground Equipment
  [
    'Aircraft Tug - Eagle 15/30 Electric',
    'Battery-powered aircraft tug for up to 30,000 lbs. Walk-behind design with automatic braking.',
    'ground_equipment',
    28500.00,
    'USD',
    'unit',
    6,
    1,
    'https://placehold.co/600x400/4338ca/ffffff?text=Eagle+15/30+Electric+Tug',
    'Capacity: 30,000 lbs drawbar pull\nPower: 48V DC, 10 HP motor\nBattery: 48V 240Ah lead-acid\nSpeed: 0-3 mph\nCharger: Built-in 48V 25A\nWeight: 2,200 lbs',
    'active'
  ],
  [
    'Lavatory Service Cart - 50 Gallon',
    'Self-contained lavatory service cart for aircraft waste removal and rinse. Stainless steel tank.',
    'ground_equipment',
    12500.00,
    'USD',
    'unit',
    10,
    1,
    'https://placehold.co/600x400/4338ca/ffffff?text=Lavatory+Service+Cart+50Gal',
    'Waste Tank: 50 gallons\nRinse Tank: 15 gallons\nPump: 12V diaphragm\nHose: 20 ft retractable\nMaterial: 304 Stainless\nWeight: 850 lbs empty',
    'active'
  ],
  [
    'Deicer Truck - 1800 Gallon',
    'Chassis-mounted deicing fluid truck with heated tank and boom. Type I/IV compatible.',
    'ground_equipment',
    185000.00,
    'USD',
    'unit',
    3,
    1,
    'https://placehold.co/600x400/4338ca/ffffff?text=Deicer+Truck+1800Gal',
    'Fluid Capacity: 1800 gallons\nHeating: Diesel burner, 180°F max\nBoom: 30 ft reach, 360° rotation\nPump: 50 GPM @ 150 PSI\nChassis: Freightliner M2\nCertification: SAE AS6170',
    'active'
  ],

  // More Safety Gear
  [
    'Emergency Locator Transmitter - ACR ARTEX ELT 345',
    '406 MHz ELT with GPS and 121.5 MHz homing. Automatic activation, 24+ hour battery.',
    'safety_gear',
    1450.00,
    'USD',
    'piece',
    30,
    1,
    'https://placehold.co/600x400/dc2626/ffffff?text=ARTEX+ELT+345+406MHz',
    'Frequencies: 406 MHz / 121.5 MHz\nGPS: Internal 66-channel\nBattery: 5-year lithium\nActivation: G-switch + manual\nWeight: 1.6 lbs\nApprovals: TSO-C126b, C125a',
    'active'
  ],
  [
    'Oxygen Mask - Scott Aviation 800 Series',
    'Quick-donning pressure-demand oxygen mask for crew. Microphone compatible.',
    'safety_gear',
    420.00,
    'USD',
    'piece',
    60,
    1,
    'https://placehold.co/600x400/dc2626/ffffff?text=Scott+800+Oxygen+Mask',
    'Type: Pressure-demand\nRegulator: Diluter-demand\nMicrophone: Electret boom\nHarness: Inflatable\nSizes: S/M/L\nApproval: TSO-C78a, C103',
    'active'
  ],
  [
    'Survival Kit - Overwater 4-Person',
    'Complete overwater survival kit in waterproof case. Includes raft, signaling, water, food.',
    'safety_gear',
    2800.00,
    'USD',
    'kit',
    20,
    1,
    'https://placehold.co/600x400/dc2626/ffffff?text=Overwater+Survival+Kit+4P',
    'Capacity: 4 persons\nLife Raft: 4-person reversible\nWater: 4 x 4.2 oz packets\nFood: 4 x 2400 cal bars\nSignaling: Flare, mirror, whistle\nCase: Waterproof, floating',
    'active'
  ],

  // More Tools
  [
    'Borescope - Olympus IPLEX FX',
    'Video borescope for engine/airframe inspection. 6.2mm x 3.5m insertion tube, touchscreen.',
    'tools',
    24500.00,
    'USD',
    'unit',
    8,
    1,
    'https://placehold.co/600x400/7c2d12/ffffff?text=Olympus+IPLEX+FX+Borescope',
    'Diameter: 6.2mm\nLength: 3.5m (11.5 ft)\nArticulation: 4-way, 160°\nDisplay: 6.5" touchscreen\nCamera: 1MP, LED illumination\nStorage: 32GB internal\nWeight: 3.5 lbs',
    'active'
  ],
  [
    'Rivet Gun - Chicago Pneumatic CP4444',
    'Heavy-duty pneumatic rivet gun for structural repairs. 3X riveting capacity.',
    'tools',
    580.00,
    'USD',
    'piece',
    35,
    1,
    'https://placehold.co/600x400/7c2d12/ffffff?text=CP4444+Rivet+Gun',
    'Type: 3X (slow hitting)\nCapacity: 3/16" aluminum\nBlows/min: 1,700\nBore: 0.551"\nStroke: 2.25"\nWeight: 4.6 lbs\nAir Inlet: 1/4" NPT',
    'active'
  ],
  [
    'Sheet Metal Brake - Tennsmith HBP-48',
    '48-inch hand brake for bending aircraft sheet metal. Adjustable clamping pressure.',
    'tools',
    3200.00,
    'USD',
    'unit',
    5,
    1,
    'https://placehold.co/600x400/7c2d12/ffffff?text=Tennsmith+HBP-48+Brake',
    'Width: 48 inches\nCapacity: 0.063" aluminum\nBend Angle: 0-135°\nFingers: 12 removable\nClamping: Cam-action\nWeight: 380 lbs',
    'active'
  ],

  // More Electronics
  [
    'Transponder - Garmin GTX 345R',
    'Mode S ES transponder with ADS-B Out/In, Bluetooth, and GPS. Remote mount.',
    'electronics',
    4800.00,
    'USD',
    'piece',
    20,
    1,
    'https://placehold.co/600x400/022c22/ffffff?text=Garmin+GTX+345R+Transponder',
    'Class: Mode S ES\nADS-B: Out + In\nGPS: Internal WAAS\nBluetooth: Yes (Flight Stream)\nDisplay: Remote\nPower: 14/28V\nApproval: TSO-C112d, C166b',
    'active'
  ],
  [
    'Audio Panel - Garmin GMA 350H',
    'Digital audio panel with 3D audio, Bluetooth, and voice alerts. 6-place intercom.',
    'electronics',
    3200.00,
    'USD',
    'piece',
    15,
    1,
    'https://placehold.co/600x400/022c22/ffffff?text=Garmin+GMA+350H+Audio',
    'Intercom: 6-place\n3D Audio: Yes\nBluetooth: Phone + audio\nVoice Alerts: Yes\nMarkers: Yes\nPower: 14/28V\nSize: 6.25" x 1.65" x 6.3"',
    'active'
  ],
  [
    'ADS-B Receiver - uAvionix skyBeacon',
    'Wingtip-mounted ADS-B Out transponder with integrated GPS. No panel space needed.',
    'electronics',
    2200.00,
    'USD',
    'piece',
    40,
    1,
    'https://placehold.co/600x400/022c22/ffffff?text=uAvionix+skyBeacon+ADSB',
    'Type: 1090ES ADS-B Out\nGPS: Integrated WAAS\nMount: Wingtip (nav light)\nPower: 14/28V, 2W\nWeight: 0.3 lbs\nApproval: STC SA02512AK',
    'active'
  ],

  // Diverse marketplace products
  ['Premium Perfume - Chanel No.5 100ml', 'Classic floral aldehyde fragrance. Authentic, sealed.', 'other', 120.00, 'USD', 'piece', 200, 1, 'https://placehold.co/600x400/8b5cf6/ffffff?text=Chanel+No5+Perfume', 'Volume: 100ml\nType: EDP\nOrigin: France', 'active'],
  ['Smartphone - iPhone 15 Pro 256GB', 'Latest Apple flagship with A17 Pro chip.', 'consumer_electronics', 999.00, 'USD', 'piece', 50, 1, 'https://placehold.co/600x400/111827/ffffff?text=iPhone+15+Pro', 'Storage: 256GB\nColor: Natural Titanium', 'active'],
  ['Men Cotton T-Shirt Pack of 5', 'Breathable cotton t-shirts in assorted colors.', 'apparel_accessories', 25.00, 'USD', 'pack', 500, 10, 'https://placehold.co/600x400/2563eb/ffffff?text=Cotton+TShirt+Pack', 'Material: 100% Cotton\nSizes: S-XXL', 'active'],
  ['Organic Olive Oil - Extra Virgin 1L', 'Cold-pressed extra virgin olive oil.', 'agriculture_food', 18.50, 'USD', 'bottle', 300, 6, 'https://placehold.co/600x400/16a34a/ffffff?text=Extra+Virgin+Olive+Oil', 'Volume: 1L\nOrigin: Spain', 'active'],
  ['LED Desk Lamp - Adjustable', 'Energy-efficient LED lamp with touch control.', 'lights_lighting', 32.00, 'USD', 'piece', 150, 1, 'https://placehold.co/600x400/f59e0b/ffffff?text=LED+Desk+Lamp', 'Power: 12W\nColor Temp: 3000-6500K', 'active'],
  ['Office Chair - Ergonomic Mesh', 'Adjustable ergonomic office chair.', 'furniture', 149.00, 'USD', 'piece', 80, 1, 'https://placehold.co/600x400/6b7280/ffffff?text=Ergonomic+Office+Chair', 'Material: Mesh + Foam\nWeight Capacity: 120kg', 'active'],
  ['Industrial Drill Press - 16 Speed', 'Heavy-duty drill press for metal/wood.', 'machinery', 580.00, 'USD', 'unit', 15, 1, 'https://placehold.co/600x400/78350f/ffffff?text=Industrial+Drill+Press', 'Speeds: 16\nChuck: 5/8"', 'active'],
  ['Laptop Backpack - 15.6 inch', 'Water-resistant laptop backpack.', 'bags_cases_boxes', 39.99, 'USD', 'piece', 250, 1, 'https://placehold.co/600x400/0ea5e9/ffffff?text=Laptop+Backpack', 'Fits: 15.6 inch\nMaterial: Polyester', 'active'],
  ['Vitamin C Serum - 30ml', 'Brightening vitamin C serum for skin.', 'health_medicine', 22.00, 'USD', 'bottle', 400, 1, 'https://placehold.co/600x400/ec4899/ffffff?text=Vitamin+C+Serum', 'Volume: 30ml\nConcentration: 20%', 'active'],
  ['Building Blocks Set - 500 pcs', 'Educational building blocks for kids.', 'toys', 29.99, 'USD', 'set', 180, 1, 'https://placehold.co/600x400/f97316/ffffff?text=Building+Blocks+Set', 'Pieces: 500\nAge: 3+', 'active'],
  [
    'Aviation Grease - Mobilgrease 28',
    'Wide-temperature synthetic grease for aircraft bearings and gears. MIL-PRF-81322G.',
    'consumables',
    65.00,
    'USD',
    'tube',
    300,
    12,
    'https://placehold.co/600x400/374151/ffffff?text=Mobilgrease+28+Synthetic',
    'Type: Synthetic clay-thickened\nTemp Range: -65°F to 350°F\nNLGI Grade: 2\nBase Oil: PAO\nSpec: MIL-PRF-81322G\nContainer: 14 oz cartridge',
    'active'
  ],
  [
    'Sealant - Pro-Seal 890 Class B',
    'Two-part polysulfide fuel tank sealant. 2-hour work life, -65°F to 250°F.',
    'consumables',
    48.00,
    'USD',
    'kit',
    150,
    6,
    'https://placehold.co/600x400/374151/ffffff?text=Pro-Seal+890+Class+B',
    'Type: Polysulfide\nClass: B (2 hr work life)\nColor: White\nTemp Range: -65°F to 250°F\nApplication: Fuel tank, fuselage\nKit: 2.5 oz base + catalyst\nSpec: AMS-S-8802',
    'active'
  ],
  [
    'Lockwire Pliers - Milbar 9WA',
    'Safety wire twister pliers for 0.020-0.041" wire. Automatic return, reversible.',
    'consumables',
    95.00,
    'USD',
    'piece',
    80,
    2,
    'https://placehold.co/600x400/374151/ffffff?text=Milbar+9WA+Lockwire+Pliers',
    'Wire Range: 0.020-0.041"\nAction: Automatic return\nReversible: Yes (left/right)\nLength: 9 inches\nWeight: 0.9 lbs\nMaterial: Heat-treated alloy steel',
    'active'
  ],
  [
    'Desiccant Bags - Silica Gel 10 Unit',
    'Mil-spec silica gel desiccant for aircraft storage and shipping. Tyvek bags, indicator.',
    'consumables',
    3.50,
    'USD',
    'bag',
    1000,
    50,
    'https://placehold.co/600x400/374151/ffffff?text=Silica+Gel+Desiccant+10U',
    'Type: Silica gel, indicating\nCapacity: 10 units (280g)\nBag: Tyvek, heat-sealed\nIndicator: Blue to pink\nSpec: MIL-D-3464E\nShelf Life: Indefinite sealed',
    'active'
  ],
];

async function addProducts() {
  for (const product of additionalProducts) {
    const existing = await get('SELECT id FROM products WHERE name = ? LIMIT 1', [product[0]]);
    if (!existing) {
      await run(
        'INSERT INTO products (name, description, category, price, currency, unit, stock_quantity, min_order_quantity, images, specifications, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        product
      );
      console.log(`Added: ${product[0]}`);
    } else {
      console.log(`Skipped (exists): ${product[0]}`);
    }
  }
  console.log('All additional products processed');
  process.exit(0);
}

addProducts().catch(err => {
  console.error(err);
  process.exit(1);
});