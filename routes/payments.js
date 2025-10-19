const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');
const Donation = require('../models/Donation');
const { encrypt } = require('../utils/crypto');

const router = express.Router();

router.post('/create-intent', async (req, res) => {
  try {
    const { amount, currency = 'usd', donorName, message } = req.body;
    const amountInCents = Math.round(Number(amount) * 100);
    // if stripe key not set, return a test clientSecret for local dev
    if (!process.env.STRIPE_SECRET_KEY) {
      const fakeClientSecret = 'test_client_secret_' + Date.now();
      const donation = await Donation.create({
        donorNameEncrypted: donorName ? encrypt(donorName) : undefined,
        amount: Number(amount),
        message,
        paymentIntentId: fakeClientSecret,
        currency,
        status: 'pending'
      });
      return res.json({ clientSecret: fakeClientSecret, donationId: donation._id, paymentIntentId: fakeClientSecret });
    }
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency,
      automatic_payment_methods: { enabled: true }
    });
    const donation = await Donation.create({
      donorNameEncrypted: donorName ? encrypt(donorName) : undefined,
      amount: Number(amount),
      message,
      paymentIntentId: paymentIntent.id,
      currency,
      status: 'pending'
    });
    res.json({ clientSecret: paymentIntent.client_secret, donationId: donation._id, paymentIntentId: paymentIntent.id });
  } catch (err) {
    console.error('create-intent error', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
