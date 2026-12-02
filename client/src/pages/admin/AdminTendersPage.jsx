import { useEffect, useState } from 'react';
import { Plus, Award, CheckCircle2, Layers } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import SlideOverDrawer from '../../components/SlideOverDrawer';
import api from '../../api/client';
import { formatINR, formatMT } from '../../utils/format';

export default function AdminTendersPage() {
  const [tenders, setTenders] = useState([]);
  const [demands, setDemands] = useState([]);
  const [manufacturers, setManufacturers] = useState([]);
  const [selectedTender, setSelectedTender] = useState(null);
  const [bids, setBids] = useState([]);
  const [selectedManufacturer, setSelectedManufacturer] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [awardSuccess, setAwardSuccess] = useState('');

  const [form, setForm] = useState({
    title: '',
    materialCategory: 'Compostable Bio-Resin',
    materialSpec: '',
    requiredQuantity: '',
    ceilingPrice: '185000',
    crmDemandIds: [],
  });

  const loadData = async () => {
    const [tRes, dRes, mRes] = await Promise.all([
      api.get('/tenders'),
      api.get('/admin/demands'),
      api.get('/admin/partners?role=MANUFACTURER'),
    ]);
    setTenders(tRes.data.tenders || []);
    setDemands(dRes.data.demands || []);
    const mfrs = mRes.data.partners || [];
    setManufacturers(mfrs);
    if (mfrs.length > 0 && !selectedManufacturer) {
      setSelectedManufacturer(mfrs[0]._id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openBidMatrix = async (tender) => {
    setSelectedTender(tender);
    setAwardSuccess('');
    const { data } = await api.get(`/tenders/${tender._id}/bids`);
    setBids(data.bids || []);
  };

  const toggleDemand = (demand) => {
    const exists = form.crmDemandIds.includes(demand._id);
    const nextIds = exists
      ? form.crmDemandIds.filter((id) => id !== demand._id)
      : [...form.crmDemandIds, demand._id];

    const selectedItems = demands.filter((d) => nextIds.includes(d._id));
    const totalMt = selectedItems.reduce((s, d) => s + d.quantityMt, 0);
    const combinedSpecs = selectedItems.map((d) => d.materialSpec).join(' + ');

    setForm((prev) => ({
      ...prev,
      crmDemandIds: nextIds,
      requiredQuantity: totalMt ? String(totalMt) : prev.requiredQuantity,
      materialSpec: combinedSpecs || prev.materialSpec,
      title: selectedItems.length
        ? `${selectedItems[0].clientName}${selectedItems.length > 1 ? ` + ${selectedItems.length - 1} Aggregated` : ''} Packaging Lot`
        : prev.title,
    }));
  };

  const handleCreateTender = async (e) => {
    e.preventDefault();
    await api.post('/tenders', form);
    setCreateOpen(false);
    setForm({
      title: '',
      materialCategory: 'Compostable Bio-Resin',
      materialSpec: '',
      requiredQuantity: '',
      ceilingPrice: '185000',
      crmDemandIds: [],
    });
    loadData();
  };

  const handleAwardPo = async (bidId) => {
    if (!selectedTender || !selectedManufacturer) return;
    const { data } = await api.post(`/tenders/${selectedTender._id}/award`, {
      bidId,
      manufacturerId: selectedManufacturer,
    });
    setAwardSuccess(`PO ${data.order.poNumber} awarded and assigned to ${data.order.manufacturerId?.companyName}!`);
    await loadData();
    const bidsRes = await api.get(`/tenders/${selectedTender._id}/bids`);
    setBids(bidsRes.data.bids || []);
    setSelectedTender((prev) => ({ ...prev, status: 'AWARDED' }));
  };

  return (
    <AppShell
      title="Tender Management & Procurement Hub"
      subtitle="Aggregate CRM demand into sealed tenders, compare L1/L2 bids, and award converter POs"
      actions={
        <button
          onClick={() => setCreateOpen(true)}
          className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Float New Tender
        </button>
      }
    >
      <div className="space-y-6">
        {/* Tenders Table */}
        <div className="bg-surface border border-border rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-ink">Active &amp; Awarded Tenders</h2>
            <span className="text-xs text-muted-slate">{tenders.length} tenders total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tender ID</th>
                  <th className="px-4 py-3 font-semibold">Specification</th>
                  <th className="px-4 py-3 font-semibold">Volume</th>
                  <th className="px-4 py-3 font-semibold">Ceiling (₹/MT)</th>
                  <th className="px-4 py-3 font-semibold">Bids</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Bid Matrix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenders.map((t) => (
                  <tr key={t._id} className="hover:bg-canvas-alt">
                    <td className="px-4 py-3 font-mono font-semibold text-ink tabular-nums">
                      {t.tenderCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{t.title}</p>
                      <p className="text-[11px] text-muted-slate">{t.materialSpec}</p>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatMT(t.requiredQuantity)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(t.ceilingPrice)}</td>
                    <td className="px-4 py-3 font-mono tabular-nums font-semibold">{t.bidCount}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={t.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openBidMatrix(t)}
                        className="px-3 py-1.5 rounded border border-emerald-primary text-emerald-primary hover:bg-emerald-tint text-xs font-semibold"
                      >
                        Compare Bids ({t.bidCount})
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bid Comparison Matrix Drawer */}
      <SlideOverDrawer
        open={Boolean(selectedTender)}
        onClose={() => setSelectedTender(null)}
        title={`Bid Comparison Matrix · ${selectedTender?.tenderCode || ''}`}
        subtitle={`${selectedTender?.title || ''} · ${formatMT(selectedTender?.requiredQuantity || 0)}`}
        width="max-w-3xl"
      >
        <div className="space-y-5">
          {awardSuccess && (
            <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {awardSuccess}
            </div>
          )}

          {selectedTender?.status === 'OPEN' && (
            <div className="p-4 rounded-lg bg-canvas-alt border border-border flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink">Assign Converter Manufacturer for PO</p>
                <p className="text-[11px] text-muted-slate">
                  Selected facility receives the Order &amp; Batch immediately upon PO award.
                </p>
              </div>
              <select
                value={selectedManufacturer}
                onChange={(e) => setSelectedManufacturer(e.target.value)}
                className="px-3 py-2 rounded border border-border-strong bg-surface text-xs font-medium text-ink"
              >
                {manufacturers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.companyName} ({m.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          {bids.length === 0 ? (
            <div className="p-6 text-center border border-border rounded-lg text-xs text-muted">
              No vendor bids submitted yet for this tender.
            </div>
          ) : (
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Rank &amp; Vendor</th>
                    <th className="px-4 py-3 font-semibold">Rate (₹/MT)</th>
                    <th className="px-4 py-3 font-semibold">Total Value</th>
                    <th className="px-4 py-3 font-semibold">Lead Time</th>
                    <th className="px-4 py-3 font-semibold">Cert Status</th>
                    <th className="px-4 py-3 font-semibold text-right">PO Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bids.map((b) => (
                    <tr
                      key={b._id}
                      className={b.isL1 ? 'bg-emerald-tint/70' : 'bg-surface'}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.isL1
                                ? 'bg-emerald-primary text-white'
                                : 'bg-surface-low text-muted'
                            }`}
                          >
                            {b.rank}
                          </span>
                          <div>
                            <p className="font-semibold text-ink">{b.vendorId?.companyName}</p>
                            <p className="text-[11px] text-muted-slate">{b.vendorId?.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                        {formatINR(b.unitPrice)}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-ink tabular-nums">
                        {formatINR(b.totalPrice)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{b.leadTimeDays} days</td>
                      <td className="px-4 py-3 text-[11px] text-muted">{b.certStatus}</td>
                      <td className="px-4 py-3 text-right">
                        {selectedTender?.status === 'OPEN' ? (
                          <button
                            onClick={() => handleAwardPo(b._id)}
                            className="px-3 py-1.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Award className="w-3.5 h-3.5" /> Award PO
                          </button>
                        ) : (
                          <StatusPill status={b.status} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SlideOverDrawer>

      {/* Create Tender Drawer */}
      <SlideOverDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Float New Aggregated Tender"
        subtitle="Optionally bundle pre-converted CrmDemand lots into a sealed reverse tender"
      >
        <form onSubmit={handleCreateTender} className="space-y-4">
          <div className="bg-surface-low border border-border rounded-lg p-3.5">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-emerald-primary" />
              <p className="text-xs font-bold text-ink">Select Pre-Converted CRM Demand Lots (Optional)</p>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {demands
                .filter((d) => d.status === 'UNBUNDLED')
                .map((d) => {
                  const checked = form.crmDemandIds.includes(d._id);
                  return (
                    <label
                      key={d._id}
                      className={`flex items-center justify-between p-2.5 rounded border text-xs cursor-pointer ${
                        checked
                          ? 'bg-emerald-tint border-emerald-primary'
                          : 'bg-surface border-border'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDemand(d)}
                          className="accent-emerald-primary"
                        />
                        <div>
                          <p className="font-semibold text-ink">{d.clientName}</p>
                          <p className="text-[11px] text-muted-slate">{d.materialSpec}</p>
                        </div>
                      </div>
                      <span className="font-mono font-semibold tabular-nums">{formatMT(d.quantityMt)}</span>
                    </label>
                  );
                })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Tender Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm"
              placeholder="e.g. PBAT + PLA Compostable Pouches"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Material Category</label>
              <select
                value={form.materialCategory}
                onChange={(e) => setForm({ ...form, materialCategory: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm bg-surface"
              >
                <option>Compostable Bio-Resin</option>
                <option>Flexible PCR Film</option>
                <option>Rigid rHDPE / rPP</option>
                <option>Bagasse / Molded Fiber</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Required Quantity (MT)</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.requiredQuantity}
                onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
                placeholder="45"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Technical Material Spec</label>
            <textarea
              required
              rows={2}
              value={form.materialSpec}
              onChange={(e) => setForm({ ...form, materialSpec: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm"
              placeholder="ISO-17088 certified, 60 micron thickness..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Ceiling Price (₹ / MT)</label>
            <input
              type="number"
              required
              value={form.ceilingPrice}
              onChange={(e) => setForm({ ...form, ceilingPrice: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
          >
            Publish Sealed Tender
          </button>
        </form>
      </SlideOverDrawer>
    </AppShell>
  );
}
