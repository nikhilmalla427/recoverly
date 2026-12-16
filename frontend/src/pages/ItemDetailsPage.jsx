import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  MapPin,
  MessageSquare,
  Package,
  Tag,
  Trash2,
} from 'lucide-react';
import { itemService } from '../services/itemService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, resolveImageUrl } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import MatchSuggestions from '../components/MatchSuggestions';
import ContactModal from '../components/ContactModal';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, isBookmarked, toggleBookmark } = useAuth();
  const { showToast } = useToast();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDetails() {
      setLoading(true);
      setLoadingMatches(true);
      try {
        const [{ item: fetchedItem }, { matches: foundMatches }] = await Promise.all([
          itemService.getItemById(id),
          itemService.getItemMatches(id),
        ]);
        if (!active) return;
        setItem(fetchedItem);
        setMatches(foundMatches || []);
      } catch (err) {
        if (active) showToast(err.message, 'error');
      } finally {
        if (active) {
          setLoading(false);
          setLoadingMatches(false);
        }
      }
    }
    loadDetails();
    return () => {
      active = false;
    };
  }, [id, showToast]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Listing not found</h1>
        <Link
          to="/lost"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to listings
        </Link>
      </div>
    );
  }

  const isOwner = user && String(user._id) === String(item.userId?._id || item.userId);
  const canManage = isOwner || isAdmin;
  const bookmarked = isBookmarked(item._id);
  const imageSrc = resolveImageUrl(item.image);

  const handleToggleStatus = async () => {
    const nextStatus = item.status === 'open' ? 'resolved' : 'open';
    try {
      const { item: updated } = await itemService.updateItem(item._id, { status: nextStatus });
      setItem(updated);
      showToast(`Listing marked as ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing permanently?')) return;
    try {
      await itemService.deleteItem(item._id);
      showToast('Listing deleted', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const saved = await toggleBookmark(item._id);
      showToast(saved ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleContactClick = () => {
    if (!isAuthenticated) {
      showToast('Please sign in to contact the poster', 'info');
      navigate('/login');
      return;
    }
    setContactOpen(true);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="grid md:grid-cols-5">
          {/* Left Photo */}
          <div className="bg-slate-100 md:col-span-2 dark:bg-slate-800">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={item.title}
                className="h-72 w-full object-cover md:h-full"
              />
            ) : (
              <div className="flex h-72 w-full flex-col items-center justify-center gap-2 text-slate-400 md:h-full">
                <Package className="h-12 w-12 stroke-[1.5]" />
                <span className="text-sm font-medium">No photo provided</span>
              </div>
            )}
          </div>

          {/* Right Info */}
          <div className="flex flex-col p-6 sm:p-8 md:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge type={item.type} status={item.status} />
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {item.views || 0} views
                </span>
                <button
                  type="button"
                  onClick={handleBookmark}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-medium transition ${
                    bookmarked
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                  {bookmarked ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
              {item.title}
            </h1>

            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {item.category}
            </p>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.description}
            </p>

            {item.reward && item.type === 'lost' && (
              <div className="mt-4 inline-flex w-fit items-center rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                Reward offered: {item.reward}
              </div>
            )}

            {item.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>{item.location}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Calendar className="h-4 w-4 shrink-0 text-indigo-500" />
                <span>
                  {item.type === 'lost' ? 'Lost on ' : 'Found on '}
                  {formatDate(item.date)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: item.userId?.avatarColor || '#4F46E5' }}
                >
                  {(item.isAnonymous ? 'A' : item.userId?.name?.charAt(0)) || 'U'}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.isAnonymous ? 'Anonymous Poster' : item.userId?.name || 'Community Member'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Contact via {item.contactPreference === 'in-app' ? 'Secure In-App Message' : item.contactPreference}
                  </p>
                </div>
              </div>

              {canManage ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleStatus}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {item.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                  </button>
                  <Link
                    to={`/items/${item._id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleContactClick}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                >
                  <MessageSquare className="h-4 w-4" />
                  Contact {item.type === 'lost' ? 'Owner' : 'Finder'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Matching Engine Results */}
      <MatchSuggestions
        matches={matches}
        loading={loadingMatches}
        sourceType={item.type}
      />

      <ContactModal
        item={item}
        open={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
