import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gavel, Scale, Coins, UserCheck, ArrowRight, CheckCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { formatINR, formatMT } from '../../utils/format';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    try {
      const res = await api.get('/admin/overview');
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleApproveKyc = async (id) => {
    await api.patch(`/admin/partners/${id}/kyc`, { kycStatus: 'APPROVED' });
    loadOverview();
  };

  if (loading) {
    return (
      <AppShell title="N Green Aggregation Command Centre">
        <div className="p-8 text-sm text-muted">Loading command centre telemetry...</div>
      </AppShell>
    );
  }

  const kpis = data?.kpis || {};

  return (
    <AppShell
      title="N Green Aggregation Command Centre"
      subtitle="Unified procurement clearing, partner KYC verification, and EPR plastic credit oversight"
      actions={
        <Link
          to="/admin/tenders"
          className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
        >
          Open Tender Hub <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Open Tenders"
            value={kpis.openTenders ?? 0}
            subtitle={`${kpis.bidsCount ?? 0} sealed bids received`}
            icon={Gavel}
            accent="emerald"
          />
          <KpiCard
            title="Aggregated Volume"
            value={formatMT(kpis.totalMtAggregated || 0)}
            subtitle={`PO GMV: ${formatINR(kpis.totalPoGmv || 0)}`}
            icon={Scale}
            accent="cobalt"
          />
          <KpiCard
            title="Live Credit Liquidity"
            value={formatMT(kpis.liveCreditMt || 0)}
            subtitle={`${kpis.pendingListings ?? 0} batches pending audit`}
            icon={Coins}
            accent="teal"
          />
          <KpiCard
            title="Pending KYC Queue"
            value={kpis.pendingKycCount ?? 0}
            subtitle={`${kpis.unbundledDemands ?? 0} unbundled CRM demands`}
            icon={UserCheck}
            accent="amber"
          />
        </div>

        {/* Middle Grid: Live Tenders + Volume Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-ink">Live Tenders &amp; Bid Activity</h2>
              <Link to="/admin/tenders" className="text-xs font-semibold text-emerald-primary hover:underline">
                Manage Tenders →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Tender ID</th>
                    <th className="px-4 py-3 font-semibold">Material / Item Required</th>
                    <th className="px-4 py-3 font-semibold">Qty (MT)</th>
                    <th className="px-4 py-3 font-semibold">Bids</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(data?.recentTenders || []).map((t) => (
                    <tr key={t._id} className="hover:bg-canvas-alt">
                      <td className="px-4 py-3 font-mono font-semibold text-ink tabular-nums">
                        {t.tenderCode}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{t.title}</p>
                        <p className="text-[11px] text-muted-slate">{t.materialCategory}</p>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">{formatMT(t.requiredQuantity)}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold">{t.bidCount}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={t.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5 flex flex-col">
            <h2 className="text-sm font-display font-bold text-ink mb-1">Volume &amp; Credit Trend (MT)</h2>
            <p className="text-xs text-muted mb-4">Monthly aggregated resin vs. CPCB credit clearing</p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.volumeTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="tenderMt" name="Tender MT" fill="#006948" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="creditMt" name="Credit MT" fill="#006194" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Partner Onboarding Queue */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-ink">Partner Onboarding &amp; KYC Queue</h2>
            <span className="text-xs text-muted-slate">
              {(data?.pendingKycUsers || []).length} pending verification
            </span>
          </div>
          {(data?.pendingKycUsers || []).length === 0 ? (
            <div className="p-6 text-xs text-muted flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-primary" />
              All partner KYC dossiers are verified and approved.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Company</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">CPCB Reg #</th>
                    <th className="px-4 py-3 font-semibold">City</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.pendingKycUsers.map((u) => (
                    <tr key={u._id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{u.companyName}</p>
                        <p className="text-[11px] text-muted-slate">{u.fullName} · {u.email}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold">{u.role}</td>
                      <td className="px-4 py-3 font-mono">{u.cpcbRegNo || 'N/A'}</td>
                      <td className="px-4 py-3">{u.city}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={u.kycStatus} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleApproveKyc(u._id)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
                        >
                          Approve KYC
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
