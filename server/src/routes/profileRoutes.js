import express from 'express';
import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Commitment } from '../models/Commitment.js';
import { User } from '../models/User.js';
import { resetUserToDemoData } from '../services/demoDataService.js';
import { computeFinancialProfile } from '../services/financialProfileService.js';
import { fromPaise, toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

router.get('/profile', async (req, res, next) => {
  try {
    const profile = await computeFinancialProfile(req.userId, req.query.month);
    res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const { name, monthlyIncome, openingBalance } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      const cleanName = String(name).trim();
      if (cleanName.length < 2) {
        throw new AppError('Name must be at least 2 characters.', 400);
      }
      updates.name = cleanName;
    }

    if (monthlyIncome !== undefined) {
      const paise = toPaise(monthlyIncome);
      if (Number.isNaN(paise) || paise < 0) {
        throw new AppError('Monthly income must be a non-negative number.', 400);
      }
      updates.monthlyIncomePaise = paise;
    }

    if (openingBalance !== undefined) {
      const paise = toPaise(openingBalance);
      if (Number.isNaN(paise)) {
        throw new AppError('Opening balance must be a valid number.', 400);
      }
      updates.openingBalancePaise = paise;
    }

    await User.findByIdAndUpdate(req.userId, updates, { runValidators: true });
    const profile = await computeFinancialProfile(req.userId, req.query.month);

    res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
});

router.post('/profile/demo-reset', async (req, res, next) => {
  try {
    await resetUserToDemoData(req.userId);
    const profile = await computeFinancialProfile(req.userId);
    res.json({
      success: true,
      message: 'Demo financial profile initialized successfully.',
      profile,
    });
  } catch (err) {
    next(err);
  }
});

// Recurring Commitments CRUD (used by Purchase Evaluation Engine)
router.get('/commitments', async (req, res, next) => {
  try {
    const items = await Commitment.find({ userId: req.userId }).sort({
      dueDayOfMonth: 1,
      createdAt: 1,
    });
    res.json({
      success: true,
      commitments: items.map((c) => ({
        id: c._id.toString(),
        title: c.title,
        amountPaise: c.amountPaise,
        amount: fromPaise(c.amountPaise),
        category: c.category,
        dueDayOfMonth: c.dueDayOfMonth,
        active: c.active,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/commitments', async (req, res, next) => {
  try {
    const {
      title,
      amount,
      category = 'Bills',
      dueDayOfMonth = 5,
      active = true,
    } = req.body || {};

    if (!title || String(title).trim().length < 2) {
      throw new AppError('Commitment title must be at least 2 characters.', 400);
    }
    const amountPaise = toPaise(amount);
    if (Number.isNaN(amountPaise) || amountPaise <= 0) {
      throw new AppError('Commitment amount must be greater than 0.', 400);
    }
    if (!EXPENSE_CATEGORIES.includes(category)) {
      throw new AppError('Invalid commitment category.', 400);
    }
    const dueDay = Number(dueDayOfMonth);
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
      throw new AppError('Due day of month must be an integer between 1 and 31.', 400);
    }

    const commitment = await Commitment.create({
      userId: req.userId,
      title: String(title).trim(),
      amountPaise,
      category,
      dueDayOfMonth: dueDay,
      active: Boolean(active),
    });

    const profile = await computeFinancialProfile(req.userId);
    res.status(201).json({
      success: true,
      commitment: {
        id: commitment._id.toString(),
        title: commitment.title,
        amountPaise: commitment.amountPaise,
        amount: fromPaise(commitment.amountPaise),
        category: commitment.category,
        dueDayOfMonth: commitment.dueDayOfMonth,
        active: commitment.active,
      },
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/commitments/:id', async (req, res, next) => {
  try {
    const commitment = await Commitment.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!commitment) {
      throw new AppError('Commitment not found.', 404);
    }

    const { title, amount, category, dueDayOfMonth, active } = req.body || {};
    if (title !== undefined) {
      if (String(title).trim().length < 2) {
        throw new AppError('Commitment title must be at least 2 characters.', 400);
      }
      commitment.title = String(title).trim();
    }
    if (amount !== undefined) {
      const amountPaise = toPaise(amount);
      if (Number.isNaN(amountPaise) || amountPaise <= 0) {
        throw new AppError('Commitment amount must be greater than 0.', 400);
      }
      commitment.amountPaise = amountPaise;
    }
    if (category !== undefined) {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        throw new AppError('Invalid commitment category.', 400);
      }
      commitment.category = category;
    }
    if (dueDayOfMonth !== undefined) {
      const dueDay = Number(dueDayOfMonth);
      if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
        throw new AppError('Due day of month must be an integer between 1 and 31.', 400);
      }
      commitment.dueDayOfMonth = dueDay;
    }
    if (active !== undefined) {
      commitment.active = Boolean(active);
    }

    await commitment.save();
    const profile = await computeFinancialProfile(req.userId);

    res.json({ success: true, profile });
  } catch (err) {
    next(err);
  }
});

router.delete('/commitments/:id', async (req, res, next) => {
  try {
    const deleted = await Commitment.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      throw new AppError('Commitment not found.', 404);
    }
    const profile = await computeFinancialProfile(req.userId);
    res.json({ success: true, deletedId: req.params.id, profile });
  } catch (err) {
    next(err);
  }
});

export default router;
