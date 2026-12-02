import mongoose from 'mongoose';

const tenderBidSchema = new mongoose.Schema(
  {
    tenderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tender', required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    unitPrice: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 1 },
    leadTimeDays: { type: Number, required: true, min: 1 },
    certStatus: { type: String, default: 'CPCB / ISO-17088 Verified' },
    remarks: { type: String, default: '' },
    status: {
      type: String,
      enum: ['SUBMITTED', 'AWARDED', 'REJECTED'],
      default: 'SUBMITTED',
    },
  },
  { timestamps: true }
);

tenderBidSchema.index({ tenderId: 1, vendorId: 1 }, { unique: true });

export default mongoose.model('TenderBid', tenderBidSchema);
