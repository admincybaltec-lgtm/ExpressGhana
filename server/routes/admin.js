const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { all, get } = require('../config/db');

const router = express.Router();

// Dashboard stats
router.get('/stats', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const getCount = async (table) => {
      const row = await get(`SELECT COUNT(*) AS count FROM ${table}`);
      return row.count;
    };
    const stats = {
      users: await getCount('users'),
      flights: await getCount('flights'),
      bookings: await getCount('bookings'),
      jets: await getCount('jets'),
      jetBookings: await getCount('jet_bookings'),
      pickups: await getCount('pickups'),
      freights: await getCount('freights'),
      helicopterBookings: await getCount('helicopter_bookings'),
      vehicleBookings: await getCount('vehicle_bookings'),
    };
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All users
router.get('/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const users = await all('SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC');
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All flights
router.get('/flights', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const flights = await all('SELECT * FROM flights ORDER BY created_at DESC');
    res.json({ flights });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All bookings
router.get('/bookings', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await all(
      `SELECT b.*, u.name AS user_name, f.flight_number, f.origin, f.destination
       FROM bookings b JOIN users u ON b.user_id = u.id JOIN flights f ON b.flight_id = f.id
       ORDER BY b.created_at DESC`
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All jet bookings
router.get('/jet-bookings', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await all(
      `SELECT jb.*, u.name AS user_name, j.model, j.registration
       FROM jet_bookings jb JOIN users u ON jb.user_id = u.id JOIN jets j ON jb.jet_id = j.id
       ORDER BY jb.created_at DESC`
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All pickups
router.get('/pickups', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const pickups = await all(
      `SELECT p.*, u.name AS user_name FROM pickups p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC`
    );
    res.json({ pickups });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All freights
router.get('/freights', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const freights = await all(
      `SELECT f.*, u.name AS user_name FROM freights f JOIN users u ON f.user_id = u.id ORDER BY f.created_at DESC`
    );
    res.json({ freights });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All helicopter bookings
router.get('/helicopter-bookings', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await all(
      `SELECT hb.*, u.name AS user_name, h.model, h.registration
       FROM helicopter_bookings hb JOIN users u ON hb.user_id = u.id JOIN helicopters h ON hb.helicopter_id = h.id
       ORDER BY hb.created_at DESC`
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// All vehicle bookings
router.get('/vehicle-bookings', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await all(
      `SELECT vb.*, u.name AS user_name, v.model, v.vehicle_type
       FROM vehicle_bookings vb JOIN users u ON vb.user_id = u.id JOIN vehicles v ON vb.vehicle_id = v.id
       ORDER BY vb.created_at DESC`
    );
    res.json({ bookings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
