
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { requestService } from '../../services/donorService.js';
import { EmptyState, ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDateTime,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function DonorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const list = await requestService.getRequests();
      setRequests(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load incoming requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (id, action) => {
    setBusyId(`${id}:${action}`);

    try {
      if (action === 'accept') {
        await requestService.acceptRequest(id);
        toast.success('Request accepted.');
      } else if (action === 'reject') {
        await requestService.rejectRequest(id);
        toast.success('Request rejected.');
      } else if (action === 'complete') {
        await requestService.completeRequest(id);
        toast.success('Pickup marked as completed.');
      }

      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, `Failed to ${action} request.`));
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <PageLoader label="Loading incoming requests..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Incoming requests
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Review receiver organizations requesting your surplus donations and confirm completed pickups.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No incoming requests yet"
          description="When NGOs or charities request one of your available listings, their details will appear here."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => {
            const status = String(r.status || '').toLowerCase();

            return (
              <div
                key={r._id}
                className="bg-white rounded-xl border border-[#E2E8E4] p-5 sm:p-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
                      <span className={`font-semibold ${getStatusTextClass(r.status)}`}>
                        {formatStatusLabel(r.status)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDateTime(r.createdAt)}
                      </span>
                    </div>

                    <h2 className="text-base font-semibold text-[#1F2937]">
                      {r.donation?.title || 'Donation Listing'}
                    </h2>

                    <p className="text-sm text-[#4B5563]">
                      Requested by{' '}
                      <span className="font-medium text-[#1F2937]">
                        {r.receiver?.name || 'Receiver'}
                      </span>
                      {r.receiver?.organizationName
                        ? ` · ${r.receiver.organizationName}`
                        : ''}
                      {r.receiver?.phone ? ` · ${r.receiver.phone}` : ''}
                    </p>

                    <p className="text-sm text-[#4B5563] tabular-nums">
                      Requested quantity:{' '}
                      <span className="font-semibold text-[#1F2937]">
                        {r.requestedQuantity} {r.donation?.unit || ''}
                      </span>
                    </p>

                    {r.message && (
                      <p className="mt-2 text-sm text-[#4B5563] bg-[#F8FAF9] border border-[#EEF2EF] rounded-lg px-3.5 py-2.5 leading-relaxed">
                        “{r.message}”
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() => handleAction(r._id, 'accept')}
                          className="px-4 py-2 text-xs font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                        >
                          {busyId === `${r._id}:accept`
                            ? 'Accepting...'
                            : 'Accept'}
                        </button>

                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() => handleAction(r._id, 'reject')}
                          className="px-4 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                        >
                          {busyId === `${r._id}:reject`
                            ? 'Rejecting...'
                            : 'Reject'}
                        </button>
                      </>
                    )}

                    {status === 'accepted' && (
                      <button
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => handleAction(r._id, 'complete')}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                      >
                        {busyId === `${r._id}:complete`
                          ? 'Updating...'
                          : 'Mark Completed'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
