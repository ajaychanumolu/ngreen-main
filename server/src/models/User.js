import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['ADMIN', 'VENDOR', 'MANUFACTURER', 'RECYCLER'],
      required: true,
    },
    companyName: { type: String, required: true, trim: true },
    city: { type: String, default: 'Mumbai' },
    cpcbRegNo: { type: String, default: '' },
    gstNumber: { type: String, default: '' },
    kycStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED'],
      default: 'PENDING',
    },
    onboardingStep: { type: Number, min: 1, max: 4, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
