import { Bookmark, Calendar, MapPin, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, resolveImageUrl } from '../utils/constants';
import StatusBadge from './StatusBadge';

export default function ItemCard({ item }) {
  const { isAuthenticated, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();
  const bookmarked = isBookmarked(item._id);
  const imageSrc = resolveImageUrl(item.image);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Sign in to save listings to your bookmarks', 'info');
      return;
    }
    try {
      const saved = await toggleBookmark(item._id);
      showToast(saved ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Link
      to={`/items/${item._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      {/* Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400 dark:text-slate-500">
            <Package className="h-8 w-8 stroke-[1.5]" />
            <span className="text-xs font-medium">{item.category}</span>
          </div>
        )}

        <div className="absolute left-3 top-3">
          <StatusBadge type={item.type} status={item.status} />
        </div>

        <button
          type="button"
          onClick={handleBookmark}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark item'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
            bookmarked
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white/85 text-slate-700 hover:bg-white dark:bg-slate-900/80 dark:text-slate-200'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
        </button>

        {item.reward && item.type === 'lost' && (
          <span className="absolute bottom-3 left-3 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            {item.reward}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {item.category}
          </span>
        </div>

        <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
          {item.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-400">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {formatDate(item.date)}
            </span>
            <span className="truncate font-medium text-slate-600 dark:text-slate-300">
              {item.isAnonymous ? 'Anonymous' : item.userId?.name || 'Community Member'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
