import mongoose from 'mongoose';

const crmDemandSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true },
    materialSpec: { type: String, required: true, trim: true },
    quantityMt: { type: Number, required: true, min: 0.1 },
    status: {
      type: String,
      enum: ['UNBUNDLED', 'TENDERED'],
      default: 'UNBUNDLED',
    },
  },
  { timestamps: true }
);

export default mongoose.model('CrmDemand', crmDemandSchema);
