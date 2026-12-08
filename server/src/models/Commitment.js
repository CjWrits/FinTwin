import mongoose from 'mongoose';
import { EXPENSE_CATEGORIES } from '../config/constants.js';

const commitmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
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
    category: {
      type: String,
      required: true,
      enum: EXPENSE_CATEGORIES,
      default: 'Bills',
    },
    dueDayOfMonth: {
      type: Number,
      default: 5,
      min: 1,
      max: 31,
      validate: {
        validator: Number.isInteger,
        message: 'dueDayOfMonth must be an integer between 1 and 31',
      },
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Commitment = mongoose.model('Commitment', commitmentSchema);
