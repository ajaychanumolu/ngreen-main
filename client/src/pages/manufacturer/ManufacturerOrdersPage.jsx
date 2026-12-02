import { useEffect, useState } from 'react';
import { QrCode, Truck, CheckCircle2 } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import SlideOverDrawer from '../../components/SlideOverDrawer';
import api from '../../api/client';
import { formatMT } from '../../utils/format';

export default function ManufacturerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [qcPassRate, setQcPassRate] = useState('99.2');
  const [qrBatchRange, setQrBatchRange] = useState('');
  const [toast, setToast] = useState('');

  const loadOrders = async () => {
    const { data } = await api.get('/orders');
    setOrders(data.orders || []);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openQcDrawer = (order) => {
    setSelected(order);
    const suffix = order.poNumber.split('-').pop() || '088';
    setQcPassRate(order.qcPassRate ? String(order.qcPassRate) : '99.2');
    setQrBatchRange(order.qrBatchRange || `NGR-2026-B${suffix}-0001..50000`);
  };

  const handleSaveQc = async (e) => {
    e.preventDefault();
    await api.patch(`/orders/${selected._id}/qc-qr`, {
      qcPassRate: Number(qcPassRate),
      qrBatchRange,
    });
    setToast(`QC Pass Rate & CPCB QR Batch ${qrBatchRange} logged for ${selected.poNumber}!`);
    setSelected(null);
    loadOrders();
  };

  const handleDispatch = async (id, poNumber) => {
    await api.patch(`/orders/${id}/dispatch`);
    setToast(`Finished goods batch for ${poNumber} marked DISPATCHED!`);
    loadOrders();
  };

  return (
    <AppShell
      title="Production Tracking & CPCB Traceability Workspace"
      subtitle="Log batch QC pass rates, generate serialized CPCB QR ranges, and dispatch finished packaging"
    >
      <div className="space-y-5">
        {toast && (
          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        )}

        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-display font-bold text-ink">Assigned Production Batches</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Product &amp; Spec</th>
                  <th className="px-4 py-3 font-semibold">Qty</th>
                  <th className="px-4 py-3 font-semibold">Vendor RM</th>
                  <th className="px-4 py-3 font-semibold">QC Pass Rate</th>
                  <th className="px-4 py-3 font-semibold">CPCB QR Batch Range</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-canvas-alt">
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.poNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{o.productName}</p>
                      <p className="text-[11px] text-muted-slate">Vendor: {o.vendorId?.companyName}</p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantity)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.vendorDispatchStatus} />
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums font-semibold">
                      {o.qcPassRate ? `${o.qcPassRate}%` : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-cobalt-tertiary">
                      {o.qrBatchRange || 'Pending generation'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.productionStatus} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {o.productionStatus === 'IN_PRODUCTION' && (
                        <button
                          onClick={() => openQcDrawer(o)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <QrCode className="w-3.5 h-3.5" /> Log QC &amp; QR
                        </button>
                      )}
                      {o.productionStatus === 'QC_PASSED' && (
                        <button
                          onClick={() => handleDispatch(o._id, o.poNumber)}
                          className="px-3 py-1.5 rounded bg-cobalt-tertiary hover:opacity-90 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Truck className="w-3.5 h-3.5" /> Mark Dispatched
                        </button>
                      )}
                      {o.productionStatus === 'DISPATCHED' && (
                        <span className="text-[11px] text-muted-slate">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <SlideOverDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Batch Inspector · ${selected?.poNumber || ''}`}
        subtitle={selected?.productName}
      >
        <form onSubmit={handleSaveQc} className="space-y-4">
          <div className="p-3.5 rounded-lg bg-surface-low border border-border text-xs">
            <p className="font-semibold text-ink">Material Spec: {selected?.materialSpec}</p>
            <p className="text-muted mt-0.5">Batch Volume: {formatMT(selected?.quantity || 0)}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              Batch QC Pass Rate (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="50"
              max="100"
              required
              value={qcPassRate}
              onChange={(e) => setQcPassRate(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              CPCB QR Batch Serialization Range
            </label>
            <input
              required
              value={qrBatchRange}
              onChange={(e) => setQrBatchRange(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
            />
            <p className="text-[11px] text-muted-slate mt-1">
              Auto-generated CPCB QR range printed on each packaging unit.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
          >
            Save QC Audit &amp; Activate QR Range
          </button>
        </form>
      </SlideOverDrawer>
    </AppShell>
  );
}
