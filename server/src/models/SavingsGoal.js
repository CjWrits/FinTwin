import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema(
  {
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'Contribution amountPaise must be a positive integer',
      },
    },
    date: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    clientRequestId: {
      type: String,
      trim: true,
      maxlength: 120,
    },
  },
  { _id: true }
);

const savingsGoalSchema = new mongoose.Schema(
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
    targetAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'targetAmountPaise must be an integer',
      },
    },
    currentAmountPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'currentAmountPaise must be an integer',
      },
    },
    targetDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    contributions: {
      type: [contributionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

savingsGoalSchema.pre('save', function syncCurrentAmount(next) {
  if (Array.isArray(this.contributions)) {
    this.currentAmountPaise = this.contributions.reduce(
      (sum, item) => sum + (item.amountPaise || 0),
      0
    );
  }
  next();
});

export const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
