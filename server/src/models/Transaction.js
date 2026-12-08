import mongoose from 'mongoose';
import {
  ALL_CATEGORIES,
  TRANSACTION_SOURCES,
  TRANSACTION_TYPES,
} from '../config/constants.js';

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: TRANSACTION_TYPES,
    },
    category: {
      type: String,
      required: true,
      enum: ALL_CATEGORIES,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'amountPaise must be a positive integer',
      },
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    source: {
      type: String,
      enum: TRANSACTION_SOURCES,
      default: 'manual',
    },
    externalEventId: {
      type: String,
      trim: true,
      maxlength: 120,
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1, date: -1 });
transactionSchema.index(
  { userId: 1, externalEventId: 1 },
  {
    unique: true,
    partialFilterExpression: { externalEventId: { $type: 'string' } },
  }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
