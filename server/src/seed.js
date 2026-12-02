import 'dotenv/config';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { uploadDir } from './middleware/upload.js';
import User from './models/User.js';
import CrmDemand from './models/CrmDemand.js';
import Tender from './models/Tender.js';
import TenderBid from './models/TenderBid.js';
import OrderAndBatch from './models/OrderAndBatch.js';
import PlasticCreditListing from './models/PlasticCreditListing.js';
import PlasticCreditOrder from './models/PlasticCreditOrder.js';

export async function seedDatabase({ force = true } = {}) {
  if (!force) {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) return;
  }

  // Ensure sample proof PDF placeholder exists
  const samplePdfPath = path.join(uploadDir, 'sample-cpcb-epr-proof.pdf');
  if (!fs.existsSync(samplePdfPath)) {
    fs.writeFileSync(
      samplePdfPath,
      '%PDF-1.4\n% N Green CPCB EPR Sample Proof Document\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n'
    );
  }

  await Promise.all([
    User.deleteMany({}),
    CrmDemand.deleteMany({}),
    Tender.deleteMany({}),
    TenderBid.deleteMany({}),
    OrderAndBatch.deleteMany({}),
    PlasticCreditListing.deleteMany({}),
    PlasticCreditOrder.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Demo@123', 10);

  const [admin, vendor1, mfr1, recycler1, vendor2, pendingPartner] = await User.insertMany([
    {
      email: 'admin@ngreen.in',
      passwordHash,
      fullName: 'Priya Sharma',
      role: 'ADMIN',
      companyName: 'N Green Clearing Operations HQ',
      city: 'Mumbai',
      cpcbRegNo: 'CPCB-PRO-HQ-001',
      gstNumber: '27AAACN9981K1Z5',
      kycStatus: 'APPROVED',
      onboardingStep: 4,
    },
    {
      email: 'vendor@ecoresin.in',
      passwordHash,
      fullName: 'Rajesh Mehta',
      role: 'VENDOR',
      companyName: 'EcoResin BioPolymers Pvt Ltd',
      city: 'Ahmedabad',
      cpcbRegNo: 'CPCB-IM-GJ-2024-884',
      gstNumber: '24AABCE4412L1Z2',
      kycStatus: 'APPROVED',
      onboardingStep: 4,
    },
    {
      email: 'mfr@greenpack.in',
      passwordHash,
      fullName: 'Vikram Nair',
      role: 'MANUFACTURER',
      companyName: 'GreenPack India Converters',
      city: 'Pune',
      cpcbRegNo: 'CPCB-MFG-MH-2025-412',
      gstNumber: '27AADCG7721M1Z8',
      kycStatus: 'APPROVED',
      onboardingStep: 4,
    },
    {
      email: 'recycler@ecocompost.in',
      passwordHash,
      fullName: 'Ananya Iyer',
      role: 'RECYCLER',
      companyName: 'EcoCompost & Recycling India',
      city: 'Bengaluru',
      cpcbRegNo: 'CPCB-REC-KA-2024-119',
      gstNumber: '29AABCE9102P1Z4',
      kycStatus: 'APPROVED',
      onboardingStep: 4,
    },
    {
      email: 'vendor2@bharatbio.in',
      passwordHash,
      fullName: 'Suresh Patel',
      role: 'VENDOR',
      companyName: 'Bharat BioPlastics Ltd',
      city: 'Surat',
      cpcbRegNo: 'CPCB-IM-GJ-2025-209',
      gstNumber: '24AAACB1120D1Z9',
      kycStatus: 'APPROVED',
      onboardingStep: 4,
    },
    {
      email: 'kyc@swachhrecycle.in',
      passwordHash,
      fullName: 'Meera Kulkarni',
      role: 'RECYCLER',
      companyName: 'Swachh Polymer Recovery LLP',
      city: 'Nashik',
      cpcbRegNo: 'CPCB-REC-MH-2026-044',
      gstNumber: '27ABDFS8834Q1Z1',
      kycStatus: 'PENDING',
      onboardingStep: 3,
    },
  ]);

  const demands = await CrmDemand.insertMany([
    {
      clientName: 'Reliance Retail Logistics',
      materialSpec: 'PBAT + PLA Compostable Courier Pouches (60 Micron)',
      quantityMt: 28,
      status: 'UNBUNDLED',
    },
    {
      clientName: 'BigBasket Fresh Hub',
      materialSpec: 'Starch-Based Biodegradable Carry Bags (ISO-17088)',
      quantityMt: 17,
      status: 'UNBUNDLED',
    },
    {
      clientName: 'Zomato Hyperpure',
      materialSpec: 'Bagasse + PLA Lined Meal Clamshells',
      quantityMt: 22,
      status: 'UNBUNDLED',
    },
    {
      clientName: 'Flipkart Supply Chain',
      materialSpec: 'PCR-50 Recycled Shrink Wrap Film',
      quantityMt: 35,
      status: 'TENDERED',
    },
  ]);

  const [tender1, tender2, tender3] = await Tender.insertMany([
    {
      tenderCode: 'TND-2026-101',
      title: 'PBAT + PLA Granules & Compostable Courier Pouches',
      materialCategory: 'Compostable Bio-Resin',
      materialSpec: 'PBAT/PLA 70:30 Blend, 60 Micron, ISO-17088 Certified',
      requiredQuantity: 45,
      unit: 'MT',
      ceilingPrice: 192000,
      closingAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      status: 'OPEN',
    },
    {
      tenderCode: 'TND-2026-102',
      title: 'PCR-50 Recycled Shrink Wrap Film',
      materialCategory: 'Flexible PCR Film',
      materialSpec: '50% Post-Consumer Recycled LDPE Shrink Film, 45 Micron',
      requiredQuantity: 35,
      unit: 'MT',
      ceilingPrice: 115000,
      closingAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      status: 'OPEN',
      crmDemandIds: [demands[3]._id],
    },
    {
      tenderCode: 'TND-2026-103',
      title: 'Bio-Composite D2C Mailer Film Roll',
      materialCategory: 'Compostable Bio-Resin',
      materialSpec: 'Cornstarch + PBAT Film, Heat-Sealable, CPCB Marked',
      requiredQuantity: 25,
      unit: 'MT',
      ceilingPrice: 178000,
      closingAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: 'AWARDED',
    },
  ]);

  const [, , winningBid3] = await TenderBid.insertMany([
    {
      tenderId: tender1._id,
      vendorId: vendor1._id,
      unitPrice: 184500,
      totalPrice: 184500 * 45,
      leadTimeDays: 10,
      certStatus: 'CPCB / ISO-17088 Verified',
      remarks: 'Immediate dispatch from Ahmedabad resin plant.',
      status: 'SUBMITTED',
    },
    {
      tenderId: tender1._id,
      vendorId: vendor2._id,
      unitPrice: 189000,
      totalPrice: 189000 * 45,
      leadTimeDays: 14,
      certStatus: 'CPCB / CIPET Verified',
      remarks: 'Includes freight to Pune converter facility.',
      status: 'SUBMITTED',
    },
    {
      tenderId: tender3._id,
      vendorId: vendor1._id,
      unitPrice: 172000,
      totalPrice: 172000 * 25,
      leadTimeDays: 9,
      certStatus: 'CPCB / ISO-17088 Verified',
      remarks: 'Awarded L1 bid.',
      status: 'AWARDED',
    },
    {
      tenderId: tender2._id,
      vendorId: vendor2._id,
      unitPrice: 109500,
      totalPrice: 109500 * 35,
      leadTimeDays: 12,
      certStatus: 'CPCB EPR Cat-II Certified',
      remarks: 'Batch tested for tensile strength.',
      status: 'SUBMITTED',
    },
  ]);

  tender3.awardedBidId = winningBid3._id;
  await tender3.save();

  await OrderAndBatch.insertMany([
    {
      poNumber: 'PO-NGR-2026-401',
      tenderId: tender3._id,
      vendorId: vendor1._id,
      manufacturerId: mfr1._id,
      productName: 'Bio-Composite D2C Mailer Film Roll',
      materialSpec: 'Cornstarch + PBAT Film, 55 Micron',
      quantity: 25,
      totalAmount: 4300000,
      vendorDispatchStatus: 'DISPATCHED',
      qcPassRate: null,
      qrBatchRange: '',
      productionStatus: 'IN_PRODUCTION',
    },
    {
      poNumber: 'PO-NGR-2026-402',
      tenderId: tender3._id,
      vendorId: vendor1._id,
      manufacturerId: mfr1._id,
      productName: 'Compostable Apparel Polybags (18x24)',
      materialSpec: 'PBAT + PLA 60 Micron, CPCB QR Marked',
      quantity: 18,
      totalAmount: 3150000,
      vendorDispatchStatus: 'DISPATCHED',
      qcPassRate: 99.4,
      qrBatchRange: 'NGR-2026-B402-0001..50000',
      productionStatus: 'QC_PASSED',
    },
  ]);

  const [listing1, listing2, listing3] = await PlasticCreditListing.insertMany([
    {
      listingCode: 'PCL-2026-201',
      recyclerId: recycler1._id,
      plasticCategory: 'CAT_IV_COMPOSTABLE',
      cpcbRefNo: 'CPCB-EPR-KA-2026-9012',
      totalMt: 60,
      availableMt: 60,
      pricePerMt: 7800,
      proofDocUrl: '/uploads/sample-cpcb-epr-proof.pdf',
      status: 'LIVE',
    },
    {
      listingCode: 'PCL-2026-202',
      recyclerId: recycler1._id,
      plasticCategory: 'CAT_II_FLEXIBLE',
      cpcbRefNo: 'CPCB-EPR-KA-2026-9045',
      totalMt: 85,
      availableMt: 85,
      pricePerMt: 6200,
      proofDocUrl: '/uploads/sample-cpcb-epr-proof.pdf',
      status: 'LIVE',
    },
    {
      listingCode: 'PCL-2026-203',
      recyclerId: recycler1._id,
      plasticCategory: 'CAT_I_RIGID',
      cpcbRefNo: 'CPCB-EPR-KA-2026-8871',
      totalMt: 50,
      availableMt: 32,
      pricePerMt: 5400,
      proofDocUrl: '/uploads/sample-cpcb-epr-proof.pdf',
      status: 'PARTIALLY_SOLD',
    },
    {
      listingCode: 'PCL-2026-204',
      recyclerId: recycler1._id,
      plasticCategory: 'CAT_III_MLP',
      cpcbRefNo: 'CPCB-EPR-KA-2026-9108',
      totalMt: 40,
      availableMt: 40,
      pricePerMt: 4900,
      proofDocUrl: '/uploads/sample-cpcb-epr-proof.pdf',
      status: 'PENDING_ADMIN',
    },
  ]);

  await PlasticCreditOrder.insertMany([
    {
      tradeCode: 'TRD-EPR-3001',
      listingId: listing3._id,
      recyclerId: recycler1._id,
      vendorId: vendor1._id,
      plasticCategory: 'CAT_I_RIGID',
      quantityMt: 10,
      pricePerMt: 5400,
      grossAmount: 54000,
      platformFee: 810,
      netPayout: 53190,
      status: 'COMPLETED',
    },
    {
      tradeCode: 'TRD-EPR-3002',
      listingId: listing3._id,
      recyclerId: recycler1._id,
      vendorId: vendor1._id,
      plasticCategory: 'CAT_I_RIGID',
      quantityMt: 8,
      pricePerMt: 5400,
      grossAmount: 43200,
      platformFee: 648,
      netPayout: 42552,
      status: 'REQUESTED',
    },
  ]);

  console.log('[Seed] Successfully seeded N Green Industrial Ecology OS database!');
  console.log('Demo accounts (Password: Demo@123):');
  console.log(' - Admin:        admin@ngreen.in');
  console.log(' - Vendor:       vendor@ecoresin.in');
  console.log(' - Manufacturer: mfr@greenpack.in');
  console.log(' - Recycler:     recycler@ecocompost.in');
}

const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
