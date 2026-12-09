import { useEffect, useState } from 'react';
import { CalendarClock, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import HoloCard from '../components/HoloCard.jsx';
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
        message: 'Twin Core baseline updated and balances recalculated.',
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
        message: 'Recurring commitment registered in Twin Core.',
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
        message: 'Account recalibrated to the clean demonstration dataset.',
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
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-400">
          Twin Configuration
        </p>
        <h1 className="font-display text-2xl font-bold text-slate-50 tracking-wide mt-0.5">
          Twin Core &amp; Commitments
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Calibrate opening balance, monthly income baseline, recurring commitments, and demo data reset.
        </p>
      </div>

      {/* 24/7 Neural Twin Synchronization Oscilloscope */}
      <HoloCard className="p-4 overflow-hidden" accent="violet">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-violet-400" />
            </span>
            <span className="font-mono-tech text-xs uppercase tracking-widest text-violet-200">
              Twin Neural Pulse // {profile.user.name}
            </span>
          </div>
          <div className="flex-1 max-w-md h-8 overflow-hidden rounded-lg bg-slate-950/75 border border-violet-500/25">
            <svg
              className="w-[200%] h-full animate-wave-shift"
              viewBox="0 0 400 40"
              preserveAspectRatio="none"
            >
              <path
                d="M0,20 L20,20 L28,6 L36,34 L44,12 L52,20 L100,20 L120,20 L128,6 L136,34 L144,12 L152,20 L200,20 L220,20 L228,6 L236,34 L244,12 L252,20 L300,20 L320,20 L328,6 L336,34 L344,12 L352,20 L400,20"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="2"
                style={{ filter: 'drop-shadow(0 0 6px #a78bfa)' }}
              />
            </svg>
          </div>
          <span className="font-mono-tech text-[11px] text-cyan-300">
            Baseline Linked
          </span>
        </div>
      </HoloCard>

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <HoloCard className="p-5">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              Financial Baseline Settings
            </h2>

            <div>
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Operator Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl holo-input text-sm"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Access Email (Locked)
              </label>
              <input
                type="email"
                disabled
                value={profile.user.email}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/60 text-slate-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                  Monthly Income (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.monthlyIncome}
                  onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl holo-input text-sm"
                />
              </div>

              <div>
                <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                  Opening Balance (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.openingBalance}
                  onChange={(e) => setForm({ ...form, openingBalance: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl holo-input text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="cyber-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? 'Syncing...' : 'Save Profile'}
            </button>
          </form>
        </HoloCard>

        {/* Demo Data Reset Card */}
        <HoloCard sweep accent="violet" className="p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-violet-200">
              Demo Dataset Initialization
            </h2>
            <p className="text-sm text-slate-300">
              Reset your account to a realistic, internally consistent sample financial profile (opening balance, 3 months of income &amp; expenses, category budgets, 2 savings vaults, and 2 recurring commitments).
            </p>
            <p className="text-xs text-slate-400">
              This action is strictly isolated to <strong className="text-slate-200">your</strong> account and never modifies other users.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={handleResetDemoData}
              disabled={resettingDemo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600/80 border border-violet-400/50 text-white text-sm font-semibold hover:bg-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.35)] disabled:opacity-60 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              {resettingDemo ? 'Initializing Demo Data...' : 'Initialize / Reset Demo Data'}
            </button>
          </div>
        </HoloCard>
      </div>

      {/* Recurring Commitments Section */}
      <HoloCard className="p-5 space-y-4" accent="amber">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-amber-200 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-amber-400" />
              Recurring Monthly Commitments
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Active commitments are reserved by the Purchase Oracle before approving discretionary outflow.
            </p>
          </div>
          <span className="font-mono-tech text-sm font-semibold text-amber-300">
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
            className="px-3 py-2 rounded-xl holo-input text-sm"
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
            className="px-3 py-2 rounded-xl holo-input text-sm"
          />
          <select
            value={commitmentForm.category}
            onChange={(e) =>
              setCommitmentForm({ ...commitmentForm, category: e.target.value })
            }
            className="px-3 py-2 rounded-xl holo-input text-sm"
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
            className="cyber-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Commitment
          </button>
        </form>

        {profile.commitments.length === 0 ? (
          <p className="text-sm text-slate-400 py-3">
            No recurring commitments configured.
          </p>
        ) : (
          <div className="divide-y divide-cyan-500/15 border-t border-cyan-500/15">
            {profile.commitments.map((c) => (
              <div
                key={c.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-100">
                    {c.title}{' '}
                    <span className="font-mono-tech text-xs text-slate-400">
                      ({c.category} • Day {c.dueDayOfMonth})
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-tech font-semibold text-amber-200">
                    {formatCurrency(c.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCommitment(c)}
                    className={`px-2.5 py-1 rounded-full font-mono-tech text-[11px] border ${
                      c.active
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {c.active ? 'ACTIVE' : 'PAUSED'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCommitment(c.id)}
                    className="p-1 text-slate-400 hover:text-rose-400"
                    title="Delete commitment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </HoloCard>
    </div>
  );
}
