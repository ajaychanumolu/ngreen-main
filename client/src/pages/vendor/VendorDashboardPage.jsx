import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gavel, PackageCheck, Truck, Wallet, ArrowRight } from 'lucide-react';
import AppShell from '../../components/AppShell';
import KpiCard from '../../components/KpiCard';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatINR, formatMT } from '../../utils/format';

export default function VendorDashboardPage() {
  const { user } = useAuth();
  const [tenders, setTenders] = useState([]);
  const [orders, setOrders] = useState([]);
  const [creditOrders, setCreditOrders] = useState([]);

  const loadData = async () => {
    const [tRes, oRes, cRes] = await Promise.all([
      api.get('/tenders?status=OPEN'),
      api.get('/orders'),
      api.get('/credits/orders'),
    ]);
    setTenders(tRes.data.tenders || []);
    setOrders(oRes.data.orders || []);
    setCreditOrders(cRes.data.orders || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDispatchRawMaterial = async (orderId) => {
    await api.patch(`/orders/${orderId}/vendor-dispatch`);
    loadData();
  };

  const ownedMt = creditOrders
    .filter((c) => c.status === 'COMPLETED')
    .reduce((sum, c) => sum + c.quantityMt, 0);

  return (
    <AppShell
      title={user?.companyName || 'Vendor Portal'}
      subtitle="Bid on aggregated N Green tenders, dispatch raw polymers, and manage EPR plastic credits"
      actions={
        <Link
          to="/vendor/tenders"
          className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
        >
          Browse Open Tenders <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Open Tenders"
            value={tenders.length}
            subtitle="Active sealed reverse tenders"
            icon={Gavel}
            accent="emerald"
          />
          <KpiCard
            title="Awarded POs"
            value={orders.length}
            subtitle={`${orders.filter((o) => o.vendorDispatchStatus === 'PENDING').length} awaiting dispatch`}
            icon={PackageCheck}
            accent="cobalt"
          />
          <KpiCard
            title="Dispatched Lots"
            value={orders.filter((o) => o.vendorDispatchStatus === 'DISPATCHED').length}
            subtitle="Delivered to converter facilities"
            icon={Truck}
            accent="amber"
          />
          <KpiCard
            title="EPR Credits Owned"
            value={formatMT(ownedMt)}
            subtitle={`${creditOrders.length} total credit trades`}
            icon={Wallet}
            accent="teal"
          />
        </div>

        {/* Urgent Closing Tenders */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-ink">Urgent Closing Tenders</h2>
            <Link to="/vendor/tenders" className="text-xs font-semibold text-emerald-primary hover:underline">
              Submit Sealed Bid →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tender ID</th>
                  <th className="px-4 py-3 font-semibold">Material Spec</th>
                  <th className="px-4 py-3 font-semibold">Volume</th>
                  <th className="px-4 py-3 font-semibold">Ceiling Rate</th>
                  <th className="px-4 py-3 font-semibold">My Bid</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenders.map((t) => (
                  <tr key={t._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{t.tenderCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{t.title}</p>
                      <p className="text-[11px] text-muted-slate">{t.materialSpec}</p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(t.requiredQuantity)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(t.ceilingPrice)}/MT</td>
                    <td className="px-4 py-3">
                      {t.myBid ? (
                        <span className="font-mono font-semibold text-emerald-primary">
                          {formatINR(t.myBid.unitPrice)}/MT
                        </span>
                      ) : (
                        <span className="text-muted-slate">Not submitted</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to="/vendor/tenders"
                        className="px-3 py-1.5 rounded border border-emerald-primary text-emerald-primary hover:bg-emerald-tint text-xs font-semibold"
                      >
                        {t.myBid ? 'Update Bid' : 'Bid Now'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Awarded POs & Raw Material Dispatch */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-sm font-display font-bold text-ink">
              Awarded Purchase Orders &amp; Raw Material Dispatch
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">PO Number</th>
                  <th className="px-4 py-3 font-semibold">Product &amp; Converter</th>
                  <th className="px-4 py-3 font-semibold">Order Qty</th>
                  <th className="px-4 py-3 font-semibold">PO Value</th>
                  <th className="px-4 py-3 font-semibold">RM Dispatch</th>
                  <th className="px-4 py-3 font-semibold">Production</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono font-semibold text-ink">{o.poNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{o.productName}</p>
                      <p className="text-[11px] text-muted-slate">
                        To: {o.manufacturerId?.companyName} ({o.manufacturerId?.city})
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantity)}</td>
                    <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.vendorDispatchStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={o.productionStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {o.vendorDispatchStatus === 'PENDING' ? (
                        <button
                          onClick={() => handleDispatchRawMaterial(o._id)}
                          className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
                        >
                          Mark RM Dispatched
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted-slate">Dispatched</span>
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
