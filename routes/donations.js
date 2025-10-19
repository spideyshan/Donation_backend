const express = require('express');
const Donation = require('../models/Donation');
const { authMiddleware } = require('../middleware/auth');
const { encrypt, decrypt } = require('../utils/crypto');

const router = express.Router();

// Create donation (client posts paymentIntentId after confirming payment)
router.post('/', async (req, res) => {
  try {
    // expected: { amount, donorName, message, paymentIntentId, currency }
    const { amount, donorName, message, paymentIntentId, currency } = req.body;
    const donation = await Donation.create({
      user: req.user ? req.user._id : null,
      donorNameEncrypted: donorName ? encrypt(donorName) : undefined,
      amount: Number(amount),
      message,
      paymentIntentId,
      currency: currency || 'usd',
      status: 'pending'
    });
    res.json(donation);
  } catch (err) {
    console.error('donations POST error', err);
    res.status(500).json({ error: err.message });
  }
});

// My donations (requires auth)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public transparency (approved donations only)
router.get('/public', async (req, res) => {
  try {
    const donations = await Donation.find({ status: 'approved' }).sort({ createdAt: -1 });
    // NOTE: donor names are encrypted; decrypt only if you intend to show them and have permission
    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
