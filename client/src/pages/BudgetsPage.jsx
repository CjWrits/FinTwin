import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import HoloCard from '../components/HoloCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  EXPENSE_CATEGORIES,
  formatCurrency,
  getCurrentMonth,
} from '../utils/format.js';

export default function BudgetsPage() {
  const { setProfile } = useAuth();
  const [month, setMonth] = useState(getCurrentMonth());
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editLimit, setEditLimit] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadBudgets = async (targetMonth = month) => {
    setLoading(true);
    try {
      const data = await api.getBudgets(targetMonth);
      setBudgets(data.budgets);
      setSummary(data.summary);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgets(month);
  }, [month]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const data = await api.saveBudget({
        month,
        category,
        limit: Number(limit),
      });
      if (month === getCurrentMonth()) {
        setProfile(data.profile);
      }
      setLimit('');
      setFeedback({
        type: 'success',
        message: `Calibrated ${category} budget shield for ${month}.`,
      });
      await loadBudgets(month);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLimit = async (id) => {
    setFeedback(null);
    try {
      const data = await api.updateBudget(id, { limit: Number(editLimit) });
      if (month === getCurrentMonth()) {
        setProfile(data.profile);
      }
      setEditingId(null);
      setFeedback({ type: 'success', message: 'Budget limit recalibrated.' });
      await loadBudgets(month);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDelete = async (id) => {
    setFeedback(null);
    try {
      const data = await api.deleteBudget(id);
      if (month === getCurrentMonth()) {
        setProfile(data.profile);
      }
      setFeedback({ type: 'success', message: 'Budget shield removed.' });
      await loadBudgets(month);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-400">
            Allocation Shields // {month}
          </p>
          <h1 className="font-display text-2xl font-bold text-slate-50 tracking-wide mt-0.5">
            Holographic Budget Matrix
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Calibrate monthly category limits with real-time energy shield diagnostics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="font-mono-tech text-xs uppercase text-cyan-300">Cycle:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-xl holo-input text-sm"
          />
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* 24/7 Shield Harmonic Wave Monitor */}
      <HoloCard className="p-4 overflow-hidden" accent="cyan">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-cyan-200">
              24/7 Shield Harmonic Analyzer
            </span>
          </div>
          <div className="flex-1 max-w-md h-8 overflow-hidden relative rounded-lg bg-slate-950/70 border border-cyan-500/20">
            <svg
              className="w-[200%] h-full animate-wave-shift"
              viewBox="0 0 400 40"
              preserveAspectRatio="none"
            >
              <path
                d="M0,20 Q25,4 50,20 T100,20 T150,20 T200,20 T250,20 T300,20 T350,20 T400,20"
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2"
                style={{ filter: 'drop-shadow(0 0 5px #22d3ee)' }}
              />
              <path
                d="M0,20 Q25,36 50,20 T100,20 T150,20 T200,20 T250,20 T300,20 T350,20 T400,20"
                fill="none"
                stroke="#34d399"
                strokeWidth="1.5"
                opacity="0.7"
              />
            </svg>
          </div>
          <span className="font-mono-tech text-[11px] text-emerald-300">
            {budgets.length} Active Shields
          </span>
        </div>
      </HoloCard>

      {/* Monthly Budget Summary */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <HoloCard className="p-4" accent="cyan">
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Total Allocated ({month})
            </p>
            <p className="font-display text-xl font-bold text-cyan-200 mt-1">
              {formatCurrency(summary.totalAllocatedBudget)}
            </p>
          </HoloCard>
          <HoloCard className="p-4" accent="rose">
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Monthly Expenses ({month})
            </p>
            <p className="font-display text-xl font-bold text-rose-300 mt-1">
              {formatCurrency(summary.monthlyExpenses)}
            </p>
          </HoloCard>
          <HoloCard
            className="p-4"
            accent={summary.remainingMonthlyBudget < 0 ? 'rose' : 'emerald'}
          >
            <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Remaining Monthly Budget
            </p>
            <p
              className={`font-display text-xl font-bold mt-1 ${
                summary.remainingMonthlyBudget < 0
                  ? 'text-rose-400'
                  : 'text-emerald-300'
              }`}
            >
              {formatCurrency(summary.remainingMonthlyBudget)}
            </p>
          </HoloCard>
        </div>
      )}

      {/* Create / Upsert Budget Form */}
      <HoloCard className="p-5">
        <form
          onSubmit={handleSaveBudget}
          className="flex flex-col sm:flex-row gap-3 sm:items-end"
        >
          <div className="flex-1">
            <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
              Expense Sector
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl holo-input text-sm"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
              Monthly Limit (₹)
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="e.g., 5000"
              className="w-full px-3 py-2.5 rounded-xl holo-input text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="cyber-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Calibrating...' : 'Set Category Budget'}
          </button>
        </form>
      </HoloCard>

      {/* Budget Hologram Cards */}
      {loading ? (
        <HoloCard className="p-8 text-center text-sm font-mono-tech text-cyan-300">
          [ LOADING HOLOGRAPHIC BUDGET MATRIX... ]
        </HoloCard>
      ) : budgets.length === 0 ? (
        <HoloCard className="p-8 text-center text-sm text-slate-400">
          No category budgets configured for {month}. Use the calibrator above to add one.
        </HoloCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const accent =
              b.status === 'exceeded'
                ? 'rose'
                : b.status === 'warning'
                  ? 'amber'
                  : 'emerald';
            const barCls =
              b.status === 'exceeded'
                ? 'energy-bar-rose'
                : b.status === 'warning'
                  ? 'energy-bar-amber'
                  : 'energy-bar-emerald';
            const strokeColor =
              b.status === 'exceeded'
                ? '#fb7185'
                : b.status === 'warning'
                  ? '#fbbf24'
                  : '#34d399';
            const dashOffset = Math.round((Math.min(100, b.utilizationPct) / 100) * 150.8);

            return (
              <HoloCard
                key={b.id}
                interactive
                sweep
                accent={accent}
                className="p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    {/* 24/7 Rotating Radar + Holographic Radial Shield Gauge */}
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      <span
                        className="absolute inset-0 rounded-full animate-radar-sweep opacity-45"
                        style={{
                          background: `conic-gradient(from 0deg, ${strokeColor} 0deg, transparent 70deg, transparent 360deg)`,
                        }}
                      />
                      <span className="absolute inset-0.5 rounded-full border border-dashed border-cyan-400/40 animate-orbit-slow" />
                      <svg className="w-14 h-14 -rotate-90 relative z-10" viewBox="0 0 60 60">
                        <circle
                          cx="30"
                          cy="30"
                          r="24"
                          fill="none"
                          stroke="rgba(148,163,184,0.16)"
                          strokeWidth="4.5"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r="24"
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          strokeDasharray={`${dashOffset} 150.8`}
                          style={{ filter: `drop-shadow(0 0 6px ${strokeColor})` }}
                        />
                      </svg>
                      <span className="absolute font-mono-tech text-[10px] font-bold text-slate-100">
                        {Math.round(b.utilizationPct)}%
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-white">
                          {b.category}
                        </h3>
                        {b.status === 'exceeded' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech uppercase bg-rose-500/20 text-rose-300 border border-rose-400/40 animate-pulse">
                            <AlertTriangle className="w-3 h-3" /> Breach
                          </span>
                        )}
                        {b.status === 'warning' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                            <AlertTriangle className="w-3 h-3" /> Near Limit
                          </span>
                        )}
                        {b.status === 'ok' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tech uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            <CheckCircle2 className="w-3 h-3" /> Nominal
                          </span>
                        )}
                      </div>
                      <p className="font-mono-tech text-xs text-slate-400 mt-1">
                        {formatCurrency(b.spentAmount)} / {formatCurrency(b.limitAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(b.id);
                        setEditLimit(String(b.limitAmount));
                      }}
                      className="p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg"
                      title="Edit limit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      title="Delete budget"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barCls}`}
                    style={{ width: `${Math.min(100, b.utilizationPct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono-tech">
                  <span className="text-slate-400">Remaining Allocation:</span>
                  <span
                    className={`font-semibold ${
                      b.remainingAmount < 0 ? 'text-rose-400' : 'text-cyan-200'
                    }`}
                  >
                    {formatCurrency(b.remainingAmount)}
                  </span>
                </div>

                {editingId === b.id && (
                  <div className="pt-3 border-t border-cyan-500/20 flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editLimit}
                      onChange={(e) => setEditLimit(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg holo-input text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateLimit(b.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </HoloCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
