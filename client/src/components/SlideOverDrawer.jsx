import { X } from 'lucide-react';

export default function SlideOverDrawer({ open, onClose, title, subtitle, children, width = 'max-w-2xl' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} />
      <div
        className={`relative z-10 w-full ${width} bg-surface h-full border-l border-border rounded-l-xl flex flex-col overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-border flex items-start justify-between gap-4 bg-surface">
          <div>
            <h3 className="text-lg font-display font-bold text-ink">{title}</h3>
            {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded text-muted-slate hover:text-ink hover:bg-surface-low transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
