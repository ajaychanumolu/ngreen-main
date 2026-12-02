import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gavel,
  Coins,
  PackageCheck,
  Wallet,
  Factory,
  QrCode,
  Gauge,
  Recycle,
  BookOpenCheck,
  LogOut,
  ShieldCheck,
  Leaf,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusPill from './StatusPill';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin/overview', label: 'Command Centre', icon: LayoutDashboard },
    { to: '/admin/tenders', label: 'Tender Hub & Bids', icon: Gavel },
    { to: '/admin/credits', label: 'Credit Oversight', icon: Coins },
  ],
  VENDOR: [
    { to: '/vendor/dashboard', label: 'Vendor Dashboard', icon: LayoutDashboard },
    { to: '/vendor/tenders', label: 'Open Tenders', icon: Gavel },
    { to: '/vendor/marketplace', label: 'Credit Marketplace', icon: Coins },
    { to: '/vendor/wallet', label: 'My Credit Wallet', icon: Wallet },
  ],
  MANUFACTURER: [
    { to: '/manufacturer/dashboard', label: 'Operations Hub', icon: Factory },
    { to: '/manufacturer/orders', label: 'Production, QC & QR', icon: QrCode },
    { to: '/manufacturer/capacity', label: 'Capacity & Payouts', icon: Gauge },
  ],
  RECYCLER: [
    { to: '/recycler/dashboard', label: 'Recycler Hub', icon: Recycle },
    { to: '/recycler/mint', label: 'Waste Intake & Mint', icon: PackageCheck },
    { to: '/recycler/sales', label: 'Credit Sales Ledger', icon: BookOpenCheck },
  ],
};

export default function AppShell({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-surface border-r border-border flex flex-col justify-between sticky top-0 h-screen no-print">
        <div>
          <div className="px-5 py-5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-primary text-white flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display font-bold text-base tracking-tight text-ink leading-none">
                N Green OS
              </p>
              <p className="text-[11px] font-medium text-muted-slate mt-1">
                Industrial Ecology OS
              </p>
            </div>
          </div>

          <div className="px-4 py-4">
            <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-muted-slate mb-2">
              {user?.role} Portal
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-emerald-tint text-emerald-primary font-semibold border border-emerald-primary/20'
                          : 'text-muted hover:bg-surface-low hover:text-ink'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-canvas-alt">
          <div className="mb-3">
            <p className="text-xs font-semibold text-ink truncate">{user?.companyName}</p>
            <p className="text-[11px] text-muted-slate truncate">{user?.fullName} · {user?.city}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-muted-slate truncate">
                {user?.cpcbRegNo || 'KYC Pending'}
              </span>
              <StatusPill status={user?.kycStatus || 'PENDING'} />
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded border border-border bg-surface text-xs font-semibold text-muted hover:text-danger-primary hover:border-danger-primary/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-surface border-b border-border px-8 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-display font-bold text-ink tracking-tight">{title}</h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-tint text-emerald-primary text-[11px] font-semibold">
                <ShieldCheck className="w-3 h-3" /> CPCB EPR Compliant
              </span>
            </div>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-3">{actions}</div>}
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
