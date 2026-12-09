import { useEffect, useState } from 'react';
import { CalendarClock, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/format.js';

export default function ProfilePage() {
  const { profile, setProfile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    monthlyIncome: '',
    openingBalance: '',
  });
  const [commitmentForm, setCommitmentForm] = useState({
    title: '',
    amount: '',
    category: 'Bills',
    dueDayOfMonth: '5',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingCommitment, setSavingCommitment] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (profile?.user) {
      setForm({
        name: profile.user.name,
        monthlyIncome: String(profile.user.monthlyIncome),
        openingBalance: String(profile.user.openingBalance),
      });
    }
  }, [profile]);

  if (!profile) return null;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setFeedback(null);
    try {
      const data = await api.updateProfile({
        name: form.name,
        monthlyIncome: Number(form.monthlyIncome),
        openingBalance: Number(form.openingBalance),
      });
      setProfile(data.profile);
      setFeedback({
        type: 'success',
        message: 'Profile updated and Digital Twin balances recalculated.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddCommitment = async (e) => {
    e.preventDefault();
    setSavingCommitment(true);
    setFeedback(null);
    try {
      const data = await api.createCommitment({
        title: commitmentForm.title,
        amount: Number(commitmentForm.amount),
        category: commitmentForm.category,
        dueDayOfMonth: Number(commitmentForm.dueDayOfMonth),
      });
      setProfile(data.profile);
      setCommitmentForm({ title: '', amount: '', category: 'Bills', dueDayOfMonth: '5' });
      setFeedback({
        type: 'success',
        message: 'Recurring commitment added to your Digital Twin.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSavingCommitment(false);
    }
  };

  const handleToggleCommitment = async (c) => {
    try {
      const data = await api.updateCommitment(c.id, { active: !c.active });
      setProfile(data.profile);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleDeleteCommitment = async (id) => {
    try {
      const data = await api.deleteCommitment(id);
      setProfile(data.profile);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleResetDemoData = async () => {
    setResettingDemo(true);
    setFeedback(null);
    try {
      const data = await api.resetDemoData();
      setProfile(data.profile);
      setFeedback({
        type: 'success',
        message: 'Your account has been reset to the clean demonstration dataset.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setResettingDemo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          User Profile &amp; Commitments
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Configure your opening balance, monthly income baseline, recurring commitments, and demo data controls.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white p-5 rounded-xl border border-slate-200 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Financial Baseline Settings
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email (Read-Only)
            </label>
            <input
              type="email"
              disabled
              value={profile.user.email}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Monthly Income (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.monthlyIncome}
                onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Opening Balance (₹)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={form.openingBalance}
                onChange={(e) => setForm({ ...form, openingBalance: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Demo Data Reset Card */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">
              Demo Dataset Initialization
            </h2>
            <p className="text-sm text-slate-600">
              Load or reset a realistic, internally consistent sample financial profile (opening balance, 3 months of income &amp; expenses, category budgets, 2 savings goals, and 2 recurring commitments).
            </p>
            <p className="text-xs text-slate-500">
              This action only resets <strong>your own</strong> records and never affects other registered users.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={handleResetDemoData}
              disabled={resettingDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              <RotateCcw className="w-4 h-4" />
              {resettingDemo ? 'Initializing Demo Data...' : 'Initialize / Reset Demo Data'}
            </button>
          </div>
        </div>
      </div>

      {/* Recurring Commitments Section */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-blue-600" />
              Recurring Monthly Commitments
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active commitments are reserved by the Purchase Evaluation Engine before recommending discretionary spending.
            </p>
          </div>
          <span className="text-sm font-semibold text-slate-900">
            Active Total: {formatCurrency(profile.summary.activeCommitments)}
          </span>
        </div>

        <form
          onSubmit={handleAddCommitment}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2"
        >
          <input
            type="text"
            required
            minLength={2}
            value={commitmentForm.title}
            onChange={(e) =>
              setCommitmentForm({ ...commitmentForm, title: e.target.value })
            }
            placeholder="e.g., Hostel Rent"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="number"
            required
            min="1"
            step="0.01"
            value={commitmentForm.amount}
            onChange={(e) =>
              setCommitmentForm({ ...commitmentForm, amount: e.target.value })
            }
            placeholder="Amount (₹)"
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
          <select
            value={commitmentForm.category}
            onChange={(e) =>
              setCommitmentForm({ ...commitmentForm, category: e.target.value })
            }
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={savingCommitment}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Add Commitment
          </button>
        </form>

        {profile.commitments.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">
            No recurring commitments configured.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {profile.commitments.map((c) => (
              <div
                key={c.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {c.title}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({c.category} • Due day {c.dueDayOfMonth})
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(c.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCommitment(c)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      c.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {c.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCommitment(c.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                    title="Delete commitment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
