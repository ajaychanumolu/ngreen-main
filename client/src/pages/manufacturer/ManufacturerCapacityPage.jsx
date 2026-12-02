import { useEffect, useState } from 'react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { formatINR, formatMT } from '../../utils/format';

const LINES = [
  { name: 'Blown Film Extrusion Line A (PBAT/PLA)', used: 38, cap: 45 },
  { name: 'Multi-Layer Converting Line B (PCR Film)', used: 24, cap: 35 },
  { name: 'High-Speed Pouch Sealing Line C', used: 18, cap: 25 },
];

export default function ManufacturerCapacityPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.data.orders || []));
  }, []);

  return (
    <AppShell
      title="Capacity Planning & Payout Ledger"
      subtitle="Monitor monthly polymer processing capacity and escrow conversion payouts"
    >
      <div className="space-y-6">
        <div className="bg-surface border border-border rounded-lg p-6 space-y-4">
          <h2 className="text-sm font-display font-bold text-ink">
            Monthly Polymer Processing Capacity
          </h2>
          <div className="space-y-4">
            {LINES.map((line) => {
              const pct = Math.round((line.used / line.cap) * 100);
              return (
                <div key={line.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{line.name}</span>
                    <span className="font-mono text-muted tabular-nums">
                      {line.used} / {line.cap} MT ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-surface-low rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-primary rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-display font-bold text-ink">Conversion PO Payout Ledger</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Vendor Syndicate</th>
                  <th className="px-4 py-3 font-semibold">Volume</th>
                  <th className="px-4 py-3 font-semibold">Contract Value (₹)</th>
                  <th className="px-4 py-3 font-semibold">Escrow Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.poNumber}</td>
                    <td className="px-4 py-3">{o.vendorId?.companyName}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantity)}</td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill
                        status={o.productionStatus === 'DISPATCHED' ? 'COMPLETED' : 'IN_PRODUCTION'}
                        label={o.productionStatus === 'DISPATCHED' ? 'Escrow Released' : 'In Escrow'}
                      />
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
