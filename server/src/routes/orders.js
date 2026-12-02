import express from 'express';
import OrderAndBatch from '../models/OrderAndBatch.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'VENDOR') filter.vendorId = req.user._id;
    if (req.user.role === 'MANUFACTURER') filter.manufacturerId = req.user._id;

    const orders = await OrderAndBatch.find(filter)
      .populate('tenderId', 'tenderCode title unit')
      .populate('vendorId', 'fullName companyName city')
      .populate('manufacturerId', 'fullName companyName city')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/vendor-dispatch', requireAuth, requireRole('VENDOR', 'ADMIN'), async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'VENDOR') query.vendorId = req.user._id;

    const order = await OrderAndBatch.findOneAndUpdate(
      query,
      { vendorDispatchStatus: 'DISPATCHED' },
      { new: true }
    )
      .populate('tenderId', 'tenderCode title unit')
      .populate('vendorId', 'fullName companyName city')
      .populate('manufacturerId', 'fullName companyName city');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/qc-qr', requireAuth, requireRole('MANUFACTURER', 'ADMIN'), async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'MANUFACTURER') query.manufacturerId = req.user._id;

    const existing = await OrderAndBatch.findOne(query);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    const qcPassRate = req.body.qcPassRate !== undefined ? Number(req.body.qcPassRate) : 99.2;
    const suffix = existing.poNumber.split('-').pop() || '088';
    const qrBatchRange =
      req.body.qrBatchRange?.trim() || `NGR-2026-B${suffix}-0001..50000`;

    existing.qcPassRate = qcPassRate;
    existing.qrBatchRange = qrBatchRange;
    existing.productionStatus = 'QC_PASSED';
    await existing.save();

    const populated = await OrderAndBatch.findById(existing._id)
      .populate('tenderId', 'tenderCode title unit')
      .populate('vendorId', 'fullName companyName city')
      .populate('manufacturerId', 'fullName companyName city');

    res.json({ order: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/dispatch', requireAuth, requireRole('MANUFACTURER', 'ADMIN'), async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role === 'MANUFACTURER') query.manufacturerId = req.user._id;

    const order = await OrderAndBatch.findOneAndUpdate(
      query,
      { productionStatus: 'DISPATCHED' },
      { new: true }
    )
      .populate('tenderId', 'tenderCode title unit')
      .populate('vendorId', 'fullName companyName city')
      .populate('manufacturerId', 'fullName companyName city');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
