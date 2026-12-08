import express from 'express';
import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Transaction } from '../models/Transaction.js';
import {
  computeFinancialProfile,
  serializeTransaction,
} from '../services/financialProfileService.js';
import { getMonthDateRange, toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

function validateTransactionInput(body, isUpdate = false) {
  const { type, category, amount, date, description } = body || {};
  const result = {};

  if (!isUpdate || type !== undefined) {
    if (!TRANSACTION_TYPES.includes(type)) {
      throw new AppError('Transaction type must be "income" or "expense".', 400);
    }
    result.type = type;
  }

  if (!isUpdate || category !== undefined) {
    if (!ALL_CATEGORIES.includes(category)) {
      throw new AppError('Invalid transaction category.', 400);
    }
    const effectiveType = result.type || body.effectiveType;
    if (effectiveType === 'expense' && !EXPENSE_CATEGORIES.includes(category)) {
      throw new AppError(
        `Expense category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`,
        400
      );
    }
    if (effectiveType === 'income' && !INCOME_CATEGORIES.includes(category)) {
      throw new AppError(
        `Income category must be one of: ${INCOME_CATEGORIES.join(', ')}`,
        400
      );
    }
    result.category = category;
  }

  if (!isUpdate || amount !== undefined) {
    const amountPaise = toPaise(amount);
    if (Number.isNaN(amountPaise) || amountPaise <= 0) {
      throw new AppError('Amount must be greater than 0.', 400);
    }
    result.amountPaise = amountPaise;
  }

  if (!isUpdate || date !== undefined) {
    const parsed = date ? new Date(date) : new Date();
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError('Invalid transaction date.', 400);
    }
    result.date = parsed;
  }

  if (description !== undefined) {
    result.description = String(description).trim().slice(0, 240);
  }

  return result;
}

router.get('/', async (req, res, next) => {
  try {
    const { type, category, search, month, source } = req.query;
    const query = { userId: req.userId };

    if (type && TRANSACTION_TYPES.includes(type)) {
      query.type = type;
    }
    if (category && ALL_CATEGORIES.includes(category)) {
      query.category = category;
    }
    if (source) {
      query.source = source;
    }
    if (month) {
      const range = getMonthDateRange(month);
      if (!range) {
        throw new AppError('Invalid month format. Expected YYYY-MM.', 400);
      }
      query.date = { $gte: range.start, $lt: range.end };
    }
    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { description: { $regex: escaped, $options: 'i' } },
        { category: { $regex: escaped, $options: 'i' } },
      ];
    }

    const items = await Transaction.find(query)
      .sort({ date: -1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      transactions: items.map(serializeTransaction),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const validated = validateTransactionInput(req.body, false);
    const tx = await Transaction.create({
      userId: req.userId,
      ...validated,
      source: 'manual',
    });

    const profile = await computeFinancialProfile(req.userId);
    res.status(201).json({
      success: true,
      transaction: serializeTransaction(tx),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existing = await Transaction.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!existing) {
      throw new AppError('Transaction not found.', 404);
    }

    const validated = validateTransactionInput(
      { ...req.body, effectiveType: req.body?.type || existing.type },
      true
    );

    Object.assign(existing, validated);
    await existing.save();

    const profile = await computeFinancialProfile(req.userId);
    res.json({
      success: true,
      transaction: serializeTransaction(existing),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      throw new AppError('Transaction not found.', 404);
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
