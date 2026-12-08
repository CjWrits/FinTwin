import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { SavingsGoal } from '../models/SavingsGoal.js';
import {
  computeFinancialProfile,
  serializeGoal,
} from '../services/financialProfileService.js';
import { toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const profile = await computeFinancialProfile(req.userId);
    res.json({
      success: true,
      savingsGoals: profile.savingsGoals,
      summary: profile.summary,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      title,
      targetAmount,
      initialAmount = 0,
      targetDate = null,
      notes = '',
    } = req.body || {};

    if (!title || String(title).trim().length < 2) {
      throw new AppError('Goal title must be at least 2 characters.', 400);
    }

    const targetAmountPaise = toPaise(targetAmount);
    if (Number.isNaN(targetAmountPaise) || targetAmountPaise < 0) {
      throw new AppError('Target amount must be a non-negative number.', 400);
    }

    const initialPaise = toPaise(initialAmount);
    if (Number.isNaN(initialPaise) || initialPaise < 0) {
      throw new AppError('Initial savings amount must be a non-negative number.', 400);
    }

    let parsedDate = null;
    if (targetDate) {
      parsedDate = new Date(targetDate);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new AppError('Invalid target date.', 400);
      }
    }

    const contributions =
      initialPaise > 0
        ? [
            {
              amountPaise: initialPaise,
              date: new Date(),
              note: 'Initial goal allocation',
            },
          ]
        : [];

    const goal = await SavingsGoal.create({
      userId: req.userId,
      title: String(title).trim(),
      targetAmountPaise,
      currentAmountPaise: initialPaise,
      targetDate: parsedDate,
      notes: String(notes || '').trim(),
      contributions,
    });

    const profile = await computeFinancialProfile(req.userId);
    res.status(201).json({
      success: true,
      goal: serializeGoal(goal),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!goal) {
      throw new AppError('Savings goal not found.', 404);
    }

    const { title, targetAmount, targetDate, notes } = req.body || {};
    if (title !== undefined) {
      if (String(title).trim().length < 2) {
        throw new AppError('Goal title must be at least 2 characters.', 400);
      }
      goal.title = String(title).trim();
    }
    if (targetAmount !== undefined) {
      const targetAmountPaise = toPaise(targetAmount);
      if (Number.isNaN(targetAmountPaise) || targetAmountPaise < 0) {
        throw new AppError('Target amount must be a non-negative number.', 400);
      }
      goal.targetAmountPaise = targetAmountPaise;
    }
    if (targetDate !== undefined) {
      if (!targetDate) {
        goal.targetDate = null;
      } else {
        const parsed = new Date(targetDate);
        if (Number.isNaN(parsed.getTime())) {
          throw new AppError('Invalid target date.', 400);
        }
        goal.targetDate = parsed;
      }
    }
    if (notes !== undefined) {
      goal.notes = String(notes).trim();
    }

    await goal.save();
    const profile = await computeFinancialProfile(req.userId);

    res.json({
      success: true,
      goal: serializeGoal(goal),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/contribute', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!goal) {
      throw new AppError('Savings goal not found.', 404);
    }

    const { amount, note = '', date, clientRequestId } = req.body || {};
    const amountPaise = toPaise(amount);
    if (Number.isNaN(amountPaise) || amountPaise <= 0) {
      throw new AppError('Contribution amount must be greater than 0.', 400);
    }

    // Prevent duplicate submission of the same contribution event
    if (clientRequestId) {
      const duplicate = goal.contributions.some(
        (c) => c.clientRequestId && c.clientRequestId === String(clientRequestId)
      );
      if (duplicate) {
        throw new AppError('Duplicate contribution request ignored.', 409);
      }
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid contribution date.', 400);
    }

    goal.contributions.push({
      amountPaise,
      date: parsedDate,
      note: String(note || '').trim() || 'Savings contribution',
      ...(clientRequestId ? { clientRequestId: String(clientRequestId) } : {}),
    });

    await goal.save();
    const profile = await computeFinancialProfile(req.userId);

    res.status(201).json({
      success: true,
      goal: serializeGoal(goal),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      throw new AppError('Savings goal not found.', 404);
    }

    const profile = await computeFinancialProfile(req.userId);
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
