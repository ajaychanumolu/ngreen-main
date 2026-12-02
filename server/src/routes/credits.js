import express from 'express';
import PlasticCreditListing from '../models/PlasticCreditListing.js';
import PlasticCreditOrder from '../models/PlasticCreditOrder.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/listings', requireAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    } else if (req.user.role === 'VENDOR') {
      filter.status = { $in: ['LIVE', 'PARTIALLY_SOLD'] };
    } else if (req.user.role === 'RECYCLER') {
      filter.recyclerId = req.user._id;
    }
    if (req.query.category && req.query.category !== 'ALL') {
      filter.plasticCategory = req.query.category;
    }

    const listings = await PlasticCreditListing.find(filter)
      .populate('recyclerId', 'fullName companyName city cpcbRegNo')
      .sort({ createdAt: -1 });

    res.json({ listings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post(
  '/listings',
  requireAuth,
  requireRole('RECYCLER', 'ADMIN'),
  upload.single('proofDoc'),
  async (req, res) => {
    try {
      const { plasticCategory, cpcbRefNo, totalMt, pricePerMt } = req.body;
      if (!plasticCategory || !cpcbRefNo || !totalMt || !pricePerMt) {
        return res.status(400).json({ message: 'All plastic credit listing fields are required' });
      }

      const count = await PlasticCreditListing.countDocuments();
      const listingCode = `PCL-2026-${String(201 + count).padStart(3, '0')}`;
      const qty = Number(totalMt);

      const proofDocUrl = req.file
        ? `/uploads/${req.file.filename}`
        : '/uploads/sample-cpcb-epr-proof.pdf';

      const listing = await PlasticCreditListing.create({
        listingCode,
        recyclerId: req.user._id,
        plasticCategory,
        cpcbRefNo,
        totalMt: qty,
        availableMt: qty,
        pricePerMt: Number(pricePerMt),
        proofDocUrl,
        status: 'PENDING_ADMIN',
      });

      const populated = await PlasticCreditListing.findById(listing._id).populate(
        'recyclerId',
        'fullName companyName city cpcbRegNo'
      );

      res.status(201).json({ listing: populated });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

router.patch('/listings/:id/approve', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const listing = await PlasticCreditListing.findByIdAndUpdate(
      req.params.id,
      { status: 'LIVE' },
      { new: true }
    ).populate('recyclerId', 'fullName companyName city cpcbRegNo');

    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/orders', requireAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'VENDOR') filter.vendorId = req.user._id;
    if (req.user.role === 'RECYCLER') filter.recyclerId = req.user._id;

    const orders = await PlasticCreditOrder.find(filter)
      .populate('listingId', 'listingCode cpcbRefNo')
      .populate('recyclerId', 'fullName companyName city cpcbRegNo')
      .populate('vendorId', 'fullName companyName city cpcbRegNo')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/orders', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const { listingId, quantityMt } = req.body;
    const qty = Number(quantityMt);
    if (!listingId || !qty || qty <= 0) {
      return res.status(400).json({ message: 'Valid listingId and positive quantityMt are required' });
    }

    const updatedListing = await PlasticCreditListing.findOneAndUpdate(
      {
        _id: listingId,
        status: { $in: ['LIVE', 'PARTIALLY_SOLD'] },
        availableMt: { $gte: qty },
      },
      { $inc: { availableMt: -qty } },
      { new: true }
    );

    if (!updatedListing) {
      return res.status(400).json({ message: 'Insufficient available tonnage or listing not live' });
    }

    updatedListing.status = updatedListing.availableMt <= 0 ? 'SOLD_OUT' : 'PARTIALLY_SOLD';
    await updatedListing.save();

    const grossAmount = Math.round(qty * updatedListing.pricePerMt);
    const platformFee = Math.round(grossAmount * 0.015);
    const netPayout = grossAmount - platformFee;
    const count = await PlasticCreditOrder.countDocuments();
    const tradeCode = `TRD-EPR-${String(3001 + count)}`;

    const order = await PlasticCreditOrder.create({
      tradeCode,
      listingId: updatedListing._id,
      recyclerId: updatedListing.recyclerId,
      vendorId: req.user._id,
      plasticCategory: updatedListing.plasticCategory,
      quantityMt: qty,
      pricePerMt: updatedListing.pricePerMt,
      grossAmount,
      platformFee,
      netPayout,
      status: 'REQUESTED',
    });

    const populated = await PlasticCreditOrder.findById(order._id)
      .populate('listingId', 'listingCode cpcbRefNo')
      .populate('recyclerId', 'fullName companyName city cpcbRegNo')
      .populate('vendorId', 'fullName companyName city cpcbRegNo');

    res.status(201).json({ order: populated, listing: updatedListing });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/orders/:id/complete', requireAuth, requireRole('RECYCLER', 'ADMIN'), async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'RECYCLER') query.recyclerId = req.user._id;

    const order = await PlasticCreditOrder.findOneAndUpdate(
      query,
      { status: 'COMPLETED' },
      { new: true }
    )
      .populate('listingId', 'listingCode cpcbRefNo')
      .populate('recyclerId', 'fullName companyName city cpcbRegNo')
      .populate('vendorId', 'fullName companyName city cpcbRegNo');

    if (!order) return res.status(404).json({ message: 'Credit order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
