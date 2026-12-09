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
  Radar,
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
import HoloCard from '../components/HoloCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatShortDate } from '../utils/format.js';

const CHART_COLORS = [
  '#22d3ee',
  '#34d399',
  '#a78bfa',
  '#fbbf24',
  '#38bdf8',
  '#fb7185',
  '#2dd4bf',
  '#818cf8',
];

const SOURCE_LABELS = {
  manual: {
    text: 'Manual',
    cls: 'bg-slate-800/80 text-slate-300 border border-slate-700',
  },
  simulated: {
    text: 'Telemetry Sim',
    cls: 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/35',
  },
  purchase_simulator: {
    text: 'Purchase Oracle',
    cls: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35',
  },
  demo_seed: {
    text: 'Baseline Seed',
    cls: 'bg-violet-500/15 text-violet-300 border border-violet-400/35',
  },
};

function HoloTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[#060f24]/95 border border-cyan-400/45 rounded-xl px-3.5 py-2.5 shadow-[0_0_24px_rgba(34,211,238,0.28)] backdrop-blur-md">
      {label && (
        <p className="font-mono-tech text-[11px] uppercase tracking-wider text-cyan-300 mb-1">
          {label}
        </p>
      )}
      {payload.map((entry, idx) => (
        <p key={idx} className="text-xs font-medium text-slate-100 flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill || '#22d3ee' }}
          />
          <span className="text-slate-300">{entry.name}:</span>
          <span className="font-mono-tech font-semibold text-cyan-200">
            {formatCurrency(entry.value)}
          </span>
        </p>
      ))}
    </div>
  );
}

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
    { name: 'Total Income', amount: summary.totalIncome, fill: '#34d399' },
    { name: 'Total Expenses', amount: summary.totalExpenses, fill: '#fb7185' },
  ];

  const budgetUsedPct =
    summary.totalAllocatedBudget > 0
      ? Math.min(100, Math.round((summary.monthlyExpenses / summary.totalAllocatedBudget) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Command Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-400">
            Telemetry Cycle // {month}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 tracking-wide mt-0.5">
            Financial Digital Twin <span className="text-cyan-400">Command Deck</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time holographic projection computed strictly from persistent MongoDB ledger records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-cyan-400/35 bg-cyan-950/30 text-xs font-mono-tech uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/20 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Recalculate
          </button>
          <Link
            to="/simulator"
            className="cyber-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
          >
            <BrainCircuit className="w-4 h-4" />
            Launch Purchase Oracle
          </Link>
        </div>
      </div>

      {/* Holographic Core Telemetry Banner with 24/7 3D Gyroscope */}
      <HoloCard sweep className="p-5 sm:p-6 holo-laser-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 3D Gyroscope Hologram Projection Orb */}
          <div className="lg:col-span-4 flex items-center gap-5">
            <div
              className="relative w-32 h-32 shrink-0 flex items-center justify-center animate-holo-float"
              style={{ perspective: '600px' }}
            >
              {/* Upward holographic projector light cone */}
              <div
                aria-hidden="true"
                className="absolute -bottom-2 w-24 h-24 rounded-full blur-xl opacity-45 bg-cyan-400/35 pointer-events-none"
              />
              {/* 3D tilted rotating gyro rings */}
              <span className="absolute inset-0 rounded-full border-2 border-cyan-400/65 animate-gyro-a shadow-[0_0_14px_rgba(34,211,238,0.4)]" />
              <span className="absolute inset-1 rounded-full border-2 border-emerald-400/55 animate-gyro-b" />
              {/* Rotating radar sweep */}
              <span
                className="absolute inset-2 rounded-full animate-radar-sweep pointer-events-none"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(34,211,238,0.38) 0deg, transparent 55deg, transparent 360deg)',
                }}
              />
              <svg className="w-28 h-28 -rotate-90 relative z-10" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="rgba(34,211,238,0.16)"
                  strokeWidth="6"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((Math.min(100, budgetUsedPct) / 100) * 301.6)} 301.6`}
                  style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.85))' }}
                />
              </svg>
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
                <span className="font-display text-lg font-bold text-cyan-100">
                  {summary.hasBudgets ? `${budgetUsedPct}%` : 'LIVE'}
                </span>
                <span className="font-mono-tech text-[9px] uppercase tracking-widest text-cyan-300">
                  {summary.hasBudgets ? 'Budget Load' : 'Active'}
                </span>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech uppercase tracking-widest bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Hologram Synchronized
              </span>
              <h2 className="font-display text-lg font-bold text-white mt-2">
                {formatCurrency(summary.availableBalance)}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Net Liquid Reserve across {summary.transactionCount} stored events
              </p>
            </div>
          </div>

          {/* Telemetry Matrix */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-cyan-500/20">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Commitments
              </p>
              <p className="font-display text-base font-bold text-amber-300 mt-1">
                {formatCurrency(summary.activeCommitments)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-cyan-500/20">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Month Spend
              </p>
              <p className="font-display text-base font-bold text-rose-300 mt-1">
                {formatCurrency(summary.monthlyExpenses)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-cyan-500/20">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Budget Rem.
              </p>
              <p className="font-display text-base font-bold text-cyan-200 mt-1">
                {summary.hasBudgets
                  ? formatCurrency(summary.remainingMonthlyBudget)
                  : 'N/A'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-cyan-500/20">
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Vault Progress
              </p>
              <p className="font-display text-base font-bold text-emerald-300 mt-1">
                {summary.savingsProgressPct}%
              </p>
            </div>
          </div>
        </div>
      </HoloCard>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <HoloCard interactive sweep className="p-5" accent="cyan">
          <div className="flex items-center justify-between text-cyan-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
            <span>Available Balance</span>
            <Wallet className="w-4 h-4 text-cyan-400" />
          </div>
          <p
            className={`mt-2 font-display text-2xl font-bold ${
              summary.availableBalance < 0 ? 'text-rose-400' : 'text-cyan-100'
            }`}
          >
            {formatCurrency(summary.availableBalance)}
          </p>
          <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
            Open {formatCurrency(summary.openingBalance)} + Net
          </p>
        </HoloCard>

        <HoloCard interactive sweep className="p-5" accent="emerald">
          <div className="flex items-center justify-between text-emerald-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
            <span>Total Income</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-300">
            {formatCurrency(summary.totalIncome)}
          </p>
          <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
            Month: {formatCurrency(summary.monthlyIncomeActual)}
          </p>
        </HoloCard>

        <HoloCard interactive sweep className="p-5" accent="rose">
          <div className="flex items-center justify-between text-rose-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
            <span>Total Expenses</span>
            <ArrowDownRight className="w-4 h-4 text-rose-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-rose-300">
            {formatCurrency(summary.totalExpenses)}
          </p>
          <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
            Month: {formatCurrency(summary.monthlyExpenses)}
          </p>
        </HoloCard>

        <HoloCard interactive sweep className="p-5" accent="violet">
          <div className="flex items-center justify-between text-violet-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
            <span>Remaining Budget</span>
            <Activity className="w-4 h-4 text-violet-400" />
          </div>
          <p
            className={`mt-2 font-display text-2xl font-bold ${
              summary.remainingMonthlyBudget < 0 ? 'text-rose-400' : 'text-violet-200'
            }`}
          >
            {summary.hasBudgets
              ? formatCurrency(summary.remainingMonthlyBudget)
              : 'Unset'}
          </p>
          <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
            {summary.hasBudgets
              ? `of ${formatCurrency(summary.totalAllocatedBudget)}`
              : 'Configure limits'}
          </p>
        </HoloCard>

        <HoloCard interactive sweep className="p-5" accent="emerald">
          <div className="flex items-center justify-between text-emerald-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
            <span>Total Savings</span>
            <PiggyBank className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-50">
            {formatCurrency(summary.totalSaved)}
          </p>
          <div className="mt-2.5">
            <div className="flex items-center justify-between font-mono-tech text-[11px] text-slate-400 mb-1">
              <span>Vault Target</span>
              <span className="text-emerald-300 font-semibold">
                {summary.savingsProgressPct}%
              </span>
            </div>
            <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden border border-emerald-500/20">
              <div
                className="h-full energy-bar-emerald rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, summary.savingsProgressPct)}%` }}
              />
            </div>
          </div>
        </HoloCard>
      </div>

      {/* Simulated Financial Data Source Telemetry Injector */}
      <HoloCard className="p-5" accent="cyan">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-mono-tech font-semibold uppercase tracking-widest rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                <Radar className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                Simulated Financial Data Source
              </span>
              <span className="font-mono-tech text-xs text-slate-400">
                API Ingestion &amp; Idempotency Feed (Simulated — Not a real bank)
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-2">
              Streams a synthetic transaction payload with a unique{' '}
              <code className="font-mono-tech text-xs bg-slate-900 border border-cyan-500/30 text-cyan-300 px-1.5 py-0.5 rounded">
                eventId
              </code>
              , validates schemas server-side, blocks duplicate event replay, and updates the Digital Twin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSimulateTransaction}
              disabled={simulating}
              className="cyber-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              <Activity className="w-4 h-4" />
              {simulating ? 'Streaming...' : 'Simulate New Transaction'}
            </button>
            {lastSimEvent && (
              <button
                type="button"
                onClick={handleTestDuplicateEvent}
                disabled={simulating}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-400/40 bg-amber-950/30 text-amber-200 text-xs font-mono-tech uppercase tracking-wider hover:bg-amber-500/20"
              >
                <CopyCheck className="w-4 h-4" />
                Replay Same Event ID
              </button>
            )}
          </div>
        </div>

        {simStatus && (
          <div
            className={`mt-3.5 p-3.5 rounded-xl text-sm flex items-start gap-2.5 border ${
              simStatus.type === 'success'
                ? 'bg-emerald-950/50 text-emerald-200 border-emerald-500/40'
                : simStatus.type === 'info'
                  ? 'bg-amber-950/50 text-amber-200 border-amber-500/40'
                  : 'bg-rose-950/50 text-rose-200 border-rose-500/40'
            }`}
          >
            {simStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            )}
            <span>{simStatus.message}</span>
          </div>
        )}
      </HoloCard>

      {/* Holographic Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spending Trend */}
        <HoloCard className="p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Monthly Income vs. Spending Trend
            </h2>
            <span className="font-mono-tech text-[10px] text-cyan-400/80 uppercase">
              Chrono-Vector
            </span>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Chronological comparison across stored months
          </p>
          {monthlyTrend.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 font-mono-tech">
              [ NO TELEMETRY RECORDED ]
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,211,238,0.12)" />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip content={<HoloTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
                  <Bar dataKey="income" name="Income" fill="#34d399" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloCard>

        {/* Category-wise Spending Hologram */}
        <HoloCard className="p-5" accent="violet">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Category Spectral Breakdown ({month})
            </h2>
            <span className="font-mono-tech text-[10px] text-violet-300 uppercase">
              Distribution
            </span>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Current month expense distribution by sector
          </p>
          {monthlyCategoryChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 font-mono-tech">
              [ NO EXPENSES IN {month} ]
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
                    innerRadius={48}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="rgba(3,7,18,0.9)"
                    strokeWidth={2}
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
                  <Tooltip content={<HoloTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloCard>

        {/* Budget Utilization Hologram */}
        <HoloCard className="p-5" accent="emerald">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Budget Utilization Matrix ({month})
            </h2>
            <Link
              to="/budgets"
              className="font-mono-tech text-xs text-cyan-400 hover:text-cyan-200 hover:underline"
            >
              Open Matrix &rarr;
            </Link>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Allocated shield limit vs. actual category burn
          </p>
          {budgetChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 font-mono-tech">
              [ NO MONTHLY BUDGETS CONFIGURED ]
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,211,238,0.12)" />
                  <XAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip content={<HoloTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Allocated" fill="#475569" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Spent" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloCard>

        {/* Cumulative Inflow vs Outflow */}
        <HoloCard className="p-5" accent="rose">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Cumulative Inflow vs. Outflow
            </h2>
            <span className="font-mono-tech text-[10px] text-rose-300 uppercase">
              All-Time
            </span>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Aggregate ledger telemetry across {summary.transactionCount} transactions
          </p>
          {summary.transactionCount === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 font-mono-tech">
              [ AWAITING TRANSACTION EVENTS ]
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incomeVsExpenseData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,211,238,0.12)" />
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={118}
                    tick={{ fill: '#cbd5e1', fontSize: 12 }}
                  />
                  <Tooltip content={<HoloTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                  <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
                    {incomeVsExpenseData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </HoloCard>
      </div>

      {/* Recent Transactions Telemetry Log */}
      <HoloCard className="overflow-hidden">
        <div className="px-5 py-4 border-b border-cyan-500/20 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Recent Ledger Telemetry
            </h2>
            <p className="text-xs text-slate-400">
              Latest entries updating your Digital Twin balance
            </p>
          </div>
          <Link
            to="/transactions"
            className="font-mono-tech text-xs text-cyan-400 hover:text-cyan-200 hover:underline"
          >
            View All &amp; Manage &rarr;
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No transactions yet. Record one on Ledger Stream or click &ldquo;Simulate New Transaction&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-950/70 text-cyan-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Sector</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10">
                {recentTransactions.map((tx) => {
                  const badge = SOURCE_LABELS[tx.source] || SOURCE_LABELS.manual;
                  return (
                    <tr key={tx.id} className="hover:bg-cyan-500/5 transition-colors">
                      <td className="px-5 py-3 font-mono-tech text-xs text-slate-400 whitespace-nowrap">
                        {formatShortDate(tx.date)}
                      </td>
                      <td className="px-5 py-3 font-medium text-slate-100">
                        {tx.description || tx.category}
                      </td>
                      <td className="px-5 py-3 text-slate-300">{tx.category}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-mono-tech ${badge.cls}`}
                        >
                          {badge.text}
                        </span>
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-mono-tech font-semibold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-emerald-300' : 'text-rose-300'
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
      </HoloCard>
    </div>
  );
}
