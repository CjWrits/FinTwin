import { useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShoppingBag,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/format.js';

const DECISION_STYLES = {
  SAFE: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    panel: 'bg-emerald-50/70 border-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
    label: 'SAFE TO PURCHASE',
  },
  CONSIDER: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    panel: 'bg-amber-50/70 border-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    label: 'CONSIDER CAREFULLY',
  },
  'NOT RECOMMENDED': {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    panel: 'bg-rose-50/70 border-rose-200',
    icon: ShieldAlert,
    iconColor: 'text-rose-600',
    label: 'NOT RECOMMENDED',
  },
};

const QUICK_SCENARIOS = [
  {
    label: 'Safe Example: Textbooks (₹1,200)',
    name: 'Semester Reference Textbooks',
    amount: '1200',
    category: 'Education',
    description: 'Course preparation material',
  },
  {
    label: 'Consider Example: Shoes (₹2,500)',
    name: 'Running Shoes',
    amount: '2500',
    category: 'Shopping',
    description: 'Exceeds tight Shopping budget while balance stays positive',
  },
  {
    label: 'Not Recommended: Laptop (₹55,000)',
    name: 'Gaming Laptop',
    amount: '55000',
    category: 'Shopping',
    description: 'Exceeds available balance & commitments',
  },
];

