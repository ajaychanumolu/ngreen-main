import express from 'express';
import User from '../models/User.js';
import CrmDemand from '../models/CrmDemand.js';
import Tender from '../models/Tender.js';
import TenderBid from '../models/TenderBid.js';
import OrderAndBatch from '../models/OrderAndBatch.js';
import PlasticCreditListing from '../models/PlasticCreditListing.js';
import PlasticCreditOrder from '../models/PlasticCreditOrder.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/overview', async (_req, res) => {
  try {
    const [
      openTenders,
      awardedTenders,
      tenders,
      bidsCount,
      orders,
      pendingKycUsers,
      liveListings,
      pendingListings,
      creditOrders,
      demands,
    ] = await Promise.all([
      Tender.countDocuments({ status: 'OPEN' }),
      Tender.countDocuments({ status: 'AWARDED' }),
      Tender.find().sort({ createdAt: -1 }).limit(6),
      TenderBid.countDocuments(),
      OrderAndBatch.find(),
      User.find({ kycStatus: 'PENDING' }).select('-passwordHash').sort({ createdAt: -1 }),
      PlasticCreditListing.find({ status: { $in: ['LIVE', 'PARTIALLY_SOLD'] } }),
      PlasticCreditListing.countDocuments({ status: 'PENDING_ADMIN' }),
      PlasticCreditOrder.find(),
      CrmDemand.find({ status: 'UNBUNDLED' }),
    ]);

    const totalMtAggregated = tenders.reduce((sum, t) => sum + (t.requiredQuantity || 0), 0);
    const totalPoGmv = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const liveCreditMt = liveListings.reduce((sum, l) => sum + (l.availableMt || 0), 0);
    const creditGmv = creditOrders.reduce((sum, c) => sum + (c.grossAmount || 0), 0);

    const tendersWithCounts = await Promise.all(
      tenders.map(async (t) => {
        const bidCount = await TenderBid.countDocuments({ tenderId: t._id });
        return { ...t.toObject(), bidCount };
      })
    );

    const volumeTrend = [
      { month: 'Oct', tenderMt: 110, creditMt: 65 },
      { month: 'Nov', tenderMt: 145, creditMt: 88 },
      { month: 'Dec', tenderMt: 168, creditMt: 112 },
      { month: 'Jan', tenderMt: 192, creditMt: 130 },
      { month: 'Feb', tenderMt: 224, creditMt: 158 },
      { month: 'Mar', tenderMt: Math.max(260, Math.round(totalMtAggregated + 120)), creditMt: Math.max(185, Math.round(liveCreditMt + 90)) },
    ];

    res.json({
      kpis: {
        openTenders,
        awardedTenders,
        bidsCount,
        totalMtAggregated,
        totalPoGmv,
        pendingKycCount: pendingKycUsers.length,
        liveCreditMt,
        pendingListings,
        creditGmv,
        unbundledDemands: demands.length,
      },
      recentTenders: tendersWithCounts,
      pendingKycUsers,
      volumeTrend,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/demands', async (_req, res) => {
  try {
    const demands = await CrmDemand.find().sort({ createdAt: -1 });
    res.json({ demands });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/partners', async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.kycStatus) filter.kycStatus = req.query.kycStatus;
    const partners = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 });
    res.json({ partners });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/partners/:id/kyc', async (req, res) => {
  try {
    const status = req.body.kycStatus || 'APPROVED';
    const partner = await User.findByIdAndUpdate(
      req.params.id,
      { kycStatus: status, onboardingStep: 4 },
      { new: true }
    ).select('-passwordHash');
    if (!partner) return res.status(404).json({ message: 'Partner not found' });
    res.json({ partner });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
