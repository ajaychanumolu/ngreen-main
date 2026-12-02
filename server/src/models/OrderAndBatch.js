import mongoose from 'mongoose';

const orderAndBatchSchema = new mongoose.Schema(
  {
    poNumber: { type: String, required: true, unique: true, trim: true },
    tenderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tender', required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    manufacturerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productName: { type: String, required: true, trim: true },
    materialSpec: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0.1 },
    totalAmount: { type: Number, required: true, min: 0 },
    vendorDispatchStatus: {
      type: String,
      enum: ['PENDING', 'DISPATCHED'],
      default: 'PENDING',
    },
    qcPassRate: { type: Number, min: 0, max: 100, default: null },
    qrBatchRange: { type: String, default: '' },
    productionStatus: {
      type: String,
      enum: ['IN_PRODUCTION', 'QC_PASSED', 'DISPATCHED'],
      default: 'IN_PRODUCTION',
    },
  },
  { timestamps: true }
);

export default mongoose.model('OrderAndBatch', orderAndBatchSchema);
