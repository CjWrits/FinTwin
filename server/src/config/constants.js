export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Entertainment',
  'Bills',
  'Healthcare',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Allowance',
  'Investment',
  'Refund',
  'Other',
];

export const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

export const TRANSACTION_TYPES = ['income', 'expense'];

export const TRANSACTION_SOURCES = [
  'manual',
  'simulated',
  'purchase_simulator',
  'demo_seed',
];
