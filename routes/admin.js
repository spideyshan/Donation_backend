const express = require('express');
const Donation = require('../models/Donation');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

// list pending
router.get('/donations/pending', async (req, res) => {
  const pending = await Donation.find({ status: 'pending' }).sort({ createdAt: -1 });
  res.json(pending);
});

// approve
router.post('/donations/:id/approve', async (req, res) => {
  const id = req.params.id;
  const d = await Donation.findByIdAndUpdate(id, { status: 'approved' }, { new: true });
  res.json(d);
});

// reject
router.post('/donations/:id/reject', async (req, res) => {
  const id = req.params.id;
  const d = await Donation.findByIdAndUpdate(id, { status: 'rejected' }, { new: true });
  res.json(d);
});

module.exports = router;
