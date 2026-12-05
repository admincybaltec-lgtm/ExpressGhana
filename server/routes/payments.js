const express = require('express');
const axios = require('axios');
const router = express.Router();

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || '';

router.post('/initialize', async (req, res) => {
  const { email, amount, reference, callback_url } = req.body;
  if (!PAYSTACK_SECRET) return res.status(503).json({ error: 'Paystack not configured' });
  try {
    const resp = await axios.post('https://api.paystack.co/transaction/initialize', {
      email, amount: Math.round(amount * 100), reference, callback_url
    }, { headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` } });
    res.json(resp.data.data);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Payment init failed' });
  }
});

router.get('/verify/:reference', async (req, res) => {
  if (!PAYSTACK_SECRET) return res.status(503).json({ error: 'Paystack not configured' });
  try {
    const resp = await axios.get(`https://api.paystack.co/transaction/verify/${req.params.reference}`, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` }
    });
    res.json(resp.data.data);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Verification failed' });
  }
});

module.exports = router;
