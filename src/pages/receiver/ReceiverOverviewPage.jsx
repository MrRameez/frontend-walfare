import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { receiverService } from '../../services/appServices.js';
import StatTile from '../../components/dashboard/StatTile.jsx';
import DonationCard from '../../components/cards/DonationCard.jsx';
import { ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import { formatDate, formatStatusLabel, getErrorMessage, getStatusTextClass } from '../../utils/formatters.js';

export default function ReceiverOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await receiverService.getDashboard();
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load receiver dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading receiver overview..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  const stats = data?.stats || data || {};
  const recentRequests = data?.recentRequests || [];
  const recommendedNearby = data?.recommendedNearby || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            Receiver dashboard
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Track pickup requests and discover available food donations near your community.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/ai/recommendations"
            className="px-4 py-2.5 text-sm font-medium text-[#166534] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap"
          >
            AI Match
          </Link>
          <Link
            to="/receiver/browse"
            className="px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
          >
            Browse Donations
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatTile label="Available Nearby" value={stats.availableNearbyDonations ?? stats.availableDonations ?? 0} tone="accent" />
        <StatTile label="Total Requests" value={stats.totalRequests ?? 0} />
        <StatTile label="Pending Requests" value={stats.pendingRequests ?? 0} tone="warn" />
        <StatTile label="Accepted Requests" value={stats.acceptedRequests ?? 0} tone="accent" />
        <StatTile label="Completed Pickups" value={stats.completedPickups ?? 0} />
      </div>

      {recommendedNearby.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1F2937]">Available food near you</h2>
            <Link to="/receiver/browse" className="text-xs font-semibold text-[#166534] hover:underline">
              Browse all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedNearby.slice(0, 3).map((d) => (
              <DonationCard key={d._id} donation={d} actionLabel="View details" />
            ))}
          </div>
        </section>
      )}

      <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#1F2937]">Recent requests</h2>
          <Link to="/receiver/requests" className="text-xs font-semibold text-[#166534] hover:underline">
            View all
          </Link>
        </div>
        {recentRequests.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#6B7280]">
            You have not submitted any donation requests yet.
          </div>
        ) : (
          <div className="divide-y divide-[#F0F4F1]">
            {recentRequests.map((r) => (
              <div key={r._id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1F2937] truncate">
                    {r.donation?.title || 'Donation'}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                    {r.requestedQuantity} {r.donation?.unit || ''} · {formatDate(r.createdAt)}
                  </p>
                </div>
                <span className={`text-xs font-medium whitespace-nowrap ${getStatusTextClass(r.status)}`}>
                  {formatStatusLabel(r.status)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
