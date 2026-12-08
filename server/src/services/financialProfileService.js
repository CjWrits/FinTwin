import { EXPENSE_CATEGORIES } from '../config/constants.js';
import { Budget } from '../models/Budget.js';
import { Commitment } from '../models/Commitment.js';
import { SavingsGoal } from '../models/SavingsGoal.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';
import { fromPaise, getCurrentMonthKey, getMonthDateRange } from '../utils/money.js';

function serializeTransaction(tx) {
  return {
    id: tx._id.toString(),
    type: tx.type,
    category: tx.category,
    amountPaise: tx.amountPaise,
    amount: fromPaise(tx.amountPaise),
    date: tx.date,
    description: tx.description,
    source: tx.source,
    externalEventId: tx.externalEventId || null,
    createdAt: tx.createdAt,
  };
}

function serializeGoal(goal) {
  const currentAmountPaise =
    Array.isArray(goal.contributions) && goal.contributions.length > 0
      ? goal.contributions.reduce((sum, c) => sum + (c.amountPaise || 0), 0)
      : goal.currentAmountPaise || 0;
  const targetAmountPaise = goal.targetAmountPaise || 0;
  const remainingPaise = Math.max(0, targetAmountPaise - currentAmountPaise);
  const progressPct =
    targetAmountPaise > 0
      ? Number(Math.min(100, (currentAmountPaise / targetAmountPaise) * 100).toFixed(1))
      : 0;

  return {
    id: goal._id.toString(),
    title: goal.title,
    targetAmountPaise,
    targetAmount: fromPaise(targetAmountPaise),
    currentAmountPaise,
    currentAmount: fromPaise(currentAmountPaise),
    remainingPaise,
    remainingAmount: fromPaise(remainingPaise),
    progressPct,
    targetDate: goal.targetDate,
    notes: goal.notes || '',
    contributions: (goal.contributions || [])
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((c) => ({
        id: c._id.toString(),
        amountPaise: c.amountPaise,
        amount: fromPaise(c.amountPaise),
        date: c.date,
        note: c.note || '',
      })),
    createdAt: goal.createdAt,
  };
}

/**
 * Computes the complete Dynamic Financial Profile for a single user
 * directly from authoritative MongoDB records using integer paise.
 */
