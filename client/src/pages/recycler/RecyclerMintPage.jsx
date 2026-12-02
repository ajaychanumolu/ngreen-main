import { useEffect, useState } from 'react';
import { PackagePlus, CheckCircle2, FileText } from 'lucide-react';
import AppShell from '../../components/AppShell';
import StatusPill from '../../components/StatusPill';
import api from '../../api/client';
import { CATEGORY_LABELS, formatINR, formatMT } from '../../utils/format';

export default function RecyclerMintPage() {
  const [listings, setListings] = useState([]);
  const [plasticCategory, setPlasticCategory] = useState('CAT_IV_COMPOSTABLE');
  const [cpcbRefNo, setCpcbRefNo] = useState('CPCB-EPR-KA-2026-9210');
  const [totalMt, setTotalMt] = useState('35');
  const [pricePerMt, setPricePerMt] = useState('7500');
  const [proofFile, setProofFile] = useState(null);
  const [toast, setToast] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadListings = async () => {
    const { data } = await api.get('/credits/listings');
    setListings(data.listings || []);
  };

  useEffect(() => {
    loadListings();
  }, []);

  const handleMint = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('plasticCategory', plasticCategory);
      formData.append('cpcbRefNo', cpcbRefNo);
      formData.append('totalMt', totalMt);
      formData.append('pricePerMt', pricePerMt);
      if (proofFile) {
        formData.append('proofDoc', proofFile);
      }

      const { data } = await api.post('/credits/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setToast(
        `Batch ${data.listing.listingCode} minted and submitted for Admin CPCB verification!`
      );
      setProofFile(null);
      loadListings();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Waste Intake & Mint Plastic Credits Workspace"
      subtitle="Submit audited EOL waste processing proof to mint CPCB plastic credits for marketplace listing"
    >
      <div className="space-y-6">
        {toast && (
          <div className="p-3.5 rounded-lg bg-emerald-tint border border-emerald-primary/30 text-emerald-primary text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mint Form */}
          <form
            onSubmit={handleMint}
            className="bg-surface border border-border rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <PackagePlus className="w-4 h-4 text-emerald-primary" />
              <h2 className="text-sm font-display font-bold text-ink">Mint New Plastic Credit Lot</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">Plastic Category</label>
              <select
                value={plasticCategory}
                onChange={(e) => setPlasticCategory(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm bg-surface"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                CPCB Batch Reference #
              </label>
              <input
                required
                value={cpcbRefNo}
                onChange={(e) => setCpcbRefNo(e.target.value)}
                className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Processed MT</label>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  required
                  value={totalMt}
                  onChange={(e) => setTotalMt(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted mb-1">Ask Price (₹/MT)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={pricePerMt}
                  onChange={(e) => setPricePerMt(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-border-strong text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                CPCB Audit / Weighbridge Proof (Optional PDF)
              </label>
              <input
                type="file"
                accept=".pdf,.png,.jpg"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-muted file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-border file:text-xs file:font-semibold file:bg-canvas-alt"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded bg-emerald-primary hover:bg-emerald-hover text-white text-xs font-semibold disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Batch for Admin Verification'}
            </button>
          </form>

          {/* Active Listings */}
          <div className="lg:col-span-2 bg-surface border border-border rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="text-sm font-display font-bold text-ink">
                My Active Marketplace Listings
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas-alt border-b border-border text-[11px] uppercase tracking-wider text-muted-slate">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Listing ID</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">CPCB Ref #</th>
                    <th className="px-4 py-3 font-semibold">Available / Total</th>
                    <th className="px-4 py-3 font-semibold">Rate (₹/MT)</th>
                    <th className="px-4 py-3 font-semibold">Proof</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {listings.map((l) => (
                    <tr key={l._id}>
                      <td className="px-4 py-3 font-mono font-semibold text-ink">{l.listingCode}</td>
                      <td className="px-4 py-3">{CATEGORY_LABELS[l.plasticCategory]}</td>
                      <td className="px-4 py-3 font-mono">{l.cpcbRefNo}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        {formatMT(l.availableMt)} / {formatMT(l.totalMt)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">{formatINR(l.pricePerMt)}</td>
                      <td className="px-4 py-3">
                        <a
                          href={l.proofDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-cobalt-tertiary hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" /> Doc
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={l.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
