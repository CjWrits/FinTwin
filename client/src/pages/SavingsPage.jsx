import { useState } from 'react';
import { Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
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
      setFeedback({ type: 'success', message: 'Savings goal created.' });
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
        message: 'Contribution recorded (protected against duplicate counting).',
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
      setFeedback({ type: 'success', message: 'Savings goal updated.' });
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
      setFeedback({ type: 'success', message: 'Savings goal deleted.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Savings Goals</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Track target goals, record idempotent contributions, and feed savings awareness into purchase evaluations.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Overall Savings Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Total Current Savings</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {formatCurrency(summary.totalSaved)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Combined Savings Target</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatCurrency(summary.totalSavingsTarget)}
          </p>
        </div>
        <div>
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
            <span>Overall Progress</span>
            <span>{summary.savingsProgressPct}%</span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all"
              style={{ width: `${Math.min(100, summary.savingsProgressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Create Goal Form */}
      <form
        onSubmit={handleCreateGoal}
        className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
      >
        <h2 className="text-base font-semibold text-slate-900">Create New Savings Goal</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Goal Title
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Emergency Fund"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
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
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Initial Savings (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.initialAmount}
              onChange={(e) => setForm({ ...form, initialAmount: e.target.value })}
              placeholder="0"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Target Date (Optional)
            </label>
            <input
              type="date"
              value={form.targetDate}
              min={toInputDate()}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Notes
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional note"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            Create Goal
          </button>
        </div>
      </form>

      {/* Goals List */}
      {savingsGoals.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          No savings goals created yet. Add your first goal above.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {savingsGoals.map((goal) => {
            const draft = contribByGoal[goal.id] || { amount: '', note: '' };
            return (
              <div
                key={goal.id}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <PiggyBank className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{goal.title}</h3>
                      <p className="text-xs text-slate-500">
                        {goal.targetDate
                          ? `Target Date: ${formatShortDate(goal.targetDate)}`
                          : 'No target date'}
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
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                      title="Edit goal"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(goal.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {editingGoalId === goal.id && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm({ ...editForm, title: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-md border border-slate-300 text-sm bg-white"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={editForm.targetAmount}
                        onChange={(e) =>
                          setEditForm({ ...editForm, targetAmount: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-md border border-slate-300 text-sm bg-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={editForm.notes}
                      onChange={(e) =>
                        setEditForm({ ...editForm, notes: e.target.value })
                      }
                      placeholder="Notes"
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-sm bg-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingGoalId(null)}
                        className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200 rounded"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(goal.id)}
                        className="px-3 py-1 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600">
                      Saved{' '}
                      <strong className="text-slate-900">
                        {formatCurrency(goal.currentAmount)}
                      </strong>{' '}
                      of {formatCurrency(goal.targetAmount)}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {goal.progressPct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{ width: `${Math.min(100, goal.progressPct)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Remaining to target:{' '}
                    <span className="font-medium text-slate-800">
                      {formatCurrency(goal.remainingAmount)}
                    </span>
                  </p>
                </div>

                {/* Add contribution */}
                <form
                  onSubmit={(e) => handleContribute(e, goal.id)}
                  className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2"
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
                    placeholder="Contribution (₹)"
                    className="w-full sm:w-36 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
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
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    + Contribute
                  </button>
                </form>

                {goal.contributions && goal.contributions.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                      Recent Contributions
                    </p>
                    <ul className="space-y-1 max-h-28 overflow-y-auto text-xs">
                      {goal.contributions.slice(0, 5).map((c) => (
                        <li
                          key={c.id}
                          className="flex items-center justify-between text-slate-600"
                        >
                          <span className="truncate pr-2">
                            {formatShortDate(c.date)} — {c.note}
                          </span>
                          <span className="font-semibold text-emerald-700 shrink-0">
                            +{formatCurrency(c.amount)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
