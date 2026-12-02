import { useEffect, useState } from 'react';
import { Gavel, CheckCircle2 } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import SlideOverDrawer from '../../components/SlideOverDrawer';
import api from '../../api/client';
import { formatINR, formatMT } from '../../utils/format';

export default function VendorTendersPage() {
  const [tenders, setTenders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [unitPrice, setUnitPrice] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState('10');
  const [certStatus, setCertStatus] = useState('CPCB / ISO-17088 Verified');
  const [remarks, setRemarks] = useState('');
  const [toast, setToast] = useState('');

  const loadTenders = async () => {
    const { data } = await api.get('/tenders');
    setTenders(data.tenders || []);
  };

  useEffect(() => {
    loadTenders();
  }, []);

  const openBidDrawer = (tender) => {
    setSelected(tender);
    setUnitPrice(tender.myBid?.unitPrice ? String(tender.myBid.unitPrice) : String(Math.round(tender.ceilingPrice * 0.95)));
    setLeadTimeDays(tender.myBid?.leadTimeDays ? String(tender.myBid.leadTimeDays) : '10');
    setCertStatus(tender.myBid?.certStatus || 'CPCB / ISO-17088 Verified');
    setRemarks(tender.myBid?.remarks || '');
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    await api.post(`/tenders/${selected._id}/bids`, {
      unitPrice: Number(unitPrice),
      leadTimeDays: Number(leadTimeDays),
      certStatus,
      remarks,
    });
    setToast(`Sealed bid submitted for ${selected.tenderCode}!`);
    setSelected(null);
    loadTenders();
  };

  const autoTotal = selected ? (Number(unitPrice) || 0) * selected.requiredQuantity : 0;

  return (
    <AppShell
      title="Open Tender Marketplace & Bid Submission"
      subtitle="Review aggregated polymer & packaging dossiers and submit sealed reverse-tender quotes"
    >
      <div className="space-y-4">
        {toast && (
          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tenders.map((t) => (
            <div
              key={t._id}
              className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-cobalt-tertiary">
                    {t.tenderCode}
                  </span>
                  <StatusPill status={t.status} />
                </div>
                <h2 className="mt-2 text-base font-display font-bold text-ink">{t.title}</h2>
                <p className="mt-1 text-xs text-muted">{t.materialSpec}</p>

                <div className="mt-4 grid grid-cols-3 gap-3 p-3 rounded bg-canvas-alt border border-border text-xs">
                  <div>
                    <p className="text-[10px] uppercase text-muted-slate font-semibold">Required Qty</p>
                    <p className="font-mono font-bold text-ink tabular-nums mt-0.5">
                      {formatMT(t.requiredQuantity)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-slate font-semibold">Ceiling Rate</p>
                    <p className="font-mono font-bold text-ink tabular-nums mt-0.5">
                      {formatINR(t.ceilingPrice)}/MT
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-slate font-semibold">Bids Logged</p>
                    <p className="font-mono font-bold text-ink tabular-nums mt-0.5">{t.bidCount}</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                {t.myBid ? (
                  <div className="text-xs">
                    <span className="text-muted-slate">Your Quote: </span>
                    <span className="font-mono font-bold text-emerald-primary">
                      {formatINR(t.myBid.unitPrice)}/MT
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-slate">Sealed bid eligible</span>
                )}

                {t.status === 'OPEN' ? (
                  <button
                    onClick={() => openBidDrawer(t)}
                    className="px-4 py-2 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Gavel className="w-3.5 h-3.5" />
                    {t.myBid ? 'Update Sealed Bid' : 'Submit Sealed Bid'}
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-muted-slate">Tender Closed</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SlideOverDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Sealed Bid Submission · ${selected?.tenderCode || ''}`}
        subtitle={selected?.title}
      >
        <form onSubmit={handleSubmitBid} className="space-y-4">
          <div className="p-3.5 rounded-lg bg-surface-low border border-border text-xs space-y-1">
            <p className="font-semibold text-ink">Tender Dossier Summary</p>
            <p className="text-muted">Volume: <strong className="font-mono">{formatMT(selected?.requiredQuantity || 0)}</strong> · Ceiling: <strong className="font-mono">{formatINR(selected?.ceilingPrice || 0)}/MT</strong></p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              Quoted Unit Rate (₹ / MT)
            </label>
            <input
              type="number"
              required
              min={1}
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
            />
          </div>

          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/20 flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-primary">Auto-Calculated Total Bid Value</span>
            <span className="text-lg font-display font-bold text-emerald-primary font-mono tabular-nums">
              {formatINR(autoTotal)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Lead Time (Days)</label>
              <input
                type="number"
                required
                min={1}
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Certification</label>
              <input
                required
                value={certStatus}
                onChange={(e) => setCertStatus(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">Dispatch &amp; Quality Remarks</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm"
              placeholder="Include plant origin, freight terms, or batch COA availability..."
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
          >
            Lock &amp; Submit Sealed Bid
          </button>
        </form>
      </SlideOverDrawer>
    </AppShell>
  );
}
