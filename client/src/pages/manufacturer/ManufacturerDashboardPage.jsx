import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Factory, QrCode, CheckCircle2, Truck, ArrowRight, ShieldCheck } from 'lucide-react';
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
import { formatMT } from '../../utils/format';

const CAPACITY_DATA = [
  { month: 'Oct', dispatched: 42, capacity: 70 },
  { month: 'Nov', dispatched: 51, capacity: 70 },
  { month: 'Dec', dispatched: 58, capacity: 75 },
  { month: 'Jan', dispatched: 62, capacity: 75 },
  { month: 'Feb', dispatched: 66, capacity: 80 },
  { month: 'Mar', dispatched: 71, capacity: 80 },
];

export default function ManufacturerDashboardPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.data.orders || []));
  }, []);

  return (
    <AppShell
      title={`${user?.companyName || 'GreenPack India'} — Manufacturing Portal`}
      subtitle="Track incoming vendor raw material dispatches, log QC & CPCB QR batches, and monitor plant capacity"
      actions={
        <Link
          to="/manufacturer/orders"
          className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
        >
          Production &amp; QC Workspace <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="Active Orders"
            value={orders.length}
            subtitle={`${orders.filter((o) => o.vendorDispatchStatus === 'DISPATCHED').length} RM received`}
            icon={Factory}
            accent="amber"
          />
          <KpiCard
            title="QC Passed Batches"
            value={orders.filter((o) => o.productionStatus === 'QC_PASSED').length}
            subtitle="CPCB QR serialized"
            icon={QrCode}
            accent="teal"
          />
          <KpiCard
            title="Dispatched POs"
            value={orders.filter((o) => o.productionStatus === 'DISPATCHED').length}
            subtitle="Delivered to buyer hub"
            icon={Truck}
            accent="cobalt"
          />
          <KpiCard
            title="Active Certifications"
            value="3"
            subtitle="ISO-17088 · CPCB · CIPET"
            icon={CheckCircle2}
            accent="emerald"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-ink">Active Aggregated Orders</h2>
              <Link to="/manufacturer/orders" className="text-xs font-semibold text-emerald-primary hover:underline">
                Log QC &amp; QR →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order ID</th>
                    <th className="px-4 py-3 font-semibold">Product &amp; Spec</th>
                    <th className="px-4 py-3 font-semibold">Qty</th>
                    <th className="px-4 py-3 font-semibold">Vendor RM Status</th>
                    <th className="px-4 py-3 font-semibold">Production Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="px-4 py-3 font-mono font-semibold text-ink">{o.poNumber}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{o.productName}</p>
                        <p className="text-[11px] text-muted-slate">{o.materialSpec}</p>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">{formatMT(o.quantity)}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={o.vendorDispatchStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={o.productionStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-surface border border-border rounded-lg p-5">
              <h2 className="text-sm font-display font-bold text-ink mb-1">
                Monthly Dispatch vs. Capacity (MT)
              </h2>
              <p className="text-xs text-muted mb-3">Plant utilization telemetry</p>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CAPACITY_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip />
                    <Bar dataKey="dispatched" name="Dispatched MT" fill="#006948" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="capacity" name="Capacity MT" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-lg p-5 space-y-2.5">
              <h2 className="text-sm font-display font-bold text-ink">Active Certifications Vault</h2>
              {['ISO-17088 Compostable Film', 'CPCB PWM Producer Reg', 'CIPET Biodegradability Test'].map(
                (cert) => (
                  <div
                    key={cert}
                    className="flex items-center justify-between p-2.5 rounded bg-canvas-alt border border-border text-xs"
                  >
                    <span className="font-medium text-ink flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-primary" />
                      {cert}
                    </span>
                    <StatusPill status="APPROVED" label="Valid" />
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
