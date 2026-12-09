import { useState } from 'react';
import { Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import HoloCard from '../components/HoloCard.jsx';
import OrbitalGravityVaultCanvas from '../components/sci/OrbitalGravityVaultCanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatShortDate, toInputDate } from '../utils/format.js';

export default function SavingsPage() {
  const { profile, setProfile } = useAuth();
  const [form, setForm] = useState({
    title: '',
    targetAmount: '',
    initialAmount: '',
    targetDate: '',
    notes: '',
  });
  const [contribByGoal, setContribByGoal] = useState({});
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', targetAmount: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!profile) return null;

  const { savingsGoals, summary } = profile;

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const data = await api.createSavingsGoal({
        title: form.title,
        targetAmount: Number(form.targetAmount),
        initialAmount: Number(form.initialAmount || 0),
        targetDate: form.targetDate || null,
        notes: form.notes,
      });
      setProfile(data.profile);
      setForm({ title: '', targetAmount: '', initialAmount: '', targetDate: '', notes: '' });
      setFeedback({ type: 'success', message: 'Orbital savings vault initialized.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleContribute = async (e, goalId) => {
    e.preventDefault();
    const draft = contribByGoal[goalId] || {};
    if (!draft.amount || Number(draft.amount) <= 0) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const clientRequestId = `contrib_${goalId}_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`;
      const data = await api.contributeSavingsGoal(goalId, {
        amount: Number(draft.amount),
        note: draft.note || 'Savings contribution',
        clientRequestId,
      });
      setProfile(data.profile);
      setContribByGoal((prev) => ({ ...prev, [goalId]: { amount: '', note: '' } }));
      setFeedback({
        type: 'success',
        message: 'Contribution injected into vault (idempotent guard active).',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (goalId) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const data = await api.updateSavingsGoal(goalId, {
        title: editForm.title,
        targetAmount: Number(editForm.targetAmount),
        notes: editForm.notes,
      });
      setProfile(data.profile);
      setEditingGoalId(null);
      setFeedback({ type: 'success', message: 'Savings vault parameters updated.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (goalId) => {
    setFeedback(null);
    try {
      const data = await api.deleteSavingsGoal(goalId);
      setProfile(data.profile);
      setFeedback({ type: 'success', message: 'Savings vault decommissioned.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-emerald-400">
          Capital Reserves
        </p>
        <h1 className="font-display text-2xl font-bold text-slate-50 tracking-wide mt-0.5">
          Orbital Savings Vaults
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Track target goals, record idempotent contributions, and feed savings awareness into Purchase Oracle evaluations.
        </p>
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

      {/* 24/7 Keplerian Orbital Mechanics Visualizer */}
      <HoloCard className="p-4" accent="emerald">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-emerald-300">
            Keplerian Savings Vault Gravity Simulation
          </span>
          <span className="font-mono-tech text-[10px] text-cyan-300 uppercase">
            {savingsGoals.length} Orbiting Nodes
          </span>
        </div>
        <OrbitalGravityVaultCanvas goals={savingsGoals} />
      </HoloCard>

      {/* Overall Savings Banner */}
      <HoloCard sweep accent="emerald" className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
            Total Current Savings
          </p>
          <p className="font-display text-2xl font-bold text-emerald-300 mt-1">
            {formatCurrency(summary.totalSaved)}
          </p>
        </div>
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
            Combined Vault Target
          </p>
          <p className="font-display text-2xl font-bold text-slate-100 mt-1">
            {formatCurrency(summary.totalSavingsTarget)}
          </p>
        </div>
        <div>
          <div className="flex items-center justify-between font-mono-tech text-xs text-slate-300 mb-1.5">
            <span>Overall Trajectory</span>
            <span className="text-emerald-300 font-bold">{summary.savingsProgressPct}%</span>
          </div>
          <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-emerald-500/20">
            <div
              className="h-full energy-bar-emerald rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, summary.savingsProgressPct)}%` }}
            />
          </div>
        </div>
      </HoloCard>

      {/* Create Goal Form */}
      <HoloCard className="p-5">
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
            Initialize New Savings Vault
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Goal Title
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Emergency Fund"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Target Amount (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.targetAmount}
                onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                placeholder="50000"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Initial Deposit (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.initialAmount}
                onChange={(e) => setForm({ ...form, initialAmount: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={form.targetDate}
                min={toInputDate()}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Notes
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional note"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="cyber-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              Create Goal
            </button>
          </div>
        </form>
      </HoloCard>

      {/* Goals List */}
      {savingsGoals.length === 0 ? (
        <HoloCard className="p-8 text-center text-sm text-slate-400">
          No savings vaults created yet. Initialize your first vault above.
        </HoloCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {savingsGoals.map((goal) => {
            const draft = contribByGoal[goal.id] || { amount: '', note: '' };
            const dash = Math.round((Math.min(100, goal.progressPct) / 100) * 150.8);
            return (
              <HoloCard
                key={goal.id}
                interactive
                sweep
                accent="emerald"
                className="p-5 space-y-4 overflow-hidden"
              >
                {/* 24/7 Rising Energy Particles inside Vault */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 overflow-hidden opacity-45">
                  {[12, 32, 54, 76, 90].map((leftPct, pIdx) => (
                    <span
                      key={pIdx}
                      className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#34d399]"
                      style={{
                        left: `${leftPct}%`,
                        animation: `riseParticle ${2.8 + pIdx * 0.6}s linear ${pIdx * 0.4}s infinite`,
                      }}
                    />
                  ))}
                </div>

                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                      {/* Orbiting Satellite Dot */}
                      <span className="absolute inset-0 rounded-full animate-orbit-fast pointer-events-none">
                        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#22d3ee]" />
                      </span>
                      <span className="absolute inset-1 rounded-full border border-dashed border-emerald-400/40 animate-orbit-reverse" />
                      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
                        <circle
                          cx="30"
                          cy="30"
                          r="24"
                          fill="none"
                          stroke="rgba(16,185,129,0.16)"
                          strokeWidth="4.5"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r="24"
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          strokeDasharray={`${dash} 150.8`}
                          style={{ filter: 'drop-shadow(0 0 6px rgba(52,211,153,0.75))' }}
                        />
                      </svg>
                      <PiggyBank className="w-5 h-5 text-emerald-300 absolute" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-white">
                        {goal.title}
                      </h3>
                      <p className="font-mono-tech text-xs text-slate-400 mt-0.5">
                        {goal.targetDate
                          ? `Target: ${formatShortDate(goal.targetDate)}`
                          : 'Open horizon'}
                        {goal.notes ? ` • ${goal.notes}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGoalId(goal.id);
                        setEditForm({
                          title: goal.title,
                          targetAmount: String(goal.targetAmount),
                          notes: goal.notes || '',
                        });
                      }}
                      className="p-1.5 text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg"
                      title="Edit goal"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(goal.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {editingGoalId === goal.id && (
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/25 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, title: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg holo-input text-sm"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.targetAmount}
                        onChange={(e) =>
                          setEditForm({ ...editForm, targetAmount: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg holo-input text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      value={editForm.notes}
                      onChange={(e) =>
                        setEditForm({ ...editForm, notes: e.target.value })
                      }
                      placeholder="Notes"
                      className="w-full px-2.5 py-1.5 rounded-lg holo-input text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingGoalId(null)}
                        className="px-2.5 py-1 text-xs text-slate-400 hover:bg-slate-800 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(goal.id)}
                        className="px-3 py-1 text-xs font-semibold bg-cyan-500 text-slate-950 rounded hover:bg-cyan-400"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between font-mono-tech text-xs mb-1.5">
                    <span className="text-slate-300">
                      Saved{' '}
                      <strong className="text-emerald-300">
                        {formatCurrency(goal.currentAmount)}
                      </strong>{' '}
                      / {formatCurrency(goal.targetAmount)}
                    </span>
                    <span className="font-bold text-emerald-300">{goal.progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-emerald-500/20">
                    <div
                      className="h-full energy-bar-emerald rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, goal.progressPct)}%` }}
                    />
                  </div>
                  <p className="font-mono-tech text-xs text-slate-400 mt-1.5">
                    Remaining:{' '}
                    <span className="text-slate-200 font-semibold">
                      {formatCurrency(goal.remainingAmount)}
                    </span>
                  </p>
                </div>

                {/* Add contribution */}
                <form
                  onSubmit={(e) => handleContribute(e, goal.id)}
                  className="pt-3 border-t border-cyan-500/15 flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.01"
                    value={draft.amount}
                    onChange={(e) =>
                      setContribByGoal((prev) => ({
                        ...prev,
                        [goal.id]: { ...draft, amount: e.target.value },
                      }))
                    }
                    placeholder="Amount (₹)"
                    className="w-full sm:w-36 px-3 py-1.5 rounded-lg holo-input text-sm"
                  />
                  <input
                    type="text"
                    value={draft.note}
                    onChange={(e) =>
                      setContribByGoal((prev) => ({
                        ...prev,
                        [goal.id]: { ...draft, note: e.target.value },
                      }))
                    }
                    placeholder="Note (optional)"
                    className="flex-1 px-3 py-1.5 rounded-lg holo-input text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 disabled:opacity-60"
                  >
                    + Contribute
                  </button>
                </form>

                {goal.contributions && goal.contributions.length > 0 && (
                  <div className="pt-2 border-t border-cyan-500/15">
                    <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
                      Recent Deposits
                    </p>
                    <ul className="space-y-1 max-h-28 overflow-y-auto text-xs font-mono-tech">
                      {goal.contributions.slice(0, 5).map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center justify-between text-slate-400"
                        >
                          <span className="truncate pr-2">
                            {formatShortDate(c.date)} — {c.note}
                          </span>
                          <span className="font-semibold text-emerald-300 shrink-0">
                            +{formatCurrency(c.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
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
