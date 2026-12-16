export default function StatusBadge({ type, status }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {type && (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
            type === 'lost'
              ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30'
              : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30'
          }`}
        >
          {type}
        </span>
      )}
      {status && (
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
            status === 'resolved'
              ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              : 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-500/30'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              status === 'resolved' ? 'bg-slate-400' : 'bg-amber-500'
            }`}
          />
          {status}
        </span>
      )}
    </div>
  );
}
