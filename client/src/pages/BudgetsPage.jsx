import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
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
        message: `Saved ${category} budget for ${month}.`,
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
      setFeedback({ type: 'success', message: 'Budget limit updated.' });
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
      setFeedback({ type: 'success', message: 'Budget deleted.' });
      await loadBudgets(month);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budget Management</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Set monthly category spending limits and monitor real-time utilization.
          </p>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mr-2">Month:</label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
          />
        </div>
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

      {/* Monthly Budget Summary */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase">
              Total Allocated ({month})
            </p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {formatCurrency(summary.totalAllocatedBudget)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase">
              Monthly Expenses ({month})
            </p>
            <p className="text-xl font-bold text-rose-700 mt-1">
              {formatCurrency(summary.monthlyExpenses)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase">
              Remaining Monthly Budget
            </p>
            <p
              className={`text-xl font-bold mt-1 ${
                summary.remainingMonthlyBudget < 0
                  ? 'text-rose-600'
                  : 'text-emerald-700'
              }`}
            >
              {formatCurrency(summary.remainingMonthlyBudget)}
            </p>
          </div>
        </div>
      )}

      {/* Create / Upsert Budget Form */}
      <form
        onSubmit={handleSaveBudget}
        className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3 sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Expense Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-600 mb-1">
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
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Saving...' : 'Set Category Budget'}
        </button>
      </form>

      {/* Budget Cards */}
      {loading ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Loading budgets...
        </div>
      ) : budgets.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          No category budgets configured for {month}. Use the form above to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const barColor =
              b.status === 'exceeded'
                ? 'bg-rose-600'
                : b.status === 'warning'
                  ? 'bg-amber-500'
                  : 'bg-emerald-600';

            return (
              <div
                key={b.id}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{b.category}</h3>
                      {b.status === 'exceeded' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700">
                          <AlertTriangle className="w-3 h-3" /> Exceeded
                        </span>
                      )}
                      {b.status === 'warning' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
                          <AlertTriangle className="w-3 h-3" /> Approaching Limit
                        </span>
                      )}
                      {b.status === 'ok' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" /> Healthy
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Spent {formatCurrency(b.spentAmount)} of{' '}
                      {formatCurrency(b.limitAmount)} ({b.utilizationPct}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(b.id);
                        setEditLimit(String(b.limitAmount));
                      }}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md"
                      title="Edit limit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md"
                      title="Delete budget"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(100, b.utilizationPct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Remaining Category Budget:</span>
                  <span
                    className={`font-semibold ${
                      b.remainingAmount < 0 ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatCurrency(b.remainingAmount)}
                  </span>
                </div>

                {editingId === b.id && (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editLimit}
                      onChange={(e) => setEditLimit(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleUpdateLimit(b.id)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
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
