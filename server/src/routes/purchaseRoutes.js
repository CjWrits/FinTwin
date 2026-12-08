import crypto from 'node:crypto';
import express from 'express';
import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { Transaction } from '../models/Transaction.js';
import {
  computeFinancialProfile,
  serializeTransaction,
} from '../services/financialProfileService.js';
import { evaluatePurchase } from '../services/purchaseEvaluator.js';
import { toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

function validateProposal(body) {
  const { name, amount, category, description = '', month } = body || {};

  if (!name || String(name).trim().length < 2) {
    throw new AppError('Proposed purchase name must be at least 2 characters.', 400);
  }
  const amountPaise = toPaise(amount);
  if (Number.isNaN(amountPaise) || amountPaise <= 0) {
    throw new AppError('Purchase amount must be greater than 0.', 400);
  }
  if (!EXPENSE_CATEGORIES.includes(category)) {
    throw new AppError(
      `Category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`,
      400
    );
  }

  return {
    name: String(name).trim(),
    amountPaise,
    category,
    description: String(description || '').trim().slice(0, 240),
    month,
  };
}

/**
 * Evaluates a proposed purchase deterministically without mutating any balance.
 */
router.post('/evaluate', async (req, res, next) => {
  try {
    const proposal = validateProposal(req.body);
    const profile = await computeFinancialProfile(req.userId, proposal.month);
    const evaluation = evaluatePurchase(profile, proposal);

    res.json({
      success: true,
      evaluation,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Explicitly confirms a proposed purchase and records exactly ONE expense transaction.
 * Protected against double-clicks / duplicate confirmation via idempotencyKey.
 */
router.post('/confirm', async (req, res, next) => {
  try {
    const proposal = validateProposal(req.body);
    const rawKey = req.body?.idempotencyKey;
    const externalEventId =
      rawKey && String(rawKey).trim()
        ? `purchase:${String(rawKey).trim()}`
        : `purchase:${crypto.randomUUID()}`;

    const existing = await Transaction.findOne({
      userId: req.userId,
      externalEventId,
    });
    if (existing) {
      throw new AppError(
        'This purchase has already been confirmed and recorded.',
        409
      );
    }

    const descriptionText = proposal.description
      ? `${proposal.name} — ${proposal.description}`
      : proposal.name;

    const tx = await Transaction.create({
      userId: req.userId,
      type: 'expense',
      category: proposal.category,
      amountPaise: proposal.amountPaise,
      date: new Date(),
      description: descriptionText.slice(0, 240),
      source: 'purchase_simulator',
      externalEventId,
    });

    const profile = await computeFinancialProfile(req.userId);
    res.status(201).json({
      success: true,
      message: 'Purchase confirmed and recorded as an expense.',
      transaction: serializeTransaction(tx),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