export async function computeFinancialProfile(userId, requestedMonth = null) {
  const monthKey = getMonthDateRange(requestedMonth)?.monthKey || getCurrentMonthKey();
  const monthRange = getMonthDateRange(monthKey);

  const [user, transactions, budgets, goals, commitments] = await Promise.all([
    User.findById(userId).lean(),
    Transaction.find({ userId }).sort({ date: -1, createdAt: -1 }).lean(),
    Budget.find({ userId, month: monthKey }).sort({ category: 1 }).lean(),
    SavingsGoal.find({ userId }).sort({ createdAt: 1 }).lean(),
    Commitment.find({ userId }).sort({ dueDayOfMonth: 1, createdAt: 1 }).lean(),
  ]);

  if (!user) {
    return null;
  }

  let totalIncomePaise = 0;
  let totalExpensesPaise = 0;
  let monthlyIncomeActualPaise = 0;
  let monthlyExpensesPaise = 0;

  const monthlyCategoryTotals = {};
  const allTimeCategoryTotals = {};
  for (const cat of EXPENSE_CATEGORIES) {
    monthlyCategoryTotals[cat] = 0;
    allTimeCategoryTotals[cat] = 0;
  }

  const trendBuckets = new Map();

  for (const tx of transactions) {
    const txDate = new Date(tx.date);
    const txMonthKey = `${txDate.getUTCFullYear()}-${String(txDate.getUTCMonth() + 1).padStart(2, '0')}`;
    const inTargetMonth = txDate >= monthRange.start && txDate < monthRange.end;

    if (!trendBuckets.has(txMonthKey)) {
      trendBuckets.set(txMonthKey, { month: txMonthKey, incomePaise: 0, expensePaise: 0 });
    }
    const bucket = trendBuckets.get(txMonthKey);

    if (tx.type === 'income') {
      totalIncomePaise += tx.amountPaise;
      bucket.incomePaise += tx.amountPaise;
      if (inTargetMonth) {
        monthlyIncomeActualPaise += tx.amountPaise;
      }
    } else if (tx.type === 'expense') {
      totalExpensesPaise += tx.amountPaise;
      bucket.expensePaise += tx.amountPaise;
      allTimeCategoryTotals[tx.category] =
        (allTimeCategoryTotals[tx.category] || 0) + tx.amountPaise;
      if (inTargetMonth) {
        monthlyExpensesPaise += tx.amountPaise;
        monthlyCategoryTotals[tx.category] =
          (monthlyCategoryTotals[tx.category] || 0) + tx.amountPaise;
      }
    }
  }

  const openingBalancePaise = user.openingBalancePaise || 0;
  const availableBalancePaise =
    openingBalancePaise + totalIncomePaise - totalExpensesPaise;

  // Build monthly budgets with spent/remaining/status
  let totalAllocatedBudgetPaise = 0;
  const budgetMap = new Map();

  const budgetsSummary = budgets.map((b) => {
    const spentPaise = monthlyCategoryTotals[b.category] || 0;
    const remainingPaise = b.limitPaise - spentPaise;
    const utilizationPct =
      b.limitPaise > 0
        ? Number(((spentPaise / b.limitPaise) * 100).toFixed(1))
        : spentPaise > 0
          ? 100
          : 0;
    let status = 'ok';
    if (b.limitPaise === 0 && spentPaise > 0) {
      status = 'exceeded';
    } else if (spentPaise > b.limitPaise) {
      status = 'exceeded';
    } else if (utilizationPct >= 80) {
      status = 'warning';
    }

    totalAllocatedBudgetPaise += b.limitPaise;
    const entry = {
      id: b._id.toString(),
      month: b.month,
      category: b.category,
      limitPaise: b.limitPaise,
      limitAmount: fromPaise(b.limitPaise),
      spentPaise,
      spentAmount: fromPaise(spentPaise),
      remainingPaise,
      remainingAmount: fromPaise(remainingPaise),
      utilizationPct,
      status,
    };
    budgetMap.set(b.category, entry);
    return entry;
  });

  const remainingMonthlyBudgetPaise =
    totalAllocatedBudgetPaise - monthlyExpensesPaise;

  // Savings goals aggregation
  const serializedGoals = goals.map(serializeGoal);
  const totalSavedPaise = serializedGoals.reduce(
    (sum, g) => sum + g.currentAmountPaise,
    0
  );
  const totalSavingsTargetPaise = serializedGoals.reduce(
    (sum, g) => sum + g.targetAmountPaise,
    0
  );
  const savingsProgressPct =
    totalSavingsTargetPaise > 0
      ? Number(
          Math.min(100, (totalSavedPaise / totalSavingsTargetPaise) * 100).toFixed(1)
        )
      : 0;

  // Active recurring commitments
  const serializedCommitments = commitments.map((c) => ({
    id: c._id.toString(),
    title: c.title,
    amountPaise: c.amountPaise,
    amount: fromPaise(c.amountPaise),
    category: c.category,
    dueDayOfMonth: c.dueDayOfMonth,
    active: c.active,
  }));
  const activeCommitmentsPaise = serializedCommitments
    .filter((c) => c.active)
    .reduce((sum, c) => sum + c.amountPaise, 0);

  // Category spending arrays for charts & cards
  const spendingByCategory = Object.entries(monthlyCategoryTotals)
    .map(([category, amountPaise]) => ({
      category,
      amountPaise,
      amount: fromPaise(amountPaise),
      allTimePaise: allTimeCategoryTotals[category] || 0,
      allTimeAmount: fromPaise(allTimeCategoryTotals[category] || 0),
    }))
    .filter((item) => item.amountPaise > 0 || item.allTimePaise > 0)
    .sort((a, b) => b.amountPaise - a.amountPaise || b.allTimePaise - a.allTimePaise);

  // Ensure last 6 months trend (sorted chronologically)
  const monthlyTrend = Array.from(trendBuckets.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6)
    .map((m) => ({
      month: m.month,
      incomePaise: m.incomePaise,
      income: fromPaise(m.incomePaise),
      expensePaise: m.expensePaise,
      expense: fromPaise(m.expensePaise),
      netPaise: m.incomePaise - m.expensePaise,
      net: fromPaise(m.incomePaise - m.expensePaise),
    }));

  return {
    month: monthKey,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      monthlyIncomePaise: user.monthlyIncomePaise || 0,
      monthlyIncome: fromPaise(user.monthlyIncomePaise || 0),
      openingBalancePaise,
      openingBalance: fromPaise(openingBalancePaise),
      currency: user.currency || 'INR',
      isDemoUser: Boolean(user.isDemoUser),
    },
    summary: {
      openingBalancePaise,
      openingBalance: fromPaise(openingBalancePaise),
      totalIncomePaise,
      totalIncome: fromPaise(totalIncomePaise),
      totalExpensesPaise,
      totalExpenses: fromPaise(totalExpensesPaise),
      availableBalancePaise,
      availableBalance: fromPaise(availableBalancePaise),
      monthlyIncomeActualPaise,
      monthlyIncomeActual: fromPaise(monthlyIncomeActualPaise),
      monthlyExpensesPaise,
      monthlyExpenses: fromPaise(monthlyExpensesPaise),
      totalAllocatedBudgetPaise,
      totalAllocatedBudget: fromPaise(totalAllocatedBudgetPaise),
      remainingMonthlyBudgetPaise,
      remainingMonthlyBudget: fromPaise(remainingMonthlyBudgetPaise),
      hasBudgets: budgetsSummary.length > 0,
      totalSavedPaise,
      totalSaved: fromPaise(totalSavedPaise),
      totalSavingsTargetPaise,
      totalSavingsTarget: fromPaise(totalSavingsTargetPaise),
      savingsProgressPct,
      activeCommitmentsPaise,
      activeCommitments: fromPaise(activeCommitmentsPaise),
      transactionCount: transactions.length,
    },
    spendingByCategory,
    monthlyCategoryTotals,
    budgets: budgetsSummary,
    budgetByCategory: Object.fromEntries(budgetMap.entries()),
    savingsGoals: serializedGoals,
    commitments: serializedCommitments,
    monthlyTrend,
    recentTransactions: transactions.slice(0, 8).map(serializeTransaction),
  };
}

export { serializeTransaction, serializeGoal };
