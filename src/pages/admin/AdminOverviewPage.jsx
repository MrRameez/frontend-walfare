
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/appServices.js';
import StatTile from '../../components/dashboard/StatTile.jsx';
import {
  ErrorBanner,
  PageLoader,
} from '../../components/common/LoadingState.jsx';
import {
  formatDate,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const res = await adminService.getDashboard();
      setData(res);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to load admin dashboard.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <PageLoader label="Loading admin overview..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={load} />;
  }

  const stats = data?.stats || data || {};
  const recentDonations = data?.recentDonations || [];
  const recentRequests = data?.recentRequests || [];
  const recentContacts = data?.recentContacts || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            Admin overview
          </h1>

          <p className="mt-1 text-sm text-[#4B5563]">
            Platform-wide users, donations, requests, and contact inquiries.
          </p>
        </div>

        <Link
          to="/admin/analytics"
          className="px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          View Analytics
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile label="Total Users" value={stats.totalUsers ?? 0} tone="accent" />
        <StatTile label="Total Donors" value={stats.totalDonors ?? 0} />
        <StatTile label="Total Receivers" value={stats.totalReceivers ?? 0} />
        <StatTile label="Total Donations" value={stats.totalDonations ?? 0} tone="accent" />
        <StatTile label="Completed Donations" value={stats.completedDonations ?? 0} tone="accent" />
        <StatTile label="Pending Requests" value={stats.pendingRequests ?? 0} tone="warn" />
        <StatTile label="Expired Donations" value={stats.expiredDonations ?? 0} tone="danger" />
        <StatTile label="New Contact Messages" value={stats.newContactMessages ?? 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recent donations
            </h2>

            <Link
              to="/admin/donations"
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              View all
            </Link>
          </div>

          {recentDonations.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6B7280]">
              No donations recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F4F1]">
              {recentDonations.map((d) => (
                <div
                  key={d._id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1F2937] truncate">
                      {d.title}
                    </p>

                    <p className="text-xs text-[#6B7280] mt-0.5 tabular-nums">
                      {d.city} · {d.quantity} {d.unit} · {formatDate(d.createdAt)}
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

        <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recent requests
            </h2>

            <Link
              to="/admin/requests"
              className="text-xs font-semibold text-[#166534] hover:underline"
            >
              View all
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6B7280]">
              No requests recorded yet.
            </p>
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
                      {r.donation?.title || 'Donation'} · {r.requestedQuantity}{' '}
                      {r.donation?.unit || ''}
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

      {recentContacts.length > 0 && (
        <section className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8E4]">
            <h2 className="text-base font-semibold text-[#1F2937]">
              Recent contact messages
            </h2>
          </div>

          <div className="divide-y divide-[#F0F4F1]">
            {recentContacts.map((c) => (
              <div key={c._id} className="px-5 py-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1F2937]">
                    {c.subject}
                  </p>

                  <span className="text-xs text-[#6B7280] tabular-nums">
                    {formatDate(c.createdAt)}
                  </span>
                </div>

                <p className="text-xs text-[#6B7280]">
                  {c.name} · {c.email}
                </p>

                <p className="text-sm text-[#4B5563] leading-relaxed">
                  {c.message}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
