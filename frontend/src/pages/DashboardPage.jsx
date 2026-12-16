import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Edit3,
  Mail,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { itemService } from '../services/itemService';
import { messageService } from '../services/messageService';
import { authService } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate, formatRelativeTime } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import ItemCard from '../components/ItemCard';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('posts');
  const [myItems, setMyItems] = useState([]);
  const [matchGroups, setMatchGroups] = useState([]);
  const [messages, setMessages] = useState({ inbox: [], sent: [], unreadCount: 0 });
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsRes, matchesRes, msgRes, bmRes] = await Promise.all([
        itemService.getMyItems(),
        itemService.getMyMatches(),
        messageService.getMyMessages(),
        authService.getBookmarks(),
      ]);
      setMyItems(itemsRes.items || []);
      setMatchGroups(matchesRes.groups || []);
      setMessages(msgRes);
      setBookmarks(bmRes.items || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'open' ? 'resolved' : 'open';
    try {
      const { item: updated } = await itemService.updateItem(item._id, { status: nextStatus });
      setMyItems((prev) => prev.map((it) => (it._id === item._id ? updated : it)));
      showToast(`Marked as ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await itemService.deleteItem(itemId);
      setMyItems((prev) => prev.filter((it) => it._id !== itemId));
      showToast('Listing removed', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkRead = async (msgId) => {
    try {
      await messageService.markRead(msgId);
      setMessages((prev) => ({
        ...prev,
        inbox: prev.inbox.map((m) => (m._id === msgId ? { ...m, read: true } : m)),
        unreadCount: Math.max(0, prev.unreadCount - 1),
      }));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openCount = myItems.filter((i) => i.status === 'open').length;
  const resolvedCount = myItems.filter((i) => i.status === 'resolved').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your active posts, smart recovery leads, and private messages
          </p>
        </div>
        <Link
          to="/post"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PlusCircle className="h-4 w-4" />
          New Listing
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Posted', value: myItems.length },
          { label: 'Open Cases', value: openCount },
          { label: 'Resolved', value: resolvedCount },
          { label: 'Unread Messages', value: messages.unreadCount },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {[
          { id: 'posts', label: `My Listings (${myItems.length})` },
          { id: 'matches', label: `Smart Matches (${matchGroups.length})`, icon: Sparkles },
          { id: 'messages', label: `Messages (${messages.inbox.length})`, icon: Mail },
          { id: 'bookmarks', label: `Bookmarks (${bookmarks.length})`, icon: Bookmark },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {Icon && <Icon className="h-4 w-4" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : activeTab === 'posts' ? (
          myItems.length ? (
            <div className="space-y-3">
              {myItems.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge type={item.type} status={item.status} />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {item.category} · {formatDate(item.date)}
                      </span>
                    </div>
                    <Link
                      to={`/items/${item._id}`}
                      className="mt-1.5 block truncate text-base font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                    >
                      {item.title}
                    </Link>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                    </button>
                    <Link
                      to={`/items/${item._id}/edit`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="You haven't posted any items yet"
              description="Report a lost or found item to begin tracking and automatic matching."
              actionLabel="Create Your First Listing"
              actionTo="/post"
            />
          )
        ) : activeTab === 'matches' ? (
          matchGroups.length ? (
            <div className="space-y-6">
              {matchGroups.map(({ sourceItem, matches }) => (
                <div
                  key={sourceItem._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                        Matches for your {sourceItem.type} item
                      </p>
                      <Link
                        to={`/items/${sourceItem._id}`}
                        className="text-base font-bold text-slate-900 hover:underline dark:text-white"
                      >
                        {sourceItem.title}
                      </Link>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {matches.map(({ item, matchScore, matchReasons }) => (
                      <Link
                        key={item._id}
                        to={`/items/${item._id}`}
                        className="rounded-xl border border-slate-200 p-3.5 transition hover:border-indigo-400 dark:border-slate-800 dark:hover:border-indigo-600"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge type={item.type} />
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                            {matchScore}% match
                          </span>
                        </div>
                        <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {item.location} · {formatDate(item.date)}
                        </p>
                        {matchReasons?.length > 0 && (
                          <p className="mt-2 text-xs text-indigo-600 dark:text-indigo-400">
                            {matchReasons.slice(0, 2).join(' • ')}
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No smart match suggestions right now"
              description="When open listings match your items by category, keywords, or location, they appear here."
            />
          )
        ) : activeTab === 'messages' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Inbox */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Inbox ({messages.inbox.length})
              </h2>
              <div className="mt-4 space-y-3">
                {messages.inbox.length ? (
                  messages.inbox.map((msg) => (
                    <div
                      key={msg._id}
                      className={`rounded-xl border p-3.5 ${
                        msg.read
                          ? 'border-slate-200 dark:border-slate-800'
                          : 'border-indigo-300 bg-indigo-50/40 dark:border-indigo-800 dark:bg-indigo-950/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {msg.senderName}
                        </p>
                        <span className="text-xs text-slate-400">
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                      </div>
                      {msg.itemId && (
                        <Link
                          to={`/items/${msg.itemId._id}`}
                          className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          Re: {msg.itemId.title}
                        </Link>
                      )}
                      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                        {msg.content}
                      </p>
                      {msg.contactReply && (
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          Reply contact: <span className="font-semibold">{msg.contactReply}</span>
                        </p>
                      )}
                      {!msg.read && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(msg._id)}
                          className="mt-2 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No incoming messages yet.</p>
                )}
              </div>
            </div>

            {/* Sent */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Sent Messages ({messages.sent.length})
              </h2>
              <div className="mt-4 space-y-3">
                {messages.sent.length ? (
                  messages.sent.map((msg) => (
                    <div
                      key={msg._id}
                      className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          To: {msg.recipientId?.name || 'Poster'}
                        </p>
                        <span className="text-xs text-slate-400">
                          {formatRelativeTime(msg.createdAt)}
                        </span>
                      </div>
                      {msg.itemId && (
                        <Link
                          to={`/items/${msg.itemId._id}`}
                          className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          Re: {msg.itemId.title}
                        </Link>
                      )}
                      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                        {msg.content}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">No sent messages yet.</p>
                )}
              </div>
            </div>
          </div>
        ) : bookmarks.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No saved bookmarks"
            description="Bookmark listings while browsing so you can monitor updates later."
            actionLabel="Browse Listings"
            actionTo="/lost"
          />
        )}
      </div>
    </div>
  );
}
