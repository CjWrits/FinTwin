import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  CopyCheck,
  PiggyBank,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatShortDate } from '../utils/format.js';

const CHART_COLORS = [
  '#2563eb',
  '#059669',
  '#0284c7',
  '#d97706',
  '#7c3aed',
  '#dc2626',
  '#0d9488',
  '#475569',
];

const SOURCE_LABELS = {
  manual: { text: 'Manual', cls: 'bg-slate-100 text-slate-700' },
  simulated: { text: 'Simulated Feed', cls: 'bg-blue-50 text-blue-700' },
  purchase_simulator: {
    text: 'Purchase Sim',
    cls: 'bg-emerald-50 text-emerald-700',
  },
  demo_seed: { text: 'Demo Seed', cls: 'bg-slate-100 text-slate-600' },
};

export default function DashboardPage() {
  const { profile, setProfile, refreshProfile } = useAuth();
  const [simulating, setSimulating] = useState(false);
  const [lastSimEvent, setLastSimEvent] = useState(null);
  const [simStatus, setSimStatus] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  if (!profile) return null;

  const {
    summary,
    spendingByCategory,
    budgets,
    monthlyTrend,
    recentTransactions,
    month,
  } = profile;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSimulateTransaction = async () => {
    setSimulating(true);
    setSimStatus(null);
    try {
      const eventId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const sampleTemplates = [
        { type: 'expense', category: 'Food', amount: 285, description: '[Simulated] Lunch & Coffee' },
        { type: 'expense', category: 'Travel', amount: 165, description: '[Simulated] Metro & Auto Fare' },
        { type: 'expense', category: 'Shopping', amount: 540, description: '[Simulated] Campus Bookstore' },
        { type: 'expense', category: 'Bills', amount: 399, description: '[Simulated] Mobile Data Add-on' },
        { type: 'income', category: 'Refund', amount: 250, description: '[Simulated] UPI Cashback Credit' },
      ];
      const chosen =
        sampleTemplates[Math.floor(Math.random() * sampleTemplates.length)];

      const payload = {
        eventId,
        ...chosen,
        date: new Date().toISOString(),
      };

      const data = await api.simulateTransaction(payload);
      setProfile(data.profile);
      setLastSimEvent(payload);
      setSimStatus({
        type: 'success',
        message: `Ingested simulated ${chosen.type} (${chosen.category}: ${formatCurrency(chosen.amount)}) — Event ID: ${eventId}`,
      });
    } catch (err) {
      setSimStatus({ type: 'error', message: err.message });
    } finally {
      setSimulating(false);
    }
  };

  const handleTestDuplicateEvent = async () => {
    if (!lastSimEvent) return;
    setSimulating(true);
    setSimStatus(null);
    try {
      await api.simulateTransaction(lastSimEvent);
    } catch (err) {
      setSimStatus({
        type: 'info',
        message: `Duplicate Guard Active (HTTP ${err.status || 409}): ${err.message}`,
      });
    } finally {
      setSimulating(false);
    }
  };

  const monthlyCategoryChartData = spendingByCategory
    .filter((c) => c.amount > 0)
    .map((c) => ({ name: c.category, amount: c.amount }));

  const budgetChartData = budgets.map((b) => ({
    category: b.category,
    Allocated: b.limitAmount,
    Spent: b.spentAmount,
  }));

  const incomeVsExpenseData = [
    { name: 'Total Income', amount: summary.totalIncome, fill: '#059669' },
    { name: 'Total Expenses', amount: summary.totalExpenses, fill: '#dc2626' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Financial Digital Twin Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Live computed profile for <span className="font-medium">{month}</span> — all figures derived from stored records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Recalculate
          </button>
          <Link
            to="/simulator"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <BrainCircuit className="w-4 h-4" />
            Evaluate a Purchase
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Available Balance</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              summary.availableBalance < 0 ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {formatCurrency(summary.availableBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Opening {formatCurrency(summary.openingBalance)} + Net
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Total Income</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatCurrency(summary.totalIncome)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            This month: {formatCurrency(summary.monthlyIncomeActual)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Total Expenses</span>
            <ArrowDownRight className="w-4 h-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-700">
            {formatCurrency(summary.totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            This month: {formatCurrency(summary.monthlyExpenses)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Remaining Budget</span>
            <Activity className="w-4 h-4 text-blue-600" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              summary.remainingMonthlyBudget < 0 ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {summary.hasBudgets
              ? formatCurrency(summary.remainingMonthlyBudget)
              : 'No Budgets'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.hasBudgets
              ? `of ${formatCurrency(summary.totalAllocatedBudget)} allocated`
              : 'Configure category limits'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wide">
            <span>Total Savings</span>
            <PiggyBank className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(summary.totalSaved)}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Goal Progress</span>
              <span className="font-semibold">{summary.savingsProgressPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${Math.min(100, summary.savingsProgressPct)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Financial Data Source Banner */}
      <div className="bg-white p-5 rounded-xl border border-blue-200 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded-full bg-blue-100 text-blue-800">
                Simulated Financial Data Source
              </span>
              <span className="text-xs text-slate-500">
                API Ingestion &amp; Idempotency Demo (Not a real bank feed)
              </span>
            </div>
            <p className="text-sm text-slate-700 mt-1.5">
              Generates a sample transaction event with a unique <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">eventId</code>, validates it on the backend, prevents duplicate ingestion, and recalculates your Digital Twin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSimulateTransaction}
              disabled={simulating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              <Activity className="w-4 h-4" />
              {simulating ? 'Ingesting...' : 'Simulate New Transaction'}
            </button>
            {lastSimEvent && (
              <button
                type="button"
                onClick={handleTestDuplicateEvent}
                disabled={simulating}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
              >
                <CopyCheck className="w-4 h-4" />
                Replay Same Event ID
              </button>
            )}
          </div>
        </div>

        {simStatus && (
          <div
            className={`mt-3 p-3 rounded-lg text-sm flex items-start gap-2 ${
              simStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : simStatus.type === 'info'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {simStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{simStatus.message}</span>
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spending Trend */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Income vs. Spending Trend
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Chronological comparison across stored months
          </p>
          {monthlyTrend.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No monthly transaction data recorded yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Category-wise Spending */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Spending by Category ({month})
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Current month expense distribution
          </p>
          {monthlyCategoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No expenses recorded for {month} yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={monthlyCategoryChartData}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={({ name, percent }) =>
                      `${name} (${Math.round(percent * 100)}%)`
                    }
                  >
                    {monthlyCategoryChartData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Budget Utilization */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-slate-900">
              Budget Utilization ({month})
            </h2>
            <Link to="/budgets" className="text-xs font-medium text-blue-600 hover:underline">
              Manage Budgets
            </Link>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Allocated limit vs. actual category spending
          </p>
          {budgetChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No monthly budgets configured yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Legend />
                  <Bar dataKey="Allocated" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Spent" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Income vs Expenses Total */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Cumulative Income vs. Expenses
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            All-time inflows and outflows across {summary.transactionCount} transactions
          </p>
          {summary.transactionCount === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              Add transactions to view cumulative summary.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incomeVsExpenseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                    {incomeVsExpenseData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recent Transactions
            </h2>
            <p className="text-xs text-slate-500">
              Latest activity impacting your Digital Twin balance
            </p>
          </div>
          <Link
            to="/transactions"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View All &amp; Manage
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No transactions yet. Add one on the Transactions page or click &ldquo;Simulate New Transaction&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((tx) => {
                  const badge = SOURCE_LABELS[tx.source] || SOURCE_LABELS.manual;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                        {formatShortDate(tx.date)}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {tx.description || tx.category}
                      </td>
                      <td className="px-5 py-3 text-slate-600">{tx.category}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${badge.cls}`}
                        >
                          {badge.text}
                        </span>
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-semibold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
