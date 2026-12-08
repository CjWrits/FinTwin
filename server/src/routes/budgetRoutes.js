import express from 'express';
import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Budget } from '../models/Budget.js';
import { computeFinancialProfile } from '../services/financialProfileService.js';
import { getCurrentMonthKey, getMonthDateRange, toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const month = req.query.month || getCurrentMonthKey();
    if (!getMonthDateRange(month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
    }
    const profile = await computeFinancialProfile(req.userId, month);
    res.json({
      success: true,
      month: profile.month,
      budgets: profile.budgets,
      summary: profile.summary,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { month = getCurrentMonthKey(), category, limit } = req.body || {};
    if (!getMonthDateRange(month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
    }
    if (!EXPENSE_CATEGORIES.includes(category)) {
      throw new AppError('Invalid budget category.', 400);
    }
    const limitPaise = toPaise(limit);
    if (Number.isNaN(limitPaise) || limitPaise < 0) {
      throw new AppError('Budget limit must be a non-negative number.', 400);
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.userId, month, category },
      { $set: { limitPaise } },
      { new: true, upsert: true, runValidators: true }
    );

    const profile = await computeFinancialProfile(req.userId, month);
    const serialized = profile.budgets.find((b) => b.id === budget._id.toString());

    res.status(201).json({
      success: true,
      budget: serialized,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existing = await Budget.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!existing) {
      throw new AppError('Budget not found.', 404);
    }

    const { limit, category, month } = req.body || {};
    if (month !== undefined) {
      if (!getMonthDateRange(month)) {
        throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
      }
      existing.month = month;
    }
    if (category !== undefined) {
      if (!EXPENSE_CATEGORIES.includes(category)) {
        throw new AppError('Invalid budget category.', 400);
      }
      existing.category = category;
    }
    if (limit !== undefined) {
      const limitPaise = toPaise(limit);
      if (Number.isNaN(limitPaise) || limitPaise < 0) {
        throw new AppError('Budget limit must be a non-negative number.', 400);
      }
      existing.limitPaise = limitPaise;
    }

    await existing.save();
    const profile = await computeFinancialProfile(req.userId, existing.month);
    const serialized = profile.budgets.find((b) => b.id === existing._id.toString());

    res.json({
      success: true,
      budget: serialized,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      throw new AppError('Budget not found.', 404);
    }

    const profile = await computeFinancialProfile(req.userId, deleted.month);
    res.json({
      success: true,
      deletedId: req.params.id,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
