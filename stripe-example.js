// NOTE: add stripe endpoints if you plan to accept card payments
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// create payment intent
async function createPaymentIntent(amount, currency = 'usd') {
  // amount in cents
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency,
    automatic_payment_methods: { enabled: true }
  });
  return paymentIntent;
}

module.exports = { createPaymentIntent };
