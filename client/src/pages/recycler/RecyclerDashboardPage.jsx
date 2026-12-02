import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Coins, CheckCircle2, Wallet, ArrowRight } from 'lucide-react';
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
import { useAuth } from '../../context/AuthContext';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

const PROCESSING_CHART = [
  { month: 'Oct', intake: 48, minted: 44 },
  { month: 'Nov', intake: 56, minted: 52 },
  { month: 'Dec', intake: 65, minted: 60 },
  { month: 'Jan', intake: 74, minted: 70 },
  { month: 'Feb', intake: 82, minted: 78 },
  { month: 'Mar', intake: 95, minted: 88 },
];

export default function RecyclerDashboardPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadData = async () => {
    const [lRes, oRes] = await Promise.all([
      api.get('/credits/listings'),
      api.get('/credits/orders'),
    ]);
    setListings(lRes.data.listings || []);
    setOrders(oRes.data.orders || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCompleteTransfer = async (orderId) => {
    await api.patch(`/credits/orders/${orderId}/complete`);
    loadData();
  };

  const totalMinted = listings.reduce((s, l) => s + l.totalMt, 0);
  const availableMt = listings
    .filter((l) => l.status === 'LIVE' || l.status === 'PARTIALLY_SOLD')
    .reduce((s, l) => s + l.availableMt, 0);
  const pendingRequests = orders.filter((o) => o.status === 'REQUESTED');
  const netEarned = orders
    .filter((o) => o.status === 'COMPLETED')
    .reduce((s, o) => s + o.netPayout, 0);

  return (
    <AppShell
      title={`${user?.companyName || 'EcoCompost India'} — Facility Hub`}
      subtitle="Log end-of-life plastic processing batches, mint CPCB EPR credits, and approve vendor transfers"
      actions={
        <Link
          to="/recycler/mint"
          className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
        >
          Mint Plastic Credits <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Total Minted Volume"
            value={formatMT(totalMinted)}
            subtitle={`${listings.length} CPCB credit batches`}
            icon={Recycle}
            accent="teal"
          />
          <KpiCard
            title="Live Marketplace Stock"
            value={formatMT(availableMt)}
            subtitle="Available for vendor purchase"
            icon={Coins}
            accent="emerald"
          />
          <KpiCard
            title="Pending Requests"
            value={pendingRequests.length}
            subtitle="Awaiting credit transfer"
            icon={CheckCircle2}
            accent="amber"
          />
          <KpiCard
            title="Net Escrow Payouts"
            value={formatINR(netEarned)}
            subtitle="After 1.5% clearing fee"
            icon={Wallet}
            accent="cobalt"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-ink">
                Incoming Credit Purchase Requests
              </h2>
              <Link to="/recycler/sales" className="text-xs font-semibold text-emerald-primary hover:underline">
                Full Sales Ledger →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Request ID</th>
                    <th className="px-4 py-3 font-semibold">Vendor / Buyer</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Qty (MT)</th>
                    <th className="px-4 py-3 font-semibold">Net Payout</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="px-4 py-3 font-mono font-semibold text-ink">{o.tradeCode}</td>
                      <td className="px-4 py-3">{o.vendorId?.companyName}</td>
                      <td className="px-4 py-3">{CATEGORY_LABELS[o.plasticCategory]}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantityMt)}</td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                        {formatINR(o.netPayout)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {o.status === 'REQUESTED' ? (
                          <button
                            onClick={() => handleCompleteTransfer(o._id)}
                            className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
                          >
                            Approve &amp; Transfer
                          </button>
                        ) : (
                          <StatusPill status={o.status} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-lg p-5">
            <h2 className="text-sm font-display font-bold text-ink mb-1">
              Monthly Processing vs. Minting (MT)
            </h2>
            <p className="text-xs text-muted mb-4">EOL plastic intake vs. CPCB certified credits</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PROCESSING_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="intake" name="Waste Intake MT" fill="#006A61" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="minted" name="Credits Minted MT" fill="#006948" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
