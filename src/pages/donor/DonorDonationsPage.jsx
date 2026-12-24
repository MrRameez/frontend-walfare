import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { donorService } from '../../services/donorService.js';
import FoodImage from '../../components/common/FoodImage.jsx';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import { EmptyState, ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDate,
  formatDateTime,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function DonorDonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await donorService.getDonations();
      setDonations(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your donations.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await donorService.deleteDonation(deleteTarget._id);
      setDonations((prev) => prev.filter((d) => d._id !== deleteTarget._id));
      toast.success('Donation deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete donation.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader label="Loading your donations..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            My donations
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Review, edit, or remove your posted surplus food listings.
          </p>
        </div>
        <Link
          to="/donor/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          New Donation
        </Link>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          title="No donations published yet"
          description="List surplus produce, bakery goods, or prepared meals so local receivers can request pickup."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8E4] bg-[#F8FAF9] text-xs font-medium text-[#6B7280]">
                <tr>
                  <th className="py-3 px-4">Donation</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Pickup Deadline</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F1]">
                {donations.map((d) => (
                  <tr key={d._id} className="hover:bg-[#FAFCFB]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="w-12 h-10 rounded-md overflow-hidden shrink-0 border border-[#E2E8E4]">
                          <FoodImage src={d.imageUrl || d.image} alt={d.title} category={d.category} className="w-full h-full" />
                        </div>
                        <span className="font-medium text-[#1F2937] line-clamp-1">{d.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">{d.category}</td>
                    <td className="py-3 px-4 text-right font-medium text-[#1F2937] tabular-nums whitespace-nowrap">
                      {d.quantity} {d.unit}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563] whitespace-nowrap">{d.city}</td>
                    <td className="py-3 px-4 text-[#4B5563] tabular-nums whitespace-nowrap">
                      {formatDateTime(d.pickupDeadline)}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${getStatusTextClass(d.status)}`}>
                      {formatStatusLabel(d.status)}
                    </td>
                    <td className="py-3 px-4 text-[#6B7280] tabular-nums whitespace-nowrap">
                      {formatDate(d.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3 text-xs font-medium">
                        <Link to={`/donations/${d._id}`} className="text-[#4B5563] hover:text-[#166534]">
                          View
                        </Link>
                        <Link to={`/donor/donations/${d._id}/edit`} className="text-[#166534] hover:underline">
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="text-red-700 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete donation listing?"
        description={`"${deleteTarget?.title || ''}" will be permanently removed from FoodBridge AI.`}
        confirmLabel="Delete Donation"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
