import mongoose from 'mongoose';

const tenderSchema = new mongoose.Schema(
  {
    tenderCode: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    materialCategory: { type: String, required: true, trim: true },
    materialSpec: { type: String, required: true, trim: true },
    requiredQuantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, default: 'MT' },
    ceilingPrice: { type: Number, required: true, min: 1 },
    closingAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['OPEN', 'AWARDED'],
      default: 'OPEN',
    },
    awardedBidId: { type: mongoose.Schema.Types.ObjectId, ref: 'TenderBid', default: null },
    crmDemandIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CrmDemand' }],
  },
  { timestamps: true }
);

export default mongoose.model('Tender', tenderSchema);
