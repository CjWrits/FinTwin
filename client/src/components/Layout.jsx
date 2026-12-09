import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BrainCircuit,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  PiggyBank,
  Radio,
  UserCircle,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency } from '../utils/format.js';
import HoloBackground from './HoloBackground.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Command Deck', sub: 'Overview', icon: LayoutDashboard },
  { to: '/transactions', label: 'Ledger Stream', sub: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budget Matrix', sub: 'Allocations', icon: Wallet },
  { to: '/savings', label: 'Orbital Vaults', sub: 'Savings Goals', icon: PiggyBank },
  { to: '/simulator', label: 'Purchase Oracle', sub: 'Decision Engine', icon: BrainCircuit },
  { to: '/profile', label: 'Twin Core', sub: 'Profile & Rules', icon: UserCircle },
];

export default function Layout() {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString('en-IN', { hour12: false }));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const availableBalance = profile?.summary?.availableBalance ?? 0;
  const txCount = profile?.summary?.transactionCount ?? 0;
  const activeRouteLabel =
    NAV_ITEMS.find((i) => location.pathname.startsWith(i.to))?.label || 'Command Deck';

  return (
    <div className="min-h-screen flex bg-[#030712] text-slate-100 relative">
      <HoloBackground />

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/75 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Futuristic HUD Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#060d1f]/90 backdrop-blur-xl border-r border-cyan-500/25 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-18 px-5 border-b border-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-dashed border-cyan-400/80 animate-orbit-fast" />
              <span className="absolute inset-1 rounded-full border border-emerald-400/50 animate-orbit-reverse" />
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-300/70 flex items-center justify-center shadow-[0_0_16px_rgba(34,211,238,0.5)]">
                <Cpu className="w-4 h-4 text-cyan-200 animate-pulse" />
              </div>
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-wider text-cyan-200">
                FINTWIN <span className="text-emerald-400">OS</span>
              </p>
              <p className="font-mono-tech text-[10px] tracking-widest uppercase text-cyan-400/80 flex items-center gap-1">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                24/7 Neural Sync
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-cyan-500/10 hover:text-cyan-200"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live 24/7 Liquidity Core */}
        <div className="mx-4 mt-4 p-4 rounded-2xl bg-gradient-to-br from-cyan-950/65 via-slate-900/85 to-indigo-950/65 border border-cyan-400/35 animate-pulse-glow holo-laser-x">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300/85">
              Available Liquidity
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              LIVE
            </span>
          </div>
          <p
            className={`font-display text-xl font-bold mt-1.5 tracking-tight ${
              availableBalance < 0
                ? 'text-rose-400 drop-shadow-[0_0_10px_rgba(251,113,133,0.5)]'
                : 'text-cyan-200 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]'
            }`}
          >
            {formatCurrency(availableBalance)}
          </p>

          {/* Continuous 24/7 Live Waveform Equalizer */}
          <div className="mt-2.5 flex items-end gap-1 h-4">
            {[0.2, 0.5, 0.85, 0.35, 0.95, 0.6, 0.4, 0.8, 0.3, 0.7, 0.5, 0.9].map(
              (delay, idx) => (
                <span
                  key={idx}
                  className="flex-1 rounded-full bg-gradient-to-t from-cyan-500 to-emerald-300 origin-bottom"
                  style={{
                    height: '100%',
                    animation: `eqPulse ${1.1 + (idx % 4) * 0.25}s ease-in-out ${delay}s infinite`,
                  }}
                />
              )
            )}
          </div>

          <p className="font-mono-tech text-[11px] text-slate-400 mt-2 truncate">
            ID // {profile?.user?.name}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map(({ to, label, sub, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/45 shadow-[0_0_22px_rgba(34,211,238,0.2)]'
                    : 'text-slate-400 border border-transparent hover:bg-cyan-500/5 hover:text-slate-100 hover:border-cyan-500/20'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-cyan-300 animate-pulse' : 'text-slate-400 group-hover:text-cyan-300'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-medium leading-tight">{label}</p>
                    <p className="font-mono-tech text-[10px] text-slate-500 uppercase tracking-wider">
                      {sub}
                    </p>
                  </div>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3.5 border-t border-cyan-500/20">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-mono-tech uppercase tracking-wider text-rose-300 border border-rose-500/25 bg-rose-950/20 hover:bg-rose-500/15 hover:border-rose-400/50 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Disconnect Twin</span>
          </button>
        </div>
      </aside>

      {/* Main Content + 24/7 Top Telemetry Stream Bar */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Continuous 24/7 Scrolling Telemetry Ticker */}
        <div className="h-9 bg-[#050b1c]/85 backdrop-blur-md border-b border-cyan-500/20 px-4 flex items-center justify-between gap-4 overflow-hidden">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300">
              {activeRouteLabel}
            </span>
          </div>

          <div className="flex-1 overflow-hidden relative hidden sm:block">
            <div className="animate-marquee font-mono-tech text-[10px] tracking-widest uppercase text-cyan-400/75 whitespace-nowrap">
              <span className="mx-6">
                SYS_STATUS: NOMINAL // LEDGER_EVENTS: {txCount} // ENGINE: DETERMINISTIC_V2 // LIQUIDITY: {formatCurrency(availableBalance)} // HOLOGRAM_STREAM: ACTIVE
              </span>
              <span className="mx-6">
                SYS_STATUS: NOMINAL // LEDGER_EVENTS: {txCount} // ENGINE: DETERMINISTIC_V2 // LIQUIDITY: {formatCurrency(availableBalance)} // HOLOGRAM_STREAM: ACTIVE
              </span>
            </div>
          </div>

          <span className="font-mono-tech text-[11px] text-emerald-300 shrink-0">
            UTC+5:30 // {clock}
          </span>
        </div>

        <header className="h-14 bg-[#060d1f]/85 backdrop-blur-xl border-b border-cyan-500/20 px-4 sm:px-6 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-cyan-300 hover:bg-cyan-500/10"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-cyan-200 text-xs tracking-widest">
            FINTWIN OS
          </span>
          <span className="font-mono-tech text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-2.5 py-1 rounded-full">
            {formatCurrency(availableBalance)}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-up">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
