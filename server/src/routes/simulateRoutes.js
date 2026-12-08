import crypto from 'node:crypto';
import express from 'express';
import {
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
import { toPaise } from '../utils/money.js';

const router = express.Router();
router.use(requireAuth);

const SAMPLE_EVENTS = [
  { type: 'expense', category: 'Food', amount: 245, description: '[Simulated] Campus Cafe & Lunch' },
  { type: 'expense', category: 'Travel', amount: 180, description: '[Simulated] Metro Smart Card Top-up' },
  { type: 'expense', category: 'Shopping', amount: 699, description: '[Simulated] Online Books & Supplies' },
  { type: 'expense', category: 'Entertainment', amount: 299, description: '[Simulated] Digital Streaming Renewal' },
  { type: 'expense', category: 'Bills', amount: 499, description: '[Simulated] Mobile Data Recharge' },
  { type: 'expense', category: 'Healthcare', amount: 340, description: '[Simulated] Local Pharmacy Order' },
  { type: 'income', category: 'Refund', amount: 320, description: '[Simulated] Merchant Cashback Credit' },
  { type: 'income', category: 'Freelance', amount: 1500, description: '[Simulated] Micro-task Payout' },
];

/**
 * Simulated Financial Data Source ingestion endpoint.
 * Strictly validates payload and prevents duplicate event processing via externalEventId.
 */
router.post('/transaction', async (req, res, next) => {
  try {
    const body = req.body || {};
    let eventId = body.eventId !== undefined ? String(body.eventId).trim() : '';
    let { type, category, amount, date, description } = body;

    if (body.autoGenerate === true && type === undefined && amount === undefined) {
      const sample = SAMPLE_EVENTS[Math.floor(Math.random() * SAMPLE_EVENTS.length)];
      type = sample.type;
      category = sample.category;
      amount = sample.amount;
      description = sample.description;
      date = new Date().toISOString();
      if (!eventId) {
        eventId = `sim_${crypto.randomUUID()}`;
      }
    }

    if (!eventId) {
      throw new AppError('Simulated event requires a non-empty eventId.', 400);
    }

    if (!TRANSACTION_TYPES.includes(type)) {
      throw new AppError('Invalid transaction type. Must be "income" or "expense".', 400);
    }

    const allowedCats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!allowedCats.includes(category)) {
      throw new AppError(
        `Invalid category "${category}" for ${type}. Allowed: ${allowedCats.join(', ')}`,
        400
      );
    }

    const amountPaise = toPaise(amount);
    if (Number.isNaN(amountPaise) || amountPaise <= 0) {
      throw new AppError('Simulated transaction amount must be greater than 0.', 400);
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid event date.', 400);
    }

    const duplicate = await Transaction.findOne({
      userId: req.userId,
      externalEventId: eventId,
    });
    if (duplicate) {
      throw new AppError(
        `Duplicate simulated event rejected (eventId: ${eventId}).`,
        409
      );
    }

    const tx = await Transaction.create({
      userId: req.userId,
      type,
      category,
      amountPaise,
      date: parsedDate,
      description: String(description || '[Simulated Financial Event]').trim().slice(0, 240),
      source: 'simulated',
      externalEventId: eventId,
    });

    const profile = await computeFinancialProfile(req.userId);
    res.status(201).json({
      success: true,
      message: 'Simulated transaction ingested and financial profile updated.',
      simulatedEventId: eventId,
      transaction: serializeTransaction(tx),
      profile,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
