const TONE_MAP = {
  OPEN: 'bg-emerald-tint text-emerald-primary border-emerald-primary/20',
  LIVE: 'bg-emerald-tint text-emerald-primary border-emerald-primary/20',
  APPROVED: 'bg-emerald-tint text-emerald-primary border-emerald-primary/20',
  AWARDED: 'bg-cobalt-tint text-cobalt-tertiary border-cobalt-tertiary/20',
  COMPLETED: 'bg-emerald-tint text-emerald-primary border-emerald-primary/20',
  QC_PASSED: 'bg-teal-tint text-teal-secondary border-teal-secondary/20',
  DISPATCHED: 'bg-cobalt-tint text-cobalt-tertiary border-cobalt-tertiary/20',
  PARTIALLY_SOLD: 'bg-teal-tint text-teal-secondary border-teal-secondary/20',
  SUBMITTED: 'bg-cobalt-tint text-cobalt-tertiary border-cobalt-tertiary/20',
  PENDING: 'bg-amber-tint text-amber-warn border-amber-warn/20',
  PENDING_ADMIN: 'bg-amber-tint text-amber-warn border-amber-warn/20',
  IN_PRODUCTION: 'bg-amber-tint text-amber-warn border-amber-warn/20',
  REQUESTED: 'bg-amber-tint text-amber-warn border-amber-warn/20',
  UNBUNDLED: 'bg-surface-low text-muted border-border-strong',
  TENDERED: 'bg-cobalt-tint text-cobalt-tertiary border-cobalt-tertiary/20',
  REJECTED: 'bg-danger-tint text-danger-primary border-danger-primary/20',
  SOLD_OUT: 'bg-surface-low text-muted-slate border-border',
};

export default function StatusPill({ status, label }) {
  const cls = TONE_MAP[status] || 'bg-surface-low text-muted border-border';
  const display = label || String(status || '').replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}
    >
      {display}
    </span>
  );
}
