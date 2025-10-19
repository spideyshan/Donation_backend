const mongoose = require('mongoose');

const DonationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  donorNameEncrypted: { type: String }, // encrypted name if stored
  amount: { type: Number, required: true },
  message: { type: String },
  status: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  paymentIntentId: { type: String } // for Stripe
}, { timestamps: true });

module.exports = mongoose.model('Donation', DonationSchema);
