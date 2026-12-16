export default function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="aspect-[16/10] w-full animate-pulse bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-1.5">
          <div className="h-3.5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    </div>
  );
}
