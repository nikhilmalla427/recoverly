import { ArrowRight, Sparkles, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, resolveImageUrl } from '../utils/constants';
import StatusBadge from './StatusBadge';

export default function MatchSuggestions({ matches = [], loading = false, sourceType = 'lost' }) {
  const targetLabel = sourceType === 'lost' ? 'Found' : 'Lost';

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 via-white to-white p-6 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Smart Match Suggestions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Possible {targetLabel.toLowerCase()} items scored by category, keywords, location, and date
            </p>
          </div>
        </div>
      </div>

      {!matches.length ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-white/70 p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
          No strong {targetLabel.toLowerCase()} matches found yet. Check back soon as new reports are submitted.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {matches.map(({ item, matchScore, matchReasons }) => {
            const img = resolveImageUrl(item.image);
            return (
              <Link
                key={item._id}
                to={`/items/${item._id}`}
                className="group flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-600"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  {img ? (
                    <img src={img} alt={item.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[11px] font-medium text-slate-400">
                      No photo
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge type={item.type} />
                    <span className="rounded-full bg-indigo-600/10 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      {matchScore}% match
                    </span>
                  </div>

                  <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {item.title}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(item.date)}
                    </span>
                  </div>

                  {matchReasons?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {matchReasons.slice(0, 2).map((reason) => (
                        <span
                          key={reason}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 self-center text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
