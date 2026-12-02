import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHomeRoute } from '../utils/format';

const STEPS = [
  'Partner Role & Account',
  'Organization & GST',
  'CPCB Registration',
  'Confirm & Submit KYC',
];

export default function RegisterOnboardingPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    role: 'VENDOR',
    fullName: '',
    email: '',
    password: '',
    companyName: '',
    city: 'Mumbai',
    gstNumber: '',
    cpcbRegNo: '',
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const user = await register(form);
      navigate(getRoleHomeRoute(user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="bg-surface border-b border-border px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-primary text-white flex items-center justify-center">
            <Leaf className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-base text-ink">N Green OS</span>
        </div>
        <Link to="/login" className="text-xs font-semibold text-emerald-primary hover:underline">
          Already registered? Sign In →
        </Link>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-6 lg:p-10">
        <div className="mb-8">
          <h1 className="text-2xl font-display font-bold text-ink">
            Partner Facility &amp; Organization KYC Verification
          </h1>
          <p className="text-xs text-muted mt-1">
            Complete the 4-step CPCB-aligned onboarding dossier to access tenders and plastic credit clearing.
          </p>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <div
                key={label}
                className={`p-3 rounded-lg border text-xs ${
                  active
                    ? 'bg-emerald-tint border-emerald-primary text-emerald-primary font-semibold'
                    : done
                    ? 'bg-surface border-emerald-primary/40 text-ink'
                    : 'bg-surface border-border text-muted-slate'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-primary" />
                  ) : (
                    <span className="font-mono font-bold">0{num}</span>
                  )}
                  <span className="uppercase tracking-wider text-[10px]">Step {num}</span>
                </div>
                <p className="truncate">{label}</p>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-lg p-6 space-y-5">
          {error && (
            <div className="p-3 rounded bg-danger-tint text-danger-primary text-xs font-medium border border-danger-primary/20">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-2">
                  Select Ecosystem Role
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['VENDOR', 'MANUFACTURER', 'RECYCLER'].map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => update('role', r)}
                      className={`p-3 rounded border text-xs font-semibold transition-colors ${
                        form.role === r
                          ? 'bg-emerald-tint border-emerald-primary text-emerald-primary'
                          : 'bg-canvas-alt border-border text-muted hover:text-ink'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Full Name</label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-border-strong text-sm"
                    placeholder="e.g. Rohan Deshmukh"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Work Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-border-strong text-sm"
                    placeholder="rohan@company.in"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong text-sm"
                  placeholder="Minimum 6 characters"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5">
                  Registered Legal Entity / Company Name
                </label>
                <input
                  required
                  value={form.companyName}
                  onChange={(e) => update('companyName', e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong text-sm"
                  placeholder="e.g. GreenSphere Packaging Pvt Ltd"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">Facility City</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-border-strong text-sm"
                    placeholder="Pune"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted mb-1.5">GSTIN</label>
                  <input
                    required
                    value={form.gstNumber}
                    onChange={(e) => update('gstNumber', e.target.value)}
                    className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
                    placeholder="27AABCG1234K1Z5"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5">
                  CPCB EPR Registration Number
                </label>
                <input
                  required
                  value={form.cpcbRegNo}
                  onChange={(e) => update('cpcbRegNo', e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
                  placeholder="CPCB-EPR-MH-2026-0091"
                />
                <p className="text-[11px] text-muted-slate mt-1">
                  Required under Plastic Waste Management (Amendment) Rules for tender &amp; credit settlement.
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="bg-surface-low border border-border rounded-lg p-4 space-y-2 text-xs">
              <p className="font-bold text-ink text-sm">Review Onboarding Dossier</p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <span className="text-muted">Role:</span>
                <span className="font-semibold text-ink">{form.role}</span>
                <span className="text-muted">Contact:</span>
                <span className="font-semibold text-ink">{form.fullName} ({form.email})</span>
                <span className="text-muted">Company:</span>
                <span className="font-semibold text-ink">{form.companyName} · {form.city}</span>
                <span className="text-muted">GSTIN:</span>
                <span className="font-mono text-ink">{form.gstNumber}</span>
                <span className="text-muted">CPCB Reg #:</span>
                <span className="font-mono text-ink">{form.cpcbRegNo}</span>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-border flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded border border-border text-xs font-semibold text-muted hover:text-ink disabled:opacity-40 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
            >
              {step < 4 ? 'Continue' : submitting ? 'Submitting...' : 'Submit KYC & Enter Portal'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
