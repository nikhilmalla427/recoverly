import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { itemService } from '../services/itemService';
import ItemCard from '../components/ItemCard';
import ItemCardSkeleton from '../components/ItemCardSkeleton';
import EmptyState from '../components/EmptyState';

export default function HomePage() {
  const [recentItems, setRecentItems] = useState([]);
  const [stats, setStats] = useState({
    totalLost: 0,
    totalFound: 0,
    resolvedCount: 0,
    openCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      setLoading(true);
      try {
        const [itemsRes, statsRes] = await Promise.all([
          itemService.getItems({ limit: 6, status: 'open' }),
          itemService.getStats(),
        ]);
        if (!active) return;
        setRecentItems(itemsRes.items || []);
        setStats(statsRes);
      } catch (_err) {
        // Keep graceful empty state if API is offline
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/lost?q=${encodeURIComponent(q)}` : '/lost');
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-14 pb-16 dark:border-slate-800 dark:bg-slate-950">
        <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl">
          <div className="mx-auto h-80 w-[44rem] rounded-full bg-gradient-to-tr from-indigo-500/20 via-sky-400/20 to-emerald-400/15" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Smart Item Recovery &amp; Matching Engine
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Reuniting lost belongings with their rightful owners,{' '}
              <span className="text-indigo-600 dark:text-indigo-400">faster</span>.
            </h1>

            <p className="mt-4 text-base text-slate-600 sm:text-lg dark:text-slate-400">
              Report misplaced or found items in seconds. Our automated matching engine cross-checks
              categories, keywords, locations, and timelines while protecting your privacy.
            </p>

            {/* Quick Search */}
            <form
              onSubmit={handleHeroSearch}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search AirPods, keys, leather wallet, Downtown..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Search Listings
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Primary CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/post?type=lost"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <PlusCircle className="h-4 w-4" />
                Report Lost Item
              </Link>
              <Link
                to="/post?type=found"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                <PlusCircle className="h-4 w-4" />
                Report Found Item
              </Link>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Active Open Cases', value: stats.openCount },
              { label: 'Lost Reports', value: stats.totalLost },
              { label: 'Found Reports', value: stats.totalFound },
              { label: 'Successfully Recovered', value: stats.resolvedCount },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center dark:border-slate-800 dark:bg-slate-900/60"
              >
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: 'Automated Smart Matching',
              desc: 'Every post is scored against opposite-type reports using category, keyword similarity, location proximity, and incident date.',
            },
            {
              icon: ShieldCheck,
              title: 'Privacy-First Contact',
              desc: 'Post anonymously and communicate via secure in-app messaging with optional verification questions before sharing personal details.',
            },
            {
              icon: MapPin,
              title: 'Instant Status Tracking',
              desc: 'Manage listings, bookmark possible leads, and mark recoveries as resolved right from your personal dashboard.',
            },
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Latest Open Listings
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Recently reported lost and found items across the community
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/lost"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              Browse Lost →
            </Link>
            <Link
              to="/found"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
            >
              Browse Found →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <ItemCardSkeleton key={n} />
            ))}
          </div>
        ) : recentItems.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No listings posted yet"
            description="Start by posting a lost or found item report to test smart matching."
            actionLabel="Post First Item"
            actionTo="/post"
          />
        )}

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white sm:p-8 dark:border-slate-800">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Safe Return Checklist
              </p>
              <h3 className="mt-1 text-xl font-bold">
                Found something valuable? Post it in under a minute.
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Add a verification hint so only the true owner can confirm ownership before pickup.
              </p>
            </div>
            <Link
              to="/post?type=found"
              className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
            >
              Report Found Item
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
