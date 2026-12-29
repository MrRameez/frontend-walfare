
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/appServices.js';
import { EmptyState, ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDateTime,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.getDonations();
      setDonations(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load donations.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading all donations..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Donation management
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Complete directory of food donations across all participating cities.
        </p>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          title="No donations found"
          description="No donation listings exist in the system yet."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8E4] bg-[#F8FAF9] text-xs font-medium text-[#6B7280]">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Donor</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F1]">
                {donations.map((d) => (
                  <tr key={d._id} className="hover:bg-[#FAFCFB]">
                    <td className="py-3 px-4 font-medium text-[#1F2937]">
                      <Link
                        to={`/donations/${d._id}`}
                        className="hover:text-[#166534] hover:underline"
                      >
                        {d.title}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {d.donor?.organizationName || d.donor?.name || d.organizationName || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">
                      {d.category}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#1F2937] whitespace-nowrap">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">
                      {d.city}
                    </td>
                    <td className="py-3 px-4 text-[#6B7280] tabular-nums whitespace-nowrap">
                      {formatDateTime(d.pickupDeadline)}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${getStatusTextClass(d.status)}`}>
                      {formatStatusLabel(d.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
