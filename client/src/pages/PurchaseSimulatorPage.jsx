import { useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Info,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client.js';
import HoloCard from '../components/HoloCard.jsx';
import AnimatedNumber from '../components/sci/AnimatedNumber.jsx';
import PurchasePhaseVectorCanvas from '../components/sci/PurchasePhaseVectorCanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/format.js';

const DECISION_STYLES = {
  SAFE: {
    accent: 'emerald',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
    ringOuter: 'border-emerald-400/70',
    ringInner: 'border-cyan-400/50',
    orbGlow: 'shadow-[0_0_34px_rgba(16,185,129,0.45)] bg-emerald-500/20 border-emerald-300/70',
    icon: CheckCircle2,
    iconColor: 'text-emerald-300',
    label: 'SAFE TO PURCHASE',
  },
  CONSIDER: {
    accent: 'amber',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    ringOuter: 'border-amber-400/70',
    ringInner: 'border-orange-400/50',
    orbGlow: 'shadow-[0_0_34px_rgba(245,158,11,0.45)] bg-amber-500/20 border-amber-300/70',
    icon: AlertTriangle,
    iconColor: 'text-amber-300',
    label: 'CONSIDER CAREFULLY',
  },
  'NOT RECOMMENDED': {
    accent: 'rose',
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
    ringOuter: 'border-rose-400/70',
    ringInner: 'border-pink-400/50',
    orbGlow: 'shadow-[0_0_34px_rgba(244,63,94,0.5)] bg-rose-500/20 border-rose-300/70',
    icon: ShieldAlert,
    iconColor: 'text-rose-300',
    label: 'NOT RECOMMENDED',
  },
};

const QUICK_SCENARIOS = [
  {
    label: 'Safe: Textbooks (₹1,200)',
    name: 'Semester Reference Textbooks',
    amount: '1200',
    category: 'Education',
    description: 'Course preparation material',
  },
  {
    label: 'Consider: Shoes (₹2,500)',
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
        <div className="flex flex-wrap items-center gap-2.5">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-400">
            Quantum Decision Engine
          </p>
          <span className="px-2.5 py-0.5 text-[10px] font-mono-tech uppercase tracking-widest rounded-full bg-cyan-500/15 text-cyan-200 border border-cyan-400/40">
            Deterministic Rule-Based Core
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 tracking-wide mt-1">
          Purchase Decision <span className="text-cyan-400">Oracle</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Project purchase impact against live liquidity, category budgets, recurring commitments, and savings vaults before spending. Evaluating does <strong className="text-cyan-200">not</strong> deduct funds.
        </p>
      </div>

      {/* Live Twin Baseline */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <HoloCard className="p-4" accent="cyan">
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
            Current Available Balance
          </p>
          <p className="font-display text-xl font-bold text-cyan-200 mt-1">
            {formatCurrency(profile.summary.availableBalance)}
          </p>
        </HoloCard>
        <HoloCard className="p-4" accent="amber">
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
            Active Monthly Commitments
          </p>
          <p className="font-display text-xl font-bold text-amber-300 mt-1">
            {formatCurrency(profile.summary.activeCommitments)}
          </p>
        </HoloCard>
        <HoloCard className="p-4" accent="violet">
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
            Remaining Monthly Budget
          </p>
          <p className="font-display text-xl font-bold text-violet-200 mt-1">
            {profile.summary.hasBudgets
              ? formatCurrency(profile.summary.remainingMonthlyBudget)
              : 'Not Configured'}
          </p>
        </HoloCard>
      </div>

      {/* Quick Scenario Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-tech text-[11px] uppercase tracking-wider text-cyan-300/80 mr-1 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" />
          Sim Presets:
        </span>
        {QUICK_SCENARIOS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handlePreset(preset)}
            disabled={evaluating}
            className="px-3 py-1.5 rounded-xl border border-cyan-500/30 bg-slate-900/70 text-xs font-mono-tech text-cyan-200 hover:bg-cyan-500/15 hover:border-cyan-400/60 transition-all"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <HoloCard className="lg:col-span-5 p-5 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Propose Purchase Vector
            </h2>

            <div>
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Proposed Purchase Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Noise-Cancelling Headphones"
                className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="3500"
                  className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                  Sector
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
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
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Optional Context
              </label>
              <textarea
                rows={2}
                maxLength={240}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Purpose or justification..."
                className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-sm text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={evaluating}
              className="cyber-btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              <BrainCircuit className="w-4 h-4" />
              {evaluating ? 'Running Hologram Projection...' : 'Evaluate Purchase'}
            </button>

            <p className="text-xs text-slate-400 flex items-start gap-1.5">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              Evaluations execute on the server without altering your balance until you explicitly click &ldquo;Confirm Purchase&rdquo;.
            </p>
          </form>
        </HoloCard>

        {/* Holographic Decision Output + Scientific Phase-Space Trajectory */}
        <div className="lg:col-span-7 space-y-4">
          <HoloCard className="p-4" accent={style?.accent || 'cyan'}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono-tech text-[11px] uppercase tracking-widest text-cyan-300">
                Stochastic Cashflow Phase-Space Vector Projection
              </span>
              <span className="font-mono-tech text-[10px] text-emerald-300 uppercase">
                Monte-Carlo Envelope
              </span>
            </div>
            <PurchasePhaseVectorCanvas evaluation={evaluation} />
          </HoloCard>

          {!evaluation ? (
            <HoloCard sweep className="p-10 text-center space-y-5 holo-laser-x">
              <div
                className="relative inline-flex items-center justify-center w-32 h-32 mx-auto animate-holo-float"
                style={{ perspective: '600px' }}
              >
                <span className="absolute inset-0 rounded-full border-2 border-cyan-400/70 animate-gyro-a shadow-[0_0_16px_rgba(34,211,238,0.4)]" />
                <span className="absolute inset-2 rounded-full border-2 border-violet-400/60 animate-gyro-b" />
                <span
                  className="absolute inset-3 rounded-full animate-radar-sweep"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(34,211,238,0.35) 0deg, transparent 65deg, transparent 360deg)',
                  }}
                />
                <BrainCircuit className="w-10 h-10 text-cyan-200 relative z-10 animate-pulse" />
              </div>
              <p className="font-display text-sm uppercase tracking-wider text-cyan-100">
                Quantum Oracle Scanning Ready
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Submit a purchase proposal or select a simulation preset to project balance impact, category budget margins, and commitment safety.
              </p>
            </HoloCard>
          ) : (
            <HoloCard
              sweep
              accent={style.accent}
              className="p-6 space-y-5 animate-fade-up holo-laser-x"
            >
              {/* Holographic 3D Gyroscope Verdict Core */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    className="relative w-20 h-20 shrink-0 flex items-center justify-center animate-holo-float"
                    style={{ perspective: '500px' }}
                  >
                    <span
                      className={`absolute inset-0 rounded-full border-2 ${style.ringOuter} animate-gyro-a`}
                    />
                    <span
                      className={`absolute inset-1.5 rounded-full border-2 ${style.ringInner} animate-gyro-b`}
                    />
                    <div
                      className={`w-12 h-12 rounded-full border flex items-center justify-center relative z-10 ${style.orbGlow}`}
                    >
                      <DecisionIcon className={`w-6 h-6 ${style.iconColor} animate-pulse`} />
                    </div>
                  </div>
                  <div>
                    <span
                      className={`inline-flex px-3 py-1 rounded-full font-mono-tech text-[11px] font-bold uppercase tracking-wider border ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <h3 className="font-display text-lg font-bold text-white mt-1.5">
                      {evaluation.proposal.name}{' '}
                      <span className="text-slate-400 font-normal text-sm">
                        ({evaluation.proposal.category})
                      </span>
                    </h3>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-mono-tech text-[10px] text-slate-400 uppercase tracking-widest">
                    Proposed Outflow
                  </p>
                  <p className="font-display text-2xl font-bold text-cyan-100">
                    {formatCurrency(evaluation.metrics.proposedAmount)}
                  </p>
                </div>
              </div>

              {/* Human-Readable Explanation */}
              <div className="p-4 rounded-xl bg-slate-950/75 border border-cyan-500/25 text-sm text-slate-200 leading-relaxed">
                {evaluation.explanation}
              </div>

              {/* Core Projection Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
                  <p className="font-mono-tech text-[10px] text-slate-400 uppercase">
                    Current Bal
                  </p>
                  <p className="font-display text-sm font-bold text-slate-100 mt-1">
                    {formatCurrency(evaluation.metrics.currentAvailableBalance)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
                  <p className="font-mono-tech text-[10px] text-slate-400 uppercase">
                    Projected Bal
                  </p>
                  <p
                    className={`font-display text-sm font-bold mt-1 ${
                      evaluation.metrics.projectedBalance < 0
                        ? 'text-rose-400'
                        : 'text-cyan-200'
                    }`}
                  >
                    <AnimatedNumber
                      value={evaluation.metrics.projectedBalance}
                      formatter={formatCurrency}
                    />
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
                  <p className="font-mono-tech text-[10px] text-slate-400 uppercase">
                    Budget Before
                  </p>
                  <p className="font-display text-sm font-bold text-slate-100 mt-1">
                    {evaluation.metrics.hasCategoryBudget
                      ? formatCurrency(evaluation.metrics.remainingCategoryBudgetBefore)
                      : 'No Limit'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
                  <p className="font-mono-tech text-[10px] text-slate-400 uppercase">
                    Budget After
                  </p>
                  <p
                    className={`font-display text-sm font-bold mt-1 ${
                      evaluation.metrics.hasCategoryBudget &&
                      evaluation.metrics.remainingCategoryBudgetAfter < 0
                        ? 'text-rose-400'
                        : 'text-emerald-300'
                    }`}
                  >
                    {evaluation.metrics.hasCategoryBudget
                      ? formatCurrency(evaluation.metrics.remainingCategoryBudgetAfter)
                      : 'No Limit'}
                  </p>
                </div>
              </div>

              {/* Rule-by-Rule Diagnostic Matrix */}
              <div className="bg-slate-950/70 rounded-xl border border-cyan-500/20 p-4 space-y-2.5">
                <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-widest text-cyan-300/80">
                  Rule-by-Rule Diagnostic Telemetry
                </p>
                {evaluation.findings.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs border-t border-cyan-500/10 pt-2.5 first:border-t-0 first:pt-0"
                  >
                    <span
                      className={`px-2 py-0.5 rounded font-mono-tech text-[10px] font-bold uppercase shrink-0 border ${
                        f.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                          : f.severity === 'warning'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                            : f.severity === 'pass'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {f.severity}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-100">{f.rule}</p>
                      <p className="text-slate-400 mt-0.5">{f.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Explicit Confirm Purchase Action */}
              <div className="pt-3 border-t border-cyan-500/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                {confirmedTx ? (
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-200 bg-emerald-950/60 border border-emerald-400/40 px-4 py-2.5 rounded-xl w-full">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    <span>
                      Purchase executed! Recorded single expense of{' '}
                      {formatCurrency(confirmedTx.amount)} and synced your Digital Twin.
                    </span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-400">
                      Ready to commit? Confirming records this purchase once as an expense.
                    </p>
                    <button
                      type="button"
                      onClick={handleConfirmPurchase}
                      disabled={confirming}
                      className="cyber-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 shrink-0"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {confirming ? 'Committing...' : 'Confirm Purchase'}
                    </button>
                  </>
                )}
              </div>
            </HoloCard>
          )}
        </div>
      </div>
    </div>
  );
}
