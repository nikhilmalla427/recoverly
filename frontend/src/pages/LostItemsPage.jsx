import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { itemService } from '../services/itemService';
import { useDebounce } from '../hooks/useDebounce';
import SearchFilterBar from '../components/SearchFilterBar';
import ItemCard from '../components/ItemCard';
import ItemCardSkeleton from '../components/ItemCardSkeleton';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';

export default function LostItemsPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    type: 'lost',
    category: 'all',
    location: '',
    status: 'open',
    dateFrom: '',
    dateTo: '',
    sort: 'newest',
    page: 1,
    limit: 9,
  });

  const debouncedQ = useDebounce(filters.q, 300);
  const debouncedLocation = useDebounce(filters.location, 300);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function fetchLostItems() {
      setLoading(true);
      try {
        const res = await itemService.getItems({
          ...filters,
          q: debouncedQ,
          location: debouncedLocation,
        });
        if (!active) return;
        setItems(res.items || []);
        setPagination(res.pagination);
      } catch (_err) {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchLostItems();
    return () => {
      active = false;
    };
  }, [
    filters.type,
    filters.category,
    filters.status,
    filters.dateFrom,
    filters.dateTo,
    filters.sort,
    filters.page,
    filters.limit,
    debouncedQ,
    debouncedLocation,
  ]);

  const resetFilters = () =>
    setFilters({
      q: '',
      type: 'lost',
      category: 'all',
      location: '',
      status: 'open',
      dateFrom: '',
      dateTo: '',
      sort: 'newest',
      page: 1,
      limit: 9,
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {filters.type === 'found'
              ? 'Found Items Directory'
              : filters.type === ''
                ? 'All Lost & Found Items'
                : 'Lost Items Directory'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search missing belongings or switch to Found items to spot potential matches
          </p>
        </div>

        <Link
          to="/post?type=lost"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PlusCircle className="h-4 w-4" />
          Report Lost Item
        </Link>
      </div>

      <SearchFilterBar filters={filters} onChange={setFilters} onReset={resetFilters} />

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <ItemCardSkeleton key={n} />
            ))}
          </div>
        ) : items.length ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            />
          </>
        ) : (
          <EmptyState
            title="No matching lost listings"
            description="Try broadening your search terms or clearing location and date filters."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        )}
      </div>
    </div>
  );
}
