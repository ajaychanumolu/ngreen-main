import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  const obj = user.toObject();
  delete obj.passwordHash;
  return obj;
}

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName, role, companyName, city, cpcbRegNo, gstNumber } = req.body;
    if (!email || !password || !fullName || !role || !companyName) {
      return res.status(400).json({ message: 'Missing required registration fields' });
    }
    const allowedRoles = ['VENDOR', 'MANUFACTURER', 'RECYCLER', 'ADMIN'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role selected' });
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      fullName,
      role,
      companyName,
      city: city || 'Mumbai',
      cpcbRegNo: cpcbRegNo || '',
      gstNumber: gstNumber || '',
      kycStatus: role === 'ADMIN' ? 'APPROVED' : 'PENDING',
      onboardingStep: role === 'ADMIN' ? 4 : 2,
    });
    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

router.patch('/onboarding', requireAuth, async (req, res) => {
  try {
    const { onboardingStep, cpcbRegNo, gstNumber, city, companyName } = req.body;
    const updates = {};
    if (onboardingStep !== undefined) updates.onboardingStep = Math.min(4, Math.max(1, Number(onboardingStep)));
    if (cpcbRegNo !== undefined) updates.cpcbRegNo = cpcbRegNo;
    if (gstNumber !== undefined) updates.gstNumber = gstNumber;
    if (city !== undefined) updates.city = city;
    if (companyName !== undefined) updates.companyName = companyName;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
