import { useEffect, useState } from 'react';
import { Coins, CheckCircle2, ShieldCheck } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import SlideOverDrawer from '../../components/SlideOverDrawer';
import api from '../../api/client';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

const CATEGORIES = ['ALL', 'CAT_I_RIGID', 'CAT_II_FLEXIBLE', 'CAT_III_MLP', 'CAT_IV_COMPOSTABLE'];

export default function VendorMarketplacePage() {
  const [listings, setListings] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [buyMt, setBuyMt] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const loadListings = async (cat = category) => {
    const { data } = await api.get(`/credits/listings?category=${cat}`);
    setListings(data.listings || []);
  };

  useEffect(() => {
    loadListings(category);
  }, [category]);

  const openBuyDrawer = (listing) => {
    setSelected(listing);
    setBuyMt(String(Math.min(10, listing.availableMt)));
    setError('');
  };

  const handleBuy = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/credits/orders', {
        listingId: selected._id,
        quantityMt: Number(buyMt),
      });
      setToast(`Purchase request ${data.order.tradeCode} placed for ${formatMT(buyMt)}! Pending recycler transfer.`);
      setSelected(null);
      loadListings(category);
    } catch (err) {
      setError(err.response?.data?.message || 'Purchase failed');
    }
  };

  const gross = selected ? (Number(buyMt) || 0) * selected.pricePerMt : 0;
  const fee = Math.round(gross * 0.015);

  return (
    <AppShell
      title="Plastic Credit Marketplace"
      subtitle="Buy CPCB-verified EPR Plastic Credits directly from audited Indian recyclers"
    >
      <div className="space-y-6">
        {toast && (
          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        )}

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                category === cat
                  ? 'bg-emerald-primary text-white border-emerald-primary'
                  : 'bg-surface text-muted border-border hover:border-emerald-primary/40'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map((l) => (
            <div
              key={l._id}
              className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-teal-secondary">{l.listingCode}</span>
                  <StatusPill status={l.status} />
                </div>
                <p className="mt-2 text-sm font-display font-bold text-ink">
                  {CATEGORY_LABELS[l.plasticCategory]}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {l.recyclerId?.companyName} · {l.recyclerId?.city}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-emerald-primary">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {l.cpcbRefNo}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 p-3 rounded bg-canvas-alt border border-border text-xs">
                  <div>
                    <p className="text-[10px] uppercase text-muted-slate font-semibold">Available</p>
                    <p className="font-mono font-bold text-ink tabular-nums mt-0.5">
                      {formatMT(l.availableMt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase text-muted-slate font-semibold">Rate / MT</p>
                    <p className="font-mono font-bold text-emerald-primary tabular-nums mt-0.5">
                      {formatINR(l.pricePerMt)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => openBuyDrawer(l)}
                disabled={l.availableMt <= 0}
                className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Coins className="w-3.5 h-3.5" /> Buy Credits
              </button>
            </div>
          ))}
        </div>
      </div>

      <SlideOverDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Buy Plastic Credits · ${selected?.listingCode || ''}`}
        subtitle={`${CATEGORY_LABELS[selected?.plasticCategory] || ''} · ${selected?.recyclerId?.companyName || ''}`}
      >
        <form onSubmit={handleBuy} className="space-y-4">
          {error && (
            <div className="p-3 rounded bg-danger-tint text-danger-primary text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="p-3.5 rounded-lg bg-surface-low border border-border text-xs space-y-1">
            <p className="text-muted">
              Available Balance: <strong className="font-mono text-ink">{formatMT(selected?.availableMt || 0)}</strong>
            </p>
            <p className="text-muted">
              Unit Price: <strong className="font-mono text-ink">{formatINR(selected?.pricePerMt || 0)} / MT</strong>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              Purchase Quantity (MT)
            </label>
            <input
              type="number"
              step="0.1"
              min={0.1}
              max={selected?.availableMt || 1000}
              required
              value={buyMt}
              onChange={(e) => setBuyMt(e.target.value)}
              className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
            />
          </div>

          <div className="p-4 rounded-lg bg-canvas-alt border border-border space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted">Gross Credit Value</span>
              <span className="font-mono font-semibold text-ink">{formatINR(gross)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">N Green Platform Clearing Fee (1.5%)</span>
              <span className="font-mono text-muted">{formatINR(fee)}</span>
            </div>
            <div className="pt-2 border-t border-border flex justify-between text-sm font-bold text-emerald-primary">
              <span>Escrow Settlement Total</span>
              <span className="font-mono">{formatINR(gross)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold"
          >
            Confirm &amp; Lock Credit Purchase
          </button>
        </form>
      </SlideOverDrawer>
    </AppShell>
  );
}
