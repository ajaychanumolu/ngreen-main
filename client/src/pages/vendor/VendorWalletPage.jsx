import { useEffect, useState } from 'react';
import { Printer, Award, ShieldCheck, X } from 'lucide-react';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

export default function VendorWalletPage() {
  const [orders, setOrders] = useState([]);
  const [certOrder, setCertOrder] = useState(null);

  useEffect(() => {
    api.get('/credits/orders').then((res) => setOrders(res.data.orders || []));
  }, []);

  const completed = orders.filter((o) => o.status === 'COMPLETED');
  const totalMt = completed.reduce((s, o) => s + o.quantityMt, 0);
  const totalValue = completed.reduce((s, o) => s + o.grossAmount, 0);

  return (
    <AppShell
      title="My Plastic Credit Wallet & Statutory Certificates"
      subtitle="Track settled EPR plastic credits and print CPCB Plastic Credit Transfer Certificates"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard
            title="Settled EPR Credits"
            value={formatMT(totalMt)}
            subtitle={`${completed.length} completed transfers`}
            icon={ShieldCheck}
            accent="emerald"
          />
          <KpiCard
            title="Total Credit Value"
            value={formatINR(totalValue)}
            subtitle="Statutory EPR compliance ledger"
            icon={Award}
            accent="cobalt"
          />
          <KpiCard
            title="Pending Transfers"
            value={orders.filter((o) => o.status === 'REQUESTED').length}
            subtitle="Awaiting recycler release"
            icon={Printer}
            accent="amber"
          />
        </div>

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-display font-bold text-ink">Plastic Credit Holdings &amp; Trades</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Trade ID</th>
                  <th className="px-4 py-3 font-semibold">Recycler Seller</th>
                  <th className="px-4 py-3 font-semibold">Plastic Category</th>
                  <th className="px-4 py-3 font-semibold">Quantity</th>
                  <th className="px-4 py-3 font-semibold">Total Value</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">CPCB Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.tradeCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{o.recyclerId?.companyName}</p>
                      <p className="text-[11px] font-mono text-muted-slate">
                        {o.listingId?.cpcbRefNo}
                      </p>
                    </td>
                    <td className="px-4 py-3">{CATEGORY_LABELS[o.plasticCategory]}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantityMt)}</td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                      {formatINR(o.grossAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.status === 'COMPLETED' ? (
                        <button
                          onClick={() => setCertOrder(o)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" /> View / Print Certificate
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-slate">Pending Transfer</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Printable CPCB Certificate Modal */}
      {certOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <div
            id="printable-certificate"
            className="bg-surface border-2 border-emerald-primary rounded-xl max-w-2xl w-full p-8 space-y-6"
          >
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-primary">
                  N Green Industrial Ecology OS · Statutory EPR Registry
                </p>
                <h3 className="text-xl font-display font-bold text-ink mt-1">
                  CPCB Plastic Credit Transfer Certificate
                </h3>
              </div>
              <button
                onClick={() => setCertOrder(null)}
                className="p-1.5 rounded hover:bg-surface-low text-muted-slate no-print"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-canvas-alt p-4 rounded-lg border border-border">
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">Certificate / Trade ID</p>
                <p className="font-mono font-bold text-ink text-sm mt-0.5">{certOrder.tradeCode}</p>
              </div>
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">CPCB Batch Reference</p>
                <p className="font-mono font-bold text-ink text-sm mt-0.5">
                  {certOrder.listingId?.cpcbRefNo}
                </p>
              </div>
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">Transferor (Recycler)</p>
                <p className="font-semibold text-ink mt-0.5">{certOrder.recyclerId?.companyName}</p>
                <p className="font-mono text-[11px] text-muted">{certOrder.recyclerId?.cpcbRegNo}</p>
              </div>
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">Transferee (Buyer)</p>
                <p className="font-semibold text-ink mt-0.5">{certOrder.vendorId?.companyName}</p>
                <p className="font-mono text-[11px] text-muted">{certOrder.vendorId?.cpcbRegNo}</p>
              </div>
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">Plastic Category</p>
                <p className="font-semibold text-ink mt-0.5">
                  {CATEGORY_LABELS[certOrder.plasticCategory]}
                </p>
              </div>
              <div>
                <p className="text-muted-slate uppercase text-[10px] font-semibold">Verified Tonnage Settled</p>
                <p className="font-mono font-bold text-emerald-primary text-base mt-0.5">
                  {formatMT(certOrder.quantityMt)}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-muted leading-relaxed">
              This certificate attests that the above plastic waste tonnage has been processed, audited,
              and transferred on the N Green Unified Clearing Registry in accordance with CPCB Extended
              Producer Responsibility (EPR) guidelines.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 no-print">
              <button
                onClick={() => setCertOrder(null)}
                className="px-4 py-2 rounded border border-border text-xs font-semibold text-muted"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
