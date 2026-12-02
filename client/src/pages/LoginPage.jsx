import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, ShieldCheck, ArrowRight, Building2, Factory, Recycle, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHomeRoute } from '../utils/format';

const DEMO_ACCOUNTS = [
  {
    role: 'ADMIN',
    label: 'Admin HQ',
    email: 'admin@ngreen.in',
    org: 'N Green Operations',
    icon: ShieldCheck,
    badge: 'bg-emerald-tint text-emerald-primary border-emerald-primary/20',
  },
  {
    role: 'VENDOR',
    label: 'Vendor',
    email: 'vendor@ecoresin.in',
    org: 'EcoResin BioPolymers',
    icon: Building2,
    badge: 'bg-cobalt-tint text-cobalt-tertiary border-cobalt-tertiary/20',
  },
  {
    role: 'MANUFACTURER',
    label: 'Manufacturer',
    email: 'mfr@greenpack.in',
    org: 'GreenPack Converters',
    icon: Factory,
    badge: 'bg-amber-tint text-amber-warn border-amber-warn/20',
  },
  {
    role: 'RECYCLER',
    label: 'Recycler',
    email: 'recycler@ecocompost.in',
    org: 'EcoCompost India',
    icon: Recycle,
    badge: 'bg-teal-tint text-teal-secondary border-teal-secondary/20',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@ngreen.in');
  const [password, setPassword] = useState('Demo@123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(getRoleHomeRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@123');
    setError('');
    setSubmitting(true);
    try {
      const user = await login(demoEmail, 'Demo@123');
      navigate(getRoleHomeRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed. Ensure DB is seeded.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col lg:flex-row">
      {/* Left Brand / Industrial Ecology OS Panel */}
      <div className="lg:w-1/2 bg-inverse-surface text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-none">N Green OS</p>
              <p className="text-xs text-slate-300 mt-1">Industrial Ecology OS · v2.6</p>
            </div>
          </div>

          <h1 className="mt-12 text-3xl lg:text-4xl font-display font-bold leading-tight tracking-tight">
            Industrial Circularity &amp; Plastic Credit Clearing Platform
          </h1>
          <p className="mt-4 text-sm text-slate-300 max-w-lg leading-relaxed">
            Unified B2B sustainable packaging aggregation, sealed reverse-tender clearing,
            CPCB QR batch traceability, and statutory EPR Plastic Credit settlement.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Tender Volume
            </p>
            <p className="mt-1 text-xl font-display font-bold tabular-nums">1,480 MT</p>
            <p className="text-[11px] text-emerald-300 mt-0.5">Q1 2026 Aggregated</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              CPCB Credits
            </p>
            <p className="mt-1 text-xl font-display font-bold tabular-nums">Cat I – IV</p>
            <p className="text-[11px] text-emerald-300 mt-0.5">Instant EPR Certificates</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Traceability
            </p>
            <p className="mt-1 text-xl font-display font-bold tabular-nums">100% QR</p>
            <p className="text-[11px] text-emerald-300 mt-0.5">Batch-Level QC Audit</p>
          </div>
        </div>
      </div>

      {/* Right Sign In & Demo Switcher */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-14">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-surface border border-border rounded-lg p-7">
            <h2 className="text-xl font-display font-bold text-ink">Sign in to N Green Portal</h2>
            <p className="text-xs text-muted mt-1">
              Access your Admin, Vendor, Manufacturer, or Recycler workspace.
            </p>

            {error && (
              <div className="mt-4 p-3 rounded bg-danger-tint text-danger-primary text-xs font-medium border border-danger-primary/20">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong bg-surface text-sm text-ink focus:outline-none focus:border-emerald-primary"
                  placeholder="name@company.in"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong bg-surface text-sm text-ink focus:outline-none focus:border-emerald-primary"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs">
              <span className="text-muted">New ecosystem partner?</span>
              <Link to="/register" className="font-semibold text-emerald-primary hover:underline">
                Partner Onboarding &amp; KYC →
              </Link>
            </div>
          </div>

          {/* Demo Role Switcher */}
          <div className="bg-surface border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-primary" />
                <span className="text-xs font-bold uppercase tracking-wider text-ink">
                  1-Click Demo Role Switcher
                </span>
              </div>
              <span className="text-[11px] font-mono text-muted-slate">Pass: Demo@123</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc.email)}
                    className="text-left p-3 rounded border border-border hover:border-emerald-primary bg-canvas-alt hover:bg-emerald-tint/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${acc.badge}`}>
                        <Icon className="w-3 h-3" />
                        {acc.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-ink truncate">{acc.org}</p>
                    <p className="text-[11px] font-mono text-muted-slate truncate">{acc.email}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
