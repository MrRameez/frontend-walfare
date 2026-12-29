
import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../../services/appServices.js';
import { EmptyState, ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDateTime,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.getRequests();
      setRequests(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading all requests..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Request management
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          All pickup requests submitted between receivers and food donors.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="Donation requests will appear here once submitted."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8E4] bg-[#F8FAF9] text-xs font-medium text-[#6B7280]">
                <tr>
                  <th className="py-3 px-4">Donation</th>
                  <th className="py-3 px-4">Receiver</th>
                  <th className="py-3 px-4">Donor</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">Requested On</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F1]">
                {requests.map((r) => (
                  <tr key={r._id} className="hover:bg-[#FAFCFB]">
                    <td className="py-3 px-4 font-medium text-[#1F2937]">
                      {r.donation?.title || 'Donation'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {r.receiver?.organizationName || r.receiver?.name || '—'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {r.donor?.organizationName || r.donor?.name || '—'}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#1F2937] whitespace-nowrap">
                      {r.requestedQuantity} {r.donation?.unit || ''}
                    </td>
                    <td className="py-3 px-4 text-[#6B7280] tabular-nums whitespace-nowrap">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${getStatusTextClass(r.status)}`}>
                      {formatStatusLabel(r.status)}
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
