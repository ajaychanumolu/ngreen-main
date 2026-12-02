import express from 'express';
import Tender from '../models/Tender.js';
import TenderBid from '../models/TenderBid.js';
import CrmDemand from '../models/CrmDemand.js';
import OrderAndBatch from '../models/OrderAndBatch.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const tenders = await Tender.find(filter).sort({ createdAt: -1 });

    const enriched = await Promise.all(
      tenders.map(async (t) => {
        const bidCount = await TenderBid.countDocuments({ tenderId: t._id });
        let myBid = null;
        if (req.user.role === 'VENDOR') {
          myBid = await TenderBid.findOne({ tenderId: t._id, vendorId: req.user._id });
        }
        return { ...t.toObject(), bidCount, myBid };
      })
    );

    res.json({ tenders: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const {
      title,
      materialCategory,
      materialSpec,
      requiredQuantity,
      unit,
      ceilingPrice,
      closingAt,
      crmDemandIds = [],
    } = req.body;

    if (!title || !materialCategory || !materialSpec || !requiredQuantity || !ceilingPrice) {
      return res.status(400).json({ message: 'All tender specification fields are required' });
    }

    const count = await Tender.countDocuments();
    const tenderCode = `TND-2026-${String(101 + count).padStart(3, '0')}`;

    const tender = await Tender.create({
      tenderCode,
      title,
      materialCategory,
      materialSpec,
      requiredQuantity: Number(requiredQuantity),
      unit: unit || 'MT',
      ceilingPrice: Number(ceilingPrice),
      closingAt: closingAt ? new Date(closingAt) : new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      crmDemandIds,
      status: 'OPEN',
    });

    if (Array.isArray(crmDemandIds) && crmDemandIds.length > 0) {
      await CrmDemand.updateMany(
        { _id: { $in: crmDemandIds } },
        { $set: { status: 'TENDERED' } }
      );
    }

    res.status(201).json({ tender });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id/bids', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const bids = await TenderBid.find({ tenderId: req.params.id })
      .populate('vendorId', 'fullName companyName city cpcbRegNo kycStatus')
      .sort({ unitPrice: 1, leadTimeDays: 1 });

    const enriched = bids.map((b, idx) => ({
      ...b.toObject(),
      rank: `L${idx + 1}`,
      isL1: idx === 0,
    }));

    res.json({ bids: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/bids', requireAuth, requireRole('VENDOR'), async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) return res.status(404).json({ message: 'Tender not found' });
    if (tender.status !== 'OPEN') {
      return res.status(400).json({ message: 'Tender is already closed/awarded' });
    }

    const { unitPrice, leadTimeDays, certStatus, remarks } = req.body;
    if (!unitPrice || !leadTimeDays) {
      return res.status(400).json({ message: 'Unit price and lead time are required' });
    }

    const numericUnit = Number(unitPrice);
    const totalPrice = Math.round(numericUnit * tender.requiredQuantity);

    const bid = await TenderBid.findOneAndUpdate(
      { tenderId: tender._id, vendorId: req.user._id },
      {
        unitPrice: numericUnit,
        totalPrice,
        leadTimeDays: Number(leadTimeDays),
        certStatus: certStatus || 'CPCB / ISO-17088 Verified',
        remarks: remarks || '',
        status: 'SUBMITTED',
      },
      { upsert: true, new: true }
    );

    res.status(201).json({ bid });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/award', requireAuth, requireRole('ADMIN'), async (req, res) => {
  try {
    const { bidId, manufacturerId } = req.body;
    if (!bidId || !manufacturerId) {
      return res.status(400).json({ message: 'bidId and manufacturerId are required' });
    }

    const tender = await Tender.findOne({ _id: req.params.id, status: 'OPEN' });
    if (!tender) {
      return res.status(400).json({ message: 'Tender not found or already awarded' });
    }

    const winningBid = await TenderBid.findOne({ _id: bidId, tenderId: tender._id });
    if (!winningBid) {
      return res.status(404).json({ message: 'Bid not found for this tender' });
    }

    tender.status = 'AWARDED';
    tender.awardedBidId = winningBid._id;
    await tender.save();

    await TenderBid.updateMany(
      { tenderId: tender._id, _id: { $ne: winningBid._id } },
      { $set: { status: 'REJECTED' } }
    );
    winningBid.status = 'AWARDED';
    await winningBid.save();

    const orderCount = await OrderAndBatch.countDocuments();
    const poNumber = `PO-NGR-2026-${String(401 + orderCount).padStart(3, '0')}`;

    const order = await OrderAndBatch.create({
      poNumber,
      tenderId: tender._id,
      vendorId: winningBid.vendorId,
      manufacturerId,
      productName: tender.title,
      materialSpec: tender.materialSpec,
      quantity: tender.requiredQuantity,
      totalAmount: winningBid.totalPrice,
      vendorDispatchStatus: 'PENDING',
      productionStatus: 'IN_PRODUCTION',
    });

    const populatedOrder = await OrderAndBatch.findById(order._id)
      .populate('tenderId', 'tenderCode title')
      .populate('vendorId', 'fullName companyName city')
      .populate('manufacturerId', 'fullName companyName city');

    res.json({ tender, winningBid, order: populatedOrder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
