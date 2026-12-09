import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const availableBalance = profile?.summary?.availableBalance ?? 0;

  return (
    <div className="min-h-screen flex bg-[#030712] text-slate-100 relative">
      <HoloBackground />

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/75 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Futuristic HUD Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#060d1f]/90 backdrop-blur-xl border-r border-cyan-500/20 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Emblem with Rotating Hologram Ring */}
        <div className="h-18 px-5 border-b border-cyan-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-dashed border-cyan-400/70 animate-orbit-slow" />
              <span className="absolute inset-1 rounded-full border border-emerald-400/40 animate-orbit-reverse" />
              <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-300/60 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.45)]">
                <Cpu className="w-4 h-4 text-cyan-300" />
              </div>
            </div>
            <div>
              <p className="font-display text-sm font-bold tracking-wider text-cyan-200">
                FINTWIN <span className="text-emerald-400">OS</span>
              </p>
              <p className="font-mono-tech text-[10px] tracking-widest uppercase text-cyan-400/75 flex items-center gap-1">
                <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
                Digital Twin Synced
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

        {/* Holographic Live Liquidity Core */}
        <div className="mx-4 mt-4 p-4 rounded-2xl bg-gradient-to-br from-cyan-950/60 via-slate-900/80 to-indigo-950/60 border border-cyan-400/30 animate-pulse-glow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300/80">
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
                ? 'text-rose-400 drop-shadow-[0_0_10px_rgba(251,113,133,0.45)]'
                : 'text-cyan-200 drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]'
            }`}
          >
            {formatCurrency(availableBalance)}
          </p>
          <p className="font-mono-tech text-[11px] text-slate-400 mt-1.5 truncate">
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
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.16)]'
                    : 'text-slate-400 border border-transparent hover:bg-cyan-500/5 hover:text-slate-100 hover:border-cyan-500/20'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                  )}
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400 group-hover:text-cyan-300'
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

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#060d1f]/85 backdrop-blur-xl border-b border-cyan-500/20 px-4 sm:px-6 flex items-center justify-between lg:hidden">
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
