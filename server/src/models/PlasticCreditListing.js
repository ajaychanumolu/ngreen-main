import mongoose from 'mongoose';

const plasticCreditListingSchema = new mongoose.Schema(
  {
    listingCode: { type: String, required: true, unique: true, trim: true },
    recyclerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plasticCategory: {
      type: String,
      enum: ['CAT_I_RIGID', 'CAT_II_FLEXIBLE', 'CAT_III_MLP', 'CAT_IV_COMPOSTABLE'],
      required: true,
    },
    cpcbRefNo: { type: String, required: true, trim: true },
    totalMt: { type: Number, required: true, min: 0.1 },
    availableMt: { type: Number, required: true, min: 0 },
    pricePerMt: { type: Number, required: true, min: 1 },
    proofDocUrl: { type: String, default: '/uploads/sample-cpcb-epr-proof.pdf' },
    status: {
      type: String,
      enum: ['PENDING_ADMIN', 'LIVE', 'PARTIALLY_SOLD', 'SOLD_OUT'],
      default: 'PENDING_ADMIN',
    },
  },
  { timestamps: true }
);

export default mongoose.model('PlasticCreditListing', plasticCreditListingSchema);
