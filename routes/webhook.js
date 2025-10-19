const express = require('express');
const stripeLib = require('stripe');
const Donation = require('../models/Donation');
const nodemailer = require('nodemailer');

const router = express.Router();
const stripe = stripeLib(process.env.STRIPE_SECRET_KEY || '');

router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
      // in dev without webhook secret: parse directly
      event = JSON.parse(req.body.toString());
    }
  } catch (err) {
    console.error('Webhook signature verification failed', err.message);
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded' || event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const donation = await Donation.findOne({ paymentIntentId: paymentIntent.id });
    if (donation) {
      donation.status = 'approved';
      await donation.save();
      // you can notify admin here (nodemailer) if SMTP is configured
    }
  } else if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    const donation = await Donation.findOne({ paymentIntentId: paymentIntent.id });
    if (donation) { donation.status = 'rejected'; await donation.save(); }
  }

  res.json({ received: true });
});

module.exports = router;
