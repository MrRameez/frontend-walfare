
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { donorService } from '../../services/donorService.js';
import StatTile from '../../components/dashboard/StatTile.jsx';
import { ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDate,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function DonorOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await donorService.getDashboard();
      setData(res);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load donor dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <PageLoader label="Loading donor overview..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={load} />;
  }

  const stats = data?.stats || {};

  // Match the backend donor dashboard response fields.
  const recentDonations = data?.donations || [];
  const recentRequests = data?.incomingRequests || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            Donor dashboard
          </h1>

          <p className="mt-1 text-sm text-[#4B5563]">
            Monitor your food listings, incoming requests, and completed handoffs.
          </p>
        </div>

        <Link
          to="/donor/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Create Donation
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile
          label="Total Donations"
          value={stats.totalDonations ?? 0}
          tone="accent"
        />

        <StatTile
          label="Available Donations"
          value={stats.available ?? 0}
          tone="accent"
        />

        <StatTile
          label="Requested Donations"
          value={stats.requested ?? 0}
          tone="warn"
        />

        <StatTile
          label="Completed Donations"
          value={stats.completed ?? 0}
        />

        <StatTile
          label="Expired Donations"
          value={stats.expired ?? 0}
          tone="danger"
        />

        <StatTile
          label="Pending Requests"
          value={stats.pendingRequests ?? 0}
          tone="warn"
        />

        <StatTile
          label="Accepted Requests"
          value={stats.acceptedRequests ?? 0}
          tone="accent"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Donations */}
        <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recent donations
            </h2>

            <Link
              to="/donor/donations"
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              View all
            </Link>
          </div>

          {recentDonations.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7280]">
              You have not published any food donations yet.
            </div>
          ) : (
            <div className="divide-y divide-[#F0F4F1]">
              {recentDonations.map((d) => (
                <div
                  key={d._id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2937] truncate">
                      {d.title || 'Untitled Donation'}
                    </p>

                    <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                      {d.category || 'Food'} · {d.quantity ?? 0}{' '}
                      {d.unit || ''} · {d.city || 'Location not specified'}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-medium whitespace-nowrap ${getStatusTextClass(d.status)}`}
                  >
                    {formatStatusLabel(d.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Requests */}
        <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recent incoming requests
            </h2>

            <Link
              to="/donor/requests"
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              Manage all
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7280]">
              No incoming requests yet.
            </div>
          ) : (
            <div className="divide-y divide-[#F0F4F1]">
              {recentRequests.map((r) => (
                <div
                  key={r._id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2937] truncate">
                      {r.receiver?.organizationName ||
                        r.receiver?.name ||
                        'Receiver'}
                    </p>

                    <p className="text-xs text-[#6B7280] mt-0.5 truncate tabular-nums">
                      {r.donation?.title || 'Donation'} ·{' '}
                      {r.requestedQuantity ?? 0}{' '}
                      {r.donation?.unit || ''} · {formatDate(r.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-medium whitespace-nowrap ${getStatusTextClass(r.status)}`}
                  >
                    {formatStatusLabel(r.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
