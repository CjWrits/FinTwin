import bcrypt from 'bcryptjs';
import { Budget } from '../models/Budget.js';
import { Commitment } from '../models/Commitment.js';
import { SavingsGoal } from '../models/SavingsGoal.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { getCurrentMonthKey } from '../utils/money.js';

export const DEMO_ACCOUNT = {
  name: 'Aarav Sharma (Demo)',
  email: 'demo@fintwin.app',
  password: process.env.DEMO_ACCOUNT_PASSWORD || 'DemoPass@123',
};

function monthsAgoDate(monthsAgo, dayOfMonth) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() - monthsAgo;
  const maxDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const safeDay = Math.min(dayOfMonth, maxDay, monthsAgo === 0 ? now.getUTCDate() : maxDay);
  return new Date(Date.UTC(year, month, Math.max(1, safeDay), 10, 0, 0));
}

function monthKeyOffset(monthsAgo) {
  const d = new Date();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - monthsAgo, 1));
  return getCurrentMonthKey(target);
}

/**
 * Resets a single user's financial data to a consistent, realistic demo dataset
 * without touching any other user's records.
 */
export async function resetUserToDemoData(userId) {
  await Promise.all([
    Transaction.deleteMany({ userId }),
    Budget.deleteMany({ userId }),
    SavingsGoal.deleteMany({ userId }),
    Commitment.deleteMany({ userId }),
  ]);

  await User.findByIdAndUpdate(userId, {
    openingBalancePaise: 1000000, // ₹10,000.00
    monthlyIncomePaise: 5000000, // ₹50,000.00
  });

  const transactions = [
    // 2 months ago
    {
      userId,
      type: 'income',
      category: 'Salary',
      amountPaise: 5000000,
      date: monthsAgoDate(2, 1),
      description: 'Monthly Stipend & Internship Salary',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Bills',
      amountPaise: 1650000,
      date: monthsAgoDate(2, 4),
      description: 'Hostel Rent & Electricity Bill',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Food',
      amountPaise: 650000,
      date: monthsAgoDate(2, 10),
      description: 'Mess Plan & Groceries',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Travel',
      amountPaise: 350000,
      date: monthsAgoDate(2, 14),
      description: 'Metro Card & Weekend Bus Ticket',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Shopping',
      amountPaise: 550000,
      date: monthsAgoDate(2, 18),
      description: 'Backpack & Casual Apparel',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Education',
      amountPaise: 400000,
      date: monthsAgoDate(2, 22),
      description: 'Cloud Lab Subscription & Exam Fee',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Entertainment',
      amountPaise: 250000,
      date: monthsAgoDate(2, 25),
      description: 'Cinema & Music Streaming',
      source: 'demo_seed',
    },

    // 1 month ago
    {
      userId,
      type: 'income',
      category: 'Salary',
      amountPaise: 5000000,
      date: monthsAgoDate(1, 1),
      description: 'Monthly Stipend & Internship Salary',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'income',
      category: 'Freelance',
      amountPaise: 600000,
      date: monthsAgoDate(1, 16),
      description: 'UI Prototype Freelance Project',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Bills',
      amountPaise: 1680000,
      date: monthsAgoDate(1, 4),
      description: 'Hostel Rent, Wi-Fi & Mobile Plan',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Food',
      amountPaise: 690000,
      date: monthsAgoDate(1, 9),
      description: 'Groceries, Cafe & Mess Dining',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Travel',
      amountPaise: 320000,
      date: monthsAgoDate(1, 13),
      description: 'Daily Commute & Cab Rides',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Shopping',
      amountPaise: 610000,
      date: monthsAgoDate(1, 19),
      description: 'Wireless Keyboard & Desk Lamp',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Healthcare',
      amountPaise: 240000,
      date: monthsAgoDate(1, 21),
      description: 'Dental Checkup & Medicines',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Education',
      amountPaise: 380000,
      date: monthsAgoDate(1, 24),
      description: 'Reference Textbooks',
      source: 'demo_seed',
    },

    // Current month
    {
      userId,
      type: 'income',
      category: 'Salary',
      amountPaise: 5000000,
      date: monthsAgoDate(0, 1),
      description: 'Monthly Stipend & Internship Salary',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'income',
      category: 'Freelance',
      amountPaise: 400000,
      date: monthsAgoDate(0, 6),
      description: 'API Integration Consulting',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Bills',
      amountPaise: 1600000,
      date: monthsAgoDate(0, 2),
      description: 'Hostel Rent & Fiber Broadband',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Food',
      amountPaise: 560000,
      date: monthsAgoDate(0, 4),
      description: 'Monthly Groceries & Tiffin Service',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Travel',
      amountPaise: 280000,
      date: monthsAgoDate(0, 5),
      description: 'Metro Pass & Fuel',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Shopping',
      amountPaise: 740000,
      date: monthsAgoDate(0, 6),
      description: 'Winter Jacket & Headphones',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Education',
      amountPaise: 350000,
      date: monthsAgoDate(0, 7),
      description: 'Certification Prep Material',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Entertainment',
      amountPaise: 220000,
      date: monthsAgoDate(0, 7),
      description: 'Weekend Outing & OTT Subscriptions',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Healthcare',
      amountPaise: 110000,
      date: monthsAgoDate(0, 8),
      description: 'Pharmacy & Vitamins',
      source: 'demo_seed',
    },
    {
      userId,
      type: 'expense',
      category: 'Other',
      amountPaise: 150000,
      date: monthsAgoDate(0, 8),
      description: 'Stationery & Miscellaneous',
      source: 'demo_seed',
    },
  ];

  const currentMonth = monthKeyOffset(0);
  const budgets = [
    { userId, month: currentMonth, category: 'Bills', limitPaise: 1700000 },
    { userId, month: currentMonth, category: 'Food', limitPaise: 800000 },
    { userId, month: currentMonth, category: 'Shopping', limitPaise: 800000 },
    { userId, month: currentMonth, category: 'Travel', limitPaise: 500000 },
    { userId, month: currentMonth, category: 'Education', limitPaise: 600000 },
    { userId, month: currentMonth, category: 'Entertainment', limitPaise: 350000 },
    { userId, month: currentMonth, category: 'Healthcare', limitPaise: 250000 },
  ];

  const goals = [
    {
      userId,
      title: 'Emergency Reserve Fund',
      targetAmountPaise: 6000000, // ₹60,000
      currentAmountPaise: 2850000, // ₹28,500
      targetDate: new Date(Date.UTC(new Date().getUTCFullYear() + 1, 5, 30)),
      notes: '3-month essential living reserve',
      contributions: [
        {
          amountPaise: 1850000,
          date: monthsAgoDate(2, 20),
          note: 'Initial reserve transfer',
        },
        {
          amountPaise: 1000000,
          date: monthsAgoDate(1, 20),
          note: 'Monthly savings contribution',
        },
      ],
    },
    {
      userId,
      title: 'Workstation Laptop Upgrade',
      targetAmountPaise: 4500000, // ₹45,000
      currentAmountPaise: 1500000, // ₹15,000
      targetDate: new Date(Date.UTC(new Date().getUTCFullYear() + 1, 2, 15)),
      notes: 'For final year project & ML workloads',
      contributions: [
        {
          amountPaise: 1000000,
          date: monthsAgoDate(1, 22),
          note: 'Freelance earnings allocation',
        },
        {
          amountPaise: 500000,
          date: monthsAgoDate(0, 6),
          note: 'Current month savings',
        },
      ],
    },
  ];

  const commitments = [
    {
      userId,
      title: 'Hostel / PG Rent Reserve',
      amountPaise: 900000, // ₹9,000
      category: 'Bills',
      dueDayOfMonth: 5,
      active: true,
    },
    {
      userId,
      title: 'Education Loan EMI',
      amountPaise: 300000, // ₹3,000
      category: 'Education',
      dueDayOfMonth: 10,
      active: true,
    },
  ];

  await Promise.all([
    Transaction.insertMany(transactions),
    Budget.insertMany(budgets),
    SavingsGoal.insertMany(goals),
    Commitment.insertMany(commitments),
  ]);
}

/**
 * Ensures the demo user exists (without overwriting user edits if already seeded).
 */
export async function ensureDemoUserExists() {
  let demoUser = await User.findOne({ email: DEMO_ACCOUNT.email });
  if (!demoUser) {
    const passwordHash = await bcrypt.hash(DEMO_ACCOUNT.password, 10);
    demoUser = await User.create({
      name: DEMO_ACCOUNT.name,
      email: DEMO_ACCOUNT.email,
      passwordHash,
      monthlyIncomePaise: 5000000,
      openingBalancePaise: 1000000,
      isDemoUser: true,
    });
    await resetUserToDemoData(demoUser._id);
  }
  return demoUser;
}
