const STATUS_STYLES = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'On Break': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  High: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'En Route': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Allocated: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'Auto-Allocated': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Available: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'On Trip': 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  'Manual Override': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Delayed: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Maintenance: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Normal: 'bg-slate-600/40 text-slate-300 border-slate-500/30',
}

export default function StatusBadge({ status }) {
  const styleClass =
    STATUS_STYLES[status] || 'bg-slate-600/40 text-slate-200 border-slate-500/30'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styleClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Delayed' || status === 'Maintenance'
            ? 'bg-rose-400'
            : status === 'Pending' || status === 'On Break' || status === 'High'
              ? 'bg-amber-400'
              : status === 'Manual Override'
                ? 'bg-sky-400'
                : 'bg-emerald-400'
        }`}
      />
      {status}
    </span>
  )
}
