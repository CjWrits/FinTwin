import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { computeFinancialProfile } from '../services/financialProfileService.js';
import { ensureDemoUserExists } from '../services/demoDataService.js';
import { toPaise } from '../utils/money.js';

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      monthlyIncome = 0,
      openingBalance = 0,
    } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      throw new AppError('Name must be at least 2 characters.', 400);
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new AppError('Please provide a valid email address.', 400);
    }
    if (!password || String(password).length < 6) {
      throw new AppError('Password must be at least 6 characters.', 400);
    }

    const monthlyIncomePaise = toPaise(monthlyIncome);
    if (Number.isNaN(monthlyIncomePaise) || monthlyIncomePaise < 0) {
      throw new AppError('Monthly income must be a non-negative number.', 400);
    }

    const openingBalancePaise = toPaise(openingBalance);
    if (Number.isNaN(openingBalancePaise)) {
      throw new AppError('Opening balance must be a valid number.', 400);
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash,
      monthlyIncomePaise,
      openingBalancePaise,
    });

    const token = signAuthToken(user);
    const profile = await computeFinancialProfile(user._id);

    res.status(201).json({
      success: true,
      token,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = signAuthToken(user);
    const profile = await computeFinancialProfile(user._id);

    res.json({
      success: true,
      token,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/demo-login', async (_req, res, next) => {
  try {
    const demoUser = await ensureDemoUserExists();
    const token = signAuthToken(demoUser);
    const profile = await computeFinancialProfile(demoUser._id);

    res.json({
      success: true,
      token,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const profile = await computeFinancialProfile(req.userId, req.query.month);
    res.json({
      success: true,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
