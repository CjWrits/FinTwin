import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import HoloBackground from '../components/HoloBackground.jsx';
import HoloCard from '../components/HoloCard.jsx';

export default function AuthPage() {
  const { login, register, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    monthlyIncome: '45000',
    openingBalance: '15000',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          monthlyIncome: Number(form.monthlyIncome || 0),
          openingBalance: Number(form.openingBalance || 0),
        });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await demoLogin();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 relative flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <HoloBackground />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md text-center animate-fade-up">
        {/* Holographic 3D Vortex Core Emblem */}
        <div
          className="relative inline-flex items-center justify-center w-24 h-24 animate-holo-float"
          style={{ perspective: '600px' }}
        >
          <span className="absolute inset-0 rounded-full border-2 border-cyan-400/75 animate-gyro-a shadow-[0_0_20px_rgba(34,211,238,0.4)]" />
          <span className="absolute inset-1.5 rounded-full border-2 border-emerald-400/60 animate-gyro-b" />
          <span className="absolute inset-2.5 rounded-full border border-dashed border-violet-400/60 animate-orbit-fast" />
          <div className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-300/70 flex items-center justify-center shadow-[0_0_28px_rgba(34,211,238,0.55)] relative z-10">
            <Cpu className="w-6 h-6 text-cyan-200 animate-pulse" />
          </div>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold tracking-wider text-cyan-100">
          FINTWIN <span className="text-emerald-400">//</span> DIGITAL TWIN
        </h1>
        <p className="mt-1.5 font-mono-tech text-xs uppercase tracking-widest text-cyan-400/80">
          Dynamic Expense Telemetry &amp; Purchase Oracle
        </p>
      </div>

      <div className="mt-8 relative z-10 sm:mx-auto sm:w-full sm:max-w-md animate-fade-up">
        <HoloCard sweep className="p-7">
          {/* Quick Demo Banner */}
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-br from-cyan-950/70 via-slate-900/80 to-blue-950/70 border border-cyan-400/35">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5 animate-pulse" />
              <div className="flex-1">
                <p className="font-display text-xs uppercase tracking-wider font-semibold text-cyan-200">
                  Instant Faculty Demo Neural Link
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Pre-calibrated twin with 3 months of telemetry, budgets, vaults, and commitments.
                </p>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={submitting}
                  className="mt-3 w-full cyber-btn-primary inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Launch Demo Digital Twin
                </button>
              </div>
            </div>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950/80 border border-cyan-500/20 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs font-mono-tech uppercase tracking-wider rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-mono-tech uppercase tracking-wider rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Initialize Twin
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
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
                  placeholder="e.g., Chirag Gupta"
                  className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
                />
              </div>
            )}

            <div>
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Access Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-xs uppercase tracking-wider text-cyan-300/80 mb-1.5">
                Passkey
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl holo-input text-sm"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-cyan-300/80 mb-1.5">
                    Monthly Income (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.monthlyIncome}
                    onChange={(e) =>
                      setForm({ ...form, monthlyIncome: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl holo-input text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[11px] uppercase tracking-wider text-cyan-300/80 mb-1.5">
                    Opening Bal (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.openingBalance}
                    onChange={(e) =>
                      setForm({ ...form, openingBalance: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl holo-input text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900/90 border border-cyan-400/40 text-cyan-100 text-sm font-semibold hover:bg-cyan-500/20 hover:border-cyan-300 transition-all disabled:opacity-60"
            >
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Enter Command Deck'
                  : 'Create Financial Twin'}
            </button>
          </form>
        </HoloCard>
      </div>
    </div>
  );
}
