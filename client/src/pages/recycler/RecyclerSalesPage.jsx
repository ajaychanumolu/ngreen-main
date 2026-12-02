import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

export default function RecyclerSalesPage() {
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState('');

  const loadOrders = async () => {
    const { data } = await api.get('/credits/orders');
    setOrders(data.orders || []);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleComplete = async (order) => {
    await api.patch(`/credits/orders/${order._id}/complete`);
    setToast(`Credits transferred for ${order.tradeCode}! CPCB Certificate issued to ${order.vendorId?.companyName}.`);
    loadOrders();
  };

  return (
    <AppShell
      title="Plastic Credit Sales Order Book & Escrow Ledger"
      subtitle="Approve incoming vendor credit purchases and track net escrow settlements"
    >
      <div className="space-y-4">
        {toast && (
          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        )}

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Trade ID</th>
                  <th className="px-4 py-3 font-semibold">Buyer (Vendor)</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Tonnage</th>
                  <th className="px-4 py-3 font-semibold">Rate / MT</th>
                  <th className="px-4 py-3 font-semibold">Gross Value</th>
                  <th className="px-4 py-3 font-semibold">Fee (1.5%)</th>
                  <th className="px-4 py-3 font-semibold">Net Payout</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Transfer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.tradeCode}</td>
                    <td className="px-4 py-3">{o.vendorId?.companyName}</td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[o.plasticCategory]}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantityMt)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(o.pricePerMt)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(o.grossAmount)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-muted">
                      {formatINR(o.platformFee)}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-primary tabular-nums">
                      {formatINR(o.netPayout)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.status === 'REQUESTED' ? (
                        <button
                          onClick={() => handleComplete(o)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
                        >
                          Approve &amp; Transfer
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-slate">Settled</span>
                      )}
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
