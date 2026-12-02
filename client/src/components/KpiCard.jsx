export default function KpiCard({ title, value, subtitle, icon: Icon, accent = 'emerald' }) {
  const accentStyles = {
    emerald: 'bg-emerald-tint text-emerald-primary',
    teal: 'bg-teal-tint text-teal-secondary',
    cobalt: 'bg-cobalt-tint text-cobalt-tertiary',
    amber: 'bg-amber-tint text-amber-warn',
  };

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-slate">{title}</p>
        <p className="mt-2 text-2xl font-display font-bold text-ink tabular-nums tracking-tight">
          {value}
        </p>
        {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accentStyles[accent] || accentStyles.emerald}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
