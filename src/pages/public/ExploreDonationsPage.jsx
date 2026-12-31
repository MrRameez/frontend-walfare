
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { FOOD_CATEGORIES } from '../../config/api.js';
import { publicService } from '../../services/publicService.js';
import { getErrorMessage } from '../../utils/formatters.js';
import DonationCard from '../../components/cards/DonationCard.jsx';
import {
  CardSkeletonGrid,
  EmptyState,
  ErrorBanner,
} from '../../components/common/LoadingState.jsx';

export default function ExploreDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('available');

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};

      if (search.trim()) params.search = search.trim();
      if (category !== 'all') params.category = category;
      if (city.trim()) params.city = city.trim();
      if (status !== 'all') params.status = status;

      const response = await publicService.getDonations(params);

      // Support common API response structures.
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.donations)
          ? response.donations
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.data?.donations)
              ? response.data.donations
              : [];

      setDonations(list);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to load public donations.')
      );
      setDonations([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, city, status]);

  useEffect(() => {
    const timer = setTimeout(fetchDonations, 200);

    return () => clearTimeout(timer);
  }, [fetchDonations]);

  const availableCities = useMemo(() => {
    const cities = new Set(
      donations.map((d) => d.city).filter(Boolean)
    );

    return Array.from(cities).sort();
  }, [donations]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setCity('');
    setStatus('available');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2937]">
          Explore food donations
        </h1>

        <p className="mt-2.5 text-base text-[#4B5563]">
          Browse live surplus listings shared by local restaurants,
          grocers, and community donors.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-8 bg-white border border-[#E2E8E4] rounded-xl p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">

          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, description, or food type..."
              aria-label="Search donations"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
          </div>

          {/* Category */}
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            >
              <option value="all">All categories</option>

              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div className="md:col-span-2">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              list="explore-city-list"
              placeholder="City"
              aria-label="Filter by city"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />

            <datalist id="explore-city-list">
              {availableCities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          {/* Status */}
          <div className="md:col-span-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            >
              <option value="available">Available</option>
              <option value="requested">Requested</option>
              <option value="completed">Completed</option>
              <option value="all">All statuses</option>
            </select>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-[#F0F4F1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span className="flex items-center gap-1.5 tabular-nums">
            <SlidersHorizontal className="w-3.5 h-3.5" />

            {loading
              ? 'Updating listings...'
              : `${donations.length} donation${donations.length === 1 ? '' : 's'} shown`}
          </span>

          {(search || category !== 'all' || city || status !== 'available') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#166534] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : error ? (
          <ErrorBanner
            message={error}
            onRetry={fetchDonations}
          />
        ) : donations.length === 0 ? (
          <EmptyState
            title="No donations match your filters"
            description="Try expanding your city or category selection, or switch status to see all donations."
            actionLabel="Reset filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donations.map((d) => (
              <DonationCard
                key={d._id}
                donation={d}
                actionLabel="View details"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
