const express = require('express');
const Donation = require('../models/Donation');
const { authMiddleware } = require('../middleware/auth');
const { encrypt } = require('../utils/crypto');

const router = express.Router();

// Create donation (public) — uses Stripe Payment Intent on client side (example)
router.post('/', async (req, res) => {
  // expected: { amount, donorName, message, paymentIntentId? }
  const { amount, donorName, message, paymentIntentId } = req.body;
  try {
    const d = await Donation.create({
      user: req.user ? req.user._id : null,
      donorNameEncrypted: donorName ? encrypt(donorName) : undefined,
      amount,
      message,
      paymentIntentId,
      status: 'pending'
    });
    res.json(d);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// My donations (auth)
router.get('/me', authMiddleware, async (req, res) => {
  const donations = await Donation.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(donations);
});

// Public transparency page (only approved)
router.get('/public', async (req, res) => {
  const donations = await Donation.find({ status: 'approved' }).sort({ createdAt: -1 });
  res.json(donations);
});

module.exports = router;
