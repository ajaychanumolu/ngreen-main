import mongoose from 'mongoose';

const plasticCreditOrderSchema = new mongoose.Schema(
  {
    tradeCode: { type: String, required: true, unique: true, trim: true },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'PlasticCreditListing', required: true },
    recyclerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    plasticCategory: {
      type: String,
      enum: ['CAT_I_RIGID', 'CAT_II_FLEXIBLE', 'CAT_III_MLP', 'CAT_IV_COMPOSTABLE'],
      required: true,
    },
    quantityMt: { type: Number, required: true, min: 0.1 },
    pricePerMt: { type: Number, required: true, min: 1 },
    grossAmount: { type: Number, required: true, min: 0 },
    platformFee: { type: Number, required: true, min: 0 },
    netPayout: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['REQUESTED', 'COMPLETED'],
      default: 'REQUESTED',
    },
  },
  { timestamps: true }
);

export default mongoose.model('PlasticCreditOrder', plasticCreditOrderSchema);
