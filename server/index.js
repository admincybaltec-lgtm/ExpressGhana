require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { init } = require('./config/init');
const { close, get } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Express Ghana API running. Visit /api/health for status.' });
});

app.get('/api/health', async (req, res) => {
  try {
    await get('SELECT 1 AS health');
    res.json({ status: 'ok', database: 'ok', message: 'Express Ghana API running' });
  } catch (err) {
    console.error('[HEALTH CHECK] Database unavailable:', err.message);
    res.status(503).json({ status: 'error', database: 'unavailable', message: 'Database is unavailable' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/jets', require('./routes/jets'));
app.use('/api/jet-bookings', require('./routes/jetBookings'));
app.use('/api/pickups', require('./routes/pickups'));
app.use('/api/freights', require('./routes/freights'));
app.use('/api/helicopters', require('./routes/helicopters'));
app.use('/api/helicopter-bookings', require('./routes/helicopterBookings'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/vehicle-bookings', require('./routes/vehicleBookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/products', require('./routes/products'));
app.use('/api/trade', require('./routes/trade'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));

const server = init().then(async () => {
  try {
    // Demo product seeding disabled
    // const { seed } = require('./seed');
    // await seed();
    console.log('Skipped demo seed');
  } catch (e) { console.error('Seed failed', e); }
  try {
    const { importAll } = require('./import-categories');
    await importAll();
    console.log('Imported category products');
  } catch (e) { console.error('Import failed', e); }
  try {
    const { seedSuppliers } = require('./seed-suppliers');
    await seedSuppliers();
    console.log('Seeded factory/distributor directory');
  } catch (e) { console.error('Supplier seed failed', e); }
  const s = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
  return s;
}).catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  try {
    const s = await server;
    s.close(() => {
      console.log('HTTP server closed');
    });
    await close();
    console.log('Database connections closed');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
