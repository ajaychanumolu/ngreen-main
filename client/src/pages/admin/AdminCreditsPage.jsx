import { useEffect, useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

export default function AdminCreditsPage() {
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

  const handleApprove = async (id) => {
    await api.patch(`/credits/listings/${id}/approve`);
    loadData();
  };

  return (
    <AppShell
      title="Plastic Credit Registry & Settlement Oversight"
      subtitle="Verify recycler CPCB EPR batches and monitor live vendor credit trades"
    >
      <div className="space-y-6">
        {/* Verification Queue */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-ink">
              Recycler Credit Batch Verification Queue
            </h2>
            <span className="text-xs text-muted-slate">
              {listings.filter((l) => l.status === 'PENDING_ADMIN').length} awaiting approval
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Batch ID</th>
                  <th className="px-4 py-3 font-semibold">Recycler</th>
                  <th className="px-4 py-3 font-semibold">CPCB Ref #</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Available / Total</th>
                  <th className="px-4 py-3 font-semibold">Rate (₹/MT)</th>
                  <th className="px-4 py-3 font-semibold">Proof</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((l) => (
                  <tr key={l._id} className="hover:bg-canvas-alt">
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{l.listingCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{l.recyclerId?.companyName}</p>
                      <p className="text-[11px] text-muted-slate">{l.recyclerId?.city}</p>
                    </td>
                    <td className="px-4 py-3 font-mono">{l.cpcbRefNo}</td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[l.plasticCategory]}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatMT(l.availableMt)} / {formatMT(l.totalMt)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(l.pricePerMt)}</td>
                    <td className="px-4 py-3">
                      <a
                        href={l.proofDocUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-cobalt-tertiary hover:underline font-medium"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={l.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {l.status === 'PENDING_ADMIN' ? (
                        <button
                          onClick={() => handleApprove(l._id)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve to Marketplace
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-slate">Verified</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Credit Trades */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-display font-bold text-ink">
              Live Credit Trades &amp; Escrow Settlement Ledger
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Trade ID</th>
                  <th className="px-4 py-3 font-semibold">Seller (Recycler)</th>
                  <th className="px-4 py-3 font-semibold">Buyer (Vendor)</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Qty (MT)</th>
                  <th className="px-4 py-3 font-semibold">Gross Value</th>
                  <th className="px-4 py-3 font-semibold">Fee (1.5%)</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.tradeCode}</td>
                    <td className="px-4 py-3">{o.recyclerId?.companyName}</td>
                    <td className="px-4 py-3">{o.vendorId?.companyName}</td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[o.plasticCategory]}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantityMt)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums font-semibold">
                      {formatINR(o.grossAmount)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-muted">
                      {formatINR(o.platformFee)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
