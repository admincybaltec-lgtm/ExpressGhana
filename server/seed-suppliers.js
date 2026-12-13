const { run, get } = require('./config/db');

// Directory of factories & distributors buyers can meet (video call, office
// meeting or factory visit) through the B2B marketplace.
// China = factory-direct sourcing. UK / Canada / Germany = distributors &
// import partners for buyers who want local stock, warranty and support.
// `categories` is a comma-separated list of product category values.
const SUPPLIERS = [
  // --- China: factories ---
  {
    name: 'Shenzhen Bright Consumer Electronics Factory',
    type: 'factory', country: 'CN', city: 'Shenzhen',
    categories: 'consumer_electronics,electrical_electronics,computer_products',
    description: 'Factory-direct consumer electronics: smart devices, chargers, LED lighting, GPS trackers and accessories. OEM/ODM available.',
    verified: 1, min_order: '100 pieces', lead_time_days: 15,
  },
  {
    name: 'Guangzhou New Energy Vehicle Distributor',
    type: 'distributor', country: 'CN', city: 'Guangzhou',
    categories: 'transportation,auto_parts_accessories',
    description: 'Electric cars, e-bikes, motorcycles and commercial vehicles sourced direct from Chinese makers, with export documentation.',
    verified: 1, min_order: '1 vehicle', lead_time_days: 30,
  },
  {
    name: 'Dongguan Precision Machinery & Electrical Factory',
    type: 'factory', country: 'CN', city: 'Dongguan',
    categories: 'machinery,electrical_electronics,industrial_equipment',
    description: 'Industrial machinery, electric motors, power supplies and electrical equipment built to order.',
    verified: 1, min_order: '1 unit', lead_time_days: 25,
  },
  {
    name: 'Yiwu Wholesale Trading Company',
    type: 'trading_company', country: 'CN', city: 'Yiwu',
    categories: 'bags_cases_boxes,light_industry,toys,sporting_goods',
    description: 'Mixed wholesale goods from Yiwu market: bags, cases, daily-use products and sporting goods. Small mixed consignments welcome.',
    verified: 0, min_order: 'Mixed carton', lead_time_days: 10,
  },
  // --- United Kingdom: distributors ---
  {
    name: 'London Electronics Distribution Ltd',
    type: 'distributor', country: 'GB', city: 'London',
    categories: 'consumer_electronics,electrical_electronics,computer_products',
    description: 'UK-stocked consumer electronics and electrical goods with local warranty, returns and next-day delivery.',
    verified: 1, min_order: '10 pieces', lead_time_days: 2,
  },
  {
    name: 'Birmingham Auto & EV Distributor',
    type: 'distributor', country: 'GB', city: 'Birmingham',
    categories: 'transportation,auto_parts_accessories',
    description: 'Electric vehicles, vehicle parts and accessories held in UK stock, with UK registration and servicing support.',
    verified: 1, min_order: '1 vehicle', lead_time_days: 3,
  },
  {
    name: 'Manchester Industrial Supplies',
    type: 'distributor', country: 'GB', city: 'Manchester',
    categories: 'machinery,tools_hardware,industrial_equipment',
    description: 'Industrial equipment, tools and machinery from UK warehouse stock, with after-sales support.',
    verified: 0, min_order: '1 unit', lead_time_days: 3,
  },
  // --- Canada: distributors ---
  {
    name: 'Toronto Tech Distribution Inc.',
    type: 'distributor', country: 'CA', city: 'Toronto',
    categories: 'consumer_electronics,computer_products,electrical_electronics',
    description: 'Canadian-distributed electronics and computer products with local warranty and bilingual support.',
    verified: 1, min_order: '10 pieces', lead_time_days: 3,
  },
  {
    name: 'Vancouver Vehicle & EV Imports',
    type: 'distributor', country: 'CA', city: 'Vancouver',
    categories: 'transportation,auto_parts_accessories',
    description: 'Imported electric cars, motorcycles and parts, cleared into Canada with inspection support.',
    verified: 1, min_order: '1 vehicle', lead_time_days: 20,
  },
  {
    name: 'Montreal Machinery & Equipment Supply',
    type: 'distributor', country: 'CA', city: 'Montreal',
    categories: 'machinery,industrial_equipment,tools_hardware',
    description: 'Machinery and industrial equipment supplied across Canada with installation and parts support.',
    verified: 0, min_order: '1 unit', lead_time_days: 5,
  },
  // --- Germany: distributors ---
  {
    name: 'Hamburg Electronics Distribution GmbH',
    type: 'distributor', country: 'DE', city: 'Hamburg',
    categories: 'consumer_electronics,electrical_electronics,instruments_meters',
    description: 'EU-stocked electronics and instruments with CE documentation, local warranty and EU-wide shipping.',
    verified: 1, min_order: '10 pieces', lead_time_days: 2,
  },
  {
    name: 'Munich EV & Auto Distribution',
    type: 'distributor', country: 'DE', city: 'Munich',
    categories: 'transportation,auto_parts_accessories',
    description: 'Electric cars and auto parts distributed across the EU, with EU homologation paperwork handled.',
    verified: 1, min_order: '1 vehicle', lead_time_days: 5,
  },
  {
    name: 'Stuttgart Industrial Machinery GmbH',
    type: 'distributor', country: 'DE', city: 'Stuttgart',
    categories: 'machinery,industrial_equipment,metallurgy_mineral_energy',
    description: 'Industrial machinery and energy equipment with German engineering support and spare parts.',
    verified: 0, min_order: '1 unit', lead_time_days: 7,
  },
];

async function seedSuppliers() {
  for (const s of SUPPLIERS) {
    const existing = await get('SELECT id FROM suppliers WHERE name = ? LIMIT 1', [s.name]);
    if (existing) continue;
    await run(
      `INSERT INTO suppliers (name, type, country, city, categories, description, verified, min_order, lead_time_days, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [s.name, s.type, s.country, s.city, s.categories, s.description, s.verified, s.min_order, s.lead_time_days]
    );
    console.log('Added supplier:', s.name);
  }
}

if (require.main === module) {
  const { init } = require('./config/init');
  init()
    .then(seedSuppliers)
    .then(() => { console.log('Supplier seed complete'); process.exit(0); })
    .catch((err) => { console.error(err); process.exit(1); });
} else {
  module.exports = { seedSuppliers, SUPPLIERS };
}