export default function PurchaseSimulatorPage() {
  const { profile, setProfile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    amount: '',
    category: 'Shopping',
    description: '',
  });
  const [evaluating, setEvaluating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [confirmIdempotencyKey, setConfirmIdempotencyKey] = useState(null);
  const [confirmedTx, setConfirmedTx] = useState(null);
  const [error, setError] = useState('');

  if (!profile) return null;

  const runEvaluation = async (payload) => {
    setEvaluating(true);
    setError('');
    setConfirmedTx(null);
    try {
      const data = await api.evaluatePurchase(payload);
      setEvaluation(data.evaluation);
      setConfirmIdempotencyKey(
        `sim_confirm_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await runEvaluation({
      name: form.name,
      amount: Number(form.amount),
      category: form.category,
      description: form.description,
    });
  };

  const handlePreset = (preset) => {
    const next = {
      name: preset.name,
      amount: preset.amount,
      category: preset.category,
      description: preset.description,
    };
    setForm(next);
    runEvaluation({
      ...next,
      amount: Number(next.amount),
    });
  };

  const handleConfirmPurchase = async () => {
    if (!evaluation || !confirmIdempotencyKey || confirmedTx) return;
    setConfirming(true);
    setError('');
    try {
      const data = await api.confirmPurchase({
        name: evaluation.proposal.name,
        amount: evaluation.proposal.amount,
        category: evaluation.proposal.category,
        description: evaluation.proposal.description,
        idempotencyKey: confirmIdempotencyKey,
      });
      setProfile(data.profile);
      setConfirmedTx(data.transaction);
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirming(false);
    }
  };

  const style = evaluation ? DECISION_STYLES[evaluation.decision] : null;
  const DecisionIcon = style?.icon || BrainCircuit;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-slate-900">
            Purchase Decision Simulator
          </h1>
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            Rule-Based Digital Twin Engine
          </span>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Test a proposed purchase against your real-time balance, category budget, recurring commitments, and savings goals before spending. Evaluating does <strong>not</strong> deduct money.
        </p>
      </div>

      {/* Live Twin Baseline */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Current Available Balance
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(profile.summary.availableBalance)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Active Monthly Commitments
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {formatCurrency(profile.summary.activeCommitments)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Remaining Monthly Budget
          </p>
          <p className="text-xl font-bold text-slate-900 mt-1">
            {profile.summary.hasBudgets
              ? formatCurrency(profile.summary.remainingMonthlyBudget)
              : 'Not Configured'}
          </p>
        </div>
      </div>

      {/* Preset scenarios for rapid demo */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 mr-1">
          Quick Test Scenarios:
        </span>
        {QUICK_SCENARIOS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handlePreset(preset)}
            disabled={evaluating}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Propose a Purchase
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Proposed Purchase Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Noise-Cancelling Headphones"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Purchase Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="3500"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Spending Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Optional Description
            </label>
            <textarea
              rows={2}
              maxLength={240}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Why are you considering this purchase?"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={evaluating}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
          >
            <BrainCircuit className="w-4 h-4" />
            {evaluating ? 'Running Twin Evaluation...' : 'Evaluate Purchase'}
          </button>

          <p className="text-xs text-slate-500 flex items-start gap-1.5">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            Evaluation runs strictly on the backend and never changes your stored balance unless you click &ldquo;Confirm Purchase&rdquo;.
          </p>
        </form>

        {/* Evaluation Output */}
        <div className="lg:col-span-7">
          {!evaluation ? (
            <div className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-2">
              <BrainCircuit className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-medium text-slate-700">
                Enter a purchase proposal or choose a Quick Test Scenario
              </p>
              <p className="text-xs text-slate-500">
                The engine will project your post-purchase balance, category budget impact, and commitment safety.
              </p>
            </div>
          ) : (
            <div className={`p-6 rounded-xl border space-y-5 bg-white ${style.panel}`}>
              {/* Decision Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <DecisionIcon className={`w-7 h-7 ${style.iconColor}`} />
                  <div>
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1">
                      {evaluation.proposal.name} ({evaluation.proposal.category})
                    </h3>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-slate-500 uppercase">Proposed Cost</p>
                  <p className="text-xl font-bold text-slate-900">
                    {formatCurrency(evaluation.metrics.proposedAmount)}
                  </p>
                </div>
              </div>

              {/* Human-Readable Explanation */}
              <div className="p-4 rounded-lg bg-white border border-slate-200 text-sm text-slate-800 leading-relaxed">
                {evaluation.explanation}
              </div>

              {/* Core Projection Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] text-slate-500 uppercase">Current Balance</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {formatCurrency(evaluation.metrics.currentAvailableBalance)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] text-slate-500 uppercase">Projected Balance</p>
                  <p
                    className={`text-sm font-bold mt-0.5 ${
                      evaluation.metrics.projectedBalance < 0
                        ? 'text-rose-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(evaluation.metrics.projectedBalance)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] text-slate-500 uppercase">
                    Cat. Budget Before
                  </p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">
                    {evaluation.metrics.hasCategoryBudget
                      ? formatCurrency(evaluation.metrics.remainingCategoryBudgetBefore)
                      : 'No Limit'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <p className="text-[11px] text-slate-500 uppercase">
                    Cat. Budget After
                  </p>
                  <p
                    className={`text-sm font-bold mt-0.5 ${
                      evaluation.metrics.hasCategoryBudget &&
                      evaluation.metrics.remainingCategoryBudgetAfter < 0
                        ? 'text-rose-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {evaluation.metrics.hasCategoryBudget
                      ? formatCurrency(evaluation.metrics.remainingCategoryBudgetAfter)
                      : 'No Limit'}
                  </p>
                </div>
              </div>

              {/* Rule Breakdown */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Rule-by-Rule Evaluation Breakdown
                </p>
                {evaluation.findings.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs border-t border-slate-100 pt-2 first:border-t-0 first:pt-0"
                  >
                    <span
                      className={`px-2 py-0.5 rounded font-semibold uppercase shrink-0 ${
                        f.severity === 'critical'
                          ? 'bg-rose-100 text-rose-700'
                          : f.severity === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : f.severity === 'pass'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {f.severity}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{f.rule}</p>
                      <p className="text-slate-600 mt-0.5">{f.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Explicit Confirm Purchase Action */}
              <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {confirmedTx ? (
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-800 bg-emerald-100/80 px-3.5 py-2 rounded-lg w-full">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Purchase confirmed! Recorded single expense of{' '}
                      {formatCurrency(confirmedTx.amount)} and updated your Digital Twin.
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-600">
                      Ready to proceed? Confirming records this purchase once as an expense.
                    </p>
                    <button
                      type="button"
                      onClick={handleConfirmPurchase}
                      disabled={confirming}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 shrink-0"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {confirming ? 'Recording Purchase...' : 'Confirm Purchase'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
