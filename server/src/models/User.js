import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    monthlyIncomePaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'monthlyIncomePaise must be an integer',
      },
    },
    openingBalancePaise: {
      type: Number,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'openingBalancePaise must be an integer',
      },
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR'],
    },
    isDemoUser: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
